import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { DungeonLayout } from '../../src/core/types';
import { cameraBlocked, isOpenLayout, layoutBlocked, CameraRig } from '../../src/view/camera';
import { groundOf, groundUnder, groundY, isFlatGround } from '../../src/view/ground';
import { buildLayout } from '../../src/run/layout';
import { listDungeons } from '../../src/run/index';
import { TUNING } from '../../src/core/tuning';
import type { Settings } from '../../src/core/types';

const SETTINGS: Settings = { masterVolume: 1, sfxVolume: 1, musicVolume: 1, shake: 1, reduceFlash: false, mouseSensitivity: 1, invertY: false, quality: 'medium', showDamageNumbers: true, fov: 62 };

/**
 * 1 m cells, 20 × 12. Columns 0-5 lower floor (0 m), 6-9 a ramp rising 0.5 m per cell, 10-13 a terrace (2.5 m),
 * then a ledge column (14) and a lower floor beyond it (15-18, 0 m); the last column is void, row 0 and row 11 walls.
 */
function terraced(sky = true): DungeonLayout {
  const cols = 20;
  const rows = 12;
  const n = cols * rows;
  const tiles = new Uint8Array(n);
  const solid = new Uint8Array(n);
  const elevation = new Float32Array(n);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      let t = 1;
      let e = 0;
      if (c <= 5) e = 0;
      else if (c <= 9) e = (c - 5) * 0.5;
      else if (c <= 13) e = 2.5;
      else if (c === 14) { t = 3; e = 2.5; }
      if (c === 19) t = 0;
      if (r === 0 || r === rows - 1) t = 2;
      tiles[i] = t;
      solid[i] = t === 1 ? 0 : 1;
      elevation[i] = t === 0 ? 0 : e;
    }
  }
  return {
    cols, rows, cell: 1, origin: { x: 0, z: 0 }, tiles, solid, elevation,
    theme: { wallHeight: 8, ledgeHeight: 1.1, ...(sky ? { sky: { zenith: 0, horizon: 0, orb: 0xffffff, stars: true } } : {}) },
    rooms: [], doors: [], props: [], lights: [],
  } as unknown as DungeonLayout;
}

function flat(): DungeonLayout {
  const L = terraced(false) as unknown as Record<string, unknown>;
  delete L.elevation;
  return L as unknown as DungeonLayout;
}

test('groundY is 0 everywhere without elevation, and groundOf returns the flat singleton', () => {
  const L = flat();
  for (const [x, z] of [[1, 1], [7.3, 5.2], [12, 6], [-5, -5], [Number.NaN, 2]]) assert.equal(groundY(L, x, z), 0);
  assert.ok(isFlatGround(groundOf(L)));
  assert.ok(!isFlatGround(groundOf(terraced())));
});

test('groundY interpolates along a ramp (bilinear over cell centres)', () => {
  const L = terraced();
  // cell centres: c=5 at x 5.5 (0 m), c=6 at 6.5 (0.5 m), c=7 at 7.5 (1.0 m)
  assert.ok(Math.abs(groundY(L, 6.5, 5.5) - 0.5) < 1e-6);
  assert.ok(Math.abs(groundY(L, 7.0, 5.5) - 0.75) < 1e-6);
  assert.ok(Math.abs(groundY(L, 7.0, 5.2) - 0.75) < 1e-6, 'no change across z on a ramp running along x');
  // monotone up the ramp
  let prev = -1;
  for (let x = 5.5; x <= 9.5; x += 0.25) {
    const y = groundY(L, x, 6);
    assert.ok(y >= prev - 1e-9, 'ramp height falls at x ' + x);
    prev = y;
  }
});

test('groundY does not bleed across a ledge drop', () => {
  const L = terraced();
  // the lower floor right beside the ledge (c 15, centre 15.5) stays at 0, and the terrace edge (c 13) at 2.5
  assert.equal(groundY(L, 15.1, 6), 0);
  assert.equal(groundY(L, 15.5, 6), 0);
  assert.equal(groundY(L, 13.9, 6), 2.5);
  // the footprint sampler takes the higher side only when the radius actually reaches it
  assert.equal(groundUnder(groundOf(L), 16.5, 6, 0.4), 0);
});

