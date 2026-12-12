import { itemLevelParts } from '../data/gear/budget';
import { plate } from './astraArt';
import {powerDetail} from './powerDetail';
import {attrMark} from './glyphs/attr/marks';
import {isAttribute,isAdvanced,isSecondary,ADVANCED} from '../data/gear/attributes';
import {glyph,symbol,roleMark,gearGlyph} from './glyphs';
import {getItemBase,gearIconId} from '../data/items';
import { iconArt } from './iconArt';
import { abilityDesc, abilityName, className, initial, itemName, perkDesc, perkName } from './content';
import { t, t as tr } from '../i18n';
/** Reusable presentation pieces shared by several screens (ability rows, class switch, item cells and details). */
import type { AbilityDef, ClassDef, ClassKey, Item, Role, SlotKey, StatKey } from '../core/types';
import { CLASS_ROLE } from '../core/types';
import { allClasses, getAbility, hasAbility, hasClass } from '../core/registry';
import { perkClassOf } from '../data';
import {missingAbility} from '../meta/specPick';
import type { UiCtx } from './context';
import { h } from './dom';
import { skillArt } from './composedArt';
import {
  fmtStatDelta, fmtStatMod, hex, prettyId, rarityLabel, rgbTriplet, roleLabel, slotLabel,
  statLabel, statHigherIsBetter,
} from './format';

const SLOT_NAME_KEYS = {
  basic: 'fmt.abilitySlot.basic',
  heavy: 'fmt.abilitySlot.heavy',
  a1: 'fmt.abilitySlot.a1',
  a2: 'fmt.abilitySlot.a2',
  a3: 'fmt.abilitySlot.a3',
  a4: 'fmt.abilitySlot.a4',
  ult: 'fmt.abilitySlot.ult',
  dodge: 'fmt.abilitySlot.dodge',
} as const;
export function slotName(id: SlotKey) {
  return t(SLOT_NAME_KEYS[id]);
}

/** tags worth surfacing to the player, with the chip label */
const TAG_CHIP_KEYS = {
  interrupt: 'fmt.tag.interrupt',
  primer: 'fmt.tag.primer',
  detonator: 'fmt.tag.detonator',
  mobility: 'fmt.tag.mobility',
  taunt: 'fmt.tag.taunt',
  defensive: 'fmt.tag.defensive',
  heal: 'fmt.tag.heal',
  ultimate: 'fmt.tag.ultimate',
  aoe: 'fmt.tag.aoe',
  ranged: 'fmt.tag.ranged',
  melee: 'fmt.tag.melee',
  dodge: 'fmt.tag.dodge',
} as const;
function tagLabel(id: string) {
  const key = TAG_CHIP_KEYS[id as keyof typeof TAG_CHIP_KEYS];
  return key ? t(key) : undefined;
}

const TAG_GLYPH: [string, string][] = [
  ['dodge', '\u{1F4A8}'], ['ultimate', '\u2728'], ['interrupt', '\u270B'], ['heal', '\u271A'], ['taunt', '\u{1F4E2}'],
  ['defensive', '\u{1F6E1}\uFE0F'], ['mobility', '\u27A4'], ['detonator', '\u{1F4A5}'], ['primer', '\u{1F3AF}'], ['heavy', '\u{1F528}'],
  ['ranged', '\u{1F3F9}'], ['basic', '\u2694\uFE0F'],
];

export function abilityDef(id: string | null | undefined): AbilityDef | undefined {
  return id && hasAbility(id) ? getAbility(id) : undefined;
}

export { abilityName } from './content';

export function abilityGlyph(def: AbilityDef | undefined): HTMLElement {
  return skillArt(def, abilityFallback(def));
}

