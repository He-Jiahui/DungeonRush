import {before, test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {getAbility} from '../../src/core/registry';
import {SIM_DT, type Entity, type IWorld, type Role, type SlotKey} from '../../src/core/types';
import {bindThreat} from '../../src/ai/planning';
import {createCompanionBrain, PartyBB} from '../../src/ai/party';
import {getSlate} from '../../src/ai/slate';
import {readCombat} from '../../src/ui/hud/combatRead';
import {checkUse} from '../../src/sim/abilities';
import {World} from '../../src/sim/world';
import {makeTestLayout, makeTestMemberSpec} from '../../src/sim/testing';
import {DIRGE, WEAK_LINK} from '../../src/mechanics/pressure';

before(installContent);
const pos = (x: number,z: number) => ({x,z});
const room = () => new World(makeTestLayout(64,64),265);
function seat(w:World,role:Role,human:boolean,x:number,z:number,loadout: Partial<Record<SlotKey,string>> = {}) {
  const spec = makeTestMemberSpec(role,{isPlayer:human,abilities:Object.values(loadout).map(getAbility),loadout});
  spec.stats.maxHp=1000;spec.stats.armor=0;return w.spawnPartyMember(spec,pos(x,z));
}
function cast(w:IWorld,e:Entity,id:string,t:Entity) { assert.ok(w.tryUseAbility(e,id,{targetId:t.id,point:t.pos}),id); }
function step(w:IWorld,seconds:number) {for(let i=0;i<Math.round(seconds/SIM_DT);i++)w.step(SIM_DT);}
const read=(world:World,player:Entity)=>readCombat({world,player,options:{}});

test('a blocked backstep keeps the original landing, and losing the caster during the dash produces no arrival cue',()=>{
  const id='rog.sh.arrival';
  for(const stop of ['wall','death'] as const){
    const w=new World(makeTestLayout(40,40,stop==='wall'?{walls:[{c0:10,r0:21,c1:20,r1:22}]}:{}),242);
    const rogue=seat(w,'dps',true,16,15,{heavy:id});
    const foe=w.spawnEnemy('mob.ember.thrall',pos(16,20));foe.brain=null;foe.intent.aimYaw=foe.yaw=Math.PI;
    rogue.resource=100;
    w.applyStatus(rogue,'st.rog.shroud',{srcId:rogue.id});
    cast(w,rogue,id,foe);
    if(stop==='death')w.kill(rogue,foe.id);
    step(w,.7);
    const events=w.drainEvents();
    assert.ok(!events.some(e=>e.type==='repositioned'),stop);
    assert.equal(events.filter(e=>e.type==='damage' && e.abilityId===id).length,stop==='wall'?1:0);
    assert.equal(w.hasStatus(foe,'st.rog.dazed'),stop==='wall');
  }
});

test('a garden renews a full-health bearer once per effective tick, up to the original Bloom duration',()=>{
  const w=room(),id='mask.rm.garden',caster=seat(w,'healer',true,15,15,{a1:id}),ally=seat(w,'tank',false,18,15);
  ally.brain=null;
  w.applyStatus(ally,'st.mask.bloom',{duration:8,srcId:ally.id});
  w.getStatus(ally,'st.mask.bloom')!.timeLeft=7.6;
  cast(w,caster,id,ally);step(w,.15);
  const events=w.drainEvents(),extended=events.filter(e=>e.type==='statusExtended'),pulse=events.find(e=>e.type==='abilityPulse');
  assert.equal(extended.length,1);assert.ok(pulse?.zoneId && pulse.castId);
  assert.ok(Math.abs(extended[0].seconds-.4)<1e-6);
  assert.deepEqual([extended[0].targetId,extended[0].castId,extended[0].zoneId,extended[0].simTick,extended[0].pulseIndex],
    [ally.id,pulse.castId,pulse.zoneId,pulse.simTick,1]);
  assert.ok(!events.some(e=>e.type==='heal'));
  w.teleport(ally,pos(30,30));step(w,1);
  assert.ok(!w.drainEvents().some(e=>e.type==='abilityPulse' || e.type==='statusExtended'));
});

test('two Whiteouts track each caster independently through interruption and recasting',()=>{
  const w=room(), id='mage.hf.ult', first=seat(w,'dps',true,16,16,{ult:id}), second=seat(w,'dps',true,14,16,{ult:id});
  const enemy=w.spawnEnemy('mob.ember.thrall',pos(16,18));enemy.brain=null;
  enemy.hp=enemy.stats.maxHp=5000;
  cast(w,first,id,enemy);step(w,.70);cast(w,second,id,enemy);step(w,.95);
  assert.ok(w.interrupt(first,{force:true}));step(w,1.3);
  const events=w.drainEvents(),progress=events.filter(e=>e.type==='statusProgress');
  const a=progress.filter(e=>e.srcId===first.id),b=progress.filter(e=>e.srcId===second.id);
  assert.deepEqual(a.map(e=>[e.hits,e.applied]),[[1,false],[2,false]]);
  assert.deepEqual(b.map(e=>[e.hits,e.applied]),[[1,false],[2,false],[3,true]]);
  const freeze=events.filter(e=>e.type==='statusApplied').find(e=>e.statusId==='st.mage.frozen');
  assert.ok(freeze && b[2].castId && b[2].castId!==a[0].castId);
  assert.deepEqual([freeze.srcId,freeze.castId,freeze.pulseIndex,freeze.simTick],[second.id,b[2].castId,3,b[2].simTick]);
  first.abilities[0].cooldownLeft=first.abilities[0].lockout=0;first.abilities[0].charges=1;
  cast(w,first,id,enemy);step(w,1.1);
  const restarted=w.drainEvents().filter(e=>e.type==='statusProgress').find(e=>e.srcId===first.id);
  assert.ok(restarted && restarted.castId!==a[0].castId && restarted.hits===1 && !restarted.applied);
});

test('a control-immune boss receives Whiteout damage without a frozen confirmation',()=>{
  const w=room(), id='mage.hf.ult', mage=seat(w,'dps',true,16,16,{ult:id});
  const boss=w.spawnEnemy('boss.vharn',pos(16,19));boss.brain=null;
  cast(w,mage,id,boss);step(w,5);
  const events=w.drainEvents();
  assert.equal(events.filter(e=>e.type==='damage' && e.abilityId===id && e.targetId===boss.id).length,8);
  assert.deepEqual(events.filter(e=>e.type==='statusProgress').map(e=>[e.hits,e.applied]),[[1,false],[2,false]]);
  assert.ok(!w.hasStatus(boss,'st.mage.frozen'));
});

test('a placed Monsoon Post plays one beat per effective field, even with multiple recipients',()=>{
  const w=room(), id='gale.rp.ult', at=pos(20,12);
  const caster=seat(w,'healer',true,8,12,{ult:id});
  const allies=[seat(w,'dps',false,19,12),seat(w,'tank',false,21,12)];
  for(const ally of allies){
    ally.brain=null;
    ally.hp=ally.stats.maxHp-1;
    w.applyStatus(ally,'st.chilled',{srcId:null});
  }
  assert.ok(w.tryUseAbility(caster,id,{point:at}));
  step(w,.9);
  const first=w.drainEvents(), beats=first.filter(e=>e.type==='abilityPulse').filter(e=>e.abilityId===id);
  assert.equal(beats.length,2);
  assert.equal(new Set(beats.map(b=>b.zoneId)).size,2);
  for(const beat of beats){
    assert.equal(beat.index,1);
    assert.equal(beat.id,caster.id);
    assert.deepEqual(beat.pos,at);
    assert.ok(beat.zoneId && beat.castId);
  }
  const outcomes=first.filter(e=>e.type==='heal'||e.type==='cleansed').filter(e=>e.abilityId===id);
  assert.equal(outcomes.length,4);
  for(const b of beats){
    const matches=outcomes.filter(e=>e.zoneId===b.zoneId);
    assert.equal(matches.length,2);
    for(const e of matches)assert.deepEqual([e.castId,e.pulseIndex,e.simTime],[b.castId,b.index,b.simTime]);
  }
  step(w,2);
  assert.ok(!w.drainEvents().some(e=>e.type==='abilityPulse'));
  for(const ally of allies)ally.hp-=5;
  step(w,1);
  const resumed=w.drainEvents().filter(e=>e.type==='abilityPulse');
  assert.deepEqual(resumed.map(e=>e.index),[4]);
});

for (const path of ['clear','cancel','block'] as const) test(`a real companion covers a ranged player's kick only when needed: ${path}`,()=>{
  const w=room(),p=seat(w,'healer',true,18,15,{heavy:'priest.hush'}),buddy=seat(w,'dps',false,19,28,{a3:'dps.kick'});
  buddy.brain=createCompanionBrain('dps',{depth:6});
  const boss=w.spawnEnemy('boss.vharn',pos(18,30),{inCombat:true});boss.brain=null;w.alertPack(boss,p.id);
  p.intent.targetId=p.targetId=boss.id;cast(w,boss,'boss.vharn.pyre',p);step(w,.6);cast(w,p,'priest.hush',boss);
  assert.equal(read(w,p).pending.get(boss.id)?.by.id,p.id,'committed wind-up');
  step(w,path==='cancel'?SIM_DT:.16);
  if (path==='cancel') w.interrupt(p,{force:true});
  else {
    assert.ok(w.projectiles.some(s=>s.abilityId==='priest.hush'));
    assert.equal(read(w,p).pending.get(boss.id)?.by.id,p.id,'projectile took over the reservation');
    if(path==='block')w.spawnEnemy('mob.ember.thrall',pos(18,25)).brain=null;
  }
  if(path!=='clear')assert.equal(read(w,p).pending.size,0,'cancelled or intercepted answer no longer reserves the cast');
  step(w,2.5);
  const ev=w.drainEvents();assert.deepEqual(ev.filter(e=>e.type==='interrupted'&&e.id===boss.id).map(e=>e.type==='interrupted'&&e.byId),[path==='clear'?p.id:buddy.id]);
  assert.equal(ev.filter(e=>e.type==='abilityStart'&&e.abilityId==='dps.kick').length,path==='clear'?0:1);
  assert.ok(!ev.some(e=>e.type==='abilityRelease'&&e.abilityId==='boss.vharn.pyre'));
});

test('an ally covering a priority cast leaves the second cast for the player; a deliberate lock can still override',()=>{
  const w=room(),p=seat(w,'dps',true,19,26,{heavy:'rog.sh.gag'}),ally=seat(w,'healer',false,18,15,{heavy:'priest.hush'});
  const boss=w.spawnEnemy('boss.vharn',pos(18,30),{inCombat:true}),elite=w.spawnEnemy('mob.ember.crusher',pos(20,29),{inCombat:true,abilities:[DIRGE]});boss.brain=elite.brain=null;
  cast(w,boss,'boss.vharn.pyre',p);cast(w,elite,DIRGE,p);cast(w,ally,'priest.hush',boss);
  const r=read(w,p);assert.equal(r.pending.get(boss.id)?.by.id,ally.id);assert.equal(r.call?.target.id,elite.id);assert.equal(checkUse(w,p,'rog.sh.gag',undefined).plan?.target?.id,elite.id);
  p.intent.targetId=p.targetId=boss.id;assert.equal(checkUse(w,p,'rog.sh.gag',undefined).plan?.target?.id,boss.id);
  p.intent.targetId=null;assert.ok(w.tryUseAbility(p,'rog.sh.gag'));step(w,1);
  const stops=w.drainEvents().filter(e=>e.type==='interrupted');assert.ok(stops.some(e=>e.id===elite.id&&e.byId===p.id));assert.ok(stops.some(e=>e.id===boss.id&&e.byId===ally.id));
});

test('channel pressure consumes or expires finite shields only once, and shows each remaining beat through release',()=>{
  for(const expiry of [.45,1.2,5]) {
    const w=room(),p=seat(w,'healer',true,20,18,{heavy:'heal.ward'}),elite=w.spawnEnemy('mob.ember.crusher',pos(21,22),{abilities:[DIRGE],inCombat:true});elite.brain=null;
    cast(w,elite,DIRGE,p);step(w,2);w.addShield(p,55,expiry,p.id);
    const s=getSlate(w,3),r=read(w,p),f=s.forecast.filter(x=>x.member===p.id);assert.equal(r.lanes[1]?.pulses,3);assert.equal(f.length,3);
    const forecast=s.effective(p)*1000,shield=p.shield;assert.equal(p.hp,1000);assert.equal(shield,55);
    step(w,1.2);assert.equal(read(w,p).lanes[1]?.pulses,2);step(w,.8);assert.equal(p.hp,forecast);assert.equal(read(w,p).lanes[1]?.pulses,1);
    const ev=w.drainEvents().filter(e=>e.type==='damage'&&e.targetId===p.id);assert.deepEqual(ev.map(e=>e.type==='damage'&&e.amount),f.slice(0,2).map(h=>h.loss));
    step(w,1);assert.equal(read(w,p).lanes[1],undefined);assert.equal(w.drainEvents().filter(e=>e.type==='damage'&&e.targetId===p.id).length,1);
  }
});

test('a stopped Dirge produces one settled pulse and no sound event for the cancelled beats',()=>{
  const w=room(),player=seat(w,'tank',true,20,18),ally=seat(w,'healer',false,22,18);
  const elite=w.spawnEnemy('mob.ember.crusher',pos(21,22),{abilities:[DIRGE],inCombat:true});
  elite.brain=null;
  cast(w,elite,DIRGE,player);
  const id=elite.action!.castId;
  assert.ok(id);
  assert.equal(elite.action!.duration,1.8);
  step(w,3.15);
  assert.ok(w.interrupt(elite,{byId:player.id}));
  step(w,3);
  const events=w.drainEvents().filter(e=>e.castId===id);
  assert.deepEqual(events.filter(e=>e.type==='abilityPulse').map(e=>e.index),[1]);
  assert.deepEqual(events.filter(e=>e.type==='damage').map(e=>e.targetId),[player.id,ally.id]);
  assert.deepEqual(events.filter(e=>e.type==='damage').map(e=>e.pulseIndex),[1,1]);
  assert.equal(events.filter(e=>e.type==='interrupted').length,1);
});

test('shield layers and cleanses report only their settled outcomes',()=>{
  const w=room(),p=seat(w,'healer',true,20,18),mob=w.spawnEnemy('mob.ember.thrall',pos(20,22));
  mob.brain=null;
  w.addShield(p,10,3,p.id);w.addShield(p,50,5,p.id);
  w.dealDamage(mob.id,p,20,{raw:true,canCrit:false});
  step(w,5.1);
  const applyCleanse=()=>w.applyEffects(p,[{type:'cleanse',shape:{kind:'target'},count:1}],{target:p});
  applyCleanse();
  w.applyStatus(p,'st.mech.rot',{srcId:mob.id});
  applyCleanse();
  const events=w.drainEvents();
  assert.deepEqual(events.filter(e=>e.type==='shieldChange').map(e=>e.phase),['gain','gain','absorb','absorb','break','expire']);
  assert.deepEqual(events.filter(e=>e.type==='cleansed').map(e=>e.statusId),['st.mech.rot']);
});

test('Prism Shell carries its own cast through expiry or a hostile hit and exposes a separate dispel cause',()=>{
  const id='heal.pw.shell';
  for(const phase of ['break','expire','dispel'] as const){
    const w=room(),holder=seat(w,'healer',true,20,18,{dodge:id});
    const enemy=w.spawnEnemy('mob.ember.crusher',pos(20,22));enemy.brain=null;
    holder.hp=500;
    assert.ok(w.tryUseAbility(holder,id));
    const gain=w.drainEvents().find(e=>e.type==='shieldChange');
    assert.ok(gain?.phase==='gain' && gain.castId && gain.layerId);
    const hostileCast=w.newCast();
    if(phase==='expire')step(w,3.1);
    else w.withCast(hostileCast,()=>{
      if(phase==='break')w.dealDamage(enemy.id,holder,holder.shield,{raw:true,abilityId:'mech.006',canCrit:false});
      else w.applyEffects(enemy,[{type:'cleanse',kind:'buff',shape:{kind:'target'}}],{target:holder,abilityId:'test.purge'});
    },2);
    const events=w.drainEvents(), changes=events.filter(e=>e.type==='shieldChange');
    assert.deepEqual(changes.map(e=>e.phase),phase==='break'?['absorb','break']:[phase]);
    for(const e of changes){
      assert.deepEqual([e.srcId,e.targetId,e.abilityId,e.castId,e.layerId],[holder.id,holder.id,id,gain.castId,gain.layerId]);
      if(phase==='expire')assert.equal(e.cause,undefined);
      else assert.deepEqual(e.cause,{srcId:enemy.id,abilityId:phase==='break'?'mech.006':'test.purge',castId:hostileCast.id,pulseIndex:2});
    }
    assert.equal(holder.shield,0);
    const heals=events.filter(e=>e.type==='heal');
    assert.deepEqual(heals.map(e=>[e.abilityId,e.castId,e.srcId,e.targetId,e.simTick]),
      phase==='dispel'?[]:[[id,gain.castId,holder.id,holder.id,changes.at(-1)!.simTick]]);
  }
});

test('a later missing-health mark uses the HP left by prior pulses and expiring shields, without mutating the live fight',()=>{
  const w=room(),p=seat(w,'healer',true,20,18,{heavy:'heal.ward'}),boss=w.spawnEnemy('boss.vharn',pos(18,23),{inCombat:true}),elite=w.spawnEnemy('mob.ember.crusher',pos(21,22),{abilities:[DIRGE],inCombat:true});boss.brain=elite.brain=null;
  p.stats.armor=.25;cast(w,elite,DIRGE,p);step(w,1.55);cast(w,boss,WEAK_LINK,p);step(w,.45);w.addShield(p,31,.4,p.id);w.addShield(p,20,5,p.id);w.drainEvents();
  const before={hp:p.hp,shield:p.shield,meters:{...p.meters}},count=p.statuses.length;
  const hits=getSlate(w,3).forecast.filter(f=>f.member===p.id);assert.equal(hits.length,4);assert.deepEqual(hits.map(x=>x.source),[elite.id,elite.id,boss.id,elite.id]);
  assert.deepEqual({hp:p.hp,shield:p.shield,meters:{...p.meters}},before);assert.equal(p.statuses.length,count);assert.deepEqual(w.drainEvents(),[]);
  step(w,3);const real=w.drainEvents().filter(e=>e.type==='damage'&&e.targetId===p.id).map(e=>e.type==='damage'&&e.amount);
  assert.deepEqual(hits.map(x=>x.loss),real);assert.equal(1000-real.reduce<number>((n,v)=>n+Number(v),0),p.hp);
});

test('a fast kick can still save the imminent channel pulse while a slower friendly kick is in flight',()=>{
  const w=room(),p=seat(w,'dps',true,19,28,{heavy:'rog.sh.gag'}),buddy=seat(w,'healer',false,18,12,{heavy:'priest.hush'}),elite=w.spawnEnemy('mob.ember.crusher',pos(18,30),{abilities:[DIRGE],inCombat:true});elite.brain=null;
  cast(w,elite,DIRGE,p);step(w,2.55);cast(w,buddy,'priest.hush',elite);step(w,.15);
  const r=read(w,p);assert.equal(r.pending.get(elite.id)?.by.id,buddy.id);assert.ok(r.pending.get(elite.id)!.arrival>r.lanes[1]!.left);assert.equal(r.call?.target.id,elite.id);
  assert.ok(w.tryUseAbility(p,'rog.sh.gag'));step(w,1);assert.ok(!w.drainEvents().some(e=>e.type==='damage'&&e.abilityId===DIRGE));
});

test('an expiring shield on a healthy marked ally is not mistaken for protection at impact',()=>{
  const w=room(),tank=seat(w,'tank',true,18,18),healer=seat(w,'healer',true,19,18,{heavy:'heal.ward'}),marked=seat(w,'dps',true,20,18);
  const boss=w.spawnEnemy('boss.vharn',pos(18,24),{inCombat:true});boss.brain=null;cast(w,boss,WEAK_LINK,marked);w.addShield(marked,600,.4,healer.id);
  assert.equal(checkUse(w,healer,'heal.ward',undefined).plan?.target?.id,marked.id);assert.ok(w.tryUseAbility(healer,'heal.ward'));step(w,2.6);
  assert.ok(w.drainEvents().some(e=>e.type==='damage'&&e.abilityId===WEAK_LINK&&e.targetId===marked.id&&e.absorbed>0));assert.equal(tank.shield,0);
});

test('a LAN seat sees the same pending wind-up, projectile, impact and remaining channel pulses from serialized deltas',async()=>{
  const {createSession}=await import('../../src/game/session'),{newProfile}=await import('../../src/meta/profile');
  const {Writer,wireLayout,stringify,parse}=await import('../../src/net/replicate'),{NetSession}=await import('../../src/net/netSession');
  const host=createSession({dungeonId:'dg.emberfall',depth:3,seed:265,role:'healer',classKey:'priest',spec:0,partyMode:'party',autoplay:false},newProfile()),w=host.world,p=host.player;
  const center=w.layout.rooms.find(r=>r.kind==='boss')!.center,at=(x:number,z:number)=>w.nearestWalkable(pos(center.x+x,center.z+z),.65);
  for(const e of w.hostiles())w.despawn(e.id);for(const e of w.party())e.brain=null;
  const elite=w.spawnEnemy('mob.ember.crusher',at(4,3),{abilities:[DIRGE],inCombat:true});
  const boss=w.spawnEnemy('boss.vharn',at(0,5),{inCombat:true});elite.brain=boss.brain=null;w.teleport(p,at(0,-6));
  w.alertPack(boss,p.id);p.intent.targetId=p.targetId=boss.id;cast(w,elite,DIRGE,p);cast(w,boss,'boss.vharn.pyre',p);cast(w,p,'priest.hush',boss);
  const writer=new Writer(),replica=new NetSession(host.options,p.id,wireLayout(w.layout));
  const facts=(s:typeof host|typeof replica)=>{const r=readCombat(s);return {pending:[...r.pending].map(([id,h])=>[id,h.by.id,h.rank]),pulses:r.lanes[1]?.pulses,key:r.call?.slot};};
  const sync=()=>{replica.apply(parse(stringify(writer.snap(host,w.drainEvents()))));replica.player.intent.targetId=p.intent.targetId;assert.deepEqual(facts(replica),facts(host));return facts(replica);};
  assert.deepEqual(sync().pending,[[boss.id,p.id,3]]);step(w,.16);assert.ok(w.projectiles.length);assert.deepEqual(sync().pending,[[boss.id,p.id,3]]);
  step(w,.5);assert.deepEqual(sync().pending,[]);assert.equal(sync().pulses,3);step(w,2.3);assert.equal(sync().pulses,2);step(w,2);assert.equal(sync().pulses,undefined);
});

test('the healer budgets cooldowns only for impacts they last through: timed reduction and full immunity',()=>{
  for(const guard of ['st.pal.unbowed','st.pal.rampart']) {
    const w=room(),p=seat(w,'tank',true,20,18),elite=w.spawnEnemy('mob.ember.crusher',pos(21,22),{abilities:[DIRGE],inCombat:true});elite.brain=null;
    cast(w,elite,DIRGE,p);step(w,2);w.applyStatus(p,guard,{srcId:p.id,duration:1.2});
    const f=getSlate(w,3).forecast.filter(x=>x.member===p.id).map(x=>x.loss);assert.ok(w.hasStatus(p,guard));const hp=p.hp;
    step(w,1.1);assert.equal(hp-p.hp,f[0]);const afterFirst=p.hp;step(w,1);assert.equal(afterFirst-p.hp,f[1]);assert.ok(f[1]>f[0]);
  }
});


test('a committed silence can stop a kick-locked elite: the companion saves its stun, or takes over on cancellation',()=>{
  for (const cancel of [false,true]) {
    const w=room(),p=seat(w,'healer',true,18,15,{heavy:'priest.hush'}),buddy=seat(w,'dps',false,19,28,{a3:'rog.sh.lull'});
    const elite=w.spawnEnemy('mob.ember.crusher',pos(18,30),{inCombat:true,abilities:[WEAK_LINK]});elite.brain=null;
    cast(w,elite,WEAK_LINK,p);cast(w,p,'priest.hush',elite);const bb=new PartyBB(buddy,w,'dps','companion',()=>null);
    bb.slate=getSlate(w,3);bb.engaged=[elite];assert.equal(read(w,p).pending.get(elite.id)?.rank,2);
    assert.equal(bindThreat(bb),false);if(cancel) {w.interrupt(p,{force:true});assert.ok(bindThreat(bb));}
    step(w,1);assert.equal(elite.action,null);assert.equal(w.hasStatus(elite,'st.rog.lull'),cancel);
    assert.equal(w.hasStatus(elite,'st.priest.stilled'),!cancel);
  }
});
