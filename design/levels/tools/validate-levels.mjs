#!/usr/bin/env node
/**
 * DESIGN-ONLY blockout checker for every *.level.json under design/levels (see design/DESIGN-DUNGEONRUSH-NEW-SCENES.md).
 *
 * This is a level-design tool, not product code and not a product test: nothing in src/ or tests/ imports it, it is
 * not wired into package.json, and it has no dependencies. It rasterises a blockout stub the way LayoutCanvas does
 * (1 m cells, half-open rects, first carve owns the cell) and applies the same rules the shipped layout tests apply to
 * Moonwake Citadel (tests/run/layout.test.ts, moonwake.test.ts, encounters.test.ts on tip 0e6c670), so the numbers
 * handed to the implementer are known to be buildable. It re-implements those rules from their descriptions; when the
 * real blueprints exist, the real tests are the authority.
 *
 *   node design/levels/tools/validate-levels.mjs                 # check every stub, print a summary
 *   node design/levels/tools/validate-levels.mjs --map steppe    # also print the ASCII overview map of one stub
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BODY = 0.9;            // spawn / entry / portal clearance (tests/run/layout.test.ts)
const ANCHOR_CLEAR = 6;      // clear floor round a pack anchor (moonwake.test.ts)
const ANCHOR_APART = 14;     // between a required pack and any other pack
const ANCHOR_ENTRY = 16;     // between a required pack and any room entry / the spawn
const BOSS_CLEAR = 5;        // round a boss or mini-boss spawn
const DOOR_MIN = 6;          // open-air door width (moonwake.test.ts); the base rule in layout.test.ts is 4
const MAX_STEP = 0.5;        // MAX_FLOOR_STEP in src/core/types.ts
const FORCES_SHARE = 0.85;   // src/run/director.ts
const PARTY_SPEED = 6;       // m/s, design/plan.md

function stubs(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...stubs(p));
    else if (name.endsWith('.level.json')) out.push(p);
  }
  return out.sort();
}

function mulberry(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { range: (lo, hi) => lo + next() * (hi - lo), int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), next };
}

/** the same budget spend as src/run/encounters.ts rollComposition */
function roll(table, budget, elite, rng, lead) {
  const out = []; const counts = new Map(); let left = Math.max(0, Math.floor(budget));
  if (elite) { out.push(table.elite.id); left -= table.elite.cost; }
  // PROPOSED PackSpec.lead / WaveSpec.lead: one enemy bought first, so a teaching beat always has its teacher
  if (lead) { const e = table.entries.find((x) => x.id === lead); if (!e) throw new Error('lead ' + lead + ' is not in its table'); out.push(lead); counts.set(lead, 1); left -= e.cost; }
  while (out.length < table.maxCount) {
    const choices = table.entries.filter((e) => e.cost <= left && (counts.get(e.id) ?? 0) < (e.max ?? Infinity));
    if (choices.length === 0) break;
    let total = 0; for (const e of choices) total += e.weight;
    let r = rng.range(0, total); let pick = choices[choices.length - 1];
    for (const e of choices) { r -= e.weight; if (r < 0) { pick = e; break; } }
    const have = counts.get(pick.id) ?? 0;
    const n = Math.max(1, Math.min(pick.group ?? 1, Math.floor(left / pick.cost), (pick.max ?? Infinity) - have, table.maxCount - out.length));
    for (let i = 0; i < n; i++) out.push(pick.id);
    counts.set(pick.id, have + n); left -= n * pick.cost;
  }
  const cheapest = table.entries.reduce((a, b) => (b.cost < a.cost ? b : a));
  while (out.length < 2) out.push(cheapest.id);
  return out;
}
const costOf = (table, ids) => ids.reduce((s, id) => s + (id === table.elite.id ? table.elite.cost : (table.entries.find((e) => e.id === id)?.cost ?? 0)), 0);

