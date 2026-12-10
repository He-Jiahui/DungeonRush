import {registerGearStatuses} from './gear/statuses';
import {targets} from './gear/attunement';
import {heritageSpec} from '../core/specs';
import {timingTags} from '../core/abilityTags';
import {weaponActions} from '../core/weaponAction';
/**
 * Player-facing content: the classes (one ClassKit each), the shared primer statuses and the gear tables.
 * Entry point: registerClassContent() (called once by src/content.ts; repeated calls are no-ops). Everything that
 * needs a class reads the registry, so the game runs with whichever kits are listed in KITS.
 */
import type { AbilityDef, ClassDef, ClassKey, ClassKit, CompanionPicks, PartySeat, Role } from '../core/types';
import { CLASS_ROLE, companionSeats } from '../core/types';
import { hasClass, hasStatusDef, registerAbilities, registerClasses, registerCustomEffect, registerStatuses } from '../core/registry';
import { HOLDFAST_KIT } from './holdfast';
import { VESPERBLADE_KIT } from './vesperblade';
import { LUMENWEAVER_KIT } from './lumenweaver';
import { PALADIN_KIT } from './paladin';
import { ROGUE_KIT } from './rogue';
import { MAGE_KIT } from './mage';
import { PRIEST_KIT } from './priest';
import { ASHBINDER_KIT } from './ashbinder';
import { SNAREWRIGHT_KIT } from './snarewright';
import { HOLLOWMASK_KIT } from './hollowmask';
import { HAWKREEVE_KIT } from './hawkreeve';
import { GALECARVER_KIT } from './galecarver';
import { addClassPerks } from './items';
import { CLASS_STATUSES, PRIMER_STATUSES } from './statuses';

export { PLAYER_STATUSES, PRIMER_STATUSES, CLASS_STATUSES, PRIMERS } from './statuses';
export type { PrimerKind } from './statuses';
export {
  ITEM_BASES, RARITY, RARITY_ORDER, PER_ILVL, SECONDARY_WEIGHT, UPGRADE_ILVL, STARTER_ILVL, STARTER_BASES, PERKS,
  getItemBase, getPerk, perkPoolFor, perkFitsBase, perkActiveFor, perkClassOf, lineValue, deriveItemStats, itemName, makeItem,
} from './items';
export type { ItemBase, PerkDef, RarityInfo } from './items';
export { HOLDFAST_KIT, VESPERBLADE_KIT, LUMENWEAVER_KIT };

/** every class module the game ships (the founding three first, so their registration and perk order never moves) */
export const KITS: readonly ClassKit[] = [
  HOLDFAST_KIT, VESPERBLADE_KIT, LUMENWEAVER_KIT,
  // NEW-CLASS-KITS: later class modules (one ClassKit each, imported above)
  PALADIN_KIT, ROGUE_KIT, MAGE_KIT, PRIEST_KIT,
  // t612u: three ranged damage classes (fiends and flame, bow and snares, storm posts and lightning)
  ASHBINDER_KIT, SNAREWRIGHT_KIT, GALECARVER_KIT, HOLLOWMASK_KIT, HAWKREEVE_KIT,
];

// These shipped kits cleared all three dungeons at depth one on seeds 303 and 611.
// A newly added spec stays player-only until its own acceptance runs succeed.
const companionReady = new Set([
  'ashbinder.fiendleash', 'ashbinder.kilnburst', 'ashbinder.slowburn',
  'dps.gloamedge', 'dps.knifecaster', 'dps.stormtread',
  'galecarver.groundwire', 'galecarver.rainpost', 'galecarver.thunderhead',
  'hawkreeve.longcast', 'hawkreeve.skyleash', 'hawkreeve.talonstep',
  'healer.dawnmender', 'healer.prismward', 'healer.sunlancer',
  'hollowmask.rainmother', 'hollowmask.stonehide', 'hollowmask.thornfang',
  'mage.emberquill', 'mage.hoarfrost', 'mage.starscribe',
  'paladin.bastion', 'paladin.gavel', 'paladin.sanctum',
  'priest.dirgecaller', 'priest.vigilkeeper', 'priest.votary',
  'rogue.cutthroat', 'rogue.smokehand', 'rogue.venomcraft',
  'snarewright.farshot', 'snarewright.gripline', 'snarewright.wayfarer',
  'tank.breaker', 'tank.bulwark', 'tank.warcaller',
]);
for(const kit of KITS) for(const spec of kit.def.specs??[]) {if(companionReady.has(spec.id))spec.ai='ready';if(targets[spec.id])spec.attunement={target:targets[spec.id],perPct:1};if(spec.id==='rogue.cutthroat')spec.resourceCapFixed=true;}

