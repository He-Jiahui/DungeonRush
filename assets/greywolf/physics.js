// Generated from Grey Wolf Contract SHA-256 3cdc62b300d0e6f6571bbb155a6bdbfff4230f8d21798474b111baa16fff1207 by scripts/scene-bake/greywolf.mjs.

import {Vector3} from 'three/src/math/Vector3.js';

const THREE={Vector3};

const __m15_util_js = (() => {

const TAU = Math.PI * 2;

function hash2(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

function fbm2(x, y, oct) {
  let a = 0.5, s = 0, n = 0;
  for (let i = 0; i < (oct || 4); i++) { s += a * vnoise2(x, y); n += a; a *= 0.5; const nx = x * 1.6 + y * 1.2 + 17.3; y = -x * 1.2 + y * 1.6 + 9.1; x = nx; }
  return s / n;
}

return {TAU, fbm2, vnoise2};
})();

const __m49_physics_js = (() => {

const TAU = __m15_util_js.TAU;

const F_SEE = 1;

const F_WALK = 2;

const F_THRU = 4;

const TERRAIN_CALLERS = [
  (h, S) => () => { S[44] = h(S[42], S[43]); },
  (h, S) => () => { S[44] = h(S[42], S[43]); },
  (h, S) => () => { S[44] = h(S[42], S[43]); },
  (h, S) => () => { S[44] = h(S[42], S[43]); },
];

const terrainSlots = new WeakMap();

let terrainSlotNext = 0;

const HEAD_EPS = 0.02;

function createPhysics(cfg) {
  cfg = cfg || {};
  const heightAt = cfg.heightAt || (() => 0);
  const bounds = cfg.bounds || { min: [-1e5, -1e5, -1e5], max: [1e5, 1e5, 1e5] };
  const terrainMat = cfg.terrainMat || 'earth';
  const bx0 = bounds.min[0], by0 = bounds.min[1], bz0 = bounds.min[2];
  const bx1 = bounds.max[0], by1 = bounds.max[1], bz1 = bounds.max[2];
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

  // ───────────────────────────── collider storage (struct of arrays)
  let cap = 0, count = 0, colliderRevision = 0;
  let CX, CY, CZ, HX, HY, HZ, CS, SN, TOP, BOT, AX0, AX1, AZ0, AZ1, FL, STAMP;
  const cols = [];            // index -> collider object
  const MAT = [];             // index -> material name
  const indexOf = new Map();  // collider object -> index

  function reserve(n) {
    if (n <= cap) return;
    let nc = Math.max(64, cap * 2); while (nc < n) nc *= 2;
    const g = (old) => { const a = new Float64Array(nc); if (old) a.set(old); return a; };
    CX = g(CX); CY = g(CY); CZ = g(CZ); HX = g(HX); HY = g(HY); HZ = g(HZ); CS = g(CS); SN = g(SN);
    TOP = g(TOP); BOT = g(BOT); AX0 = g(AX0); AX1 = g(AX1); AZ0 = g(AZ0); AZ1 = g(AZ1);
    const f = new Uint8Array(nc); if (FL) f.set(FL); FL = f;
    STAMP = new Uint32Array(nc);
    cap = nc;
  }
  function writeCol(i, c) {
    const yaw = c.yaw || 0, cs = Math.cos(yaw), sn = Math.sin(yaw);
    const hx = Math.abs(c.h[0]), hy = Math.abs(c.h[1]), hz = Math.abs(c.h[2]);
    CX[i] = c.c[0]; CY[i] = c.c[1]; CZ[i] = c.c[2]; HX[i] = hx; HY[i] = hy; HZ[i] = hz; CS[i] = cs; SN[i] = sn;
    TOP[i] = c.c[1] + hy; BOT[i] = c.c[1] - hy;
    const ex = Math.abs(cs) * hx + Math.abs(sn) * hz, ez = Math.abs(sn) * hx + Math.abs(cs) * hz;
    AX0[i] = c.c[0] - ex; AX1[i] = c.c[0] + ex; AZ0[i] = c.c[2] - ez; AZ1[i] = c.c[2] + ez;
    FL[i] = (c.see === false ? 0 : F_SEE) | (c.walk === false ? 0 : F_WALK) | (c.seeThrough === true ? F_THRU : 0);
    cols[i] = c; MAT[i] = c.mat || 'stone'; indexOf.set(c, i);
  }

  // ───────────────────────────── uniform spatial hash over XZ (CSR layout), rebuilt lazily
  let hashDirty = true, cs = 4, inv = 0.25, gx0 = 0, gz0 = 0, gnx = 1, gnz = 1;
  let cellStart = new Int32Array(2), cellItems = new Int32Array(0), qid = 1;

  function rebuildHash() {
    hashDirty = false;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < count; i++) {
      if (AX0[i] < x0) x0 = AX0[i]; if (AX1[i] > x1) x1 = AX1[i];
      if (AZ0[i] < z0) z0 = AZ0[i]; if (AZ1[i] > z1) z1 = AZ1[i];
    }
    if (!count) { x0 = z0 = 0; x1 = z1 = 1; }
    cs = Math.max(4, Math.max(x1 - x0, z1 - z0) / 256); inv = 1 / cs;
    gx0 = x0 - 0.01; gz0 = z0 - 0.01;
    gnx = Math.max(1, Math.ceil((x1 + 0.01 - gx0) * inv)); gnz = Math.max(1, Math.ceil((z1 + 0.01 - gz0) * inv));
    const n = gnx * gnz;
    cellStart = new Int32Array(n + 1);
    for (let pass = 0; pass < 2; pass++) {
      let fill = null;
      if (pass === 1) {
        for (let c = 0; c < n; c++) cellStart[c + 1] += cellStart[c];
        cellItems = new Int32Array(cellStart[n]);
        fill = cellStart.slice(0, n);
      }
      for (let i = 0; i < count; i++) {
        const ix0 = Math.floor((AX0[i] - gx0) * inv), ix1 = Math.min(gnx - 1, Math.floor((AX1[i] - gx0) * inv));
        const iz0 = Math.floor((AZ0[i] - gz0) * inv), iz1 = Math.min(gnz - 1, Math.floor((AZ1[i] - gz0) * inv));
        for (let iz = iz0; iz <= iz1; iz++) for (let ix = ix0; ix <= ix1; ix++) {
          const c = iz * gnx + ix;
          if (pass === 0) cellStart[c + 1]++; else cellItems[fill[c]++] = i;
        }
      }
    }
  }

  // V8 allocation hygiene (measured with the heap profiler, see tests/physics_test.mjs "alloc" probe):
  //  * every double that crosses a non-inlined call (argument or return value) or is written to a closure variable
  //    is boxed as a fresh HeapNumber -> doubles travel between the internal functions in the typed scratch SC and
  //    closure variables only ever hold small integers / booleans;
  //  * a named constant or the global `Infinity` merged with a computed double makes the merged value a tagged
  //    pointer, so every later result is boxed -> "no limit" sentinels are written as the literal 1e300 in place.
  const SC = new Float64Array(48);
  SC[39] = NaN; SC[40] = NaN;
  const QX0 = 0, QZ0 = 1, QX1 = 2, QZ1 = 3, QY0 = 4, QY1 = 5;                            // gather() query box
  const M_R = 6, M_H = 7, M_STEP = 8, M_XMIN = 9, M_XMAX = 10, M_ZMIN = 11, M_ZMAX = 12;  // mover: per-call constants
  const M_PX = 13, M_PZ = 14, M_VX = 15, M_VZ = 16, M_WORST = 17, M_Y0 = 18, M_YREF = 19, M_UCAP = 20;
  const S_GY = 21, S_CL = 22, S_TH = 23;                                                  // supportPass() results
  const R_OX = 24, R_OY = 25, R_OZ = 26, R_DX = 27, R_DY = 28, R_DZ = 29;                 // ray origin / direction
  const R_TMAX = 30, R_E = 31, R_T = 32, R_EXIT = 33, R_BEST = 34, R_YOFF = 35, R_TT = 36, R_GT = 37, R_R2 = 38;
  const H_X = 39, H_Z = 40, H_Y = 41;                                                     // terrain memo of the mover: heightAt(H_X, H_Z) = H_Y
  const T_X = 42, T_Z = 43, T_H = 44;                                                     // terrainAt(): SC[T_H] = heightAt(SC[T_X], SC[T_Z])
  let tslot = terrainSlots.get(heightAt);
  if (tslot === undefined) { tslot = terrainSlotNext++ % TERRAIN_CALLERS.length; terrainSlots.set(heightAt, tslot); }
  const terrainAt = TERRAIN_CALLERS[tslot](heightAt, SC);

  // collect colliders whose world AABB overlaps the query box SC[QX0..QY1] into buf = { a:Int32Array, n }
  function gather(buf) {
    if (hashDirty) rebuildHash();
    const x0 = SC[QX0], z0 = SC[QZ0], x1 = SC[QX1], z1 = SC[QZ1], y0 = SC[QY0], y1 = SC[QY1];
    let ix0 = Math.floor((x0 - gx0) * inv), ix1 = Math.floor((x1 - gx0) * inv);
    let iz0 = Math.floor((z0 - gz0) * inv), iz1 = Math.floor((z1 - gz0) * inv);
    if (ix1 < 0 || iz1 < 0 || ix0 >= gnx || iz0 >= gnz) { buf.n = 0; return 0; }
    if (ix0 < 0) ix0 = 0; if (iz0 < 0) iz0 = 0; if (ix1 >= gnx) ix1 = gnx - 1; if (iz1 >= gnz) iz1 = gnz - 1;
    let a = buf.a, n = 0;
    if (qid >= 0x3fffffff) { qid = 0; STAMP.fill(0); }          // keep the stamp counter a small integer
    const q = ++qid;
    for (let iz = iz0; iz <= iz1; iz++) {
      for (let ix = ix0; ix <= ix1; ix++) {
        const c = iz * gnx + ix;
        for (let k = cellStart[c], e = cellStart[c + 1]; k < e; k++) {
          const i = cellItems[k];
          if (STAMP[i] === q) continue;
          STAMP[i] = q;
          if (AX1[i] < x0 || AX0[i] > x1 || AZ1[i] < z0 || AZ0[i] > z1 || TOP[i] < y0 || BOT[i] > y1) continue;
          if (n === a.length) { const b = new Int32Array(a.length * 2); b.set(a); buf.a = a = b; }
          a[n++] = i;
        }
      }
    }
    buf.n = n;
    return n;
  }
  function gatherBox(buf, x0, z0, x1, z1, y0, y1) {             // convenience form for non-hot code (nav build)
    SC[QX0] = x0; SC[QZ0] = z0; SC[QX1] = x1; SC[QZ1] = z1; SC[QY0] = y0; SC[QY1] = y1;
    return gather(buf);
  }

  // squared XZ distance from a point to collider i's footprint (0 when inside)
  function footDist2(i, x, z) {
    const c = CS[i], s = SN[i], dx = x - CX[i], dz = z - CZ[i];
    let qx = Math.abs(dx * c - dz * s) - HX[i], qz = Math.abs(dx * s + dz * c) - HZ[i];
    if (qx < 0) qx = 0; if (qz < 0) qz = 0;
    return qx * qx + qz * qz;
  }
  function footInside(i, x, z) {
    const c = CS[i], s = SN[i], dx = x - CX[i], dz = z - CZ[i];
    return Math.abs(dx * c - dz * s) <= HX[i] && Math.abs(dx * s + dz * c) <= HZ[i];
  }

  // ───────────────────────────── ground / overlap queries
  const gRes = { y: 0, mat: terrainMat, collider: null };
  function groundAt(x, z, yMax, out) {
    if (hashDirty) rebuildHash();
    const res = out || gRes;
    let lim = 1e300;
    if (yMax !== undefined && yMax !== null) lim = +yMax + 0.05;
    SC[T_X] = x; SC[T_Z] = z; terrainAt();
    let y = SC[T_H], gi = -1;
    const ix = Math.floor((x - gx0) * inv), iz = Math.floor((z - gz0) * inv);
    if (ix >= 0 && iz >= 0 && ix < gnx && iz < gnz) {
      const c = iz * gnx + ix;
      for (let k = cellStart[c], e = cellStart[c + 1]; k < e; k++) {
        const i = cellItems[k], top = TOP[i];
        if (top <= y || top > lim || !(FL[i] & F_WALK)) continue;
        if (x < AX0[i] || x > AX1[i] || z < AZ0[i] || z > AZ1[i]) continue;
        if (footInside(i, x, z)) { y = top; gi = i; }          // kept as a call: groundAt stays small enough to inline
      }
    }
    res.y = y; res.mat = gi < 0 ? terrainMat : MAT[gi]; res.collider = gi < 0 ? null : cols[gi];
    return res;
  }

  const qBuf = { a: new Int32Array(64), n: 0 };
  function sphereFree(center, r) {
    const x = center.x, y = center.y, z = center.z;
    SC[T_X] = x; SC[T_Z] = z; terrainAt();
    if (y - SC[T_H] < r - 1e-6) return false;
    SC[QX0] = x - r; SC[QZ0] = z - r; SC[QX1] = x + r; SC[QZ1] = z + r; SC[QY0] = y - r; SC[QY1] = y + r;
    const n = gather(qBuf), a = qBuf.a, r2 = r * r - 1e-9;
    for (let k = 0; k < n; k++) {
      const i = a[k], c = CS[i], s = SN[i], dx = x - CX[i], dz = z - CZ[i];
      let qx = Math.abs(dx * c - dz * s) - HX[i], qz = Math.abs(dx * s + dz * c) - HZ[i], qy = Math.abs(y - CY[i]) - HY[i];
      if (qx < 0) qx = 0; if (qy < 0) qy = 0; if (qz < 0) qz = 0;
      if (qx * qx + qy * qy + qz * qz < r2) return false;
    }
    return true;
  }
  // Room for a standing body? Tests the cylinder [feet+stepHeight, feet+height] (the foot zone below stepHeight may
  // touch low geometry the mover would simply stand on) and that the feet are not buried in terrain.
  function capsuleFree(feet, radius, height, stepHeight) {
    const x = feet.x, y = feet.y, z = feet.z;
    let sh = 0.38;
    if (stepHeight !== undefined) sh = +stepHeight;
    SC[T_X] = x; SC[T_Z] = z; terrainAt();
    if (SC[T_H] > y + sh + 1e-6) return false;
    const lo = y + sh + 1e-3, hi = y + height - 1e-3;
    SC[QX0] = x - radius; SC[QZ0] = z - radius; SC[QX1] = x + radius; SC[QZ1] = z + radius; SC[QY0] = lo; SC[QY1] = hi;
    const n = gather(qBuf), a = qBuf.a;
    const rr = radius - (radius > 2e-3 ? 1e-3 : 0), r2 = rr * rr;
    for (let k = 0; k < n; k++) {
      const i = a[k];
      if (TOP[i] <= lo || BOT[i] >= hi) continue;
      const c = CS[i], s = SN[i], dx = x - CX[i], dz = z - CZ[i];
      let qx = Math.abs(dx * c - dz * s) - HX[i], qz = Math.abs(dx * s + dz * c) - HZ[i];
      if (qx < 0) qx = 0; if (qz < 0) qz = 0;
      if (qx * qx + qz * qz < r2) return false;
    }
    return true;
  }

  // ───────────────────────────── capsule mover
  const mv = { grounded: false, groundY: 0, mat: terrainMat, hitWall: false, wallNormal: { x: 0, z: 0 }, ceiling: false, collider: null, substeps: 0 };
  const mcBuf = { a: new Int32Array(128), n: 0 };
  const mvState = new WeakMap();   // pos object -> { x, y, z, g, hx, hz, hy }: grounded flag + terrain memo kept between calls
  let spGi = -1, mHit = false, mOK = true;

  function matchesCapsuleHistory(pos, checkpoint, grounded) {
    const st = mvState.get(pos);
    return st !== undefined && st.g === grounded && st.x === checkpoint.x && st.y === checkpoint.y && st.z === checkpoint.z;
  }

  // Support under the foot ellipsoid at SC[M_PX], SC[M_PZ] for feet height SC[M_Y0], and the lowest ceiling above
  // the head. SC[M_YREF] = feet height used to tell rideable boxes (top <= that + stepHeight) from walls.
  // ground=true: walkable low boxes may lift the feet by up to SC[M_UCAP]. ground=false (airborne): walkable boxes
  // lift by at most that (ledge forgiveness); otherwise a box only catches the ellipsoid where it already rests on it.
  // Results: SC[S_GY] support height, SC[S_CL] ceiling, SC[S_TH] terrain height, spGi (collider index or -1).
  function supportPass(ground) {
    const px = SC[M_PX], pz = SC[M_PZ], y0 = SC[M_Y0], yCls = SC[M_YREF], r = SC[M_R], H = SC[M_H], stepH = SC[M_STEP], uCap = SC[M_UCAP];
    const a = mcBuf.a, nc = mcBuf.n, r2 = r * r, rs2 = r2 * 0.998, headY = y0 + H - HEAD_EPS;
    let gy = -1e300, gi = -1, cl = 1e300;
    for (let k = 0; k < nc; k++) {
      const i = a[k], top = TOP[i], bot = BOT[i], d = top - y0;
      const isCeil = bot >= headY;
      if (!isCeil && top - yCls > stepH) continue;              // too high for the foot ellipsoid: a wall
      const c = CS[i], s = SN[i], dx = px - CX[i], dz = pz - CZ[i];
      let qx = Math.abs(dx * c - dz * s) - HX[i], qz = Math.abs(dx * s + dz * c) - HZ[i];
      if (qx < 0) qx = 0; if (qz < 0) qz = 0;
      const s2 = qx * qx + qz * qz;
      if (s2 >= rs2) continue;
      if (isCeil) { if (bot < cl) cl = bot; continue; }
      const sg = top - stepH * (1 - Math.sqrt(1 - s2 / r2));    // rest height of the ellipsoid on this box
      if (sg <= gy) continue;
      let u = s2 === 0 && d > 0 ? d : 0;                        // axis already over the box (spawned inside): lift out
      if (FL[i] & F_WALK) {
        if (ground) { if (uCap > u) u = uCap; } else if (d <= uCap && d > u) u = d;
      }
      if (sg - y0 > u + 1e-3) continue;                         // cannot rise that far: the wall pass keeps us off it
      gy = sg; gi = i;
    }
    let th = SC[H_Y];                                           // exact-coordinate memo: heightAt is pure, may be slow
    if (px !== SC[H_X] || pz !== SC[H_Z]) { SC[T_X] = px; SC[T_Z] = pz; terrainAt(); th = SC[T_H]; SC[H_X] = px; SC[H_Z] = pz; SC[H_Y] = th; }
    if (th >= gy) { gy = th; gi = -1; }
    SC[S_GY] = gy; SC[S_CL] = cl; SC[S_TH] = th; spGi = gi;
  }

  // Push the body axis SC[M_PX], SC[M_PZ] out of walls (boxes whose top is > stepHeight above SC[M_YREF] → full
  // radius) and off low boxes it cannot ride (contact radius of the foot ellipsoid), sliding SC[M_VX], SC[M_VZ].
  // Sequential projection; mOK = false if it did not converge. Returns true when anything was pushed.
  function resolveWalls(ground, wallsOnly) {
    const y0 = SC[M_Y0], yRef = SC[M_YREF], r = SC[M_R], H = SC[M_H], stepH = SC[M_STEP], uCap = SC[M_UCAP];
    const xmin = SC[M_XMIN], xmax = SC[M_XMAX], zmin = SC[M_ZMIN], zmax = SC[M_ZMAX];
    let px = SC[M_PX], pz = SC[M_PZ], vx = SC[M_VX], vz = SC[M_VZ], worst = SC[M_WORST];
    const a = mcBuf.a, nc = mcBuf.n, headY = y0 + H - HEAD_EPS, wn = mv.wallNormal;
    let any = false;
    mOK = true;
    for (let iter = 0; ; iter++) {
      let maxPen = 0;
      // playable bounds behave like walls
      if (px < xmin) { px = xmin; if (vx < 0) { if (vx < worst) { worst = vx; wn.x = 1; wn.z = 0; } vx = 0; mHit = true; } }
      else if (px > xmax) { px = xmax; if (vx > 0) { if (-vx < worst) { worst = -vx; wn.x = -1; wn.z = 0; } vx = 0; mHit = true; } }
      if (pz < zmin) { pz = zmin; if (vz < 0) { if (vz < worst) { worst = vz; wn.x = 0; wn.z = 1; } vz = 0; mHit = true; } }
      else if (pz > zmax) { pz = zmax; if (vz > 0) { if (-vz < worst) { worst = -vz; wn.x = 0; wn.z = -1; } vz = 0; mHit = true; } }
      for (let k = 0; k < nc; k++) {
        const i = a[k], top = TOP[i], d = top - y0;
        if (d <= 1e-4 || BOT[i] >= headY) continue;
        let R = r, low = false;
        if (top - yRef <= stepH) {                              // low box: contact radius of the foot ellipsoid
          if (wallsOnly) continue;
          low = true;
          let x = d;
          if (FL[i] & F_WALK) { if (ground) x = d - uCap; else if (d <= uCap) continue; }
          if (x <= 1e-4) continue;
          if (x < stepH) { const q = 1 - x / stepH; R = r * Math.sqrt(1 - q * q); }
        }
        const c = CS[i], s = SN[i], dx = px - CX[i], dz = pz - CZ[i];
        const lx = dx * c - dz * s, lz = dx * s + dz * c;
        const qx = Math.abs(lx) - HX[i], qz = Math.abs(lz) - HZ[i];
        if (qx >= R || qz >= R) continue;
        if (low && qx <= 0 && qz <= 0) continue;                // axis over a low box: the support pass lifts us instead
        let nlx, nlz, pen;
        if (qx > 0 || qz > 0) {                                 // axis outside the footprint: push from closest point
          const ex = qx > 0 ? qx : 0, ez = qz > 0 ? qz : 0, s2 = ex * ex + ez * ez;
          if (s2 >= R * R) continue;
          const sd = Math.sqrt(s2);
          nlx = (lx < 0 ? -ex : ex) / sd; nlz = (lz < 0 ? -ez : ez) / sd; pen = R - sd;
        } else if (qx > qz) { nlx = lx < 0 ? -1 : 1; nlz = 0; pen = R - qx; }     // axis inside: least-penetration face
        else { nlx = 0; nlz = lz < 0 ? -1 : 1; pen = R - qz; }
        if (pen < 1e-7) continue;
        const nx = nlx * c + nlz * s, nz = -nlx * s + nlz * c;
        px += nx * pen; pz += nz * pen;
        const vn = vx * nx + vz * nz;
        if (vn < 0) {
          vx -= vn * nx; vz -= vn * nz;
          if (R === r) { mHit = true; if (vn < worst) { worst = vn; wn.x = nx; wn.z = nz; } }
        }
        if (pen > maxPen) maxPen = pen;
      }
      if (maxPen < 1e-4) break;
      any = true;
      if (iter >= 9) { mOK = false; break; }
    }
    if (px < xmin) px = xmin; else if (px > xmax) px = xmax;
    if (pz < zmin) pz = zmin; else if (pz > zmax) pz = zmax;
    SC[M_PX] = px; SC[M_PZ] = pz; SC[M_VX] = vx; SC[M_VZ] = vz; SC[M_WORST] = worst;
    return any;
  }

  function moveCapsule(pos, vel, dt, opts) {
    // options are read as plain numbers (unary plus, numeric compares) so no number/undefined merge gets boxed
    let r = 0.35, H = 1.7, stepH = 0.38, airStep = 0.12, snapDown = 0.28;
    if (opts) {
      const a = +opts.radius, b = +opts.height, c = +opts.stepHeight, d = +opts.airStep, e = +opts.snapDown;
      if (a > 0) r = a;
      if (b > 0) H = b;
      if (c >= 0) stepH = c < 0.02 ? 0.02 : c;
      if (d >= 0) airStep = d;
      if (e >= 0) snapDown = e; else if (stepH < snapDown) snapDown = stepH;
    }
    if (airStep > stepH) airStep = stepH;
    let px = pos.x, py = pos.y, pz = pos.z, vx = vel.x, vy = vel.y, vz = vel.z;
    if (!(dt > 0)) dt = 0;
    if (vx !== vx) vx = 0; if (vy !== vy) vy = 0; if (vz !== vz) vz = 0;
    const wn = mv.wallNormal; wn.x = 0; wn.z = 0;
    mHit = false;
    SC[M_R] = r; SC[M_H] = H; SC[M_STEP] = stepH; SC[M_VX] = vx; SC[M_VZ] = vz; SC[M_WORST] = -1e-4;
    SC[M_XMIN] = bx0 + r; SC[M_XMAX] = bx1 - r; SC[M_ZMIN] = bz0 + r; SC[M_ZMAX] = bz1 - r;

    // substeps: horizontal travel per substep < r/2 so the axis can never cross a wall face
    const maxStep = Math.max(0.02, r * 0.45);
    const sp = Math.sqrt(vx * vx + vz * vz), vd = Math.abs(vy) * dt;
    let n = Math.ceil(sp * dt / maxStep); const nv = Math.ceil(vd / 0.75);
    if (nv > n) n = nv; if (n < 1) n = 1; if (n > 48) n = 48;
    const h = dt / n;
    let hs = h; if (sp * h > maxStep) hs = maxStep / sp;       // absurd speed × dt: truncate travel instead of tunnelling
    const reach = sp * hs * n + r + 0.15;
    SC[QX0] = px - reach; SC[QZ0] = pz - reach; SC[QX1] = px + reach; SC[QZ1] = pz + reach;
    SC[QY0] = -1e300; SC[QY1] = (vy > 0 ? py + vd : py) + H + stepH + 0.1;
    gather(mcBuf);

    // initial ground state
    let st = mvState.get(pos), onGround;
    if (st !== undefined) { SC[H_X] = st.hx; SC[H_Z] = st.hz; SC[H_Y] = st.hy; }   // this actor's last terrain sample
    SC[M_PX] = px; SC[M_PZ] = pz; SC[M_Y0] = py; SC[M_YREF] = py; SC[M_UCAP] = stepH;
    supportPass(true);
    if (vy > 1e-6) onGround = false;
    else if (st !== undefined && st.x === px && st.y === py && st.z === pz) onGround = st.g;
    else onGround = opts?.grounded ?? (Math.abs(py - SC[S_GY]) <= 0.03 && vy > -3);
    let cl = SC[S_CL], gy = SC[S_GY], gi = spGi, ceil = false;

    for (let it = 0; it < n; it++) {
      const y0 = py, sx = px, sz = pz;
      const m = cl - H - y0;
      const uCap = Math.min(onGround ? stepH : airStep, m > 0 ? m : 0);
      SC[M_Y0] = y0; SC[M_UCAP] = uCap;
      let f = 1;
      for (let attempt = 0; ; attempt++) {
        SC[M_PX] = sx + SC[M_VX] * hs * f; SC[M_PZ] = sz + SC[M_VZ] * hs * f;
        let yRef = y0;
        SC[M_YREF] = yRef;
        if (onGround) {                                         // feet height the ground would lift us to here
          for (let q = 0; q < 3; q++) {
            supportPass(true);
            if (SC[S_GY] <= yRef + 1e-6) break;
            yRef = SC[S_GY]; SC[M_YREF] = yRef;
          }
        }
        for (let round = 0; round < 3; round++) {
          const moved = resolveWalls(onGround, false);
          supportPass(onGround);
          if (!mOK || !moved || !onGround || SC[S_GY] >= yRef - 1e-6) break;
          yRef = SC[S_GY] > y0 ? SC[S_GY] : y0;                 // pushed off the surface we meant to ride: re-resolve
          SC[M_YREF] = yRef;
        }
        if (mOK) break;
        // squeezed into an acute wedge: retry with a shorter move, finally stay put (stable, never inside)
        if (attempt >= 3) {
          SC[M_PX] = sx; SC[M_PZ] = sz; SC[M_VX] = 0; SC[M_VZ] = 0; SC[M_YREF] = y0; mHit = true;
          resolveWalls(onGround, true);
          supportPass(onGround);
          break;
        }
        f *= 0.5;
      }
      px = SC[M_PX]; pz = SC[M_PZ];

      // vertical: land / follow ground / fall / ceiling
      cl = SC[S_CL]; gy = SC[S_GY]; gi = spGi;
      const th = SC[S_TH], y1 = y0 + vy * h, maxFeet = cl - H;
      let yn;
      if (y1 <= gy + 1e-5) { yn = gy; if (vy <= 0) { vy = 0; onGround = true; } else onGround = false; }
      else if (onGround && vy <= 0 && y1 - gy <= snapDown) { yn = gy; vy = 0; }
      else { yn = y1; onGround = false; }
      if (yn > maxFeet && yn > y0) { yn = maxFeet > y0 ? maxFeet : y0; if (vy > 0) { vy = 0; ceil = true; } }
      if (yn > by1 - H && yn > gy) { yn = Math.max(gy, by1 - H); if (vy > 0) vy = 0; }
      if (yn < th) yn = th;
      py = yn;
      if (yn < y0 - 1e-6) {                                     // feet went down: what was a low box may now be a wall
        SC[M_Y0] = yn; SC[M_YREF] = yn;
        if (resolveWalls(onGround, false)) {
          if (!mOK) { SC[M_PX] = px; SC[M_PZ] = pz; resolveWalls(onGround, true); }
          px = SC[M_PX]; pz = SC[M_PZ];
        }
      }
    }

    pos.x = px; pos.y = py; pos.z = pz; vel.x = SC[M_VX]; vel.y = vy; vel.z = SC[M_VZ];
    if (st === undefined) { st = { x: 0.5, y: 0.5, z: 0.5, g: false, hx: 0.5, hz: 0.5, hy: 0.5 }; mvState.set(pos, st); }
    st.x = px; st.y = py; st.z = pz; st.g = onGround; st.hx = SC[H_X]; st.hz = SC[H_Z]; st.hy = SC[H_Y];
    mv.grounded = onGround; mv.groundY = gy; mv.hitWall = mHit; mv.ceiling = ceil; mv.substeps = n;
    if (gi < 0) { mv.mat = terrainMat; mv.collider = null; } else { mv.mat = MAT[gi]; mv.collider = cols[gi]; }
    return mv;
  }

  // ───────────────────────────── rays (ray in SC[R_OX..R_DZ]; see the scratch-slot note above)
  let tmpAxis = 0, tmpSign = 0, rbI = -1, rbAxis = 0, rbSign = 0;

  // Exact ray vs oriented box i (slab test in box space), box inflated by SC[R_E], limited to SC[R_TMAX].
  // On a hit: SC[R_T] = entry distance (0 when the origin is inside), SC[R_EXIT] = exit distance,
  // tmpAxis (0 x, 1 y, 2 z, 3 = origin inside) and tmpSign give the face.
  function rayBoxT(i) {
    const dx = SC[R_DX], dy = SC[R_DY], dz = SC[R_DZ], e = SC[R_E];
    const c = CS[i], s = SN[i], rx = SC[R_OX] - CX[i], rz = SC[R_OZ] - CZ[i];
    const lox = rx * c - rz * s, loz = rx * s + rz * c, loy = SC[R_OY] - CY[i];
    const ldx = dx * c - dz * s, ldz = dx * s + dz * c;
    const hx = HX[i] + e, hy = HY[i] + e, hz = HZ[i] + e;
    let tn = -1e300, tf = 1e300, ax = 3, sg = 0;
    if (ldx > 1e-12 || ldx < -1e-12) {
      const k = 1 / ldx; let t1 = (-hx - lox) * k, t2 = (hx - lox) * k, g = -1;
      if (t1 > t2) { const t = t1; t1 = t2; t2 = t; g = 1; }
      if (t1 > tn) { tn = t1; ax = 0; sg = g; } if (t2 < tf) tf = t2;
    } else if (lox < -hx || lox > hx) return false;
    if (dy > 1e-12 || dy < -1e-12) {
      const k = 1 / dy; let t1 = (-hy - loy) * k, t2 = (hy - loy) * k, g = -1;
      if (t1 > t2) { const t = t1; t1 = t2; t2 = t; g = 1; }
      if (t1 > tn) { tn = t1; ax = 1; sg = g; } if (t2 < tf) tf = t2;
    } else if (loy < -hy || loy > hy) return false;
    if (ldz > 1e-12 || ldz < -1e-12) {
      const k = 1 / ldz; let t1 = (-hz - loz) * k, t2 = (hz - loz) * k, g = -1;
      if (t1 > t2) { const t = t1; t1 = t2; t2 = t; g = 1; }
      if (t1 > tn) { tn = t1; ax = 2; sg = g; } if (t2 < tf) tf = t2;
    } else if (loz < -hz || loz > hz) return false;
    if (tn > tf || tf < 0 || tn > SC[R_TMAX]) return false;
    SC[R_EXIT] = tf;
    if (tn < 0) { tmpAxis = 3; tmpSign = 0; SC[R_T] = 0; return true; }
    tmpAxis = ax; tmpSign = sg; SC[R_T] = tn;
    return true;
  }

  // Nearest (or any) box hit along the ray within SC[R_TMAX]: DDA through the hash cells.
  // Result: SC[R_BEST] (= the limit when nothing was hit; SC[R_TMAX] is narrowed to it), rbI / rbAxis / rbSign.
  function castBoxes(sight, ign, any, skipSeeThrough) {
    if (hashDirty) rebuildHash();
    rbI = -1;
    const tmax = SC[R_TMAX];
    SC[R_BEST] = tmax; SC[R_E] = 0;
    if (!count) return false;
    const ox = SC[R_OX], oz = SC[R_OZ], dx = SC[R_DX], dz = SC[R_DZ];
    let t0 = 0, t1 = tmax, best = tmax;
    const gx1 = gx0 + gnx * cs, gz1 = gz0 + gnz * cs;
    const adx = Math.abs(dx), adz = Math.abs(dz);
    if (adx > 1e-12) { let p = (gx0 - ox) / dx, q = (gx1 - ox) / dx; if (p > q) { const t = p; p = q; q = t; } if (p > t0) t0 = p; if (q < t1) t1 = q; }
    else if (ox < gx0 || ox > gx1) return false;
    if (adz > 1e-12) { let p = (gz0 - oz) / dz, q = (gz1 - oz) / dz; if (p > q) { const t = p; p = q; q = t; } if (p > t0) t0 = p; if (q < t1) t1 = q; }
    else if (oz < gz0 || oz > gz1) return false;
    if (t0 > t1) return false;
    if (qid >= 0x3fffffff) { qid = 0; STAMP.fill(0); }
    const q = ++qid;
    let ix = Math.floor((ox + dx * t0 - gx0) * inv), iz = Math.floor((oz + dz * t0 - gz0) * inv);
    if (ix < 0) ix = 0; else if (ix >= gnx) ix = gnx - 1;
    if (iz < 0) iz = 0; else if (iz >= gnz) iz = gnz - 1;
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = adx > 1e-12 ? cs / adx : 1e300, tdz = adz > 1e-12 ? cs / adz : 1e300;
    let tmx = adx > 1e-12 ? (gx0 + (ix + (dx > 0 ? 1 : 0)) * cs - ox) / dx : 1e300;
    let tmz = adz > 1e-12 ? (gz0 + (iz + (dz > 0 ? 1 : 0)) * cs - oz) / dz : 1e300;
    for (;;) {
      const c = iz * gnx + ix;
      for (let k = cellStart[c], e = cellStart[c + 1]; k < e; k++) {
        const i = cellItems[k];
        if (STAMP[i] === q) continue;
        STAMP[i] = q;
        if (i === ign || (sight && !(FL[i] & F_SEE)) || (skipSeeThrough && (FL[i] & F_THRU))) continue;
        if (!rayBoxT(i)) continue;
        best = SC[R_T]; SC[R_TMAX] = best; SC[R_BEST] = best;
        rbI = i; rbAxis = tmpAxis; rbSign = tmpSign;
        if (any) return true;
      }
      const tExit = tmx < tmz ? tmx : tmz;
      if (best <= tExit || tExit >= t1) break;
      if (tmx < tmz) { ix += sx; tmx += tdx; if (ix < 0 || ix >= gnx) break; }
      else { iz += sz; tmz += tdz; if (iz < 0 || iz >= gnz) break; }
    }
    return rbI >= 0;
  }

  // Terrain upper-bound grid (2 m cells over the level bounds): per cell the largest heightAt over a 0.5 m lattice
  // plus a margin. Rays that stay above a cell's bound skip it without calling heightAt (which may be slow); exact
  // stepping + bisection still decides every hit. Disabled with createPhysics({ terrainBounds: false }).
  const tnx = Math.ceil((bx1 - bx0) / 2), tnz = Math.ceil((bz1 - bz0) / 2);
  const tg = (function buildTerrainBounds() {
    if (cfg.terrainBounds === false || !(tnx > 0 && tnz > 0 && tnx * tnz <= 262144)) return null;
    const n = tnx * tnz, mx = new Float32Array(n).fill(-1e30), mn = new Float32Array(n).fill(1e30);
    for (let j = 0, nj = tnz * 4; j <= nj; j++) {
      const z = bz0 + j * 0.5, c0 = Math.max(0, Math.ceil(j / 4) - 1), c1 = Math.min(tnz - 1, Math.floor(j / 4));
      for (let i = 0, ni = tnx * 4; i <= ni; i++) {
        const h = heightAt(bx0 + i * 0.5, z);
        const a0 = Math.max(0, Math.ceil(i / 4) - 1), a1 = Math.min(tnx - 1, Math.floor(i / 4));
        for (let cz = c0; cz <= c1; cz++) for (let cx = a0; cx <= a1; cx++) {
          const k = cz * tnx + cx;
          if (h > mx[k]) mx[k] = h;
          if (h < mn[k]) mn[k] = h;
        }
      }
    }
    for (let k = 0; k < n; k++) mx[k] = mx[k] + 0.1 + 0.5 * (mx[k] - mn[k]) + 1e-3;
    return mx;
  })();

  // Terrain along the ray within SC[R_TMAX]. The ray is lowered by SC[R_YOFF] (sphere sweeps). Walks the bound
  // grid cell by cell (DDA); inside cells the ray may touch it marches with adaptive steps (assumes terrain slope
  // <= 1) and bisects the crossing. On a hit returns true with the distance in SC[R_TT].
  function rayTerrain() {
    const ox = SC[R_OX], oy = SC[R_OY] - SC[R_YOFF], oz = SC[R_OZ], dx = SC[R_DX], dy = SC[R_DY], dz = SC[R_DZ], tmax = SC[R_TMAX];
    const rate = Math.sqrt(dx * dx + dz * dz) + (dy < 0 ? -dy : 0) - (dy > 0 ? dy : 0);
    let cx = Math.floor((ox - bx0) * 0.5), cz = Math.floor((oz - bz0) * 0.5);
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = dx > 1e-12 || dx < -1e-12 ? 2 / (dx < 0 ? -dx : dx) : 1e300, tdz = dz > 1e-12 || dz < -1e-12 ? 2 / (dz < 0 ? -dz : dz) : 1e300;
    let tmx = tdx < 1e299 ? (bx0 + (cx + (dx > 0 ? 1 : 0)) * 2 - ox) / dx : 1e300;
    let tmz = tdz < 1e299 ? (bz0 + (cz + (dz > 0 ? 1 : 0)) * 2 - oz) / dz : 1e300;
    let t = 0, f = 0, known = false;
    for (;;) {
      let te = tmx < tmz ? tmx : tmz;                          // where the ray leaves the current cell
      if (tg === null || te > tmax) te = tmax;
      let skip = false;
      if (tg !== null && cx >= 0 && cz >= 0 && cx < tnx && cz < tnz) {
        const ya = oy + dy * t, yb = oy + dy * te;
        skip = (ya < yb ? ya : yb) > tg[cz * tnx + cx];
      }
      if (skip) known = false;
      else {
        if (!known) {
          SC[T_X] = ox + dx * t; SC[T_Z] = oz + dz * t; terrainAt();
          f = oy + dy * t - SC[T_H];
          if (f < 0) { SC[R_TT] = t; return true; }
          known = true;
        }
        if (rate <= 1e-6) return false;                        // climbing faster than any terrain can
        while (t < te) {
          let st = f / rate; if (st < 0.12) st = 0.12; else if (st > 8) st = 8;
          let tn = t + st; if (tn > te) tn = te;
          SC[T_X] = ox + dx * tn; SC[T_Z] = oz + dz * tn; terrainAt();
          const fn = oy + dy * tn - SC[T_H];
          if (fn < 0) {
            let lo = t, hi = tn;
            while (hi - lo > 5e-4) {                             // bisect the crossing to 0.5 mm along the ray
              const mid = (lo + hi) * 0.5;
              SC[T_X] = ox + dx * mid; SC[T_Z] = oz + dz * mid; terrainAt();
              if (oy + dy * mid - SC[T_H] < 0) hi = mid; else lo = mid;
            }
            SC[R_TT] = lo;
            return true;
          }
          t = tn; f = fn;
        }
      }
      if (te >= tmax) return false;
      t = te;
      if (tmx < tmz) { cx += sx; tmx += tdx; } else { cz += sz; tmz += tdz; }
    }
  }

  function boxNormal(n, i, axis, sign) {                        // world normal of a box face; inside -> back along the ray
    if (axis === 0) { n.x = sign * CS[i]; n.y = 0; n.z = -sign * SN[i]; }
    else if (axis === 1) { n.x = 0; n.y = sign; n.z = 0; }
    else if (axis === 2) { n.x = sign * SN[i]; n.y = 0; n.z = sign * CS[i]; }
    else { n.x = -SC[R_DX]; n.y = -SC[R_DY]; n.z = -SC[R_DZ]; }
  }
  function terrainNormal(n, p) {                                // terrain normal at point p (central differences)
    const e = 0.06, x = p.x, z = p.z;
    let gx = 0, gz = 0;
    for (let k = 0; k < 4; k++) {                               // one terrainAt call site on purpose (inlining budget)
      SC[T_X] = x + (k === 0 ? e : k === 1 ? -e : 0); SC[T_Z] = z + (k === 2 ? e : k === 3 ? -e : 0);
      terrainAt();
      if (k === 0) gx += SC[T_H]; else if (k === 1) gx -= SC[T_H]; else if (k === 2) gz += SC[T_H]; else gz -= SC[T_H];
    }
    gx /= 2 * e; gz /= 2 * e;
    const k = 1 / Math.sqrt(gx * gx + gz * gz + 1);
    n.x = -gx * k; n.y = k; n.z = -gz * k;
  }

  const rayRes = { t: 0, point: new THREE.Vector3(), normal: new THREE.Vector3(), mat: terrainMat, collider: null };
  function raycast(origin, dir, maxDist, opts, out) {
    const ox = origin.x, oy = origin.y, oz = origin.z, dx = dir.x, dy = dir.y, dz = dir.z;
    const sight = opts ? !!opts.sight : false;
    let ign = -1;
    if (opts && opts.ignore) { const k = indexOf.get(opts.ignore); if (k !== undefined) ign = k; }
    if (!(maxDist >= 0)) maxDist = 1e4;
    SC[R_OX] = ox; SC[R_OY] = oy; SC[R_OZ] = oz; SC[R_DX] = dx; SC[R_DY] = dy; SC[R_DZ] = dz; SC[R_TMAX] = maxDist;
    let hi = -2;
    if (castBoxes(sight, ign, false, opts?.skipSeeThrough === true)) hi = rbI;
    let t = SC[R_BEST];
    if (!opts || opts.terrain !== false) {
      SC[R_TMAX] = t; SC[R_YOFF] = 0;
      if (rayTerrain()) { t = SC[R_TT]; hi = -1; }
    }
    if (hi === -2) return null;
    const res = out || rayRes;
    if (!res.point) res.point = new THREE.Vector3();
    if (!res.normal) res.normal = new THREE.Vector3();
    const p = res.point;
    res.t = t;
    p.x = ox + dx * t; p.y = oy + dy * t; p.z = oz + dz * t;
    if (hi >= 0) { boxNormal(res.normal, hi, rbAxis, rbSign); res.mat = MAT[hi]; res.collider = cols[hi]; }
    else { terrainNormal(res.normal, p); res.mat = terrainMat; res.collider = null; }
    return res;
  }

  // The optional hint is caller-owned and may be reused for a cluster of
  // nearby rays. An exact hit against its current opaque box skips the grid.
  // Evaluate in canonical endpoint order so the result is symmetric.
  function lineClear(a, b, sight, skipSeeThrough, hint) {
    if (hint) hint.reused = false;
    let ax = a.x, ay = a.y, az = a.z, bx = b.x, by = b.y, bz = b.z;
    if (bx < ax || (bx === ax && (bz < az || (bz === az && by < ay)))) { ax = b.x; ay = b.y; az = b.z; bx = a.x; by = a.y; bz = a.z; }
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (len < 1e-9) return true;
    SC[R_OX] = ax; SC[R_OY] = ay; SC[R_OZ] = az; SC[R_DX] = dx / len; SC[R_DY] = dy / len; SC[R_DZ] = dz / len; SC[R_TMAX] = len;
    if (hint?.collider) {
      const i = indexOf.get(hint.collider);
      SC[R_E] = 0;
      if (i !== undefined && (sight === false || (FL[i] & F_SEE)) &&
          (skipSeeThrough !== true || !(FL[i] & F_THRU)) && rayBoxT(i)) {
        hint.reused = true;
        return false;
      }
    }
    if (castBoxes(sight !== false, -1, true, skipSeeThrough === true)) {
      if (hint) hint.collider = cols[rbI];
      return false;
    }
    SC[R_TMAX] = len; SC[R_YOFF] = 0;
    return !rayTerrain();
  }

  // A point light's shadow volume behind a convex box is convex. If even
  // the corners of a part's transformed bounds hit the same box, its entire
  // bounds are hidden. Inset the collider to keep grazing rays inconclusive.
  const sightCorner = new THREE.Vector3();
  function sightBoxOccluded(eye, bounds, matrix, collider) {
    const i = indexOf.get(collider), inset = .0005;
    if (i === undefined || !(FL[i] & F_SEE) || (FL[i] & F_THRU) ||
        Math.min(HX[i], HY[i], HZ[i]) <= inset) return false;
    SC[R_OX] = eye.x; SC[R_OY] = eye.y; SC[R_OZ] = eye.z; SC[R_E] = -inset;
    const { min, max } = bounds;
    for (let k = 0; k < 8; k++) {
      sightCorner.set(k & 1 ? max.x : min.x, k & 2 ? max.y : min.y, k & 4 ? max.z : min.z).applyMatrix4(matrix);
      const dx = sightCorner.x - eye.x, dy = sightCorner.y - eye.y, dz = sightCorner.z - eye.z;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (len < 1e-9) return false;
      SC[R_DX] = dx / len; SC[R_DY] = dy / len; SC[R_DZ] = dz / len; SC[R_TMAX] = len;
      if (!rayBoxT(i)) return false;
    }
    return true;
  }

  // ───────────────────────────── sphere sweep (conservative: boxes inflated by r; exact near the start)
  const swRes = { t: 0, point: new THREE.Vector3(), normal: new THREE.Vector3(), mat: terrainMat, collider: null };
  function gapInside(i) {                                        // sphere centre at ray distance SC[R_GT] closer than r to box i?
    const t = SC[R_GT], x = SC[R_OX] + SC[R_DX] * t, y = SC[R_OY] + SC[R_DY] * t, z = SC[R_OZ] + SC[R_DZ] * t;
    const c = CS[i], s = SN[i], dx = x - CX[i], dz = z - CZ[i];
    let qx = Math.abs(dx * c - dz * s) - HX[i], qz = Math.abs(dx * s + dz * c) - HZ[i], qy = Math.abs(y - CY[i]) - HY[i];
    if (qx < 0) qx = 0; if (qy < 0) qy = 0; if (qz < 0) qz = 0;
    return qx * qx + qy * qy + qz * qz < SC[R_R2];
  }
  function gapNormal(n, i, p) {                                  // unit vector from the closest point of box i to p
    const c = CS[i], s = SN[i], rx = p.x - CX[i], rz = p.z - CZ[i];
    const lx = rx * c - rz * s, lz = rx * s + rz * c, ly = p.y - CY[i];
    const ex = lx > HX[i] ? lx - HX[i] : lx < -HX[i] ? lx + HX[i] : 0;
    const ey = ly > HY[i] ? ly - HY[i] : ly < -HY[i] ? ly + HY[i] : 0;
    const ez = lz > HZ[i] ? lz - HZ[i] : lz < -HZ[i] ? lz + HZ[i] : 0;
    const l = Math.sqrt(ex * ex + ey * ey + ez * ez);
    if (l < 1e-9) { n.x = -SC[R_DX]; n.y = -SC[R_DY]; n.z = -SC[R_DZ]; }
    else { n.x = (ex * c + ez * s) / l; n.y = ey / l; n.z = (-ex * s + ez * c) / l; }
  }
  function sweepSphere(from, to, r, opts, out) {
    const ox = from.x, oy = from.y, oz = from.z;
    let dx = to.x - ox, dy = to.y - oy, dz = to.z - oz;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const sight = opts ? !!opts.sight : false, ignore = opts ? opts.ignore : null;
    const res = out || swRes;
    if (!res.point) res.point = new THREE.Vector3();
    if (!res.normal) res.normal = new THREE.Vector3();
    if (len < 1e-9) { dx = 0; dy = -1; dz = 0; } else { dx /= len; dy /= len; dz /= len; }
    SC[QX0] = Math.min(ox, to.x) - r; SC[QZ0] = Math.min(oz, to.z) - r; SC[QX1] = Math.max(ox, to.x) + r; SC[QZ1] = Math.max(oz, to.z) + r;
    SC[QY0] = Math.min(oy, to.y) - r; SC[QY1] = Math.max(oy, to.y) + r;
    const n = gather(qBuf), a = qBuf.a;
    SC[R_OX] = ox; SC[R_OY] = oy; SC[R_OZ] = oz; SC[R_DX] = dx; SC[R_DY] = dy; SC[R_DZ] = dz;
    SC[R_E] = r; SC[R_R2] = r * r; SC[R_TMAX] = len;
    let best = len, bi = -2, bAxis = 0, bSign = 0, soft = false;
    for (let k = 0; k < n; k++) {
      const i = a[k];
      if ((sight && !(FL[i] & F_SEE)) || cols[i] === ignore) continue;
      if (!rayBoxT(i)) continue;
      let t = SC[R_T], sf = false;
      if (tmpAxis === 3) {                                       // start inside the inflated box: resolve exactly
        SC[R_GT] = 0;
        if (gapInside(i)) t = 0;
        else {
          const end = Math.min(SC[R_EXIT], best), stp = Math.max(0.01, r * 0.5);
          let lo = 0, hi = -1;
          for (let s = stp; ; s += stp) {
            const tt = s < end ? s : end;
            SC[R_GT] = tt;
            if (gapInside(i)) { hi = tt; break; }
            lo = tt;
            if (s >= end) break;
          }
          if (hi < 0) continue;
          for (let b = 0; b < 10; b++) {
            const mid = (lo + hi) * 0.5;
            SC[R_GT] = mid;
            if (gapInside(i)) hi = mid; else lo = mid;
          }
          t = lo;
        }
        sf = true;
      }
      if (t <= best && (t < best || bi === -2)) { best = t; SC[R_TMAX] = t; bi = i; bAxis = tmpAxis; bSign = tmpSign; soft = sf; }
    }
    if (!opts || opts.terrain !== false) {
      if (len < 1e-9) { SC[T_X] = ox; SC[T_Z] = oz; terrainAt(); if (oy - r - SC[T_H] < 0) { best = 0; bi = -1; } }
      else { SC[R_TMAX] = best; SC[R_YOFF] = r; if (rayTerrain()) { best = SC[R_TT]; bi = -1; } }
    }
    if (bi === -2) return null;
    best = best > 1e-4 ? best - 1e-4 : 0;                         // skin: stop just short of contact
    const p = res.point;
    p.x = ox + dx * best; p.y = oy + dy * best; p.z = oz + dz * best;
    res.t = len > 1e-9 ? best / len : 0;
    if (bi < 0) { terrainNormal(res.normal, p); res.mat = terrainMat; res.collider = null; }
    else {
      if (soft) gapNormal(res.normal, bi, p); else boxNormal(res.normal, bi, bAxis, bSign);
      res.mat = MAT[bi]; res.collider = cols[bi];
    }
    return res;
  }

  // ───────────────────────────── runtime props
  function addCollider(c) {
    if (!c || indexOf.has(c)) return c;
    reserve(count + 1);
    writeCol(count++, c);
    hashDirty = true;
    colliderRevision++;
    if (api.nav) api.nav.stale = true;
    return c;
  }
  function removeCollider(c) {
    const i = indexOf.get(c);
    if (i === undefined) return false;
    indexOf.delete(c);
    const last = --count;
    if (i !== last) writeCol(i, cols[last]);
    cols.length = count; MAT.length = count;
    hashDirty = true;
    colliderRevision++;
    if (api.nav) api.nav.stale = true;
    return true;
  }

  // ───────────────────────────── navigation grid (multi-level) + A*
  function buildNav(o) {
    o = o || {};
    const tBuild = now();
    const cell = o.cell || 0.5, rad = o.radius !== undefined ? o.radius : 0.4, hgt = o.height !== undefined ? o.height : 1.6;
    const stepN = Math.max(0.05, (o.stepHeight !== undefined ? o.stepHeight : 0.38) - 0.05);   // stricter than the mover
    const pullPad = o.pathMargin !== undefined ? o.pathMargin : 0.1;   // extra wall clearance wanted by string pulling
    // foot radius used for riding up edges: must not exceed the thinnest agent, or the grid would promise lifts
    // that agent never gets (walls are tested with the full, larger `radius`)
    const rsup = Math.min(rad, o.footRadius !== undefined ? o.footRadius : 0.3), rsup2 = rsup * rsup, rs2 = rsup2 * 0.998;
    const edge = o.edge !== undefined ? o.edge : 0.25;           // clearance kept from drop-offs on raised surfaces
    const EDX = [1, 0.7071, 0, -0.7071, -1, -0.7071, 0, 0.7071], EDZ = [0, 0.7071, 1, 0.7071, 0, -0.7071, -1, -0.7071];
    const SAMPLE = 0.125, YTOL = 0.06, SEPY = 1.2, rad2 = rad * rad;
    let curR = rad, curR2 = rad2;
    const phaseX=Number.isFinite(o.originX);
    const x0=phaseX?o.originX+Math.ceil((bx0-o.originX)/cell-.5-1e-6)*cell:bx0;
    const z0=bz0;
    const nx=Math.max(2,Math.ceil((bx1-x0)/cell-(phaseX ? .5 : 0)-1e-6));
    const nz=Math.max(2,Math.ceil((bz1-z0)/cell-1e-6));
    const ncell = nx * nz;
    if (!(ncell < 4e6)) throw new Error('physics.buildNav: bounds too large for a nav grid');
    if (hashDirty) rebuildHash();

    // terrain heights at cell centres (bilinear elsewhere) and "busy" cells (a collider within reach of the cell)
    const tH = new Float64Array(ncell), busy = new Uint8Array(ncell);
    for (let iz = 0, k = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++, k++) tH[k] = heightAt(x0 + (ix + 0.5) * cell, z0 + (iz + 0.5) * cell);
    const pad = rad + pullPad + 0.06, reachB = pad + cell * 0.7072, reachB2 = reachB * reachB;
    for (let i = 0; i < count; i++) {
      const i0 = Math.max(0, Math.floor((AX0[i] - pad - x0) / cell)), i1 = Math.min(nx - 1, Math.floor((AX1[i] + pad - x0) / cell));
      const j0 = Math.max(0, Math.floor((AZ0[i] - pad - z0) / cell)), j1 = Math.min(nz - 1, Math.floor((AZ1[i] + pad - z0) / cell));
      for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) {
        if (footDist2(i, x0 + (ii + 0.5) * cell, z0 + (j + 0.5) * cell) < reachB2) busy[j * nx + ii] = 1;
      }
    }
    function terr(x, z) {
      let fx = (x - x0) / cell - 0.5, fz = (z - z0) / cell - 0.5;
      let ix = Math.floor(fx), iz = Math.floor(fz);
      if (ix < 0) { ix = 0; fx = 0; } else if (ix > nx - 2) { ix = nx - 2; fx = 1; } else fx -= ix;
      if (iz < 0) { iz = 0; fz = 0; } else if (iz > nz - 2) { iz = nz - 2; fz = 1; } else fz -= iz;
      const k = iz * nx + ix, a = tH[k], b = tH[k + 1], c = tH[k + nx], d = tH[k + nx + 1];
      return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
    }

    // Local walk model over the gathered candidate list nbuf — the same rules as moveCapsule (foot ellipsoid,
    // boxes more than a step above the feet are walls), with a smaller step and a larger radius, i.e. stricter.
    const nbuf = { a: new Int32Array(64), n: 0 };
    function nSupport(x, z, th, h) {            // feet height of a body arriving at (x,z) with its feet at h
      const a = nbuf.a, n = nbuf.n;
      let g = th, cls = h > th ? h : th;
      for (let pass = 0; pass < 3; pass++) {
        let best = g;
        for (let k = 0; k < n; k++) {
          const i = a[k], top = TOP[i];
          if (top <= best || top - cls > stepN + 1e-6 || !(FL[i] & F_WALK)) continue;
          const s2 = footDist2(i, x, z);
          if (s2 >= rs2) continue;
          const sg = top - stepN * (1 - Math.sqrt(1 - s2 / rsup2));
          if (sg > best) best = sg;
        }
        g = best;
        if (best <= cls + 1e-6) break;
        cls = best;                             // lifted: higher boxes may have become rideable
      }
      return g;
    }
    function nBlockDist(x, z, g) {              // signed distance from the axis to the nearest wall for feet at g
      const a = nbuf.a, n = nbuf.n, lowTop = g + stepN + 1e-6, head = g + hgt - HEAD_EPS;
      let best = Infinity;
      for (let k = 0; k < n; k++) {
        const i = a[k], top = TOP[i];
        if (top <= g + 0.02 || BOT[i] >= head) continue;
        if ((FL[i] & F_WALK) && top <= lowTop) continue;         // rideable
        const c = CS[i], s = SN[i], dx = x - CX[i], dz = z - CZ[i];
        const qx = Math.abs(dx * c - dz * s) - HX[i], qz = Math.abs(dx * s + dz * c) - HZ[i];
        let d;
        if (qx > 0 || qz > 0) { const ex = qx > 0 ? qx : 0, ez = qz > 0 ? qz : 0; d = Math.sqrt(ex * ex + ez * ez); }
        else d = qx > qz ? qx : qz;
        if (d < best) best = d;
      }
      return best;
    }
    function nBlocked(x, z, g) {
      const a = nbuf.a, n = nbuf.n, lowTop = g + stepN + 1e-6, head = g + hgt - HEAD_EPS;
      for (let k = 0; k < n; k++) {
        const i = a[k], top = TOP[i];
        if (top <= g + 0.02 || BOT[i] >= head) continue;
        if ((FL[i] & F_WALK) && top <= lowTop) continue;
        if (footDist2(i, x, z) < curR2) return true;
      }
      return false;
    }
    // On a raised surface (feet more than a step above the terrain) the axis must be over the surface and no drop
    // deeper than a step may lie within `edge` of it — keeps paths off ledge rims so followers do not fall.
    function nEdgeOK(x, z, th, g) {
      if (g - th <= stepN) return true;
      const a = nbuf.a, n = nbuf.n, lim = g + 1e-6;
      let gp = th;
      for (let k = 0; k < n; k++) {
        const i = a[k], top = TOP[i];
        if (top <= gp || top > lim || !(FL[i] & F_WALK)) continue;
        if (footInside(i, x, z)) gp = top;
      }
      if (gp < g - stepN - 1e-6) return false;                   // riding a rim with the axis already past the edge
      const need = gp - stepN - 1e-6, hi = g + stepN + 1e-6;
      for (let d = 0; d < 8; d++) {
        const qx = x + EDX[d] * edge, qz = z + EDZ[d] * edge;
        if (terr(qx, qz) >= need) continue;
        let ok = false;
        for (let k = 0; k < n; k++) {
          const i = a[k], top = TOP[i];
          if (top < need || top > hi || !(FL[i] & F_WALK)) continue;
          if (footInside(i, qx, qz)) { ok = true; break; }
        }
        if (!ok) return false;
      }
      return true;
    }
    function nWalk(ax, ay, az, bx, bz) {        // straight walk; returns the end feet height or NaN when not walkable
      const dx = bx - ax, dz = bz - az, len = Math.sqrt(dx * dx + dz * dz);
      const n = Math.max(1, Math.ceil(len / SAMPLE));
      let h = ay;
      for (let k = 1; k <= n; k++) {
        const t = k / n, x = ax + dx * t, z = az + dz * t;
        const th = terr(x, z), g = nSupport(x, z, th, h);
        if (g > h + stepN + 1e-6 || g < h - stepN - 1e-6 || nBlocked(x, z, g) || !nEdgeOK(x, z, th, g)) return NaN;
        h = g;
      }
      return h;
    }
    function gatherSeg(ax, az, bx, bz) {
      const e = curR + 0.01;
      return gatherBox(nbuf, (ax < bx ? ax : bx) - e, (az < bz ? az : bz) - e, (ax > bx ? ax : bx) + e, (az > bz ? az : bz) + e, -Infinity, Infinity);
    }

    // nodes: per cell, one per storey (terrain, box tops) a body can stand on. A node sits at the cell centre when
    // that is standable; otherwise (or for storeys missing at the centre) at the roomiest standable sub-sample of
    // the cell — which is what puts nodes into narrow doorways and onto ledges however they sit on the grid.
    const NX = [], NY = [], NZ = [], NC = [];
    const cellFirst = new Int32Array(ncell).fill(-1), cellCnt = new Uint8Array(ncell);
    const lv = new Float64Array(32), lvOut = new Float64Array(32);
    let lvDeep = false;
    function levelsAt(x, z, th) {               // standable feet heights at a point -> lvOut, returns count
      const a = nbuf.a, n = nbuf.n;
      let nl = 0; lv[nl++] = th; lvDeep = false;
      for (let j = 0; j < n && nl < 32; j++) { const i = a[j]; if ((FL[i] & F_WALK) && TOP[i] > th && footInside(i, x, z)) lv[nl++] = TOP[i]; }
      for (let p = 1; p < nl; p++) { const v = lv[p]; let q = p - 1; while (q >= 0 && lv[q] > v) { lv[q + 1] = lv[q]; q--; } lv[q + 1] = v; }
      let cnt = 0;
      for (let p = 0; p < nl; p++) {
        const g = nSupport(x, z, th, lv[p]);
        if (cnt > 0 && g - lvOut[cnt - 1] < 0.02) continue;
        const d = nBlockDist(x, z, g);
        if (d < rad) { if (d + cell * 0.7072 <= rad) lvDeep = true; continue; }
        if (!nEdgeOK(x, z, th, g)) continue;
        lvOut[cnt++] = g;
      }
      return cnt;
    }
    const cY = new Float64Array(16), cX = new Float64Array(16), cZ = new Float64Array(16), cS = new Float64Array(16);
    let cn = 0;
    function consider(x, z, bonus, ox, oz) {
      const n = levelsAt(x, z, terr(x, z)), capC = rad + 0.35;
      for (let p = 0; p < n; p++) {
        const g = lvOut[p];
        let e = -1;
        for (let q = 0; q < cn; q++) if (Math.abs(cY[q] - g) < SEPY) { e = q; break; }
        if (e >= 0 && cS[e] >= 50) continue;                      // the centre already owns this storey
        let d = nBlockDist(x, z, g); if (d > capC) d = capC;
        const sc = bonus + d - 0.15 * Math.sqrt(ox * ox + oz * oz);
        if (e < 0) { if (cn === 16) continue; e = cn++; } else if (sc <= cS[e]) continue;
        cY[e] = g; cX[e] = x; cZ[e] = z; cS[e] = sc;
      }
    }
    let maxLevels = 0, relaxed = 0;
    const SUB = cell >= 0.75 ? 7 : 5, half = cell * 0.5, mid = (SUB - 1) / 2;
    const inX0 = bx0 + rad, inX1 = bx1 - rad, inZ0 = bz0 + rad, inZ1 = bz1 - rad;
    for (let iz = 0; iz < nz; iz++) {
      const czc = z0 + (iz + 0.5) * cell;
      for (let ix = 0; ix < nx; ix++) {
        const cxc = x0 + (ix + 0.5) * cell, k = iz * nx + ix;
        const inside = cxc >= inX0 && cxc <= inX1 && czc >= inZ0 && czc <= inZ1;
        if (!busy[k]) {
          if (inside) { cellFirst[k] = NX.length; cellCnt[k] = 1; NX.push(cxc); NY.push(tH[k]); NZ.push(czc); NC.push(k); }
          continue;
        }
        const n = gatherBox(nbuf, cxc - half - rad, czc - half - rad, cxc + half + rad, czc + half + rad, -Infinity, Infinity), a = nbuf.a;
        cn = 0;
        let deep = false;
        if (inside) { consider(cxc, czc, 100, 0, 0); deep = lvDeep; }
        // sub-sample when the centre is not standable, or a walkable top in reach forms a storey the centre lacks
        let need = cn === 0 && !deep;
        for (let j = 0; j < n && !need; j++) {
          const i = a[j];
          if (!(FL[i] & F_WALK) || AX1[i] < cxc - half || AX0[i] > cxc + half || AZ1[i] < czc - half || AZ0[i] > czc + half) continue;
          let has = false;
          for (let q = 0; q < cn; q++) if (Math.abs(cY[q] - TOP[i]) < SEPY) { has = true; break; }
          if (!has && TOP[i] > tH[k] + SEPY * 0.5) need = true;
        }
        if (need) {
          const before = cn;
          for (let sj = 0; sj < SUB; sj++) for (let si = 0; si < SUB; si++) {
            if (si === mid && sj === mid) continue;
            const ox = (si - mid) * cell / SUB, oz = (sj - mid) * cell / SUB, x = cxc + ox, z = czc + oz;
            if (x < inX0 || x > inX1 || z < inZ0 || z > inZ1) continue;
            consider(x, z, 0, ox, oz);
          }
          if (cn > before) relaxed += cn - before;
        }
        if (cn === 0) continue;
        for (let p = 1; p < cn; p++) {                            // sort storeys by height
          const y = cY[p], x = cX[p], z = cZ[p]; let q = p - 1;
          while (q >= 0 && cY[q] > y) { cY[q + 1] = cY[q]; cX[q + 1] = cX[q]; cZ[q + 1] = cZ[q]; q--; }
          cY[q + 1] = y; cX[q + 1] = x; cZ[q + 1] = z;
        }
        cellFirst[k] = NX.length; cellCnt[k] = cn;
        for (let p = 0; p < cn; p++) { NX.push(cX[p]); NY.push(cY[p]); NZ.push(cZ[p]); NC.push(k); }
        if (cn > maxLevels) maxLevels = cn;
      }
    }
    const N = NX.length;
    if (N && maxLevels < 1) maxLevels = 1;
    const nX = Float64Array.from(NX), nY = Float64Array.from(NY), nZ = Float64Array.from(NZ), nC = Int32Array.from(NC);

    // links (8-neighbour). dir: 0 E, 1 SE, 2 S, 3 SW, 4 W, 5 NW, 6 N, 7 NE (+x east, +z south)
    const link = new Int32Array(N * 8).fill(-1), lcost = new Float32Array(N * 8);
    const DX = [1, 1, 0, -1, -1, -1, 0, 1], DZ = [0, 1, 1, 1, 0, -1, -1, -1];
    let nLinks = 0;
    function setLink(a, d, b) {
      const o = (d + 4) & 7;
      if (link[a * 8 + d] >= 0 || link[b * 8 + o] >= 0) return;
      const dx = nX[b] - nX[a], dy = nY[b] - nY[a], dz = nZ[b] - nZ[a], c = Math.sqrt(dx * dx + dy * dy + dz * dz);
      link[a * 8 + d] = b; lcost[a * 8 + d] = c;
      link[b * 8 + o] = a; lcost[b * 8 + o] = c;
      nLinks++;
    }
    function walkBoth(a, b) {                   // sampled walk a -> b and back must agree with the node heights
      gatherSeg(nX[a], nZ[a], nX[b], nZ[b]);
      if (!(Math.abs(nWalk(nX[a], nY[a], nZ[a], nX[b], nZ[b]) - nY[b]) < YTOL)) return false;
      return Math.abs(nWalk(nX[b], nY[b], nZ[b], nX[a], nZ[a]) - nY[a]) < YTOL;
    }
    // E, SE, S, SW from every node (setLink fills the reverse slot). Open cells link directly; anything near
    // geometry is validated by the swept sampled walk, which is also what forbids diagonal corner cutting.
    for (let a = 0; a < N; a++) {
      const k = nC[a], ix = k % nx, iz = (k / nx) | 0;
      for (let d = 0; d <= 3; d++) {
        const jx = ix + DX[d], jz = iz + DZ[d];
        if (jx < 0 || jx >= nx || jz >= nz) continue;
        const kb = jz * nx + jx;
        if (!cellCnt[kb]) continue;
        let open = !busy[k] && !busy[kb];
        if (open && (d & 1)) { const k1 = iz * nx + jx, k2 = jz * nx + ix; open = !busy[k1] && !busy[k2] && cellCnt[k1] === 1 && cellCnt[k2] === 1; }
        if (open) { setLink(a, d, cellFirst[kb]); continue; }
        const ya = nY[a];
        for (let b = cellFirst[kb], e = b + cellCnt[kb]; b < e; b++) {
          if (Math.abs(nY[b] - ya) > 2 * cell + 0.5) continue;
          if (walkBoth(a, b)) { setLink(a, d, b); break; }
        }
      }
    }

    // connected components
    const comp = new Int32Array(N).fill(-1), stack = new Int32Array(N);
    let nComp = 0, largest = 0, largestId = -1;
    for (let s0 = 0; s0 < N; s0++) {
      if (comp[s0] >= 0) continue;
      let sp = 0, size = 0; stack[sp++] = s0; comp[s0] = nComp;
      while (sp > 0) {
        const u = stack[--sp]; size++;
        for (let d = 0; d < 8; d++) { const v = link[u * 8 + d]; if (v >= 0 && comp[v] < 0) { comp[v] = nComp; stack[sp++] = v; } }
      }
      if (size > largest) { largest = size; largestId = nComp; }
      nComp++;
    }

    // A* (binary heap with lazy deletion, per-search stamps: no clearing, no allocation)
    let hcap = 1024, hN = new Int32Array(hcap), hF = new Float32Array(hcap), hsize = 0;
    function hpush(node, f) {
      if (hsize === hcap) { hcap *= 2; const a = new Int32Array(hcap), b = new Float32Array(hcap); a.set(hN); b.set(hF); hN = a; hF = b; }
      let i = hsize++;
      while (i > 0) { const p = (i - 1) >> 1; if (hF[p] <= f) break; hN[i] = hN[p]; hF[i] = hF[p]; i = p; }
      hN[i] = node; hF[i] = f;
    }
    function hpop() {
      const top = hN[0], n = --hsize;
      if (n > 0) {
        const node = hN[n], f = hF[n];
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= n) break;
          if (c + 1 < n && hF[c + 1] < hF[c]) c++;
          if (hF[c] >= f) break;
          hN[i] = hN[c]; hF[i] = hF[c]; i = c;
        }
        hN[i] = node; hF[i] = f;
      }
      return top;
    }
    const gC = new Float32Array(N), par = new Int32Array(N), seen = new Uint32Array(N), closed = new Uint32Array(N);
    let sid = 0, expanded = 0;
    function astar(s, g) {
      sid++; hsize = 0; expanded = 0;
      const gx = nX[g], gz = nZ[g];
      gC[s] = 0; par[s] = -1; seen[s] = sid; hpush(s, 0);
      while (hsize > 0) {
        const u = hpop();
        if (closed[u] === sid) continue;
        closed[u] = sid; expanded++;
        if (u === g) return true;
        const gu = gC[u], base = u * 8;
        for (let d = 0; d < 8; d++) {
          const v = link[base + d];
          if (v < 0 || closed[v] === sid) continue;
          const ng = gu + lcost[base + d];
          if (seen[v] === sid && ng >= gC[v]) continue;
          seen[v] = sid; gC[v] = ng; par[v] = u;
          const ax = Math.abs(nX[v] - gx), az = Math.abs(nZ[v] - gz);
          hpush(v, ng + (ax > az ? ax + 0.41421356 * az : az + 0.41421356 * ax) * 1.002);
        }
      }
      return false;
    }

    // every nav cell crossed by the segment is free open terrain (no collider within rad) -> trivially walkable
    function lineOpen(ax, az, bx, bz) {
      let ix = Math.floor((ax - x0) / cell), iz = Math.floor((az - z0) / cell);
      const jx = Math.floor((bx - x0) / cell), jz = Math.floor((bz - z0) / cell);
      if (ix < 0 || iz < 0 || ix >= nx || iz >= nz || jx < 0 || jz < 0 || jx >= nx || jz >= nz) return false;
      const dx = bx - ax, dz = bz - az, sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
      const tdx = dx !== 0 ? cell / Math.abs(dx) : Infinity, tdz = dz !== 0 ? cell / Math.abs(dz) : Infinity;
      let tmx = dx !== 0 ? (x0 + (ix + (dx > 0 ? 1 : 0)) * cell - ax) / dx : Infinity;
      let tmz = dz !== 0 ? (z0 + (iz + (dz > 0 ? 1 : 0)) * cell - az) / dz : Infinity;
      for (let guard = nx + nz + 4; guard > 0; guard--) {
        const k = iz * nx + ix;
        if (busy[k] || cellCnt[k] !== 1) return false;
        if (ix === jx && iz === jz) return true;
        if (tmx > 1 && tmz > 1) return false;
        if (Math.abs(tmx - tmz) < 1e-9) {                        // through a cell corner: both side cells must be open too
          const k1 = iz * nx + ix + sx, k2 = (iz + sz) * nx + ix;
          if (ix + sx < 0 || ix + sx >= nx || iz + sz < 0 || iz + sz >= nz) return false;
          if (busy[k1] || cellCnt[k1] !== 1 || busy[k2] || cellCnt[k2] !== 1) return false;
          ix += sx; iz += sz; tmx += tdx; tmz += tdz;
        } else if (tmx < tmz) { ix += sx; tmx += tdx; if (ix < 0 || ix >= nx) return false; }
        else { iz += sz; tmz += tdz; if (iz < 0 || iz >= nz) return false; }
      }
      return false;
    }
    // straight walk a -> b for a body of radius curR: end feet height, or NaN when blocked / too long to verify
    function walkH(ax, ay, az, bx, bz, maxLen) {
      if (lineOpen(ax, az, bx, bz)) return terr(bx, bz);
      const dx = bx - ax, dz = bz - az;
      if (dx * dx + dz * dz > maxLen * maxLen) return NaN;
      gatherSeg(ax, az, bx, bz);
      return nWalk(ax, ay, az, bx, bz);
    }
    function standHeight(x, y, z) {             // feet height of a body at (x,z) whose feet are reported at y
      gatherBox(nbuf, x - rad, z - rad, x + rad, z + rad, -Infinity, Infinity);
      return nSupport(x, z, terr(x, z), y - 0.15);
    }

    // snap a point to a node. mode 0: a body can walk point -> node; mode 1: node -> point; mode 2: plain nearest.
    // Falls back to the nearest node (snapOK = false) when no candidate is directly walkable.
    const cN = new Int32Array(200), cD = new Float64Array(200);
    let snapOK = false, snapH = 0;
    function snap(px, py, pz, mode) {
      snapOK = false; snapH = py;
      if (!N || px !== px || py !== py || pz !== pz) return -1;
      let ix = Math.floor((px - x0) / cell), iz = Math.floor((pz - z0) / cell);
      if (ix < 0) ix = 0; else if (ix >= nx) ix = nx - 1;
      if (iz < 0) iz = 0; else if (iz >= nz) iz = nz - 1;
      const R0 = Math.max(1, Math.ceil(1.0 / cell)), R1 = Math.max(R0 + 1, Math.ceil(6 / cell));
      let nc = 0;
      for (let R = R0; R <= R1 && nc === 0; R += R0) {
        for (let j = iz - R; j <= iz + R; j++) {
          if (j < 0 || j >= nz) continue;
          for (let i = ix - R; i <= ix + R; i++) {
            if (i < 0 || i >= nx) continue;
            const k = j * nx + i;
            for (let q = cellFirst[k], e = q + cellCnt[k]; q < e; q++) {
              const dx = nX[q] - px, dy = nY[q] - py, dz = nZ[q] - pz, d = dx * dx + dz * dz + 4 * dy * dy;
              if (nc === 200 && d >= cD[199]) continue;
              let p = nc < 200 ? nc++ : 199;
              while (p > 0 && cD[p - 1] > d) { cD[p] = cD[p - 1]; cN[p] = cN[p - 1]; p--; }
              cD[p] = d; cN[p] = q;
            }
          }
        }
      }
      if (nc === 0) return -1;
      if (mode === 2) return cN[0];
      const sy = mode === 0 ? standHeight(px, py, pz) : py;
      if (mode === 0) snapH = sy;
      const tries = nc < 10 ? nc : 10;
      for (let t = 0; t < tries; t++) {
        const q = cN[t];
        if (mode === 0) {
          if (Math.abs(walkH(px, sy, pz, nX[q], nZ[q], 4) - nY[q]) < 0.08) { snapOK = true; return q; }
        } else {
          const h = walkH(nX[q], nY[q], nZ[q], px, pz, 4);
          if (Math.abs(h - py) < 0.75) { snapOK = true; snapH = h; return q; }
        }
      }
      return cN[0];
    }

    let rcap = 256, rX = new Float64Array(rcap), rY = new Float64Array(rcap), rZ = new Float64Array(rcap);
    const MAXPULL = 8;                          // longest non-open segment verified by sampling (metres)
    function findPath(from, to, out) {
      out = out || [];
      const s = snap(from.x, from.y, from.z, 0), sOK = snapOK, sY = snapH;
      const g = snap(to.x, to.y, to.z, 1), gOK = snapOK, gY = snapH;
      if (s < 0 || g < 0 || comp[s] !== comp[g]) return null;
      let len = 1;
      if (s !== g) {
        if (!astar(s, g)) return null;
        for (let u = par[g]; u >= 0; u = par[u]) len++;
      }
      const m = len + (gOK ? 2 : 1);
      if (m > rcap) { while (rcap < m) rcap *= 2; rX = new Float64Array(rcap); rY = new Float64Array(rcap); rZ = new Float64Array(rcap); }
      rX[0] = from.x; rY[0] = sY; rZ[0] = from.z;
      if (s === g) { rX[1] = nX[s]; rY[1] = nY[s]; rZ[1] = nZ[s]; }
      else for (let u = g, p = len; u >= 0; u = par[u], p--) { rX[p] = nX[u]; rY[p] = nY[u]; rZ[p] = nZ[u]; }
      if (gOK) { rX[m - 1] = to.x; rY[m - 1] = gY; rZ[m - 1] = to.z; }
      // string pulling: from each anchor jump to the farthest later point reachable by a straight walk that keeps
      // an extra pullPad of wall clearance (grid links themselves are only guaranteed at the nav radius)
      curR = rad + pullPad; curR2 = curR * curR;
      let no = 0, a = 0;
      const last = m - 1;
      while (a < last) {
        let b = a + 1, fails = 0;
        if (a > 0 || sOK) {
          for (let j = a + 2; j <= last && fails < 2; j++) {
            if (Math.abs(walkH(rX[a], rY[a], rZ[a], rX[j], rZ[j], MAXPULL) - rY[j]) < 0.08) { b = j; fails = 0; } else fails++;
          }
        }
        let v = out[no];
        if (!v) v = out[no] = new THREE.Vector3();
        v.set(rX[b], rY[b], rZ[b]); no++;
        a = b;
      }
      curR = rad; curR2 = rad2;
      out.length = no;
      return out;
    }
    function nearest(p, out) {
      const q = snap(p.x, p.y, p.z, 0);
      if (q < 0) return null;
      return (out || new THREE.Vector3()).set(nX[q], nY[q], nZ[q]);
    }
    function reachable(a, b) {
      const s = snap(a.x, a.y, a.z, 0);
      if (s < 0) return false;
      const g = snap(b.x, b.y, b.z, 1);
      return g >= 0 && comp[s] === comp[g];
    }
    function randomNear(p, rMin, rMax, rng, out) {
      const base = snap(p.x, p.y, p.z, 0);
      if (base < 0) return null;
      rng = rng || Math.random;
      const cid = comp[base], by = nY[base];
      for (let t = 0; t < 48; t++) {
        const ang = rng() * TAU, d = Math.sqrt(rMin * rMin + (rMax * rMax - rMin * rMin) * rng());
        const x = p.x + Math.cos(ang) * d, z = p.z + Math.sin(ang) * d;
        const ix = Math.floor((x - x0) / cell), iz = Math.floor((z - z0) / cell);
        if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) continue;
        const k = iz * nx + ix;
        let best = -1, bd = Infinity;
        for (let q = cellFirst[k], e = q + cellCnt[k]; q < e; q++) {
          if (comp[q] !== cid) continue;
          const dy = Math.abs(nY[q] - by);
          if (dy < bd) { bd = dy; best = q; }
        }
        if (best < 0) continue;
        out = out || new THREE.Vector3();
        if (!busy[k] && x >= inX0 && x <= inX1 && z >= inZ0 && z <= inZ1) return out.set(x, heightAt(x, z), z);   // open terrain: exact point
        return out.set(nX[best], nY[best], nZ[best]);
      }
      return null;
    }
    function walkable(a, b) {
      const h = walkH(a.x, standHeight(a.x, a.y, a.z), a.z, b.x, b.z, 1e9);
      return Math.abs(h - b.y) < 0.75;
    }

    const nav = {
      findPath, nearest, randomNear, reachable, walkable,
      stale: false,
      stats: { cell, radius: rad, height: hgt, nx, nz, nodes: N, links: nLinks, components: nComp, largest, levels: maxLevels, relaxed, buildMs: 0 },
      get lastExpanded() { return expanded; },
      componentOf(p) { const q = snap(p.x, p.y, p.z, 2); return q < 0 ? -1 : comp[q]; },
      mainComponent: largestId,
      forEachNode(fn) { for (let i = 0; i < N; i++) fn(nX[i], nY[i], nZ[i], comp[i], i); },
      neighbours(i, outArr) { outArr = outArr || []; outArr.length = 0; for (let d = 0; d < 8; d++) { const v = link[i * 8 + d]; if (v >= 0) outArr.push(v); } return outArr; },
    };
    nav.stats.buildMs = now() - tBuild;
    api.nav = nav;
    return nav;
  }

  // ───────────────────────────── init + public API
  const src = cfg.colliders || [];
  reserve(Math.max(64, src.length));
  for (let i = 0; i < src.length; i++) if (src[i] && !indexOf.has(src[i])) writeCol(count++, src[i]);

  const api = {
    moveCapsule, groundAt, raycast, lineClear, sightBoxOccluded, sphereFree, capsuleFree, sweepSphere,
    addCollider, removeCollider, buildNav, matchesCapsuleHistory,
    nav: null,
    heightAt, bounds,
    get colliderRevision() { return colliderRevision; },
    get colliderCount() { return count; },
    get colliders() { return cols; },
    stats() { if (hashDirty) rebuildHash(); return { colliders: count, hashCell: cs, hashCells: gnx * gnz, hashItems: cellItems.length }; },
  };
  return api;
}

