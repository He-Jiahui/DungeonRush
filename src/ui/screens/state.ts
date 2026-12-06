import type { GearSlot, PartyMode, Role } from '../../core/types';

export type HubTab = 'play' | 'talents' | 'gear' | 'settings' | 'howto';
export type GearSort = 'rarity' | 'ilvl' | 'slot' | 'new';

/** hub selections that survive tab switches and runs (the profile keeps the persistent subset) */
export interface HubState {
  tab: HubTab;
  role: Role;
  dungeonId: string | null;
  depth: number;
  partyMode: PartyMode;
  gearFilter: GearSlot | 'all';
  gearSort: GearSort;
  gearSelected: string | null;
  talentFocus: string | null;
}
