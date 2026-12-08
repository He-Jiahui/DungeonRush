import type { ISessionView } from '../../core/types';
import { t } from '../../i18n';
import { fmtPercent } from '../../i18n/numbers';
import { MODES, type DeathRecap, type TallyMode, type TallyRow } from '../../tally/types';
import type { UiCtx } from '../context';
import { h } from '../dom';
import { fmtClock, fmtCompact, fmtInt } from '../format';
import { actorLabel, modeLabel, peerLabel, sourceLabel, spanLabel } from '../tally/labels';
import { partyRows } from '../tally/model';
import { preferences, setTallyPreferences } from '../tally/preferences';
import { recapEntry } from '../tally/recap';

export function breakdownTable(
  mode: TallyMode,
  entries: readonly (readonly [string, TallyRow])[],
  name: (key: string) => string,
  total: number,
  label: string,
) {
  const columns: { label: string; value: (r: TallyRow) => string }[] = [
    { label: t('tally.total'), value: (r) => fmtCompact(r.total) },
    { label: t('tally.col.share'), value: (r) => fmtPercent(total ? r.total / total : 0) },
  ];
  if (mode === 'damage' || mode === 'healing' || mode === 'taken')
    columns.push(
      { label: t('tally.col.hits'), value: (r) => fmtInt(r.count) },
      { label: t('tally.col.crit'), value: (r) => fmtPercent(r.count ? r.crits / r.count : 0) },
      { label: t('tally.col.biggest'), value: (r) => fmtCompact(r.biggest) },
    );
  if (mode === 'damage') columns.push({ label: t('tally.col.overkill'), value: (r) => fmtCompact(r.aux1) });
  if (mode === 'taken') columns.push({ label: t('tally.col.absorbed'), value: (r) => fmtCompact(r.aux1) });
  if (mode === 'healing')
    columns.push(
      { label: t('tally.col.shielded'), value: (r) => fmtCompact(r.aux1) },
      { label: t('tally.col.overheal'), value: (r) => fmtCompact(r.aux2) },
      {
        label: t('tally.col.overhealShare'),
        value: (r) => fmtPercent(r.total - r.aux1 + r.aux2 > 0 ? r.aux2 / (r.total - r.aux1 + r.aux2) : 0),
      },
    );
  return h(
    'div',
    { class: 'dr-tally-scroll' },
    h(
      'table',
      { class: 'dr-tally-table' },
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          h('th', { scope: 'col' }, label),
          columns.map((c) => h('th', { scope: 'col' }, c.label)),
        ),
      ),
      h(
        'tbody',
        null,
        [...entries]
          .sort((a, b) => b[1].total - a[1].total || a[0].localeCompare(b[0]))
          .map(([key, r]) =>
            h(
              'tr',
              null,
              h('th', { scope: 'row' }, name(key)),
              columns.map((c) => h('td', null, c.value(r))),
            ),
          ),
      ),
    ),
  );
}

function select(
  label: string,
  key: string,
  values: readonly (readonly [string, string])[],
  selected: string,
  change: (value: string) => void,
) {
  const input = h(
    'select',
    { class: 'dr-select', 'data-k': key, onchange: (e: Event) => change((e.target as HTMLSelectElement).value) },
    values.map(([v, name]) => h('option', { value: v }, name)),
  );
  input.value = selected;
  return h('label', null, label, input);
}

