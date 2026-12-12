import * as T from 'three';

/** Material cells in character-paint.webp. Reserve a little space on each edge for mip filtering. */
export function surfaceUV(tile: number, u: number, v: number): [number, number] {
  return [
    ((tile % 4) + 0.03 + 0.94 * T.MathUtils.clamp(u, 0, 1)) / 4,
    (7 - Math.floor(tile / 4) + 0.03 + 0.94 * T.MathUtils.clamp(v, 0, 1)) / 8,
  ];
}
// These atlas cells contain diffuse illumination as well as material grain. Account for
// their linear-space midtones when laying down an intended dye instead of multiplying
// two already dark pigments together. Vertex colour is multiplied by the map before lighting.
export const dyeGain = (tile: number) => (tile === 11 ? 5.0 : tile === 10 ? 3.8 : tile === 9 ? 3.1 : 1);
export type Livery = 'guard' | 'trail' | 'scholar' | 'votary' | 'forge';
const dyes = {
  guard: [0x365980, 0x192e45, 0xc7b08b, 0xb5cfda],
  trail: [0x445a55, 0x233833, 0xc39d6e, 0x9ec6b1],
  scholar: [0x354e86, 0x1d2d53, 0xc9aa70, 0x9fd5db],
  votary: [0xc5b798, 0x574568, 0xceac71, 0xe4d9b4],
  forge: [0x753c34, 0x402624, 0xd29359, 0xb7a58c],
};
export type Point = [number, number];
interface Patch {
  points: Point[];
  color: number;
  tile: number;
  layer: number;
  box: number[];
}
function insignia(style: Livery, back: boolean, simple: boolean, dye: number): Patch[] {
  const [ground, lining, brass, enamel] = dyes[style],
    result: Patch[] = [];
  const cloth = new T.Color(ground).lerp(new T.Color(dye), style === 'votary' ? 0.08 : 0.2).getHex();
  const patch = (points: Point[], color: number, tile = 11, layer = 0) => {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const a = points[i],
        b = points[(i + 1) % points.length];
      area += a[0] * b[1] - a[1] * b[0];
    }
    if (area < 0) points.reverse();
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    result.push({
      points,
      color,
      tile,
      layer,
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    });
  };
  const diamond = (x: number, y: number, w: number, h: number, color: number, tile: number, layer: number) =>
    patch(
      [
        [x, y - h],
        [x + w, y],
        [x, y + h],
        [x - w, y],
      ],
      color,
      tile,
      layer,
    );
  if (simple) {
    // Keep the large identifying cuts on smaller devices; omit stacked lining,
    // concentric buckles and narrow needlework, which disappear at this scale.
    if (style === 'votary')
      for (const sign of [-1, 1]) {
        const p = (x: number, y: number): Point => [sign * x, y];
        patch([p(0.29, -0.04), p(0.74, -0.04), p(0.46, 0.85), p(0.28, 0.94), p(0.17, 0.84)], cloth);
      }
    else if (style === 'scholar') {
      patch(
        [
          [-0.82, -0.05],
          [0.82, -0.05],
          [0.49, 0.19],
          [0, 0.29],
          [-0.49, 0.19],
        ],
        lining,
      );
      patch(
        [
          [-0.43, 0.17],
          [0.43, 0.17],
          [0.28, 0.8],
          [0, 0.95],
          [-0.28, 0.8],
        ],
        cloth,
        11,
        1,
      );
      diamond(0, 0.45, 0.21, 0.11, brass, 9, 2);
    } else {
      patch(
        [
          [-0.94, -0.05],
          [-0.59, -0.05],
          [0.85, 0.67],
          [0.64, 0.72],
        ],
        style === 'forge' ? cloth : lining,
        10,
      );
      diamond(0.35, 0.62, 0.16, 0.065, brass, 9, 1);
    }
    return result;
  }
  if (style === 'votary') {
    // Split linen stole. Each fall has its own plum selvedge and brass weight.
    for (const s of [-1, 1]) {
      const p = (x: number, y: number): Point => [x * s, y];
      patch([p(0.28, -0.04), p(0.79, -0.06), p(0.5, 0.87), p(0.27, 0.96), p(0.13, 0.86)], lining);
      patch([p(0.36, -0.04), p(0.7, -0.04), p(0.45, 0.82), p(0.28, 0.89), p(0.19, 0.82)], cloth, 11, 1);
      patch([p(0.23, 0.7), p(0.46, 0.7), p(0.455, 0.725), p(0.228, 0.725)], brass, 9, 2);
    }
    diamond(0, 0.12, 0.18, 0.065, brass, 9, 2);
  } else if (style === 'scholar') {
    patch(
      [
        [-0.82, -0.04],
        [0.82, -0.04],
        [0.54, 0.22],
        [0, back ? 0.36 : 0.27],
        [-0.54, 0.22],
      ],
      lining,
    );
    patch(
      [
        [-0.68, -0.045],
        [0.68, -0.045],
        [0.49, 0.185],
        [0, back ? 0.305 : 0.225],
        [-0.49, 0.185],
      ],
      cloth,
      11,
      1,
    );
    patch(
      [
        [-0.48, 0.17],
        [0.48, 0.17],
        [0.355, 0.8],
        [0, 0.98],
        [-0.355, 0.8],
      ],
      brass,
      10,
      0,
    );
    patch(
      [
        [-0.42, 0.17],
        [0.42, 0.17],
        [0.29, 0.785],
        [0, 0.925],
        [-0.29, 0.785],
      ],
      cloth,
      11,
      1,
    );
    diamond(0, 0.45, 0.28, 0.13, brass, 9, 2);
    diamond(0, 0.45, 0.175, 0.085, lining, 11, 3);
    diamond(0, 0.45, 0.085, 0.043, enamel, 0, 4);
    diamond(0, 0.64, 0.052, 0.04, brass, 9, 2);
    diamond(0, 0.31, 0.045, 0.027, brass, 9, 2);
  } else {
    // A broad diagonal baldric with bound edges. Its buckle sits at the intersection with the waist belt.
    patch(
      [
        [-0.97, -0.05],
        [-0.57, -0.05],
        [0.88, 0.66],
        [0.63, 0.73],
      ],
      brass,
      10,
    );
    patch(
      [
        [-0.91, -0.05],
        [-0.63, -0.05],
        [0.83, 0.67],
        [0.68, 0.7],
      ],
      style === 'forge' ? cloth : lining,
      10,
      1,
    );
    patch(
      [
        [-1, 0.64],
        [1, 0.64],
        [1, 0.75],
        [-1, 0.75],
      ],
      lining,
      10,
    );
    patch(
      [
        [-1, 0.665],
        [1, 0.665],
        [1, 0.682],
        [-1, 0.682],
      ],
      brass,
      9,
      1,
    );
    diamond(0.33, 0.685, 0.2, 0.085, brass, 9, 2);
    diamond(0.33, 0.685, 0.114, 0.05, lining, 10, 3);
    if (style === 'forge') {
      patch(
        [
          [0.44, 0.0],
          [0.9, 0.02],
          [0.62, 0.28],
          [0.36, 0.32],
          [0.22, 0.22],
        ],
        lining,
        10,
        0,
      );
      diamond(0.56, 0.15, 0.12, 0.075, brass, 9, 2);
    }
  }
  return result;
}

