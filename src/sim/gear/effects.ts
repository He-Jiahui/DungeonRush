import type {Entity,EffectDef,School,StatMod,StatusInstance,Vec2} from '../../core/types';
import {getStatus} from '../../core/registry';
import type {World} from '../world';
import {GearClocks} from '../gearRules';
export const dist=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);
export const isGearId=(id?:string)=>!!id&&(id.startsWith('sp.')||id.endsWith('.set')||id.startsWith('st.gear.'));
export interface Trigger {kind:string;target?:Entity;ability?:string;status?:string;primer?:string;amount?:number;overheal?:number;stacks?:number;direct?:boolean;single?:boolean;tankbuster?:boolean;of?:string;cast?:number}
export interface Wearer {zenithFirstTarget?:number;clocks:GearClocks; moving:number;still:number;combat:boolean;lastFull:boolean;castId:string;gauge:number;spent:number;origin:Vec2;lastHit:Map<number,number>;counts:Map<string,number>}
export class GearEffect {
 constructor(readonly w:World,readonly e:Entity,readonly r:Wearer,readonly event:Trigger,readonly id:string,readonly f:number){}
 get t(){return this.event.target;}get allies(){return this.w.party().filter(a=>a.alive);}get enemies(){return this.w.enemiesOf(this.e).filter(t=>t.alive);}
 near(radius:number,pos=this.e.pos){return this.allies.filter(a=>dist(a.pos,pos)<=radius);}
 around(radius:number,pos=this.e.pos){return this.enemies.filter(t=>dist(t.pos,pos)<=radius);}
 low(radius=Infinity,pos=this.e.pos,other=false){return this.near(radius,pos).filter(a=>!other||a!==this.e).sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp||a.id-b.id)[0];}
 stat(t:Entity|undefined,duration:number,mods:StatMod[]=[]){if(!t?.alive)return;const status=this.w.applyStatus(t,this.id,{srcId:this.e.id,duration});if(!status)return;
  status.gearSource=this.id.endsWith('.set')?'set':'special';status.gearMods=mods;this.w.recomputeStats(t);return status;}
 heal(t:Entity|undefined,amount:number,hot=false){if(t&&amount>0)this.w.healInternal(this.e,t,amount,{abilityId:this.id,canCrit:false,hot});}
 hp(t:Entity|undefined,frac:number){if(t)this.heal(t,t.stats.maxHp*frac*this.f);}
 power(kind:'heal'|School='physical'){return this.e.stats.power+(this.e.stats[kind==='heal'?'healAtk':kind==='physical'?'physAtk':'magAtk']??0);}
 hit(t:Entity|undefined,amount:number,school:School='physical',dot=false){if(t?.alive&&amount>0)this.w.damageInternal(this.e,t,amount,{abilityId:this.id,canCrit:false,proc:true,school,dot});}
 shield(t:Entity|undefined,amount:number,sec:number){if(!t?.alive)return;const max=t.stats.maxHp;const adjusted=amount*(1+(this.e.stats.shieldcraft??0))*(1+(t.stats.rally??0)/3000);const given=this.w.gear.shieldBudget(t).shieldFraction(this.w.time,adjusted/max)*max;if(given>0)this.w.addShield(t,given*amount/adjusted,sec,this.e.id,this.id);}
 resource(n:number,t=this.e){t.resource=Math.min(t.stats.maxResource,Math.max(0,t.resource+n));}
 refund(slot:string,pct:number){const a=this.e.abilities.find(a=>a.def.id===slot);if(!a||a.cooldownLeft<=0)return;const cap=this.w.gear.refundShare(this.e,a.def.id,pct);a.cooldownLeft=Math.max(.000001,a.cooldownLeft-a.def.cooldown*cap);}
 primer(t:Entity|undefined,kind:string){if(!t)return;const id=({shock:'st.shocked',ignite:'st.ignited',sunder:'st.sundered',chill:'st.chilled',mark:'st.marked'} as Record<string,string>)[kind];if(id)this.w.applyStatus(t,id,{srcId:this.e.id});}
 cc(t:Entity|undefined,type:'root'|'silence'|'slow',sec:number){if(t)this.w.applyStatus(t,'st.gear.'+type,{srcId:this.e.id,duration:sec});}
 cleanse(t:Entity|undefined,n=1,filter=(s:StatusInstance)=>!!getStatus(s.id).dispellable){if(t)for(const s of t.statuses.filter(s=>getStatus(s.id).kind==='debuff'&&filter(s)).slice(0,n))this.w.removeStatus(t,s.id);}
 timed(t:Entity|undefined,sec:number,each:(t:Entity)=>void){if(!t)return;const s=this.stat(t,sec);if(!s)return;const start=this.w.time;const key=this.id+':start';t.custom[key]=start;
  for(let i=1;i<=sec;i++)this.w.schedule(i,()=>{if(t.alive&&t.custom[key]===start&&t.statuses.includes(s))this.w.gear.proc(()=>each(t));});}
 zone(pos:Vec2,radius:number,sec:number,effects:EffectDef[],friendly=false,interval=1,trap=false){this.w.spawnZone({ownerId:this.e.id,team:this.e.team,pos:{...pos},yaw:this.e.yaw,school:friendly?'holy':'physical',abilityId:this.id,def:{type:'zone',at:'aim',shape:{kind:'circle',radius},duration:sec,interval,visual:friendly?'holy_ground':trap?'snare_cask':'rune',affects:friendly?'allies':'enemies',trap,onTick:effects}});}
 dr(t:Entity,duration:number,fraction:number){this.stat(t,duration,[{stat:'damageTakenMult',mul:1-Math.min(.20,Math.max(0,fraction))}]);}
 slowZone(pos:Vec2){this.zone(pos,3,2,[{type:'status',shape:{kind:'target'},status:'st.gear.slow',duration:.65}],false,.5);}
}
