import type { EnemyTier, School } from './types';

export const CRIT_ZONE = 1.5,
  BASE_CRIT_CHANCE = 0.05,
  BARED_MULT = 1.2,
  QUINTAIN_GUARD = 0.15;
export const GATHER_FLOOR = 0.1,
  LEGACY_HIT_SHARE = 0.5;
export interface HitTags {
  bound?: boolean;
  school: School;
  dot: boolean;
  abilityId?: string;
  crit: boolean;
  targetTier: EnemyTier | null;
  targetBared: boolean;
  targetShielded: boolean;
  targetHpFrac: number;
  targetMarks: ReadonlySet<string>;
  selfMarks: ReadonlySet<string>;
}
export interface HitCondition {
  bound?: true;
  school?: readonly School[];
  dot?: boolean;
  abilityId?: readonly string[];
  crit?: true;
  targetTier?: readonly EnemyTier[];
  targetBared?: boolean;
  targetShielded?: boolean;
  targetHas?: readonly string[];
  targetHpBelow?: number;
  targetHpAbove?: number;
  selfHas?: readonly string[];
  byApplier?: true;
  detonation?: true;
  area?: boolean;
  delivery?: readonly ('direct' | 'zone' | 'projectile')[];
  slot?: readonly ('basic' | 'heavy' | 'skill' | 'ult' | 'dodge')[];
  selfHpBelow?: number;
  selfHpAbove?: number;
  minRange?: number;
  maxRange?: number;
}
export interface DamageMod {
  zone: 'gather' | 'compound';
  value: number;
  when?: HitCondition;
  source: string;
  perStack?: boolean;
}
export function matches(c: HitCondition, t: HitTags): boolean {
  return (
    (!c.bound || !!t.bound) &&
    (!c.school || c.school.includes(t.school)) &&
    (c.dot === undefined || c.dot === t.dot) &&
    (!c.abilityId || (t.abilityId !== undefined && c.abilityId.includes(t.abilityId))) &&
    (!c.crit || t.crit) &&
    (!c.targetTier || (t.targetTier !== null && c.targetTier.includes(t.targetTier))) &&
    (c.targetBared === undefined || c.targetBared === t.targetBared) &&
    (c.targetShielded === undefined || c.targetShielded === t.targetShielded) &&
    (!c.targetHas || c.targetHas.some((id) => t.targetMarks.has(id))) &&
    (!c.selfHas || c.selfHas.some((id) => t.selfMarks.has(id))) &&
    (c.targetHpBelow === undefined || t.targetHpFrac < c.targetHpBelow) &&
    (c.targetHpAbove === undefined || t.targetHpFrac > c.targetHpAbove)
  );
}
export function rankedDamageMod(m: DamageMod, rank: number): DamageMod {
  if (rank === 1) return m;
  return { ...m, value: m.zone === 'gather' ? m.value * rank : Math.max(0, 1 + m.value) ** rank - 1 };
}
export function collectZones(mods: readonly DamageMod[], tags?: HitTags) {
  const gather: number[] = [],
    unique = new Map<string, number>();
  for (const m of mods) {
    if (m.when && (!tags || !matches(m.when, tags))) continue;
    if (m.zone === 'gather') gather.push(m.value);
    else unique.set(m.source, Math.max(m.value, unique.get(m.source) ?? -Infinity));
  }
  return { gather, compound: [...unique.values()] };
}
export interface HitInput {
  strike: number;
  gatherBase: number;
  gather: readonly number[];
  compoundBase: number;
  compound: readonly number[];
  crit: boolean;
  bared: boolean;
  armor: number;
  taken: number;
  shield: number;
}
export const aptitude = (attr: number, coef: number) => (coef > 0 ? 1 + Math.max(0, attr) / coef : 1);
export const steadyCrit = (chance: number, bonus: number) =>
  1 + Math.max(0, Math.min(1, chance)) * (CRIT_ZONE - 1 + bonus);
export const gatherZone = (base: number, values: readonly number[]) =>
  Math.max(
    GATHER_FLOOR,
    values.reduce((v, x) => v + x, 1 + base),
  );
export const compoundZone = (base: number, values: readonly number[]) =>
  values.reduce((v, x) => v * Math.max(0, 1 + x), base);
export const guardZone = (armor: number, taken: number) => (1 - armor) * taken;
const round = (x: number) => Math.round(Number.isFinite(x) ? x : 1);
export function resolveHit(i: HitInput) {
  const { strike, armor, taken, shield } = i;
  const zones = {
    strike,
    gather: gatherZone(i.gatherBase, i.gather),
    compound: compoundZone(i.compoundBase, i.compound),
    critical: i.crit ? CRIT_ZONE : 1,
    bared: i.bared ? BARED_MULT : 1,
    guard: guardZone(armor, taken),
  };
  const preGuard = strike * zones.gather * zones.compound * zones.critical * zones.bared;
  // Keep armor and taken separate: regrouping can move a half-integer below the rounding boundary.
  const through = (v: number) => v * (1 - armor) * taken;
  let hp = 0,
    absorbed = 0;
  if (Number.isFinite(strike) && strike > 0) {
    if (shield <= 0) {
      hp = Math.max(1, round(through(preGuard)));
    } else {
      const whole = Math.max(1, round(preGuard));
      absorbed = Math.min(whole, shield);
      if (whole > shield) hp = Math.max(absorbed < 1 ? 1 : 0, round(through(preGuard - shield)));
    }
  }
  return { zones, preGuard, absorbed, hp };
}
export type HitResult = ReturnType<typeof resolveHit>;