test('cameraBlocked: a wall blocks at any height, a ledge only below its parapet, void never', () => {
  const L = terraced();
  assert.ok(isOpenLayout(L));
  assert.equal(cameraBlocked(L, 3.5, 0.5, 2), true, 'wall');
  assert.equal(cameraBlocked(L, 3.5, 0.5, 50), true, 'wall is tall');
  assert.equal(cameraBlocked(L, 14.5, 6, 3.0), true, 'inside the ledge parapet');
  assert.equal(cameraBlocked(L, 14.5, 6, 4.5), false, 'above the ledge parapet');
  assert.equal(cameraBlocked(L, 19.5, 6, -10), false, 'void');
  assert.equal(cameraBlocked(L, 12, 6, 2.0), true, 'under the terrace surface');
  assert.equal(cameraBlocked(L, 12, 6, 4.0), false, 'over the terrace');
  assert.equal(cameraBlocked(L, -3, 6, 4), false, 'outside the grid is open sky for open layouts');
  // enclosed layouts keep the grid rule exactly
  const E = flat();
  assert.ok(!isOpenLayout(E));
  for (const [x, z] of [[3.5, 0.5], [14.5, 6], [19.5, 6], [-3, 6], [4, 4]]) assert.equal(cameraBlocked(E, x, z, 3), layoutBlocked(E, x, z));
});

test('CameraRig on an open layout never ends inside a wall, and follows the ground up a ramp', () => {
  const L = terraced();
  const rig = new CameraRig(SETTINGS);
  rig.setSize(1280, 720);
  const spots: [number, number][] = [[2, 2], [8, 6], [12, 10], [16, 2], [17.5, 6]];
  for (const [x, z] of spots) {
    for (let k = 0; k < 8; k++) {
      rig.yaw = (k / 8) * Math.PI * 2;
      for (let f = 0; f < 90; f++) rig.update(1 / 60, { x, z }, L, false);
      const p = rig.camera.position;
      assert.ok(Number.isFinite(p.x + p.y + p.z));
      assert.ok(!cameraBlocked(L, p.x, p.z, p.y), 'camera inside a wall at ' + p.x.toFixed(2) + ',' + p.y.toFixed(2) + ',' + p.z.toFixed(2));
    }
  }
  // standing on the terrace, the pivot sits above the terrace floor
  for (let f = 0; f < 240; f++) rig.update(1 / 60, { x: 12, z: 6 }, L, false);
  assert.ok(Math.abs(rig.pivot.y - (2.5 + TUNING.camera.height)) < 0.05, 'pivot height ' + rig.pivot.y);
});

test('the view-independent parts handle every listed dungeon', () => {
  for (const d of listDungeons()) {
    const L = buildLayout(d.id, 1);
    const g = groundOf(L);
    let maxStep = 0;
    for (let r = 1; r < L.rows - 1; r += 3) {
      for (let c = 1; c < L.cols - 1; c += 3) {
        const y = g(c + 0.5, r + 0.5);
        assert.ok(Number.isFinite(y), d.id + ' ground at ' + c + ',' + r);
        if (L.tiles[r * L.cols + c] === 1 && L.tiles[r * L.cols + c + 1] === 1) maxStep = Math.max(maxStep, Math.abs(g(c + 1.5, r + 0.5) - y));
        cameraBlocked(L, c + 0.5, r + 0.5, y + 2);
      }
    }
    if (!L.elevation) assert.ok(isFlatGround(g), d.id + ' without elevation must stay flat');
    // a walkable step between neighbouring floor cells is never a cliff
    assert.ok(maxStep <= 1.0, d.id + ' ground jumps ' + maxStep + ' between neighbouring floor cells');
  }
});
