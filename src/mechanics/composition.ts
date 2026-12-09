import { hashString } from '../core/math';
import { AIM, DIRGE, WEAK_LINK } from './pressure';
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
      [...(opts.nativeAbilities ?? e.abilities), ...(opts.abilities ?? [])]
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
    bodies.some(
      (b) =>
        b.opts.nativeAbilities !== undefined ||
        b.opts.abilities?.length ||
        b.opts.tags?.some((t) => /^(rank\.|pattern\.)/.test(t)),
    )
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
/** Density redistributes the original ordinary bodies' total statistics, even after a legality redraw. */
function restoreOrdinaryTotals(base: string[], bodies: Body[], s: Site): void {
  if (
    bandOf(s.depth) !== 1 ||
    bodies.some((b) => getEnemy(b.id).tier === 'elite' || b.opts.tags?.some((t) => t.startsWith('rank.'))) ||
    base.some((id) => getEnemy(id).tier === 'elite')
  )
    return;
  const totals = (group: Body[]) =>
    group.reduce(
      (sum, { id, opts }) => {
        const e = getEnemy(id);
        sum[0] += e.stats.maxHp * (opts.hpMult ?? 1);
        sum[1] += e.stats.power * (opts.dmgMult ?? 1);
        sum[2] += opts.forces ?? e.forces;
        return sum;
      },
      [0, 0, 0],
    );
  const target = totals(plain(base)),
    actual = totals(bodies);
  if (target.every((n, i) => Math.abs(n - actual[i]) < 1e-8)) return;
  for (const b of bodies) {
    const opts = b.opts;
    b.opts = {
      ...opts,
      hpMult: ((opts.hpMult ?? 1) * target[0]) / actual[0],
      dmgMult: actual[1] ? ((opts.dmgMult ?? 1) * target[1]) / actual[1] : 1,
      forces: actual[2] ? ((opts.forces ?? getEnemy(b.id).forces) * target[2]) / actual[2] : 0,
    };
  }
}

/** Redraw the actual equipped cards. Traits remain intrinsic. An enemy without an executable
 * native kit (for example a bomber without Fuse) can never fill a slot in this draw. */
function nativeLesson(base: string[], s: Site, requiredPatterns: ReadonlySet<string> = new Set()): Body[] | undefined {
  const source = plain(base),
    rows = carried(source);
  const ordered = [...new Set(rows.map((a) => a.row.id))];
  // Prefer one of the lead's moves and use the encounter seed to vary lessons between runs.
  const rotation = Math.abs(s.seed) % Math.max(1, ordered.length);
  const leadPatterns = new Set(carried(plain(s.required)).map((a) => a.row.id));
  const choices = [...ordered.slice(rotation), ...ordered.slice(0, rotation)].sort(
    (a, b) => Number(leadPatterns.has(b)) - Number(leadPatterns.has(a)),
  );
  function equip(ids: Set<string>) {
    const bodies: Body[] = [];
    for (const id of base) {
      const def = getEnemy(id),
        kit = def.abilities.filter((a) => {
          const p = getAbility(a).pattern;
          return !p || ids.has(p);
        });
      if (!kit.length) return;
      bodies.push({ id, opts: kit.length === def.abilities.length ? {} : { nativeAbilities: kit } });
    }
    return bodies;
  }
  // Start with a single-pattern lesson and add back compatible cards in priority order.
  for (const first of choices) {
    const ids = new Set([...requiredPatterns, first]);
    let selected = equip(ids);
    if (!selected || !legal(selected, s)) continue;
    for (const extra of choices) {
      if (ids.has(extra)) continue;
      ids.add(extra);
      const next = equip(ids);
      if (next && legal(next, s)) selected = next;
      else ids.delete(extra);
    }
    return selected;
  }
}

/** Buy an elite pressure cast with actual pack capacity. If the intact kit does not fit, a
 * non-fixed elite may exchange its own special; escorts, Great kits and native exceptions stay authored. */