function build(L, pickOptional) {
  const { cols, rows } = L; const N = cols * rows;
  const floor = new Uint8Array(N), owner = new Int16Array(N).fill(-1), ledge = new Uint8Array(N), door = new Int16Array(N).fill(-1);
  const solid = new Uint8Array(N), ramp = new Uint8Array(N), opt = new Uint8Array(N), elev = new Float32Array(N);
  const problems = [];
  const idx = (c, r) => r * cols + c;
  const inside = (c, r) => c >= 1 && r >= 1 && c < cols - 1 && r < rows - 1;
  for (const l of L.ledges ?? []) for (let r = l.a[1]; r < l.a[3]; r++) for (let c = l.a[0]; c < l.a[2]; c++) if (inside(c, r)) ledge[idx(c, r)] = 1;
  const carve = (k, c, r, h, isRamp) => {
    if (!inside(c, r)) { problems.push('carve outside the grid margin at ' + c + ',' + r + ' (' + L.rooms[k].id + ')'); return; }
    const i = idx(c, r);
    if (ledge[i]) return;
    if (floor[i]) { if (owner[i] !== k) problems.push('rooms overlap at ' + c + ',' + r + ': ' + L.rooms[owner[i]]?.id + ' / ' + L.rooms[k].id); return; }
    floor[i] = 1; owner[i] = k; elev[i] = h; if (isRamp) ramp[i] = 1;
  };
  const shape = (k, op, base) => {
    const a = op.a; const h = op.h ?? base;
    if (op.op === 'rect') { for (let r = a[1]; r < a[3]; r++) for (let c = a[0]; c < a[2]; c++) carve(k, c, r, h, false); }
    else if (op.op === 'chamferRect') {
      const ch = a[4];
      for (let r = a[1]; r < a[3]; r++) for (let c = a[0]; c < a[2]; c++) {
        const dx = Math.min(c - a[0], a[2] - 1 - c), dz = Math.min(r - a[1], a[3] - 1 - r);
        if (dx + dz >= ch) carve(k, c, r, h, false);
      }
    } else if (op.op === 'circle') {
      for (let r = Math.floor(a[1] - a[2]); r < Math.ceil(a[1] + a[2]); r++) for (let c = Math.floor(a[0] - a[2]); c < Math.ceil(a[0] + a[2]); c++) {
        if (Math.hypot(c + 0.5 - a[0], r + 0.5 - a[1]) < a[2]) carve(k, c, r, h, false);
      }
    } else if (op.op === 'ramp') {
      // from = height at the low-coordinate end of the axis, to = height at the high-coordinate end
      const n = op.axis === 'x' ? a[2] - a[0] : a[3] - a[1];
      for (let r = a[1]; r < a[3]; r++) for (let c = a[0]; c < a[2]; c++) {
        const t = ((op.axis === 'x' ? c - a[0] : r - a[1]) + 0.5) / n;
        carve(k, c, r, op.from + (op.to - op.from) * t, true);
      }
    } else problems.push('unknown op ' + op.op);
  };
  L.rooms.forEach((room, k) => {
    for (const op of room.carve) shape(k, op, room.floor ?? 0);
    for (const o of (L.optional ?? []).filter((x) => x.room === room.id && pickOptional(x))) {
      for (let r = o.a[1]; r < o.a[3]; r++) for (let c = o.a[0]; c < o.a[2]; c++) { const before = floor[idx(c, r)]; carve(k, c, r, o.h ?? elevNear(o, room), false); if (!before && floor[idx(c, r)]) opt[idx(c, r)] = 1; }
    }
  });
  function elevNear(o, room) {
    // an optional pocket takes the height of the room floor it touches
    for (let r = o.a[1] - 1; r <= o.a[3]; r++) for (let c = o.a[0] - 1; c <= o.a[2]; c++) { if (!inside(c, r)) continue; const i = idx(c, r); if (floor[i] && !opt[i] && L.rooms[owner[i]]?.id === room.id) return elev[i]; }
    return room.floor ?? 0;
  }
  // doors: floor that belongs to no room; solid while closed
  (L.doors ?? []).forEach((d, k) => {
    const [from] = d.id.split('>');
    const fromRoom = L.rooms.find((r) => r.id === from);
    for (let r = d.a[1]; r < d.a[3]; r++) for (let c = d.a[0]; c < d.a[2]; c++) {
      const i = idx(c, r);
      if (floor[i]) problems.push('door ' + d.id + ' overlaps room floor at ' + c + ',' + r);
      floor[i] = 1; owner[i] = -1; door[i] = k; elev[i] = NaN;
    }
    d.width = Math.max(d.a[2] - d.a[0], d.a[3] - d.a[1]);
    d.fromRoom = fromRoom;
  });
  // door cells take the height of the floor they touch
  for (let pass = 0; pass < 4; pass++) for (let i = 0; i < N; i++) {
    if (door[i] < 0 || !Number.isNaN(elev[i])) continue;
    for (const j of [i - 1, i + 1, i - cols, i + cols]) if (floor[j] && !Number.isNaN(elev[j])) { elev[i] = elev[j]; break; }
  }
  // solid props
  for (const s of L.solids ?? []) {
    const rad = s.r;
    for (let r = Math.floor(s.at.z - rad - 1); r <= Math.ceil(s.at.z + rad + 1); r++) for (let c = Math.floor(s.at.x - rad - 1); c <= Math.ceil(s.at.x + rad + 1); c++) {
      if (!inside(c, r)) continue;
      if (Math.hypot(c + 0.5 - s.at.x, r + 0.5 - s.at.z) < rad + 0.25) { if (!floor[idx(c, r)]) problems.push(s.kind + ' at ' + s.at.x + ',' + s.at.z + ' is not on floor'); solid[idx(c, r)] = 1; }
    }
  }
  return { cols, rows, N, floor, owner, ledge, door, solid, ramp, opt, elev, problems, idx };
}

