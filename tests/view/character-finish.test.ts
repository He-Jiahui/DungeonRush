import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { actorMesh } from '../../src/art/actorModels';
import { bakeContactShade } from '../../src/art/contactShade';
import { fitLivery } from '../../src/art/livery';
import { shardFacets, shoulderIron } from '../../src/art/characterFinish';
import { clothLinks, ClothMotion } from '../../src/view/cloth';
import { ActorContour } from '../../src/view/actorContour';
import { RigLibrary } from '../../src/view/rig';
import { getClass } from '../../src/core/registry';
import { registerClassContent } from '../../src/data';

const tileAt = (uv: T.BufferAttribute | T.InterleavedBufferAttribute, i: number) =>
  Math.floor(uv.getX(i) * 4) + (7 - Math.floor(uv.getY(i) * 8)) * 4;
test('blade tips and leather grips have distinct material cells, and no triangle samples across the atlas', () => {
  for (const name of ['greatsword', 'longsword', 'shortsword', 'dagger']) {
    const g = actorMesh('gear/' + name, 0xff00ff, () => 7),
      p = g.getAttribute('position'),
      uv = g.getAttribute('uv'),
      ix = g.index!;
    let tip = false,
      grip = false;
    for (let f = 0; f < ix.count; f += 3) {
      const a = ix.getX(f),
        b = ix.getX(f + 1),
        c = ix.getX(f + 2),
        tile = tileAt(uv, a);
      assert.equal(tileAt(uv, b), tile);
      assert.equal(tileAt(uv, c), tile);
      for (const v of [a, b, c]) {
        if (p.getZ(v) > 0.26) {
          assert.equal(tile, 9);
          tip = true;
        }
        if (tile === 10 && p.getZ(v) < 0.03) grip = true;
      }
    }
    assert.ok(tip && grip, name);
    g.dispose();
  }
});

test('projected embroidery carries blended skin weights without stamping a hand in front of the garment', () => {
  function sheet(hand: boolean) {
    const g = new T.PlaneGeometry(2, 1, 3, 2);
    g.translate(0, 0.5, hand ? 0.4 : 0);
    const p = g.getAttribute('position'),
      w = new Float32Array(p.count * 4),
      j = new Uint16Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      j[i * 4] = hand ? 7 : 3;
      j[i * 4 + 1] = 1;
      w[i * 4] = hand ? 1 : 0.52 + 0.38 * p.getY(i);
      w[i * 4 + 1] = 1 - w[i * 4];
    }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(j, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(w, 4));
    return g;
  }
  const shirt = sheet(false),
    hand = sheet(true),
    cut = { cx: 0, shoulder: 0.95, halfWidth: 0.76, length: 0.88, front: 1 as const };
  const g = fitLivery([shirt, hand], cut, 'votary', 0x777742, false)!;
  const p = g.getAttribute('position'),
    j = g.getAttribute('skinIndex'),
    w = g.getAttribute('skinWeight');
  let blends = 0;
  for (let i = 0; i < p.count; i++) {
    assert.ok(p.getZ(i) < 0.025 && p.getZ(i) > 0);
    assert.equal(j.getX(i), 3);
    assert.equal(j.getY(i), 1);
    assert.ok(Math.abs(w.getX(i) + w.getY(i) - 1) < 1e-5);
    if (w.getY(i) > 0.12) blends++;
  }
  assert.ok(blends > 0);
  g.dispose();
  shirt.dispose();
  hand.dispose();
});

test('baked contact changes only close occlusion, not a distant overhang or a flat unobstructed surface', () => {
  const floor = new T.PlaneGeometry(1, 1, 20, 20).rotateX(-Math.PI / 2),
    roof = new T.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2);
  const measure = (height: number, low: boolean) => {
    const cover = roof.clone().translate(0, height, 0),
      g = mergeGeometries([floor, cover]);
    const n = g.getAttribute('position').count;
    g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    bakeContactShade(g, 1, low);
    const c = g.getAttribute('color'),
      values = [c.getX(220), c.getX(0)];
    g.dispose();
    cover.dispose();
    return values;
  };
  for (const low of [true, false]) {
    const near = measure(0.075, low),
      far = measure(0.85, low);
    assert.ok(near[0] < far[0] - 0.15);
    assert.ok(Math.abs(near[1] - far[1]) < 0.001);
  }
  roof.dispose();
  floor.dispose();
});

