import { inBaileyBuildingLot } from './scenes/bailey-layout';
import type { DungeonLayout, PropDef } from '../core/types';
import { floorStyles } from './citadel';
import { roomAround, roomCells } from './rooms';
import { hash2, valueNoise } from './util';

/**
 * Where things grow in a citadel layout: a deterministic plan (same layout = same plan, no seed) of grass blades,
 * ground plants, creepers, tree canopies and the view-only tree silhouettes beyond the walls. Pure data: no rendering
 * and no DOM, so the rules can be tested in node. VegetationView (vegetation.ts) turns the plan into instanced meshes.
 *
 * Rules (the level-design side of it):
 *  - lawn on the cloister garth's turf (GARDEN paving), between the stepping flags the floor texture paints, never on
 *    the flags themselves, so the garth reads as a meadow and the flags stay a clean read for ground telegraphs;
 *  - a verge of taller grass and weeds at the feet of walls, parapets, tree rings, planters, the fountain kerb and
 *    other props in open courts; sparse tufts in cobble joints and on the rampart walk;
 *  - nothing on stairs and ramps, door cells, the paved avenue and cloister walk (beyond a hand's width of verge),
 *    roofed halls and the boss nave;
 *  - in the walkable middle of every room blades stay short (OPEN_MAX_H) and thin, so ground telegraphs, party rings
 *    and the enemies' feet keep reading; only within VERGE_REACH of an obstacle may they stand tall.
 */

export type VegTier = 'low' | 'medium' | 'high';

export interface VegBudget {
  /** grass tufts (instances; the view draws five thin blades per tuft) */
  blades: number;
  flowers: number;
  ferns: number;
  /** creeper leaf cards on walls and columns (0 = no creepers) */
  ivy: number;
  /** leaf-cluster cards per tree canopy */
  leavesPerTree: number;
  /** posies: low clusters of five blossoms in the lawn drifts */
  posies: number;
  /** view-only conifer silhouettes outside the playable area */
  silhouettes: number;
}

export function vegBudget(tier: VegTier): VegBudget {
  switch (tier) {
    case 'low':
      return { blades: 5000, flowers: 360, ferns: 220, ivy: 0, leavesPerTree: 300, silhouettes: 70, posies: 160 };
    case 'high':
      return { blades: 120000, flowers: 3600, ferns: 1500, ivy: 9000, leavesPerTree: 900, silhouettes: 200, posies: 2400 };
    default:
      return { blades: 70000, flowers: 2200, ferns: 950, ivy: 5200, leavesPerTree: 620, silhouettes: 150, posies: 1400 };
  }
}

/** the tier a quality profile asks for (ambientCount is 160 / 340 / 520 on low / medium / high) */
export function vegTier(q: { ambientCount: number }): VegTier {
  return q.ambientCount < 220 ? 'low' : q.ambientCount >= 480 ? 'high' : 'medium';
}

/** blades further than this from any obstacle are in the open floor: short and thin */
export const VERGE_REACH = 1.2;
/** a lamp post's verge reaches VERGE_REACH minus this (0.25 m), where blades are still under the flattened height */
export const LAMP_VERGE_BIAS = 0.95;
/** tallest blade allowed in the open floor (m) */
export const OPEN_MAX_H = 0.2;
/** blades and low heads under this height are drawn with their depth flattened onto the floor, under every decal */
export const FLAT_MAX_H = 0.26;
/** tallest verge blade (m) */
export const VERGE_MAX_H = 0.6;
/** grass chunk edge (m): one draw call per chunk, culled and thinned by distance */
export const CHUNK = 32;
/** plant chunk edge (m) */
export const PLANT_CHUNK = 64;

/** a growable floor cell's class */
export const CELL = { none: 0, lawn: 1, cobble: 2, rough: 3, joints: 4, walk: 5 } as const;

/** instance fields per kind; every instance list is a flat Float32Array with one row of these per instance */
export const GRASS_FIELDS = ['x', 'y', 'z', 'h', 'w', 'yaw', 'lean', 'dry', 'lit', 'seed', 'rank', 'wr', 'wg', 'wb'] as const;
export const PLANT_FIELDS = ['x', 'y', 'z', 'size', 'height', 'yaw', 'seed', 'lit', 'r', 'g', 'b', 'glow', 'wr', 'wg', 'wb', 'tilt'] as const;
export const LEAF_FIELDS = ['x', 'y', 'z', 'size', 'rot', 'seed', 'nx', 'ny', 'nz', 'lit', 'sway', 'bloom', 'wr', 'wg', 'wb', 'depth'] as const;
export const TREE_FIELDS = ['x', 'y', 'z', 'height', 'width', 'yaw', 'seed', 'tone'] as const;

export class Inst {
  readonly stride: number;
  data: Float32Array;
  n = 0;
  /** grid cell index of each instance (-1 = off the grid or not tied to a floor cell) */
  cells: Int32Array;
  constructor(readonly fields: readonly string[], cap = 1024) {
    this.stride = fields.length;
    this.data = new Float32Array(cap * this.stride);
    this.cells = new Int32Array(cap);
  }
  push(cell: number, ...v: number[]): number {
    if (this.n * this.stride + this.stride > this.data.length) {
      const d = new Float32Array(this.data.length * 2);
      d.set(this.data);
      this.data = d;
      const c = new Int32Array(this.cells.length * 2);
      c.set(this.cells);
      this.cells = c;
    }
    const o = this.n * this.stride;
    for (let k = 0; k < this.stride; k++) this.data[o + k] = v[k] ?? 0;
    this.cells[this.n] = cell;
    return this.n++;
  }
  get(i: number, field: string): number {
    return this.data[i * this.stride + this.fields.indexOf(field)];
  }
  /** keep the instances for which keep(i) is true (order preserved) */
  filter(keep: (i: number) => boolean): void {
    let w = 0;
    for (let i = 0; i < this.n; i++) {
      if (!keep(i)) continue;
      if (w !== i) {
        this.data.copyWithin(w * this.stride, i * this.stride, (i + 1) * this.stride);
        this.cells[w] = this.cells[i];
      }
      w++;
    }
    this.n = w;
  }
}

export interface LightParams {
  /** the scene key light direction (toward the light) */
  keyDir: { x: number; y: number; z: number };
  /** lantern tint, lantern and fill multipliers (lightLook) */
  lampColor: number;
  lampScale: number;
  fillScale: number;
}

export interface TreeCanopy {
  x: number;
  y: number;
  z: number;
  /** crown centre height above the tree's ground, horizontal and vertical crown radii */
  cy: number;
  rx: number;
  ry: number;
  scale: number;
}

export interface VegPlanStats {
  tier: VegTier;
  blades: number;
  bladesBeforeBudget: number;
  flowers: number;
  posies: number;
  ferns: number;
  ivy: number;
  leaves: number;
  trees: number;
  silhouettes: number;
  grassChunks: number;
  /** tallest blade standing further than VERGE_REACH from any obstacle */
  openMaxH: number;
  lawnCells: number;
}

