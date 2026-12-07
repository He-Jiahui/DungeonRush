import assert from 'node:assert/strict';
import { test } from 'node:test';
import { yukaArrive, yukaFlee, yukaSeek } from '../../src/ai/yukaSteer';

test('yukaSeek moves toward the target on XZ', () => {
  const s = yukaSeek(0, 0, 10, 0, 5, 1 / 30);
  assert.ok(s.vx > 0, 'vx toward +x');
  assert.ok(Math.abs(s.vz) < 0.5, 'mostly planar x');
  assert.ok(s.speed > 0 && s.speed <= 5.01);
});

test('yukaArrive slows near the target', () => {
  const far = yukaArrive(0, 0, 20, 0, 6, 1 / 30);
  const near = yukaArrive(19.7, 0, 20, 0, 6, 1 / 30);
  assert.ok(far.speed > near.speed, 'arrive slows when close');
});

test('yukaFlee moves away from the threat', () => {
  const s = yukaFlee(0, 0, 0, 0, 5, 1 / 30);
  // coinciding threat: still produces a finite sample
  assert.ok(Number.isFinite(s.vx) && Number.isFinite(s.vz));
  const away = yukaFlee(0, 0, -5, 0, 5, 1 / 30);
  assert.ok(away.vx >= 0, 'flee +x when threat is -x');
});
