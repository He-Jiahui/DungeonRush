import type {AbilityDef,ClassDef,CustomEffectFn,EffectCtx,IWorld,EffectDef,SpecDef} from '../../core/types';
import {buff,builder,circle,damage,dash,debuff,detonate,dodge,heritageWithFourth,interrupt,line,script,self,specialization,status,target,zone} from './skills';
const smoulder='st.ash.smoulder',ignite=status('st.ignited');
const applySmoulder=(stacks:number):EffectDef=>({type:'status',status:smoulder,stacks});
const chain=(slug:string,step:number):Partial<AbilityDef>=>({tags:['basic','ranged'],castTime:.16,recovery:.34,comboNext:step<3?`ash.${slug}${step+1}`:undefined});
const ignition=(amount:number):EffectDef=>({type:'detonate',primers:['ignite'],shape:target,bonus:[damage(amount)]});
function answerEmptyLeash(w:IWorld,c:EffectCtx) {
  if (w.zones.some(z=>z.ownerId===c.caster.id && (z.def.bound?.hold==='heel' || z.def.bound?.hold==='latch'))) return;
  w.applyEffects(c.caster,[zone(circle(2),'self',8,1,[damage(7)],{followSpeed:14,visual:'fiend_emberling',bound:{fiend:'emberling',hold:'heel',cap:1}})],c);
}
export const statuses=[
 debuff(smoulder,'Smoulder','Stacking embers burn the target.',10,{maxStacks:5,dot:{interval:1,amount:{power:.05},school:'fire'}}),
 buff('st.ash.everburn','Undying Embers','Your Smoulder lasts and burns harder.',10,{sustainPeriodic:{status:smoulder,potency:1.5}}),
 buff('st.ash.husk','Husk of Ash','Incoming blows are softened and scatter embers on the attacker.',1,{mods:[{stat:'damageTakenMult',mul:.3}],onStruck:[applySmoulder(2)]}),
 buff('st.ash.openkiln','Open Kiln','Crucible Bolt casts faster, costs nothing and recharges quickly.',8,{castModifier:{ability:'ash.kb.crucible',cost:0,cooldown:1/3,castTime:.5}}),
 debuff('st.ash.prey','Prey','Bound fiends bite it 30% harder [×].',6,{takenMods:[{zone:'compound',value:.3,source:'st.ash.prey',when:{bound:true}}]}),
 buff('st.ash.fed','Fed Leash','Your bound fiends bite 40% harder [×] and 30% faster.',8,{damageMods:[{zone:'compound',value:.4,source:'st.ash.fed',when:{bound:true}}],timerRate:{bound:true,mult:1.3}}),
 buff('st.ash.warden','Warden at Heel','An Ash Warden at your side softens blows and bites enemies within 4 m that strike you.',8,{mods:[{stat:'damageTakenMult',mul:.7}],onStruck:[{type:'custom',id:'ash.wardenBite',params:{powerPercent:30}}]}),
 debuff('st.ash.grip','Fiend Grip','A fiend pins the target.',1.5,{root:true}),debuff('st.ash.soot','Sootbound','Soot slows movement.',1.1,{slow:.2}),debuff('st.ash.throat','Ashen Throat','Cannot begin a cast.',2,{silence:true}),
 buff('st.ash.bellows','Bellows Draft','Gain critical chance and cast faster.',6,{mods:[{stat:'crit',add:.25}],castModifier:{castTime:.8}}),
 debuff('st.ash.stopper','Heat Fracture','Fire deals more damage to the target.',5,{schoolVulnerability:{school:'fire',multiplier:1.1}}),
];
export const customEffects:Record<string,CustomEffectFn>={
 'ash.stoke':(w,c)=>{const t=c.target;if(!t)return;const n=w.getStatus(t,smoulder)?.stacks??0;if(!n)return;w.applyEffects(c.caster,[damage(20*n)],c);for(const e of w.enemiesOf(c.caster))if(e!==t&&Math.hypot(e.pos.x-t.pos.x,e.pos.z-t.pos.z)<=5)w.applyStatus(e,smoulder,{stacks:2,srcId:c.caster.id});},
 'ash.flare':(w,c)=>{const t=c.target;if(!t)return;const n=w.getStatus(t,smoulder)?.stacks??0;w.removeStatus(t,smoulder);w.applyEffects(c.caster,[damage(30*n),damage(15*n,circle(4,'target')),ignition(90)],c);},
 'ash.sic':(w,c)=>{if(c.target){answerEmptyLeash(w,c);w.commandLeash(c.caster,c.target);}},
 'ash.feed':(w,c)=>{
   answerEmptyLeash(w,c);
   for(const z of w.zones) if(z.ownerId===c.caster.id && z.def.bound && z.def.bound.hold!=='guard') z.timeLeft+=3;
 },
 'ash.wardenBite':(w,c,p)=>{if(c.target&&Math.hypot(c.target.pos.x-c.caster.pos.x,c.target.pos.z-c.caster.pos.z)<=4)w.applyEffects(c.caster,[damage(Number(p.powerPercent))],c);},
 'ash.warm':(w,c)=>{for(let tick=1;tick<=8;tick++)w.schedule(tick,()=>{if(c.caster.alive&&w.enemiesOf(c.caster).some(e=>e.statuses.some(s=>s.srcId===c.caster.id&&(s.id===smoulder||s.id==='st.ignited'))))w.heal(c.caster.id,c.caster,c.caster.stats.maxHp*.02,{hot:true,abilityId:c.abilityId});});},
};
// Skill catalogue
const build = builder('ash', 'fire', '♨', 'cinder_cast');
const skill = (...args:Parameters<typeof build>):AbilityDef => {
  const def=build(...args);
  return {...def,vfx:{...def.vfx,anim:'cast_fwd',color:0xff7a2a}};
};
export const skills: AbilityDef[] = [
  skill("sb.flick1", "Smoulder Flick", "Build Smoulder on the target. Restores 3 Kindling.",
    ["single_damage"], "enemy", 24, 0, 3, [damage(18,target,[applySmoulder(1)])], chain('sb.flick',1)),
  skill("sb.flick2", "Banked Flick", "Add another layer of Smoulder. Restores 3 Kindling.",
    ["single_damage"], "enemy", 24, 0, 3, [damage(20,target,[applySmoulder(1)])], chain('sb.flick',2)),
  skill("sb.flick3", "Raked Coals", "Rake the coals for a heavier Smoulder strike. Restores 8 Kindling.",
    ["single_damage"], "enemy", 24, 0, 8, [damage(34,target,[applySmoulder(1)])], chain('sb.flick',3)),
  skill("sb.stoke", "Stoke", "Ignite the target and spread its Smoulder to nearby foes. Costs 25 Kindling.",
    ["aoe_damage"], "enemy", 24, 5, -25, [script('ash.stoke'),ignite], {tags:['heavy','ranged']}),
  skill("sb.ult", "Everburn", "Fully stack Smoulder in an area and sustain the stronger burns.",
    ["aoe_damage"], "ground", 22, 60, 0, [{type:'status',shape:circle(8,'aim'),status:smoulder,stacks:5},self('st.ash.everburn')], {tags:['ultimate'],castTime:.4}),
  skill("sb.husk", "Ash Husk", "Resist incoming blows and coat attackers in Smoulder. 2 charges.",
    ["damage_reduction"], "none", 0, 8, 0, [self('st.ash.husk')], dodge),
  skill("kb.shot1", "Kiln Shot", "Fire a hot shot from the kiln. Restores 4 Kindling.",
    ["single_damage"], "enemy", 24, 0, 4, [damage(26)], chain('kb.shot',1)),
  skill("kb.shot2", "Second Firing", "Follow up with another kiln shot. Restores 4 Kindling.",
    ["single_damage"], "enemy", 24, 0, 4, [damage(28)], chain('kb.shot',2)),
  skill("kb.shot3", "White Shot", "Fire a white-hot shot that Ignites its target. Restores 8 Kindling.",
    ["single_damage"], "enemy", 24, 0, 8, [damage(52,target,[ignite])], chain('kb.shot',3)),
  skill("kb.crucible", "Crucible Bolt", "Charge a heavy bolt and detonate primers on impact. Costs 35 Kindling.",
    ["single_damage"], "enemy", 26, 6, -35, [damage(230),detonate(140)], {castTime:1,tags:['heavy','ranged','detonator']}),
  skill("kb.ult", "Blow the Kiln", "Blast enemies away and briefly empower Crucible Bolt.",
    ["aoe_damage", "empower"], "none", 6, 60, 0, [damage(150,circle(6)),{type:'displace',mode:'push',shape:circle(6),distance:4},self('st.ash.openkiln')], {tags:['ultimate','aoe']}),
  skill("kb.vent", "Vent", "Rocket backward and burn enemies where you stood. 2 charges.",
    ["mobility", "aoe_damage"], "direction", 8, 6, 0, [damage(40,circle(3)),dash(8,'back',true)], dodge),
  skill("fl.hound", "Bind Coalhound", "Bind a Coalhound to your heel for 30 s. It runs down the enemy you attack and bites it and every enemy within 2 m of it each second for 22% power, Igniting them (primed). With nothing to hunt it returns to your heel. Casting again rebinds it for a full 30 s. Costs 30 Kindling.",
    ["summon", "single_damage"], "none", 0, 30, -30, [zone(circle(2),'self',30,1,[damage(22),ignite],{followSpeed:14,visual:'fiend_hound',bound:{fiend:'coalhound',hold:'heel'}})]),
  skill("fl.sic", "Sic", "Lash an enemy up to 24 m away for 60% power, pin it for 1.5 s and mark it as Prey for 6 s. Every fiend you have bound goes for it at once, and fiends bite Prey 30% harder. With an empty leash, an Emberling answers first. Restores 10 Kindling.",
    ["crowd_control", "single_damage"], "enemy", 24, 8, 10, [damage(60),status('st.ash.grip'),status('st.ash.prey'),script('ash.sic')]),
  skill("fl.feed", "Feed the Leash", "Feed the leash for 8 s: your bound fiends bite 40% harder and 30% faster, and every binding lasts 3 s longer. Fiends you call while it lasts are fed too; feeding the Ruinmaw is your strongest moment. With an empty leash, an Emberling answers first. Costs 20 Kindling.",
    ["empower"], "none", 0, 20, -20, [script('ash.feed'),self('st.ash.fed')]),
  skill("fl.swarm", "Emberling Swarm", "Loose a swarm of Emberlings on a 5 m patch of ground up to 22 m away for 6 s. They burn every enemy on it every 0.5 s for 10% power and Ignite it (primed). Costs 25 Kindling.",
    ["summon", "aoe_damage"], "ground", 22, 14, -25, [zone(circle(5),'aim',6,.5,[damage(10),ignite],{visual:'fiend_swarm',bound:{fiend:'swarm',hold:'post'}})], {telegraph:circle(5,'aim')}),
  skill("fl.warden", "Ash Warden", "Call an Ash Warden to your side for 8 s. You take 30% less damage, and it bites any enemy within 4 m that strikes you for 30% power. The Warden never leaves your side and takes no commands.",
    ["summon", "damage_reduction"], "none", 0, 25, 0, [self('st.ash.warden'),zone(circle(1),'self',8,1,[],{follow:'caster',visual:'fiend_warden',bound:{fiend:'warden',hold:'guard'}})]),
  skill("sb.wick", "Long Wick", "Strike the target and add several Smoulder stacks. Costs 12 Kindling.",
    ["single_damage"], "enemy", 24, 6, -12, [damage(30,target,[applySmoulder(3)])]),
  skill("sb.bank", "Soot Bank", "Lay a cloud that slows enemies and builds Smoulder. Costs 22 Kindling.",
    ["aoe_damage", "crowd_control"], "ground", 22, 14, -22, [zone(circle(5),'aim',8,1,[applySmoulder(1),status('st.ash.soot')],{visual:'fire_pool'})]),
  skill("sb.throat", "Throatful of Ash", "Interrupt and silence the target and add Smoulder. Restores 10 Kindling.",
    ["interrupt", "silence"], "enemy", 22, 12, 10, [interrupt(4),status('st.ash.throat'),applySmoulder(1)]),
  skill("sb.warm", "Warm Hands", "Heal while an enemy carries your Smoulder or Ignite.",
    ["single_heal"], "none", 0, 18, 0, [script('ash.warm')]),
  skill("sb.flare", "Flare Up", "Consume Smoulder in a burst and detonate Ignite. Costs 20 Kindling.",
    ["aoe_damage"], "enemy", 24, 10, -20, [script('ash.flare')]),
  skill("kb.slug", "Slag Slug", "Strike instantly and Ignite the target. Costs 20 Kindling.",
    ["single_damage"], "enemy", 24, 8, -20, [damage(110,target,[ignite])]),
  skill("kb.mortar", "Mortar Pot", "Lob a pot that explodes after a delay and Ignites nearby enemies. Costs 25 Kindling.",
    ["aoe_damage"], "ground", 22, 12, -25, [zone(circle(4.5),'aim',0,1,[damage(170),ignite],{delay:1.2,visual:'fire_pool'})], {castTime:0.4}),
  skill("kb.bellows", "Bellows", "Increase critical chance and shorten cast times.",
    ["empower"], "none", 0, 20, 0, [self('st.ash.bellows')]),
  skill("kb.stopper", "Kiln Stopper", "Interrupt the target and leave it vulnerable to fire. Restores 10 Kindling.",
    ["interrupt"], "enemy", 22, 12, 10, [interrupt(4),damage(50),status('st.ash.stopper')]),
  skill("kb.line", "Firing Line", "Burn through a line and detonate Ignited enemies. Costs 30 Kindling.",
    ["aoe_damage"], "direction", 20, 14, -30, [damage(180,line(20,3),[ignition(100)])], {castTime:0.6}),
];
export function specs(cls:ClassDef):SpecDef[]{
 const ids=(p:string,n:string)=>n.split(' ').map(id=>`ash.${p}.${id}`);
 const stats={maxHp:820,armor:.06,poise:90,moveSpeed:5.8,resourceRegen:5};
 return [heritageWithFourth(cls,ids('fl','hound sic feed swarm warden'),'ash.fl.hound'),
 specialization(cls,1,'slowburn','Slowburn','Stack Smoulder and spread it across the pack.','dps',stats,{basic:'ash.sb.flick1',heavy:'ash.sb.stoke',ult:'ash.sb.ult',dodge:'ash.sb.husk'},ids('sb','wick bank throat warm flare'),ids('sb','wick bank throat flare')),
 specialization(cls,2,'kilnburst','Kilnburst','Ignite the target and follow with a charged bolt.','dps',{...stats,resourceRegen:6},{basic:'ash.kb.shot1',heavy:'ash.kb.crucible',ult:'ash.kb.ult',dodge:'ash.kb.vent'},ids('kb','slug mortar bellows stopper line'),ids('kb','slug mortar stopper bellows'))];
}
