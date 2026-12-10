import {when} from './skills';
import {heritageSpec} from '../../core/specs';
import type {AbilityDef,ClassDef,CustomEffectFn,EffectDef,HudRoleTag,Shape,SpecDef,StatusDef} from '../../core/types';
const target:Shape={kind:'target'}, circle=(radius:number):Shape=>({kind:'circle',radius});
const damage=(power:number,shape:Shape=target,extra:Partial<Extract<EffectDef,{type:'damage'}>>={}):EffectDef=>({type:'damage',amount:{power},shape,...extra});
const status=(id:string,duration?:number):EffectDef=>({type:'status',status:id,duration});
const self=(id:string):EffectDef=>({type:'status',affects:'self',status:id});
const mark=status('st.marked'),guard=self('st.pal.guard');
const det=(power:number,refund:number):EffectDef=>({type:'detonate',shape:target,refund,bonus:[damage(power)]});
const script=(id:string):EffectDef=>({type:'custom',id});
const ward=(power:number,duration:number):EffectDef=>({type:'shield',shape:target,amount:{power},duration});
const cleanse=(count:number):EffectDef=>({type:'cleanse',shape:target,count});
const kick=(lockout:number):EffectDef=>({type:'interrupt',shape:target,lockout});
const heal=(power:number,shape:Shape=target):EffectDef=>({type:'heal',amount:{power},shape});
const zone=(radius:number,duration:number,onTick:EffectDef[],supportPulse=false):EffectDef=>({type:'zone',supportPulse,at:'self',follow:'caster',shape:circle(radius),duration,interval:1,onTick});
export const palSpecStatuses:StatusDef[]=[
 {id:'st.pal.interpose',name:'Interposition',description:'The vow-bearer takes 40% of incoming damage.',kind:'buff',duration:6,redirect:{pct:.4}},
 {id:'st.pal.lamp',name:'Oathlight',description:'Receives 30% of effective healing the caster gives others.',kind:'buff',duration:12,convert:{event:'heal',pct:.3}},
 {id:'st.pal.cover',name:'Hammer Cover',guardSurface:'covered',description:'Incoming damage is reduced by 25%.',kind:'buff',duration:.3,mods:[{stat:'damageTakenMult',mul:.75}]},
 {id:'st.pal.front',name:'Raised Guard',guardSurface:'front',description:'Reduces frontal damage by 60%.',kind:'buff',duration:.3,frontReduction:.6},
 {id:'st.pal.court',name:'Open Court',description:'Gain 20% haste and 15% damage [×]. Closing Argument calls down another hammer.',kind:'buff',duration:8,mods:[{stat:'haste',add:.2},{stat:'damageDealtMult',mul:1.15}],castModifier:{ability:'pal.gv.stroke3',extra:[damage(.8,{kind:'circle',radius:3,at:'target'})]}},
 {id:'st.pal.zeal',name:'Quickened Zeal',description:'The next basic swing gains double Fervor.',kind:'buff',duration:3,castModifier:{tag:'basic',gain:2,consume:true}},
 {id:'st.pal.silence',name:'Objection Sustained',description:'Cannot cast for 2 seconds.',kind:'debuff',duration:2,silence:true,dispellable:true},
 {id:'st.pal.root',name:'Summary Restraint',description:'Rooted for 1.5 seconds.',kind:'debuff',duration:1.5,root:true,dispellable:true},
 {id:'st.pal.litany',name:'Rising Shelter',description:'Take 15% less damage for 8 seconds.',kind:'buff',duration:8,mods:[{stat:'damageTakenMult',mul:.85}]},
];
const ab=(id:string,name:string,description:string,hudTags:HudRoleTag[],targeting:AbilityDef['targeting'],range:number,cooldown:number,energy:number,effects:EffectDef[],more:Partial<AbilityDef>={}):AbilityDef=>({id:'pal.'+id,name,description,hudTags,targeting,range,cooldown,...(energy<0?{cost:-energy}:{gain:energy}),effects,castTime:0,recovery:.25,school:'holy',feel:'medium',icon:'⚒',tags:['melee'],vfx:{release:'hallow',impact:'spark',color:0xffe6a3},...more});
const dodge={charges:2,cancelsRecovery:true,cancelsWindup:true,tags:['dodge']};
const baseMend=(power:number):EffectDef=>({type:'heal',shape:target,amount:{power},basePowerOnly:true,canCrit:false});
const strokeMend=(power:number):EffectDef=>({type:'selectParty',select:{kind:'lowestHealth',range:10},effects:[baseMend(power)]});
const basics=(prefix:string,names:string[],amounts:number[],gains:number[],mend=false)=>names.map((name,i)=>ab(`${prefix}${i+1}`,name,`Strike for ${amounts[i]}% power and gain ${gains[i]} Fervor.`+(mend?' Heal the most wounded nearby ally.':''),mend?['single_damage','single_heal']:['single_damage'],'enemy',3,0,gains[i],[damage(amounts[i]/100,target,{onHit:mend?[strokeMend(i===2?.45:.2)]:i===2?[mark]:[]})],{castTime:.12,recovery:.3,tags:['basic','melee'],comboNext:i<2?`pal.${prefix}${i+2}`:undefined,comboWindow:.9}));
const liftedShield:EffectDef[]=[{type:'status',affects:'self',status:'st.pal.front',baseSnapshot:true},
  {type:'selectParty',select:{kind:'behindCaster',range:4},effects:[{type:'status',status:'st.pal.cover',baseSnapshot:true}]}];
