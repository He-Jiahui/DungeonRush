import type { AbilityDef, Entity, IWorld } from '../core/types';
import type { Expr } from '../montage/model';
import type { Logic } from '../montage/logic/interpreter';
export type FlowTrigger = 'attack' | 'wounded' | 'interrupt' | 'defend' | 'escape' | 'encounter';
/** A rotation belongs to one loadout or encounter phase; all IDs are standard combat abilities. */
export interface SkillFlow {
  id?:string;
  edges?: FlowEdge[];
  owner: string;
  name: string;
  trigger: FlowTrigger;
  phase?: number;
  steps: string[];
  window: number;
}
export const flowAssetId=(root:string,flow:SkillFlow,index:number)=>flow.id??`${root}#${index}`;
export interface FlowEdge {
  from: string;
  to: string;
  /** v1 import only */
  condition?: 'always'|'hit'|'miss'|'resource'|'wounded';
  when?:Expr[];
  section?:string;
  minResource: number;
  start: number;
  end: number;
  priority: number;
  input: 'skill'|'repeat';
  blend?: number;
  interrupt?: boolean;
}
export function linearEdges(f:SkillFlow):FlowEdge[] {
  return f.steps.slice(1).map((to,i)=>({from:f.steps[i],to,minResource:0,start:0,end:f.window,priority:0,input:'skill'}));
}
export function upgradeEdge({condition,...edge}:FlowEdge):FlowEdge{
  const hit={fn:'hit',args:['']},caster={fn:'caster',args:[]};
  if(!edge.when){
    if(condition==='hit')edge.when=[hit];
    if(condition==='miss')edge.when=[{fn:'not',args:[hit]}];
    if(condition==='wounded')edge.when=[{fn:'lt',args:[{fn:'healthFraction',args:[caster]},1]}];
    if(condition==='resource')edge.when=[{fn:'gte',args:[{fn:'resource',args:[caster]},edge.minResource]}];
  }
  return edge;
}
interface GraphCursor {flow:SkillFlow; state:string; at:number; hit:boolean; cast?:number; taken?:number;logic?:Logic}
const graphs=new WeakMap<Entity,GraphCursor>();
const pending=new WeakMap<Entity,{flow:SkillFlow;id:string;index:number}>();
export function acceptGraphInput(w:IWorld,e:Entity,id:string){
  const flow=graphs.get(e)?.flow;
  const edge=flow&&graphEdges(w,e).find(edge=>edge.to===id);
  if(flow&&edge)pending.set(e,{flow,id,index:flow.edges!.indexOf(edge)});else pending.delete(e);
  return edge;
}
export function graphHit(e:Entity,skill:string,cast?:number) {
  const node=graphs.get(e);
  if(node?.state===skill && (node.cast===undefined||node.cast===cast))node.hit=true;
}
function edgeStatus(edge:FlowEdge,c:GraphCursor,e:Entity,age:number){
  if(edge.from!==c.state&&edge.from!=='*')return '来源状态未激活';
  if(age+1e-8<edge.start)return '等待窗口开放';
  if(age>edge.end+1e-8)return '窗口已关闭';
  if(e.resource<edge.minResource)return '资源不足';
  if(edge.when?.length&&!c.logic?.when(edge.when,c.hit))return '条件不满足';
  if(edge.condition==='hit'&&!c.hit)return '等待命中';
  if(edge.condition==='miss'&&c.hit)return '本段已命中';
  if(edge.condition==='wounded'&&e.hp>=e.stats.maxHp)return '自身未受伤';
  return '';
}
export function graphEdges(w:IWorld,e:Entity) {
  const c=graphs.get(e);
  if(!c||!acceptsFlow(e,c.flow,Number(e.custom.phase)||undefined))return [];
  const age=w.time-c.at;
  return (c.flow.edges??[]).filter(edge=>!edgeStatus(edge,c,e,age))
    .sort((a,b)=>b.priority-a.priority);
}
export function inspectFlow(w:IWorld,e:Entity){
  const c=graphs.get(e);
  if(!c)return;
  const edges=c.flow.edges??[];
  return {state:c.state,taken:c.taken,reasons:edges.map(edge=>edgeStatus(edge,c,e,w.time-c.at))};
}
export function graphRequest(w:IWorld,e:Entity,input:string) {
  const c=graphs.get(e);
  return graphEdges(w,e).find(edge=>edge.to===input||edge.input==='repeat'&&c?.flow.steps[0]===input);
}
export const triggerLabels: Record<FlowTrigger, string> = {
  attack: '敌人在攻击范围内',
  wounded: '友方受伤',
  interrupt: '敌人正在施法',
  defend: '自身或队友承压',
  escape: '敌人近身',
  encounter: '遭遇机制触发',
};
interface Active {
  flow: SkillFlow;
  next: number;
  until: number;
}
const active = new WeakMap<Entity, Active[]>();
export function acceptsFlow(e: Entity, flow: SkillFlow, phase?: number) {
  return (
    (flow.owner === e.defId || flow.owner === e.classKey || flow.owner === e.specId) &&
    (!flow.phase || flow.phase === phase)
  );
}
/** Advance only on a real release; skipping a step or starting another rotation abandons the old cursor. */
function meetsTrigger(w: IWorld, e: Entity, flow: SkillFlow) {
  const target = w.getEntity(e.action?.targetId ?? e.targetId ?? -1);
  switch (flow.trigger) {
    case 'wounded':
      return w.alliesOf(e).some((u) => u.alive && u.hp < u.stats.maxHp);
    case 'interrupt':
      return !!target?.action && target.action.phase !== 'recovery';
    case 'defend':
      return e.inCombat || e.hp < e.stats.maxHp || !!target?.action;
    case 'escape':
      return w
        .enemiesOf(e)
        .some((u) => u.alive && Math.hypot(u.pos.x - e.pos.x, u.pos.z - e.pos.z) < 6 + e.radius + u.radius);
    default:
      return true;
  }
}
export function flowRelease(
  w: IWorld,
  e: Entity,
  def: AbilityDef,
  phase = Number(e.custom.phase) || undefined,
  logic?:Logic,
) {
  const transition=pending.get(e);pending.delete(e);
  const nextGraph=transition?.id===def.id?transition.flow:undefined;
  const graph=nextGraph??def.flows?.find(f=>f.edges && f.steps[0]===def.id && acceptsFlow(e,f,phase)&&meetsTrigger(w,e,f));
  if(graph)graphs.set(e,{flow:graph,state:def.id,at:w.time,hit:false,cast:e.action?.castId,taken:nextGraph?transition?.index:undefined,logic});
  else graphs.delete(e);
  const next: Active[] = [];
  for (const c of active.get(e) ?? []) {
    if (
      c.until >= w.time &&
      c.flow.steps[c.next] === def.id &&
      acceptsFlow(e, c.flow, phase) &&
      c.next + 1 < c.flow.steps.length
    )
      next.push({ flow: c.flow, next: c.next + 1, until: w.time + c.flow.window });
  }
  for (const flow of def.flows ?? [])
    if (
      !flow.edges &&
      flow.steps.length > 1 &&
      flow.steps[0] === def.id &&
      acceptsFlow(e, flow, phase) &&
      meetsTrigger(w, e, flow)
    )
      next.push({ flow, next: 1, until: w.time + flow.window });
  if (e.kind === 'player' && !e.brain) {
    const cue = next.find((c) => e.abilities.some((a) => a.def.id === c.flow.steps[c.next]));
    e.flowHint = cue ? { id: cue.flow.steps[cue.next], until: cue.until } : undefined;
    const edge=graphEdges(w,e)[0];
    if(edge)e.flowHint={id:edge.to,until:w.time+edge.end};
  }
  if (next.length) active.set(e, next);
  else active.delete(e);
}
export function suggestedSteps(w: IWorld, e: Entity, phase = Number(e.custom.phase) || undefined) {
  return [...graphEdges(w,e).map(v=>v.to),...(active.get(e) ?? [])
    .filter((c) => c.until >= w.time && acceptsFlow(e, c.flow, phase))
    .map((c) => c.flow.steps[c.next])];
}
export function clearFlow(e: Entity) {
  graphs.delete(e);
  pending.delete(e);
  active.delete(e);
  e.flowHint = undefined;
}
