import {bindGameplay,bindRows} from '../objects/gameplayData';
import {gearStatBonus,LEGACY_GRADE,type Grade} from './gear/budget';
import {shownLevel,valueLines} from './gear/lines';
import type {ItemLine} from './gear/attributes';
import {specsFor} from '../core/specs';
import {hasClass,getClass} from '../core/registry';
/**
 * Item bases, kit powers and the frozen v1 derivation used for migrated saves. Current budgets live in gear/.
 *
 * Stat budget (linear in item level, so upgrades can re-derive every line exactly):
 *   lineValue(stat, ilvl, rarity, weight) = PER_ILVL[stat] × ilvl × RARITY[rarity].quality × weight
 * The first line is the base's main stat (weight 1); every further line is a secondary (weight 0.5).
 * A common ilvl-10 legacy weapon gives +12 power after rounding.
 * Modern loot uses the floor base and quality bonus in gear/budget. Each smithing step adds UPGRADE_ILVL.
 */
import { validateDamageCopy, validateStatMod } from '../core/damageContent';
import type { ClassKey, ClassPerk, GearSlot, Item, Rarity, Role, StatKey, StatMod, TalentMod } from '../core/types';
import { CLASS_ROLE } from '../core/types';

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
export const RARITY: Record<Rarity, RarityInfo> = bindGameplay('rules','rarities',{
  common: { rarity: 'common', label: 'Common', lines: 1, quality: 1, perkChance: 0, ilvlBonus: 0, upgradeCap: 3, costMult: 1, salvageBase: 4, prefix: '', color: 0xc8c8c8 },
  rare: { rarity: 'rare', label: 'Rare', lines: 2, quality: 1.12, perkChance: 0, ilvlBonus: 2, upgradeCap: 5, costMult: 1.3, salvageBase: 12, prefix: 'Honed', color: 0x4f9dff },
  epic: { rarity: 'epic', label: 'Epic', lines: 3, quality: 1.25, perkChance: 0.4, ilvlBonus: 4, upgradeCap: 7, costMult: 1.7, salvageBase: 35, prefix: 'Etched', color: 0xb35cff },
  mythic: { rarity: 'mythic', label: 'Mythic', lines: 4, quality: 1.4, perkChance: 1, ilvlBonus: 6, upgradeCap: 10, costMult: 2.2, salvageBase: 90, prefix: 'Starwrought', color: 0xff9b2f },
});

/** item levels added per upgrade step */
export const UPGRADE_ILVL = 2;
export const STARTER_ILVL = 10;

/** per-item-level value of one full-weight line */
export const PER_ILVL: Partial<Record<StatKey, number>> = bindGameplay('rules','itemLevelStats',{
  power: 1,
  maxHp: 10,
  armor: 0.0015,
  haste: 0.001,
  crit: 0.001,
  critBonus: 0.004,
  healPower: 0.003,
  resourceRegen: 0.05,
  maxResource: 0.6,
  moveSpeed: 0.006,
});
/** stats that are whole numbers on the character sheet */
const INTEGER_STATS: ReadonlySet<StatKey> = new Set<StatKey>(['power', 'maxHp', 'maxResource']);

export const SECONDARY_WEIGHT = 0.5;

export function lineValue(stat: StatKey, ilvl: number, rarity: Rarity, weight: number): number {
  const per = PER_ILVL[stat] ?? 0;
  const raw = per * Math.max(0, ilvl) * RARITY[rarity].quality * gearStatBonus(LEGACY_GRADE[rarity]) * weight;
  if (!Number.isFinite(raw)) return 0;
  return INTEGER_STATS.has(stat) ? Math.max(1, Math.round(raw)) : Math.round(raw * 1000) / 1000;
}

export interface ItemBase {
  id: string;
  slot: GearSlot;
  name: string;
  icon: string;
  iconAsset?: string;
  /** only this role may equip it; undefined = any role */
  role?: Role;
  main: StatKey;
  /** secondary stats this base can roll, most fitting first */
  secondaries: StatKey[];
}
export interface EquipmentTemplate extends ItemBase {
  drop: { minDepth:number; maxDepth:number; weight:number; source:'any'|'0'|'2'|'4' };
  grade?: import('./gear/budget').Grade;
  lines?: import('./gear/attributes').AttrKey[];
  specialId?:string;
  setId?:string;
}
import {activeProject} from '../objects/project';
import {checkEquipmentReplacements,resolveEquipmentId,type EquipmentReplacement} from './gear/replacements';
export const equipmentTemplates = new Map<string,EquipmentTemplate>();

