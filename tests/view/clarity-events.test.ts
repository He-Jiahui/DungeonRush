import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerClassContent } from '../../src/data';
import { getAbility } from '../../src/core/registry';
import { FxSystem } from '../../src/view/fx';
import { LookCache } from '../../src/view/looks';
import { lifeFor, playerSignature } from '../../src/view/signatureLayer';
import { formPaths } from '../../src/view/signatureAtlas';
registerClassContent();
// Drive the production event/placement adapters headlessly. The stubs own only scene positions and the mesh sink.
test('ground aim remains independent of the selected target for a field and a delayed strike', () => {
  const actor = { id: 1, pos: { x: 0, z: 0 }, team: 'party', role: 'dps' },
    fx = Object.assign(Object.create(FxSystem.prototype), {
      d: { looks: new LookCache() },
      world: { getEntity: () => ({ pos: { x: 0, z: 8 } }) },
      ground: () => 0,
      playerId: 1,
    });
  for (const id of ['mage.rime', 'hawk.lc.skyfall']) {
    const stamp = fx.stamp(playerSignature(id), actor, id, { x: 4, z: 2 }, 0, 2);
    assert.deepEqual([stamp.x, stamp.z], [4, 2]);
  }
});
test('Cinderfall survives zero-duration zone removal and has a timed marker, fall and landing in Essential', () => {
  const id = 'mage.cinderfall',
    s = playerSignature(id)!;
  assert.equal(s.form, 'skyfall');
  assert.ok(getAbility(id).effects.some((e) => e.type === 'zone' && e.duration === 0));
  const stages = ['marker', 'fall', 'landing'] as const;
  const paths = stages.map((stage) => formPaths(s, false, stage));
  assert.equal(new Set(paths.map((p) => JSON.stringify(p))).size, 3);
  const releases: { age: number; life: number }[] = [];
  const fx = Object.assign(Object.create(FxSystem.prototype), {
    d: { add: {}, norm: {}, settings: () => ({ quality: 'low' }) },
    world: { zones: [] },
    referenceCasts: { handle() {} },
    axisEffects: { handle() {} },
    signatures: { spawn: (stamp: { age: number; life: number }) => releases.push(stamp) },
    delayed: new Map([[7, { s, age: 1.5, life: lifeFor(s), ground: true, phase: 1 }]]),
  });
  fx.handle({ type: 'zoneArmed', id: 7 });
  fx.handle({ type: 'zoneEnd', id: 7 });
  assert.equal(releases.length, 1);
  assert.equal(releases[0].age, 0);
  assert.equal(releases[0].life, 0.12 + 0.25);
});
