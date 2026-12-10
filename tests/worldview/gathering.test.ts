import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arenaWorld, spawnDummy, run } from '../ai/harness';
import { getEnemy, hasEnemy, registerEnemies } from '../../src/core/registry';
import type { CreatureTrait, IWorld } from '../../src/core/types';
import { makeRng } from '../../src/core/math';
import { rollComposition, compositionCost, formation } from '../../src/run/encounters';
import { BLUEPRINTS } from '../../src/run/dungeons';

function creature(w: IWorld, trait: CreatureTrait, packId = 1, x = 20) {
  const id = 'fixture.' + trait;
  const base = getEnemy('mob.ember.thrall');
  if (!hasEnemy(id))
    registerEnemies([
      {
        ...base,
        id,
        traits: [trait],
        brainParams: { summonId: base.id, summonCount: 6, splitId: base.id },
        aggroRadius: 1,
      },
    ]);
  return w.spawnEnemy(id, { x, z: 20 }, { packId });
}
test('a seeded elite pool pays the selected cost and ranks face the approach', () => {
  arenaWorld();
  const table = { ...BLUEPRINTS[0].tables['ember.pack'], elitePool: [{ id: 'fixture.elite', cost: 5, weight: 1 }] };
  const roll = rollComposition(table, 10, true, makeRng(1));
  assert.equal(roll[0], 'fixture.elite');
  assert.ok(compositionCost(table, roll) >= 8);
  const slots = formation({ x: 10, z: 10 }, 4, makeRng(1), { formation: 'ranks', facing: 0 }, [
    'mob.ember.thrall',
    'mob.ember.slinger',
    'mob.ember.thrall',
    'mob.ember.slinger',
  ]);
  assert.ok(slots[0].z - slots[1].z >= 4);
});
for (const mode of ['solo', 'party'] as const) {
  test(mode + ' collapses without awarding a kill, then rises only once', () => {
    const w = arenaWorld();
    w.partyMode = mode;
    const e = creature(w, 'reassemble');
    const p = spawnDummy(w, { x: 20, z: 19 });
    w.dealDamage(p.id, e, 99999);
    assert.ok(e.alive);
    assert.equal(e.hp, 60);
    assert.equal(p.meters.kills, 0);
    assert.equal(w.getStatus(e, 'st.e.fallen')?.duration, mode === 'solo' ? 6 : 4);
    run(w, mode === 'solo' ? 7.2 : 5.2);
    assert.equal(e.hp, 120);
    w.dealDamage(p.id, e, 99999);
    assert.equal(p.meters.kills, 1);
  });
  test(mode + ' caps summoned children and clears them on parent reset', () => {
    const w = arenaWorld();
    w.partyMode = mode;
    const e = creature(w, 'summoner');
    const p = spawnDummy(w, { x: 20, z: 19 });
    w.alertPack(e, p.id);
    run(w, 3.5);
    const adds = w.hostiles().filter((h) => h.tags.includes('summoner:' + e.id));
    assert.equal(adds.length, mode === 'solo' ? 2 : 4);
    assert.ok(adds.every((h) => h.forces === 0 && h.packId === 1));
    w.resetHostile(e, true);
    assert.ok(adds.every((h) => !w.getEntity(h.id)));
  });
  test(mode + ' split is delayed and mode limited', () => {
    const w = arenaWorld();
    w.partyMode = mode;
    const e = creature(w, 'split');
    w.kill(e);
    assert.equal(w.hostiles().length, 0);
    run(w, 1.6);
    assert.equal(w.hostiles().length, mode === 'solo' ? 0 : 2);
  });
}
test('each aid cast locks an eligible pack during its own wind-up and rechecks it on release',()=>{
  const w=arenaWorld();w.partyMode='party';
  const target=spawnDummy(w,{x:17,z:20}),a=creature(w,'caller'),optional=creature(w,'hold',2,22),valid=creature(w,'hold',3,26);
  for(const mob of [a,optional,valid])mob.brain=null;
  optional.custom.optional=true;w.alertPack(a,target.id);
  assert.ok(w.tryUseAbility(a,'mw.call'));assert.equal(a.action!.calledPackMember,valid.id);
  assert.ok(w.interrupt(a,{force:true}));assert.ok(!run(w,2.1).events.some(ev=>ev.type==='aidResolved'));
  const st=a.abilities.find(s=>s.def.id==='mw.call')!;st.cooldownLeft=st.lockout=0;st.charges=1;
  assert.ok(w.tryUseAbility(a,'mw.call'));w.teleport(valid,{x:42,z:42});
  const result=run(w,2.3).events.find(ev=>ev.type==='aidResolved');
  assert.ok(result?.outcome==='rallied' && result.castId);assert.deepEqual(result.recipients.map(r=>r.id),[a.id]);
  assert.ok(!optional.inCombat && !valid.inCombat);
});

