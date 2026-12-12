import type {Brain,Entity,IWorld} from '../core/types';
import {vdist,yawTo} from '../core/math';
import {stepMachine,type Machine,type Cursor} from './stateMachine';

/** Only the simulation owns boss decisions. Each spawned unit gets a fresh cursor. */
export function lifecycleBrain(machine:Machine):Brain {
  let cursor:Cursor|undefined,nextCast=0;
  return {update(self,w,dt){
    self.intent.move={x:0,z:0};
    if(!self.inCombat){cursor=undefined;self.custom.phase=1;return;}
    let target:Entity|undefined,distance=Infinity;
    for(const enemy of w.enemiesOf(self)){
      const d=vdist(self.pos,enemy.pos);
      if(d<distance||d===distance&&enemy.id<(target?.id??Infinity)){distance=d;target=enemy;}
    }
    cursor=stepMachine(machine,cursor,{hp:self.hp/self.stats.maxHp,casting:!!self.action,distance:target?distance:undefined},dt);
    const index=machine.states.findIndex(s=>s.id===cursor!.id),state=machine.states[index];
    if(cursor.entered){
      nextCast=0;
      self.custom.phase=index+1;
      self.custom.lifecycle=state.id;
      if(self.tier==='boss'||self.tier==='miniboss')
        w.emit({type:'bossPhase',id:self.id,phase:index+1,of:machine.states.length,defId:self.defId});
    }
    if(self.action)return;
    self.targetId=self.intent.targetId=target?.id??null;
    if(target){
      self.intent.aimYaw=yawTo(self.pos,target.pos);
      self.intent.aimPoint={...target.pos};
      if(state.approach!==undefined&&distance>state.approach)
        self.intent.move={x:(target.pos.x-self.pos.x)/distance,z:(target.pos.z-self.pos.z)/distance};
    }
    if(state.skill&&w.time+1e-8>=nextCast&&w.tryUseAbility(self,state.skill.id,
      target?{targetId:target.id,point:target.pos,yaw:self.intent.aimYaw}:undefined)){
      self.intent.move={x:0,z:0};
      nextCast=state.interval?w.time+state.interval:Infinity;
    }
  }};
}

export type BehaviorNode=
  | {kind:'selector'|'sequence';children:BehaviorNode[]}
  | {kind:'healthBelow'|'targetNear';value:number}
  | {kind:'cast';skill:string}
  | {kind:'approach'|'wait';value:number}
  | {kind:'stop'};
export interface NpcSettings {
  category:'enemy'|'summon'|'proxy';canBeHit:boolean;invulnerable:boolean;showHealthBar:boolean;
  controller:'native'|'tree'|'idle';tree?:BehaviorNode;
}
export const npcDefaults=():NpcSettings=>({category:'enemy',canBeHit:true,invulnerable:false,showHealthBar:true,controller:'native'});
export function behaviorSkills(node:BehaviorNode|undefined,visit:(ref:Extract<BehaviorNode,{kind:'cast'}>)=>void){
  if(!node)return;
  if('children' in node)node.children.forEach(child=>behaviorSkills(child,visit));
  else if(node.kind==='cast')visit(node);
}
export function checkNpc(npc:NpcSettings,abilities:string[]){
  if(!['enemy','summon','proxy'].includes(npc.category)||!['native','tree','idle'].includes(npc.controller)||
     [npc.canBeHit,npc.invulnerable,npc.showHealthBar].some(v=>typeof v!=='boolean'))throw Error('NPC 分类或交互设置无效');
  function check(node:BehaviorNode){
    if(!node||typeof node!=='object')throw Error('行为节点无效');
    if(node.kind==='selector'||node.kind==='sequence'){
      if(!Array.isArray(node.children))throw Error('行为分支需要子节点列表');
      node.children.forEach(check);
    }else if(node.kind==='cast'){
      if(!abilities.includes(node.skill))throw Error('行为树施放的技能须加入单位技能列表');
    }else if(node.kind!=='stop'&&(!('value' in node)||!['healthBelow','targetNear','approach','wait'].includes(node.kind)||!Number.isFinite(node.value)||node.value<0||node.kind==='healthBelow'&&node.value>1))throw Error('行为节点参数无效');
  }
  if(npc.tree)check(npc.tree);else if(npc.controller==='tree')throw Error('请选择行为树根节点');
}

/** Composites resume running children. A selector retries higher-priority branches on each evaluation. */
export function behaviorBrain(root:BehaviorNode):Brain {
  const cursors=new Map<BehaviorNode,number>(),waits=new Map<BehaviorNode,number>();
  function reset(n:BehaviorNode){cursors.delete(n);waits.delete(n);if('children'in n)n.children.forEach(reset);}
  function tick(n:BehaviorNode,self:Entity,w:IWorld,target:Entity|undefined):'success'|'failure'|'running'{
    switch(n.kind){
      case 'sequence':case 'selector':{
        const previous=cursors.get(n)??0;
        for(let i=n.kind==='sequence'?previous:0;i<n.children.length;i++){
          const state=tick(n.children[i],self,w,target);
          if(n.kind==='sequence'?state==='success':state==='failure')continue;
          if(state==='running'){if(i<previous)reset(n.children[previous]);cursors.set(n,i);}else reset(n);
          return state;
        }
        reset(n);return n.kind==='sequence'?'success':'failure';
      }
      case 'healthBelow':return self.hp/self.stats.maxHp<=n.value?'success':'failure';
      case 'targetNear':return target&&vdist(self.pos,target.pos)<=n.value?'success':'failure';
      case 'wait':{const until=waits.get(n)??w.time+n.value;waits.set(n,until);if(w.time+1e-8<until)return 'running';waits.delete(n);return 'success';}
      case 'approach':{
        if(!target)return 'failure';const d=vdist(self.pos,target.pos);if(d<=n.value)return 'success';
        self.intent.move={x:(target.pos.x-self.pos.x)/d,z:(target.pos.z-self.pos.z)/d};return 'running';
      }
      case 'cast':return w.tryUseAbility(self,n.skill,target?{targetId:target.id,point:target.pos,yaw:yawTo(self.pos,target.pos)}:undefined)?'success':'failure';
      case 'stop':return 'success';
    }
  }
  return {update(self,w){
    self.intent.move={x:0,z:0};
    if(self.action||!self.inCombat)return;
    let target:Entity|undefined,distance=Infinity;
    for(const other of w.enemiesOf(self)){
      const d=vdist(self.pos,other.pos);if(d<distance||d===distance&&other.id<(target?.id??Infinity)){target=other;distance=d;}
    }
    self.targetId=self.intent.targetId=target?.id??null;
    if(target){self.intent.aimYaw=yawTo(self.pos,target.pos);self.intent.aimPoint={...target.pos};}
    tick(root,self,w,target);
  }};
}
