import type { DungeonLayout } from '../core/types';

/**
 * Floor height for the view. DungeonLayout.elevation is visual only (the sim is planar), so everything the view draws
 * "on the floor" asks this module where the floor is. Layouts without elevation are flat at 0, which keeps the
 * enclosed dungeons exactly as they were.
 */

export type GroundFn = (x: number, z: number) => number;

/** two floor cells further apart than this are on different levels (a ledge or a drop between them), never a ramp */
const LEVEL_GAP = 0.75;

const FLAT: GroundFn = () => 0;

/** stored elevation of a cell (0 when the layout is flat or the cell is outside the grid) */
export function cellElevation(L: DungeonLayout, c: number, r: number): number {
  const E = L.elevation;
  if (!E || c < 0 || r < 0 || c >= L.cols || r >= L.rows) return 0;
  const v = E[r * L.cols + c];
  return Number.isFinite(v) ? v : 0;
}

/**
 * Height of the floor under (x, z): bilinear over the elevation of the surrounding cell centres, using only floor
 * cells on the same level as the point's own cell, so a figure standing beside a ledge is never dragged toward the
 * level below (or above) it. A missing corner borrows its row partner, then the other row.
 */
export function groundY(L: DungeonLayout | null | undefined, x: number, z: number): number {
  if (!L || !L.elevation) return 0;
  if (!Number.isFinite(x + z)) return 0;
  const cs = L.cell;
  const gx = (x - L.origin.x) / cs;
  const gz = (z - L.origin.z) / cs;
  const cols = L.cols;
  const rows = L.rows;
  const hc = Math.min(cols - 1, Math.max(0, Math.floor(gx)));
  const hr = Math.min(rows - 1, Math.max(0, Math.floor(gz)));
  const E = L.elevation;
  const T = L.tiles;
  const ref = E[hr * cols + hc];
  const fc = gx - 0.5;
  const fr = gz - 0.5;
  const c0 = Math.floor(fc);
  const r0 = Math.floor(fr);
  const tx = fc - c0;
  const tz = fr - r0;
  const at = (c: number, r: number): number => {
    if (c < 0 || r < 0 || c >= cols || r >= rows) return NaN;
    const i = r * cols + c;
    if (T[i] !== 1) return NaN;
    const v = E[i];
    return Number.isFinite(v) && Math.abs(v - ref) <= LEVEL_GAP ? v : NaN;
  };
  let a = at(c0, r0);
  let b = at(c0 + 1, r0);
  let c = at(c0, r0 + 1);
  let d = at(c0 + 1, r0 + 1);
  if (Number.isNaN(a)) a = b;
  if (Number.isNaN(b)) b = a;
  if (Number.isNaN(c)) c = d;
  if (Number.isNaN(d)) d = c;
  if (Number.isNaN(a)) { a = c; b = d; }
  if (Number.isNaN(c)) { c = a; d = b; }
  if (Number.isNaN(a)) return Number.isFinite(ref) ? ref : 0;
  const top = a + (b - a) * tx;
  const bot = c + (d - c) * tx;
  return top + (bot - top) * tz;
}

/** a ground function bound to one layout (the flat function when the layout has no elevation) */
export function groundOf(L: DungeonLayout | null | undefined): GroundFn {
  if (!L || !L.elevation) return FLAT;
  return (x, z) => groundY(L, x, z);
}

/** highest ground under a disc (centre plus four rim samples): lifts a flat decal clear of stair treads it overlaps */
export function groundUnder(ground: GroundFn, x: number, z: number, radius: number): number {
  const g = ground(x, z);
  if (ground === FLAT) return g;
  const r = Math.min(3, Math.max(0, radius));
  if (r < 0.05) return g;
  return Math.max(g, ground(x + r, z), ground(x - r, z), ground(x, z + r), ground(x, z - r));
}

export function isFlatGround(ground: GroundFn): boolean {
  return ground === FLAT;
}

/** stair riser height the citadel view cuts its treads to (shared by the floor mesh and the ground decals) */
export const STAIR_RISER = 0.17;
/** fewest ramp cells in a row along their axis that are drawn as a flight of stairs (shorter runs are flat terraces) */
export const STAIR_MIN_FLIGHT = 6;
