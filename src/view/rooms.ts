import type { DungeonLayout } from '../core/types';

/**
 * Which room each floor cell belongs to, by flood fill from each room centre through floor cells inside the room's
 * bounds (doorways stop the fill). Room bounding boxes may overlap, so per-room look settings (wall height, ceiling)
 * must come from this map, never from the boxes. -1 = no room (doorways, corridors outside every room).
 */
export function roomCells(L: DungeonLayout): Int16Array {
  const { cols, rows, tiles } = L;
  const map = new Int16Array(cols * rows).fill(-1);
  const door = new Uint8Array(cols * rows);
  for (const d of L.doors) for (const i of d.cells) door[i] = 1;
  L.rooms.forEach((room, k) => {
    const c0 = Math.floor((room.center.x - L.origin.x) / L.cell);
    const r0 = Math.floor((room.center.z - L.origin.z) / L.cell);
    if (c0 < 0 || r0 < 0 || c0 >= cols || r0 >= rows) return;
    const start = r0 * cols + c0;
    if (tiles[start] !== 1 || map[start] !== -1) return;
    const minC = Math.floor((room.minX - L.origin.x) / L.cell);
    const maxC = Math.ceil((room.maxX - L.origin.x) / L.cell);
    const minR = Math.floor((room.minZ - L.origin.z) / L.cell);
    const maxR = Math.ceil((room.maxZ - L.origin.z) / L.cell);
    const stack = [start];
    map[start] = k;
    while (stack.length > 0) {
      const i = stack.pop() as number;
      const c = i % cols;
      const r = (i - c) / cols;
      const nb = [c > minC ? i - 1 : -1, c + 1 < maxC ? i + 1 : -1, r > minR ? i - cols : -1, r + 1 < maxR ? i + cols : -1];
      for (const j of nb) {
        if (j < 0 || map[j] !== -1 || tiles[j] !== 1 || door[j]) continue;
        map[j] = k;
        stack.push(j);
      }
    }
  });
  return map;
}

/** the room of a cell or, for walls / ledges / doorways, of the floor cells around it (-1 when none) */
export function roomAround(L: DungeonLayout, map: Int16Array, c: number, r: number, reach = 1): number {
  if (c >= 0 && r >= 0 && c < L.cols && r < L.rows && map[r * L.cols + c] >= 0) return map[r * L.cols + c];
  for (let k = 1; k <= reach; k++) {
    for (let dr = -k; dr <= k; dr++) for (let dc = -k; dc <= k; dc++) {
      const cc = c + dc;
      const rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= L.cols || rr >= L.rows) continue;
      const v = map[rr * L.cols + cc];
      if (v >= 0) return v;
    }
  }
  return -1;
}
