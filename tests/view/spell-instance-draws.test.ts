import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, InstancedBufferAttribute,
  InstancedMesh, Matrix4, MeshStandardMaterial } from 'three';
import { SpellInstanceDraws } from '../../src/view/webgpu/spell-instance-draws.js';

function crystal(offset: number) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([offset, 0, 0, 1, 1, 0, 0, 1, 0], 3));
  geometry.setAttribute('aBirth', new InstancedBufferAttribute(new Float32Array([.3, .6]), 1));
  geometry.setIndex([0, 1, 2]);
  const mesh = new InstancedMesh(geometry, new MeshStandardMaterial({transparent:true, opacity:.8}), 2);
  mesh.name = 'ShardCrystals0';
  mesh.setMatrixAt(0, new Matrix4().makeTranslation(offset, 0, 0));
  mesh.count = 1;
  return mesh;
}

test('Earth plates and boulders retain independent draw buffers through overlapping casts', () => {
  const draws = new SpellInstanceDraws();
  const plates = crystal(1), boulders = crystal(3), next = crystal(7);
  for (const source of [plates, boulders, next]) source.name = '';
  plates.userData.spellInstanceDraw = next.userData.spellInstanceDraw = 'EarthPlates';
  boulders.userData.spellInstanceDraw = 'EarthBoulders';
  const plateDraw = draws.acquire(plates)!;
  const rockDraw = draws.acquire(boulders)!;
  assert.notEqual(plateDraw, rockDraw);
  new Group().add(plateDraw);
  assert.equal(draws.acquire(next), undefined);
  assert.equal(plateDraw.instanceMatrix.array[12], 1);
  plateDraw.removeFromParent();
  assert.equal(draws.acquire(next), plateDraw);
  assert.equal(plateDraw.instanceMatrix.array[12], 7);
  assert.equal(rockDraw.instanceMatrix.array[12], 3);
  next.userData.spellInstanceDraw = 'other';
  assert.equal(draws.acquire(next), undefined);
  draws.dispose();
  for (const source of [plates,boulders,next]) {
    source.dispose();
    source.geometry.dispose();
    source.material.dispose();
  }
});

test('recasting a crystal keeps the native pipeline resources and reads the new cast data', () => {
  const draws = new SpellInstanceDraws(), first = crystal(1), next = crystal(5);
  const mesh = draws.acquire(first)!;
  const geometry = mesh.geometry, material = mesh.material;
  assert.notEqual(geometry, first.geometry);
  assert.notEqual(material, first.material);
  first.geometry.dispose();
  first.material.dispose();
  next.material.opacity = .35;
  assert.equal(draws.acquire(next), mesh);
  assert.equal(mesh.geometry, geometry);
  assert.equal(mesh.material, material);
  assert.equal(geometry.getAttribute('position').getX(0), 5);
  assert.equal(mesh.instanceMatrix.array[12], 5);
  assert.equal(material.opacity, .35);
  assert.equal(material.depthWrite, false);
  const birth = next.geometry.getAttribute('aBirth');
  birth.setX(0, .75);
  birth.needsUpdate = true;
  draws.acquire(next);
  assert.equal(geometry.getAttribute('aBirth').getX(0), .75);
  new Group().add(mesh);
  assert.equal(draws.acquire(next), undefined);
  mesh.removeFromParent();
  next.geometry = new BoxGeometry();
  next.count = 0;
  assert.equal(draws.acquire(next), mesh);
  assert.notEqual(mesh.geometry, geometry);
  assert.equal(mesh.count, 0);
  let disposed = 0;
  mesh.geometry.addEventListener('dispose', () => disposed++);
  material.addEventListener('dispose', () => disposed++);
  draws.dispose();
  assert.equal(disposed, 2);
  next.material.dispose();
  next.geometry.dispose();
});