// Coordinates on the projected garment and barycentric coordinates in one original face.
type ClipVertex = [number, number, number, number];
function clip(face: ClipVertex[], polygon: Point[]): ClipVertex[] {
  for (let i = 0; i < polygon.length && face.length; i++) {
    const a = polygon[i],
      b = polygon[(i + 1) % polygon.length],
      dx = b[0] - a[0],
      dy = b[1] - a[1];
    const distance = (v: ClipVertex) => dx * (v[1] - a[1]) - dy * (v[0] - a[0]);
    const out: ClipVertex[] = [];
    let prev = face[face.length - 1],
      dp = distance(prev);
    for (const cur of face) {
      const dc = distance(cur);
      if (dp >= 0 !== dc >= 0) {
        const t = dp / (dp - dc);
        out.push([
          prev[0] + (cur[0] - prev[0]) * t,
          prev[1] + (cur[1] - prev[1]) * t,
          prev[2] + (cur[2] - prev[2]) * t,
          prev[3] + (cur[3] - prev[3]) * t,
        ]);
      }
      if (dc >= 0) out.push(cur);
      prev = cur;
      dp = dc;
    }
    face = out;
  }
  return face;
}
export interface Cut {
  cx: number;
  shoulder: number;
  halfWidth: number;
  length: number;
  front: 1 | -1;
}
/** Clip the pattern to the actual skin triangles, including their source normals and joint weights.
 * A projected quad or a rigid chest decal would float off a bent waist or bridge the gap between legs. */
