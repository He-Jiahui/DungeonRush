/**
 * Scenario tests with the real simulation and the real class content: enemy brains, slots, leash,
 * interrupts, companions and the autoplay driver.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAbility } from '../../src/core/registry';
import { vdist } from '../../src/core/math';
import type { Entity, IWorld, RunState, SimEvent } from '../../src/core/types';
import { createAutoplayBrain, MELEE_SLOT_CAP, meleeSlotHolders } from '../../src/ai';
import { ENEMY_BRAINS } from '../../src/ai/enemyBrain';
import { ENEMY_DEFS } from '../../src/ai/roster';
import { MOON_ENEMY_DEFS } from '../../src/ai/rosterMoonwake';
import { meta, newProfile } from '../../src/meta';
import { allFinite, arenaWorld, damageTo, run, spawnCompanion, spawnDummy } from './harness';

/** every trash roster: the founding twelve and the Moonwake six */
const ALL_TRASH = [...ENEMY_DEFS, ...MOON_ENEMY_DEFS];

test('every trash enemy engages and damages a party dummy; every brain archetype is exercised', () => {
  const brains = new Set<string>();
  for (const def of ALL_TRASH) {
    const world = arenaWorld(3);
    const dummy = spawnDummy(world, { x: 22, z: 22 });
    const e = world.spawnEnemy(def.id, { x: 22, z: 31 });
    const log = run(world, 20);
    assert.ok(damageTo(log, dummy.id) > 0, def.id + ' dealt damage');
    assert.ok(allFinite(world), def.id + ' kept finite coordinates');
    assert.ok(log.events.some((ev) => ev.type === 'aggro' && ev.id === e.id), def.id + ' aggroed by proximity');
    brains.add(def.brain);
  }
  assert.deepEqual([...brains].sort(), Object.keys(ENEMY_BRAINS).sort());
});

test('telegraph rules: > 60 damage winds up >= 0.6 s, > 110 winds up >= 1.0 s; caster signatures are interruptible', () => {
  for (const def of ALL_TRASH) {
    const power = def.stats.power;
    for (const id of def.abilities) {
      const a = getAbility(id);
      let coef = 0;
      const walk = (list: typeof a.effects | undefined): void => {
        for (const e of list ?? []) {
          if (e.type === 'damage') coef = Math.max(coef, e.amount.power ?? 0);
          if (e.type === 'projectile') walk(e.onHit);
          if (e.type === 'dash') walk(e.onArrive);
          if (e.type === 'zone') walk(e.onTick);
        }
      };
      walk(a.effects);
      const hit = coef * power;
      if (hit > 60) assert.ok(a.castTime >= 0.6, id + ' hits ' + hit + ' with castTime ' + a.castTime);
      if (hit > 110) assert.ok(a.castTime >= 1.0, id + ' hits ' + hit + ' with castTime ' + a.castTime);
    }
    const sig = def.brainParams?.signature;
    if (typeof sig === 'string') assert.equal(getAbility(sig).interruptible, true, sig + ' interruptible');
  }
});

function stepUntil(world: IWorld, pred: () => boolean, seconds: number): boolean {
  return run(world, seconds, pred).seconds < seconds - 1e-6 || pred();
}

test("a caster's signature cast can be interrupted (and the bolt never flies)", () => {
  const world = arenaWorld(4);
  const dummy = spawnDummy(world, { x: 22, z: 22 });
  const acolyte = world.spawnEnemy('mob.ember.acolyte', { x: 22, z: 32 });
  assert.ok(stepUntil(world, () => acolyte.action?.abilityId === 'e.acolyte.bolt' && acolyte.action.phase === 'windup', 20), 'bolt started');
  assert.equal(world.interrupt(acolyte, { byId: dummy.id }), true);
  const log = run(world, 1.0);
  assert.ok(!log.events.some((ev) => ev.type === 'abilityRelease' && ev.id === acolyte.id && ev.abilityId === 'e.acolyte.bolt'));
  const st = acolyte.abilities.find((a) => a.def.id === 'e.acolyte.bolt');
  assert.ok(st && st.lockout > 0, 'locked out after the interrupt');
  // the brain carries on with something else instead of freezing
  const after = run(world, 6);
  assert.ok(after.events.some((ev) => ev.type === 'abilityStart' && ev.id === acolyte.id));
});

