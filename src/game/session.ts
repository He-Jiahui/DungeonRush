/**
 * A game session = one dungeon run: world + party + director.
 * Headless-safe (no DOM, no three.js): the browser app and the node bot tests share this code path.
 */
import { hashString, vadd, yawDir } from '../core/math';
import { SIM_DT } from '../core/types';
import type { Entity, IGameSession, IRunDirector, IWorld, Profile, Role, RunOptions, RunState, SimEvent, Vec2 } from '../core/types';
import { installContent } from '../content';
import { createWorld } from '../sim';
import { meta } from '../meta';
import { createAutoplayBrain, createCompanionBrain } from '../ai';
import { buildLayout, createDirector } from '../run';

const ALL_ROLES: readonly Role[] = ['tank', 'dps', 'healer'];
const COMPANION_NAMES: Record<Role, string> = { tank: 'Orrin', dps: 'Vesh', healer: 'Maelis' };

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

export function defaultSeed(options: RunOptions): number {
  return hashString(options.dungeonId + '#' + options.depth + '#' + options.role + '#' + options.partyMode);
}

export function createSession(options: RunOptions, profile: Profile): IGameSession {
  installContent();
  const seed = options.seed ?? defaultSeed(options);
  const layout = buildLayout(options.dungeonId, seed);
  const world = createWorld({ layout, seed });

  const roles: Role[] = options.partyMode === 'party' ? [options.role, ...ALL_ROLES.filter((r) => r !== options.role)] : [options.role];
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

  roles.forEach((role, i) => {
    const isPlayer = i === 0;
    const spec = meta.buildMemberSpec(profile, role, { isPlayer, playerRole: options.role });
    if (!isPlayer) spec.name = COMPANION_NAMES[role];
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
