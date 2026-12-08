import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../../src/core/math';
import type { DungeonLayout, Vec2 } from '../../src/core/types';
import { floodFrom, reached } from '../../src/run/validate';
import { GridNav, getNav } from '../../src/ai/nav';
import { createWorld } from '../../src/sim';
import { makeTestLayout } from '../../src/sim/testing';

function solidAt(layout: DungeonLayout, p: Vec2): boolean {
  const c = Math.floor((p.x - layout.origin.x) / layout.cell);
  const r = Math.floor((p.z - layout.origin.z) / layout.cell);
  if (c < 0 || r < 0 || c >= layout.cols || r >= layout.rows) return true;
  return layout.solid[r * layout.cols + c] !== 0;
}

/** walk the polyline at 2 cm steps: no sample may sit in a solid cell */
function assertPathClear(layout: DungeonLayout, from: Vec2, path: Vec2[]): void {
  let prev = from;
  for (const p of path) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z), 'finite waypoint');
    const n = Math.ceil(Math.hypot(p.x - prev.x, p.z - prev.z) / 0.02);
    for (let i = 0; i <= n; i++) {
      const t = n === 0 ? 0 : i / n;
      const q = { x: prev.x + (p.x - prev.x) * t, z: prev.z + (p.z - prev.z) * t };
      assert.ok(!solidAt(layout, q), 'path crosses a solid cell at ' + q.x.toFixed(2) + ',' + q.z.toFixed(2));
    }
    prev = p;
  }
}

test('path goes around a wall through the gap and never crosses solids', () => {
  // wall at column 15 from row 0 to row 14; the gap is rows 15..18
  const layout = makeTestLayout(30, 20, { walls: [{ c0: 15, r0: 0, c1: 15, r1: 14 }] });
  const nav = new GridNav(layout);
  const from = { x: 5.5, z: 5.5 };
  const to = { x: 25.5, z: 5.5 };
  const path = nav.findPath(from, to);
  assert.ok(path, 'path exists');
  assert.deepEqual(path[path.length - 1], to, 'ends exactly at the goal');
  assert.ok(path.some((p) => p.z > 15), 'detours through the gap');
  assertPathClear(layout, from, path);
  // smoothing: far fewer waypoints than grid cells
  assert.ok(path.length <= 6, 'smoothed to ' + path.length + ' waypoints');
});

test('no diagonal corner cutting between two touching blocks', () => {
  // two solid cells meeting only at a corner: (10,10) and (11,9)
  const layout = makeTestLayout(20, 20, { walls: [{ c0: 10, r0: 10, c1: 10, r1: 10 }, { c0: 11, r0: 9, c1: 11, r1: 9 }] });
  const nav = new GridNav(layout);
  const from = { x: 10.5, z: 9.5 };
  const to = { x: 11.5, z: 10.5 };
  const path = nav.findPath(from, to);
  assert.ok(path);
  assertPathClear(layout, from, path);
  assert.ok(path.length >= 2, 'goes around instead of squeezing through the corner');
});

test('closed door is unreachable, opening it makes the far side reachable (door events invalidate)', () => {
  // full dividing wall at column 12 with a 3-cell door at rows 8..10
  const layout = makeTestLayout(24, 18, {
    walls: [
      { c0: 12, r0: 0, c1: 12, r1: 7 },
      { c0: 12, r0: 11, c1: 12, r1: 17 },
    ],
    door: { c0: 12, r0: 8, c1: 12, r1: 10, id: 'door.a', open: false },
  });
  const world = createWorld({ layout, seed: 1 });
  const nav = getNav(world);
  const a = { x: 4.5, z: 9 };
  const b = { x: 20.5, z: 9 };
  assert.equal(nav.reachable(a, b), false);
  assert.equal(nav.findPath(a, b), null);
  world.setDoorOpen('door.a', true);
  assert.equal(nav.reachable(a, b), true);
  const path = nav.findPath(a, b);
  assert.ok(path);
  assertPathClear(layout, a, path);
  world.setDoorOpen('door.a', false);
  assert.equal(nav.reachable(a, b), false, 'closing again is noticed');
  assert.equal(getNav(world), nav, 'cached per world');
});

test('reachable agrees with findPath and every path is clear on random grids', () => {
  const rng = makeRng(1234);
  for (let k = 0; k < 40; k++) {
    const walls = [];
    for (let i = 0; i < 14; i++) {
      const c0 = rng.int(1, 26);
      const r0 = rng.int(1, 18);
      walls.push(rng.chance(0.5) ? { c0, r0, c1: c0 + rng.int(0, 6), r1: r0 } : { c0, r0, c1: c0, r1: r0 + rng.int(0, 6) });
    }
    const layout = makeTestLayout(30, 22, { walls });
    const nav = new GridNav(layout);
    for (let q = 0; q < 6; q++) {
      const from = { x: rng.range(1, 29), z: rng.range(1, 21) };
      const to = { x: rng.range(1, 29), z: rng.range(1, 21) };
      if (solidAt(layout, from) || solidAt(layout, to)) continue;
      const path = nav.findPath(from, to);
      const expected = reached(layout, floodFrom(layout, from, 'current'), to);
      assert.equal(nav.reachable(from, to), expected);
      assert.equal(path !== null, expected);
      if (path) assertPathClear(layout, from, path);
    }
  }
});

test('moveToward steers an entity around a wall to the goal', async () => {
  const { registerSimContent } = await import('../../src/sim');
  const { makeTestMemberSpec } = await import('../../src/sim/testing');
  registerSimContent();
  const layout = makeTestLayout(30, 20, { walls: [{ c0: 15, r0: 0, c1: 15, r1: 14 }] });
  const world = createWorld({ layout, seed: 7 });
  const e = world.spawnPartyMember(makeTestMemberSpec('dps'), { x: 5.5, z: 5.5 });
  const nav = getNav(world);
  const goal = { x: 25.5, z: 5.5 };
  let arrived = false;
  for (let i = 0; i < 60 * 15 && !arrived; i++) {
    arrived = nav.moveToward(e, world, goal, { stopDist: 0.6 });
    assert.ok(Number.isFinite(e.intent.move.x) && Number.isFinite(e.intent.move.z));
    world.step(1 / 60);
  }
  assert.ok(arrived, 'arrived; ended at ' + e.pos.x.toFixed(1) + ',' + e.pos.z.toFixed(1));
});
