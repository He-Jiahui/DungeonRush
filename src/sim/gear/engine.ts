import type {AbilityDef,Entity,SimEvent,StatMod,DamageOpts,StatusDef} from '../../core/types';
import {getStatus} from '../../core/registry';
import {SETS,SPECIALS} from '../../data/gear/powers';
import {transformTriggers} from '../../data/gear/build';
import type {World} from '../world';
import {GearClocks} from '../gearRules';
import {GearEffect,dist,isGearId,type Trigger,type Wearer} from './effects';
import {triggerSpecial} from './specials';
import {crown} from './crowns';
const specials=new Map(SPECIALS.map(p=>[p.id,p])),sets=new Map(SETS.map(p=>[p.id,p]));
export const factor=(e:Entity|undefined|null,slug:string)=>e?.gearBuild?.specials.find(s=>s.id.endsWith('.'+slug))?.factor??0;
const finisher=(e:Entity,id?:string)=>!!id&&e.abilities.some(a=>a.def.comboNext===id)&&!e.abilities.find(a=>a.def.id===id)?.def.comboNext;
export class GearEngine {
 private wearers=new Map<Entity,Wearer>();private shields=new Map<number,GearClocks>();private room=0;private casting=0;
 private refunds=new Map<string,number>();private nextPulse=0;
 constructor(readonly w:World){}
 get active(){return this.wearers.size>0;}
 get proccing(){return this.casting>0;}
 proc<T>(fn:()=>T){this.casting++;try{return fn();}finally{this.casting--;}}
 attach(e:Entity){if(e.gearBuild)this.wearers.set(e,{clocks:new GearClocks(),moving:0,still:0,combat:false,lastFull:e.resource>=e.stats.maxResource,castId:'',gauge:0,spent:0,origin:{...e.pos},counts:new Map(),lastHit:new Map()});}
 shieldBudget(t:Entity){let c=this.shields.get(t.id);if(!c)this.shields.set(t.id,c=new GearClocks());return c;}
 refundShare(e:Entity,id:string,n:number){const key=e.id+':'+id,used=this.refunds.get(key)??0,v=Math.min(n,Math.max(0,.5-used));this.refunds.set(key,v+used);return v;}
 beforeCast(e:Entity,def:AbilityDef){const r=this.wearers.get(e);if(!r)return;r.zenithFirstTarget=undefined;r.castId=def.id;r.origin={...e.pos};r.spent=def.id==='rog.settle'?Math.floor(e.resource/20)*20:def.cost??0;r.gauge=Math.max(0,...e.statuses.filter(s=>['st.dps.momentum','st.mage.heat','st.priest.verses','st.snare.steady'].includes(s.id)).map(s=>s.stacks));
 e.custom.gearCastSeq=Number(e.custom.gearCastSeq??0)+1;e.custom.gearDetonations=0;this.refunds.delete(e.id+':'+def.id);
 if(r.spent)this.signal(e,{kind:'onSpend',ability:def.id,amount:r.spent});}
 signal(e:Entity|undefined|null,v:Trigger){if(!e||this.proccing||isGearId(v.ability))return;const r=this.wearers.get(e),b=e.gearBuild;if(!r||!b||!e.alive)return;
 // The first victim starts the Crown ICD; other victims of that same Lance
 // may upgrade its pending bonus without refreshing its duration or ICD.
 if(v.kind==='onDetonate'&&v.ability==='heal.sl.zenith'&&v.target&&r.zenithFirstTarget!==undefined&&v.target.id!==r.zenithFirstTarget)e.custom.gearZenithTargets=2;
 const fire=(id:string,f:number,icd:number,body:(c:GearEffect)=>boolean,key=id)=>{
   const c=new GearEffect(this.w,e,r,v,id,f);if(r.clocks.tryFire(key,this.w.time,icd,()=>this.proc(()=>body(c)))){r.counts.set(id,(r.counts.get(id)??0)+1);this.proc(()=>{if(!e.statuses.some(s=>s.id===id))c.stat(e,.6);});}
 };
 const set=b.set&&sets.get(b.set);if(v.of!=='action'&&set&&b.crown&&set.bonus6.crown.trigger?.kind===v.kind)fire(set.id,b.crown,set.bonus6.crown.icd??.5,crown);
 for(const s of b.specials){const d=specials.get(s.id)!;if(d.roles&&!d.roles.includes(e.role!))continue;const kind=d.trigger?.kind??transformTriggers[d.id];if(kind!==v.kind)continue;
 if(kind==='onTaunt' && (d.id==='sp.absorb.crowded-shield')!==(v.of==='action'))continue;
 const filter=d.trigger?.filter;if(filter && ((typeof filter.min==='number'&&(v.amount??0)<filter.min)||(filter.direct&&!v.direct)||(filter.within&&v.target&&dist(e.pos,v.target.pos)>4)||(filter.orTankbuster&&!v.tankbuster&&(v.amount??0)<e.stats.maxHp*.2)||(filter.of==='damage'&&v.of!=='damage')||(filter.of==='room'&&v.of!=='room')))continue;
 if(d.id.endsWith('thread-through')&&!v.single)continue;
 fire(s.id,s.factor,s.icd,c=>(!d.trigger?.chance||this.w.rng.chance(d.trigger.chance))&&triggerSpecial(c,d),s.id+(s.id.endsWith('spare-coat')?':'+v.target?.id:''));}
 }
 counts(e:Entity){return this.wearers.get(e)?.counts??new Map<string,number>();}
 hit(src:Entity|null,t:Entity,amount:number,before:number,opts:DamageOpts,crit:boolean){if(!this.active||this.proccing||opts.proc||isGearId(opts.abilityId)||isGearId(opts.statusId))return;const r=src&&this.wearers.get(src),ability=opts.abilityId,ctx={target:t,ability,amount,direct:opts.direct,single:opts.single};if(r&&src){r.lastHit.set(t.id,this.w.time);
 if(opts.dot)this.signal(src,{...ctx,kind:'onDotTick',status:opts.statusId});else{if(crit)this.signal(src,{...ctx,kind:'onCrit',of:'damage'});if(ability===src.loadout.heavy)this.signal(src,{...ctx,kind:'onHeavy'});if(finisher(src,ability)&&src.specId!=='priest.vigilkeeper'&&src.specId!=='paladin.sanctum')this.signal(src,{...ctx,kind:'onFinisher',amount:src.abilities.find(a=>a.def.id===ability)?.def.gain??0});
 if(finisher(src,ability)&&this.w.hasStatus(src,'sp.threat.open-door')){this.proc(()=>this.w.applyStatus(t,'st.sundered',{srcId:src.id}));this.w.removeStatus(src,'sp.threat.open-door');}
 if(opts.single&&this.w.hasStatus(src,'sp.offense.spent-coin')){this.w.removeStatus(src,'sp.offense.spent-coin');const c=new GearEffect(this.w,src,r,{...ctx,kind:'onHit'},'sp.offense.spent-coin',factor(src,'spent-coin'));this.proc(()=>{for(const a of c.around(3,t.pos).filter(a=>a!==t).slice(0,4))c.hit(a,amount*.4*c.f);});}
 }}
 this.signal(t,{kind:'onDamaged',ability,target:src??undefined,amount,direct:opts.direct,tankbuster:src?.abilities.find(a=>a.def.id===ability)?.def.tags?.includes('tankbuster')});
 if(before>=.35*t.stats.maxHp&&t.hp<.35*t.stats.maxHp){this.signal(t,{kind:'onSelfLow',target:t});for(const a of this.wearers.keys())if(a.team===t.team&&a!==t)this.signal(a,{kind:'onAllyLow',target:t});}
 }
 killed(target:Entity){if(!this.active||target.tier==='minion')return;for(const [e,r]of this.wearers)if((r.lastHit.get(target.id)??-Infinity)>=this.w.time-3)this.signal(e,{kind:'onKill',target});}
 sim(ev:SimEvent){if(!this.active||this.proccing)return;const get=(id:number|null)=>id===null?undefined:this.w.getEntity(id);
 switch(ev.type){
 case 'abilityRelease':{const e=get(ev.id);if(!e)return;if(ev.abilityId===e.loadout.ult)this.signal(e,{kind:'onUltimate',ability:ev.abilityId});break;}
 case 'taunt':this.signal(get(ev.byId),{kind:'onTaunt',target:get(ev.id)});break;
 case 'interrupted':{const e=get(ev.byId);if(e)e.custom.gearInterrupted=e.custom.gearCastSeq;this.signal(e,{kind:'onInterrupt',target:get(ev.id)});break;}
 case 'dodged':this.signal(get(ev.targetId),{kind:'onAvoid',target:get(ev.srcId)});break;
 case 'revive':this.signal(get(ev.byId),{kind:'x.onRevive',target:get(ev.id)});break;
 case 'staggered':{const t=get(ev.id);if(t&&['boss','elite','miniboss'].includes(t.tier??''))for(const e of this.wearers.keys())if(dist(e.pos,t.pos)<=20)this.signal(e,{kind:'onBreak',target:t});break;}
 case 'bossPhase':for(const e of this.wearers.keys())this.signal(e,{kind:'onPhase'});break;
 case 'roomEnter':this.room++;break;
 case 'roomCleared':case 'waveCleared':for(const e of this.wearers.keys())this.signal(e,{kind:'x.onRoomClear',of:ev.type==='roomCleared'?'room':'wave'});break;
 case 'statusApplied':{if(isGearId(ev.statusId))return;const d=getStatus(ev.statusId),e=get(ev.srcId),t=get(ev.id);if(d.primer)this.signal(e,{kind:'onPrimer',status:ev.statusId,target:t,primer:d.primer});if(d.stun||d.root||d.silence)this.signal(e,{kind:'onCcDealt',target:t,status:ev.statusId});break;}
 }}
 preventDeath(e:Entity){const r=this.wearers.get(e);if(!r)return false;return r.clocks.tryFire('sp.defense.not-yet',this.w.time,120,()=>{if(this.usedRoom(e,'not-yet'))return false;const c=new GearEffect(this.w,e,r,{kind:'lethal'},'sp.defense.not-yet',factor(e,'not-yet'));this.proc(()=>c.shield(e,e.stats.maxHp*.20*c.f,4));return true;});}
 usedRoom(e:Entity,id:string){const key='gearRoom:'+id;if(e.custom[key]===this.room)return true;e.custom[key]=this.room;return false;}
 tick(dt:number){if(!this.active)return;const combat=this.w.hostiles().some(a=>a.alive&&a.inCombat);const pulse=this.w.time>=this.nextPulse;if(pulse)this.nextPulse=this.w.time+.2;
 for(const [e,r]of this.wearers){if(!e.alive)continue;const moving=Math.hypot(e.vel.x,e.vel.z)>.06;r.moving=moving?r.moving+dt:0;r.still=moving?0:r.still+dt;
 if(combat&&!r.combat){this.signal(e,{kind:'onCombatStart'});this.w.removeStatus(e,'sp.mobility.next-door');e.custom.gearCombatAt=this.w.time;}r.combat=combat;
 const full=e.resource>=e.stats.maxResource;if(full&&!r.lastFull)this.signal(e,{kind:'onGain'});r.lastFull=full;
 if(pulse){if(combat){for(const s of e.gearBuild!.specials){const d=specials.get(s.id)!;if(d.trigger?.kind==='everyN'&&this.w.time-Number(e.custom.gearCombatAt??this.w.time)>=s.icd)this.signal(e,{kind:'everyN'});}}this.auras(e,r);}
 }}
 private auras(e:Entity,r:Wearer){for(const s of e.gearBuild!.specials){const d=specials.get(s.id)!;if(d.roles&&!d.roles.includes(e.role!))continue;
 const c=new GearEffect(this.w,e,r,{kind:'aura'},s.id,s.factor),f=s.factor,slug=s.id.split('.')[2];let mods:StatMod[]=[],range=0;
 switch(slug){case 'common-cause':range=10;mods=[{stat:'bearing',add:180*f}];break;case 'good-company':range=10;mods=[{stat:'resolve',add:(e.baseStats.resolve??0)*.12*f}];break;
 case 'campfire':if(r.still<2)continue;range=6;mods=[{stat:'resourceRegen',mul:1+.12*f}];break;
 case 'home-ground':if(!this.w.zones.some(z=>z.ownerId===e.id&&!isGearId(z.abilityId)&&dist(z.shape.pos,e.pos)<=(z.shape.radius??0)))continue;mods=[{stat:'damageDealtMult',mul:1+.06*f},{stat:'healPower',mul:1+.06*f}];break;
 case 'full-measure':if(e.resource<=e.stats.maxResource*.8)continue;mods=[{stat:'damageDealtMult',mul:1+specials.get(s.id)!.magnitude.base/100*f}];break;
 case 'whole-cloth':if(!e.gearBuild!.pure)continue;mods=[{stat:'damageDealtMult',mul:1+.06*f},{stat:'healPower',mul:1+.06*f},{stat:'attunement',add:120*f}];break;
 case 'rooted-oak':if(r.still<2)continue;mods=[{stat:'damageTakenMult',mul:1-0.07*f},{stat:'poise',mul:1+.25*f}];break;
 case 'back-to-the-wall':if(c.near(8).some(a=>a!==e))continue;mods=[{stat:'damageTakenMult',mul:1-.08*f}];break;
 case 'moving-target':if(r.moving<2)continue;mods=[{stat:'sidestep',add:.05*f}];break;default:continue;}
 for(const a of range?c.near(range):[e]){if(slug==='good-company'&&a===e)continue;const active=this.w.getStatus(a,s.id);if(active&&active.srcId===e.id&&active.gearMods){active.timeLeft=.35;continue;}this.proc(()=>c.stat(a,.35,mods));}
 }}
}
