/** Normalized world-space paths: x across, y up, z along the aim. Shared by every LOD. */
import * as THREE from 'three';
import type { VfxSignature } from '../data/sigForms';
import { signatureBody, SKIN } from './signatureSurfaces';
type P = [number, number, number];
type Path = P[];
const tau = 2 * Math.PI;
const curve = (n: number, fn: (t: number) => P): Path => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
const circle = (r = 1, y = 0, n = 32, span = tau, angle = 0): Path =>
  curve(n, (t) => [r * Math.sin(angle + span * t), y, r * Math.cos(angle + span * t)]);
const line = (...p: P[]): Path => p;
const plus = (y: number): Path[] => [line([-0.28, y, 0], [0.28, y, 0]), line([0, y, -0.28], [0, y, 0.28])];
const radial = (n: number, fn: (i: number) => Path): Path[] =>
  Array.from({ length: n }, (_, i) =>
    fn(i).map(([x, y, z]): P => [
      x * Math.cos((i * tau) / n) + z * Math.sin((i * tau) / n),
      y,
      z * Math.cos((i * tau) / n) - x * Math.sin((i * tau) / n),
    ]),
  );
const ringMarks = (n: number, r: number, h: number) => radial(n, () => line([0, 0, r], [0, h, r + 0.1]));
const crown = () => [circle(0.88, 0.04), circle(1, 0.04)];
/** Spec emblems are vector masters until MB-248 supplies the shared atlas. The pen lifts at '/'. */
const marks: Record<string, string> = {
  'bar-shield': '17 77 76 44 16 17/26 66',
  'split-wedge': '17 77 44 17/14 33 24 41 65',
  pennant: '18 11/17 77 55 74 14',
  'crossed-crescents': '18 35 62 81 66 43 18/11 34 67 88 65 32 11',
  'zig-step': '17 57 35 75 31/12 44',
  'kite-knife': '48 65 41 34 48/35 64',
  'half-sun': '15 25 36 56 65 75/14 74/27 36/48 47/67 56',
  'needle-ray': '14 47 74 44 14/44 81',
  prism: '48 76 71 21 26 48/26 56 71/56 48',
  merlon: '12 18 28 26 46 48 58 56 76 78 88 82 12',
  'gavel-head': '17 38 65 44 17/54 21',
  'lamp-arch': '12 16 37 58 76 72 12/34 46 54 32 34',
  'tally-five': '17 11/37 31/57 51/77 71/12 77',
  'vial-drop': '38 58 56 75 72 41 12 15 36 38',
  'smoke-curl': '21 53 65 47 26 35 45/56 68 78',
  'four-star': '48 54 84 53 41 34 14 35 48',
  'flame-nib': '41 16 38 36 68 75 41/41 55',
  'six-crystal': '48 41/17 72/12 77/26 16 17/66 77 76',
  candle: '22 62 66 26 22/47 38 49 58 47',
  'vow-knot': '44 27 16 23 44 67 76 63 44/44 31/44 51',
  'falling-notes': '38 76 72 61 62 72/38 34 23 24 34',
  'horned-link': '37 18 24 44 64 78 57/44 53 42 33 44',
  'banked-coal': '12 14 36 55 74 72 12/24 43 54',
  'kiln-mouth': '12 16 37 57 76 72 12/22 35 55 62 22',
  jaw: '17 24 35 44 55 64 77/17 31 51 77',
  'ring-sight': '26 47 66 75 63 42 23 15 26/44 45',
  barb: '11 77 56 63 77/34 33 43',
  'forked-bolt': '58 35 55 21 44 34 58/44 75 66',
  'three-drops': '27 16 25 36 27/67 56 65 76 67/44 33 42 53 44',
  'ground-bars': '48 44/24 64/32 52/41 51',
  'jaw-mask': '18 34 41 64 78 47 18/35 25/55 65',
  'drop-mask': '17 47 77 64 41 24 17/45 34 43 54 45',
  'fang-mask': '17 46 77 62 54 41 32 24 17',
  'hawk-head': '17 47 67 84 65 51 33 44 17/55 65',
  javelin: '11 66 58 88 86 66/12 32',
  'talon-hatchet': '11 67/47 68 85 62 64 47',
};
export function emblemPaths(emblem: string): Path[] {
  return (marks[emblem] ?? '')
    .split('/')
    .filter(Boolean)
    .map((part) => part.split(' ').map((v) => [(+v[0] - 4.5) / 4, 0, (+v[1] - 4.5) / 4]));
}
export type DropStage = 'whole' | 'marker' | 'fall' | 'landing';
export function formPaths(s: VfxSignature, detail: boolean, drop: DropStage = 'whole'): Path[] {
  const { form: f } = s;
  const foot = circle(1);
  let p: Path[];
  switch (f) {
    case 'arc':
      p = [curve(22, (t) => [Math.sin((t - 0.5) * 2.8), 0.38 + 0.38 * t, Math.cos((t - 0.5) * 2.8)])];
      break;
    case 'thrust':
      p = [line([0, 0.52, 0], [0, 0.52, 0.85], [-0.09, 0.52, 0.83], [0, 0.52, 1], [0.09, 0.52, 0.83], [0, 0.52, 0.85])];
      break;
    case 'slam':
      p = [
        line([0, 1.1, 0], [0, 0.02, 0]),
        foot,
        ...radial(5, () => line([0, 0, 0], [0.12, 0, 0.38], [-0.06, 0, 0.54], [0.11, 0, 0.9])),
      ];
      break;
    case 'spin':
      p = [circle(1, 0.44)];
      break;
    case 'lunge':
      p = [
        line([0, 0.22, 0], [0, 0.3, 0.9]),
        curve(12, (t) => [0.32 * Math.sin((t - 0.5) * 2.8), 0.3 + 0.14 * t, 0.78 + 0.2 * Math.cos((t - 0.5) * 2.8)]),
      ];
      break;
    case 'dart':
    case 'bolt': {
      const r = f === 'dart' ? 0.08 : 0.17;
      p = [
        line([0, 0.45, 0], [0, 0.45, 0.7]),
        curve(12, (t) => [r * Math.sin(t * tau), 0.45, 0.75 + r * 1.6 * Math.cos(t * tau)]),
        curve(12, (t) => [0, 0.45 + r * Math.sin(t * tau), 0.75 + r * 1.6 * Math.cos(t * tau)]),
      ];
      break;
    }
    case 'lance':
      p = [line([0, 0.45, 0], [0, 0.45, 1])];
      break;
    case 'volley':
      p = [-1, 0, 1].map((i) => line([i * 0.08, 0.45, 0.12], [i * 0.34, 0.48, 0.84], [i * 0.34 + 0.04, 0.47, 0.75]));
      break;
    case 'chain':
      p = [line([0, 0.45, 0], [0.25, 0.5, 0.33], [-0.21, 0.4, 0.69], [0.08, 0.55, 1])];
      break;
    case 'wave':
      p = [circle(1, 0.25, 20, 1.7, -0.85)];
      break;
    case 'nova':
      p = [foot];
      break;
    case 'seal':
      p = [foot, circle(0.75, 0, 4)];
      break;
    case 'field':
    case 'trap':
      p = radial(f === 'field' ? 12 : 8, () => circle(1, 0, 4, f === 'field' ? 0.32 : 0.55));
      if (f === 'trap')
        p.push(
          ...radial(4, () => line([-0.07, 0, 0.92], [0, 0.09, 0.8], [0.07, 0, 0.92], [0, 0.02, 1], [-0.07, 0, 0.92])),
        );
      break;
    case 'wall':
      p = [line([0, 0, 0], [0, 0.35, 0], [0, 0.35, 1], [0, 0, 1], [0, 0, 0])];
      break;
    case 'skyfall':
      p =
        drop === 'marker'
          ? [circle(0.52, 0, 8)]
          : drop === 'fall'
            ? [line([0, 1.9, 0], [0, 0.02, 0])]
            : drop === 'landing'
              ? [foot]
              : [foot, line([0, 1.9, 0], [0, 0.02, 0])];
      break;
    case 'post':
      p = [foot, line([-0.1, 0, 0], [-0.1, 0.85, 0], [0, 1, 0], [0.1, 0.85, 0], [0.1, 0, 0])];
      break;
    case 'brand':
      p = emblemPaths(s.emblem).map((q) => q.map(([x, , z]) => [x * 0.65, 0.8 + z * 0.65, 0]));
      break;
    case 'snap':
      p = [line([0, 0.65, 0], [0, 0.65, 1])];
      break;
    case 'bind':
      p = [foot, ...radial(3, () => line([-0.12, 0, 0.93], [-0.12, 0.15, 0.93], [0.12, 0.15, 0.93], [0.12, 0, 0.93]))];
      break;
    case 'kick':
      p = [
        line([-0.45, 0.5, 0], [0.45, 0.5, 0]),
        line([0.19, 0.96, 0], [-0.17, 0.47, 0], [0.08, 0.47, 0], [-0.2, 0.08, 0]),
      ];
      break;
    case 'taunt':
      p = radial(3, () => line([-0.26, 0, 0.84], [0, 0, 0.51], [0.26, 0, 0.84]));
      break;
    case 'tether':
      p = [
        curve(14, (t) => [0, 0.48 - 0.14 * Math.sin(t * Math.PI), t]),
        ...Array.from({ length: 3 }, (_, i) =>
          curve(8, (t) => [0.05 * Math.sin(t * tau), 0.42 + 0.05 * Math.cos(t * tau), 0.22 + i * 0.27]),
        ),
      ];
      break;
    case 'mend':
      p = [circle(0.62, 0.1, 28, 5.65, 0.32), ...plus(0.1)];
      break;
    case 'bloom':
      p = [
        circle(0.55),
        ...radial(6, () => curve(14, (t) => [0.17 * Math.sin(t * tau), 0.04, 0.62 + 0.34 * Math.cos(t * tau)])),
      ];
      break;
    case 'ward':
      p = [
        circle(0.74, 0.45, 8),
        ...radial(4, () =>
          curve(8, (t) => [0, 0.1 + 0.9 * Math.sin(t * Math.PI * 0.6), 0.72 * Math.cos(t * Math.PI * 0.6)]),
        ),
      ];
      break;
    case 'rally':
      p = [foot, ...ringMarks(12, 1, 0.24)];
      break;
    case 'wash':
      p = [circle(0.64, 0.08)];
      break;
    case 'rise':
      p = radial(4, () => line([0, 0, 0.22], [0, 1.4, 0.22]));
      break;
    case 'stance':
      p = [foot, curve(16, (t) => [0.42 * Math.sin(t * tau), 0.55 + 0.55 * Math.cos(t * tau), 0])];
      break;
    case 'step':
      p = [
        circle(0.55).map(([x, y, z]) => [x, y, z + 0.8]),
        line([-0.16, 0, 0], [-0.25, 0.65, 0], [0, 0.9, 0], [0.2, 0.6, 0], [0.13, 0, 0]),
      ];
      break;
    case 'roll':
      p = [line([-0.08, 0.04, 0], [-0.08, 0.08, 1]), line([0.06, 0.05, 0.16], [0.06, 0.06, 0.94])];
      break;
    case 'leap':
      p = [curve(22, (t) => [0, 0.72 * Math.sin(Math.PI * t), t]), circle(0.24).map(([x, y, z]) => [x, y, z + 1])];
      break;
    case 'call':
      p = [curve(24, (t) => [0.48 * Math.sin(t * tau), 0.55 + 0.55 * Math.cos(t * tau), 0])];
      break;
  }
  if (s.carrier) {
    if (s.carrier === 'cone') p.push(circle(0.8, 0, 12, 1.7, -0.85));
    if (s.carrier === 'line') p.push(line([0, 0, -0.9], [0, 0, 0]));
    if (s.carrier === 'spot') p.push(circle(0.42, 0, 4));
    if (s.carrier === 'ring') p.push(foot);
  }
  if (detail && s.loudness > 0 && (['seal', 'field', 'trap', 'post', 'rise'].includes(f) || s.flags.includes('ult')))
    p.push(
      ...emblemPaths(s.emblem).map((path) =>
        path.map(([x, , z]): P => [x * 0.42, f === 'rise' ? 1.42 : 0.04, z * 0.42]),
      ),
    );
  if (s.flags.includes('ult') && detail) p.push(...crown());
  if (detail && (s.flags.includes('pull') || s.flags.includes('push')))
    p.push(...radial(4, () => line([-0.09, 0, 0.82], [0, 0, s.flags.includes('pull') ? 0.67 : 0.97], [0.09, 0, 0.82])));
  return p;
}

