import * as T from 'three';
import { dyeGain, surfaceUV, type Livery } from './livery';

type P = [number, number, number];
const color = new T.Color();
/** All the panels share the body's atlas, skin and draw call. UVs address fabric, leather
 * and brushed metal separately, so moving highlights don't turn the lining into plate. */
class Panels {
  private pos: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  private idx: number[] = [];
  grid(
    cols: number,
    rows: number,
    point: (u: number, t: number) => P,
    pigment: (u: number, t: number) => number,
    tile: number,
    reverse = false,
  ) {
    const start = this.pos.length / 3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          t = j / rows;
        this.pos.push(...point(u, t));
        this.uv.push(...surfaceUV(tile, u, 1 - t));
        color.setHex(pigment(u, t)).multiplyScalar(dyeGain(tile));
        this.col.push(color.r, color.g, color.b);
        if (i && j) {
          const d = start + j * (cols + 1) + i,
            a = d - cols - 2,
            b = a + 1,
            c = d - 1;
          if (reverse) this.idx.push(a, d, b, a, c, d);
          else this.idx.push(a, b, d, a, d, c);
        }
      }
  }
  geometry() {
    const g = new T.BufferGeometry();
    g.setIndex(this.idx);
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    return g;
  }
}
export function mantle(style: Livery, dye: number, scale: number, low: boolean) {
  const plate = style === 'guard',
    lord = style === 'forge',
    cloth = new T.Color(dye).lerp(new T.Color(lord ? 0x5d282b : plate ? 0x263f5f : 0x344844), 0.55);
  const lining = lord ? 0x49232a : plate ? 0x343148 : 0x363c37,
    trim = lord ? 0xc6915d : plate ? 0xbfb28a : 0xb09b78;
  // The selvedge and crest share edges with the main fabric. Separate decal
  // strips can intersect an independently triangulated fold when the cape turns.
  const rows = low
    ? [0, 0.15, 0.18, 0.32, 0.4, 0.52, 0.64, 0.8, 0.89, 0.915, 0.96, 1]
    : [
        0, 0.085, 0.145, 0.155, 0.17, 0.19, 0.28, 0.34, 0.4, 0.46, 0.52, 0.58, 0.64, 0.7, 0.79, 0.88, 0.897, 0.918,
        0.948, 0.959, 1,
      ];
  const widthAt = (t: number) => Math.max(0.005, 1 - Math.abs(t - 0.52) / 0.12);
  const sample = (u: number, t: number): P => {
    const s = u * 2 - 1,
      a = s * 1.28;
    // Chevron-cut shoulder yoke; the lower hem flares and has a distinct cut at each rank.
    t += 0.13 * (1 - Math.abs(s)) * Math.max(0, 1 - Math.abs(t - 0.16) / 0.16);
    const flute = Math.cos(s * Math.PI * 3.3 + 0.24) * (0.008 + 0.029 * t) * Math.sin(Math.PI * (0.13 + 0.76 * t));
    const span = (lord ? 0.34 : plate ? 0.235 : 0.21) + (lord ? 0.18 : plate ? 0.125 : 0.155) * t;
    const hem = plate ? 0.08 * Math.abs(s) : lord ? 0.095 * Math.abs(Math.sin(s * 5)) : 0.14 * (1 - Math.abs(s));
    return [
      Math.sin(a) * span * scale,
      (-0.018 * s * s - t * (lord ? 1.09 : plate ? 1.035 : 0.88) + hem * t * t * t) * scale,
      (-0.018 - Math.cos(a) * (0.085 + 0.185 * t) + flute - 0.018 * t) * scale,
    ];
  };
  const positions: number[] = [],
    normals: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const rowsU = rows.map((t) => {
    const w = widthAt(t),
      left = low ? [0, 0.038, 0.063, 0.18, 0.3] : [0, 0.038, 0.06, 0.1, 0.16, 0.22, 0.3];
    return [
      ...left,
      0.5 - 0.19 * w,
      0.5 - 0.11 * w,
      0.5 - 0.035 * w,
      0.5,
      0.5 + 0.035 * w,
      0.5 + 0.11 * w,
      0.5 + 0.19 * w,
      ...left.map((x) => 1 - x).reverse(),
    ];
  });
  const dyed = cloth.getHex(),
    cache = new Map<string, number>();
  const vertex = (col: number, row: number, reverse: boolean, hex: number) => {
    const key = `${col}:${row}:${reverse}:${hex}`,
      found = cache.get(key);
    if (found !== undefined) return found;
    const u = rowsU[row][col],
      t = rows[row],
      at = sample(u, t),
      du = sample(u + 0.0002, t),
      dv = sample(u, t + 0.0002);
    const n = new T.Vector3(du[0] - at[0], du[1] - at[1], du[2] - at[2])
      .cross(new T.Vector3(dv[0] - at[0], dv[1] - at[1], dv[2] - at[2]))
      .normalize();
    if (reverse) {
      at[0] -= 0.006 * scale * n.x;
      at[1] -= 0.006 * scale * n.y;
      at[2] -= 0.006 * scale * n.z;
      n.negate();
    }
    const i = positions.length / 3;
    positions.push(...at);
    normals.push(...n.toArray());
    uv.push(...surfaceUV(11, u, 1 - t));
    color.setHex(hex).multiplyScalar(dyeGain(11) * (0.79 + 0.23 * (1 - t) + 0.07 * Math.cos((u * 2 - 1) * 10)));
    colors.push(color.r, color.g, color.b);
    cache.set(key, i);
    return i;
  };
  for (const reverse of [false, true])
    for (let row = 0; row < rows.length - 1; row++)
      for (let column = 0; column < rowsU[row].length - 1; column++) {
        const t = (rows[row] + rows[row + 1]) * 0.5,
          u =
            (rowsU[row][column] + rowsU[row][column + 1] + rowsU[row + 1][column] + rowsU[row + 1][column + 1]) *
            0.25;
        const edge = Math.min(u, 1 - u),
          crest = Math.abs(u - 0.5) / widthAt(t);
        let tone = reverse ? lining : dyed;
        if (!reverse) {
          if (t < 0.18 || t > 0.88) tone = lining;
          if (
            (edge > 0.037 && edge < 0.064) ||
            (t > 0.165 && t < 0.192) ||
            (t > 0.895 && t < 0.92) ||
            (!low && t > 0.948 && t < 0.96)
          )
            tone = trim;
          if (t > 0.4 && t < 0.64 && crest < 0.19) tone = crest > 0.11 || (!low && crest < 0.035) ? trim : lining;
        }
        const a = vertex(column, row, reverse, tone),
          b = vertex(column + 1, row, reverse, tone),
          c = vertex(column, row + 1, reverse, tone),
          d = vertex(column + 1, row + 1, reverse, tone);
        if (reverse) indices.push(a, d, b, a, c, d);
        else indices.push(a, b, d, a, d, c);
      }
  const g = new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return g;
}

