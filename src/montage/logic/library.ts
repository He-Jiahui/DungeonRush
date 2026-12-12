import { meetsEffectCondition } from '../../core/effectConditions';
import { clamp, pointInShape, vdist, yawTo } from '../../core/math';
import type { Vec2 } from '../../core/types';
import { sampleCurve } from '../../objects/curve';
import type { Action, EventRef, Value, ValueType } from '../model';
import type { Logic } from './interpreter';

export interface Signal { event:string; key?:string; unit?:number; from?:number; to?:number }
interface Sentence { group:string; text:string; inputs:ValueType[] }
interface EventLine extends Sentence { matches:(ref:EventRef,signal:Signal)=>boolean }
interface FunctionLine extends Sentence { result:ValueType; run:(c:Logic,v:Value[])=>Value }
interface ActionLine extends Sentence { run:(c:Logic,v:Value[],a:Action)=>void }
export const events=new Map<string,EventLine>();
export const functions=new Map<string,FunctionLine>();
export const actions=new Map<string,ActionLine>();
const event=(id:string,group:string,text:string)=>events.set(id,{group,text,inputs:text.includes('{0}')?['text']:[],
  matches:(r,s)=>!r.key||r.key===s.key});
const fn=(id:string,group:string,text:string,inputs:ValueType[],result:ValueType,run:FunctionLine['run'])=>
  functions.set(id,{group,text,inputs,result,run});
const act=(id:string,group:string,text:string,inputs:ValueType[],run:ActionLine['run'])=>actions.set(id,{group,text,inputs,run});
event('started','蒙太奇','蒙太奇开始');
event('entered','蒙太奇','进入片段 {0}');
event('left','蒙太奇','离开片段 {0}');
event('fired','通知','触发通知 {0}');
event('began','通知','状态 {0} 开始');
event('finished','通知','状态 {0} 结束');
event('hit','通知','通知 {0} 命中了单位');
event('miss','通知','通知 {0} 未命中');
event('blocked','通知','通知 {0} 被格挡');
event('pulse','通知','状态 {0} 发出脉冲');
event('commit','蒙太奇','经过释放点');
event('interrupted','蒙太奇','被打断');
event('cancelled','蒙太奇','被技能 {0} 取消');
event('blendOut','蒙太奇','开始混出');
event('ended','蒙太奇','蒙太奇结束');
event('pressed','输入','按下技能 {0}');
event('released','输入','松开技能 {0}');
event('targetDied','单位','目标死亡');
event('custom','逻辑','收到事件 {0}');
event('timer','逻辑','计时器 {0} 到期');
events.set('resource',{group:'单位',text:'资源跨过 {0}',inputs:['number'],matches:({threshold=0},{from=0,to=0})=>
  (from<threshold)!==(to<threshold)});

