import {EMBERLING} from '../emberling';
import type {AbilityDef,ClassDef,CustomEffectFn,EffectDef,SpecDef} from '../../core/types';
import {delivers,buff,builder,circle,damage,dash,debuff,detonate,dodge,heritageWithFourth,interrupt,line,script,self,specialization,status,target,zone} from './skills';
const mark=status('st.marked'),bleed=status('st.hawk.bleed');
const cone=(range:number)=>({kind:'cone',range,arcDeg:80} as const);
const chain=(slug:string,i:number):Partial<AbilityDef>=>({tags:['basic',slug==='ts.chop'?'near':'far',slug==='ts.chop'?'melee':'ranged'],feel:i===3?'large':'small',castTime:.15,recovery:.34,comboWindow:1,comboNext:i<3?`hawk.${slug}${i+1}`:undefined});
export const statuses=[
 buff('st.hawk.mewsPower','Hunting Flight','The extra hawks rake harder.',8),
 buff('st.hawk.glove','Hawk on Glove','Your hawk rides your glove, hunts the enemy you attack and returns to the glove when there is nothing to hunt.',Infinity,{onApply:[script('hawk.call')]}),
 buff('st.hawk.mews','Hawks Unbarred','More hawks join each rake and stoop.',8),
 buff('st.hawk.sight','Shared Vision','Critical chance increases and your hawk rakes faster.',8,{mods:[{stat:'crit',add:.15}],timerRate:{zone:'hawk.follower',mult:1.5}}),
 debuff('st.hawk.bleed','Hatchet Wound','The hatchet leaves a bleeding wound.',6,{dot:{interval:1,amount:{power:.08}}}),
 debuff('st.hawk.brand','Talon Wound','The hawk leaves a deep bleeding wound.',8,{dot:{interval:1,amount:{power:.12}}}),
 debuff('st.hawk.harry','Harried','Deals less damage [×].',4,{mods:[{stat:'damageDealtMult',mul:.85}]}),
 debuff('st.hawk.root','Pinned Prey','Cannot move.',1,{root:true}),debuff('st.hawk.stun','Cliff Impact','Unable to act.',1.5,{stun:true}),
 debuff('st.hawk.slow','Clipped Stride','Moves more slowly.',2,{slow:.4}),
 buff('st.hawk.plant','Planted Throw','Stand your ground and throw harder [×].',6,{root:true,endOnJump:true,endOnDodge:true,mods:[{stat:'damageDealtMult',mul:1.35}],castModifier:{castTime:.7}}),
 debuff('st.hawk.signal','Hawk Pressure','Deals less damage under the hawk’s gaze [×].',3,{mods:[{stat:'damageDealtMult',mul:.8}]}),
 buff('st.hawk.open','Opening','Your next far attack deals extra damage.',5,{castModifier:{tag:'far',potency:1.3,consume:true}}),
 buff('st.hawk.close','Closing','Your next near attack deals extra damage.',5,{castModifier:{tag:'near',potency:1.3,consume:true}}),
];
const hawkFollowers = [10, 11].map(power => zone(circle(1.8),'self',86400,1,[damage(power,target,[script('hawk.extraRake')])],{followSpeed:12,visual:'hawk_follow',bound:{fiend:'hawk',hold:'heel',cap:1}}));
const stride=(side:'near'|'far'):EffectDef=>({type:'custom',id:'hawk.stride',params:{side}});
export const customEffects:Record<string,CustomEffectFn>={
 'hawk.command':delivers({effects: [EMBERLING]}, (w,c)=>{if(c.target)w.commandLeash(c.caster,c.target,c);}),
 'hawk.call':delivers({effects: hawkFollowers}, (w,c)=>{if(w.zones.some(z=>z.ownerId===c.caster.id&&z.abilityId==='hawk.follower'))return;w.applyEffects(c.caster,[hawkFollowers[c.caster.specId==='hawkreeve.skyleash'?1:0]],{...c,abilityId:'hawk.follower'});}),
 'hawk.extraRake':(w,c)=>{if(w.hasStatus(c.caster,'st.hawk.mews'))w.applyEffects(c.caster,[damage(w.hasStatus(c.caster,'st.hawk.mewsPower')?50.4:42)],c);},
 'hawk.drag':delivers({effects:[status('st.hawk.root'),status('st.hawk.slow')]},(w,c)=>{const t=c.target;if(!t)return;w.applyEffects(c.caster,t.knockbackImmune?[status('st.hawk.slow')]:[{type:'displace',mode:'pull',shape:target,distance:6},status('st.hawk.root')],c);}),
 'hawk.firstMark': (w,c) => {
   const nearby = w.enemiesOf(c.caster).filter(e => Math.hypot(e.pos.x-c.caster.pos.x,e.pos.z-c.caster.pos.z)-e.radius <= 10);
   const marked = nearby.find(e => e === c.target) ?? nearby.sort((a,b) => a.id-b.id)[0];
   if (marked) w.applyStatus(marked,'st.marked',{srcId:c.caster.id});
 },
 'hawk.cliff':delivers({effects:[status('st.hawk.stun')]},(w,c)=>{const hits=w.queryShape({kind:'line',pos:c.origin,yaw:c.yaw,length:30,width:3},e=>e.team!==c.caster.team).sort((a,b)=>Math.hypot(a.pos.x-c.origin.x,a.pos.z-c.origin.z)-Math.hypot(b.pos.x-c.origin.x,b.pos.z-c.origin.z));hits.forEach((t,i)=>w.applyEffects(c.caster,[damage(i===0?420:250),status('st.hawk.stun')],{...c,target:t}));}),
 'hawk.stride':(w,c,p)=>{if(c.caster.specId==='hawkreeve.talonstep')w.applyStatus(c.caster,p.side==='near'?'st.hawk.open':'st.hawk.close',{srcId:c.caster.id});},
 'hawk.weave':(w,c)=>{const id=w.hasStatus(c.caster,'st.hawk.open')?'st.hawk.close':'st.hawk.open';w.applyStatus(c.caster,id,{srcId:c.caster.id});},
};
// Skill catalogue
const skill = builder('hawk', 'physical', '➶', 'arrow_loose');
export const skills: AbilityDef[] = [
  skill("sl.dart1", "Glove Dart", "Throw a dart from the glove. Restores 3 Keen.",
    ["single_damage"], "enemy", 20, 0, 3, [{type:'damage',shape:target,amount:{power:0.22},stagger:3}], chain('sl.dart',1)),
  skill("sl.dart2", "Second Dart", "Throw a dart from the glove. Restores 3 Keen.",
    ["single_damage"], "enemy", 20, 0, 3, [{type:'damage',shape:target,amount:{power:0.24},stagger:3}], chain('sl.dart',2)),
  skill("sl.dart3", "Whistled Strike", "Throw a dart from the glove. Restores 8 Keen.",
    ["single_damage"], "enemy", 20, 0, 8, [{type:'damage',shape:target,amount:{power:0.4},stagger:15},damage(30),mark], chain('sl.dart',3)),
  skill("lc.cast1", "Javelin Cast", "Throw a heavy javelin. Restores 4 Keen.",
    ["single_damage"], "enemy", 24, 0, 4, [{type:'damage',shape:target,amount:{power:0.28},stagger:3}], chain('lc.cast',1)),
  skill("lc.cast2", "Second Cast", "Throw a heavy javelin. Restores 4 Keen.",
    ["single_damage"], "enemy", 24, 0, 4, [{type:'damage',shape:target,amount:{power:0.3},stagger:3}], chain('lc.cast',2)),
  skill("lc.cast3", "Splitting Cast", "Throw a heavy javelin. Restores 8 Keen.",
    ["single_damage"], "enemy", 24, 0, 8, [{type:'projectile',speed:32,range:24,radius:.4,pierce:2,visual:'arrow',onHit:[{type:'damage',shape:target,amount:{power:0.54},stagger:15},status('st.sundered')]}], chain('lc.cast',3)),
  skill("ts.chop1", "Hatchet Chop", "Chop the enemy and prepare a far attack. Restores 6 Keen.",
    ["single_damage"], "enemy", 3, 0, 6, [{type:'damage',shape:target,amount:{power:0.22},stagger:3},stride('near')], chain('ts.chop',1)),
  skill("ts.chop2", "Back Chop", "Chop the enemy and prepare a far attack. Restores 6 Keen.",
    ["single_damage"], "enemy", 3, 0, 6, [{type:'damage',shape:target,amount:{power:0.24},stagger:3},stride('near')], chain('ts.chop',2)),
  skill("ts.chop3", "Hooking Chop", "Chop the enemy and prepare a far attack. Restores 10 Keen.",
    ["single_damage"], "enemy", 3, 0, 10, [{type:'damage',shape:target,amount:{power:0.42},stagger:15},bleed,stride('near')], chain('ts.chop',3)),
  skill("sl.stoop", "Stoop", "Send the hawk diving into the target after a short delay. Costs 30 Keen.",
    ["single_damage"], "enemy", 24, 7, -30, [zone(circle(1.6),'target',0,1,[damage(150,target,[detonate(120,12)])],{delay:.5,follow:'target',visual:'storm'}),script('hawk.command')], {tags:['heavy','ranged']}),
  skill("sl.ult", "Mews Unbarred", "Call more hawks to strengthen rakes and widen Stoop.",
    ["summon", "aoe_damage"], "none", 24, 60, 0, [self('st.hawk.mews')], {tags:['ultimate','burst']}),
  skill("sl.cover", "Wingcover", "Hop through danger under the hawk’s wings. 2 charges.",
    ["mobility"], "direction", 3, 6, 0, [{type:'dash',direction:'aim',distance:3,duration:.5,through:true,iframes:true}], dodge),
  skill("lc.skyfall", "Skyfall Spear", "Drop a spear at the aim point to strike and detonate nearby enemies. Costs 35 Keen.",
    ["aoe_damage"], "ground", 26, 8, -35, [damage(220,circle(3,'aim'),[detonate(130)])], {castTime:.9,tracking:true,tags:['heavy','ranged']}),
  skill("lc.ult", "Cliffbreaker", "Drive a huge spear down a line, stunning enemies and striking the first one hardest.",
    ["aoe_damage", "crowd_control"], "direction", 30, 60, 0, [script('hawk.cliff')], {castTime:1.2,tags:['ultimate','burst']}),
  skill("lc.vault", "Vaulting Pole", "Vault forward through incoming attacks. 2 charges.",
    ["mobility"], "direction", 8, 6, 0, [dash(8,'aim',true)], dodge),
  skill("ts.throw", "Parting Throw", "Spring back and throw a hatchet that detonates primers. Costs 20 Keen.",
    ["mobility", "single_damage"], "enemy", 18, 5, -20, [damage(110),detonate(90),dash(5,'back'),stride('far')], {tags:['heavy','far']}),
  skill("ts.ult", "Stoop and Strike", "Dive with the hawk, stun the target and ready both Stride bonuses.",
    ["mobility", "aoe_damage", "crowd_control"], "enemy", 16, 60, 0, [dash(16,'toTarget',false,[damage(200),damage(150,circle(4,'target')) ,status('st.hawk.stun')]),{type:'status',affects:'self',status:'st.hawk.open',duration:8},{type:'status',affects:'self',status:'st.hawk.close',duration:8}], {tags:['ultimate','burst']}),
  skill("ts.weave", "Weave", "Dash through harm and gain a missing Stride bonus. 3 charges.",
    ["mobility"], "direction", 5, 6, 0, [dash(5,'aim',true),script('hawk.weave')], {...dodge,charges:3}),
  skill("sl.harry", "Harry", "Send the hawk to interrupt and weaken its prey. Restores 10 Keen.",
    ["interrupt", "crowd_control"], "enemy", 24, 10, 10, [interrupt(4),status('st.hawk.harry'),script('hawk.command')]),
  skill("sl.drag", "Drag Home", "Drag and root a foe. An immovable enemy is slowed instead. Costs 15 Keen.",
    ["crowd_control"], "enemy", 20, 16, -15, [script('hawk.drag')]),
  skill("sl.circle", "Circle High", "Circle above a clearing and rake and Mark enemies below. Costs 25 Keen.",
    ["aoe_damage"], "ground", 22, 14, -25, [zone(circle(6),'aim',6,.5,[damage(14),mark],{visual:'hawk_circle'})]),
  skill("sl.sight", "Shared Sight", "Improve your critical chance and hasten your hawk’s rakes.",
    ["empower"], "none", 0, 20, 0, [self('st.hawk.sight')]),
  skill("sl.talon", "Talon Brand", "Send the hawk to tear armor and leave a bleeding wound. Costs 15 Keen.",
    ["single_damage"], "enemy", 24, 8, -15, [damage(60),status('st.hawk.brand'),status('st.sundered'),script('hawk.command')]),
  skill("lc.stake", "Stake", "Pin the target with a thrown spear. Costs 15 Keen.",
    ["crowd_control", "single_damage"], "enemy", 24, 12, -15, [damage(80),status('st.hawk.root',target,2)]),
  skill("lc.quiver", "Quiver Empty", "Channel repeated throws into a cone. Costs 25 Keen.",
    ["aoe_damage"], "direction", 14, 12, -25, [], {channel:{duration:1.5,interval:.3},channelEffects:[damage(45,cone(14))]}),
  skill("lc.whistle", "Shrill Whistle", "Interrupt nearby enemies and have the hawk Mark one. Restores 10 Keen.",
    ["interrupt", "aoe_damage"], "none", 0, 12, 10, [interrupt(3,circle(10)),damage(25,circle(10)),script('hawk.firstMark')]),
  skill("lc.plant", "Planted Stance", "Plant your feet to throw harder and faster. Dodge or jump to end the stance.",
    ["empower"], "none", 0, 20, 0, [self('st.hawk.plant')]),
  skill("lc.skim", "Skimming Javelin", "Skim the ground to strike and Crack enemies along a line. Costs 20 Keen.",
    ["aoe_damage"], "direction", 20, 9, -20, [{type:'damage',shape:line(20,1.3),maxTargets:4,amount:{power:.7},onHit:[status('st.sundered')]}]),
  skill("ts.close", "Close the Gap", "Dash to the target and slow it for a follow-up throw.",
    ["mobility", "crowd_control", "single_damage"], "enemy", 14, 9, 0, [dash(14,'toTarget',false,[damage(70),status('st.hawk.slow')]),stride('near')], {tags:['near','mobility']}),
  skill("ts.fling", "Fling Wide", "Throw a fan of bleeding hatchets and prepare to close in. Costs 20 Keen.",
    ["aoe_damage"], "direction", 14, 9, -20, [{type:'projectile',range:14,speed:34,radius:.5,count:3,spreadDeg:35,visual:'axe',onHit:[damage(60),bleed]},stride('far')], {tags:['far','ranged']}),
  skill("ts.heel", "Heel Cut", "Interrupt and root the enemy with a low chop. Restores 12 Keen.",
    ["interrupt", "crowd_control"], "enemy", 3, 12, 12, [interrupt(4),damage(40),status('st.hawk.root',target,1.5),stride('near')], {tags:['near','interrupt']}),
  skill("ts.signal", "Glove Signal", "Order the hawk to strike, Mark and weaken its target. Costs 15 Keen.",
    ["single_damage"], "enemy", 20, 10, -15, [damage(80),mark,status('st.hawk.signal'),stride('far'),script('hawk.command')], {tags:['far','ranged']}),
  skill("ts.reap", "Reaping Circle", "Spin around to strike enemies and detonate their primers. Costs 25 Keen.",
    ["aoe_damage"], "none", 0, 10, -25, [damage(80,circle(4),[detonate(70)]),stride('near')], {tags:['near','aoe']}),
];
export function specs(cls:ClassDef):SpecDef[]{
 const ids=(p:string,n:string)=>n.split(' ').map(id=>`hawk.${p}.${id}`);
 const passives=['st.hawk.glove'];return [
 {...specialization(cls,1,'skyleash','Skyleash','Mark your prey and guide a diving hawk.','dps',cls.baseStats,{basic:'hawk.sl.dart1',heavy:'hawk.sl.stoop',ult:'hawk.sl.ult',dodge:'hawk.sl.cover'},ids('sl','harry drag circle sight talon'),ids('sl','harry circle talon sight'),{passives}),index:0},
 specialization(cls,1,'longcast','Longcast','Pin your prey and strike with heavy javelins.','dps',cls.baseStats,{basic:'hawk.lc.cast1',heavy:'hawk.lc.skyfall',ult:'hawk.lc.ult',dodge:'hawk.lc.vault'},ids('lc','stake quiver whistle plant skim'),ids('lc','stake whistle skim quiver'),{passives}),
 specialization(cls,2,'talonstep','Talonstep','Alternate close hatchet cuts and distant throws.','dps',{maxHp:950,armor:.1,poise:120,moveSpeed:6,resourceRegen:4},{basic:'hawk.ts.chop1',heavy:'hawk.ts.throw',ult:'hawk.ts.ult',dodge:'hawk.ts.weave'},ids('ts','close fling heel signal reap'),ids('ts','close fling heel reap'),{passives,resourceStart:'empty',gauge:{status:'st.hawk.open',states:['st.hawk.open','st.hawk.close'],label:'Stride',max:2},visual:{weapon:'axe'}})];
}
