import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { DungeonLayout } from '../../src/core/types';
import { buildLayout } from '../../src/run/layout';
import { roomCells } from '../../src/view/rooms';
import {
  CELL, FLAT_MAX_H, GRASS_FIELDS, OPEN_MAX_H, VERGE_MAX_H, VERGE_REACH, gardenFlagAt, grassKeep, planVegetation, vegBudget, vegTier,
  type Inst, type VegPlan, type VegTier,
} from '../../src/view/vegplan';
import { installTestContent } from '../run/helpers';

installTestContent();

const LIGHT = { keyDir: { x: 0.42 / 1.1352, y: 1 / 1.1352, z: 0.3 / 1.1352 }, lampColor: 0xffb466, lampScale: 1.25, fillScale: 0.55 };
const L: DungeonLayout = buildLayout('dg.moonwake', 7);
const plans = new Map<VegTier, VegPlan>();
const planOf = (tier: VegTier): VegPlan => {
  let p = plans.get(tier);
  if (!p) {
    p = planVegetation(L, tier, LIGHT);
    plans.set(tier, p);
  }
  return p;
};

/**
 * Floor cells nothing may grow on: door cells, roofed halls, the boss room and stair treads. The stair rule (a step of
 * 2 cm to 0.75 m to a neighbour) is the same rule the plan uses, restated here; the other three come from the layout.
 */
function forbiddenCells(): Set<number> {
  const out = new Set<number>();
  const { cols, rows } = L;
  for (const d of L.doors) for (const i of d.cells) out.add(i);
  const owner = roomCells(L);
  for (let i = 0; i < owner.length; i++) {
    const k = owner[i];
    if (k >= 0 && (L.rooms[k].ceiling === 'hall' || L.rooms[k].kind === 'boss')) out.add(i);
  }
  const E = L.elevation;
  if (E) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (L.tiles[i] !== 1) continue;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const cc = c + dc;
        const rr = r + dr;
        if (cc < 0 || rr < 0 || cc >= cols || rr >= rows || L.tiles[rr * cols + cc] !== 1) continue;
        const dv = Math.abs(E[rr * cols + cc] - E[i]);
        if (dv > 0.02 && dv <= 0.75) out.add(i);
      }
    }
  }
  return out;
}

function cellOfXZ(x: number, z: number): number {
  const c = Math.floor((x - L.origin.x) / L.cell);
  const r = Math.floor((z - L.origin.z) / L.cell);
  return c >= 0 && r >= 0 && c < L.cols && r < L.rows ? r * L.cols + c : -1;
}

test('vegetation plan: the same layout gives the same plan', () => {
  const a = planVegetation(L, 'medium', LIGHT);
  const b = planVegetation(L, 'medium', LIGHT);
  for (const k of ['grass', 'flowers', 'posies', 'ferns', 'ivy', 'leaves', 'silhouettes'] as const) {
    assert.equal(a[k].n, b[k].n, k + ' count');
    assert.deepEqual(a[k].data.subarray(0, a[k].n * a[k].stride), b[k].data.subarray(0, b[k].n * b[k].stride), k + ' data');
  }
  assert.ok(a.grass.n > 20000, 'a real lawn on medium (' + a.grass.n + ' blades)');
  assert.ok(a.stats.trees >= 1 && a.leaves.n >= a.stats.trees * 200, 'every tree has a crown of several hundred cards');
  assert.ok(a.silhouettes.n > 20, 'tree silhouettes beyond the walls');
});

test('vegetation plan: nothing grows on stairs, door cells, roofed halls or the boss nave', () => {
  const bad = forbiddenCells();
  assert.ok(bad.size > 100, 'the layout has forbidden cells to check');
  for (const tier of ['low', 'medium', 'high'] as const) {
    const p = planOf(tier);
    for (const [name, inst] of [['grass', p.grass], ['ferns', p.ferns], ['flowers', p.flowers], ['posies', p.posies]] as [string, Inst][]) {
      for (let i = 0; i < inst.n; i++) {
        // instances on a prop (planter bed, tree ring) carry no floor cell; check them by where they stand
        const cell = inst.cells[i] >= 0 ? inst.cells[i] : cellOfXZ(inst.get(i, 'x'), inst.get(i, 'z'));
        if (cell < 0) continue;
        assert.ok(!bad.has(cell), tier + ' ' + name + ' ' + i + ' on forbidden cell ' + cell);
        if (inst.cells[i] >= 0) assert.notEqual(p.cellClass[cell], CELL.none, tier + ' ' + name + ' on a non-growing cell');
      }
    }
  }
});

