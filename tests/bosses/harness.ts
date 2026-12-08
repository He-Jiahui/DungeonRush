import { pressureHit } from '../../src/core/castResponse';
/** Shared harness for boss tests: registries, an arena, a sturdy dummy party, a fight driver and checkers. */
import assert from 'node:assert/strict';
import { clearRegistries, getAbility } from '../../src/core/registry';
import { isFiniteVec, pointInShape } from '../../src/core/math';
import { SIM_DT } from '../../src/core/types';
import type { Entity, IWorld, ResolvedShape, SimEvent } from '../../src/core/types';
import { autoTelegraph, createWorld, registerSimContent, resolveShape } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { registerBosses } from '../../src/bosses';

export function installRegistries(): void {
  clearRegistries();
  registerSimContent();
  registerBosses();
}

export interface Fight {
  world: IWorld;
  boss: Entity;
  party: Entity[];
  /** every event emitted so far */
  events: SimEvent[];
  honesty: HonestyMonitor;
  ticks: number;
}

/** an open square room of the given inner size; the boss spawns at its centre with the party 7 m south of it */
export function startFight(bossId: string, roomSize: number, seed = 1234): Fight {
  const layout = makeTestLayout(roomSize + 2, roomSize + 2);
  const world = createWorld({ layout, seed });
  const center = layout.rooms[0].center;
  const boss = world.spawnEnemy(bossId, { x: center.x, z: center.z });
  const party = (['tank', 'dps', 'healer'] as const).map((role, i) => {
    const spec = makeTestMemberSpec(role);
    spec.stats = { ...spec.stats, maxHp: 400000 };
    return world.spawnPartyMember(spec, { x: center.x - 2 + i * 2, z: center.z - 7 });
  });
  for (const p of party) p.hp = p.stats.maxHp;
  const fight: Fight = { world, boss, party, events: [], honesty: new HonestyMonitor(world, boss), ticks: 0 };
  return fight;
}

export interface DriveOpts {
  /** damage per second dealt to the boss (raw) while it is not warded */
  bossDps: number;
  /** damage per second dealt to each living summon */
  addDps: number;
  /** stop when this returns true (checked every tick) */
  until: (f: Fight) => boolean;
  maxSeconds: number;
  /** keep the party moving like players do (tank in front, others circling) */
  move?: boolean;
}

/** steps the world with scripted party damage; every tick asserts finite positions and runs the honesty monitor */
export function drive(f: Fight, opts: DriveOpts): void {
  const { world, boss } = f;
  const maxTicks = Math.round(opts.maxSeconds / SIM_DT);
  for (let i = 0; i < maxTicks; i++) {
    if (opts.until(f)) return;
    if (opts.move !== false) steerParty(f);
    world.step(SIM_DT);
    f.ticks++;
    const evs = world.drainEvents();
    f.events.push(...evs);
    f.honesty.check(evs);
    for (const e of world.entities) {
      assert.ok(isFiniteVec(e.pos) && isFiniteVec(e.vel), 'non-finite position on ' + e.defId);
      assert.ok(Number.isFinite(e.hp), 'non-finite hp on ' + e.defId);
    }
    if (f.ticks % 15 === 0) {
      const dt = SIM_DT * 15;
      const tank = f.party[0];
      if (boss.alive && boss.inCombat && !boss.invulnerable) world.dealDamage(tank.id, boss, opts.bossDps * dt, { raw: true });
      for (const e of world.entities) {
        if (e.alive && e.tags.includes('summoner:' + boss.id)) world.dealDamage(f.party[1].id, e, opts.addDps * dt, { raw: true });
      }
      // the dummies are tough, but keep them topped up so they never drop out of the test
      for (const p of f.party) if (p.alive) p.hp = p.stats.maxHp;
    }
  }
  throw new Error('fight did not reach its stop condition in ' + opts.maxSeconds + ' s (boss hp ' + Math.round(f.boss.hp) + ', phase ' + String(f.boss.custom.phase) + ')');
}