function walkable(G, L, openDoors) {
  const w = new Uint8Array(G.N);
  for (let i = 0; i < G.N; i++) {
    if (!G.floor[i] || G.solid[i]) continue;
    if (G.door[i] >= 0 && !openDoors(G.door[i])) continue;
    w[i] = 1;
  }
  return w;
}
function flood(G, w, p) {
  const m = new Uint8Array(G.N); const s = G.idx(Math.floor(p.x), Math.floor(p.z));
  if (!w[s]) return m;
  const stack = [s]; m[s] = 1;
  while (stack.length) { const i = stack.pop(); for (const j of [i - 1, i + 1, i - G.cols, i + G.cols]) if (w[j] && !m[j]) { m[j] = 1; stack.push(j); } }
  return m;
}
function clearAt(G, w, p, rad) {
  for (let r = Math.floor(p.z - rad); r <= Math.floor(p.z + rad); r++) for (let c = Math.floor(p.x - rad); c <= Math.floor(p.x + rad); c++) {
    const nx = Math.max(c, Math.min(p.x, c + 1)), nz = Math.max(r, Math.min(p.z, r + 1));
    if (Math.hypot(nx - p.x, nz - p.z) >= rad) continue;
    if (c < 0 || r < 0 || c >= G.cols || r >= G.rows || !w[G.idx(c, r)]) return false;
  }
  return true;
}
function dijkstra(G, w, p) {
  const dist = new Float64Array(G.N).fill(Infinity); const s = G.idx(Math.floor(p.x), Math.floor(p.z));
  if (!w[s]) return dist;
  dist[s] = 0; const heap = [[0, s]];
  const push = (e) => { heap.push(e); let k = heap.length - 1; while (k > 0) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } };
  const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  while (heap.length) {
    const [d, i] = pop(); if (d > dist[i]) continue;
    const c = i % G.cols, r = (i - c) / G.cols;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dc && !dr) continue; const cc = c + dc, rr = r + dr; const j = G.idx(cc, rr);
      if (!w[j]) continue; if (dc && dr && (!w[G.idx(cc, r)] || !w[G.idx(c, rr)])) continue;
      const nd = d + (dc && dr ? Math.SQRT2 : 1); if (nd < dist[j]) { dist[j] = nd; push([nd, j]); }
    }
  }
  return dist;
}

