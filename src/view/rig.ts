import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { VisualDef } from '../core/types';
import { scaleHex, mixHex } from './util';

export type Archetype = VisualDef['archetype'];

export interface BoneSpec {
  name: string;
  parent: number;
  /** bind position relative to the parent bone */
  local: THREE.Vector3;
}

/** shared, immutable per-VisualDef geometry + skeleton description; instantiated once per actor */
export interface RigTemplate {
  key: string;
  archetype: Archetype;
  bones: BoneSpec[];
  inverses: THREE.Matrix4[];
  body: THREE.BufferGeometry;
  glow: THREE.BufferGeometry | null;
  /** top of the model at scale 1 */
  height: number;
  /** where impacts / auras centre, metres above ground at scale 1 */
  chestY: number;
  /** bone indices for effect sockets */
  handR: number;
  handL: number;
  head: number;
  /** stride per step at scale 1 (gait phase advances by distance / stride) */
  stride: number;
}

/** humanoid / golem bone layout (shared by both animators) */
export const HB = { root: 0, hips: 1, spine: 2, chest: 3, head: 4, shR: 5, elR: 6, haR: 7, shL: 8, elL: 9, haL: 10, thR: 11, knR: 12, thL: 13, knL: 14, cape: 15 } as const;
export const BB = { root: 0, hind: 1, front: 2, neck: 3, head: 4, jaw: 5, flU: 6, flL: 7, frU: 8, frL: 9, blU: 10, blL: 11, brU: 12, brL: 13, tail0: 14, tail1: 15, tail2: 16 } as const;
export const FB = { root: 0, core: 1, eye: 2, orb0: 3, tent0: 6, crown: 12 } as const;
export const SB = { root: 0, body0: 1, bodyN: 7, neck0: 8, neck1: 9, head: 10, jaw: 11 } as const;
export const SWARM_MEMBERS = 5;

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

class Builder {
  readonly bones: BoneSpec[] = [];
  readonly world: THREE.Vector3[] = [];
  private readonly bodyParts: THREE.BufferGeometry[] = [];
  private readonly glowParts: THREE.BufferGeometry[] = [];

  bone(name: string, parent: number, x: number, y: number, z: number): number {
    const local = new THREE.Vector3(x, y, z);
    this.bones.push({ name, parent, local });
    this.world.push(parent >= 0 ? this.world[parent].clone().add(local) : local.clone());
    return this.bones.length - 1;
  }

  /** add a primitive at (bone bind position + offset), rotated and scaled, tinted by hex (×glow intensity when glow) */
  part(geo: THREE.BufferGeometry, bone: number, hex: number, o: [number, number, number], r: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1], glow = 0): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.deleteAttribute('uv');
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const w = this.world[bone];
    _m.compose(_v.set(w.x + o[0], w.y + o[1], w.z + o[2]), _q.setFromEuler(_e.set(r[0], r[1], r[2])), _s.set(s[0], s[1], s[2]));
    g.applyMatrix4(_m);
    const n = g.getAttribute('position').count;
    const colors = new Float32Array(n * 3);
    _c.setHex(hex);
    const k = glow > 0 ? glow : 1;
    for (let i = 0; i < n; i++) {
      colors[i * 3] = _c.r * k;
      colors[i * 3 + 1] = _c.g * k;
      colors[i * 3 + 2] = _c.b * k;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const si = new Uint16Array(n * 4);
    const sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      si[i * 4] = bone;
      sw[i * 4] = 1;
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    (glow > 0 ? this.glowParts : this.bodyParts).push(g);
  }

  build(key: string, archetype: Archetype, meta: Omit<RigTemplate, 'key' | 'archetype' | 'bones' | 'inverses' | 'body' | 'glow'>): RigTemplate {
    const body = mergeGeometries(this.bodyParts, false);
    const glow = this.glowParts.length ? mergeGeometries(this.glowParts, false) : null;
    for (const g of this.bodyParts) g.dispose();
    for (const g of this.glowParts) g.dispose();
    if (!body) throw new Error('rig ' + key + ' produced no geometry');
    body.computeBoundingSphere();
    const inverses = this.world.map((w) => new THREE.Matrix4().makeTranslation(-w.x, -w.y, -w.z));
    return { key, archetype, bones: this.bones, inverses, body, glow, ...meta };
  }
}

const box = (x: number, y: number, z: number): THREE.BufferGeometry => new THREE.BoxGeometry(x, y, z);
const cyl = (rt: number, rb: number, h: number, seg = 7): THREE.BufferGeometry => new THREE.CylinderGeometry(rt, rb, h, seg);
const cone = (r: number, h: number, seg = 6): THREE.BufferGeometry => new THREE.ConeGeometry(r, h, seg);
const ball = (r: number, detail = 1): THREE.BufferGeometry => new THREE.IcosahedronGeometry(r, detail);
const oct = (r: number): THREE.BufferGeometry => new THREE.OctahedronGeometry(r, 0);

