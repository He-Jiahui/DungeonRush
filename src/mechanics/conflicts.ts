import type { Band, PatternDef } from './library';
export interface Ask {
  body: number;
  row: PatternDef;
  time?: number;
}
export function conflict(
  asks: Ask[],
  band: Band,
  conditions: { exitArc?: boolean; affords?: Set<string>; nearGreat?: boolean; met?: ReadonlySet<string> } = {},
) {
  const n = (tag: string) => asks.filter((a) => a.row.tags.includes(tag));
  const id = (v: string) => asks.some((a) => a.row.id === v);
  if (n('bind').length > 1) return 'C1';
  if (n('soak').some((s) => n('part').some((p) => p.body !== s.body && Math.abs((s.time ?? 0) - (p.time ?? 0)) < 6)))
    return 'C2';
  if (!conditions.exitArc && asks.some((a) => 'EF'.includes(a.row.family)) && asks.some((a) => a.row.family === 'C'))
    return 'C3';
  if ((id('MP-076') && asks.some((a) => a.row.answers.includes('leave'))) || (id('MP-075') && id('MP-106')))
    return 'C4';
  if (n('tank-path').length > 1) return 'C5';
  if (
    [
      ['MP-013', 'cover:2'],
      ['MP-094', 'open:16'],
      ['MP-024', 'run:12'],
    ].some(([p, k]) => id(p) && !conditions.affords?.has(k))
  )
    return 'C6';
  if (asks.filter((a) => ['MP-042', 'MP-046'].includes(a.row.id)).length > 1 || (conditions.nearGreat && id('MP-040')))
    return 'C7';
  if (id('MP-037') && id('MP-055')) return 'C8';
  if (band < 3 && asks.filter((a) => ['MP-004', 'MP-027', 'MP-097'].includes(a.row.id)).length > 1) return 'C9';
  if (
    band < 3 &&
    conditions.met &&
    new Set(asks.map((a) => a.row.id)).size > 1 &&
    asks.some((a) => !conditions.met!.has(a.row.id))
  )
    return 'C10';
  return null;
}
