import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as T from 'three';
import { buildLayout } from '../../src/run';
import { Atmosphere, atmosphereUniforms } from '../../src/view/atmosphere';
import { groundY } from '../../src/view/ground';
import { isDroveWagon } from '../../src/view/scenes/drove-camp';
import { campEdge, cropCover, droveTrack, steppeHeight } from '../../src/view/scenes/steppe-land';
import { grassMid } from '../../src/view/scenes/wheat.js';

const layout = buildLayout('dg.steppe', 7);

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