test('vegetation plan: per-quality budgets', () => {
  for (const tier of ['low', 'medium', 'high'] as const) {
    const p = planOf(tier);
    const B = vegBudget(tier);
    assert.ok(p.grass.n <= B.blades, tier + ' blades ' + p.grass.n + ' <= ' + B.blades);
    assert.ok(p.flowers.n <= B.flowers + 300, tier + ' flowers');
    assert.ok(p.posies.n <= B.posies, tier + ' posies');
    assert.ok(p.ferns.n <= B.ferns + 100, tier + ' ferns');
    assert.ok(p.ivy.n <= B.ivy, tier + ' ivy');
    assert.ok(p.silhouettes.n <= B.silhouettes, tier + ' silhouettes');
  }
  assert.ok(vegBudget('low').blades <= 12000);
  assert.equal(planOf('low').ivy.n, 0, 'no creepers on low');
  assert.ok(vegBudget('medium').blades <= 90000);
  assert.ok(vegBudget('high').blades <= 180000);
  assert.ok(planOf('low').grass.n < planOf('medium').grass.n && planOf('medium').grass.n <= planOf('high').grass.n);
  assert.equal(vegTier({ ambientCount: 160 }), 'low');
  assert.equal(vegTier({ ambientCount: 340 }), 'medium');
  assert.equal(vegTier({ ambientCount: 520 }), 'high');
});

test('vegetation plan: lamp posts in open floor keep only a low ring of tufts (telegraphs draw over it)', () => {
  assert.ok(OPEN_MAX_H < FLAT_MAX_H, 'open-floor blades are always under the flattened height');
  // the lantern posts of the bailey's avenue and courts: more than 3 m from any wall, ledge or other prop
  const posts = L.props.filter((q) => q.kind === 'lamp' && L.props.every((o) => o === q || Math.hypot(o.pos.x - q.pos.x, o.pos.z - q.pos.z) > 3)).filter((q) => {
    for (let a = 0; a < 8; a++) {
      const i = cellOfXZ(q.pos.x + Math.cos((a * Math.PI) / 4) * 3, q.pos.z + Math.sin((a * Math.PI) / 4) * 3);
      if (i < 0 || L.tiles[i] !== 1) return false;
    }
    return true;
  });
  assert.ok(posts.length >= 4, 'free-standing lamp posts: ' + posts.length);
  for (const tier of ['low', 'medium', 'high'] as VegTier[]) {
    const p = planOf(tier);
    const near = (x: number, z: number): boolean => posts.some((q) => Math.hypot(x - q.pos.x, z - q.pos.z) < 1.6);
    const g = p.grass;
    let ring = 0;
    for (let i = 0; i < g.n; i++) {
      if (!near(g.get(i, 'x'), g.get(i, 'z'))) continue;
      ring++;
      assert.ok(g.get(i, 'h') < FLAT_MAX_H, tier + ': tuft at a lamp post is ' + g.get(i, 'h').toFixed(3) + ' m');
    }
    if (tier !== 'low') assert.ok(ring > 0, tier + ': the posts keep their ring of tufts');
    for (let i = 0; i < p.ferns.n; i++) assert.ok(!near(p.ferns.get(i, 'x'), p.ferns.get(i, 'z')), tier + ': fern at a lamp post');
    for (let i = 0; i < p.flowers.n; i++) {
      if (near(p.flowers.get(i, 'x'), p.flowers.get(i, 'z'))) assert.ok(p.flowers.get(i, 'height') < FLAT_MAX_H, tier + ': tall flower at a lamp post');
    }
  }
});

