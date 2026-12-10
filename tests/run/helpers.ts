import { greyWolfDungeons } from '../../src/run/dungeons/greywolf';
import { ROADS } from '../../src/run/dungeons';
/**
 * Shared fixtures for the RUN tests: brainless stand-ins for every fixed enemy id (registered only when the real
 * content is absent), a five-member test party, and a world + director built on a real dungeon layout.
 */
import { createWorld, registerSimContent } from '../../src/sim';
import { registerMechanicAbilities } from '../../src/mechanics/abilities';
import { makeTestMemberSpec } from '../../src/sim/testing';
import { hasEnemy, hasStatusDef, registerEnemies } from '../../src/core/registry';
import { companionSeats, seatRole, SIM_DT } from '../../src/core/types';
import type { EnemyDef, EnemyTier, Entity, IRunDirector, IWorld, PartyMode, Role, SimEvent, Vec2 } from '../../src/core/types';
import { buildLayout, createDirector, registerRunContent } from '../../src/run';

const STUBS: Array<[string, EnemyTier, number]> = [
  ['mob.ember.thrall', 'normal', 2], ['mob.ember.slinger', 'normal', 2], ['mob.ember.acolyte', 'normal', 3],
  ['mob.ember.hound', 'minion', 1], ['mob.ember.crusher', 'elite', 6], ['mob.ember.bomber', 'minion', 1],
  ['mob.tide.husk', 'normal', 2], ['mob.tide.spitter', 'normal', 2], ['mob.tide.chanter', 'normal', 3],
  ['mob.tide.leech', 'minion', 1], ['mob.tide.sentinel', 'elite', 6], ['mob.tide.wisp', 'minion', 1],
  ['mob.moon.vigilant', 'normal', 2], ['mob.moon.bowman', 'normal', 2], ['mob.moon.cantor', 'normal', 3],
  ['mob.moon.stalker', 'minion', 1], ['mob.moon.templar', 'elite', 6], ['mob.moon.censer', 'minion', 1],
  ['boss.dross', 'miniboss', 0], ['boss.vharn', 'boss', 0], ['boss.abbot', 'miniboss', 0], ['boss.ysolde', 'boss', 0],
  ['boss.bellwarden', 'miniboss', 0], ['boss.eclipsed', 'boss', 0],
];

for (const road of [...ROADS,...greyWolfDungeons]) {
  const costs = new Map(Object.values(road.tables).flatMap(t => [...t.entries,t.elite]).map(e => [e.id,e.cost]));
  for (const [id,cost] of costs) STUBS.push([id,cost === 6 ? 'elite' : cost === 1 ? 'minion' : 'normal',cost]);
  for (const b of road.bosses) STUBS.push([b.enemyId,b.final ? 'boss' : 'miniboss',0]);
}
let installed = false;

/** sim built-ins + run content + brainless stubs for the fixed enemy ids (registered once per process) */
export function installTestContent(): void {
  if (installed) return;
  installed = true;
  if (!hasStatusDef('st.staggered')) registerSimContent();
  registerRunContent();
  registerMechanicAbilities();
  const defs: EnemyDef[] = STUBS.filter(([id]) => !hasEnemy(id)).map(([id, tier, forces]) => ({
    id,
    name: 'Stub ' + id,
    tier,
    stats: { maxHp: tier === 'boss' ? 3000 : tier === 'miniboss' ? 1000 : tier === 'elite' ? 900 : tier === 'minion' ? 110 : 300, power: 20 },
    radius: tier === 'boss' || tier === 'miniboss' ? 1.6 : tier === 'elite' ? 0.8 : 0.5,
    abilities: [],
    brain: 'brain.none',
    forces,
    aggroRadius: 12,
    visual: { archetype: 'humanoid', primary: 0x884422, secondary: 0x222222 },
  }));
  registerEnemies(defs);
}

export interface RunFixture {
  world: IWorld;
  director: IRunDirector;
  player: Entity;
  party: Entity[];
  events: SimEvent[];
  /** one session tick: director.update → world.step, collecting events */
  tick(): SimEvent[];
  /** run n seconds of ticks */
  run(seconds: number): SimEvent[];
}

export function makeRun(dungeonId: string, opts: { seed?: number; depth?: number; partyMode?: PartyMode; role?: Role } = {}): RunFixture {
  installTestContent();
  const seed = opts.seed ?? 1;
  const layout = buildLayout(dungeonId, seed);
  const world = createWorld({ layout, seed });
  const role = opts.role ?? 'dps';
  const roles: Role[] = opts.partyMode === 'solo' ? [role] : [role, ...companionSeats(role).map(seatRole)];
  const party = roles.map((r, i) => {
    const pos: Vec2 = world.nearestWalkable({ x: layout.spawn.x + (i % 3 - 1) * 1.6, z: layout.spawn.z + Math.floor(i / 3) * 1.6 }, 0.6);
    return world.spawnPartyMember(makeTestMemberSpec(r, { isPlayer: i === 0, name: 'Test ' + r }), pos, layout.spawnYaw);
  });
  const director = createDirector(world, { dungeonId, depth: opts.depth ?? 1, role, partyMode: opts.partyMode ?? 'party', seed });
  const events: SimEvent[] = [...world.drainEvents()];
  const tick = (): SimEvent[] => {
    director.update(SIM_DT);
    world.step(SIM_DT);
    const evs = world.drainEvents();
    for (const e of evs) events.push(e);
    return evs;
  };
  const run = (seconds: number): SimEvent[] => {
    const out: SimEvent[] = [];
    for (let i = 0; i < Math.round(seconds / SIM_DT); i++) out.push(...tick());
    return out;
  };
  return { world, director, player: party[0], party, events, tick, run };
}

/** move every living party member next to p (a teleport, so tests can follow the objective without pathing) */
export function moveParty(f: RunFixture, p: Vec2): void {
  f.world.party().forEach((m, i) => f.world.teleport(m, { x: p.x + (i % 3 - 1) * 1.2, z: p.z + Math.floor(i / 3) * 1.2 }));
}

export function eventsOf<T extends SimEvent['type']>(evs: SimEvent[], type: T): Extract<SimEvent, { type: T }>[] {
  return evs.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
}
