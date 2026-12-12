import {allStatuses,getStatus,hasStatusDef,registerStatuses} from '../core/registry';
import type {StatusDef} from '../core/types';
import {activeProject} from './project';
import type {StatusAsset} from './statusAsset';

const originals=new Map<string,StatusDef>();
export const nativeStatus=(id:string)=>originals.has(id);
export const statusAssets=new Map<string,StatusAsset>();
export function readStatusAsset(id:string):StatusAsset{
  const authored=statusAssets.get(id);
  if(authored)return structuredClone(authored);
  return statusFields(id,getStatus(id));
}
export function statusParent(id:string){const d=originals.get(id);return d&&statusFields(id,d);}
function statusFields(id:string,d:StatusDef):StatusAsset{
  return structuredClone({id,base:id,name:d.name,description:d.description,kind:d.kind,duration:Number.isFinite(d.duration)?d.duration:null,
    maxStacks:d.maxStacks,refresh:d.refresh,mods:d.mods,hot:d.hot,dot:d.dot,aura:d.aura,auraTeam:d.auraTeam,auraRadius:d.auraRadius,tickRefresh:d.tickRefresh,authoredModifiers:d.authoredModifiers});
}
export function storeStatusAsset(record:StatusAsset){
  const row=structuredClone(record);
  const {base,duration,...fields}=row;
  const inherited=base?originals.get(base):undefined;
  const def:StatusDef={...structuredClone(inherited),...fields,mods:row.mods,hot:row.hot,dot:row.dot,refresh:row.refresh,
    maxStacks:row.maxStacks,authoredModifiers:row.authoredModifiers,duration:duration??Infinity};
  if(hasStatusDef(row.id))Object.assign(getStatus(row.id),def);
  else registerStatuses([def]);
  statusAssets.set(row.id,row);
}
export function installStatusAssets(){
  originals.clear();statusAssets.clear();
  for(const def of allStatuses())originals.set(def.id,structuredClone(def));
  for(const row of activeProject.statuses??[])storeStatusAsset(row);
}
