import type { DamageMod } from '../core/damage';
import { t, tc, prettyId } from '../i18n';
import { fmtDecimal, fmtInt, fmtPercent } from '../i18n/numbers';
export { fmtInt };
/**
 * Pure presentation helpers (no DOM): number / time / stat formatting and run-timer tiers.
 * Kept DOM-free so they are unit-testable under node.
 */
import { aptitude } from '../core/damage';
import { CLASS_APTITUDE, type ClassKey, type Stats } from '../core/types';
import type { GearSlot, Rarity, Role, StatKey, StatMod, TalentMod } from '../core/types';

/** 0xRRGGBB → "#rrggbb" */
export function hex(color: number): string {
  const c = Number.isFinite(color) ? Math.max(0, Math.min(0xffffff, Math.floor(color))) : 0;
  return '#' + c.toString(16).padStart(6, '0');
}

/** 0xRRGGBB → "r, g, b" for rgba() composition in CSS custom properties */
export function rgbTriplet(color: number): string {
  const c = Number.isFinite(color) ? Math.max(0, Math.min(0xffffff, Math.floor(color))) : 0;
  return ((c >> 16) & 255) + ', ' + ((c >> 8) & 255) + ', ' + (c & 255);
}

export const finite = (x: number, fallback = 0): number => (Number.isFinite(x) ? x : fallback);

/** "m:ss" for a non-negative duration (negative input is formatted by magnitude) */
export function fmtClock(seconds: number): string {
  const s = Math.floor(Math.abs(finite(seconds)));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}

/** cooldown / countdown seconds: whole seconds from 3 s up, one decimal below */
export function fmtCooldown(seconds: number): string {
  const s = Math.max(0, finite(seconds));
  return s >= 3 ? String(Math.ceil(s)) : s.toFixed(1);
}


/** compact number for meters: 950, 12.4k, 1.2M */
export function fmtCompact(n: number): string {
  const v = Math.abs(finite(n));
  const sign = n < 0 ? '-' : '';
  if (v >= 1e6) return sign + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M';
  if (v >= 1e4) return sign + (v / 1e3).toFixed(v >= 1e5 ? 0 : 1) + 'k';
  return sign + fmtInt(v);
}

/** RunResult.forcesPct (0..100) as a clamped whole percentage */
export function forcesPercent(v: number): number {
  return Math.round(Math.max(0, Math.min(100, finite(v))));
}

// ───────────── run timer ─────────────

/** clock fraction that must remain for each Seal upgrade (plan: +3 at ≥ 40 %, +2 at ≥ 20 %, +1 in time) */
export const SEAL_TIERS: readonly { upgrade: number; minFrac: number }[] = [
  { upgrade: 3, minFrac: 0.4 },
  { upgrade: 2, minFrac: 0.2 },
  { upgrade: 1, minFrac: 0 },
];

export interface TimerReading {
  /** seconds left on the clock (negative = overtime) */
  remaining: number;
  /** Seal upgrade the run would earn if it ended now (0 = overtime) */
  upgrade: number;
  /** seconds until the upgrade drops a tier (Infinity when already overtime) */
  untilDrop: number;
  /** remaining / limit clamped to 0..1 */
  frac: number;
}

export function readTimer(timeLimit: number, elapsed: number, penalty: number): TimerReading {
  const limit = Math.max(1, finite(timeLimit, 1));
  const remaining = limit - finite(elapsed) - finite(penalty);
  for (const tier of SEAL_TIERS) {
    const floor = tier.minFrac * limit;
    if (remaining >= floor && remaining > 0) {
      return { remaining, upgrade: tier.upgrade, untilDrop: remaining - floor, frac: Math.min(1, remaining / limit) };
    }
  }
  return { remaining, upgrade: 0, untilDrop: Infinity, frac: 0 };
}

/** depth for "Run again": the run's depth plus any Seal upgrade it earned, capped by the profile's Seal depth */
export function nextRunDepth(result: { depth: number; upgrade: number }, sealDepth: number): number {
  const target = finite(result.depth, 1) + (result.upgrade > 0 ? result.upgrade : 0);
  return Math.max(1, Math.min(Math.max(1, finite(sealDepth, 1)), Math.floor(target)));
}

