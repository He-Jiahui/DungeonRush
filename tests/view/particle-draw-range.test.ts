import assert from 'node:assert/strict';
import test from 'node:test';
import { BufferAttribute, Color, PerspectiveCamera } from 'three';
import { ParticleSystem, SPARK } from '../../src/view/particles';

test('offscreen particles leave coverage for visible hits and reappear when the camera turns', () => {
  const pool = new ParticleSystem(3, true, { value: 0 });
  const camera = new PerspectiveCamera(90, 1, 1, 20);
  const color = new Color();
  const emit = (x: number, z: number) => pool.emit(x, 0, z, 0, 0, 0, color, { ...SPARK, size: 1, stretch: 0 });
  const slots = pool.mesh.geometry.getAttribute('aVisible');
  let admissions = 0;
  const budget = { admitCoverage: () => ++admissions === 1 };
  try {
    emit(100, -5);
    emit(5.25, -5); // Centre outside the right edge, quad still partly visible.
    emit(0, -21);
    pool.limitCoverage(camera, budget);
    assert.deepEqual(Array.from(slots.array), [0, 1, 0]);
    assert.equal(admissions, 1);
    camera.position.x = -20;
    camera.updateMatrixWorld();
    pool.limitCoverage(camera, budget);
    assert.equal(pool.mesh.visible, false);
    camera.position.x = 100;
    camera.updateMatrixWorld();
    admissions = 0;
    pool.limitCoverage(camera, budget);
    assert.equal(pool.mesh.visible, true);
    assert.deepEqual(Array.from(slots.array), [1, 0, 0]);
    pool.priority = 3;
    emit(100, 5); // Reuse the first slot behind the camera, then rotate back towards it.
    pool.limitCoverage(camera, budget);
    assert.equal(pool.mesh.visible, false);
    camera.rotateY(Math.PI);
    camera.updateMatrixWorld();
    pool.limitCoverage(camera, budget);
    assert.equal(slots.getX(0), 1);
    assert.equal(admissions, 1);
  } finally {
    pool.dispose();
  }
});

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

test('dirty particle data survives a skipped draw and a reset before the next draw', () => {
  const pool = new ParticleSystem(4, true, { value: 0 });
  const life = pool.mesh.geometry.getAttribute('aB') as BufferAttribute;
  const uploaded = new Float32Array(life.array.length);
  const color = new Color();
  function upload() {
    for (const {start, count} of life.updateRanges) {
      uploaded.set(life.array.subarray(start, start + count), start);
    }
    life.clearUpdateRanges();
    assert.deepEqual(uploaded, life.array);
  }
  function emit(duration: number) {
    pool.emit(0, 0, 0, 1, 0, 0, color, { ...SPARK, life: duration });
    pool.flush();
  }
  try {
    emit(2);
    emit(4);
    upload();
    pool.clear();
    emit(1);
    upload();
  } finally {
    pool.dispose();
  }
});