return {createPhysics};
})();

const __m174_youming_water_js = (() => {

const vnoise2 = __m15_util_js.vnoise2;

const sm = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

function riverBand(opts) {
  const o = opts || {};
  const level = o.level || 0, depth = o.depth === undefined ? 0.45 : o.depth, shore = Math.max(0.2, o.shore === undefined ? 2.4 : o.shore);
  const bank = Math.max(0.2, o.bank === undefined ? 3.0 : o.bank), margin = Math.max(0.5, o.margin === undefined ? 1.6 : o.margin);
  const lip = o.lip === undefined ? 0.12 : o.lip, bedNoise = o.bedNoise === undefined ? 0.10 : o.bedNoise;
  const step = Math.max(0.5, o.step || 1.5), dirSign = o.flow === -1 ? -1 : 1, speed = o.speed === undefined ? 0.45 : o.speed;
  const ctl = (o.path || []).map((p) => [p[0], p[1], Math.max(0.5, p[2] === undefined ? 5 : p[2])]);
  if (ctl.length < 2) throw new Error('riverBand: path needs at least two points');

  // ---- centre line: Catmull-Rom through the control points, one sample every ~step metres
  const X = [], Z = [], HW = [];
  const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  for (let i = 0; i < ctl.length - 1; i++) {
    const p0 = ctl[Math.max(0, i - 1)], p1 = ctl[i], p2 = ctl[i + 1], p3 = ctl[Math.min(ctl.length - 1, i + 2)];
    const m = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < m; k++) { const t = k / m; X.push(cr(p0[0], p1[0], p2[0], p3[0], t)); Z.push(cr(p0[1], p1[1], p2[1], p3[1], t)); HW.push(Math.max(0.5, cr(p0[2], p1[2], p2[2], p3[2], t))); }
  }
  const last = ctl[ctl.length - 1]; X.push(last[0]); Z.push(last[1]); HW.push(last[2]);
  const n = X.length, S = new Float64Array(n), TX = new Float64Array(n), TZ = new Float64Array(n);
  for (let i = 1; i < n; i++) S[i] = S[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]);
  let hwMax = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1;
    TX[i] = dx / l * dirSign; TZ[i] = dz / l * dirSign;
    if (HW[i] > hwMax) hwMax = HW[i];
  }

  // ---- signed distance to the bank line (< 0 in the water). `hit` receives the nearest section for flowAt.
  const hit = { i: 0, t: 0 };
  function sdExact(x, z, want) {
    let best = 1e9, bi = 0, bt = 0;
    for (let i = 0; i < n - 1; i++) {
      const ax = X[i], az = Z[i], ex = X[i + 1] - ax, ez = Z[i + 1] - az, ll = ex * ex + ez * ez;
      let t = ll > 1e-9 ? ((x - ax) * ex + (z - az) * ez) / ll : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - ax - ex * t, dz = z - az - ez * t, d = Math.sqrt(dx * dx + dz * dz) - (HW[i] + (HW[i + 1] - HW[i]) * t);
      if (d < best) { best = d; bi = i; bt = t; }
    }
    if (want) { hit.i = bi; hit.t = bt; }
    return best;
  }
  // heightAt runs in physics hot paths: bake the distance on a 1 m grid once, look it up bilinearly afterwards.
  // Terrain and surface both read this same field, so the shoreline they agree on is exact.
  const pad = bank + margin + 3;
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  for (let i = 0; i < n; i++) { minX = Math.min(minX, X[i] - HW[i]); maxX = Math.max(maxX, X[i] + HW[i]); minZ = Math.min(minZ, Z[i] - HW[i]); maxZ = Math.max(maxZ, Z[i] + HW[i]); }
  minX = Math.floor(minX - pad); minZ = Math.floor(minZ - pad); maxX = Math.ceil(maxX + pad); maxZ = Math.ceil(maxZ + pad);
  const gw = maxX - minX + 1, gd = maxZ - minZ + 1, grid = new Float32Array(gw * gd);
  for (let j = 0; j < gd; j++) for (let i = 0; i < gw; i++) grid[j * gw + i] = sdExact(minX + i, minZ + j, false);
  const FAR = bank + margin + 1;
  function sd(x, z) {
    const fx = x - minX, fz = z - minZ;
    if (!(fx >= 0 && fz >= 0 && fx < gw - 1 && fz < gd - 1)) return FAR;
    const ix = fx | 0, iz = fz | 0, tx = fx - ix, tz = fz - iz, k = iz * gw + ix;
    return (grid[k] * (1 - tx) + grid[k + 1] * tx) * (1 - tz) + (grid[k + gw] * (1 - tx) + grid[k + gw + 1] * tx) * tz;
  }

  // ---- the bed: level at the bank line, `depth` below it `shore` metres in; outside, the bank rises to the terrain
  function carve(x, z, base) {
    const d = sd(x, z);
    if (d >= bank) return base;
    if (d <= 0) {
      const k = sm(-d / shore);
      return level - depth * k + (vnoise2(x * 0.31 + 5.3, z * 0.31 - 8.1) - 0.5) * 2 * bedNoise * k * Math.min(1, depth / 0.3);
    }
    const top = base > level + lip ? base : level + lip;
    return level + (top - level) * sm(d / bank);
  }
  const ground = typeof o.ground === 'function' ? o.ground : null;
  const heightAt = ground ? (x, z) => carve(x, z, ground(x, z)) : null;

  const band = {
    level, depth, shore, bank, margin, step, speed, flowSign: dirSign,
    samples: { n, x: X, z: Z, halfWidth: HW, s: S, tx: TX, tz: TZ }, length: S[n - 1], maxHalfWidth: hwMax,
    bounds: { minX, minZ, maxX, maxZ },
    sd, sdExact: (x, z) => sdExact(x, z, false), carve, heightAt,
    // metres of water over the bed at (x, z); 0 on dry land. h: the level's final heightAt if it is not band.heightAt
    depthAt(x, z, h) {
      if (sd(x, z) > margin) return 0;
      const f = h || heightAt, y = f ? f(x, z) : carve(x, z, level + lip);
      return y < level ? level - y : 0;
    },
    // 0..1 for footsteps and splashes (same meaning as a level's puddleAt): 1 from ankle depth on
    wadeAt(x, z, h) { const w = band.depthAt(x, z, h) / 0.10; return w > 1 ? 1 : w; },
    inside(x, z) { return sd(x, z) < 0; },
    // unit direction of the current at the nearest point of the centre line: [dx, dz]
    flowAt(x, z) {
      sdExact(x, z, true);
      const i = hit.i, t = hit.t, fx = TX[i] + (TX[i + 1] - TX[i]) * t, fz = TZ[i] + (TZ[i + 1] - TZ[i]) * t, l = Math.hypot(fx, fz) || 1;
      return [fx / l, fz / l];
    },
    // Ground mask (terrain.js: R paving · G grass · B water level · A path) over rect { minX, minZ, w, d }: the bed
    // becomes standing water with no turf (createGrass then keeps tufts and flowers out of it), the bank a damp strip.
    paintMask(mask, rect) {
      const res = mask.res, data = mask.data;
      for (let j = 0; j < res; j++) {
        const z = rect.minZ + (j + 0.5) * rect.d / res;
        for (let i = 0; i < res; i++) {
          const x = rect.minX + (i + 0.5) * rect.w / res, d = sd(x, z);
          if (d > 2.6) continue;
          const k = (j * res + i) * 4, wet = d <= 0 ? 0.20 + 0.60 * sm(-d / 0.9) : 0.20 - 0.42 * sm(d / 2.4);
          const b = Math.round(128 + 127 * wet), dry = sm((d - 0.2) / 1.6);
          if (b > data[k + 2]) data[k + 2] = b;
          data[k + 1] = Math.round(data[k + 1] * dry);
          if (d < 0.4) data[k] = Math.round(data[k] * sm((d + 0.4) / 0.8));
        }
      }
      return mask;
    },
  };
  return band;
}