test('companions interrupt hostile signature casts', () => {
  const world = arenaWorld(5);
  const tank = spawnCompanion(world, 'tank', { x: 22, z: 18 });
  const dps = spawnCompanion(world, 'dps', { x: 20, z: 18 });
  const casters = [
    world.spawnEnemy('mob.ember.acolyte', { x: 20, z: 30 }, { packId: 3, hpMult: 4 }),
    world.spawnEnemy('mob.tide.chanter', { x: 25, z: 30 }, { packId: 3, hpMult: 4 }),
  ];
  world.alertPack(casters[0], tank.id);
  const log = run(world, 40, () => casters.every((c) => !c.alive));
  const interrupts = log.events.filter((ev): ev is Extract<SimEvent, { type: 'interrupted' }> => ev.type === 'interrupted');
  assert.ok(interrupts.some((ev) => ev.byId === tank.id || ev.byId === dps.id), 'interrupted ' + interrupts.length + ' times');
  assert.ok(casters.every((c) => !c.alive), 'casters killed');
});

test('melee attack slots: at most 3 engagers per target with 8 melee enemies, the rest circle', () => {
  const world = arenaWorld(11, 50, 50);
  const dummy = spawnDummy(world, { x: 25, z: 25 });
  const foes: Entity[] = [];
  for (let i = 0; i < 8; i++) foes.push(world.spawnEnemy('mob.ember.thrall', { x: 15 + i * 2.5, z: 38 }, { packId: 2 }));
  let maxHolders = 0;
  let maxClose = 0;
  let circlingSamples = 0;
  let samples = 0;
  run(world, 25, undefined, () => {
    maxHolders = Math.max(maxHolders, meleeSlotHolders(world, dummy.id).length);
    if (world.time > 5) {
      maxClose = Math.max(maxClose, foes.filter((f) => f.alive && vdist(f.pos, dummy.pos) < 3.0).length);
      circlingSamples += foes.filter((f) => f.custom.aiState === 'circling').length;
      samples++;
    }
  });
  assert.equal(MELEE_SLOT_CAP, 3);
  assert.equal(maxHolders, 3);
  assert.ok(maxClose <= 3, 'at most 3 within striking distance, saw ' + maxClose);
  assert.ok(circlingSamples / samples >= 4, 'the others circle (avg ' + (circlingSamples / samples).toFixed(1) + ')');
  for (const f of foes) {
    if (f.custom.aiState !== 'circling') continue;
    const d = vdist(f.pos, dummy.pos);
    assert.ok(d > 3 && d < 7.5, 'circling at ' + d.toFixed(1) + ' m');
  }
});

test('leash: no living party member for 2 s resets the hostile to full and sends it home', () => {
  const world = arenaWorld(12, 50, 50);
  const dummy = spawnDummy(world, { x: 25, z: 25 });
  const f = world.spawnEnemy('mob.ember.thrall', { x: 25, z: 36 });
  run(world, 4);
  assert.equal(f.inCombat, true);
  f.hp = f.stats.maxHp * 0.5;
  world.kill(dummy, null);
  run(world, 1.5);
  assert.equal(f.inCombat, true, 'not before 2 s');
  run(world, 9);
  assert.equal(f.inCombat, false);
  assert.equal(f.hp, f.stats.maxHp);
  assert.ok(vdist(f.pos, f.homePos) < 2.5, 'walked home');
});

test('leash: dragging a hostile out of its room and more than 45 m from home resets it', () => {
  const world = arenaWorld(13, 90, 20);
  // the hostile's room is the first 30 m; the rest of the hall is outside it
  world.layout.rooms[0].maxX = 30;
  const dummy = spawnDummy(world, { x: 8, z: 10 });
  const f = world.spawnEnemy('mob.ember.thrall', { x: 4, z: 10 });
  run(world, 1);
  let resetDist = -1;
  run(world, 30, undefined, () => {
    dummy.intent.move = { x: 1, z: 0 };
    if (resetDist < 0 && !f.inCombat) resetDist = vdist(f.pos, f.homePos);
  });
  assert.ok(resetDist > 44 && resetDist < 48, 'reset at ' + resetDist.toFixed(1) + ' m');
  assert.ok(vdist(f.pos, f.homePos) < 2.5, 'returned home');
});

