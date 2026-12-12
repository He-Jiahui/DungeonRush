import { guardZone, steadyCrit } from '../core/damage';
import { specOf } from '../core/specs';
import { GEAR_SLOTS, type ClassKey, type GearSlot, type Item, type Profile, type Role, type Stats } from '../core/types';
import { ADVANCED } from '../data/gear/attributes';
import { GRADE_ORDER } from '../data/gear/budget';
import { SETS } from '../data/gear/powers';
import { perkActiveFor } from '../data/items';
import { wornPowers } from '../sim/gearRules';
import { backpack, canWear, equip, gearForRole, schoolMix } from './gear';
import { buildStats, classFor, ranksFor } from './progression';
import { missingAbility } from './specPick';

// Compare equal-level alternatives on the projected character sheet. Log ratios
// let a percentage of survival and a percentage of output use the same scale.
function utility(s: Stats, role: Role, physical: number, depth: number) {
  const attack = s.power + physical * (s.physAtk ?? 0) + (1 - physical) * (s.magAtk ?? 0);
  const output = role === 'healer' ? (s.power + (s.healAtk ?? 0)) * s.healPower
    : attack * s.damageDealtMult * (1 + s.gather) * (1 + (s.pierce ?? 0) / 3000);
  const defense = ((s.physDef ?? 0) + (s.magDef ?? 0)) / 2;
  const survival = s.maxHp * (1 + defense / (400 + 40 * depth)) / Math.max(.01, guardZone(s.armor, s.damageTakenMult));
  const throughput = output * (1 + s.haste) * steadyCrit(s.crit, s.critBonus);
  const tank = role === 'tank';
  let score = Math.log(Math.max(1, throughput)) * (tank ? .3 : 1)
    + Math.log(Math.max(1, survival)) * (tank ? 1 : .15);
  // Respect the authored role weights and the caps already applied by buildStats.
  for (const key of Object.keys(ADVANCED) as (keyof typeof ADVANCED)[]) {
    if (key === 'sharpsight' || key === 'ruin' || key === 'flow') continue;
    score += Math.abs(s[key] ?? 0) * ADVANCED[key][role];
  }
  return score + (s.attunement ?? 0) / 3000 + Math.log1p(Math.max(0, s.resourceRegen)) * .05;
}

/** Equip the highest wearable level per slot. Never spend shards, salvage,
 * or move equipment off another loadout. Returns the slots actually changed. */
export function autoEquip(p: Profile, cls: ClassKey): GearSlot[] {
  const progress = p.roles[cls];
  const spec = specOf({classKey: cls, spec: progress.spec ?? 0});
  const gear = gearForRole(p, cls, spec.role);
  const best = new Map<GearSlot, Item[]>();
  for (const {item} of backpack(p).values()) {
    if (!canWear(item, cls, spec.role)) continue;
    const pool = best.get(item.slot);
    if (!pool || item.ilvl > pool[0].ilvl) best.set(item.slot, [item]);
    else if (item.ilvl === pool[0].ilvl) pool.push(item);
  }

  const definition = {...classFor(cls), baseStats: spec.baseStats};
  const talents = ranksFor(p, cls);
  const skills = new Set([...Object.values(spec.kit), ...(progress.specs?.[spec.index]?.loadout ?? spec.defaultLoadout)]);
  const physical = schoolMix(cls, spec.index);
  const set = SETS.find(s => s.spec === spec.id);
  const score = (items: Item[]) => {
    const sheet = buildStats({cls: definition, level: progress.level, talents, gear: items}, spec.resourceCapFixed, spec.index);
    const powers = wornPowers(items, spec.id);
    let value = utility(sheet, spec.role, physical, p.sealDepth);
    // Two-piece stats are on the sheet. Skill changes and triggered effects aren't.
    if (powers.bind) value += .08;
    if (powers.crown) value += .12;
    for (const {def, factor} of powers.specials) {
      if (!def.roles || def.roles.includes(spec.role)) value += factor * (def.affinity?.includes(spec.id) ? .08 : .03);
    }
    for (const item of items) {
      if (perkActiveFor(item, cls) && !missingAbility(item.perk!.mods ?? [], skills)) value += .04;
    }
    return value;
  };

  // Seed matching pieces together so a 2/4/6-piece bonus is visible even
  // when none of the individual pieces would win in isolation.
  const selected = new Map<GearSlot, Item>();
  for (const [slot, pool] of best) {
    const match = set && pool.find(i => i.setId === set.id);
    selected.set(slot, match ?? pool.find(i => i === gear[slot]) ?? pool[0]);
  }
  for (const [slot, pool] of best) {
    if (pool.length === 1) continue;
    let winner = selected.get(slot)!;
    let high = -Infinity;
    for (const item of pool) {
      selected.set(slot, item);
      const value = score([...selected.values()]);
      const grade = GRADE_ORDER.indexOf(item.grade) - GRADE_ORDER.indexOf(winner.grade);
      if (value > high || (value === high && (grade > 0 || (grade === 0 && item === gear[slot])))) {
        high = value;
        winner = item;
      }
    }
    selected.set(slot, winner);
  }
  return GEAR_SLOTS.filter(slot => {
    const item = selected.get(slot);
    return !!item && item !== gear[slot] && equip(p, cls, item.uid);
  });
}
