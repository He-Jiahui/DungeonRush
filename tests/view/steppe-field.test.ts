import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as T from 'three';
import { buildLayout } from '../../src/run';
import { Atmosphere, atmosphereUniforms } from '../../src/view/atmosphere';
import { groundY } from '../../src/view/ground';
import { isDroveWagon } from '../../src/view/scenes/drove-camp';
import { campEdge, cropCover, droveTrack, steppeHeight } from '../../src/view/scenes/steppe-land';
import { steppeContact, steppeGroves } from '../../src/view/scenes/steppe-groves';
import { grassMid } from '../../src/view/scenes/wheat.js';
import { cropBatch, crops } from '../../src/view/scenes/crops';
import { grassland } from '../../src/view/scenes/grassland';
import { qualityProfile } from '../../src/view/quality';
import { Disposer } from '../../src/view/util';

const layout = buildLayout('dg.steppe', 7);

test('field groves keep trunks off the combat floor and contact shade out of the departure lane', () => {
  for (const l of [layout, buildLayout('dg.steppe', 32)]) {
    const shade = steppeContact(l);
    for (const [, px, pz] of steppeGroves(l)) {
      const x = Math.floor(px / 10), z = Math.floor(pz / 10);
      if (x >= 0 && z >= 0 && x < l.cols && z < l.rows) assert.notEqual(l.tiles[z * l.cols + x], 1);
    }
    for (const wagon of l.props.filter(isDroveWagon)) {
      assert.ok(shade(Math.round(wagon.pos.x), Math.round(wagon.pos.z)) > .25);
    }
    for (let z = 31; z <= 42; z++) assert.equal(shade(44, z), 0);
  }
});

test('distant tree batches follow the original LOD switches, tree positions and camera bounds', () => {
  const owner = new Disposer(), native = new T.Group(), original = new T.Group();
  const settings = qualityProfile('low');
  for (const root of [native, original]) {
    grassland(layout, root, owner, {value:0}, new T.Vector3(1, 1, 0), settings, root === native);
    root.updateMatrixWorld(true);
  }
  const lods = (root:T.Group) => root.children.filter((o):o is T.LOD=>o instanceof T.LOD);
  const cells = lods(original), selectors = lods(native);
  const batches = native.children.filter((o):o is T.InstancedMesh=>o.name==='Golden distant trees');
  assert.equal(cells.length, selectors.length);
  assert.ok(cells.length > batches.length && batches.length > 0);
  const camera = new T.PerspectiveCamera(60, 1.5, .1, 250);
  const frustum = new T.Frustum();
  const local = new T.Matrix4(), world = new T.Matrix4();
  let drawn = 0;
  for (const distance of [100, 67, 61, 54, 63, 80]) {
    camera.position.copy(cells[0].position).add(new T.Vector3(0, 4, distance));
    camera.lookAt(cells[0].position);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const cell of [...cells,...selectors]) cell.update(camera);
    const expected:number[][] = [];
    for (const [i,cell] of cells.entries()) {
      const level = cell.levels[1].object;
      assert.equal(selectors[i].levels[1].object.visible, level.visible);
      const tile = level.children[0] as T.InstancedMesh;
      if (!level.visible || !frustum.intersectsObject(tile)) continue;
      for (let j=0;j<tile.count;j++) {
        tile.getMatrixAt(j,local);
        expected.push(world.multiplyMatrices(tile.matrixWorld,local).toArray());
      }
    }
    let index=0;
    for (const mesh of batches) {
      mesh.onBeforeRender({} as T.WebGLRenderer,new T.Scene(),camera,mesh.geometry,mesh.material as T.Material,native);
      for (let i=0;i<mesh.count;i++) {
        mesh.getMatrixAt(i,local);
        assert.ok(local.elements.every((v,j)=>Math.abs(v-expected[index][j])<.0001));
        index++;
      }
    }
    assert.equal(index,expected.length);
    drawn+=index;
  }
  assert.ok(drawn>0);
  owner.dispose();
});

test('stone-ring turf submits only the visible transforms with its original material color', () => {
  const root = new T.Group(), owner = new Disposer();
  const geometry = owner.add(new T.PlaneGeometry(1, 1)), material = owner.add(new T.MeshLambertMaterial());
  const batch = cropBatch(root, owner, geometry, material, 'Solstice blades', 2, false);
  for (const x of [-10, 10]) {
    const tile = new T.InstancedMesh(geometry, material, 1);
    tile.setMatrixAt(0, new T.Matrix4().makeTranslation(x, 0, 0));
    tile.computeBoundingSphere();
    batch.tiles.push(tile);
  }
  const mesh = root.children[0] as T.InstancedMesh;
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, .1, 30);
  for (const x of [-10, 10, 0]) {
    camera.position.set(x, 0, 4);
    camera.updateMatrixWorld();
    mesh.onBeforeRender({} as T.WebGLRenderer, new T.Scene(), camera, geometry, material, root);
    assert.equal(mesh.count, x === 0 ? 0 : 1);
    assert.equal(mesh.instanceColor, null);
    if (mesh.count) assert.equal(mesh.instanceMatrix.array[12], x);
  }
  owner.dispose();
});

