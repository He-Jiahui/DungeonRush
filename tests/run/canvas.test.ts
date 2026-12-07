/**
 * The layout canvas: the open-air features (ledges, elevation, ramps, big prop footprints, arches) and proof that the
 * two founding dungeons, which use none of them, still rasterise byte for byte as they did before those features.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashString } from '../../src/core/math';
import { MAX_FLOOR_STEP } from '../../src/core/types';
import type { DungeonLayout } from '../../src/core/types';
import { buildLayout } from '../../src/run';
import { LayoutCanvas, PROP_FOOTPRINTS } from '../../src/run/canvas';

const THEME = { id: 't', name: 't', floor: 0, wall: 0, trim: 0, accent: 0, fog: 0, fogDensity: 0, ambient: 0, key: 0, glow: 0, wallHeight: 4 };

/** everything the sim and view read from a layout */
function fullDigest(l: DungeonLayout): number {
  const s = Array.from(l.tiles).join('') + '|' + Array.from(l.solid).join('') + '|' + JSON.stringify(l.props) + JSON.stringify(l.lights)
    + JSON.stringify(l.rooms) + JSON.stringify(l.doors) + String(l.elevation === undefined);
  return hashString(s);
}

/**
 * Digests of the founding dungeons computed from the canvas as committed before the open-air features (76617d5).
 * If Emberfall's or Reliquary's own blueprint is edited on purpose, refresh these numbers.
 */
const GOLDEN: Record<string, number> = {
  'dg.emberfall#1': 4098066705, 'dg.emberfall#2': 3632257561, 'dg.emberfall#3': 2213206904, 'dg.emberfall#7': 2336233831,
  'dg.emberfall#42': 1594854415, 'dg.emberfall#1234': 1798799552, 'dg.emberfall#99991': 427941957,
  'dg.reliquary#1': 1273084734, 'dg.reliquary#2': 3856840234, 'dg.reliquary#3': 4276818906, 'dg.reliquary#7': 2953053443,
  'dg.reliquary#42': 538830778, 'dg.reliquary#1234': 4269535003, 'dg.reliquary#99991': 1576492182,
};

test('the founding dungeons are byte-identical to their pre-citadel layouts (no elevation, no ledges, no new rooms fields)', () => {
  for (const [key, want] of Object.entries(GOLDEN)) {
    const [id, seed] = key.split('#');
    const l = buildLayout(id, Number(seed));
    assert.equal(l.elevation, undefined, key + ' has no elevation');
    assert.ok(!l.tiles.includes(3), key + ' has no ledges');
    for (const r of l.rooms) assert.ok(r.zone === undefined && r.wallHeight === undefined && r.ceiling === undefined);
    assert.equal(fullDigest(l), want, key + ' changed');
  }
});

test('ledgeRect makes solid ledge tiles; openEdge turns boundary walls into ledges; carving never re-floors a ledge', () => {
  const c = new LayoutCanvas(30, 20);
  c.room('a', 'start', 'A', { x: 5, z: 5 }, { x: 5, z: 5 });
  c.rect(2, 2, 14, 18);
  c.ledgeRect(8, 2, 9, 18); // a balustrade across the room
  c.rect(8, 2, 9, 18); // carving over it again does nothing
  c.room('b', 'pack', 'B', { x: 20, z: 10 }, { x: 20, z: 10 });
  c.rect(16, 2, 28, 18);
  c.openEdge(16, 0, 30, 20);
  c.door('a>b', 'gate', 14, 8, 16, 12, true);
  const l = c.finish('test', THEME, { x: 5, z: 5 }, 0);
  const at = (x: number, z: number): number => l.tiles[z * l.cols + x];
  assert.equal(at(8, 10), 3);
  assert.equal(l.solid[10 * l.cols + 8], 1, 'ledges block like walls');
  assert.equal(at(1, 10), 2, 'room a is closed by walls');
  assert.equal(at(28, 10), 3, 'room b ends in a ledge');
  assert.equal(at(16, 1), 3, 'open edge reaches the corner');
  assert.equal(at(15, 1), 2, 'outside the open-edge rect a boundary is still a wall');
  assert.equal(l.elevation, undefined, 'no elevation call → no elevation output');
});

