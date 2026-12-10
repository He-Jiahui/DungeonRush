import type {AbilityDef,ClassDef,CustomEffectFn,EffectDef,SpecDef} from '../../core/types';
import {when,delivers,buff,builder,circle,cleanse,damage,dash,debuff,detonate,dodge,heritageWithFourth,interrupt,line,script,self,specialization,status,target,zone} from './skills';
const steady='st.snare.steady', toxin='st.snare.toxin', mark=status('st.marked');
const root=(duration:number)=>status('st.snare.gripped',target,duration);
const poison=(stacks:number):EffectDef=>({type:'status',status:toxin,stacks});
const cone=(range:number)=>({kind:'cone',range,arcDeg:70} as const);
function chain(slug:string,step:number):Partial<AbilityDef>{return {tags:['basic','ranged'],castTime:.14,recovery:.34,moveMult:1,comboNext:step<3?`snare.${slug}${step+1}`:undefined};}
function arrow(power:number,onHit:EffectDef[]=[]):EffectDef{return {type:'projectile',speed:44,range:30,radius:.38,visual:'arrow',onHit:[damage(power,target,onHit)]};}
export const statuses=[
 buff(steady,'Steady Aim','Standing still builds power for Held Breath.',60,{maxStacks:3,endOnMove:true}),
 buff('st.snare.stance','Quiet Footing','Build Steady while standing still.',Infinity,{stationaryStacks:{status:steady,interval:1}}),
 debuff(toxin,'Barbed Toxin','Stacking toxins deal damage over time.',8,{maxStacks:4,dot:{interval:1,amount:{power:.06},school:'nature'}}),
 buff('st.snare.windless','Windless Flight','Arrows steer and pierce, and Held Breath charges faster.',8,{castModifier:{ability:'snare.fs.breath',castTime:.5},projectileModifier:{pierce:2,homing:4}}),
 buff('st.snare.freebreath','Breath in Reserve','The next Held Breath costs nothing.',8,{castModifier:{ability:'snare.fs.breath',cost:0,consume:true}}),
 buff('st.snare.vaultshot','Vault Shot','The next basic shot looses instantly.',2,{castModifier:{tag:'basic',castTime:0,consume:true}}),
 buff('st.snare.trail','Blazing Trail','Move faster and coat shots in fire and Toxin.',8,{mods:[{stat:'moveSpeed',mul:1.3}],projectileModifier:{onHit:[poison(2),status('st.ignited')]}}),
 buff('st.snare.brush','Brushrunner’s Pace','Move faster after vaulting.',2,{mods:[{stat:'moveSpeed',mul:1.25}]}),
 debuff('st.snare.lure','Lured','Moves more slowly toward the lure.',1.1,{slow:.3}),
 debuff('st.snare.wired','Wire Cut','Wire leaves a bleeding cut.',6,{dot:{amount:{power:.1},interval:1}}),
 debuff('st.snare.stun','Impact Stun','Unable to act.',2,{stun:true}),
 debuff('st.snare.hush','Piercing Whistle','Unable to cast.',1.5,{silence:true}),
 debuff('st.snare.thorn','Caught in Thorns','Thorns slow movement.',1.1,{slow:.4}),
 buff('st.snare.dressing','Fresh Dressing','Recover health over time.',4,{hot:{amount:{targetMaxHpPct:.05},interval:1}}),
 buff('st.snare.quicktrap','Primed Trigger','The next snare arms immediately.',30),
 buff('st.snare.snareshot','Snare-Tipped Arrow','The next basic shot pins its target.',30,{castModifier:{tag:'basic',consume:true,extra:[root(1.5)]}}),
];
export const customEffects:Record<string,CustomEffectFn>={
 'snare.breath':(w,c)=>{const n=w.getStatus(c.caster,steady)?.stacks??0;w.applyEffects(c.caster,[arrow(240,[detonate(140)])],{...c,amountMult:(c.amountMult??1)*(1+.1*n)});},
 'snare.chop':(w,c)=>{const n=c.target?w.getStatus(c.target,toxin)?.stacks??0:0;w.applyEffects(c.caster,[damage(120*(1+.2*n)),detonate(90),dash(4,'back')],c);},
 'snare.rearm':(w,c)=>{const traps=c.caster.abilities.filter(a=>a.def.effects.some(e=>e.type==='zone'&&e.trap));for(const a of traps){a.charges=a.def.charges??1;a.cooldownLeft=0;}if(traps.length){const stop=w.onEvent(ev=>{if(ev.type!=='abilityRelease'||ev.id!==c.caster.id||!traps.some(a=>a.def.id===ev.abilityId))return;stop();w.schedule(.001,()=>{for(const z of w.zones)if(z.ownerId===c.caster.id&&z.abilityId===ev.abilityId)z.delayLeft=0;});});w.schedule(30,stop);}else w.applyStatus(c.caster,'st.snare.snareshot',{srcId:c.caster.id});},
};
// Skill catalogue
const skill = builder('snare', 'physical', '➶', 'arrow_loose');
export const skills: AbilityDef[] = [
  skill("fs.shot1", "Plumb Shot", "Send a steady arrow at a distant enemy. Restores 4 Tension.",
    ["single_damage"], "enemy", 28, 0, 4, [arrow(26)], chain('fs.shot',1)),
  skill("fs.shot2", "Second Plumb", "Follow with another measured shot. Restores 4 Tension.",
    ["single_damage"], "enemy", 28, 0, 4, [arrow(28)], chain('fs.shot',2)),
  skill("fs.shot3", "Flagging Shot", "Mark the enemy with the last arrow. Restores 8 Tension.",
    ["single_damage"], "enemy", 28, 0, 8, [arrow(50,[mark])], chain('fs.shot',3)),
  skill("fs.breath", "Held Breath", "Charge for 1 s. Release a tracking shot that grows stronger with Steady and detonates primers. Costs 35 Tension.",
    ["single_damage"], "enemy", 32, 8, -35, [{type:'withStacks',subject:'caster',status:steady,potency:{perStack:.1},effects:[arrow(240,[detonate(140)])]}], {castTime:1,tracking:true,tags:['heavy','ranged']}),
  skill("fs.ult", "Windless Moment", "Make arrows home and pierce. Held Breath casts faster and its first use is free.",
    ["empower", "single_damage"], "none", 0, 60, 0, [self('st.snare.windless'),self('st.snare.freebreath')], {tags:['ultimate']}),
  skill("fs.vault", "Bowstring Vault", "Vault through danger and instantly loose the next basic shot. 2 charges.",
    ["mobility"], "direction", 7, 5, 0, [dash(7,'aim',true),self('st.snare.vaultshot')], dodge),
  skill("wf.shot1", "Hooked Shot", "Fire a barbed arrow that adds Toxin. Restores 4 Tension.",
    ["single_damage"], "enemy", 22, 0, 4, [arrow(20,[poison(1)])], chain('wf.shot',1)),
  skill("wf.shot2", "Second Hook", "Follow the first hook with another dose of Toxin. Restores 4 Tension.",
    ["single_damage"], "enemy", 22, 0, 4, [arrow(22,[poison(1)])], chain('wf.shot',2)),
  skill("wf.shot3", "Parting Barb", "Drive a heavy barb into the target while moving. Restores 8 Tension.",
    ["single_damage"], "enemy", 22, 0, 8, [arrow(38,[poison(1)])], chain('wf.shot',3)),
  skill("wf.rush", "Hatchet Rush", "Dash 12 m. Close in, chop harder for each Toxin stack, then spring back. Costs 25 Tension.",
    ["mobility", "single_damage"], "enemy", 12, 7, -25, [dash(12,'toTarget',false,[{type:'withStacks',status:toxin,effects:[{type:'damage',shape:target,amount:{power:1.2},stackPower:{perStack:.24}},detonate(90),dash(4,'back')],otherwise:[dash(4,'back')]}])], {tags:['heavy','mobility']}),
  skill("wf.ult", "Trailfire", "Fire a cone volley and gain speed. Your arrows now poison and Ignite.",
    ["aoe_damage", "empower"], "direction", 14, 60, 0, [damage(150,cone(14)),self('st.snare.trail')], {tags:['ultimate','aoe']}),
  skill("wf.brush", "Brushrunner", "Dash through harm and run faster on landing. 3 charges.",
    ["mobility"], "direction", 7, 6, 0, [dash(7,'aim',true,[self('st.snare.brush')])], {...dodge,charges:3}),
  skill("gl.net", "Weighted Net", "Root and Mark enemies caught in the net. Costs 20 Tension.",
    ["crowd_control", "aoe_damage"], "ground", 22, 14, -20, [status('st.snare.gripped',circle(4,'aim'),2.5),status('st.marked',circle(4,'aim'))]),
  skill("gl.lure", "Bait Lure", "The lure reaches 8 m. Draw enemies toward a lure and slow them.",
    ["crowd_control"], "ground", 24, 18, 0, [{type:'displace',shape:circle(8,'aim'),mode:'pull',distance:4},zone(circle(8),'aim',5,1,[status('st.snare.lure')])]),
  skill("gl.wire", "Razor Wire", "Cut and bleed each enemy the first time it crosses the wire. Costs 20 Tension.",
    ["aoe_damage", "crowd_control"], "ground", 16, 12, -20, [zone(line(8,1),'aim',8,.15,[damage(60),status('st.snare.wired')],{oncePerTarget:true})]),
  skill("gl.pit", "Pitfall", "The 3.5 m trap arms after 0.3 s and waits up to 12 s. Spring a trap that stuns and Cracks the enemies inside. Costs 30 Tension.",
    ["crowd_control", "aoe_damage"], "ground", 22, 20, -30, [zone(circle(3.5),'aim',12,1,[damage(90),status('st.snare.stun'),status('st.sundered')],{trap:true,delay:.3})]),
  skill("gl.rearm", "Rearm", "Ready your traps and quicken the next one. Without traps, your next shot roots.",
    ["empower"], "none", 0, 25, 0, [{type:'rearmTraps',window:30,fallbackStatus:'st.snare.snareshot'}]),
  skill("fs.quick", "Quickfletch", "Fire a rapid sequence of arrows at reduced movement speed. Costs 20 Tension.",
    ["single_damage"], "enemy", 26, 9, -20, [], {channel:{duration:1.6,interval:.2},channelEffects:[arrow(18)],moveMult:.6}),
  skill("fs.through", "Throughline", "Charge for 0.5 s. Send an arrow through every enemy on the line. Costs 25 Tension.",
    ["aoe_damage"], "direction", 30, 10, -25, [damage(120,line(30,1))], {castTime:0.5}),
  skill("fs.whistle", "Whistling Head", "Interrupt and silence the target with a whistling arrow. Restores 10 Tension.",
    ["interrupt", "silence"], "enemy", 28, 12, 10, [interrupt(4),damage(40),status('st.snare.hush')]),
  skill("fs.smoke", "Marking Smoke", "The smoke covers 6 m. Mark enemies inside the smoke, exposing them to the party.",
    ["empower"], "ground", 26, 18, 0, [zone(circle(6),'aim',8,.5,[mark])]),
  skill("fs.pinion", "Pinion", "Root the enemy, or stun it if it is casting. Costs 15 Tension.",
    ["crowd_control", "single_damage"], "enemy", 28, 12, -15, [damage(70),when('target',{kind:'casting'},[status('st.snare.stun',target,1)],[root(2)])]),
  skill("wf.adder", "Adder Head", "Apply several layers of Toxin with one arrow. Costs 12 Tension.",
    ["single_damage"], "enemy", 22, 6, -12, [arrow(40,[poison(3)])]),
  skill("wf.thorns", "Thornscatter", "Thorns cover 4 m. Scatter thorns at your feet to slow and poison enemies. Costs 15 Tension.",
    ["crowd_control", "aoe_damage"], "none", 0, 12, -15, [zone(circle(4),'self',8,1,[status('st.snare.thorn'),poison(1)])]),
  skill("wf.bolas", "Bolas", "Interrupt and root the target with weighted cords. Restores 10 Tension.",
    ["interrupt", "crowd_control"], "enemy", 22, 12, 10, [damage(30),interrupt(3),root(1.5)]),
  skill("wf.dressing", "Field Dressing", "Recover health over time and remove a harmful effect.",
    ["single_heal", "cleanse"], "none", 0, 25, 0, [self('st.snare.dressing'),{type:'cleanse',affects:'self',shape:target,count:1}]),
  skill("wf.sidewind", "Sidewind Volley", "Fan arrows into a cone. Toxic enemies are Marked and take extra damage. Costs 25 Tension.",
    ["aoe_damage"], "direction", 12, 10, -25, [{type:'projectile',speed:36,range:12,radius:.5,count:3,spreadDeg:28,visual:'arrow',onHit:[when('target',{kind:'status',status:toxin},[damage(91),mark],[damage(70)])]}]),
];
export function specs(cls:ClassDef):SpecDef[]{
 const ids=(p:string,n:string)=>n.split(' ').map(id=>`snare.${p}.${id}`);
 const stats={maxHp:820,armor:.06,poise:90,moveSpeed:5.8,resourceRegen:5};
 return [heritageWithFourth(cls,ids('gl','net lure wire pit rearm'),'snare.gl.net'),
 specialization(cls,1,'farshot','Farshot','Stand steady and release Held Breath.','dps',stats,{basic:'snare.fs.shot1',heavy:'snare.fs.breath',ult:'snare.fs.ult',dodge:'snare.fs.vault'},ids('fs','quick through whistle smoke pinion'),ids('fs','quick through whistle pinion'),{passives:['st.snare.stance'],gauge:{status:steady,label:'Steady',max:3}}),
 specialization(cls,2,'wayfarer','Wayfarer','Build Toxin on the move and close with a hatchet.','dps',{...stats,moveSpeed:6.2,resourceRegen:6},{basic:'snare.wf.shot1',heavy:'snare.wf.rush',ult:'snare.wf.ult',dodge:'snare.wf.brush'},ids('wf','adder thorns bolas dressing sidewind'),ids('wf','adder thorns bolas sidewind'))];
}
