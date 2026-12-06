/** Reusable presentation pieces shared by several screens (ability rows, role switch, item cells and details). */
import type { AbilityDef, ClassDef, Item, Role, SlotKey, StatKey } from '../core/types';
import { getAbility, hasAbility } from '../core/registry';
import type { UiCtx } from './context';
import { h } from './dom';
import {
  fmtStatDelta, fmtStatMod, hex, prettyId, RARITY_LABEL, rgbTriplet, ROLE_GLYPH, ROLE_LABEL, ROLE_ORDER, SLOT_GLYPH, SLOT_LABEL,
  STAT_LABEL, statHigherIsBetter,
} from './format';

export const SLOT_NAME: Record<SlotKey, string> = {
  basic: 'Basic chain', heavy: 'Heavy', a1: 'Skill 1', a2: 'Skill 2', a3: 'Skill 3', ult: 'Ultimate', dodge: 'Dodge',
};

/** tags worth surfacing to the player, with the chip label */
const TAG_CHIP: Record<string, string> = {
  interrupt: 'Interrupt', primer: 'Primer', detonator: 'Detonator', mobility: 'Mobility', taunt: 'Taunt',
  defensive: 'Defensive', heal: 'Heal', ultimate: 'Ultimate', aoe: 'Area', ranged: 'Ranged', melee: 'Melee', dodge: 'Dodge',
};

const TAG_GLYPH: [string, string][] = [
  ['dodge', '\u{1F4A8}'], ['ultimate', '\u2728'], ['interrupt', '\u270B'], ['heal', '\u271A'], ['taunt', '\u{1F4E2}'],
  ['defensive', '\u{1F6E1}\uFE0F'], ['mobility', '\u27A4'], ['detonator', '\u{1F4A5}'], ['primer', '\u{1F3AF}'], ['heavy', '\u{1F528}'],
  ['ranged', '\u{1F3F9}'], ['basic', '\u2694\uFE0F'],
];

export function abilityDef(id: string | undefined): AbilityDef | undefined {
  return id && hasAbility(id) ? getAbility(id) : undefined;
}

export function abilityName(id: string): string {
  return hasAbility(id) ? getAbility(id).name : prettyId(id);
}

export function abilityGlyph(def: AbilityDef | undefined): string {
  if (!def) return '\u00B7';
  if (def.icon) return def.icon;
  const tags = def.tags ?? [];
  for (const [tag, glyph] of TAG_GLYPH) if (tags.includes(tag)) return glyph;
  return def.name.slice(0, 1).toUpperCase();
}

export function tagChips(def: AbilityDef): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (const t of def.tags ?? []) {
    const label = TAG_CHIP[t];
    if (label) out.push(h('span', { class: 'dr-chip dr-chip-' + t }, label));
  }
  return out;
}

/** "8 s cooldown · 25 Focus · 0.6 s cast" */
export function abilityFacts(def: AbilityDef, resourceName: string): string {
  const parts: string[] = [];
  if (def.cooldown > 0) parts.push(trim(def.cooldown) + ' s cooldown');
  if ((def.charges ?? 1) > 1) parts.push((def.charges ?? 1) + ' charges');
  if (def.cost) parts.push(trim(def.cost) + ' ' + resourceName);
  if (def.gain) parts.push('+' + trim(def.gain) + ' ' + resourceName);
  if (def.castTime > 0) parts.push(trim(def.castTime) + ' s wind-up');
  else parts.push('instant');
  if (def.channel) parts.push(trim(def.channel.duration) + ' s channel');
  if (def.range > 0 && def.targeting !== 'none') parts.push(trim(def.range) + ' m');
  return parts.join(' \u00B7 ');
}

const trim = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export function abilityTip(def: AbilityDef, key: string, resourceName: string): HTMLElement {
  return h('div', { class: 'dr-tip-body' },
    h('div', { class: 'dr-tip-head' },
      h('span', { class: 'dr-tip-icon' }, abilityGlyph(def)),
      h('span', { class: 'dr-tip-title' }, def.name),
      key ? h('kbd', { class: 'dr-kbd' }, key) : null,
    ),
    h('div', { class: 'dr-tip-facts' }, abilityFacts(def, resourceName)),
    h('p', { class: 'dr-tip-text' }, def.description),
    h('div', { class: 'dr-chips' }, tagChips(def)),
  );
}

/** inline style vars for a class identity colour */
export function roleStyle(cls: ClassDef): string {
  return '--role:' + hex(cls.color) + ';--role-rgb:' + rgbTriplet(cls.color) + ';--res:' + hex(cls.resourceColor);
}

