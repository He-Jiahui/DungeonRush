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
  const spec = bp.packs[0];
  const originalPacks=bp.packs;
  // Keep the tested room's ambush independent of other packs' delayed reinforcements.
  bp.packs=originalPacks.filter(p=>p===spec || p.room!==spec.room);
  spec.ambush = true;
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
    for(const e of w.party())w.teleport(e,w.layout.rooms[1].entry);f.run(8.1);
    assert.ok(roomCleared());
  } finally {
    delete spec.ambush;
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
