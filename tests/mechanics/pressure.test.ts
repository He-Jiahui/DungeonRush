import { phaseCards } from '../../src/bosses/brain';
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { getAbility } from '../../src/core/registry';
import { SIM_DT, type Entity, type IWorld, type Role } from '../../src/core/types';
import { pressureHit, kickWindow } from '../../src/core/castResponse';
import { checkUse } from '../../src/sim/abilities';
import {answerAt} from '../../src/sim/castAssist';
import { World } from '../../src/sim/world';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { getSlate } from '../../src/ai/slate';
import { mechanicDecks } from '../../src/mechanics/bindings';
import {guardianId,isSourceDungeon,keystones,routeSkillId} from '../../src/run/keystones';
import { AIM, DIRGE, WEAK_LINK } from '../../src/mechanics/pressure';
import { carried, composeEncounter, costs, legal, type Site } from '../../src/mechanics/composition';
import { patterns } from '../../src/mechanics/library';
import { hostileMark } from '../../src/view/cues';

before(installContent);
const pos = (x: number, z: number) => ({ x, z });
const arena = (wall = false) => new World(makeTestLayout(80, 80, wall ? { walls: [{ c0: 12, r0: 9, c1: 12, r1: 13 }] } : {}), 265);
function member(w: IWorld, at: ReturnType<typeof pos>, role: Role = 'tank', skills = ['tank.dodge']) {
  const spec = makeTestMemberSpec(role, { isPlayer: true, abilities: skills.map(getAbility) });
  spec.stats.maxHp = 1000; spec.stats.armor = 0;
  return w.spawnPartyMember(spec, at);
}
function spawn(w: IWorld, id: string, at: ReturnType<typeof pos>, extra: string[] = []) {
  const e = w.spawnEnemy(id, at, { inCombat: true, abilities: extra }); e.brain = null; return e;
}
function step(w: IWorld, seconds: number) { for (let i = 0; i < Math.round(seconds / SIM_DT); i++) w.step(SIM_DT); }
function cast(w: IWorld, e: Entity, id: string, target?: Entity) {
  assert.ok(w.tryUseAbility(e, id, target ? { targetId: target.id, point: target.pos } : undefined), `${e.defId} starts ${id}`);
}

test('a marked seat gets a full warning, forecast and one hit through a real dodge; preparation changes that hit', () => {
  function result(prep: 'roll' | 'shield' | 'guard' | 'heal' | 'immunity') {
    const w = arena(), p = member(w, pos(12, 12)), other = member(w, pos(17, 13), 'healer', ['priest.prayer']);
    const boss = spawn(w, 'boss.vharn', pos(15, 14)); p.hp = 420;
    w.applyStatus(boss, 'st.boss.quicken'); boss.custom.beatHaste = 2;
    let rollingAtHit = false;
    w.onEvent(ev => { if (ev.type === 'damage' && ev.abilityId === WEAK_LINK && ev.targetId === p.id) rollingAtHit = p.dashing && p.invulnerable; });
    cast(w, boss, WEAK_LINK, p);
    assert.deepEqual(boss.action?.warnedIds, [p.id]); assert.equal(boss.action?.duration, 2.5);
    assert.equal(hostileMark(WEAK_LINK, getAbility(WEAK_LINK), boss.action!.telegraph).verb, 'brace');
    step(w, .25);
    const f = getSlate(w, 2).forecast.filter(f => f.source === boss.id);
    assert.deepEqual(f.map(x => x.member), [p.id]); assert.equal(f[0].avoidable, false);
    assert.ok(f[0].loss > 0); assert.equal(p.hp, 420);
    if (prep === 'heal') cast(w, other, 'priest.prayer', p);
    if (prep === 'shield') w.addShield(p, 90, 4, other.id);
    if (prep === 'guard') w.applyStatus(p, 'st.pal.unbowed', { srcId: p.id });
    if (prep === 'immunity') w.applyStatus(p, 'st.pal.rampart', { duration: 4, srcId: p.id });
    step(w, 2.15); const before = p.hp;
    w.teleport(p, pos(64, 64)); cast(w, p, 'tank.dodge'); step(w, .15);
    assert.equal(other.hp, 1000); if (prep === 'roll') { assert.ok(rollingAtHit); assert.equal(before - p.hp, f[0].loss); }
    return before - p.hp;
  }
  const hit = result('roll');
  for (const prep of ['shield', 'guard', 'heal'] as const) { const reduced = result(prep); assert.ok(reduced > 0 && reduced < hit, prep); }
  assert.equal(result('immunity'), 0);
});

