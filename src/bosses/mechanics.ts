/**
 * Scripted boss hazards: telegraphed ground zones spawned outside the ability pipeline (lanes, rains, sweeps,
 * ripples, spread / stack markers, a shrinking safe ring). Every hazard is a declared HazardDef so the fairness
 * scan sees its damage and warning time, and every one is a zone whose arming delay IS its telegraph: the
 * decal shown during the delay is exactly the shape that deals damage when it arms.
 */
import { combatBalance } from '../mechanics/combatBalance';
import type { Entity, IWorld, School, Shape, StatusDef, Vec2, ZoneEffect } from '../core/types';
import { hasStatusDef, registerCustomEffect, registerStatuses } from '../core/registry';
import { DEG, vcopy, yawTo } from '../core/math';
import { type Arena, later, livingParty, partyShare, pickVictims, randomArenaPoint, windupMult } from './arena';

export interface HazardDef {
  /** unique id; also the abilityId the zone reports (damage attribution, sfx) */
  id: string;
  /** ability whose release spawns it (for attribution), or the hazard id itself */
  abilityId: string;
  /** EnemyDef id of the boss that uses it (the fairness scan scales damage by that def's power) */
  owner: string;
  school: School;
  zone: ZoneEffect;
  /**
   * stack mechanic: this power coefficient of damage (for a full party; scaled by the living party share) is split
   * evenly among party members inside when it arms
   */
  shareTotal?: number;
  /** party-wide on purpose (no position escapes it) — the fairness scan holds it to the per-second budget */
  unavoidable?: boolean;
}

const hazards = new Map<string, HazardDef>();

export function defineHazards(defs: HazardDef[]): void {
  for (const h of defs) hazards.set(h.id, h);
}
export const allHazards = (): HazardDef[] => [...hazards.values()];
export function getHazard(id: string): HazardDef {
  const h = hazards.get(id);
  if (!h) throw new Error('unknown boss hazard id: ' + id);
  return h;
}

interface ShareInfo { ownerId: number; total: number; school: School; abilityId: string }
const shareByWorld = new WeakMap<IWorld, Map<number, ShareInfo>>();

function shareTable(world: IWorld): Map<number, ShareInfo> {
  let table = shareByWorld.get(world);
  if (table) return table;
  const t = new Map<number, ShareInfo>();
  shareByWorld.set(world, t);
  world.onEvent((ev) => {
    if (ev.type === 'zoneEnd') { t.delete(ev.id); return; }
    if (ev.type !== 'zoneArmed') return;
    const info = t.get(ev.id);
    if (!info) return;
    t.delete(ev.id);
    const zone = world.zones.find((z) => z.id === ev.id);
    const owner = world.getEntity(info.ownerId);
    if (!zone || !owner || !owner.alive) return;
    const inside = world.queryShape(zone.shape, (e) => e.team === 'party' && e.alive);
    if (inside.length === 0) return;
    // the declared total is a full party's blow: each living member's portion stays the same in a smaller party
    const each = (info.total * partyShare(world) * owner.stats.power) / inside.length;
    for (const v of inside) world.dealDamage(owner.id, v, each, { school: info.school, abilityId: info.abilityId, feel: 'large', canCrit: false });
  });
  table = t;
  return table;
}

export interface HazardOpts {
  presentationWave?: ZoneEffect['presentationWave'];
  followId?: number;
  /** extra seconds before arming (staggered patterns); not shortened by quickening */
  delayAdd?: number;
  /** replaces the declared shape (same kind and damage; e.g. a ring whose inner radius shrinks) */
  shape?: Shape;
}

/** spawn a declared hazard as a boss-owned zone; quickened bosses arm 0.9× sooner, never under 0.6 s */
export function spawnHazard(world: IWorld, boss: Entity, hazardId: string, pos: Vec2, yaw: number, opts: HazardOpts = {}): void {
  if(hazardId==='boss.vharn.slagfall.pool' && (boss.custom.darkMouths as Vec2[]|undefined)?.some(p=>Math.hypot(p.x-pos.x,p.z-pos.z)<=4))return;
  const h = getHazard(hazardId);
  const base = h.zone.delay ?? 0;
  const delay = (base > 0 ? Math.max(Math.min(base, 0.6), base * windupMult(boss)) : 0) + (opts.delayAdd ?? 0);
  const def: ZoneEffect = delay === base && !opts.shape && !opts.presentationWave ? h.zone : { ...h.zone, delay, ...(opts.presentationWave?{presentationWave:opts.presentationWave}:{}), shape: opts.shape ? {...opts.shape,plane:h.zone.shape.plane}: h.zone.shape };
  const zone = world.spawnZone({
    ownerId: boss.id,
    team: boss.team,
    pos: vcopy(pos),
    yaw,
    def:hazardId==='boss.vharn.slagfall.pool'&&boss.custom.pledge===0?{...def,duration:(def.duration??5)*.75}:def,
    school: h.school,
    abilityId: h.abilityId,
    followId: opts.followId ?? null,
  });
  if (h.shareTotal) shareTable(world).set(zone.id, { ownerId: boss.id, total: h.shareTotal, school: h.school, abilityId: h.abilityId });
}

