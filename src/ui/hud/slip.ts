import type { ISessionView } from '../../core/types';
import { t } from '../../i18n';
import type { UiCtx } from '../context';
import { h, show } from '../dom';
import { fmtClock, fmtCompact, fmtInt } from '../format';
import { bossName, roomName } from '../content';
import { modeLabel } from '../tally/labels';
import { preferences } from '../tally/preferences';
import { partyRows } from '../tally/model';
import { slipVisible } from '../tally/postRun';

export class FightSlip {
  readonly el = h('aside', { class: 'dr-toast dr-tally-slip', hidden: true });
  private key = '';
  private readonly narrow = matchMedia('(max-width:560px)');
  constructor(private ctx: UiCtx) {}
  update(s: ISessionView, visible: boolean) {
    const view = s.tally,
      spans = view?.spans();
    if (
      !view ||
      !spans ||
      !visible ||
      this.ctx.app.profile.settings.tally?.slips === false ||
      this.narrow.matches
    ) {
      show(this.el, false);
      return;
    }
    let span;
    for (let i = spans.length - 1; i > 0; i--) {
      const f = spans[i];
      if (f.end !== null && s.world.time - f.end >= 4) break;
      if (slipVisible(f, s.world.time)) {
        span = f;
        break;
      }
    }
    show(this.el, !!span);
    if (!span) return;
    const mode = preferences(this.ctx.app, s).mode,
      key = [s.playerId, span.id, span.end, mode].join(':');
    if (key === this.key) return;
    this.key = key;
    const name = span.bossDefId ? bossName(span.bossDefId) : roomName(s.run.info.id, span.roomId!),
      time = fmtClock(span.fightTime);
    const title =
      span.outcome === 'wipe' && span.kind === 'boss'
        ? t('tally.slip.wipe', { boss: name, pct: fmtInt(span.bossHpPctAtEnd ?? 0), time })
        : span.outcome === 'defeated'
          ? t('tally.slip.bossDown', { boss: name, time })
          : span.outcome === 'cleared'
            ? t('tally.slip.arena', { room: name, time })
            : name + ' · ' + t(`tally.outcome.${span.outcome ?? 'ended'}`) + ' · ' + time;
    const sum = (m: 'damage' | 'deaths') => [...view.totals(span.id, m).values()].reduce((v, r) => v + r.total, 0);
    const ranked = partyRows(s, span.id, mode);
    this.el.replaceChildren(
      h('strong', null, t('tally.slip.title') + ' · ' + title),
      h(
        'div',
        null,
        t('tally.partyLine', {
          rate: span.fightTime >= 1 ? fmtCompact(sum('damage') / span.fightTime) : '—',
          deaths: fmtInt(sum('deaths')),
        }),
      ),
      h(
        'small',
        null,
        t('tally.slip.you', {
          rank: ranked.findIndex((x) => x.entity.id === s.playerId) + 1,
          n: ranked.length,
          mode: modeLabel(mode),
        }),
      ),
    );
  }
}
