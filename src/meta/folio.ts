import type { ISessionView, Profile, SimEvent } from '../core/types';
import { entityPatterns } from '../mechanics/signs';
import { hasEnemy } from '../core/registry';
import { pattern, overlays } from '../mechanics/library';
import { vdist } from '../core/math';
export interface Leaf {
  s: 0 | 1 | 2;
  met: number;
  felled: number;
  depth: number;
  first: number;
  attempts: number;
}
export interface Folio {
  leaves: Record<string, Leaf>;
  rows: Record<string, 1 | 2>;
  kits: Record<string, 1>;
}
export const emptyFolio = (): Folio => ({ leaves: {}, rows: {}, kits: {} });
const leaf = (): Leaf => ({ s: 0, met: 0, felled: 0, depth: 0, first: 0, attempts: 0 });
export function readFolio(value: unknown) {
  const f = emptyFolio();
  if (!value || typeof value !== 'object') return f;
  const src = value as Partial<Folio>;
  for (const [id, v] of Object.entries(src.leaves ?? {})) {
    if (!/^(mob|boss|add)\.[\w.-]+$/.test(id) || !v || typeof v !== 'object') continue;
    const l = leaf();
    for (const k of ['met', 'felled', 'depth', 'first', 'attempts'] as const)
      l[k] = Number.isSafeInteger(v[k]) ? Math.max(0, Math.min(k === 'depth' || k === 'first' ? 999 : 1e7, v[k])) : 0;
    l.s = v.s === 2 ? 2 : l.met ? 1 : 0;
    f.leaves[id] = l;
  }
  for (const [key, v] of Object.entries(src.rows ?? {})) {
    const [id, p] = key.split('|');
    if (f.leaves[id] && pattern(p) && (v === 1 || v === 2)) f.rows[key] = v;
  }
  for (const o of overlays) if (src.kits?.[o.id] === 1) f.kits[o.id] = 1;
  return f;
}
const runs = new WeakMap<ISessionView, { f: Folio; seen: Set<number>; limits: Map<string, number> }>();
export function observeFolio(s: ISessionView, events: readonly SimEvent[]) {
  if (s.options.autoplay || !s.player?.alive || s.player.downed) return;
  let run = runs.get(s);
  if (!run) {
    run = { f: emptyFolio(), seen: new Set(), limits: new Map() };
    runs.set(s, run);
  }
  const { f, seen, limits } = run;
  for (const e of s.world.entities) {
    if (
      e.team !== 'hostile' ||
      vdist(e.pos, s.player.pos) > 40 ||
      !hasEnemy(e.defId) ||
      (!e.inCombat && !events.some((ev) => ev.type === 'death' && ev.id === e.id))
    )
      continue;
    const l = (f.leaves[e.defId] ??= leaf());
    if (!seen.has(e.id)) {
      seen.add(e.id);
      l.met++;
      l.s = 1;
      l.depth = s.options.depth;
      l.first = s.options.depth;
      if (e.tier === 'boss') l.attempts++;
    }
    limits.set(
      e.defId,
      e.tags.includes('rank.great') || e.tier === 'boss' || e.tier === 'miniboss'
        ? 1
        : e.tier === 'elite' || e.tags.includes('rank.duty')
          ? 3
          : 10,
    );
    for (const tag of e.tags) {
      const id = tag.replace(/^kit\./, 'great.');
      if (overlays.some((o) => o.id === id)) f.kits[id] = 1;
    }
    for (const ev of events) {
      if (ev.type === 'death' && ev.id === e.id) {
        l.felled++;
        if (ev.killerId === s.playerId)
          for (const row of entityPatterns(e)) if (row.answers.includes('kill')) f.rows[e.defId + '|' + row.id] = 2;
      }
      if ((ev.type === 'abilityStart' || ev.type === 'interrupted') && ev.id === e.id) {
        const id = e.abilities.find((a) => a.def.id === ev.abilityId)?.def.pattern;
        if (id) {
          const k = e.defId + '|' + id;
          if (ev.type === 'abilityStart') f.rows[k] ??= 1;
          else if (ev.byId === s.playerId) f.rows[k] = 2;
        }
      }
    }
  }
}
export function commitFolio(s: ISessionView, p: Profile) {
  const run = runs.get(s);
  if (!run || s.options.autoplay) return;
  runs.delete(s);
  const save = (p.folio ??= emptyFolio());
  for (const [id, delta] of Object.entries(run.f.leaves)) {
    const l = (save.leaves[id] ??= leaf());
    l.met += delta.met;
    l.felled += delta.felled;
    l.attempts += delta.attempts;
    l.first ||= delta.first;
    l.depth = Math.max(l.depth, delta.depth);
    l.s = l.s === 2 || l.felled >= (run.limits.get(id) ?? 10) || l.attempts >= 3 ? 2 : 1;
  }
  for (const [key, n] of Object.entries(run.f.rows)) save.rows[key] = Math.max(n, save.rows[key] ?? 0) as 1 | 2;
  Object.assign(save.kits, run.f.kits);
}