test('elite Peal and both boss signature families reach each warned living seat once, including a distant rolling seat', () => {
  for (const [id, ability] of [['mob.ember.crusher','mech.007'], ['boss.vharn','boss.vharn.pyre'], ['boss.cinderhorn','boss.cinderhorn.signature']]) {
    const w = arena(), p = member(w,pos(14,12)), q = member(w,pos(69,70)), down = member(w,pos(11,13));
    const e = spawn(w,id,pos(13,13),id.startsWith('mob.')?[ability]:[]);
    cast(w,e,ability,p); const windup = e.action!.duration;
    assert.deepEqual(e.action?.warnedIds,[p.id,q.id,down.id]);
    const late = member(w,pos(15,13)); w.kill(down);
    step(w,windup-.1); assert.equal(p.hp,1000); assert.equal(q.hp,1000);
    cast(w,q,'tank.dodge'); step(w,.15);
    const victims = w.drainEvents().flatMap(ev => ev.type==='damage' && ev.abilityId===ability ? [ev.targetId] : []);
    assert.deepEqual(victims.sort(), [p.id,q.id].sort()); assert.equal(late.hp,1000);
    assert.ok(q.invulnerable && q.hp<1000); assert.equal(kickWindow(e),false,'recovery');
  }
});

test('a lost mark never transfers, and interrupting a channel stops later party pulses', () => {
  const w=arena(), p=member(w,pos(14,12)), q=member(w,pos(18,12)), e=spawn(w,'mob.tide.sentinel',pos(13,13),[AIM,DIRGE]);
  cast(w,e,AIM,p); w.kill(p); step(w,2.4); assert.equal(q.hp,1000);
  cast(w,e,DIRGE,q); step(w,1.9); assert.equal(q.hp,1000); assert.equal(e.action?.phase,'channel');
  step(w,1); const afterTick=q.hp; assert.ok(afterTick<1000); assert.ok(w.interrupt(e,{byId:q.id})); step(w,3); assert.equal(q.hp,afterTick);
});

test('committed elite and boss floor strikes hit hard when stood in and are still dodgeable', () => {
  for (const [id, ability] of [['mob.ember.crusher','e.crusher.slam'],['boss.vharn','boss.vharn.brand']]) {
    for (const roll of [false,true]) {
      const w=arena(), p=member(w,pos(14,13)), e=spawn(w,id,pos(14,11)); cast(w,e,ability,p);
      assert.equal(e.action?.warnedIds,undefined); assert.ok(e.action!.telegraph); assert.ok(e.action!.duration>=1);
      step(w,e.action!.duration-.1);
      if(roll) { p.intent.move=pos(0,-1); cast(w,p,'tank.dodge'); }
      step(w,.15); assert.ok(roll ? p.hp===1000 : 1000-p.hp>=175, `${ability}: ${1000-p.hp}`);
    }
  }
});

