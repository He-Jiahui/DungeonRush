import { allClasses, getClass } from './registry';
import type { ClassDef, ClassKey, ClassPick, Role, SlotKey, SpecDef, SpecIndex } from './types';

const heritageNames: Record<ClassKey,string> = {tank:'Bulwark',paladin:'Bastion',dps:'Gloamedge',rogue:'Cutthroat',mage:'Starscribe',healer:'Dawnmender',priest:'Vigilkeeper',ashbinder:'Fiendleash',snarewright:'Gripline',galecarver:'Thunderhead',hollowmask:'Stonehide Mask',hawkreeve:'Skyleash'};
export function heritageSpec(cls:ClassDef):SpecDef {
  const {basic,heavy,a1,a2,a3,ult,dodge}=cls.loadout;
  const name=heritageNames[cls.key];
  return {id:`${cls.key}.${name.toLowerCase()}`,index:0,name,tagline:cls.tagline,description:cls.description,role:cls.role,baseStats:cls.baseStats,kit:{basic,heavy,ult,dodge},pool:[a1,a2,a3],defaultLoadout:[a1,a2,a3],ai:'ready'};
}
export const specsFor=(cls:ClassDef):readonly SpecDef[]=>cls.specs ?? [heritageSpec(cls)];
export function specOf(pick:ClassPick):SpecDef {
  const def=specsFor(getClass(pick.classKey)).find(s=>s.index===pick.spec);
  if(!def) throw new Error(`Unknown specialization ${pick.classKey}:${pick.spec}`);
  return def;
}
export const specRole=(pick:ClassPick)=>specOf(pick).role;
export const defaultSpecFor=(classKey:ClassKey,role:Role)=>specsFor(getClass(classKey)).find(s=>s.role===role)?.index;
export function picksForRole(role:Role):ClassPick[] {
  return allClasses().flatMap(c=>specsFor(c).filter(s=>s.role===role).map(s=>({classKey:c.key,spec:s.index}))).sort((a,b)=>a.spec-b.spec);
}
export function validateLoadout(cls:ClassDef,index:SpecIndex,ids:readonly string[]):{ok:true}|{ok:false;reason:'count'|'unknown'|'duplicate'|'minCurrent'} {
  const specs=specsFor(cls), current=specs.find(s=>s.index===index);
  if(!current)return {ok:false,reason:'unknown'};
  if(current.defaultLoadout.length===3 && specs.length===1 && ids.length===3 && ids.every((id,i)=>id===current.defaultLoadout[i]))return {ok:true};
  if(ids.length!==4)return {ok:false,reason:'count'};
  if(new Set(ids).size!==4)return {ok:false,reason:'duplicate'};
  if(ids.some(id=>!specs.some(s=>s.pool.includes(id))))return {ok:false,reason:'unknown'};
  return ids.filter(id=>current.pool.includes(id)).length>=2?{ok:true}:{ok:false,reason:'minCurrent'};
}
export function equippedSlots(cls:ClassDef,spec:SpecDef,ids=spec.defaultLoadout):Partial<Record<SlotKey,string>> {
  const valid=validateLoadout(cls,spec.index,ids);if(!valid.ok)throw new Error(`Invalid loadout: ${valid.reason}`);
  return {...spec.kit,a1:ids[0],a2:ids[1],a3:ids[2],...(ids[3]?{a4:ids[3]}:{})};
}