function abilityFallback(def: AbilityDef | undefined): string {
  if (!def) return '\u00B7';
  if (def.icon) return def.icon;
  const tags = def.tags ?? [];
  for (const [tag, glyph] of TAG_GLYPH) if (tags.includes(tag)) return glyph;
  return initial(abilityName(def));
}
export const roleGlyph=(r:Role)=>glyph(symbol(roleMark[r]),roleLabel(r),24);
export function tagChips(def: AbilityDef): HTMLElement[] {
  const out: HTMLElement[] = (def.hudTags??[]).map(tag => {
    const label = t(`hud.role.${tag}`);
    return h('span', {class:'dr-chip', title:label}, label);
  });
  for (const tag of def.tags ?? []) {
    const label = tagLabel(tag);
    if (label) out.push(h('span', { class: 'dr-chip dr-chip-' + tag, title: label }, label));
  }
  return out;
}

/** "8 s cooldown · 25 Focus · 0.6 s cast" */
export function abilityFacts(def: AbilityDef, resourceName: string): string {
  const parts: string[] = [];
  if (def.cooldown > 0) parts.push(t('fmt.cooldown', {v:trim(def.cooldown)}));
  if ((def.charges ?? 1) > 1) parts.push(t('fmt.charges', {n:def.charges ?? 1}));
  if (def.cost) parts.push(t('fmt.resource', {v:trim(def.cost), resource:resourceName}));
  if (def.gain) parts.push(t('fmt.gain', {v:trim(def.gain), resource:resourceName}));
  if (def.castTime > 0) parts.push(t('fmt.windup', {v:trim(def.castTime)}));
  else parts.push(t('fmt.instant'));
  if (def.channel) parts.push(t('fmt.channel', {v:trim(def.channel.duration)}));
  if (def.range > 0 && def.targeting !== 'none') parts.push(t('fmt.unit.meters', {v:trim(def.range)}));
  return parts.join(t('fmt.factsSep'));
}

const trim = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export function abilityTip(def: AbilityDef, key: string, resourceName: string): HTMLElement {
  return h('div', { class: 'dr-tip-body' },
    h('div', { class: 'dr-tip-head' },
      h('span', { class: 'dr-tip-icon' }, abilityGlyph(def)),
      h('span', { class: 'dr-tip-title' }, abilityName(def)),
      key ? h('kbd', { class: 'dr-kbd' }, key) : null,
    ),
    h('div', { class: 'dr-tip-facts' }, abilityFacts(def, resourceName)),
    h('p', { class: 'dr-tip-text' }, abilityDesc(def)),
    h('div', { class: 'dr-chips' }, tagChips(def)),
  );
}

/** inline style vars for a class identity colour */
export function roleStyle(cls: ClassDef): string {
  return '--role:' + hex(cls.color) + ';--role-rgb:' + rgbTriplet(cls.color) + ';--res:' + hex(cls.resourceColor);
}

/** every registered class, seat by seat (tank, damage, healer), founding class first */
export function registeredClasses(): ClassDef[] {
  return allClasses();
}

/** registered classes that fill a seat */
export function classesInSeat(role: Role): ClassDef[] {
  return allClasses().filter((c) => c.role === role);
}

/** a class's def, or its seat's founding class when that key has no registered kit (old results, a removed kit) */
export function classDefOf(ctx: UiCtx, key: ClassKey | null | undefined, role?: Role | null): ClassDef | null {
  if (key && hasClass(key)) return ctx.app.meta.getClass(key);
  const seat = role ?? (key ? CLASS_ROLE[key] : null);
  return seat && hasClass(seat) ? ctx.app.meta.getClass(seat) : null;
}

/** display name of a class key, even when its kit is not registered */
export function classKeyName(ctx: UiCtx, key: ClassKey): string {
  return hasClass(key) ? className(ctx.app.meta.getClass(key)) : prettyId(key);
}

/**
 * class selector for the Talents and Gear tabs: one radio per registered class, seat by seat
 * (radiogroup with arrow-key support via the global arrow navigation)
 */
