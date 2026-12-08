import type { IWorld, MemberStats, RunResult, RunState } from '../core/types';

/** Seal upgrade steps from the share of the clock left: ≥ 40% → 3, ≥ 20% → 2, in time → 1, overtime → 0. */
export function upgradeFor(timeLimit: number, finalTime: number): number {
  if (!(timeLimit > 0) || finalTime > timeLimit) return 0;
  const left = (timeLimit - finalTime) / timeLimit;
  if (left >= 0.4) return 3;
  if (left >= 0.2) return 2;
  return 1;
}

/**
 * Score: a depth/affix base, scaled by how much of the clock was left (overtime decays toward 30%),
 * minus 3% per death (floored at half). A failed run keeps a quarter of the base, scaled by forces cleared.
 */
export function scoreFor(depth: number, affixCount: number, timeLimit: number, finalTime: number, deaths: number, success: boolean, forcesFrac: number): number {
  const base = 1000 * (1 + 0.15 * (Math.max(1, depth) - 1)) * (1 + 0.1 * affixCount);
  if (!success) return Math.round(base * 0.25 * Math.min(1, Math.max(0, forcesFrac)));
  const left = timeLimit > 0 ? (timeLimit - finalTime) / timeLimit : 0;
  const timeFactor = left >= 0 ? 1 + left : Math.max(0.3, 1 + left);
  return Math.max(0, Math.round(base * timeFactor * Math.max(0.5, 1 - 0.03 * deaths)));
}

export function buildResult(state: RunState, world: IWorld, success: boolean, failReason?: 'deaths' | 'abandoned'): RunResult {
  const finalTime = state.elapsed + state.penalty;
  const timed = success && finalTime <= state.timeLimit;
  const forcesFrac = state.forcesRequired > 0 ? state.forces / state.forcesRequired : 1;
  const members: MemberStats[] = world.party(true).map((e) => ({
    ...(state.options.lanSeats ? {human:e.kind==='player',seatName:e.name}:{}),
    id: e.id, partySeat: e.partySeat, companionOrdinal: e.companionOrdinal,
    name: e.name,
    role: e.role ?? state.options.role,
    specId:e.specId, classKey: e.classKey ?? e.role ?? state.options.role,
    isPlayer: e.kind === 'player',
    damageDone: Math.round(e.meters.damageDone),
    healingDone: Math.round(e.meters.healingDone),
    damageTaken: Math.round(e.meters.damageTaken),
    deaths: e.meters.deaths,
    interrupts: e.meters.interrupts,
    combos: e.meters.combos,
  }));
  const result: RunResult = {
    ...(state.options.lanSeats ? {lan:true as const}:{}),
    beats:state.beats.map(b=>({...b})),tokens:state.threadTokens,
    dungeonId: state.options.dungeonId,
    depth: state.options.depth,
    affixes: state.affixes.map((a) => a.id),
    partyMode: state.options.partyMode,
    role: state.options.role,
    specId:members.find(m=>m.partySeat===(state.options.seat ?? state.options.role))?.specId, classKey: state.options.classKey ?? state.options.role,
    success,
    timed,
    upgrade: success ? upgradeFor(state.timeLimit, finalTime) : 0,
    elapsed: state.elapsed,
    timeLimit: state.timeLimit,
    finalTime,
    deaths: state.deaths,
    deathLimit: state.deathLimit,
    forcesPct: Math.round(Math.min(1, forcesFrac) * 100),
    members,
    score: scoreFor(state.options.depth, state.affixes.length, state.timeLimit, finalTime, state.deaths, success, forcesFrac),
  };
  if (failReason) result.failReason = failReason;
  return result;
}
