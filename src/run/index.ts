/**
 * RUN module entry point: dungeons (layouts + encounter tables), affixes and the run director.
 */
import {worldContent} from '../objects/worldContent';
import {dungeonInfo} from './campaignLayout';
import {shapeFor} from './beats/scripts';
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
  registerStatuses([...AFFIX_STATUSES, ...SOLO_STATUSES,
    {id:'st.road.penance',name:'Penance',description:'The kneeling knight returns half the damage it receives.',kind:'buff',duration:3,root:true,icon:'◈'},
    {id:'st.road.arrears',name:'Arrears',description:'Break sight with the assayer to clear the mark.',kind:'debuff',duration:60,mods:[{stat:'damageTakenMult',mul:1.15}]},
    {id:'st.road.returned',name:'A Seal Returned',description:'A reclaimed Seal strengthens your attacks [×].',kind:'buff',duration:9,mods:[{stat:'damageDealtMult',mul:1.18}]}]);
}

export function listDungeons(): DungeonInfo[] {
  const native:DungeonInfo[]=BLUEPRINTS.map((b) => ({ ...b.info, ...shapeFor(b.info.id), theme: { ...b.info.theme } }));
  return native.concat(worldContent().dungeons.map(dungeonInfo));
}
