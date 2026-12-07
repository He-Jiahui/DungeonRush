import type { ISessionView } from '../../core/types';
import { t } from '../../i18n';
import type { DeathRecap, DeathRecapLine } from '../../tally/types';
import { h, show } from '../dom';
import { fmtClock, fmtCompact, fmtInt } from '../format';
import { actorLabel, peerLabel, sourceLabel } from './labels';

export function killingBlow(s: ISessionView, r: DeathRecap): string {
  const line = r.lines.find((l) => l.lethal);
  return line
    ? t('tally.recap.felledBy', {
        source: peerLabel(line.peer, s, 'taken'),
        ability: sourceLabel(line.source, 'taken', s),
      })
    : t('tally.recap.none');
}
function recapLine(s: ISessionView, l: DeathRecapLine) {
  const healing = l.kind === 'heal';
  return h(
    'li',
    null,
    fmtClock(l.secondsBefore) +
      ' · ' +
      t(healing ? 'tally.heal' : 'tally.hit') +
      ' ' +
      fmtCompact(l.amount) +
      ' · ' +
      sourceLabel(l.source, healing ? 'healing' : 'taken', s) +
      ' · ' +
      peerLabel(l.peer, s, healing ? 'healing' : 'taken') +
      ' · ' +
      t('tally.recap.left', { pct: fmtInt((100 * l.hpAfter) / Math.max(1, l.hpMax)) }),
  );
}
export const recapLines = (s: ISessionView, r: DeathRecap) =>
  h(
    'ol',
    null,
    r.lines.map((l) => recapLine(s, l)),
  );
export function recapEntry(s: ISessionView, r: DeathRecap) {
  const actor = s.world.getEntity(r.actor);
  return h(
    'details',
    null,
    h(
      'summary',
      null,
      t('tally.recap.fell', { name: actor ? actorLabel(s, actor) : t('tally.member'), time: fmtClock(r.time) }),
    ),
    h('p', null, killingBlow(s, r)),
    recapLines(s, r),
  );
}
/** Only the summary is announced. The detailed log is outside both live regions. */
export class DownedRecap {
  readonly el = h('aside', { class: 'dr-tally-recap', hidden: true, 'aria-label': t('tally.lastMoments') });
  readonly status = h('span', { class: 'dr-tally-sr', role: 'status', 'aria-live': 'polite' });
  private last?: DeathRecap;
  update(s: ISessionView, visible: boolean) {
    const down = visible && s.run.phase === 'active' && !s.player.alive;
    let recap: DeathRecap | undefined;
    const recaps = down ? s.tally?.recaps() : undefined;
    if (recaps)
      for (let i = recaps.length - 1; i >= 0; i--)
        if (recaps[i].actor === s.playerId) {
          recap = recaps[i];
          break;
        }
    show(this.el, !!recap);
    if (recap === this.last) return;
    this.last = recap;
    if (!recap) {
      this.status.textContent = '';
      return;
    }
    this.el.replaceChildren(h('strong', null, t('tally.lastMoments')), recapLines(s, recap));
    this.status.textContent = killingBlow(s, recap);
  }
}
