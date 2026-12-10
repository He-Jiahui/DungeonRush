/**
 * Affixes: deterministic selection by (dungeon, depth), registration, original naming, and each modifier's effect
 * observed in a small scenario on the real simulation.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allAffixes, getStatus } from '../../src/core/registry';
import { SIM_DT } from '../../src/core/types';
import type { Entity, IWorld, Vec2 } from '../../src/core/types';
import { createWorld } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { affixesFor } from '../../src/run';
import { AFFIX_DEFS, affixCount, createAffixRuntime, type AffixRuntime } from '../../src/run/affixes';
import { pressureShare } from '../../src/bosses/arena';
import { installTestContent } from './helpers';

installTestContent();

const BANNED = [
  'fortified', 'tyrannical', 'bolstering', 'raging', 'sanguine', 'bursting', 'volcanic', 'quaking', 'explosive', 'necrotic',
  'grievous', 'teeming', 'storming', 'spiteful', 'entangling', 'afflicted', 'incorporeal', 'mythic', 'keystone', 'nephalem', 'rift',
];

test('registerRunContent registered six original affixes and their statuses', () => {
  assert.equal(AFFIX_DEFS.length, 6);
  assert.deepEqual(allAffixes().map((a) => a.id).sort(), AFFIX_DEFS.map((a) => a.id).sort());
  for (const a of AFFIX_DEFS) {
    assert.ok(a.id.startsWith('affix.'));
    for (const word of BANNED) assert.ok(!(a.name + ' ' + a.description).toLowerCase().includes(word), a.name + ' uses ' + word);
    assert.ok(a.description.length > 30);
  }
  for (const id of ['st.affix.kinship', 'st.affix.cornered', 'st.affix.aegis', 'st.affix.gnaw']) assert.equal(getStatus(id).id, id);
});

test('affixesFor: 0/1/2/3 affixes at depth <3 / ≥3 / ≥6 / ≥10, no duplicates, minDepth respected, deterministic', () => {
  for (const id of ['dg.emberfall', 'dg.reliquary', 'dg.moonwake']) {
    for (let depth = 1; depth <= 50; depth++) {
      const a = affixesFor(id, depth);
      const b = affixesFor(id, depth);
      assert.deepEqual(a.map((x) => x.id), b.map((x) => x.id));
      assert.equal(a.length, affixCount(depth));
      assert.equal(a.length, depth >= 50 ? 6 : depth >= 35 ? 5 : depth >= 20 ? 4 : depth >= 10 ? 3 : depth >= 6 ? 2 : depth >= 3 ? 1 : 0);
      assert.equal(new Set(a.map((x) => x.id)).size, a.length);
      for (const x of a) assert.ok(x.minDepth <= depth);
    }
  }
  const variety = new Set<string>();
  for (let depth = 3; depth <= 40; depth++) for (const a of affixesFor('dg.emberfall', depth)) variety.add(a.id);
  assert.equal(variety.size, 6, 'every affix shows up somewhere');
});

interface Scene {
  world: IWorld;
  hero: Entity;
  runtime: AffixRuntime;
  step(seconds: number): void;
  foe(at: Vec2, tier?: 'normal' | 'elite' | 'minion'): Entity;
}

function scene(ids: string[], dmgMult = 1): Scene {
  const world = createWorld({ layout: makeTestLayout(30, 30), seed: 3 });
  const hero = world.spawnPartyMember(makeTestMemberSpec('healer', { isPlayer: true }), { x: 15, z: 15 });
  const runtime = createAffixRuntime(ids, { world, dmgMult: () => dmgMult, live: () => true });
  world.onEvent((ev) => {
    if (ev.type === 'damage' && runtime.wantsDamage) runtime.onDamage(ev);
  });
  const ids2tier = { normal: 'mob.ember.thrall', elite: 'mob.ember.crusher', minion: 'mob.ember.hound' } as const;
  return {
    world,
    hero,
    runtime,
    step(seconds) {
      for (let i = 0; i < Math.round(seconds / SIM_DT); i++) {
        runtime.update(SIM_DT);
        world.step(SIM_DT);
        world.drainEvents();
      }
    },
    foe(at, tier = 'normal') {
      const e = world.spawnEnemy(ids2tier[tier], at, { packId: 1 });
      runtime.onHostileSpawn(e);
      return e;
    },
  };
}

test('Last Gasp: a dying foe leaves an honest 1.6 s telegraph that hits only those still inside', () => {
  const s = scene(['affix.lastgasp']);
  const foe = s.foe({ x: 16, z: 15 });
  const bystander = s.world.spawnPartyMember(makeTestMemberSpec('dps'), { x: 22, z: 15 });
  s.world.kill(foe, s.hero.id);
  s.runtime.onHostileDeath(foe, foe.pos);
  assert.equal(s.world.zones.length, 1);
  const z = s.world.zones[0];
  assert.equal(z.delay, 1.6);
  assert.equal(z.shape.radius, 3);
  const hp = s.hero.hp;
  s.step(1.0);
  assert.equal(s.hero.hp, hp, 'no damage before the ring closes');
  s.step(0.8);
  assert.ok(s.hero.hp < hp, 'standing on the body hurts');
  assert.equal(bystander.hp, bystander.stats.maxHp, 'stepping away is the answer');
  const minion = s.foe({ x: 10, z: 10 }, 'minion');
  s.world.kill(minion, null);
  s.runtime.onHostileDeath(minion, minion.pos);
  assert.equal(s.world.zones.length, 0, 'minions do not burst');
});

test('Groundswell: in combat, a ring opens under each hero 8 s in and every 20 s; sidestepping avoids it', () => {
  const s = scene(['affix.groundswell']);
  const foe = s.foe({ x: 5, z: 5 });
  s.world.alertPack(foe, s.hero.id);
  s.step(7.9);
  assert.equal(s.world.zones.length, 0);
  s.step(0.2);
  assert.equal(s.world.zones.length, 1);
  assert.equal(s.world.zones[0].delay, 1.8);
  assert.ok(Math.hypot(s.world.zones[0].shape.pos.x - s.hero.pos.x, s.world.zones[0].shape.pos.z - s.hero.pos.z) < 0.01);
  s.world.teleport(s.hero, { x: 22, z: 22 });
  const hp = s.hero.hp;
  s.step(2);
  assert.equal(s.hero.hp, hp, 'moved out of the ring');
  s.step(18);
  assert.equal(s.world.zones.length, 1, 'next eruption 20 s later');
  s.step(2);
  assert.ok(s.hero.hp < hp, 'standing still gets hit');
});

test('Blood Kinship: a death empowers allies within 10 m only', () => {
  const s = scene(['affix.kinship']);
  const dying = s.foe({ x: 10, z: 10 });
  const near = s.foe({ x: 14, z: 10 });
  const far = s.foe({ x: 25, z: 25 });
  s.world.kill(dying, null);
  s.runtime.onHostileDeath(dying, dying.pos);
  assert.equal(s.world.getStatus(near, 'st.affix.kinship')?.stacks, 1);
  assert.ok(Math.abs(near.stats.damageDealtMult - 1.1) < 1e-9);
  assert.equal(s.world.hasStatus(far, 'st.affix.kinship'), false);
});

test('Gnawing Wounds: hostile hits stack a bleed that ticks until the victim is healed back above 80%', () => {
  const s = scene(['affix.gnaw']);
  const foe = s.foe({ x: 16, z: 15 });
  s.world.dealDamage(foe.id, s.hero, 200);
  s.world.dealDamage(foe.id, s.hero, 200);
  assert.equal(s.world.getStatus(s.hero, 'st.affix.gnaw')?.stacks, 2);
  const hp = s.hero.hp;
  s.step(1.05);
  // sized for a full party with a healer: a lone hero bleeds pressureShare (60%) as hard
  const expected = 8 * pressureShare(s.world);
  assert.ok(Math.abs(hp - s.hero.hp - expected) <= 0.5, 'two stacks × 4 per second × party share: ' + (hp - s.hero.hp) + ' vs ' + expected);
  s.hero.hp = s.hero.stats.maxHp * 0.75;
  s.step(1.05);
  assert.ok(s.world.hasStatus(s.hero, 'st.affix.gnaw'), 'still bleeding at 75%');
  s.hero.hp = s.hero.stats.maxHp * 0.85;
  s.step(1.05);
  assert.equal(s.world.hasStatus(s.hero, 'st.affix.gnaw'), false, 'healed above 80% clears it');
});

test('Cornered: foes in combat below 25% hp frenzy; bosses and healthy foes do not', () => {
  const s = scene(['affix.cornered']);
  const hurt = s.foe({ x: 8, z: 8 });
  const healthy = s.foe({ x: 22, z: 22 });
  s.world.alertPack(hurt, s.hero.id);
  hurt.hp = hurt.stats.maxHp * 0.28;
  s.step(0.3);
  assert.equal(s.world.hasStatus(hurt, 'st.affix.cornered'), false, 'not yet at 28%');
  hurt.hp = hurt.stats.maxHp * 0.2;
  s.step(0.3);
  assert.ok(s.world.hasStatus(hurt, 'st.affix.cornered'));
  assert.ok(Math.abs(hurt.stats.damageDealtMult - 1.3) < 1e-9);
  assert.equal(s.world.hasStatus(healthy, 'st.affix.cornered'), false);
});

test('Aegis-Bound: elites spawn warded for 30% hp; breaking the ward staggers them; resets re-ward', () => {
  const s = scene(['affix.aegis']);
  const elite = s.foe({ x: 10, z: 10 }, 'elite');
  const normal = s.foe({ x: 20, z: 20 });
  assert.ok(Math.abs(elite.shield - elite.stats.maxHp * 0.3) < 1e-6);
  assert.ok(s.world.hasStatus(elite, 'st.affix.aegis'));
  assert.equal(normal.shield, 0);
  s.world.dealDamage(s.hero.id, elite, elite.stats.maxHp * 0.5, { raw: true, ignoreArmor: true });
  s.step(0.05);
  assert.equal(elite.shield, 0);
  assert.ok(s.world.hasStatus(elite, 'st.staggered'), 'ward break staggers');
  assert.ok(elite.bared, 'ward break leaves the elite Bared');
  assert.equal(s.world.getStatus(elite, 'st.bared')?.duration, 4);
  assert.equal(s.world.hasStatus(elite, 'st.affix.aegis'), false);
  s.world.resetHostile(elite, true);
  s.runtime.onHostileReset(elite);
  assert.ok(elite.shield > 0 && s.world.hasStatus(elite, 'st.affix.aegis'));
});