export const CLASS_DEFS: readonly ClassDef[] = KITS.map((k) => k.def);
export const PLAYER_ABILITIES: readonly AbilityDef[] = KITS.flatMap((k) => k.abilities);

/**
 * talent ids in the order an automatic build (companions) takes them; 20 entries = a full level-20 build.
 * Filled per class as kits register (registerClassKit), so it always matches the registry.
 */
export const COMPANION_TALENT_ORDER: Partial<Record<ClassKey, readonly string[]>> = {};

/** display names of the AI companions, one per class (original names; the founding three predate classes) */
export const COMPANION_NAMES: Readonly<Record<ClassKey, string>> = {
  tank: 'Orrin', dps: 'Vesh', healer: 'Maelis',
  paladin: 'Haldis', rogue: 'Tamsk', mage: 'Ysmer', priest: 'Lioren',
  ashbinder: 'Corvane', snarewright: 'Ettra', galecarver: 'Brannoch', hollowmask:'Mireth', hawkreeve:'Kessaly',
};

/** Only fielded AI names can collide. Assign ordinals in display order, excluding the player. */
export function companionOrdinals(playerRole: Role, picks: Partial<CompanionPicks>): Partial<Record<PartySeat, number>> {
  return companionOrdinalsFor(companionSeats(playerRole), picks);
}
export function companionOrdinalsFor(aiSeats: readonly PartySeat[], picks: Partial<CompanionPicks>): Partial<Record<PartySeat, number>> {
  const groups = new Map<string, PartySeat[]>();
  for (const seat of aiSeats) {
    const key = picks[seat];
    if (!key) continue;
    const name = COMPANION_NAMES[key];
    const group = groups.get(name);
    if (group) group.push(seat);
    else groups.set(name, [seat]);
  }
  const ordinals: Partial<Record<PartySeat, number>> = {};
  for (const seats of groups.values()) {
    if (seats.length > 1) seats.forEach((seat, i) => { ordinals[seat] = i + 1; });
  }
  return ordinals;
}

/**
 * Register one class: its statuses, abilities, class def, custom effects, gear perks and companion build.
 * Idempotent per class key (a second call for a registered key does nothing). Tests use it to add a stand-in class.
 */
export function registerClassKit(kit: ClassKit): void {
  const key = kit.def.key;
  if (hasClass(key)) return;
  if (kit.def.role !== CLASS_ROLE[key]) throw new Error('class ' + key + ' must fill the ' + CLASS_ROLE[key] + ' seat, not ' + kit.def.role);
  registerStatuses([...kit.statuses]);
  registerAbilities(weaponActions(kit.abilities,kit.def.visual.weapon??'none').map(a=>({...a,hudTags:timingTags(a)})));
  for (const [id, fn] of Object.entries(kit.customEffects ?? {})) registerCustomEffect(id, fn);
  kit.def.specs ??= [heritageSpec(kit.def)];
  registerClasses([kit.def]);
  COMPANION_TALENT_ORDER[key] = kit.companionBuild;
  addClassPerks(key, kit.perks);
}

export function registerClassContent(): void {
  registerGearStatuses();
  if (!hasStatusDef(PRIMER_STATUSES[0].id)) {
    // primers are shared by every class; a class status no kit claims would otherwise never be registered
    const claimed = new Set(KITS.flatMap((k) => k.statuses.map((s) => s.id)));
    registerStatuses([...PRIMER_STATUSES, ...CLASS_STATUSES.filter((s) => !claimed.has(s.id))]);
  }
  for (const kit of KITS) registerClassKit(kit);
}
