/**
 * Arena harness for AI scenario tests: real sim + real class content, an open (or walled) test room,
 * and helpers to spawn parties / packs and step the world while collecting events.
 */
import { registerAi } from '../../src/ai';
import { createCompanionBrain } from '../../src/ai';
import { registerClassContent } from '../../src/data';
import { meta, newProfile } from '../../src/meta';
import { createWorld, registerSimContent, ST_STAGGERED } from '../../src/sim';
import { hasStatusDef } from '../../src/core/registry';
import { makeTestLayout, makeTestMemberSpec, type TestLayoutOpts } from '../../src/sim/testing';
import { SIM_DT } from '../../src/core/types';
import type { Entity, IWorld, Role, SimEvent, Vec2 } from '../../src/core/types';

export function installAll(): void {
  if (!hasStatusDef(ST_STAGGERED)) registerSimContent();
  registerClassContent();
  registerAi();
}

export function arenaWorld(seed = 1, cols = 44, rows = 44, opts: TestLayoutOpts = {}): IWorld {
  installAll();
  return createWorld({ layout: makeTestLayout(cols, rows, opts), seed });
}

/** a real class member (level-1 profile build) driven by the companion brain */
export function spawnCompanion(world: IWorld, role: Role, pos: Vec2): Entity {
  const spec = meta.buildMemberSpec(newProfile(), role, { isPlayer: false });
  const e = world.spawnPartyMember(spec, pos, 0);
  e.brain = createCompanionBrain(role);
  return e;
}

/** a brainless, very durable party member to soak hits */
export function spawnDummy(world: IWorld, pos: Vec2, maxHp = 50000): Entity {
  const spec = makeTestMemberSpec('tank', { name: 'Dummy' });
  spec.stats.maxHp = maxHp;
  spec.stats.armor = 0;
  return world.spawnPartyMember(spec, pos, 0);
}

export interface RunLog {
  events: SimEvent[];
  seconds: number;
}

/** step the world for up to `seconds` (or until `until` returns true), keeping every event */
export function run(world: IWorld, seconds: number, until?: () => boolean, onTick?: () => void): RunLog {
  const events: SimEvent[] = [];
  const ticks = Math.round(seconds / SIM_DT);
  let i = 0;
  for (; i < ticks; i++) {
    world.step(SIM_DT);
    for (const ev of world.drainEvents()) events.push(ev);
    if (onTick) onTick();
    if (until && until()) break;
  }
  return { events, seconds: (i + 1) * SIM_DT };
}

export function damageTo(log: RunLog, targetId: number, srcId?: number): number {
  let sum = 0;
  for (const ev of log.events) if (ev.type === 'damage' && ev.targetId === targetId && (srcId === undefined || ev.srcId === srcId)) sum += ev.amount;
  return sum;
}

export function allFinite(world: IWorld): boolean {
  return world.entities.every((e) => Number.isFinite(e.pos.x) && Number.isFinite(e.pos.z) && Number.isFinite(e.vel.x) && Number.isFinite(e.vel.z));
}
