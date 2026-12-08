import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { combatBaseline, wireBaseline } from './baseline';

const expected=JSON.parse(readFileSync(new URL('./goldens-aem.json',import.meta.url),'utf8'));
for (const mode of ['solo', 'party'] as const)
  test('I7: ' + mode + ' combat matches the scripted route, attached and detached', () => {
    const golden=expected[mode];
    assert.deepEqual(combatBaseline(mode), golden);
    assert.deepEqual(combatBaseline(mode, false), golden);
  });
const protocolTen = JSON.parse(readFileSync(new URL('./wire-v10-aem.json', import.meta.url), 'utf8'));
test('serialized lobby wire matches its protocol 10 golden', () => {
  assert.deepEqual(wireBaseline(), protocolTen);
});
