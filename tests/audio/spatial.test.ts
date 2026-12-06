import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spatialize } from '../../src/audio/spatial';

const out = { gain: 0, pan: 0 };
const L = { x: 0, z: 0 };

test('facing +Z (yaw 0): a sound at -X is on the right, +X on the left', () => {
  spatialize({ x: -6, z: 0 }, L, 0, out);
  assert.ok(out.pan > 0.5);
  spatialize({ x: 6, z: 0 }, L, 0, out);
  assert.ok(out.pan < -0.5);
});

test('facing +X (yaw π/2): a sound at +Z is on the right', () => {
  spatialize({ x: 0, z: 6 }, L, Math.PI / 2, out);
  assert.ok(out.pan > 0.5);
});

test('distance attenuates and far sounds are culled', () => {
  spatialize({ x: 0, z: 2 }, L, 0, out);
  assert.equal(out.gain, 1);
  spatialize({ x: 0, z: 20 }, L, 0, out);
  const mid = out.gain;
  assert.ok(mid < 1 && mid > 0.12);
  spatialize({ x: 0, z: 60 }, L, 0, out);
  assert.equal(out.gain, 0);
});

test('sounds behind are slightly quieter; null / NaN positions play centred', () => {
  spatialize({ x: 0, z: 10 }, L, 0, out);
  const front = out.gain;
  spatialize({ x: 0, z: -10 }, L, 0, out);
  assert.ok(out.gain < front);
  spatialize(null, L, 0, out);
  assert.deepEqual(out, { gain: 1, pan: 0 });
  spatialize({ x: Number.NaN, z: 1 }, L, 0, out);
  assert.deepEqual(out, { gain: 1, pan: 0 });
  spatialize({ x: 3, z: 3 }, L, Number.NaN, out);
  assert.ok(Number.isFinite(out.gain) && out.pan === 0);
});
