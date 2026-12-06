/**
 * Gear tables: base items per slot (role-flavoured or shared), rarity tiers, perks and the stat budget.
 *
 * Stat budget (linear in item level, so upgrades can re-derive every line exactly):
 *   lineValue(stat, ilvl, rarity, weight) = PER_ILVL[stat] × ilvl × RARITY[rarity].quality × weight
 * The first line is the base's main stat (weight 1); every further line is a secondary (weight 0.5).
 * A common ilvl-10 weapon therefore gives +10 power, a mythic ilvl-66 weapon +92 power.
 * Loot item level: 10 + 5 × depth + RARITY[rarity].ilvlBonus. Upgrades add UPGRADE_ILVL per step up to RARITY.upgradeCap.
 */
import type { GearSlot, Item, Rarity, Role, StatKey, StatMod, TalentMod } from '../core/types';

export interface RarityInfo {
  rarity: Rarity;
  label: string;
  /** stat lines rolled (main line included) */
  lines: number;
  /** multiplier on every line's budget */
  quality: number;
  perkChance: number;
  ilvlBonus: number;
  upgradeCap: number;
  /** multiplier on upgrade shard costs */
  costMult: number;
  salvageBase: number;
  /** name prefix ('' for common) */
  prefix: string;
  color: number;
}

export const RARITY_ORDER: readonly Rarity[] = ['common', 'rare', 'epic', 'mythic'];
export const RARITY: Record<Rarity, RarityInfo> = {
  common: { rarity: 'common', label: 'Common', lines: 1, quality: 1, perkChance: 0, ilvlBonus: 0, upgradeCap: 3, costMult: 1, salvageBase: 4, prefix: '', color: 0xc8c8c8 },
  rare: { rarity: 'rare', label: 'Rare', lines: 2, quality: 1.12, perkChance: 0, ilvlBonus: 2, upgradeCap: 5, costMult: 1.3, salvageBase: 12, prefix: 'Tempered', color: 0x4f9dff },
  epic: { rarity: 'epic', label: 'Epic', lines: 3, quality: 1.25, perkChance: 0.4, ilvlBonus: 4, upgradeCap: 7, costMult: 1.7, salvageBase: 35, prefix: 'Runebound', color: 0xb35cff },
  mythic: { rarity: 'mythic', label: 'Mythic', lines: 4, quality: 1.4, perkChance: 1, ilvlBonus: 6, upgradeCap: 10, costMult: 2.2, salvageBase: 90, prefix: 'Starwrought', color: 0xff9b2f },
};

/** item levels added per upgrade step */
export const UPGRADE_ILVL = 2;
export const STARTER_ILVL = 10;

/** per-item-level value of one full-weight line */
export const PER_ILVL: Partial<Record<StatKey, number>> = {
  power: 1,
  maxHp: 10,
  armor: 0.0015,
  haste: 0.001,
  crit: 0.001,
  critMult: 0.004,
  healPower: 0.003,
  resourceRegen: 0.05,
  maxResource: 0.6,
  moveSpeed: 0.006,
};
/** stats that are whole numbers on the character sheet */
const INTEGER_STATS: ReadonlySet<StatKey> = new Set<StatKey>(['power', 'maxHp', 'maxResource']);

export const SECONDARY_WEIGHT = 0.5;

export function lineValue(stat: StatKey, ilvl: number, rarity: Rarity, weight: number): number {
  const per = PER_ILVL[stat] ?? 0;
  const raw = per * Math.max(0, ilvl) * RARITY[rarity].quality * weight;
  if (!Number.isFinite(raw)) return 0;
  return INTEGER_STATS.has(stat) ? Math.max(1, Math.round(raw)) : Math.round(raw * 1000) / 1000;
}

export interface ItemBase {
  id: string;
  slot: GearSlot;
  name: string;
  icon: string;
  /** only this role may equip it; undefined = any role */
  role?: Role;
  main: StatKey;
  /** secondary stats this base can roll, most fitting first */
  secondaries: StatKey[];
}