test('batched crop rings retain the visible tile transforms and soil colors as the camera moves', () => {
  const tiles = new T.Group(), batches = new T.Group(), owner = new Disposer();
  const options = [owner, { value: 0 }, new T.Vector3(1, 1, 0), false, false] as const;
  const updateTiles = crops(layout, tiles, ...options, false);
  const updateBatches = crops(layout, batches, ...options, true);
  const camera = new T.PerspectiveCamera(60, 1.5, .1, 120);
  const frustum = new T.Frustum();
  assert.equal(batches.children.length, 5);
  for (const [x, z, yaw] of [[38, 30, 0], [38, 30, 1.5], [105, 70, 2.8], [38, 30, 0]]) {
    camera.position.set(x, 4, z);
    camera.lookAt(x + Math.sin(yaw), 3.8, z + Math.cos(yaw));
    camera.updateMatrixWorld();
    updateTiles(camera.position);
    updateBatches(camera.position);
    frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let total = 0;
    for (const batch of batches.children as T.InstancedMesh<T.BufferGeometry, T.Material>[]) {
      batch.onBeforeRender({} as T.WebGLRenderer, new T.Scene(), camera, batch.geometry, batch.material, batches);
      const key = batch.material.customProgramCacheKey();
      let count = 0;
      for (const tile of tiles.children as T.InstancedMesh<T.BufferGeometry, T.Material>[]) {
        if (!tile.visible || tile.material.customProgramCacheKey() !== key || !frustum.intersectsObject(tile)) continue;
        for (const [src, dst] of [[tile.instanceMatrix, batch.instanceMatrix], [tile.instanceColor!, batch.instanceColor!]]) {
          const size = src.itemSize;
          assert.deepEqual(dst.array.subarray(count * size, (count + tile.count) * size), src.array.subarray(0, tile.count * size));
        }
        count += tile.count;
      }
      assert.equal(batch.count, count);
      total += count;
    }
    assert.ok(total > 0);
  }
  owner.dispose();
});

test('middle-ring turf keeps the authored roots, tips and seeds with fewer triangles', () => {
  const near = grassMid();
  const middle = grassMid(47, 1);
  function anchors(geometry: T.BufferGeometry) {
    const { position, aBlade } = geometry.attributes;
    const result = [];
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) === 0 || aBlade.getX(i) === 0)
        result.push([position.getX(i), position.getY(i), position.getZ(i), aBlade.getW(i)]);
    }
    return result;
  }
  assert.ok(middle.index!.count < near.index!.count);
  assert.deepEqual(anchors(middle), anchors(near));
  near.dispose();
  middle.dispose();
});

test('the camp and both touch points retain short ground; the neighboring field has two real wheelings', () => {
  const cover = (x: number, z: number) => cropCover(x, z, droveTrack(x, z), campEdge(x, z));
  const wagons = layout.props.filter(isDroveWagon);
  assert.equal(wagons.length, 4);
  for (const {
    pos: { x, z },
  } of wagons) {
    assert.equal(layout.solid[Math.floor(z) * layout.cols + Math.floor(x)], 1);
    assert.equal(cover(x, z), 0);
  }
  assert.equal(cover(layout.spawn.x, layout.spawn.z), 0);
  // On a fully planted source patch the two wheelings bracket an uncut ridge.
  const z = 48,
    ridge = 32 + z * 0.25;
  const x = ridge - 16; // the eastern drill crosses the actual departure road; inspect the western one
  assert.ok(cover(x, z) > 0.48);
  for (const offset of [-0.85, 0.85]) assert.ok(cover(x + offset, z) < 0.06);
});

test('the apron preserves the walkable ramp and has no nearest-cell height jump across the camp verge', () => {
  const height = steppeHeight(layout);
  for (const [x, z] of [
    [44, 21],
    [36, 30],
    [173, 76],
    [177, 76],
    [189, 74],
    [130, 130],
    [44, 162],
  ])
    assert.ok(Math.abs(height(x, z) - groundY(layout, x, z)) < 0.001, `${x}, ${z}`);
  for (let z = 12; z <= 47; z++)
    for (let x = 24; x <= 36; x++) {
      assert.ok(Math.abs(height(x - 0.001, z + 0.31) - height(x + 0.001, z + 0.31)) < 0.03);
    }
});

test('the field haze blends out in a Wardring and does not carry over to another dungeon', () => {
  const a = new Atmosphere(),
    scene = new T.Scene(),
    sun = new T.Vector3(0.612, 0.108, 0.783).normalize();
  a.apply(scene, layout, sun);
  const mode = atmosphereUniforms().uAtmoDroveAir.value;
  assert.equal(mode.x, 1);
  a.setFieldLight(sun, 0);
  a.update(true);
  assert.deepEqual(mode.toArray(), [0, 1]);
  a.setFieldLight(sun, 1);
  a.apply(scene, buildLayout('dg.moonwake', 7), sun);
  assert.deepEqual(mode.toArray(), [0, 0]);
});