interface Palette { p: number; s: number; g: number; dark: number; light: number; metal: number; glowK: number }
function palette(v: VisualDef): Palette {
  const g = v.glow ?? mixHex(v.secondary, 0xffffff, 0.35);
  return { p: v.primary, s: v.secondary, g, dark: scaleHex(v.primary, 0.42), light: mixHex(v.primary, 0xffffff, 0.3), metal: mixHex(v.secondary, 0x9aa0a8, 0.55), glowK: 2.6 };
}

const BUILD = {
  slim: { sh: 0.2, chestW: 0.36, chestD: 0.22, hipW: 0.29, limb: 0.06, leg: 0.88, torso: 0.54, headR: 0.125, mul: 1 },
  medium: { sh: 0.23, chestW: 0.44, chestD: 0.27, hipW: 0.33, limb: 0.074, leg: 0.86, torso: 0.56, headR: 0.13, mul: 1 },
  heavy: { sh: 0.28, chestW: 0.56, chestD: 0.34, hipW: 0.38, limb: 0.094, leg: 0.82, torso: 0.58, headR: 0.14, mul: 1.04 },
  huge: { sh: 0.34, chestW: 0.68, chestD: 0.42, hipW: 0.46, limb: 0.118, leg: 0.86, torso: 0.64, headR: 0.15, mul: 1.16 },
};

function humanoidBones(b: Builder, leg: number, torso: number, sh: number, hipW: number, upper: number, fore: number, chestD: number): void {
  b.bone('root', -1, 0, 0, 0);
  b.bone('hips', HB.root, 0, leg, 0);
  b.bone('spine', HB.hips, 0, 0.1, 0);
  b.bone('chest', HB.spine, 0, torso * 0.5, 0);
  b.bone('head', HB.chest, 0, torso * 0.5 + 0.03, 0);
  b.bone('shR', HB.chest, -sh, torso * 0.42, 0);
  b.bone('elR', HB.shR, 0, -upper, 0);
  b.bone('haR', HB.elR, 0, -fore, 0);
  b.bone('shL', HB.chest, sh, torso * 0.42, 0);
  b.bone('elL', HB.shL, 0, -upper, 0);
  b.bone('haL', HB.elL, 0, -fore, 0);
  b.bone('thR', HB.hips, -hipW * 0.3, -0.03, 0);
  b.bone('knR', HB.thR, 0, -leg * 0.5, 0);
  b.bone('thL', HB.hips, hipW * 0.3, -0.03, 0);
  b.bone('knL', HB.thL, 0, -leg * 0.5, 0);
  b.bone('cape', HB.chest, 0, torso * 0.42, -chestD * 0.55);
}

function addWeapon(b: Builder, v: VisualDef, c: Palette, scale: number): void {
  const w = v.weapon ?? 'none';
  const hR = HB.haR;
  const hL = HB.haL;
  const blade = mixHex(c.metal, 0xffffff, 0.35);
  const sword = (bone: number, len: number, width: number): void => {
    b.part(cyl(0.025, 0.025, 0.2, 5), bone, c.dark, [0, -0.02, 0.02], [Math.PI / 2, 0, 0]);
    b.part(box(0.24 * scale, 0.04, 0.05), bone, c.s, [0, -0.02, 0.12]);
    b.part(box(width, 0.025, len), bone, blade, [0, -0.02, 0.14 + len / 2]);
    b.part(box(width * 0.35, 0.03, len * 0.9), bone, c.g, [0, -0.02, 0.14 + len * 0.47], [0, 0, 0], [1, 1, 1], c.glowK * 0.55);
  };
  const shield = (): void => {
    b.part(cyl(0.36, 0.36, 0.06, 8), HB.elL, c.s, [0.06, -0.15, 0.13], [Math.PI / 2, 0, 0]);
    b.part(cyl(0.29, 0.29, 0.07, 8), HB.elL, c.metal, [0.06, -0.15, 0.15], [Math.PI / 2, 0, 0]);
    b.part(ball(0.07, 0), HB.elL, c.g, [0.06, -0.15, 0.2], [0, 0, 0], [1, 1, 1], c.glowK);
  };
  switch (w) {
    case 'sword':
      sword(hR, 0.82, 0.075);
      break;
    case 'greatsword':
      sword(hR, 1.3, 0.13);
      break;
    case 'axe':
      b.part(cyl(0.03, 0.03, 0.95, 5), hR, c.dark, [0, -0.02, 0.35], [Math.PI / 2, 0, 0]);
      b.part(box(0.05, 0.34, 0.3), hR, blade, [0, 0.12, 0.72]);
      b.part(box(0.06, 0.05, 0.26), hR, c.g, [0, 0.27, 0.72], [0, 0, 0], [1, 1, 1], c.glowK * 0.6);
      break;
    case 'hammer':
      b.part(cyl(0.035, 0.035, 1.0, 5), hR, c.dark, [0, -0.02, 0.38], [Math.PI / 2, 0, 0]);
      b.part(box(0.36, 0.24, 0.24), hR, c.metal, [0, -0.02, 0.86]);
      b.part(box(0.38, 0.06, 0.06), hR, c.g, [0, -0.02, 0.86], [0, 0, 0], [1, 1, 1], c.glowK * 0.7);
      break;
    case 'staff':
      b.part(cyl(0.03, 0.035, 1.8, 6), hR, c.dark, [0, 0.25, 0.05]);
      b.part(cone(0.09, 0.22, 5), hR, c.s, [0, 1.12, 0.05], [Math.PI, 0, 0]);
      b.part(oct(0.12), hR, c.g, [0, 1.3, 0.05], [0, 0, 0], [1, 1.4, 1], c.glowK * 1.2);
      break;
    case 'bow':
      b.part(new THREE.TorusGeometry(0.55, 0.028, 4, 10, Math.PI), hL, c.s, [0, -0.02, 0.06], [0, Math.PI / 2, Math.PI / 2]);
      b.part(box(0.012, 1.08, 0.012), hL, c.g, [0, -0.02, 0.06], [0, 0, 0], [1, 1, 1], c.glowK * 0.5);
      break;
    case 'daggers':
      for (const bone of [hR, hL]) {
        b.part(box(0.05, 0.03, 0.12), bone, c.dark, [0, -0.02, 0.05]);
        b.part(box(0.05, 0.02, 0.42), bone, blade, [0, -0.02, 0.32]);
        b.part(box(0.018, 0.024, 0.38), bone, c.g, [0, -0.02, 0.32], [0, 0, 0], [1, 1, 1], c.glowK * 0.6);
      }
      break;
    case 'shield_sword':
      shield();
      sword(hR, 0.75, 0.07);
      break;
    case 'shield_mace':
      shield();
      b.part(cyl(0.03, 0.03, 0.6, 5), hR, c.dark, [0, -0.02, 0.22], [Math.PI / 2, 0, 0]);
      b.part(new THREE.DodecahedronGeometry(0.14, 0), hR, c.metal, [0, -0.02, 0.55]);
      b.part(box(0.04, 0.32, 0.04), hR, c.g, [0, -0.02, 0.55], [0, 0, 0], [1, 1, 1], c.glowK * 0.6);
      break;
    case 'claws':
      for (const [bone, sx] of [[hR, -1], [hL, 1]] as const) {
        for (let k = -1; k <= 1; k++) b.part(cone(0.025, 0.34, 4), bone, c.g, [k * 0.04, -0.05, 0.18], [Math.PI / 2, 0, sx * 0.1 * k], [1, 1, 1], c.glowK * 0.8);
      }
      break;
    case 'orb':
      b.part(ball(0.13, 1), hL, c.g, [0, 0.12, 0.22], [0, 0, 0], [1, 1, 1], c.glowK * 1.3);
      b.part(new THREE.TorusGeometry(0.19, 0.012, 3, 14), hL, c.s, [0, 0.12, 0.22], [Math.PI / 2, 0, 0]);
      break;
    default:
      break;
  }
}

