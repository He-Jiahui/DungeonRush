import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { createAudio, synthSound } from '../../assets/greywolf/audio.js';
import { sourceCue } from '../../src/audio/greywolfCues';

// Captured independently from synthSound in the original HTML at 22,050 Hz, variant zero.
const reference = [
  ['rel.swing', 'swing1', '5b0bc77035e442cd143b04781932e84bb32514a240723893fc91284affce3619'],
  ['rel.beam', 'frost_lance', '4318afb4577faefe821648f29c3a72825d8812acacbba7196edce1d8dcd544dc'],
  ['forces.complete', 'extract_ready', 'ac1499c2e21cf8af184ede71c5a71712ed950fc14001159f38e38f8a9c044c07'],
];
test('combat and dungeon cues reproduce the source engine PCM', () => {
  const names = new Set(createAudio().list().map(sound => sound.name));
  for (const [cue, name, digest] of reference) {
    assert.equal(sourceCue(cue), name);
    assert.ok(names.has(name));
    const sound = synthSound(name, 0, 22050)!;
    const hash = createHash('sha256');
    for (const channel of sound.ch) hash.update(Buffer.from(channel.buffer, channel.byteOffset, channel.byteLength));
    assert.equal(hash.digest('hex'), digest);
  }
});

test('flight, body contact, terrain and empty range endings use four different source sounds', () => {
  const keys = ['proj.whiff', 'proj.impact', 'proj.terrain', 'proj.fade'];
  const digests = keys.map(key => {
    const buffer = synthSound(sourceCue(key), 0, 22050);
    assert.ok(buffer, key);
    const pcm = buffer.ch[0];
    assert.ok(pcm.some(value => Math.abs(value) > .001), key);
    return createHash('sha256').update(Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength)).digest('hex');
  });
  assert.equal(new Set(digests).size, keys.length);
});

test('windup, miss, block, absorb and the three physical weights have distinct playable sounds', () => {
  const keys = ['weapon.gather','miss.air','hit.block','hit.absorb','hit.physical.small','hit.physical.medium','hit.physical.large'];
  const sources = keys.map(sourceCue);
  assert.equal(new Set(sources).size, keys.length);
  for (const source of sources) {
    assert.notEqual(source, 'spark');
    assert.ok(synthSound(source, 0, 22050)?.ch[0].some(s => Math.abs(s) > .001), source);
  }
});
