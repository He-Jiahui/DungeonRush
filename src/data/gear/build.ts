import type {AbilityDef,EffectDef,Item,Role,SpecDef,StatKey,StatMod} from '../../core/types';
import {getStatus} from '../../core/registry';
import {isAdvanced,isAttribute} from './attributes';
import {wornPowers,forgeScale,hookBudget,type GearHandler} from '../../sim/gearRules';
import {SPECIALS} from './powers';
export interface PowerBuild{set?:string;bind?:boolean;crown?:number;pure:boolean;specials:{id:string;factor:number;icd:number}[]}
export function powerBuild(items:Item[],spec:SpecDef,ids:readonly string[]=spec.defaultLoadout):PowerBuild|undefined{
 const w=wornPowers(items,spec.id);if(!w.n&&!w.specials.length)return;
 const hs=w.specials.flatMap(s=>{const kind=s.def.trigger?.kind??transformTriggers[s.def.id];return kind?[{id:s.def.id,kind,source:'special' as const,level:s.item.ilvl,slot:s.item.slot}]:[]});
 const denied=new Set(hookBudget(hs).inactive.map(h=>h.id));return {set:w.attune?w.set!.id:undefined,bind:!!w.bind,crown:w.crown?forgeScale(w.crown.level):undefined,pure:ids.every(id=>spec.pool.includes(id)),specials:w.specials.filter(s=>!denied.has(s.def.id)).map(s=>({id:s.def.id,factor:s.factor,icd:s.icd}))};
}
export const transformTriggers:Record<string,string>={
 'sp.party.door-left-ajar':'onDodge','sp.party.open-table':'onFinisher','sp.heal.thread-through':'onHeal','sp.heal.clean-hands':'x.onCleanse','sp.heal.warm-bread':'onSiphon','sp.hot.last-spoonful':'onHotEnd','sp.absorb.sugar-glass':'onShieldExpired','sp.mobility.back-foot':'onDodge','sp.threat.rude-word':'onHeavy','sp.threat.quiet-exit':'onDodge','sp.anticc.slipknot':'onDodge','sp.anticc.clean-heels':'onJump','sp.control.carried-spark':'onFinisher','sp.control.swallowed-word':'onInterrupt'};
