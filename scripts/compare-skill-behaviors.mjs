// --baseline-weapon-windows isolates effect migration from later weapon timing changes.
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

async function load(root){
  const module = path=>import(pathToFileURL(resolve(root,path+'.ts')));
  const [content, registry, testing, sim, types, {effectPayloads}, {bindAbility}] = await Promise.all(
    ['content','core/registry','sim/testing','sim/world','core/types','core/effectPayloads','data/gear/build'].map(module));
  content.installContent();
  return {...registry,...testing,...sim,...types,effectPayloads,bindAbility};
}
const args=process.argv.slice(2);
const baselineWeaponWindows=args.includes('--baseline-weapon-windows');
const authoredLinkTiming=args.includes('--authored-link-timing');
const old=await load(args.find(arg=>!arg.startsWith('--'))||'.cache/quality/timeline-before/src'),current=await load('src');
const migrations=new Map([['hawk.stride','hawkreeve.talonstep'],['mage.addHeat','mage.emberquill'],
  ['mask.addRind','hollowmask.stonehide'],['priest.verse','priest.dirgecaller'],['heal.dartLinks','healer.prismward'],['mech.hail',''],['mech.count',''],['boss.primer','']]);
for(const a of current.allAbilities())if(a.effects.some(e=>e.type==='hazardPattern'))migrations.set(a.id,'');
migrations.set('boss.bellwarden.shelter','');
const moonPatterns=new Set(['boss.bellwarden.toll','boss.bellwarden.ropes','boss.eclipsed.wax','boss.eclipsed.procession']);
const chainBehaviors=new Map([['heal.refract','healer.prismward'],['heal.split','healer.solarchanter'],
  ['dps.bounce','dps.knifecaster'],['dps.leaping','dps.stormtread'],['gale.skip','galecarver.thunderhead']]);
for(const [behavior,spec] of chainBehaviors)migrations.set(behavior,spec);
// Keep the archived handler's targeting, damage, status and interrupt rules. Only its
// clock changes for this comparison. These fixtures are the reviewed travel times.
const linkClocks=new Map([['heal.refract',[.08,false]],['heal.split',[.08,false]],
  ['dps.bounce',[.12,true]],['dps.leaping',[.10,true]],['gale.skip',[.10,true]]]);
if(authoredLinkTiming)for(const [id,[seconds,sequential]] of linkClocks){
  const original=old.getCustomEffect(id);
  const travelTicks=Math.ceil(seconds/old.SIM_DT-1e-9);
  const timed=(world,context,params)=>{
    let index=0;
    const calls=Object.create(world);
    calls.applyEffects=(caster,effects,ctx)=>{
      index++;
      const wait=travelTicks*(sequential?index:1)*old.SIM_DT;
      world.schedule(wait,()=>world.applyEffects(caster,effects,ctx));
    };
    original(calls,context,params);
  };
  old.registerCustomEffect('audit.'+id,Object.assign(timed,original));
}
const conditionalBehaviors=new Map([['mage.shatter','mage.hoarfrost'],['mage.hail','mage.hoarfrost'],
  ['snare.sidewind','snarewright.windfarer'],['snare.pinion','snarewright.windfarer'],
  ['heal.lensBonus','healer.solarchanter'],['heal.glint','healer.daymender'],
  ['hawk.drag','hawkreeve.talonstep'],['hawk.weave','hawkreeve.talonstep']]);
for(const [behavior,spec] of conditionalBehaviors)migrations.set(behavior,spec);
const threatBehaviors=new Set(['rog.shed','priest.pall']);
const periodicBehaviors=new Map([['heal.threadPulse','healer.dawnmender'],['pal.ba.cleansePlate','paladin.bastion'],
  ['ash.warm','ashbinder.slowburn'],['mage.sear','mage.emberquill'],['mask.moss','hollowmask.stonehide']]);
for(const [behavior,spec] of periodicBehaviors)migrations.set(behavior,spec);
const followers=new Map([['ash.sic','ashbinder.fiendleash'],['ash.feed','ashbinder.fiendleash'],['hawk.command','hawkreeve.skyleash']]);
for(const [behavior,spec] of followers)migrations.set(behavior,spec);
migrations.set('rog.shed','rogue.smokehand');
migrations.set('priest.pall','priest.votary');
migrations.set('dps.closing','dps.knifecaster');
migrations.set('heal.lamp','healer.dawnmender');
migrations.set('priest.shrive','priest.vigilkeeper');
migrations.set('mage.whiteout','mage.hoarfrost');
migrations.set('mage.spendHeat','mage.emberquill');
migrations.set('mech.wash','');
migrations.set('mech.chase','');
const wardBehaviors=new Map([['heal.facet','healer.prismward'],['heal.settingShield','healer.prismward'],
  ['pal.sc.strokeHeal','paladin.sanctum'],['pal.sc.touchHeal','paladin.sanctum']]);
for(const [behavior,spec] of wardBehaviors)migrations.set(behavior,spec);
const stackBehaviors=new Map([['rog.septic','rogue.venomcraft'],['rog.consumeVenom','rogue.venomcraft'],
  ['ash.stoke','ashbinder.slowburn'],['ash.flare','ashbinder.slowburn'],
  ['priest.toll','priest.dirgecaller'],['mask.graft','hollowmask.rainmother']]);
for(const [behavior,spec] of stackBehaviors)migrations.set(behavior,spec);
const targetedBehaviors=new Map([['dps.recall','dps.knifecaster'],['dps.backknife','dps.knifecaster'],
  ['hawk.firstMark','hawkreeve.longcast'],['hawk.cliff','hawkreeve.longcast']]);
for(const [behavior,spec] of targetedBehaviors)migrations.set(behavior,spec);
const supportBehaviors=new Map([['priest.mend_lowest','priest.vigilkeeper'],['priest.freeVow','priest.votary'],
  ['priest.answered','priest.votary'],['priest.extend','priest.dirgecaller'],['priest.extendTended','priest.vigilkeeper'],
  ['mask.seed','hollowmask.rainmother'],['mask.petal','hollowmask.rainmother'],['mask.garden','hollowmask.rainmother'],
  ['gale.mend','galecarver.rainpost'],['gale.shower','galecarver.rainpost']]);
for(const [behavior,spec] of supportBehaviors)migrations.set(behavior,spec);
const maneuverBehaviors=new Map([['rog.settle','rogue.cutthroat'],['rog.behind','rogue.cutthroat'],
  ['rog.arrive','rogue.smokehand'],['rog.lull','rogue.smokehand'],['rog.cosh','rogue.smokehand'],
  ['mask.redClaw','hollowmask.thornfang'],['mask.toss','hollowmask.thornfang']]);
for(const [behavior,spec] of maneuverBehaviors)migrations.set(behavior,spec);
for(const behavior of ['mw.call','mw.summon','e.selfDestruct'])migrations.set(behavior,'');
const hitBehaviors=new Map([['dps.brand','dps.gloamedge'],['dps.discharge','dps.stormtread'],
  ['priest.drain','priest.dirgecaller'],['rog.double','rogue.cutthroat'],['mask.bite','hollowmask.thornfang'],
  ['pal.gv.execute','paladin.gavel'],['snare.breath','snarewright.farshot'],['snare.chop','snarewright.wayfarer']]);
