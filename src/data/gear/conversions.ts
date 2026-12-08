import type { Stats, StatMod } from '../../core/types';
import { SECONDARY, ADVANCED, isAdvanced, isSecondary } from './attributes';
/** Fold equipment once, before the existing talent/status multiplier pass. Keep the original ratings
 * for the sheet and conditional combat hooks. Rebuilding a status cannot apply the conversions twice. */
export function gearConversions(mods: readonly StatMod[]): StatMod[] {
  const raw: Partial<Stats> = {};
  for (const { stat, add } of mods) if (add) raw[stat] = (raw[stat] ?? 0) + add;
  const rating = (k: keyof typeof SECONDARY) => {
    const n = raw[k] ?? 0,
      c = SECONDARY[k].softCap;
    return Math.min(n, c) + Math.max(0, n - c) * 0.5;
  };
  const out = mods.filter((m) => !isSecondary(m.stat) && !isAdvanced(m.stat));
  const add = (stat: keyof Stats, n: number) => {
    if (n) out.push({ stat, add: n });
  };
  const mul = (stat: keyof Stats, n: number) => {
    if (n !== 1) out.push({ stat, mul: n });
  };
  for (const key of Object.keys(SECONDARY) as (keyof typeof SECONDARY)[]) add(key, rating(key));
  const b = rating('brawn'),
    a = rating('acuity'),
    d = rating('deftness'),
    h = rating('hardiness');
  add('physAtk', b * 0.5 + d * 0.25);
  add('magAtk', a * 0.5 + d * 0.25);
  add('healAtk', a * 0.25);
  add('maxHp', 4 * h);
  mul('poise', 1 + h / 3000);
  raw.sharpsight = (raw.sharpsight ?? 0) + d / 6000;
  for (const k of Object.keys(ADVANCED) as (keyof typeof ADVANCED)[]) {
    const v = Math.max(k === 'menace' ? -0.4 : 0, Math.min(ADVANCED[k].cap, raw[k] ?? 0));
    add(k, v);
    raw[k] = v;
  }
  mul('damageTakenMult', 1 - rating('resolve') / 8000);
  mul('healPower', 1 + rating('resolve') / 4000);
  mul('damageDealtMult', 1 + rating('resolve') / 4000);
  mul('resourceRegen', 1 + rating('upwell') / 3000 + (raw.flow ?? 0));
  add('crit', raw.sharpsight ?? 0);
  add('critBonus', raw.ruin ?? 0);
  mul('threatMult', 1 + (raw.menace ?? 0));
  return out;
}