const numbers:ValueType[]=['number','number'];
fn('add','运算','{0} 加 {1}',numbers,'number',(_,v)=>Number(v[0])+Number(v[1]));
fn('sub','运算','{0} 减 {1}',numbers,'number',(_,v)=>Number(v[0])-Number(v[1]));
fn('mul','运算','{0} 乘 {1}',numbers,'number',(_,v)=>Number(v[0])*Number(v[1]));
fn('div','运算','{0} 除以 {1}',numbers,'number',(_,v)=>v[1]?Number(v[0])/Number(v[1]):0);
fn('lt','比较','{0} 小于 {1}',numbers,'boolean',(_,v)=>v[0]<v[1]);
fn('lte','比较','{0} 不大于 {1}',numbers,'boolean',(_,v)=>v[0]<=v[1]);
fn('gt','比较','{0} 大于 {1}',numbers,'boolean',(_,v)=>v[0]>v[1]);
fn('gte','比较','{0} 不小于 {1}',numbers,'boolean',(_,v)=>v[0]>=v[1]);
fn('eq','比较','{0} 等于 {1}',numbers,'boolean',(_,v)=>v[0]===v[1]);
fn('sameText','比较','文本 {0} 等于 {1}',['text','text'],'boolean',(_,v)=>v[0]===v[1]);
fn('sameUnit','比较','单位 {0} 等于 {1}',['unit','unit'],'boolean',(_,v)=>v[0]===v[1]);
fn('and','逻辑','{0} 并且 {1}',['boolean','boolean'],'boolean',(_,v)=>v[0]&&v[1]);
fn('or','逻辑','{0} 或者 {1}',['boolean','boolean'],'boolean',(_,v)=>v[0]||v[1]);
fn('not','逻辑','非 {0}',['boolean'],'boolean',(_,v)=>!v[0]);
fn('caster','单位','施法者',[],'unit',c=>c.p.e.id);
fn('target','单位','目标',[],'unit',c=>c.p.a.targetId??-1);
fn('hitUnit','单位','命中单位',[],'unit',c=>c.signal.unit??-1);
fn('triggerUnit','单位','触发单位',[],'unit',c=>c.current??c.signal.unit??c.p.e.id);
fn('health','单位','{0} 的生命值',['unit'],'number',(c,[u])=>c.unit(u)?.hp??0);
fn('healthFraction','单位','{0} 的生命比例',['unit'],'number',(c,[u])=>{const e=c.unit(u);return e?e.hp/e.stats.maxHp:0;});
fn('resource','单位','{0} 的资源',['unit'],'number',(c,[u])=>c.unit(u)?.resource??0);
fn('stat','单位','{0} 的属性 {1}',['unit','text'],'number',(c,[u,k])=>{
  const s=c.unit(u)?.stats;return s&&Object.hasOwn(s,String(k))?Number(s[String(k) as keyof typeof s]??0):0;
});
fn('team','单位','{0} 的阵营',['unit'],'text',(c,[u])=>c.unit(u)?.team??'');
fn('tier','单位','{0} 的阶位',['unit'],'text',(c,[u])=>c.unit(u)?.tier??'');
fn('stacks','单位','{0} 的状态 {1} 层数',['unit','text'],'number',(c,[u,k])=>c.unit(u)?.statuses.find(s=>s.id===k)?.stacks??0);
fn('flag','单位','{0} 具有标记 {1}',['unit','text'],'boolean',(c,[u,k])=>{
  const e=c.unit(u);return !!e&&(k==='stunned'||k==='rooted'||k==='knockbackImmune')&&meetsEffectCondition({kind:'flag',flag:k},e,c.p.e);
});
fn('facing','空间','{0} 的朝向',['unit'],'number',(c,[u])=>c.unit(u)?.yaw??0);
fn('position','空间','{0} 的位置',['unit'],'point',(c,[u])=>({...c.unit(u)?.pos??{x:0,z:0}}));
fn('distance','空间','{0} 与 {1} 的距离',['point','point'],'number',(_,v)=>vdist(v[0] as Vec2,v[1] as Vec2));
fn('angle','空间','{0} 到 {1} 的方向',['point','point'],'number',(_,v)=>yawTo(v[0] as Vec2,v[1] as Vec2));
fn('units','空间','{0} 内的单位，中心 {1}，半径或长度 {2}，宽度或角度 {3}',['text','point','number','number'],'group',(c,[kind,p,r,w])=>{
  const pos=p as Vec2,yaw=c.p.a.yaw;
  const shape=kind==='line'?{kind,pos,yaw,length:Number(r),width:Number(w)} as const:
    kind==='cone'?{kind,pos,yaw,range:Number(r),arcDeg:Number(w)} as const:
    kind==='ring'?{kind,pos,yaw,inner:Number(w),outer:Number(r)} as const:{kind:'circle',pos,yaw,radius:Number(r)} as const;
  return c.p.w.entities.filter(e=>e.alive&&pointInShape(shape,e.pos,e.radius)).map(e=>e.id);
});
fn('count','空间','{0} 内的单位数',['group'],'number',(_,v)=>(v[0] as number[]).length);
fn('time','蒙太奇','蒙太奇时间',[],'number',c=>c.p.time);
fn('section','蒙太奇','当前片段',[],'text',c=>c.p.block.id);
fn('loops','蒙太奇','当前片段播放次数',[],'number',c=>c.p.visits[c.p.a.section]);
fn('pulses','蒙太奇','累计脉冲数',[],'number',c=>c.p.a.pulseIndex??0);
fn('hit','蒙太奇','通知 {0} 已命中',['text'],'boolean',(c,[k])=>k?c.p.hits.has(String(k)):c.graphHit??!!c.p.hits.size);
fn('cooldown','技能','技能 {0} 的剩余冷却',['text'],'number',(c,[k])=>c.ability(k)?.cooldownLeft??0);
fn('charges','技能','技能 {0} 的充能',['text'],'number',(c,[k])=>c.ability(k)?.charges??0);
fn('curve','蒙太奇','曲线 {0} 当前值',['text'],'number',(c,[k])=>{
  const curve=c.p.program.curves.find(x=>x.id===k);return curve?sampleCurve(curve.keys,c.p.time):0;
});
fn('randomInt','随机','从 {0} 到 {1} 的随机整数',numbers,'number',(c,[a,b])=>c.p.w.rng.int(Number(a),Number(b)));
fn('randomReal','随机','从 {0} 到 {1} 的随机实数',numbers,'number',(c,[a,b])=>c.p.w.rng.range(Number(a),Number(b)));