/** three-way role selector (radiogroup with arrow-key support via the global arrow navigation) */
export function roleSwitch(ctx: UiCtx, selected: Role, onPick: (role: Role) => void): HTMLElement {
  const group = h('div', { class: 'dr-seg dr-role-switch', role: 'radiogroup', 'aria-label': 'Role' });
  for (const role of ROLE_ORDER) {
    const cls = ctx.app.meta.getClass(role);
    const on = role === selected;
    group.appendChild(h('button', {
      class: 'dr-seg-btn' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on), style: roleStyle(cls),
      onclick: () => {
        if (role === selected) return;
        ctx.sfx('click');
        onPick(role);
      },
    }, h('span', { class: 'dr-seg-glyph', 'aria-hidden': 'true' }, ROLE_GLYPH[role]), cls.name, h('small', null, ROLE_LABEL[role])));
  }
  return group;
}

export function itemGlyph(item: Item): string {
  return item.icon ?? SLOT_GLYPH[item.slot];
}

/** a square inventory cell; the caller wires the click */
/** whether the role may wear the item (tried on a scratch copy of the profile, so the real one is untouched) */
export function canEquip(ctx: UiCtx, role: Role, uid: string): boolean {
  return ctx.app.meta.equip(structuredClone(ctx.app.profile), role, uid);
}

export function itemCell(ctx: UiCtx, item: Item, opts: { selected?: boolean; fresh?: boolean; cap: number; onPick: () => void }): HTMLButtonElement {
  const pips = h('span', { class: 'dr-pips', 'aria-hidden': 'true' });
  const cap = Math.max(0, Math.min(10, opts.cap));
  for (let i = 0; i < cap; i++) pips.appendChild(h('i', { class: i < item.upgrade ? 'on' : '' }));
  const btn = h('button', {
    class: 'dr-item dr-r-' + item.rarity + (opts.selected ? ' is-selected' : '') + (opts.fresh ? ' is-new' : ''),
    type: 'button',
    'aria-label': item.name + ', ' + RARITY_LABEL[item.rarity] + ' ' + SLOT_LABEL[item.slot] + ', item level ' + item.ilvl + (opts.fresh ? ', new' : ''),
    'aria-pressed': String(!!opts.selected),
    onclick: () => {
      ctx.sfx('click');
      opts.onPick();
    },
  },
  h('span', { class: 'dr-item-glyph', 'aria-hidden': 'true' }, itemGlyph(item)),
  h('span', { class: 'dr-item-ilvl' }, String(item.ilvl)),
  opts.fresh ? h('span', { class: 'dr-item-new', 'aria-hidden': 'true' }, 'New') : null,
  pips);
  ctx.tip.bind(btn, () => itemDetail(ctx, item, null));
  return btn;
}

export interface StatDelta { stat: StatKey; before: number; after: number }

/** item header, stat lines, perk and (optionally) the sheet change if equipped */
export function itemDetail(ctx: UiCtx, item: Item, deltas: StatDelta[] | null): HTMLElement {
  const cap = ctx.app.meta.upgradeCap(item);
  const lines = h('ul', { class: 'dr-statlines' }, item.stats.map((m) => h('li', null, fmtStatMod(m))));
  const perk = item.perk
    ? h('div', { class: 'dr-perk' }, h('b', null, '\u2726 ' + item.perk.name), h('p', null, item.perk.description))
    : null;
  let compare: HTMLElement | null = null;
  if (deltas) {
    const rows = deltas
      .map((d) => ({ d, text: fmtStatDelta(d.stat, d.before, d.after) }))
      .filter((x) => x.text !== '');
    compare = h('div', { class: 'dr-compare' },
      h('div', { class: 'dr-compare-head' }, 'If equipped'),
      rows.length
        ? h('ul', { class: 'dr-statlines' }, rows.map(({ d, text }) => {
          const better = (d.after > d.before) === statHigherIsBetter(d.stat);
          return h('li', { class: better ? 'is-up' : 'is-down' }, h('span', null, STAT_LABEL[d.stat]), h('b', null, text));
        }))
        : h('div', { class: 'dr-muted' }, 'No change to your sheet'),
    );
  }
  return h('div', { class: 'dr-item-detail dr-r-' + item.rarity },
    h('div', { class: 'dr-item-detail-head' },
      h('span', { class: 'dr-item-glyph big', 'aria-hidden': 'true' }, itemGlyph(item)),
      h('div', null,
        h('div', { class: 'dr-item-name' }, item.name),
        h('div', { class: 'dr-item-sub' }, RARITY_LABEL[item.rarity] + ' ' + SLOT_LABEL[item.slot] + ' \u00B7 item level ' + item.ilvl + ' \u00B7 upgrades ' + item.upgrade + '/' + cap),
      ),
    ),
    lines,
    perk,
    compare,
  );
}