export interface VegPlan {
  grass: Inst;
  flowers: Inst;
  /** low five-blossom clusters (same fields as flowers; the view draws a posy per instance) */
  posies: Inst;
  ferns: Inst;
  ivy: Inst;
  leaves: Inst;
  canopies: TreeCanopy[];
  silhouettes: Inst;
  stats: VegPlanStats;
  /** per grid cell growth class (CELL.*), for tests and debugging */
  cellClass: Uint8Array;
  /** distance (m, capped at 3) from a point to the nearest wall, ledge, void edge or prop footprint */
  obstacleDistance: (x: number, z: number) => number;
}

// ───────────────────────────── helpers ─────────────────────────────

/** hash of a float position and a salt, in [0,1) */
function h3(a: number, b: number, salt: number): number {
  return hash2(Math.floor(a * 7919) ^ Math.imul(salt, 0x9e3779b1), Math.floor(b * 6271) + salt * 131);
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
/** 0xRRGGBB to linear rgb */
export function hexLinear(hex: number): [number, number, number] {
  return [srgbToLinear(((hex >> 16) & 255) / 255), srgbToLinear(((hex >> 8) & 255) / 255), srgbToLinear((hex & 255) / 255)];
}
function mixLin(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
const smooth = (e0: number, e1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * True where the garden paving texture (citadel drawGarden: 512 px over 4 m, uv = world / 4, flipped in Y on upload)
 * paints a stepping flag: grass grows only on the turf around them. Mirrors the texture's own layout hash for hash.
 */
export function gardenFlagAt(x: number, z: number, inset = 3): boolean {
  const s = 512;
  const fu = x / 4 - Math.floor(x / 4);
  const fv = z / 4 - Math.floor(z / 4);
  const px = fu * s;
  const py = (1 - fv) * s;
  const rh = s / 4;
  const r = Math.min(3, Math.floor(py / rh));
  const ly = py - r * rh;
  if (ly < 8 + inset || ly > rh - 8 - inset) return false;
  let fx = -hash2(r, 85) * rh * 0.6;
  let k = 0;
  while (fx < s) {
    const w = rh * (0.75 + hash2(r * 19 + k, 86) * 0.6);
    if (hash2(r * 7 + k, 92) > 0.2) {
      // the turf creeping over the lower edge of the flag
      const creep = rh - 8 - 6 - hash2(k, r + 93) * 10;
      for (const p of [px, px + s]) {
        if (p >= fx + 8 + inset && p <= fx + w - 8 - inset && ly < creep) return true;
      }
    }
    fx += w;
    k++;
  }
  return false;
}

/** bias: metres added to the distance outside the footprint, so the verge round it stays narrow and low (lamp posts) */
interface Obstacle { kind: 'circle' | 'box'; x: number; z: number; r: number; hx: number; hz: number; c: number; s: number; bias?: number }

/** footprint of a prop for growth purposes (null = it does not shape the ground cover) */
function propObstacle(p: PropDef): Obstacle | null {
  const s = Number.isFinite(p.scale) && p.scale > 0 ? p.scale : 1;
  const circle = (r: number): Obstacle => ({ kind: 'circle', x: p.pos.x, z: p.pos.z, r: r * s, hx: 0, hz: 0, c: 1, s: 0 });
  switch (p.kind) {
    case 'tree': return circle(1.1);
    case 'fountain': return circle(2.6);
    case 'colossus': return circle(2.6);
    case 'column': return circle(0.9);
    case 'bell': return circle(2.2);
    // a lamp post stands in open combat floor (the bailey's avenue, the courts): it keeps a low ring of tufts at its
    // foot, never the tall verge, ferns or seed heads that would cover a ground telegraph
    case 'lamp': return { ...circle(0.34), bias: LAMP_VERGE_BIAS };
    case 'statue': case 'altar': case 'tomb': return circle(1.0);
    case 'pillar': return circle(0.6);
    case 'rubble': return circle(0.8);
    case 'planter':
      return { kind: 'box', x: p.pos.x, z: p.pos.z, r: 0, hx: 1.6 * s, hz: 0.7 * s, c: Math.cos(p.yaw || 0), s: Math.sin(p.yaw || 0) };
    default:
      return null;
  }
}

/** signed distance from a point to an obstacle's footprint (negative inside) */
function obstacleDist(o: Obstacle, x: number, z: number): number {
  if (o.kind === 'circle') {
    const d = Math.hypot(x - o.x, z - o.z) - o.r;
    return o.bias && d >= 0.07 ? d + o.bias : d;
  }
  const dx = x - o.x;
  const dz = z - o.z;
  // into the box frame (a yaw about +Y maps local x to (cos, -sin) and local z to (sin, cos))
  const lx = Math.abs(o.c * dx - o.s * dz) - o.hx;
  const lz = Math.abs(o.s * dx + o.c * dz) - o.hz;
  return Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) + Math.min(Math.max(lx, lz), 0);
}

// ───────────────────────────── the plan ─────────────────────────────

export function planVegetation(L: DungeonLayout, tier: VegTier, light: LightParams): VegPlan {
  const B = vegBudget(tier);
  const { cols, rows, tiles } = L;
  const cs = L.cell;
  const ox = L.origin.x;
  const oz = L.origin.z;
  const inG = (c: number, r: number): boolean => c >= 0 && r >= 0 && c < cols && r < rows;
  const tile = (c: number, r: number): number => (inG(c, r) ? tiles[r * cols + c] : 0);
  const el = (c: number, r: number): number => {
    const E = L.elevation;
    if (!E || !inG(c, r)) return 0;
    const v = E[r * cols + c];
    return Number.isFinite(v) ? v : 0;
  };
  const owner = roomCells(L);
  const paving = floorStyles(L, owner, el);
  const roomOf = (c: number, r: number): number => roomAround(L, owner, c, r, 2);

  // ── per-cell growth class ──
  const door = new Uint8Array(cols * rows);
  for (const d of L.doors) for (const i of d.cells) {
    const c = i % cols;
    const r = (i - c) / cols;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (inG(c + dc, r + dr)) door[(r + dr) * cols + c + dc] = 1;
  }
  // a room's base paving (what most of its floor is), to tell the avenue / walk apart from a plain paved court
  const roomBase = L.rooms.map((_room, k) => {
    const hist = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < owner.length; i++) if (owner[i] === k) hist[paving[i]]++;
    let best = 0;
    for (let s = 1; s < hist.length; s++) if (hist[s] > hist[best]) best = s;
    return best;
  });
  const ramp = (c: number, r: number): boolean => {
    const h = el(c, r);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (tile(c + dc, r + dr) !== 1) continue;
      const dv = Math.abs(el(c + dc, r + dr) - h);
      if (dv > 0.02 && dv <= 0.75) return true;
    }
    return false;
  };
  const cellClass = new Uint8Array(cols * rows);
  let lawnCells = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    if (tiles[i] !== 1 || door[i] || ramp(c, r)) continue;
    const k = roomOf(c, r);
    const room = k >= 0 ? L.rooms[k] : null;
    if (room && (room.ceiling === 'hall' || room.kind === 'boss')) continue;
    const s = paving[i];
    let cls: number = CELL.none;
    if (s === 2) cls = CELL.lawn;
    else if (s === 1) cls = CELL.cobble;
    else if (s === 4) cls = CELL.rough;
    else if (s === 0) cls = owner[i] >= 0 && roomBase[owner[i]] === 0 ? CELL.joints : CELL.walk;
    cellClass[i] = cls;
    if (cls === CELL.lawn) lawnCells++;
  }

  // ── obstacles: wall / ledge / void cells near a point, and prop footprints bucketed by area ──
  const obstacles: Obstacle[] = [];
  for (const p of L.props) {
    if (!Number.isFinite(p.pos.x + p.pos.z)) continue;
    const o = propObstacle(p);
    if (o) obstacles.push(o);
    if (p.kind === 'arch') {
      const span = Math.max(2, p.span ?? 6);
      const s = Number.isFinite(p.scale) && p.scale > 0 ? p.scale : 1;
      const c = Math.cos(p.yaw || 0);
      const sn = Math.sin(p.yaw || 0);
      for (const sx of [-1, 1]) {
        const lx = sx * (span / 2 + 0.5);
        obstacles.push({ kind: 'box', x: p.pos.x + lx * c, z: p.pos.z - lx * sn, r: 0, hx: 0.7, hz: 0.7 * s, c, s: sn });
      }
    }
  }
  const OB = 4;
  const obCols = Math.ceil(cols / OB) + 1;
  const obBuckets = new Map<number, Obstacle[]>();
  for (const o of obstacles) {
    const reach = (o.kind === 'circle' ? o.r : Math.hypot(o.hx, o.hz)) + VERGE_REACH + 2;
    const c0 = Math.floor((o.x - reach - ox) / cs / OB);
    const c1 = Math.floor((o.x + reach - ox) / cs / OB);
    const r0 = Math.floor((o.z - reach - oz) / cs / OB);
    const r1 = Math.floor((o.z + reach - oz) / cs / OB);
    for (let br = r0; br <= r1; br++) for (let bc = c0; bc <= c1; bc++) {
      const key = br * obCols + bc;
      const list = obBuckets.get(key) ?? [];
      list.push(o);
      obBuckets.set(key, list);
    }
  }
  const obDist = (x: number, z: number): number => {
    const c = Math.floor((x - ox) / cs);
    const r = Math.floor((z - oz) / cs);
    let d = 3;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      if (tile(c + dc, r + dr) === 1) continue;
      const x0 = ox + (c + dc) * cs;
      const z0 = oz + (r + dr) * cs;
      const ex = Math.max(x0 - x, 0, x - (x0 + cs));
      const ez = Math.max(z0 - z, 0, z - (z0 + cs));
      d = Math.min(d, Math.hypot(ex, ez));
    }
    const list = obBuckets.get(Math.floor(r / OB) * obCols + Math.floor(c / OB));
    if (list) for (const o of list) d = Math.min(d, obstacleDist(o, x, z));
    return d;
  };

  // ── moon shadow: a soft occlusion term from walls, ledges, tree crowns, columns and the colossus ──
  const kd = light.keyDir;
  const kh = Math.hypot(kd.x, kd.z);
  const rise = kh > 1e-4 ? kd.y / kh : 1e4;
  const kx = kh > 1e-4 ? kd.x / kh : 0;
  const kz = kh > 1e-4 ? kd.z / kh : 0;
  const wallTop = new Float32Array(cols * rows).fill(-1e9);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const t = tile(c, r);
    if (t === 2) {
      const k = roomOf(c, r);
      wallTop[r * cols + c] = el(c, r) + (k >= 0 ? L.rooms[k].wallHeight ?? L.theme.wallHeight : L.theme.wallHeight);
    } else if (t === 3) wallTop[r * cols + c] = el(c, r) + 1.05;
  }
  const crowns: { x: number; y: number; z: number; r: number }[] = [];
  const canopies: TreeCanopy[] = [];
  const groundAt = (x: number, z: number): number => el(Math.floor((x - ox) / cs), Math.floor((z - oz) / cs));
  for (const p of L.props) {
    if (!Number.isFinite(p.pos.x + p.pos.z)) continue;
    const s = Number.isFinite(p.scale) && p.scale > 0 ? p.scale : 1;
    if (p.kind === 'tree') {
      const sc = s * (0.92 + h3(p.pos.x, p.pos.z, 3) * 0.2);
      const g = groundAt(p.pos.x, p.pos.z);
      canopies.push({ x: p.pos.x, y: g, z: p.pos.z, cy: 5.5 * sc, rx: 2.9 * sc, ry: 1.9 * sc, scale: sc });
      crowns.push({ x: p.pos.x, y: g + 5.5 * sc, z: p.pos.z, r: 2.5 * sc });
    } else if (p.kind === 'colossus') {
      for (const y of [3, 6, 9]) crowns.push({ x: p.pos.x, y: groundAt(p.pos.x, p.pos.z) + y, z: p.pos.z, r: 1.6 * s });
    } else if (p.kind === 'column') {
      const k = roomOf(Math.floor((p.pos.x - ox) / cs), Math.floor((p.pos.z - oz) / cs));
      const H = k >= 0 ? L.rooms[k].wallHeight ?? L.theme.wallHeight : L.theme.wallHeight;
      for (let y = 1.5; y < H; y += 2.5) crowns.push({ x: p.pos.x, y: groundAt(p.pos.x, p.pos.z) + y, z: p.pos.z, r: 0.5 });
    }
  }
  const SH = 4;
  const shadow = new Float32Array(cols * SH * rows * SH).fill(-1);
  const rayLit = (x: number, y: number, z: number): number => {
    if (kd.y <= 0) return 0;
    for (let t = 0.35; t < 40; t += 0.35) {
      const py = y + rise * t;
      if (py > 26) break;
      const c = Math.floor((x + kx * t - ox) / cs);
      const r = Math.floor((z + kz * t - oz) / cs);
      if (inG(c, r) && wallTop[r * cols + c] > py) return 0;
    }
    let lit = 1;
    for (const cr of crowns) {
      const dx = cr.x - x;
      const dy = cr.y - y;
      const dz = cr.z - z;
      const t = dx * kd.x + dy * kd.y + dz * kd.z;
      if (t <= 0) continue;
      const d2 = dx * dx + dy * dy + dz * dz - t * t;
      if (d2 < cr.r * cr.r) lit = Math.min(lit, 0.25 + 0.75 * smooth(0.55, 1, Math.sqrt(Math.max(0, d2)) / cr.r));
    }
    return lit;
  };
  /** soft moon visibility at a point on the floor (0 = in the shadow of a wall or crown, 1 = moonlit) */
  const litAt = (x: number, y: number, z: number): number => {
    const i = Math.floor(((x - ox) / cs) * SH);
    const j = Math.floor(((z - oz) / cs) * SH);
    if (i < 0 || j < 0 || i >= cols * SH || j >= rows * SH) return 1;
    const k = j * cols * SH + i;
    if (shadow[k] < 0) {
      const cx = ox + ((i + 0.5) / SH) * cs;
      const cz = oz + ((j + 0.5) / SH) * cs;
      // three rays across the sample: a soft edge like the scene's filtered shadow map
      shadow[k] = (rayLit(cx, y + 0.15, cz) + rayLit(cx - kz * 0.22, y + 0.15, cz + kx * 0.22) + rayLit(cx + kz * 0.22, y + 0.15, cz - kx * 0.22)) / 3;
    }
    return shadow[k];
  };

  // ── baked lamp light, after the citadel's own floor bake (soft-source falloff, lanterns warm and wide) ──
  interface BL { x: number; y: number; z: number; r: number; g: number; b: number; R: number; s: number; c: number; rr: number }
  const bl: BL[] = [];
  const lampLin = hexLinear(light.lampColor);
  for (const l of L.lights) {
    if (!Number.isFinite(l.pos.x + l.pos.z + l.height)) continue;
    const warm = !!l.flicker;
    const base = hexLinear(l.color);
    const col = warm ? mixLin(base, lampLin, 0.35) : base;
    const inten = Math.max(0, Math.min(4, l.intensity));
    const R = warm ? Math.min(26, Math.max(7, l.radius * 1.9)) : Math.min(18, Math.max(5, l.radius * 0.9));
    const k = inten * (warm ? 0.5 * light.lampScale : 0.13 * light.fillScale);
    const core = warm ? Math.max(2.4, Math.max(2, l.height) * 0.95 + 0.8) : R * 0.35;
    bl.push({ x: l.pos.x, y: groundAt(l.pos.x, l.pos.z) + l.height, z: l.pos.z, r: col[0] * k, g: col[1] * k, b: col[2] * k, R, s: core * core, c: Math.floor((l.pos.x - ox) / cs), rr: Math.floor((l.pos.z - oz) / cs) });
  }
  const occludedLamp = (l: BL, x: number, z: number): boolean => {
    const c1 = Math.floor((x - ox) / cs);
    const r1 = Math.floor((z - oz) / cs);
    const dc = c1 - l.c;
    const dr = r1 - l.rr;
    const steps = Math.max(Math.abs(dc), Math.abs(dr));
    for (let s = 1; s < steps; s++) if (tile(Math.round(l.c + (dc * s) / steps), Math.round(l.rr + (dr * s) / steps)) === 2) return true;
    return false;
  };
  const warmOut: [number, number, number] = [0, 0, 0];
  /** lamp light received at a point (linear rgb, added as albedo x warm like the floor's baked light); up = how much the surface faces up */
  const warmAt = (x: number, y: number, z: number, up: number): [number, number, number] => {
    warmOut[0] = warmOut[1] = warmOut[2] = 0;
    for (const l of bl) {
      const dx = l.x - x;
      const dy = l.y - y;
      const dz = l.z - z;
      const dd2 = dx * dx + dy * dy + dz * dz;
      if (dd2 >= l.R * l.R) continue;
      if (occludedLamp(l, x, z)) continue;
      const dd = Math.sqrt(dd2);
      const edge = 1 - dd2 / (l.R * l.R);
      const fall = (edge * edge) / (1 + dd2 / l.s);
      const down = dd > 1e-3 ? dy / dd : 1;
      const cone = Math.max(0, Math.min(1, (down - 0.02) / 0.5));
      // foliage takes light on its sides as well as its top: a wide wrap rather than the paving's downward cone
      const k = fall * (up * cone * Math.sqrt(cone) * 0.9 + (1 - up) * 0.55 + 0.12);
      warmOut[0] += l.r * k;
      warmOut[1] += l.g * k;
      warmOut[2] += l.b * k;
    }
    return warmOut;
  };

  // ── grass: every instance is a tuft of five thin blades fanned from one root (the view draws the fan) ──
  const grass = new Inst(GRASS_FIELDS, 1 << 15);
  // tufts per m² at full (medium) density: the lawn takes the lion's share, joints in the paving very little
  const tierK = tier === 'low' ? 0.3 : tier === 'high' ? 1.6 : 1;
  const LAWN_D = 52 * tierK;
  const VERGE_D = 16 * tierK;
  const JOINT_D: Record<number, number> = { [CELL.cobble]: 0.3 * tierK, [CELL.rough]: 0.5 * tierK, [CELL.joints]: 0.2 * tierK, [CELL.walk]: 0 };
  let openMaxH = 0;
  // fewer tufts on the lower tiers are drawn a little wider so the cover holds
  const widthK = tier === 'low' ? 1.5 : tier === 'high' ? 0.9 : 1;
  const addTuft = (cell: number, x: number, z: number, y: number, h: number, w: number, yaw: number, lean: number, dry: number, salt: number): void => {
    const warm = warmAt(x, y + h * 0.5, z, 0.7);
    grass.push(cell, x, y, z, h, w * widthK, yaw, lean, dry, litAt(x, y, z), h3(x, z, salt + 7), h3(z, x, salt + 11), warm[0], warm[1], warm[2]);
  };
  const dryNoise = (x: number, z: number): number => 0.65 * valueNoise(x * 0.11 + 13.1, z * 0.11 - 4.7) + 0.35 * valueNoise(x * 0.43, z * 0.43);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    const cls = cellClass[i];
    if (cls === CELL.none) continue;
    const y = el(c, r);
    const x0 = ox + c * cs;
    const z0 = oz + r * cs;
    if (cls === CELL.lawn) {
      // lawn: a jittered stratified carpet over the turf
      const n = Math.max(1, Math.round(Math.sqrt(LAWN_D * cs * cs)));
      for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
        const x = x0 + ((a + h3(c * 31 + a, r * 17 + b, 1)) / n) * cs;
        const z = z0 + ((b + h3(c * 13 + b, r * 29 + a, 2)) / n) * cs;
        if (gardenFlagAt(x, z, 1)) continue;
        const d = obDist(x, z);
        if (d < 0.06) continue;
        const patch = valueNoise(x * 0.35 + 5.3, z * 0.35 + 1.1);
        // a little thinner where the noise is low
        if (h3(x, z, 3) > 0.72 + patch * 0.5) continue;
        const tall = smooth(VERGE_REACH, 0.25, d);
        const hOpen = 0.13 + patch * 0.05 + h3(x, z, 4) * 0.02;
        const h = d > VERGE_REACH ? Math.min(OPEN_MAX_H, hOpen) : Math.min(VERGE_MAX_H, hOpen + tall * (0.18 + h3(x, z, 5) * 0.2));
        const w = 0.024 + tall * 0.006 + h3(x, z, 6) * 0.008;
        if (d > VERGE_REACH) openMaxH = Math.max(openMaxH, h);
        addTuft(i, x, z, y, h, w, h3(x, z, 8) * Math.PI * 2, 0.2 + h3(x, z, 9) * 0.35, Math.max(0, dryNoise(x, z) - tall * 0.25), 20);
      }
      continue;
    }
    // tufts in the joints of cobble, rampart and plain paving, and the verge at obstacles
    const tuftD = JOINT_D[cls] ?? 0;
    const vergeD = obDist(x0 + cs / 2, z0 + cs / 2) < VERGE_REACH + 0.75 ? VERGE_D : 0;
    const maxD = tuftD * 1.8 + vergeD;
    if (maxD <= 0) continue;
    const tries = Math.floor(maxD * cs * cs + h3(c, r, 30));
    for (let t = 0; t < tries; t++) {
      const tx = x0 + h3(c + t * 0.37, r, 31) * cs;
      const tz = z0 + h3(r + t * 0.53, c, 32) * cs;
      const d = obDist(tx, tz);
      if (d < 0.07) continue;
      // the paved walk and avenue only keep the verge hugging a wall or prop
      if (cls === CELL.walk && d > 0.6) continue;
      // joint tufts gather in patches (damp hollows, less-trodden corners) rather than an even sprinkle
      const patchy = smooth(0.32, 0.75, valueNoise(tx * 0.21 + 11.3, tz * 0.21 - 3.9)) * 1.8;
      const dens = (cls === CELL.walk ? 0 : tuftD * patchy) + vergeD * smooth(VERGE_REACH + 0.1, 0.25, d);
      if (h3(tx, tz, 33) * maxD > dens) continue;
      const tall = smooth(VERGE_REACH, 0.25, d);
      const hardy = cls === CELL.rough ? 1 : 0;
      let h = d > VERGE_REACH ? 0.1 + h3(tx, tz, 35) * 0.08 : 0.14 + tall * (0.24 + h3(tx, tz, 36) * 0.2);
      h = Math.min(VERGE_MAX_H, h);
      if (d > VERGE_REACH) {
        h = Math.min(OPEN_MAX_H, h);
        openMaxH = Math.max(openMaxH, h);
      }
      const w = 0.022 + tall * 0.008 + h3(tx, tz, 42) * 0.008;
      addTuft(i, tx, tz, y, h, w, h3(tx, tz, 37) * Math.PI * 2, 0.3 + h3(tx, tz, 43) * 0.4, Math.max(0, Math.min(1, dryNoise(tx, tz) * 0.8 + 0.12 + hardy * 0.35 - tall * 0.2)), 50);
    }
  }
  const bladesBeforeBudget = grass.n;
  // budget: a global thinning by each blade's rank, which the view also uses for distance thinning, so the kept set
  // is an even subsample and the rank still runs 0..1 over it
  if (grass.n > B.blades) {
    const ri = GRASS_FIELDS.indexOf('rank');
    const ranks = new Float32Array(grass.n);
    for (let i = 0; i < grass.n; i++) ranks[i] = grass.data[i * grass.stride + ri];
    ranks.sort();
    const keep = ranks[B.blades - 1];
    grass.filter((i) => grass.data[i * grass.stride + ri] <= keep);
    if (grass.n > B.blades) grass.n = B.blades;
    for (let i = 0; i < grass.n; i++) grass.data[i * grass.stride + ri] /= Math.max(keep, 1e-6);
  }

  // ── ferns and weeds at wall feet, prop feet and around tree rings ──
  const ferns = new Inst(PLANT_FIELDS, 1024);
  const flowers = new Inst(PLANT_FIELDS, 1024);
  const fernCol = hexLinear(0x4a6f5c);
  const fernDry = hexLinear(0x7d8a68);
  const growable = (c: number, r: number): boolean => inG(c, r) && cellClass[r * cols + c] !== CELL.none;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!growable(c, r)) continue;
    const i = r * cols + c;
    const y = el(c, r);
    for (let k = 0; k < 2; k++) {
      const x = ox + (c + h3(c, r * 3 + k, 60)) * cs;
      const z = oz + (r + h3(r, c * 3 + k, 61)) * cs;
      const d = obDist(x, z);
      if (d < 0.2 || d > 0.75) continue;
      // noise-driven runs along the walls, with gaps
      if (valueNoise(x * 0.3 + 7.7, z * 0.3 + 2.2) < 0.42 || h3(x, z, 62) > 0.55) continue;
      if (cellClass[i] === CELL.walk && d > 0.5) continue;
      const size = 0.45 + h3(x, z, 63) * 0.4;
      const col = mixLin(fernCol, fernDry, Math.min(1, dryNoise(x, z) * 0.7));
      const warm = warmAt(x, y + 0.3, z, 0.5);
      ferns.push(i, x, y, z, size, size * (0.7 + h3(x, z, 64) * 0.4), h3(x, z, 65) * Math.PI * 2, h3(x, z, 66), litAt(x, y, z), col[0], col[1], col[2], 0, warm[0], warm[1], warm[2], 0);
    }
  }

  // ── blossoms: low heads scattered in the lawn, spikes at tree rings, planters and wall feet ──
  const glow = hexLinear(L.theme.glow);
  const petals: [number, number, number][] = [hexLinear(0xeef0ff), hexLinear(0xc8b6f2), mixLin(glow, [1, 1, 1], 0.45), hexLinear(0xdfe8ff), hexLinear(0xb7a2ea)];
  const addFlower = (cell: number, x: number, y: number, z: number, height: number, size: number, salt: number): void => {
    const pi = Math.floor(h3(x, z, salt) * petals.length) % petals.length;
    const pick = petals[pi];
    const warm = warmAt(x, y + height, z, 0.5);
    flowers.push(cell, x, y, z, size, height, h3(x, z, salt + 1) * Math.PI * 2, h3(x, z, salt + 2), litAt(x, y, z), pick[0], pick[1], pick[2], 0.18 + (pi === 2 ? 0.5 : 0) + h3(x, z, salt + 3) * 0.15, warm[0], warm[1], warm[2], (h3(x, z, salt + 4) - 0.5) * 0.3);
  };
  // meadow drifts: posies of low pale blossoms gathering in the turf, thickest under the trees and round the well
  const posies = new Inst(PLANT_FIELDS, 1024);
  const hearts: { x: number; z: number; r: number }[] = [];
  for (const p of L.props) {
    if (!Number.isFinite(p.pos.x + p.pos.z)) continue;
    if (p.kind === 'tree') hearts.push({ x: p.pos.x, z: p.pos.z, r: 6.5 });
    else if (p.kind === 'fountain') hearts.push({ x: p.pos.x, z: p.pos.z, r: 6 });
  }
  const nearHeart = (x: number, z: number): number => {
    let best = 0;
    for (const h of hearts) best = Math.max(best, smooth(h.r, h.r * 0.35, Math.hypot(x - h.x, z - h.z)));
    return best;
  };
  const posyPetals: [number, number, number][] = [hexLinear(0xf2f4ff), hexLinear(0xd2c4f4), mixLin(glow, [1, 1, 1], 0.55), hexLinear(0xe6ecff), hexLinear(0xbfaeea)];
  const offFlag = (x: number, z: number): boolean => !gardenFlagAt(x, z, -8);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    if (cellClass[i] !== CELL.lawn) continue;
    const y = el(c, r);
    for (let k = 0; k < 6; k++) {
      const x = ox + (c + h3(c * 5 + k, r, 70)) * cs;
      const z = oz + (r + h3(r * 5 + k, c, 71)) * cs;
      const drift = valueNoise(x * 0.2 + 3.3, z * 0.2 + 9.1) * 0.85 + nearHeart(x, z) * 0.55;
      if (drift < 0.5 || h3(x, z, 72) > (drift - 0.45) * 2.2) continue;
      if (!offFlag(x, z)) continue;
      const d = obDist(x, z);
      if (d < 0.3) continue;
      const pi = Math.floor(h3(x, z, 74) * posyPetals.length) % posyPetals.length;
      const pick = posyPetals[pi];
      const warm = warmAt(x, y + 0.15, z, 0.5);
      const height = Math.min(OPEN_MAX_H, 0.12 + h3(x, z, 73) * 0.07);
      posies.push(i, x, y, z, 1 + h3(x, z, 75) * 0.35, height, h3(x, z, 76) * Math.PI * 2, h3(x, z, 77), litAt(x, y, z), pick[0], pick[1], pick[2], 0.12 + (pi === 2 ? 0.25 : 0) + h3(x, z, 78) * 0.1, warm[0], warm[1], warm[2], 0);
    }
  }
  // seed heads: a few taller grass stems standing out of the verge at wall feet, straw-pale against the stone
  const seedCol = hexLinear(0xc4c09c);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    const cls = cellClass[i];
    if (cls === CELL.none || cls === CELL.walk) continue;
    const y = el(c, r);
    for (let k = 0; k < 2; k++) {
      const x = ox + (c + h3(c * 3 + k, r, 85)) * cs;
      const z = oz + (r + h3(r * 3 + k, c, 86)) * cs;
      const d = obDist(x, z);
      if (d < 0.12 || d > 0.7) continue;
      if (valueNoise(x * 0.3 - 7.7, z * 0.3 + 2.2) < 0.45 || h3(x, z, 87) > 0.55) continue;
      const warm = warmAt(x, y + 0.5, z, 0.5);
      const tone = 0.8 + h3(x, z, 88) * 0.3;
      flowers.push(i, x, y, z, 0.45 + h3(x, z, 89) * 0.2, 0.42 + h3(x, z, 90) * 0.17, h3(x, z, 91) * Math.PI * 2, h3(x, z, 92), litAt(x, y, z), seedCol[0] * tone, seedCol[1] * tone, seedCol[2] * tone, 0, warm[0], warm[1], warm[2], (h3(x, z, 93) - 0.5) * 0.5);
    }
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!growable(c, r)) continue;
    const i = r * cols + c;
    if (cellClass[i] === CELL.walk) continue;
    const y = el(c, r);
    const x = ox + (c + h3(c, r, 80)) * cs;
    const z = oz + (r + h3(r, c, 81)) * cs;
    const d = obDist(x, z);
    if (d < 0.25 || d > 0.9) continue;
    if (valueNoise(x * 0.25 + 1.9, z * 0.25 + 8.4) < 0.58 || h3(x, z, 82) > 0.5) continue;
    addFlower(i, x, y, z, 0.35 + h3(x, z, 83) * 0.3, 1, 84);
  }
  // planter beds and tree rings: lush mounds of ferns and spikes
  for (const p of L.props) {
    if (!Number.isFinite(p.pos.x + p.pos.z)) continue;
    const s = Number.isFinite(p.scale) && p.scale > 0 ? p.scale : 1;
    const g = groundAt(p.pos.x, p.pos.z);
    if (p.kind === 'planter') {
      const cy = Math.cos(p.yaw || 0);
      const sy = Math.sin(p.yaw || 0);
      const local = (lx: number, lz: number): [number, number] => [p.pos.x + lx * cy + lz * sy, p.pos.z - lx * sy + lz * cy];
      const top = g + 0.82 * s;
      for (let k = 0; k < 7; k++) {
        const [x, z] = local((-1.25 + k * 0.42 + (h3(p.pos.x, k, 90) - 0.5) * 0.15) * s, (h3(p.pos.z, k, 91) - 0.5) * 0.5 * s);
        const warm = warmAt(x, top + 0.4, z, 0.5);
        const col = mixLin(mixLin(fernCol, [0.3, 0.48, 0.34], 0.6), fernDry, h3(x, z, 92) * 0.3);
        const size = (0.8 + h3(x, z, 93) * 0.25) * s;
        ferns.push(-1, x, top, z, size, size * 1.05, h3(x, z, 94) * Math.PI * 2, h3(x, z, 95), litAt(x, top, z), col[0], col[1], col[2], 0, warm[0], warm[1], warm[2], 0);
      }
      for (let k = 0; k < 18; k++) {
        const [x, z] = local((h3(p.pos.x, k, 96) - 0.5) * 2.7 * s, (h3(p.pos.z, k, 97) - 0.5) * 0.95 * s);
        addFlower(-1, x, top, z, 0.55 + h3(x, z, 98) * 0.45, 1.35, 99 + k);
      }
    } else if (p.kind === 'tree') {
      const ringTop = g + 0.42 * s;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + h3(p.pos.x, p.pos.z, 100);
        const rr = (0.55 + h3(p.pos.x, k, 101) * 0.25) * s;
        const x = p.pos.x + Math.cos(a) * rr;
        const z = p.pos.z + Math.sin(a) * rr;
        const warm = warmAt(x, ringTop + 0.3, z, 0.5);
        const col = mixLin(fernCol, fernDry, 0.15);
        const size = (0.5 + h3(x, z, 102) * 0.2) * s;
        ferns.push(-1, x, ringTop, z, size, size, a, h3(x, z, 103), litAt(x, ringTop, z) * 0.7, col[0], col[1], col[2], 0, warm[0], warm[1], warm[2], 0);
      }
      for (let k = 0; k < 12; k++) {
        const a = h3(p.pos.x, k, 104) * Math.PI * 2;
        const rr = (0.35 + h3(p.pos.z, k, 105) * 0.5) * s;
        addFlower(-1, p.pos.x + Math.cos(a) * rr, ringTop, p.pos.z + Math.sin(a) * rr, 0.4 + h3(a, rr, 106) * 0.35, 1.25, 107 + k);
      }
    }
  }
  if (ferns.n > B.ferns) {
    const keep = B.ferns / ferns.n;
    ferns.filter((i) => ferns.cells[i] < 0 || h3(ferns.get(i, 'x'), ferns.get(i, 'z'), 110) < keep);
  }
  if (posies.n > B.posies) {
    const keep = B.posies / posies.n;
    posies.filter((i) => h3(posies.get(i, 'x'), posies.get(i, 'z'), 112) < keep);
  }
  if (flowers.n > B.flowers) {
    const keep = B.flowers / flowers.n;
    flowers.filter((i) => flowers.cells[i] < 0 || h3(flowers.get(i, 'x'), flowers.get(i, 'z'), 111) < keep);
  }

  // ── creepers: ivy on the lower courses of court walls and on some columns ──
  const ivy = new Inst(PLANT_FIELDS, 1024);
  if (B.ivy > 0) {
    const ivyCol = hexLinear(0x3f6a58);
    const ivyDry = hexLinear(0x6f7f5a);
    const avoid: { x: number; z: number; r: number }[] = [];
    for (const p of L.props) {
      if (p.kind === 'window') avoid.push({ x: p.pos.x, z: p.pos.z, r: 3.4 });
      else if (p.kind === 'drape' || p.kind === 'banner' || p.kind === 'lamp') avoid.push({ x: p.pos.x, z: p.pos.z, r: 1.6 });
    }
    for (const d of L.doors) avoid.push({ x: d.pos.x, z: d.pos.z, r: d.width / 2 + 2.2 });
    const clear = (x: number, z: number): boolean => avoid.every((a) => Math.hypot(x - a.x, z - a.z) > a.r);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (tile(c, r) !== 2) continue;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const fc = c + dc;
        const fr = r + dr;
        if (!growable(fc, fr)) continue;
        const fi = fr * cols + fc;
        // the face between the wall cell and the floor cell, its outward normal (dc, dr)
        const fx = ox + (c + 0.5 + dc * 0.5) * cs;
        const fz = oz + (r + 0.5 + dr * 0.5) * cs;
        const cover = valueNoise(fx * 0.13 + 4.4, fz * 0.13 - 6.1);
        if (cover < 0.5) continue;
        const top = 0.6 + (cover - 0.5) * 2 * 4.2 + valueNoise(fx * 0.9, fz * 0.9) * 1.2;
        const y0 = el(fc, fr);
        const yaw = Math.atan2(dc, dr);
        const n = Math.round(top * 7);
        for (let k = 0; k < n; k++) {
          const along = h3(fx + k * 0.13, fz, 120) - 0.5;
          // denser low down: a creeping front that is ragged at the top
          const v = Math.pow(h3(fz + k * 0.29, fx, 121), 1.6) * top;
          const x = fx + (dr !== 0 ? along * cs : 0) + dc * (0.05 + h3(fx, k, 122) * 0.06);
          const z = fz + (dc !== 0 ? along * cs : 0) + dr * (0.05 + h3(fz, k, 123) * 0.06);
          if (!clear(x, z)) continue;
          const y = y0 + v;
          const warm = warmAt(x + dc * 0.3, y, z + dr * 0.3, 0.1);
          const col = mixLin(ivyCol, ivyDry, valueNoise(x * 0.5, y * 0.5 + z * 0.5) * 0.45);
          ivy.push(fi, x, y, z, 0.42 + h3(x, y, 124) * 0.3, 1, yaw, h3(x, z, 125), litAt(x + dc * 0.2, y0, z + dr * 0.2), col[0], col[1], col[2], 0, warm[0], warm[1], warm[2], (h3(y, x, 126) - 0.5) * 0.6);
        }
      }
    }
    // columns: a few wear a sleeve of ivy up the lower shaft
    for (const p of L.props) {
      if (p.kind !== 'column' || h3(p.pos.x, p.pos.z, 130) > 0.5) continue;
      const cc = Math.floor((p.pos.x - ox) / cs);
      const cr = Math.floor((p.pos.z - oz) / cs);
      const k0 = roomOf(cc, cr);
      if (k0 >= 0 && (L.rooms[k0].ceiling === 'hall' || L.rooms[k0].kind === 'boss')) continue;
      const g = groundAt(p.pos.x, p.pos.z);
      const top = 1.5 + h3(p.pos.x, p.pos.z, 131) * 3;
      const n = Math.round(top * 14);
      for (let k = 0; k < n; k++) {
        const a = h3(p.pos.x + k, p.pos.z, 132) * Math.PI * 2;
        const v = 0.5 + Math.pow(h3(p.pos.z + k, p.pos.x, 133), 1.5) * top;
        const x = p.pos.x + Math.sin(a) * 0.56;
        const z = p.pos.z + Math.cos(a) * 0.56;
        if (!clear(x, z)) continue;
        const warm = warmAt(x, g + v, z, 0.1);
        ivy.push(-1, x, g + v, z, 0.4 + h3(x, v, 134) * 0.25, 1, a, h3(a, v, 135), litAt(x, g, z), ivyCol[0], ivyCol[1], ivyCol[2], 0, warm[0], warm[1], warm[2], (h3(v, a, 136) - 0.5) * 0.6);
      }
    }
    if (ivy.n > B.ivy) {
      const keep = B.ivy / ivy.n;
      ivy.filter((i) => h3(ivy.get(i, 'x') + ivy.get(i, 'y'), ivy.get(i, 'z'), 137) < keep);
    }
  }

  // ── tree canopies: leaf-cluster cards in lumpy clumps on a dome ──
  const leaves = new Inst(LEAF_FIELDS, 2048);
  for (const t of canopies) {
    const ncl = 9;
    const clumps: [number, number, number, number][] = [];
    for (let k = 0; k < ncl; k++) {
      const a = k * 2.399 + h3(t.x, t.z, 140) * 6.28;
      const ring = k === 0 ? 0 : k < 4 ? 0.45 : 0.85;
      const lift = k === 0 ? 0.55 : k < 4 ? 0.25 : -0.25;
      clumps.push([Math.cos(a) * ring * t.rx, (lift + (h3(t.x, k, 141) - 0.5) * 0.2) * t.ry, Math.sin(a) * ring * t.rx, (0.5 + h3(t.z, k, 142) * 0.18) * t.rx]);
    }
    for (let k = 0; k < B.leavesPerTree; k++) {
      const cl = clumps[k % ncl];
      // a point in the clump, biased to its shell (cards deep inside a clump are never seen)
      const u = h3(t.x + k, t.z, 143) * 2 - 1;
      const ph = h3(t.z + k, t.x, 144) * Math.PI * 2;
      const rad = Math.pow(h3(k, t.x + t.z, 145), 0.35) * cl[3];
      const sq = Math.sqrt(1 - u * u);
      const lx = cl[0] + sq * Math.cos(ph) * rad;
      let ly = cl[1] + u * rad * 0.75;
      const lz = cl[2] + sq * Math.sin(ph) * rad;
      // keep the underside fairly flat: a crown, not a ball
      if (ly < -t.ry * 0.85) ly = -t.ry * 0.85 + h3(k, t.z, 146) * 0.2;
      const x = t.x + lx;
      const y = t.y + t.cy + ly;
      const z = t.z + lz;
      // shading normal: mostly the crown's ellipsoid, partly the clump's sphere for lumpy light
      const ex = lx / t.rx;
      const ey = ly / t.ry;
      const ez = lz / t.rx;
      const el2 = Math.hypot(ex, ey, ez) || 1;
      const cx2 = lx - cl[0];
      const cy2 = ly - cl[1];
      const cz2 = lz - cl[2];
      const cl2 = Math.hypot(cx2, cy2, cz2) || 1;
      let nx = (ex / el2) * 0.6 + (cx2 / cl2) * 0.4;
      let ny = (ey / el2) * 0.6 + (cy2 / cl2) * 0.4 + 0.15;
      let nz = (ez / el2) * 0.6 + (cz2 / cl2) * 0.4;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl;
      ny /= nl;
      nz /= nl;
      // depth into the crown (0 = surface, 1 = heart): the heart is darker
      const depth = Math.max(0, 1 - el2);
      const warm = warmAt(x, y, z, 0.3);
      // self-shadow: cards on the far side of the crown from the moon get less key light
      const facing = nx * kd.x + ny * kd.y + nz * kd.z;
      const lit = Math.max(0.08, Math.min(1, 0.55 + facing * 0.6)) * (1 - depth * 0.6);
      const bloom = h3(x, y + z, 147) < 0.05 ? 1 : 0;
      leaves.push(-1, x, y, z, (0.75 + h3(x, z, 148) * 0.45) * t.scale * (bloom ? 0.45 : 1), h3(z, x, 149) * Math.PI * 2, h3(y, x, 150), nx, ny, nz, lit, Math.max(0, y - t.y), bloom, warm[0], warm[1], warm[2], depth);
    }
  }

  // ── view-only silhouettes: tall conifers standing in the void beyond the outer walls and below the overlooks ──
  const silhouettes = new Inst(TREE_FIELDS, 512);
  {
    const PAD = 22;
    const W = cols + PAD * 2;
    const H = rows + PAD * 2;
    const dist = new Int16Array(W * H).fill(-1);
    const srcEl = new Float32Array(W * H);
    const q: number[] = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (tiles[r * cols + c] === 0) continue;
      const k = (r + PAD) * W + c + PAD;
      dist[k] = 0;
      srcEl[k] = el(c, r);
      q.push(k);
    }
    for (let h = 0; h < q.length; h++) {
      const k = q[h];
      const c = k % W;
      const r = (k - c) / W;
      // eight neighbours: the distance is in whole cells in every direction (Chebyshev)
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const cc = c + dc;
        const rr = r + dr;
        if (cc < 0 || rr < 0 || cc >= W || rr >= H) continue;
        const j = rr * W + cc;
        if (dist[j] >= 0) continue;
        dist[j] = dist[k] + 1;
        srcEl[j] = srcEl[k];
        q.push(j);
      }
    }
    const STEP = 3;
    const cand: { x: number; z: number; d: number; e: number; c: number }[] = [];
    for (let r = 0; r < H; r += STEP) for (let c = 0; c < W; c += STEP) {
      const jc = c + Math.floor(h3(c, r, 160) * STEP);
      const jr = r + Math.floor(h3(r, c, 161) * STEP);
      if (jc >= W || jr >= H) continue;
      const k = jr * W + jc;
      const d = dist[k];
      if (d < 4 || d > 16) continue;
      // groves: clumps with clearings between, thinning with distance
      const grove = valueNoise(jc * 0.09 + 2.1, jr * 0.09 + 7.3);
      if (grove < 0.38 || h3(jc, jr, 162) > (grove - 0.3) * 1.6 - (d - 3) * 0.025) continue;
      const gc = jc - PAD;
      const gr = jr - PAD;
      const x = ox + (gc + 0.5) * cs, z = oz + (gr + 0.5) * cs;
      // Allow for the final 0.8 m root jitter and the full crown before budgeting trees.
      if (L.dungeonId === 'dg.moonwake' && inBaileyBuildingLot(x, z, 3.5)) continue;
      cand.push({ x, z, d, e: srcEl[k], c: inG(gc, gr) ? gr * cols + gc : -1 });
    }
    // the nearest first, so a tight budget keeps the trees that frame the courts
    cand.sort((a, b) => a.d - b.d || h3(a.x, a.z, 163) - h3(b.x, b.z, 163));
    for (const p of cand.slice(0, B.silhouettes)) {
      const height = 11 + h3(p.x, p.z, 164) * 11;
      const top = p.e + h3(p.z, p.x, 165) * 14 + Math.min(7, (p.d - 4) * 0.6);
      silhouettes.push(p.c, p.x + (h3(p.x, p.z, 166) - 0.5) * 1.6, top - height, p.z + (h3(p.z, p.x, 167) - 0.5) * 1.6, height, 2.0 + h3(p.x, p.z, 168) * 1.8, h3(p.x, p.z, 169) * Math.PI * 2, h3(p.z, p.x, 170), h3(p.x + 1, p.z, 171));
    }
  }

  const seen = new Set<number>();
  for (let i = 0; i < grass.n; i++) seen.add(chunkKey(grass.get(i, 'x'), grass.get(i, 'z'), CHUNK));
  return {
    grass,
    flowers,
    posies,
    ferns,
    ivy,
    leaves,
    canopies,
    silhouettes,
    cellClass,
    obstacleDistance: obDist,
    stats: {
      tier,
      blades: grass.n,
      bladesBeforeBudget,
      flowers: flowers.n,
      posies: posies.n,
      ferns: ferns.n,
      ivy: ivy.n,
      leaves: leaves.n,
      trees: canopies.length,
      silhouettes: silhouettes.n,
      grassChunks: seen.size,
      openMaxH,
      lawnCells,
    },
  };
}

/** chunk key of a world position (square chunks of the given edge in metres) */
export function chunkKey(x: number, z: number, size: number): number {
  return (Math.floor(z / size) + 512) * 1024 + (Math.floor(x / size) + 512);
}

/** distance thinning the view applies to grass: the fraction of a chunk's blades drawn at distance d (m) */
export function grassKeep(d: number): number {
  return Math.max(0.2, Math.min(1, 1 - (d - 25) / 50));
}
