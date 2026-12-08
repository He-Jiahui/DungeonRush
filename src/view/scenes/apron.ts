import type { DungeonLayout } from '../../core/types';
import { groundOf } from '../ground';

/** Extend the floor height across the unwalkable strip. The source landscape joins this strip without a vertical grid wall. */
export function terrainApron(l: DungeonLayout, away: (x: number, z: number) => number, reach: number) {
  const n = l.cols * l.rows,
    nearest = new Int32Array(n).fill(-1),
    dist = new Uint16Array(n),
    queue = new Int32Array(n);
  let a = 0,
    b = 0;
  for (let i = 0; i < n; i++)
    if (l.tiles[i] === 1) {
      nearest[i] = i;
      queue[b++] = i;
    }
  while (a < b) {
    const i = queue[a++];
    for (const j of [i - l.cols, i + l.cols, i % l.cols ? i - 1 : -1, (i + 1) % l.cols ? i + 1 : -1])
      if (j >= 0 && j < n && nearest[j] < 0) {
        nearest[j] = nearest[i];
        dist[j] = dist[i] + 1;
        queue[b++] = j;
      }
  }
  const floor = groundOf(l);
  return (x: number, z: number) => {
    const cx = Math.min(l.cols - 1, Math.max(0, Math.floor(x))),
      cz = Math.min(l.rows - 1, Math.max(0, Math.floor(z))),
      i = cz * l.cols + cx;
    const distance = dist[i] + Math.max(0, -x, x - l.cols, -z, z - l.rows);
    if (distance === 0) return floor(x, z);
    const t = Math.min(1, distance / reach),
      k = t * t * (3 - 2 * t),
      y = l.elevation?.[nearest[i]] ?? 0;
    return y * (1 - k) + away(x, z) * k;
  };
}