export function classSwitch(ctx: UiCtx, selected: ClassKey, onPick: (cls: ClassKey) => void): HTMLElement {
  const group = h('div', { class: 'dr-seg dr-role-switch', role: 'radiogroup', 'aria-label': t('ui.class') });
  for (const cls of registeredClasses()) {
    const on = cls.key === selected;
    const label = className(cls) + ' · ' + roleLabel(cls.role);
    const button = h('button', {
      class: 'dr-seg-btn' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on), style: roleStyle(cls),
      'data-k': 'sw-' + cls.key, title: label, 'aria-label': label,
      onclick: () => {
        if (on) return;
        ctx.sfx('click');
        onPick(cls.key);
      },
    }, h('span', { class: 'dr-seg-glyph', 'aria-hidden': 'true' }, iconArt('class.crest.' + cls.key, () => roleGlyph(cls.role))),
    h('span', { class: 'dr-switch-name' }, className(cls)));
    ctx.tip.bind(button, () => label);
    group.append(button);
  }
  return group;
}

export function itemGlyph(item: Item) {
  const label = itemName(item);
  const base = iconArt(gearIconId(item.baseId), () =>
    gearGlyph(item.slot, label, item.baseId, item.grade, getItemBase(item.baseId)?.role));
  if (!item.specials?.length) return base;
  const stars = glyph({layers:item.specials.map((_, i) => ({
    mark:'star', color:'#FFF2D3', scale:0.24, x:3 + i*15, y:0,
  }))}, label, 32);
  return h('span', {class:'dr-item-art'}, base, stars);
}
/** a square inventory cell; the caller wires the click */
/** whether the class may wear the item (tried on a scratch copy of the profile, so the real one is untouched) */
export function canEquip(ctx: UiCtx, cls: ClassKey, uid: string): boolean {
  return ctx.app.meta.equip(structuredClone(ctx.app.profile), cls, uid);
}

/** viewer: the class the item is being considered for (marks a class perk that would do nothing for it) */
export function itemCell(ctx: UiCtx, item: Item, opts: { selected?: boolean; fresh?: boolean; cap: number; onPick: () => void; viewer?: ClassKey; wornBy?: string }): HTMLButtonElement {
  const pips = h('span', { class: 'dr-pips', 'aria-hidden': 'true' });
  const cap = Math.max(0, Math.min(10, opts.cap));
  for (let i = 0; i < cap; i++) pips.appendChild(h('i', { class: i < item.upgrade ? 'on' : '' }));
  const btn = h('button', {
    class: 'dr-item dr-r-' + item.grade + (opts.selected ? ' is-selected' : '') + (opts.fresh ? ' is-new' : ''),
    type: 'button',
    'data-uid': item.uid,
    'aria-label': tr('gear.itemLevel', { name: itemName(item), rarity: rarityLabel(item.grade), slot: slotLabel(item.slot), ilvl: item.ilvl, fresh: (opts.fresh ? tr('gear.new') : '') }) + (opts.wornBy ? ' · ' + opts.wornBy : ''),
    'aria-pressed': String(!!opts.selected),
    onclick: () => {
      ctx.sfx('click');
      opts.onPick();
    },
  },
  h('span', { class: 'dr-item-glyph', 'aria-hidden': 'true' }, itemGlyph(item)),
  h('span', { class: 'dr-item-ilvl' }, String(item.ilvl)),
  opts.fresh ? h('span', { class: 'dr-item-new', 'aria-hidden': 'true' }, tr('gear.new2')) : null,
  pips);
  ctx.tip.bind(btn, () => {
    const detail = itemDetail(ctx, item, null, opts.viewer);
    if (opts.wornBy) detail.prepend(h('div', {class:'dr-eq-note'}, opts.wornBy));
    return detail;
  });
  return btn;
}

export interface StatDelta { stat: StatKey; before: number; after: number }

/**
 * item header, stat lines, perk and (optionally) the sheet change if equipped. A class perk names its class
 * ("Holdfast only") and, when `viewer` is another class, says it would do nothing there.
 */
