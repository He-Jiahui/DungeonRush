import test from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { arena, member, ofType } from './helpers';
import { AFFIX_DEFS, createAffixRuntime } from '../../src/run/affixes';
import { getEnemy } from '../../src/core/registry';
installContent();
const id = 'mob.range.quintain';
test('Quintain ignores spawn scaling and run modifiers; player debuffs remain effective', () => {
  const { world } = arena(),
    p = member(world, 'dps', [], 10, 10);
  const t = world.spawnEnemy(
    id,
    { x: 12, z: 12 },
    { hpMult: 45, dmgMult: 3, extraMods: [{ stat: 'armor', add: 0.3 }], statuses: ['st.staggered'], inCombat: true },
  );
  assert.equal(t.stats.maxHp, 1e9);
  assert.equal(getEnemy(id).name, 'Practice Quintain');
  assert.equal(t.statuses.length, 0);
  const rt = createAffixRuntime(
    AFFIX_DEFS.map((a) => a.id),
    { world, live: () => true, dmgMult: () => 1 },
  );
  rt.onHostileSpawn(t);
  t.hp = t.stats.maxHp * 0.2;
  const mob = world.spawnEnemy('mob.ember.thrall', t.pos);
  rt.onHostileDeath(mob, mob.pos);
  rt.update(0.5);
  assert.equal(t.statuses.length, 0);
  assert.equal(world.dealDamage(p.id, t, 100), 85);
  world.applyStatus(t, 'st.sundered', { srcId: p.id });
  assert.equal(world.dealDamage(p.id, t, 100), 100);
  world.applyStatus(t, 'st.bared', { srcId: p.id });
  assert.equal(world.dealDamage(p.id, t, 100), 120);
});
test('shield givers get pre-Guard credit in expiry order; only the remainder sees armor then taken', () => {
  const { world, events } = arena(),
    a = member(world, 'healer', [], 10, 10),
    b = member(world, 'tank', [], 11, 10);
  b.stats.armor = 0.2;
  b.stats.damageTakenMult = 0.5;
  world.addShield(b, 50, 8, b.id);
  world.addShield(b, 100, 4, a.id);
  assert.equal(world.dealDamage(null, b, 80), 0);
  assert.equal(a.meters.healingDone, 80);
  assert.equal(b.meters.healingDone, 0);
  assert.equal(world.dealDamage(null, b, 170), 40);
  assert.equal(ofType(events, 'damage').at(-1)?.absorbed, 70);
  assert.equal(a.meters.healingDone, 100);
  assert.equal(b.meters.healingDone, 50);
  assert.equal(world.dealDamage(null, b, 100, { ignoreArmor: true }), 50);
});
test('Aegis breaks at exactly its pre-Guard capacity on an armored elite', () => {
  const { world } = arena(),
    elite = world.spawnEnemy('mob.ember.crusher', { x: 10, z: 10 });
  assert.ok(elite.stats.armor > 0);
  const rt = createAffixRuntime(['affix.aegis'], { world, live: () => true, dmgMult: () => 1 });
  rt.onHostileSpawn(elite);
  const ward = elite.shield;
  world.dealDamage(null, elite, ward - 1);
  assert.equal(elite.shield, 1);
  world.dealDamage(null, elite, 1);
  assert.equal(elite.shield, 0);
  rt.update(0.1);
  assert.ok(elite.bared);
});