export const ITEM_BASES: ItemBase[] = [
  // weapons
  { id: 'wpn.wardmaul', slot: 'weapon', name: 'Wardmaul and Kite Shield', icon: '🔨', role: 'tank', main: 'power', secondaries: ['maxHp', 'armor', 'resourceRegen', 'haste'] },
  { id: 'wpn.oathbreaker', slot: 'weapon', name: 'Cragbreaker Mace', icon: '🛡️', role: 'tank', main: 'power', secondaries: ['armor', 'maxHp', 'crit', 'maxResource'] },
  { id: 'wpn.gloamfangs', slot: 'weapon', name: 'Gloamfang Blades', icon: '🗡️', role: 'dps', main: 'power', secondaries: ['crit', 'critBonus', 'haste', 'resourceRegen'] },
  { id: 'wpn.thornpair', slot: 'weapon', name: 'Thornpair Knives', icon: '⚔️', role: 'dps', main: 'power', secondaries: ['haste', 'crit', 'moveSpeed', 'critBonus'] },
  { id: 'wpn.lumenrod', slot: 'weapon', name: 'Lumen Rod', icon: '🪄', role: 'healer', main: 'power', secondaries: ['healPower', 'resourceRegen', 'haste', 'maxResource'] },
  { id: 'wpn.dawnstaff', slot: 'weapon', name: 'Dawnspire Staff', icon: '✨', role: 'healer', main: 'power', secondaries: ['haste', 'healPower', 'crit', 'maxHp'] },
  // armor
  { id: 'arm.bulwarkplate', slot: 'armor', name: 'Bracewall Plate', icon: '🦺', role: 'tank', main: 'maxHp', secondaries: ['armor', 'power', 'resourceRegen', 'moveSpeed'] },
  { id: 'arm.gloamleathers', slot: 'armor', name: 'Gloam Leathers', icon: '🧥', role: 'dps', main: 'maxHp', secondaries: ['crit', 'power', 'moveSpeed', 'armor'] },
  { id: 'arm.sunwovenrobe', slot: 'armor', name: 'Sunwoven Robe', icon: '👘', role: 'healer', main: 'maxHp', secondaries: ['healPower', 'armor', 'resourceRegen', 'power'] },
  // charms (shared)
  { id: 'chm.keen', slot: 'charm', name: 'Keen-Eye Charm', icon: '👁️', main: 'crit', secondaries: ['critBonus', 'power', 'haste'] },
  { id: 'chm.quickening', slot: 'charm', name: 'Hastening Charm', icon: '⏳', main: 'haste', secondaries: ['moveSpeed', 'resourceRegen', 'power'] },
  { id: 'chm.warding', slot: 'charm', name: 'Warding Charm', icon: '🧿', main: 'armor', secondaries: ['maxHp', 'healPower', 'resourceRegen'] },
  // relics
  { id: 'rlc.resolve', slot: 'relic', name: 'Unbending Sigil', icon: '🔷', role: 'tank', main: 'resourceRegen', secondaries: ['maxHp', 'armor', 'power'] },
  { id: 'rlc.duelist', slot: 'relic', name: 'Fencer\'s Token', icon: '🎴', role: 'dps', main: 'critBonus', secondaries: ['crit', 'power', 'haste'] },
  { id: 'rlc.chalice', slot: 'relic', name: 'Sunlit Chalice', icon: '🏆', role: 'healer', main: 'healPower', secondaries: ['resourceRegen', 'maxResource', 'haste'] },
  { id: 'rlc.wayfarer', slot: 'relic', name: 'Roamer\'s Compass', icon: '🧭', main: 'moveSpeed', secondaries: ['haste', 'maxHp', 'power'] },
];

