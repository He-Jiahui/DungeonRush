import {before, test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {getAbility} from '../../src/core/registry';
import {SIM_DT, type Entity, type Role} from '../../src/core/types';
import {World} from '../../src/sim/world';
import {makeTestLayout, makeTestMemberSpec} from '../../src/sim/testing';
import {checkUse} from '../../src/sim/abilities';
import {AIM, DIRGE, WEAK_LINK} from '../../src/mechanics/pressure';
import {readCombat} from '../../src/ui/hud/combatRead';
import {getSlate} from '../../src/ai/slate';
import {foreWardTarget} from '../../src/ai/planning';
import {PartyBB} from '../../src/ai/party';

before(installContent);
const pos = (x: number, z: number) => ({x,z});
const room = () => new World(makeTestLayout(60,60),265);
function seat(w: World, role: Role, x: number, z: number, ...ids: string[]) {
  const m = makeTestMemberSpec(role,{isPlayer:true,abilities:ids.map(getAbility)});
  m.stats.maxHp=1000; m.stats.armor=0; return w.spawnPartyMember(m,pos(x,z));
}
function enemy(w: World, id: string, x: number,z: number,...abilities: string[]) {
  const e=w.spawnEnemy(id,pos(x,z),{inCombat:true,abilities}); e.brain=null;return e;
}
function start(w: World, e: Entity, id: string, target?: Entity) {
  assert.ok(w.tryUseAbility(e,id,target ? {targetId:target.id,point:target.pos} : undefined),id);
}
function step(w: World, seconds: number) {for(let i=0;i<Math.round(seconds/SIM_DT);i++)w.step(SIM_DT);}
const read = (world: World,player: Entity) => readCombat({world,player,options:{}});

test('one press and the HUD agree on a party signature over a nearer mark; a deliberate cast lock is respected',()=>{
  const w=room(),p=seat(w,'dps',18,18,'rog.sh.gag'),idle=enemy(w,'mob.ember.thrall',17,18),small=enemy(w,'mob.ember.crusher',18,19,AIM),boss=enemy(w,'boss.vharn',20,21);
  start(w,small,AIM,p);start(w,boss,'boss.vharn.pyre',p);
  p.targetId=p.intent.targetId=small.id; assert.equal(read(w,p).call?.target.id,small.id);
  p.targetId=p.intent.targetId=idle.id;
  assert.equal(read(w,p).call?.target.id,boss.id);assert.deepEqual(read(w,p).lanes.map(l=>l?.caster.id),[small.id,boss.id]);
  assert.equal(readCombat({world:w,player:p,options:{}},()=>false).call,undefined,'unbound key');
  start(w,p,'rog.sh.gag'); assert.equal(boss.action,null);assert.ok(small.action);assert.equal(p.targetId,idle.id);
  assert.equal(read(w,p).call,undefined,'spent kick');
});

test('projectile interrupt assists a cast the bolt can still reach; a nearer body intercepts a blocked shot',()=>{
  const w=room(),p=seat(w,'healer',18,18,'priest.hush'),boss=enemy(w,'boss.vharn',18,33),idle=enemy(w,'mob.ember.thrall',18,24);
  p.intent.aimYaw=0; start(w,boss,'boss.vharn.pyre',p);assert.equal(read(w,p).call,undefined);
  w.teleport(idle,pos(13,23));assert.equal(read(w,p).call?.target.id,boss.id);
  step(w,2.72); // .28 s left on the signature; this bolt needs its wind-up and flight over 14 m
  const other=enemy(w,'mob.tide.sentinel',18.9,22,DIRGE);start(w,other,DIRGE,p);
  p.intent.targetId=boss.id;assert.equal(read(w,p).call?.target.id,other.id);
  start(w,p,'priest.hush');step(w,.65);assert.equal(other.action,null);
  const ev=w.drainEvents();assert.ok(ev.some(e=>e.type==='interrupted'&&e.id===other.id&&e.byId===p.id));assert.ok(ev.some(e=>e.type==='abilityRelease'&&e.id===boss.id));
});

test('self-centred Whistle uses its real radius to stop and mark a caster; a root never offers a false stop',()=>{
  const w=room(),p=seat(w,'dps',18,18,'hawk.lc.whistle','snare.gripjaw'),idle=enemy(w,'mob.ember.thrall',18,19),elite=enemy(w,'mob.tide.sentinel',18,26,DIRGE);
  start(w,elite,DIRGE,p);p.targetId=p.intent.targetId=idle.id;assert.equal(read(w,p).call?.target.id,elite.id);
  start(w,p,'hawk.lc.whistle');assert.equal(elite.action,null);assert.ok(w.hasStatus(elite,'st.marked'));assert.equal(p.targetId,idle.id);
  const other=enemy(w,'mob.ember.crusher',19,24,WEAK_LINK);start(w,other,WEAK_LINK,p);step(w,.4);
  assert.equal(read(w,p).call,undefined);assert.equal(checkUse(w,p,'snare.gripjaw',{yaw:0}).plan?.target?.id,other.id);
});

test('a shield without a friendly target reaches the warned ally before impact; explicit triage, stronger need, and pure healing keep their targets',()=>{
  for (const prep of ['auto','explicit','wounded','already shielded','healing'] as const) {
    const w=room(),tank=seat(w,'tank',17,19),healer=seat(w,'healer',18,18,'heal.ward','heal.mend'),marked=seat(w,'dps',20,19),e=enemy(w,'mob.ember.crusher',18,24,AIM);
    healer.intent.targetId=e.id;start(w,e,AIM,marked);
    assert.ok(read(w,healer).marked.has(marked.id));
    if(prep==='already shielded')w.addShield(marked,600,5,healer.id);
    if(prep==='wounded'||prep==='healing')tank.hp=350;
    const skill=prep==='healing'?'heal.mend':'heal.ward', aim=prep==='explicit'?{targetId:tank.id}:undefined;
    assert.equal(checkUse(w,healer,skill,aim).plan?.target?.id,prep==='auto'?marked.id:tank.id,prep);
    assert.ok(w.tryUseAbility(healer,skill,aim));
    if(prep==='auto'){assert.ok(marked.shield>0);const shield=marked.shield;step(w,1.85);assert.equal(marked.hp,1000);assert.ok(marked.shield<shield);assert.equal(read(w,healer).marked.size,0);}
  }
});

test('ForeWard protects the member at risk of death before the healthy member taking a larger hit',()=>{
  const w=room(),tank=seat(w,'tank',17,18),healer=seat(w,'healer',18,17,'heal.ward'),dps=seat(w,'dps',19,18);dps.hp=100;
  const boss=enemy(w,'boss.vharn',18,24),elite=enemy(w,'mob.ember.crusher',20,23,AIM);
  start(w,boss,WEAK_LINK,tank);step(w,.7);start(w,elite,AIM,dps);step(w,.65);
  const bb=new PartyBB(healer,w,'healer','companion',()=>null);bb.slate=getSlate(w,3);
  const hits=bb.slate.forecast;assert.ok(hits.find(h=>h.member===tank.id)!.loss>hits.find(h=>h.member===dps.id)!.loss);
  assert.equal(foreWardTarget(bb)?.member,dps.id);w.addShield(dps,200,4,healer.id);step(w,.12);bb.slate.update();assert.equal(foreWardTarget(bb)?.member,tank.id);
});

test('stopping a signature gives enough time for a real heal before this boss casts again, and pressure resumes',()=>{
  const w=room(),tank=seat(w,'tank',18,19,'tank.slam'),healer=seat(w,'healer',19,18,'heal.mend');
  const boss=w.spawnEnemy('boss.vharn',pos(18,21),{inCombat:true,dmgMult:.1});w.alertPack(boss,tank.id);
  while(w.time<20&&boss.action?.abilityId!=='boss.vharn.pyre')w.step(SIM_DT);
  assert.equal(boss.action?.abilityId,'boss.vharn.pyre');tank.hp=400;start(w,tank,'tank.slam',boss);step(w,.3);
  const kick=w.drainEvents().find(e=>e.type==='interrupted'&&e.id===boss.id&&e.byId===tank.id);assert.ok(kick);start(w,healer,'heal.mend',tank);step(w,1);
  assert.ok(tank.hp>400);assert.equal(boss.action,null);step(w,20);
  assert.ok(w.drainEvents().some(e=>e.type==='abilityStart'&&e.id===boss.id&&e.abilityId==='boss.vharn.pyre'));
});

test('a serialized LAN seat sees the same marked frame and actionable slot; the delta clears a stopped cast',async()=>{
  const {createSession}=await import('../../src/game/session'),{newProfile}=await import('../../src/meta/profile');
  const {Writer,wireLayout,stringify,parse}=await import('../../src/net/replicate'),{NetSession}=await import('../../src/net/netSession');
  const host=createSession({dungeonId:'dg.emberfall',depth:3,seed:265,role:'tank',partyMode:'party',autoplay:false},newProfile()),w=host.world,p=host.player;
  const crusher=w.hostiles().find(e=>e.tier==='elite'&&e.abilities.some(a=>a.def.id===DIRGE))!;crusher.brain=null;
  for(const e of w.party())e.brain=null;
  w.teleport(crusher,w.nearestWalkable(pos(p.pos.x+.6,p.pos.z+2),crusher.radius));
  const boss=w.spawnEnemy('boss.vharn',w.nearestWalkable(pos(p.pos.x+1,p.pos.z+5),1),{inCombat:true});boss.brain=null;
  const marked=w.party().find(m=>m.role==='healer')!;assert.ok(w.tryUseAbility(boss,WEAK_LINK,{targetId:marked.id}));assert.ok(w.tryUseAbility(crusher,DIRGE,{targetId:p.id}));
  p.intent.targetId=crusher.id;
  const writer=new Writer(),replica=new NetSession(host.options,p.id,wireLayout(w.layout));
  const sync=()=>{replica.apply(parse(stringify(writer.snap(host,w.drainEvents()))));replica.player.intent.targetId=p.intent.targetId;};
  const facts=(s: typeof host | typeof replica)=>{const r=readCombat(s);return {marked:[...r.marked],lanes:r.lanes.map(l=>l?.caster.id),slot:r.call?.slot,enemy:r.call?.target.id};};
  sync();assert.deepEqual(facts(replica),facts(host));assert.deepEqual(facts(host),{marked:[marked.id],lanes:[boss.id,crusher.id],slot:'heavy',enemy:crusher.id});
  assert.ok(w.tryUseAbility(p,'tank.slam',{targetId:crusher.id}));for(let i=0;i<18;i++)w.step(SIM_DT);
  sync();assert.deepEqual(facts(replica),facts(host));assert.equal(facts(replica).enemy,undefined);assert.deepEqual(facts(replica).marked,[marked.id]);
});

test('a tank can turn a tracking frontal away; a committed elite cone calls for movement only from inside it',async()=>{
  const {positionalAnswer}=await import('../../src/core/castResponse');
  const w=room(),p=seat(w,'tank',18,21),dps=seat(w,'dps',18,16),elite=enemy(w,'mob.ember.crusher',18,18),boss=enemy(w,'boss.vharn',17,18);
  start(w,elite,'e.crusher.slam',p);start(w,boss,'boss.vharn.arc',p);
  assert.equal(positionalAnswer(elite,p),'hud.leaveFront');assert.equal(positionalAnswer(elite,dps),undefined);
  assert.equal(positionalAnswer(boss,p),'hud.holdFacing');step(w,1.05);assert.equal(positionalAnswer(boss,p),'hud.leaveFront');
});

test('an immediate interrupt can still use the final simulation frame',()=>{
  const w=room(),p=seat(w,'dps',18,18,'rog.sh.gag'),b=enemy(w,'boss.vharn',18,21);start(w,b,'boss.vharn.pyre',p);
  while(b.action!.duration-b.action!.t>SIM_DT+.000001)w.step(SIM_DT);
  assert.equal(read(w,p).call?.target.id,b.id);start(w,p,'rog.sh.gag');step(w,.1);assert.equal(b.action,null);
  assert.ok(!w.drainEvents().some(e=>e.type==='abilityRelease'&&e.id===b.id));
});
