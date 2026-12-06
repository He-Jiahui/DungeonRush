/** Hub "Play" tab: role cards, class kit, dungeon + Seal depth + party mode, Start. */
import type { DungeonInfo, PartyMode } from '../../core/types';
import { SLOT_KEYS } from '../../core/types';
import type { UiCtx } from '../context';
import { abilityDef, abilityFacts, abilityGlyph, abilityTip, roleStyle, SLOT_NAME, tagChips } from '../components';
import { h } from '../dom';
import { fmtClock, hex, ROLE_GLYPH, ROLE_LABEL, ROLE_ORDER, rgbTriplet } from '../format';
import { newItemCount, type HubState, type HubTab } from './state';

const PARTY_COPY: Record<PartyMode, { title: string; line: string }> = {
  party: { title: 'Party', line: 'You plus two AI companions who fill the other roles.' },
  solo: { title: 'Solo', line: 'Just you. Enemies are also scaled for a single player.' },
};

export function clampDepth(ctx: UiCtx, depth: number): number {
  const max = Math.max(1, Math.floor(ctx.app.profile.sealDepth || 1));
  return Math.max(1, Math.min(max, Math.floor(Number.isFinite(depth) ? depth : 1)));
}

export function pickDungeon(ctx: UiCtx, state: HubState): DungeonInfo | null {
  const list = ctx.app.listDungeons();
  return list.find((d) => d.id === state.dungeonId) ?? list[0] ?? null;
}

