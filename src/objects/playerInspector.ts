import {classTemplate,allAbilities} from '../core/registry';
import type {ClassKey,SpecDef} from '../core/types';
import type {UnitObject} from './catalog';
import type {PlayerSettings,ResourceSettings} from './playerSettings';
import {section,selectControl,numberControl,textControl,command} from '../timeline/authorControls';
import {assetReference} from '../timeline/assetReference';
const scopes=new Map<string,string>();
export function playerInspector(host:HTMLElement,u:UnitObject,changed:()=>void){
  const cls=classTemplate(u.base as ClassKey),cfg:PlayerSettings=u.profession??{},panel=section(host,'职业、专精与资源');
  const scope=scopes.get(u.id)??'',spec=cls.specs?.find(s=>String(s.index)===scope);
  selectControl(panel,'编辑范围',[['',cls.name+' · 职业'],...(cls.specs??[]).map(s=>[String(s.index),cfg.specs?.[s.index]?.name??s.name] as const)],scope,v=>{scopes.set(u.id,v);panel.remove();playerInspector(host,u,changed);});
  const local=spec?cfg.specs?.[spec.index]??{}:undefined;
  const r:ResourceSettings=(local?local.resource:cfg.resource)??{};
  const save=()=>{if(local&&spec){local.resource=r;(cfg.specs??={})[spec.index]=local;}else cfg.resource=r;u.profession=cfg;changed();};
  if(local&&spec){textControl(panel,'专精名称',local.name??spec.name,v=>{local.name=v;save();});}
  const inherited=spec?cfg.resource:undefined;
  textControl(panel,'资源名称',r.name??inherited?.name??spec?.resourceName??cls.resourceName,v=>{r.name=v;save();});
  textControl(panel,'资源颜色','#'+(r.color??inherited?.color??spec?.resourceColor??cls.resourceColor).toString(16).padStart(6,'0'),v=>{r.color=parseInt(v.slice(1),16);save();},'color');
  selectControl(panel,'初始资源',[['full','满值'],['empty','空值']],r.start??inherited?.start??spec?.resourceStart??cls.resourceStart??(cls.role==='tank'?'empty':'full'),v=>{r.start=v as ResourceSettings['start'];save();});
  numberControl(panel,'基础资源上限',r.cap??inherited?.cap??(spec??cls).baseStats.maxResource,v=>{r.cap=v;save();},0);
  numberControl(panel,'每秒资源恢复',r.regen??inherited?.regen??(spec??cls).baseStats.resourceRegen,v=>{r.regen=v;save();},0);
  if(!spec||!local)return;
  const choices:[string,string][]=allAbilities().map(a=>[a.id,a.name]);
  for(const [slot,label] of [['basic','普通攻击'],['heavy','重击'],['ult','终极技能'],['dodge','闪避']] as const){assetReference(panel,{kind:'skill',label,id:local.kit?.[slot]??spec.kit[slot],choices,compact:true,replace:id=>{(local.kit??={})[slot]=id;save();}});}
  const pool=[...(local.pool??spec.pool)];for(const id of pool){const row=document.createElement('div');panel.append(row);const name=choices.find(v=>v[0]===id)?.[1]??id;row.append(name);const remove=command('移除',()=>{local.pool=pool.filter(v=>v!==id);save();});remove.disabled=pool.length<=1;row.append(remove);}
  assetReference(panel,{kind:'skill',label:'专精可选技能',id:'',choices,compact:true,replace:id=>{local.pool=[...new Set([...pool,id])];save();}});
}
