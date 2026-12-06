/**
 * Player-facing content: the three classes, their abilities and talents, player/primer statuses and gear tables.
 * Entry point: registerClassContent() (called once by src/content.ts; repeated calls are no-ops).
 */
import type { AbilityDef, ClassDef, Role } from '../core/types';
import { hasAbility, registerAbilities, registerClasses, registerStatuses } from '../core/registry';
import { HOLDFAST, HOLDFAST_ABILITIES, HOLDFAST_COMPANION_BUILD } from './holdfast';
import { VESPERBLADE, VESPERBLADE_ABILITIES, VESPERBLADE_COMPANION_BUILD } from './vesperblade';
import { LUMENWEAVER, LUMENWEAVER_ABILITIES, LUMENWEAVER_COMPANION_BUILD } from './lumenweaver';
import { PLAYER_STATUSES } from './statuses';

export { PLAYER_STATUSES, PRIMER_STATUSES, CLASS_STATUSES, PRIMERS } from './statuses';
export type { PrimerKind } from './statuses';
export {
  ITEM_BASES, RARITY, RARITY_ORDER, PER_ILVL, SECONDARY_WEIGHT, UPGRADE_ILVL, STARTER_ILVL, STARTER_BASES, PERKS,
  getItemBase, getPerk, perkPoolFor, lineValue, deriveItemStats, itemName, makeItem,
} from './items';
export type { ItemBase, PerkDef, RarityInfo } from './items';

export const CLASS_DEFS: readonly ClassDef[] = [HOLDFAST, VESPERBLADE, LUMENWEAVER];
export const PLAYER_ABILITIES: readonly AbilityDef[] = [...HOLDFAST_ABILITIES, ...VESPERBLADE_ABILITIES, ...LUMENWEAVER_ABILITIES];

/** talent ids in the order an automatic build (companions) takes them; 20 entries = a full level-20 build */
export const COMPANION_TALENT_ORDER: Readonly<Record<Role, readonly string[]>> = {
  tank: HOLDFAST_COMPANION_BUILD,
  dps: VESPERBLADE_COMPANION_BUILD,
  healer: LUMENWEAVER_COMPANION_BUILD,
};

export function registerClassContent(): void {
  if (hasAbility(PLAYER_ABILITIES[0].id)) return;
  registerStatuses(PLAYER_STATUSES);
  registerAbilities([...PLAYER_ABILITIES]);
  registerClasses([...CLASS_DEFS]);
}
