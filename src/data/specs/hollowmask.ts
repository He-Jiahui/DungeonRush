import {CRIT_ZONE} from '../../core/damage';
import type {AbilityDef,ClassDef,CustomEffectFn,EffectDef,SpecDef} from '../../core/types';
import {legacyPayloads,when,buff,builder,circle,cleanse,damage,dash,debuff,detonate,dodge,heal,interrupt,line,script,self,shield,specialization,status,target,zone} from './skills';
const rind='st.mask.rind', bloom='st.mask.bloom', frenzy='st.mask.frenzy', bleed=status('st.mask.bleed');
const cone=(range:number)=>({kind:'cone',range,arcDeg:110} as const);
const chain=(slug:string,i:number):Partial<AbilityDef>=>({comboWindow:1,feel:i===3?'large':'small',tags:['basic',slug==='rm.seed'?'ranged':'melee'],castTime:.14,recovery:.34,comboNext:i<3?`mask.${slug}${i+1}`:undefined});
const addRind=(stacks:number,bonusTag?:string):EffectDef=>({type:'gauge',spec:'hollowmask.stonehide',status:rind,stacks,bonusTag});
export const statuses=[
 debuff('st.mask.hookbleed','Hooked Wound','Hooked thorns deepen the bleed.',6,{dot:{interval:1,amount:{power:.04}}}),
 buff(rind,'Rind','Each layer reduces incoming damage.',4,{maxStacks:5,decayOne:true,mods:[{stat:'damageTakenMult',mul:.97}]}),
 buff('st.mask.grain','Stone Grain','Being struck builds Rind.',Infinity,{onStruck:[addRind(1)]}),
 buff(bloom,'Bloom','A living seed heals its bearer over time.',8,{grantCue:'bloom',hot:{amount:{power:.14},interval:1}}),
 buff(frenzy,'Frenzy','Each stack increases haste.',5,{maxStacks:5,mods:[{stat:'haste',add:.04}]}),
 debuff('st.mask.bleed','Briar Wound','Bleeds while thorns cling to the wound.',6,{dot:{amount:{power:.08},interval:1}}),
 buff('st.mask.old','Old-Growth Bark','Maximum health rises and Rind stays full.',8,{mods:[{stat:'maxHp',mul:1.3}]}),
 buff('st.mask.hard','Hardened Grain','Resin hardens against incoming blows.',1.2,{mods:[{stat:'damageTakenMult',mul:.6}]}),
 debuff('st.mask.stare','Held Gaze','Deals less damage and moves slowly [×].',5,{slow:.3,mods:[{stat:'damageDealtMult',mul:.85}]}),
 debuff('st.mask.snag','Snagged','Thorns slow movement.',1.1,{slow:.4}),
 buff('st.mask.briarward','Thicket Shelter','Thorns shelter allies from damage.',1.1,{mods:[{stat:'damageTakenMult',mul:.85}]}),
 debuff('st.mask.root','Fen Roots','Roots hold the target still.',1,{root:true}),
 debuff('st.mask.slow','Spore Haze','Spores slow movement.',3,{slow:.3}),
 debuff('st.mask.howl','Faltering Prey','Deals less damage [×].',4,{mods:[{stat:'damageDealtMult',mul:.9}]}),
 buff('st.mask.amber','Amber Shell','Takes less damage.',6,{mods:[{stat:'damageTakenMult',mul:.7}]}),
 buff('st.mask.red','Red Moon','The hunt empowers your attacks [×].',8,{mods:[{stat:'damageDealtMult',mul:1.2}]}),
 buff('st.mask.stalk','Stalking Pace','Run faster and prime a critical bite.',4,{mods:[{stat:'moveSpeed',mul:1.4}]}),
 debuff('st.mask.daze','Tossed','Unable to act after being thrown.',1,{stun:true}),
];
const plantBloom:EffectDef={type:'status',status:bloom,shape:target,baseSnapshot:true};
export const secondSeed:EffectDef={type:'selectParty',select:{kind:'lowestHealth',range:12,withoutStatus:bloom},effects:[plantBloom]};
const support={
  'mask.seed':{type:'selectParty',select:{kind:'lowestHealth',range:12,extraTargetTag:'mask.twinSeeds'},effects:[plantBloom]},
  'mask.petal':{type:'selectParty',select:{kind:'nearestOther'},effects:[plantBloom]},
  'mask.secondSeed':secondSeed,
  'mask.garden':{type:'selectParty',select:{kind:'nearby',range:5,from:'origin'},
    effects:[{type:'extendStatus',statuses:[bloom],seconds:1,capAtDuration:true}]},
} satisfies Record<string,EffectDef>;
const buildFrenzy:EffectDef={type:'status',status:frenzy,affects:'self',baseSnapshot:true};
const bite=(criticalPower:boolean):EffectDef=>({type:'withStacks',subject:'caster',status:frenzy,effects:[
  {type:'damage',shape:target,amount:{power:1.3},stackPower:{perStack:.13},criticalPower},detonate(100)]});