test('vegetation plan: blades stay short in the open floor and the lawn keeps off the flags', () => {
  const p = planOf('high');
  const g = p.grass;
  const hi = GRASS_FIELDS.indexOf('h');
  let open = 0;
  let tall = 0;
  for (let i = 0; i < g.n; i++) {
    const x = g.get(i, 'x');
    const z = g.get(i, 'z');
    const h = g.data[i * g.stride + hi];
    assert.ok(h > 0 && h <= VERGE_MAX_H + 1e-6, 'blade height ' + h);
    if (p.obstacleDistance(x, z) > VERGE_REACH) {
      open++;
      assert.ok(h <= OPEN_MAX_H + 1e-6, 'open-floor blade at ' + x.toFixed(2) + ',' + z.toFixed(2) + ' is ' + h.toFixed(3) + ' m');
    } else if (h > 0.35) tall++;
    if (g.cells[i] >= 0 && p.cellClass[g.cells[i]] === CELL.lawn) assert.ok(!gardenFlagAt(x, z), 'lawn blade on a flag');
  }
  assert.ok(open > 1000, 'most of the lawn is open floor');
  assert.ok(tall > 100, 'the verges stand tall');
  // flowers in the open floor are low heads, never spikes over a telegraph
  const f = p.flowers;
  for (let i = 0; i < f.n; i++) {
    if (f.cells[i] < 0) continue;
    if (p.obstacleDistance(f.get(i, 'x'), f.get(i, 'z')) > VERGE_REACH) assert.ok(f.get(i, 'height') <= OPEN_MAX_H + 1e-6, 'open-floor flower ' + f.get(i, 'height'));
  }
  // posies are low drifts off the flags, gathering under the trees and round the well
  const po = p.posies;
  assert.ok(po.n > 300, 'the lawn has drifts of blossom: ' + po.n);
  const hearts = L.props.filter((q) => q.kind === 'tree' || q.kind === 'fountain');
  let near = 0;
  for (let i = 0; i < po.n; i++) {
    const x = po.get(i, 'x');
    const z = po.get(i, 'z');
    assert.ok(po.get(i, 'height') <= OPEN_MAX_H + 1e-6, 'posy ' + po.get(i, 'height'));
    assert.ok(!gardenFlagAt(x, z, 0), 'posy on a flag at ' + x.toFixed(2) + ',' + z.toFixed(2));
    if (hearts.some((q) => Math.hypot(q.pos.x - x, q.pos.z - z) < 6.5)) near++;
  }
  assert.ok(near > po.n * 0.25, 'drifts gather near trees and the well: ' + near + ' of ' + po.n);
});

test('vegetation plan: silhouettes stand only in the void, creepers keep off doors and windows', () => {
  const p = planOf('medium');
  const s = p.silhouettes;
  for (let i = 0; i < s.n; i++) {
    const x = s.get(i, 'x');
    const z = s.get(i, 'z');
    const c = Math.floor((x - L.origin.x) / L.cell);
    const r = Math.floor((z - L.origin.z) / L.cell);
    // at least two cells of void all round the trunk
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const cc = c + dc;
      const rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= L.cols || rr >= L.rows) continue;
      assert.equal(L.tiles[rr * L.cols + cc], 0, 'silhouette ' + i + ' next to a built cell');
    }
  }
  const iv = p.ivy;
  assert.ok(iv.n > 500, 'ivy on the court walls');
  for (let i = 0; i < iv.n; i++) {
    const x = iv.get(i, 'x');
    const z = iv.get(i, 'z');
    for (const d of L.doors) assert.ok(Math.hypot(x - d.pos.x, z - d.pos.z) > d.width / 2 + 2, 'ivy over a door');
    for (const w of L.props) if (w.kind === 'window') assert.ok(Math.hypot(x - w.pos.x, z - w.pos.z) > 3, 'ivy over a window');
  }
});

test('vegetation: distance thinning is monotonic and never drops a chunk entirely', () => {
  let prev = 2;
  for (let d = 0; d < 200; d += 5) {
    const k = grassKeep(d);
    assert.ok(k <= prev && k > 0.1 && k <= 1);
    prev = k;
  }
  assert.equal(grassKeep(0), 1);
});
