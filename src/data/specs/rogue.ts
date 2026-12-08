import { CRIT_ZONE } from '../../core/damage';
import type { AbilityDef, ClassDef, CustomEffectFn, EffectDef, ReplicatedEntity, SpecDef } from '../../core/types';
import {delivers, buff, builder, circle, damage, dash, debuff, dodge, heritageWithFourth, interrupt, script, self, specialization, status, target, zone } from './skills';

const venom = (stacks = 1): EffectDef => ({type:'status', status:'st.rog.venom', stacks});
const shroud = 'st.rog.shroud';
const hidden = (source: ReplicatedEntity) => source.statuses.some(s => s.id === shroud);
const coshStun = (s: ReplicatedEntity, t: ReplicatedEntity) => hidden(s) || (s.pos.x-t.pos.x)*Math.sin(t.yaw)+(s.pos.z-t.pos.z)*Math.cos(t.yaw)<0;
const cracked = status('st.sundered');
export const statuses = [
  debuff('st.rog.wire','Wire Wound','Bleeds while the wire holds.',6,{dot:{interval:1,amount:{power:.08}}}),
  debuff('st.rog.silence','Gagged','Cannot begin a cast.',3,{silence:true}),
  debuff('st.rog.debtor','Named Debtor','Your finishers hit harder. Collect the debt on death.',10,{finisherBonus:{abilities:['rog.settle','rog.vc.septic','rog.sh.arrival'],multiplier:1.2},onHolderDeath:[script('rog.collectDebt')]}),
  buff('st.rog.plague','Plague Ledger','Your Venom ticks twice as fast.',8,{timerRate:{status:'st.rog.venom',mult:2}}),
  buff('st.rog.coat','Deadening Coat','Your attacks leave their victims numb.',16,{maxStacks:4,nextHit:{effects:[status('st.rog.numb')]}}),
  debuff('st.rog.numb','Numbed','Deals less damage [×].',4,{mods:[{stat:'damageDealtMult',mul:.85}]}),
  debuff('st.rog.miasma','Miasma','Enemies in the cloud deal less damage [×].',1.1,{mods:[{stat:'damageDealtMult',mul:.9}]}),
  buff(shroud,'Shrouded','Your next attack from the smoke deals extra damage.',2,{nextHit:{multiplier:1.5}}),
  buff('st.rog.cover','Smoke Cover','Smoke softens incoming blows.',1,{mods:[{stat:'damageTakenMult',mul:.5}]}),
  buff('st.rog.refuge','Smoke Refuge','The smoke protects allies within it.',1.1,{mods:[{stat:'damageTakenMult',mul:.8}]}),
  debuff('st.rog.lull','Lulled','Stunned until struck.',4,{stun:true,breakOnDamage:true}),
  debuff('st.rog.coin','Distracted','Turns to the sound and moves more slowly.',2,{slow:.5}),
];
const chain = (id:string, step:number):Partial<AbilityDef> => ({tags:['basic','melee'], comboNext:step<3?`rog.${id}${step+1}`:undefined, castTime:.12, recovery:.32});
const byStacks = (consume:boolean):CustomEffectFn => (world,ctx) => {
  const victim = ctx.target;
  if (!victim) return;
  const stacks = world.getStatus(victim,'st.rog.venom')?.stacks ?? 0;
  world.applyEffects(ctx.caster,[damage(consume?Math.max(60,35*stacks):40+20*stacks)],ctx);
  if (consume) world.removeStatus(victim,'st.rog.venom');
  else if (stacks) for(const enemy of world.enemiesOf(ctx.caster)) {
    if(enemy!==victim && Math.hypot(enemy.pos.x-victim.pos.x,enemy.pos.z-victim.pos.z)<=(ctx.caster.gearBuild?.bind&&ctx.caster.gearBuild.set==='rogue.venomcraft.set'?6:4)) world.applyStatus(enemy,'st.rog.venom',{srcId:ctx.caster.id,stacks});
  }
};
const blinkBehind:EffectDef = {type:'custom',id:'rog.behind'};
const smokeZone = (friendly:boolean):EffectDef => zone(circle(8),'self',6,.5,friendly?[status('st.rog.refuge')]:[status('st.rog.silence'),status('st.marked')],{affects:friendly?'allies':'enemies',visual:'void_pool'});
export const customEffects: Record<string,CustomEffectFn> = {
  'rog.septic':delivers({effects: [venom()]}, byStacks(false)), 'rog.consumeVenom':byStacks(true),
  'rog.collectDebt':(_w,{caster})=>{caster.resource=Math.min(caster.stats.maxResource,caster.resource+60);const skill=caster.abilities.find(a=>a.def.id==='rog.turncloak');if(skill){skill.charges=skill.def.charges??1;skill.cooldownLeft=0;}},
  'rog.double':(w,c)=>{const t=c.target;if(!t)return;const crit=t.stunned||w.hasStatus(t,'st.sundered');w.applyEffects(c.caster,[{type:'damage',shape:target,amount:{power:.45*(crit?CRIT_ZONE * (1 + c.caster.stats.critBonus):1)},canCrit:!crit}],c);},
  'rog.dust':delivers({effects:[status('st.rog.dazed')]},(w,c)=>{const t=c.target;if(!t)return;if(t.tier==='boss'||t.tier==='miniboss')w.dealDamage(c.caster.id,t,1,{stagger:60,abilityId:c.abilityId});else w.applyStatus(t,'st.rog.dazed',{duration:t.tier==='elite'?1.2:2.5,srcId:c.caster.id});}),
  'rog.cosh':delivers({controlStatus:(s,t)=>coshStun(s,t)?'st.rog.dazed':undefined},(w,c)=>{const t=c.target;if(t && coshStun(c.caster,t))w.applyStatus(t,'st.rog.dazed',{duration:.8,srcId:c.caster.id});}),
  'rog.arrive':delivers({controlStatus:s=>hidden(s)?'st.rog.dazed':undefined},(w,c)=>{const stun=hidden(c.caster);w.applyEffects(c.caster,[blinkBehind,damage(stun?192:120),...(stun?[status('st.rog.dazed',target,1.5)]:[])],c);}),
  'rog.lull':delivers({effects:[status('st.rog.lull')]},(w,c)=>{const t=c.target;if(!t||t.tier==='boss'||t.tier==='miniboss')return;w.applyStatus(t,'st.rog.lull',{srcId:c.caster.id,duration:(w.hasStatus(c.caster,shroud)?6:4)*(t.tier==='elite'?.5:1)});}),
  'rog.coin':delivers({effects:[status('st.rog.coin')]},(w,c)=>{for(const e of w.enemiesOf(c.caster)){if(Math.hypot(e.pos.x-c.aimPoint.x,e.pos.z-c.aimPoint.z)>6)continue;e.yaw=Math.atan2(c.aimPoint.x-e.pos.x,c.aimPoint.z-e.pos.z);w.applyStatus(e,'st.rog.coin',{srcId:c.caster.id});for(const ally of w.party())if(ally.role!=='tank'&&e.threat[ally.id])e.threat[ally.id]*=.7;}}),
};
// Skill catalogue
const skill = builder('rog', 'physical', '🗡', 'slash_arc');
export const skills: AbilityDef[] = [
  skill("vc.cut1", "Coated Cut", "Cut the target and apply Venom. Builds 10 Tally.",
    ["single_damage"], "enemy", 3, 0, 10, [damage(15,target,[venom()])], chain('vc.cut',1)),
  skill("vc.cut2", "Second Coat", "Reapply Venom with an off-hand cut. Builds 10 Tally.",
    ["single_damage"], "enemy", 3, 0, 10, [damage(17,target,[venom()])], chain('vc.cut',2)),
  skill("vc.cut3", "Deep Dose", "Drive a double dose of Venom into the wound. Builds 15 Tally.",
    ["single_damage"], "enemy", 3, 0, 15, [damage(28,target,[venom(2)])], chain('vc.cut',3)),
  skill("vc.septic", "Turn Septic", "Strike harder per Venom stack and spread the stacks to nearby enemies. Costs 40 Tally.",
    ["single_damage", "aoe_damage"], "enemy", 3, 5, -40, [script('rog.septic')], {tags:['heavy','melee']}),
  skill("vc.ult", "Plague Ledger", "Shatter vials around the landing point, fully poison enemies and accelerate your Venom ticks.",
    ["aoe_damage"], "ground", 16, 60, 0, [damage(60,circle(8,'aim'),[venom(5)]),self('st.rog.plague')], {tags:['ultimate','aoe'],telegraph:circle(8,'aim')}),
  skill("vc.slick", "Slick Step", "Dash through harm and leave a pool that steadily poisons enemies. 2 charges.",
    ["mobility", "aoe_damage"], "direction", 5, 6, 0, [zone(circle(3),'self',3,1,[venom()],{visual:'poison'}),dash(5,'aim',true)], dodge),
  skill("sh.tap1", "Shadow Tap", "Strike from shadow to build Tally. Builds 10 Tally.",
    ["single_damage"], "enemy", 3, 0, 10, [damage(16)], chain('sh.tap',1)),
  skill("sh.tap2", "Off-Hand Tap", "Follow the first blow with a quick off-hand strike. Builds 10 Tally.",
    ["single_damage"], "enemy", 3, 0, 10, [damage(18)], chain('sh.tap',2)),
  skill("sh.tap3", "Cosh", "Stun when you strike from behind or from Shroud. Builds 15 Tally.",
    ["single_damage", "crowd_control"], "enemy", 3, 0, 15, [script('rog.cosh'),damage(30)], chain('sh.tap',3)),
  skill("sh.arrival", "Dark Arrival", "Close behind the enemy and stab. From Shroud, strike harder and stun. Costs 40 Tally.",
    ["mobility", "single_damage", "crowd_control"], "enemy", 10, 8, -40, [dash(10,'toTarget',false,[script('rog.arrive')])], {tags:['heavy','mobility']}),
  skill("sh.ult", "Lights Out", "Fill Tally and raise smoke that silences and marks foes while protecting allies. Builds 100 Tally.",
    ["silence", "group_damage_reduction"], "none", 8, 75, 100, [smokeZone(false),smokeZone(true)], {tags:['ultimate','defensive']}),
  skill("sh.thin", "Thin Air", "Drop threat and enter Shroud. Briefly take less damage. 2 charges.",
    ["damage_reduction"], "none", 0, 9, 0, [{type:'custom',id:'rog.shed',params:{keep:0}},self(shroud),self('st.rog.cover')], dodge),
  skill("ct.wire", "Wire Loop", "Silence the target with a wire that leaves a bleeding wound. Builds 20 Tally.",
    ["silence", "single_damage"], "enemy", 3, 14, 20, [damage(40),status('st.rog.silence'),status('st.rog.wire')]),
  skill("ct.opening", "False Opening", "Gain Tally and let your next Settle count as a rear attack. Builds 20 Tally.",
    ["empower"], "none", 0, 12, 20, [{type:'status',status:'st.rog.veil',affects:'self',duration:4}]),
  skill("ct.double", "Double Entry", "Strike twice. The second stab critically hits stunned or Cracked foes. Costs 20 Tally.",
    ["single_damage"], "enemy", 3, 8, -20, [damage(45),script('rog.double')]),
  skill("ct.dust", "Dust in the Eye", "Throw dust to stun. Elites recover early and bosses only stagger.",
    ["crowd_control"], "enemy", 8, 18, 0, [damage(15),script('rog.dust')]),
  skill("ct.debtor", "Name the Debtor", "Your finishers hit this enemy harder. Its death pays Tally and readies Turncloak.",
    ["empower"], "enemy", 20, 20, 0, [status('st.rog.debtor')]),
  skill("vc.dart", "Blowdart", "Launch a dart carrying a double dose of Venom. Builds 10 Tally.",
    ["single_damage"], "enemy", 18, 6, 10, [damage(30,target,[venom(2)])]),
  skill("vc.miasma", "Miasma Flask", "Lay a cloud that builds Venom and weakens enemy attacks. Costs 20 Tally.",
    ["aoe_damage", "crowd_control"], "ground", 12, 14, -20, [zone(circle(4.5),'aim',6,1,[venom(),status('st.rog.miasma')],{visual:'poison'})]),
  skill("vc.coat", "Deadening Coat", "Coat your blades so your next hits weaken their victims.",
    ["crowd_control", "empower"], "none", 0, 16, 0, [{type:'status',status:'st.rog.coat',affects:'self',stacks:4}]),
  skill("vc.pearl", "Choke Pearl", "Interrupt the target with a poisonous pearl. Builds 20 Tally.",
    ["interrupt"], "enemy", 14, 12, 20, [interrupt(4),damage(30,target,[venom()])]),
  skill("vc.comedue", "Come Due", "Consume Venom to deal immediate damage and Crack the target. Costs 20 Tally.",
    ["single_damage"], "enemy", 3, 10, -20, [script('rog.consumeVenom'),cracked]),
  skill("sh.lull", "Lullaby Tap", "Stun until the target takes damage. Shroud extends the stun.",
    ["crowd_control"], "enemy", 3, 20, 0, [script('rog.lull')]),
  skill("sh.trip", "Tripwire", "Lay a trap that stuns and Cracks the first group to cross it. Builds 10 Tally.",
    ["crowd_control", "aoe_damage"], "ground", 10, 12, 10, [zone(circle(3),'aim',15,1,[damage(40),status('st.rog.dazed',target,1.5),cracked],{trap:true})]),
  skill("sh.coin", "Thrown Coin", "Turn enemies toward the coin, slow them and divert threat away from vulnerable allies.",
    ["crowd_control"], "ground", 20, 15, 0, [script('rog.coin')]),
  skill("sh.gag", "Gag Knot", "Interrupt, silence and strike the target. Builds 20 Tally.",
    ["interrupt", "silence"], "enemy", 6, 12, 20, [interrupt(4),status('st.rog.silence',target,2),damage(30)]),
  skill("sh.second", "Second Shadow", "Dash through danger and enter Shroud on arrival.",
    ["mobility"], "direction", 9, 14, 0, [dash(9,'aim',true,[self(shroud)])]),
];
export function specs(cls:ClassDef):SpecDef[] {
  const ids=(prefix:string, names:string) => names.split(' ').map(name=>`rog.${prefix}.${name}`);
  const stats={maxHp:950,armor:.1,threatMult:1,poise:120,moveSpeed:6,resourceRegen:3};
  return [heritageWithFourth(cls,ids('ct','wire opening double dust debtor'),'rog.ct.double'),
    specialization(cls,1,'venomcraft','Venomcraft','Stack Venom, spread it through a pack and turn it septic.','dps',{...stats,resourceRegen:4},
      {basic:'rog.vc.cut1',heavy:'rog.vc.septic',ult:'rog.vc.ult',dodge:'rog.vc.slick'},ids('vc','dart miasma coat pearl comedue'),ids('vc','dart miasma pearl comedue'),{resourceStart:'empty'}),
    specialization(cls,2,'smokehand','Smokehand','Disappear in smoke and attack from behind.','dps',stats,
      {basic:'rog.sh.tap1',heavy:'rog.sh.arrival',ult:'rog.sh.ult',dodge:'rog.sh.thin'},ids('sh','lull trip coin gag second'),ids('sh','trip gag second lull'),{resourceStart:'empty'})];
}