test('real kick prefers an open cast over an idle lock or a ward, without changing the hard lock', () => {
  const w=arena(), p=member(w,pos(15,15),'tank',['tank.slam','tank.bash1']);
  const idle=spawn(w,'mob.ember.thrall',pos(15,16)), ward=spawn(w,'mob.ember.crusher',pos(14.4,17),['mech.034']);
  const open=spawn(w,'boss.vharn',pos(16,17.8)); cast(w,ward,'mech.034',p); cast(w,open,'boss.vharn.pyre',p);
  assert.ok(ward.shield>0 && !kickWindow(ward)); p.intent.targetId=p.targetId=idle.id;
  assert.equal(checkUse(w,p,'tank.bash1', { yaw:0 }).plan?.target?.id, idle.id);
  cast(w,p,'tank.slam'); assert.equal(p.action?.targetId,open.id); assert.equal(p.targetId,idle.id);
  step(w,.3); assert.equal(open.action,null); assert.ok(ward.action); assert.equal(p.targetId,idle.id);
  w.dealDamage(p.id,ward,ward.stats.maxHp*.4,{raw:true}); assert.ok(kickWindow(ward));
});

test('scripted stun chooses an ordinary elite casting a locked mark over a casting immune boss; ground control follows the eligible caster', () => {
  const w=arena(), p=member(w,pos(15,15),'dps',['rog.sh.lull','snare.gripjaw']);
  const boss=spawn(w,'boss.dross',pos(15,16.3)), elite=spawn(w,'mob.ember.crusher',pos(16.9,16.6),[WEAK_LINK]);
  cast(w,boss,'boss.dross.heart',p); cast(w,elite,WEAK_LINK,p); p.intent.targetId=p.targetId=boss.id;
  assert.equal(checkUse(w,p,'snare.gripjaw',{yaw:.5,point:boss.pos}).plan?.target?.id,elite.id);
  cast(w,p,'rog.sh.lull',boss); step(w,.25);
  assert.ok(elite.stunned); assert.equal(elite.action,null); assert.ok(boss.action); assert.equal(p.targetId,boss.id);
});

test('cast assist excludes dead, recovery, out-of-range and occluded casts; a reachable locked caster wins a tie', () => {
  const w=arena(true), p=member(w,pos(10,10),'dps',['rog.sh.gag']);
  const idle=spawn(w,'mob.ember.thrall',pos(10,11)), hidden=spawn(w,'mob.ember.crusher',pos(14,10),[DIRGE]);
  const far=spawn(w,'mob.ember.crusher',pos(10,20),[DIRGE]); cast(w,hidden,DIRGE,p); cast(w,far,DIRGE,p);
  const plan=()=>checkUse(w,p,'rog.sh.gag',{targetId:idle.id}).plan?.target?.id;
  assert.equal(plan(),idle.id);
  const near=spawn(w,'mob.tide.sentinel',pos(10,14),[AIM]), other=spawn(w,'mob.tide.sentinel',pos(9,12),[DIRGE]);
  cast(w,near,AIM,p); cast(w,other,DIRGE,p); assert.equal(checkUse(w,p,'rog.sh.gag',{targetId:near.id}).plan?.target?.id,near.id);
  w.kill(other); assert.equal(plan(),near.id); step(w,1.85); assert.equal(near.action?.phase,'recovery'); assert.equal(plan(),idle.id);
});