act('effects','战斗','对 {0} 执行效果，倍率 {1}',['unit','number'],(c,[u,m],a)=>c.effects(a,Number(u),Number(m)));
act('groupEffects','战斗','对单位组 {0} 执行效果，倍率 {1}',['group','number'],(c,[g,m],a)=>{
  for(const u of g as number[])c.effects(a,u,Number(m));
});
act('jump','蒙太奇','跳转到片段 {0}',['text'],(c,[k])=>c.p.jump(String(k)));
act('next','蒙太奇','将 {0} 的下一片段设为 {1}',['text','text'],(c,[k,t])=>c.p.links.set(c.block(k),c.block(t)));
act('rate','蒙太奇','片段 {0} 播放倍率设为 {1}',['text','number'],(c,[k,r])=>c.p.rate(c.block(k),Number(r)));
act('end','蒙太奇','结束蒙太奇',[],c=>{if(c.p.live)c.p.w.endAction(c.p.e);});
act('set','逻辑','设置变量 {0} 为 {1}',['text','number'],(c,[k,v])=>c.set(String(k),v));
act('emit','逻辑','发出事件 {0}',['text'],(c,[key])=>c.send('custom',String(key),c.current??c.signal.unit));
act('timer','逻辑','启动计时器 {0}，延迟 {1} 秒',['text','number'],(c,[k,t],a)=>c.timer(String(k),Number(t),!!a.outlive));
act('stopTimer','逻辑','停止计时器 {0}',['text'],(c,[k])=>c.timers.delete(String(k)));
act('if','逻辑','如果 {0}',['boolean'],(c,[v],a)=>c.run(v?a.then:a.else));
act('each','逻辑','遍历单位组 {0}',['group'],(c,[g],a)=>{
  const old=c.current;
  try{for(const id of g as number[]){c.current=id;c.run(a.then);}}finally{c.current=old;}
});
act('refund','技能','返还技能 {0} 冷却 {1} 秒',['text','number'],(c,[k,t])=>{
  const s=c.ability(k);if(s)s.cooldownLeft=Math.max(0,s.cooldownLeft-Number(t));
});
act('resource','技能','返还资源 {0}',['number'],({p:{e}},[n])=>{e.resource=clamp(e.resource+Number(n),0,e.stats.maxResource);});
act('charges','技能','技能 {0} 增减充能 {1}',['text','number'],(c,[k,n])=>{
  const s=c.ability(k);if(!s)return;
  const max=s.def.charges??1;s.charges=clamp(s.charges+Math.trunc(Number(n)),0,max);
  s.cooldownLeft=s.charges===max?0:s.cooldownLeft||s.def.cooldown/(1+c.p.e.stats.haste);
});
act('apply','战斗','对 {0} 施加状态 {1} 持续 {2} 秒',['unit','text','number'],(c,[u,k,t])=>{
  const target=c.unit(u);if(target)c.p.w.applyStatus(target,String(k),{srcId:c.p.e.id,duration:Number(t)});
});
act('remove','战斗','移除 {0} 的状态 {1}',['unit','text'],(c,[u,k])=>{const target=c.unit(u);if(target)c.p.w.removeStatus(target,String(k));});
act('fx','表现','在 {0} 播放特效 {1}',['point','text'],({p},[point,k])=>p.w.emit({type:'objectFx',id:p.e.id,abilityId:p.def.id,point:point as Vec2,asset:String(k),yaw:p.a.yaw}));
act('sound','表现','播放声音 {0} 音量 {1}',['text','number'],(c,[k,v])=>c.effects({action:'effects',effects:[{type:'soundCue',sound:String(k),gain:Number(v),duration:0}]},c.p.e.id,1));
act('camera','表现','镜头震动 {0} 持续 {1} 秒',numbers,(c,[v,t])=>c.effects({action:'effects',effects:[{type:'camera',shake:Number(v),zoom:0,offset:[0,0,0],focus:false,duration:Number(t)}]},c.p.e.id,1));
act('enable','逻辑','将触发器 {0} 启用设为 {1}',['text','boolean'],(c,[k,v])=>c.enabled.set(String(k),!!v));

export function actionInputs(a:Action,types:ReadonlyMap<string,ValueType>):ValueType[]{
  if(a.action==='set')return ['text',types.get(String(a.args?.[0]))??'number'];
  return actions.get(a.action)?.inputs??[];
}