/** Raise a shell from the actual shoulder, including its original skin weights. A
 * rigid dome at an approximate joint centre slips onto the neck in the brute's crouch. */
export function shoulderIron(
  surfaces: readonly T.BufferGeometry[],
  joint: number,
  floor: number,
  scale: number,
  forge: boolean,
  low: boolean,
) {
  const pos: number[] = [],
    norm: number[] = [],
    uv: number[] = [],
    col: number[] = [],
    idx: number[] = [],
    js: number[] = [],
    ws: number[] = [];
  const steel = forge ? 0x786b67 : 0x778ea2,
    trim = forge ? 0xd7a46b : 0xc2b99c,
    side = joint === 5 ? -1 : 1,
    offset = (forge ? 0.052 : 0.027) * scale;
  for (const g of surfaces) {
    const p = g.getAttribute('position'),
      no = g.getAttribute('normal'),
      j = g.getAttribute('skinIndex'),
      w = g.getAttribute('skinWeight'),
      ix = g.index!;
    const faces: number[] = [];
    const edges = new Map<string, [number, number, number] | null>();
    const weld = new Map<string, { up: T.Vector3; rim: T.Vector3 }>();
    const key = (i: number) => `${p.getX(i)},${p.getY(i)},${p.getZ(i)}`;
    const v = new T.Vector3(), edge = new T.Vector3(), outward = new T.Vector3();
    const emit = (i: number, height: number, flare: number, roll: number, hex: number) => {
      const { up, rim } = weld.get(key(i))!;
      v.fromBufferAttribute(p, i).addScaledVector(up, height * offset).addScaledVector(rim, flare * offset);
      pos.push(v.x, v.y, v.z);
      v.copy(up).lerp(rim, roll).normalize();
      norm.push(v.x, v.y, v.z);
      uv.push(...surfaceUV(9, 0.5 + p.getZ(i) / scale, 0.32 + (p.getY(i) - floor) / scale));
      color.setHex(hex).multiplyScalar(dyeGain(9) * (0.78 + 0.22 * Math.max(0, v.y)) * (0.63 + 0.37 * height));
      col.push(color.r, color.g, color.b);
      for (let k = 0; k < 4; k++) {
        js.push(j.getComponent(i, k));
        ws.push(w.getComponent(i, k));
      }
    };
    for (let k = 0; k < ix.count; k += 3) {
      const ids = [ix.getX(k), ix.getX(k + 1), ix.getX(k + 2)];
      let weight = 0,
        y = 0;
      for (const i of ids) {
        y += p.getY(i);
        for (let s = 0; s < 4; s++) if (j.getComponent(i, s) === joint) weight += w.getComponent(i, s);
      }
      if (weight < 1.2 || y / 3 < floor || ids.some((i) => p.getX(i) * side < 0.09 * scale)) continue;
      faces.push(...ids);
      for (let a = 0; a < 3; a++) {
        const i = ids[a],
          i2 = ids[(a + 1) % 3],
          k = key(i),
          e = [k, key(i2)].sort().join('|');
        edges.set(e, edges.has(e) ? null : [i, i2, ids[(a + 2) % 3]]);
        if (!weld.has(k)) weld.set(k, { up: new T.Vector3(), rim: new T.Vector3() });
        weld.get(k)!.up.add(v.fromBufferAttribute(no, i));
      }
    }
    // UV splits must travel together. Roll the lip away from the third corner
    // of each boundary triangle, joining neighbouring edges at the same point.
    for (const { up } of weld.values()) up.normalize();
    for (const pair of edges.values()) {
      if (!pair) continue;
      const [a, b, inside] = pair;
      v.fromBufferAttribute(p, a);
      edge.fromBufferAttribute(p, b).sub(v).normalize();
      outward.fromBufferAttribute(p, inside).sub(v).negate();
      outward.addScaledVector(edge, -outward.dot(edge)).normalize();
      weld.get(key(a))!.rim.add(outward);
      weld.get(key(b))!.rim.add(outward);
    }
    for (const { up, rim } of weld.values()) rim.addScaledVector(up, -up.dot(rim)).normalize();
    for (const i of faces) {
      idx.push(pos.length / 3);
      emit(i, 1, 0, 0, steel);
    }
    const profile: P[] = low ? [[1, 0, 0.55], [0.06, 0, 0.95]] : [[1, 0, 0.16], [0.87, 0.38, 0.78], [0.06, 0, 0.98]];
    for (const pair of edges.values())
      if (pair) {
        const [a, b] = pair,
          start = pos.length / 3;
        for (const [height, flare, roll] of profile) {
          emit(a, height, flare, roll, trim);
          emit(b, height, flare, roll, trim);
        }
        for (let row = 0; row < profile.length - 1; row++) {
          const i = start + row * 2;
          idx.push(i, i + 2, i + 3, i, i + 3, i + 1, i, i + 3, i + 2, i, i + 1, i + 3);
        }
      }
  }
  if (!idx.length) return;
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(js, 4));
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(ws, 4));
  return g;
}

