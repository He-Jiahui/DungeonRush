import { Vector3 } from 'three';
import type { VfxSignature } from '../data/sigForms';
import type { DropStage } from './signatureAtlas';
import { petalPoint } from './vfx/vendor/castingSurfaces';

type Point = [number, number, number];
const shaftJewel={y:.47,z:.79}, volleyJewel={y:.50,z:.87};
/** Local centre of the projectile ornament. Its geometry and its flight pose share this socket. */
export const projectileJewels:Partial<Record<VfxSignature['form'],typeof shaftJewel>>={
  dart:shaftJewel,bolt:shaftJewel,lance:shaftJewel,thrust:shaftJewel,volley:volleyJewel,
};
const TAU = Math.PI * 2;
// Stored on each vertex; a signature, its accents and its motes share one pooled draw.
export const SKIN = { pen: 0, silk: 1, petal: 2, crest: 3, facet: 4, mote: 5, cinder: 6 } as const;
const v3 = (x: number, y: number, z: number) => new Vector3(x, y, z);
const radial = (r: number, y: number, a: number) => v3(r * Math.sin(a), y, r * Math.cos(a));

/** Filled and cambered surfaces carry the ability at every LOD. Paths are used for
 * precise carriers and for forms whose real silhouette follows a free curve. */
export function signatureBody(s: VfxSignature, detail: boolean, drop: DropStage, paths: Point[][]) {
  const positions: number[] = [],
    faces: number[] = [],
    skin: number[] = [];
  const f = s.form,
    dir = s.variant === 2 ? 1 : -1;
  const radialForm = [
    'spin',
    'slam',
    'nova',
    'rally',
    'bloom',
    'seal',
    'trap',
    'field',
    'ward',
    'stance',
    'post',
    'call',
    'skyfall',
    'bind',
    'mend',
    'wash',
  ].includes(f);
  let serial = 0,
    copy = 0;
  const guides: Point[][] = [];
  const guide = (fn: (t: number) => Vector3) => {
    if (copy === 0) guides.push(Array.from({ length: 7 }, (_, i) => fn(i / 6).toArray() as Point));
  };
  const sheet = (
    rows: number,
    cols: number,
    kind: number,
    point: (t: number, v: number) => Vector3,
    seed = (++serial * 0.618034) % 1,
  ) => {
    const start = positions.length / 3;
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const t = i / rows,
          v = (2 * j) / cols - 1,
          p = point(t, v);
        // Basic-chain and authored variants are visible as one, two or three actual bodies.
        if (radialForm) {
          const inset = 1 - copy * 0.17;
          p.x *= inset;
          p.z *= inset;
          p.y += copy * 0.1;
        } else if (f !== 'arc' && f !== 'wave') p.x += (copy - (s.variant - 1) * 0.5) * 0.29;
        positions.push(p.x, p.y, p.z);
        skin.push(t, v, kind, seed);
        if (i && j) {
          const d = start + i * (cols + 1) + j,
            a = d - cols - 2;
          faces.push(a, d - 1, d, a, d, a + 1);
        }
      }
  };
  const curl = (
    r: number,
    y: number,
    start: number,
    span: number,
    breadth: number,
    lift: number,
    kind: number = SKIN.silk,
  ) => {
    sheet(detail ? 30 : 18, 3, kind, (t, v) => {
      const env = Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.55),
        a = start + span * t;
      const w = breadth * env * (0.66 + 0.34 * t),
        camber = (1 - v * v) * env;
      return radial(r - w * (1 - v) * 0.5, y + lift * (0.25 + 0.75 * t) * env + 0.11 * camber + 0.08 * v * env, a);
    });
  };
  const wheel = (radius: number, y: number, count: number, width: number, lift: number, sense = 1) => {
    for (let i = 0; i < count; i++) curl(radius, y, (i * TAU) / count, ((sense * TAU) / count) * 0.96, width, lift);
  };
  const jewel = (x: number, y: number, z: number, rx: number, ry: number, rz: number, sides = 6) => {
    sheet(4, sides, SKIN.facet, (t, v) => {
      const ring = Math.sin(t * Math.PI),
        a = v * Math.PI;
      return v3(x + rx * ring * Math.cos(a), y + (2 * t - 1) * ry, z + rz * ring * Math.sin(a));
    });
  };
  const beam = (path: Point[], width: number) => {
    if (path.length < 2) return;
    const points = path.map((p) => v3(...p)),
      lens = [0];
    for (let i = 1; i < points.length; i++) lens.push(lens[i - 1] + points[i].distanceTo(points[i - 1]));
    if (lens.at(-1)! < 0.001) return;
    let k = 1;
    sheet(Math.max(10, Math.min(36, path.length * 2)), 3, SKIN.silk, (t, v) => {
      const len = t * lens.at(-1)!;
      while (k < lens.length - 1 && lens[k] < len) k++;
      const a = points[k - 1],
        b = points[k],
        dir = b.clone().sub(a).normalize();
      const side = Math.abs(dir.y) > 0.88 ? v3(1, 0, 0) : v3(dir.z, 0, -dir.x).normalize();
      const back = dir.clone().cross(side).normalize();
      const env = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.5);
      return a
        .clone()
        .lerp(b, (len - lens[k - 1]) / Math.max(0.00001, lens[k] - lens[k - 1]))
        .addScaledVector(side, width * env * v)
        .addScaledVector(back, width * env * (0.48 - 0.72 * v * v));
    });
  };
  const plume = (x: number, z: number, y: number, height: number, r: number, count: number) => {
    for (let i = 0; i < count; i++)
      sheet(16, 3, SKIN.silk, (t, v) => {
        const env = Math.sin(Math.PI * t),
          a = (TAU * i) / count + t * 1.8,
          w = 0.55 * env * v;
        const p = radial(r * (0.45 + 0.55 * env) * (1 - 0.36 * t), y + t * height, a + w);
        p.x += x;
        p.z += z;
        return p;
      });
  };
  const motes = (n: number, at: (k: number) => Vector3) => {
    if (!detail || copy > 0) return;
    for (let k = 0; k < n; k++) sheet(1, 1, SKIN.mote, () => at(k), (k + 0.5) / n);
  };
  for (copy = 0; copy < s.variant; copy++)
    switch (f) {
      case 'bloom': {
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6;
          const blade = (u: number, v: number) => {
            const p = petalPoint(u, v, a, 0.85, 0.2, 1.0, 0.53);
            p.y = 0.11 + 1.5 * p.y + 0.21 * Math.sin(Math.PI * u);
            return p;
          };
          sheet(detail ? 17 : 9, detail ? 7 : 4, SKIN.petal, blade);
          guide((t) => blade(0.29 + 0.38 * t, 0));
        }
        wheel(0.32, 0.13, 3, 0.15, 0.18);
        motes(12, (k) => radial(k % 2 ? 0.77 : 0.46, k % 2 ? 0.46 : 0.63, (k * TAU) / 12));
        break;
      }
      case 'arc':
      case 'wave':
        curl(
          1 - copy * 0.19,
          f === 'wave' ? 0.21 : 0.38 + copy * 0.15,
          dir > 0 ? -1.36 : 1.36,
          dir * 2.72,
          0.4 - copy * 0.05,
          f === 'wave' ? 0.28 : 0.62,
        );
        break;
      case 'spin':
        wheel(1, 0.34, 3, 0.34, 0.42, dir);
        break;
      case 'trap': {
        // Inward-facing, forged jaws for snares; banked powder fins for a blastcask.
        const blast = s.tint === 'fire',
          jaws = blast ? 8 : 6;
        for (let i = 0; i < jaws; i++) {
          const a = (i * TAU) / jaws;
          curl(0.98, 0.09, a + 0.04, (TAU / jaws) * 0.71, 0.22, blast ? 0.3 : 0.18, blast ? SKIN.cinder : SKIN.silk);
          if (blast) {
            // The fuse burns out along the curve, then lifts into a tongue. Keep the cask itself in view.
            sheet(15, 5, SKIN.cinder, (t, v) => {
              const w = 0.12 * Math.pow(1 - t, 0.65),
                turn = a + 0.35 * t + 0.08 * Math.sin(4 * t);
              const p = radial(
                0.83 + 0.12 * t + w * v,
                0.12 + 0.7 * t + 0.12 * (1 - v * v) * Math.sin(t * Math.PI),
                turn,
              );
              return p;
            });
          } else {
            sheet(8, 4, SKIN.facet, (t, v) =>
              radial(0.92 - 0.31 * t, 0.1 + 0.48 * t + 0.065 * (1 - v * v), a + v * (1 - t) * 0.13),
            );
          }
          guide((t) => radial(0.94, 0.17 + 0.1 * t, a + 0.06 + 0.16 * t));
        }
        motes(8, (k) => radial(0.83, 0.45, (k * TAU) / 8));
        break;
      }
      case 'field':
      case 'seal': {
        wheel(0.98, 0.07, f === 'seal' ? 4 : 6, f === 'seal' ? 0.38 : 0.23, 0.12, dir);
        if (f === 'seal') jewel(0, 0.1, 0, 0.3, 0.12, 0.3, 4);
        else
          for (let i = 0; i < 4; i++) {
            const p = radial(0.62, 0.11, (i * TAU) / 4);
            jewel(p.x, p.y, p.z, 0.045, 0.13, 0.045, 4);
          }
        break;
      }
      case 'slam':
      case 'nova':
      case 'rally':
      case 'skyfall': {
        if (drop === 'fall') {
          plume(0, 0, 0.04, 1.88, 0.19, 3);
          jewel(0, 0.24, 0, 0.18, 0.24, 0.18);
          break;
        }
        const r = drop === 'marker' ? 0.52 : 1;
        for (let i = 0; i < 4; i++) curl(r, 0.04, (i * TAU) / 4, TAU / 4, 0.37, 0.2, SKIN.crest);
        if (f === 'slam')
          for (let i = 0; i < 5; i++) {
            const a = (i * TAU) / 5;
            beam(
              [
                [0, 0.05, 0],
                [0.36 * Math.sin(a + 0.17), 0.09, 0.36 * Math.cos(a + 0.17)],
                [0.81 * Math.sin(a), 0.04, 0.81 * Math.cos(a)],
              ],
              0.055,
            );
          }
        if (f === 'rally')
          for (let i = 0; i < 8; i++) {
            const p = radial(0.91, 0.19, (i * TAU) / 8);
            jewel(p.x, p.y, p.z, 0.05, 0.2, 0.05, 4);
          }
        if (drop === 'marker') jewel(0, 0.18, 0, 0.17, 0.16, 0.17, 4);
        motes(4, (k) => radial(r * 0.84, 0.15, (k * TAU) / 4));
        break;
      }
      case 'ward':
      case 'stance': {
        // A cutaway dome keeps the protected actor visible. Each pane has a curved face.
        const n = f === 'ward' ? 6 : 3;
        for (let i = 0; i < n; i++)
          sheet(8, 6, SKIN.facet, (t, v) => {
            const a = (i * TAU) / n + v * (f === 'ward' ? 0.45 : 0.34) * (1 - 0.22 * t),
              elevation = t * (f === 'ward' ? 1.33 : 0.96);
            return radial((f === 'ward' ? 0.83 : 0.71) * Math.cos(elevation), 0.08 + 1.12 * Math.sin(elevation), a);
          });
        wheel(f === 'ward' ? 0.84 : 0.78, 0.09, 3, 0.16, 0.14);
        break;
      }
      case 'bind':
      case 'mend':
      case 'wash':
      case 'post':
      case 'call': {
        const r = f === 'mend' || f === 'wash' ? 0.65 : f === 'call' ? 0.67 : 1;
        wheel(r, 0.1, f === 'bind' ? 3 : 4, 0.23, 0.25, dir);
        if (f === 'post' || f === 'call') plume(0, 0, 0.08, f === 'post' ? 0.91 : 1.22, 0.28, 3);
        if (f === 'mend') {
          beam(
            [
              [-0.3, 0.14, 0],
              [0.3, 0.14, 0],
            ],
            0.09,
          );
          beam(
            [
              [0, 0.14, -0.3],
              [0, 0.14, 0.3],
            ],
            0.09,
          );
        }
        break;
      }
      case 'rise':
        plume(0, 0, 0.04, 1.42, 0.37, 4);
        break;
      case 'wall':
        sheet(16, 4, SKIN.silk, (t, v) =>
          v3(Math.sin(t * 9) * 0.035, 0.05 + (v + 1) * 0.26 * (0.7 + 0.3 * Math.sin(t * Math.PI)), t),
        );
        break;
      case 'bolt':
      case 'dart':
      case 'thrust':
      case 'lance':
        beam(
          [
            [0, 0.45, 0],
            [0, 0.46, 0.9],
          ],
          f === 'bolt' ? 0.16 : f === 'thrust' ? 0.095 : 0.07,
        );
        jewel(0, shaftJewel.y, shaftJewel.z, f === 'bolt' ? 0.18 : 0.09, f === 'bolt' ? 0.18 : 0.09, 0.21);
        break;
      case 'volley':
        for (const i of [-1, 0, 1]) {
          beam(
            [
              [i * 0.07, 0.43, 0.06],
              [i * 0.34, 0.5, 0.87],
            ],
            0.045,
          );
          jewel(i * 0.34, volleyJewel.y, volleyJewel.z, 0.065, 0.065, 0.13, 4);
        }
        break;
      default: // A tether follows its actual links; marks, leaps and kicks keep their authored shapes.
        for (const path of paths) beam(path, f === 'brand' ? 0.086 : f === 'tether' ? 0.06 : 0.115);
    }
  return { positions, faces, skin, guides };
}
