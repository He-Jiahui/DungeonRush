import { sealDepth } from '../core/sealDepth';
import { SLOT_WEIGHT } from '../data/gear/budget';
import type { Item, PartyMemberSpec } from '../core/types';

/** Equipped item level for a clean, fast run, indexed by seal depth. */
const targetLevels = [0, 0, 0, 13, 14, 17, 26, 27, 28, 30, 30];
export function targetItemLevel(depth: number): number {
  const floor = sealDepth(depth);
  return targetLevels[floor] ?? 30 + (floor - 10) * 3;
}

/** Use the same slot weights as the equipment screen. Empty slots contribute zero. */
export function sealEquipment(items: readonly Item[]) {
  let weightedLevel = 0;
  let reinforcedWeight = 0;
  for (const item of items) {
    const weight = SLOT_WEIGHT[item.slot];
    weightedLevel += item.ilvl * weight;
    if (item.grade !== 'white') reinforcedWeight += weight;
  }
  return { level: weightedLevel / 4.8, reinforced: Math.min(1, reinforcedWeight / 4.8) };
}

/** Resolve personal resistance and damage once, after actual equipment loans, on the local or LAN host. */
export function applySealPressure(member: PartyMemberSpec, depth: number, longRoute: boolean, solo: boolean) {
  const target = targetItemLevel(depth);
  if (!target || !member.sealEquipment) return;
  const { level, reinforced } = member.sealEquipment;
  const missing = Math.max(0, target - level);
  const early = depth <= 4;
  const deficit = Math.min(depth >= 6 ? 3.5 : 2, missing / (early ? 5 : 2) + (early ? 0 : 1 - reinforced));
  const mastery = Math.min(1, Math.max(0, (level - 10) / 20)) * reinforced / (1 + 2 * missing);
  // Early long routes already require four graded encounters and a miniboss before the guardian.
  const enduranceRun = (longRoute || solo) && early;
  const exposure = solo && early ? .25 : enduranceRun ? .45 : early ? 2.5 : 1.7;
  const soloEndurance = solo && longRoute && early ? (depth === 3 ? .80 : .62) : 1;
  member.stats.damageTakenMult *= soloEndurance * (1 + deficit * exposure) / (1 + 1.8 * mastery);
  // A solo seat must also supply the group's healing, interrupts and objective interactions.
  const soloOutput = solo ? 1 + (early ? .32 : .65 * Math.min(1, mastery * 2)) : 1;
  member.stats.damageDealtMult *= soloOutput * (1 + .80 * mastery) / (1 + deficit * (enduranceRun ? .13 : .74));
}
