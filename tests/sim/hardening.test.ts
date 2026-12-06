import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import type { ZoneEffect } from '../../src/core/types';
import { registerSimContent, ST_STAGGERED } from '../../src/sim';
import { registerTestDummy } from '../../src/sim/testing';
import { arena, dummy, member, ofType, resetContent, run, status } from './helpers';

beforeEach(resetContent);

const BURN: ZoneEffect = {
  type: 'zone', at: 'self', shape: { kind: 'circle', radius: 2 }, delay: 1, duration: 3, interval: 0.5,
  onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { base: 25 }, canCrit: false }],
};

test('removeZone takes a zone out before it arms and emits zoneEnd once', () => {
  const { world, events } = arena(20, 20);
  const owner = dummy(world, 4, 4);
  const victim = member(world, 'dps', [], 10, 10);
  const zone = world.spawnZone({ ownerId: owner.id, team: 'hostile', pos: { x: 10, z: 10 }, def: BURN });
  assert.equal(world.removeZone(zone.id), true);
  assert.equal(world.zones.length, 0);
  assert.equal(world.removeZone(zone.id), false, 'a removed zone cannot be removed again');
  run(world, 2);
  assert.equal(ofType(events, 'zoneEnd').filter((e) => e.id === zone.id).length, 1);
  assert.equal(ofType(events, 'zoneArmed').length, 0);
  assert.equal(victim.hp, victim.stats.maxHp, 'a removed zone never ticks');
});

test('removeZone on an armed zone stops its ticks', () => {
  const { world, events } = arena(20, 20);
  const owner = dummy(world, 4, 4);
  const victim = member(world, 'dps', [], 10, 10);
  const zone = world.spawnZone({ ownerId: owner.id, team: 'hostile', pos: { x: 10, z: 10 }, def: BURN });
  run(world, 1.6);
  const hpAfterTicks = victim.hp;
  assert.ok(hpAfterTicks < victim.stats.maxHp, 'zone ticked while armed');
  assert.ok(world.removeZone(zone.id));
  run(world, 2);
  assert.equal(victim.hp, hpAfterTicks);
  assert.equal(ofType(events, 'zoneEnd').length, 1);
  assert.equal(world.removeZone(12345), false, 'unknown ids report false');
});

test('bosses and mini-bosses ignore party stuns, roots and silences; trash does not', () => {
  const { world } = arena(30, 30);
  registerTestDummy('mob.test.boss', { tier: 'boss', stats: { maxHp: 50000, power: 10, poise: 100 } });
  registerTestDummy('mob.test.mini', { tier: 'miniboss', stats: { maxHp: 20000, power: 10, poise: 100 } });
  status({ id: 'st.test.stun', stun: true });
  status({ id: 'st.test.root', root: true });
  status({ id: 'st.test.silence', silence: true });
  const hero = member(world, 'tank', [], 5, 5);
  const boss = world.spawnEnemy('mob.test.boss', { x: 15, z: 15 });
  const mini = world.spawnEnemy('mob.test.mini', { x: 20, z: 10 });
  const trash = dummy(world, 10, 20);
  for (const cc of ['st.test.stun', 'st.test.root', 'st.test.silence']) {
    assert.equal(world.applyStatus(boss, cc, { srcId: hero.id }), null, 'boss ignores ' + cc);
    assert.equal(world.applyStatus(mini, cc, { srcId: hero.id }), null, 'mini-boss ignores ' + cc);
    assert.ok(world.applyStatus(trash, cc, { srcId: hero.id }), 'trash takes ' + cc);
  }
  assert.ok(!boss.stunned && !boss.rooted && !boss.silenced);
  assert.ok(trash.stunned && trash.rooted && trash.silenced);
  // the break window still works: filling the poise bar staggers the boss
  world.dealDamage(hero.id, boss, 10, { stagger: 200 });
  assert.ok(world.hasStatus(boss, ST_STAGGERED) && boss.stunned, 'stagger still lands on a boss');
  // hostile and environmental sources are not party crowd control
  assert.ok(world.applyStatus(mini, 'st.test.root', { srcId: null }), 'scripted roots on a mini-boss still apply');
});

test('registerSimContent is safe to call twice', () => {
  assert.doesNotThrow(() => registerSimContent());
  assert.doesNotThrow(() => registerSimContent());
});