function addHeadgear(b: Builder, v: VisualDef, c: Palette, headR: number, skin: number): void {
  const hg = v.headgear ?? 'none';
  const H = HB.head;
  const hy = headR * 1.15;
  const eyes = (z: number, y: number, color: number, k: number): void => {
    b.part(box(0.045, 0.025, 0.02), H, color, [-headR * 0.38, hy + y, z], [0, 0, 0], [1, 1, 1], k);
    b.part(box(0.045, 0.025, 0.02), H, color, [headR * 0.38, hy + y, z], [0, 0, 0], [1, 1, 1], k);
  };
  switch (hg) {
    case 'helm':
      b.part(cyl(headR * 1.08, headR * 1.14, headR * 1.9, 8), H, c.metal, [0, hy, 0]);
      b.part(ball(headR * 1.08, 1), H, c.metal, [0, hy + headR * 0.9, 0], [0, 0, 0], [1, 0.6, 1]);
      b.part(box(headR * 1.5, 0.035, 0.03), H, c.g, [0, hy + 0.02, headR * 1.12], [0, 0, 0], [1, 1, 1], c.glowK);
      b.part(box(0.05, headR * 0.9, headR * 1.6), H, c.s, [0, hy + headR * 1.25, -0.02]);
      break;
    case 'hood':
      b.part(cone(headR * 1.75, headR * 3.2, 7), H, c.s, [0, hy + headR * 0.6, -headR * 0.15], [-0.18, 0, 0]);
      b.part(ball(headR * 0.95, 1), H, 0x0b0a10, [0, hy, headR * 0.12]);
      eyes(headR * 0.95, 0.0, c.g, c.glowK * 1.2);
      b.part(cyl(headR * 2.2, headR * 2.8, headR * 1.0, 8), H, c.s, [0, headR * 0.15, -0.02]);
      break;
    case 'horns':
      b.part(ball(headR, 1), H, skin, [0, hy, 0]);
      eyes(headR * 0.9, 0.02, c.g, c.glowK);
      for (const sx of [-1, 1]) {
        b.part(cone(headR * 0.32, headR * 2.4, 5), H, c.light, [sx * headR * 0.95, hy + headR * 0.95, -0.02], [0.35, 0, -sx * 0.75]);
      }
      break;
    case 'crown':
      b.part(ball(headR, 1), H, skin, [0, hy, 0]);
      eyes(headR * 0.9, 0.02, c.g, c.glowK);
      b.part(cyl(headR * 1.05, headR * 1.0, headR * 0.45, 10), H, c.s, [0, hy + headR * 0.75, 0]);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        b.part(cone(headR * 0.18, headR * 0.6, 4), H, c.g, [Math.sin(a) * headR, hy + headR * 1.2, Math.cos(a) * headR], [0, 0, 0], [1, 1, 1], c.glowK * 0.9);
      }
      break;
    case 'mask':
      b.part(ball(headR, 1), H, c.dark, [0, hy, 0]);
      b.part(box(headR * 1.6, headR * 1.8, 0.05), H, c.light, [0, hy, headR * 0.92]);
      eyes(headR * 1.0, 0.03, c.g, c.glowK * 1.3);
      break;
    default:
      b.part(ball(headR, 1), H, skin, [0, hy, 0]);
      b.part(ball(headR * 1.04, 1), H, scaleHex(c.s, 0.5), [0, hy + headR * 0.3, -headR * 0.15], [0, 0, 0], [1, 0.75, 1]);
      eyes(headR * 0.92, 0.02, 0x1a1418, 1);
  }
}

