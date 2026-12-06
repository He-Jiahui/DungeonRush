import type { StatMod, Stats } from './types';

export const ARMOR_CAP = 0.75;

export function defaultStats(over: Partial<Stats> = {}): Stats {
  return {
    maxHp: 100, power: 10, armor: 0, haste: 0, crit: 0.05, critMult: 1.75, moveSpeed: 4,
    healPower: 1, damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 0, resourceRegen: 0, poise: 0,
    ...over,
  };
}

/** final = (base + Σ add) × Π mul, with armor/crit/haste clamped to sane ranges. Never mutates base. */
export function applyStatMods(base: Stats, mods: readonly StatMod[]): Stats {
  const out: Stats = { ...base };
  for (const m of mods) if (m.add) out[m.stat] += m.add;
  for (const m of mods) if (m.mul !== undefined) out[m.stat] *= m.mul;
  out.armor = Math.min(ARMOR_CAP, Math.max(-1, out.armor));
  out.crit = Math.min(1, Math.max(0, out.crit));
  out.haste = Math.max(-0.75, out.haste);
  out.maxHp = Math.max(1, out.maxHp);
  out.moveSpeed = Math.max(0, out.moveSpeed);
  return out;
}
