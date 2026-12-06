import type { GearSlot, PartyMode, Role } from '../../core/types';
import type { UiCtx } from '../context';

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
  /** uids of items looted since the player last visited the Gear tab (UI-only; cleared on leaving Gear) */
  newItems: Set<string>;
}

/** looted items still sitting unequipped in the bag */
export function newItemCount(ctx: UiCtx, state: HubState): number {
  if (state.newItems.size === 0) return 0;
  let n = 0;
  for (const it of ctx.app.profile.inventory) if (state.newItems.has(it.uid)) n++;
  return n;
}