test('leash: inside its own room a hostile is never reset by distance, however wide the room', () => {
  // one 88 m room: the leash distance (45 m) is shorter than the room, as in the open courts of Moonwake Citadel
  const world = arenaWorld(13, 90, 20);
  const dummy = spawnDummy(world, { x: 8, z: 10 });
  const f = world.spawnEnemy('mob.ember.thrall', { x: 4, z: 10 });
  run(world, 1);
  let resets = 0;
  let far = 0;
  run(world, 30, undefined, () => {
    dummy.intent.move = { x: 1, z: 0 };
    if (!f.inCombat) resets++;
    far = Math.max(far, vdist(f.pos, f.homePos));
  });
  assert.equal(resets, 0, 'never left combat');
  assert.ok(far > 60, 'followed ' + far.toFixed(1) + ' m from home');
  assert.ok(f.hp > 0 && f.inCombat);
});

test('proximity aggro needs range and line of sight; unalerted hostiles stay home', () => {
  // wall between the two halves; the dummy stands behind it within aggro range
  const world = arenaWorld(14, 40, 30, { walls: [{ c0: 20, r0: 0, c1: 20, r1: 26 }] });
  const dummy = spawnDummy(world, { x: 16, z: 15 });
  const f = world.spawnEnemy('mob.tide.husk', { x: 24, z: 15 });
  run(world, 5);
  assert.equal(f.inCombat, false, 'no LOS through the wall');
  assert.ok(vdist(f.pos, f.homePos) < 3, 'idles near home');
  world.teleport(dummy, { x: 30, z: 20 });
  run(world, 1);
  assert.equal(f.inCombat, true, 'aggroed once visible');
});

test('Entity.custom.aggression speeds up attack cadence', () => {
  const count = (aggr: number): number => {
    const world = arenaWorld(15);
    spawnDummy(world, { x: 22, z: 22 });
    const f = world.spawnEnemy('mob.ember.thrall', { x: 22, z: 25 });
    f.custom.aggression = aggr;
    const log = run(world, 20);
    return log.events.filter((ev) => ev.type === 'abilityStart' && ev.id === f.id).length;
  };
  const calm = count(1);
  const fierce = count(2.5);
  assert.ok(fierce > calm, 'aggression 2.5: ' + fierce + ' attacks vs ' + calm);
});

interface PackOutcome {
  seconds: number;
  alive: number;
  deaths: number;
  telegraphed: number;
  telegraphHits: number;
  interrupts: number;
  combos: number;
}

function partyVsPack(seed: number, ids: string[], hpMult: number): PackOutcome {
  const world = arenaWorld(seed, 50, 50);
  const party = [
    spawnCompanion(world, 'tank', { x: 25, z: 12 }),
    spawnCompanion(world, 'dps', { x: 23, z: 11 }),
    spawnCompanion(world, 'healer', { x: 25, z: 9 }),
  ];
  const foes = ids.map((id, i) => world.spawnEnemy(id, { x: 20 + (i % 3) * 4, z: 30 + Math.floor(i / 3) * 3 }, { packId: 1, hpMult }));
  world.alertPack(foes[0], party[0].id);
  const log = run(world, 120, () => foes.every((f) => !f.alive));
  assert.ok(allFinite(world));
  let telegraphed = 0;
  let telegraphHits = 0;
  for (const ev of log.events) {
    if (ev.type === 'abilityStart' && ev.telegraph && foes.some((f) => f.id === ev.id)) telegraphed++;
    if (ev.type === 'damage' && ev.abilityId?.startsWith('e.') && party.some((p) => p.id === ev.targetId)) {
      const def = getAbility(ev.abilityId);
      if (!def.tags?.includes('basic') && def.telegraph !== 'none' && !def.channel) telegraphHits++;
    }
  }
  return {
    seconds: log.seconds,
    alive: foes.filter((f) => f.alive).length,
    deaths: log.events.filter((ev) => ev.type === 'death' && ev.team === 'party').length,
    telegraphed,
    telegraphHits,
    interrupts: log.events.filter((ev) => ev.type === 'interrupted').length,
    combos: log.events.filter((ev) => ev.type === 'combo').length,
  };
}

const EMBER_PACK = ['mob.ember.thrall', 'mob.ember.thrall', 'mob.ember.slinger', 'mob.ember.acolyte', 'mob.ember.hound', 'mob.ember.crusher'];
const TIDE_PACK = ['mob.tide.husk', 'mob.tide.husk', 'mob.tide.spitter', 'mob.tide.chanter', 'mob.tide.leech', 'mob.tide.sentinel'];

