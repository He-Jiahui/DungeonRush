import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { QuarksLayer } from '../../src/view/quarksLayer';

test('pooled and overflow Quarks emitters produce live particles and detach on dispose', () => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const layer = new QuarksLayer(root, 1);
  assert.equal(layer.batch.parent, root);

  layer.burst(1, 2, 3, 0xff8800, 12);
  layer.burst(4, 5, 6, 0xff8800, 8);
  const registered = layer.batch.systemToBatchIndex;
  const systems = [...registered.keys()];
  layer.update(1 / 60);
  assert.deepEqual(systems.map(system => system.particleNum), [12, 8]);
  assert.equal(registered.size, 2);

  layer.dispose();
  assert.equal(registered.size, 0);
  assert.equal(root.children.length, 0);
});