for(const [behavior,spec] of hitBehaviors)migrations.set(behavior,spec);
const defensiveBehaviors=new Map([['pal.ba.lift','paladin.bastion'],['pal.sc.intercede','paladin.sanctum'],
  ['mask.old','hollowmask.stonehide'],['tank.cover','tank.wallcaptain'],['priest.candle','priest.vigilkeeper']]);
for(const [behavior,spec] of defensiveBehaviors)migrations.set(behavior,spec);
for(const [behavior,spec] of [['pal.gv.return','paladin.gavel'],['tank.hillfall','tank.breaker'],
  ['gale.borne','galecarver.groundwire'],['snare.rearm','snarewright.gloamtrapper']])migrations.set(behavior,spec);
const fieldRules=new Map([['dps.overrun','dps.stormtread'],['gale.overcharge','galecarver.thunderhead'],
  ['rog.dust','rogue.cutthroat'],['rog.coin','rogue.smokehand'],['tank.heave','tank.breaker'],['tank.bannerThreat','tank.warcaller']]);
for(const [behavior,spec] of fieldRules)migrations.set(behavior,spec);
function run(m,id,spec,variant,behavior){
  const shelter=behavior==='boss.bellwarden.shelter';
  const rearWall=variant===2 && (behavior==='rog.arrive'||behavior==='rog.behind');
  const layout=m.makeTestLayout(40,40,rearWall?{walls:[{c0:14,r0:19,c1:18,r1:20}]}:shelter?{walls:[{c0:19,r0:14,c1:20,r1:21}]}:{});
  if(moonPatterns.has(behavior) && variant)layout.props.push({kind:'bell',pos:{x:14,z:20},yaw:0,scale:1,solid:false});
  const world=new m.World(layout,242);
  const ability=structuredClone(m.getAbility(id));
  if(authoredLinkTiming && m===old && linkClocks.has(behavior)){
    for(const e of m.effectPayloads([...ability.effects,...ability.channelEffects??[]]))
      if(e.type==='custom' && e.id===behavior)e.id='audit.'+behavior;
  }
  if(baselineWeaponWindows && m===current && ability.motion && !old.getAbility(id).motion){
    const before=old.getAbility(id);
    ability.castTime=before.castTime;
    ability.recovery=before.recovery;
    delete ability.motion;
  }
  const gearBuild=(wardBehaviors.has(behavior)||behavior==='rog.septic'||behavior==='dps.recall'||behavior==='mage.spendHeat'||behavior==='priest.mend_lowest'||behavior==='gale.mend'||behavior==='priest.drain'||behavior==='pal.gv.execute') && variant===1?{set:spec+'.set',bind:true,pure:true,specials:[]}:undefined;
  if(gearBuild)m.bindAbility(ability,gearBuild);
  const party=Array.from({length:3},(_,i)=>{
    const abilities=[ability];
    if(behavior==='gale.borne')abilities.push(...['gale.gw.strike1','gale.gw.strike2','gale.gw.strike3'].slice(0,variant===2?1:3).map(m.getAbility));
    if(behavior==='snare.rearm' && variant)abilities.push(m.getAbility('snare.gl.pit'));
    if(behavior==='dps.closing')abilities.push(m.getAbility('dps.kc.backflip'));
    const e=world.spawnPartyMember(m.makeTestMemberSpec('dps',{isPlayer:i===0,abilities,gearBuild:i===0?gearBuild:undefined}),
      {x:16+(variant?4:1)*i,z:16});
    e.brain=null;return e;
  });
  const enemy=world.spawnEnemy('mob.ember.thrall',{x:16,z:18},{abilities:behavior==='snare.pinion'?[id,'mech.006']:[id]});enemy.brain=null;
  if(chainBehaviors.has(behavior)){
    const neighbors=variant===0?[]:variant===1?[[20,18],[24,18],[28,18],[32,18]]:[[13,18],[19,18],[16,23],[16,32]];
    for(const [x,z] of neighbors)world.spawnEnemy('mob.ember.thrall',{x,z}).brain=null;
  }
  const caster=spec?party[0]:enemy, target=behavior==='tank.cover' || behavior==='pal.sc.intercede'?party[variant===2?0:1]:['heal.glint','heal.threadPulse','heal.lamp','priest.shrive','heal.facet','pal.sc.touchHeal','mask.graft','priest.extendTended','gale.shower','mask.garden'].includes(behavior)?party[1]:spec?enemy:party[0];
  if(followers.has(behavior) && variant){
    // One active hound either belongs to the caster or to a different ally.
    const owner=variant===1?caster:party[1];
    // Hold the existing follower's speed constant across the independent hound balance change.
    const hound=structuredClone(old.getAbility('ash.fl.hound').effects);
    world.applyEffects(owner,hound,{abilityId:'ash.fl.hound',target:enemy});
  }
  if(threatBehaviors.has(behavior)){
    const second=world.spawnEnemy('mob.ember.thrall',{x:30,z:20});
    second.brain=null;
    if(variant!==0)world.addThreat(enemy,caster.id,120);
    if(variant===2)world.addThreat(second,caster.id,48);
    world.addThreat(enemy,party[1].id,75);
  }
  caster.specId=variant===2?'':spec;
  if(id.startsWith('boss.'))caster.custom.phase=variant+1;
  if(moonPatterns.has(behavior)){
    caster.inCombat=true;
    if(variant===2){caster.custom.tolls=1;world.applyStatus(caster,'st.boss.quicken',{srcId:caster.id});}
  }
  if(shelter){
    for(const [i,unit] of party.entries())world.teleport(unit,{x:variant===0?14:variant===2||i===1?24:14,z:16+i});
  }
  const backflip=behavior==='dps.closing' && caster.abilities.find(a=>a.def.id==='dps.kc.backflip');
  if(backflip){
    backflip.charges=variant===2?backflip.def.charges:0;
    backflip.cooldownLeft=backflip.charges?0:5;
    if(variant)world.applyStatus(enemy,'st.marked',{srcId:party[1].id});
  }
  if(variant===1)caster.tags.push('mask.secondSkin');
  caster.resource=caster.stats.maxResource=500;
  if(hitBehaviors.has(behavior)){
    for(const stats of [caster.baseStats,caster.stats])Object.assign(stats,{crit:variant===1?1:0,resourceRegen:0});
    caster.resource=80;
    enemy.hp=enemy.baseStats.maxHp=enemy.stats.maxHp=5000;
    const status={'dps.discharge':'st.dps.momentum','snare.breath':'st.snare.steady','mask.bite':'st.mask.frenzy'}[behavior];
    if(status && variant)world.applyStatus(caster,status,{srcId:caster.id,stacks:variant+1});
    if(behavior==='snare.chop' && variant)world.applyStatus(enemy,'st.snare.toxin',{srcId:caster.id,stacks:variant});
    if(behavior==='mask.bite' && variant===1)world.applyStatus(caster,'st.mask.stalk',{srcId:caster.id});
    if(behavior==='rog.double' && variant)world.applyStatus(enemy,'st.sundered',{srcId:caster.id});
    if(behavior==='pal.gv.execute')enemy.hp=enemy.stats.maxHp*[.30,.30,.24][variant];
    if(['pal.gv.execute','snare.chop','snare.breath','mask.bite','dps.discharge'].includes(behavior) && variant)
      world.applyStatus(enemy,'st.marked',{srcId:party[1].id});
    if(behavior==='dps.brand' && variant===2)world.applyStatus(enemy,'st.pal.rampart',{srcId:enemy.id});
    if(behavior==='priest.drain'){
      caster.hp=1;
      for(const x of [15,17]){
        const other=world.spawnEnemy('mob.ember.thrall',{x,z:18});
        other.brain=null;other.hp=other.baseStats.maxHp=other.stats.maxHp=5000;
        if(x===17)world.addShield(other,5000,12,other.id);
      }
      if(variant)world.applyStatus(caster,'st.priest.verses',{srcId:caster.id,stacks:3});
      if(variant===2)world.addShield(enemy,5000,12,enemy.id);
    }
  }
  if(defensiveBehaviors.has(behavior)){
    for(const stats of [caster.stats,caster.baseStats])Object.assign(stats,{crit:1,healPower:1.25,resourceRegen:0});
    caster.hp=behavior==='pal.sc.intercede' && variant===1?2:60;
    caster.resource=variant===2?500:90;
    if(behavior==='pal.ba.lift'){
      world.teleport(party[1],{x:16,z:13});world.teleport(party[2],{x:16,z:19});
    }
    if(behavior==='priest.candle'){
      for(const ally of party)ally.hp=variant===2?ally.stats.maxHp:1;
      world.teleport(enemy,{x:16,z:variant===1?27:18});
    }
    if(behavior==='tank.cover'){
      const second=world.spawnEnemy('mob.ember.thrall',{x:20,z:18});second.brain=null;
      enemy.targetId=target.id;second.targetId=party[2].id;
    }
  }
  if(behavior==='gale.borne')caster.loadout.basic='gale.gw.strike1';
  if(behavior==='snare.rearm' && variant){
    const trap=caster.abilities.find(a=>a.def.id==='snare.gl.pit');trap.charges=0;trap.cooldownLeft=15;
  }
  if(behavior==='pal.gv.return' || behavior==='tank.hillfall'){
    enemy.hp=enemy.stats.maxHp=enemy.baseStats.maxHp=5000;
    world.teleport(enemy,{x:16,z:variant===0?18:26});
    for(const [x,z] of [[16,22],[18.5,20]]){
      const foe=world.spawnEnemy('mob.ember.thrall',{x,z});foe.brain=null;
    }
  }
  if(fieldRules.has(behavior)){
    enemy.hp=enemy.stats.maxHp=enemy.baseStats.maxHp=5000;
    if(behavior==='rog.dust'||behavior==='tank.heave'){
      enemy.tier=['normal','elite','boss'][variant];
      if(variant===2)world.applyStatus(caster,'st.rog.veil',{srcId:caster.id});
    }
    if(behavior==='dps.overrun'){
      if(variant===0)world.teleport(enemy,{x:34,z:34});
      if(variant===2)for(const z of [20,22,24])world.spawnEnemy('mob.ember.thrall',{x:16,z}).brain=null;
    }
    if(behavior==='rog.coin' || behavior==='tank.bannerThreat'){
      party[1].role='tank';
      for(const x of [21,22.3,27])world.spawnEnemy('mob.ember.thrall',{x,z:18}).brain=null;
      for(const unit of world.hostiles())for(const ally of party)world.addThreat(unit,ally.id,100);
    }
    if(behavior==='gale.overcharge'){
      const post=m.getAbility('gale.gw.warpost');
      world.applyEffects(party[1],post.effects,{abilityId:post.id,aimPoint:{...enemy.pos}});
      if(variant){
        for(const x of [14,30])world.applyEffects(caster,post.effects,{abilityId:post.id,aimPoint:{x,z:18}});
        if(variant===1)world.applyStatus(enemy,'st.shocked',{srcId:party[1].id});
      }
    }
  }
  const chosen=[];
  if(targetedBehaviors.has(behavior)){
    for(const [x,z] of [[16,17.2],[16,20],[23,18],[37,18]]){
      const foe=world.spawnEnemy('mob.ember.thrall',{x,z});
      foe.brain=null;
      chosen.push(foe);
    }
    if(behavior==='dps.recall'){
      caster.resource=90;
      if(variant)for(const foe of [enemy,chosen[1],chosen[3]])world.applyStatus(foe,'st.marked',{srcId:party[1].id});
      if(variant===2)enemy.hp=1;
    }else if(behavior==='hawk.firstMark'){
      world.teleport(enemy,{x:30,z:18});
      if(variant===1)world.teleport(enemy,{x:26.2,z:16});
    }else if(behavior==='dps.backknife' && variant===1){
      world.teleport(chosen[0],{x:16,z:14});
    }
    if(variant===2 && behavior!=='dps.recall')for(const foe of world.hostiles())world.teleport(foe,{x:34,z:34});
    if(variant===2 && behavior==='dps.backknife')for(const foe of world.hostiles())world.kill(foe);
  }
  if(behavior==='mech.chase'){
    party[0].role='tank';
    party[1].role=variant===2?'tank':'healer';
    party[2].role=variant===2?'tank':'dps';
    if(variant===1)world.teleport(party[2],{x:16,z:19});
  }
  if(behavior==='mech.wash' && variant){
    world.applyStatus(target,'st.mech.notch',{srcId:caster.id});
    world.applyStatus(target,'st.mech.fray',{srcId:caster.id});
  }
  if(behavior==='heal.lamp'){
    world.teleport(target,{x:32,z:16});
    caster.hp=1;
    target.hp=variant===2?target.stats.maxHp:100;
  }
  if(behavior==='priest.shrive'){
    target.hp=1;
    const statuses=['st.chilled','st.sundered','st.marked'];
    for(const id of statuses.slice(0,[0,1,3][variant]))world.applyStatus(target,id,{srcId:enemy.id});
  }
  if(spec==='mage.emberquill' && variant===1)world.applyStatus(caster,'st.mage.heat',{srcId:caster.id,stacks:4});
  if(spec==='healer.prismward'){
    for(const [i,ally] of party.entries())ally.hp=Math.round(ally.stats.maxHp*(.8-.2*i));
    if(variant!==2)world.applyStatus(party[1],'st.heal.thread',{srcId:caster.id});
    world.applyStatus(party[2],'st.heal.thread',{srcId:variant===0?caster.id:party[1].id});
    if(variant===1)world.applyStatus(caster,'st.heal.corona',{srcId:caster.id});
  }
  if(conditionalBehaviors.has(behavior)){
    const opts={srcId:caster.id,duration:6};
    if(behavior==='mage.shatter' && variant===2)world.applyStatus(enemy,'st.mech.net',opts);
    if((behavior==='mage.shatter'||behavior==='mage.hail') && variant===1)world.applyStatus(enemy,'st.chilled',opts);
    if(behavior==='snare.sidewind' && variant)world.applyStatus(enemy,'st.snare.toxin',{...opts,stacks:variant});
    if(behavior==='heal.lensBonus' && variant)world.applyStatus(enemy,'st.heal.lens',{...opts,srcId:variant===1?caster.id:party[1].id});
    if(behavior==='heal.glint')target.hp=target.stats.maxHp*[.1,.3,.55][variant];
    if(behavior==='hawk.weave' && variant)world.applyStatus(caster,variant===1?'st.hawk.open':'st.hawk.close',opts);
    if(behavior==='hawk.drag')enemy.knockbackImmune=variant===1;
    if(behavior==='snare.pinion' && variant){
      assert.ok(world.tryUseAbility(enemy,'mech.006'));
      if(variant===2)for(let i=0;i<122;i++)world.step(m.SIM_DT);
    }
  }
  if(wardBehaviors.has(behavior)){
    for(const field of ['baseStats','stats'])Object.assign(caster[field],{crit:1,healAtk:35,healPower:1.2});
    if(behavior==='heal.facet')target.hp=target.stats.maxHp-[240,139,0][variant];
    if(behavior==='pal.sc.touchHeal')target.hp=target.stats.maxHp*.35+[-1,0,1][variant];
    if(behavior==='pal.sc.strokeHeal'){
      party[1].hp=1;
      party[2].hp=party[2].stats.maxHp*.5;
      world.teleport(party[1],{x:28,z:16});
      if(variant===2)world.applyStatus(enemy,'st.pal.rampart',{srcId:enemy.id});
    }
    if(behavior==='heal.settingShield' && variant===2)world.teleport(enemy,{x:20,z:16});
  }
  const spreadTargets=[];
  if(stackBehaviors.has(behavior)){
    const status=behavior.startsWith('rog.')?'st.rog.venom':behavior.startsWith('ash.')?'st.ash.smoulder':
      behavior==='priest.toll'?'st.priest.toll':'st.mask.bloom';
    if(variant)world.applyStatus(target,status,{srcId:variant===1?caster.id:party[1].id,stacks:variant===1?4:2});
    if(behavior==='mask.graft')target.hp=1;
    else{
      // Insertion order differs from distance order. The fourth neighbour is immune to the spread.
      for(const x of [21.5,18.5,14.5,13,24]){
        const unit=world.spawnEnemy('mob.ember.thrall',{x,z:18});
        unit.brain=null;spreadTargets.push(unit);
      }
      world.applyStatus(spreadTargets[3],'st.pal.rampart',{srcId:spreadTargets[3].id});
      if(variant===2 && behavior==='rog.septic')target.hp=1;
      if(behavior==='ash.flare' && variant!==1)world.applyStatus(target,'st.ignited',{srcId:party[1].id});
    }
  }
  if(periodicBehaviors.has(behavior)){
    caster.hp=variant===2?caster.stats.maxHp:1;
    if(behavior==='heal.threadPulse')target.hp=variant===2?target.stats.maxHp:1;
    if(behavior==='mask.moss' && variant)world.applyStatus(caster,'st.mask.rind',{srcId:caster.id,stacks:4,duration:12});
    if(behavior==='mage.sear' && variant)world.applyStatus(caster,'st.mage.heat',{srcId:caster.id,stacks:4,duration:12});
    if(behavior==='ash.warm')world.applyStatus(enemy,'st.ash.smoulder',{srcId:variant===2?party[1].id:caster.id,duration:12});
  }
  if(behavior==='mage.whiteout')enemy.hp=enemy.stats.maxHp=3000;
  if(behavior==='mage.spendHeat'){
    if(variant===1)world.removeStatus(caster,'st.mage.heat');
    world.applyStatus(caster,'st.mage.heat',{srcId:caster.id,stacks:variant===2?4:5});
    if(variant!==2)world.applyStatus(caster,'st.mage.hotbrand',{srcId:caster.id});
  }
  if(supportBehaviors.has(behavior)){
    const [self,first,second]=party;
    self.hp=self.stats.maxHp*.8;
    first.hp=second.hp=Math.round(first.stats.maxHp*.1);
    if(behavior==='priest.mend_lowest'){
      for(const stats of [self.baseStats,self.stats])stats.healAtk=40;
      if(variant===1){self.tags.push('priest.twofold');world.teleport(second,{x:31.3,z:16});}
      if(variant===2)for(const unit of party)unit.hp=unit.stats.maxHp;
    }
    if(behavior==='mask.seed' && variant===1)self.tags.push('mask.twinSeeds');
    if(behavior==='mask.seed' && variant===2)world.teleport(first,{x:35,z:35});
    if(behavior==='mask.petal' && variant===2){world.kill(first);world.kill(second);}
    if(behavior==='priest.freeVow' && variant){
      world.applyStatus(first,'st.priest.vow',{srcId:second.id});
      if(variant===2)for(const other of [self,second])world.applyStatus(other,'st.priest.vow',{srcId:self.id});
    }
    if(behavior==='priest.answered'){
      world.teleport(first,{x:35,z:35});
      if(variant)world.applyStatus(first,'st.priest.vow',{srcId:variant===1?self.id:second.id});
    }
    if(behavior==='priest.extend' && variant){
      world.applyStatus(enemy,'st.priest.toll',{srcId:self.id,duration:10});
      world.applyStatus(enemy,'st.priest.censersmoke',{srcId:variant===1?self.id:first.id,duration:10});
    }
    if(behavior==='priest.extendTended' && variant)world.applyStatus(first,'st.priest.tended',{srcId:variant===1?self.id:second.id,duration:9});
    if(behavior==='mask.garden' && variant){
      world.applyStatus(first,'st.mask.bloom',{srcId:second.id,duration:8});
      world.getStatus(first,'st.mask.bloom').timeLeft=variant===1?4:7.9;
    }
    if(behavior==='gale.shower' && variant){
      const owner=variant===1?self:second;
      world.applyEffects(owner,m.getAbility('gale.rp.post').effects,{abilityId:'gale.rp.post',aimPoint:{...first.pos}});
    }
  }
  if(maneuverBehaviors.has(behavior)){
    caster.baseStats.resourceRegen=caster.stats.resourceRegen=0;
    enemy.hp=enemy.stats.maxHp=3000;
    enemy.intent.aimYaw=enemy.yaw=variant===0?0:Math.PI;
    if((behavior==='rog.arrive' || behavior==='rog.cosh' || behavior==='rog.lull') && variant===1)
      world.applyStatus(caster,'st.rog.shroud',{srcId:caster.id});
    if(behavior==='rog.lull')enemy.tier=['normal','elite','boss'][variant];
    if(behavior==='mask.toss')enemy.knockbackImmune=variant===1;
    if(behavior==='mask.redClaw' && variant)world.applyStatus(caster,'st.mask.red',{srcId:caster.id});
    if(behavior==='rog.settle'){
      caster.resource=[43,107,87][variant];
      if(variant===1){
        caster.tags.push('rog.ambush','rog.payout');
        world.applyStatus(caster,'st.rog.veil',{srcId:caster.id});
        world.applyStatus(enemy,'st.rog.venom',{srcId:caster.id,stacks:3});
      }
      if(variant===2)world.teleport(enemy,{x:35,z:35});
    }
  }
  const gathering=behavior==='mw.call'||behavior==='mw.summon';
  let reserve;
  if(gathering){
    world.partyMode=variant===1?'solo':'party';
    caster.packId=12;caster.custom.room='court';caster.inCombat=true;
    caster.custom.overlaySummon='mob.ember.thrall';world.addThreat(caster,party[0].id,100);
    if(behavior==='mw.call'){
      reserve=world.spawnEnemy('mob.ember.thrall',{x:23,z:18},{packId:13});reserve.brain=null;reserve.custom.room='court';
      // The old trait brain selected the nearby pack during its wind-up.
      if(m===old && variant!==1)caster.custom.callTarget=reserve.id;
    }
  }
  if(behavior==='e.selfDestruct'){
    world.teleport(party[0],{x:16,z:20});world.teleport(party[1],{x:25,z:18});world.teleport(party[2],{x:28,z:18});
    if(variant===1)world.teleport(party[0],{x:30,z:18});
  }
  world.drainEvents();
  const footprints=[];
  if(moonPatterns.has(behavior))world.onEvent(e=>{
    if(e.type!=='zoneSpawn')return;
    const z=world.zones.find(z=>z.id===e.id);
    if(z?.abilityId===id)footprints.push([world.tick,structuredClone(z.shape),z.delay]);
  });
  const yaw=behavior==='boss.primer' && variant!==2 ? Math.atan2(target.pos.x-caster.pos.x,target.pos.z-caster.pos.z) : caster.yaw;
  assert.ok(world.tryUseAbility(caster,id,{point:target.pos,yaw,targetId:target.id}),id+' refused');
  if(behavior==='dps.recall'){
    // Snap the once-per-selection refund before regeneration or a later gear proc.
    assert.equal(caster.resource,[65,85,77][variant],id+' resource immediately after release');
  }
  const followState=[];
  const events=[], chargeChanges=[], shieldGrants=[], transfers=[];
  const sourcePulses=[], settledTicks=[], mechanism=[], detonationTargets=[],extensions=[],maneuvers=[];
  const longCast=id.startsWith('boss.') || behavior==='mage.whiteout' || periodicBehaviors.has(behavior) || behavior==='mech.wash' || behavior==='mech.chase';
  const ticks=behavior==='heal.lamp'||behavior==='priest.candle'?740:longCast?600:240;
  for(let i=0;i<ticks;i++){
    if(behavior==='pal.gv.return' && variant===1 && i===5)world.teleport(caster,{x:22,z:16});
    if(behavior==='pal.gv.return' && variant===2 && i===5)world.kill(enemy);
    if(behavior==='tank.hillfall' && variant===2 && i===5)assert.ok(world.interrupt(caster,{force:true}));
    if(behavior==='snare.rearm' && variant===1 && i===80)assert.ok(world.tryUseAbility(caster,'snare.gl.pit',{point:{x:17,z:22}}));
    if(behavior==='pal.ba.lift' && i===45 && variant===1){
      world.teleport(party[1],{x:16,z:21});world.teleport(party[2],{x:17,z:14});
    }
    if(behavior==='pal.ba.lift' && i===65 && variant===2)assert.ok(world.interrupt(caster,{force:true}));
    if(behavior==='priest.candle' && i===140 && variant===0)world.teleport(caster,{x:35,z:35});
    if(behavior==='priest.drain' && caster.action?.phase==='channel' && i<90 && !world.hasStatus(caster,'st.priest.verses'))
      world.applyStatus(caster,'st.priest.verses',{srcId:caster.id,stacks:3});
    if(behavior==='priest.drain' && variant===2 && i===100)assert.ok(world.interrupt(caster,{force:true}));
    if(behavior==='mage.whiteout'){
      if(variant===1 && i===98)world.teleport(enemy,{x:36,z:36});
      if(variant===1 && i===146)world.teleport(enemy,{x:16,z:18});
      if(variant===2 && i===100)assert.ok(world.interrupt(caster,{force:true}));
    }
    if(i===40 && variant===2 && (behavior==='e.selfDestruct'||behavior==='mw.call'))assert.ok(world.interrupt(caster,{force:true}));
    if(i===150 && behavior==='mw.summon' && variant===2)world.kill(caster,party[0].id);
    if(behavior==='mech.wash' && variant===2 && [80,110,140,170].includes(i))
      world.applyStatus(target,'st.mech.notch',{srcId:caster.id});
    if(behavior==='heal.lamp' && variant===1){
      if(i===90)world.teleport(target,{x:36,z:36});
      if(i===220)world.teleport(target,{x:32,z:16});
    }
    if(behavior==='heal.threadPulse' && variant===1){
      if(i===90)world.teleport(target,{x:37,z:37});
      if(i===210)world.teleport(target,{x:18,z:16});
    }
    if(behavior==='ash.warm' && variant===1 && i===90)world.removeStatus(enemy,'st.ash.smoulder');
    if(behavior==='mask.moss' && variant===1 && i===90)world.removeStatus(caster,'st.mask.rind');
    if(behavior==='mage.sear' && variant===1 && i===90)world.applyStatus(caster,'st.mage.heat',{srcId:caster.id,stacks:1});
    if(behavior==='pal.ba.cleansePlate'){
      if(variant!==2 && [60,180,300,420].includes(i))world.applyStatus(caster,'st.chilled',{srcId:enemy.id,duration:20});
      if(variant===1 && i===151)world.dealDamage(enemy.id,caster,caster.shield,{raw:true,canCrit:false});
    }
    const chargesBefore=backflip?.charges;
    world.step(m.SIM_DT);
    if(behavior==='gale.borne')followState.push([caster.comboNext,caster.comboTimer]);
    if(behavior==='snare.rearm' && variant)followState.push([caster.abilities[1].charges,caster.abilities[1].cooldownLeft,...world.zones.map(z=>z.delayLeft)]);
    if(behavior==='mw.summon')for(const child of world.hostiles().filter(unit=>unit.tags.includes('summoner:'+caster.id)))child.brain=null;
    if(behavior==='mech.wash')mechanism.push(world.zones.find(z=>z.abilityId===id)?.shape.radius??null);
    if(behavior==='mech.chase')mechanism.push(m===current?caster.fixation?.targetId??null:
      Number(caster.custom.huntUntil)>world.time-m.SIM_DT+1e-9?caster.custom.hunt:null);
    if(backflip && chargesBefore!==backflip.charges)chargeChanges.push([world.tick,backflip.charges,backflip.cooldownLeft]);
    for(const e of world.drainEvents()){
      if(e.type==='repositioned'||e.type==='finisherSpent')maneuvers.push(e);
      if(e.type==='statusExtended' && e.abilityId===id)extensions.push(e);
      if(behavior==='dps.recall' && e.type==='combo'){
        detonationTargets.push(e.targetId);
        if(m===current)assert.ok(e.returnTo && e.abilityId===id && e.castId);
      }
      if(e.type==='statusSpread' && e.abilityId===id)transfers.push(e);
      if(m===current && wardBehaviors.has(behavior) && e.type==='shieldChange' && e.phase==='gain'){
        assert.ok(e.abilityId===id && e.castId && e.layerId && e.srcId===caster.id);
        shieldGrants.push([e.targetId,e.amount,world.rt(world.getEntity(e.targetId)).shields[0].timeLeft]);
      }
      if(m===current && (periodicBehaviors.has(behavior)||behavior==='heal.lamp') && e.abilityId===id){
        if(e.type==='abilityPulse')sourcePulses.push([e.castId,e.index,e.simTick,e.simTime]);
        if(e.type==='cleansed' || (e.type==='heal' && e.amount>0))settledTicks.push([e.castId,e.pulseIndex,e.simTick,e.simTime]);
      }
      if(!['damage','heal','statusApplied','statusRemoved','abilityRelease','abilityEnd','interrupted','zoneSpawn','zoneArmed','zoneEnd'].includes(e.type))continue;
      const {castId,simTick,simTime,pulseIndex,timelineKey,zoneId,primary,incomingYaw,contact,field,...outcome}=e;
      events.push([world.tick,outcome]);
    }
  }
  if(behavior==='dps.recall'){
    const expected=variant===0?[]:variant===1?[enemy.id,chosen[1].id]:[chosen[1].id];
    assert.deepEqual(detonationTargets,expected);
    if(variant)assert.ok(world.hasStatus(chosen[3],'st.marked'));
  }
  if(behavior==='dps.backknife'||behavior==='hawk.cliff'){
    const hits=events.filter(([,e])=>e.type==='damage'&&e.abilityId===id).map(([,e])=>e.targetId);
    const wanted=variant===2?[]:behavior==='hawk.cliff'?[chosen[0].id,enemy.id,chosen[1].id]:
      [variant===1?enemy.id:chosen[0].id];
    assert.deepEqual(hits,wanted,id);
  }
  if(behavior==='hawk.firstMark'){
    const marks=events.filter(([,e])=>e.type==='statusApplied' && e.statusId==='st.marked').map(([,e])=>e.id);
    assert.deepEqual(marks,variant===2?[]:[variant===1?enemy.id:chosen[0].id]);
  }
  if(stackBehaviors.has(behavior) && m===current){
    const receivers=variant===0?[]:behavior==='priest.toll' && variant===1?[2,1]:
      behavior==='rog.septic'&&variant===1?[0,1,2]:
      behavior==='rog.septic'||behavior==='ash.stoke'?[1,2]:[];
    assert.deepEqual(transfers.map(e=>e.targetId),receivers.map(i=>spreadTargets[i].id),`${id}: spread recipients`);
    for(const e of transfers){
      assert.equal(e.fromId,target.id);
      assert.equal(e.srcId,caster.id);
      assert.ok(e.castId && e.simTick!==undefined && e.simTime!==undefined);
      assert.equal(e.stacks,behavior==='priest.toll'?1:behavior==='rog.septic'&&variant===1?4:2);
    }
    if(behavior==='rog.septic'&&variant===2)assert.equal(target.alive,false);
  }
  if(behavior==='heal.facet' || behavior==='pal.sc.touchHeal' || behavior==='pal.sc.strokeHeal'){
    const heals=events.filter(([,e])=>e.type==='heal').map(([,e])=>[e.targetId,e.amount,e.crit]);
    const wanted=behavior==='heal.facet'?[[2,180,false],[2,139,false],null]:
      behavior==='pal.sc.touchHeal'?[[2,296,false],[2,228,false],[2,228,false]]:
      [[3,id.endsWith('3')?54:24,false],[2,id.endsWith('3')?54:24,false],null];
    assert.deepEqual(heals,wanted[variant]?[wanted[variant]]:[],`${id} recipient, noncritical base power and threshold`);
  }
  if(m===current && (behavior==='heal.facet'||behavior==='heal.settingShield')){
    const expected=behavior==='heal.facet'?[null,[2,41,6],[2,80,6]][variant]:[[3,64.8,5],[3,97.2,7],null][variant];
    if(expected){
      assert.equal(shieldGrants.length,1);
      const [recipient,amount,seconds]=shieldGrants[0];
      assert.equal(recipient,expected[0]);
      assert.ok(Math.abs(amount-expected[1])<1e-7);
      assert.ok(Math.abs(seconds-expected[2])<.04);
    }else assert.deepEqual(shieldGrants,[]);
  }
  if(behavior==='heal.lamp'){
    const heals=events.filter(([,e])=>e.type==='heal').map(([,e])=>e.targetId);
    assert.deepEqual(heals,Array([6,5,0][variant]).fill(target.id));
    if(m===current){
      assert.deepEqual(sourcePulses,settledTicks);
      if(variant===1)assert.deepEqual(sourcePulses.map(p=>p[1]),[1,3,4,5,6]);
    }
  }
  if(behavior==='priest.shrive'){
    const heals=events.filter(([,e])=>e.type==='heal').map(([,e])=>e.amount);
    assert.deepEqual(heals,[[],[50],[100]][variant]);
  }
  if(m===current && periodicBehaviors.has(behavior)){
    assert.deepEqual(sourcePulses,settledTicks,`${id}: one source beat for every confirmed target outcome`);
    for(const [castId,index,tick,time] of sourcePulses)assert.ok(castId && index>0 && tick>0 && time>0);
    if(behavior==='heal.threadPulse' && variant===1)
      assert.deepEqual(sourcePulses.map(p=>p[1]),[1,4,5,6,7],`${id}: leaving range skips beats and returning resumes the same cast`);
    if(behavior==='pal.ba.cleansePlate' && variant===1)
      assert.deepEqual(sourcePulses.map(p=>p[1]),[1],`${id}: depleting the shield stops later cleanses`);
  }
  const pets=followers.has(behavior)?world.zones.filter(z=>z.def.bound).map(z=>({
    ownerId:z.ownerId,abilityId:z.abilityId,kind:z.def.bound.fiend,prey:z.followId,life:z.timeLeft,
    command:world.hazardMeta.get(z.id)?.command,
  })):undefined;
  if(backflip){
    const hits=events.filter(([,e])=>e.type==='damage' && e.abilityId===id);
    assert.equal(hits.length,variant?2:1);
    assert.equal(backflip.charges,[0,1,backflip.def.charges][variant]);
    if(variant===1){
      assert.equal(chargeChanges[0][0],hits[1][0]);
      assert.ok(chargeChanges[0][2]>0);
    }
  }
  if(behavior==='mage.whiteout'){
    const freezes=events.filter(([,e])=>e.type==='statusApplied' && e.statusId==='st.mage.frozen');
    assert.equal(freezes.length,variant===2?0:1);
    if(freezes.length){
      const hits=events.filter(([tick,e])=>tick<=freezes[0][0] && e.type==='damage' && e.abilityId===id);
      assert.equal(hits.length,variant===1?5:3);
    }
  }
  if(behavior==='mage.spendHeat')assert.equal(world.getStatus(caster,'st.mage.heat')?.stacks??0,[0,1,4][variant]);
  if(supportBehaviors.has(behavior)){
    const heals=events.filter(([,e])=>e.type==='heal' && e.abilityId===id).map(([,e])=>[e.targetId,e.amount]);
    const statuses=events.filter(([,e])=>e.type==='statusApplied').map(([,e])=>e);
    if(behavior==='priest.mend_lowest')assert.deepEqual(heals,[ [[2,30]], [[2,45],[3,45]], [] ][variant]);
    if(behavior==='gale.mend')assert.deepEqual(heals.map(h=>h[0]),variant===1?[2,3]:[2]);
    if(behavior==='gale.shower')assert.deepEqual(heals.map(h=>h[0]),variant===1?[2,1,3]:[2]);
    if(behavior==='mask.seed')assert.deepEqual(statuses.filter(e=>e.statusId==='st.mask.bloom').map(e=>e.id),[[2],[2,3],[3]][variant]);
    if(behavior==='mask.petal')assert.deepEqual(statuses.filter(e=>e.statusId==='st.mask.bloom').map(e=>e.id),variant===2?[1]:[1,2]);
    if(behavior==='priest.freeVow')assert.deepEqual(statuses.filter(e=>e.statusId==='st.priest.vow').map(e=>e.id),[[2],[3],[]][variant]);
    if(behavior==='priest.answered')assert.deepEqual(heals.map(h=>h[0]),variant===1?[1,2,3]:[1,3]);
    if(m===current && behavior==='priest.extend')assert.equal(extensions.length,[0,2,1][variant]);
    if(m===current && behavior==='priest.extendTended')assert.equal(extensions.length,variant?6:0);
    if(m===current && behavior==='mask.garden'){
      if(!variant)assert.deepEqual(extensions,[]);
      else assert.ok(extensions.length && extensions.every(e=>e.targetId===2 && e.seconds<=1 && e.seconds>0));
    }
  }
  if(maneuverBehaviors.has(behavior)){
    const moved=maneuvers.filter(e=>e.type==='repositioned');
    if(m===current && ['rog.behind','rog.arrive','mask.toss'].includes(behavior)){
      const blocked=behavior==='mask.toss'?variant===1:variant===2;
      assert.equal(moved.length,blocked?0:1,id+' confirmed move '+JSON.stringify({variant,moved,yaw:enemy.yaw,pos:enemy.pos}));
      for(const ev of moved)assert.ok(ev.castId && ev.abilityId===id && ev.srcId===caster.id && ev.simTick!==undefined);
    }
    if(behavior==='rog.settle'){
      assert.equal(caster.custom.rogLastNotches,[2,5,4][variant]);
      if(m===current){
        assert.equal(maneuvers.length,1);const spend=maneuvers[0];
        assert.deepEqual([spend.units,spend.refund,spend.targetId],[[2,0,enemy.id],[5,40,enemy.id],[4,0,null]][variant]);
      }
      if(variant===2)assert.equal(events.filter(([,e])=>e.type==='damage'&&e.abilityId===id).length,0);
    }
    if(behavior==='rog.cosh')assert.equal(events.filter(([,e])=>e.type==='statusApplied'&&e.statusId==='st.rog.dazed').length,variant===2?0:1);
    if(behavior==='rog.lull')assert.deepEqual(events.filter(([,e])=>e.type==='statusApplied'&&e.statusId==='st.rog.lull').map(([,e])=>e.duration),[[4],[3],[]][variant]);
  }
  if(behavior==='mech.chase')assert.deepEqual([...new Set(mechanism)],variant===2?[null]:[null,party[variant===1?2:1].id]);
  if(behavior==='mech.wash'){
    const sizes=[...new Set(mechanism.filter(r=>r!==null).map(r=>Math.round(r*10)))];
    assert.deepEqual(sizes,variant===0?[30]:variant===1?[24]:[24,18,12,6]);
  }
  if(moonPatterns.has(behavior))assert.ok(footprints.length>0,`${id} must produce telegraphed ground shapes`);
  if(shelter)assert.equal(events.filter(([,e])=>e.type==='statusApplied' && e.statusId==='st.boss.bellwarden.sheltered').length,[0,1,3][variant]);
  if(behavior==='e.selfDestruct'){
    const victims=events.filter(([,e])=>e.type==='damage' && e.abilityId===id).map(([,e])=>e.targetId);
    assert.deepEqual(victims,variant===0?[party[0].id]:[]);assert.equal(caster.alive,variant===2);
  }
  if(behavior==='mw.call'){
    assert.equal(reserve.inCombat,variant===0);assert.equal(world.hasStatus(caster,'st.e.rallied'),variant===1);
  }
  if(behavior==='mw.summon')assert.equal(world.hostiles().filter(e=>e.tags.includes('summoner:'+caster.id)).length,variant===2?0:2);
  const positions=maneuverBehaviors.has(behavior)?[caster,enemy].map(e=>[e.id,e.pos,e.yaw,e.resource,e.custom.rogLastNotches]):undefined;
  const fieldOutcome=fieldRules.has(behavior)?world.hostiles().map(e=>[e.id,e.yaw,e.stagger,{...e.threat}]):undefined;
  return {events,pets,fieldOutcome,positions,followState,chargeChanges,mechanism,footprints,threat:threatBehaviors.has(behavior)?world.hostiles().map(e=>({...e.threat})):undefined,
    units:world.entities.map(e=>[e.id,e.hp,e.shield,e.resource,e.pos,
    e.statuses.map(s=>[s.id,s.stacks,s.timeLeft])]),zones:world.zones.map(z=>z.shape)};
}
// The refund lives on the applied status, outside the ability's effect tree.
function collectDebt(m,variant){
  const world=new m.World(m.makeTestLayout(40,40),242);
  const debtor=m.getAbility('rog.ct.debtor'), cloak=m.getAbility('rog.turncloak');
  const owner=world.spawnPartyMember(m.makeTestMemberSpec('dps',{
    isPlayer:true,abilities:variant===2?[debtor]:[debtor,cloak],
  }),{x:16,z:16});
  const ally=world.spawnPartyMember(m.makeTestMemberSpec('dps',{abilities:[cloak]}),{x:18,z:16});
  const enemy=world.spawnEnemy('mob.ember.thrall',{x:16,z:18});
  owner.brain=ally.brain=enemy.brain=null;
  assert.ok(world.tryUseAbility(owner,debtor.id,{targetId:enemy.id}));
  for(let i=0;i<120 && !world.hasStatus(enemy,'st.rog.debtor');i++)world.step(m.SIM_DT);
  assert.ok(world.hasStatus(enemy,'st.rog.debtor'));
  owner.resource=variant===1?95:10;
  ally.resource=5;
  for(const unit of [owner,ally]){
    const skill=unit.abilities.find(a=>a.def.id===cloak.id);
    if(skill)Object.assign(skill,{charges:0,cooldownLeft:5});
  }
  const balances=()=>[owner,ally].map(e=>{
    const skill=e.abilities.find(a=>a.def.id===cloak.id);
    return [e.resource,skill?.charges,skill?.cooldownLeft];
  });
  world.dealDamage(ally.id,enemy,enemy.hp*10,{raw:true,canCrit:false});
  assert.equal(enemy.alive,false);
  const paid=balances();
  assert.deepEqual(paid,[[variant===1?100:70,variant===2?undefined:cloak.charges??1,variant===2?undefined:0],[5,0,5]]);
  world.kill(enemy,owner.id);
  assert.deepEqual(balances(),paid);
  return {paid,tick:world.tick};
}
const verified=[];
for(const a of old.allAbilities()){
  // Some definitions use more than one migrated behavior. Exercise each one's prerequisites.
  const covered=new Map(old.effectPayloads([...a.effects,...a.channelEffects??[]])
    .filter(e=>e.type==='custom'&&migrations.has(e.id)).map(e=>[e.id,e]));
  if(!covered.size)continue;
  for(const behavior of covered.values())for(let variant=0;variant<3;variant++){
    const args=[a.id,migrations.get(behavior.id),variant,behavior.id];
    const actual=run(current,...args);
    const expected=run(old,...args);
    if(behavior.id==='priest.candle'){
      // The legacy field invoked its custom refund once with no occupant. Check the
      // documented two Piety per occupied beat, then compare every other outcome.
      assert.equal(expected.units[0][3],[70,70,480][variant]);
      expected.units[0][3]+=[6,0,20][variant];
    }
    assert.deepEqual(actual,expected,`${a.id} variant ${variant}`);
    if(periodicBehaviors.has(behavior.id)){
      const ticks=actual.events.filter(([,e])=>behavior.id==='pal.ba.cleansePlate'?
        e.type==='statusRemoved' && e.statusId==='st.chilled':e.type==='heal' && e.abilityId===a.id);
      if(variant===2)assert.equal(ticks.length,0,`${a.id} should have no effective ticks`);
      else assert.ok(ticks.length>0,`${a.id} needs an effective tick`);
    }
    if(followers.has(behavior.id)){
      const own=actual.pets.filter(p=>p.ownerId===1);
      assert.equal(own.length,1);
      assert.equal(own[0].abilityId,variant===1?'ash.fl.hound':a.id);
      if(behavior.id!=='ash.feed')assert.equal(own[0].command?.id,4);
      if(variant===2)assert.ok(actual.pets.some(p=>p.ownerId===2 && !p.command));
    }
    if(threatBehaviors.has(behavior.id)){
      const keep=Number(behavior.params?.keep??.5);
      assert.equal(actual.threat[0][1],variant===0?undefined:120*keep);
      assert.equal(actual.threat[1][1],variant===2?48*keep:undefined);
      assert.equal(actual.threat[0][2],75);
    }
    if(behavior.id==='boss.primer' && variant!==2){
      const marks=actual.events.filter(([,e])=>e.type==='statusApplied' && e.statusId===behavior.params.status);
      assert.ok(marks.length,`${a.id} must apply its primer on confirmed hits`);
      assert.ok(marks.every(([,e])=>e.duration===behavior.params.duration));
    }
    if(behavior.id==='heal.dartLinks'){
      const heals=actual.events.filter(([,e])=>e.type==='heal').map(([,e])=>e.targetId);
      assert.deepEqual(heals,variant===2?[]:[2,3],`${a.id} selected recipients, variant ${variant}`);
    }
    if(chainBehaviors.has(behavior.id)){
      const targets=actual.events.filter(([,e])=>e.type==='damage'&&e.abilityId===a.id).map(([,e])=>e.targetId);
      assert.ok(targets.length>=(variant===0?1:2),`${a.id} hits in variant ${variant}`);
      assert.equal(new Set(targets).size,targets.length,`${a.id} cannot bounce twice to one enemy`);
    }
  }
  verified.push(a.id);
}
// Inspect the last missing charge before the world's regular timer tick clears a full cooldown.
for(const m of [old,current]){
  const w=new m.World(m.makeTestLayout(40,40),242);
  const backflip=m.getAbility('dps.kc.backflip'), closing=m.getAbility('dps.kc.closing');
  const caster=w.spawnPartyMember(m.makeTestMemberSpec('dps',{abilities:[backflip]}),{x:16,z:16});
  const enemy=w.spawnEnemy('mob.ember.thrall',{x:16,z:18});
  const state=caster.abilities[0];
  Object.assign(state,{charges:backflip.charges-1,cooldownLeft:3});
  w.applyStatus(enemy,'st.marked',{srcId:caster.id});
  w.applyEffects(caster,closing.effects.find(e=>e.type==='dash').onArrive,{target:enemy,abilityId:closing.id});
  assert.equal(state.charges,backflip.charges);
  assert.equal(state.cooldownLeft,3);
}
for(let variant=0;variant<3;variant++)assert.deepEqual(collectDebt(current,variant),collectDebt(old,variant));
verified.push('rog.ct.debtor');
// An enclosing cast can supply additional potency. Discharge replaces it,
// while Held Breath carries it through projectile travel and the primer detonation.
function scaledHits(m,id,multiplier){
  const w=new m.World(m.makeTestLayout(40,40),242);
  const a=m.getAbility(id), host=w.spawnPartyMember(m.makeTestMemberSpec('dps',{abilities:[a]}),{x:16,z:16});
  const target=w.spawnEnemy('mob.ember.thrall',{x:16,z:18});
  host.brain=target.brain=null;
  host.baseStats.crit=host.stats.crit=0;
  target.hp=target.baseStats.maxHp=target.stats.maxHp=5000;
  w.applyStatus(host,id==='snare.fs.breath'?'st.snare.steady':'st.dps.momentum',{srcId:host.id,stacks:3});
  w.applyStatus(target,'st.marked',{srcId:host.id});
  w.applyEffects(host,a.effects,{target,aimPoint:target.pos,yaw:0,abilityId:id,amountMult:multiplier});
  for(let i=0;i<45;i++)w.step(m.SIM_DT);
  return w.drainEvents().filter(e=>e.type==='damage' && e.abilityId===id).map(e=>e.amount);
}
for(const id of ['dps.st.discharge','snare.fs.breath']){
  const base=scaledHits(current,id,1), scaled=scaledHits(current,id,1.75);
  assert.equal(base.length,2,id+' needs a strike and a detonation');
  assert.deepEqual(scaled,scaledHits(old,id,1.75));
  if(id==='dps.st.discharge')assert.deepEqual(scaled,base);
  else assert.ok(scaled[0]>base[0],id+' uses inherited potency on the arrow');
}
await mkdir('.cache/quality',{recursive:true});
await writeFile('.cache/quality/skill-behavior-parity.json',JSON.stringify({seed:242,variants:3,
  links:authoredLinkTiming?'historical payloads at authored arrival times':'original baseline times',
  corrected:{'priest.vk.candle':'Restore Piety on occupied field ticks'},timing:baselineWeaponWindows?'baseline weapon windows for effect comparison':'registered windows',verified},null,2));
console.log(`${verified.length} migrated skills checked in three scenarios, including the corrected Wake Candle refund`);