for (const [name, pack] of [
  ['ember', EMBER_PACK],
  ['tide', TIDE_PACK],
] as const) {
  test('three companions kill a mixed ' + name + ' pack of 6 (hp x3) while avoiding telegraphs', () => {
    for (const seed of [21, 22]) {
      const r = partyVsPack(seed, [...pack], 3);
      const msg = name + ' seed ' + seed + ': ' + JSON.stringify(r);
      assert.equal(r.alive, 0, msg);
      assert.equal(r.deaths, 0, msg);
      assert.ok(r.telegraphed >= 8, msg);
      assert.ok(r.telegraphHits <= Math.max(2, r.telegraphed * 0.15), 'stood in telegraphs too often: ' + msg);
      assert.ok(r.combos > 0, 'primer/detonator loop used: ' + msg);
    }
  });
}

test('companions follow the player out of combat and regroup by teleport when far away', () => {
  const world = arenaWorld(31, 120, 30);
  const spec = meta.buildMemberSpec(newProfile(), 'dps', { isPlayer: true });
  const player = world.spawnPartyMember(spec, { x: 10, z: 15 }, Math.PI / 2);
  const tank = spawnCompanion(world, 'tank', { x: 8, z: 14 });
  const healer = spawnCompanion(world, 'healer', { x: 8, z: 16 });
  run(world, 6, undefined, () => {
    player.intent.move = { x: 1, z: 0 };
    player.intent.aimYaw = Math.PI / 2;
  });
  assert.ok(vdist(tank.pos, player.pos) < 6 && vdist(healer.pos, player.pos) < 7, 'kept up while walking');
  world.teleport(player, { x: 110, z: 15 });
  run(world, 0.5);
  assert.ok(vdist(tank.pos, player.pos) < 6 && vdist(healer.pos, player.pos) < 6, 'teleported to the player');
});

test('companions never pull an idle pack on their own', () => {
  const world = arenaWorld(32, 60, 30);
  const player = world.spawnPartyMember(meta.buildMemberSpec(newProfile(), 'healer', { isPlayer: true }), { x: 8, z: 15 }, Math.PI / 2);
  spawnCompanion(world, 'tank', { x: 6, z: 14 });
  spawnCompanion(world, 'dps', { x: 6, z: 16 });
  const pack = [world.spawnEnemy('mob.tide.husk', { x: 40, z: 15 }, { packId: 9 }), world.spawnEnemy('mob.tide.husk', { x: 42, z: 15 }, { packId: 9 })];
  run(world, 8, undefined, () => {
    player.intent.move = { x: 0, z: 0 };
  });
  assert.ok(pack.every((h) => !h.inCombat), 'pack untouched');
});

test('autoplay (solo dps) walks to the objective, engages what it meets and clears it', () => {
  const world = arenaWorld(41, 70, 30);
  const objective = { x: 62, z: 15 };
  const fakeRun = { objectivePos: objective, checkpoint: { x: 5, z: 15 } } as unknown as RunState;
  const spec = meta.buildMemberSpec(newProfile(), 'dps', { isPlayer: true });
  const p = world.spawnPartyMember(spec, { x: 5, z: 15 }, Math.PI / 2);
  p.brain = createAutoplayBrain('dps', () => fakeRun);
  const pack = [
    world.spawnEnemy('mob.ember.thrall', { x: 33, z: 14 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
    world.spawnEnemy('mob.ember.slinger', { x: 36, z: 17 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
    world.spawnEnemy('mob.ember.hound', { x: 35, z: 12 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
  ];
  const log = run(world, 60, () => pack.every((h) => !h.alive) && vdist(p.pos, objective) < 2);
  assert.ok(pack.every((h) => !h.alive), 'pack cleared');
  assert.ok(vdist(p.pos, objective) < 2, 'reached the objective');
  assert.ok(!log.events.some((ev) => ev.type === 'death' && ev.id === p.id), 'survived');
});

test('autoplay explores toward living hostiles when there is no objective', () => {
  const world = arenaWorld(42, 60, 30, { walls: [{ c0: 30, r0: 0, c1: 30, r1: 22 }] });
  const p = world.spawnPartyMember(meta.buildMemberSpec(newProfile(), 'tank', { isPlayer: true }), { x: 5, z: 5 }, 0);
  p.brain = createAutoplayBrain('tank', () => null);
  const h = world.spawnEnemy('mob.tide.leech', { x: 50, z: 5 });
  run(world, 40, () => !h.alive);
  assert.equal(h.alive, false, 'found and killed the hostile behind the wall');
});
