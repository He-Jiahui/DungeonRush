import {specsFor,validateLoadout} from '../core/specs';
import type {ClassDef,Profile,SpecIndex,TalentMod} from '../core/types';

/** The hub commits both parts of a pick together. Failed edits never overwrite the last legal kit. */
export function chooseKit(p:Profile,cls:ClassDef,index:SpecIndex,ids?:readonly string[]){
  const def=specsFor(cls).find(s=>s.index===index);
  if(!def)return {ok:false as const,reason:'unknown' as const};
  const progress=p.roles[cls.key],saved=progress.specs?.[index];
  const loadout=ids??saved?.loadout??def.defaultLoadout,check=validateLoadout(cls,index,loadout);
  if(!check.ok)return check;
  (progress.specs??={})[index]={loadout:[...loadout],talents:index===0?progress.talents:saved?.talents??{}};
  progress.spec=index;p.lastClass=cls.key;p.lastRole=def.role;return check;
}
export function missingAbility(mods:readonly TalentMod[],ids:ReadonlySet<string>):string|undefined {
  for(const m of mods)if((m.kind==='ability'||m.kind==='addEffect')&&!ids.has(m.abilityId))return m.abilityId;
  return undefined;
}
