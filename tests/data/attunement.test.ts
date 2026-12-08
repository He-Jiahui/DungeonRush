import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KITS } from '../../src/data';
import { targets } from '../../src/data/gear/attunement';
import { specsFor } from '../../src/core/specs';

test('every playable spec exposes its named Attunement target independently of the pool loadout', () => {
  const specs = KITS.flatMap(k => specsFor(k.def));
  assert.equal(specs.length, 36);
  assert.deepEqual(Object.keys(targets).sort(), specs.map(s => s.id).sort());
  for (const spec of specs) {
    assert.ok(spec.attunement, spec.id);
    assert.ok(spec.attunement.target.trim(), spec.id);
    assert.equal(spec.attunement.perPct, 1);
    assert.equal(spec.attunement.target, targets[spec.id]);
  }
});