export function fitLivery(
  surfaces: readonly T.BufferGeometry[],
  cut: Cut,
  style: Livery,
  dye: number,
  simple: boolean,
  back = false,
) {
  const patches = insignia(style, back, simple, dye),
    pos: number[] = [],
    norm: number[] = [],
    uv: number[] = [],
    col: number[] = [],
    bones: number[] = [],
    weights: number[] = [],
    indices: number[] = [];
  const color = new T.Color(),
    n = new T.Vector3();
  const side = back ? -cut.front : cut.front;
  for (const geo of surfaces) {
    const p = geo.getAttribute('position'),
      normal = geo.getAttribute('normal'),
      j = geo.getAttribute('skinIndex'),
      w = geo.getAttribute('skinWeight'),
      ix = geo.index;
    for (let t = 0; t < (ix?.count ?? p.count); t += 3) {
      const v = [0, 1, 2].map((k) => (ix ? ix.getX(t + k) : t + k));
      // Restrict projected cloth to the torso and leg panels. Do not paint a hand or face in front of them.
      if (
        j &&
        v.some((i) => {
          const b = j.getX(i);
          return b === 4 || (b >= 5 && b <= 10) || b > 14;
        })
      )
        continue;
      if (v.reduce((sum, i) => sum + normal.getZ(i), 0) * side < 0.75) continue;
      const face = v.map((i, k): ClipVertex => [
        (p.getX(i) - cut.cx) / cut.halfWidth,
        (cut.shoulder - p.getY(i)) / cut.length,
        Number(k === 1),
        Number(k === 2),
      ]);
      const xs = face.map((f) => f[0]),
        ys = face.map((f) => f[1]),
        left = Math.min(...xs),
        right = Math.max(...xs),
        top = Math.min(...ys),
        bottom = Math.max(...ys);
      for (const patch of patches) {
        const [x0, y0, x1, y1] = patch.box;
        if (left > x1 || right < x0 || top > y1 || bottom < y0) continue;
        const poly = clip(face, patch.points);
        if (poly.length < 3) continue;
        const start = pos.length / 3;
        for (const [x, y, b, c] of poly) {
          const bary = [1 - b - c, b, c];
          n.set(0, 0, 0);
          let px = 0,
            py = 0,
            pz = 0;
          for (let k = 0; k < 3; k++) {
            const i = v[k],
              s = bary[k];
            px += s * p.getX(i);
            py += s * p.getY(i);
            pz += s * p.getZ(i);
            n.x += s * normal.getX(i);
            n.y += s * normal.getY(i);
            n.z += s * normal.getZ(i);
          }
          n.normalize();
          norm.push(n.x, n.y, n.z);
          pos.push(px, py, pz + side * (0.006 + patch.layer * 0.002) * cut.length);
          uv.push(...surfaceUV(patch.tile, 0.5 + x * 0.47, 1 - y));
          color
            .setHex(patch.color)
            .multiplyScalar(dyeGain(patch.tile) * (0.85 + 0.15 * (1 - Math.min(1, Math.abs(x)))));
          col.push(color.r, color.g, color.b);
          if (j && w) {
            const influences = new Map<number, number>();
            for (let k = 0; k < 3; k++)
              for (let s = 0; s < 4; s++) {
                const bone = j.getComponent(v[k], s),
                  a = w.getComponent(v[k], s) * bary[k];
                if (a > 0) influences.set(bone, (influences.get(bone) ?? 0) + a);
              }
            const best = [...influences].sort((a, b) => b[1] - a[1]).slice(0, 4),
              sum = best.reduce((a, b) => a + b[1], 0);
            for (let k = 0; k < 4; k++) {
              bones.push(best[k]?.[0] ?? 0);
              weights.push((best[k]?.[1] ?? 0) / (sum || 1));
            }
          }
        }
        for (let k = 1; k < poly.length - 1; k++) indices.push(start, start + k, start + k + 1);
      }
    }
  }
  if (!indices.length) return;
  const g = new T.BufferGeometry();
  g.userData.surfaceInlay = true;
  g.setIndex(indices);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  if (bones.length) {
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(bones, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
  }
  return g;
}