// ───────────── roles / gear ─────────────

export const ROLE_ORDER: readonly Role[] = ['tank', 'dps', 'healer'];
const ROLE_LABEL_KEYS = {
  tank: 'fmt.role.tank',
  dps: 'fmt.role.dps',
  healer: 'fmt.role.healer',
} as const;
export function roleLabel(id: Role) {
  return t(ROLE_LABEL_KEYS[id]);
}
export const ROLE_GLYPH: Record<Role, string> = { tank: '\u{1F6E1}\uFE0F', dps: '\u2694\uFE0F', healer: '\u271A' };

export const RARITY_ORDER: readonly Rarity[] = ['common', 'rare', 'epic', 'mythic'];
const RARITY_LABEL_KEYS = {
  common: 'fmt.rarity.common',
  rare: 'fmt.rarity.rare',
  epic: 'fmt.rarity.epic',
  mythic: 'fmt.rarity.mythic',
} as const;
export function rarityLabel(id: Rarity) {
  return t(RARITY_LABEL_KEYS[id]);
}
const SLOT_LABEL_KEYS = {
  weapon: 'fmt.slot.weapon',
  armor: 'fmt.slot.armor',
  charm: 'fmt.slot.charm',
  relic: 'fmt.slot.relic',
} as const;
export function slotLabel(id: GearSlot) {
  return t(SLOT_LABEL_KEYS[id]);
}
export const SLOT_GLYPH: Record<GearSlot, string> = { weapon: '\u{1F5E1}\uFE0F', armor: '\u{1F9E5}', charm: '\u{1F4FF}', relic: '\u{1F52E}' };

// ───────────── stats ─────────────

const STAT_LABEL_KEYS = {
  weaponHit: 'fmt.stat.weaponHit',
  mainAttr: 'fmt.stat.mainAttr',
  attrCoef: 'fmt.stat.attrCoef',
  gather: 'fmt.stat.gather',
  maxHp: 'fmt.stat.maxHp',
  power: 'fmt.stat.power',
  armor: 'fmt.stat.armor',
  haste: 'fmt.stat.haste',
  crit: 'fmt.stat.crit',
  critBonus: 'fmt.stat.critBonus',
  moveSpeed: 'fmt.stat.moveSpeed',
  healPower: 'fmt.stat.healPower',
  damageDealtMult: 'fmt.stat.damageDealtMult',
  damageTakenMult: 'fmt.stat.damageTakenMult',
  threatMult: 'fmt.stat.threatMult',
  maxResource: 'fmt.stat.maxResource',
  resourceRegen: 'fmt.stat.resourceRegen',
  poise: 'fmt.stat.poise',
} as const;
export function statLabel(id: StatKey) {
  return t(STAT_LABEL_KEYS[id]);
}

/** stats stored as fractions (0.1 = 10 %) */
const FRACTION_STATS: ReadonlySet<StatKey> = new Set<StatKey>(['armor', 'haste', 'crit', 'critBonus', 'gather']);
/** stats stored as multipliers around 1 */
const MULT_STATS: ReadonlySet<StatKey> = new Set<StatKey>(['healPower', 'damageDealtMult', 'damageTakenMult']);

/** the order a character sheet lists stats in */
export const SHEET_STATS: readonly StatKey[] = [
  'maxHp', 'power', 'armor', 'haste', 'crit', 'critBonus', 'healPower', 'damageDealtMult', 'damageTakenMult',
  'moveSpeed', 'maxResource', 'resourceRegen', 'threatMult', 'poise',
];

/** The six damage rows share one presentation between the sheet and its acceptance check. */
export function damageSheetRows(cls: ClassKey, stats: Stats): [string,string][] {
  return [
    [statLabel('weaponHit'), String(Number(stats.weaponHit.toFixed(2)))],
    [t(`fmt.attr.${CLASS_APTITUDE[cls].attr}`), fmtInt(stats.mainAttr)],
    [t('fmt.aptitude'), '×'+fmtDecimal(aptitude(stats.mainAttr,stats.attrCoef),2)],
    [statLabel('gather'), fmtStatValue('gather',stats.gather)],
    [statLabel('damageDealtMult'), '×'+fmtDecimal(stats.damageDealtMult,2)],
    [statLabel('critBonus'), fmtStatValue('critBonus',stats.critBonus)],
  ];
}

