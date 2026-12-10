/**
 * Arena geometry and small world helpers shared by every boss script: the room a boss fights in,
 * safe in-room positions, party queries, epoch-guarded scheduling, summons and zone ownership cleanup.
 */
import type { Entity, IWorld, RoomDef, Vec2 } from '../core/types';
import { AUTHORED_PARTY, MAX_PARTY } from '../core/party';
import { clamp, vdistSq } from '../core/math';

export interface Arena {
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
  center: Vec2;
  /** half of the shorter room side */
  halfSize: number;
  portals: Vec2[];
}

const arenaCache = new WeakMap<Entity, Arena>();

/** the room that contains the boss's home position (cached per entity); falls back to a 24 m square around home */
export function arenaOf(world: IWorld, boss: Entity): Arena {
  const cached = arenaCache.get(boss);
  if (cached) return cached;
  const h = boss.homePos;
  let room: RoomDef | undefined;
  for (const r of world.layout.rooms) {
    if (h.x >= r.minX && h.x <= r.maxX && h.z >= r.minZ && h.z <= r.maxZ) {
      // prefer the smallest room containing home (corridor bounds may overlap a room edge)
      if (!room || (r.maxX - r.minX) * (r.maxZ - r.minZ) < (room.maxX - room.minX) * (room.maxZ - room.minZ)) room = r;
    }
  }
  const arena: Arena = room
    ? {
        minX: room.minX, minZ: room.minZ, maxX: room.maxX, maxZ: room.maxZ,
        center: world.layout.dungeonId.startsWith('gw.')||world.layout.dungeonId.startsWith('scene.')
          ? {...room.center} : { x: (room.minX + room.maxX) / 2, z: (room.minZ + room.maxZ) / 2 },
        halfSize: Math.min(room.maxX - room.minX, room.maxZ - room.minZ) / 2,
        portals: room.portals.slice(),
      }
    : { minX: h.x - 12, minZ: h.z - 12, maxX: h.x + 12, maxZ: h.z + 12, center: { x: h.x, z: h.z }, halfSize: 12, portals: [] };
  arenaCache.set(boss, arena);
  return arena;
}

/** clamp into the arena with a margin and snap to a walkable spot */
export function inArena(world: IWorld, arena: Arena, p: Vec2, margin = 1.5, radius = 0.6): Vec2 {
  const m = Math.min(margin, arena.halfSize - 0.5);
  const q = { x: clamp(p.x, arena.minX + m, arena.maxX - m), z: clamp(p.z, arena.minZ + m, arena.maxZ - m) };
  return world.nearestWalkable(q, radius);
}

/** a uniformly random walkable point inside the arena */
export function randomArenaPoint(world: IWorld, arena: Arena, margin = 2): Vec2 {
  const x = world.rng.range(arena.minX + margin, arena.maxX - margin);
  const z = world.rng.range(arena.minZ + margin, arena.maxZ - margin);
  return inArena(world, arena, { x, z }, margin);
}

/** n spawn points spread around the arena edge (portals first when the room has them) */
export function edgePoints(world: IWorld, arena: Arena, n: number, phase = 0): Vec2[] {
  const out: Vec2[] = [];
  const ring = Math.max(3, arena.halfSize - 3);
  for (let i = 0; i < n; i++) {
    if (arena.portals.length > 0) {
      // reuse portals for larger waves, fanning repeats out around the portal
      const n0 = arena.portals.length;
      const p = arena.portals[(i + Math.floor(phase)) % n0];
      const lap = Math.floor(i / n0);
      const a = lap * 2.1 + phase;
      const off = lap > 0 ? 1.6 : 0;
      out.push(inArena(world, arena, { x: p.x + Math.sin(a) * off, z: p.z + Math.cos(a) * off }, 2, 0.8));
      continue;
    }
    const a = phase + (i / n) * Math.PI * 2;
    out.push(inArena(world, arena, { x: arena.center.x + Math.sin(a) * ring, z: arena.center.z + Math.cos(a) * ring }, 2, 0.8));
  }
  return out;
}

export const livingParty = (world: IWorld): Entity[] => world.party(false);

/** Authored damage totals and add counts are calibrated for three. Retain the solo
 * portion and extend that curve through all five living seats (deaths reduce it). */
const livingSeats = (world: IWorld): number => clamp(livingParty(world).length, 1, MAX_PARTY);

export function partyShare(world: IWorld): number {
  return livingSeats(world) / AUTHORED_PARTY;
}

/** Above the authored trio, grow add waves at half rate: there is still only one tank and healer. */
export function addCount(world: IWorld, authored: number): number {
  const n = livingSeats(world);
  // Scale the count before dividing so a half-add tie (three authored, four alive) rounds up.
  const count = n <= AUTHORED_PARTY ? authored * n / AUTHORED_PARTY
    : authored + authored * (n - AUTHORED_PARTY) / (2 * AUTHORED_PARTY);
  return Math.max(1, Math.round(count));
}