test('boss decks recur through marks, authored signatures and native attacks within the early phase caps', () => {
  const guardianSignatures=new Map(Object.keys(keystones).filter(isSourceDungeon).map(id=>[guardianId(id),routeSkillId(id)]));
  assert.equal(mechanicDecks.filter(d=>!guardianSignatures.has(d.id)).length,12);
  for(const id of guardianSignatures.keys())assert.ok(mechanicDecks.some(d=>d.id===id),id);
  for (const deck of mechanicDecks) {
    const w=arena(), p=member(w,pos(15,15)), q=member(w,pos(16,16),'healer');
    const boss=w.spawnEnemy(deck.id,pos(15,18),{inCombat:true,dmgMult:.06}); q.hp=600; w.alertPack(boss,p.id);
    const casts: {id:string;at:number;target:number|null;warning?:string}[]=[];
    w.onEvent(ev=>{if(ev.type==='abilityStart'&&ev.id===boss.id)casts.push({
      id:ev.abilityId,at:w.time,target:boss.action!.targetId,warning:ev.telegraph?.kind,
    });});
    step(w,55);
    const signature=guardianSignatures.get(deck.id);
    const mark=deck.mark??WEAK_LINK;
    const marks=casts.filter(c=>c.id===mark), bursts=casts.filter(c=>signature
      ? c.id===signature : pressureHit(getAbility(c.id))?.unavoidable==='party');
    assert.ok(marks.length>=4 && bursts.length>=3,deck.id+' '+JSON.stringify(casts)); assert.equal(marks[0].target,q.id);
    if(signature)assert.ok(bursts.every(c=>c.warning && !pressureHit(getAbility(c.id))),`${deck.id} positional warning`);
    assert.ok(casts.some(c=>c.id!==signature && !pressureHit(getAbility(c.id))));
    for(const lane of [marks,bursts]) for(let i=1;i<lane.length;i++) assert.ok(lane[i].at-lane[i-1].at<=21,deck.id);
    for(const phase of deck.phases) for(const band of [1,2,3,4] as const) for(const solo of [false,true]) {
      const cards = phaseCards(phase,band,solo);
      assert.ok(cards.length<=3+Math.max(1,band-Number(solo)),deck.id);
      assert.ok(cards.some(c=>c.ability===mark) && cards.some(c=>c.kind==='signature') && cards.some(c=>!pressureHit(getAbility(c.ability))),deck.id);
    }
  }
});

test('ordinary elite casts run through the encounter composer, budget and enemy brain at both early bands', () => {
  const table={entries:[{id:'mob.ember.slinger',cost:1,weight:1}],elite:{id:'mob.tide.sentinel',cost:6},maxCount:4};
  const seen=new Set<string>();
  for(const depth of [1,3,6]) for(const site of ['court-west','court-east','hall','hall-1','hall-2']) {
    const w=arena(), opts:Site={dungeon:'dg.reliquary',site,seed:265,table,budget:7,required:[table.elite.id],elite:true,eliteId:table.elite.id,greatLeft:0,depth,solo:false,small:false,phase:'Middle',met:new Set(patterns.keys()),recipe:4};
    const bodies=composeEncounter([table.elite.id,table.entries[0].id],opts,w.rng); assert.ok(legal(bodies,opts));
    const {breakers,ask}=costs(carried(bodies),depth===1?1:depth===3?2:3);
    assert.ok(breakers<=(depth===6?2:1) && ask<=(depth===1?3:depth===3?4:6));
    const b=bodies.find(b=>b.id===table.elite.id)!, mob=w.spawnEnemy(b.id,pos(15,15),{...b.opts,inCombat:true,packId:7}), p=member(w,pos(18,17)); w.alertPack(mob,p.id);
    w.onEvent(ev=>{if(ev.type==='abilityStart'&&ev.id===mob.id&&pressureHit(getAbility(ev.abilityId))) seen.add(ev.abilityId);}); step(w,6);
  }
  assert.deepEqual([...seen].sort(),[AIM,WEAK_LINK,DIRGE]);
});

test('a scripted ray opens on a cast; a conditional stun retargets only while it can stun', () => {
  const w=arena(), p=member(w,pos(18,18),'healer',['heal.pw.refract','rog.sh.arrival']);
  const idle=spawn(w,'mob.ember.slinger',pos(17,20)), caster=spawn(w,'mob.tide.sentinel',pos(21,22),[DIRGE]);
  cast(w,caster,DIRGE,p); p.intent.targetId=p.targetId=idle.id;
  assert.equal(checkUse(w,p,'heal.pw.refract',undefined).plan?.target?.id,caster.id);
  p.resource=100;
  assert.equal(checkUse(w,p,'rog.sh.arrival',undefined).plan?.target?.id,idle.id);
  w.applyStatus(p,'st.rog.shroud',{srcId:p.id});
  assert.equal(checkUse(w,p,'rog.sh.arrival',undefined).plan?.target?.id,caster.id);
});

