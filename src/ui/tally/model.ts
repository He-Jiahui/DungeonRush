import type { ISessionView, Role } from '../../core/types';
import { MODES, type TallyMode } from '../../tally/types';

export type TallyLayout = 'party' | 'mine' | 'hidden';
export const defaultMode = (role: Role): TallyMode =>
  role === 'tank' ? 'taken' : role === 'healer' ? 'healing' : 'damage';
export const rate = (mode: TallyMode, total: number, seconds: number) =>
  seconds >= 1 && (mode === 'damage' || mode === 'taken' || mode === 'healing') ? total / seconds : null;
export function cycleMode(mode: TallyMode, direction: number, detailed: boolean): TallyMode {
  const modes: readonly TallyMode[] = detailed ? MODES : MODES.filter((m) => m !== 'cleanses');
  return modes[(modes.indexOf(mode) + direction + modes.length) % modes.length];
}
export function cycleView(view: TallyLayout, solo: boolean): TallyLayout {
  return view === 'hidden' ? (solo ? 'mine' : 'party') : view === 'party' && !solo ? 'mine' : 'hidden';
}

/** Keep a new ordering only after it has remained the candidate for a full second. */
export class RankOrder {
  private order: number[] = [];
  private candidate: number[] = [];
  private since = 0;
  update(next: number[], now: number): readonly number[] {
    const same = (a: number[], b: number[]) => a.length === b.length && a.every((id, i) => id === b[i]);
    if (next.length !== this.order.length || next.some((id) => !this.order.includes(id))) this.order = next.slice();
    if (!same(next, this.candidate)) {
      this.candidate = next.slice();
      this.since = now;
    }
    if (now - this.since >= 1 && !same(this.order, next)) this.order = next.slice();
    return this.order;
  }
}

const fields = {
  damage: 'damageDone',
  healing: 'healingDone',
  taken: 'damageTaken',
  interrupts: 'interrupts',
  combos: 'combos',
  deaths: 'deaths',
} as const;
export function partyRows(session: ISessionView, span: number, mode: TallyMode, ranked = true) {
  const rows = session.tally?.totals(span, mode);
  const result = session.world
    .party(true)
    .map((entity) => ({
      entity,
      value: rows ? (rows.get(entity.id)?.total ?? 0) : mode === 'cleanses' ? 0 : entity.meters[fields[mode]],
    }));
  return ranked ? result.sort((a, b) => b.value - a.value || a.entity.id - b.entity.id) : result;
}
