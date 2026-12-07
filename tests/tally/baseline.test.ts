import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { combatBaseline, wireBaseline } from './baseline';
const expected = JSON.parse(readFileSync(new URL('./goldens.json', import.meta.url), 'utf8'));
for (const mode of ['solo','party'] as const) test('I7: ' + mode + ' combat matches the accepted tip', () => assert.deepEqual(combatBaseline(mode), expected[mode]));
test('serialized lobby wire matches its protocol golden', () => assert.deepEqual(wireBaseline(), expected.wire));
for (const id of [1,2,3,4,5,6,8,10,11]) test.todo('I' + id + ': observer contract', () => assert.fail('ledger not implemented'));