export const ITEM_BASES: ItemBase[] = [
  // weapons
  { id: 'wpn.wardmaul', slot: 'weapon', name: 'Wardmaul and Kite Shield', icon: '🔨', role: 'tank', main: 'power', secondaries: ['maxHp', 'armor', 'resourceRegen', 'haste'] },
  { id: 'wpn.oathbreaker', slot: 'weapon', name: 'Oathbreaker Mace', icon: '🛡️', role: 'tank', main: 'power', secondaries: ['armor', 'maxHp', 'crit', 'maxResource'] },
  { id: 'wpn.gloamfangs', slot: 'weapon', name: 'Gloamfang Blades', icon: '🗡️', role: 'dps', main: 'power', secondaries: ['crit', 'critMult', 'haste', 'resourceRegen'] },
  { id: 'wpn.thornpair', slot: 'weapon', name: 'Thornpair Knives', icon: '⚔️', role: 'dps', main: 'power', secondaries: ['haste', 'crit', 'moveSpeed', 'critMult'] },
  { id: 'wpn.lumenrod', slot: 'weapon', name: 'Lumen Rod', icon: '🪄', role: 'healer', main: 'power', secondaries: ['healPower', 'resourceRegen', 'haste', 'maxResource'] },
  { id: 'wpn.dawnstaff', slot: 'weapon', name: 'Dawnspire Staff', icon: '✨', role: 'healer', main: 'power', secondaries: ['haste', 'healPower', 'crit', 'maxHp'] },
  // armor
  { id: 'arm.bulwarkplate', slot: 'armor', name: 'Bulwark Plate', icon: '🦺', role: 'tank', main: 'maxHp', secondaries: ['armor', 'power', 'resourceRegen', 'moveSpeed'] },
  { id: 'arm.gloamleathers', slot: 'armor', name: 'Gloam Leathers', icon: '🧥', role: 'dps', main: 'maxHp', secondaries: ['crit', 'power', 'moveSpeed', 'armor'] },
  { id: 'arm.sunwovenrobe', slot: 'armor', name: 'Sunwoven Robe', icon: '👘', role: 'healer', main: 'maxHp', secondaries: ['healPower', 'armor', 'resourceRegen', 'power'] },
  // charms (shared)
  { id: 'chm.keen', slot: 'charm', name: 'Keen-Eye Charm', icon: '👁️', main: 'crit', secondaries: ['critMult', 'power', 'haste'] },
  { id: 'chm.quickening', slot: 'charm', name: 'Quickening Charm', icon: '⏳', main: 'haste', secondaries: ['moveSpeed', 'resourceRegen', 'power'] },
  { id: 'chm.warding', slot: 'charm', name: 'Warding Charm', icon: '🧿', main: 'armor', secondaries: ['maxHp', 'healPower', 'resourceRegen'] },
  // relics
  { id: 'rlc.resolve', slot: 'relic', name: 'Unbending Sigil', icon: '🔷', role: 'tank', main: 'resourceRegen', secondaries: ['maxHp', 'armor', 'power'] },
  { id: 'rlc.duelist', slot: 'relic', name: 'Duelist\'s Totem', icon: '🎴', role: 'dps', main: 'critMult', secondaries: ['crit', 'power', 'haste'] },
  { id: 'rlc.chalice', slot: 'relic', name: 'Sunlit Chalice', icon: '🏆', role: 'healer', main: 'healPower', secondaries: ['resourceRegen', 'maxResource', 'haste'] },
  { id: 'rlc.wayfarer', slot: 'relic', name: 'Wayfarer\'s Compass', icon: '🧭', main: 'moveSpeed', secondaries: ['haste', 'maxHp', 'power'] },
];

const BASES_BY_ID = new Map(ITEM_BASES.map((b) => [b.id, b] as const));
export function getItemBase(id: string): ItemBase | undefined {
  return BASES_BY_ID.get(id);
}

/** starter base per role and slot (common, ilvl 10, equipped on new profiles) */
export const STARTER_BASES: Record<Role, Record<GearSlot, string>> = {
  tank: { weapon: 'wpn.wardmaul', armor: 'arm.bulwarkplate', charm: 'chm.warding', relic: 'rlc.resolve' },
  dps: { weapon: 'wpn.gloamfangs', armor: 'arm.gloamleathers', charm: 'chm.keen', relic: 'rlc.duelist' },
  healer: { weapon: 'wpn.lumenrod', armor: 'arm.sunwovenrobe', charm: 'chm.quickening', relic: 'rlc.chalice' },
};

export interface PerkDef {
  id: string;
  name: string;
  description: string;
  /** role whose kit the perk modifies; undefined = works for anyone */
  role?: Role;
  mods: TalentMod[];
}