function check(L, opts) {
  const errs = [], notes = [];
  const all = build(L, () => true);
  errs.push(...all.problems);
  const G = all; const wOpen = walkable(G, L, () => true);
  const roomIndex = new Map(L.rooms.map((r, k) => [r.id, k]));
  const at = (p) => G.idx(Math.floor(p.x), Math.floor(p.z));
  const inRoom = (p, id) => G.owner[at(p)] === roomIndex.get(id);

  // 1. contract shape
  if (L.rooms.length !== 8) errs.push('room count ' + L.rooms.length + ' (the run contract is 8)');
  if (L.doors.length !== L.rooms.length - 2) errs.push('door count ' + L.doors.length + ' (one per room pair after the start room)');
  L.doors.forEach((d, k) => {
    const want = L.rooms[k + 1].id + '>' + L.rooms[k + 2].id;
    if (d.id !== want) errs.push('door ' + k + ' is ' + d.id + ', route order wants ' + want);
    if (d.width < DOOR_MIN) errs.push('door ' + d.id + ' width ' + d.width + ' (open-air rooms want ' + DOOR_MIN + ' m)');
    for (let r = d.a[1]; r < d.a[3]; r++) for (let c = d.a[0]; c < d.a[2]; c++) if (G.ledge[G.idx(c, r)]) { errs.push('door ' + d.id + ' crosses a ledge cell at ' + c + ',' + r); r = 1e9; break; }
    if ((k === 0) !== !!d.open) errs.push('door ' + d.id + ': only the first (arena) door starts open');
  });
  const kinds = L.rooms.map((r) => r.kind).join(',');
  if (!/^start,(corridor|pack),arena,pack,miniboss,arena,corridor,boss$/.test(kinds)) errs.push('room kinds ' + kinds);

  // 2. reachability and door order (soft-lock check)
  const openAll = flood(G, wOpen, L.spawn);
  let stranded = 0; for (let i = 0; i < G.N; i++) if (wOpen[i] && !openAll[i]) stranded++;
  if (stranded) errs.push(stranded + ' walkable cells unreachable with every door open');
  for (let k = 0; k < L.doors.length; k++) {
    const w = walkable(G, L, (d) => d <= k);
    const m = flood(G, w, L.spawn);
    const n = L.rooms.filter((r) => m[at(r.center)] && m[at(r.entry)]).length;
    if (L.rooms.some((r) => m[at(r.center)] !== m[at(r.entry)])) errs.push('with doors 0..' + k + ' open a room has its entry and its centre on different sides of a closed door');
    if (n !== Math.min(L.rooms.length, k + 3)) errs.push('with doors 0..' + k + ' open ' + n + ' rooms are reachable, want ' + Math.min(L.rooms.length, k + 3));
  }

  // 3. clearance
  if (!clearAt(G, wOpen, L.spawn, BODY)) errs.push('spawn lacks clearance');
  for (const r of L.rooms) {
    for (const [n, p] of [['entry', r.entry], ['center', r.center], ...r.portals.map((p, i) => ['portal' + i, p])]) {
      if (!clearAt(G, wOpen, p, BODY)) errs.push(r.id + '.' + n + ' lacks clearance');
      if (n !== 'entry' && !inRoom(p, r.id)) errs.push(r.id + '.' + n + ' is not inside its room');
    }
    if (!inRoom(r.entry, r.id)) errs.push(r.id + '.entry is not on its own room floor');
    if ((r.kind === 'boss' || r.kind === 'miniboss') && !clearAt(G, wOpen, r.center, BOSS_CLEAR)) errs.push(r.id + ' boss spawn lacks ' + BOSS_CLEAR + ' m');
    if (r.kind === 'arena' && r.portals.length !== 5) notes.push(r.id + ': ' + r.portals.length + ' portals (shipped arenas have 5)');
  }
  const entries = [L.spawn, ...L.rooms.map((r) => r.entry)];
  for (const p of L.packs) {
    const tag = 'pack ' + p.room + '@' + p.at.x + ',' + p.at.z;
    if (!clearAt(G, wOpen, p.at, ANCHOR_CLEAR)) errs.push(tag + ' lacks ' + ANCHOR_CLEAR + ' m of clear floor');
    if (!inRoom(p.at, p.room)) errs.push(tag + ' is not inside its room');
    if (!L.tables[p.table]) errs.push(tag + ' uses unknown table ' + p.table);
    if (p.optional) continue;
    for (const q of L.packs) if (q !== p && Math.hypot(q.at.x - p.at.x, q.at.z - p.at.z) < ANCHOR_APART) errs.push(tag + ' is under ' + ANCHOR_APART + ' m from another pack');
    for (const e of entries) if (Math.hypot(e.x - p.at.x, e.z - p.at.z) < ANCHOR_ENTRY) errs.push(tag + ' crowds an entry (' + e.x + ',' + e.z + ')');
  }

  // 4. room metrics (open-air rules of moonwake.test.ts) and bounds
  const stats = [];
  L.rooms.forEach((room, k) => {
    let area = 0, minC = Infinity, maxC = -Infinity, minR = Infinity, maxR = -Infinity;
    const dp = new Uint16Array(G.N); let sq = 0;
    for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) {
      const i = G.idx(c, r); if (G.owner[i] !== k) continue;
      minC = Math.min(minC, c); maxC = Math.max(maxC, c); minR = Math.min(minR, r); maxR = Math.max(maxR, r);
      if (!wOpen[i]) continue; area++;
      dp[i] = Math.min(dp[i - 1], dp[i - G.cols], dp[i - G.cols - 1]) + 1; if (dp[i] > sq) sq = dp[i];
    }
    room.bounds = [minC, minR, maxC + 1, maxR + 1];
    stats.push({ id: room.id, kind: room.kind, area, square: sq, bounds: room.bounds });
    const combat = ['pack', 'arena', 'miniboss', 'boss'].includes(room.kind);
    if (combat && sq < 20) errs.push(room.id + ' largest open square ' + sq + ' m (< 20)');
    if (combat && area < 700) errs.push(room.id + ' floor ' + area + ' m2 (< 700)');
  });
  for (const room of L.rooms.filter((r) => r.kind === 'boss' || r.kind === 'miniboss')) {
    const [x0, z0, x1, z1] = room.bounds; const k = roomIndex.get(room.id);
    for (let r = z0; r < z1; r++) for (let c = x0; c < x1; c++) { const o = G.owner[G.idx(c, r)]; if (G.floor[G.idx(c, r)] && o >= 0 && o !== k) { errs.push(room.id + ' bounds contain floor of ' + L.rooms[o].id + ' at ' + c + ',' + r); r = z1; break; } }
  }
  // narrow share
  let narrow = 0, total = 0;
  { const runX = new Uint16Array(G.N), runZ = new Uint16Array(G.N);
    for (let r = 0; r < G.rows; r++) { let c = 0; while (c < G.cols) { if (!wOpen[G.idx(c, r)]) { c++; continue; } let e = c; while (e < G.cols && wOpen[G.idx(e, r)]) e++; for (let q = c; q < e; q++) runX[G.idx(q, r)] = e - c; c = e; } }
    for (let c = 0; c < G.cols; c++) { let r = 0; while (r < G.rows) { if (!wOpen[G.idx(c, r)]) { r++; continue; } let e = r; while (e < G.rows && wOpen[G.idx(c, e)]) e++; for (let q = r; q < e; q++) runZ[G.idx(c, q)] = e - r; r = e; } }
    for (let i = 0; i < G.N; i++) { if (!wOpen[i]) continue; total++; if (Math.min(runX[i], runZ[i]) < 10) narrow++; } }
  const share = narrow / total;
  if (share > (L.narrowShareMax ?? 0.15)) errs.push('narrow floor share ' + (share * 100).toFixed(1) + '% (max ' + ((L.narrowShareMax ?? 0.15) * 100) + '%)');

  // 5. elevation: no step over MAX_FLOOR_STEP between neighbouring floor cells; span; overlooks across ledges
  let lo = Infinity, hi = -Infinity, worst = 0, worstAt = '';
  for (let i = 0; i < G.N; i++) {
    if (!G.floor[i]) continue; lo = Math.min(lo, G.elev[i]); hi = Math.max(hi, G.elev[i]);
    for (const j of [i + 1, i + G.cols]) if (G.floor[j]) { const d = Math.abs(G.elev[i] - G.elev[j]); if (d > worst) { worst = d; worstAt = (i % G.cols) + ',' + Math.floor(i / G.cols); } }
  }
  if (worst > MAX_STEP + 1e-6) errs.push('floor step ' + worst.toFixed(2) + ' m at ' + worstAt + ' (max ' + MAX_STEP + ')');
  const looks = new Map();
  for (let r = 1; r < G.rows - 1; r++) for (let c = 1; c < G.cols - 1; c++) {
    const a = G.idx(c, r); if (!G.floor[a] || G.owner[a] < 0) continue;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let k = 1;
      while (k <= 3) {
        const cc = c + dc * k, rr = r + dr * k; if (cc < 0 || rr < 0 || cc >= G.cols || rr >= G.rows) break;
        const j = G.idx(cc, rr);
        if (G.ledge[j] && !G.floor[j]) { k++; continue; }
        if (G.floor[j] && k > 1 && G.owner[j] >= 0 && G.elev[a] - G.elev[j] >= 2.5) {
          const key = L.rooms[G.owner[a]].id + '>' + L.rooms[G.owner[j]].id; const g = looks.get(key) ?? { cells: 0, drop: 0 };
          g.cells++; g.drop = Math.max(g.drop, G.elev[a] - G.elev[j]); looks.set(key, g);
        }
        break;
      }
    }
  }

  // 6. pacing (level-design sawtooth)
  if (L.beats[0].type !== 'teach') errs.push('the level does not open on a teach beat');
  let run = 0;
  L.beats.forEach((b, i) => { run = b.intensity >= 0.7 ? run + 1 : 0; if (run > 2) errs.push(b.room + ': ' + run + ' high beats in a row'); if (b.type === 'climax' && L.beats[i - 1]?.type !== 'rest') errs.push('no rest before ' + b.room); });
  if (L.beats.map((b) => b.room).join() !== L.rooms.map((r) => r.id).join()) errs.push('beats do not follow the room order');

  // 7. encounter shape and trash volume
  if (L.arenas[0].waves.length !== 3 || L.arenas[1].waves.length !== 4 || !L.arenas[1].waves[3].elite) errs.push('arena wave shape differs from the shipped contract (3 waves, then 4 with a closing elite)');
  const hall = L.packs.filter((p) => p.room === L.rooms[3].id && !p.optional);
  if (hall.length !== 3 || !hall.some((p) => p.elite)) errs.push('the fourth room wants 3 required packs with an elite');
  for (const t of Object.values(L.tables)) for (const e of [...t.entries, t.elite]) if (!L.roster.includes(e.id)) errs.push('table entry ' + e.id + ' is not in the roster');
  for (const id of L.roster) if (!Object.values(L.tables).some((t) => t.elite.id === id || t.entries.some((e) => e.id === id))) errs.push('roster entry ' + id + ' is in no table');
  for (const a of L.arenas) for (const wv of a.waves) if (wv.table && !L.tables[wv.table]) errs.push('wave uses unknown table ' + wv.table);
  const bodies = [], forces = [], required = [], slack = []; let short = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const rng = mulberry(seed * 7919 + 13);
    const chosen = new Set();
    for (const [name, g] of Object.entries(L.groups ?? {})) {
      const pool = (L.optional ?? []).filter((o) => o.group === name); const want = rng.int(g.pick[0], g.pick[1]);
      while (chosen.size < 1e9 && pool.length && [...chosen].filter((o) => o.group === name).length < want) chosen.add(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
    }
    let b = 0, f = 0, must = 0;
    for (const p of L.packs) {
      if (p.optional && ![...chosen].some((o) => o.at.x === p.at.x && o.at.z === p.at.z)) continue;
      const ids = roll(L.tables[p.table], p.budget, !!p.elite, rng, p.lead); b += ids.length; const c = costOf(L.tables[p.table], ids); f += c; if (!p.optional) must += c;
    }
    for (const a of L.arenas) for (const wv of a.waves) { const t = L.tables[wv.table ?? a.table]; const ids = roll(t, wv.budget, !!wv.elite, rng, wv.lead); b += ids.length; const c = costOf(t, ids); f += c; must += c; }
    const gate = Math.ceil(f * FORCES_SHARE);
    if (must < gate) short++;           // the game would clamp the gate to the required content: no slack left
    bodies.push(b); forces.push(f); required.push(Math.min(gate, must)); slack.push(must - gate);
  }
  if (short) errs.push('in ' + short + ' of 200 seeds the 85% forces gate is larger than the forces of required packs and waves (optional pockets would be needed)');
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const mb = mean(bodies);
  if (mb < 55 || mb > 70) errs.push('mean trash ' + mb.toFixed(1) + ' (want 55-70)');
  if (Math.min(...bodies) < 50 || Math.max(...bodies) > 76) errs.push('trash range ' + Math.min(...bodies) + '..' + Math.max(...bodies) + ' (want 50..76)');

  // 8. route length and a par-time estimate
  let path = 0; const legs = [];
  let prev = L.spawn;
  for (const room of L.rooms.slice(1)) {
    const d = dijkstra(G, wOpen, prev)[at(room.center)]; legs.push(room.id + ' ' + Math.round(d)); path += d; prev = room.center;
  }
  const fight = L.rooms.reduce((s, r) => s + r.expectedClear, 0);
  const estimate = fight + path / PARTY_SPEED;
  if (L.parTime < 480 || L.parTime > 720) errs.push('par time ' + L.parTime + ' outside 8-12 min');
  // the 8% margin is this checker's own rule of thumb, not a shipped test
  if (estimate > L.parTime * 0.92) errs.push('expected clear ' + Math.round(estimate) + ' s leaves under 8% of the ' + L.parTime + ' s clock');

  return { G, wOpen, errs, notes, stats, share, lo, hi, worst, looks: [...looks.entries()].filter(([, g]) => g.cells >= 6), bodies: { mean: mb, min: Math.min(...bodies), max: Math.max(...bodies) }, forces: { mean: mean(forces), required: mean(required), slack: Math.min(...slack) }, path, legs, fight, estimate, total };
}

