import { EQUIPPED_SLOTS, type SimEvent, type Vec2 } from '../../core/types';
import type { Cue } from '../compile';
import type { Playback } from '../playback';
import type { Action, Expr, Value } from '../model';
import { events, type Signal } from './library';
import { conditionsOf,stepsOf } from './expressions';

export class Logic {
  readonly values=new Map<string,Value>();
  readonly enabled=new Map<string,boolean>();
  readonly timers=new Map<string,{at:number;outlive:boolean}>();
  private locals?:Map<string,Value>;
  private depth=0;
  private steps=0;
  aborted=false;
  private held:number;
  private resource:number;
  private targetAlive:boolean;
  private closed=false;
  current?:number;
  graphHit?:boolean;
  signal:Signal={event:'started'};

  constructor(readonly p:Playback){
    for(const v of p.program.variables)this.values.set(v.name,v.initial);
    for(const t of p.program.triggers)this.enabled.set(t.id,t.enabled!==false);
    this.held=p.e.intent.held??0;
    this.resource=p.e.resource;
    this.targetAlive=!!p.target;
  }
  unit(id:Value){return this.p.w.getEntity(Number(id));}
  ability(k:Value){return this.p.e.abilities.find(a=>a.def.id===(k||this.p.def.id));}
  block(k:Value){return this.p.program.blocks.findIndex(b=>b.id===k);}
  set(name:string,value:Value){
    const store=this.locals?.has(name)?this.locals:this.values;
    if(store.has(name))store.set(name,value);
  }
  effects(a:Action,u:number,scale:number){
    const {p}=this,target=this.unit(u)??null,ctx=p.context();
    p.w.applyEffects(p.e,a.effects??[],{...ctx,target,aimPoint:target?{...target.pos}:ctx.aimPoint,amountMult:(ctx.amountMult??1)*scale});
  }
  private abort(reason:string){
    if(!this.aborted)this.p.w.montageDiagnostic(this.p.e,reason);
    this.aborted=true;
  }
  read(name:string){return this.locals?.get(name)??this.values.get(name)??false;}
  checked(result:Value):Value{
    if(Array.isArray(result)&&result.length>64){this.abort('group');return [];}
    if(typeof result==='number'&&!Number.isFinite(result)){this.abort('value');return 0;}
    return result;
  }
  when(list?:Expr[],hit?:boolean){
    if(!this.depth)this.aborted=false;
    this.graphHit=hit;
    try{return !list?.length||!!conditionsOf(list)?.every(read=>read(this)===true&&!this.aborted);}
    catch{this.abort('condition');return false;}
    finally{this.graphHit=undefined;}
  }
  // Nested emits, loops and callbacks share the initiating trigger's step counter.
  run(list?:Action[]){
    if(!list?.length)return;
    if(!this.depth){this.steps=0;this.aborted=false;}
    if(this.depth>=8)return this.abort('depth');
    const live=this.p.live;
    this.depth++;
    try{
      for(const step of stepsOf(list)??[]){
        if(this.aborted||live&&!this.p.live)break;
        if(++this.steps>256)return this.abort('steps');
        step(this);
      }
    }catch{this.abort('action');}finally{this.depth--;}
  }
  send(event:string,key?:string,unit?:number,from?:number,to?:number){
    const old=this.signal,scope=this.locals,prev=this.current,live=this.p.live;
    const signal=this.signal={event,key,unit,from,to};
    this.locals=undefined;this.current=undefined;
    try{
      for(const t of this.p.program.triggers){
        if(live&&!this.p.live||this.depth&&this.aborted)break;
        if(this.enabled.get(t.id)&&t.events.some(r=>!r.disabled&&event===r.event&&events.get(event)?.matches(r,signal))&&
          this.when(t.conditions))this.run(t.actions);
      }
    }finally{this.signal=old;this.locals=scope;this.current=prev;}
  }
  handler(n:Cue,stage:'onBegin'|'onTick'|'onEnd',scope:Map<string,Value>){
    const old=this.locals;this.locals=scope;
    try{this.run(n.handler?.[stage]);}finally{this.locals=old;}
  }
  timer(name:string,seconds:number,outlive:boolean){
    if(!this.timers.has(name)&&this.timers.size>=16)return this.abort('timers');
    if(this.closed&&!outlive)return;
    const item={at:this.p.w.time+Math.max(0,seconds),outlive};
    this.timers.set(name,item);
    if(this.closed)this.schedule(name,item);
  }
  private schedule(name:string,item:{at:number}){
    this.p.w.schedule(item.at-this.p.w.time,()=>{
      if(this.timers.get(name)!==item)return;
      this.timers.delete(name);this.send('timer',name);
    });
  }
  close(){
    this.closed=true;
    for(const [name,item] of this.timers)if(item.outlive)this.schedule(name,item);else this.timers.delete(name);
  }
  private respond(event:string,ev:SimEvent,point?:Vec2,unit?:number){
    const {p}=this;
    if(!p.program.responses.length)return;
    const old=this.signal,scope=this.locals,prev=this.current;
    this.signal={event,key:p.source??ev.timelineKey,unit};
    this.locals=undefined;this.current=undefined;
    try{
      for(const n of p.program.responses){
        if(n.on?.event!==event)continue;
        const source=n.on.source;
        if(source&&source!==ev.timelineKey&&source!==p.source)continue;
        if(this.when(n.when))p.emitFx(n,point);
      }
    }finally{this.signal=old;this.locals=scope;this.current=prev;}
  }
  contact(ev:SimEvent){
    if(ev.castId!==this.p.a.castId||!this.p.live)return;
    const key=this.p.source??ev.timelineKey;
    if(ev.type==='damage'||ev.type==='heal'){
      if(ev.type==='damage'&&ev.amount===0){this.send('blocked',key,ev.targetId);return;}
      if(key)this.p.hits.add(key);
      if(ev.amount>0)this.respond('hit',ev,ev.pos,ev.targetId);
      this.send('hit',key,ev.targetId);
    }else if(ev.type==='dodged')this.send('blocked',key,ev.targetId);
    else if(ev.type==='abilityPulse')this.respond('pulse',ev,ev.pos);
    else if(ev.type==='projectileSpawn')this.respond('projectile',ev,ev.pos);
  }
  tick(){
    const {p}=this,mask=p.e.intent.held??0;
    if(mask!==this.held){
      for(const [i,slot] of EQUIPPED_SLOTS.entries())if(p.live&&((mask^this.held)&1<<i))
        this.send(mask&1<<i?'pressed':'released',p.e.loadout[slot]);
      this.held=mask;
    }
    if(p.live&&this.resource!==p.e.resource){
      const old=this.resource;this.resource=p.e.resource;this.send('resource',undefined,p.e.id,old,this.resource);
    }
    if(p.live&&this.targetAlive&&!p.target)this.send('targetDied',undefined,p.a.targetId??undefined);
    this.targetAlive=!!p.target;
    for(const [name,item] of [...this.timers])if(p.live&&this.timers.get(name)===item&&item.at<=p.w.time+1e-9){
      this.timers.delete(name);this.send('timer',name);
    }
  }
}
