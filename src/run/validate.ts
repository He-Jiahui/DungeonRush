/**
 * Grid reachability checks for dungeon layouts (the level-design skill's soft-lock check, on the real raster):
 * flood fills over walkable cells with doors forced open or left in their current state.
 */
import type { DungeonLayout, Vec2 } from '../core/types';

export type DoorMode = 'open' | 'current';

export function cellIndex(layout: DungeonLayout, p: Vec2): number {
  const c = Math.floor((p.x - layout.origin.x) / layout.cell);
  const r = Math.floor((p.z - layout.origin.z) / layout.cell);
  if (c < 0 || r < 0 || c >= layout.cols || r >= layout.rows) return -1;
  return r * layout.cols + c;
}

/** solid grid with every door forced open (props and walls still block) */
function solidWith(layout: DungeonLayout, mode: DoorMode): Uint8Array {
  if (mode === 'current') return layout.solid;
  const s = layout.solid.slice();
  for (const d of layout.doors) for (const i of d.cells) s[i] = 0;
  return s;
}

/** 4-neighbour flood fill from p over non-solid cells; returns a visited mask */
export function floodFrom(layout: DungeonLayout, p: Vec2, mode: DoorMode): Uint8Array {
  const solid = solidWith(layout, mode);
  const seen = new Uint8Array(layout.cols * layout.rows);
  const start = cellIndex(layout, p);
  if (start < 0 || solid[start]) return seen;
  const stack = [start];
  seen[start] = 1;
  const { cols, rows } = layout;
  while (stack.length > 0) {
    const i = stack.pop() as number;
    const c = i % cols;
    const r = (i - c) / cols;
    if (c > 0) visit(i - 1);
    if (c < cols - 1) visit(i + 1);
    if (r > 0) visit(i - cols);
    if (r < rows - 1) visit(i + cols);
  }
  return seen;

  function visit(j: number): void {
    if (!seen[j] && !solid[j]) {
      seen[j] = 1;
      stack.push(j);
    }
  }
}

export function reached(layout: DungeonLayout, mask: Uint8Array, p: Vec2): boolean {
  const i = cellIndex(layout, p);
  return i >= 0 && mask[i] === 1;
}

/** true if a body of radius r standing at p overlaps no solid cell (doors per mode) */
export function clearAt(layout: DungeonLayout, p: Vec2, r: number, mode: DoorMode = 'current'): boolean {
  const solid = solidWith(layout, mode);
  const { cols, rows, cell, origin } = layout;
  for (let rr = Math.floor((p.z - r - origin.z) / cell); rr <= Math.floor((p.z + r - origin.z) / cell); rr++) {
    for (let c = Math.floor((p.x - r - origin.x) / cell); c <= Math.floor((p.x + r - origin.x) / cell); c++) {
      if (c < 0 || rr < 0 || c >= cols || rr >= rows) return false;
      if (!solid[rr * cols + c]) continue;
      // closest point of the cell square to p
      const qx = Math.max(origin.x + c * cell, Math.min(p.x, origin.x + (c + 1) * cell));
      const qz = Math.max(origin.z + rr * cell, Math.min(p.z, origin.z + (rr + 1) * cell));
      if ((qx - p.x) ** 2 + (qz - p.z) ** 2 < r * r) return false;
    }
  }
  return true;
}

/** floor cells (tiles === 1) not reachable from p with every door open */
export function unreachableFloor(layout: DungeonLayout, p: Vec2): number {
  const mask = floodFrom(layout, p, 'open');
  const solid = solidWith(layout, 'open');
  let n = 0;
  for (let i = 0; i < layout.tiles.length; i++) if (layout.tiles[i] === 1 && !solid[i] && !mask[i]) n++;
  return n;
}
