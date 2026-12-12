import type { Profile, Rng, Role, RunResult, RewardSummary } from '../core/types';
import { applyRunResult } from '../meta/rewards';
import type { LobbyState } from './protocol';
export function settle(
  p: Profile,
  shared: RunResult,
  role: Role,
  flags: { assisted: boolean; abandoned: boolean; connected: boolean },
  rng: Rng,
  runId?: string,
) {
  const result = { ...shared, role, partyMode: 'party' as const, lan: true as const };
  const reason =
    flags.abandoned || !flags.connected || result.failReason === 'abandoned'
      ? 'abandoned'
      : flags.assisted || result.depth > p.sealDepth
        ? 'assisted'
        : undefined;
  const alreadyPaid = !!runId && p.lanApplied.includes(runId);
  const reward: RewardSummary =
    reason || alreadyPaid
      ? {
          unrewarded: reason,
          xpGained: 0,
          levelsGained: 0,
          shards: 0,
          items: [],
          sealDepth: p.sealDepth,
          sealDelta: 0,
          newBest: false,
        }
      : applyRunResult(p, result, rng);
  if (runId && !alreadyPaid && !reason) p.lanApplied = [...p.lanApplied, runId].slice(-32);
  return { result, reward, alreadyPaid };
}
export function invite(address: string, code: string) {
  if (
    !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*|\[[0-9a-f:.]+\])(?::[0-9]{1,5})?$/i.test(
      address,
    )
  )
    return null;
  try {
    const url = new URL('https://' + address);
    if (url.port === '0') return null;
    if (url.hostname === 'localhost' || url.hostname === '[::1]' || /^127\.\d+\.\d+\.\d+$/.test(url.hostname))
      return new URL('http://' + address).origin + '/';
    return url.origin + '/';
  } catch {
    return null;
  }
}
export function seatAction(phase: LobbyState['phase'], unseated: boolean, occupied: boolean, reserved: boolean) {
  return phase === 'running' ? (unseated && !occupied && !reserved ? 'take' : 'wait') : occupied ? 'swap' : 'claim';
}