test('a late replica sees the marked summon sites and clears them on death, reset, or arrival',async()=>{
  const {createSession}=await import('../../src/game/session'),{newProfile}=await import('../../src/meta/profile');
  const {Writer,wireLayout,stringify,parse}=await import('../../src/net/replicate'),{NetSession}=await import('../../src/net/netSession');
  for(const finish of ['arrive','reset','death'] as const){
    const host=createSession({role:'tank',dungeonId:'dg.emberfall',depth:1,partyMode:'party',seed:242},newProfile());
    const w=host.world,p=host.player;for(const old of w.hostiles())w.despawn(old.id);
    for(const member of w.party())member.brain=null;
    const caster=w.spawnEnemy('mob.ember.acolyte',w.nearestWalkable({x:p.pos.x,z:p.pos.z+3},.55),{packId:91,inCombat:true,abilities:['mw.summon']});
    caster.brain=null;caster.custom.overlaySummon='mob.ember.thrall';
    assert.ok(w.tryUseAbility(caster,'mw.summon'));
    const release=run(w,2.2).events.find(ev=>ev.type==='abilityRelease' && ev.abilityId==='mw.summon');
    assert.ok(release?.castId);const marks=caster.summonWarnings![0];assert.equal(marks.points.length,2);
    const writer=new Writer(), guest=new NetSession(host.options,p.id,wireLayout(w.layout));
    const sync=(events:ReturnType<typeof w.drainEvents>)=>{
      guest.apply(parse(stringify(writer.snap(host,events))));
      assert.deepEqual(guest.drain(),parse(stringify(events)));
      return guest.world.getEntity(caster.id)?.summonWarnings;
    };
    assert.deepEqual(sync([]),[marks]);
    if(finish==='death')w.kill(caster,p.id);
    if(finish==='reset'){w.resetHostile(caster,true);w.alertPack(caster,p.id);}
    if(finish!=='arrive')assert.deepEqual(sync(w.drainEvents()),[]);
    const events=run(w,1).events;assert.deepEqual(sync(events),[]);
    const arrivals=events.filter(e=>e.type==='spawn').filter(e=>e.reinforcement);
    assert.deepEqual(arrivals.map(e=>e.reinforcement!.pos),finish==='arrive'?marks.points:[]);
    for(const ev of arrivals){assert.equal(ev.castId,release.castId);assert.equal(ev.reinforcement!.srcId,caster.id);
      assert.equal(ev.reinforcement!.abilityId,'mw.summon');assert.ok(Math.abs(ev.simTime!-release.simTime!-1)<1e-6);}
  }
});

test('the fuse hits only the last warned footprint and an interrupted fuse leaves its owner alive',()=>{
  const w=arenaWorld(), bomber=w.spawnEnemy('mob.ember.bomber',{x:16,z:16});bomber.brain=null;
  const inside=spawnDummy(w,{x:18,z:16}), outside=spawnDummy(w,{x:23,z:16});
  const id='e.bomber.fuse';bomber.stats.reach=.2;
  assert.ok(w.tryUseAbility(bomber,id));run(w,.3);assert.ok(w.interrupt(bomber,{byId:inside.id}));
  assert.ok(!run(w,1.5).events.some(e=>e.type==='blast'));assert.ok(bomber.alive);
  const skill=bomber.abilities.find(s=>s.def.id===id)!;skill.cooldownLeft=skill.lockout=0;skill.charges=1;
  assert.ok(w.tryUseAbility(bomber,id));const action=bomber.action!;
  while(action.duration-action.t>1/60+1e-9)w.step(1/60);
  const mark=structuredClone(action.telegraph!);assert.equal(mark.radius,4.2);
  w.teleport(bomber,{x:24,z:16});
  const events=run(w,.1).events,blast=events.find(e=>e.type==='blast');
  assert.ok(blast && blast.castId===action.castId);assert.deepEqual([blast.pos,blast.radius],[mark.pos,mark.radius]);
  assert.ok(inside.hp<inside.stats.maxHp && outside.hp===outside.stats.maxHp && !bomber.alive);
  assert.deepEqual(events.filter(e=>e.type==='damage').filter(e=>e.abilityId===id).map(e=>[e.targetId,e.simTick]),[[inside.id,blast.simTick]]);
});