/** ASCII overview: 2 m per column, 4 m per line, north up */
function map(L, res) {
  const { G } = res; const SX = 2, SZ = 4; const lines = [];
  const mark = new Map();
  const put = (p, ch) => mark.set(Math.floor(p.x / SX) + ',' + Math.floor(p.z / SZ), ch);
  for (const p of L.packs) put(p.at, p.optional ? 'o' : p.elite ? 'E' : 'P');
  for (const r of L.rooms) { for (const q of r.portals) put(q, '*'); if (r.kind === 'boss' || r.kind === 'miniboss') put(r.center, 'B'); }
  put(L.spawn, 'S');
  for (let z = Math.ceil(G.rows / SZ) - 1; z >= 0; z--) {
    let s = '';
    for (let x = 0; x < Math.ceil(G.cols / SX); x++) {
      const m = mark.get(x + ',' + z); if (m) { s += m; continue; }
      let fl = 0, dr = 0, rp = 0, sd = 0, lg = 0, op = 0, own = -1;
      for (let dz = 0; dz < SZ; dz++) for (let dx = 0; dx < SX; dx++) {
        const c = x * SX + dx, r = z * SZ + dz; if (c >= G.cols || r >= G.rows) continue; const i = G.idx(c, r);
        if (G.floor[i]) { fl++; if (G.door[i] >= 0) dr++; if (G.ramp[i]) rp++; if (G.solid[i]) sd++; if (G.opt[i]) op++; if (G.owner[i] >= 0) own = G.owner[i]; }
        else if (G.ledge[i]) lg++;
      }
      s += dr >= 2 ? '+' : sd >= 2 ? '#' : fl >= 4 ? (rp >= 4 ? '/' : op >= 4 ? ':' : String(own + 1)) : lg >= 2 ? '~' : fl > 0 ? '.' : ' ';
    }
    lines.push(s.replace(/\s+$/, ''));
  }
  while (lines.length && lines[0] === '') lines.shift();
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}

