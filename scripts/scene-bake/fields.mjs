// adapted from StarKnightt/golden-line/src/world/{world,chunk,terrain}.js at 279ad16b35cb5518c3bb581a433df336e0761625
// Sample the opening countryside: its terrain, original linear albedo and planted tree coordinates.
import { writeFile } from 'node:fs/promises';
const base = process.argv[2],
  { createWorld } = await import(base + '/src/world/world.js'),
  { buildChunk } = await import(base + '/src/world/chunk.js');
const w = createWorld(),
  t = w.terrain,
  z0 = 1675,
  x0 = w.track.X(z0) - 22,
  level = t.height(x0, z0),
  grid = [],
  trees = [];
const sc = 2.2,
  n = 129,
  step = 8,
  origin = -360,
  sample = { color: [0, 0, 0], w: [0, 0, 0, 0], e: [0, 0, 0], f: [0, 0] };
for (let j = 0; j < n; j++)
  for (let i = 0; i < n; i++) {
    const x = x0 + (origin + i * step - 44) * sc,
      z = z0 + (origin + j * step - 21) * sc,
      h = t.height(x, z, false),
      slope = Math.hypot(t.height(x + 1, z, false) - h, t.height(x, z + 1, false) - h);
    t.materialAt(x, z, h, 1 / Math.sqrt(1 + slope * slope), x - w.track.X(z), t.biomeAt(z), sample);
    grid.push(
      Math.round(((h - level) / sc) * 8),
      ...sample.color.map((c) => Math.round(255 * Math.sqrt(Math.max(0, c)))),
      Math.round(255 * sample.w[1]),
    );
  }
for (let index = 6; index <= 13; index++) {
  const c = buildChunk(w, index),
    { cells, data } = c.trees;
  for (const cell of cells)
    for (let typ = 0; typ < 4; typ++) {
      const [start, count] = cell.ranges.slice(typ * 2, typ * 2 + 2);
      for (let i = start; i < start + count; i++) {
        const off = i * 8,
          x = (data[off] - x0) / sc + 44,
          z = (c.z0 + data[off + 2] - z0) / sc + 21;
        if (x < -140 || x > 380 || z < -110 || z > 360) continue;
        const nearLine = Math.abs(data[off] - w.track.X(c.z0 + data[off + 2])) < 65;
        if (!nearLine && data[off + 6] > 0.12) continue;
        trees.push([
          typ,
          Math.round(x * 10),
          Math.round(z * 10),
          Math.round(data[off + 3] * 100),
          Math.round(data[off + 4] * 100),
        ]);
      }
    }
}
await writeFile('src/view/scenes/golden-fields.json', JSON.stringify({ n, step, origin, grid, trees }) + '\n');
console.log('Field samples', n * n, 'source tree placements', trees.length);
