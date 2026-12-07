import type { RunResult } from '../../core/types';
import { buildTallySummary, type TallySummary } from '../../tally/summary';
import type { Span, TallyView } from '../../tally/types';

export const resultSummary = (result: RunResult, view?: TallyView) =>
  result.tally ?? (view?.spans().length ? buildTallySummary(view) : undefined);
export const scopeFor = (summary: TallySummary, id: number) =>
  summary.encounters.find((e) => e.span.id === id) ?? summary.run;
export const slipVisible = (s: Span, now: number) =>
  s.end !== null && now >= s.end && now - s.end < 4 && !s.finalBoss && (s.kind === 'arena' || s.kind === 'boss');