test('dormant is targetable and wakes slowly while rooted bodies resist displacement', () => {
  const w = arenaWorld();
  const e = creature(w, 'dormant');
  const p = spawnDummy(w, { x: 22, z: 20 });
  assert.ok(w.hasStatus(e, 'st.e.dormant'));
  assert.equal(w.dealDamage(p.id, e, 30, { ignoreArmor: true, canCrit: false }), 30);
  run(w, 0.5);
  assert.equal(e.action, null);
  assert.ok(e.inCombat);
  assert.ok(!w.hasStatus(e, 'st.e.dormant'));
  const r = creature(w, 'rooted', 2, 30);
  assert.ok(r.knockbackImmune);
  assert.equal(r.stats.moveSpeed, 0);
});

import { chainPack } from '../../src/sim/gathering';
import { validatePatrol } from '../../src/run/patrol';
import { makeRun } from '../run/helpers';
for (const mode of ['solo', 'party'] as const) {
  test(mode + ' caller has one interruptible cast and can link at most one pack', () => {
    const w = arenaWorld();
    w.partyMode = mode;
    const p = spawnDummy(w, { x: 20, z: 19 });
    const e = creature(w, 'caller');
    const satellite = creature(w, 'hold', 2, 35),
      third = creature(w, 'hold', 3, 37);
    w.alertPack(e, p.id);
    run(w, 1);
    assert.equal(e.action?.abilityId, 'mw.call');
    assert.equal(satellite.inCombat, false);
    run(w, 1.2);
    assert.equal(satellite.inCombat, mode === 'party');
    assert.equal(w.hasStatus(e, 'st.e.rallied'), mode === 'solo');
    assert.equal(chainPack(w, e, third, p.id), false);
  });
  test(mode + ' court pull and delayed ambush preserve planned forces', () => {
    const bp = BLUEPRINTS[0],
      [one, two] = bp.packs;
    assert.equal(one.room, two.room);
    one.ambush = true;
    one.court = { id: 'fixture', head: true };
    two.court = { id: 'fixture', head: false };
    try {
      const f = makeRun(bp.info.id, { partyMode: mode });
      const w = f.world,
        head = w.hostiles().find((h) => h.packId === 1000)!,
        sat = w.hostiles().find((h) => h.packId === 1001)!;
      const goal = f.director.state.forcesRequired;
      assert.equal(w.hostiles().filter((h) => h.packId === 1000).length, 1);
      w.alertPack(head, f.player.id);
      f.run(1);
      assert.equal(w.hostiles().filter((h) => h.packId === 1000).length, 1);
      f.run(0.4);
      assert.ok(w.hostiles().filter((h) => h.packId === 1000).length > 1);
      assert.equal(f.director.state.forcesRequired, goal);
      assert.equal(sat.inCombat, false);
      f.run(6.8);
      assert.equal(sat.inCombat, mode === 'party');
    } finally {
      delete one.ambush;
      delete one.court;
      delete two.court;
    }
  });
}
test('unsafe patrol segments and a fifteenth chained body are rejected', () => {
  const w = arenaWorld(),
    p = spawnDummy(w, { x: 20, z: 19 }),
    e = creature(w, 'caller');
  w.alertPack(e, p.id);
  for (let i = 0; i < 13; i++) w.spawnEnemy('mob.ember.thrall', { x: 20, z: 25 }, { inCombat: true, packId: 10 });
  assert.equal(chainPack(w, e, creature(w, 'hold', 2), p.id), false);
  const room = {
    ...w.layout.rooms[0],
    kind: 'pack' as const,
    minX: 1,
    minZ: 1,
    maxX: 40,
    maxZ: 40,
    entry: { x: 20, z: 10 },
  };
  assert.throws(
    () =>
      validatePatrol(
        w,
        room,
        [
          { x: 10, z: 10 },
          { x: 30, z: 10 },
        ],
        0.4,
      ),
    /Unsafe/,
  );
  assert.doesNotThrow(() =>
    validatePatrol(
      w,
      room,
      [
        { x: 10, z: 25 },
        { x: 30, z: 25 },
      ],
      0.4,
    ),
  );
});
test('interruption cancels a summon and a phase, bond respects kinship and a stunned aura lapses', () => {
  const w = arenaWorld(),
    p = spawnDummy(w, { x: 20, z: 19 }),
    s = creature(w, 'summoner');
  w.alertPack(s, p.id);
  run(w, 0.3);
  assert.ok(w.interrupt(s));
  run(w, 3);
  assert.equal(w.hostiles().length, 1);
  const phase = creature(w, 'phase');
  w.alertPack(phase, p.id);
  run(w, 6, () => w.hasStatus(phase, 'st.phased'));
  assert.ok(w.interrupt(phase));
  assert.ok(!w.hasStatus(phase, 'st.phased'));
  w.bloodKinship = true;
  const a = creature(w, 'bond'),
    b = creature(w, 'bond');
  w.kill(a);
  assert.ok(w.hasStatus(b, 'st.e.unleashedStride'));
  assert.equal(b.stats.damageDealtMult, b.baseStats.damageDealtMult);
  const aura = creature(w, 'aura');
  w.alertPack(aura, p.id);
  run(w, 0.1);
  assert.ok(w.hasStatus(b, 'st.e.heldline'));
  w.applyStatus(aura, 'st.staggered', { duration: 2 });
  run(w, 1.2);
  assert.ok(!w.hasStatus(b, 'st.e.heldline'));
});