return {riverBand};
})();

const __m241_world_huangquan_js = (() => {

const fbm2 = __m15_util_js.fbm2;

const vnoise2 = __m15_util_js.vnoise2;

const riverBand = __m174_youming_water_js.riverBand;

const PI = Math.PI;

const sm = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const WL = -0.5;

const DEPTH = 0.4;

const TY = 2.5;

const WT = 2.2;

const riverZ = (x) => 5.5 + 2.4 * Math.sin(x * PI / 56);

const KNOLL = [-29, 33, 10.5, 1.7];

const GRAVES = [27.5, 31.5, 1.7, 0.5, 31.2, 34.6, 1.5, 0.42, 34.6, 30.4, 1.8, 0.55, 29.6, 38.4, 1.6, 0.45, 36.8, 36.2, 1.5, 0.4, 24.6, 36.6, 1.4, 0.38,
  38.6, 27.2, 1.5, 0.42, 33, 26.2, 1.4, 0.36];

const ISLET = [14, riverZ(14), 6.8, 4.6, -0.2];

const BAR = [-33, 3.4, -33, -5.6];

function segDist2(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const qx = ax + dx * t - px, qz = az + dz * t - pz;
  return qx * qx + qz * qz;
}

function flat(h, x, z, x0, z0, x1, z1, level, blend) {
  const dx = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, dz = z < z0 ? z0 - z : z > z1 ? z - z1 : 0;
  if (dx >= blend || dz >= blend) return h;
  const d = Math.hypot(dx, dz);
  return d >= blend ? h : h + (level - h) * (1 - sm(d / blend));
}

function land(x, z) {
  const s = z - riverZ(x), as = s < 0 ? -s : s;
  const n = ((fbm2(x * 0.05 + 7.3, z * 0.05 - 2.1, 3) - 0.5) * 0.8 + (vnoise2(x * 0.21 + 1.3, z * 0.21 + 6.2) - 0.5) * 0.14) * sm((as - 10) / 9);
  const south = 0.15 + 1.3 * sm((z - 15) / 36), north = 0.35 + 2.15 * sm((-z - 7) / 27);
  let h = north + (south - north) * sm((s + 4) / 8) + n;
  { const dx = x - KNOLL[0], dz = z - KNOLL[1], q = (dx * dx + dz * dz) / (KNOLL[2] * KNOLL[2]); if (q < 1) h += KNOLL[3] * (1 - q) * (1 - q); }
  if (x > 20 && z > 22) for (let i = 0; i < GRAVES.length; i += 4) {
    const dx = x - GRAVES[i], dz = z - GRAVES[i + 1], r = GRAVES[i + 2], q = (dx * dx + dz * dz) / (r * r);
    if (q < 1) h += GRAVES[i + 3] * (1 - q) * (1 - q);
  }
  h = flat(h, x, z, -9.5, -16.5, -2.5, -13.5, 0.7, 3.5);                      // foot of the temple stair
  h = flat(h, x, z, 26.5, -36.5, 38.5, -24.5, WT, 4);                         // 望乡台
  h = flat(h, x, z, -45, -36.5, -34.5, -28, WT, 4);                           // 义庄
  h = flat(h, x, z, -40.6, 16.6, -36.4, 20.4, 0.3, 2);                        // the ferryman's shed
  h = flat(h, x, z, -22.4, -43, 10.4, -19.4, TY, 1.2);                        // temple terrace (its south, west and east faces are walled)
  return h;
}

function base(x, z) {
  const ax = x < 0 ? -x : x, az = z < 0 ? -z : z, d = ax > az ? ax : az;
  let h = land(x, z);
  if (d <= 49) return h;
  const as = Math.abs(z - riverZ(x));
  h += (3.2 * sm((d - 49) / 10) + 1.0 * sm((d - 57) / 6) - 0.9 * sm((d - 63) / 8)) * (ax > az ? sm((as - 11) / 8) : 1);
  if (d <= 72) return h;
  const k = sm((d - 72) / 64), r = Math.hypot(x, z);
  const ridge = 1 - Math.abs(fbm2(x * 0.011 + 3.7, z * 0.011 - 1.3, 3) * 2 - 1);
  const valley = sm((as - 14) / 46);
  const hill = (5 + 24 * ridge * ridge + 9 * fbm2(x * 0.03 + 9, z * 0.03 + 2, 2)) * (0.6 + 0.4 * sm((z + 40) / 120)) * sm((r - 70) / 140) * valley;
  const gap = 1 - 0.6 * Math.exp(-Math.pow((x - 0.476 * z) / 36, 2));         // lower where the moon stands (azimuth of ENVIRONMENTS.huangquan)
  const cliff = sm((-z - 84) / 34) * (30 + 26 * ridge + 12 * fbm2(x * 0.045 + 1.1, z * 0.02 + 5.5, 2)) * gap;
  return h * (1 - k) + (3.5 + Math.max(hill, cliff)) * k;
}

let RIVER = null;

function theRiver() {
  if (RIVER) return RIVER;
  const path = [];
  for (let x = -264; x <= 264; x += 12) path.push([x, riverZ(x), 8 + 4 * sm((Math.abs(x) - 60) / 60)]);
  RIVER = riverBand({ path, level: WL, depth: DEPTH, shore: 2.4, bank: 3.2, margin: 1.6, bedNoise: 0, ground: base });
  return RIVER;
}

function hqHeight(x, z) {
  let h = theRiver().heightAt(x, z);
  if (h < ISLET[4] && x > ISLET[0] - 8 && x < ISLET[0] + 8) {
    const dx = (x - ISLET[0]) / ISLET[2], dz = (z - ISLET[1]) / ISLET[3], q = Math.sqrt(dx * dx + dz * dz);
    if (q < 1) { const t = ISLET[4] - (ISLET[4] - (WL - DEPTH)) * sm((q - 0.6) / 0.4); if (t > h) h = t; }
  }
  if (h < WL - 0.12 && x > -36 && x < -30) {
    const d = Math.sqrt(segDist2(x, z, BAR[0], BAR[1], BAR[2], BAR[3]));
    if (d < 2.4) { const t = WL - 0.12 - (DEPTH - 0.12) * sm((d - 1.1) / 1.3); if (t > h) h = t; }
  }
  return h;
}

const huangquanHeight = hqHeight;

return {huangquanHeight};
})();

