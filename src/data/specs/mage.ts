import type {AbilityDef, ClassDef, CustomEffectFn, EffectDef, SpecDef} from '../../core/types';
import {delivers,buff,builder,circle,cleanse,damage,dash,debuff,detonate,dodge,heritageWithFourth,interrupt,line,script,self,shield,specialization,status,target,zone} from './skills';
const heat='st.mage.heat', chill=status('st.chilled'), ignite=status('st.ignited');
const root=status('st.mage.rimebound',target,1.5);
const cone={kind:'cone',range:8,arcDeg:80} as const;
const fireBurst:EffectDef={type:'detonate',shape:target,primers:['ignite'],bonus:[damage(120)]};
const gainHeat=(amount:number):EffectDef=>({type:'custom',id:'mage.addHeat',params:{amount}});
const chain=(id:string,step:number):Partial<AbilityDef>=>({tags:['basic','ranged'],school:id==='eq.stroke'?'fire':'frost',castTime:.18,recovery:.31,comboNext:step<3?`mage.${id}${step+1}`:undefined});
export const statuses=[
  buff(heat,'Heat','Fire strokes build Heat for an instant Brandscript.',60,{maxStacks:5}),
  buff('st.mage.hotbrand','Brand at Full Heat','Brandscript can be cast instantly.',60,{castModifier:{ability:'mage.eq.brand',castTime:0,consume:true}}),
  buff('st.mage.orrery','Orbiting Glyphs','A basic cast launches an orbiting glyph.',10,{maxStacks:3,castModifier:{tag:'basic',extra:[damage(35)],consume:true}}),
  buff('st.mage.mirror','Mirrored Script','Echoes the next skill that has a cast time.',6,{castModifier:{requiresWindup:true,echo:.5,consume:true}}),
  debuff('st.mage.gravity','Gravity Drag','The well slows enemies.',1,{slow:.4}),
  debuff('st.mage.annul','Annulled','Cannot start a cast.',1.5,{silence:true}),
  debuff('st.mage.fuse','Lit Fuse','Explodes when its fuse expires.',4,{onExpire:[damage(140,circle(4,'target'),[ignite])]}),
  buff('st.mage.kindle','Kindled Quill','Writes spells more quickly.',6,{mods:[{stat:'haste',add:.15}]}),
  debuff('st.mage.whiteout','Snowblind','Moves slowly inside the storm.',1,{slow:.5}),
  debuff('st.mage.frozen','Frozen Solid','Frozen in place and unable to act.',2,{stun:true}),
  debuff('st.mage.numb','Numbing Frost','Moves more slowly.',3,{slow:.4}),
  buff('st.mage.hoarshell','Shell of Rime','Chills enemies that strike from close range.',3,{onStruck:[script('mage.chillMelee')]}),
];
export const customEffects:Record<string,CustomEffectFn>={
  'mage.addHeat':(w,c,p)=>{if(c.caster.specId!=='mage.emberquill')return;const stacks=w.applyStatus(c.caster,heat,{srcId:c.caster.id,stacks:Number(p.amount)});if(stacks?.stacks===5)w.applyStatus(c.caster,'st.mage.hotbrand',{srcId:c.caster.id});},
  'mage.spendHeat':(w,c)=>{if(w.getStatus(c.caster,heat)?.stacks===5){w.removeStatus(c.caster,heat);if(c.caster.gearBuild?.bind&&c.caster.gearBuild.set==='mage.emberquill.set')w.applyStatus(c.caster,heat,{srcId:c.caster.id});}},
  'mage.sear':delivers({pulses: {kind: 'heal', count: 3, interval: 1}}, (w,c)=>{const n=w.getStatus(c.caster,heat)?.stacks??0;w.removeStatus(c.caster,heat);w.removeStatus(c.caster,'st.mage.hotbrand');for(let i=1;i<=3;i++)w.schedule(i,()=>{if(c.caster.alive)w.heal(c.caster.id,c.caster,c.caster.stats.maxHp*(.05+.01*n),{abilityId:c.abilityId,hot:true});});}),
  'mage.shatter':(w,c)=>{const e=c.target;if(e&&(e.rooted||e.stunned||w.hasStatus(e,'st.chilled')))w.applyEffects(c.caster,[damage(130),damage(80,circle(4,'target'))],c);},
  'mage.hail':(w,c)=>{if(c.target)w.applyEffects(c.caster,[damage(w.hasStatus(c.target,'st.chilled')?36.4:28)],c);},
  'mage.whiteout':(w,c)=>{const e=c.target;if(!e)return;const key=`whiteout:${c.caster.id}`;const last=Number(e.custom[key+'last']??-100);const ticks=w.time-last>.8?1:Number(e.custom[key]??0)+1;e.custom[key]=ticks;e.custom[key+'last']=w.time;if(ticks===3)w.applyStatus(e,'st.mage.frozen',{srcId:c.caster.id});},
  'mage.chillMelee':(w,c)=>{const t=c.target;if(t&&Math.hypot(t.pos.x-c.caster.pos.x,t.pos.z-c.caster.pos.z)<=4)w.applyEffects(c.caster,[chill],c);},
};
// Skill catalogue
const skill = builder('mage', 'arcane', '✧', 'bolt_cast');
export const skills: AbilityDef[] = [
  skill("eq.stroke1", "Ember Stroke", "Scribe a burning stroke to build Heat. Restores 3 Ink.",
    ["single_damage"], "enemy", 22, 0, 3, [damage(24,target,[gainHeat(1)])], chain('eq.stroke',1)),
  skill("eq.stroke2", "Hot Stroke", "Trace a second stroke and build Heat. Restores 3 Ink.",
    ["single_damage"], "enemy", 22, 0, 3, [damage(26,target,[gainHeat(1)])], chain('eq.stroke',2)),
  skill("eq.stroke3", "Cinder Signature", "Sign the spell in cinders to Ignite the target. Restores 8 Ink.",
    ["single_damage"], "enemy", 22, 0, 8, [damage(48,target,[ignite,gainHeat(1)])], chain('eq.stroke',3)),
  skill("eq.brand", "Brandscript", "Blast enemies around the target and detonate Ignite. Full Heat makes the cast instant. Costs 30 Ink.",
    ["aoe_damage"], "enemy", 22, 6, -30, [script('mage.spendHeat'),damage(180),damage(60,circle(3,'target')),fireBurst], {school:'fire',castTime:.8,tags:['heavy','ranged','detonator']}),
  skill("eq.ult", "Burn the Page", "Summon a firestorm that Ignites enemies and fills Heat.",
    ["aoe_damage"], "ground", 22, 60, 0, [damage(220,circle(7,'aim'),[ignite]),zone(circle(7),'aim',5,.5,[damage(30),ignite],{visual:'fire_pool'}),gainHeat(5)], {school:'fire',castTime:.5,tags:['ultimate','aoe']}),
  skill("eq.flash", "Flashpaper", "Blink forward and Ignite enemies around your departure point. 2 charges.",
    ["mobility", "aoe_damage"], "direction", 7, 6, 0, [damage(30,circle(3),[ignite]),dash(7,'aim',true)], {...dodge,school:'fire'}),
  skill("hf.quill1", "Rime Quill", "Send a frozen quill into the target. Restores 3 Ink.",
    ["single_damage"], "enemy", 24, 0, 3, [damage(22)], chain('hf.quill',1)),
  skill("hf.quill2", "Second Quill", "Follow the first quill with another frost strike. Restores 3 Ink.",
    ["single_damage"], "enemy", 24, 0, 3, [damage(24)], chain('hf.quill',2)),
  skill("hf.quill3", "Hoar Spike", "Chill the target with a spike of ice. Restores 8 Ink.",
    ["single_damage"], "enemy", 24, 0, 8, [damage(44,target,[status('st.chilled',target,2)])], chain('hf.quill',3)),
  skill("hf.break", "Breakfrost", "Shatter a Chilled or immobilized foe for extra damage around it. Costs 30 Ink.",
    ["aoe_damage"], "enemy", 24, 6, -30, [damage(150),script('mage.shatter')], {school:'frost',castTime:.6,tags:['heavy','ranged']}),
  skill("hf.ult", "Whiteout", "Channel a blizzard that Chills and eventually freezes enemies inside.",
    ["aoe_damage", "crowd_control"], "ground", 24, 75, 0, [], {school:'frost',castTime:.5,tags:['ultimate'],channel:{duration:4,interval:.5},channelEffects:[damage(35,circle(8,'aim'),[chill,status('st.mage.whiteout'),script('mage.whiteout')])]}),
  skill("hf.shell", "Hoar Shell", "Shield yourself and Chill attackers within melee reach. 2 charges.",
    ["shield"], "none", 0, 8, 0, [{type:'shield',shape:target,affects:'self',duration:3,amount:{power:1.2}},self('st.mage.hoarshell')], dodge),
  skill("ss.orrery", "Orrery", "Orbiting glyphs join your next basic attacks. Costs 20 Ink.",
    ["empower", "single_damage"], "none", 0, 18, -20, [{type:'status',status:'st.mage.orrery',affects:'self',stacks:3}]),
  skill("ss.well", "Gravity Well", "Pull enemies into a well that slows and damages them. Costs 25 Ink.",
    ["crowd_control", "aoe_damage"], "ground", 22, 16, -25, [{type:'displace',shape:circle(5,'aim'),distance:3,mode:'pull'},zone(circle(5),'aim',4,.5,[damage(12),status('st.mage.gravity')])], {castTime:.4}),
  skill("ss.mirror", "Mirror Script", "Repeat the next spell with a wind-up at reduced power.",
    ["empower"], "none", 0, 20, 0, [self('st.mage.mirror')]),
  skill("ss.trailing", "Trailing Star", "Pierce enemies in a line and detonate their primers. Costs 20 Ink.",
    ["aoe_damage"], "direction", 26, 9, -20, [damage(110,line(26,1.4),[detonate(80)])], {castTime:.5,recovery:.3,telegraph:line(26,1.4)}),
  skill("ss.annul", "Annul", "Strip a protective effect, strike and silence the enemy. Costs 10 Ink.",
    ["silence", "single_damage"], "enemy", 24, 14, -10, [{type:'cleanse',shape:target,kind:'buff',count:1},damage(40),status('st.mage.annul')]),
  skill("eq.fuse", "Slow Fuse", "Plant a delayed fuse that Ignites foes near the target. Costs 15 Ink.",
    ["aoe_damage"], "enemy", 22, 10, -15, [status('st.mage.fuse')], {school:'fire'}),
  skill("eq.charline", "Charline", "Burn a strip of ground that Ignites enemies crossing it. Costs 20 Ink.",
    ["aoe_damage"], "direction", 16, 12, -20, [zone(line(16,2.5),'self',5,.5,[damage(14),ignite],{visual:'fire_pool'})], {school:'fire',castTime:.3}),
  skill("eq.sear", "Sear Shut", "Consume Heat to heal over time and remove a harmful effect.",
    ["single_heal", "cleanse"], "none", 0, 25, 0, [script('mage.sear'),{type:'cleanse',shape:target,affects:'self',count:1}]),
  skill("eq.blowback", "Blowback", "Interrupt and push enemies in a cone. Restores 10 Ink.",
    ["interrupt", "crowd_control", "aoe_damage"], "direction", 8, 12, 10, [interrupt(3,cone),damage(45,cone),{type:'displace',shape:cone,mode:'push',distance:3}], {school:'fire'}),
  skill("eq.kindle", "Kindle Script", "Build Heat and briefly increase haste.",
    ["empower"], "none", 0, 20, 0, [gainHeat(3),self('st.mage.kindle')]),
  skill("hf.hail", "Hail Quills", "Channel a volley that hits Chilled targets harder. Costs 20 Ink.",
    ["single_damage"], "enemy", 24, 8, -20, [], {school:'frost',channel:{duration:1.5,interval:.3},channelEffects:[script('mage.hail')]}),
  skill("hf.furrow", "Frost Furrow", "Carve a frozen strip that roots each enemy on first crossing. Costs 25 Ink.",
    ["crowd_control"], "ground", 20, 18, -25, [zone(line(10,2),'aim',6,.15,[root,chill],{oncePerTarget:true,visual:'frost_field'})]),
  skill("hf.freeze", "Hard Freeze", "Root and Chill enemies in a nova around you. Restores 10 Ink.",
    ["crowd_control", "aoe_damage"], "none", 6, 14, 10, [damage(40,circle(6),[status('st.mage.rimebound',target,2),chill])], {school:'frost'}),
  skill("hf.numbing", "Numbing Word", "Interrupt and slow the target with a word of frost. Restores 10 Ink.",
    ["interrupt", "crowd_control"], "enemy", 24, 12, 10, [interrupt(4),damage(30),status('st.mage.numb')], {school:'frost'}),
  skill("hf.glaze", "Glaze", "Shield an ally. When the shield ends it Chills nearby enemies. Costs 15 Ink.",
    ["shield"], "ally", 20, 16, -15, [shield(130,6,target,[status('st.chilled',circle(4))])]),
];
export function specs(cls:ClassDef):SpecDef[] {
  const ids=(prefix:string,names:string)=>names.split(' ').map(n=>`mage.${prefix}.${n}`);
  const stats={maxHp:820,armor:.06,poise:90,moveSpeed:5.8,resourceRegen:5};
  return [heritageWithFourth(cls,ids('ss','orrery well mirror trailing annul'),'mage.ss.trailing'),
    specialization(cls,1,'emberquill','Emberquill','Build Heat with strokes and release Brandscript.','dps',stats,
      {basic:'mage.eq.stroke1',heavy:'mage.eq.brand',ult:'mage.eq.ult',dodge:'mage.eq.flash'},ids('eq','fuse charline sear blowback kindle'),ids('eq','fuse charline blowback kindle'),{gauge:{status:heat,max:5,label:'Heat'}}),
    specialization(cls,2,'hoarfrost','Hoarfrost','Root and Chill your enemies, then shatter them.','dps',stats,
      {basic:'mage.hf.quill1',heavy:'mage.hf.break',ult:'mage.hf.ult',dodge:'mage.hf.shell'},ids('hf','hail furrow freeze numbing glaze'),ids('hf','hail freeze numbing furrow'))];
}