test('a pulled ambush still appears if its visible guard dies during the tell', () => {
  const bp = BLUEPRINTS[0],
    spec = bp.packs[0];
  spec.ambush = true;
  try {
    const f = makeRun(bp.info.id),
      w = f.world;
    const guard = w.hostiles().find((e) => e.packId === 1000)!;
    const required = f.director.state.forcesRequired;
    w.dealDamage(f.player.id, guard, 99999);
    f.run(1.4);
    assert.ok(w.hostiles().some((e) => e.packId === guard.packId && e.inCombat));
    assert.equal(f.director.state.forcesRequired, required);
  } finally {
    delete spec.ambush;
  }
});

test('wave override selects its own elite and marks each ambush position before the bodies arrive', () => {
  const bp = BLUEPRINTS.find(b=>b.info.id==='dg.steppe')!,
    arena = bp.arenas[1],
    original = arena.waves[0];
  const id = 'fixture.wave';
  bp.tables[id] = {
    entries: [{ id: 'mob.tide.leech', cost: 1, weight: 1 }],
    elite: { id: 'mob.ember.crusher', cost: 6 },
    elitePool: [{ id: 'mob.tide.sentinel', cost: 6, weight: 1 }],
    maxCount: 7,
  };
  arena.waves[0] = { ...original, table: id, elite: true, ambush: true };
  try {
    const f = makeRun(bp.info.id);
    const room = f.world.layout.rooms.find((r) => r.id === arena.room)!;
    for (const e of f.world.party()) f.world.teleport(e, room.center);
    for (let i = 0; i < 600 && !f.events.some((ev) => ev.type === 'waveStart'); i++) f.tick();
    assert.ok(f.events.some((ev) => ev.type === 'waveStart'));
    assert.ok(!f.world.hostiles().some((e) => e.tags.includes('run:wave')));
    const marks = f.events.filter((ev) => ev.type === 'gatherTell');
    f.run(3);
    const wave = f.world.hostiles().filter((e) => e.tags.includes('run:wave'));
    assert.ok(wave.some((e) => e.defId === 'mob.tide.sentinel'));
    assert.ok(wave.every((e) => ['mob.tide.sentinel', 'mob.tide.leech'].includes(e.defId)));
    assert.equal(marks.length, wave.length);
    assert.ok(wave.length <= 7);
  } finally {
    arena.waves[0] = original;
    delete bp.tables[id];
  }
});

function occupySlots(w: IWorld) {
  return Array.from({ length: 14 }, () => {
    const e = w.spawnEnemy('mob.ember.thrall', w.layout.spawn, { inCombat: true, forces: 0 });
    e.brain = null;
    return e;
  });
}