/** a final stat value as shown on the sheet */
export function fmtStatValue(stat: StatKey, value: number): string {
  const v = finite(value);
  if (FRACTION_STATS.has(stat) || MULT_STATS.has(stat)) return fmtPercent(v, v * 100 >= 100 ? 0 : 1);
  if (stat === 'threatMult') return '\u00D7' + v.toFixed(1);
  if (stat === 'moveSpeed') return t('fmt.unit.metersPerSecond', {v:v.toFixed(1)});
  if (stat === 'resourceRegen') return t('fmt.unit.perSecond', {v:v.toFixed(1)});
  return fmtInt(v);
}

/** signed difference between two sheet values, formatted like the stat ('' when equal after rounding) */
export function fmtStatDelta(stat: StatKey, before: number, after: number): string {
  const d = finite(after) - finite(before);
  let body: string;
  if (FRACTION_STATS.has(stat) || MULT_STATS.has(stat)) body = (Math.abs(d) * 100).toFixed(1).replace(/\.0$/, '') + '%';
  else if (stat === 'moveSpeed' || stat === 'resourceRegen' || stat === 'threatMult') body = Math.abs(d).toFixed(1);
  else body = fmtInt(Math.abs(d));
  if (/^0(\.0)?%?$/.test(body)) return '';
  return (d > 0 ? '+' : '\u2212') + body;
}

/** true when a higher value of this stat is better for the holder */
export const statHigherIsBetter = (stat: StatKey): boolean => stat !== 'damageTakenMult';

/** an item / talent stat modifier as one line, e.g. "+40 Health", "+3% Haste", "+8% Power" */
export function fmtStatMod(mod: StatMod): string {
  const label = statLabel(mod.stat) ?? mod.stat;
  const parts: string[] = [];
  if (mod.add !== undefined && mod.add !== 0) {
    const a = mod.add;
    const sign = a > 0 ? '+' : '\u2212';
    if (FRACTION_STATS.has(mod.stat) || MULT_STATS.has(mod.stat)) parts.push(t('fmt.modifier', {value:sign + trimNum(Math.abs(a) * 100) + '%', label}));
    else parts.push(t('fmt.modifier', {value:sign + trimNum(Math.abs(a)), label}));
  }
  if (mod.mul !== undefined && mod.mul !== 1) {
    const p = (mod.mul - 1) * 100;
    parts.push(t('fmt.modifier', {value:(p > 0 ? '+' : '\u2212') + trimNum(Math.abs(p)) + '%', label:label + (mod.stat === 'power' ? ' [×]' : '')}));
  }
  return parts.join(t('fmt.list.sep')) || label;
}