function addExtras(b: Builder, v: VisualDef, c: Palette, d: { chestW: number; chestD: number; torso: number; headR: number; leg: number }): void {
  const ex = v.extras ?? [];
  if (ex.includes('cape')) {
    b.part(box(d.chestW * 0.95, d.leg * 0.95, 0.03), HB.cape, c.s, [0, -d.leg * 0.47, -0.02], [0.06, 0, 0]);
    b.part(box(d.chestW * 0.95, 0.06, 0.035), HB.cape, c.g, [0, -d.leg * 0.93, -0.02], [0.06, 0, 0], [1, 1, 1], c.glowK * 0.5);
  }
  if (ex.includes('halo')) b.part(new THREE.TorusGeometry(d.headR * 1.5, 0.02, 4, 18), HB.head, c.g, [0, d.headR * 3.0, -0.05], [Math.PI / 2 - 0.25, 0, 0], [1, 1, 1], c.glowK * 1.2);
  if (ex.includes('frost') || ex.includes('crystals')) {
    const col = ex.includes('frost') ? 0xbfefff : c.g;
    for (const [x, y, z, rz] of [[-0.12, 0.1, -0.2, 0.4], [0.1, 0.2, -0.22, -0.3], [0, 0.32, -0.18, 0.1], [-0.25, 0.35, 0, 0.8], [0.25, 0.35, 0, -0.8]]) {
      b.part(oct(0.09), HB.chest, col, [x * d.chestW * 2.2, y, z * d.chestD * 4], [0, 0, rz], [0.6, 1.8, 0.6], c.glowK * 0.8);
    }
  }
  if (ex.includes('tendrils')) {
    for (const x of [-0.12, 0, 0.12]) b.part(cone(0.05, d.leg * 0.8, 5), HB.spine, c.s, [x * d.chestW * 4, -d.leg * 0.3, -d.chestD * 0.55], [Math.PI - 0.25, 0, x], [1, 1, 1]);
  }
}

function buildHumanoid(key: string, v: VisualDef): RigTemplate {
  const P = BUILD[v.build ?? 'medium'];
  const m = P.mul;
  const leg = P.leg * m;
  const torso = P.torso * m;
  const upper = 0.3 * m;
  const fore = 0.28 * m;
  const c = palette(v);
  const b = new Builder();
  humanoidBones(b, leg, torso, P.sh * m, P.hipW * m, upper, fore, P.chestD * m);
  const L = P.limb * m;
  const skin = mixHex(c.p, 0xc8a18a, 0.55);
  // torso
  b.part(box(P.hipW * m, 0.2, P.chestD * 0.95 * m), HB.hips, c.s, [0, 0.02, 0]);
  b.part(cyl(P.chestW * 0.36 * m, P.hipW * 0.5 * m, 0.22, 7), HB.spine, c.dark, [0, 0.06, 0], [0, 0, 0], [1, 1, P.chestD / P.chestW * 1.6]);
  b.part(cyl(P.chestW * 0.58 * m, P.chestW * 0.42 * m, torso * 0.62, 7), HB.chest, c.p, [0, torso * 0.12, 0], [0, Math.PI / 7, 0], [1, 1, (P.chestD / P.chestW) * 1.55]);
  b.part(box(P.chestW * 0.5 * m, torso * 0.3, 0.05), HB.chest, c.s, [0, torso * 0.12, P.chestD * 0.5 * m]);
  b.part(box(P.hipW * 1.05 * m, 0.06, P.chestD * m), HB.hips, c.metal, [0, 0.12, 0]);
  b.part(cyl(0.05 * m, 0.06 * m, 0.1, 6), HB.head, skin, [0, 0.0, 0]);
  addHeadgear(b, v, c, P.headR * m, skin);
  // arms
  for (const [sh, el, ha, sx] of [[HB.shR, HB.elR, HB.haR, -1], [HB.shL, HB.elL, HB.haL, 1]] as const) {
    b.part(ball(L * 1.35, 0), sh, c.p, [0, 0, 0]);
    b.part(cyl(L, L * 0.9, upper, 6), sh, c.p, [0, -upper / 2, 0]);
    b.part(cyl(L * 0.95, L * 0.8, fore, 6), el, c.s, [0, -fore / 2, 0]);
    b.part(box(L * 1.7, L * 1.5, L * 1.7), ha, skin, [0, -0.02, 0.02]);
    if (v.build === 'heavy' || v.build === 'huge' || (v.extras ?? []).includes('pauldrons')) {
      b.part(ball(L * 2.3, 1), sh, c.metal, [sx * L * 0.4, L * 0.6, 0], [0, 0, 0], [1.1, 0.7, 1.1]);
      b.part(box(L * 2.6, 0.03, L * 2.2), sh, c.g, [sx * L * 0.4, L * 0.25, 0], [0, 0, sx * 0.2], [1, 1, 1], c.glowK * 0.4);
    }
  }
  // legs
  for (const [th, kn] of [[HB.thR, HB.knR], [HB.thL, HB.knL]] as const) {
    b.part(cyl(L * 1.25, L * 1.05, leg * 0.5, 6), th, c.dark, [0, -leg * 0.25, 0]);
    b.part(cyl(L * 1.05, L * 0.9, leg * 0.46, 6), kn, c.p, [0, -leg * 0.23, 0]);
    b.part(box(L * 2.0, 0.09, L * 3.2), kn, c.s, [0, -leg * 0.46 - 0.01, L * 0.8]);
  }
  addWeapon(b, v, c, m);
  addExtras(b, v, c, { chestW: P.chestW * m, chestD: P.chestD * m, torso, headR: P.headR * m, leg });
  const height = leg + 0.1 + torso + 0.03 + P.headR * m * 2.4;
  return b.build(key, 'humanoid', { height, chestY: leg + 0.1 + torso * 0.6, handR: HB.haR, handL: HB.haL, head: HB.head, stride: leg * 0.95 });
}

