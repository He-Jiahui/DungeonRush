import { MODES, type DeathRecap, type Span, type TallyMode, type TallyRow, type TallyView } from './types';
import { emptyRow } from './store';

export interface MemberSummary {
  actor: number;
  kills: number;
  revives: number;
  modes: Partial<Record<TallyMode, { row: TallyRow; sources: [string, TallyRow][]; remainder: TallyRow }>>;
}
export interface ScopeSummary {
  span: Span;
  members: MemberSummary[];
  damage: number;
  deaths: number;
}
export interface TallySummary {
  run: ScopeSummary;
  encounters: ScopeSummary[];
  recaps: DeathRecap[];
}

/** Read only through the public view, so an ended session and a LAN result use the same cut. */
export function buildTallySummary(view: TallyView): TallySummary {
  const scope = (span: Span): ScopeSummary => {
    const members = new Map<number, MemberSummary>();
    const member = (actor: number) => {
      let m = members.get(actor);
      if (!m) {
        m = {
          actor,
          kills: view.kills(span.id).get(actor) ?? 0,
          revives: view.revives(span.id).get(actor) ?? 0,
          modes: {},
        };
        members.set(actor, m);
      }
      return m;
    };
    for (const actor of view.kills(span.id).keys()) member(actor);
    for (const actor of view.revives(span.id).keys()) member(actor);
    let damage = 0,
      deaths = 0;
    for (const mode of MODES)
      for (const [actor, row] of view.totals(span.id, mode)) {
        const ranked = [...view.bySource(span.id, mode, actor)].sort(
          (a, b) => b[1].total - a[1].total || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0),
        );
        const sources: [string, TallyRow][] = ranked.slice(0, 6).map(([k, r]) => [k, { ...r }]);
        const remainder = emptyRow();
        for (const [, r] of ranked.slice(6)) {
          remainder.total += r.total;
          remainder.count += r.count;
          remainder.crits += r.crits;
          remainder.biggest = Math.max(remainder.biggest, r.biggest);
          remainder.aux1 += r.aux1;
          remainder.aux2 += r.aux2;
        }
        member(actor).modes[mode] = { row: { ...row }, sources, remainder };
        if (mode === 'damage') damage += row.total;
        else if (mode === 'deaths') deaths += row.total;
      }
    return { span: { ...span }, members: [...members.values()].sort((a, b) => a.actor - b.actor), damage, deaths };
  };
  const spans = view.spans();
  return {
    run: scope(spans[0]),
    encounters: spans.filter((s) => s.kind === 'boss' || s.kind === 'arena').map(scope),
    recaps: view.recaps().map((r) => ({ ...r, lines: r.lines.map((l) => ({ ...l })) })),
  };
}