export class LedgerPage {
  readonly el = h('section', { class: 'dr-tally-details' });
  private controls = h('div', { class: 'dr-tally-controls' });
  private data = h('div', { class: 'dr-tally-details' });
  private recaps = h('section', { hidden: true }, h('h3', null, t('tally.lastMoments')));
  private entries = new Map<number, HTMLDetailsElement>();
  private selected: string;
  private actor: number;
  private cut = 'source';
  private revision = -1;
  private last = 0;
  private spanKeys = '';
  constructor(
    private ctx: UiCtx,
    private s: ISessionView,
  ) {
    this.selected = preferences(ctx.app, s).span;
    this.actor = s.playerId;
    const hints = h(
      'small',
      null,
      [
        ['tallyView', 'tally.view'],
        ['tallyMode', 'tally.mode'],
        ['tallySpan', 'tally.scope'],
      ]
        .map(
          ([key, label]) =>
            ctx.app.input.actionLabel(key as 'tallyView' | 'tallyMode' | 'tallySpan') +
            ' · ' +
            t(label as 'tally.view' | 'tally.mode' | 'tally.scope'),
        )
        .join(' / '),
    );
    this.el.append(this.controls, hints, this.data, this.recaps);
    this.renderControls();
    this.refresh(true);
  }
  private renderControls() {
    const { s, ctx } = this,
      p = preferences(ctx.app, s),
      v = s.tally;
    const scopes: [string, string][] = [['run', t('tally.span.run')]];
    if (v) {
      scopes.push(['fight', t('tally.span.fight')]);
      for (const span of v.spans())
        if (span.id && span.end !== null) scopes.push([String(span.id), spanLabel(s, span)]);
    }
    this.spanKeys = scopes.map((x) => x[0]).join(',');
    const views: ('party' | 'mine' | 'hidden')[] = !v
      ? ['party', 'hidden']
      : s.options.partyMode === 'solo'
        ? ['mine', 'hidden']
        : ['party', 'mine', 'hidden'];
    const focused = document.activeElement;
    const controlKey =
      focused instanceof HTMLSelectElement && this.controls.contains(focused) ? focused.dataset.k : null;
    this.controls.replaceChildren(
      select(
        t('tally.mode'),
        'ledger-mode',
        (v ? MODES : MODES.filter((m) => m !== 'cleanses')).map((m) => [m, modeLabel(m)]),
        p.mode,
        (value) => {
          setTallyPreferences(ctx.app, s, { mode: value as TallyMode });
          this.refresh(true);
        },
      ),
      select(t('tally.scope'), 'ledger-scope', scopes, this.selected, (value) => {
        this.selected = value;
        if (value === 'run' || value === 'fight') setTallyPreferences(ctx.app, s, { span: value });
        this.refresh(true);
      }),
      select(
        t('tally.view'),
        'ledger-view',
        views.map((x) => [x, t(`tally.view.${x}`)]),
        p.view,
        (value) => setTallyPreferences(ctx.app, s, { view: value as typeof p.view }),
      ),
      select(
        t('tally.member'),
        'ledger-member',
        s.world.party(true).map((e) => [String(e.id), actorLabel(s, e)]),
        String(this.actor),
        (value) => {
          this.actor = Number(value);
          this.refresh(true);
        },
      ),
    );
    if (v)
      this.controls.append(
        select(
          t('tally.detail'),
          'ledger-cut',
          [
            ['source', t('tally.source')],
            ['peer', t('tally.target')],
          ],
          this.cut,
          (value) => {
            this.cut = value;
            this.refresh(true);
          },
        ),
      );
    if (controlKey)
      this.controls.querySelector<HTMLSelectElement>(`[data-k="${controlKey}"]`)?.focus({ preventScroll: true });
  }
  private updateRecaps(visible: readonly DeathRecap[]) {
    const ids = new Set(visible.map((r) => r.id));
    for (const [id, entry] of this.entries) {
      if (ids.has(id)) continue;
      if (entry.contains(document.activeElement))
        this.controls.querySelector<HTMLSelectElement>('[data-k="ledger-scope"]')?.focus({ preventScroll: true });
      entry.remove();
      this.entries.delete(id);
    }
    // Recaps are chronological and immutable. Insert missing entries without detaching survivors.
    let next: HTMLDetailsElement | null = null;
    for (let i = visible.length - 1; i >= 0; i--) {
      const recap = visible[i];
      let entry = this.entries.get(recap.id);
      if (!entry) {
        entry = recapEntry(this.s, recap);
        this.recaps.insertBefore(entry, next);
        this.entries.set(recap.id, entry);
      }
      next = entry;
    }
    this.recaps.hidden = visible.length === 0;
  }
  refresh(force = false) {
    const { s, ctx } = this,
      view = s.tally,
      rev = view?.revision ?? s.world.tick,
      now = performance.now();
    if (!force && (rev === this.revision || now - this.last < 500)) return;
    this.revision = rev;
    this.last = now;
    if (
      view &&
      [
        'run',
        'fight',
        ...view
          .spans()
          .filter((x) => x.id && x.end !== null)
          .map((x) => String(x.id)),
      ].join(',') !== this.spanKeys
    )
      this.renderControls();
    const p = preferences(ctx.app, s),
      id =
        this.selected === 'run' ? 0 : this.selected === 'fight' ? (view?.currentSpanId() ?? -1) : Number(this.selected);
    const span = view?.spans().find((x) => x.id === id),
      party = partyRows(s, id, p.mode);
    const table = h(
      'table',
      { class: 'dr-tally-table' },
      h(
        'thead',
        null,
        h('tr', null, h('th', { scope: 'col' }, t('tally.member')), h('th', { scope: 'col' }, modeLabel(p.mode))),
      ),
      h(
        'tbody',
        null,
        party.map(({ entity, value }) =>
          h('tr', null, h('th', { scope: 'row' }, actorLabel(s, entity)), h('td', null, fmtCompact(value))),
        ),
      ),
    );
    this.data.replaceChildren(table);
    if (!view) return;
    if (span)
      this.data.append(
        h(
          'small',
          null,
          spanLabel(s, span) +
            ' · ' +
            fmtClock(span.fightTime) +
            (span.outcome ? ' · ' + t(`tally.outcome.${span.outcome}`) : ''),
        ),
      );
    if (!span) this.data.append(h('p', null, t('tally.empty')));
    else if (!span.detail) this.data.append(h('p', null, t('tally.reduced')));
    else if (p.mode !== 'deaths') {
      const source = this.cut === 'source',
        cells = source ? view.bySource(id, p.mode, this.actor) : view.byPeer(id, p.mode, this.actor);
      this.data.append(
        cells.size
          ? breakdownTable(
              p.mode,
              [...cells],
              (key) => (source ? sourceLabel(key, p.mode, s) : peerLabel(key, s, p.mode)),
              view.totals(id, p.mode).get(this.actor)?.total ?? 0,
              t(source ? 'tally.source' : 'tally.target'),
            )
          : h('p', null, t('tally.none')),
      );
    }
    this.data.append(
      h(
        'p',
        null,
        t('tally.col.kills') +
          ': ' +
          fmtInt(view.kills(id).get(this.actor) ?? 0) +
          ' · ' +
          t('tally.col.revives') +
          ': ' +
          fmtInt(view.revives(id).get(this.actor) ?? 0),
      ),
    );
    const recaps = view.recaps().filter((r) => r.actor === this.actor && (id === 0 || r.spanId === id));
    this.updateRecaps(recaps);
  }
}
