import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHARTS } from '../../src/audio/music/arrangement';
import { SCORES, scoreBar } from '../../src/audio/music/scores';
import { BANK, prepareEnsemble } from '../../src/audio/music/sampler';
import { Conductor } from '../../src/audio/music/scorePlayer';

test('bank is a bounded, playable MP3 asset and concurrent preparation shares one decode', async () => {
  const bytes = readFileSync('public/' + BANK);
  assert.ok(bytes.length > 200000 && bytes.length < 512 * 1024);
  assert.equal(bytes.subarray(0, 3).toString(), 'ID3');
  let calls = 0;
  const ctx = { async decodeAudioData() { calls++; return { duration: 27.5, numberOfChannels: 2 }; } } as unknown as BaseAudioContext;
  const source = 'data:audio/mpeg;base64,' + bytes.subarray(0, 8).toString('base64');
  assert.deepEqual(await Promise.all([prepareEnsemble(ctx, source), prepareEnsemble(ctx, source)]), [true, true]);
  assert.equal(calls, 1);
  const fallback = { decodeAudioData() { throw Error('no decoder'); } } as unknown as BaseAudioContext;
  assert.equal(await prepareEnsemble(fallback, source), false);
});

test('each regional arrangement has an independent counterline, bridge, and climax', () => {
  for (const [id, s] of Object.entries(SCORES)) {
    assert.notDeepEqual(CHARTS[s.style].bridge, s.chords, id);
    const song = Array.from({ length: 32 }, (_, bar) => scoreBar(s, 'boss', bar, 2));
    assert.ok(song.every(b => b.notes.some(n => n.part === 'lead')), id);
    assert.ok(song.filter(b => b.notes.some(n => n.part === 'reply')).length >= 12, id);
    assert.ok(song[23].notes.some(n => n.voice === 'noiseRise'), id);
    assert.ok(song[24].notes.some(n => n.voice === 'crash'), id);
    const line = new Conductor(s, 'explore');
    line.next('combat', 1);
    const bpm = line.bpm;
    line.seek(16);
    assert.ok(line.downbeat);
    const bar = line.next('combat', 1);
    assert.equal(bar.bar, 16);
    assert.equal(bar.slot, 0);
    assert.equal(bar.bpm, bpm + 3.5);
  }
});

test('regional leads and rhythm sections have distinct orchestration', () => {
  for (const [id, voices] of Object.entries({
    'dg.emberfall': ['acid', 'hardKick', 'hammer'], 'dg.reliquary': ['choir', 'harp'],
    'dg.steppe': ['whistle', 'hoof'], 'dg.tallowgate': ['oud'], 'gw.courtyard': ['pipa', 'bass808'],
    'scene.ritual-circle': ['sitar', 'tabla'], 'scene.night-watch': ['koto'],
    'scene.golden-line': ['drive', 'clean'], 'scene.bending-yard': ['reese', 'snare', 'hat'],
  })) {
    const types = new Set(['combat','boss'].flatMap(c => scoreBar(SCORES[id], c as 'combat' | 'boss', 0, 2).notes.map(n => String(n.voice))));
    for (const voice of voices) assert.ok(types.has(voice), id + ' / ' + voice);
  }
});
