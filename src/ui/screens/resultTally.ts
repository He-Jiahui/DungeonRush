import { choiceStrip } from '../choiceStrip';
import type { RunResult } from '../../core/types';
import type { ScopeSummary, TallySummary } from '../../tally/summary';
import { t } from '../../i18n';
import { fmtPercent } from '../../i18n/numbers';
import { bossName, memberName, roomName } from '../content';
import type { UiCtx } from '../context';
import { h } from '../dom';
import { fmtClock, fmtCompact, fmtInt } from '../format';
import { accessibleRateLabel, modeLabel, rateLabel, sourceLabel } from '../tally/labels';
import { rate } from '../tally/model';
import { scopeFor } from '../tally/postRun';
import { recapEntry } from '../tally/recap';
import { breakdownTable } from './ledger';

/** Enhance the six existing columns without changing their order or adding nested rows. */
export function enrichResult(ctx: UiCtx, result: RunResult, summary: TallySummary, table: HTMLTableElement) {
  const session = ctx.app.session;
  const options = [summary.run, ...summary.encounters].map(scope => {
    const s = scope.span,
      name =
        s.kind === 'run'
          ? t('tally.span.run')
          : s.bossDefId
            ? bossName(s.bossDefId)
            : roomName(result.dungeonId, s.roomId!);
    return { value: String(s.id), label: s.attempt ? t('tally.span.attempt', {name, n:s.attempt}) : name };
  });
  const picker = choiceStrip(ctx, { key: 'result-scope', label: t('results.fights'), value: String(summary.run.span.id),
    options, onPick: value => render(scopeFor(summary, Number(value))),
  });
  const info = h('small'),
    detail = h('section', { class: 'dr-tally-details', 'data-k': 'result-detail', hidden: true }),
    recaps = h('section');
  let actor: number | null = null,
    scope = summary.run;
  const modes = ['damage', 'healing', 'taken', 'deaths', 'interrupts', 'combos'] as const;
  const fields = ['damageDone', 'healingDone', 'damageTaken', 'deaths', 'interrupts', 'combos'] as const;
  const actors = result.members;
  const nameOf = (m: (typeof actors)[number]) =>
    result.lan && m.human ? m.name : memberName(m.classKey ?? m.role, m.isPlayer, m.companionOrdinal);
  function displayDetail() {
    const member = actors.find((x) => x.id === actor);
    detail.hidden = !member;
    detail.replaceChildren();
    if (!member) return;
    const found = scope.members.find((m) => m.actor === actor);
    detail.append(
      h('h4', null, nameOf(member) + ' · ' + t('tally.detail')),
      h(
        'small',
        null,
        t('tally.col.kills') +
          ': ' +
          fmtInt(found?.kills ?? 0) +
          ' · ' +
          t('tally.col.revives') +
          ': ' +
          fmtInt(found?.revives ?? 0) +
          ' · ' +
          modeLabel('cleanses') +
          ': ' +
          fmtInt(found?.modes.cleanses?.row.total ?? 0),
      ),
    );
    for (const mode of ['damage', 'healing', 'taken'] as const) {
      const cut = found?.modes[mode];
      if (!cut) continue;
      const rows = [...cut.sources];
      if (cut.remainder.count) rows.push(['x:other', cut.remainder]);
      detail.append(
        h('strong', null, modeLabel(mode)),
        breakdownTable(mode, rows, (k) => sourceLabel(k, mode, session), cut.row.total, t('tally.source')),
      );
      if (mode === 'healing')
        detail.append(
          h(
            'small',
            null,
            t('tally.col.shielded') +
              ': ' +
              fmtCompact(cut.row.aux1) +
              ' · ' +
              t('tally.col.overhealShare') +
              ': ' +
              fmtPercent(cut.row.aux2 / Math.max(1, cut.row.total - cut.row.aux1 + cut.row.aux2)),
          ),
        );
    }
  }
  const rows = Array.from(table.tBodies[0].rows);
  const buttons = rows.map((r, i) => {
    const cell = r.cells[0],
      button = h('button', {
        class: 'dr-tally-member',
        type: 'button',
        'data-k': 'result-member',
        'aria-expanded': 'false',
        onclick: () => {
          actor = actor === actors[i].id ? null : actors[i].id;
          buttons.forEach((b, j) => b.setAttribute('aria-expanded', String(actors[j].id === actor)));
          displayDetail();
        },
      });
    button.append(...cell.childNodes);
    cell.append(button);
    return button;
  });
  function render(selected: ScopeSummary) {
    scope = selected;
    const values = actors.map((m) =>
      modes.map((mode, i) =>
        scope.span.kind === 'run'
          ? m[fields[i]]
          : (scope.members.find((a) => a.actor === m.id)?.modes[mode]?.row.total ?? 0),
      ),
    );
    rows.forEach((row, i) =>
      modes.forEach((mode, j) => {
        const cell = row.cells[j + 1],
          val = values[i][j];
        cell.querySelector('.dr-meter-val')!.textContent = j < 3 ? fmtCompact(val) : fmtInt(val);
        const bar = cell.querySelector<HTMLElement>('.dr-meter-bar');
        if (bar) bar.style.transform = 'scaleX(' + val / Math.max(1, ...values.map((v) => v[j])) + ')';
        cell.querySelector('small')?.remove();
        const per = rate(mode, val, scope.span.fightTime);
        if ((mode === 'damage' || mode === 'healing') && per !== null)
          cell.append(
            h(
              'small',
              {
                class: 'dr-tally-rate',
                'aria-label': accessibleRateLabel(mode, per),
              },
              rateLabel(mode, per),
            ),
          );
      }),
    );
    info.textContent =
      t('tally.time') +
      ': ' +
      fmtClock(scope.span.fightTime) +
      (scope.span.outcome ? ' · ' + t(`tally.outcome.${scope.span.outcome}`) : '');
    displayDetail();
    recaps.replaceChildren();
    const deaths = summary.recaps.filter((r) => scope.span.id === 0 || r.spanId === scope.span.id);
    if (deaths.length) {
      recaps.append(h('h4', null, t('tally.lastMoments')));
      for (const r of deaths) {
        if (session) recaps.append(recapEntry(session, r));
        else {
          const m = actors.find((m) => m.id === r.actor);
          recaps.append(
            h(
              'details',
              null,
              h(
                'summary',
                null,
                t('tally.recap.fell', { name: m ? nameOf(m) : t('tally.member'), time: fmtClock(r.time) }),
              ),
              h(
                'ol',
                null,
                r.lines.map((l) =>
                  h(
                    'li',
                    null,
                    fmtClock(l.secondsBefore) + ' · ' + sourceLabel(l.source, 'taken') + ' · ' + fmtCompact(l.amount),
                  ),
                ),
              ),
            ),
          );
        }
      }
    }
  }
  render(summary.run);
  return h(
    'div',
    { class: 'dr-tally-details dr-result-tally' },
    h('div', null, t('results.fights'), picker.el),
    info,
    table,
    detail,
    recaps,
  );
}