export const palSpecAbilities:AbilityDef[]=[
 ...basics('gv.stroke',['Gavel Stroke','Cross Stroke','Closing Argument'],[20,22,40],[8,8,14]),
 ...basics('sc.mend',['Mending Stroke','Second Stroke','Benediction Blow'],[12,14,24],[3,3,6],true),
 ab('gv.sentence','Pass Sentence','Strike for 130% power, with 30% more below 25% health. Detonate primers for 110% power and refund 12 Fervor.',['single_damage'],'enemy',3,6,-30,[when('target',{kind:'healthBelow',fraction:.25},[damage(1.3*1.3)],[damage(1.3)]),det(1.1,12)]),
 ab('gv.ult','Court in Session','For 8 seconds gain haste and damage; Closing Argument drops a hammer.',['empower','aoe_damage'],'none',0,60,0,[self('st.pal.court')],{castTime:.4,tags:['ultimate']}),
 ab('gv.stride','Zealous Stride','Dash 6 metres; your next basic builds double Fervor.',['mobility'],'direction',6,6,0,[{type:'dash',distance:6,duration:.22,iframes:true},self('st.pal.zeal')],dodge),
 ab('sc.shutout','Shut Out','Bash for 40% power, Mark and interrupt for 3 seconds.',['interrupt'],'enemy',3,9,8,[damage(.4),kick(3),mark]),
 ab('sc.ult','Litany of Rising','Raise fallen allies at 45% health and heal allies within 20 metres for 220% power. Reduce damage taken by 15%.',['revive','group_heal','group_damage_reduction'],'none',20,90,0,[{type:'revive',shape:circle(20),hpPct:.45},heal(2.2,circle(20)),{type:'status',status:'st.pal.litany',shape:circle(20)}],{castTime:.6,tags:['ultimate','heal']}),
 ab('sc.grace','Steadying Grace','Heal yourself for 12% of maximum health and cleanse 1 harmful effect.',['single_heal','cleanse'],'none',0,8,0,[{type:'heal',affects:'self',shape:circle(1),amount:{targetMaxHpPct:.12}},{type:'cleanse',shape:circle(1),affects:'self',count:1}],dodge),
 ab('ba.interpose','Vow of Interposition','Take 40% of the ally’s damage for 6 seconds.',['damage_reduction'],'ally',14,16,-15,[status('st.pal.interpose')]),
 ab('ba.lifted','Lifted Shield','For 3 seconds reduce frontal damage by 60% and protect allies behind you.',['damage_reduction','group_damage_reduction'],'direction',4,18,0,liftedShield,{channel:{duration:3,interval:.2},channelEffects:structuredClone(liftedShield),moveMult:.4}),
 ab('ba.knellwave','Knellwave','Deal 40% power within 6 metres with triple threat; gain one Ringing Guard per hit.',['aoe_damage','damage_reduction'],'none',6,10,8,[damage(.4,circle(6),{threatMult:3,onHit:[guard]})]),
 ab('ba.corrected','Stand Corrected','Deal 55% power, stun for 1.5 seconds and detonate a primer for 60% power.',['single_damage','crowd_control'],'enemy',3,12,0,[damage(.55),status('st.pal.rung',1.5),det(.6,8)]),
 ab('ba.plate','Hallowed Plate','Shield yourself for 15% of maximum health for 8 seconds. Cleanse every 2 seconds while shielded.',['shield','cleanse'],'none',0,30,-30,[{type:'shield',affects:'self',shape:circle(1),amount:{targetMaxHpPct:.15},duration:8},{type:'periodic',count:4,interval:2,require:{kind:'shielded'},tick:{type:'cleanse',affects:'self',shape:circle(1)}}]),
 ab('gv.thrown','Thrown Gavel','Strike and Mark a target for 90% power. The returning hammer deals 40% power along its line.',['single_damage','aoe_damage'],'enemy',20,8,-15,[damage(.9),mark,{type:'returnStrike',delay:.2,width:1.2,amount:{power:.4}}]),
 ab('gv.circle','Scouring Circle','A 6-metre circle follows you for 6 seconds, dealing 18% power and Marking enemies each second.',['aoe_damage'],'none',6,12,-20,[zone(6,6,[damage(.18),mark])]),
 ab('gv.objection','Objection','Pommel strike for 40% power; interrupt for 4 seconds and silence for 2.',['interrupt','silence'],'enemy',3,12,12,[damage(.4),kick(4),status('st.pal.silence')]),
 ab('gv.ruling','Summary Ruling','Dash up to 12 metres, deal 70% power and root for 1.5 seconds.',['mobility','crowd_control','single_damage'],'enemy',12,12,0,[{type:'dash',direction:'toTarget',distance:12,duration:.2,onArrive:[damage(.7),status('st.pal.root')]}]),
 ab('gv.cumulative','Cumulative Sentence','Charge an 8-metre line for 220% power, staggering and Cracking enemies.',['aoe_damage'],'direction',8,16,-35,[damage(2.2,{kind:'line',length:8,width:3},{stagger:60,onHit:[status('st.sundered')]})],{castTime:.8}),
 ab('sc.touch','Oathbound Touch','Heal for 190% power, increased by 30% below 35% health.',['single_heal'],'ally',16,0,-22,[when('target',{kind:'healthBelow',fraction:.35},[baseMend(1.9*1.3)],[baseMend(1.9)])],{castTime:.5,tags:['heal']}),
 ab('sc.lamp','Lamp of the Oath','For 12 seconds repeat 30% of your effective healing to others on this ally.',['single_heal'],'ally',20,20,-15,[status('st.pal.lamp')]),
 ab('sc.respite','Respite Ground','For 6 seconds a circle follows you, healing allies within 6 metres for 30% power each second.',['group_heal'],'none',6,14,-28,[zone(6,6,[heal(.3)],true)]),
 ab('sc.unburden','Unburden','Cleanse 2 harmful effects, heal 60% power and shield 60% power for 5 seconds.',['cleanse','single_heal','shield'],'ally',16,8,-12,[cleanse(2),heal(.6),ward(.6,5)]),
 ab('sc.between','Stand Between','Grant another ally immunity for 2 seconds at the cost of 10% of your maximum health.',['damage_reduction'],'ally',18,25,0,[when('target',{kind:'recipient',is:'otherLiving'},[
   {type:'status',status:'st.pal.rampart',baseSnapshot:true,duration:2},{type:'payHealth',fraction:.1,floor:1}])]),
];
export const palSpecEffects:Record<string,CustomEffectFn>={
 'pal.gv.execute':(w,c)=>{if(c.target)w.applyEffects(c.caster,[damage(1.3*(c.target.hp<c.target.stats.maxHp*(c.caster.gearBuild?.bind&&c.caster.gearBuild.set==='paladin.gavel.set'?.35:.25)?1.3:1))],c);},
 'pal.ba.lift':(w,c)=>{w.applyStatus(c.caster,'st.pal.front',{srcId:c.caster.id});for(const a of w.party()){const x=a.pos.x-c.caster.pos.x,z=a.pos.z-c.caster.pos.z;if(a!==c.caster&&Math.hypot(x,z)<=4&&x*Math.sin(c.yaw)+z*Math.cos(c.yaw)<0)w.applyStatus(a,'st.pal.cover',{srcId:c.caster.id});}},
 'pal.gv.return':(w,c)=>{if(!c.target)return;const from={...c.target.pos};w.schedule(.2,()=>w.applyEffects(c.caster,[damage(.4,{kind:'line',length:Math.hypot(from.x-c.caster.pos.x,from.z-c.caster.pos.z),width:1.2})],{origin:from,yaw:Math.atan2(c.caster.pos.x-from.x,c.caster.pos.z-from.z),abilityId:c.abilityId}));},
 'pal.sc.intercede':(w,c)=>{const a=c.target;if(a?.alive && a!==c.caster){w.applyStatus(a,'st.pal.rampart',{srcId:c.caster.id,duration:2});c.caster.hp=Math.max(1,c.caster.hp-.1*c.caster.stats.maxHp);}},
};
export function paladinSpecs(cls:ClassDef):SpecDef[]{
 const heritage=heritageSpec(cls);const groups=['ba','gv','sc'].map(key=>palSpecAbilities.filter(a=>a.id.startsWith(`pal.${key}.`)).slice(-5).map(a=>a.id));
 const newSpec=(index:1|2,name:string,kit:SpecDef['kit'],recommended:string[]):SpecDef=>({...heritage,index,name,id:'paladin.'+name.toLowerCase(),role:index===1?'dps':'healer',tagline:index===1?'Pass sentence on a marked foe.':'Mend your allies with every stroke.',description:index===1?'Build Fervor and strike a primed target.':'Fight beside the tank and heal nearby allies.',kit,pool:groups[index],defaultLoadout:recommended,ai:'player-only',resourceStart:index===1?'empty':'full',baseStats:{...cls.baseStats,power:90,maxHp:index===1?950:1000,armor:.14,threatMult:1,poise:index===1?120:100,healPower:index===1?1:.97,resourceRegen:index===1?0:4}});
 return [{...heritage,pool:[...heritage.pool,...groups[0]],defaultLoadout:[...heritage.defaultLoadout,'pal.ba.knellwave'],gauge:{status:'st.pal.guard',label:'Ringing Guard',max:3}},newSpec(1,'Gavel',{basic:'pal.gv.stroke1',heavy:'pal.gv.sentence',ult:'pal.gv.ult',dodge:'pal.gv.stride'},['pal.gv.thrown','pal.gv.objection','pal.gv.ruling','pal.gv.circle']),newSpec(2,'Sanctum',{basic:'pal.sc.mend1',heavy:'pal.sc.shutout',ult:'pal.sc.ult',dodge:'pal.sc.grace'},['pal.sc.touch','pal.sc.respite','pal.sc.unburden','pal.sc.lamp'])];
}