/** Bake the shaped FX and the class pen into one draw. The pen engraves small accents on
 * the skin; only instruction marks and the spec emblem keep a complete stroke. */
export function signatureGeometry(s: VfxSignature, detail: boolean, drop: DropStage = 'whole') {
  const base = formPaths(s, false, drop);
  const extras = detail ? formPaths(s, true, drop).slice(base.length) : [];
  const { positions, faces: indices, skin, guides } = signatureBody(s, detail, drop, base);
  const centers = positions.slice(), ink: number[] = Array(positions.length / 3).fill(0);
  let pen = 0;
  const tube = (a: THREE.Vector3, b: THREE.Vector3, w: number, w2 = w, channel = pen) => {
    const d = b.clone().sub(a);
    if (d.lengthSq() < 1e-8) return;
    d.normalize();
    const side = new THREE.Vector3()
        .crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0))
        .normalize(),
      up = d.clone().cross(side);
    const start = positions.length / 3;
    for (const [v, r] of [
      [a, w],
      [b, w2],
    ] as const)
      for (const [u, k] of [
        [1, 0],
        [0, 0.8],
        [-1, 0],
        [0, -0.8],
      ]) {
        positions.push(
          v.x + r * (side.x * u + up.x * k),
          v.y + r * (side.y * u + up.y * k),
          v.z + r * (side.z * u + up.z * k),
        );
        skin.push(0, 0, SKIN.pen, 0);
        ink.push(channel);
        centers.push(v.x, v.y, v.z);
      }
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      indices.push(start + j, start + 4 + j, start + k, start + k, start + 4 + j, start + 4 + k);
    }
  };
  const primary = guides.length ? guides : base;
  const paths = [...primary, ...extras];
  const emblemStart = primary.length;
  for (let copy = 0; copy < s.variant; copy++)
    for (const [pathIndex, path] of paths.entries()) {
      pen = pathIndex >= emblemStart ? 1 : 0;
      const points = path.map((p) => new THREE.Vector3(...p));
      if (points.length < 2) continue;
      const lens = [0];
      for (let i = 1; i < points.length; i++) lens.push(lens[i - 1] + points[i].distanceTo(points[i - 1]));
      const len = lens.at(-1)!;
      if (!len) continue;
      const width = (detail ? 1 : 1.5) * (s.classKey === 'tank' ? 0.062 : s.classKey === 'dps' ? 0.019 : 0.029);
      let cursor = 1;
      const sample = (t: number) => {
        const l = Math.min(len, Math.max(0, t * len));
        while (cursor < lens.length - 1 && lens[cursor] < l) cursor++;
        while (cursor > 1 && lens[cursor - 1] > l) cursor--;
        return points[cursor - 1]
          .clone()
          .lerp(points[cursor], (l - lens[cursor - 1]) / Math.max(1e-7, lens[cursor] - lens[cursor - 1]));
      };
      const count = Math.max(1, Math.ceil(len / (s.classKey === 'healer' ? 0.49 : 0.13)));
      for (let i = 0; i < count; i++) {
        // Leave a short sample of the class pen, rather than tracing every petal and blade a second time.
        if (!guides.length && !pen && count > 3 && i % 11 > 2 && s.form !== 'kick' && s.form !== 'brand') continue;
        const a = sample(i / count),
          b = sample((i + 1) / count),
          d = b.clone().sub(a).normalize(),
          n = new THREE.Vector3(d.z, 0, -d.x);
        if (n.lengthSq() < 0.01) n.set(1, 0, 0);
        else n.normalize();
        const off = (copy - (s.variant - 1) / 2) * 0.17;
        a.addScaledVector(n, off);
        b.addScaledVector(n, off);
        const offset = (v: THREE.Vector3, k: number) => v.clone().addScaledVector(n, k);
        switch (s.classKey) {
          case 'tank':
            tube(a, b, width);
            if (i % 5 === 2)
              tube(a, offset(a, width * 0.3).add(new THREE.Vector3(0, 0.04, 0)), width * 0.55, width * 0.55, 1);
            break;
          case 'dps':
          case 'paladin':
            tube(offset(a, -0.045), offset(b, -0.045), width);
            tube(offset(a, 0.045), offset(b, 0.045), width * (s.classKey === 'dps' ? 1 : 0.6));
            if (s.classKey === 'paladin' && i % 4 === 0) tube(a, offset(a, 0.105), width * 0.6);
            break;
          case 'rogue':
            if (i % 5 !== 4) tube(a, a.clone().lerp(b, 0.72), width);
            if (i % 5 === 3) tube(offset(a, -0.065), offset(b, 0.065), width * 0.65);
            break;
          case 'mage':
            tube(a, b, width * (1.5 - i / count), width * (1.5 - (i + 1) / count));
            if (i === count - 1) {
              tube(offset(b, -0.07), offset(b, 0.07), width * 0.5);
              tube(b.clone().addScaledVector(d, -0.07), b.clone().addScaledVector(d, 0.07), width * 0.5);
            }
            break;
          case 'priest':
            tube(offset(a, 0.05 * Math.sin(i * 0.8)), offset(b, 0.05 * Math.sin((i + 1) * 0.8)), width);
            if (i === 0 || i === count - 1)
              tube(b, b.clone().add(new THREE.Vector3(0, 0.06, 0)), width * 1.5, 0.005, 1);
            break;
          case 'ashbinder': {
            const m = a.clone().lerp(b, 0.5);
            tube(a, offset(m, width * 1.6), width * 0.7);
            tube(offset(m, width * 1.6), b, width * 0.7);
            tube(a, offset(m, -width), width * 0.7);
            tube(offset(m, -width), b, width * 0.7);
            break;
          }
          case 'snarewright':
            tube(a, b, width);
            if (i % 4 === 0) {
              tube(offset(a, 0.065), b, width * 0.6);
              tube(offset(a, -0.065), b, width * 0.6);
            }
            break;
          case 'galecarver': {
            const m = offset(a.clone().lerp(b, 0.55), 0.045 * (i % 2 ? 1 : -1));
            tube(a, m, width);
            tube(m, b, width);
            if (i % 3 === 0) tube(m, offset(b, -0.09), width * 0.6);
            break;
          }
          case 'hollowmask':
            tube(offset(a, 0.025 * Math.sin(i)), offset(b, 0.025 * Math.sin(i + 1)), width);
            if (i % 3 === 1) tube(a, offset(b, 0.11), width, 0.004);
            break;
          case 'hawkreeve':
            tube(a, b, width);
            if (i % 3 === 0)
              for (let j = 1; j <= 3; j++) {
                const m = a.clone().lerp(b, j / 4);
                tube(m, offset(m, 0.085).addScaledVector(d, -0.06), width * 0.6, 0.004);
              }
            break;
          case 'healer':
            tube(a, b, width);
            break;
        }
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('strokeCenter', new THREE.Float32BufferAttribute(centers, 3));
  g.setAttribute('fxSkin', new THREE.Float32BufferAttribute(skin, 4));
  g.setAttribute('ink', new THREE.Float32BufferAttribute(ink, 1));
  g.setIndex(indices);
  g.computeBoundingSphere();
  return g;
}