function buildGolem(key: string, v: VisualDef): RigTemplate {
  const c = palette(v);
  const k = v.build === 'slim' ? 0.85 : v.build === 'huge' ? 1.2 : 1;
  const leg = 0.62 * k;
  const torso = 0.82 * k;
  const sh = 0.52 * k;
  const upper = 0.46 * k;
  const fore = 0.44 * k;
  const b = new Builder();
  humanoidBones(b, leg, torso, sh, 0.5 * k, upper, fore, 0.5 * k);
  b.bones[HB.head].local.set(0, torso * 0.32, 0.16 * k);
  b.world[HB.head].copy(b.world[HB.chest]).add(b.bones[HB.head].local);
  const rock = c.p;
  b.part(box(0.6 * k, 0.32 * k, 0.42 * k), HB.hips, c.dark, [0, 0.02, 0]);
  b.part(new THREE.DodecahedronGeometry(0.42 * k, 0), HB.spine, rock, [0, 0.12, 0], [0, 0.3, 0], [1.1, 0.8, 0.9]);
  b.part(new THREE.DodecahedronGeometry(0.62 * k, 0), HB.chest, rock, [0, torso * 0.1, -0.04], [0.2, 0.5, 0], [1.25, 0.95, 0.85]);
  b.part(ball(0.17 * k, 1), HB.chest, c.g, [0, torso * 0.12, 0.42 * k], [0, 0, 0], [1, 1, 0.6], c.glowK * 1.4);
  for (const [x, y, rz] of [[-0.25, 0.25, 0.5], [0.22, -0.05, -0.4], [0.05, 0.42, 0.1]]) {
    b.part(box(0.04, 0.32 * k, 0.03), HB.chest, c.g, [x * k, torso * 0.1 + y * k, 0.48 * k], [0, 0, rz], [1, 1, 1], c.glowK);
  }
  b.part(box(0.3 * k, 0.24 * k, 0.28 * k), HB.head, c.dark, [0, 0.1 * k, 0.02]);
  b.part(box(0.2 * k, 0.04, 0.03), HB.head, c.g, [0, 0.12 * k, 0.16 * k], [0, 0, 0], [1, 1, 1], c.glowK * 1.4);
  for (const [sh0, el, ha] of [[HB.shR, HB.elR, HB.haR], [HB.shL, HB.elL, HB.haL]] as const) {
    b.part(new THREE.DodecahedronGeometry(0.3 * k, 0), sh0, c.s, [0, 0.05, 0]);
    b.part(cyl(0.17 * k, 0.15 * k, upper, 6), sh0, rock, [0, -upper / 2, 0]);
    b.part(cyl(0.2 * k, 0.17 * k, fore, 6), el, rock, [0, -fore / 2, 0]);
    b.part(new THREE.DodecahedronGeometry(0.26 * k, 0), ha, c.s, [0, -0.1 * k, 0.02], [0.3, 0.2, 0], [1, 1.1, 1]);
  }
  for (const [th, kn] of [[HB.thR, HB.knR], [HB.thL, HB.knL]] as const) {
    b.part(cyl(0.18 * k, 0.16 * k, leg * 0.5, 6), th, c.dark, [0, -leg * 0.25, 0]);
    b.part(cyl(0.17 * k, 0.2 * k, leg * 0.5, 6), kn, rock, [0, -leg * 0.24, 0]);
    b.part(box(0.36 * k, 0.12, 0.42 * k), kn, c.s, [0, -leg * 0.46, 0.06]);
  }
  addExtras(b, v, c, { chestW: 1.0 * k, chestD: 0.5 * k, torso, headR: 0.2 * k, leg });
  const height = leg + 0.1 + torso + 0.4 * k;
  return b.build(key, 'golem', { height, chestY: leg + 0.1 + torso * 0.5, handR: HB.haR, handL: HB.haL, head: HB.head, stride: leg * 1.1 });
}

