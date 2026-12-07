/**
 * Spatial metrics over a built layout, shared by the layout tests: room floor masks, open squares, local clear width
 * ("is this a corridor crawl?"), overlooks across ledges, stairs, and octile walkable distances.
 * Everything is measured on the raster the sim uses, with every door open.
 */
import type { DungeonLayout, RoomDef, Vec2 } from '../../src/core/types';
import { cellIndex } from '../../src/run/validate';

/** walkable with every door open: floor (tiles 1) that no wall, ledge or solid prop covers */
export function walkableOpen(l: DungeonLayout): Uint8Array {
  const s = l.solid.slice();
  for (const d of l.doors) for (const i of d.cells) s[i] = 0;
  const w = new Uint8Array(l.tiles.length);
  for (let i = 0; i < w.length; i++) w[i] = l.tiles[i] === 1 && !s[i] ? 1 : 0;
  return w;
}

/** the room's floor cells as the director maps them: a flood from the centre bounded by the room bounds, doorways excluded */
export function roomMask(l: DungeonLayout, room: RoomDef): Uint8Array {
  const { cols, tiles } = l;
  const mask = new Uint8Array(tiles.length);
  const door = new Uint8Array(tiles.length);
  for (const d of l.doors) for (const i of d.cells) door[i] = 1;
  const start = cellIndex(l, room.center);
  const stack = [start];
  mask[start] = 1;
  while (stack.length > 0) {
    const i = stack.pop() as number;
    const c = i % cols;
    const r = (i - c) / cols;
    const nb = [c > room.minX ? i - 1 : -1, c + 1 < room.maxX ? i + 1 : -1, r > room.minZ ? i - cols : -1, r + 1 < room.maxZ ? i + cols : -1];
    for (const j of nb) {
      if (j < 0 || mask[j] || tiles[j] !== 1 || door[j]) continue;
      mask[j] = 1;
      stack.push(j);
    }
  }
  return mask;
}

/** walkable floor area of a room (m², 1 m cells) */
export function roomArea(l: DungeonLayout, room: RoomDef, walk = walkableOpen(l)): number {
  const mask = roomMask(l, room);
  let n = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i] && walk[i]) n++;
  return n * l.cell * l.cell;
}

/** side (m) of the largest axis-aligned square of walkable room cells */
export function largestOpenSquare(l: DungeonLayout, room: RoomDef, walk = walkableOpen(l)): number {
  const mask = roomMask(l, room);
  const { cols, rows } = l;
  const dp = new Uint16Array(cols * rows);
  let best = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (!mask[i] || !walk[i]) continue;
      dp[i] = c > 0 && r > 0 ? Math.min(dp[i - 1], dp[i - cols], dp[i - cols - 1]) + 1 : 1;
      if (dp[i] > best) best = dp[i];
    }
  }
  return best * l.cell;
}

/**
 * Local clear width per walkable cell: the shorter of the horizontal and the vertical run of walkable cells through it.
 * Returns the share of walkable cells whose clear width is under \`under\` metres.
 */
export function narrowShare(l: DungeonLayout, under = 10, walk = walkableOpen(l)): { share: number; narrow: number; total: number } {
  const { cols, rows } = l;
  const runX = new Uint16Array(cols * rows);
  const runZ = new Uint16Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      if (!walk[r * cols + c]) { c++; continue; }
      let e = c;
      while (e < cols && walk[r * cols + e]) e++;
      for (let k = c; k < e; k++) runX[r * cols + k] = e - c;
      c = e;
    }
  }
  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows) {
      if (!walk[r * cols + c]) { r++; continue; }
      let e = r;
      while (e < rows && walk[e * cols + c]) e++;
      for (let k = r; k < e; k++) runZ[k * cols + c] = e - r;
      r = e;
    }
  }
  let narrow = 0;
  let total = 0;
  for (let i = 0; i < walk.length; i++) {
    if (!walk[i]) continue;
    total++;
    if (Math.min(runX[i], runZ[i]) * l.cell < under) narrow++;
  }
  return { share: total > 0 ? narrow / total : 0, narrow, total };
}

/** room index of every floor cell (-1 = doorway / none) */
export function roomOfCells(l: DungeonLayout): Int16Array {
  const out = new Int16Array(l.tiles.length).fill(-1);
  l.rooms.forEach((room, k) => {
    const m = roomMask(l, room);
    for (let i = 0; i < m.length; i++) if (m[i]) out[i] = k;
  });
  return out;
}

export interface Overlook { upper: string; lower: string; cells: number; drop: number }

/**
 * Places where a ledge (1–2 cells) separates walkable floor from walkable floor at least \`minDrop\` metres lower,
 * within \`reach\` cells across. Grouped by (upper room, lower room); \`cells\` counts upper floor cells on the edge.
 */
export function overlooks(l: DungeonLayout, minDrop = 2.5, reach = 3): Overlook[] {
  const el = l.elevation;
  if (!el) return [];
  const { cols, rows, tiles } = l;
  const owner = roomOfCells(l);
  const groups = new Map<string, Overlook>();
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * cols + c;
      if (tiles[a] !== 1 || owner[a] < 0) continue;
      for (const [dc, dr] of dirs) {
        let k = 1;
        while (k <= reach) {
          const cc = c + dc * k;
          const rr = r + dr * k;
          if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) break;
          const j = rr * cols + cc;
          if (tiles[j] === 3) { k++; continue; }
          if (tiles[j] === 1 && k > 1 && owner[j] >= 0 && el[a] - el[j] >= minDrop) {
            const key = l.rooms[owner[a]].id + '>' + l.rooms[owner[j]].id;
            const g = groups.get(key) ?? { upper: l.rooms[owner[a]].id, lower: l.rooms[owner[j]].id, cells: 0, drop: 0 };
            g.cells++;
            g.drop = Math.max(g.drop, el[a] - el[j]);
            groups.set(key, g);
          }
          break;
        }
      }
    }
  }
  return [...groups.values()];
}

