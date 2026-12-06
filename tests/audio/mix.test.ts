import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dbToGain, gainToDb, mergeDuck, sanitizeSlider, sliderToDb, sliderToGain, softClipCurve } from '../../src/audio/mix';

test('slider maps through decibels: 0 is silence, 1 is unity, 0.5 is -12 dB', () => {
  assert.equal(sliderToGain(0), 0);
  assert.equal(sliderToDb(0), -Infinity);
  assert.equal(sliderToGain(1), 1);
  assert.equal(sliderToDb(1), 0);
  assert.ok(Math.abs(sliderToDb(0.5) - -12.0412) < 1e-3);
  assert.ok(Math.abs(sliderToGain(0.5) - 0.25) < 1e-9);
});

test('slider mapping is monotonic and spreads change over the travel', () => {
  let prev = -Infinity;
  for (let i = 1; i <= 20; i++) {
    const db = sliderToDb(i / 20);
    assert.ok(db > prev);
    prev = db;
  }
  // the top half of the slider covers 12 dB, not almost nothing as a raw linear slider would in dB terms
  assert.ok(sliderToDb(1) - sliderToDb(0.5) > 11);
});

test('bad slider input is sanitised', () => {
  assert.equal(sanitizeSlider(Number.NaN), 1);
  assert.equal(sanitizeSlider(undefined), 1);
  assert.equal(sanitizeSlider(-3), 0);
  assert.equal(sanitizeSlider(7), 1);
  assert.equal(sliderToGain(Infinity), 1);
});

test('dB helpers round-trip', () => {
  for (const db of [-60, -24, -6, 0, 3]) assert.ok(Math.abs(gainToDb(dbToGain(db)) - db) < 1e-9);
  assert.equal(dbToGain(-Infinity), 0);
  assert.equal(gainToDb(0), -Infinity);
});

test('overlapping ducks keep the deeper level and the later end', () => {
  const a = mergeDuck(null, { db: -6, hold: 1 }, 10);
  assert.equal(a.db, -6);
  const b = mergeDuck(a, { db: -12, hold: 0.2 }, 10.1);
  assert.equal(b.db, -12);
  assert.equal(b.until, a.until);
  const c = mergeDuck(b, { db: -3, hold: 0.1 }, 20);
  assert.equal(c.db, -3, 'an expired duck does not deepen a new one');
});

test('soft-clip ceiling never reaches full scale and is transparent at low level', () => {
  const curve = softClipCurve();
  let max = 0;
  for (const v of curve) max = Math.max(max, Math.abs(v));
  assert.ok(max <= 0.98 + 1e-6);
  // input 0.2 → curve index for x = 0.2 (pre-scale 1/2 → u = 0.1)
  const n = curve.length;
  const idx = Math.round(((0.1 + 1) / 2) * (n - 1));
  assert.ok(Math.abs(curve[idx] - 0.2) < 0.01);
});
