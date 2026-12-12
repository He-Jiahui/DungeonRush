import type {Vec2} from '../core/types';
import type {WaveSpec} from '../run/blueprint';
import {BLUEPRINTS} from '../run/dungeons';
import {activeProject} from './project';
export interface SceneRegion extends Vec2 {id:string;name:string;width:number;length:number}
export interface SceneWave {id:string;name:string;region:string;members:{unit:string;count:number}[]}
export type SceneEvent={kind:'start'}|{kind:'enter'|'exit';region:string}|{kind:'clear';wave:string}|{kind:'timer';seconds:number};
export type SceneCondition={kind:'depth';min:number}|{kind:'flag';name:string;value:boolean}|{kind:'cleared';wave:string};
export type SceneAction={kind:'spawn';wave:string}|{kind:'status';status:string}|{kind:'flag';name:string;value:boolean}|{kind:'door';door:string;open:boolean}|{kind:'advance'};
export interface SceneRule {id:string;name:string;once:boolean;event:SceneEvent;conditions:SceneCondition[];actions:SceneAction[]}
export interface ScenePlacement extends Vec2 {id:string;name:string;unit:{kind:'unit';id:string};yaw:number;onStart:boolean;inCombat:boolean}
export interface SceneAsset {id:string;name:string;source:string;regions:SceneRegion[];placements?:ScenePlacement[];waves:SceneWave[];rules:SceneRule[];arenas?:Record<string,WaveSpec[]>}
export interface DungeonAsset {id:string;name:string;description:string;stages:string[];timeLimit:number;difficulty:{depth:number;hp:number;damage:number}[];penalties:{depth:number;status:string}[]}
export interface WorldContent {scenes:SceneAsset[];dungeons:DungeonAsset[]}
export const nativeSceneId=(id:string)=>'scene:'+id;
export function worldContent():WorldContent{return activeProject.worldContent??={scenes:[],dungeons:[]};}
export function sceneAsset(id:string,content=worldContent()):SceneAsset{
  const edited=content.scenes.find(s=>s.id===id);if(edited)return edited;
  const b=BLUEPRINTS.find(b=>nativeSceneId(b.info.id)===id);if(!b)throw Error('找不到场景 '+id);
  const region={id:'entry',name:'入口',...b.spawn,width:6,length:6};
  return {id,name:b.info.name,source:b.info.id,regions:[region],waves:[],rules:[]};
}
export function saveWorldAsset(value:SceneAsset|DungeonAsset){
  const data=worldContent();
  if('stages'in value)data.dungeons=[...data.dungeons.filter(d=>d.id!==value.id),structuredClone(value)];
  else data.scenes=[...data.scenes.filter(s=>s.id!==value.id),structuredClone(value)];
}
export function validateWorldContent(data:WorldContent,unit:(id:string)=>boolean,status:(id:string)=>boolean){
  const unique=(items:{id:string}[])=>{if(!Array.isArray(items)||items.some(s=>!s?.id)||new Set(items.map(s=>s.id)).size!==items.length)throw Error('资产或场景条目标识重复');};
  const finite=(n:number,min:number)=>Number.isFinite(n)&&n>=min;
  unique(data.scenes);unique(data.dungeons);
  for(const s of data.scenes){const source=BLUEPRINTS.find(b=>b.info.id===s.source);if(!source||!s.name.trim())throw Error('场景名称或来源无效');
    unique(s.regions);unique(s.waves);unique(s.rules);
    const spawns=[...s.waves,...s.placements??[]];
    unique(spawns);
    const region=(id:string)=>s.regions.some(r=>r.id===id),wave=(id:string)=>spawns.some(w=>w.id===id);
    for(const p of s.placements??[])if(p.unit?.kind!=='unit'||!unit(p.unit.id)||!p.name.trim()||
      ![p.x,p.z,p.yaw].every(Number.isFinite)||typeof p.onStart!=='boolean'||typeof p.inCombat!=='boolean')
      throw Error('场景放置单位无效 '+p.name);
    for(const r of s.regions)if(!r.name.trim()||![r.x,r.z].every(Number.isFinite)||!finite(r.width,.01)||!finite(r.length,.01))throw Error('场景区域尺寸无效');
    for(const w of s.waves)if(!w.name.trim()||!region(w.region)||!w.members.length||w.members.some(m=>!unit(m.unit)||!Number.isInteger(m.count)||m.count<1))throw Error('波次引用或数量无效 '+w.name);
    for(const rule of s.rules){const e=rule.event;
      if(!rule.name.trim()||!['start','enter','exit','timer','clear'].includes(e.kind)||('region'in e&&!region(e.region))||('wave'in e&&!wave(e.wave))||('seconds'in e&&!finite(e.seconds,0)))throw Error('触发事件无效 '+rule.name);
      for(const c of rule.conditions)if(!['depth','flag','cleared'].includes(c.kind)||c.kind==='depth'&&!finite(c.min,1)||c.kind==='cleared'&&!wave(c.wave)||c.kind==='flag'&&!c.name.trim())throw Error('触发条件无效 '+rule.name);
      for(const a of rule.actions)if(!['spawn','status','flag','door','advance'].includes(a.kind)||a.kind==='spawn'&&!wave(a.wave)||a.kind==='status'&&!status(a.status)||a.kind==='flag'&&!a.name.trim())throw Error('触发动作无效 '+rule.name);
    }
    for(const [room,waves] of Object.entries(s.arenas??{})){if(!source.arenas.some(a=>a.room===room)||!waves.length||waves.some(w=>!finite(w.budget,1)||w.lead&&!unit(w.lead)||w.table&&!source.tables[w.table]))throw Error('场景原生波次无效');}
  }
  for(const d of data.dungeons){if(!d.name.trim()||!d.stages.length||d.stages.some(id=>!data.scenes.some(s=>s.id===id)&&!BLUEPRINTS.some(b=>nativeSceneId(b.info.id)===id))||BLUEPRINTS.some(b=>b.info.id===d.id)||!finite(d.timeLimit,1))throw Error('地下城名称、时限或流程无效');
    if(d.difficulty.some((v,i)=>!Number.isInteger(v.depth)||v.depth<1||i>0&&v.depth<=d.difficulty[i-1].depth||!finite(v.hp,.001)||!finite(v.damage,0))||d.penalties.some(v=>!Number.isInteger(v.depth)||v.depth<1||!status(v.status)))throw Error('地下城难度或状态引用无效');
  }
}