/** Only one healer even in a full group; avoid increasing unavoidable pressure per target past the authored maximum. */
export const pressureShare = (world: IWorld): number => Math.min(1, 0.4 + 0.6 * partyShare(world));

/** farthest living party member from p (ranged pressure), or null */
export function farthestFrom(list: readonly Entity[], p: Vec2): Entity | null {
  let best: Entity | null = null;
  let bestD = -1;
  for (const e of list) {
    const d = vdistSq(e.pos, p);
    if (d > bestD) { bestD = d; best = e; }
  }
  return best;
}

export function nearestTo(list: readonly Entity[], p: Vec2): Entity | null {
  let best: Entity | null = null;
  let bestD = Infinity;
  for (const e of list) {
    const d = vdistSq(e.pos, p);
    if (d < bestD) { bestD = d; best = e; }
  }
  return best;
}

/** up to n distinct party members, preferring ones that are not the boss's current target */
export function pickVictims(world: IWorld, boss: Entity, n: number): Entity[] {
  const party = livingParty(world);
  const others = party.filter((e) => e.id !== boss.targetId);
  const pool = others.length >= n ? others : party;
  const picked: Entity[] = [];
  const bag = pool.slice();
  while (picked.length < n && bag.length > 0) {
    const i = world.rng.int(0, bag.length - 1);
    picked.push(bag[i]);
    bag.splice(i, 1);
  }
  return picked;
}

// ── epoch-guarded scheduling ──
// Every engage, reset and death bumps the boss epoch; callbacks scheduled under an older epoch do nothing.

export const epochOf = (boss: Entity): number => (typeof boss.custom.bossEpoch === 'number' ? boss.custom.bossEpoch : 0);
export function bumpEpoch(boss: Entity): void {
  boss.custom.bossEpoch = epochOf(boss) + 1;
}
export function later(world: IWorld, boss: Entity, delay: number, fn: () => void): void {
  const epoch = epochOf(boss);
  world.schedule(Math.max(0, delay), () => {
    if (boss.alive && boss.inCombat && epochOf(boss) === epoch) fn();
  });
}

/** wind-up multiplier from the boss's current haste (phase quickening shortens scripted hazard delays the same way) */
export const windupMult = (boss: Entity): number => 1 / (1 + Math.max(0, boss.stats.haste));

// ── summons ──

export const summonTag = (boss: Entity): string => 'summoner:' + boss.id;

/**
 * Depth / party multipliers the boss was spawned with, so summons scale the same way. The sim records them in
 * custom.hpMult / custom.dmgMult; otherwise they are recovered from the boss's base stats against its def.
 */
export function spawnMults(boss: Entity, baseHp: number, basePower: number): { hpMult: number; dmgMult: number } {
  const valid = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0;
  const hpMult = valid(boss.custom.hpMult) ? boss.custom.hpMult : baseHp > 0 ? boss.baseStats.maxHp / baseHp : 1;
  const dmgMult = valid(boss.custom.dmgMult) ? boss.custom.dmgMult : basePower > 0 ? boss.baseStats.power / basePower : 1;
  return { hpMult: valid(hpMult) ? hpMult : 1, dmgMult: valid(dmgMult) ? dmgMult : 1 };
}

export function summon(world: IWorld, boss: Entity, enemyId: string, pos: Vec2, mults: { hpMult: number; dmgMult: number }): Entity {
  const tag = summonTag(boss);
  const add = world.spawnEnemy(enemyId, pos, {
    hpMult: mults.hpMult,
    dmgMult: mults.dmgMult,
    inCombat: true,
    forces: 0,
    summonerId: boss.id,
    packId: boss.packId,
    tags: [tag],
  });
  // the sim may tag summons itself as well; keep exactly one copy
  add.tags = add.tags.filter((t, i, all) => t !== tag || all.indexOf(t) === i);
  if (!add.tags.includes(tag)) add.tags.push(tag);
  const victim = world.topThreat(boss) ?? nearestTo(livingParty(world), pos);
  if (victim) world.addThreat(add, victim.id, 1);
  return add;
}

export function summonsOf(world: IWorld, boss: Entity, aliveOnly: boolean): Entity[] {
  const tag = summonTag(boss);
  return world.entities.filter((e) => e.tags.includes(tag) && (!aliveOnly || e.alive));
}

/** removes every zone the boss (or its summons) owns; returns how many were taken out */
export function removeOwnedZones(world: IWorld, ownerIds: ReadonlySet<number>): number {
  const doomed = world.zones.filter((z) => ownerIds.has(z.ownerId));
  let n = 0;
  for (const z of doomed) if (world.removeZone(z.id)) n++;
  return n;
}