const __m323_world_yanluo_js = (() => {

const fbm2 = __m15_util_js.fbm2;

const vnoise2 = __m15_util_js.vnoise2;

const sm = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const TY = 1.4;

function flat(h, x, z, x0, z0, x1, z1, level, blend) {
  const dx = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, dz = z < z0 ? z0 - z : z > z1 ? z - z1 : 0;
  if (dx >= blend || dz >= blend) return h;
  const d = Math.hypot(dx, dz);
  return d >= blend ? h : h + (level - h) * (1 - sm(d / blend));
}

function land(x, z) {
  const ax = x < 0 ? -x : x;
  const out = Math.max(sm((ax - 40.6) / 6), sm((z - 24.2) / 6), sm((-48.5 - z) / 2.5));
  let h = 0;
  if (out > 0) h = out * (0.16 + (fbm2(x * 0.05 + 3.1, z * 0.05 - 7.7, 3) - 0.5) * 0.9 + (vnoise2(x * 0.21 + 4.3, z * 0.21 + 1.2) - 0.5) * 0.12);
  h = flat(h, x, z, -5.4, 23.6, 5.4, 49.6, 0, 3.5);                           // the spirit way
  h = flat(h, x, z, -49.6, 18.6, -40.4, 23.8, 0, 2.5);                        // before the west side gate
  h = flat(h, x, z, 40.4, 18.6, 49.6, 23.8, 0, 2.5);                          // before the east side gate
  h = flat(h, x, z, -19.4, -39.0, 19.4, 1.4, TY, 1.2);                        // 月台 and hall (every face is walled)
  return h;
}

function ylHeight(x, z) {
  const ax = x < 0 ? -x : x, az = z < 0 ? -z : z, d = ax > az ? ax : az;
  let h = land(x, z);
  if (d <= 50.2) return h;
  h += (3.0 * sm((d - 50.2) / 9) + 1.0 * sm((d - 57) / 6) - 0.9 * sm((d - 63) / 8)) * (z > 0 && az >= ax ? 0.3 + 0.7 * sm((ax - 5) / 10) : 1);
  if (d <= 72) return h;
  const k = sm((d - 72) / 64), r = Math.hypot(x, z);
  const ridge = 1 - Math.abs(fbm2(x * 0.011 + 5.1, z * 0.011 - 2.3, 3) * 2 - 1);
  const hill = (5 + 22 * ridge * ridge + 9 * fbm2(x * 0.03 + 9, z * 0.03 + 2, 2)) * (0.55 + 0.45 * sm((40 - z) / 120)) * sm((r - 70) / 140);
  const crag = sm((-z - 84) / 36) * (14 + 22 * ridge + 10 * fbm2(x * 0.045 + 1.1, z * 0.02 + 5.5, 2));
  return h * (1 - k) + (3.5 + Math.max(hill, crag)) * k;
}

const yanluoHeight = ylHeight;

return {yanluoHeight};
})();