function steerParty(f: Fight): void {
  const { boss, party, world } = f;
  const t = world.time;
  party.forEach((p, i) => {
    if (!p.alive) return;
    const dx = boss.pos.x - p.pos.x;
    const dz = boss.pos.z - p.pos.z;
    const d = Math.hypot(dx, dz) || 1;
    if (i === 0) {
      // tank: hold about 3 m from the boss
      const k = d > boss.radius + 2.5 ? 1 : d < boss.radius + 1 ? -1 : 0;
      p.intent.move = { x: (dx / d) * k, z: (dz / d) * k };
    } else {
      // others: orbit the boss at 6–10 m, reversing now and then
      const dir = Math.sin(t * 0.3 + i) > 0 ? 1 : -1;
      const want = i === 1 ? 6 : 10;
      const radial = d > want + 1 ? 0.6 : d < want - 1 ? -0.6 : 0;
      p.intent.move = { x: (-dz / d) * dir * 0.7 + (dx / d) * radial, z: (dx / d) * dir * 0.7 + (dz / d) * radial };
    }
    p.intent.aimYaw = Math.atan2(dx, dz);
  });
}

export const livingSummons = (f: Fight): Entity[] => f.world.entities.filter((e) => e.alive && e.tags.includes('summoner:' + f.boss.id));
export const bossZones = (f: Fight): number => {
  const owners = new Set<number>([f.boss.id, ...f.world.entities.filter((e) => e.tags.includes('summoner:' + f.boss.id)).map((e) => e.id)]);
  return f.world.zones.filter((z) => owners.has(z.ownerId)).length;
};
export const phaseEvents = (f: Fight): Extract<SimEvent, { type: 'bossPhase' }>[] =>
  f.events.filter((e): e is Extract<SimEvent, { type: 'bossPhase' }> => e.type === 'bossPhase' && e.id === f.boss.id);

const same = (a: ResolvedShape, b: ResolvedShape): boolean => {
  const eq = (x: number | undefined, y: number | undefined) => (x === undefined && y === undefined) || (x !== undefined && y !== undefined && Math.abs(x - y) < 1e-6);
  return a.kind === b.kind && eq(a.pos.x, b.pos.x) && eq(a.pos.z, b.pos.z) && eq(a.radius, b.radius) && eq(a.inner, b.inner) && eq(a.outer, b.outer)
    && eq(a.range, b.range) && eq(a.arcDeg, b.arcDeg) && eq(a.length, b.length) && eq(a.width, b.width)
    && (a.kind === 'circle' || a.kind === 'ring' || Math.abs(Math.atan2(Math.sin(a.yaw - b.yaw), Math.cos(a.yaw - b.yaw))) < 1e-6);
};

const copyShape = (s: ResolvedShape): ResolvedShape => ({ ...s, pos: { x: s.pos.x, z: s.pos.z } });

/**
 * Telegraph honesty, checked live:
 *  - an ability's final wind-up telegraph equals the shape its damage resolves to at release;
 *  - every boss / summon damage event lands on a target inside a shape that was shown for that ability
 *    (the released telegraph, or one of the hazard zones that armed or is active), unless the ability is a
 *    declared party-wide punishment (telegraph 'none' with a cast bar).
 */
export class HonestyMonitor {
  /** abilities whose telegraph-vs-release check ran, with counts */
  readonly releasesChecked = new Map<string, number>();
  damageChecked = 0;
  private readonly warnings = new Map<number, { abilityId: string; releaseAt: number; seats: number[] }>();
  private readonly windup = new Map<number, { abilityId: string; tele: ResolvedShape | null; targetId: number | null }>();
  private shown: { abilityId: string; shape: ResolvedShape }[] = [];
  private readonly unsubscribe: () => void;

  constructor(private readonly world: IWorld, private readonly boss: Entity) {
    this.unsubscribe = world.onEvent((ev) => this.onEvent(ev));
  }

  dispose(): void {
    this.unsubscribe();
  }

  private ours(id: number): boolean {
    if (id === this.boss.id) return true;
    const e = this.world.getEntity(id);
    return !!e && e.tags.includes('summoner:' + this.boss.id);
  }