// ── patterns ──

/** straight lanes from the boss toward each target's current position */
export function lanes(world: IWorld, boss: Entity, hazardId: string, targets: readonly Entity[]): void {
  for (const t of targets) spawnHazard(world, boss, hazardId, boss.pos, yawTo(boss.pos, t.pos));
}

/** lanes at evenly spread angles around the boss, starting toward a random party member */
export function lanesFan(world: IWorld, boss: Entity, hazardId: string, count: number, opts: { anchorAlreadyPlaced?: boolean } = {}): void {
  const party = livingParty(world);
  const yaw0 = party.length > 0 ? yawTo(boss.pos, world.rng.pick(party).pos) : boss.yaw;
  // A fan layered on targeted lanes already has its first spoke at the chosen player.
  const first = opts.anchorAlreadyPlaced && party.length > 0 ? 1 : 0;
  for (let i = first; i < count; i++) spawnHazard(world, boss, hazardId, boss.pos, yaw0 + (i / count) * Math.PI * 2);
}

/** a marked player carries a burst that hits everyone near them (spread) or is shared by everyone near (stack) */
export function markPlayers(world: IWorld, boss: Entity, hazardId: string, count: number, markerStatus: string): Entity[] {
  const h = getHazard(hazardId);
  const victims = pickVictims(world, boss, count);
  const warn = (h.zone.delay ?? 0) * windupMult(boss);
  for (const v of victims) {
    world.applyStatus(v, markerStatus, { srcId: boss.id, duration: warn });
    spawnHazard(world, boss, hazardId, v.pos, 0, { followId: v.id });
  }
  return victims;
}

/** a blade of hazard lanes that rotates around a fixed origin, one lane every interval seconds */
export function rotatingSweep(world: IWorld, boss: Entity, hazardId: string, steps: number, stepDeg: number, interval: number): void {
  const origin = vcopy(boss.pos);
  const yaw0 = boss.yaw;
  const dir = world.rng.chance(0.5) ? 1 : -1;
  for (let k = 0; k < steps; k++) {
    later(world, boss, k * interval, () => spawnHazard(world, boss, hazardId, origin, yaw0 + dir * k * stepDeg * DEG));
  }
}

/**
 * A wall of hazard that crosses the arena band by band with one gap lane to stand in. The hazard shape is a
 * line whose width is the band thickness; each band is split into two lines around the gap.
 */
export function tideSweep(world: IWorld, boss: Entity, hazardId: string, arena: Arena, gap: number, interval: number): void {
  const h = getHazard(hazardId);
  if (h.zone.shape.kind !== 'line') throw new Error('tideSweep needs a line hazard: ' + hazardId);
  const band = h.zone.shape.width;
  const alongX = world.rng.chance(0.5);
  const forward = world.rng.chance(0.5);
  // sweep axis (bands advance along it) and cross axis (bands span it)
  const sMin = alongX ? arena.minX : arena.minZ;
  const sMax = alongX ? arena.maxX : arena.maxZ;
  const cMin = alongX ? arena.minZ : arena.minX;
  const cMax = alongX ? arena.maxZ : arena.maxX;
  const gapStart = world.rng.range(cMin + 2, Math.max(cMin + 2, cMax - 2 - gap));
  const gapEnd = gapStart + gap;
  const bands = Math.max(1, Math.ceil((sMax - sMin) / band));
  // lines run along +cross; yaw 0 faces +z, PI/2 faces +x
  const yaw = alongX ? 0 : Math.PI / 2;
  for (let k = 0; k < bands; k++) {
    const s = forward ? sMin + band * (k + 0.5) : sMax - band * (k + 0.5);
    later(world, boss, k * interval, () => {
      const segs: [number, number][] = [[cMin, gapStart], [gapEnd, cMax]];
      for (const [a, b] of segs) {
        if (b - a < 0.5) continue;
        const pos = alongX ? { x: s, z: a } : { x: a, z: s };
        spawnHazard(world, boss, hazardId, pos, yaw, { shape: { kind: 'line', length: b - a, width: band } });
      }
    });
  }
}

