import { clearRegistries, registerAbilities, registerStatuses } from '../../src/core/registry';
import { SIM_DT } from '../../src/core/types';
import type { AbilityDef, Entity, IWorld, Role, SimEvent, StatusDef } from '../../src/core/types';
import { createWorld, registerSimContent } from '../../src/sim';
import { makeTestAbility, makeTestLayout, makeTestMemberSpec, registerTestDummy, type TestLayoutOpts } from '../../src/sim/testing';

/** fresh registries with the sim built-ins and a brainless dummy enemy */
export function resetContent(): void {
  clearRegistries();
  registerSimContent();
  registerTestDummy();
}

export interface Arena {
  world: IWorld;
  events: SimEvent[];
}

export function arena(cols = 30, rows = 30, opts: TestLayoutOpts = {}, seed = 1): Arena {
  const world = createWorld({ layout: makeTestLayout(cols, rows, opts), seed });
  const events: SimEvent[] = [];
  world.onEvent((ev) => events.push(ev));
  return { world, events };
}

export function ability(id: string, over: Partial<AbilityDef> = {}): AbilityDef {
  const def = makeTestAbility(id, over);
  registerAbilities([def]);
  return def;
}

export function status(def: Partial<StatusDef> & { id: string }): StatusDef {
  const full: StatusDef = { name: def.id, description: 'test', kind: 'debuff', duration: 5, ...def };
  registerStatuses([full]);
  return full;
}

export function member(world: IWorld, role: Role, abilities: AbilityDef[], x: number, z: number, isPlayer = false, yaw = 0): Entity {
  return world.spawnPartyMember(makeTestMemberSpec(role, { abilities, isPlayer }), { x, z }, yaw);
}

export function dummy(world: IWorld, x: number, z: number, over: Parameters<IWorld['spawnEnemy']>[2] = {}): Entity {
  return world.spawnEnemy('mob.test.dummy', { x, z }, over);
}

export function run(world: IWorld, seconds: number): void {
  const n = Math.round(seconds / SIM_DT);
  for (let i = 0; i < n; i++) world.step(SIM_DT);
}

export function ofType<T extends SimEvent['type']>(events: SimEvent[], type: T): Extract<SimEvent, { type: T }>[] {
  return events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
}