export const PERKS: PerkDef[] = [
  // shared stat packages
  { id: 'perk.stalwart', name: 'Stalwart Heart', description: '+6% max health.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.06 } }] },
  { id: 'perk.honed', name: 'Honed', description: '+5% power.', mods: [{ kind: 'stat', mod: { stat: 'power', mul: 1.05 } }] },
  { id: 'perk.swiftfoot', name: 'Swiftfoot', description: '+0.5 m/s move speed and +3% haste.', mods: [{ kind: 'stat', mod: { stat: 'moveSpeed', add: 0.5 } }, { kind: 'stat', mod: { stat: 'haste', add: 0.03 } }] },
  { id: 'perk.reserves', name: 'Deep Reserves', description: '+20 maximum resource and +1 resource per second.', mods: [{ kind: 'stat', mod: { stat: 'maxResource', add: 20 } }, { kind: 'stat', mod: { stat: 'resourceRegen', add: 1 } }] },
  // Bastion
  { id: 'perk.tank.roll', name: 'Tireless Guard', role: 'tank', description: '+1 Guard Roll charge.', mods: [{ kind: 'ability', abilityId: 'tank.dodge', field: 'charges', add: 1 }] },
  { id: 'perk.tank.charge', name: 'Battering Ram', role: 'tank', description: 'Rampart Charge recharges 2 s faster and its detonations hit 15% harder.', mods: [{ kind: 'ability', abilityId: 'tank.charge', field: 'cooldown', add: -2 }, { kind: 'ability', abilityId: 'tank.charge', field: 'damage', mul: 1.15 }] },
  { id: 'perk.tank.roar', name: 'Thunderous Lungs', role: 'tank', description: 'Rallying Roar reaches 25% further.', mods: [{ kind: 'ability', abilityId: 'tank.roar', field: 'radius', mul: 1.25 }] },
  { id: 'perk.tank.wall', name: 'Long Watch', role: 'tank', description: 'Aegis Wall lasts 30% longer.', mods: [{ kind: 'ability', abilityId: 'tank.aegis', field: 'duration', mul: 1.3 }] },
  // Duskblade
  { id: 'perk.dps.dash', name: 'Second Shadow', role: 'dps', description: '+1 Shade Dash charge.', mods: [{ kind: 'ability', abilityId: 'dps.dodge', field: 'charges', add: 1 }] },
  { id: 'perk.dps.siphon', name: 'Siphoning Edge', role: 'dps', description: 'Shadow Rend grants 10 Focus on use and its detonations hit 10% harder.', mods: [{ kind: 'ability', abilityId: 'dps.rend', field: 'gain', add: 10 }, { kind: 'ability', abilityId: 'dps.rend', field: 'damage', mul: 1.1 }] },
  { id: 'perk.dps.hex', name: 'Twin Hexes', role: 'dps', description: '+1 Hexblade Toss charge.', mods: [{ kind: 'ability', abilityId: 'dps.toss', field: 'charges', add: 1 }] },
  { id: 'perk.dps.step', name: 'Restless Step', role: 'dps', description: 'Umbral Step recharges 2 s faster.', mods: [{ kind: 'ability', abilityId: 'dps.step', field: 'cooldown', add: -2 }] },
  // Lumenweaver
  { id: 'perk.heal.blink', name: 'Flickering Soul', role: 'healer', description: '+1 Glimmer Blink charge.', mods: [{ kind: 'ability', abilityId: 'heal.blink', field: 'charges', add: 1 }] },
  { id: 'perk.heal.mend', name: 'Tender Light', role: 'healer', description: 'Mending Light heals 12% more and costs 4 less Radiance.', mods: [{ kind: 'ability', abilityId: 'heal.mend', field: 'healing', mul: 1.12 }, { kind: 'ability', abilityId: 'heal.mend', field: 'cost', add: -4 }] },
  { id: 'perk.heal.sanctuary', name: 'Wide Sanctuary', role: 'healer', description: 'Sanctuary covers a 20% wider circle.', mods: [{ kind: 'ability', abilityId: 'heal.sanctuary', field: 'radius', mul: 1.2 }] },
  { id: 'perk.heal.lance', name: 'Refracting Lance', role: 'healer', description: 'Prism Lance detonations hit 20% harder.', mods: [{ kind: 'ability', abilityId: 'heal.lance', field: 'damage', mul: 1.2 }] },
];

const PERKS_BY_ID = new Map(PERKS.map((p) => [p.id, p] as const));
export function getPerk(id: string): PerkDef | undefined {
  return PERKS_BY_ID.get(id);
}
/** perks an item of this base may roll: shared ones plus those for the base's role */
export function perkPoolFor(base: ItemBase): PerkDef[] {
  return PERKS.filter((p) => p.role === undefined || p.role === base.role);
}

/** stat lines for a base at an item level: the main stat followed by the given secondaries */
export function deriveItemStats(base: ItemBase, secondaries: readonly StatKey[], ilvl: number, rarity: Rarity): StatMod[] {
  const out: StatMod[] = [{ stat: base.main, add: lineValue(base.main, ilvl, rarity, 1) }];
  for (const s of secondaries) out.push({ stat: s, add: lineValue(s, ilvl, rarity, SECONDARY_WEIGHT) });
  return out;
}

export function itemName(base: ItemBase, rarity: Rarity): string {
  const prefix = RARITY[rarity].prefix;
  return prefix ? prefix + ' ' + base.name : base.name;
}

/** build an item from explicit choices (loot rolling picks them; starters and companions use fixed ones) */
export function makeItem(uid: string, base: ItemBase, rarity: Rarity, ilvl: number, secondaries: readonly StatKey[] = [], perk?: PerkDef): Item {
  const item: Item = {
    uid,
    baseId: base.id,
    name: itemName(base, rarity),
    slot: base.slot,
    rarity,
    ilvl,
    upgrade: 0,
    stats: deriveItemStats(base, secondaries, ilvl, rarity),
    icon: base.icon,
  };
  if (perk) item.perk = { id: perk.id, name: perk.name, description: perk.description, mods: perk.mods.map((m) => structuredClone(m)) };
  return item;
}