for(const slot of ['helm','grips','boots','signet'] as const) {
  const roles = slot==='signet' ? [undefined] : ['tank','dps','healer'] as const;
  for(const role of roles)ITEM_BASES.push({slot,role,id:slot+'.'+(role??'shared'),name:slot[0].toUpperCase()+slot.slice(1),icon:'',main:slot==='helm'?'maxHp':slot==='boots'?'physDef':slot==='grips'?'brawn':'resolve',secondaries:[]});
}
ITEM_BASES.splice(0,ITEM_BASES.length,...bindRows('gear',ITEM_BASES,b=>b.id));
for (const b of ITEM_BASES) for (const stat of [b.main, ...b.secondaries]) validateStatMod({stat, add: 1}, true);
const BASES_BY_ID = new Map(ITEM_BASES.map((b) => [b.id, b] as const));
const nativeBases=new Map(BASES_BY_ID);
export function equipmentCatalog(templates:readonly EquipmentTemplate[]){
  const catalog=new Map(nativeBases);
  for(const t of templates)catalog.set(t.id,t);
  return catalog;
}
export const equipmentReplacements=new Map<string,EquipmentReplacement>();
export function removeEquipmentOverride(id:string){
  equipmentTemplates.delete(id);
  const base=nativeBases.get(id),index=ITEM_BASES.findIndex(b=>b.id===id);
  if(base){BASES_BY_ID.set(id,base);if(index>=0)ITEM_BASES[index]=base;}
  else{BASES_BY_ID.delete(id);if(index>=0)ITEM_BASES.splice(index,1);}
}
export function installEquipment(t:EquipmentTemplate){
  const index=ITEM_BASES.findIndex(b=>b.id===t.id);
  if(index<0)ITEM_BASES.push(t);else ITEM_BASES[index]=t;
  BASES_BY_ID.set(t.id,t);equipmentTemplates.set(t.id,t);
}
for(const t of activeProject.equipment??[])installEquipment(t);
export function applyEquipmentReplacements(rows:readonly EquipmentReplacement[]){
  const replacements=checkEquipmentReplacements(rows,BASES_BY_ID);
  equipmentReplacements.clear();
  for(const [id,row] of replacements)equipmentReplacements.set(id,row);
  ITEM_BASES.splice(0,ITEM_BASES.length,...[...BASES_BY_ID.values()].filter(b=>!replacements.has(b.id)));
}
if(activeProject.equipmentReplacements?.length)applyEquipmentReplacements(activeProject.equipmentReplacements);
export function getItemBase(id: string): ItemBase | undefined {
  return BASES_BY_ID.get(resolveEquipmentId(id,equipmentReplacements));
}
export function getRolledItemBase(id:string):ItemBase|undefined{
  return equipmentReplacements.get(id)?.previous??BASES_BY_ID.get(id);
}
export function gearIconId(id:string) {
  const current=getItemBase(id);
  return current?.iconAsset??'gear.'+(current?.id??id);
}

/** starter base per role (party seat) and slot (common, ilvl 10, equipped on new profiles; every class of the seat starts with these) */
export const STARTER_BASES: Record<Role, Record<GearSlot, string>> = bindGameplay('rules','starterGear',{
  tank: { helm:'helm.tank', grips:'grips.tank', boots:'boots.tank', signet:'signet.shared', weapon: 'wpn.wardmaul', armor: 'arm.bulwarkplate', charm: 'chm.warding', relic: 'rlc.resolve' },
  dps: { helm:'helm.dps', grips:'grips.dps', boots:'boots.dps', signet:'signet.shared', weapon: 'wpn.gloamfangs', armor: 'arm.gloamleathers', charm: 'chm.keen', relic: 'rlc.duelist' },
  healer: { helm:'helm.healer', grips:'grips.healer', boots:'boots.healer', signet:'signet.shared', weapon: 'wpn.lumenrod', armor: 'arm.sunwovenrobe', charm: 'chm.quickening', relic: 'rlc.chalice' },
});

export interface PerkDef {
  id: string;
  name: string;
  description: string;
  /**
   * class whose kit the perk rewrites; undefined = a shared stat package that works for anyone.
   * Gear is seat-based, so another class of the same seat can wear the item, but a class perk does nothing for it.
   */
  cls?: ClassKey;
  mods: TalentMod[];
}

