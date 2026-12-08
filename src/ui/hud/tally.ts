import { roleArt } from '../iconArt';
import type { ISessionView, Role } from '../../core/types';
import { getClass } from '../../core/registry';
import { t } from '../../i18n';
import type { UiCtx } from '../context';
import { roleGlyph,roleStyle } from '../components';
import { Bar, flag, h, show, Txt } from '../dom';
import { fmtClock, fmtCompact, roleLabel } from '../format';
import { accessibleRateLabel, actorLabel, modeLabel, rateLabel, sourceLabel, spanLabel, tallyKeyHints } from '../tally/labels';
import { partyRows, RankOrder, rate } from '../tally/model';
import { preferences } from '../tally/preferences';

function row() {
  const name = new Txt(h('span', { 'aria-hidden': 'true' }), true),
    number = new Txt(h('b', { 'aria-hidden': 'true' })),
    bar = new Bar('dr-tally-meter');
  const mark = h('span');
  return { name, number, bar, mark, role: undefined as Role | undefined, el: h('div', { class: 'dr-tally-row', role: 'group' }, bar.el, h('span', {class:'dr-tally-name'}, mark, name.el), number.el) };
}
export class TallyDock {
  readonly el = h('section', { class: 'dr-hud-tally', role: 'group', hidden: true });
  private title?: Txt;
  readonly notice = new Txt(h('span', { class: 'dr-tally-sr', role: 'status', 'aria-live': 'polite' }));
  private lines: ReturnType<typeof row>[] = [];
  private order = new RankOrder();
  private clock = 0;
  private rankAt = -Infinity;
  private ranking: readonly number[] = [];
  private refreshed = -Infinity;
  private revision = -1;
  private signature = '';
  private bound?: ISessionView;
  private readonly narrow = matchMedia('(max-width:560px)');
  private readonly compact = matchMedia('(max-width:1050px)');
  readonly state = { mode: '', span: '', rows: [] as string[], refreshMs: 0, visible: false, refreshes: 0 };
  constructor(private ctx: UiCtx) {}
  update(dt: number, s: ISessionView, visible: boolean) {
    const saved = this.ctx.app.profile.settings.tally;
    const on = visible && !this.narrow.matches && saved?.show !== false && saved?.view !== 'hidden';
    show(this.el, on);
    if (this.state.visible && !on && visible && saved?.view === 'hidden') this.notice.set(t('tally.view.hidden'));
    if (!this.state.visible && on) this.signature = '';
    this.state.visible = on;
    if (!on) return;
    const p = preferences(this.ctx.app, s);
    this.clock += dt;
    const view = s.tally,
      id = p.span === 'run' ? 0 : (view?.currentSpanId() ?? -1);
    const stale = !!s.networked && !!view?.stale?.(performance.now());
    const signature = [p.mode, p.view, p.span, id, this.compact.matches, stale].join(':');
    const changed = signature !== this.signature || s !== this.bound;
    const rev = view?.revision ?? s.world.tick;
    if (!changed && (this.clock - this.refreshed < 0.25 || this.revision === rev)) return;
    const start = performance.now();
    if (!this.title) {
      this.title = new Txt(h('strong'));
      this.lines = Array.from({ length: 6 }, row);
      this.el.append(this.title.el, ...this.lines.map((r) => r.el));
    }
    if (changed) {
      this.order = new RankOrder();
      this.rankAt = -Infinity;
    }
    this.refreshed = this.clock;
    this.signature = signature;
    this.revision = rev;
    this.bound = s;
    const span = view?.spans().find((x) => x.id === id),
      mode = modeLabel(p.mode),
      scope = view ? spanLabel(s, span) : t('tally.span.run');
    this.title.set(
      mode +
        ' · ' +
        scope +
        (span ? ' · ' + fmtClock(span.fightTime) : '') +
        (stale ? ' · ' + t('tally.waitingForHost') : ''),
    );
    flag(this.el, 'is-quiet', stale || (!!view && view.spans().at(-1)?.end != null));
    if (changed) {
      this.el.title = tallyKeyHints(this.ctx.app.input);
      this.el.setAttribute('aria-label', t('tally.a11y.panel', { mode, span: scope }));
      this.notice.set(t('tally.a11y.changed', { mode, span: scope }) + ' · ' + t(`tally.view.${p.view}`));
    }
    const rows: { role?: Role; name: string; value: string; spokenValue?: string; fraction: number; style?: string; self?: boolean }[] = [];
    if (p.view === 'party' || this.compact.matches || !view) {
      const due = this.clock - this.rankAt >= 1,
        party = partyRows(s, id, p.mode, due);
      if (due) {
        this.ranking = this.order.update(
          party.map((v) => v.entity.id),
          this.clock,
        );
        this.rankAt = this.clock;
      }
      const order = this.ranking,
        max = Math.max(0, ...party.map((e) => e.value));
      for (const [index, actor] of order.entries()) {
        const entry = party.find((v) => v.entity.id === actor);
        if (!entry) continue;
        const { entity: e, value } = entry,
          self = actor === s.playerId;
        if (this.compact.matches && !self) continue;
        const total = fmtCompact(value),
          per = rate(p.mode, value, span?.fightTime ?? 0),
          death =
            p.mode === 'deaths'
              ? view
                  ?.recaps()
                  .filter((r) => r.actor === actor && (id === 0 || r.spanId === id))
                  .at(-1)
              : undefined;
        rows.push({
          role: e.role ?? 'dps',
          name:
            index +
            1 +
            ' ' +
            actorLabel(s, e) +
            (self ? t('results.you') : '') +
            (s.networked && e.kind === 'companion' ? ' · ' + t('lan.aiTag') : ''),
          value:
            total +
            (per === null ? '' : ' · ' + rateLabel(p.mode, per)) +
            (death ? ' · ' + fmtClock(death.time) : ''),
          spokenValue:
            per !== null && (p.mode === 'healing' || p.mode === 'damage')
              ? total + ' · ' + accessibleRateLabel(p.mode, per)
              : undefined,
          fraction: max ? value / max : 0,
          self,
          style: roleStyle(getClass(e.classKey ?? e.role ?? 'dps')),
        });
      }
    } else {
      const items = [...view.bySource(id, p.mode, s.playerId)].sort(
        (a, b) => b[1].total - a[1].total || a[0].localeCompare(b[0]),
      );
      const total = view.totals(id, p.mode).get(s.playerId)?.total ?? 0;
      const add = (name: string, value: number) =>
        rows.push({
          name,
          value: fmtCompact(value) + ' · ' + Math.round((100 * value) / (total || 1)) + '%',
          fraction: value / (total || 1),
        });
      items.slice(0, 5).forEach(([key, v]) => add(sourceLabel(key, p.mode, s), v.total));
      if (items.length > 5)
        add(
          t('tally.src.other'),
          items.slice(5).reduce((n, [, r]) => n + r.total, 0),
        );
    }
    if (!rows.length || id < 0) {
      rows.length = 0;
      rows.push({ name: t('tally.empty'), value: '', fraction: 0 });
    }
    this.lines.forEach((line, i) => {
      const data = rows[i];
      show(line.el, !!data);
      if (!data) return;
      if (data.role !== line.role) {
        line.role = data.role;
        line.mark.replaceChildren(...(data.role ? [roleArt(data.role)] : []));
      }
      line.name.set(data.name);
      line.number.set(data.value);
      const label = ((data.role ? roleLabel(data.role) + ' ' : '') + data.name + ' ' + (data.spokenValue ?? data.value)).trimEnd();
      if (line.el.ariaLabel !== label) line.el.ariaLabel = label;
      line.bar.set(data.fraction);
      flag(line.el, 'is-self', !!data.self);
      if (data.style && line.el.getAttribute('style') !== data.style) line.el.setAttribute('style', data.style);
    });
    Object.assign(this.state, {
      mode: p.mode,
      span: scope,
      rows: rows.map((r) => r.name + ' ' + r.value),
      refreshMs: performance.now() - start,
      refreshes: this.state.refreshes + 1,
    });
  }
}
