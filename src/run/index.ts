/**
 * RUN module entry point: dungeons (layouts + encounter tables), affixes and the run director.
 */
import { registerAffixes, registerStatuses } from '../core/registry';
import type { DungeonInfo } from '../core/types';
import { AFFIX_DEFS, AFFIX_STATUSES } from './affixes';
import { BLUEPRINTS } from './dungeons';

export { buildLayout } from './layout';
export { createDirector, timeLimitFor } from './director';
export { affixesFor } from './affixes';

/** registers the affix defs and the statuses the affixes apply ("affix.*", "st.affix.*") */
export function registerRunContent(): void {
  registerAffixes([...AFFIX_DEFS]);
  registerStatuses([...AFFIX_STATUSES]);
}

export function listDungeons(): DungeonInfo[] {
  return BLUEPRINTS.map((b) => ({ ...b.info, theme: { ...b.info.theme } }));
}