export const PERKS: PerkDef[] = [
  // shared stat packages
  { id: 'perk.stalwart', name: 'Stalwart Heart', description: '+6% max health.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.06 } }] },
  { id: 'perk.honed', name: 'Keener Edge', description: '+5% power [×].', mods: [{ kind: 'stat', mod: { stat: 'power', mul: 1.05 } }] },
  { id: 'perk.swiftfoot', name: 'Light Step', description: '+0.5 m/s move speed and +3% haste.', mods: [{ kind: 'stat', mod: { stat: 'moveSpeed', add: 0.5 } }, { kind: 'stat', mod: { stat: 'haste', add: 0.03 } }] },
  { id: 'perk.reserves', name: 'Deep Reserves', description: '+20 maximum resource and +1 resource per second.', mods: [{ kind: 'stat', mod: { stat: 'maxResource', add: 20 } }, { kind: 'stat', mod: { stat: 'resourceRegen', add: 1 } }] },
  // Holdfast
  { id: 'perk.tank.roll', name: 'Tireless Guard', cls: 'tank', description: '+1 Guard Roll charge.', mods: [{ kind: 'ability', abilityId: 'tank.dodge', field: 'charges', add: 1 }] },
  { id: 'perk.tank.charge', name: 'Headlong', cls: 'tank', description: 'Breakline Rush recharges 2 s faster and its detonations hit 15% harder [×].', mods: [{ kind: 'ability', abilityId: 'tank.charge', field: 'cooldown', add: -2 }, { kind: 'ability', abilityId: 'tank.charge', field: 'damage', mul: 1.15 }] },
  { id: 'perk.tank.roar', name: 'Thunderous Lungs', cls: 'tank', description: 'Iron Bellow reaches 25% further.', mods: [{ kind: 'ability', abilityId: 'tank.roar', field: 'radius', mul: 1.25 }] },
  { id: 'perk.tank.wall', name: 'Long Watch', cls: 'tank', description: 'Lattice Barrier lasts 30% longer.', mods: [{ kind: 'ability', abilityId: 'tank.aegis', field: 'duration', mul: 1.3 }] },
  // Vesperblade
  { id: 'perk.dps.dash', name: 'Second Shadow', cls: 'dps', description: '+1 Smoke Slip charge.', mods: [{ kind: 'ability', abilityId: 'dps.dodge', field: 'charges', add: 1 }] },
  { id: 'perk.dps.siphon', name: 'Siphoning Edge', cls: 'dps', description: 'Gloam Lunge grants 10 Verve on use and its detonations hit 10% harder [×].', mods: [{ kind: 'ability', abilityId: 'dps.rend', field: 'gain', add: 10 }, { kind: 'ability', abilityId: 'dps.rend', field: 'damage', mul: 1.1 }] },
  { id: 'perk.dps.hex', name: 'Twin Sigils', cls: 'dps', description: '+1 Sigil Knife charge.', mods: [{ kind: 'ability', abilityId: 'dps.toss', field: 'charges', add: 1 }] },
  { id: 'perk.dps.step', name: 'Restless Step', cls: 'dps', description: 'Gloamstride recharges 2 s faster.', mods: [{ kind: 'ability', abilityId: 'dps.step', field: 'cooldown', add: -2 }] },
  // Lumenweaver
  { id: 'perk.heal.blink', name: 'Flickering Soul', cls: 'healer', description: '+1 Glimmer Hop charge.', mods: [{ kind: 'ability', abilityId: 'heal.blink', field: 'charges', add: 1 }] },
  { id: 'perk.heal.mend', name: 'Tender Light', cls: 'healer', description: 'Lantern Touch heals 12% more and costs 4 less Glow.', mods: [{ kind: 'ability', abilityId: 'heal.mend', field: 'healing', mul: 1.12 }, { kind: 'ability', abilityId: 'heal.mend', field: 'cost', add: -4 }] },
  { id: 'perk.heal.sanctuary', name: 'Wide Ground', cls: 'healer', description: 'Gleaming Ground covers a 20% wider circle.', mods: [{ kind: 'ability', abilityId: 'heal.sanctuary', field: 'radius', mul: 1.2 }] },
  { id: 'perk.heal.lance', name: 'Refracting Lance', cls: 'healer', description: 'Prism Lance detonations hit 20% harder [×].', mods: [{ kind: 'ability', abilityId: 'heal.lance', field: 'damage', mul: 1.2 }] },
];

PERKS.splice(0,PERKS.length,...bindRows('perk',PERKS,p=>p.id));
for (const p of PERKS) validateDamageCopy(p, true);
const PERKS_BY_ID = new Map(PERKS.map((p) => [p.id, p] as const));
export function getPerk(id: string): PerkDef | undefined {
  return PERKS_BY_ID.get(id);
}

/** the founding classes' perks live in PERKS above; their kits hand them back out through this */
export function foundingPerks(cls: ClassKey): ClassPerk[] {
  return PERKS.filter((p) => p.cls === cls).map((p) => ({ id: p.id, name: p.name, description: p.description, mods: p.mods }));
}

/**
 * Add a registered kit's perks to the table (src/data/index.ts calls this once per class registration).
 * Ids already present (the founding perks, or a re-registration after a registry reset) are skipped.
 * Appending keeps loot deterministic: the table order is fixed by the registration order.
 */
export function addClassPerks(cls: ClassKey, perks: readonly ClassPerk[]): void {
  for (const p of perks) {
    validateDamageCopy(p, true);
    if (PERKS_BY_ID.has(p.id)) continue;
    const def: PerkDef = { id: p.id, name: p.name, description: p.description, cls, mods: p.mods };
    const record=bindGameplay('perk',def.id,def);PERKS.push(record);
    PERKS_BY_ID.set(def.id,record);
  }
}

/**
 * Perks an item of this base may roll. Shared bases roll shared perks only. A seat base rolls the shared perks plus
 * the perks of `cls` (loot for the class that was played), or, when no class is named (loot for another seat),
 * the perks of every class registered for the base's seat.
 */
function fillsRole(cls:ClassKey,role:Role) {
  return CLASS_ROLE[cls]===role || (hasClass(cls) && specsFor(getClass(cls)).some(s=>s.role===role));
}
export function perkPoolFor(base: ItemBase, cls?: ClassKey): PerkDef[] {
  return PERKS.filter((p) => {
    if (p.cls === undefined) return true;
    if (base.role === undefined) return false;
    return cls !== undefined ? p.cls === cls : CLASS_ROLE[p.cls]===base.role;
  });
}

/** may a perk sit on an item of this base? (shared perks anywhere, class perks only on a base of that class's seat) */
export function perkFitsBase(perk: PerkDef, base: ItemBase): boolean {
  return perk.cls === undefined || (base.role !== undefined && fillsRole(perk.cls,base.role));
}

/** does an item's perk work for this class? (shared perks always; a class perk only for its own class) */
export function perkActiveFor(item: Item, cls: ClassKey): boolean {
  if (!item.perk) return false;
  const def = getPerk(item.perk.id);
  return !def || def.cls === undefined || def.cls === cls;
}

/** the class an item's perk belongs to (undefined for shared perks or no perk) */
export function perkClassOf(item: Item): ClassKey | undefined {
  return item.perk ? getPerk(item.perk.id)?.cls : undefined;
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
    grade:LEGACY_GRADE[rarity], legacy:true, dropIlvl:ilvl, lines:[],
    ilvl,
    upgrade: 0,
    stats: deriveItemStats(base, secondaries, ilvl, rarity),
    icon: base.icon,
  };
  if (perk) item.perk = { id: perk.id, name: perk.name, description: perk.description, mods: perk.mods.map((m) => structuredClone(m)) };
  return item;
}

export function gradedItem(uid:string,base:ItemBase,grade:Grade,dropIlvl:number,lines:ItemLine[],upgrade=0):Item {
  const item:Item={uid,baseId:base.id,slot:base.slot,name:grade==='blue'?itemName(base,'rare'):grade==='purple'?itemName(base,'epic'):grade==='yellow'?itemName(base,'mythic'):base.name,grade,dropIlvl,upgrade,lines,
    ilvl:shownLevel(dropIlvl,upgrade,lines),stats:valueLines(base.slot,grade,dropIlvl+2*upgrade,lines,base.role)};
  const kit=lines.find(l=>l.attr==='kit');const perk=kit?.attr==='kit'?getPerk(kit.perkId):undefined;
  if(perk)item.perk={id:perk.id,name:perk.name,description:perk.description,mods:structuredClone(perk.mods)};
  return item;
}