const args = process.argv.slice(2);
const wantMap = args.includes('--map') ? args[args.indexOf('--map') + 1] : null;
let failed = 0;
for (const file of stubs(ROOT)) {
  const L = JSON.parse(readFileSync(file, 'utf8'));
  if (L.designOnly !== true) { console.log('SKIP ' + file + ' (not marked designOnly)'); continue; }
  const res = check(L);
  const ok = res.errs.length === 0; if (!ok) failed++;
  console.log((ok ? 'PASS ' : 'FAIL ') + L.id + '  ' + L.name + '  (' + L.cols + ' x ' + L.rows + ' cells, ' + res.total + ' m2 walkable)');
  for (const e of res.errs) console.log('  ERROR ' + e);
  for (const n of res.notes) console.log('  note  ' + n);
  console.log('  rooms   ' + res.stats.map((s) => s.id + ' ' + s.area + ' m2 / square ' + s.square).join(', '));
  console.log('  height  ' + res.lo + ' .. ' + res.hi + ' m, largest step ' + res.worst.toFixed(2) + ' m; overlooks ' + (res.looks.map(([k, g]) => k + ' (' + g.cells + ' m, ' + g.drop.toFixed(1) + ' m drop)').join('; ') || 'none'));
  console.log('  narrow  ' + (res.share * 100).toFixed(1) + '% of walkable floor is under 10 m clear width');
  console.log('  trash   mean ' + res.bodies.mean.toFixed(1) + ' bodies (' + res.bodies.min + '..' + res.bodies.max + ' over 200 seeds); forces mean ' + res.forces.mean.toFixed(0) + ', smallest slack of required content over the gate ' + res.forces.slack + ', gate about ' + res.forces.required.toFixed(0));
  console.log('  route   ' + Math.round(res.path) + ' m centre to centre (' + res.legs.join(', ') + '); fights ' + res.fight + ' s + travel ' + Math.round(res.path / PARTY_SPEED) + ' s = ' + Math.round(res.estimate) + ' s of a ' + L.parTime + ' s clock');
  if (wantMap && file.includes(wantMap)) console.log(map(L, res));
}
process.exit(failed ? 1 : 0);