test('a required ambush survives losing its guard at the engagement cap', () => {
  const bp = BLUEPRINTS[0];
  const originalPacks=bp.packs, original=originalPacks[0];
  const table='fixture.fiveAmbushers';
  bp.tables[table]={...bp.tables[original.table],entries:[{id:'mob.ember.thrall',cost:1,weight:1}],maxCount:5};
  const spec={...original,ambush:true,table,budget:5,lead:undefined,elite:false};
  bp.packs=[spec,...originalPacks.filter(p=>p.room!==spec.room)];
  try {
    const f = makeRun(bp.info.id);
    const w = f.world;
    const guard = w.hostiles().find(e => e.packId === 1000)!;
    const survivors = () => w.hostiles().filter(e => e.packId === guard.packId);
    const roomCleared = () => f.events.some(ev => ev.type === 'roomCleared' && ev.roomId === spec.room);
    const blockers = occupySlots(w);
    w.dealDamage(f.player.id, guard, 99999);
    assert.equal(guard.alive, false);
    for (const e of w.hostiles().filter(e => e.custom.room === spec.room && !e.custom.optional)) w.kill(e);
    f.run(1.4);
    assert.equal(survivors().length, 0);
    assert.equal(roomCleared(), false);
    const marks = f.events.filter(ev => ev.type === 'gatherTell' && ev.radius===.9);
    assert.equal(marks.length, 4, 'each hidden member gets a reveal mark');
    for (const blocker of blockers.slice(0, marks.length)) {
      w.kill(blocker);
      f.tick();
      assert.equal(w.hostiles().filter(e => e.inCombat).length, 14);
    }
    assert.equal(survivors().length, marks.length);
    assert.ok(survivors().every(e => e.inCombat));
    for (const e of survivors()) w.kill(e);
    f.tick();
    for(const e of w.party())w.teleport(e,w.layout.rooms[1].entry);
    f.tick();
    const valve=f.director.state.beat?.actors.find(actor=>actor.fixtureKind && !actor.done);
    assert.ok(valve,'the Causeway valve is available after the ambush');
    w.teleport(f.player,valve);f.player.intent.interact=true;f.tick();f.run(.5);
    assert.ok(roomCleared());
  } finally {
    delete bp.tables[table];
    bp.packs=originalPacks;
  }
});

test('the first trait-bearing wave waits until the whole roll fits under the cap', () => {
  arenaWorld();
  const bp = BLUEPRINTS.find(b=>b.info.id==='dg.steppe')!, arena = bp.arenas[1], original = arena.waves[0];
  const id = 'fixture.wave.hold';
  registerEnemies([{ ...getEnemy('mob.ember.thrall'), id, traits: ['hold'], brain: 'fixture.none' }]);
  bp.tables[id] = { ...bp.tables[arena.table], entries: [{ id, cost: 1, weight: 1 }], maxCount: 3 };
  arena.waves[0] = { budget: 6, table: id };
  try {
    const f = makeRun(bp.info.id), w = f.world;
    assert.equal(w.gatheringEnabled, false);
    const blockers = occupySlots(w);
    const room = w.layout.rooms.find(r => r.id === arena.room)!;
    for (const e of w.party()) w.teleport(e, room.center);
    const count = () => w.hostiles().filter(e => e.inCombat).length;
    f.run(6);
    assert.ok(f.events.some(ev => ev.type === 'waveStart'));
    assert.equal(count(), 14);
    w.kill(blockers[0]);
    w.kill(blockers[1]);
    f.tick();
    assert.equal(count(), 12);
    assert.ok(!w.hostiles().some(e => e.defId === id));
    w.kill(blockers[2]);
    f.tick();
    assert.equal(count(), 14);
    assert.equal(w.hostiles().filter(e => e.defId === id && e.inCombat).length, 3);
  } finally {
    arena.waves[0] = original;
    delete bp.tables[id];
  }
});

test('the director validates the patrol approach and the closing leg the AI walks', () => {
  const bp = BLUEPRINTS[0], i = bp.packs.findIndex(p => p.room === 'gallery'), original = bp.packs[i];
  // The gallery pillar at (69,69) sits between the west and east posts.
  const west = { x: 66, z: 69 }, east = { x: 72, z: 69 }, north = { x: 69, z: 75 };
  const build = (spawn: typeof west, posts: typeof west[]) => {
    // Patrol points are relative to the pack anchor for each formation slot.
    const patrol = posts.map(p => ({ x: p.x + north.x - spawn.x, z: p.z + north.z - spawn.z }));
    bp.packs[i] = { ...original, at: north, formation: 'posts', posts: Array(7).fill(spawn), patrol };
    return makeRun(bp.info.id);
  };
  try {
    assert.throws(() => build(north, [west, north, east]), /Unsafe patrol segment/);
    assert.throws(() => build(west, [east, north]), /Unsafe patrol segment/);
    assert.doesNotThrow(() => build(west, [north, east])); // No return from the last post to spawn.
  } finally {
    bp.packs[i] = original;
  }
});
