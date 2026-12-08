// adapted from StarKnightt/golden-line/src/world/{terrain,chunk}.js at 279ad16b35cb5518c3bb581a433df336e0761625
import { grid, n, step, origin } from './golden-fields.json';
/** Height, RGB pigment and wheat coverage from the same source patch as the field reference camera. */
export function field(x: number, z: number, channel: number) {
  const u = Math.min(n - 1.001, Math.max(0, (x - origin) / step)),
    v = Math.min(n - 1.001, Math.max(0, (z - origin) / step));
  const k = (Math.floor(v) * n + Math.floor(u)) * 5 + channel,
    a = u % 1,
    b = v % 1;
  const s = (1 - b) * (grid[k] * (1 - a) + grid[k + 5] * a) + b * (grid[k + n * 5] * (1 - a) + grid[k + n * 5 + 5] * a);
  return channel === 0 ? s / 8 : channel === 4 ? s / 255 : (s / 255) ** 2;
}
