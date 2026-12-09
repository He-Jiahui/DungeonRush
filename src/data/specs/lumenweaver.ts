import type {AbilityDef,ClassDef,CustomEffectFn,EffectDef,SpecDef} from '../../core/types';
import {delivers,buff,builder,circle,cleanse,damage,dash,debuff,detonate,dodge,heal,heritageWithFourth,interrupt,line,script,self,shield,specialization,status,target,zone} from './skills';
const skill=builder('heal','holy','✦','hallow');
const ignite=status('st.ignited'), mark=status('st.marked');
export const lumenStatuses=[
 debuff('st.heal.brand','Solar Scorch','Burns over time.',8,{dot:{interval:1,amount:{power:.12},school:'fire'}}),
 debuff('st.heal.dazzle','Dazzled','Deals less damage [×].',2,{mods:[{stat:'damageDealtMult',mul:.8}]}),
 debuff('st.heal.glare','Pinned by Light','Deals less damage [×].',4,{mods:[{stat:'damageDealtMult',mul:.85}]}),
 debuff('st.heal.lens','Under the Lens','Vulnerable to lances.',.6),
 buff('st.heal.corona','Solar Corona','Deals more damage [×]. Darts also mend a nearby ally.',8,{mods:[{stat:'damageDealtMult',mul:1.2}]}),
 buff('st.heal.thread','Thread of Light','The linked ally receives healing while in range.',8),
 buff('st.heal.bend','Deflected Blow','Reduces incoming damage.',6,{mods:[{stat:'damageTakenMult',mul:.65}]}),
 buff('st.heal.pane','Clear Ward','Prevents incoming harmful effects.',5,{blockDebuffs:true}),
 buff('st.heal.cathedral','Sheltering Glass','Reduces incoming damage.',6,{mods:[{stat:'damageTakenMult',mul:.8}]}),
 buff('st.heal.dome','Under Glass','Reduces incoming damage inside the dome.',1.05,{mods:[{stat:'damageTakenMult',mul:.75}]}),
];
const chain=(prefix:string,names:string[],amounts:number[],sun:boolean)=>names.map((n,i)=>skill(prefix+(i+1),n,'Fire a dart and restore Glow.',sun?['single_damage','aoe_damage']:['single_damage','shield'],'direction',sun?22:20,0,(sun?[3,3,8]:[3,3,6])[i],[{type:'projectile',speed:28,range:sun?22:20,radius:.4,pierce:sun&&i===2?-1:0,visual:'bolt',onHit:[damage(amounts[i]),script('heal.dartLinks'),...(i===2?[sun?ignite:script('heal.settingShield')]:[])]}],{tags:['basic','ranged'],castTime:.14,comboNext:i<2?'heal.'+prefix+(i+2):undefined,comboWindow:.9}));
export const lumenSkills:AbilityDef[]=[
 ...chain('sl.dart',['Sun Dart','Noon Dart','Flare Lance'],[24,26,46],true),...chain('pw.dart',['Facet Dart','Second Facet','Setting Dart'],[15,17,30],false),
 skill('sl.zenith','Zenith Lance','Pierce a line and detonate primers.',['aoe_damage'],'direction',24,6,-30,[damage(160,line(24,2),[detonate(120,12),script('heal.lensBonus')])],{castTime:.7}),
 skill('sl.ult','High Noon','A sunbeam follows the target, striking nearby enemies and mending nearby allies.',['aoe_damage'],'enemy',22,60,0,[],{channel:{duration:3,interval:.25},channelEffects:[damage(36,circle(3,'target')),heal(15,circle(3,'target'))],tags:['ultimate','ranged']}),
 skill('sl.flare','Flarestep','Blink forward and weaken enemies at the departure point.',['mobility'],'direction',7,6,0,[status('st.heal.dazzle',circle(3)),dash(7,'aim',true)],dodge),
 skill('pw.refract','Refract','A ray splits across enemies, interrupting and marking them.',['interrupt','aoe_damage'],'enemy',20,9,10,[script('heal.refract')]),
 skill('pw.ult','Cathedral of Glass','Raise fallen allies, shield the party and reduce incoming damage.',['revive','group_shield','group_damage_reduction'],'none',20,90,0,[{type:'revive',shape:circle(20),hpPct:.4},shield(220,10,circle(20)),status('st.heal.cathedral',circle(20))],{castTime:.6,tags:['ultimate']}),
 skill('pw.shell','Prism Shell','Shield yourself and heal when the shield ends.',['shield'],'none',0,8,0,[{type:'shield',affects:'self',shape:target,amount:{power:1.4},duration:3,onEnd:[heal(60)]}],dodge),
 skill('dm.thread','Lightthread','Weave a healing thread to an ally. Your darts mend them while linked.',['single_heal'],'ally',22,8,-15,[status('st.heal.thread'),script('heal.threadPulse')]),
 skill('dm.bloom','Daybloom','Plant a seed that bursts into healing light.',['group_heal'],'ground',20,12,-20,[zone(circle(5),'aim',0,1,[heal(110)],{delay:1.5})]),
 skill('dm.glint','Second Glint','Heal an ally. The heal doubles on a severely wounded target.',['single_heal'],'ally',22,14,0,[script('heal.glint')]),
 skill('dm.clear','Clear Light','Cleanse and heal every nearby ally.',['cleanse','group_heal'],'none',12,16,-20,[cleanse(1,circle(12)),heal(40,circle(12))],{recovery:0.23}),
 skill('dm.lamp','Hanging Lamp','Hang a lamp that periodically heals the most wounded ally nearby.',['summon','single_heal'],'ground',20,24,-25,[zone(circle(12),'aim',12,2,[script('heal.lamp')],{visual:'heal_circle'})]),
 skill('sl.brand','Solar Brand','Brand the target with burning light and Ignite it.',['single_damage'],'enemy',22,8,-15,[damage(50),status('st.heal.brand'),ignite]),
 skill('sl.split','Prism Split','Split a beam across nearby enemies.',['aoe_damage'],'enemy',22,10,-20,[script('heal.split')]),
 skill('sl.glare','Pinpoint Glare','Interrupt the target and weaken its attacks.',['interrupt','crowd_control'],'enemy',22,12,10,[interrupt(4),damage(35),status('st.heal.glare')]),
 skill('sl.glass','Burning Glass','A lens burns enemies and leaves them vulnerable to your lance.',['aoe_damage'],'ground',20,16,-25,[zone(circle(4),'aim',6,.5,[damage(16),status('st.heal.lens')])],{castTime:.4}),
 skill('sl.corona','Corona','Strengthen your damage and let your darts heal an injured ally.',['empower','single_heal'],'none',15,20,0,[self('st.heal.corona')]),
 skill('pw.lattice','Light Lattice','Weave a shield over nearby allies.',['group_shield'],'none',12,16,-30,[shield(90,8,circle(12))]),
 skill('pw.bend','Bend the Blow','Reduce damage taken by an ally.',['damage_reduction'],'ally',22,12,-15,[status('st.heal.bend')]),
 skill('pw.mend','Facet Mend','Heal an ally and turn excess healing into a shield.',['single_heal','shield'],'ally',22,0,-20,[script('heal.facet')],{castTime:.5}),
 skill('pw.pane','Clear Pane','Cleanse the target and prevent new harmful effects.',['cleanse'],'ally',22,12,-15,[cleanse(1),status('st.heal.pane')]),
 skill('pw.dome','Glass Dome','Shield a patch of ground with a dome that heals allies and reduces damage.',['group_damage_reduction','group_heal'],'ground',18,30,-35,[zone(circle(5),'aim',5,1,[heal(20),status('st.heal.dome')])]),
];
const lowest=(w:Parameters<CustomEffectFn>[0],point:{x:number;z:number},range:number)=>w.party().filter(p=>Math.hypot(p.pos.x-point.x,p.pos.z-point.z)<=range).sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp||a.id-b.id)[0];
function beam(n:number,range:number,effects:EffectDef[]):CustomEffectFn {return delivers({effects},(w,c)=>{const first=c.target;if(!first)return;const distance=(e:{pos:{x:number;z:number}})=>Math.hypot(e.pos.x-first.pos.x,e.pos.z-first.pos.z);for(const e of [first,...w.hostiles().filter(e=>e!==first&&distance(e)<=range).sort((a,b)=>distance(a)-distance(b)||a.id-b.id)].slice(0,n))w.applyEffects(c.caster,effects,{...c,target:e});});}
export const lumenEffects:Record<string,CustomEffectFn>={
 'heal.refract':beam(3,6,[damage(45),interrupt(3),mark]),'heal.split':beam(4,8,[damage(60)]),
 'heal.settingShield':(w,c)=>{const ally=lowest(w,c.caster.pos,15);if(ally)w.applyEffects(c.caster,[c.caster.gearBuild?.bind&&c.caster.gearBuild.set==='healer.prismward.set'?shield(60,7):shield(40,5)],{...c,target:ally});},
 'heal.lamp':(w,c)=>{const ally=lowest(w,c.origin,12);if(ally)w.applyEffects(c.caster,[heal(45)],{...c,target:ally});},
 'heal.glint':(w,c)=>{if(c.target)w.applyEffects(c.caster,[heal(c.target.hp<c.target.stats.maxHp*.3?180:90)],c);},
 'heal.facet':(w,c)=>{if(!c.target)return;const h=c.caster.stats.power*1.5*c.caster.stats.healPower;const excess=h-(c.target.stats.maxHp-c.target.hp);w.heal(c.caster.id,c.target,c.caster.stats.power*1.5,{abilityId:c.abilityId});if(excess>0)w.addShield(c.target,Math.min(excess,c.caster.stats.power*.8),6,c.caster.id);},
 'heal.threadPulse':delivers({pulses: {kind: 'heal', count: 8, interval: 1}}, (w,c)=>{const ally=c.target;if(!ally)return;for(let i=1;i<=8;i++)w.schedule(i,()=>{if(c.caster.alive&&ally.alive&&w.getStatus(ally,'st.heal.thread')?.srcId===c.caster.id&&Math.hypot(ally.pos.x-c.caster.pos.x,ally.pos.z-c.caster.pos.z)<=22)w.applyEffects(c.caster,[heal(25)],{...c,target:ally});});}),
 'heal.dartLinks':(w,c)=>{for(const ally of w.party())if(w.getStatus(ally,'st.heal.thread')?.srcId===c.caster.id)w.applyEffects(c.caster,[heal(10)],{...c,target:ally});if(w.hasStatus(c.caster,'st.heal.corona')){const ally=lowest(w,c.caster.pos,15);if(ally)w.applyEffects(c.caster,[heal(12)],{...c,target:ally});}},
 'heal.lensBonus':(w,c)=>{if(c.target && w.getStatus(c.target,'st.heal.lens')?.srcId===c.caster.id)w.applyEffects(c.caster,[damage(16)],c);},
};
export function lumenSpecs(c:ClassDef):SpecDef[]{const pool=(slug:string)=>lumenSkills.filter(a=>a.id.startsWith('heal.'+slug+'.')).slice(-5).map(a=>a.id);return [heritageWithFourth(c,pool('dm'),'heal.dm.clear'),
 specialization(c,1,'sunlancer','Sunlancer','Brand foes and pierce them with a charged lance.','dps',{maxHp:820,armor:.06,poise:90,moveSpeed:5.8,healPower:1,resourceRegen:5},{basic:'heal.sl.dart1',heavy:'heal.sl.zenith',ult:'heal.sl.ult',dodge:'heal.sl.flare'},pool('sl'),['heal.sl.brand','heal.sl.split','heal.sl.glare','heal.sl.glass']),
 specialization(c,2,'prismward','Prismward','Shield allies before impact and mend the wounds that get through.','healer',{maxHp:850,armor:.08,poise:100,moveSpeed:6,healPower:.97,resourceRegen:4},{basic:'heal.pw.dart1',heavy:'heal.pw.refract',ult:'heal.pw.ult',dodge:'heal.pw.shell'},pool('pw'),['heal.pw.mend','heal.pw.lattice','heal.pw.bend','heal.pw.dome'])];}
