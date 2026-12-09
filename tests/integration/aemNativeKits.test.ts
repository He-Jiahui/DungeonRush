import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installContent } from '../../src/content';
import { causewayCheck, galleryCheck } from '../../scripts/aem-live-kits';

installContent();
test('both Depth 4 Gallery anchors equip one Maul-only Crusher across shifted pack IDs', () => {
  const ids = new Set<number>();
  for (const seed of [1, 2, 242, 244]) for (const mode of ['party', 'solo'] as const) {
    for (const role of ['tank', 'healer', 'dps'] as const) {
      const rows = galleryCheck(seed, mode, role);
      assert.deepEqual(rows.map(r => r.site), ['gallery@65,81', 'gallery@79,73']);
      assert.notEqual(rows[0].pack, rows[1].pack);
      for (const row of rows) assert.deepEqual(row.kits, [['e.crusher.maul']]);
      ids.add(rows[0].pack);
    }
  }
  assert.ok(ids.size > 1, 'the optional alcove must shift the IDs in this fixture');
});
test('the accepted Causeway opening has three Hack-only Thralls and one Fuse Bomber', () => {
  const row = causewayCheck(242, 'party', 'dps');
  assert.equal(row.status, 'accepted-by-John');
  assert.equal(row.decision, 't729s4806');
  assert.ok(Math.abs(row.hp-1533.18)<=Number.EPSILON*1533.18);
  assert.equal(row.forces, 7);
  assert.deepEqual(row.kits.map(k => [k.id, ...k.abilities]).sort(), [
    ['mob.ember.bomber', 'e.bomber.fuse'], ...Array(3).fill(['mob.ember.thrall', 'e.thrall.hack']),
  ]);
  assert.equal(causewayCheck(1, 'party', 'dps').decision, null);
});
