/**
 * Encounter rolls: spend a pack / wave budget from a weighted spawn table (procedural-gen weighted pick; roguelike
 * spawn-budget pattern), and lay a pack out in a loose formation around its anchor.
 */
import type { Rng, Vec2 } from '../core/types';
import type { SpawnEntry, SpawnTable } from './blueprint';

function weightedPick(rng: Rng, entries: readonly SpawnEntry[]): SpawnEntry {
  let total = 0;
  for (const e of entries) total += e.weight;
  let roll = rng.range(0, total);
  for (const e of entries) {
    roll -= e.weight;
    if (roll < 0) return e;
  }
  return entries[entries.length - 1];
}

/**
 * Enemy ids bought with `budget` (each enemy costs its forces value). An elite request is paid first.
 * Never returns fewer than two bodies, so no pack or wave is a lone minion.
 */
export function rollComposition(table: SpawnTable, budget: number, elite: boolean, rng: Rng): string[] {
  const out: string[] = [];
  const counts = new Map<string, number>();
  let left = Math.max(0, Math.floor(budget));
  if (elite) {
    out.push(table.elite.id);
    left -= table.elite.cost;
  }
  while (out.length < table.maxCount) {
    const choices = table.entries.filter((e) => e.cost <= left && (counts.get(e.id) ?? 0) < (e.max ?? Infinity));
    if (choices.length === 0) break;
    const e = weightedPick(rng, choices);
    const have = counts.get(e.id) ?? 0;
    const n = Math.max(1, Math.min(e.group ?? 1, Math.floor(left / e.cost), (e.max ?? Infinity) - have, table.maxCount - out.length));
    for (let i = 0; i < n; i++) out.push(e.id);
    counts.set(e.id, have + n);
    left -= n * e.cost;
  }
  const cheapest = table.entries.reduce((a, b) => (b.cost < a.cost ? b : a));
  while (out.length < 2) out.push(cheapest.id);
  return out;
}

/** planned forces of a composition, from table costs (used before the enemies exist) */
export function compositionCost(table: SpawnTable, ids: readonly string[]): number {
  let sum = 0;
  for (const id of ids) sum += id === table.elite.id ? table.elite.cost : (table.entries.find((e) => e.id === id)?.cost ?? 0);
  return sum;
}

/**
 * Formation slots around an anchor: the first body stands at the anchor, the rest on a loose ring (2–2.8 m)
 * with seeded angular jitter so packs do not look stamped.
 */
export function formation(anchor: Vec2, count: number, rng: Rng): Vec2[] {
  const out: Vec2[] = [{ x: anchor.x, z: anchor.z }];
  const ringCount = count - 1;
  const a0 = rng.range(0, Math.PI * 2);
  for (let i = 0; i < ringCount; i++) {
    const a = a0 + (i / Math.max(1, ringCount)) * Math.PI * 2 + rng.range(-0.25, 0.25);
    const r = rng.range(2, 2.8);
    out.push({ x: anchor.x + Math.sin(a) * r, z: anchor.z + Math.cos(a) * r });
  }
  return out;
}
