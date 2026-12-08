// adapted from StarKnightt/golden-line/src/structures/tunnel.js at 279ad16b35cb5518c3bb581a433df336e0761625
import { Writer } from './writer.js';
import { hashFloat } from './rng.js';
export function portal() {
  const R = 5,
    SPRING = 3,
    FRONT = 0.55,
    out = 1,
    w = new Writer({ aStone: 4, aWall: 3 }),
    P = (u, v, z) => [u, v, z],
    front = [0, 0, 1],
    warmth = 0.78,
    horizonLow = 0,
    horizonHigh = 0,
    rand = (i, k = 0) => hashFloat(i, k, 41);
  const sootAt = (u, v) => {
    const du = u / 3.4,
      dv = (v - 9.1) / 2.6;
    return Math.min(1, Math.exp(-(du * du + dv * dv)) * 1.25);
  };
  const data = (u, v, o) => ({
    aStone: [Math.max(0, (o.ledge ?? 10.4) - v), Math.max(0, v + 0.9), o.ao ?? 1, o.soot ?? sootAt(u, v)],
    aWall: [
      o.warm ?? warmth,
      o.sky ?? horizonLow + (horizonHigh - horizonLow) * Math.min(1, Math.max(0, (v - 5) / 7.5)),
      o.part ?? 0,
    ],
  });
  /** quad from (u, v, w) corners */
  const quad = (c, normal, o = {}, uvs = null) => {
    const pts = c.map(([u, v, ww]) => P(u, v, ww));
    const vals = c.map(([u, v]) => data(u, v, o));
    const uv =
      uvs ??
      c.map(([u, v, ww]) => {
        const n = Array.isArray(normal[0]) ? normal[0] : normal;
        if (Math.abs(n[1]) > 0.72) return [u, ww];
        return [Math.abs(n[2]) > 0.7 ? u : ww, v];
      });
    w.quad(pts[0], pts[1], pts[2], pts[3], normal, uv, vals);
  };
  /** A dressed block spanning u0..u1, v0..v1, standing out to w1 from w0. Each gets its own patch of stone. */
  const stone = (u0, u1, v0, v1, w0, w1, o = {}, bevel = 0.035) => {
    const k = Math.floor(rand(Math.round(u0 * 91 + v0 * 7), Math.round(w1 * 13)) * 997);
    const shift = [(k % 31) * 1.37, (k % 17) * 0.91];
    const opts = { part: 1, ao: 0.9 + ((k % 11) / 11) * 0.18, ...o };
    const uvOf = (list) => list.map(([x, y]) => [x + shift[0], y + shift[1]]);
    const fu0 = u0 + bevel,
      fu1 = u1 - bevel,
      fv0 = v0 + bevel,
      fv1 = v1 - bevel,
      wf = w1,
      wb = w1 - bevel;
    quad(
      [
        [fu0, fv0, wf],
        [fu1, fv0, wf],
        [fu1, fv1, wf],
        [fu0, fv1, wf],
      ],
      front,
      opts,
      uvOf([
        [fu0, fv0],
        [fu1, fv0],
        [fu1, fv1],
        [fu0, fv1],
      ]),
    );
    // chamfered margins catch the low sun and cast the thin shadow lines of real ashlar
    const ch = (c, n) => quad(c, n, opts, uvOf(c.map(([x, y]) => [x, y])));
    ch(
      [
        [u0, v0, wb],
        [u1, v0, wb],
        [fu1, fv0, wf],
        [fu0, fv0, wf],
      ],
      [0, -0.7, out * 0.7],
    );
    ch(
      [
        [fu0, fv1, wf],
        [fu1, fv1, wf],
        [u1, v1, wb],
        [u0, v1, wb],
      ],
      [0, 0.7, out * 0.7],
    );
    ch(
      [
        [u0, v0, wb],
        [fu0, fv0, wf],
        [fu0, fv1, wf],
        [u0, v1, wb],
      ],
      [-0.7, 0, out * 0.7],
    );
    ch(
      [
        [fu1, fv0, wf],
        [u1, v0, wb],
        [u1, v1, wb],
        [fu1, fv1, wf],
      ],
      [0.7, 0, out * 0.7],
    );
    if (wb - w0 > 0.005) {
      quad(
        [
          [u0, v0, w0],
          [u1, v0, w0],
          [u1, v0, wb],
          [u0, v0, wb],
        ],
        [0, -1, 0],
        opts,
      );
      quad(
        [
          [u0, v1, w0],
          [u1, v1, w0],
          [u1, v1, wb],
          [u0, v1, wb],
        ],
        [0, 1, 0],
        { ...opts, part: o.part ?? 2 },
      );
      quad(
        [
          [u0, v0, w0],
          [u0, v0, wb],
          [u0, v1, wb],
          [u0, v1, w0],
        ],
        [-1, 0, 0],
        opts,
      );
      quad(
        [
          [u1, v0, w0],
          [u1, v0, wb],
          [u1, v1, wb],
          [u1, v1, w0],
        ],
        [1, 0, 0],
        opts,
      );
    }
  };

  const COUNT = 29;
  for (let i = 0; i < COUNT; i++) {
    const key = i === (COUNT - 1) / 2;
    const gap = 0.0035;
    const t0 = Math.PI - (i / COUNT) * Math.PI - gap,
      t1 = Math.PI - ((i + 1) / COUNT) * Math.PI + gap;
    // every stone springs from the same intrados: one hanging below it shows as a loose tab against the sky
    const r0 = R - 0.005;
    const r1 = key ? R + 1.5 : R + (i % 2 ? 0.98 : 1.14);
    // The keystone stands barely proud of its neighbours: seen from inside the bore, any extra depth shows
    // its lit underside as a pale loose tab at the crown. It still clears the hood mould (FRONT + 0.3).
    const proud = FRONT + (key ? 0.33 : 0.26 + rand(i, 3) * 0.05);
    const at = (t, r) => [r * Math.cos(t), SPRING + r * Math.sin(t)];
    const A = at(t0, r0),
      B = at(t1, r0),
      C = at(t1, r1),
      D = at(t0, r1);
    const shift = rand(i, 9) * 30;
    const o = {
      part: 1,
      ao: 0.9 + rand(i, 5) * 0.2,
      soot: sootAt(0, 7.5 + Math.sin((t0 + t1) / 2) * 1.4) * 0.7 * Math.sin((t0 + t1) / 2),
    };
    const uvs = (list) => list.map(([x, y]) => [x + shift, y + shift * 0.31]);
    // chamfered face
    const mid = [(A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4];
    const inset = ([x, y]) => {
      const dx = mid[0] - x,
        dy = mid[1] - y,
        l = Math.hypot(dx, dy);
      return [x + (dx / l) * 0.065, y + (dy / l) * 0.065];
    };
    const ring = [A, B, C, D],
      faceRing = ring.map(inset);
    quad(
      faceRing.map(([x, y]) => [x, y, proud]),
      front,
      o,
      uvs(faceRing),
    );
    for (let k = 0; k < 4; k++) {
      const p0 = ring[k],
        p1 = ring[(k + 1) % 4],
        q0 = faceRing[k],
        q1 = faceRing[(k + 1) % 4];
      let nx = (p0[0] + p1[0]) / 2 - mid[0],
        ny = (p0[1] + p1[1]) / 2 - mid[1];
      const l = Math.hypot(nx, ny);
      nx /= l;
      ny /= l;
      quad(
        [
          [p0[0], p0[1], proud - 0.05],
          [p1[0], p1[1], proud - 0.05],
          [q1[0], q1[1], proud],
          [q0[0], q0[1], proud],
        ],
        [nx * 0.7, ny * 0.7, out * 0.7],
        o,
        uvs([p0, p1, q1, q0]),
      );
      quad(
        [
          [p0[0], p0[1], FRONT - 0.03],
          [p1[0], p1[1], FRONT - 0.03],
          [p1[0], p1[1], proud - 0.05],
          [p0[0], p0[1], proud - 0.05],
        ],
        [nx, ny, 0],
        o,
        uvs([p0, p1, p1, p0]),
      );
    }
  }
  // hood mould: a slim projecting rib that throws a crisp curved shadow over the ring
  const HOOD = 36;
  for (let i = 0; i < HOOD; i++) {
    const t0 = Math.PI - (i / HOOD) * Math.PI,
      t1 = Math.PI - ((i + 1) / HOOD) * Math.PI;
    const at = (t, r) => [r * Math.cos(t), SPRING + r * Math.sin(t)];
    const A = at(t0, R + 1.22),
      B = at(t1, R + 1.22),
      C = at(t1, R + 1.44),
      D = at(t0, R + 1.44);
    const proud = FRONT + 0.3;
    const o = { part: 2, soot: sootAt(0, 8.5) * Math.max(0, Math.sin(t0)) * 0.5 };
    quad(
      [
        [A[0], A[1], proud],
        [B[0], B[1], proud],
        [C[0], C[1], proud - 0.04],
        [D[0], D[1], proud - 0.04],
      ],
      front,
      o,
    );
    const tm = (t0 + t1) / 2;
    quad(
      [
        [D[0], D[1], proud - 0.04],
        [C[0], C[1], proud - 0.04],
        [C[0], C[1], FRONT],
        [D[0], D[1], FRONT],
      ],
      [Math.cos(tm), Math.sin(tm), 0],
      o,
    );
    quad(
      [
        [A[0], A[1], FRONT],
        [B[0], B[1], FRONT],
        [B[0], B[1], proud],
        [A[0], A[1], proud],
      ],
      [-Math.cos(tm), -Math.sin(tm), 0],
      { ...o, ao: 0.7 },
    );
  }

  // ---- jamb quoins and impost blocks ----
  for (const s of [-1, 1]) {
    const span = (x0, x1) => (s > 0 ? [x0, x1] : [-x1, -x0]);
    let v = -1.6;
    for (let k = 0; v < SPRING - 0.4; k++) {
      const h = Math.min(0.56, SPRING - 0.36 - v);
      const [u0, u1] = span(R + 0.004, R + (k % 2 ? 0.86 : 1.28));
      stone(u0, u1, v, v + h - 0.016, FRONT - 0.03, FRONT + 0.24 + rand(k, 21) * 0.04);
      v += h;
    }
    const [i0, i1] = span(R + 0.03, R + 1.46);
    stone(i0, i1, SPRING - 0.36, SPRING + 0.04, FRONT - 0.03, FRONT + 0.34, { part: 2, ledge: SPRING, ao: 0.72 }, 0.07);
  }

  return w.geometry();
}

// Keep the original swept arch overhead; the side openings underneath are the seeded playable alcoves.
export function vault() {
  const R = 5,
    SPRING = 3,
    a = 0,
    b = 43,
    w = new Writer({ aLine: 4, aPart: 1 });
  const P = (u, v, z) => [u, v, z];
  const vals = (u, v, z) => ({ aLine: [z - a, b - z, u, v] });
  const quad = (c, normal, part, uvs) => {
    w.set('aPart', part);
    const pts = c.map(([u, v, z]) => P(u, v, z));
    const values = c.map(([u, v, z]) => ({ ...vals(u, v, z), aPart: [part] }));
    const uv = uvs ?? c.map(([u, v, z]) => [z - a, v]);
    w.quad(pts[0], pts[1], pts[2], pts[3], normal, uv, values);
  };

  const FLOOR = -0.97; // under the toe of the ballast, so its ragged shoulder never meets the floor
  const LEDGE = -0.6; // the platelayers' walk over the drain, along the foot of each wall
  const KERB = 2.84; // its kerb stands just over the toe of the ballast and hides that edge
  const OVER = 0.06; // how far the floor runs past the cut, to close the seam with the ground
  /** The walls and vault from one ledge over to the other, at radius r. */
  const profile = (r) => {
    const pts = [
      [r, LEDGE],
      [r, 0.6],
      [r, 1.8],
      [r, SPRING],
    ];
    const N = 24;
    for (let i = 1; i <= N; i++) {
      const t = (i / N) * Math.PI;
      pts.push([r * Math.cos(t), SPRING + r * Math.sin(t)]);
    }
    pts.push([-r, 1.8], [-r, 0.6], [-r, LEDGE]);
    return pts;
  };
  const inward = (u, v) => {
    if (v <= SPRING + 1e-3) return [u > 0 ? -1 : 1, 0, 0];
    const l = Math.hypot(u, v - SPRING) || 1;
    return [-u / l, -(v - SPRING) / l, 0];
  };

  const sweepRing = (r, z0, z1, part) => {
    const pts = profile(r);
    let arc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [u0, v0] = pts[i],
        [u1, v1] = pts[i + 1];
      if (v0 < SPRING || v1 < SPRING) continue;
      const len = Math.hypot(u1 - u0, v1 - v0);
      const n0 = inward(u0, v0),
        n1 = inward(u1, v1);
      const wall = Math.abs(u1 - u0) < 1e-4;
      const na = wall ? [u0 > 0 ? -1 : 1, 0, 0] : n0,
        nb = wall ? na : n1;
      quad(
        [
          [u0, v0, z0],
          [u1, v1, z0],
          [u1, v1, z1],
          [u0, v0, z1],
        ],
        [na, nb, nb, na],
        part,
        [
          [z0 - a, arc],
          [z0 - a, arc + len],
          [z1 - a, arc + len],
          [z1 - a, arc],
        ],
      );
      arc += len;
    }
  };
  for (let z = 0; z < b; z += 2.5) sweepRing(5.035, z, Math.min(b, z + 2.5), 0);
  return w.geometry();
}
