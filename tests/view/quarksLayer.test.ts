import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { QuarksLayer } from '../../src/view/quarksLayer';

test('QuarksLayer constructs, bursts, updates, and disposes', () => {
  const root = new THREE.Group();
  const layer = new QuarksLayer(root, 2);
  assert.equal(root.children.includes(layer.batch), true);
  layer.burst(1, 2, 3, 0xff8800, 12);
  layer.update(1 / 60);
  layer.update(1);
  layer.dispose();
  assert.equal(root.children.includes(layer.batch), false);
});
