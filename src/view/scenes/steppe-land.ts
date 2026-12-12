import type { DungeonLayout } from '../../core/types';
import { smoothstep } from '../util';
import { terrainApron } from './apron';
import { field } from './fields';

const heights = new WeakMap<DungeonLayout, (x: number, z: number) => number>();

/** Preserve the playable elevations. Relax only the intervening apron so neighboring floor heights
 * meet as a bank instead of the vertical step produced by switching nearest floor cells. */
export function steppeHeight(l: DungeonLayout) {
  const cached = heights.get(l);
  if (cached) return cached;
  const base = terrainApron(l, (x, z) => field(x, z, 0), 18);
  const w = l.cols + 1,
    h = l.rows + 1;
  const source = new Float32Array(w * h),
    fixed = new Uint8Array(w * h);
  for (let z = 0; z < h; z++)
    for (let x = 0; x < w; x++) {
      source[z * w + x] = base(x, z);
      fixed[z * w + x] = +(
        x === 0 ||
        z === 0 ||
        x === l.cols ||
        z === l.rows ||
        l.tiles[z * l.cols + x] === 1
      );
    }
  let bank = source.slice(),
    next = source.slice();
  for (let pass = 0; pass < 20; pass++) {
    for (let i = w; i < bank.length - w; i++)
      if (!fixed[i])
        next[i] = 0.24 * (bank[i - 1] + bank[i + 1] + bank[i - w] + bank[i + w]) + 0.04 * source[i];
    [bank, next] = [next, bank];
  }
  const vertex = (x: number, z: number) =>
    x < 0 || z < 0 || x > l.cols || z > l.rows ? base(x, z) : bank[z * w + x];
  const start = (x: number, end: number) =>
    x < 0 ? Math.floor(x / 8) * 8 : x >= end ? end + Math.floor((x - end) / 8) * 8 : Math.floor(x);
  // Sample the same two triangles the terrain mesh draws, including its coarse outer grid.
  const height = (x: number, z: number) => {
    const ix = start(x, l.cols),
      iz = start(z, l.rows),
      dx = ix < 0 || ix >= l.cols ? 8 : 1,
      dz = iz < 0 || iz >= l.rows ? 8 : 1;
    const u = (x - ix) / dx,
      v = (z - iz) / dz,
      b = vertex(ix + dx, iz),
      c = vertex(ix, iz + dz);
    return u + v <= 1
      ? (1 - u - v) * vertex(ix, iz) + u * b + v * c
      : (1 - v) * b + (1 - u) * c + (u + v - 1) * vertex(ix + dx, iz + dz);
  };
  heights.set(l, height);
  return height;
}

// A cart turns around the fire, then follows the twin ruts out between the north wagons.
// Beyond the camp the drove road bends east across the Long Grass towards the first stone ring.
export function droveTrack(x: number, z: number) {
  const t = Math.min(1, Math.max(0, (z - 42) / 32));
  const lane = Math.abs(x - 44 - 1.25 * Math.sin((z - 25) * 0.095) - 10 * t * t);
  const ring = Math.abs(Math.hypot(x - 44, (z - 24) * 1.08) - 8.2);
  let distance = Math.min(
    ring,
    Math.hypot(lane, Math.max(0, 24 - z, z - 74)),
    Math.hypot(z - 74, Math.max(0, 54 - x, x - 214)),
  );
  // The herd turns at the east bank, then climbs west over both ramps to the last ring.
  if (z > 68 && x > 207)
    distance = Math.min(distance, Math.hypot(x - 214 - .88 * Math.sin((z - 74) * .104), Math.max(0, 74 - z, z - 135)));
  if (z > 110) {
    const rise = smoothstep((x - 84) / 90);
    const line = 120 + rise * 15 + 1.45 * Math.sin((x - 44) * .106);
    distance = Math.min(distance, Math.hypot(z - line, Math.max(0, 44 - x, x - 214)),
      Math.hypot(x - 44, Math.max(0, 120 - z, z - 169)));
  }
  return distance;
}

/** Last damp pockets in the old riverbed. The same flood line controls ground and live cover. */
export function fordMoisture(x: number, z: number, height: number) {
  if (x <= 172 || x >= 206 || z <= 44 || z >= 104 || height >= -.35) return 0;
  const channel = x - 189 - 2.8 * Math.sin(z * .19) - 1.3 * Math.sin(z * .47);
  return smoothstep((-height - .35) / 2.45) * smoothstep(Math.min(z - 44, 104 - z) / 5) *
    (.38 + .62 * (1 - smoothstep((Math.abs(channel) - 1.1) / 6.8)));
}

/** Signed distance to the edge of the mown camp. Break up its rim, but keep every wagon rooted in short turf. */
export function campEdge(x: number, z: number) {
  return (
    Math.hypot((x - 44) * 0.94, z - 24) -
    11.7 +
    0.45 * Math.sin(x * 0.6 + z * 0.21) +
    0.45 * Math.sin(z * 0.45 - x * 0.17)
  );
}

export function cropCover(x: number, z: number, track: number, edge: number) {
  const drill = x - 0.25 * z;
  const swath = Math.abs(drill - 16 * Math.round(drill / 16));
  const wheeling = smoothstep((Math.abs(swath - 0.85) - 0.14) / 0.35);
  return (
    (0.04 + 0.96 * wheeling) *
    field(x, z, 4) *
    smoothstep((edge + 0.2) / 2.6) *
    smoothstep((track - 1.05) / 1.25)
  );
}
