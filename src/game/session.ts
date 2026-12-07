/**
 * A game session = one dungeon run: world + party + director.
 * Headless-safe (no DOM, no three.js): the browser app and the node bot tests share this code path.
 */
import { hashString, vadd, yawDir } from '../core/math';
import { CLASS_ROLE, ROLES, SIM_DT, isClassKey } from '../core/types';
import type { ClassKey, Entity, IGameSession, IRunDirector, IWorld, Profile, Role, RunOptions, RunState, SimEvent, Vec2 } from '../core/types';
import { hasClass } from '../core/registry';
import { installContent } from '../content';
import { COMPANION_NAMES } from '../data';
import { createWorld } from '../sim';
import { meta } from '../meta';
import { createAutoplayBrain, createCompanionBrain } from '../ai';
import { buildLayout, createDirector } from '../run';

/** the player's class for a run; throws a clear Error when it is unknown, unregistered or does not fill options.role */
export function playerClassOf(options: RunOptions): ClassKey {
  const key: unknown = options.classKey ?? options.role;
  if (!isClassKey(key)) throw new Error('unknown class "' + String(key) + '"');
  if (CLASS_ROLE[key] !== options.role) throw new Error('class "' + key + '" fills the ' + CLASS_ROLE[key] + ' seat, not the ' + options.role + ' seat the run was started for');
  if (!hasClass(key)) throw new Error('class "' + key + '" is not registered (its kit is not installed)');
  return key;
}

/**
 * The class an AI companion plays in a seat: the run's pick, else the profile's, else the founding class. A pick that
 * is unregistered or belongs to another seat falls back to the founding class (whose key is the seat itself).
 */
export function companionClassFor(seat: Role, options: RunOptions, profile: Profile | null): ClassKey {
  for (const pick of [options.companions?.[seat], profile?.companions?.[seat]]) {
    if (isClassKey(pick) && CLASS_ROLE[pick] === seat && hasClass(pick)) return pick;
  }
  return seat;
}

class GameSession implements IGameSession {
  readonly options: RunOptions;
  readonly world: IWorld;
  readonly director: IRunDirector;
  readonly playerId: number;

  constructor(options: RunOptions, world: IWorld, director: IRunDirector, playerId: number) {
    this.options = options;
    this.world = world;
    this.director = director;
    this.playerId = playerId;
  }
  get run(): RunState {
    return this.director.state;
  }
  get player(): Entity {
    const e = this.world.getEntity(this.playerId);
    if (!e) throw new Error('player entity missing');
    return e;
  }
  step(): SimEvent[] {
    this.director.update(SIM_DT);
    this.world.step(SIM_DT);
    return this.world.drainEvents();
  }
}

/**
 * Seed of a run that was not given one. A founding-class run with founding companions hashes exactly what it always
 * did (balance tests pin those seeds); a class or companion pick that differs from its seat's founding class is mixed in.
 * Companion picks are read from options only (createSession passes the resolved party) and count only in party mode.
 */
export function defaultSeed(options: RunOptions): number {
  let key = options.dungeonId + '#' + options.depth + '#' + options.role + '#' + options.partyMode;
  const cls = options.classKey ?? options.role;
  if (cls !== options.role) key += '#c=' + cls;
  if (options.partyMode === 'party') {
    for (const seat of ROLES) {
      const pick = options.companions?.[seat];
      if (seat !== options.role && pick !== undefined && pick !== seat) key += '#' + seat + '=' + pick;
    }
  }
  return hashString(key);
}

export function createSession(options: RunOptions, profile: Profile): IGameSession {
  installContent();
  const playerCls = playerClassOf(options);
  const party: { seat: Role; cls: ClassKey }[] = [{ seat: options.role, cls: playerCls }];
  if (options.partyMode === 'party') {
    for (const seat of ROLES) if (seat !== options.role) party.push({ seat, cls: companionClassFor(seat, options, profile) });
  }
  const companions: Partial<Record<Role, ClassKey>> = {};
  for (const m of party.slice(1)) companions[m.seat] = m.cls;
  // the session keeps the resolved picks, so "run again" and the seed see the party that actually played
  options = { ...options, classKey: playerCls, ...(options.partyMode === 'party' ? { companions } : {}) };
  const seed = options.seed ?? defaultSeed(options);
  const layout = buildLayout(options.dungeonId, seed);
  const world = createWorld({ layout, seed });

  const fwd = yawDir(layout.spawnYaw);
  const right: Vec2 = { x: -fwd.z, z: fwd.x };
  // player in front, companions flanking slightly behind
  const offsets: Vec2[] = [
    { x: 0, z: 0 },
    vadd({ x: right.x * 1.8, z: right.z * 1.8 }, { x: -fwd.x * 1.6, z: -fwd.z * 1.6 }),
    vadd({ x: -right.x * 1.8, z: -right.z * 1.8 }, { x: -fwd.x * 1.6, z: -fwd.z * 1.6 }),
  ];

  let playerId = -1;
  const getRun = (): RunState | null => holder.director?.state ?? null;
  const holder: { director: IRunDirector | null } = { director: null };

  party.forEach(({ seat: role, cls }, i) => {
    const isPlayer = i === 0;
    const spec = meta.buildMemberSpec(profile, cls, { isPlayer, playerRole: playerCls });
    if (!isPlayer) spec.name = COMPANION_NAMES[cls];
    const pos = world.nearestWalkable(vadd(layout.spawn, offsets[i]), 0.6);
    const ent = world.spawnPartyMember(spec, pos, layout.spawnYaw);
    if (isPlayer) {
      playerId = ent.id;
      if (options.autoplay) ent.brain = createAutoplayBrain(role, getRun);
    } else {
      ent.brain = createCompanionBrain(role);
    }
  });

  const director = createDirector(world, options);
  holder.director = director;
  return new GameSession(options, world, director, playerId);
}
