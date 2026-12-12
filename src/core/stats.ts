import type { StatMod, Stats } from './types';

import { aptitude, BASE_CRIT_CHANCE, LEGACY_HIT_SHARE } from './damage';

export const ARMOR_CAP = 0.75;

export function defaultStats(over: Partial<Stats> = {}): Stats {
  return {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 100, power: 10, armor: 0, haste: 0, crit: BASE_CRIT_CHANCE, critBonus: 0, moveSpeed: 4,
    healPower: 1, damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 0, resourceRegen: 0, poise: 0,
    ...over,
  };
}

/** Add, multiply, then apply final overrides in application order, before gameplay caps. */
export function applyStatMods(base: Stats, mods: readonly StatMod[]): Stats {
  const out: Stats = { ...base };
  for (const m of mods) if (m.add) {
    if (base.attrCoef > 0 && m.stat === 'power') out.weaponHit += m.add * LEGACY_HIT_SHARE;
    else out[m.stat] = (out[m.stat]??0)+m.add;
  }
  for (const m of mods) if (m.mul !== undefined) {
    const key=base.attrCoef>0&&m.stat==='power'?'weaponHit':m.stat; out[key]=(out[key]??0)*m.mul;
    if(m.stat==='power')for(const split of ['physAtk','magAtk','healAtk'] as const)if(out[split])out[split]!*=m.mul;
  }
  for(const m of mods)if(m.override!==undefined&&m.stat!=='power')out[m.stat]=m.override;
  if (base.attrCoef > 0) out.power = out.weaponHit * aptitude(out.mainAttr, base.attrCoef);
  for(const m of mods)if(m.override!==undefined&&m.stat==='power')out.power=m.override;
  out.armor = Math.min(ARMOR_CAP, Math.max(-1, out.armor));
  out.crit = Math.min(1, Math.max(0, out.crit));
  out.haste = Math.max(-0.75, out.haste);
  out.maxHp = Math.max(1, out.maxHp);
  out.moveSpeed = Math.max(0, out.moveSpeed);
  return out;
}
