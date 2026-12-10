import { delivers,when } from './skills';
import type {AbilityDef,ClassDef,EffectDef,HudRoleTag,Shape,SpecDef,StatusDef,CustomEffectFn} from '../../core/types';
import {heritageSpec} from '../../core/specs';
const target:Shape={kind:'target'};
const ring=(radius:number):Shape=>({kind:'circle',radius});
const cone=(range:number):Shape=>({kind:'cone',range,arcDeg:110});
const line=(length:number,width:number):Shape=>({kind:'line',length,width});
const hurt=(power:number,shape:Shape=target,extra:Partial<Extract<EffectDef,{type:'damage'}>>={}):EffectDef=>({type:'damage',shape,amount:{power},...extra});
const apply=(status:string,shape:Shape=target,duration?:number):EffectDef=>({type:'status',shape,status,duration});
const self=(status:string):EffectDef=>({type:'status',affects:'self',status});
const taunt=(duration:number,shape:Shape=target):EffectDef=>({type:'taunt',duration,shape});
const jump=(distance:number,onArrive:EffectDef[],direction:'aim'|'toTarget'='toTarget'):EffectDef=>({type:'dash',distance,direction,duration:.24,through:true,onArrive});
const crack=apply('st.sundered');
const combo=(power:number,refund=0,shape:Shape=target):EffectDef=>({type:'detonate',shape,refund,bonus:[hurt(power)]});
const guard={cancelsRecovery:true,cancelsWindup:true,charges:2,tags:['dodge']};
const effect=(id:string):EffectDef=>({type:'custom',id:'tank.'+id});
export const holdStatuses:StatusDef[]=[
 {id:'st.tank.anchor',name:'Anchored',description:'Resist knockback and retaliate against attackers with a slow.',kind:'buff',duration:6,knockbackImmune:true,mods:[{stat:'damageTakenMult',mul:.75},{stat:'poise',add:200}],onStruck:[apply('st.tank.drag')]},
 {id:'st.tank.drag',name:'Dragging Steps',description:'Move more slowly.',kind:'debuff',duration:3,slow:.2,dispellable:true},
 {id:'st.tank.wake',name:'Stonebound',description:'Move more slowly after the ground breaks.',kind:'debuff',duration:3,slow:.4,dispellable:true},
 {id:'st.tank.mate',name:'Linked Shields',description:'Transfer part of incoming damage to the protecting Holdfast.',kind:'buff',duration:6,redirect:{pct:.3}},
 {id:'st.tank.line',name:'Shield Line Cover',description:'Take less damage inside the shield line.',kind:'buff',duration:.55,mods:[{stat:'damageTakenMult',mul:.7}]},
 {id:'st.tank.hill',name:'Hillfall Force',description:'Basic attacks deal extra damage.',kind:'buff',duration:6,castModifier:{tag:'basic',potency:1.3}},
 {id:'st.tank.heave',name:'Heaved',description:'Unable to act.',kind:'debuff',duration:1,stun:true,dispellable:true},
 {id:'st.tank.cry',name:'Shaken Voice',description:'Deal less damage [×].',kind:'debuff',duration:5,mods:[{stat:'damageDealtMult',mul:.9}]},
 {id:'st.tank.rally',name:'Rallied',description:'Deal more damage after a rallying blow [×].',kind:'buff',duration:4,mods:[{stat:'damageDealtMult',mul:1.05}]},
 {id:'st.tank.fast',name:'Holding Fast',description:'Resist damage and knockback.',kind:'buff',duration:8,knockbackImmune:true,mods:[{stat:'damageTakenMult',mul:.65}]},
 {id:'st.tank.set',name:'Set Shield',description:'Brace against damage and knockback.',kind:'buff',duration:1,knockbackImmune:true,mods:[{stat:'damageTakenMult',mul:.4}]},
 {id:'st.tank.standard',name:'Under the Standard',description:'Deal more damage and take less beside the banner [×].',kind:'buff',duration:.55,mods:[{stat:'damageDealtMult',mul:1.08},{stat:'damageTakenMult',mul:.9}]},
 {id:'st.tank.called',name:'Called Target',description:'Takes more damage from attacks.',kind:'debuff',duration:6,mods:[{stat:'damageTakenMult',mul:1.08}]},
 {id:'st.tank.breath',name:'Catching Breath',description:'Recover health over time.',kind:'buff',duration:6,hot:{interval:1,amount:{targetMaxHpPct:.01}}},
];
function skill(id:string,name:string,description:string,hudTags:HudRoleTag[], targeting:AbilityDef['targeting'],range:number,cooldown:number,energy:number,effects:EffectDef[],over:Partial<AbilityDef>={}):AbilityDef {
 return {id:'tank.'+id,name,description,hudTags,targeting,range,cooldown,cost:Math.max(0,-energy),gain:Math.max(0,energy),effects,castTime:0,recovery:.25,school:'physical',tags:['melee'],feel:'medium',icon:'⚒',vfx:{release:'slam',impact:'spark',anim:'slam'},...over};
}
function blows(prefix:string,names:string[],values:number[],gains:number[],finish:EffectDef[]){return names.map((n,i)=>skill(prefix+(i+1),n,`Strike a cone for ${values[i]}% power and gain ${gains[i]} Grit.`,['aoe_damage',...(prefix==='wc.strike'&&i===2?['empower' as const]:[])],'direction',3.4,0,gains[i],[hurt(values[i]/100,cone(3.4),{onHit:i===2?finish:undefined})],{tags:['basic','melee'],castTime:.12,recovery:.3,comboNext:i<2?'tank.'+prefix+(i+2):undefined,comboWindow:.9}));}
export const holdSkills:AbilityDef[]=[
 ...blows('br.arc',['Maul Arc','Back Arc','Felling Arc'],[22,24,46],[8,8,14],[crack]),
 ...blows('wc.strike',['Standard Strike','Haft Sweep','Rallying Blow'],[12,14,22],[6,6,12],[apply('st.tank.rally',ring(8))]),
 skill('br.split','Splitblow','Charge a line strike and detonate primers.',['aoe_damage'],'direction',5,7,-25,[hurt(1.5,line(5,2),{onHit:[combo(1.1,12)]})],{castTime:.5}),
 skill('br.ult','Hillfall','Leap into the pack, Crack enemies and strengthen your basic attacks.',['mobility','aoe_damage'],'ground',12,60,0,[{type:'dash',direction:'toAimPoint',distance:12,duration:.24,arcHeight:1.25,through:true,onArrive:[
   hurt(2.6,ring(5),{impactField:'blast',onHit:[crack]}),self('st.tank.hill')]}],{castTime:.4,tags:['ultimate'],vfx:{release:'slam',impact:'spark',anim:'slam',sig:{flags:['ult']}}}),
 skill('br.shoulder','Shoulder Through','Dash through enemies and stagger those in your path.',['mobility'],'direction',5,6,0,[hurt(.01,line(5,1.5),{stagger:12}),{type:'dash',direction:'aim',distance:5,duration:.2,through:true,iframes:true}],guard),
 skill('wc.check','Haft Check','Check a cone of enemies, interrupting and taunting each one.',['interrupt','group_taunt'],'direction',3.5,8,10,[hurt(.45,cone(3.5)),{type:'interrupt',shape:cone(3.5),lockout:3},taunt(3,cone(3.5))]),
 skill('wc.ult','Hold Fast!','Protect allies against damage and knockback, taunt enemies, and fill Grit.',['group_damage_reduction','group_taunt'],'none',12,75,100,[apply('st.tank.fast',ring(12)),taunt(4,ring(12))],{tags:['ultimate','defensive']}),
 skill('wc.set','Shield Set','Stand fast. Reduce incoming damage and resist knockback.',['damage_reduction'],'none',0,7,0,[self('st.tank.set')],guard),
 skill('bw.anchor','Anchor Stance','Brace in place, gain poise and slow enemies that strike you.',['damage_reduction'],'none',0,20,-20,[self('st.tank.anchor')]),
 skill('bw.chain','Hauling Chain','Hook an enemy, drag it to you and taunt it.',['taunt','crowd_control','single_damage'],'enemy',16,10,8,[hurt(.3),{type:'displace',shape:target,mode:'pull',distance:16},taunt(4)]),
 skill('bw.mate','Shieldmate','Shield an ally and take part of their incoming damage.',['damage_reduction','shield'],'ally',12,14,-15,[apply('st.tank.mate'),{type:'shield',shape:target,duration:6,amount:{casterMaxHpPct:.06}}]),
 skill('bw.line','Shield Line','Raise a line ahead that reduces damage to allies standing inside.',['group_damage_reduction'],'direction',6,22,-25,[{type:'zone',at:'self',shape:line(6,3),duration:5,interval:.5,onTick:[apply('st.tank.line')]}],{castTime:.3}),
 skill('bw.wake','Stonewake','Stomp, Crack and slow nearby enemies with increased threat.',['aoe_damage','crowd_control'],'none',6,12,0,[hurt(.6,ring(6),{threatMult:3,onHit:[crack,apply('st.tank.wake')]})],{castTime:.5}),
 skill('br.heave','Heave','Stagger elites or stun lesser foes and Crack their armor.',['aoe_damage','crowd_control'],'direction',3.5,9,-15,[hurt(.7,cone(3.5),{onHit:[crack,when('target',{kind:'tier',tiers:['normal']},[{type:'status',status:'st.tank.heave',shape:target,baseSnapshot:true}],
   [{type:'poiseStrike',damage:1,stagger:45,canCrit:false,sourceOnly:true}])]})]),
 skill('br.mill','Millwheel','Spin through nearby enemies while moving.',['aoe_damage'],'none',4,14,-30,[],{channel:{duration:2,interval:.4},channelEffects:[hurt(.35,ring(4))],moveMult:.7}),
 skill('br.cry','Stagger Cry','Interrupt a cone and weaken the damage of enemies hit.',['interrupt','aoe_damage'],'direction',6,12,15,[hurt(.3,cone(6),{onHit:[{type:'interrupt',shape:target,lockout:3},apply('st.tank.cry')]})]),
 skill('br.grudge','Grudge Mark','Mark the target and Crack its armor.',['single_damage'],'enemy',14,16,15,[hurt(.2),apply('st.marked',target,8),apply('st.sundered',target,8)]),
 skill('br.vault','Ram Vault','Leap onto an enemy, strike nearby foes and detonate their primers.',['mobility','aoe_damage'],'enemy',9,11,-10,[jump(9,[hurt(.6,ring(3),{onHit:[combo(.7)]})])]),
 skill('wc.standard','Plant Standard','A banner strengthens nearby allies, reduces incoming damage and builds threat.',['summon','group_damage_reduction','empower'],'ground',10,20,-25,[{type:'zone',at:'aim',shape:ring(7),duration:10,interval:.5,supportPulse:true,onTick:[apply('st.tank.standard'),{type:'raiseThreat',shape:ring(7),amount:10}]}]),
 skill('wc.call','Call the Target','Taunt and Mark a target, increasing the damage it takes.',['taunt','empower'],'enemy',20,10,10,[taunt(4),apply('st.marked'),apply('st.tank.called')]),
 skill('wc.breather','Breather Call','Restore health to nearby allies now and over time.',['group_heal'],'none',10,24,-30,[{type:'heal',shape:ring(10),amount:{targetMaxHpPct:.06}},apply('st.tank.breath',ring(10))]),
 skill('wc.wedge','Wedge Advance','Advance behind the shield, shoving and taunting enemies in your path.',['mobility','group_taunt','crowd_control','aoe_damage'],'direction',7,12,-15,[hurt(.4,line(7,2.4),{knockback:2,onHit:[taunt(3)]}),jump(7,[],'aim')]),
 skill('wc.cover','Cover Them','Dash to an ally, shield both of you and taunt the enemies attacking them.',['mobility','shield','taunt'],'ally',14,15,0,[jump(14,[{type:'selectParty',select:{kind:'casterAndTarget'},effects:[
   {type:'shield',shape:target,amount:{casterMaxHpPct:.07},fixedAmount:true,duration:5}]},
   {type:'selectEnemies',select:{kind:'attackingTarget'},effects:[taunt(3)]}])]),
];
export const holdEffects:Record<string,CustomEffectFn>={
 'tank.hillfall':(w,c)=>{const dx=c.aimPoint.x-c.caster.pos.x,dz=c.aimPoint.z-c.caster.pos.z;w.applyEffects(c.caster,[jump(Math.min(12,Math.hypot(dx,dz)),[hurt(2.6,ring(5),{onHit:[crack]}),self('st.tank.hill')],'aim')],{...c,yaw:Math.atan2(dx,dz)});},
 'tank.heave':delivers({controlStatus:(_,t)=>t.tier==='normal'?'st.tank.heave':undefined},(w,c)=>{if(!c.target)return;if(c.target.tier==='normal')w.applyStatus(c.target,'st.tank.heave',{srcId:c.caster.id});else w.dealDamage(c.caster.id,c.target,1,{stagger:45,canCrit:false});}),
 'tank.bannerThreat':(w,c)=>{for(const e of w.queryShape({kind:'circle',radius:7,pos:c.origin,yaw:0},e=>e.team!==c.caster.team))w.addThreat(e,c.caster.id,10);},
 'tank.cover':(w,c)=>{if(!c.target)return;for(const a of new Set([c.target,c.caster]))w.addShield(a,c.caster.stats.maxHp*.07,5,c.caster.id);for(const e of w.hostiles())if(e.targetId===c.target.id)w.applyEffects(c.caster,[taunt(3)],{target:e});},
};
export function holdSpecs(c:ClassDef):SpecDef[]{const h=heritageSpec(c);const pool=(prefix:string)=>holdSkills.filter(a=>a.id.startsWith(prefix)).slice(-5).map(a=>a.id);
 return [{...h,pool:[...h.pool,...pool('tank.bw.')],defaultLoadout:[...h.defaultLoadout,'tank.bw.chain']},
 {...h,index:1,id:'tank.breaker',role:'dps',name:'Breaker',tagline:'Break armor with a two-handed maul.',description:'Build Grit with sweeping blows and spend it on a charged detonation.',kit:{basic:'tank.br.arc1',heavy:'tank.br.split',ult:'tank.br.ult',dodge:'tank.br.shoulder'},pool:pool('tank.br.'),defaultLoadout:['tank.br.heave','tank.br.cry','tank.br.vault','tank.br.grudge'],resourceStart:'empty',baseStats:{...c.baseStats,maxHp:1050,power:90,armor:.14,threatMult:1,poise:160,resourceRegen:0},visual:{weapon:'hammer'},ai:'player-only'},
 {...h,index:2,id:'tank.warcaller',name:'Warcaller',tagline:'Rally the party around your standard.',description:'Call targets and plant a banner to protect the party.',kit:{basic:'tank.wc.strike1',heavy:'tank.wc.check',ult:'tank.wc.ult',dodge:'tank.wc.set'},pool:pool('tank.wc.'),defaultLoadout:['tank.wc.call','tank.wc.standard','tank.wc.breather','tank.wc.wedge'],resourceStart:'empty',baseStats:{...c.baseStats,maxHp:1550,power:90,armor:.27,threatMult:4,poise:220,resourceRegen:2},visual:{extras:['banner']},ai:'player-only'}];}