test('Refract can interrupt only if the ray reaches the caster before release',()=>{
  const w=arena(),p=member(w,pos(18,18),'healer',['heal.pw.refract']);
  const enemy=spawn(w,'mob.tide.sentinel',pos(21,22),[DIRGE]);
  cast(w,enemy,DIRGE,p);
  for(let i=0;i<240 && enemy.action?.phase==='windup';i++)w.step(SIM_DT);
  assert.equal(enemy.action?.phase,'channel');
  const action=enemy.action!;
  const ray=getAbility('heal.pw.refract');
  action.t=action.duration-4*SIM_DT;
  action.tickLeft=4*SIM_DT;
  assert.equal(answerAt(w,p,ray,enemy),null);
  action.t=action.duration-6*SIM_DT;
  action.tickLeft=6*SIM_DT;
  const answer=answerAt(w,p,ray,enemy);
  assert.equal(answer?.arrival,5*SIM_DT);
});

test('the early Steppe fields real elite pressure without an empty native kit or an extra Breaker', async () => {
  const {createSession}=await import('../../src/game/session'), {newProfile}=await import('../../src/meta/profile');
  const s=createSession({dungeonId:'dg.steppe',depth:1,seed:265,role:'tank',partyMode:'party'},newProfile());
  const riders=s.world.hostiles().filter(e=>e.defId==='mob.steppe.cindershod.outrider');
  assert.ok(riders.some(e=>e.abilities.some(a=>pressureHit(a.def))));
  for(const e of riders.filter(e=>e.abilities.some(a=>pressureHit(a.def)))) {
    assert.ok(e.abilities.some(a=>a.def.tags?.includes('basic')));
    assert.ok(e.tags.includes('budget.1'));
    const pack=s.world.hostiles().filter(h=>h.packId===e.packId);
    const asks=new Set(pack.flatMap(h=>h.abilities.map(a=>a.def.pattern).filter(Boolean)));
    assert.equal(asks.size,1,'the first meeting teaches a solitary pressure pattern');
  }
});

test('a last-tick displacement cannot move a committed elite cone off its final visible footprint', () => {
  const w=arena(), p=member(w,pos(14,16)), outsider=member(w,pos(29,16)), e=spawn(w,'mob.ember.crusher',pos(14,13));
  cast(w,e,'e.crusher.slam',p);
  while(e.action!.duration-e.action!.t>SIM_DT+1e-9) w.step(SIM_DT);
  const shown=e.action!.telegraph!;assert.deepEqual(shown.pos,pos(14,13));
  w.teleport(e,pos(29,13));step(w,SIM_DT);
  assert.ok(p.hp<1000);assert.equal(outsider.hp,1000);
  assert.ok(w.drainEvents().some(ev=>ev.type==='abilityRelease' && ev.id===e.id && ev.pos.x===shown.pos.x));
});

test('no raw effect can substitute for a pressure wind-up; scaled elite group hits respect the reference budget', () => {
  const w=arena(), p=member(w,pos(12,15)), e=spawn(w,'mob.ember.crusher',pos(14,14),['mech.007']);
  const peal=getAbility('mech.007'), song=getAbility(DIRGE);
  w.applyEffects(e,peal.effects,{target:p,abilityId:peal.id}); assert.equal(p.hp,1000);
  cast(w,e,peal.id,p);w.applyEffects(e,peal.effects,{target:p,abilityId:peal.id}); assert.equal(p.hp,1000);
  const cap=.08*950, greatPower=e.baseStats.power*1.15;
  assert.ok(pressureHit(peal)!.amount.power!*greatPower/peal.castTime<cap);
  assert.ok(pressureHit(song)!.amount.power!*e.baseStats.power/song.channel!.interval<cap);
});

