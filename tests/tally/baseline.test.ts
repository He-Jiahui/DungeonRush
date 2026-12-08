import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { combatBaseline, wireBaseline } from './baseline';
const expected = JSON.parse(readFileSync(new URL('./goldens.json', import.meta.url), 'utf8'));
for (const mode of ['solo', 'party'] as const)
  test('I7: ' + mode + ' combat matches the accepted tip, attached and detached', () => {
    assert.deepEqual(combatBaseline(mode), expected[mode]);
    assert.deepEqual(combatBaseline(mode, false), expected[mode]);
  });
const protocolEight = JSON.parse(readFileSync(new URL('./wire-v8.json', import.meta.url), 'utf8'));
test('serialized lobby wire matches its protocol 8 golden', () => assert.deepEqual(wireBaseline(), protocolEight));