test('shoulder plates close split normals, roll only the perimeter and keep blended joints', () => {
  const sheet = new T.PlaneGeometry(0.2, 0.2).translate(0.3, 1.6, 0).toNonIndexed();
  sheet.setIndex([0, 1, 2, 3, 4, 5]);
  const normal = sheet.getAttribute('normal');
  for (let i = 3; i < 6; i++) normal.setXYZ(i, 0, 0.6, 0.8);
  sheet.setAttribute('skinIndex', new T.Uint16BufferAttribute(Array(6).fill([8, 3, 0, 0]).flat(), 4));
  sheet.setAttribute('skinWeight', new T.Float32BufferAttribute(Array(6).fill([0.75, 0.25, 0, 0]).flat(), 4));
  for (const low of [false, true]) {
    const plate = shoulderIron([sheet], 8, 1.4, 1, false, low)!;
    const p = plate.getAttribute('position');
    const at = (i: number) => new T.Vector3().fromBufferAttribute(p, i);
    assert.deepEqual(at(1), at(3));
    assert.deepEqual(at(2), at(5));
    assert.equal(plate.index!.count, 6 + 4 * 12 * (low ? 1 : 2));
    plate.computeBoundingBox();
    assert.equal(plate.boundingBox!.max.x > 0.405, !low);
    for (let i = 0; i < p.count; i++) {
      assert.equal(plate.getAttribute('skinIndex').getY(i), 3);
      assert.equal(plate.getAttribute('skinWeight').getX(i), 0.75);
      assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(plate.getAttribute('normal'), i).length() - 1) < 1e-5);
    }
    plate.dispose();
  }
  sheet.dispose();
});

test('coplanar triangles form one rock facet; the internal triangulation is not read as a chipped edge', () => {
  const g = new T.BoxGeometry(1, 1, 1).toNonIndexed(),
    { facets } = shardFacets(g);
  assert.equal(facets.length, 6);
  assert.ok(facets.every((f) => f.ids.length === 2 && f.edge.length === 4));
  g.dispose();
});

test('a dressed body still has one material, and the outline skins only its solid vertices', () => {
  registerClassContent();
  const lib = new RigLibrary(),
    cls = getClass('mage');
  const rig = lib.get(cls.visual, '', cls.key),
    lo = lib.get(cls.visual, '', cls.key, true);
  assert.equal(rig.body.groups.length, 0);
  assert.ok(lo.body.index!.count < rig.body.index!.count);
  const body = new T.SkinnedMesh(rig.body, new T.MeshStandardMaterial());
  const bones = rig.bones.map(() => new T.Bone());
  body.bind(new T.Skeleton(bones));
  const outline = new ActorContour(body, body);
  assert.equal(outline.show('soft', 0xffffff, 2, 1), 1);
  const hull = body.getObjectByName('actor-silhouette') as T.SkinnedMesh,
    n = hull.geometry.getAttribute('position').count;
  assert.ok(n < rig.body.getAttribute('position').count);
  assert.equal(hull.geometry.getAttribute('skinWeight').count, n);
  assert.equal(hull.geometry.getAttribute('skinIndex').count, n);
  assert.equal(hull.skeleton, body.skeleton);
  outline.dispose();
  body.skeleton.dispose();
  body.material.dispose();
  lib.dispose();
});

test('a hunched or teleported actor keeps its pins on the shoulders and its hem below them', () => {
  const actor = new T.Group(),
    anchor = new T.Bone();
  anchor.position.y = 1.75;
  anchor.rotation.x = 1.38;
  actor.add(anchor);
  const rest: T.Vector3[] = [],
    bones = [anchor];
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 3; col++) {
      rest.push(new T.Vector3((col - 1) * 0.19, -row * 0.3, -0.055 * row));
      const bone = new T.Bone();
      bone.position.copy(rest.at(-1)!);
      anchor.add(bone);
      bones.push(bone);
    }
  const cloth = new ClothMotion([
    {
      kind: 'cape',
      anchor: 0,
      columns: 3,
      rows: 4,
      rest,
      bones: rest.map((_, i) => i + 1),
      links: clothLinks(rest, 3, 4, false),
    },
  ]);
  for (const x of [0, 7]) {
    actor.position.x = x;
    actor.updateMatrixWorld(true);
    cloth.update(bones, actor, 1 / 60, 0, false);
    const pin = bones[2].getWorldPosition(new T.Vector3()),
      hem = bones[11].getWorldPosition(new T.Vector3());
    assert.ok(pin.y - hem.y > 0.53);
    assert.ok(hem.y > 0);
    assert.deepEqual(bones[2].position.toArray(), rest[1].toArray());
    const held = bones[11].position.clone();
    cloth.update(bones, actor, 0, 0, true);
    assert.ok(held.distanceTo(bones[11].position) < 1e-8);
  }
});
