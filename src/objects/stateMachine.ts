import type { AssetRef } from '../timeline/contentBrowser';

export const conditions={
  health:'生命比例 ≤',elapsed:'本阶段秒数 ≥',near:'最近目标距离 ≤',far:'最近目标距离 >',
  moving:'移动速度 ≥',idle:'移动速度 <',casting:'正在施法',ready:'未施法',hit:'受击中',dead:'已倒下',
};
export type Condition=keyof typeof conditions;
type Ref<K extends 'skill'|'motion'>=AssetRef & {kind:K};
export type State={id:string;name:string;position?:{x:number;y:number};motion?:Ref<'motion'>;speed?:number;loop?:boolean;
  skill?:Ref<'skill'>;interval?:number;approach?:number};
export type Edge={from:string;to:string;when:Condition;value:number;priority:number;blend:number};
export type Machine={initial:string;states:State[];edges:Edge[]};
export type Signals={hp:number;speed?:number;distance?:number;casting:boolean;hit?:boolean;dead?:boolean};
export type Cursor={id:string;age:number;edge?:Edge;entered:boolean};
export const lifecycleConditions:Condition[]=['health','elapsed','near','far','casting','ready'];
export const animationConditions:Condition[]=['moving','idle','casting','ready','hit','dead','health','elapsed'];
export function checkMachine(m:Machine,kind:'animation'|'lifecycle',abilities:string[]) {
  const ids=new Set<string>();
  for(const s of m.states) {
    if(!s.id||s.id==='*'||ids.has(s.id)||!s.name.trim())throw Error('状态 ID 重复或名称为空');
    ids.add(s.id);
    if(s.position&&![s.position.x,s.position.y].every(n=>Number.isFinite(n)&&n>=0))throw Error('状态节点位置无效');
    if(s.motion&&(kind!=='animation'||s.motion.kind!=='motion'||!s.motion.id))throw Error('状态动作引用无效');
    if(s.skill&&(kind!=='lifecycle'||s.skill.kind!=='skill'||!abilities.includes(s.skill.id)))throw Error('阶段技能需要加入单位技能列表');
    for(const n of [s.speed,s.interval,s.approach])if(n!==undefined&&(!Number.isFinite(n)||n<0))throw Error('状态参数应是非负数');
    if(s.loop!==undefined&&typeof s.loop!=='boolean')throw Error('循环开关无效');
  }
  if(!ids.has(m.initial))throw Error('请选择有效起始状态');
  for(const e of m.edges) {
    if(!ids.has(e.to)||e.from!=='*'&&!ids.has(e.from)||e.from===e.to)throw Error('转移连线缺失节点或指向自身');
    if(!(kind==='animation'?animationConditions:lifecycleConditions).includes(e.when)||
      ![e.value,e.priority,e.blend].every(Number.isFinite)||e.blend<0||e.value<0||e.when==='health'&&e.value>1)
      throw Error('状态转移条件、阈值或过渡时间无效');
  }
}
function matches(e:Edge,a:Signals,age:number){
  switch(e.when){
    case 'health':return a.hp<=e.value;
    case 'elapsed':return age+1e-8>=e.value;
    case 'moving':return (a.speed??0)>=e.value;
    case 'idle':return (a.speed??0)<e.value;
    case 'near':return a.distance!==undefined&&a.distance<=e.value;
    case 'far':return a.distance!==undefined&&a.distance>e.value;
    case 'hit':return a.hit;
    case 'dead':return a.dead;
    case 'casting':return a.casting;
    case 'ready':return !a.casting;
  }
}
/** A single transition per step. Stable edge order breaks ties. An active wildcard
 * keeps its target while the condition holds unless a higher priority edge wins. */
export function stepMachine(m:Machine,last:Cursor|undefined,a:Signals,dt:number):Cursor {
  const id=last?.id??m.initial,age=last?last.age+Math.max(0,dt):0;
  let best:Edge|undefined;
  for(const e of m.edges)if((e.from===id||e.from==='*')&&
    (!best||e.priority>best.priority)&&matches(e,a,age))best=e;
  return best&&best.to!==id?{id:best.to,edge:best,age:0,entered:true}:
    {id,age,edge:last?.edge,entered:!last};
}
export function animationPhase(s:State,age:number,duration:number) {
  const t=age*(s.speed??1)/Math.max(.0001,duration);
  return s.loop===false?Math.min(1,t):t%1;
}