test('elevation: room floors, ramps in half steps, walls and ledges take the highest bordering floor', () => {
  const c = new LayoutCanvas(40, 20);
  c.room('low', 'start', 'Low', { x: 5, z: 10 }, { x: 5, z: 10 }, [], { floor: 0, zone: 'Ward', wallHeight: 7, ceiling: 'hall' });
  c.rect(2, 4, 12, 16);
  c.rect(12, 6, 20, 14);
  c.ramp(12, 6, 20, 14, 0, 3, 'x');
  c.ledgeRect(12, 5, 20, 6);
  c.room('high', 'pack', 'High', { x: 28, z: 10 }, { x: 28, z: 10 }, [], { floor: 3 });
  c.rect(20, 4, 36, 16);
  c.ledgeRect(12, 14, 20, 15);
  const l = c.finish('test', THEME, { x: 5, z: 10 }, 0);
  assert.ok(l.elevation);
  const h = (x: number, z: number): number => l.elevation![z * l.cols + x];
  assert.equal(h(5, 10), 0);
  assert.equal(h(28, 10), 3);
  assert.ok(Math.abs(h(12, 10) - 3 * 0.5 / 8) < 1e-6 && Math.abs(h(19, 10) - 3 * 7.5 / 8) < 1e-6, 'ramp cells interpolate in half steps');
  for (let x = 2; x < 36; x++) for (const z of [10]) assert.ok(Math.abs(h(x + 1, z) - h(x, z)) <= MAX_FLOOR_STEP + 1e-6);
  assert.equal(h(36, 10), 3, 'wall takes the floor it borders');
  assert.ok(Math.abs(h(19, 5) - 3) < 1e-6, 'ledge takes the highest bordering floor (the upper room)');
  const low = l.rooms[0];
  assert.equal(low.zone, 'Ward');
  assert.equal(low.wallHeight, 7);
  assert.equal(low.ceiling, 'hall');
  assert.equal(l.rooms[1].zone, undefined);
});

test('elevation: a cliff between walkable cells throws, the same cliff behind a ledge does not', () => {
  const build = (withLedge: boolean): DungeonLayout => {
    const c = new LayoutCanvas(30, 12);
    c.room('a', 'start', 'A', { x: 4, z: 6 }, { x: 4, z: 6 }, [], { floor: 0 });
    c.rect(2, 2, 14, 10);
    c.room('b', 'pack', 'B', { x: 20, z: 6 }, { x: 20, z: 6 }, [], { floor: 2 });
    c.rect(14, 2, 28, 10);
    if (withLedge) c.ledgeRect(14, 2, 15, 9);
    return c.finish('test', THEME, { x: 4, z: 6 }, 0);
  };
  assert.throws(() => build(false), /floor step/);
  // with the ledge the two floors still meet at z = 9, so that must throw too; a full-height ledge is fine
  assert.throws(() => build(true), /floor step/);
  const c = new LayoutCanvas(30, 12);
  c.room('a', 'start', 'A', { x: 4, z: 6 }, { x: 4, z: 6 }, [], { floor: 0 });
  c.rect(2, 2, 14, 10);
  c.room('b', 'pack', 'B', { x: 20, z: 6 }, { x: 20, z: 6 }, [], { floor: 2 });
  c.rect(14, 2, 28, 10);
  c.ledgeRect(14, 2, 15, 10);
  assert.ok(c.finish('test', THEME, { x: 4, z: 6 }, 0).elevation);
});

test('big props use their standard footprints and the clearance rules; arches carry their span', () => {
  const c = new LayoutCanvas(60, 40);
  c.room('a', 'start', 'A', { x: 30, z: 20 }, { x: 5, z: 5 });
  c.rect(2, 2, 58, 38);
  assert.ok(c.place('colossus', { x: 20, z: 20 }, 0, 1));
  assert.equal(c.place('column', { x: 23, z: 20 }, 0, 1), false, 'too close to the colossus');
  assert.equal(c.place('column', { x: 3, z: 20 }, 0, 1), false, 'too close to the wall');
  assert.ok(c.place('bookshelf', { x: 40, z: 10 }, 0, 1));
  assert.ok(c.place('bookshelf', { x: 48, z: 20 }, Math.PI / 2, 1));
  assert.ok(c.arch({ x: 40, z: 30 }, 0, 6, 1, 0.6), 'arch with solid piers');
  assert.ok(c.arch({ x: 10, z: 30 }, 0, 6, 1), 'decorative arch');
  const l = c.finish('test', THEME, { x: 5, z: 5 }, 0);
  const solid = (x: number, z: number): number => l.solid[Math.floor(z) * l.cols + Math.floor(x)];
  // colossus radius 2.6: cells inside are solid, a cell 3.5 m away is not
  assert.equal(solid(20, 20), 1);
  assert.equal(solid(22, 20), 1);
  assert.equal(solid(23.6, 20), 0);
  // bookshelf yaw 0 is long across X (half 2.0) and thin across Z (half 0.55)
  assert.equal(solid(41.5, 10), 1);
  assert.equal(solid(40, 11.5), 0);
  // rotated a quarter turn it is long across Z
  assert.equal(solid(48, 21.5), 1);
  assert.equal(solid(49.5, 20), 0);
  // arch piers stand just outside the 6 m opening; the opening stays walkable
  assert.equal(solid(40, 30), 0);
  assert.equal(solid(43.6, 30), 1);
  assert.equal(solid(36.4, 30), 1);
  const arches = l.props.filter((p) => p.kind === 'arch');
  assert.deepEqual(arches.map((a) => [a.span, a.solid]), [[6, true], [6, false]]);
  assert.equal(solid(13.6, 30), 0, 'decorative arch blocks nothing');
  for (const k of Object.keys(PROP_FOOTPRINTS)) assert.ok(['column', 'colossus', 'fountain', 'bell', 'tree', 'tomb', 'bookshelf', 'planter'].includes(k));
});
