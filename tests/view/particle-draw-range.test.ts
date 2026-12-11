import assert from 'node:assert/strict';
import test from 'node:test';
import { Color } from 'three';
import { ParticleSystem, SPARK } from '../../src/view/particles';

test('particle draws retain live ring slots across wrap, expiry and replay reset', () => {
  const time = { value: 0 };
  const pool = new ParticleSystem(4, false, time);
  const geometry = pool.mesh.geometry;
  const color = new Color();
  const emit = (life: number) => pool.emit(0, 0, 0, 0, 0, 0, color, { ...SPARK, life });
  try {
    assert.equal(geometry.instanceCount, 0);
    emit(1);
    emit(8);
    emit(0.5);
    emit(0.5);
    pool.flush();
    time.value = 0.5;
    pool.flush();
    assert.equal(geometry.instanceCount, 4);
    time.value = 1;
    emit(2); // Reuse slot zero while the long-lived particle is still in slot one.
    pool.flush();
    assert.equal(geometry.instanceCount, 2);
    time.value = 8;
    pool.flush();
    assert.equal(geometry.instanceCount, 2);
    time.value = 9;
    pool.flush();
    assert.equal(geometry.instanceCount, 0);
    pool.clear();
    time.value = 0;
    emit(1);
    pool.flush();
    assert.equal(geometry.instanceCount, 1);
  } finally {
    pool.dispose();
  }
});
