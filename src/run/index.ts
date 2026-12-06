/**
 * RUN module entry point: dungeons (layouts + encounter tables), affixes and the run director.
 */
import { hasStatusDef, registerAffixes, registerStatuses } from '../core/registry';
import type { DungeonInfo } from '../core/types';
import { AFFIX_DEFS, AFFIX_STATUSES } from './affixes';
import { BLUEPRINTS } from './dungeons';
import { SOLO_STATUSES } from './solo';

export { buildLayout } from './layout';
export { createDirector, timeLimitFor } from './director';
export { affixesFor } from './affixes';
export { deathLimitFor } from './scaling';
export { SOLO_PASSIVE_NAME, SOLO_VIGIL, vigilDescription, vigilDescription as oathDescription, vigilStatusId } from './solo';

/** registers the affix defs, the statuses the affixes apply ("affix.*", "st.affix.*") and the Lone Vigil; repeated calls are no-ops */
export function registerRunContent(): void {
  if (hasStatusDef(SOLO_STATUSES[0].id)) return;
  registerAffixes([...AFFIX_DEFS]);
  registerStatuses([...AFFIX_STATUSES, ...SOLO_STATUSES]);
}

export function listDungeons(): DungeonInfo[] {
  return BLUEPRINTS.map((b) => ({ ...b.info, theme: { ...b.info.theme } }));
}
