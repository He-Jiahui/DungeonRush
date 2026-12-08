import { plate } from '../astraArt';
import {pips} from '../beatLabels';
import { t } from '../../i18n';
import { h } from '../dom';
import type { UiCtx } from '../context';
import { className, dungeonName } from '../content';
import { fmtClock } from '../format';

export function buildRecords({ app }: UiCtx) {
  const p = app.profile,
    hasBest = Object.values(p.bestDepth).some((n) => n > 0);
  const headings = [
    t('play.dungeon'),
    t('records.best'),
    t('records.steps'),
    t('records.time'),
    t('ui.class'),
    t('play.party'), t('beat.thread'),
  ];
  const rows = app.listDungeons().map((d) => {
    const r = p.records[d.id];
    const cells = [
      p.bestDepth[d.id] || t('play.notYetSealed'),
      r ? `+${r.upgrade}` : '—',
      r ? fmtClock(r.finalTime) : '—',
      r ? className(app.meta.getClass(r.classKey)) : '—',
      r ? t(r.mode === 'lan' ? 'lan.entry' : r.mode === 'party' ? 'play.party' : 'play.solo') : '—',
      r?.tokens===undefined?'—':pips(r.tokens),
    ];
    return h(
      'tr',
      null,
      h('th', { scope: 'row' }, dungeonName(d)),
      cells.map((value) => h('td', null, value)),
    );
  });
  return h(
    'section',
    { class: 'dr-panel dr-records', ...plate('plate.records') },
    h('h2', null, t('records.seal', { seal: p.sealDepth })),
    h('p', null, t('records.frontier')),
    p.timedClears || !hasBest ? h('p', null, t('records.count', { n: p.timedClears })) : null,
    !hasBest ? h('p', null, t('records.empty', { seal: p.sealDepth })) : null,
    h(
      'table',
      null,
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          headings.map((label) => h('th', { scope: 'col' }, label)),
        ),
      ),
      h('tbody', null, rows),
    ),
  );
}
