import type {AbilityDef,ClassDef,CustomEffectFn,Entity,SpecDef} from '../../core/types';
import {delivers,buff,builder,circle,cleanse,damage,debuff,detonate,dodge,heal,heritageWithFourth,interrupt,script,self,shield,specialization,status,target,zone} from './skills';
import { getStatus } from '../../core/registry';
const vow='st.priest.vow',verses='st.priest.verses',smoke='st.priest.censersmoke',toll='st.priest.toll',burn='st.priest.cense';
const harms=[smoke,toll,burn];
const cone={kind:'cone',range:8,arcDeg:90} as const;
const chain=(id:string,step:number):Partial<AbilityDef>=>({tags:['basic','ranged'],school:id==='dc.note'?'shadow':'holy',castTime:.16,recovery:.3,comboNext:step<3?`priest.${id}${step+1}`:undefined});
export const statuses=[
 buff(vow,'Vowed','Receives a share of the damage dealt by the priest.',12,{convert:{event:'damage',pct:.45}}),
 buff('st.priest.compact','Compact Tithe','Receives an additional share of the priest’s damage.',10,{convert:{event:'damage',pct:.35}}),
 buff(verses,'Verses','Lingering effects empower Requiem.',60,{maxStacks:3}),
 buff('st.priest.pall','Shrouding Pall','Incoming damage is halved.',1.5,{mods:[{stat:'damageTakenMult',mul:.5}]}),
 buff('st.priest.vigil','Watched','Receive healing when health falls dangerously low.',8,{threshold:{below:.2,effects:[heal(250)]}}),
 buff('st.priest.bear','Burden Shared','Takes less damage.',6,{mods:[{stat:'damageTakenMult',mul:.7}]}),
 debuff(smoke,'Censer Smoke','Smoke steadily drains health.',12,{dot:{amount:{power:.16},interval:1,school:'shadow'}}),
 debuff(toll,'Echoing Toll','The toll deals lingering damage.',10,{dot:{amount:{power:.1},interval:1,school:'shadow'}}),
 debuff(burn,'Censer Burn','Holy fire burns the target.',8,{dot:{amount:{power:.14},interval:1,school:'holy'}}),
 debuff('st.priest.cloth','Bound in Cloth','Cannot move.',1.5,{root:true}),
 debuff('st.priest.quiet','Dead Air','Cannot cast while in the hush.',.4,{silence:true}),
 buff('st.priest.wake','Wake Held','Lingering damage heals a wounded ally.',8,{periodicHeal:{radius:20,pct:.25}}),
 ...harms.map(id=>buff('st.priest.rites.'+id.split('.').pop(),'Rites of '+({[smoke]:'Smoke',[toll]:'Mourning',[burn]:'Censure'}[id]),'Your lingering harm ticks faster.',8,{timerRate:{status:id,mult:1.5}})),
];
const distance=(a:Entity,b:Entity)=>Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z);
export const customEffects:Record<string,CustomEffectFn>={
 'priest.freeVow':(w,c)=>{const ally=w.party().filter(a=>a.alive&&!w.hasStatus(a,vow)&&distance(a,c.caster)<=20).sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp||a.id-b.id)[0];if(ally)w.applyStatus(ally,vow,{srcId:c.caster.id});},
 'priest.extend':(w,c)=>{for(const s of c.target?.statuses??[])if(s.srcId===c.caster.id&&harms.includes(s.id))s.timeLeft+=2;},
 'priest.prepareRequiem':(w,c)=>{const full=w.getStatus(c.caster,verses)?.stacks===3;c.caster.custom.wideRequiem=full;if(full)w.removeStatus(c.caster,verses);},
 'priest.drain':(w,c)=>{let amount=0;const off=w.onEvent(e=>{if(e.type==='damage'&&e.srcId===c.caster.id&&e.abilityId===c.abilityId)amount+=e.amount;});try{w.applyEffects(c.caster,[damage(50,c.caster.custom.wideRequiem?circle(4,'target'):target)],c);}finally{off();}w.heal(c.caster.id,c.caster,amount*(c.caster.gearBuild?.bind&&c.caster.gearBuild.set==='priest.dirgecaller.set'?.4:.3),{abilityId:c.abilityId,canCrit:false});},
 'priest.pall':(w,c)=>{for(const e of w.enemiesOf(c.caster))if(e.threat[c.caster.id])e.threat[c.caster.id]*=.5;},
 'priest.extendTended':(w,c)=>{const s=c.target&&w.getStatus(c.target,'st.priest.tended');if(s)s.timeLeft++;},
 'priest.candle':(_w,c)=>{if(c.target===c.caster)c.caster.resource=Math.min(c.caster.stats.maxResource,c.caster.resource+2);},
 'priest.shrive':(w,c)=>{const t=c.target;if(!t)return;const n=t.statuses.filter(s=>{const def=getStatus(s.id);return def.kind==='debuff'&&def.dispellable;}).length;w.applyEffects(c.caster,[cleanse(2),heal(50*Math.min(n,2))],c);},
 'priest.answered':(w,c)=>{for(const ally of w.party()){if(!ally.alive)continue;const vowed=w.getStatus(ally,vow)?.srcId===c.caster.id;if(vowed||distance(ally,c.caster)<=14)w.applyEffects(c.caster,[heal(vowed?140:70),status(vow)],{...c,target:ally});}},
 'priest.toll':delivers({effects: [status(toll)]}, (w,c)=>{const t=c.target;if(!t)return;if(w.getStatus(t,toll)?.srcId===c.caster.id){const near=w.enemiesOf(c.caster).filter(e=>e!==t&&distance(e,t)<=6).sort((a,b)=>distance(a,t)-distance(b,t)||a.id-b.id);for(const e of near.slice(0,2))w.applyStatus(e,toll,{srcId:c.caster.id});}w.applyStatus(t,toll,{srcId:c.caster.id});}),
};
// Skill catalogue
const skill = builder('priest', 'holy', '✦', 'hallow');
export const skills: AbilityDef[] = [
  skill("vo.flick1", "Censer Flick", "Swing the censer to strike at range.",
    ["single_damage"], "enemy", 20, 0, 3, [damage(20)], chain('vo.flick',1)),
  skill("vo.flick2", "Back Swing", "Strike again on the return swing.",
    ["single_damage"], "enemy", 20, 0, 3, [damage(22)], chain('vo.flick',2)),
  skill("vo.flick3", "Vow-Giver", "Strike and give a Vow to the most wounded ally without one.",
    ["single_damage", "single_heal"], "enemy", 20, 0, 6, [damage(38),script('priest.freeVow')], chain('vo.flick',3)),
  skill("vo.reckon", "Reckoning Word", "Strike and detonate a primer to heal Vowed allies through Tithe.",
    ["single_damage", "single_heal"], "enemy", 20, 8, -15, [damage(110),detonate(70)], {tags:['heavy','ranged','detonator']}),
  skill("vo.ult", "Solemn Compact", "Raise fallen allies, give them shielding and strengthen their Tithe.",
    ["revive", "group_shield"], "none", 20, 90, 0, [{type:'revive',shape:circle(20),hpPct:.4},status(vow,circle(20),15),status('st.priest.compact',circle(20)),shield(150,15,circle(20))], {tags:['ultimate','revive'],castTime:.6}),
  skill("vo.ward", "Sworn Ward", "Shield yourself and take a Vow.",
    ["shield"], "none", 0, 8, 0, [{type:'shield',shape:target,affects:'self',amount:{power:1.3},duration:3},self(vow)], dodge),
  skill("dc.note1", "Dirge Note", "Strike with a note of shadow.",
    ["single_damage"], "enemy", 20, 0, 3, [damage(22)], chain('dc.note',1)),
  skill("dc.note2", "Low Note", "Follow the opening note with a deeper tone.",
    ["single_damage"], "enemy", 20, 0, 3, [damage(24)], chain('dc.note',2)),
  skill("dc.note3", "Falling Cadence", "Strike and extend your lingering effects on this foe.",
    ["single_damage"], "enemy", 20, 0, 6, [damage(42),script('priest.extend')], chain('dc.note',3)),
  skill("dc.requiem", "Requiem", "Drain health over several pulses. Full Verses extend the drain to nearby enemies.",
    ["single_damage"], "enemy", 20, 7, -30, [script('priest.prepareRequiem')], {school:'shadow',tags:['heavy','ranged'],channel:{duration:2,interval:.5},channelEffects:[script('priest.drain')]}),
  skill("dc.ult", "Last Rites", "Strike enemies around the target and apply your lingering harms at accelerated speed.",
    ["aoe_damage"], "enemy", 20, 60, 0, [damage(120,circle(10,'target'),harms.map(id=>status(id))),...harms.map(id=>self('st.priest.rites.'+id.split('.').pop())),{type:'gauge',spec:'priest.dirgecaller',status:verses}], {school:'shadow',tags:['ultimate','aoe'],castTime:.5}),
  skill("dc.pall", "Pall", "Dissolve into smoke to reduce damage and shed threat.",
    ["damage_reduction"], "none", 0, 8, 0, [self('st.priest.pall'),script('priest.pall')], dodge),
  skill("vk.bell", "Vesper Bell", "Tend every ally within the sound of the bell.",
    ["group_heal"], "none", 14, 14, -25, [status('st.priest.tended',circle(14),6)]),
  skill("vk.hours", "Litany of Hours", "Channel pulses of healing that extend Tended on the ally.",
    ["single_heal"], "ally", 22, 10, -20, [], {channel:{duration:3,interval:.5},channelEffects:[heal(55),script('priest.extendTended')]}),
  skill("vk.candle", "Wake Candle", "Place a candle to heal allies. Recover extra Piety while standing beside it.",
    ["summon", "group_heal"], "ground", 18, 20, -20, [zone(circle(6),'aim',10,1,[heal(18),script('priest.candle')],{affects:'allies',visual:'heal_circle'})]),
  skill("vk.shrive", "Shrive", "Cleanse harmful effects and heal for each effect removed.",
    ["cleanse", "single_heal"], "ally", 22, 10, -10, [script('priest.shrive')]),
  skill("vk.vigil", "Keep Vigil", "Watch an ally and heal them if their health falls dangerously low.",
    ["single_heal"], "ally", 22, 30, 0, [status('st.priest.vigil')]),
  skill("vo.take", "Take the Vow", "Give an ally a Vow and a shield.",
    ["shield"], "ally", 22, 3, -10, [status(vow),shield(80,12)], {charges:2}),
  skill("vo.cense", "Cense the Guilty", "Burn and Mark an enemy with the censer.",
    ["single_damage"], "enemy", 20, 6, -12, [damage(40),status(burn),status('st.marked'),{type:'gauge',spec:'priest.dirgecaller',status:verses}]),
  skill("vo.sweep", "Thurible Sweep", "Strike enemies in a cone and give allies there a Vow.",
    ["aoe_damage"], "direction", 8, 10, -20, [damage(70,cone),status(vow,cone)]),
  skill("vo.bear", "Bear It For Them", "Protect an ally from damage and remove a harmful effect.",
    ["damage_reduction", "cleanse"], "ally", 22, 16, -15, [status('st.priest.bear'),cleanse(1)]),
  skill("vo.answered", "Vows Answered", "Heal Vowed allies and renew their Vow. Nearby allies receive a smaller heal and a Vow.",
    ["group_heal"], "none", 14, 25, -30, [script('priest.answered')]),
  skill("dc.smoke", "Censer Smoke", "Lay a lingering shadow wound on the enemy.",
    ["single_damage"], "enemy", 20, 0, -12, [status(smoke),{type:'gauge',spec:'priest.dirgecaller',status:verses}], {school:'shadow'}),
  skill("dc.toll", "Mourning Toll", "Mark the enemy and apply a lingering toll. Refresh it to spread the toll.",
    ["aoe_damage"], "enemy", 20, 8, -15, [damage(30),script('priest.toll'),status('st.marked'),{type:'gauge',spec:'priest.dirgecaller',status:verses}], {school:'shadow'}),
  skill("dc.deadair", "Dead Air", "Interrupt on landing and silence enemies inside the hush.",
    ["interrupt", "silence"], "ground", 18, 14, 8, [interrupt(3,circle(4,'aim')),zone(circle(4),'aim',3,.25,[status('st.priest.quiet')])]),
  skill("dc.cloth", "Gravecloth", "Lay a damaging patch that roots each enemy the first time it crosses.",
    ["crowd_control", "aoe_damage"], "ground", 18, 16, -20, [zone(circle(4),'aim',5,.5,[damage(10)]),zone(circle(4),'aim',5,.15,[status('st.priest.cloth')],{oncePerTarget:true})], {school:'shadow'}),
  skill("dc.wake", "Hold the Wake", "Your lingering damage heals the most wounded nearby ally.",
    ["single_heal", "empower"], "none", 0, 20, 0, [self('st.priest.wake')]),
];
export function specs(cls:ClassDef):SpecDef[] {
 const ids=(prefix:string,names:string)=>names.split(' ').map(n=>`priest.${prefix}.${n}`);
 return [heritageWithFourth(cls,ids('vk','bell hours candle shrive vigil'),'priest.vk.bell'),
  specialization(cls,1,'votary','Votary','Put Vows on your allies and heal them by dealing damage.','healer',{maxHp:850,armor:.08,threatMult:1,poise:100,moveSpeed:6,healPower:.97,resourceRegen:4.5},
   {basic:'priest.vo.flick1',heavy:'priest.vo.reckon',ult:'priest.vo.ult',dodge:'priest.vo.ward'},ids('vo','take cense sweep bear answered'),ids('vo','take cense answered bear')),
  specialization(cls,2,'dirgecaller','Dirgecaller','Lay lingering harms, build Verses and release Requiem.','dps',{maxHp:820,armor:.06,threatMult:1,poise:90,moveSpeed:5.8,healPower:1,resourceRegen:4.5},
   {basic:'priest.dc.note1',heavy:'priest.dc.requiem',ult:'priest.dc.ult',dodge:'priest.dc.pall'},ids('dc','smoke toll deadair cloth wake'),ids('dc','smoke toll deadair cloth'),{resourceName:'Dolor',gauge:{status:verses,max:3,label:'Verses'}})];
}
