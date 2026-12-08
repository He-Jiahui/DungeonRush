import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { hasPreset } from '../../src/audio/presets';
import cues from '../../src/audio/sample-cues.json';
import { SampleBank } from '../../src/audio/samples';

test('every sampled cue is reachable through a distinct registered preset', () => {
  const keys = Object.values(cues).flat();
  assert.equal(keys.length, new Set(keys).size);
  for (const key of keys) assert.ok(hasPreset(key), key);
});

test('related cues share a decode, and a failed sample leaves the recipe available', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async (url: string) => new Response(new ArrayBuffer(1), {
    status: url.endsWith('/cast.ogg') ? 200 : 404,
  }));
  const buffer = {} as AudioBuffer;
  const bank = new SampleBank({ decodeAudioData: async () => buffer } as unknown as BaseAudioContext);
  assert.equal(bank.get('unmapped'), null);
  assert.equal(bank.get('rel.beam'), null);
  assert.equal(bank.get('cast.arcane'), null);
  assert.equal(bank.get('ui.confirm'), null);
  await setImmediate();
  assert.equal(bank.get('cast.arcane'), buffer);
  assert.equal(bank.get('ui.confirm'), null);
  assert.equal(fetch.mock.callCount(), 2);
});
