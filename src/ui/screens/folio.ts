import { illustration } from '../astraArt';
import { allEnemies, getAbility, getEnemy } from '../../core/registry';
import { BLUEPRINTS } from '../../run/dungeons';
import {
  patterns,
  pattern,
  duties,
  greatKits,
  glyphTokens,
  bandOf,
  severityOrder,
  type PatternDef,
} from '../../mechanics/library';
import { emptyFolio } from '../../meta/folio';
import { t, tc, renderTemplate } from '../../i18n';
import type { MsgKey } from '../../i18n/types';
import type { UiCtx } from '../context';
import { choiceFocus, choiceStrip } from '../choiceStrip';
import { glyph } from '../glyphs/mech';
import { h } from '../dom';
export const tokenLabel = (id: string) =>
  renderTemplate(id.replace(/^mech\./, '').replace(/^rim\./, 'severity.') as MsgKey);
const last = { binding: 'places', dungeon: '', leaf: '', token: '' };
export function buildFolio(ctx: UiCtx, paused = false) {
  const app = ctx.app,
    root = h('section', { class: 'dr-folio', 'data-k': 'folio' }),
    record = app.profile.folio ?? emptyFolio(),
    all = app.profile.settings.folioEntries === 'all';
  const state = paused
    ? {
        ...last,
        binding: 'places',
        dungeon: app.session?.options.dungeonId ?? last.dungeon,
        leaf: app.session?.world.getEntity(app.session?.player.targetId ?? -1)?.defId ?? '',
      }
    : last;
  const strip = (
    key: string,
    value: string,
    opts: { value: string; label: string }[],
    pick: (v: string) => void,
    tabs = false,
  ) =>
    choiceStrip(ctx, {
      key,
      value,
      label: t('folio.title'),
      options: opts,
      kind: tabs ? undefined : 'segments',
      onPick(v) {
        const restore = choiceFocus(root);
        pick(v);
        render();
        restore?.();
      },
    }).el;
  const row = (p: PatternDef, answered: boolean) =>
    h(
      'article',
      { class: 'dr-card' },
      h('b', null, tc('pattern', p.id, 'name')),
      answered ? h('small', null, t('folio.row.answered')) : null,
      h(
        'div',
        { class: 'dr-folio-glyphs' },
        [
          ...p.signs,
          ...p.answers.map((a) => 'mech.answer.' + a),
          ...p.tells.map((a) => 'mech.tell.' + a),
          'mech.rim.' + p.severity,
        ].map((a) => glyph(a, tokenLabel(a))),
      ),
      h(
        'small',
        null,
        '●'.repeat(p.minBand) +
          '○'.repeat(4 - p.minBand) +
          ' · ' +
          t(
            p.interruptible === 'yes'
              ? 'folio.int.yes'
              : p.interruptible === 'conditional'
                ? 'folio.int.cond'
                : 'folio.int.no',
          ),
      ),
      h('p', null, tc('pattern', p.id, 'description')),
    );
  function render() {
    root.replaceChildren(
      h('h2', null, t('folio.title')),
      strip(
        'folio-binding',
        state.binding,
        ['places', 'signs', 'answers'].map((v) => ({
          value: v,
          label: renderTemplate(('folio.binding.' + v) as MsgKey),
        })),
        (v) => {
          state.binding = v;
          state.token = '';
        },
        true,
      ),
    );
    if (state.binding !== 'places') {
      const prefix = state.binding === 'answers' ? 'mech.answer.' : 'mech.sign.',
        tokens = glyphTokens.filter((x) => x.startsWith(prefix) && !x.endsWith('.more'));
      if (!tokens.includes(state.token)) state.token = tokens[0];
      const seg = strip(
        'folio-token',
        state.token,
        tokens.map((id) => ({ value: id, label: tokenLabel(id) })),
        (v) => (state.token = v),
      );
      for (const b of seg.querySelectorAll<HTMLButtonElement>('button'))
        b.prepend(glyph(b.dataset.value!, b.textContent!));
      root.append(seg);
      for (const p of [...patterns.values()]
        .filter((p) => (state.binding === 'answers' ? p.answers.map((x) => prefix + x) : p.signs).includes(state.token))
        .sort((a, b) => severityOrder.indexOf(b.severity) - severityOrder.indexOf(a.severity))) {
        const seen = Object.entries(record.rows).filter(([k]) => k.endsWith('|' + p.id));
        if (all || seen.length)
          root.append(
            row(
              p,
              seen.some(([, level]) => level === 2),
            ),
            h('small', null, seen.map(([k]) => tc('enemy', k.split('|')[0], 'name')).join(' · ')),
          );
      }
      return;
    }
    const bp = BLUEPRINTS.find((b) => b.info.id === state.dungeon) ?? BLUEPRINTS[0];
    state.dungeon = bp.info.id;
    root.append(
      strip(
        'folio-place',
        state.dungeon,
        BLUEPRINTS.map((b) => ({ value: b.info.id, label: tc('dungeon', b.info.id, 'name') })),
        (v) => {
          state.dungeon = v;
          state.leaf = '';
        },
      ),
    );
    const ids = [
      ...new Set([
        ...Object.values(bp.tables).flatMap((tb) =>
          [...tb.entries, tb.elite, ...(tb.elitePool ?? [])].map((e) => e.id),
        ),
        ...bp.bosses.map((b) => b.enemyId),
      ]),
    ];
    root.append(
      h('p', null, t('folio.progress', { n: ids.filter((id) => record.leaves[id]).length, total: ids.length })),
    );
    if (!greatKits.some(k => k.id === state.leaf) && !ids.includes(state.leaf))
      state.leaf = ids.find(id => record.leaves[id]) ?? ids[0];
    const columns = h('div', { class: 'dr-folio-columns' });
    root.append(columns);
    for (const column of ['trash', 'specials', 'elites', 'greats', 'bosses'] as const) {
      const choices =
        column === 'greats'
          ? greatKits.map((k) => ({
              value: k.id,
              label: all || record.kits[k.id] ? tc('overlay', k.id, 'name') : t('folio.state.unmet'),
            }))
          : ids
              .filter((id) => {
                const e = getEnemy(id);
                return (
                  (e.tier === 'boss' || e.tier === 'miniboss'
                    ? 'bosses'
                    : e.tier === 'elite'
                      ? 'elites'
                      : e.abilities.some((a) => getAbility(a).pattern)
                        ? 'specials'
                        : 'trash') === column
                );
              })
              .map((id) => ({
                value: id,
                label: all || record.leaves[id] ? tc('enemy', id, 'name') : t('folio.state.unmet'),
              }));
      columns.append(
        h(
          'div',
          null,
          h('h3', null, t(`folio.column.${column}`)),
          strip('folio-' + column, state.leaf, choices, (v) => (state.leaf = v)),
        ),
      );
    }
    const kit = greatKits.find((k) => k.id === state.leaf);
    if (kit) {
      if (all || record.kits[kit.id])
        root.append(
          h('h3', null, tc('overlay', kit.id, 'name')),
          ...kit.patterns.slice(0, 2).map((id) => row(pattern(id)!, false)),
        );
      return;
    }
    const id = state.leaf,
      l = record.leaves[id];
    if (!all && !l) {
      root.append(h('p', null, t('folio.state.unmet')));
      return;
    }
    const e = getEnemy(id);
    const art = illustration('foe.' + id, 'dr-folio-portrait');
    const assignments = duties.filter(d => d.roles.includes(e.role ?? '')).map(d => tc('overlay', d.id, 'name'));
    root.append(h('section', { class: 'dr-folio-leaf' + (art ? ' has-art' : '') },
      art && h('figure', { class: 'dr-leaf-picture' }, art),
      h('div', { class: 'dr-leaf-copy' },
        h('p', { class: 'dr-leaf-location' }, t('folio.leaf.found') + ': ' + tc('dungeon', bp.info.id, 'name')),
        h('h3', null, tc('enemy', id, 'name')),
        h('p', { class: 'dr-leaf-counts' }, h('span', null, t('folio.leaf.met', { n: l?.met ?? 0 })),
          h('span', null, t('folio.leaf.felled', { n: l?.felled ?? 0 }))),
        assignments.length ? h('p', null, t('folio.leaf.canCarry') + ': ' + assignments.join(' · ')) : null,
      )));
    const rows = new Set([
      ...(e.patterns ?? []),
      ...e.abilities.map((a) => getAbility(a).pattern),
      ...Object.keys(record.rows)
        .filter((k) => k.startsWith(id + '|'))
        .map((k) => k.split('|')[1]),
    ]);
    for (const rid of rows) {
      const p = pattern(rid);
      if (!p) continue;
      const known = record.rows[id + '|' + rid];
      if (all || known || (l?.s === 2 && p.minBand <= bandOf(l.depth))) root.append(row(p, known === 2));
      else if (p.minBand > bandOf(l?.depth ?? 1)) root.append(h('small', null, t('folio.row.deeper')));
    }
  }
  render();
  return root;
}