  private onEvent(ev: SimEvent): void {
    if (ev.type === 'abilityStart' && this.ours(ev.id)) {
      this.warnings.delete(ev.id);
      if (pressureHit(getAbility(ev.abilityId))) {
        const seats = this.world.getEntity(ev.id)?.action?.warnedIds;
        assert.ok(seats?.length && ev.castTime >= 1.6, `${ev.abilityId} announced seats and a preparation window`);
        this.warnings.set(ev.id, { abilityId: ev.abilityId, releaseAt: this.world.time + ev.castTime, seats: [...seats] });
      }
    } else if (ev.type === 'zoneArmed') {
      const z = this.world.zones.find((x) => x.id === ev.id);
      if (z && this.ours(z.ownerId) && z.abilityId) this.shown.push({ abilityId: z.abilityId, shape: copyShape(z.shape) });
    } else if (ev.type === 'abilityRelease' && this.ours(ev.id)) {
      const w = this.windup.get(ev.id);
      const def = getAbility(ev.abilityId);
      if (!w || w.abilityId !== ev.abilityId || def.castTime <= 0 || !w.tele) return;
      const target = w.targetId !== null ? this.world.getEntity(w.targetId) ?? null : null;
      const actual = def.telegraph === undefined || def.telegraph === 'auto'
        ? autoTelegraph(def, ev.pos, ev.yaw, ev.aimPoint, target)
        : resolveShape(def.telegraph === 'none' ? { kind: 'circle', radius: 0 } : def.telegraph, ev.pos, ev.yaw, ev.aimPoint, target);
      assert.ok(actual, 'release of ' + ev.abilityId + ' resolved no shape');
      assert.ok(same(w.tele, actual), 'telegraph of ' + ev.abilityId + ' moved after lock-in: ' + JSON.stringify(w.tele) + ' vs ' + JSON.stringify(actual));
      this.shown.push({ abilityId: ev.abilityId, shape: w.tele });
      this.releasesChecked.set(ev.abilityId, (this.releasesChecked.get(ev.abilityId) ?? 0) + 1);
    }
  }

  /** call once per tick with that tick's events */
  check(events: SimEvent[]): void {
    for (const z of this.world.zones) {
      if (this.ours(z.ownerId) && z.delayLeft <= 0 && z.abilityId) this.shown.push({ abilityId: z.abilityId, shape: z.shape });
    }
    for (const ev of events) {
      if (ev.type !== 'damage' || ev.srcId === null || ev.dot || !this.ours(ev.srcId)) continue;
      assert.ok(ev.abilityId, 'boss damage carries an ability id');
      const def = getAbility(ev.abilityId);
      if (pressureHit(def)) {
        const tell = this.warnings.get(ev.srcId);
        assert.ok(tell && tell.abilityId === def.id && tell.seats.includes(ev.targetId), `${def.id} hit an unwarned seat`);
        assert.ok(this.world.time + SIM_DT >= tell.releaseAt, `${def.id} landed before its advertised release`);
        this.damageChecked++;
        continue;
      }
      const shown = this.shown.filter((s) => s.abilityId === ev.abilityId);
      if (def.telegraph === 'none' && shown.length === 0) {
        assert.ok(def.tags?.includes('signature'), ev.abilityId + ' dealt damage with nothing shown and is not a signature cast');
        continue;
      }
      const target = this.world.getEntity(ev.targetId);
      if (!target) continue;
      // projectiles fly through their cone telegraph; the decal is the lane set, checked by data tests
      if (def.effects.some((e) => e.type === 'projectile')) continue;
      // knockback can carry a target ~0.4 m within the tick it is hit
      const pad = target.radius + 0.6;
      assert.ok(shown.some((s) => pointInShape(s.shape, target.pos, pad)),
        ev.abilityId + ' hit ' + target.name + ' at ' + JSON.stringify(target.pos) + ' outside every shape shown for it');
      this.damageChecked++;
    }
    this.shown = [];
    for (const e of this.world.entities) {
      if (!this.ours(e.id)) continue;
      if (e.action && e.action.phase === 'windup') {
        this.windup.set(e.id, { abilityId: e.action.abilityId, tele: e.action.telegraph ? copyShape(e.action.telegraph) : null, targetId: e.action.targetId });
      }
    }
  }
}
