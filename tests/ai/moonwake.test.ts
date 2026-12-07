/**
 * The Moonwake Citadel trash roster: data integrity against the founding tiers, and one scenario per job
 * (flanking pair, charging elite with a punish window, interruptible canticle, smoke-dropping novice, standing-off
 * bowman, hooking halberd), then a mixed pack against three companions like the founding packs.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAbility, getBrainFactory, getEnemy, hasAbility, hasBrain, hasStatusDef } from '../../src/core/registry';
import { vdist, wrapAngle } from '../../src/core/math';
import type { EffectDef, Entity, SimEvent } from '../../src/core/types';
import { ENEMY_DEFS } from '../../src/ai/roster';
import { MOON_ENEMY_DEFS } from '../../src/ai/rosterMoonwake';
import { allFinite, arenaWorld, installAll, run, spawnCompanion, spawnDummy } from './harness';

const EXPECTED: [id: string, tier: string, forces: number][] = [
  ['mob.moon.vigilant', 'normal', 2],
  ['mob.moon.bowman', 'normal', 2],
  ['mob.moon.cantor', 'normal', 3],
  ['mob.moon.stalker', 'minion', 1],
  ['mob.moon.censer', 'minion', 1],
  ['mob.moon.templar', 'elite', 6],
];

function statusIds(effects: readonly EffectDef[] | undefined, out: string[] = []): string[] {
  for (const e of effects ?? []) {
    if (e.type === 'status') out.push(e.status);
    if (e.type === 'damage') statusIds(e.onHit, out);
    if (e.type === 'projectile') { statusIds(e.onHit, out); statusIds(e.onExpire, out); }
    if (e.type === 'zone') statusIds(e.onTick, out);
    if (e.type === 'dash') statusIds(e.onArrive, out);
  }
  return out;
}

test('the six Moonwake defenders are registered with the fixed ids, tiers and forces', () => {
  installAll();
  assert.deepEqual(MOON_ENEMY_DEFS.map((d) => [d.id, d.tier, d.forces]), EXPECTED);
  const founding = new Set(ENEMY_DEFS.map((d) => d.name));
  for (const d of MOON_ENEMY_DEFS) {
    const reg = getEnemy(d.id);
    assert.equal(reg.name, d.name);
    assert.ok(!founding.has(d.name), d.name + ' has its own name');
    assert.ok(hasBrain(d.brain), d.id + ' brain ' + d.brain);
    assert.doesNotThrow(() => getBrainFactory(d.brain));
    for (const a of d.abilities) {
      assert.ok(hasAbility(a), a + ' registered');
      const def = getAbility(a);
      assert.ok(def.vfx && def.description.length > 0, a + ' has presentation and a description');
      for (const s of statusIds([...def.effects, ...(def.channelEffects ?? [])])) assert.ok(hasStatusDef(s), a + ' references unregistered ' + s);
    }
    assert.ok(d.abilities.some((a) => getAbility(a).tags?.includes('basic')), d.id + ' has a basic attack');
    for (const k of ['leap', 'pool', 'signature', 'support'] as const) {
      const ref = d.brainParams?.[k];
      if (typeof ref === 'string') assert.ok(d.abilities.includes(ref), d.id + ' brain param ' + k + ' names its own ability');
    }
  }
});

test('Moonwake stats sit in the founding tier bands, so depth scaling and affixes apply unchanged', () => {
  installAll();
  for (const d of MOON_ENEMY_DEFS) {
    const peers = ENEMY_DEFS.filter((p) => p.tier === d.tier);
    const hp = new Set(peers.map((p) => p.stats.maxHp));
    assert.ok(hp.has(d.stats.maxHp), d.id + ' hp ' + d.stats.maxHp + ' matches its tier');
    const powers = peers.map((p) => p.stats.power);
    assert.ok(d.stats.power >= Math.min(...powers) && d.stats.power <= Math.max(...powers), d.id + ' power in band');
    const aggro = peers.map((p) => p.aggroRadius);
    assert.ok(d.aggroRadius >= Math.min(...aggro) && d.aggroRadius <= Math.max(...aggro) + 1, d.id + ' aggro radius in band');
    const poise = peers.map((p) => p.stats.poise ?? 0);
    assert.ok((d.stats.poise ?? 0) >= Math.min(...poise) && (d.stats.poise ?? 0) <= Math.max(...poise), d.id + ' poise in band');
    assert.equal(!!d.knockbackImmune, d.tier === 'elite', d.id + ' knockback immunity follows the tier');
  }
});

const firstStart = (log: { events: SimEvent[] }, id: number, abilityId: string): Extract<SimEvent, { type: 'abilityStart' }> | undefined =>
  log.events.find((e): e is Extract<SimEvent, { type: 'abilityStart' }> => e.type === 'abilityStart' && e.id === id && e.abilityId === abilityId);

test('stalkers work round to the target\'s back from opposite sides before they cut', () => {
  const world = arenaWorld(51, 50, 50);
  // a brainless dummy keeps facing +z, so "behind" is fixed at -z
  const dummy = spawnDummy(world, { x: 25, z: 25 });
  const pair = [
    world.spawnEnemy('mob.moon.stalker', { x: 24, z: 36 }, { packId: 7 }),
    world.spawnEnemy('mob.moon.stalker', { x: 26, z: 36 }, { packId: 7 }),
  ];
  const cuts: { id: number; off: number; side: number }[] = [];
  run(world, 20, undefined, () => {
    for (const s of pair) {
      const a = s.action;
      if (!a || a.abilityId !== 'e.stalker.cut' || a.phase !== 'windup' || a.t > 0) continue;
      const bearing = Math.atan2(s.pos.x - dummy.pos.x, s.pos.z - dummy.pos.z);
      cuts.push({ id: s.id, off: Math.abs(wrapAngle(bearing - dummy.yaw)), side: Math.sign(s.pos.x - dummy.pos.x) });
    }
  });
  assert.ok(allFinite(world));
  assert.ok(cuts.length >= 6, 'the pair kept attacking (' + cuts.length + ' cuts)');
  const behind = cuts.filter((c) => c.off >= 1.7).length;
  assert.ok(behind / cuts.length >= 0.8, 'most cuts land from behind: ' + behind + '/' + cuts.length);
  const sides = pair.map((s) => {
    const mine = cuts.filter((c) => c.id === s.id);
    return Math.sign(mine.reduce((n, c) => n + c.side, 0));
  });
  assert.ok(sides[0] !== 0 && sides[0] === -sides[1], 'the pair split to opposite flanks: ' + sides.join(','));
});

test('the templar charges down a telegraphed lane and is left winded and exposed', () => {
  const world = arenaWorld(52, 50, 50);
  const dummy = spawnDummy(world, { x: 25, z: 20 });
  const templar = world.spawnEnemy('mob.moon.templar', { x: 25, z: 30 });
  const log = run(world, 15, () => templar.custom.aiState === 'never');
  const start = firstStart(log, templar.id, 'e.templar.charge');
  assert.ok(start, 'charged from range');
  assert.ok(start.telegraph && start.telegraph.kind === 'line' && start.telegraph.length === 10, 'a 10 m lane is shown during the wind-up');
  const applied = log.events.find((e) => e.type === 'statusApplied' && e.id === templar.id && e.statusId === 'st.e.winded');
  assert.ok(applied, 'winded after the charge');
  // the window is real: the same blow lands 30% harder while it lasts
  const w2 = arenaWorld(52, 50, 50);
  const t2 = w2.spawnEnemy('mob.moon.templar', { x: 25, z: 30 });
  const src = spawnDummy(w2, { x: 10, z: 10 });
  const before = w2.dealDamage(src.id, t2, 100, { raw: true });
  w2.applyStatus(t2, 'st.e.winded', { srcId: t2.id });
  const after = w2.dealDamage(src.id, t2, 100, { raw: true });
  assert.ok(Math.abs(after / before - 1.3) < 1e-6, 'winded: ' + before.toFixed(1) + ' -> ' + after.toFixed(1));
  assert.ok(dummy.hp < dummy.stats.maxHp, 'the dummy was hit');
});

test('the cantor\'s canticle mends and hallows its allies unless it is interrupted', () => {
  const world = arenaWorld(53, 50, 50);
  const dummy = spawnDummy(world, { x: 25, z: 20 });
  const cantor = world.spawnEnemy('mob.moon.cantor', { x: 25, z: 30 }, { packId: 4 });
  const guard = world.spawnEnemy('mob.moon.vigilant', { x: 27, z: 31 }, { packId: 4 });
  guard.hp = guard.stats.maxHp * 0.5;
  const isCanticle = (): boolean => cantor.action?.abilityId === 'e.cantor.canticle' && cantor.action.phase === 'windup';
  run(world, 25, isCanticle);
  assert.ok(isCanticle(), 'the canticle started');
  assert.equal(world.interrupt(cantor, { byId: dummy.id }), true, 'interruptible');
  run(world, 0.5);
  assert.ok(!world.hasStatus(guard, 'st.e.hallowed'), 'no blessing when interrupted');
  const hpBefore = guard.hp;
  const done = run(world, 30, () => world.hasStatus(guard, 'st.e.hallowed'));
  assert.ok(world.hasStatus(guard, 'st.e.hallowed'), 'a completed canticle hallows the guard');
  assert.ok(done.events.some((e) => e.type === 'heal' && e.targetId === guard.id && e.amount > 0) || guard.hp > hpBefore, 'and mends it');
});

test('thurible novices ring the fight with smoke instead of standing in it', () => {
  const world = arenaWorld(54, 50, 50);
  const dummy = spawnDummy(world, { x: 25, z: 25 });
  const novice = world.spawnEnemy('mob.moon.censer', { x: 25, z: 34 });
  const drops: number[] = [];
  const seen = new Set<number>();
  run(world, 30, undefined, () => {
    for (const z of world.zones) {
      if (z.ownerId !== novice.id || seen.has(z.id)) continue;
      seen.add(z.id);
      drops.push(vdist(z.shape.pos, dummy.pos));
    }
  });
  assert.ok(drops.length >= 3, 'dropped smoke repeatedly (' + drops.length + ')');
  for (const d of drops) assert.ok(d > 2.5 && d < 9, 'smoke dropped ' + d.toFixed(1) + ' m from the target');
});

test('bowmen stand off at long range and the volley marks the ground before it lands', () => {
  const world = arenaWorld(55, 50, 50);
  const dummy = spawnDummy(world, { x: 25, z: 25 });
  const bow = world.spawnEnemy('mob.moon.bowman', { x: 25, z: 37 });
  const dists: number[] = [];
  let volleyWarning = -1;
  const log = run(world, 30, undefined, () => {
    if (world.time > 4) dists.push(vdist(bow.pos, dummy.pos));
    for (const z of world.zones) if (z.abilityId === 'e.bowman.volley' && z.ownerId === bow.id) volleyWarning = Math.max(volleyWarning, z.delay);
  });
  dists.sort((a, b) => a - b);
  const median = dists[Math.floor(dists.length / 2)];
  assert.ok(median >= 7.5 && median <= 16, 'median stand-off ' + median.toFixed(1) + ' m');
  const fired = log.events.some((e) => e.type === 'abilityRelease' && e.id === bow.id && e.abilityId === 'e.bowman.volley');
  assert.ok(fired, 'volley loosed');
  assert.ok(volleyWarning >= 1.2, 'the volley lands through a ground mark shown for ' + volleyWarning + ' s');
});

test('the vigilant\'s hook drags a loiterer at polearm range back into the melee', () => {
  const world = arenaWorld(56, 50, 50);
  const dummy = spawnDummy(world, { x: 25, z: 25 });
  const guard = world.spawnEnemy('mob.moon.vigilant', { x: 25, z: 30.5 });
  let pulledFrom = -1;
  let pulledTo = -1;
  let releasedAt = -1;
  let heldAt = { x: 0, z: 0 };
  run(world, 25, () => pulledTo >= 0, () => {
    const a = guard.action;
    if (a && a.abilityId === 'e.vigilant.hook' && a.phase === 'windup') {
      // hold the dummy in the lane at the far end of the hook, as a ranged player would stand
      const yaw = a.yaw;
      world.teleport(dummy, { x: guard.pos.x + Math.sin(yaw) * 5.5, z: guard.pos.z + Math.cos(yaw) * 5.5 });
      pulledFrom = vdist(dummy.pos, guard.pos);
      heldAt = { x: dummy.pos.x, z: dummy.pos.z };
    } else if (pulledFrom >= 0 && releasedAt < 0) {
      releasedAt = world.time;
    } else if (releasedAt >= 0 && world.time - releasedAt > 0.7) {
      // the drag plays out as a short slide
      pulledTo = vdist(dummy.pos, guard.pos);
    }
  });
  assert.ok(pulledFrom > 0, 'the hook was thrown');
  // the brainless dummy never walks: any travel is the drag
  const moved = vdist(dummy.pos, heldAt);
  assert.ok(moved > 1.5, 'dragged ' + moved.toFixed(1) + ' m');
  assert.ok(pulledTo < pulledFrom - 1.5, 'from ' + pulledFrom.toFixed(1) + ' to ' + pulledTo.toFixed(1) + ' m of the guard');
});

test('three companions kill a mixed Moonwake pack of 6 (hp x3) while avoiding telegraphs', () => {
  const PACK = ['mob.moon.vigilant', 'mob.moon.vigilant', 'mob.moon.bowman', 'mob.moon.cantor', 'mob.moon.stalker', 'mob.moon.templar'];
  for (const seed of [21, 22]) {
    const world = arenaWorld(seed, 50, 50);
    const party = [
      spawnCompanion(world, 'tank', { x: 25, z: 12 }),
      spawnCompanion(world, 'dps', { x: 23, z: 11 }),
      spawnCompanion(world, 'healer', { x: 25, z: 9 }),
    ];
    const foes: Entity[] = PACK.map((id, i) => world.spawnEnemy(id, { x: 20 + (i % 3) * 4, z: 30 + Math.floor(i / 3) * 3 }, { packId: 1, hpMult: 3 }));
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
    const r = {
      seconds: log.seconds,
      alive: foes.filter((f) => f.alive).length,
      deaths: log.events.filter((ev) => ev.type === 'death' && ev.team === 'party').length,
      telegraphed,
      telegraphHits,
      interrupts: log.events.filter((ev) => ev.type === 'interrupted').length,
      combos: log.events.filter((ev) => ev.type === 'combo').length,
    };
    const msg = 'seed ' + seed + ': ' + JSON.stringify(r);
    console.log('  moon pack ' + msg);
    assert.equal(r.alive, 0, msg);
    assert.equal(r.deaths, 0, msg);
    assert.ok(r.telegraphed >= 8, msg);
    assert.ok(r.telegraphHits <= Math.max(2, r.telegraphed * 0.2), 'stood in telegraphs too often: ' + msg);
    assert.ok(r.combos > 0, 'primer/detonator loop used: ' + msg);
  }
});
