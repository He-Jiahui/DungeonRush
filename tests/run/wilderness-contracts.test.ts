import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { buildLayout } from '../../src/run/layout';
import { makeRng } from '../../src/core/math';
import { rollComposition } from '../../src/run/encounters';

const baseline = {
  'dg.emberfall': '7832186a799f0f7881dae1de63c01f5792b6aeed6170e86395224ac325d50aaf',
  'dg.reliquary': '83ced7d0f3da2b52a0603b4c96076c6b4042f6618b8b9a383cdf5d5f69d082f4',
  'dg.moonwake': 'cba0214d697ee1a644f7768c2a157d0701d2d97878ad4d29c730f0666e100c56',
};
for (const [id, digest] of Object.entries(baseline)) test(`${id} retains its authored layout at seed 42`, () => {
  assert.equal(createHash('sha256').update(JSON.stringify(buildLayout(id, 42))).digest('hex'), digest);
});

test('a guaranteed teacher uses budget and counts against its table cap', () => {
  const table = { entries: [{ id: 'teacher', cost: 3, weight: 0, max: 1 }, { id: 'rat', cost: 1, weight: 9 }], maxCount: 8, elite: { id: 'guard', cost: 6 } };
  assert.deepEqual(rollComposition(table, 11, true, makeRng(4), 'teacher'), ['guard', 'teacher', 'rat', 'rat']);
});