export function grants(text:string,factor:number):StatMod[]{const m=/^grantAttr\((\w+), ([+−-]?[\d.]+)(%)?/.exec(text);if(!m||!isAttribute(m[1]))return [];return [{stat:m[1],add:Number(m[2].replace('−','-'))*factor*(m[3]?.length?.01:1)}];}
export function permanentMods(items:Item[],spec:SpecDef):StatMod[]{const w=wornPowers(items,spec.id), mods:StatMod[]=[];
 if(w.attune){const {extra,attunement}=w.attune;mods.push({stat:'attunement',add:attunement},{stat:extra.attr,add:extra.value*(isAdvanced(extra.attr)?.01:1)});}
 for(const {def,factor} of w.specials){if(def.roles&&!def.roles.includes(spec.role))continue;
  if(def.form==='fixed')for(const effect of def.effects)mods.push(...grants(effect,factor));
  switch(def.id){case 'sp.offense.thin-ice':mods.push({stat:'damageDealtMult',mul:1+.12*factor},{stat:'damageTakenMult',mul:1+.08*factor});break;
   case 'sp.threat.front-of-the-line':mods.push({stat:'maxHp',mul:1+.10*factor});break;
  }
 }return mods;}
const status=(id:string,stacks=1):EffectDef=>({type:'status',status:id,stacks});
function walk(list:EffectDef[],fn:(e:EffectDef)=>void){for(const e of list){fn(e);for(const key of ['onHit','onExpire','onTick','onArrive','bonus'] as const){const child=Reflect.get(e,key);if(Array.isArray(child))walk(child,fn);}}}
export function bindAbility(a:AbilityDef,b:PowerBuild){if(!b.bind||!b.set)return;const set=b.set;
 const fin=(id:string,fn:(e:EffectDef)=>void)=>{if(a.id===id)walk(a.effects,fn)};
 const length=(id:string,k:string,extra:number)=>fin(id,e=>{if(e.type==='status'&&e.status===k)e.duration=(e.duration??getStatus(k).duration)+extra;});
 const onHit=(id:string,extra:EffectDef)=>{if(a.id!==id)return;const shot=a.effects.find(e=>e.type==='projectile');const hit=shot?.onHit?.find(e=>e.type==='damage')??a.effects.find(e=>e.type==='damage');if(hit)(hit.onHit??=[]).push(extra);};
 const gain=(id:string,n:number)=>{if(a.id===id)a.gain=(a.gain??0)+n;};
 switch(set){
 case 'tank.bulwark.set':if(a.id==='tank.dodge')a.effects.push({type:'status',affects:'self',status:'st.gear.doorfast'});gain('tank.slam',6);break;
 case 'tank.breaker.set':length('tank.br.arc3','st.sundered',4);fin('tank.br.split',e=>{if('shape'in e&&e.shape?.kind==='line')e.shape.length*=1.4;});break;
 case 'tank.warcaller.set':fin('tank.wc.strike3',e=>{if(e.type==='status'&&e.status==='st.tank.rally'){e.duration=6;if(e.shape?.kind==='circle')e.shape.radius=10;}});break;
 case 'paladin.bastion.set':fin('pal.step',e=>{if(e.type==='status'&&e.status==='st.pal.guard')e.stacks=(e.stacks??1)+1;});break;
 case 'paladin.gavel.set':
   length('pal.gv.stroke3','st.marked',4);
   fin('pal.gv.sentence',e=>{if(e.type==='branch' && e.condition.kind==='healthBelow')e.condition.fraction=.35;});break;
 case 'paladin.sanctum.set':
   if(['pal.sc.mend1','pal.sc.mend2','pal.sc.mend3'].includes(a.id))walk(a.effects,e=>{
     if(e.type==='selectParty' && e.select.kind==='lowestHealth')e.select.range=13;
   });
   gain('pal.sc.mend3',3);break;
 case 'dps.gloamedge.set':fin('dps.cut3',e=>{if(e.type==='status')e.duration=(e.duration??getStatus(e.status).duration)*1.5;});break;
 case 'dps.stormtread.set':onHit('dps.st.arc3',{type:'status',affects:'self',status:'st.dps.momentum'});break;
 case 'dps.knifecaster.set':fin('dps.kc.recall',e=>{if(e.type==='selectEnemies')e.refund=20;});break;
 case 'rogue.cutthroat.set':length('rog.roll','st.rog.veil',2);gain('rog.jab3',5);break;
 case 'rogue.venomcraft.set':fin('rog.vc.septic',e=>{
   if(e.type==='withStacks')for(const child of e.effects)if(child.type==='spreadStatus')child.range=6;
 });break;
 case 'rogue.smokehand.set':fin('rog.sh.tap3',e=>{if(e.type==='status')e.duration=(e.duration??getStatus(e.status).duration)*1.5;});break;
 case 'mage.starscribe.set':onHit('mage.bolt3',{type:'custom',id:'gear.firstMark'});gain('mage.bolt3',4);break;
 case 'mage.emberquill.set':
   fin('mage.eq.stroke3',e=>{if(e.type==='gauge'&&e.status==='st.mage.heat')e.stacks=2;});
   fin('mage.eq.brand',e=>{if(e.type==='withStacks' && e.status==='st.mage.heat')e.effects.push({type:'status',affects:'self',status:e.status});});
   break;
 case 'mage.hoarfrost.set':fin('mage.hf.quill3',e=>{if(e.type==='status')e.duration=(e.duration??getStatus(e.status).duration)*1.5;});fin('mage.hf.shell',e=>{if(e.type==='shield'||e.type==='status'&&e.duration)e.duration=e.duration!*1.33;});break;
 case 'healer.dawnmender.set':gain('heal.lance',3);fin('heal.lance',e=>{if(e.type==='detonate')e.refund=(e.refund??0)+2;});break;
 case 'healer.prismward.set':fin('heal.pw.dart3',e=>{
   if(e.type==='selectParty')for(const child of e.effects)if(child.type==='shield'){
     child.amount.power=.6;
     child.duration=7;
   }
 });break;
 case 'healer.sunlancer.set':length('heal.sl.dart3','st.ignited',3);fin('heal.sl.zenith',e=>{if('shape'in e&&e.shape?.kind==='line')e.shape.width*=1.25;});break;
 case 'priest.vigilkeeper.set':fin('priest.psalm3',e=>{
   if(e.type==='custom' && e.id==='priest.mend_lowest')e.params={radius:15,power:.45};
   if(e.type==='selectParty' && e.select.kind==='lowestHealth' && e.select.extraTargetTag==='priest.twofold'){
     e.select.range=15;
     for(const heal of e.effects)if(heal.type==='heal')heal.amount.basePower=.45;
   }
 });break;
 case 'priest.votary.set':onHit('priest.vo.flick3',status('st.marked'));break;
 case 'priest.dirgecaller.set':
   if(a.id==='priest.dc.requiem')for(const e of a.channelEffects??[])if(e.type==='damageResponse' && e.response.kind==='drain')e.response.fraction=.4;
   onHit('priest.dc.note3',status('st.gear.undertone'));if(a.id==='priest.dc.note3')a.effects.push({type:'gauge',spec:'priest.dirgecaller',status:'st.priest.verses'});break;
 case 'ashbinder.fiendleash.set':gain('ash.flick3',4);onHit('ash.flick3',status('st.ignited'));break;
 case 'ashbinder.slowburn.set':fin('ash.sb.flick3',e=>{if(e.type==='status'&&e.status==='st.ash.smoulder')e.stacks=2;});break;
 case 'ashbinder.kilnburst.set':length('ash.kb.shot3','st.ignited',3);if(a.id==='ash.kb.crucible')a.range+=4;break;
 case 'snarewright.gripline.set':length('snare.shot3','st.marked',4);fin('snare.longdraw',e=>{if(e.type==='projectile')e.pierce=3;});break;
 case 'snarewright.wayfarer.set':fin('snare.wf.shot3',e=>{if(e.type==='status'&&e.status==='st.snare.toxin')e.stacks=2;});onHit('snare.wf.shot3',status('st.marked'));break;
 case 'galecarver.thunderhead.set':fin('gale.spark3',e=>{if(e.type==='damage')e.maxTargets=3;});length('gale.spark3','st.shocked',2);break;
 case 'galecarver.rainpost.set':gain('gale.rp.flick3',3);break;
 case 'galecarver.groundwire.set':gain('gale.gw.strike3',4);onHit('gale.gw.strike3',{type:'custom',id:'gear.secondShock'});break;
 }
}
