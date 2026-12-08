import type {AbilityDef,ClassDef,CustomEffectFn,EffectDef,Entity,SpecDef} from '../../core/types';
import {delivers,buff,builder,circle,cleanse,damage,dash,debuff,detonate,dodge,heal,heritageWithFourth,interrupt,line,script,self,shield,specialization,status,target,zone} from './skills';
const shock=status('st.shocked'), cone={kind:'cone',range:8,arcDeg:80} as const;
const lightning=(amount:number,refund=0):EffectDef=>({type:'detonate',shape:target,primers:['shock'],refund,bonus:[damage(amount)]});
import { GALE_POST_IDS as posts, overchargePost, overchargeRadius } from '../galePosts';
const gap=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
const chain=(slug:string,i:number):Partial<AbilityDef>=>({tags:['basic',slug==='rp.flick'?'ranged':'melee'],school:slug==='rp.flick'?'nature':'storm',castTime:.13,recovery:.32,comboNext:i<3?`gale.${slug}${i+1}`:undefined});
export const statuses=[
 buff('st.gale.mist','Veil of Mist','Mist softens incoming damage.',1.5,{mods:[{stat:'damageTakenMult',mul:.6}]}),
 debuff('st.gale.draw','Lightning Conductor','The applier’s posts hit this target twice as hard.',8,{finisherBonus:{abilities:[...posts],multiplier:2}}),
 buff('st.gale.centre','Centred Breath','Move freely while casting and gain haste.',6,{mods:[{stat:'haste',add:.15}],castModifier:{moveMult:1}}),
 buff('st.gale.lull','Gentle Wind','The wind reduces incoming damage.',5,{mods:[{stat:'damageTakenMult',mul:.8}]}),
 buff('st.gale.sunready','Spring Shower','Your next Sunshower inside your Springpost is instant.',15,{castModifier:{ability:'gale.rp.sunshower',targetInOwnedZone:'gale.rp.spring',castTime:0,consume:true}}),
 buff('st.gale.spring','Spring Breeze','Movement and resource recovery increase.',1.1,{mods:[{stat:'moveSpeed',mul:1.15},{stat:'resourceRegen',mul:1.2}]}),
 buff('st.gale.walk','Walking Current','Move faster while carrying a storm.',10,{mods:[{stat:'moveSpeed',mul:1.2}]}),
 buff('st.gale.haste','Storm Rhythm','The storm quickens nearby allies.',1.1,{mods:[{stat:'haste',add:.1}]}),
 buff('st.gale.war','Warpost Surge','Deal more damage beside the post [×].',1.1,{mods:[{stat:'damageDealtMult',mul:1.1}]}),
 debuff('st.gale.stun','Thunderstruck Palm','Cannot act.',1,{stun:true}),
 buff('st.gale.sheath','Charged Sheath','Shock enemies that strike from close range.',6,{onStruck:[script('gale.returnBolt')]}),
];
export const customEffects:Record<string,CustomEffectFn>={
 'gale.mend':(w,c)=>{const allies=w.party().filter(e=>e.alive&&gap(e.pos,c.caster.pos)<=12).sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp||a.id-b.id);for(const ally of allies.slice(0,c.caster.gearBuild?.bind&&c.abilityId==='gale.rp.flick3'?2:1))w.applyEffects(c.caster,[heal(35)],{...c,target:ally});},
 'gale.skip':delivers({effects: [shock]}, (w,c)=>{let from=c.target;if(!from)return;const seen=new Set<number>();for(let i=0;i<4&&from;i++){seen.add(from.id);if(i>0)w.applyEffects(c.caster,[damage(55),shock],{...c,target:from});const pos:{x:number;z:number}=from.pos;from=w.enemiesOf(c.caster).filter(e=>!seen.has(e.id)&&gap(e.pos,pos)<=7).sort((a,b)=>gap(a.pos,pos)-gap(b.pos,pos)||a.id-b.id)[0];}}),
 'gale.overcharge':(w,c)=>{const p=overchargePost(w.zones,c.caster.id,c.aimPoint);if(!p){w.applyEffects(c.caster,[damage(90,circle(3,'aim'))],c);return;}const aimPoint={...p.shape.pos};w.removeZone(p.id);w.applyEffects(c.caster,[damage(150,circle(overchargeRadius(p),'aim'),[lightning(80)])],{...c,aimPoint});},
 'gale.shower':(w,c)=>{const t=c.target;if(!t)return;const post=w.zones.find(z=>z.ownerId===c.caster.id&&z.abilityId==='gale.rp.post'&&gap(z.shape.pos,t.pos)<=7);if(!post)return;for(const ally of w.party())if(ally!==t&&gap(ally.pos,post.shape.pos)<=7)w.applyEffects(c.caster,[heal(50)],{...c,target:ally});},
 'gale.borne':(_w,c)=>{const root=c.caster.loadout.basic;const step=c.caster.abilities.find(a=>a.def.id===root)?.def.comboNext;const fin=c.caster.abilities.find(a=>a.def.id===step)?.def.comboNext;if(fin){c.caster.comboNext=fin;c.caster.comboTimer=3;}},
 'gale.returnBolt':delivers({effects: [shock]}, (w,c)=>{if(c.target&&gap(c.caster.pos,c.target.pos)<=4)w.applyEffects(c.caster,[damage(25),shock],c);}),
};
// Skill catalogue
const skill = builder('gale', 'storm', 'ϟ', 'lightning');
export const skills: AbilityDef[] = [
  skill("rp.flick1", "Dew Flick", "Flick a drop of rain at a distant foe. Restores 3 Static.",
    ["single_damage"], "enemy", 20, 0, 3, [damage(15)], chain('rp.flick',1)),
  skill("rp.flick2", "Second Dew", "Follow the first drop with another. Restores 3 Static.",
    ["single_damage"], "enemy", 20, 0, 3, [damage(17)], chain('rp.flick',2)),
  skill("rp.flick3", "Mending Drop", "Strike and mend the most wounded nearby ally. Restores 6 Static.",
    ["single_damage", "single_heal"], "enemy", 20, 0, 6, [damage(30),script('gale.mend')], chain('rp.flick',3)),
  skill("rp.gust", "Parting Gust", "Interrupt enemies in a cone and drive them back. Restores 10 Static.",
    ["interrupt", "crowd_control", "aoe_damage"], "direction", 8, 9, 10, [interrupt(3,cone),damage(50,cone),{type:'displace',mode:'push',distance:3,shape:cone}], {tags:['heavy','interrupt']}),
  skill("rp.ult", "Monsoon Post", "Raise fallen allies near a rain post, then heal and cleanse them.",
    ["revive", "group_heal", "cleanse", "summon"], "ground", 20, 90, 0, [{type:'revive',shape:circle(12,'aim'),hpPct:.4},zone(circle(12),'aim',10,1,[heal(60)],{affects:'allies',visual:'storm_crown'}),zone(circle(12),'aim',10,2,[cleanse(1)],{affects:'allies',visual:'storm_post'})], {tags:['ultimate','revive'],castTime:.6}),
  skill("rp.mist", "Mistform", "Recover health and take less damage in a veil of mist. 2 charges.",
    ["single_heal", "damage_reduction"], "none", 0, 8, 0, [{type:'heal',shape:target,affects:'self',amount:{casterMaxHpPct:.1}},self('st.gale.mist')], dodge),
  skill("gw.strike1", "Carving Strike", "Strike with the storm staff to build Static. Restores 6 Static.",
    ["single_damage"], "enemy", 3, 0, 6, [damage(20)], chain('gw.strike',1)),
  skill("gw.strike2", "Back Carve", "Carve a second strike on the backswing. Restores 6 Static.",
    ["single_damage"], "enemy", 3, 0, 6, [damage(22)], chain('gw.strike',2)),
  skill("gw.strike3", "Live Notch", "Finish the chain by Shocking the target. Restores 10 Static.",
    ["single_damage"], "enemy", 3, 0, 10, [damage(40,target,[shock])], chain('gw.strike',3)),
  skill("gw.ground", "Ground Out", "Slam nearby enemies and detonate Shock for a refund. Costs 30 Static.",
    ["aoe_damage"], "none", 4, 6, -30, [damage(90,circle(4),[lightning(100,10)])], {tags:['heavy','aoe']}),
  skill("gw.ult", "Stormwalk", "Carry a storm that strikes enemies and quickens nearby allies.",
    ["aoe_damage", "empower"], "none", 10, 60, 0, [self('st.gale.walk'),zone(circle(5),'self',10,.5,[damage(30)],{follow:'caster',visual:'storm_crown'}),zone(circle(10),'self',10,.5,[status('st.gale.haste')],{affects:'allies',follow:'caster',visual:'storm_post'})], {tags:['ultimate','aoe']}),
  skill("gw.arc", "Arc Dash", "Dash through danger and discharge on arrival. 2 charges.",
    ["mobility", "aoe_damage"], "direction", 6, 5, 0, [dash(6,'aim',true,[damage(30,circle(2.5),[shock])])], dodge),
  skill("th.skip", "Skipping Bolt", "Send a bolt jumping between nearby enemies, Shocking each one. Costs 20 Static.",
    ["aoe_damage"], "enemy", 22, 8, -20, [damage(55,target,[shock,script('gale.skip')])]),
  skill("th.draw", "Draw the Bolt", "Shock the target and empower your posts against it. Costs 15 Static.",
    ["single_damage"], "enemy", 22, 14, -15, [damage(50),shock,status('st.gale.draw')]),
  skill("th.squall", "Squall Line", "Sweep a wall of wind across a line and push enemies back. Costs 25 Static.",
    ["crowd_control", "aoe_damage"], "direction", 20, 14, -25, [damage(70,line(16,3)),{type:'displace',mode:'push',distance:4,shape:line(16,3)}], {castTime:0.5}),
  skill("th.overcharge", "Overcharge Post", "Burst the nearest post to the aim point, or strike the ground with lightning. Costs 20 Static.",
    ["aoe_damage"], "ground", 22, 12, -20, [script('gale.overcharge')]),
  skill("th.calm", "Calm Centre", "Gain haste and move freely while casting.",
    ["empower"], "none", 0, 22, 0, [self('st.gale.centre')]),
  skill("rp.post", "Carve Rainpost", "Place a post that heals allies standing in its rain. Costs 25 Static. 2 charges.",
    ["summon", "group_heal"], "ground", 22, 12, -25, [zone(circle(7),'aim',12,1,[heal(22)],{affects:'allies',visual:'storm_post'})], {charges:2}),
  skill("rp.sunshower", "Sunshower", "Heal an ally. Inside a Rainpost the shower also heals other allies there. Costs 22 Static.",
    ["single_heal"], "ally", 22, 0, -22, [heal(190),script('gale.shower')], {castTime:0.6}),
  skill("rp.cloak", "Raincloak", "Shield the ally and wash away harmful effects. Costs 18 Static.",
    ["shield", "cleanse"], "ally", 22, 10, -18, [shield(150,8),cleanse(2)]),
  skill("rp.lull", "Lullwind", "Heal nearby allies and soften incoming damage. Costs 25 Static.",
    ["group_damage_reduction", "group_heal"], "none", 0, 20, -25, [heal(40,circle(12)),status('st.gale.lull',circle(12))]),
  skill("rp.spring", "Springpost", "Place a post that quickens movement and resource recovery. Costs 15 Static.",
    ["summon", "empower"], "ground", 22, 20, -15, [self('st.gale.sunready'),zone(circle(7),'aim',15,.5,[status('st.gale.spring')],{affects:'allies',visual:'storm_post'})]),
  skill("gw.warpost", "Warpost", "Carve a post that empowers allies and pulses damage into enemies. Costs 20 Static.",
    ["summon", "empower", "aoe_damage"], "ground", 10, 18, -20, [zone(circle(8),'aim',12,1,[damage(10)],{visual:'storm_post'}),zone(circle(8),'aim',12,.5,[status('st.gale.war')],{affects:'allies',visual:'storm_post'})]),
  skill("gw.lash", "Livewire Lash", "Pull the enemy toward you and Shock it. Costs 15 Static.",
    ["crowd_control", "single_damage"], "enemy", 12, 9, -15, [{type:'displace',shape:target,mode:'pull',distance:12},damage(50),shock]),
  skill("gw.palm", "Thunderpalm", "Interrupt and stun with a thunderous palm strike. Restores 12 Static.",
    ["interrupt", "crowd_control"], "enemy", 3, 12, 12, [interrupt(4),damage(45),status('st.gale.stun')]),
  skill("gw.borne", "Bolt-Borne", "Blink to the target and prepare your basic finisher.",
    ["mobility", "single_damage"], "enemy", 16, 10, 0, [dash(16,'toTarget',true,[damage(70),script('gale.borne')])]),
  skill("gw.sheath", "Static Sheath", "Shield yourself and send electricity back at nearby attackers. Costs 15 Static.",
    ["shield"], "none", 0, 16, -15, [{type:'shield',affects:'self',shape:target,amount:{power:1.2},duration:6},self('st.gale.sheath')]),
];
export function specs(cls:ClassDef):SpecDef[]{
 const ids=(p:string,n:string)=>n.split(' ').map(id=>`gale.${p}.${id}`);
 return [heritageWithFourth(cls,ids('th','skip draw squall overcharge calm'),'gale.th.skip'),
 specialization(cls,1,'rainpost','Rainpost','Carve a rain post beside allies and mend wounds with Sunshower.','healer',{maxHp:850,armor:.08,poise:100,moveSpeed:6,healPower:.97,resourceRegen:4},{basic:'gale.rp.flick1',heavy:'gale.rp.gust',ult:'gale.rp.ult',dodge:'gale.rp.mist'},ids('rp','post sunshower cloak lull spring'),ids('rp','post sunshower cloak lull'),{resourceName:'Rain'}),
 specialization(cls,2,'groundwire','Groundwire','Fight beside a Warpost and detonate Shock in melee.','dps',{maxHp:950,armor:.1,poise:120,moveSpeed:6,healPower:1,resourceRegen:3},{basic:'gale.gw.strike1',heavy:'gale.gw.ground',ult:'gale.gw.ult',dodge:'gale.gw.arc'},ids('gw','warpost lash palm borne sheath'),ids('gw','warpost lash palm borne'),{resourceStart:'empty'})];
}