/** Weld the triangle soup into facets. Only a real change in face angle gets
 * a bevel; triangulation diagonals must not leave a wire pattern across stone. */
export function shardFacets(source: T.BufferGeometry) {
  const p = source.getAttribute('position'),
    ix = source.index,
    vertices: T.Vector3[] = [],
    weld = new Map<string, number>();
  const faces: { ids: number[]; normal: T.Vector3; group: number }[] = [],
    edges = new Map<number, number[]>();
  const edgeKey = (a: number, b: number) => Math.min(a, b) * p.count + Math.max(a, b);
  for (let t = 0; t < (ix?.count ?? p.count); t += 3) {
    const ids = [0, 1, 2].map((k) => {
      const v = new T.Vector3().fromBufferAttribute(p, ix ? ix.getX(t + k) : t + k),
        key = v.toArray().join(',');
      let at = weld.get(key);
      if (at === undefined) {
        at = vertices.length;
        weld.set(key, at);
        vertices.push(v);
      }
      return at;
    });
    const [a, b, c] = ids.map((i) => vertices[i]);
    const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const f = faces.length;
    faces.push({ ids, normal, group: -1 });
    ids.forEach((a, k) => {
      const key = edgeKey(a, ids[(k + 1) % 3]);
      let adj = edges.get(key);
      if (!adj) edges.set(key, (adj = []));
      adj.push(f);
    });
  }
  const facets: { ids: number[][]; edge: [number, number][]; normal: T.Vector3; center: T.Vector3 }[] = [];
  faces.forEach((seed, i) => {
    if (seed.group >= 0) return;
    const id = facets.length,
      queue = [i],
      indices: number[] = [],
      points = new Set<number>(),
      normal = new T.Vector3(),
      center = new T.Vector3();
    seed.group = id;
    for (let j = 0; j < queue.length; j++) {
      const f = faces[queue[j]];
      indices.push(queue[j]);
      normal.add(f.normal);
      f.ids.forEach((a, k) => {
        points.add(a);
        for (const adj of edges.get(edgeKey(a, f.ids[(k + 1) % 3]))!) {
          const g = faces[adj];
          if (g.group < 0 && seed.normal.dot(g.normal) > 0.9) {
            g.group = id;
            queue.push(adj);
          }
        }
      });
    }
    const edge: [number, number][] = [];
    for (const f of indices.map((i) => faces[i]))
      f.ids.forEach((a, k) => {
        const b = f.ids[(k + 1) % 3],
          adj = edges.get(edgeKey(a, b))!;
        if (adj.length === 1 || adj.some((j) => faces[j].group !== id)) edge.push([a, b]);
      });
    for (const v of points) center.add(vertices[v]);
    center.multiplyScalar(1 / points.size);
    facets.push({ ids: indices.map((i) => faces[i].ids), edge, normal: normal.normalize(), center });
  });
  return { vertices, facets };
}
export function dressShard({ vertices, facets }: ReturnType<typeof shardFacets>, base: number, low: boolean) {
  const pos: number[] = [],
    uv: number[] = [],
    col: number[] = [],
    idx: number[] = [],
    v = new T.Vector3();
  const pigment = new T.Color(base).lerp(new T.Color(0x80838a), 0.46),
    rim = pigment.clone().lerp(new T.Color(0xc3ac88), 0.21);
  for (const [i, f] of facets.entries()) {
    const outer = new Map<number, number>(),
      inner = new Map<number, number>(),
      n = f.normal;
    const face = pigment.clone().multiplyScalar(0.78 + 0.26 * (n.y + 0.6) + 0.055 * Math.cos(i * 2.03));
    const vertex = (id: number, bevel: boolean) => {
      const cache = bevel ? outer : inner,
        known = cache.get(id);
      if (known !== undefined) return known;
      v.copy(vertices[id]);
      if (!bevel && !low) v.lerp(f.center, 0.1).addScaledVector(n, 0.009);
      const at = pos.length / 3;
      pos.push(...v.toArray());
      // Cell 14 is untinted in the colour atlas and carries a mineral relief, not leather.
      uv.push(...surfaceUV(14, 0.5 + 0.43 * (Math.abs(n.x) > 0.7 ? v.z : v.x), 0.5 + v.y * 0.63));
      const c = bevel ? rim : face,
        gain = bevel ? 1.15 : .86;
      col.push(c.r * gain, c.g * gain, c.b * gain);
      cache.set(id, at);
      return at;
    };
    for (const tri of f.ids) idx.push(...tri.map((i) => vertex(i, false)));
    if (!low)
      for (const [a, b] of f.edge)
        idx.push(
          vertex(a, true),
          vertex(b, true),
          vertex(b, false),
          vertex(a, true),
          vertex(b, false),
          vertex(a, false),
        );
  }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** Twist the ribs around the hot core so the cage reads from the front, behind,
 * or above even when the torso leans right over in a hammer swing. */
export function kilnCage(r: number, low: boolean) {
  const p = new Panels(),
    ribs = low ? 4 : 6;
  const globe = (a: number, t: number, depth: number): P => [
    r * depth * Math.cos(a) * Math.sin(t),
    r * depth * Math.cos(t),
    r * depth * Math.sin(a) * Math.sin(t),
  ];
  for (let i = 0; i < ribs; i++)
    p.grid(
      2,
      low ? 4 : 7,
      (u, v) => globe(((i + u * 0.15) * Math.PI * 2) / ribs + 0.22 * Math.sin(v * Math.PI), 0.3 + v * 2.51, 1.12),
      (u) => (u === 0 ? 0x8d6a53 : 0xb49168),
      9,
    );
  for (const t of [0.32, 1.6, 2.68])
    p.grid(
      low ? 12 : 20,
      2,
      (u, v) => globe(u * Math.PI * 2, t + v * 0.12, 1.15),
      () => 0x917359,
      9,
    );
  return p.geometry();
}
export function emberCore(r: number, low: boolean, tint: number) {
  const g = new T.IcosahedronGeometry(r, low ? 0 : 1),
    p = g.getAttribute('position');
  const rgb = new Float32Array(p.count * 3),
    uv = new Float32Array(p.count * 2);
  const deep = new T.Color(0xc54e23),
    hot = new T.Color(tint).lerp(new T.Color(0xffcf78), 0.54);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / r,
      y = p.getY(i) / r,
      z = p.getZ(i) / r;
    const k = T.MathUtils.clamp(
      0.56 + 0.27 * y + 0.13 * Math.sin(4 * x + 2 * z) - 0.09 * Math.cos(6 * z - y),
      0,
      1,
    );
    color
      .copy(deep)
      .lerp(hot, k)
      .multiplyScalar(0.82 + 0.33 * k)
      .toArray(rgb, i * 3);
    uv.set(surfaceUV(0, 0.5, 0.5), i * 2);
  }
  g.setAttribute('color', new T.BufferAttribute(rgb, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return g;
}

/** One spread of curled vellum, with a stitched cover, ruled script and a brass bookmark. */
export function fieldCodex() {
  const p = new Panels();
  const leaf = (u: number, t: number, lift = 0): P => {
    const x = u * 2 - 1,
      a = Math.abs(x);
    return [0.173 * x, 0.022 + 0.024 * a + 0.012 * Math.sin(Math.PI * a) + lift, 0.128 - 0.256 * t];
  };
  const sheet = (u0: number, u1: number, t0: number, t1: number, offset: number, hex: number, tile: number) =>
    p.grid(
      u1 - u0 > 0.3 ? 8 : 2,
      2,
      (u, t) => leaf(u0 + (u1 - u0) * u, t0 + (t1 - t0) * t, offset),
      () => hex,
      tile,
    );
  const parchment = 0xe6cca2,
    leather = 0x593a43,
    ink = 0x4c424e;
  p.grid(
    10,
    3,
    (u, t) => {
      const [x, y, z] = leaf(u, t, -0.025);
      return [x * 1.07, y, z * 1.075];
    },
    () => leather,
    10,
    true,
  );
  for (const side of [0, 1])
    p.grid(
      4,
      3,
      (u, t) => leaf((side + u) * 0.5, t),
      () => parchment,
      0,
    );
  for (const e of [0, 1]) {
    p.grid(
      10,
      2,
      (u, t) => leaf(u, e, -0.026 * t),
      () => 0xbba383,
      0,
      e === 1,
    );
    p.grid(
      2,
      4,
      (u, t) => leaf(e, t, -0.026 * u),
      () => 0xcab497,
      0,
      e === 1,
    );
  }
  sheet(0.475, 0.498, 0.025, 0.97, 0.001, 0xc6a577, 0);
  sheet(0.54, 0.59, 0.02, 1.03, 0.002, 0x823f49, 11);
  for (let i = 0; i < 5; i++) {
    const y = 0.21 + i * 0.13;
    sheet(0.09, i === 4 ? 0.31 : 0.402, y, y + 0.022, 0.0024, ink, 0);
  }
  sheet(0.635, 0.92, 0.19, 0.23, 0.002, 0x956c49, 0);
  sheet(0.665, 0.89, 0.69, 0.71, 0.002, ink, 0);
  sheet(0.665, 0.85, 0.76, 0.78, 0.002, ink, 0);
  for (const dir of [-1, 1])
    p.grid(
      2,
      4,
      (u, t) =>
        leaf(0.774 + (u - 0.5) * 0.2 * (dir < 0 ? t : 1 - t), 0.44 + dir * 0.15 * (dir < 0 ? 1 - t : t), 0.002),
      () => 0x6d8492,
      0,
    );
  return p.geometry();
}