export interface Stair { rise: number; width: number; length: number; axis: 'x' | 'z'; at: Vec2 }

/**
 * Stairs / ramps: 4-connected groups of floor cells whose height differs from a floor neighbour. The slope axis is the
 * one carrying most of the height change; width is the extent across it, length along it.
 */
export function stairs(l: DungeonLayout): Stair[] {
  const el = l.elevation;
  if (!el) return [];
  const { cols, rows, tiles } = l;
  const floor = (i: number): boolean => tiles[i] === 1;
  const sloped = new Uint8Array(tiles.length);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (!floor(i)) continue;
      const nb = [c > 0 ? i - 1 : -1, c + 1 < cols ? i + 1 : -1, r > 0 ? i - cols : -1, r + 1 < rows ? i + cols : -1];
      if (nb.some((j) => j >= 0 && floor(j) && Math.abs(el[j] - el[i]) > 1e-3)) sloped[i] = 1;
    }
  }
  const seen = new Uint8Array(tiles.length);
  const out: Stair[] = [];
  for (let s = 0; s < tiles.length; s++) {
    if (!sloped[s] || seen[s]) continue;
    const stack = [s];
    seen[s] = 1;
    let minC = Infinity, maxC = -Infinity, minR = Infinity, maxR = -Infinity, lo = Infinity, hi = -Infinity, gx = 0, gz = 0;
    while (stack.length > 0) {
      const i = stack.pop() as number;
      const c = i % cols;
      const r = (i - c) / cols;
      minC = Math.min(minC, c); maxC = Math.max(maxC, c); minR = Math.min(minR, r); maxR = Math.max(maxR, r);
      lo = Math.min(lo, el[i]); hi = Math.max(hi, el[i]);
      if (c + 1 < cols && floor(i + 1)) gx += Math.abs(el[i + 1] - el[i]);
      if (r + 1 < rows && floor(i + cols)) gz += Math.abs(el[i + cols] - el[i]);
      for (const j of [c > 0 ? i - 1 : -1, c + 1 < cols ? i + 1 : -1, r > 0 ? i - cols : -1, r + 1 < rows ? i + cols : -1]) {
        if (j >= 0 && sloped[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    const axis = gx > gz ? 'x' : 'z';
    const ex = maxC - minC + 1;
    const ez = maxR - minR + 1;
    out.push({ rise: hi - lo, axis, width: (axis === 'x' ? ez : ex) * l.cell, length: (axis === 'x' ? ex : ez) * l.cell, at: { x: (minC + maxC + 1) / 2, z: (minR + maxR + 1) / 2 } });
  }
  return out;
}

/** octile shortest walkable distance (8-way, no corner cutting) from p to every cell; Infinity where unreachable */
export function octileDistances(l: DungeonLayout, p: Vec2, walk = walkableOpen(l)): Float64Array {
  const { cols, rows } = l;
  const dist = new Float64Array(cols * rows).fill(Infinity);
  const start = cellIndex(l, p);
  if (start < 0 || !walk[start]) return dist;
  // Dijkstra with a binary heap
  const heap: number[] = [];
  const key = (i: number): number => dist[i];
  const push = (i: number): void => {
    heap.push(i);
    let k = heap.length - 1;
    while (k > 0) {
      const pk = (k - 1) >> 1;
      if (key(heap[pk]) <= key(heap[k])) break;
      [heap[pk], heap[k]] = [heap[k], heap[pk]];
      k = pk;
    }
  };
  const pop = (): number => {
    const top = heap[0];
    const last = heap.pop() as number;
    if (heap.length > 0) {
      heap[0] = last;
      let k = 0;
      for (;;) {
        const a = 2 * k + 1;
        const b = a + 1;
        let m = k;
        if (a < heap.length && key(heap[a]) < key(heap[m])) m = a;
        if (b < heap.length && key(heap[b]) < key(heap[m])) m = b;
        if (m === k) break;
        [heap[m], heap[k]] = [heap[k], heap[m]];
        k = m;
      }
    }
    return top;
  };
  dist[start] = 0;
  push(start);
  const done = new Uint8Array(cols * rows);
  while (heap.length > 0) {
    const i = pop();
    if (done[i]) continue;
    done[i] = 1;
    const c = i % cols;
    const r = (i - c) / cols;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dc && !dr) continue;
        const cc = c + dc;
        const rr = r + dr;
        if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) continue;
        const j = rr * cols + cc;
        if (!walk[j] || done[j]) continue;
        if (dc && dr && (!walk[r * cols + cc] || !walk[rr * cols + c])) continue;
        const nd = dist[i] + (dc && dr ? Math.SQRT2 : 1) * l.cell;
        if (nd < dist[j]) {
          dist[j] = nd;
          push(j);
        }
      }
    }
  }
  return dist;
}

/** layout copy with every door open (solid cleared, open flag set) for path queries */
export function withDoorsOpen(l: DungeonLayout): DungeonLayout {
  const solid = l.solid.slice();
  for (const d of l.doors) for (const i of d.cells) solid[i] = 0;
  return { ...l, solid, doors: l.doors.map((d) => ({ ...d, open: true })) };
}

export function pathLength(from: Vec2, path: Vec2[]): number {
  let len = 0;
  let prev = from;
  for (const p of path) {
    len += Math.hypot(p.x - prev.x, p.z - prev.z);
    prev = p;
  }
  return len;
}