function trimNum(v: number): string {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

const ABILITY_FIELD_LABEL_KEYS = {
  cooldown: 'fmt.field.cooldown',
  cost: 'fmt.field.cost',
  castTime: 'fmt.field.castTime',
  range: 'fmt.field.range',
  charges: 'fmt.field.charges',
  recovery: 'fmt.field.recovery',
  damage: 'fmt.field.damage',
  healing: 'fmt.field.healing',
  radius: 'fmt.field.radius',
  duration: 'fmt.field.duration',
  gain: 'fmt.field.gain',
} as const;
function fieldLabel(id: string) {
  const key = ABILITY_FIELD_LABEL_KEYS[id as keyof typeof ABILITY_FIELD_LABEL_KEYS];
  return key ? t(key) : undefined;
}

/** Describe every active condition; the literal operator remains readable in all locales. */
export function fmtDamageMod(m: DamageMod): string {
  const c=m.when ?? {}, parts:string[]=[];
  const join=(a:readonly string[])=>a.join(t('fmt.damage.list'));
  if(c.school) parts.push(t('fmt.damage.school',{v:join(c.school.map(x=>t(`fmt.damage.${x}`)))}));
  if(c.targetTier) parts.push(t('fmt.damage.tier',{v:join(c.targetTier.map(x=>t(`fmt.damage.${x}`)))}));
  if(c.abilityId) parts.push(t('fmt.damage.ability',{v:join(c.abilityId.map(x=>tc('ability',x,'name')))}));
  if(c.crit) parts.push(t('fmt.damage.critical'));
  if(c.dot!==undefined) parts.push(t(c.dot?'fmt.damage.dot':'fmt.damage.direct'));
  if(c.targetBared!==undefined) parts.push(t(c.targetBared?'fmt.damage.bared':'fmt.damage.covered'));
  if(c.targetShielded!==undefined) parts.push(t(c.targetShielded?'fmt.damage.shield':'fmt.damage.noShield'));
  if(c.targetHpBelow!==undefined) parts.push(t('fmt.damage.below',{v:fmtPercent(c.targetHpBelow)}));
  if(c.targetHpAbove!==undefined) parts.push(t('fmt.damage.above',{v:fmtPercent(c.targetHpAbove)}));
  if(c.targetHas) parts.push(t('fmt.damage.targetHas',{v:join(c.targetHas.map(x=>x.includes(':') ? prettyId(x.split(':')[1]) : tc('status',x,'name')))}));
  if(c.selfHas) parts.push(t('fmt.damage.selfHas',{v:join(c.selfHas.map(x=>tc('status',x,'name')))}));
  return t('fmt.damage.line',{value:(m.value>=0?'+':'−')+trimNum(Math.abs(m.value)*100)+'%',conditions:parts.join(''),tag:m.zone==='gather'?'[+]':'[×]'});
}

/** one-line summary of a talent modifier per rank; abilityName resolves ability ids to display names */
export function fmtTalentMod(mod: TalentMod, abilityName: (id: string) => string): string {
  switch (mod.kind) {
    case 'damage': return fmtDamageMod(mod.mod);
    case 'stat':
      return fmtStatMod(mod.mod);
    case 'ability': {
      const field = fieldLabel(mod.field) ?? mod.field;
      const parts: string[] = [];
      if (mod.add !== undefined && mod.add !== 0) {
        const unit = mod.field === 'cooldown' || mod.field === 'castTime' || mod.field === 'recovery' || mod.field === 'duration' ? 'fmt.unit.seconds' : mod.field === 'range' ? 'fmt.unit.meters' : null;
        const v = (mod.add > 0 ? '+' : '\u2212') + trimNum(Math.abs(mod.add));
        parts.push(unit ? t(unit, {v}) : v);
      }
      if (mod.mul !== undefined && mod.mul !== 1) parts.push((mod.mul > 1 ? '+' : '\u2212') + trimNum(Math.abs(mod.mul - 1) * 100) + '%');
      return t('fmt.abilityMod', {ability:abilityName(mod.abilityId), field, change:parts.join(' ') || t('fmt.changed')}) + (mod.field === 'damage' ? ' [×]' : '');
    }
    case 'addEffect':
      return t('fmt.addEffect', {ability:abilityName(mod.abilityId)});
    case 'flag':
      return t('fmt.unlock');
    case 'passive':
      return t('fmt.passive');
  }
}

export { prettyId };

/** combo callout names per primer kind (original wording) */
const COMBO_NAME_KEYS = {
  sunder: 'fmt.combo.sunder',
  ignite: 'fmt.combo.ignite',
  chill: 'fmt.combo.chill',
  mark: 'fmt.combo.mark',
  shock: 'fmt.combo.shock',
} as const;
export function comboLabel(id: string) {
  const key = COMBO_NAME_KEYS[id as keyof typeof COMBO_NAME_KEYS];
  return key ? t(key) : undefined;
}
export const comboKinds = Object.keys(COMBO_NAME_KEYS);
export const comboName = (primer: string): string => comboLabel(primer) ?? prettyId(primer);

/** player-facing text for a failed ability use */
export function useFailText(reason: string, resourceName: string): string {
  switch (reason) {
    case 'cooldown': return t('fmt.fail.cooldown');
    case 'cost': return t('fmt.fail.cost', {resource:resourceName});
    case 'range': return t('fmt.fail.range');
    case 'noTarget': return t('fmt.fail.noTarget');
    case 'cc': return t('fmt.fail.cc');
    case 'locked': return t('fmt.fail.locked');
    case 'busy': return '';
    case 'dead': return '';
    default: return '';
  }
}