function buildBeast(key: string, v: VisualDef): RigTemplate {
  const c = palette(v);
  const k = v.build === 'slim' ? 0.85 : v.build === 'heavy' ? 1.15 : v.build === 'huge' ? 1.35 : 1;
  const legLen = 0.62 * k;
  const h = legLen + 0.12 * k;
  const L = 1.2 * k;
  const w = 0.17 * k;
  const b = new Builder();
  b.bone('root', -1, 0, 0, 0);
  b.bone('hind', BB.root, 0, h, -0.35 * L);
  b.bone('front', BB.hind, 0, 0.05 * k, 0.7 * L);
  b.bone('neck', BB.front, 0, 0.12 * k, 0.22 * L);
  b.bone('head', BB.neck, 0, 0.1 * k, 0.16 * L);
  b.bone('jaw', BB.head, 0, -0.07 * k, 0.06 * k);
  b.bone('flU', BB.front, -w, -0.08 * k, 0.06 * k);
  b.bone('flL', BB.flU, 0, -legLen * 0.5, 0);
  b.bone('frU', BB.front, w, -0.08 * k, 0.06 * k);
  b.bone('frL', BB.frU, 0, -legLen * 0.5, 0);
  b.bone('blU', BB.hind, -w, -0.06 * k, -0.05 * k);
  b.bone('blL', BB.blU, 0, -legLen * 0.5, 0);
  b.bone('brU', BB.hind, w, -0.06 * k, -0.05 * k);
  b.bone('brL', BB.brU, 0, -legLen * 0.5, 0);
  b.bone('tail0', BB.hind, 0, 0.06 * k, -0.28 * L);
  b.bone('tail1', BB.tail0, 0, 0, -0.24 * L);
  b.bone('tail2', BB.tail1, 0, 0, -0.22 * L);
  b.part(box(0.4 * k, 0.36 * k, 0.6 * L), BB.hind, c.p, [0, 0, 0.02]);
  b.part(box(0.48 * k, 0.46 * k, 0.5 * L), BB.front, c.p, [0, 0.02, 0]);
  for (let i = 0; i < 5; i++) b.part(cone(0.06 * k, 0.24 * k, 4), i < 3 ? BB.front : BB.hind, c.s, [0, 0.27 * k, (i < 3 ? 0.18 - i * 0.16 : 0.2 - (i - 3) * 0.24) * L], [-0.4, 0, 0]);
  b.part(box(0.2 * k, 0.24 * k, 0.32 * k), BB.neck, c.dark, [0, 0.02, 0.06 * k], [-0.4, 0, 0]);
  b.part(box(0.28 * k, 0.22 * k, 0.28 * k), BB.head, c.p, [0, 0.02, 0.04 * k]);
  b.part(box(0.18 * k, 0.12 * k, 0.24 * k), BB.head, c.dark, [0, -0.02, 0.24 * k]);
  b.part(box(0.17 * k, 0.06 * k, 0.24 * k), BB.jaw, c.dark, [0, -0.02, 0.16 * k]);
  for (const sx of [-1, 1]) {
    b.part(cone(0.05 * k, 0.16 * k, 4), BB.head, c.s, [sx * 0.1 * k, 0.17 * k, -0.04 * k], [-0.3, 0, -sx * 0.3]);
    b.part(box(0.05 * k, 0.03 * k, 0.02), BB.head, c.g, [sx * 0.08 * k, 0.06 * k, 0.18 * k], [0, 0, 0], [1, 1, 1], c.glowK * 1.4);
    b.part(cone(0.02 * k, 0.09 * k, 3), BB.jaw, 0xf0e6d0, [sx * 0.06 * k, 0.05 * k, 0.26 * k], [Math.PI, 0, 0]);
  }
  for (const [u, l] of [[BB.flU, BB.flL], [BB.frU, BB.frL], [BB.blU, BB.blL], [BB.brU, BB.brL]] as const) {
    b.part(cyl(0.075 * k, 0.06 * k, legLen * 0.5, 5), u, c.p, [0, -legLen * 0.25, 0]);
    b.part(cyl(0.05 * k, 0.045 * k, legLen * 0.5, 5), l, c.dark, [0, -legLen * 0.25, 0]);
    b.part(box(0.1 * k, 0.06 * k, 0.16 * k), l, c.s, [0, -legLen * 0.5, 0.04 * k]);
    if (v.weapon === 'claws') b.part(cone(0.02 * k, 0.12 * k, 3), l, c.g, [0, -legLen * 0.5, 0.14 * k], [Math.PI / 2, 0, 0], [1, 1, 1], c.glowK);
  }
  b.part(cone(0.08 * k, 0.28 * L, 5), BB.tail0, c.p, [0, 0, -0.12 * L], [-Math.PI / 2, 0, 0]);
  b.part(cone(0.06 * k, 0.26 * L, 5), BB.tail1, c.dark, [0, 0, -0.12 * L], [-Math.PI / 2, 0, 0]);
  b.part(cone(0.045 * k, 0.22 * L, 4), BB.tail2, (v.extras ?? []).includes('embers') ? c.g : c.s, [0, 0, -0.1 * L], [-Math.PI / 2, 0, 0], [1, 1, 1], (v.extras ?? []).includes('embers') ? c.glowK : 0);
  return b.build(key, 'beast', { height: h + 0.45 * k, chestY: h, handR: BB.jaw, handL: BB.head, head: BB.head, stride: legLen * 0.9 });
}

