import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { combatBaseline, wireBaseline } from './baseline';

// Ubuntu Pages and Darwin produce different stream digests. Other hosts keep the original Darwin expectation.
const digestPlatform = process.platform === 'linux' ? 'linux' : 'darwin';
const expected = JSON.parse(readFileSync(new URL('./goldens.json', import.meta.url), 'utf8'));
for (const mode of ['solo', 'party'] as const)
  test('I7: ' + mode + ' combat matches the accepted tip, attached and detached', () => {
    const golden = { ...expected[mode], events: expected[mode].events[digestPlatform] };
    assert.deepEqual(combatBaseline(mode), golden);
    assert.deepEqual(combatBaseline(mode, false), golden);
  });
const protocolNine = JSON.parse(readFileSync(new URL('./wire-v9.json', import.meta.url), 'utf8'));
test('serialized lobby wire matches its protocol 9 golden', () => {
  assert.deepEqual(wireBaseline(), { ...protocolNine, hash: protocolNine.hash[digestPlatform] });
});
