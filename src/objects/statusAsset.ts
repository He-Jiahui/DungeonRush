import type {Entity, StatKey, StatusDef, StatusInstance} from '../core/types';
import {defaultStats} from '../core/stats';
import {PRIMARY,SECONDARY,ADVANCED} from '../data/gear/attributes';
import {sampleCurve,checkCurve,type CurveKey} from './curve';

export const modifierStats=Object.keys({...defaultStats(),...PRIMARY,...SECONDARY,...ADVANCED}) as StatKey[];
export interface Magnitude {
  flat:number;
  stat:StatKey;
  coefficient:number;
  perStack:number;
  perSecond:number;
  levelCurve:CurveKey[];
}
export type StatusModifier=
  | {mode:'continuous';stat:StatKey;operation:'add'|'multiply'|'divide'|'override';amount:Magnitude}
  | {mode:'periodic';interval:number;action:'damage'|'heal'|'resource'|'skill'|'status';amount:Magnitude;
      target:'holder'|'allies'|'enemies';radius:number;skill?:string;status?:string};
export type StatusAsset=Pick<StatusDef,'id'|'name'|'description'|'kind'|'maxStacks'|'refresh'|'mods'|'dot'|'hot'|'authoredModifiers'> & {
  base?:string;duration:number|null;aura?:boolean;auraRadius?:number;auraTeam?:'allies'|'enemies';tickRefresh?:boolean;
};
export const constantMagnitude=(flat:number):Magnitude=>({flat,stat:'power',coefficient:0,perStack:0,perSecond:0,levelCurve:[{x:1,y:1},{x:60,y:1}]});
export function modifierAmount(m:Magnitude,holder:Entity,instance:StatusInstance) {
  const time=Number.isFinite(instance.timeLeft)?Math.max(0,instance.timeLeft):0;
  return (m.flat+(holder.baseStats[m.stat]??0)*m.coefficient+(instance.stacks-1)*m.perStack+time*m.perSecond)
    *sampleCurve(m.levelCurve,holder.level??1);
}
export function continuousMod(op:Extract<StatusModifier,{mode:'continuous'}>,holder:Entity,status:StatusInstance){
  const value=modifierAmount(op.amount,holder,status),stat=op.stat;
  if(op.operation==='override')return {stat,override:value};
  if(op.operation==='add')return {stat,add:value};
  // A dynamic curve may cross zero. Treat that divisor as neutral for this evaluation.
  return {stat,mul:op.operation==='divide'?(Math.abs(value)<1e-8?1:1/value):value};
}
export function checkStatusAssets(rows:StatusAsset[],knownStatus:(id:string)=>boolean,knownSkill:(id:string)=>boolean){
  const ids=new Set(rows.map(r=>r.id));
  if(ids.size!==rows.length)throw Error('状态资产标识重复');
  for(const row of rows){
    if(!row.id||!row.name?.trim()||typeof row.description!=='string'||!['buff','debuff'].includes(row.kind)||
      row.duration!==null&&(!Number.isFinite(row.duration)||row.duration<0)||
      row.maxStacks!==undefined&&(!Number.isInteger(row.maxStacks)||row.maxStacks<1)||
      row.refresh&&!['replace','extend','keep'].includes(row.refresh)||row.base&&!knownStatus(row.base))throw Error('状态基础属性无效 '+row.id);
    if(row.auraRadius!==undefined&&(!Number.isFinite(row.auraRadius)||row.auraRadius<0)||row.auraTeam!==undefined&&!['allies','enemies'].includes(row.auraTeam))throw Error('光环范围无效');
    for(const entry of row.mods??[])if(!modifierStats.includes(entry.stat)||[entry.add??0,entry.mul??1].some(v=>!Number.isFinite(v)))throw Error('无效属性修改器');
    for(const entry of [row.dot,row.hot])if(entry&&(!(entry.interval>=1/60)||!Number.isFinite(entry.interval)||!entry.amount||Object.values(entry.amount).some(v=>!Number.isFinite(v))))throw Error('持续伤害或治疗参数无效');
    for(const op of row.authoredModifiers??[]){
      const m=op.amount;
      if(!m||!modifierStats.includes(m.stat)||![m.flat,m.coefficient,m.perStack,m.perSecond].every(Number.isFinite))throw Error('状态修改器数值无效');
      checkCurve(m.levelCurve);
      if(op.mode==='continuous'){
        if(!modifierStats.includes(op.stat)||!['add','multiply','divide','override'].includes(op.operation))throw Error('持续修改器属性无效');
        if(op.operation==='divide'&&![m.flat,m.coefficient,m.perStack,m.perSecond].some(Boolean))throw Error('除数不能恒为零');
      }else if(op.mode!=='periodic'||!Number.isFinite(op.interval)||op.interval<1/60||!Number.isFinite(op.radius)||op.radius<0||
        !['holder','allies','enemies'].includes(op.target)||!['damage','heal','resource','skill','status'].includes(op.action)||
        op.action==='skill'&&!knownSkill(op.skill??'')||op.action==='status'&&!(ids.has(op.status??'')||knownStatus(op.status??'')))throw Error('间歇修改器的目标、间隔或资产引用无效');
    }
  }
}