function buildFloater(key: string, v: VisualDef): RigTemplate {
  const c = palette(v);
  const k = v.build === 'slim' ? 0.85 : v.build === 'heavy' ? 1.2 : v.build === 'huge' ? 1.45 : 1;
  const r = 0.3 * k;
  const b = new Builder();
  b.bone('root', -1, 0, 0, 0);
  b.bone('core', FB.root, 0, 1.25 * k, 0);
  b.bone('eye', FB.core, 0, 0, 0);
  for (let i = 0; i < 3; i++) b.bone('orb' + i, FB.core, 0, 0, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 3;
    const t = b.bone('t' + i + 'a', FB.core, Math.sin(a) * r * 0.6, -r * 0.7, Math.cos(a) * r * 0.6);
    b.bone('t' + i + 'b', t, 0, -0.34 * k, 0);
  }
  b.bone('crown', FB.core, 0, r * 0.9, 0);
  b.part(ball(r * 0.55, 1), FB.core, c.g, [0, 0, 0], [0, 0, 0], [1, 1, 1], c.glowK * 1.2);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    b.part(box(r * 0.9, r * 1.5, r * 0.18), FB.core, c.p, [Math.sin(a) * r * 0.75, 0, Math.cos(a) * r * 0.75], [0, a, 0.25], [1, 1, 1]);
  }
  b.part(cone(r * 0.9, r * 1.2, 6), FB.core, c.s, [0, -r * 0.75, 0], [Math.PI, 0, 0]);
  b.part(oct(r * 0.32), FB.eye, c.g, [0, 0.02, r * 0.85], [0, 0, 0], [1, 0.6, 0.6], c.glowK * 1.6);
  for (let i = 0; i < 3; i++) b.part(oct(r * 0.22), FB.orb0 + i, c.s, [r * 1.9, 0, 0], [0, 0, 0], [0.7, 1.4, 0.7]);
  for (let i = 0; i < 3; i++) {
    const ta = FB.tent0 + i * 2;
    b.part(cone(0.05 * k, 0.36 * k, 5), ta, c.p, [0, -0.17 * k, 0], [Math.PI, 0, 0]);
    b.part(cone(0.035 * k, 0.32 * k, 4), ta + 1, c.g, [0, -0.15 * k, 0], [Math.PI, 0, 0], [1, 1, 1], c.glowK * 0.8);
  }
  const hg = v.headgear ?? 'none';
  if (hg === 'hood') b.part(cone(r * 1.2, r * 1.6, 7), FB.crown, c.s, [0, r * 0.3, -0.03]);
  else if (hg === 'crown' || hg === 'horns') for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.part(cone(r * 0.12, r * 0.7, 4), FB.crown, c.g, [Math.sin(a) * r * 0.5, r * 0.2, Math.cos(a) * r * 0.5], [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3], [1, 1, 1], c.glowK);
  }
  else if (hg === 'helm' || hg === 'mask') b.part(box(r * 1.3, r * 0.6, r * 0.2), FB.crown, c.light, [0, -r * 0.5, r * 0.65]);
  if (v.weapon === 'orb' || v.weapon === 'staff') b.part(ball(r * 0.3, 1), FB.eye, c.g, [0, -r * 0.5, r * 1.2], [0, 0, 0], [1, 1, 1], c.glowK * 1.3);
  return b.build(key, 'floater', { height: 1.25 * k + r * 1.4, chestY: 1.25 * k, handR: FB.eye, handL: FB.eye, head: FB.core, stride: 1.2 });
}

