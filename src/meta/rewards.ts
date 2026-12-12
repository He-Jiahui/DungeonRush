import { sealDepth } from '../core/sealDepth';
import {getClass,hasClass} from '../core/registry';
import {specsFor} from '../core/specs';
/**
 * End-of-run rewards: XP to the played class, shards, loot and seal progression.
 *
 *  XP      = (100 + 40·depth) × (timed success 1.25 + 0.15·upgrade | overtime success 1 | failed 0.45 | abandoned 0.2)
 *  Shards  = success: 15 + 5·depth + 8·upgrade; failed: 5 + 2·depth; abandoned: 2
 *  Loot    = success: 1 (+1 timed, +1 at upgrade ≥ 2, +1 at depth ≥ 5); failed by deaths: 1; abandoned: none.
 *            luck = 0.6·depth + 1.5·upgrade + (timed ? 2 : 0) shifts rarity upward; a timed clear guarantees rare+.
 *  Seal    = a timed success sets sealDepth = max(sealDepth, depth + upgrade); it never goes down.
 */
import type { ClassKey, Profile, RewardSummary, Rng, RunResult } from '../core/types';
import { CLASS_ROLE, isClassKey } from '../core/types';
import { INVENTORY_CAP, rollLoot, salvageValue, storedLootCount } from './gear';
import { addXp } from './progression';

/** the class a result was played as: its classKey when that fills the result's seat, else the seat's founding class */
export function playedClass(result: RunResult): ClassKey {
  const k = result.classKey;
  return isClassKey(k) && (CLASS_ROLE[k] === result.role || (hasClass(k) && specsFor(getClass(k)).some(s=>s.id===result.specId && s.role===result.role))) ? k : result.role;
}

export function applyRunResult(p: Profile, result: RunResult, rng: Rng): RewardSummary {
  const cls = playedClass(result);
  const depth = sealDepth(result.depth);
  const upgrade = result.success && result.timed ? Math.min(3, Math.max(0, Math.floor(result.upgrade || 0))) : 0;
  const abandoned = !result.success && result.failReason === 'abandoned';

  const xpMult = result.success ? (result.timed ? 1.25 + 0.15 * upgrade : 1) : abandoned ? 0.2 : 0.45;
  const xpGained = Math.round((100 + 40 * depth) * xpMult);
  const levelsGained = addXp(p, cls, xpGained);

  let shards = result.success ? 15 + 5 * depth + 8 * upgrade : abandoned ? 2 : 5 + 2 * depth;

  const sources: (0|2|4)[] = abandoned ? [] : [result.success ? 4 : 0];
  if (result.success) {
    if (result.timed) sources.push(2);
    if (upgrade >= 2) sources.push(2);
    if (depth >= 3) sources.push(0);
    if (depth >= 5) sources.push(0);
  }
  const rolled = rollLoot(p, rng, {
    cls, role:result.role, specId:result.specId, depth, count:sources.length, sealUpgrade:upgrade,
    sources, luck: 0.6 * depth + 1.5 * upgrade + (result.timed && result.success ? 2 : 0), guaranteeRare: result.success && result.timed,
  });
  const items = [];
  const free = INVENTORY_CAP - storedLootCount(p);
  for (const item of rolled) {
    if (items.length < free) {
      p.inventory.push(item);
      items.push(item);
    } else {
      shards += salvageValue(item);
    }
  }
  p.shards += shards;

  const oldSeal = p.sealDepth;
  let newBest = false;
  if (result.success && result.timed) {
    p.sealDepth = sealDepth(Math.max(p.sealDepth, depth + upgrade));
    const best = p.bestDepth[result.dungeonId] ?? 0;
    const prior = p.records[result.dungeonId];
    p.timedClears++;
    if (depth > best || (depth === best && (!prior || upgrade > prior.upgrade ||
      (upgrade === prior.upgrade && result.finalTime < prior.finalTime)))) {
      p.records[result.dungeonId] = {tokens:result.tokens,depth, upgrade, finalTime:result.finalTime, classKey:cls,
        mode:result.lan ? 'lan' : result.partyMode, at:new Date().toISOString()};
    }
    if (depth > (p.bestDepth[result.dungeonId] ?? 0)) {
      p.bestDepth[result.dungeonId] = depth;
      newBest = true;
    }
  }
  if (result.success) p.runsCompleted += 1;
  p.lastClass = cls;
  p.lastRole = result.role;
  p.lastDungeon = result.dungeonId;
  p.lastPartyMode = result.partyMode;

  return { xpGained, levelsGained, shards, items, sealDepth: p.sealDepth, sealDelta: p.sealDepth - oldSeal, newBest };
}
