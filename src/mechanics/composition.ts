import index from '../../design/PATTERNS-INDEX.json';
import { getAbility, getEnemy } from '../core/registry';
import type { Rng } from '../core/types';
import type { SpawnTable } from '../run/blueprint';
import { rollComposition } from '../run/encounters';
import { asks, fits, planPack, type Body, type Draw } from './packs';
import { conflict, type Ask } from './conflicts';
import { bandOf, pattern, severityOf, type Band } from './library';

export const nativeExceptions = index.band1Grandfather;
export interface Site extends Draw {
  dungeon: string;
  site: string;
  seed: number;
  required: string[];
  table: SpawnTable;
  budget: number;
  /** Posted actors, ambush slots and pressure groups retain their authored count. */
  fixed?: boolean;
}
export function carried(bodies: Body[]): Ask[] {
  return bodies.flatMap(({ id, opts }, body) => {
    const e = getEnemy(id);
    const ids = new Set(
      [...e.abilities, ...(opts.abilities ?? [])]
        .map((a) => getAbility(a).pattern)
        .concat(
          e.patterns ?? [],
          (opts.tags ?? []).filter((t) => t.startsWith('pattern.')).map((t) => t.slice(8)),
        ),
    );
    return [...ids].flatMap((id) => {
      const row = pattern(id);
      return row ? [{ body, row }] : [];
    });
  });
}
function variants(s: Site) {
  return nativeExceptions.variants.filter(
    (r) =>
      r.depths.includes(s.depth) &&
      r.dungeon === s.dungeon &&
      r.site === s.site &&
      r.phase === s.phase &&
      (r.seed === undefined || r.seed === s.seed) &&
      r.required.every((id) => s.required.includes(id)),
  );
}
export function nativeException(bodies: Body[], s: Site, rows = carried(bodies)) {
  if (
    bandOf(s.depth) !== 1 ||
    bodies.some((b) => b.opts.abilities?.length || b.opts.tags?.some((t) => /^(rank\.|pattern\.)/.test(t)))
  )
    return;
  const moves: Record<string, Record<string, string>> = nativeExceptions.moves;
  return variants(s).find((r) => {
    const members = Object.entries(r.members).filter((e): e is [string, number] => typeof e[1] === 'number');
    if (
      bodies.length !== members.reduce((sum, [, n]) => sum + n, 0) ||
      !members.every(([id, n]) => bodies.filter((b) => b.id === id).length === n)
    )
      return false;
    return (
      bodies.every((b, i) => {
        const expected = moves[b.id],
          actual = getEnemy(b.id).abilities.filter((a) => getAbility(a).pattern);
        return (
          !!expected &&
          actual.length === Object.keys(expected).length &&
          actual.every((a) => expected[a] === getAbility(a).pattern) &&
          rows.filter((r) => r.body === i).every((r) => Object.values(expected).includes(r.row.id))
        );
      }) && !conflict(rows, 1)
    );
  });
}
export function legal(bodies: Body[], s: Site) {
  const band = bandOf(s.depth),
    limit = (s.solo ? Math.max(1, band - 1) : band) as Band,
    rows = carried(bodies);
  return (rows.every((a) => a.row.minBand <= band) && fits(rows, limit, s.met)) || !!nativeException(bodies, s, rows);
}
const plain = (ids: string[]): Body[] => ids.map((id) => ({ id, opts: {} }));
/** The last decision before spawning. Rank selection alone cannot validate native moves or duplicated bodies. */
export function composeEncounter(base: string[], s: Site, rng: Rng): Body[] {
  const candidate = (ids: string[], recipe?: number) => {
    if (s.fixed) return plain(ids);
    const chosen = planPack(
      ids,
      { ...s, lead: s.required.find((id) => s.table.entries.some((e) => e.id === id)), recipe: recipe ?? s.recipe },
      rng,
    );
    // A generated Led Pack buys its elite from the encounter budget as an authored Led Pack does.
    if (!s.elite && chosen.some((b) => b.opts.tags?.includes('recipe.PR-04'))) {
      if (s.table.elite.cost + Math.min(...s.table.entries.map((e) => e.cost)) > s.budget)
        return planPack(ids, { ...s, recipe: 1 }, rng);
      const paid = rollComposition(s.table, s.budget, true, rng, s.required[0]);
      return planPack(paid, { ...s, elite: true, recipe: 4, lead: s.required[0] }, rng);
    }
    return chosen;
  };
  const band = bandOf(s.depth),
    limit = s.solo ? Math.max(1, band - 1) : band;
  const finish = (bodies: Body[]) => {
    for (const opts of new Set(bodies.map((b) => b.opts))) {
      const tags = (opts.tags ??= []);
      if (!tags.some((t) => t.startsWith('recipe.')))
        tags.push(
          'recipe.PR-' + (s.court ? '13' : s.site.includes('#wave') ? '12' : s.patrol ? '09' : s.elite ? '04' : '01'),
        );
      if (!tags.some((t) => t.startsWith('budget.')))
        tags.push('budget.' + (s.small ? asks.smallKicks : asks.kicks)[limit - 1]);
    }
    return bodies;
  };
  const keep = (bs: Body[]) => s.required.every((id) => bs.some((b) => b.id === id));
  const first = candidate(base);
  if (keep(first) && legal(first, s)) return finish(first);
  // Prefer the observed seed-specific founding composition when the original roll has those species.
  for (const v of variants(s).sort((a, b) => Number(b.seed !== undefined) - Number(a.seed !== undefined))) {
    if (v.seed !== undefined && !Object.keys(v.members).every((id) => base.includes(id))) continue;
    const ids = Object.entries(v.members).flatMap(([id, n]) => Array<string>(n ?? 0).fill(id));
    const bs = plain(ids);
    if (!keep(bs) || !nativeException(bs, s)) continue;
    // Preserve density-neutral totals when the documented encounter has a repeated escort.
    for (const b of bs) {
      const count = bs.filter((x) => x.id === b.id).length,
        sources = base.filter((id) => id === b.id).length;
      if (count > 1 && sources > 0 && sources < count) {
        b.opts.hpMult = b.opts.dmgMult = sources / count;
        b.opts.forces = (getEnemy(b.id).forces * sources) / count;
      }
    }
    return finish(bs);
  }
  const elite = s.elite === true,
    lead = s.required.find((id) => s.table.entries.some((e) => e.id === id));
  if (!s.fixed)
    for (let i = 0; i < 12; i++) {
      const draw = rollComposition(s.table, s.budget, elite, rng, lead),
        bs = candidate(draw, elite ? 4 : 2);
      if (keep(bs) && legal(bs, s)) return finish(bs);
    }
  // Finite local fallback: retain the required natives and try each local escort as the sole lesson.
  // Preserve the original authored size for ambush posts, and do not mint forces or duplicate a capped entry.
  const req = [...s.required],
    ordered = [...new Set([...base, ...s.table.entries.map((e) => e.id)])].filter((id) =>
      s.table.entries.some((e) => e.id === id),
    );
  for (const id of ordered) {
    const chosen = [...req];
    for (let i = chosen.length; i < base.length; i++) {
      const next = [id, ...ordered].find((k) => {
        const e = s.table.entries.find((e) => e.id === k)!;
        return chosen.filter((x) => x === k).length < (e.max ?? Infinity) && legal(plain([...chosen, k]), s);
      });
      if (!next) break;
      chosen.push(next);
    }
    if (!chosen.length || (s.fixed && chosen.length !== base.length)) continue;
    const bs = candidate(chosen, elite ? 4 : 1);
    if (keep(bs) && legal(bs, s)) return finish(bs);
    const fallback = plain(chosen);
    if (legal(fallback, s)) return finish(fallback);
  }
  // A higher-band mandatory encounter may conflict with C10 or the Breaker limit. t726u
  // does not authorize removing its lead or extending its exception. The audit reports this gap.
  if (band === 1) throw new Error(`No permitted Band 1 formation for ${s.dungeon}:${s.site}: ${s.required}`);
  return finish(plain(base));
}
export function costs(rows: Ask[], band: Band) {
  const sevs = [...new Set(rows.map((a) => a.row))].map((r) => severityOf(r, band));
  return { ask: sevs.reduce((n, s) => n + asks.weight[s], 0), breakers: sevs.filter((s) => s === 'breaker').length };
}
