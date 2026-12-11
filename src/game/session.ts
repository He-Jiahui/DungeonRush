import { sealDepth } from '../core/sealDepth';
import { applySealPressure } from '../run/sealPressure';
import {specOf,specRole} from '../core/specs';
import {localGearPlan,lanGearPlan,plannedItems} from '../meta/gearPlan';
/**
 * A game session = one dungeon run: world + party + director.
 * Headless-safe (no DOM, no three.js): the browser app and the node bot tests share this code path.
 */
import { hashString, vadd, yawDir } from '../core/math';
import { CLASS_ROLE, PARTY_SEATS, companionSeats, seatRole, SIM_DT, isClassKey } from '../core/types';
import { readSummary } from '../meta/summary';
import { buildMemberSpecFromSummary, companionBuildFromHumans } from '../meta/progression';
import type {
  SeatSpec,
  PartyMemberSpec,
  ClassKey,
  Entity,
  IGameSession,
  IRunDirector,
  IWorld,
  CompanionPicks,
  PartySeat,
  Profile,
  RunOptions,
  RunState,
  SimEvent,
  Vec2,
} from '../core/types';
import { FORMATION, companionSpec, resolveCompanion, SEAT_DEFAULTS } from '../core/party';
import { hasClass } from '../core/registry';
import { installContent } from '../content';
import { COMPANION_NAMES, companionOrdinalsFor } from '../data';
import { createWorld } from '../sim';
import { meta } from '../meta';
import { createAutoplayBrain, createCompanionBrain } from '../ai';
import { buildLayout, createDirector } from '../run';
import { Ledger } from '../tally/ledger';
import { buildTallySummary } from '../tally/summary';

/** the player's class for a run; throws a clear Error when it is unknown, unregistered or does not fill options.role */
export function playerClassOf(options: RunOptions): ClassKey {
  const key: unknown = options.classKey ?? options.role;
  if (!isClassKey(key)) throw new Error('unknown class "' + String(key) + '"');
  if (!hasClass(key)) throw new Error('class "' + key + '" is not registered (its kit is not installed)');
  const role=specRole({classKey:key,spec:options.spec ?? 0});
  if(role!==options.role) throw new Error(`class "${key}" fills the ${role} seat, not the ${options.role} seat the run was started for`);
  return key;
}

class GameSession implements IGameSession {
  readonly tally?: Ledger;
  readonly options: RunOptions;
  readonly world: IWorld;
  readonly director: IRunDirector;
  readonly playerId: number;

  constructor(options: RunOptions, world: IWorld, director: IRunDirector, playerId: number, observe = true) {
    this.options = options;
    this.world = world;
    this.director = director;
    this.playerId = playerId;
    if (observe) {
      const ledger = this.tally = new Ledger(world,director.state);
      world.onEvent(event => { if(event.type==='runComplete')event.result.tally=buildTallySummary(ledger); });
    }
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
    this.tally?.tick();
    return this.world.drainEvents();
  }
}

// Keep the legacy three keys in their historical order, independently of display order.
const SEED_SEAT_ORDER: readonly PartySeat[] = ['tank', 'dps', 'healer', 'dps2', 'dps3'];

/**
 * Seed of a run that was not given one. A founding-class run with default companions hashes exactly what it always
 * did (balance tests pin those seeds); a class or companion pick that differs from its seat's default is mixed in.
 * Companion picks are read from options only (createSession passes the resolved party) and count only in party mode.
 */
export function defaultSeed(options: RunOptions): number {
  let key = options.dungeonId + '#' + options.depth + '#' + options.role + '#' + options.partyMode;
  const cls = options.classKey ?? options.role;
  if (cls !== options.role) key += '#c=' + cls;
  if(options.spec)key+='#spec='+options.spec;
  if(options.loadout && options.loadout.join(',')!==specOf({classKey:cls,spec:options.spec ?? 0}).defaultLoadout.join(','))key+='#skills='+options.loadout.join(',');
  if (options.partyMode === 'party') {
    for (const seat of SEED_SEAT_ORDER) {
      if (seat === options.role) continue;
      if(options.companionSpecs?.[seat])key+='#'+seat+':spec='+options.companionSpecs[seat];
      const pick = options.companions?.[seat];
      if (pick !== undefined && pick !== SEAT_DEFAULTS[seat]) key += '#' + seat + '=' + pick;
    }
  }
  return hashString(key);
}

