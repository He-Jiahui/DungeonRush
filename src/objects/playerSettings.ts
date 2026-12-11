import type {ClassDef,SpecDef,SpecIndex} from '../core/types';
export interface ResourceSettings {name?:string;color?:number;start?:'empty'|'full';cap?:number;regen?:number}
export interface PlayerSettings {resource?:ResourceSettings;specs?:Partial<Record<SpecIndex,{name?:string;resource?:ResourceSettings;pool?:string[];kit?:Partial<SpecDef['kit']>}>>}
export function applyPlayerSettings(cls:ClassDef,settings:PlayerSettings){
  const apply=(def:ClassDef|SpecDef,r:ResourceSettings|undefined)=>{
    if(!r)return;if(r.name)def.resourceName=r.name;if(r.color!==undefined)def.resourceColor=r.color;if(r.start)def.resourceStart=r.start;
    if(r.cap!==undefined)def.baseStats.maxResource=r.cap;if(r.regen!==undefined)def.baseStats.resourceRegen=r.regen;
  };
  apply(cls,settings.resource);
  for(const spec of cls.specs??[]){const local=settings.specs?.[spec.index];apply(spec,settings.resource);apply(spec,local?.resource);if(local?.name)spec.name=local.name;
    if(local?.kit)Object.assign(spec.kit,local.kit);
    if(local?.pool){spec.pool=[...local.pool];spec.defaultLoadout=[...new Set([...spec.defaultLoadout.filter(id=>spec.pool.includes(id)),...spec.pool])].slice(0,4);}
  }
}

export function checkPlayerSettings(settings:PlayerSettings,hasSkill:(id:string)=>boolean){
  for(const [index,s] of Object.entries(settings.specs??{})){
    if(!['0','1','2'].includes(index)||!s||s.name!==undefined&&!s.name.trim())throw Error('专精定义无效');
    if(s.pool&&(!s.pool.length||new Set(s.pool).size!==s.pool.length)||[...s.pool??[],...Object.values(s.kit??{})].some(id=>!hasSkill(id)))throw Error('专精引用的技能无效');
  }
  for(const r of [settings.resource,...Object.values(settings.specs??{}).map(v=>v.resource)])if(r&&(
    [r.cap??0,r.regen??0].some(n=>!Number.isFinite(n)||n<0)||r.color!==undefined&&(!Number.isInteger(r.color)||r.color<0||r.color>0xffffff)||r.start!==undefined&&!['empty','full'].includes(r.start)))throw Error('职业资源参数无效');
}