function equipElitePressure(bodies: Body[], s: Site, band: Band) {
  const carrier = bodies.find(b => getEnemy(b.id).tier === 'elite' && !b.opts.tags?.includes('rank.great'));
  if (!carrier || nativeException(bodies, s)) return;
  const original = carrier.opts;
  const native = original.nativeAbilities ?? getEnemy(carrier.id).abilities;
  // Stable across redraws and independent of the director's encounter RNG.
  const siteKey = hashString(`${s.seed}:${s.site}`) >>> 16;
  const mark = band === 1 ? AIM : WEAK_LINK;
  const moves = (siteKey & 1) ? [mark, DIRGE] : [DIRGE, mark];
  const equip = (ids: string[], moves: string[]) => {
    carrier.opts = { ...original, nativeAbilities: ids, abilities: [...new Set([...(original.abilities ?? []), ...moves])] };
    if (legal(bodies, s)) return true;
    carrier.opts = original; return false;
  };
  // Never change a required native just to buy a second Breaker. The same legality test accounts for Solo and C10.
  if (band >= 3 && equip(native, moves)) return;
  if (moves.some(id => equip(native, [id]))) return;
  if (s.fixed || original.abilities?.length) return;
  for (const replaced of native.filter(id => getAbility(id).pattern)) {
    const kept = native.filter(id => id !== replaced);
    if (kept.length && moves.some(id => equip(kept, [id]))) return;
  }
}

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
    // t729s4815 changes only the equipped Crusher at these two authored anchors.
    // Apply after the draw to preserve its escorts, density and RNG consumption.
    if (s.dungeon === 'dg.emberfall' && s.depth === 4 && (s.site === 'gallery@65,81' || s.site === 'gallery@79,73')) {
      for (const body of bodies) {
        if (body.id !== 'mob.ember.crusher') continue;
        body.opts = { ...body.opts, nativeAbilities: ['e.crusher.maul'] };
        delete body.opts.abilities;
        if (body.opts.tags) body.opts.tags = body.opts.tags.filter(tag => !tag.startsWith('pattern.'));
      }
    } else equipElitePressure(bodies, s, band);
    restoreOrdinaryTotals(base, bodies, s);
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
  // Ordinary Band 1 redraws keep the authored roster and its original totals whenever possible.
  if (band === 1 && !elite) {
    const lesson = nativeLesson(base, s);
    if (lesson) return finish(lesson);
  }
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
  function redrawLesson(requiredPatterns?: ReadonlySet<string>): Body[] | undefined {
    const lesson = nativeLesson(base, s, requiredPatterns);
    if (lesson || s.fixed) return lesson;
    for (const entry of s.table.entries) {
      const escort = [...req];
      while (escort.length < base.length && escort.filter((id) => id === entry.id).length < (entry.max ?? Infinity))
        escort.push(entry.id);
      if (escort.length < 2) continue;
      const selected = nativeLesson(escort, s, requiredPatterns);
      if (selected && keep(selected)) return selected;
    }
  }
  // Try every local escort with the required elite's complete kit before thinning native cards.
  const elites = plain(req.filter((id) => getEnemy(id).tier === 'elite'));
  if (elites.length && legal(elites, s)) {
    const signatures = new Set(carried(elites).map(({ row }) => row.id));
    const intact = redrawLesson(signatures);
    if (intact) return finish(intact);
  }
  const lesson = redrawLesson();
  if (lesson) return finish(lesson);
  throw new Error(
    `No legal formation for ${s.dungeon}:${s.site} at depth ${s.depth} (${s.solo ? 'solo' : 'party'}), required ${s.required.join(', ')}`,
  );
}
export function costs(rows: Ask[], band: Band) {
  const sevs = [...new Set(rows.map((a) => a.row))].map((r) => severityOf(r, band));
  return { ask: sevs.reduce((n, s) => n + asks.weight[s], 0), breakers: sevs.filter((s) => s === 'breaker').length };
}
