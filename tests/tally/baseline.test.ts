import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { combatBaseline, wireBaseline } from './baseline';

const fixture = (file: string) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const gear = fixture('./gear-v2-goldens.json');
const aem = fixture('./goldens-aem.json');
const wireFixtures = [gear.wire, fixture('./wire-v10-aem.json')];
for (const mode of ['solo', 'party'] as const) {
  const observed = combatBaseline(mode);
  test(`I7: ${mode} combat is identical with and without the observer`, () => {
    assert.deepEqual(combatBaseline(mode, false), observed);
  });
  // Keep both published baselines visible until an integrated combat fixture is settled.
  for (const [source, expected] of [['gear-v2', gear], ['MB-242', aem]] as const) {
    test(`I7: ${mode} combat against ${source}`, () => assert.deepEqual(observed, expected[mode]));
  }
}
test('serialized lobby wire matches its published protocol fixture', () => {
  const actual = wireBaseline();
  const expected = wireFixtures.find(row => row.protocol === actual.protocol);
  assert.ok(expected, `No fixture for protocol ${actual.protocol}`);
  assert.deepEqual(actual, expected);
});
