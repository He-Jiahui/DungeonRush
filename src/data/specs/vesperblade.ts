import type {AbilityDef,ClassDef,CustomEffectFn,EffectDef,Entity,SpecDef} from '../../core/types';
import {delivers,buff,builder,circle,damage,dash,debuff,detonate,dodge,heritageWithFourth,interrupt,line,script,self,specialization,status,target,zone} from './skills';
const ability=builder('dps','storm','⚡','slash_arc');
const mark=status('st.marked'),shock=status('st.shocked'),momentum=self('st.dps.momentum');
const arc={kind:'cone',range:3.4,arcDeg:110} as const;
export const bladeStatuses=[
 buff('st.dps.momentum','Gathered Momentum','Dash skills build momentum for Discharge.',6,{maxStacks:4}),
 buff('st.dps.glint','Glinting Guard','Avoid an attack and counter its source.',1,{invulnerable:true,onAvoid:[damage(120),shock]}),
 debuff('st.dps.openvein','Open Wound','A bleeding wound that can stack twice.',8,{maxStacks:2,dot:{amount:{power:.12},interval:1,school:'physical'}}),
 buff('st.dps.vesperveil','Veiled Edge','Critical chance increases and the next Gloam Lunge is free.',5,{mods:[{stat:'crit',add:.25}]}),
 buff('st.dps.freeLunge','Free Lunge','The next Gloam Lunge costs no Verve.',5,{castModifier:{ability:'dps.rend',cost:0,consume:true}}),
 debuff('st.dps.vortex','Vortex Drag','The current slows movement.',3,{slow:.3}),debuff('st.dps.pin','Sigil Pin','A knife pins the target in place.',2,{root:true}),debuff('st.dps.snuff','Snuffed Voice','Cannot cast.',1.5,{silence:true}),
];
const knife=(power:number,count=1,onHit:EffectDef[]=[]):EffectDef=>({type:'projectile',speed:28,range:16,radius:.38,count,spreadDeg:count>1?22:0,visual:'shard',onHit:[damage(power),...onHit]});
const builderChain=(prefix:string,names:string[],ranged:boolean)=>names.map((name,i)=>ability(prefix+(i+1),name,ranged?'Throw a sigil knife and generate Verve.':'Sweep the arc and generate Verve.',ranged?['single_damage']:['aoe_damage'],'direction',ranged?16:3.4,0,i===2?8:4,ranged?[knife([20,22,20][i],i===2?3:1,i===2?[mark]:[])]:[damage([18,20,36][i],arc,i===2?[shock]:[])],{tags:['basic',ranged?'ranged':'melee'],castTime:.1,comboWindow:.9,comboNext:i<2?'dps.'+prefix+(i+2):undefined}));
export const bladeSkills:AbilityDef[]=[
 ...builderChain('st.arc',['Arc Cut','Counter Arc','Storm Gash'],false),...builderChain('kc.flick',['Flick Knife','Second Flick','Fanned Sigils'],true),
 ability('st.discharge','Discharge','Spend Momentum to strike nearby foes and detonate primers.',['aoe_damage'],'none',5,6,-25,[script('dps.discharge')]),
 ability('st.ult','Tempest Circuit','Race between nearby enemies, Shock them and return to your starting point.',['aoe_damage','mobility'],'none',12,60,0,[],{tags:['ultimate'],channel:{duration:1.5,interval:.25},circuit:{radius:12,maxTargets:6},channelEffects:[damage(90),shock]}),
 ability('st.skip','Spark Skip','Blink forward and leave an exploding spark behind.',['mobility','aoe_damage'],'direction',6,5,0,[zone(circle(2.5),'self',0,1,[damage(25)],{delay:.5}),dash(6,'aim',true),momentum],dodge),
 ability('kc.recall','Recall Blades','Recall the sigils lodged in marked enemies and detonate their marks.',['aoe_damage'],'none',20,7,-25,[script('dps.recall')]),
 ability('kc.ult','Hundred Sigils','Repeated volleys strike and mark enemies around the target.',['aoe_damage'],'enemy',20,60,0,[],{tags:['ultimate'],channel:{duration:2,interval:.2},channelEffects:[damage(30,circle(3,'target'),[mark])]}),
 ability('kc.backflip','Backflip Toss','Flip backward and throw a knife at the nearest enemy.',['mobility'],'direction',6,6,0,[script('dps.backknife'),dash(6,'back',true)],dodge),
 ability('ge.brand','Dusk Brand','Stab and mark the target. A critical hit refunds the cost.',['single_damage'],'enemy',3,8,-15,[script('dps.brand')]),
 ability('ge.return','Glint Return','Become untouchable and strike back against an attacker.',['damage_reduction','single_damage'],'none',0,14,0,[self('st.dps.glint')]),
 ability('ge.crossfall','Crossfall','Leap to a foe, strike nearby enemies and detonate their primers.',['mobility','aoe_damage'],'enemy',8,10,-25,[dash(8,'toTarget',false,[damage(100,circle(3),[detonate(80)])])]),
 ability('ge.vein','Open Vein','Cut the target and leave a stacking bleed.',['single_damage'],'enemy',3,9,-15,[damage(50),status('st.dps.openvein')]),
 ability('ge.veil','Vesper Veil','Raise critical chance and make the next Gloam Lunge free.',['empower'],'none',0,20,0,[self('st.dps.vesperveil'),self('st.dps.freeLunge')]),
 ability('st.current','Leaping Current','Dash to a foe and arc lightning across nearby enemies.',['mobility','aoe_damage'],'enemy',10,7,-15,[dash(10,'toTarget',false,[damage(60),shock,script('dps.leaping')]),momentum]),
 ability('st.gyre','Gyre Edge','Spin at full speed, striking nearby enemies repeatedly.',['aoe_damage'],'none',4,10,-25,[],{channel:{duration:1.6,interval:.4},channelEffects:[damage(32,circle(4))],moveMult:1}),
 ability('st.vortex','Vortex Draw','Pull enemies toward the vortex and slow them.',['crowd_control','aoe_damage'],'ground',10,16,-20,[damage(30,circle(6,'aim'),[status('st.dps.vortex')]),{type:'displace',shape:circle(6,'aim'),mode:'pull',distance:3}]),
 ability('st.heel','Stormheel','Stomp to interrupt and Shock nearby enemies.',['interrupt','aoe_damage'],'none',4,12,15,[damage(35,circle(4),[interrupt(3),shock])]),
 ability('st.overrun','Overrun','Cut through enemies ahead and build Momentum with each hit.',['mobility','aoe_damage'],'direction',10,12,-20,[script('dps.overrun'),damage(70,line(10,2)),dash(10,'aim')]),
 ability('kc.pin','Pinning Knife','Root and mark the target with a thrown knife.',['crowd_control','single_damage'],'enemy',18,10,-15,[damage(60),status('st.dps.pin'),mark]),
 ability('kc.ricochet','Ricochet','Bounce a knife between up to four enemies.',['aoe_damage'],'enemy',18,8,-20,[damage(50),script('dps.bounce')]),
 ability('kc.snuff','Snuffing Throw','Interrupt and silence an enemy at range.',['interrupt','silence'],'enemy',20,12,15,[damage(40),interrupt(4),status('st.dps.snuff')]),
 ability('kc.scatter','Sigil Scatter','Lay a patch that marks, slows and damages enemies.',['crowd_control','aoe_damage'],'ground',14,14,-20,[zone(circle(4),'aim',8,1,[damage(10),mark,status('st.dps.vortex',target,1.1)])]),
 ability('kc.closing','Closing Cut','Close on a marked foe, detonate the mark and restore a Backflip Toss charge.',['mobility','single_damage'],'enemy',16,12,0,[dash(16,'toTarget',false,[damage(80),script('dps.closing')])]),
];
const distance=(a:{pos:{x:number;z:number}},b:{pos:{x:number;z:number}})=>Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z);
function bounce(hops:number,range:number,power:number,applyShock:boolean):CustomEffectFn{return (w,c)=>{let at=c.target;if(!at)return;const seen=new Set([at.id]);for(let i=0;i<hops;i++){const last:Entity=at;const next:Entity|undefined=w.hostiles().filter(e=>!seen.has(e.id)&&distance(e,last!)<=range).sort((a,b)=>distance(a,last!)-distance(b,last!)||a.id-b.id)[0];if(!next)break;seen.add(next.id);w.applyEffects(c.caster,[damage(power),...(applyShock?[shock]:[])],{...c,target:next});at=next;}};}
export const bladeEffects:Record<string,CustomEffectFn>={
 'dps.discharge':(w,c)=>{const n=w.getStatus(c.caster,'st.dps.momentum')?.stacks??0;w.removeStatus(c.caster,'st.dps.momentum');w.applyEffects(c.caster,[damage(60,circle(5),[detonate(90)])],{...c,amountMult:1+.15*n});},
 'dps.recall':(w,c)=>{let found=false;for(const e of w.hostiles())if(distance(e,c.caster)<=20&&w.hasStatus(e,'st.marked')){w.applyEffects(c.caster,[damage(90),{type:'detonate',shape:target,primers:['mark'],bonus:[damage(100)]}],{...c,target:e});found=true;}if(found)c.caster.resource=Math.min(c.caster.stats.maxResource,c.caster.resource+(c.caster.gearBuild?.bind&&c.caster.gearBuild.set==='dps.knifecaster.set'?20:12));},
 'dps.brand':(w,c)=>{const off=w.onEvent(ev=>{if(ev.type==='damage'&&ev.abilityId===c.abilityId&&ev.srcId===c.caster.id&&ev.crit)c.caster.resource=Math.min(c.caster.stats.maxResource,c.caster.resource+15);});try{w.applyEffects(c.caster,[damage(70),mark],c);}finally{off();}},
 'dps.backknife':(w,c)=>{const nearest=w.hostiles().sort((a,b)=>distance(a,c.caster)-distance(b,c.caster)||a.id-b.id)[0];if(nearest)w.applyEffects(c.caster,[damage(30)],{...c,target:nearest});},
 'dps.leaping':delivers({effects: [shock]}, bounce(3,6,40,true)),'dps.bounce':bounce(3,8,50,false),
 'dps.overrun':(w,c)=>{const n=w.queryShape({kind:'line',length:10,width:2,pos:c.origin,yaw:c.yaw},e=>e.team!==c.caster.team).length;if(n)w.applyStatus(c.caster,'st.dps.momentum',{srcId:c.caster.id,stacks:Math.min(2,n)});},
 'dps.closing':(w,c)=>{if(c.target&&w.hasStatus(c.target,'st.marked')){w.applyEffects(c.caster,[{type:'detonate',shape:target,primers:['mark'],bonus:[damage(100)]}],c);const back=c.caster.abilities.find(a=>a.def.id==='dps.kc.backflip');if(back)back.charges=Math.min(back.def.charges??1,back.charges+1);}},
};
export function bladeSpecs(c:ClassDef):SpecDef[]{const pool=(slug:string)=>bladeSkills.filter(a=>a.id.startsWith('dps.'+slug+'.')).slice(-5).map(a=>a.id);const stats={maxHp:950,armor:.1,threatMult:1,poise:120,moveSpeed:6,resourceRegen:9};return [heritageWithFourth(c,pool('ge'),'dps.ge.brand'),
 specialization(c,1,'stormtread','Stormtread','Build Momentum with dashes and spend it on Discharge.','dps',stats,{basic:'dps.st.arc1',heavy:'dps.st.discharge',ult:'dps.st.ult',dodge:'dps.st.skip'},pool('st'),['dps.st.current','dps.st.heel','dps.st.overrun','dps.st.vortex'],{gauge:{status:'st.dps.momentum',max:4,label:'Momentum'}}),
 specialization(c,2,'knifecaster','Knifecaster','Mark foes from range and call back your blades.','dps',stats,{basic:'dps.kc.flick1',heavy:'dps.kc.recall',ult:'dps.kc.ult',dodge:'dps.kc.backflip'},pool('kc'),['dps.kc.pin','dps.kc.ricochet','dps.kc.snuff','dps.kc.closing'])];}