export function buildPlay(ctx: UiCtx, state: HubState, refresh: () => void, goTab: (tab: HubTab) => void): HTMLElement {
  const { app } = ctx;
  const profile = app.profile;
  state.depth = clampDepth(ctx, state.depth);
  const dungeon = pickDungeon(ctx, state);
  if (dungeon) state.dungeonId = dungeon.id;

  const remember = (): void => {
    profile.lastRole = state.role;
    profile.lastDungeon = state.dungeonId;
    profile.lastPartyMode = state.partyMode;
    app.commitProfile();
  };

  // ── roles ──
  const roleCards = h('div', { class: 'dr-role-cards', role: 'radiogroup', 'aria-label': 'Choose your role' },
    ROLE_ORDER.map((role) => {
      const cls = app.meta.getClass(role);
      const prog = profile.roles[role];
      const need = Math.max(1, app.meta.xpToNext(prog.level));
      const free = app.meta.talentPoints(profile, role).free;
      const on = role === state.role;
      return h('button', {
        class: 'dr-role-card' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on),
        'data-k': 'role-' + role, style: roleStyle(cls),
        onclick: () => {
          if (state.role === role) return;
          state.role = role;
          ctx.sfx('click');
          remember();
          refresh();
        },
      },
      h('span', { class: 'dr-role-badge', 'aria-hidden': 'true' }, ROLE_GLYPH[role]),
      h('span', { class: 'dr-role-text' },
        h('span', { class: 'dr-role-name' }, cls.name),
        h('span', { class: 'dr-role-kind' }, ROLE_LABEL[role]),
        h('span', { class: 'dr-role-tag' }, cls.tagline),
      ),
      h('span', { class: 'dr-role-lvl', title: Math.floor(prog.xp) + ' / ' + need + ' xp to level ' + (prog.level + 1) },
        h('b', null, 'Lv ' + prog.level),
        h('span', { class: 'dr-mini-bar', 'aria-hidden': 'true' }, h('i', { style: 'transform:scaleX(' + Math.min(1, Math.max(0, prog.xp / need)).toFixed(3) + ')' })),
        free > 0 ? h('span', { class: 'dr-pts-chip', title: free + ' unspent talent point' + (free === 1 ? '' : 's') }, '+' + free + ' pt' + (free === 1 ? '' : 's')) : null,
      ));
    }));

  // ── class kit ──
  const cls = app.meta.getClass(state.role);
  const kit = h('ul', { class: 'dr-kit' }, SLOT_KEYS.map((slot) => {
    const def = abilityDef(cls.loadout[slot]);
    const key = app.input.label(slot);
    if (!def) return null;
    const row = h('li', { class: 'dr-kit-row', tabindex: '0', 'data-k': 'kit-' + slot },
      h('span', { class: 'dr-kit-icon', 'aria-hidden': 'true' }, abilityGlyph(def), h('kbd', { class: 'dr-kbd' }, key)),
      h('span', { class: 'dr-kit-text' },
        h('span', { class: 'dr-kit-name' }, def.name, h('small', null, SLOT_NAME[slot])),
        h('span', { class: 'dr-kit-facts' }, abilityFacts(def, cls.resourceName)),
        h('span', { class: 'dr-kit-desc' }, def.description),
        h('span', { class: 'dr-chips' }, tagChips(def)),
      ));
    ctx.tip.bind(row, () => abilityTip(def, key, cls.resourceName));
    return row;
  }));
  const classPanel = h('section', { class: 'dr-panel dr-class-panel', style: roleStyle(cls), 'aria-label': cls.name },
    h('header', { class: 'dr-class-head' },
      h('span', { class: 'dr-role-badge big', 'aria-hidden': 'true' }, ROLE_GLYPH[state.role]),
      h('div', null,
        h('h2', { class: 'dr-class-name' }, cls.name),
        h('div', { class: 'dr-class-tagline' }, cls.tagline),
      ),
      h('span', { class: 'dr-res-chip' }, h('i', { 'aria-hidden': 'true' }), cls.resourceName),
    ),
    h('p', { class: 'dr-class-desc' }, cls.description),
    kit,
  );

  // ── run setup ──
  const dungeons = app.listDungeons();
  const dungeonCards = h('div', { class: 'dr-dungeons', role: 'radiogroup', 'aria-label': 'Dungeon' }, dungeons.map((d) => {
    const on = d.id === state.dungeonId;
    const best = profile.bestDepth[d.id] ?? 0;
    return h('button', {
      class: 'dr-dungeon' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on), 'data-k': 'dg-' + d.id,
      style: '--accent:' + hex(d.theme.glow) + ';--accent-rgb:' + rgbTriplet(d.theme.glow) + ';--accent2:' + hex(d.theme.accent),
      onclick: () => {
        if (state.dungeonId === d.id) return;
        state.dungeonId = d.id;
        ctx.sfx('click');
        remember();
        refresh();
      },
    },
    h('span', { class: 'dr-dungeon-name' }, d.name),
    h('span', { class: 'dr-dungeon-blurb' }, d.blurb),
    h('span', { class: 'dr-dungeon-meta' },
      h('span', null, '\u2620 ' + d.bossName),
      h('span', null, best > 0 ? 'Best: depth ' + best : 'Not yet sealed'),
    ));
  }));

  const maxDepth = Math.max(1, Math.floor(profile.sealDepth || 1));
  const stepDepth = (delta: number): void => {
    const next = clampDepth(ctx, state.depth + delta);
    if (next === state.depth) {
      ctx.sfx('deny');
      return;
    }
    state.depth = next;
    ctx.sfx('click');
    refresh();
  };
  const stepper = h('div', { class: 'dr-stepper', role: 'group', 'aria-label': 'Seal depth' },
    h('button', { class: 'dr-btn dr-step', type: 'button', 'aria-label': 'Lower depth', 'data-k': 'depth-down', disabled: state.depth <= 1, onclick: () => stepDepth(-1) }, '\u2212'),
    h('output', { class: 'dr-depth', 'aria-live': 'polite' }, h('b', null, String(state.depth)), h('small', null, 'of ' + maxDepth)),
    h('button', { class: 'dr-btn dr-step', type: 'button', 'aria-label': 'Raise depth', 'data-k': 'depth-up', disabled: state.depth >= maxDepth, onclick: () => stepDepth(1) }, '+'),
  );

  let facts: HTMLElement | null = null;
  let affixList: HTMLElement | null = null;
  if (dungeon) {
    const limit = app.timeLimitFor(dungeon.id, state.depth);
    const affixes = app.affixesFor(dungeon.id, state.depth);
    facts = h('div', { class: 'dr-facts' },
      h('div', null, h('small', null, 'Time limit'), h('b', null, fmtClock(limit))),
      h('div', null, h('small', null, 'Death limit'), h('b', null, String(app.deathLimitFor(state.depth)))),
      h('div', null, h('small', null, '+2 / +3 Seal'), h('b', null, fmtClock(limit * 0.8) + ' / ' + fmtClock(limit * 0.6))),
    );
    affixList = affixes.length
      ? h('ul', { class: 'dr-affixes' }, affixes.map((a) => {
        const li = h('li', { class: 'dr-affix', tabindex: '0' },
          h('span', { class: 'dr-affix-icon', 'aria-hidden': 'true' }, a.icon ?? '\u2726'),
          h('span', null, h('b', null, a.name), h('small', null, a.description)));
        ctx.tip.bind(li, () => h('div', { class: 'dr-tip-body' }, h('div', { class: 'dr-tip-title' }, a.name), h('p', { class: 'dr-tip-text' }, a.description)));
        return li;
      }))
      : h('p', { class: 'dr-muted dr-affix-none' }, 'No affixes at this depth. They join at depth 3, 6 and 10.');
  }

  const partySeg = h('div', { class: 'dr-seg', role: 'radiogroup', 'aria-label': 'Party mode' }, (['party', 'solo'] as const).map((mode) => {
    const on = state.partyMode === mode;
    return h('button', {
      class: 'dr-seg-btn' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on), 'data-k': 'mode-' + mode,
      onclick: () => {
        if (state.partyMode === mode) return;
        state.partyMode = mode;
        ctx.sfx('click');
        remember();
        refresh();
      },
    }, PARTY_COPY[mode].title);
  }));

  const start = h('button', {
    class: 'dr-btn dr-btn-primary dr-start', type: 'button', 'data-k': 'start', 'data-autofocus': '', disabled: !dungeon,
    onclick: () => {
      if (!dungeon) return;
      ctx.sfx('confirm');
      app.audio.unlock();
      remember();
      app.startRun({ dungeonId: dungeon.id, depth: state.depth, role: state.role, partyMode: state.partyMode });
    },
  },
  h('span', null, 'Enter the dungeon'),
  h('small', null, cls.name + ' \u00B7 ' + (dungeon?.name ?? '') + ' \u00B7 depth ' + state.depth));

  const setup = h('section', { class: 'dr-panel dr-setup', 'aria-label': 'Run setup' },
    h('h2', { class: 'dr-h2' }, 'Dungeon'),
    dungeonCards,
    h('div', { class: 'dr-setup-row' },
      h('div', { class: 'dr-setup-depth' }, h('h3', { class: 'dr-h3' }, 'Seal depth'), stepper),
      facts,
    ),
    h('h3', { class: 'dr-h3' }, 'Affixes'),
    affixList,
    h('h3', { class: 'dr-h3' }, 'Party'),
    partySeg,
    h('p', { class: 'dr-muted dr-mode-line' }, PARTY_COPY[state.partyMode].line),
    state.partyMode === 'solo'
      ? h('div', { class: 'dr-oath', style: roleStyle(cls), 'data-k': 'oath' },
        h('b', null, '✦ Lone Vigil'),
        h('p', null, app.soloOathText(state.role)))
      : null,
    start,
  );

  // ── progression nudges: unspent points and fresh loot should be impossible to miss ──
  // one talent nudge: the selected role when it has points, else the first role that does (role cards show the rest)
  const nudges: HTMLElement[] = [];
  const pointRole = [state.role, ...ROLE_ORDER].find((r) => app.meta.talentPoints(profile, r).free > 0);
  if (pointRole) {
    const role = pointRole;
    const free = app.meta.talentPoints(profile, role).free;
    const name = app.meta.getClass(role).name;
    nudges.push(h('button', {
      class: 'dr-nudge', type: 'button', 'data-k': 'nudge-talents-' + role, style: roleStyle(app.meta.getClass(role)),
      onclick: () => {
        state.role = role;
        state.talentFocus = null;
        goTab('talents');
      },
    }, h('span', { class: 'dr-nudge-icon', 'aria-hidden': 'true' }, '⬆'), h('span', null, h('b', null, free + ' talent point' + (free === 1 ? '' : 's')), ' to spend on ' + name)));
  }
  const fresh = newItemCount(ctx, state);
  if (fresh > 0) {
    nudges.push(h('button', {
      class: 'dr-nudge is-loot', type: 'button', 'data-k': 'nudge-gear',
      onclick: () => {
        state.gearFilter = 'all';
        state.gearSort = 'new';
        goTab('gear');
      },
    }, h('span', { class: 'dr-nudge-icon', 'aria-hidden': 'true' }, '✦'), h('span', null, h('b', null, fresh + ' new item' + (fresh === 1 ? '' : 's')), ' in your bag')));
  }

  return h('div', { class: 'dr-play' },
    h('section', { class: 'dr-roles', 'aria-label': 'Role' }, h('h2', { class: 'dr-h2' }, 'Role'), roleCards,
      nudges.length ? h('div', { class: 'dr-nudges', 'aria-label': 'Ready to use' }, nudges) : null),
    classPanel,
    setup,
  );
}
