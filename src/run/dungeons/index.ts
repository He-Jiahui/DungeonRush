import {bindRows} from '../../objects/gameplayData';
import { CRAGS } from './crags';
import { TALLOWGATE } from './tallowgate';
import type { Blueprint } from '../blueprint';
import { EMBERFALL } from './emberfall';
import { MOONWAKE } from './moonwake';
import { RELIQUARY } from './reliquary';

import { STEPPE } from './steppe';
import { greyWolfDungeons } from './greywolf';
import { keystones } from '../keystones';

function keystoneRoute(base:Blueprint):Blueprint {
  const route=keystones[base.info.id], opening=base.rooms[1].id;
  let group=0;
  const packs=base.packs.map(pack=>{
    if(pack.room!==opening || pack.optional)return pack;
    const table=base.tables[pack.table];
    const priority=[route.lead,route.escort,route.swarm][group++ % 3];
    const lead=table.entries.some(e=>e.id===priority) ? priority : (pack.lead??table.entries[0].id);
    return {...pack,lead,formation:pack.formation??(group===1?'ranks' as const:'ring' as const)};
  });
  return {...base,packs};
}
export const ROADS: readonly Blueprint[] = [STEPPE, TALLOWGATE, CRAGS].map(keystoneRoute);
export const BLUEPRINTS: readonly Blueprint[] = bindRows('blueprint',[...[EMBERFALL, RELIQUARY, MOONWAKE].map(keystoneRoute), ...ROADS, ...greyWolfDungeons],b=>b.info.id);

export function getBlueprint(dungeonId: string): Blueprint {
  const bp = BLUEPRINTS.find((b) => b.info.id === dungeonId);
  if (!bp) throw new Error('unknown dungeon id: ' + dungeonId);
  return bp;
}
