/**
 * Encounter rolls: spend a pack / wave budget from a weighted spawn table (procedural-gen weighted pick; roguelike
 * spawn-budget pattern), and lay a pack out in a loose formation around its anchor.
 */
import type { PartyMode, Rng, Vec2 } from '../core/types';
import { getEnemy } from '../core/registry';
import type { PackSpec, SpawnEntry, SpawnTable } from './blueprint';

export function tableForMode(table: SpawnTable, mode: PartyMode): SpawnTable {
  if (!table.entries.some(entry => entry.byMode?.[mode])) return table;
  return {
    ...table,
    entries: table.entries.map(entry => ({ ...entry, ...entry.byMode?.[mode] })),
  };
}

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
export function rollComposition(table: SpawnTable, budget: number, elite: boolean, rng: Rng, lead?: string): string[] {
  const out: string[] = [];
  const counts = new Map<string, number>();
  let left = Math.max(0, Math.floor(budget));
  if (elite) {
    const pick = table.elitePool?.length ? weightedPick(rng, table.elitePool) : table.elite;
    out.push(pick.id);
    left -= pick.cost;
  }
  if (lead) {
    const entry = table.entries.find(e => e.id === lead);
    if (!entry) throw new Error(`Missing guaranteed encounter entry ${lead}`);
    out.push(lead);
    counts.set(lead, 1);
    left -= entry.cost;
  }
  while (out.length < Math.min(7, table.maxCount)) {
    const choices = table.entries.filter((e) => e.cost <= left && (counts.get(e.id) ?? 0) < (e.max ?? Infinity));
    if (choices.length === 0) break;
    const e = weightedPick(rng, choices);
    const have = counts.get(e.id) ?? 0;
    const n = Math.max(1, Math.min(e.group ?? 1, Math.floor(left / e.cost), (e.max ?? Infinity) - have, Math.min(7, table.maxCount) - out.length));
    for (let i = 0; i < n; i++) out.push(e.id);
    counts.set(e.id, have + n);
    left -= n * e.cost;
  }
  const cheapest = table.entries.reduce((a, b) => (b.cost < a.cost ? b : a));
  while (out.length < 2) out.push(cheapest.id);
  return out;
}

/**
 * The fewest forces rollComposition can return for this budget. It stops when what is left is under the cheapest
 * cost, at the body cap, or when every affordable entry is at its max (then at least the cheapest entries are all
 * bought), and it always fields at least two bodies (the elite first when asked).
 */
export function minRolledForces(table: SpawnTable, budget: number, elite: boolean): number {
  const cheapest = table.entries.reduce((m, e) => Math.min(m, e.cost), Infinity);
  if (!Number.isFinite(cheapest)) return 0;
  const head = elite ? (table.elitePool?.length ? Math.min(...table.elitePool.map(e => e.cost)) : table.elite.cost) : 0;
  const underSpent = Math.max(0, Math.floor(Number.isFinite(budget) ? budget : 0)) - (cheapest - 1);
  const capped = head + Math.max(0, Math.min(7, table.maxCount) - (elite ? 1 : 0)) * cheapest;
  let exhausted = head;
  for (const e of table.entries) if (e.cost === cheapest) exhausted += (e.max ?? Infinity) * e.cost;
  const twoBodies = head + (elite ? 1 : 2) * cheapest;
  return Math.max(twoBodies, Math.min(underSpent, capped, exhausted));
}

/** planned forces of a composition, from table costs (used before the enemies exist) */
export function compositionCost(table: SpawnTable, ids: readonly string[]): number {
  let sum = 0;
  for (const id of ids) sum += id === table.elite.id ? table.elite.cost : (table.elitePool?.find(e => e.id === id)?.cost ?? table.entries.find((e) => e.id === id)?.cost ?? 0);
  return sum;
}

/**
 * Formation slots around an anchor: the first body stands at the anchor, the rest on a loose ring (2–2.8 m)
 * with seeded angular jitter so packs do not look stamped.
 */
export function formation(anchor: Vec2, count: number, rng: Rng, spec: Pick<PackSpec, 'formation'|'posts'|'facing'> = {}, ids: string[] = []): Vec2[] {
  if (spec.formation === 'posts') {
    if (!spec.posts || spec.posts.length < count) throw new Error('Each guard needs an authored post');
    return spec.posts.slice(0, count).map(p => ({ ...p }));
  }
  if (spec.formation === 'ranks' || spec.formation === 'scatter') {
    const yaw = spec.facing ?? 0;
    const back = ids.map(id => ['caster','shooter','caller','summoner','controller','warcaster'].includes(getEnemy(id).role ?? ''));
    const row = [0,0];
    return Array.from({length:count}, (_,i) => {
      const rank = Number(back[i] ?? false);
      const width = back.filter(v => Number(v) === rank).length;
      const x = spec.formation === 'scatter' ? (i%3-1)*5+rng.range(-.3,.3) : (row[rank]++-(width-1)/2)*2.5;
      const z = spec.formation === 'scatter' ? (Math.floor(i/3)-1)*5+rng.range(-.3,.3) : -4.5*rank;
      return {x:anchor.x+x*Math.cos(yaw)+z*Math.sin(yaw), z:anchor.z-x*Math.sin(yaw)+z*Math.cos(yaw)};
    });
  }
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