export function itemDetail(ctx: UiCtx, item: Item, deltas: StatDelta[] | null, viewer?: ClassKey): HTMLElement {
  const parts = itemLevelParts(item);
  const cap = ctx.app.meta.upgradeCap(item);
  const sheet=viewer?ctx.app.meta.computeStats(ctx.app.profile,viewer):null;
  const lines=h('ul',{class:'dr-statlines'},item.stats.map(m=>{
    const key=m.stat;const label=statLabel(key);const txt=fmtStatMod(m);const attr=isAttribute(key)?attrMark[key]:key==='power'?'edge':key==='armor'?'armor':key==='haste'?'clock':'sigil';
    const capped=isAdvanced(key)&&sheet&&(sheet[key]??0)>=ADVANCED[key].cap;
    return h('li',{class:'dr-property '+(isAdvanced(key)?'advanced':isSecondary(key)?'secondary':'primary')+(capped?' at-cap':'')},glyph(symbol(attr),label,16),h('b',null,txt.replace(label,'').trim()),' ',label); }));
  const perkCls = perkClassOf(item);
  const inert = !!perkCls && !!viewer && perkCls !== viewer;
  const missing=!inert&&viewer&&item.perk?missingAbility(item.perk.mods??[],new Set(ctx.app.meta.buildMemberSpec(ctx.app.profile,viewer,{isPlayer:true}).abilities.map(a=>a.id))):undefined;
  const perk = item.perk
    ? h('div', { class: 'dr-perk' + (inert||missing ? ' is-inert' : '') },
      h('b', null, inert||missing?glyph(symbol('pin'),perkName(item.perk),16):iconArt('ui.perk', '\u2726'), ' ', perkName(item.perk)),
      perkCls ? h('span', { class: 'dr-perk-cls', 'data-k': 'perk-cls' }, t('gear.classOnly', { name: classKeyName(ctx, perkCls) })) : null,
      h('p', null, perkDesc(item.perk)),
      missing?h('p',{class:'dr-perk-inert'},t('talents.inactive',{ability:abilityName(missing)})):null,
      inert && viewer ? h('p', { class: 'dr-perk-inert' }, t('gear.noEffectOn', { name: classKeyName(ctx, viewer) })) : null)
    : null;
  let compare: HTMLElement | null = null;
  if (deltas) {
    const rows = deltas
      .map((d) => ({ d, text: fmtStatDelta(d.stat, d.before, d.after) }))
      .filter((x) => x.text !== '');
    compare = h('div', { class: 'dr-compare' },
      h('div', { class: 'dr-compare-head' }, tr('gear.ifEquipped')),
      rows.length
        ? h('ul', { class: 'dr-statlines' }, rows.map(({ d, text }) => {
          const better = (d.after > d.before) === statHigherIsBetter(d.stat);
          return h('li', { class: better ? 'is-up' : 'is-down' }, h('span', null, statLabel(d.stat)), h('b', null, text));
        }))
        : h('div', { class: 'dr-muted' }, tr('gear.noChangeToYourSheet')),
    );
  }
  return h('div', { class: 'dr-item-detail dr-r-' + item.grade },
    h('div', { class: 'dr-item-detail-head' },
      h('span', { class: 'dr-item-glyph big dr-grade-surround', ...plate('frame.' + item.grade), 'aria-hidden': 'true' }, itemGlyph(item)),
      h('div', null,
        h('div',{class:'dr-item-name'},iconArt(gearIconId(item.baseId)), ' ', itemName(item),item.legacy?h('small',{class:'dr-heritage'},tr('gear.legacy')):null),
        h('div', { class: 'dr-item-sub' }, tr('gear.levelParts', parts)),
        item.setId && h('small', {class:'dr-muted'}, tr('gear.setGrowth')),
        h('div', { class: 'dr-item-sub' }, tr('gear.itemLevelUpgrades', { rarity: rarityLabel(item.grade), slot: slotLabel(item.slot), ilvl: item.ilvl, upgrade: item.upgrade, cap })),
      ),
    ),
    lines,
    powerDetail(ctx,item,viewer??ctx.app.profile.lastClass),
    perk,
    compare,
  );
}
