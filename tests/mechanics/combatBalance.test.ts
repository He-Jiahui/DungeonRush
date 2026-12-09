import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { getAbility } from '../../src/core/registry';
import { pressureHit } from '../../src/core/castResponse';
import { pressureTarget, tunePressure } from '../../src/mechanics/combatBalance';
import { AIM, DIRGE } from '../../src/mechanics/pressure';
import { World } from '../../src/sim/world';
import { makeTestLayout } from '../../src/sim/testing';

test('a mark and a complete three-pulse dirge keep separate depth budgets and leave shared definitions intact', () => {
  installContent();
  const world = new World(makeTestLayout(20, 20), 242);
  const original = getAbility(AIM);
  for (const depth of [1, 2, 3, 5, 6, 9, 10, 12]) {
    const e = world.spawnEnemy('mob.ember.crusher', { x: 7, z: 7 }, { abilities: [AIM, DIRGE] });
    tunePressure(e, depth, false);
    for (const id of [AIM, DIRGE]) {
      const def = e.abilities.find(a => a.def.id === id)!.def;
      const power = pressureHit(def)!.amount.power!;
      const total = (e.stats.power + (e.stats.magAtk ?? 0)) * power * (id === DIRGE ? 3 : 1);
      assert.ok(Math.abs(total - pressureTarget(depth, id === DIRGE)) < .001);
      assert.ok(total > pressureTarget(Math.max(1, depth - 1), id === DIRGE) - .001);
    }
    world.despawn(e.id);
  }
  assert.equal(pressureHit(original)?.amount.power, 2);
});