function buildSerpent(key: string, v: VisualDef): RigTemplate {
  const c = palette(v);
  const k = v.build === 'slim' ? 0.85 : v.build === 'heavy' ? 1.2 : v.build === 'huge' ? 1.5 : 1;
  const seg = 0.42 * k;
  const b = new Builder();
  b.bone('root', -1, 0, 0, 0);
  b.bone('b0', SB.root, 0, 0.3 * k, 0);
  for (let i = 1; i <= 6; i++) b.bone('b' + i, SB.body0 + i - 1, 0, 0, -seg);
  b.bone('n0', SB.body0, 0, 0.12 * k, 0.12 * k);
  b.bone('n1', SB.neck0, 0, 0.42 * k, 0.1 * k);
  b.bone('head', SB.neck1, 0, 0.36 * k, 0.12 * k);
  b.bone('jaw', SB.head, 0, -0.07 * k, 0.06 * k);
  for (let i = 0; i <= 6; i++) {
    const rr = (0.27 - i * 0.03) * k;
    b.part(ball(rr, 1), SB.body0 + i, i % 2 ? c.p : c.dark, [0, 0, -seg * 0.3], [0, 0, 0], [1, 0.8, 1.6]);
    b.part(cone(rr * 0.35, rr * 1.1, 4), SB.body0 + i, c.s, [0, rr * 0.85, -seg * 0.3], [-0.5, 0, 0]);
  }
  b.part(cyl(0.2 * k, 0.26 * k, 0.45 * k, 7), SB.neck0, c.p, [0, 0.2 * k, 0.04 * k], [0.2, 0, 0]);
  b.part(cyl(0.17 * k, 0.2 * k, 0.4 * k, 7), SB.neck1, c.p, [0, 0.18 * k, 0.05 * k], [0.25, 0, 0]);
  b.part(box(0.36 * k, 0.2 * k, 0.4 * k), SB.head, c.p, [0, 0.02, 0.08 * k]);
  b.part(box(0.28 * k, 0.07 * k, 0.32 * k), SB.jaw, c.dark, [0, 0, 0.12 * k]);
  for (const sx of [-1, 1]) {
    b.part(box(0.07 * k, 0.04 * k, 0.03), SB.head, c.g, [sx * 0.12 * k, 0.07 * k, 0.27 * k], [0, 0, 0], [1, 1, 1], c.glowK * 1.4);
    b.part(cone(0.025 * k, 0.12 * k, 3), SB.jaw, 0xf2ead8, [sx * 0.09 * k, 0.07 * k, 0.24 * k], [Math.PI, 0, 0]);
    b.part(cone(0.1 * k, 0.4 * k, 4), SB.head, c.s, [sx * 0.2 * k, 0.1 * k, -0.1 * k], [-1.1, 0, -sx * 0.6]);
  }
  if ((v.extras ?? []).includes('crystals') || (v.extras ?? []).includes('frost')) {
    for (let i = 1; i < 6; i += 2) b.part(oct(0.09 * k), SB.body0 + i, c.g, [0, 0.3 * k, -seg * 0.3], [0, 0, 0], [0.6, 1.8, 0.6], c.glowK);
  }
  return b.build(key, 'serpent', { height: 1.45 * k, chestY: 0.75 * k, handR: SB.head, handL: SB.head, head: SB.head, stride: 1.4 * k });
}

function buildSwarm(key: string, v: VisualDef): RigTemplate {
  const c = palette(v);
  const k = v.build === 'huge' ? 1.5 : v.build === 'heavy' ? 1.2 : 1;
  const b = new Builder();
  b.bone('root', -1, 0, 0, 0);
  for (let i = 0; i < SWARM_MEMBERS; i++) {
    const m = b.bone('m' + i, 0, 0, 1.0, 0);
    b.bone('wl' + i, m, 0.05 * k, 0.04 * k, 0);
    b.bone('wr' + i, m, -0.05 * k, 0.04 * k, 0);
    b.part(oct(0.11 * k), m, c.p, [0, 0, 0], [0, 0, 0], [0.9, 0.8, 1.9]);
    b.part(oct(0.05 * k), m, c.g, [0, 0.02, 0.17 * k], [0, 0, 0], [1, 0.7, 1], c.glowK * 1.4);
    b.part(cone(0.04 * k, 0.16 * k, 4), m, c.s, [0, 0, -0.22 * k], [-Math.PI / 2, 0, 0]);
    b.part(box(0.26 * k, 0.012, 0.12 * k), m + 1, c.s, [0.13 * k, 0, 0]);
    b.part(box(0.26 * k, 0.012, 0.12 * k), m + 2, c.s, [-0.13 * k, 0, 0]);
  }
  return b.build(key, 'swarm', { height: 1.6 * k, chestY: 1.0, handR: 1, handL: 1, head: 1, stride: 1.2 });
}

function visualKey(v: VisualDef): string {
  return [v.archetype, v.build ?? '', v.primary, v.secondary, v.glow ?? '', v.weapon ?? '', v.headgear ?? '', (v.extras ?? []).join('+')].join('|');
}

/** builds and caches rig templates per distinct VisualDef (scale is applied per actor, not baked) */
export class RigLibrary {
  private readonly cache = new Map<string, RigTemplate>();
  get(v: VisualDef): RigTemplate {
    const key = visualKey(v);
    let t = this.cache.get(key);
    if (!t) {
      switch (v.archetype) {
        case 'beast': t = buildBeast(key, v); break;
        case 'floater': t = buildFloater(key, v); break;
        case 'golem': t = buildGolem(key, v); break;
        case 'serpent': t = buildSerpent(key, v); break;
        case 'swarm': t = buildSwarm(key, v); break;
        default: t = buildHumanoid(key, v);
      }
      this.cache.set(key, t);
    }
    return t;
  }
  dispose(): void {
    for (const t of this.cache.values()) {
      t.body.dispose();
      t.glow?.dispose();
    }
    this.cache.clear();
  }
}
