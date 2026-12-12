import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { matrix } from './montageMatrix';

test('every ability emits the v1 ordered event batches in all seven scenarios', () => {
  const baseline = JSON.parse(readFileSync(new URL('../fixtures/montage-parity.json', import.meta.url), 'utf8'));
  const actual = matrix();
  assert.deepEqual(Object.keys(actual).sort(), Object.keys(baseline).sort());
  const mismatches: string[] = [];
  for (const [id, row] of Object.entries(actual)) {
    assert.equal(Object.keys(row).length, 7, id);
    for (const [scenario, hash] of Object.entries(row)) {
      if (hash !== baseline[id][scenario]) mismatches.push(`${id}/${scenario}: ${hash}`);
    }
  }
  assert.deepEqual(mismatches, []);
});