export function createSession(options: RunOptions, profile: Profile, observe = true, layoutFor = buildLayout): IGameSession {
  installContent();
  const playerCls = playerClassOf(options);
  const party: { seat: PartySeat; cls: ClassKey }[] = [{ seat: options.role, cls: playerCls }];
  const companions: Partial<CompanionPicks> = {};
  const companionSpecs:NonNullable<RunOptions['companionSpecs']>={};
  if (options.partyMode === 'party') {
    for (const seat of companionSeats(options.role)) {
      const cls = resolveCompanion(seat, options.companions?.[seat], profile.companions[seat]);
      const saved=options.companionSpecs?.[seat] ?? profile.companionSpecs?.[seat];
      companionSpecs[seat] = companionSpec(seat, cls, saved);
      companions[seat] = cls;
      party.push({ seat, cls });
    }
  }
  // Run again and the seed use the four picks actually fielded, independent of future profile edits.
  options = { ...options,companionLead:profile.settings.companionLead??'auto', spec:options.spec ?? 0,loadout:[...(options.loadout ?? profile.roles[playerCls].specs?.[options.spec ?? 0]?.loadout ?? specOf({classKey:playerCls,spec:options.spec ?? 0}).defaultLoadout)], companionSpecs, classKey: playerCls, companions: options.partyMode === 'party' ? companions : undefined };
  const plan = options.partyMode === 'party' ? localGearPlan(profile,playerCls,companions,options.role,companionSpecs) : {};
  return assemble(options, party, companionOrdinalsFor(companionSeats(options.role), companions), (seat, cls) =>
    meta.buildMemberSpec(profile, cls, { isPlayer: seat === options.role, playerRole: playerCls,loan:plan[seat] && plannedItems(plan[seat]),spec:seat===options.role?options.spec:companionSpecs[seat],loadout:seat===options.role?options.loadout:undefined }),
  observe, layoutFor);
}
export function createLanSession(
  options: RunOptions,
  seats: SeatSpec[],
  aiPicks: Partial<CompanionPicks> = {},
): IGameSession {
  installContent();
  seats = seats.map((s) => {
    if (
      !PARTY_SEATS.includes(s.seat) ||
      !isClassKey(s.classKey) ||
      !hasClass(s.classKey) ||
      specRole({classKey:s.classKey,spec:s.summary.spec??0}) !== seatRole(s.seat)
    )
      throw new Error('Invalid seat or class');
    const summary = readSummary(s.summary, s.classKey,s.summary.spec??0);
    if (!summary) throw new Error('Invalid class summary');
    return { ...s, summary:{...summary,spec:s.summary.spec,loadout:s.summary.loadout} };
  });
  const plan = lanGearPlan(seats,aiPicks,options.companionSpecs);
  const humans = new Map(seats.map((s) => [s.seat, s]));
  if (!seats.length || humans.size !== seats.length) throw new Error('Expected unique human seats');
  const view = options.seat ?? seats[0].seat;
  const leader = humans.get(view);
  if (!leader) throw new Error('View seat must be occupied');
  const party = [view, ...PARTY_SEATS.filter((s) => s !== view)].map((seat) => ({
    seat,
    cls: humans.get(seat)?.classKey ?? resolveCompanion(seat, aiPicks[seat]),
  }));
  const lanSeats = Object.fromEntries(party.map((s) => [s.seat, s.cls])) as CompanionPicks;
  options = {
    ...options,
    partyMode: 'party',
    seat: view,
    role: seatRole(view),
    classKey: leader.classKey,spec:leader.summary.spec??0,loadout:leader.summary.loadout?[...leader.summary.loadout]:undefined,
    companions: undefined,
    lanSeats,
    seed: options.seed ?? Math.floor(Math.random() * 0x100000000),
  };
  return assemble(
    options,
    party,
    companionOrdinalsFor(
      PARTY_SEATS.filter((s) => !humans.has(s)),
      lanSeats,
    ),
    (seat, cls) => {
      const human = humans.get(seat);
      if (!human)
        return companionBuildFromHumans(
          seats.map((s) => s.summary),
          cls, companionSpec(seat, cls, options.companionSpecs?.[seat]), plannedItems(plan[seat]!),
        );
      const spec = buildMemberSpecFromSummary(human.summary, cls);
      if (human.name) spec.name = human.name;
      return spec;
    },
  );
}
function assemble(
  options: RunOptions,
  party: { seat: PartySeat; cls: ClassKey }[],
  ordinals: Partial<Record<PartySeat, number>>,
  specFor: (seat: PartySeat, cls: ClassKey) => PartyMemberSpec,
  observe = true,
  layoutFor = buildLayout,
): IGameSession {
  options = {...options, depth:sealDepth(options.depth)};
  const seed = options.seed ?? defaultSeed(options);
  const layout = layoutFor(options.dungeonId, seed);
  const world = createWorld({layout,seed,depth:options.depth});

  const fwd = yawDir(layout.spawnYaw);
  const right: Vec2 = { x: -fwd.z, z: fwd.x };
  let playerId = -1;
  const getRun = (): RunState | null => holder.director?.state ?? null;
  const holder: { director: IRunDirector | null } = { director: null };

  party.forEach(({ seat, cls }, i) => {
    const role = seatRole(seat);
    const spec = specFor(seat, cls);
    applySealPressure(spec, options.depth, layout.rooms.length >= 8, options.partyMode === 'solo');
    const isPlayer = spec.isPlayer;
    const number = ordinals[seat];
    if (!isPlayer) spec.name = COMPANION_NAMES[cls] + (number ? ' ' + number : '');
    const off = i === 0 ? { x: 0, z: 0 } : FORMATION[seat];
    const pos = world.nearestWalkable(
      vadd(layout.spawn, { x: right.x * off.x + fwd.x * off.z, z: right.z * off.x + fwd.z * off.z }),
      0.6,
    );
    const ent = world.spawnPartyMember(spec, pos, layout.spawnYaw);
    ent.partySeat = seat;
    if (number) ent.companionOrdinal = number;
    if (isPlayer) {
      if (i === 0) playerId = ent.id;
      if (options.autoplay) ent.brain = createAutoplayBrain(role, getRun);
    } else {
      ent.brain = createCompanionBrain(role,{depth:options.autoplay?undefined:options.depth,lead:options.companionLead,getRun});
    }
  });

  const director = createDirector(world, options);
  holder.director = director;
  return new GameSession(options, world, director, playerId, observe);
}
