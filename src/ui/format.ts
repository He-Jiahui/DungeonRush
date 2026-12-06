/**
 * Pure presentation helpers (no DOM): number / time / stat formatting and run-timer tiers.
 * Kept DOM-free so they are unit-testable under node.
 */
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

/** integer with thin thousands separators */
export function fmtInt(n: number): string {
  const v = Math.round(finite(n));
  const sign = v < 0 ? '-' : '';
  return sign + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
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
export const ROLE_LABEL: Record<Role, string> = { tank: 'Tank', dps: 'Damage', healer: 'Healer' };
export const ROLE_GLYPH: Record<Role, string> = { tank: '\u{1F6E1}\uFE0F', dps: '\u2694\uFE0F', healer: '\u271A' };

export const RARITY_ORDER: readonly Rarity[] = ['common', 'rare', 'epic', 'mythic'];
export const RARITY_LABEL: Record<Rarity, string> = { common: 'Common', rare: 'Rare', epic: 'Epic', mythic: 'Mythic' };
export const SLOT_LABEL: Record<GearSlot, string> = { weapon: 'Weapon', armor: 'Armor', charm: 'Charm', relic: 'Relic' };
export const SLOT_GLYPH: Record<GearSlot, string> = { weapon: '\u{1F5E1}\uFE0F', armor: '\u{1F9E5}', charm: '\u{1F4FF}', relic: '\u{1F52E}' };

// ───────────── stats ─────────────

export const STAT_LABEL: Record<StatKey, string> = {
  maxHp: 'Health',
  power: 'Power',
  armor: 'Armor',
  haste: 'Haste',
  crit: 'Critical chance',
  critMult: 'Critical damage',
  moveSpeed: 'Move speed',
  healPower: 'Healing done',
  damageDealtMult: 'Damage dealt',
  damageTakenMult: 'Damage taken',
  threatMult: 'Threat',
  maxResource: 'Max resource',
  resourceRegen: 'Resource regen',
  poise: 'Poise',
};

/** stats stored as fractions (0.1 = 10 %) */
const FRACTION_STATS: ReadonlySet<StatKey> = new Set<StatKey>(['armor', 'haste', 'crit']);
/** stats stored as multipliers around 1 */
const MULT_STATS: ReadonlySet<StatKey> = new Set<StatKey>(['critMult', 'healPower', 'damageDealtMult', 'damageTakenMult']);

/** the order a character sheet lists stats in */
export const SHEET_STATS: readonly StatKey[] = [
  'maxHp', 'power', 'armor', 'haste', 'crit', 'critMult', 'healPower', 'damageDealtMult', 'damageTakenMult',
  'moveSpeed', 'maxResource', 'resourceRegen', 'threatMult', 'poise',
];

/** a final stat value as shown on the sheet */
export function fmtStatValue(stat: StatKey, value: number): string {
  const v = finite(value);
  if (FRACTION_STATS.has(stat) || MULT_STATS.has(stat)) return (v * 100).toFixed(v * 100 >= 100 ? 0 : 1).replace(/\.0$/, '') + '%';
  if (stat === 'threatMult') return '\u00D7' + v.toFixed(1);
  if (stat === 'moveSpeed') return v.toFixed(1) + ' m/s';
  if (stat === 'resourceRegen') return v.toFixed(1) + '/s';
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
  const label = STAT_LABEL[mod.stat] ?? mod.stat;
  const parts: string[] = [];
  if (mod.add !== undefined && mod.add !== 0) {
    const a = mod.add;
    const sign = a > 0 ? '+' : '\u2212';
    if (FRACTION_STATS.has(mod.stat) || MULT_STATS.has(mod.stat)) parts.push(sign + trimNum(Math.abs(a) * 100) + '% ' + label);
    else parts.push(sign + trimNum(Math.abs(a)) + ' ' + label);
  }
  if (mod.mul !== undefined && mod.mul !== 1) {
    const p = (mod.mul - 1) * 100;
    parts.push((p > 0 ? '+' : '\u2212') + trimNum(Math.abs(p)) + '% ' + label);
  }
  return parts.join(', ') || label;
}

function trimNum(v: number): string {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

const ABILITY_FIELD_LABEL: Record<string, string> = {
  cooldown: 'cooldown', cost: 'cost', castTime: 'cast time', range: 'range', charges: 'charges', recovery: 'recovery',
  damage: 'damage', healing: 'healing', radius: 'area', duration: 'duration', gain: 'resource gain',
};

/** one-line summary of a talent modifier per rank; abilityName resolves ability ids to display names */
export function fmtTalentMod(mod: TalentMod, abilityName: (id: string) => string): string {
  switch (mod.kind) {
    case 'stat':
      return fmtStatMod(mod.mod);
    case 'ability': {
      const what = abilityName(mod.abilityId) + ' ' + (ABILITY_FIELD_LABEL[mod.field] ?? mod.field);
      const parts: string[] = [];
      if (mod.add !== undefined && mod.add !== 0) {
        const unit = mod.field === 'cooldown' || mod.field === 'castTime' || mod.field === 'recovery' || mod.field === 'duration' ? ' s' : mod.field === 'range' ? ' m' : '';
        parts.push((mod.add > 0 ? '+' : '\u2212') + trimNum(Math.abs(mod.add)) + unit);
      }
      if (mod.mul !== undefined && mod.mul !== 1) parts.push((mod.mul > 1 ? '+' : '\u2212') + trimNum(Math.abs(mod.mul - 1) * 100) + '%');
      return what + ' ' + (parts.join(' ') || 'changed');
    }
    case 'addEffect':
      return abilityName(mod.abilityId) + ' gains an extra effect';
    case 'flag':
      return 'Unlocks a special behaviour';
    case 'passive':
      return 'Grants a passive aura';
  }
}

/** title-case an id fragment: "st.ignited" → "Ignited" */
export function prettyId(id: string): string {
  const tail = id.includes('.') ? id.slice(id.lastIndexOf('.') + 1) : id;
  return tail.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** combo callout names per primer kind (original wording) */
export const COMBO_NAME: Record<string, string> = {
  sunder: 'Shatter',
  ignite: 'Flashfire',
  chill: 'Frostbreak',
  mark: 'Exposed',
  shock: 'Overload',
};
export const comboName = (primer: string): string => COMBO_NAME[primer] ?? prettyId(primer);

/** player-facing text for a failed ability use */
export function useFailText(reason: string, resourceName: string): string {
  switch (reason) {
    case 'cooldown': return 'Not ready';
    case 'cost': return 'Not enough ' + resourceName;
    case 'range': return 'Out of range';
    case 'noTarget': return 'No target';
    case 'cc': return 'Can\u2019t act';
    case 'locked': return 'Locked out';
    case 'busy': return '';
    case 'dead': return '';
    default: return '';
  }
}