const __m325_world_outpost_js = (() => {

const fbm2 = __m15_util_js.fbm2;

const vnoise2 = __m15_util_js.vnoise2;

const sm = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const LANE = [-41, 58, -42, 30, -40, 12, -42, -6, -40, -24, -39.5, -36, -40, -46];

const MOUNDS = [-20.1, 16, 3.2, 0.5, 19.45, 16, 2.6, 0.32, 20.25, -34, 3.0, 0.45, -30, -18.75, 3.0, 0.42,
  30.6, -20.3, 3.4, 0.62, 30.8, -15.6, 3.6, 0.7, 30.5, -11.6, 3.0, 0.5, 6.6, -12.4, 2.6, 0.32];

function segDist2(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const qx = ax + dx * t - px, qz = az + dz * t - pz;
  return qx * qx + qz * qz;
}

function laneDist(x, z) {
  let best = 1e9;
  for (let i = 0; i + 3 < LANE.length; i += 2) { const d = segDist2(x, z, LANE[i], LANE[i + 1], LANE[i + 2], LANE[i + 3]); if (d < best) best = d; }
  return Math.sqrt(best);
}

function outpostHeight(x, z) {
  let h = (fbm2(x * 0.043 + 11.3, z * 0.043 - 4.7, 3) - 0.5) * 1.75 + (vnoise2(x * 0.19 + 3.1, z * 0.19 + 8.2) - 0.5) * 0.18;
  const ax = x < 0 ? -x : x, az = z < 0 ? -z : z, dzc = z + 9 < 0 ? -(z + 9) : z + 9;
  h *= 1 - (1 - sm((ax - 31) / 6.5)) * (1 - sm((dzc - 26.5) / 6.5));          // the castle yard is dead flat
  if (x < -34) {                                                               // sunken lane: the floor sits at a fixed depth
    const dl = laneDist(x, z);
    if (dl < 5.2) { const k = (1 - sm((dl - 1.6) / 3.6)) * sm((z + 45) / 9); h += (-0.8 + 0.25 * h - h) * k; }
  }
  const d = ax > az ? ax : az;
  // rim: a bank that crests ~11 m beyond the bounds and dips again, so the edge of the ground mesh lies in dead ground
  if (d > 49) h += 3.2 * sm((d - 49) / 10) + 1.0 * sm((d - 57) / 6) - 0.9 * sm((d - 63) / 8);
  for (let i = 0; i < MOUNDS.length; i += 4) {
    const dx = x - MOUNDS[i], dz2 = z - MOUNDS[i + 1], r = MOUNDS[i + 2], q = (dx * dx + dz2 * dz2) / (r * r);
    if (q < 1) h += MOUNDS[i + 3] * (1 - q) * (1 - q);
  }
  return h;
}

return {outpostHeight};
})();

const __m326_world_courtyard_js = (() => {

const fbm2 = __m15_util_js.fbm2;

const HX = 20;

const HZ = 35;

const sm = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

function yardHeight(x, z) {
  const ox = Math.abs(x) - (HX + 2.2), oz = Math.abs(z) - (HZ + 2.2), o = Math.max(ox, oz);
  if (o <= 0) return 0;
  const k = sm(o / 14), dir = (-x * 0.45 - z * 0.89) / (Math.hypot(x, z) + 1e-6);      // the mountain rises to the north-west
  return k * (2 + dir * 9 + (fbm2(x * 0.06 + 2.2, z * 0.06 - 7.1, 3) - 0.5) * 7);
}

return {yardHeight};
})();

export const createPhysics = __m49_physics_js.createPhysics;

export const outpostHeight = __m325_world_outpost_js.outpostHeight;

export const yardHeight = __m326_world_courtyard_js.yardHeight;

export const huangquanHeight = __m241_world_huangquan_js.huangquanHeight;

export const yanluoHeight = __m323_world_yanluo_js.yanluoHeight;
