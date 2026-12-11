import type {SummonEffect} from '../core/types';
import {units} from '../objects/install';
import {assetReference} from './assetReference';
import {checkControl,numberControl,selectControl} from './authorControls';

export function summonInspector(host:HTMLElement,source:SummonEffect,commit:(v:SummonEffect)=>void){
  const value=structuredClone(source),pool=[...units().values()].filter(u=>!u.player);
  assetReference(host,{kind:'unit',id:value.enemyId,label:'生成单位',choices:pool.map(u=>[u.id,u.name]),compact:true,replace:id=>{value.enemyId=id;commit(value);}});
  selectControl(host,'生成阵营',[['hostile','敌方阵营'],['caster','施法者阵营'],['opponent','施法者对立阵营']],value.team??'hostile',v=>{value.team=v==='hostile'?undefined:v as SummonEffect['team'];commit(value);});
  selectControl(host,'生成位置',[['self','施法者'],['aim','施法点'],['target','目标']],value.at??'self',v=>{value.at=v as SummonEffect['at'];commit(value);});
  numberControl(host,'生成数量',value.count,v=>{value.count=v;commit(value);},1,Infinity,'1');
  numberControl(host,'散布半径（米）',value.radius??2,v=>{value.radius=v;commit(value);},0);
  checkControl(host,'永久存在',value.lifetime==null,v=>{value.lifetime=v?null:1;commit(value);});
  if(value.lifetime!=null)numberControl(host,'存在帧数',Math.round(value.lifetime*60),v=>{value.lifetime=v/60;commit(value);},1,Infinity,'1');
}
