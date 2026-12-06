import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HIT_TIERS, PRESETS, SCHOOLS } from '../../src/audio/presets';
import { recipeDuration, type Layer } from '../../src/audio/recipe';
import { INSTRUMENTS } from '../../src/audio/music/instruments';

function checkLayer(l: Layer, where: string): void {
  const nums: number[] = [l.gain, l.env.a, l.env.d, l.env.h ?? 0, l.at ?? 0, l.f0];
  if (l.f1 !== undefined) nums.push(l.f1);
  if (l.kind === 'tone') {
    if (l.lp !== undefined) nums.push(l.lp);
    if (l.fm) nums.push(l.fm.ratio, l.fm.index, l.fm.decay ?? 0);
    if (l.detune !== undefined) nums.push(l.detune);
  } else if (l.q !== undefined) nums.push(l.q);
  for (const n of nums) assert.ok(Number.isFinite(n) && n >= 0, where + ': bad number ' + n);
  assert.ok(l.f0 >= 10 && l.f0 < 20000, where + ': f0 out of range');
  assert.ok(l.gain > 0 && l.gain <= 1.5, where + ': gain out of range');
}

test('every preset is well-formed with sane durations', () => {
  assert.ok(PRESETS.size > 80);
  for (const [key, p] of PRESETS) {
    assert.equal(p.key, key);
    assert.ok(p.recipe.layers.length >= 1);
    p.recipe.layers.forEach((l, i) => checkLayer(l, key + '#' + i));
    const d = recipeDuration(p.recipe);
    assert.ok(d > 0.01 && d < 3.5, key + ' duration ' + d);
    assert.ok(p.vary >= 0 && p.vary <= 0.05);
    assert.ok(p.gap > 0 && p.gap <= 2);
    if (p.kind === 'sfx') {
      assert.ok(p.recipe.layers.length >= 2 && p.recipe.layers.length <= 6, key + ' layers ' + p.recipe.layers.length);
      assert.ok(p.gap >= 0.055 && p.gap <= 0.4, key + ' gap ' + p.gap);
    }
  }
});

test('impact presets: every school × tier exists, 2-4 layers, short and punchy', () => {
  for (const s of SCHOOLS) {
    let prev = 0;
    for (const t of HIT_TIERS) {
      const p = PRESETS.get(`hit.${s}.${t}`);
      assert.ok(p, s + '.' + t);
      assert.ok(p.recipe.layers.length >= 2 && p.recipe.layers.length <= 4);
      assert.ok(p.gap >= 0.055 && p.gap <= 0.12);
      const d = recipeDuration(p.recipe);
      assert.ok(d < 0.6, 'impact must stay short: ' + d);
      // larger tiers carry more body: longer or louder
      const weight = d * (p.recipe.gain ?? 1);
      assert.ok(weight > prev, s + ' tier ' + t + ' should outweigh the smaller tier');
      prev = weight;
    }
    assert.ok(PRESETS.has('cast.' + s) && PRESETS.has('rel.cast.' + s));
  }
});

test('school timbres are distinct', () => {
  const sig = new Set<string>();
  for (const s of SCHOOLS) {
    const p = PRESETS.get(`hit.${s}.medium`)!;
    sig.add(JSON.stringify(p.recipe.layers.map((l) => [l.kind, l.kind === 'tone' ? l.wave : l.filter, Math.round(l.f0)])));
  }
  assert.equal(sig.size, SCHOOLS.length);
});

test('music instruments are well-formed', () => {
  for (const [key, r] of Object.entries(INSTRUMENTS)) r.layers.forEach((l, i) => checkLayer(l, key + '#' + i));
});