const redClaw=when('caster',{kind:'status',status:'st.mask.red'},[
  {type:'dash',distance:8,direction:'toTarget',duration:.18,through:true,iframes:false,requireTarget:true},buildFrenzy,
],[buildFrenzy]);
const toss:EffectDef={type:'reposition',placement:'throwBehindCaster',distance:5};
export const customEffects:Record<string,CustomEffectFn>={
 ...legacyPayloads({...support,'mask.redClaw':redClaw,'mask.toss':toss}),
 'mask.old':(w,c)=>{w.applyStatus(c.caster,rind,{stacks:5,duration:12,srcId:c.caster.id});w.heal(c.caster.id,c.caster,c.caster.stats.maxHp*.3/1.3,{abilityId:c.abilityId});},
 'mask.bite':(w,c)=>{let pct=130*(1+.1*(w.getStatus(c.caster,frenzy)?.stacks??0));if(w.removeStatus(c.caster,'st.mask.stalk'))pct*=CRIT_ZONE * (1 + c.caster.stats.critBonus);w.applyEffects(c.caster,[damage(pct),detonate(100)],c);},
};
// Skill catalogue
const skill = builder('mask', 'nature', '❖', 'slash_arc');
export const skills: AbilityDef[] = [
  skill("sh.fist1", "Root Fist", "Sweep enemies with a wooden fist. Restores 6 Resin.",
    ["aoe_damage"], "direction", 3, 0, 6, [damage(12,cone(3))], chain('sh.fist',1)),
  skill("sh.fist2", "Back Fist", "Sweep enemies with a wooden fist. Restores 6 Resin.",
    ["aoe_damage"], "direction", 3, 0, 6, [damage(14,cone(3))], chain('sh.fist',2)),
  skill("sh.fist3", "Stump Drop", "Sweep enemies with a wooden fist. Restores 12 Resin.",
    ["aoe_damage"], "direction", 3, 0, 12, [{type:'damage',shape:cone(3),amount:{power:.24},stagger:25,onHit:[status('st.sundered')]},addRind(1)], chain('sh.fist',3)),
  skill("rm.seed1", "Seed Toss", "Throw a seed at the enemy. Restores 3 Resin.",
    ["single_damage"], "enemy", 18, 0, 3, [damage(14)], chain('rm.seed',1)),
  skill("rm.seed2", "Second Seed", "Throw a seed at the enemy. Restores 3 Resin.",
    ["single_damage"], "enemy", 18, 0, 3, [damage(16)], chain('rm.seed',2)),
  skill("rm.seed3", "Bloomseed", "Throw a seed at the enemy. Restores 6 Resin.",
    ["single_damage"], "enemy", 18, 0, 6, [damage(28),support['mask.seed']], chain('rm.seed',3)),
  skill("tf.claw1", "Bramble Claw", "Rake the enemy and build Frenzy. Restores 8 Resin.",
    ["single_damage"], "enemy", 3, 0, 8, [redClaw,damage(18)], chain('tf.claw',1)),
  skill("tf.claw2", "Cross Claw", "Rake the enemy and build Frenzy. Restores 8 Resin.",
    ["single_damage"], "enemy", 3, 0, 8, [redClaw,damage(20)], chain('tf.claw',2)),
  skill("tf.claw3", "Thorn Drag", "Rake the enemy and build Frenzy. Restores 12 Resin.",
    ["single_damage"], "enemy", 3, 0, 12, [redClaw,damage(36,target,[bleed])], chain('tf.claw',3)),
  skill("sh.buck", "Antler Buck", "Interrupt and knock enemies back with your antlers. Restores 10 Resin.",
    ["interrupt", "aoe_damage", "crowd_control"], "direction", 4, 8, 10, [damage(50,cone(4)),interrupt(3,cone(4)),{type:'displace',mode:'push',distance:2,shape:cone(4)}], {tags:['heavy','interrupt']}),
  skill("sh.ult", "Old Growth", "Grow a full shell of bark, gain health and taunt nearby foes.",
    ["group_taunt", "damage_reduction", "aoe_damage"], "none", 10, 75, 0, [self('st.mask.old'),{type:'status',affects:'self',status:rind,stacks:5,duration:12,baseSnapshot:true},
      {type:'heal',affects:'self',shape:target,amount:{casterMaxHpPct:.3/1.3},ignoreCastPotency:true,canCrit:false},{type:'taunt',shape:circle(10),duration:4},damage(100,circle(10))], {tags:['ultimate','defensive']}),
  skill("sh.sethard", "Set Hard", "Harden your mask, gain Rind and resist damage. 2 charges.",
    ["damage_reduction"], "none", 0, 7, 0, [addRind(2,'mask.secondSkin'),self('st.mask.hard')], dodge),
  skill("rm.spore", "Sporeburst", "Burst spores around an enemy to interrupt and slow the pack. Restores 10 Resin.",
    ["crowd_control", "interrupt", "aoe_damage"], "enemy", 20, 9, 10, [damage(50,circle(6,'target'),[interrupt(3),status('st.mask.slow')])], {tags:['heavy','interrupt']}),
  skill("rm.ult", "Spring Returns", "Revive fallen allies and channel healing Blooms around you.",
    ["revive", "group_heal"], "none", 20, 90, 0, [{type:'revive',shape:circle(20),hpPct:.4}], {tags:['ultimate','revive'],channel:{duration:4,interval:1},channelEffects:[heal(70,circle(20)),status(bloom,circle(20))]}),
  skill("rm.petal", "Petalfall", "Recover health and plant Blooms on yourself and the nearest ally. 2 charges.",
    ["single_heal"], "none", 0, 8, 0, [{type:'heal',affects:'self',shape:target,amount:{casterMaxHpPct:.08}},self(bloom),support['mask.petal']], dodge),
  skill("tf.snap", "Gullet Snap", "Bite harder with each Frenzy stack and detonate primers. Costs 30 Resin.",
    ["single_damage"], "enemy", 3, 6, -30, [{type:'withStacks',subject:'caster',status:'st.mask.stalk',consume:'before',minimum:1,effects:[bite(true)],otherwise:[bite(false)]}], {tags:['heavy','melee']}),
  skill("tf.ult", "Red Moon Hunt", "Fill Frenzy and leap with your claws under the red moon.",
    ["empower", "mobility"], "none", 8, 60, 0, [self('st.mask.red'),{type:'status',status:frenzy,affects:'self',stacks:5,duration:8}], {tags:['ultimate']}),
  skill("tf.leap", "Fen Leap", "Leap through danger and strike nearby foes on landing. 2 charges.",
    ["mobility", "aoe_damage"], "direction", 7, 5, 0, [dash(7,'aim',true,[damage(25,circle(2.5))])], dodge),
  skill("sh.mire", "Mire Stomp", "Drag enemies in, taunt them and build extra threat. Restores 15 Resin.",
    ["group_taunt", "crowd_control", "aoe_damage"], "none", 0, 12, 15, [{type:'displace',shape:circle(8),mode:'pull',distance:2},{type:'taunt',shape:circle(8),duration:4},{type:'damage',shape:circle(8),amount:{power:.25},threatMult:3}]),
  skill("sh.stare", "Mask Stare", "Taunt the target, slow it and weaken its attacks. Restores 8 Resin.",
    ["taunt", "damage_reduction", "crowd_control"], "enemy", 20, 10, 8, [{type:'taunt',shape:target,duration:5},status('st.mask.stare')]),
  skill("sh.moss", "Mossmend", "Recover health over time based on your Rind. Costs 25 Resin.",
    ["single_heal"], "none", 0, 18, -25, [{type:'periodic',count:4,interval:1,tick:{type:'selfHot',maxHpPct:0,perStack:{status:rind,maxHpPct:.01,minimum:1}}}]),
  skill("sh.thicket", "Thicket Ring", "Raise a thorn ring that slows enemies and protects allies. Costs 30 Resin.",
    ["crowd_control", "group_damage_reduction", "aoe_damage"], "none", 0, 20, -30, [zone(circle(6),'self',6,1,[damage(15),status('st.mask.snag')]),zone(circle(6),'self',6,1,[status('st.mask.briarward')],{affects:'allies'})]),
  skill("sh.rush", "Bog Rush", "Charge through enemies to gain Rind and detonate primers. Costs 15 Resin.",
    ["mobility", "aoe_damage"], "direction", 20, 12, -15, [damage(50,line(9,2),[detonate(70),addRind(1)]),dash(9,'aim')]),
  skill("rm.graft", "Graft", "Heal an ally and consume their Bloom for extra healing. Costs 20 Resin.",
    ["single_heal"], "ally", 22, 0, -20, [heal(170),{type:'withStacks',status:bloom,minimum:1,consume:'before',effects:[heal(60)]}], {castTime:0.5}),
  skill("rm.garden", "Fen Garden", "Grow a garden that heals allies and sustains their Blooms. Costs 28 Resin.",
    ["group_heal"], "ground", 20, 14, -28, [zone(circle(5),'aim',8,1,[heal(28),support['mask.garden']],{affects:'allies',visual:'heal_circle',supportPulse:true})]),
  skill("rm.sweet", "Sweetwater", "Cleanse harmful effects and plant Bloom. Costs 12 Resin.",
    ["cleanse", "single_heal"], "ally", 22, 8, -12, [cleanse(2),status(bloom)]),
  skill("rm.pollen", "Pollen Drift", "Heal nearby allies and plant Bloom on them. Costs 25 Resin.",
    ["group_heal"], "none", 0, 16, -25, [heal(30,circle(14)),status(bloom,circle(14))]),
  skill("rm.amber", "Amber Coat", "Shield the ally and soften incoming damage. Costs 15 Resin.",
    ["damage_reduction", "shield"], "ally", 22, 14, -15, [shield(80,6),status('st.mask.amber')]),
  skill("tf.lunge", "Thornlunge", "Leap to an enemy, wound it and pin it in place.",
    ["mobility", "crowd_control", "single_damage"], "enemy", 12, 9, 0, [dash(12,'toTarget',false,[damage(70),bleed,status('st.mask.root')])]),
  skill("tf.rend", "Briar Rend", "Slash three times and Crack armor in a cone. Costs 20 Resin.",
    ["aoe_damage"], "direction", 3.5, 8, -20, [damage(35,cone(3.5)),damage(35,cone(3.5)),damage(35,cone(3.5),[status('st.sundered')])]),
  skill("tf.howl", "Cutting Howl", "Interrupt enemies and weaken their attacks. Restores 12 Resin.",
    ["interrupt", "aoe_damage"], "direction", 8, 12, 12, [interrupt(3,cone(8)),damage(30,cone(8),[status('st.mask.howl')])]),
  skill("tf.stalk", "Stalk", "Move faster, shed threat and ready a critical bite.",
    ["empower"], "none", 0, 18, 0, [self('st.mask.stalk'),{type:'scaleThreat',keep:.5}]),
  skill("tf.toss", "Toss Prey", "Throw the target behind you and stun it. Costs 20 Resin.",
    ["crowd_control", "single_damage"], "enemy", 3, 14, -20, [damage(80),toss,status('st.mask.daze')]),
];
export function specs(cls:ClassDef):SpecDef[]{
 const ids=(p:string,n:string)=>n.split(' ').map(id=>`mask.${p}.${id}`);
 return [
 {...specialization(cls,1,'stonehide','Stonehide Mask','Grow bark under fire and hold enemies with roots.','tank',cls.baseStats,{basic:'mask.sh.fist1',heavy:'mask.sh.buck',ult:'mask.sh.ult',dodge:'mask.sh.sethard'},ids('sh','mire stare moss thicket rush'),ids('sh','mire stare thicket rush'),{resourceStart:'empty',passives:['st.mask.grain'],gauge:{label:'Rind',max:5,status:rind}}),index:0},
 specialization(cls,1,'rainmother','Rainmother Mask','Plant Blooms and Graft a wounded ally.','healer',{maxHp:850,armor:.08,threatMult:1,poise:100,moveSpeed:6,healPower:.97,resourceRegen:4},{basic:'mask.rm.seed1',heavy:'mask.rm.spore',ult:'mask.rm.ult',dodge:'mask.rm.petal'},ids('rm','graft garden sweet pollen amber'),ids('rm','graft garden sweet pollen'),{resourceStart:'full',visual:{primary:0x638fad}}),
 specialization(cls,2,'thornfang','Thornfang Mask','Build Frenzy with claws and finish with Gullet Snap.','dps',{maxHp:950,armor:.1,threatMult:1,poise:120,moveSpeed:6,healPower:1,resourceRegen:3},{basic:'mask.tf.claw1',heavy:'mask.tf.snap',ult:'mask.tf.ult',dodge:'mask.tf.leap'},ids('tf','lunge rend howl stalk toss'),ids('tf','lunge rend howl toss'),{resourceStart:'empty',gauge:{label:'Frenzy',max:5,status:frenzy},visual:{primary:0xb25753}})];
}