test('a LAN snapshot and its next delta carry the same named seats, cast window and cancellation as the host', async () => {
  const {createSession}=await import('../../src/game/session'), {newProfile}=await import('../../src/meta/profile');
  const {Writer,wireLayout,stringify,parse}=await import('../../src/net/replicate'),{NetSession}=await import('../../src/net/netSession');
  const host=createSession({dungeonId:'dg.emberfall',depth:3,seed:265,role:'tank',partyMode:'party'},newProfile());
  const w=host.world, p=host.player, caster=w.spawnEnemy('mob.ember.crusher',w.nearestWalkable({x:p.pos.x,z:p.pos.z+3},.65),{abilities:[DIRGE]});
  caster.brain=null;cast(w,caster,DIRGE,p);
  const writer=new Writer(), guest=new NetSession(host.options,p.id,wireLayout(w.layout));
  const sync=()=>{guest.apply(parse(stringify(writer.snap(host,w.drainEvents()))));return guest.world.getEntity(caster.id)!;};
  const first=sync();assert.deepEqual(first.action?.warnedIds,w.party().map(e=>e.id));assert.equal(kickWindow(first),true);
  w.step(SIM_DT);w.step(SIM_DT);assert.ok(sync().action!.t>0);
  assert.ok(w.interrupt(caster,{byId:p.id}));assert.equal(sync().action,null);
});

test('a lawful Band 2 Hailwright actually draws the locked Heavy Peal from its Great kit', async () => {
  const {planPack}=await import('../../src/mechanics/packs'), {makeRng}=await import('../../src/core/math');
  const draw={phase:'Middle' as const,depth:3,solo:false,small:false,elite:true,eliteId:'mob.town.wickless.bruiser',recipe:7,greatLeft:1,met:new Set(patterns.keys())};
  const b=Array.from({length:24},(_,i)=>planPack([draw.eliteId],draw,makeRng(i+1))[0]).find(b=>b.opts.tags?.includes('kit.hailwright'));
  assert.ok(b);assert.deepEqual(costs(carried([b]),2),{ask:3,breakers:1});
  const w=arena(), p=member(w,pos(14,16)), e=w.spawnEnemy(b.id,pos(14,14),{...b.opts,inCombat:true,packId:42});w.alertPack(e,p.id);
  for(let i=0;i<360&&e.action?.abilityId!=='mech.007';i++)w.step(SIM_DT);
  assert.equal(e.action?.abilityId,'mech.007');assert.deepEqual(e.action?.warnedIds,[p.id]);assert.equal(w.interrupt(e,{byId:p.id}),false);
});

test('deep source orders mark one seat and the elite spends only an uncleansed mark', () => {
  const route=keystones['gw.outpost'], focus='e.src.outpost.designation', pulse='e.src.outpost.reckoning', mark='st.src.outpost.exposed';
  for(const answer of ['ignore','cleanse','interrupt'] as const){
    const w=arena(), p=member(w,pos(15,15),'dps'), tank=member(w,pos(16,15));
    const captain=spawn(w,route.lead,pos(15,18),[focus]), elite=spawn(w,route.elite,pos(16,18),[pulse]);
    cast(w,captain,focus,p); step(w,2);
    assert.ok(w.hasStatus(p,mark)); assert.ok(!w.hasStatus(tank,mark));
    if(answer==='cleanse')w.applyEffects(tank,[{type:'cleanse',shape:{kind:'target'},count:1}],{target:p});
    cast(w,elite,pulse); const warned=elite.action!.warnedIds; assert.deepEqual(new Set(warned),new Set([p.id,tank.id]));
    if(answer==='interrupt')assert.ok(w.interrupt(elite,{byId:tank.id}));
    w.drainEvents();step(w,2.5);
    const hits=w.drainEvents().filter(e=>e.type==='damage' && e.srcId===elite.id && e.abilityId===pulse);
    assert.equal(hits.length,answer==='ignore'?3:answer==='cleanse'?2:0);
    assert.equal(w.hasStatus(p,mark),answer==='interrupt');
  }
});