/** concentric bands that erupt outward from the boss, each declared as its own hazard */
export function ripple(world: IWorld, boss: Entity, hazardIds: readonly string[]): void {
  const origin = vcopy(boss.pos);
  hazardIds.forEach((id,i)=>spawnHazard(world,boss,id,origin,0,{presentationWave:Math.min(i+1,3) as 1|2|3}));
}

/** impacts on every living party member plus extra random spots (each impact may leave a lingering pool) */
export function rain(world: IWorld, boss: Entity, impactId: string, poolId: string | null, points: readonly Vec2[]): void {
  for (const p of points) {
    spawnHazard(world, boss, impactId, p, 0);
    if (poolId) spawnHazard(world, boss, poolId, p, 0);
  }
}

/**
 * Arena denial for final phases: a ring hazard around the arena centre whose safe inner radius shrinks each run.
 * Each zone lasts exactly one period, so consecutive rings hand over without gaps; the next (smaller) ring's
 * arming telegraph shows the new edge while the previous one is still active.
 */
export function shrinkRing(world: IWorld, boss: Entity, arena: Arena, hazardId: string, run: number, start: number, step: number, min: number): void {
  const h = getHazard(hazardId);
  if (h.zone.shape.kind !== 'ring') throw new Error('shrinkRing needs a ring hazard: ' + hazardId);
  const inner = Math.max(min, Math.min(start, arena.halfSize - 1) - step * run);
  spawnHazard(world, boss, hazardId, arena.center, 0, { shape: { kind: 'ring', inner, outer: h.zone.shape.outer } });
}

/** impacts on every living party member plus extra random arena spots */
export function rainOnParty(world: IWorld, boss: Entity, arena: Arena, impactId: string, poolId: string | null, extra: number): void {
  const points: Vec2[] = livingParty(world).map((p) => vcopy(p.pos));
  for (let i = 0; i < extra; i++) points.push(randomArenaPoint(world, arena, 2.5));
  rain(world, boss, impactId, poolId, points);
}

// ── shared statuses ──

export const ST_WARD = 'st.boss.ward';
export const ST_ENRAGE = 'st.boss.enrage';
export const ST_QUICKEN = 'st.boss.quicken';
export const ST_SPREAD = 'st.boss.spread';
export const ST_STACK = 'st.boss.stack';

export function registerSharedBossContent(): void {
  const defs: StatusDef[] = [
    {
      id: ST_WARD, name: 'Unbroken Guard', kind: 'buff', duration: 30, invulnerable: true, vfx: 'ward', icon: '🛡',
      description: 'Immune to all damage while the transition plays out. Deal with what it summoned.',
    },
    {
      id: ST_ENRAGE, name: 'Mounting Wrath', kind: 'buff', duration: Infinity, maxStacks: combatBalance.enrageLimit, vfx: 'enrage', icon: '🔥',
      mods: [{ stat: 'power', mul: combatBalance.enragePower }],
      description: 'After prolonged combat, gains 5% power [×] every 15 attackable seconds, up to six stacks.',
    },
    {
      id: ST_QUICKEN, name: 'Quickened', kind: 'buff', duration: Infinity, maxStacks: 1, vfx: 'enrage', icon: '⏩',
      mods: [{ stat: 'haste', add: 0.11 }],
      description: 'Wind-ups and scripted hazards resolve about 10% faster.',
    },
    {
      id: ST_SPREAD, name: 'Spread Out', kind: 'debuff', duration: 5, vfx: 'mark', icon: '◎',
      description: 'A burst erupts around you when this ends. Move away from your allies.',
    },
    {
      id: ST_STACK, name: 'Share the Blow', kind: 'debuff', duration: 5, vfx: 'mark', icon: '⊕',
      description: 'A heavy blow lands on you when this ends, split between everyone standing with you.',
    },
  ];
  registerStatuses(defs);
  // applies a shared primer status only when the content module that owns it is loaded
  registerCustomEffect('boss.primer', (world, ctx, params) => {
    const status = String(params.status ?? '');
    const target = ctx.target;
    if (!target || !target.alive || !hasStatusDef(status)) return;
    const duration = typeof params.duration === 'number' ? params.duration : undefined;
    world.applyStatus(target, status, { srcId: ctx.caster.id, duration });
  });
}
