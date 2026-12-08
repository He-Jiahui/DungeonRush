/** Measure the real rasterizer and the first nav flood, in interleaved rounds after warming the JIT. */
import { buildLayout } from '../src/run/layout';
import { GridNav } from '../src/ai/nav';
const ids = ['dg.moonwake', 'dg.steppe', 'dg.tallowgate', 'dg.crags'];
const results = new Map(ids.map((id) => [id, { layout: [] as number[], nav: [] as number[] }]));
for (let seed = 0; seed < 45; seed++)
  for (let k = 0; k < ids.length; k++) {
    const id = ids[(k + seed) % ids.length],
      a = performance.now(),
      l = buildLayout(id, seed),
      b = performance.now();
    const nav = new GridNav(l);
    if (!nav.reachable(l.spawn, l.rooms[1].center)) throw Error('Invalid first room');
    const c = performance.now();
    if (seed >= 9) {
      results.get(id)!.layout.push(b - a);
      results.get(id)!.nav.push(c - b);
    }
  }
const median = (a: number[]) => a.sort((a, b) => a - b)[a.length >> 1];
for (const [id, r] of results)
  console.log(id, 'median ms (36 seeds)', JSON.stringify({ layout: median(r.layout), nav: median(r.nav) }));
