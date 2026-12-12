import {unitObject} from '../objects/catalog';
import {sourceModel} from '../objects/modelCatalog';
import { routeEnemy } from '../run/keystones';
import { actorMesh, classOutfits, dungeonAnchors, enemyLooks, hasDungeonBody, outfitParts, type ActorLook } from '../art/actorModels';
import { dyeGain, fitLivery, surfaceUV, type Livery } from '../art/livery';
import { bakeContactShade } from '../art/contactShade';
import { dressShard, emberCore, fieldCodex, kilnCage, mantle, shardFacets, shoulderIron } from '../art/characterFinish';
import { addReferenceBody, referenceAnchors, referenceForm, referenceHeight } from '../art/referenceBodies';
import {src_art_vale_creatures as valeCreatures} from '../objects/gameplayResources';
import type { ClassKey } from '../core/types';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { VisualDef } from '../core/types';
import { scaleHex, mixHex } from './util';
import { clothLinks, type ClothPanel } from './cloth';

// The comparison harness opt-in keeps archived character libraries out of release bundles.
declare const DUNGEONRUSH_REFERENCE_GALLERY:boolean;
export type Archetype = VisualDef['archetype'];

export interface BoneSpec {
  name: string;
  parent: number;
  /** bind position relative to the parent bone */
  local: THREE.Vector3;
}

/** shared, immutable per-VisualDef geometry + skeleton description; instantiated once per actor */
export interface RigTemplate {
  look?: ActorLook;
  key: string;
  archetype: Archetype;
  bones: BoneSpec[];
  inverses: THREE.Matrix4[];
  body: THREE.BufferGeometry;
  glow: THREE.BufferGeometry | null;
  cloth?: ClothPanel[];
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
  /** where casts gather and bolts leave (weapon tip / book / censer); null = the hand rules the founding looks use */
  focus: Focus;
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
  private readonly capeParts: THREE.BufferGeometry[] = [];
  private readonly clothPanels: ClothPanel[] = [];

  bone(name: string, parent: number, x: number, y: number, z: number): number {
    const local = new THREE.Vector3(x, y, z);
    this.bones.push({ name, parent, local });
    this.world.push(parent >= 0 ? this.world[parent].clone().add(local) : local.clone());
    return this.bones.length - 1;
  }

  /** add a primitive at (bone bind position + offset), rotated and scaled, tinted by hex (脳glow intensity when glow) */
  part(geo: THREE.BufferGeometry, bone: number, hex: number, o: [number, number, number], r: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1], glow = 0): void {
    const g = geo;
    const n = g.getAttribute('position').count;
    const uv = new Float32Array(n*2), colors = new Float32Array(n*3);
    _c.setHex(hex).multiplyScalar(glow > 0 ? glow : 1);
    for(let i=0;i<n;i++) { uv[i*2]=.125; uv[i*2+1]=.9375; _c.toArray(colors,i*3); }
    g.setAttribute('uv', new THREE.BufferAttribute(uv,2));
    g.setAttribute('color', new THREE.BufferAttribute(colors,3));
    this.mount(g,bone,o,r,s,glow);
  }

  /** An authored attachment keeps its own paint and material UVs when merged into the body. */
  mount(g:THREE.BufferGeometry,bone:number,o:[number,number,number],r:[number,number,number]=[0,0,0],s:[number,number,number]=[1,1,1],glow=0):void {
    const n=g.getAttribute('position').count;
    if (!g.index) g.setIndex(Array.from({length:n},(_,i)=>i));
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const w = this.world[bone];
    _m.compose(_v.set(w.x + o[0], w.y + o[1], w.z + o[2]), _q.setFromEuler(_e.set(r[0], r[1], r[2])), _s.set(s[0], s[1], s[2]));
    g.applyMatrix4(_m);
    const si = new Uint16Array(n * 4);
    const sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      si[i * 4] = bone;
      sw[i * 4] = 1;
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    (glow > 0 ? this.glowParts : this.bodyParts).push(g);
    if (bone === HB.cape && this.bones[bone].name === 'cape') this.capeParts.push(g);
  }

  mesh(geometry:THREE.BufferGeometry):void { this.bodyParts.push(geometry); }

  skirt(geometry: THREE.BufferGeometry): void {
    this.bindCloth('skirt', HB.hips, [geometry]);
  }

  private bindCloth(kind: ClothPanel['kind'], anchor: number, parts: THREE.BufferGeometry[]): void {
    const bounds = new THREE.Box3();
    for (const part of parts) {
      part.computeBoundingBox();
      bounds.union(part.boundingBox!);
    }
    const parent = this.world[anchor];
    bounds.min.sub(parent);
    bounds.max.sub(parent);
    const { min, max } = bounds;
    const length = max.y - min.y;
    const width = max.x - min.x;
    if (length < .07 || width < .02) return;
    const skirt = kind === 'skirt';
    const columns = skirt ? 8 : 3, rows = 4;
    const rest: THREE.Vector3[] = [], bones: number[] = [];
    const center = bounds.getCenter(new THREE.Vector3());
    const depth = (max.z - min.z) / 2;
    for (let row = 0; row < rows; row++) {
      const height = row / (rows - 1);
      for (let column = 0; column < columns; column++) {
        const t = column / (skirt ? columns : columns - 1), angle = t * Math.PI * 2;
        const point = new THREE.Vector3(
          skirt ? center.x + Math.cos(angle) * width / 2 : min.x + width * t,
          max.y - height * length,
          skirt ? center.z + Math.sin(angle) * depth : max.z + (min.z - max.z) * height * .75,
        );
        rest.push(point);
        bones.push(this.bone(`cloth.${kind}.${row}.${column}`, anchor, point.x, point.y, point.z));
      }
    }
    for (const part of parts) {
      const position = part.getAttribute('position');
      const indices = part.getAttribute('skinIndex');
      const weights = part.getAttribute('skinWeight');
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i) - parent.x, z = position.getZ(i) - parent.z;
        const u = skirt
          ? ((Math.atan2((z - center.z) / Math.max(.01, depth), (x - center.x) / (width / 2)) / (Math.PI * 2) + 1) % 1) * columns
          : THREE.MathUtils.clamp((x - min.x) / width, 0, 1) * (columns - 1);
        const v = THREE.MathUtils.clamp((max.y + parent.y - position.getY(i)) / length, 0, 1) * (rows - 1);
        const x0 = Math.floor(u), x1 = skirt ? (x0 + 1) % columns : Math.min(x0 + 1, columns - 1);
        const y0 = Math.floor(v) * columns, y1 = Math.min(Math.floor(v) + 1, rows - 1) * columns;
        const fx = u - x0, fy = v - Math.floor(v);
        indices.setXYZW(i, bones[y0 + x0], bones[y0 + x1], bones[y1 + x0], bones[y1 + x1]);
        weights.setXYZW(i, (1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy);
      }
    }
    this.clothPanels.push({ kind, anchor, columns, rows, rest, bones, links: clothLinks(rest, columns, rows, skirt) });
  }

  build(key: string, archetype: Archetype, meta: Omit<RigTemplate, 'key' | 'archetype' | 'bones' | 'inverses' | 'body' | 'glow'>): RigTemplate {
    if (this.capeParts.length) this.bindCloth('cape', HB.cape, this.capeParts);
    // Embroidery follows the skin and does not change its exterior silhouette.
    // Keep those faces last so the existing outline need only skin the solid geometry.
    const solids=this.bodyParts.filter(g=>!g.userData.surfaceInlay), inlays=this.bodyParts.filter(g=>g.userData.surfaceInlay);
    const body = mergeGeometries([...solids,...inlays], false);
    const glow = this.glowParts.length ? mergeGeometries(this.glowParts, false) : null;
    if (!body) throw new Error('rig ' + key + ' produced no geometry');
    if(inlays.length)body.userData.contourRange={vertices:solids.reduce((n,g)=>n+g.getAttribute('position').count,0),indices:solids.reduce((n,g)=>n+g.index!.count,0)};
    for (const g of this.bodyParts) g.dispose();
    for (const g of this.glowParts) g.dispose();
    body.computeBoundingSphere();
    const inverses = this.world.map((w) => new THREE.Matrix4().makeTranslation(-w.x, -w.y, -w.z));
    return { key, archetype, bones: this.bones, inverses, body, glow, cloth: this.clothPanels, ...meta };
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

/** where a weapon gathers casts and looses bolts: a bone plus a bind-space offset (null = the old hand rules) */
export type Focus = { bone: number; off: [number, number, number] } | null;

type Weapon = NonNullable<VisualDef['weapon']>;
type Headgear = NonNullable<VisualDef['headgear']>;
interface WeaponCtx { b: Builder; c: Palette; m: number; blade: number }

function swordPart(k: WeaponCtx, bone: number, len: number, width: number): void {
  const { b, c } = k;
  b.part(cyl(0.025, 0.025, 0.2, 5), bone, c.dark, [0, -0.02, 0.02], [Math.PI / 2, 0, 0]);
  b.part(box(0.24 * k.m, 0.04, 0.05), bone, c.s, [0, -0.02, 0.12]);
  b.part(box(width, 0.025, len), bone, k.blade, [0, -0.02, 0.14 + len / 2]);
  b.part(box(width * 0.35, 0.03, len * 0.9), bone, c.g, [0, -0.02, 0.14 + len * 0.47], [0, 0, 0], [1, 1, 1], c.glowK * 0.55);
}
function roundShield(k: WeaponCtx): void {
  const { b, c } = k;
  b.part(cyl(0.36, 0.36, 0.06, 8), HB.elL, c.s, [0.06, -0.15, 0.13], [Math.PI / 2, 0, 0]);
  b.part(cyl(0.29, 0.29, 0.07, 8), HB.elL, c.metal, [0.06, -0.15, 0.15], [Math.PI / 2, 0, 0]);
  b.part(ball(0.07, 0), HB.elL, c.g, [0.06, -0.15, 0.2], [0, 0, 0], [1, 1, 1], c.glowK);
}
/**
 * A short casting rod held like a pointer: it leaves the fist tilted WAND_TILT down from the hand's +Z, so with the arm
 * thrust forward (the casting poses) it points mostly ahead instead of straight up, and hangs forward-down at rest.
 */
const WAND_TILT = 1.25;
function wandPart(k: WeaponCtx): Focus {
  const { b, c } = k;
  const dy = -Math.sin(WAND_TILT);
  const dz = Math.cos(WAND_TILT);
  const at = (d: number): [number, number, number] => [0, -0.02 + dy * d, dz * d];
  const r: [number, number, number] = [WAND_TILT, 0, 0];
  b.part(cyl(0.016, 0.024, 0.42, 5), HB.haR, c.dark, at(0.2), [Math.PI / 2 + WAND_TILT, 0, 0]);
  b.part(box(0.05, 0.05, 0.05), HB.haR, c.s, at(-0.01), r);
  b.part(new THREE.TorusGeometry(0.03, 0.01, 3, 8), HB.haR, c.s, at(0.36), r);
  b.part(oct(0.05), HB.haR, c.g, at(0.45), r, [1, 1, 1.7], c.glowK * 1.4);
  return { bone: HB.haR, off: at(0.47) };
}
/** an open book that floats beside the off-hand shoulder (it never fights the arm poses) */
function tomePart(k: WeaponCtx): void {
  k.b.mount(fieldCodex(),HB.chest,[.42,.21,.20],[-.24,0,-.32]);
}
function polearm(k: WeaponCtx, len: number): number {
  const { b, c } = k;
  const mid = len / 2 - 0.65;
  b.part(cyl(0.028, 0.032, len, 6), HB.haR, c.dark, [0, mid, 0.05]);
  b.part(cyl(0.04, 0.04, 0.06, 6), HB.haR, c.s, [0, -0.62, 0.05]);
  return len - 0.65;
}

/** every VisualDef weapon; returns the cast focus (null keeps the founding classes' hand rules) */
export const WEAPON_PARTS: Record<Weapon, (k: WeaponCtx) => Focus> = {
  none: () => null,
  sword: (k) => { swordPart(k, HB.haR, 0.82, 0.075); return null; },
  greatsword: (k) => { swordPart(k, HB.haR, 1.3, 0.13); return null; },
  axe: ({ b, c, blade }) => {
    b.part(cyl(0.03, 0.03, 0.95, 5), HB.haR, c.dark, [0, -0.02, 0.35], [Math.PI / 2, 0, 0]);
    b.part(box(0.05, 0.34, 0.3), HB.haR, blade, [0, 0.12, 0.72]);
    b.part(box(0.06, 0.05, 0.26), HB.haR, c.g, [0, 0.27, 0.72], [0, 0, 0], [1, 1, 1], c.glowK * 0.6);
    return null;
  },
  hammer: ({ b, c }) => {
    b.part(cyl(0.035, 0.035, 1.0, 5), HB.haR, c.dark, [0, -0.02, 0.38], [Math.PI / 2, 0, 0]);
    b.part(box(0.36, 0.24, 0.24), HB.haR, c.metal, [0, -0.02, 0.86]);
    b.part(box(0.38, 0.06, 0.06), HB.haR, c.g, [0, -0.02, 0.86], [0, 0, 0], [1, 1, 1], c.glowK * 0.7);
    return null;
  },
  staff: ({ b, c }) => {
    b.part(cyl(0.03, 0.035, 1.8, 6), HB.haR, c.dark, [0, 0.25, 0.05]);
    b.part(cone(0.09, 0.22, 5), HB.haR, c.s, [0, 1.12, 0.05], [Math.PI, 0, 0]);
    b.part(oct(0.12), HB.haR, c.g, [0, 1.3, 0.05], [0, 0, 0], [1, 1.4, 1], c.glowK * 1.2);
    return null;
  },
  bow: ({ b, c }) => {
    b.part(new THREE.TorusGeometry(0.55, 0.028, 4, 10, Math.PI), HB.haL, c.s, [0, -0.02, 0.06], [0, Math.PI / 2, Math.PI / 2]);
    b.part(box(0.012, 1.08, 0.012), HB.haL, c.g, [0, -0.02, 0.06], [0, 0, 0], [1, 1, 1], c.glowK * 0.5);
    return null;
  },
  daggers: ({ b, c, blade }) => {
    for (const bone of [HB.haR, HB.haL]) {
      b.part(box(0.05, 0.03, 0.12), bone, c.dark, [0, -0.02, 0.05]);
      b.part(box(0.05, 0.02, 0.42), bone, blade, [0, -0.02, 0.32]);
      b.part(box(0.018, 0.024, 0.38), bone, c.g, [0, -0.02, 0.32], [0, 0, 0], [1, 1, 1], c.glowK * 0.6);
    }
    return null;
  },
  shield_sword: (k) => { roundShield(k); swordPart(k, HB.haR, 0.75, 0.07); return null; },
  shield_mace: (k) => {
    const { b, c } = k;
    roundShield(k);
    b.part(cyl(0.03, 0.03, 0.6, 5), HB.haR, c.dark, [0, -0.02, 0.22], [Math.PI / 2, 0, 0]);
    b.part(new THREE.DodecahedronGeometry(0.14, 0), HB.haR, c.metal, [0, -0.02, 0.55]);
    b.part(box(0.04, 0.32, 0.04), HB.haR, c.g, [0, -0.02, 0.55], [0, 0, 0], [1, 1, 1], c.glowK * 0.6);
    return null;
  },
  claws: ({ b, c }) => {
    for (const [bone, sx] of [[HB.haR, -1], [HB.haL, 1]] as const) {
      for (let k = -1; k <= 1; k++) b.part(cone(0.025, 0.34, 4), bone, c.g, [k * 0.04, -0.05, 0.18], [Math.PI / 2, 0, sx * 0.1 * k], [1, 1, 1], c.glowK * 0.8);
    }
    return null;
  },
  orb: ({ b, c }) => {
    b.part(ball(0.13, 1), HB.haL, c.g, [0, 0.12, 0.22], [0, 0, 0], [1, 1, 1], c.glowK * 1.3);
    b.part(new THREE.TorusGeometry(0.19, 0.012, 3, 14), HB.haL, c.s, [0, 0.12, 0.22], [Math.PI / 2, 0, 0]);
    return null;
  },
  wand: (k) => wandPart(k),
  // the caster's pair: a wand to write with and an open book floating at the shoulder
  tome: (k) => { tomePart(k); return wandPart(k); },
  // paired straight short blades with crossguards: longer and plainer than the Vesperblade's knives
  shortswords: ({ b, c, blade }) => {
    for (const bone of [HB.haR, HB.haL]) {
      b.part(ball(0.03, 0), bone, c.s, [0, -0.02, -0.07]);
      b.part(cyl(0.02, 0.022, 0.13, 5), bone, c.dark, [0, -0.02, 0.0], [Math.PI / 2, 0, 0]);
      b.part(box(0.2, 0.03, 0.035), bone, c.s, [0, -0.02, 0.075]);
      b.part(box(0.058, 0.02, 0.6), bone, blade, [0, -0.02, 0.39]);
      b.part(cone(0.03, 0.08, 4), bone, blade, [0, -0.02, 0.73], [Math.PI / 2, 0, Math.PI / 4], [1, 1, 0.35]);
      b.part(box(0.016, 0.026, 0.5), bone, c.g, [0, -0.02, 0.37], [0, 0, 0], [1, 1, 1], c.glowK * 0.7);
    }
    return null;
  },
  // a tall kite shield with a sun boss on the off arm and a one-handed warhammer
  shield_hammer: ({ b, c }) => {
    const E = HB.elL;
    const tri = (r: number): THREE.BufferGeometry => new THREE.CylinderGeometry(r, r, 0.05, 3).rotateX(Math.PI / 2);
    const r = 0.2656;
    b.part(box(0.5, 0.35, 0.05), E, c.p, [0.06, -0.08, 0.12]);
    b.part(tri(r * 1.09), E, c.p, [0.06, -0.24 - 0.5 * r * 1.09 + 0.012, 0.12]);
    b.part(box(0.46, 0.32, 0.05), E, c.s, [0.06, -0.08, 0.14]);
    b.part(tri(r), E, c.s, [0.06, -0.24 - 0.5 * r, 0.14]);
    b.part(ball(0.06, 0), E, c.g, [0.06, -0.17, 0.18], [0, 0, 0], [1, 1, 0.6], c.glowK * 1.2);
    b.part(box(0.035, 0.5, 0.02), E, c.g, [0.06, -0.24, 0.17], [0, 0, 0], [1, 1, 1], c.glowK * 0.75);
    b.part(box(0.34, 0.035, 0.02), E, c.g, [0.06, -0.14, 0.17], [0, 0, 0], [1, 1, 1], c.glowK * 0.75);
    b.part(cyl(0.03, 0.03, 0.72, 5), HB.haR, c.dark, [0, -0.02, 0.27], [Math.PI / 2, 0, 0]);
    b.part(box(0.3, 0.19, 0.19), HB.haR, c.metal, [0, -0.02, 0.66]);
    b.part(box(0.32, 0.05, 0.05), HB.haR, c.g, [0, -0.02, 0.66], [0, 0, 0], [1, 1, 1], c.glowK * 0.8);
    b.part(cone(0.045, 0.16, 4), HB.haR, c.metal, [0, -0.02, 0.83], [Math.PI / 2, 0, 0]);
    return { bone: HB.haR, off: [0, -0.02, 0.66] };
  },
  // a crook staff with a glowing censer swinging from its hook
  censer: (k) => {
    const { b, c } = k;
    const bronze=0xb28a59,wood=0x533d35;
    b.mount(paintedFitting(cyl(.025,.031,1.75,8),wood,10),HB.haR,[0,.25,.05]);
    for(const y of [-.57,-.10,.15,.87,1.05])b.mount(paintedFitting(cyl(.036,.036,.035,8),bronze),HB.haR,[0,y,.05]);
    b.mount(paintedFitting(new THREE.TorusGeometry(.12,.022,6,18,Math.PI*4/3).rotateZ(-Math.PI/3).rotateY(-Math.PI/2),bronze),HB.haR,[0,1.125,.17]);
    b.mount(paintedFitting(box(.012,.22,.012),bronze),HB.haR,[0,.91,.23]);
    b.part(oct(.047),HB.haR,mixHex(c.g,0xffbc67,.50),[0,.76,.23],[0,0,0],[1,1.25,1],.96);
    b.mount(paintedFitting(cyl(.075,.043,.045,8),bronze),HB.haR,[0,.701,.23]);
    b.mount(paintedFitting(cone(.078,.075,8),bronze),HB.haR,[0,.838,.23]);
    for(const y of [.731,.795])b.mount(paintedFitting(new THREE.TorusGeometry(.066,.008,4,12),bronze),HB.haR,[0,y,.23],[Math.PI/2,0,0]);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;b.mount(paintedFitting(cyl(.007,.01,.11,5),bronze),HB.haR,[.061*Math.sin(a),.758,.23+.061*Math.cos(a)]);}
    return { bone: HB.haR, off: [0, 0.76, 0.23] };
  },
  halberd: (k) => {
    const { b, c, blade } = k;
    const top = polearm(k, 2.1);
    b.part(box(0.035, 0.34, 0.24), HB.haR, blade, [0, top - 0.3, 0.19]);
    b.part(box(0.04, 0.3, 0.03), HB.haR, c.g, [0, top - 0.3, 0.315], [0, 0, 0], [1, 1, 1], c.glowK * 0.7);
    b.part(cone(0.035, 0.34, 5), HB.haR, blade, [0, top + 0.15, 0.05]);
    b.part(cone(0.03, 0.18, 4), HB.haR, c.metal, [0, top - 0.28, -0.06], [-Math.PI / 2, 0, 0]);
    return { bone: HB.haR, off: [0, top, 0.05] };
  },
  carved_staff: (k) => carvedStaffPart(k),
  scythe: (k) => {
    const { b, c, blade } = k;
    const top = polearm(k, 1.9);
    const R = 0.48;
    for (let i = 0; i < 6; i++) {
      const th = Math.PI / 2 - i * 0.3 - 0.15;
      const z = 0.05 + R * Math.cos(th);
      const y = top - R + R * Math.sin(th);
      const w = 0.13 * (1 - i / 7);
      b.part(box(0.022, w, 0.17), HB.haR, blade, [0, y - w * 0.3, z], [Math.PI / 2 - th, 0, 0]);
      b.part(box(0.026, 0.02, 0.17), HB.haR, c.g, [0, y + 0.02, z], [Math.PI / 2 - th, 0, 0], [1, 1, 1], c.glowK * 0.6);
    }
    return { bone: HB.haR, off: [0, top, 0.05] };
  },
};

/** a carved staff: a gnarled shaft ringed with cut bands, a three-tined head cradling a storm stone, charms on cords */
function carvedStaffPart({ b, c }: WeaponCtx): Focus {
  const wood = mixHex(c.s, 0x5a4430, 0.55);
  const dark = scaleHex(wood, 0.6);
  b.part(cyl(0.028, 0.038, 1.85, 6), HB.haR, wood, [0, 0.27, 0.05]);
  for (const y of [-0.45, 0.55, 0.85]) b.part(cyl(0.045, 0.045, 0.05, 6), HB.haR, dark, [0, y, 0.05]);
  b.part(box(0.015, 0.36, 0.015), HB.haR, c.g, [0.036, 0.7, 0.05], [0, 0, 0], [1, 1, 1], c.glowK * 0.7);
  b.part(box(0.015, 0.36, 0.015), HB.haR, c.g, [-0.036, 0.7, 0.05], [0, 0, 0], [1, 1, 1], c.glowK * 0.7);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    b.part(cone(0.026, 0.3, 4), HB.haR, dark, [Math.sin(a) * 0.06, 1.28, 0.05 + Math.cos(a) * 0.06], [Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4]);
  }
  b.part(oct(0.085), HB.haR, c.g, [0, 1.3, 0.05], [0, 0.4, 0], [1, 1.4, 1], c.glowK * 1.3);
  // two cords of charms under the head
  for (const sx of [-1, 1]) {
    b.part(box(0.008, 0.2, 0.008), HB.haR, 0x2a2620, [sx * 0.06, 1.0, 0.05]);
    b.part(oct(0.025), HB.haR, 0xd8d0b8, [sx * 0.06, 0.88, 0.05], [0, 0, 0], [1, 1.8, 1]);
    b.part(box(0.04, 0.09, 0.006), HB.haR, mixHex(c.g, 0xffffff, 0.3), [sx * 0.07, 0.83, 0.06], [0, 0, sx * 0.2]);
  }
  return { bone: HB.haR, off: [0, 1.3, 0.05] };
}

function addWeapon(b: Builder, v: VisualDef, c: Palette, scale: number): Focus {
  const build = WEAPON_PARTS[v.weapon ?? 'none'] ?? WEAPON_PARTS.none;
  return build({ b, c, m: scale, blade: mixHex(c.metal, 0xffffff, 0.35) });
}

interface HeadCtx { b: Builder; c: Palette; headR: number; skin: number; hy: number; eyes: (z: number, y: number, color: number, k: number) => void }
const H = HB.head;
function bareHead(k: HeadCtx): void {
  k.b.part(ball(k.headR, 1), H, k.skin, [0, k.hy, 0]);
}
function helmShell(k: HeadCtx): void {
  const { b, c, headR, hy } = k;
  b.part(cyl(headR * 1.08, headR * 1.14, headR * 1.9, 8), H, c.metal, [0, hy, 0]);
  b.part(ball(headR * 1.08, 1), H, c.metal, [0, hy + headR * 0.9, 0], [0, 0, 0], [1, 0.6, 1]);
  b.part(box(headR * 1.5, 0.035, 0.03), H, c.g, [0, hy + 0.02, headR * 1.12], [0, 0, 0], [1, 1, 1], c.glowK);
}

/** every VisualDef headgear (the head itself is part of the headgear: hoods and helms replace it) */
export const HEADGEAR_PARTS: Record<Headgear, (k: HeadCtx) => void> = {
  helm: (k) => {
    helmShell(k);
    k.b.part(box(0.05, k.headR * 0.9, k.headR * 1.6), H, k.c.s, [0, k.hy + k.headR * 1.25, -0.02]);
  },
  hood: ({ b, c, headR, hy, eyes }) => {
    b.part(cone(headR * 1.75, headR * 3.2, 7), H, c.s, [0, hy + headR * 0.6, -headR * 0.15], [-0.18, 0, 0]);
    b.part(ball(headR * 0.95, 1), H, 0x0b0a10, [0, hy, headR * 0.12]);
    eyes(headR * 0.95, 0.0, c.g, c.glowK * 1.2);
    b.part(cyl(headR * 2.2, headR * 2.8, headR * 1.0, 8), H, c.s, [0, headR * 0.15, -0.02]);
  },
  horns: (k) => {
    const { b, c, headR, hy, eyes } = k;
    bareHead(k);
    eyes(headR * 0.9, 0.02, c.g, c.glowK);
    for (const sx of [-1, 1]) b.part(cone(headR * 0.32, headR * 2.4, 5), H, c.light, [sx * headR * 0.95, hy + headR * 0.95, -0.02], [0.35, 0, -sx * 0.75]);
  },
  crown: (k) => {
    const { b, c, headR, hy, eyes } = k;
    bareHead(k);
    eyes(headR * 0.9, 0.02, c.g, c.glowK);
    b.part(cyl(headR * 1.05, headR * 1.0, headR * 0.45, 10), H, c.s, [0, hy + headR * 0.75, 0]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      b.part(cone(headR * 0.18, headR * 0.6, 4), H, c.g, [Math.sin(a) * headR, hy + headR * 1.2, Math.cos(a) * headR], [0, 0, 0], [1, 1, 1], c.glowK * 0.9);
    }
  },
  mask: ({ b, c, headR, hy, eyes }) => {
    b.part(ball(headR, 1), H, c.dark, [0, hy, 0]);
    b.part(box(headR * 1.6, headR * 1.8, 0.05), H, c.light, [0, hy, headR * 0.92]);
    eyes(headR * 1.0, 0.03, c.g, c.glowK * 1.3);
  },
  none: (k) => {
    const { b, c, headR, hy, eyes } = k;
    bareHead(k);
    b.part(ball(headR * 1.04, 1), H, scaleHex(c.s, 0.5), [0, hy + headR * 0.3, -headR * 0.15], [0, 0, 0], [1, 0.75, 1]);
    eyes(headR * 0.92, 0.02, 0x1a1418, 1);
  },
  // the caster's tall pointed hat: a wide brim and a crown that bends back, a star at the tip
  hat: (k) => {
    const { b, c, headR, hy, eyes } = k;
    bareHead(k);
    eyes(headR * 0.92, 0.0, c.g, c.glowK);
    const brim = hy + headR * 0.55;
    b.part(cyl(headR * 2.6, headR * 2.6, 0.03, 12), H, c.p, [0, brim, 0], [-0.1, 0, 0]);
    b.part(cyl(headR * 1.28, headR * 1.28, headR * 0.24, 10), H, c.g, [0, brim + headR * 0.14, -0.01], [0, 0, 0], [1, 1, 1], c.glowK * 0.55);
    b.part(cone(headR * 1.2, headR * 2.4, 8), H, c.p, [0, brim + headR * 1.3, -headR * 0.12], [-0.16, 0, 0]);
    b.part(cone(headR * 0.55, headR * 1.5, 6), H, c.p, [0, brim + headR * 2.75, -headR * 0.62], [-0.75, 0, 0]);
    b.part(oct(headR * 0.26), H, c.g, [0, brim + headR * 3.2, -headR * 1.18], [0, 0, 0], [1, 1, 1], c.glowK * 1.4);
  },
  // a tall split mitre with a glowing front band and two ribbons down the back
  mitre: (k) => {
    const { b, c, headR, hy, eyes } = k;
    bareHead(k);
    eyes(headR * 0.92, 0.0, 0x1a1418, 1);
    const base = hy + headR * 0.5;
    b.part(cyl(headR * 1.06, headR * 1.02, headR * 0.34, 10), H, c.s, [0, base, 0]);
    // the cloth is toned down from the robe colour so a near-white mitre does not bloom into a solid cone of light
    b.part(cone(headR * 1.25, headR * 2.9, 4).rotateY(Math.PI / 4), H, scaleHex(c.p, 0.74), [0, base + headR * 1.55, 0], [0, 0, 0], [1, 1, 0.58]);
    b.part(box(headR * 0.14, headR * 2.1, 0.02), H, c.g, [0, base + headR * 1.25, headR * 0.5], [-0.24, 0, 0], [1, 1, 1], c.glowK * 0.5);
    b.part(box(headR * 1.3, headR * 0.16, 0.02), H, c.g, [0, base + headR * 0.55, headR * 0.66], [-0.24, 0, 0], [1, 1, 1], c.glowK * 0.45);
    for (const sx of [-1, 1]) b.part(box(0.05, headR * 2.2, 0.015), H, c.s, [sx * headR * 0.38, hy - headR * 0.55, -headR * 0.9], [0.12, 0, 0]);
  },
  // a snug cowl with a forward peak and a mask over the mouth: a face you only see by its eyes
  cowl: ({ b, c, headR, hy, eyes }) => {
    const cloth = c.p;
    b.part(ball(headR * 0.95, 1), H, 0x0b0a10, [0, hy, headR * 0.1]);
    eyes(headR * 0.93, 0.05, c.g, c.glowK * 1.4);
    b.part(cone(headR * 1.42, headR * 2.3, 7), H, cloth, [0, hy + headR * 0.5, -headR * 0.32], [-0.42, 0, 0]);
    b.part(cone(headR * 0.5, headR * 0.6, 5), H, cloth, [0, hy + headR * 1.05, headR * 0.55], [1.2, 0, 0]);
    b.part(box(headR * 1.55, headR * 0.85, 0.05), H, mixHex(c.g, c.s, 0.55), [0, hy - headR * 0.42, headR * 0.86]);
    b.part(cyl(headR * 1.85, headR * 2.45, headR * 0.75, 8), H, cloth, [0, headR * 0.15, -0.01]);
  },
  // a closed helm with swept wings at the temples
  winged_helm: (k) => {
    const { b, c, headR, hy } = k;
    helmShell(k);
    for (const sx of [-1, 1]) {
      for (let f = 0; f < 3; f++) {
        b.part(box(0.028, headR * (1.75 - f * 0.4), headR * 0.42), H, f === 0 ? c.light : mixHex(c.light, c.metal, 0.4),
          [sx * headR * (1.15 + f * 0.04), hy + headR * (0.95 - f * 0.12), -headR * (0.05 + f * 0.38)], [-0.55 - f * 0.22, 0, -sx * (0.42 + f * 0.12)]);
      }
      b.part(box(0.03, headR * 1.5, 0.025), H, c.g, [sx * headR * 1.17, hy + headR * 1.0, headR * 0.12], [-0.55, 0, -sx * 0.42], [1, 1, 1], c.glowK * 0.6);
    }
  },
  // bare head with a thin glowing band and a brow gem
  circlet: (k) => {
    const { b, c, headR, hy, eyes } = k;
    bareHead(k);
    b.part(ball(headR * 1.04, 1), H, scaleHex(c.s, 0.6), [0, hy + headR * 0.3, -headR * 0.15], [0, 0, 0], [1, 0.75, 1]);
    eyes(headR * 0.92, 0.02, 0x1a1418, 1);
    b.part(new THREE.TorusGeometry(headR * 1.07, 0.02, 4, 18), H, c.g, [0, hy + headR * 0.38, 0], [Math.PI / 2 + 0.12, 0, 0], [1, 1, 1], c.glowK * 1.1);
    b.part(oct(headR * 0.22), H, c.g, [0, hy + headR * 0.42, headR * 1.06], [0, 0, 0], [0.8, 1.2, 0.6], c.glowK * 1.5);
  },
  // a deep hood with a pair of horns curling back out of it and a coal-glow in the dark of the face
  horned_hood: ({ b, c, headR, hy, eyes }) => {
    b.part(cone(headR * 1.7, headR * 3.0, 7), H, c.s, [0, hy + headR * 0.55, -headR * 0.18], [-0.22, 0, 0]);
    b.part(ball(headR * 0.95, 1), H, 0x0b0a10, [0, hy, headR * 0.12]);
    eyes(headR * 0.95, 0.0, c.g, c.glowK * 1.5);
    b.part(cyl(headR * 2.1, headR * 2.7, headR * 1.0, 8), H, c.s, [0, headR * 0.15, -0.02]);
    const horn = mixHex(0xd8c4a0, c.s, 0.25);
    for (const sx of [-1, 1]) {
      b.part(cone(headR * 0.3, headR * 1.5, 5), H, horn, [sx * headR * 0.95, hy + headR * 0.9, -headR * 0.05], [-0.45, 0, -sx * 1.05]);
      b.part(cone(headR * 0.2, headR * 1.2, 5), H, horn, [sx * headR * 1.6, hy + headR * 1.45, -headR * 0.4], [-1.25, 0, -sx * 0.4]);
      b.part(cone(headR * 0.11, headR * 0.75, 4), H, c.g, [sx * headR * 1.72, hy + headR * 1.75, -headR * 1.05], [-2.1, 0, sx * 0.1], [1, 1, 1], c.glowK * 0.6);
    }
  },
  // a bare head under a carved band with two branching antlers and a storm stone at the brow
  antler_circlet: (k) => {
    const { b, c, headR, hy, eyes } = k;
    bareHead(k);
    b.part(ball(headR * 1.04, 1), H, scaleHex(c.s, 0.55), [0, hy + headR * 0.3, -headR * 0.15], [0, 0, 0], [1, 0.75, 1]);
    eyes(headR * 0.92, 0.02, c.g, c.glowK * 0.8);
    const antler = mixHex(0xd8c4a0, c.p, 0.15);
    b.part(new THREE.TorusGeometry(headR * 1.07, 0.024, 4, 18), H, 0x6a5030, [0, hy + headR * 0.4, 0], [Math.PI / 2 + 0.12, 0, 0]);
    for (const sx of [-1, 1]) {
      b.part(cone(headR * 0.14, headR * 2.0, 5), H, antler, [sx * headR * 0.85, hy + headR * 1.25, -headR * 0.1], [-0.2, 0, -sx * 0.55]);
      b.part(cone(headR * 0.09, headR * 0.9, 4), H, antler, [sx * headR * 1.35, hy + headR * 1.55, headR * 0.15], [0.5, 0, -sx * 1.0]);
      b.part(cone(headR * 0.08, headR * 0.8, 4), H, antler, [sx * headR * 1.05, hy + headR * 2.0, -headR * 0.35], [-0.7, 0, -sx * 0.2]);
      b.part(cone(headR * 0.07, headR * 0.7, 4), H, antler, [sx * headR * 1.5, hy + headR * 2.15, -headR * 0.05], [0.1, 0, -sx * 0.9]);
    }
    b.part(oct(headR * 0.24), H, c.g, [0, hy + headR * 0.45, headR * 1.08], [0, 0, 0], [0.8, 1.2, 0.6], c.glowK * 1.5);
  },
};

function addHeadgear(b: Builder, v: VisualDef, c: Palette, headR: number, skin: number): void {
  const hy = headR * 1.15;
  const eyes = (z: number, y: number, color: number, k: number): void => {
    b.part(box(0.045, 0.025, 0.02), H, color, [-headR * 0.38, hy + y, z], [0, 0, 0], [1, 1, 1], k);
    b.part(box(0.045, 0.025, 0.02), H, color, [headR * 0.38, hy + y, z], [0, 0, 0], [1, 1, 1], k);
  };
  (HEADGEAR_PARTS[v.headgear ?? 'none'] ?? HEADGEAR_PARTS.none)({ b, c, headR, skin, hy, eyes });
}

interface ExtraCtx { b: Builder; c: Palette; ex: readonly string[]; chestW: number; chestD: number; torso: number; headR: number; leg: number; hipW: number }

/** every VisualDef extra the view honours, by name */
export const EXTRA_PARTS: Record<string, (k: ExtraCtx) => void> = {
  cape: ({ b, c, chestW, leg }) => {
    b.part(box(chestW * 0.95, leg * 0.95, 0.03), HB.cape, c.s, [0, -leg * 0.47, -0.02], [0.06, 0, 0]);
    b.part(box(chestW * 0.95, 0.06, 0.035), HB.cape, c.g, [0, -leg * 0.93, -0.02], [0.06, 0, 0], [1, 1, 1], c.glowK * 0.5);
  },
  halo: ({ b, c, headR }) => b.part(new THREE.TorusGeometry(headR * 1.5, 0.02, 4, 18), HB.head, c.g, [0, headR * 3.0, -0.05], [Math.PI / 2 - 0.25, 0, 0], [1, 1, 1], c.glowK * 1.2),
  frost: (k) => crystalsPart(k, 0xbfefff),
  // drawn once with the frost colour when a def lists both
  // robed casters (only the later classes wear a robe) get a smaller halo of shards riding behind the shoulders, so the
  // glow frames the head instead of covering the face; every other def keeps the original chest cluster
  crystals: (k) => {
    if (k.ex.includes('frost')) return;
    if (!k.ex.includes('robe')) return crystalsPart(k, k.c.g);
    const { b, c, chestW } = k;
    for (const [x, y, z, rz, s] of [[-1, 0.42, -0.2, 0.5, 1], [1, 0.42, -0.2, -0.5, 1], [-0.55, 0.6, -0.26, 0.25, 0.8], [0.55, 0.6, -0.26, -0.25, 0.8], [0, 0.7, -0.28, 0, 0.7]]) {
      b.part(oct(0.06 * s), HB.chest, c.g, [x * chestW * 0.75, y, z], [0, 0, rz], [0.55, 1.7, 0.55], c.glowK * 0.5);
    }
  },
  tendrils: ({ b, c, chestW, chestD, leg }) => {
    for (const x of [-0.12, 0, 0.12]) b.part(cone(0.05, leg * 0.8, 5), HB.spine, c.s, [x * chestW * 4, -leg * 0.3, -chestD * 0.55], [Math.PI - 0.25, 0, x], [1, 1, 1]);
  },
  // drawn with the arms (shoulder plates) and the beast tail (glowing tip); nothing more to add here
  pauldrons: () => undefined,
  // the beast tail carries its own; a robed binder gets a few coals drifting at the hem and the hands
  embers: ({ b, c, ex, hipW, leg }) => {
    if (!ex.includes('robe')) return;
    for (const [x, y, z, s] of [[-1.1, -0.55, 0.4, 1], [1.2, -0.35, -0.2, 0.8], [0.4, -0.75, 0.9, 0.7], [-0.6, -0.2, -0.95, 0.75]]) {
      b.part(oct(0.035 * s), HB.hips, c.g, [x * hipW, y * leg, z * hipW], [0.4, 0.3, 0], [1, 1.5, 1], c.glowK * 1.2);
    }
  },
  // a long robe flaring from the hips, hem trimmed in the glow colour
  robe: ({ b, c, hipW, leg }) => {
    const top = hipW * 0.62;
    const bot = hipW * 1.05 + 0.12;
    const len = leg * 0.8;
    b.part(cyl(top, bot, len, 9), HB.hips, c.p, [0, 0.08 - len / 2, 0], [0, 0, 0], [1, 1, 0.86]);
    b.part(cyl(bot + 0.012, bot + 0.012, 0.045, 9), HB.hips, c.g, [0, 0.1 - len, 0], [0, 0, 0], [1, 1, 0.86], c.glowK * 0.45);
    b.part(box(top * 0.55, len * 0.92, 0.02), HB.hips, c.s, [0, 0.08 - len / 2, (top + bot) * 0.5 * 0.86 - 0.005], [-Math.atan((bot - top) / len) * 0.86, 0, 0]);
  },
  // a cloth tabard front and back, with a glowing emblem on the chest
  tabard: ({ b, c, chestW, chestD, torso, hipW, leg }) => {
    b.part(box(chestW * 0.5, torso * 0.6, 0.03), HB.chest, c.s, [0, torso * 0.08, chestD * 0.98]);
    b.part(oct(chestW * 0.1), HB.chest, c.g, [0, torso * 0.12, chestD * 1.02], [0, 0, 0], [1, 1.3, 0.4], c.glowK * 0.9);
    for (const sz of [1, -1]) {
      b.part(box(hipW * 0.8, leg * 0.55, 0.025), HB.hips, c.s, [0, -leg * 0.24, sz * chestD * 0.58], [sz * -0.06, 0, 0]);
      b.part(box(hipW * 0.8, 0.04, 0.03), HB.hips, c.g, [0, -leg * 0.5, sz * chestD * 0.6], [sz * -0.06, 0, 0], [1, 1, 1], c.glowK * 0.45);
    }
  },
  // a neck wrap with two tails that stream behind on the cape bone
  scarf: ({ b, c, chestW, torso, leg }) => {
    const col = mixHex(c.g, c.p, 0.4);
    b.part(new THREE.TorusGeometry(chestW * 0.34, 0.055, 5, 12), HB.chest, col, [0, torso * 0.45, 0.01], [Math.PI / 2 - 0.15, 0, 0]);
    b.part(box(0.1, leg * 0.52, 0.025), HB.cape, col, [0.07, -leg * 0.22, -0.035], [0.2, 0, 0.08]);
    b.part(box(0.085, leg * 0.36, 0.025), HB.cape, scaleHex(col, 0.8), [-0.06, -leg * 0.15, -0.025], [0.14, 0, -0.12]);
  },
  // feathered wings fanned from the shoulder blades
  wings: ({ b, c, chestW, chestD, torso }) => {
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const a = 0.35 + i * 0.3;
        const len = torso * (1.55 - i * 0.2);
        const rx = sx * chestW * 0.2 + sx * Math.sin(a) * len * 0.5;
        const ry = torso * 0.32 + Math.cos(a) * len * 0.5;
        b.part(box(0.06, len, 0.2 - i * 0.02), HB.chest, i === 0 ? c.light : mixHex(c.light, c.s, i * 0.12), [rx, ry, -chestD * 0.75 - i * 0.02], [-0.3, 0, -sx * a]);
      }
      b.part(box(0.03, torso * 1.4, 0.03), HB.chest, c.g, [sx * chestW * 0.2 + sx * Math.sin(0.35) * torso * 0.72, torso * 0.32 + Math.cos(0.35) * torso * 0.72, -chestD * 0.72], [-0.3, 0, -sx * 0.35], [1, 1, 1], c.glowK * 0.4);
    }
  },
  // Folded wings and a hooked beak on the falconer's left glove.
  hawk: ({b,c}) => {
    const perch=b.bone('gloveHawk',HB.haL,0,0,0);
    b.part(new THREE.OctahedronGeometry(.14),perch,c.s,[0,.15,0],[-.25,0,0],[.8,1.25,1]);
    b.part(new THREE.OctahedronGeometry(.085),perch,c.light,[0,.28,.05]);
    b.part(cone(.035,.075,4),perch,c.g,[0,.265,.14],[Math.PI/2,0,0]);
    for (const side of [-1,1]) b.part(box(.035,.21,.10),perch,c.p,[side*.09,.14,-.015],[-.32,0,-side*.1]);
  },
  // a leather quiver slung across the back, fletchings showing over the shoulder
  quiver: ({ b, c, chestW, chestD, torso }) => {
    const x = chestW * 0.18;
    const y = torso * 0.18;
    const z = -chestD * 0.95;
    const r: [number, number, number] = [0.15, 0, -0.42];
    const leather = mixHex(c.s, 0x6a4a2a, 0.5);
    b.part(cyl(0.075, 0.06, 0.62, 7), HB.chest, leather, [x, y, z], r);
    b.part(cyl(0.083, 0.083, 0.05, 7), HB.chest, scaleHex(leather, 0.6), [x - 0.12, y + 0.26, z + 0.04], r);
    b.part(cyl(0.083, 0.083, 0.04, 7), HB.chest, scaleHex(leather, 0.6), [x + 0.1, y - 0.22, z - 0.03], r);
    const fl = mixHex(c.g, 0xf0f0e0, 0.35);
    for (let i = 0; i < 5; i++) {
      const ox = (i - 2) * 0.025;
      b.part(cyl(0.008, 0.008, 0.2, 4), HB.chest, 0x5a4028, [x - 0.16 + ox, y + 0.38, z + 0.05 + (i % 2) * 0.02], r);
      b.part(box(0.05, 0.1, 0.006), HB.chest, fl, [x - 0.2 + ox, y + 0.46, z + 0.06 + (i % 2) * 0.02], [0.15, 0, -0.42 + (i - 2) * 0.1]);
    }
    // the strap across the chest
    b.part(box(0.04, torso * 0.85, 0.02), HB.chest, scaleHex(leather, 0.7), [0, torso * 0.12, chestD * 0.52], [0, 0, -0.6]);
  },
  // a short hooded travelling cloak over the shoulders with a ragged hem
  cloak: ({ b, c, chestW, chestD, torso, leg }) => {
    const col = mixHex(c.s, c.p, 0.35);
    b.part(cyl(chestW * 0.55, chestW * 0.78, torso * 0.5, 9), HB.chest, col, [0, torso * 0.32, -0.01], [0, 0, 0], [1, 1, (chestD / chestW) * 1.9]);
    b.part(box(chestW * 1.0, leg * 0.75, 0.03), HB.cape, col, [0, -leg * 0.36, -0.03], [0.08, 0, 0]);
    for (let i = 0; i < 4; i++) b.part(cone(chestW * 0.13, leg * 0.18, 3), HB.cape, col, [(i - 1.5) * chestW * 0.24, -leg * 0.8, -0.03], [Math.PI, 0, 0], [1, 1, 0.25]);
    b.part(box(chestW * 0.12, 0.05, 0.03), HB.chest, c.g, [0, torso * 0.42, chestD * 0.75], [0, 0, 0], [1, 1, 1], c.glowK * 0.5);
  },
  // charms on cords at the belt: bone beads, feathers, a carved bead that holds a little storm
  fetishes: ({ b, c, hipW }) => {
    for (const [x, z, len] of [[-0.85, 0.55, 0.22], [0.9, 0.4, 0.26], [0.55, -0.7, 0.2], [-0.4, 0.95, 0.18]]) {
      const px = x * hipW;
      const pz = z * hipW * 0.9;
      b.part(box(0.008, len, 0.008), HB.hips, 0x2a2620, [px, -len / 2, pz]);
      b.part(oct(0.03), HB.hips, 0xd8d0b8, [px, -len * 0.55, pz], [0, 0, 0], [1, 1.6, 1]);
      b.part(box(0.035, 0.1, 0.006), HB.hips, mixHex(c.s, 0xffffff, 0.25), [px + 0.02, -len - 0.03, pz], [0, 0.4, 0.3]);
    }
    b.part(oct(0.035), HB.hips, c.g, [0.9 * hipW, -0.27, 0.4 * hipW * 0.9], [0, 0, 0], [1, 1.4, 1], c.glowK * 1.3);
  },
  // a feathered mantle round the shoulders, its edge trimmed with storm light
  mantle: ({ b, c, chestW, chestD, torso }) => {
    const y = torso * 0.42;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = chestW * 0.55;
      const px = Math.sin(a) * r;
      const pz = Math.cos(a) * r * (chestD / chestW) * 1.6;
      b.part(box(0.12, 0.32, 0.025), HB.chest, i % 2 ? c.s : mixHex(c.s, 0xd8d0c0, 0.35), [px, y - 0.07, pz], [Math.cos(a) * 0.9, a, 0]);
      // every other feather ends in a small storm-lit tip
      if (i % 2 === 0) b.part(oct(0.022), HB.chest, c.g, [px * 1.12, y - 0.22, pz * 1.12], [0, a, 0], [1, 1.6, 0.6], c.glowK * 0.5);
    }
  },
  // a small lantern hanging at the off-hand hip
  lantern: ({ b, c, hipW }) => {
    const x = hipW * 0.62;
    b.part(box(0.012, 0.12, 0.012), HB.hips, c.metal, [x, -0.06, 0.06]);
    b.part(cone(0.07, 0.07, 6), HB.hips, c.s, [x, -0.12, 0.06]);
    b.part(oct(0.05), HB.hips, c.g, [x, -0.2, 0.06], [0, 0, 0], [1, 1.3, 1], c.glowK * 1.3);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      b.part(box(0.012, 0.13, 0.012), HB.hips, c.metal, [x + Math.cos(a) * 0.055, -0.2, 0.06 + Math.sin(a) * 0.055]);
    }
    b.part(cyl(0.065, 0.065, 0.02, 6), HB.hips, c.s, [x, -0.27, 0.06]);
  },
};
function crystalsPart({ b, c, chestW, chestD }: ExtraCtx, col: number): void {
  const shoulder=b.world[HB.shL], chest=b.world[HB.chest], spread=Math.abs(shoulder.x)*.93, y=shoulder.y-chest.y;
  for(const side of [-1,1]){
    const at:[number,number,number]=[side*spread,y+.020,-chestD*.45];
    b.mount(paintedFitting(oct(.073),0xb39461),HB.chest,at,[0,0,-side*.42],[.73,.68,.56]);
    b.part(oct(.058),HB.chest,col,[at[0]+side*.012,at[1]+.043,at[2]-.012],[0,0,-side*.42],[.61,1.04,.53],c.glowK*.33);
  }
}

function addExtras(b: Builder, v: VisualDef, c: Palette, d: { chestW: number; chestD: number; torso: number; headR: number; leg: number; hipW: number }): void {
  const ex = v.extras ?? [];
  // table order, not the def's order, so a def's geometry never depends on how its list happens to be written
  for (const name of Object.keys(EXTRA_PARTS)) if (ex.includes(name)) EXTRA_PARTS[name]({ b, c, ex, ...d });
}

function buildHumanoid(key: string, v: VisualDef, form: ReturnType<typeof referenceForm>): RigTemplate {
  const P = BUILD[v.build ?? 'medium'];
  const m = P.mul;
  const leg = P.leg * m;
  const torso = P.torso * m;
  const c = palette(v);
  const b = new Builder();
  const rest = referenceAnchors(form);
  const height = leg + 0.1 + torso + 0.03 + P.headR * m * 2.4;
  const sourceHeight = referenceHeight(form);
  const vertical = sourceHeight ? height / sourceHeight : leg / rest[HB.hips][1];
  const width = sourceHeight ? vertical : P.sh * m / Math.abs(rest[HB.shR][0]);
  const names = Object.keys(HB);
  const parents = [-1,0,1,2,3,3,5,6,3,8,9,1,11,1,13];
  for (const [i, point] of rest.entries()) {
    const parent = parents[i];
    const base = parent < 0 ? [0,0,0] : rest[parent];
    b.bone(names[i],parent,(point[0]-base[0])*width,(point[1]-base[1])*vertical,(point[2]-base[2])*width);
  }
  b.bone('cape',HB.chest,0,torso*.42,-P.chestD*.55);
  addReferenceBody(form,width,vertical,v.primary,(geometry,bone,color)=>b.part(geometry,bone,color,[0,0,0]));
  const focus = addWeapon(b, v, c, m);
  addExtras(b, v, c, { chestW: P.chestW * m, chestD: P.chestD * m, torso, headR: P.headR * m, leg, hipW: P.hipW * m });
  return b.build(key, 'humanoid', { height, chestY: leg + 0.1 + torso * 0.6, handR: HB.haR, handL: HB.haL, head: HB.head, stride: leg * 0.95, focus });
}

/** Place the original Vale shards on the nearest moving segment in bind space. */
function valeBody(b:Builder, form:keyof typeof valeCreatures.formations, size:number, c:Palette, anchors:number[], rock?: {low:boolean}) {
  const up = new THREE.Vector3(0,1,0);
  const source = new THREE.BufferGeometry();source.setAttribute('position',new THREE.Float32BufferAttribute(valeCreatures.shard.map(v=>v/4096),3));
  const facets=rock && shardFacets(source);
  for (const [i,slot] of valeCreatures.formations[form].entries()) {
    const [x,y,z,dx,dy,dz,length,width] = slot;
    const p = new THREE.Vector3(x*size,y*size,z*size);
    const bone = anchors.reduce((best,n)=>p.distanceToSquared(b.world[n])<p.distanceToSquared(b.world[best])?n:best,anchors[0]);
    const pigment=[c.p,c.dark,c.metal,c.s][i%4];
    const g=facets&&rock?dressShard(facets,pigment,rock.low):source.clone();
    g.scale(width*size*2,length*size,width*size*2);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,new THREE.Vector3(dx,dy,dz).normalize()));
    p.sub(b.world[bone]);
    if(rock)b.mount(g,bone,[p.x,p.y,p.z]);
    else b.part(g,bone,pigment,[p.x,p.y,p.z]);
  }
  source.dispose();
}

function buildGolem(key: string, v: VisualDef, kiln=false, low=false): RigTemplate {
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
  const form = v.build === 'huge' ? 'COLOSSUS' : 'THRALL';
  valeBody(b,form,(leg + torso + .4*k)/(form==='COLOSSUS'?5.7:2.4),c,
    [HB.hips,HB.chest,HB.head,HB.shR,HB.haR,HB.shL,HB.haL,HB.thR,HB.knR,HB.thL,HB.knL],{low});
  b.mount(emberCore(.145*k,low,c.g),HB.chest,[0,.10*k,.18*k],[0,0,0],[1,1,1],1);
  b.mount(kilnCage(.145*k,low),HB.chest,[0,.10*k,.18*k]);
  addExtras(b, v, c, { chestW: 1.0 * k, chestD: 0.5 * k, torso, headR: 0.2 * k, leg, hipW: 0.5 * k });
  if(kiln) fittedGear(b,'war_hammer',HB.haR,v,2.1*k);
  const height = leg + 0.1 + torso + 0.4 * k;
  return b.build(key, 'golem', { height, chestY: leg + 0.1 + torso * 0.5, handR: HB.haR, handL: HB.haL, head: HB.head, stride: leg * 1.1, focus: null });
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
  valeBody(b,'HOUND',k,c,[BB.hind,BB.front,BB.neck,BB.head,BB.jaw,BB.flU,BB.frU,BB.blU,BB.brU]);
  b.part(ball(.09*k,1),BB.head,c.g,[0,.05*k,.18*k],[0,0,0],[1,.55,1],c.glowK);
  for (const [u, l] of [[BB.flU, BB.flL], [BB.frU, BB.frL], [BB.blU, BB.blL], [BB.brU, BB.brL]] as const) {
    b.part(cyl(0.075 * k, 0.06 * k, legLen * 0.5, 5), u, c.p, [0, -legLen * 0.25, 0]);
    b.part(cyl(0.05 * k, 0.045 * k, legLen * 0.5, 5), l, c.dark, [0, -legLen * 0.25, 0]);
    b.part(box(0.1 * k, 0.06 * k, 0.16 * k), l, c.s, [0, -legLen * 0.5, 0.04 * k]);
    if (v.weapon === 'claws') b.part(cone(0.02 * k, 0.12 * k, 3), l, c.g, [0, -legLen * 0.5, 0.14 * k], [Math.PI / 2, 0, 0], [1, 1, 1], c.glowK);
  }
  b.part(cone(0.08 * k, 0.28 * L, 5), BB.tail0, c.p, [0, 0, -0.12 * L], [-Math.PI / 2, 0, 0]);
  b.part(cone(0.06 * k, 0.26 * L, 5), BB.tail1, c.dark, [0, 0, -0.12 * L], [-Math.PI / 2, 0, 0]);
  b.part(cone(0.045 * k, 0.22 * L, 4), BB.tail2, (v.extras ?? []).includes('embers') ? c.g : c.s, [0, 0, -0.1 * L], [-Math.PI / 2, 0, 0], [1, 1, 1], (v.extras ?? []).includes('embers') ? c.glowK : 0);
  return b.build(key, 'beast', { height: h + 0.45 * k, chestY: h, handR: BB.jaw, handL: BB.head, head: BB.head, stride: legLen * 0.9, focus: null });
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
  valeBody(b,v.weapon==='orb'?'CHORISTER':'SEEKER',.56*k,c,[FB.core,FB.eye,FB.crown]);
  const hg = v.headgear ?? 'none';
  if (hg === 'hood') b.part(cone(r * 1.2, r * 1.6, 7), FB.crown, c.s, [0, r * 0.3, -0.03]);
  else if (hg === 'crown' || hg === 'horns') for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.part(cone(r * 0.12, r * 0.7, 4), FB.crown, c.g, [Math.sin(a) * r * 0.5, r * 0.2, Math.cos(a) * r * 0.5], [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3], [1, 1, 1], c.glowK);
  }
  else if (hg === 'helm' || hg === 'mask') b.part(box(r * 1.3, r * 0.6, r * 0.2), FB.crown, c.light, [0, -r * 0.5, r * 0.65]);
  if (v.weapon === 'orb' || v.weapon === 'staff') b.part(ball(r * 0.3, 1), FB.eye, c.g, [0, -r * 0.5, r * 1.2], [0, 0, 0], [1, 1, 1], c.glowK * 1.3);
  return b.build(key, 'floater', { height: 1.25 * k + r * 1.4, chestY: 1.25 * k, handR: FB.eye, handL: FB.eye, head: FB.core, stride: 1.2, focus: null });
}

function buildSerpent(key: string, v: VisualDef, smooth=false, royal=false, low=false): RigTemplate {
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
  if(smooth) {
    // Continuous rings run from tail to jaw; adjacent joints share the transition rings.
    const chain=[7,6,5,4,3,2,1,8,9,10,11];
    const radii=[.028,.08,.12,.16,.20,.24,.27,.235,.19,.23,.15];
    const pos:number[]=[],uv:number[]=[],tint:number[]=[],joints:number[]=[],weights:number[]=[],indices:number[]=[];
    const steps=low?2:4,sides=low?10:18, rings=(chain.length-1)*steps;
    for(let row=0;row<=rings;row++) {
      const seg=Math.min(chain.length-2,Math.floor(row/steps)), t=row/steps-seg, a=chain[seg], d=chain[seg+1];
      const mid=b.world[a].clone().lerp(b.world[d],t), tangent=b.world[d].clone().sub(b.world[a]).normalize();
      const radius=THREE.MathUtils.lerp(radii[seg],radii[seg+1],t)*k;
      for(let side=0;side<=sides;side++) {
        const angle=2*Math.PI*side/sides, up=Math.cos(angle), spread=royal&&seg===8?1+.65*Math.sin(Math.PI*t):1;
        pos.push(mid.x+Math.sin(angle)*radius*spread,mid.y+up*radius*tangent.z*.86,mid.z-up*radius*tangent.y*.86);
        const col=new THREE.Color(up<-.32?0xb8b594:royal?0x76b8bb:v.primary);col.multiplyScalar(.89+.1*Math.cos(5*angle+row*.9));tint.push(col.r,col.g,col.b);
        uv.push((3+(2+252*side/sides)/256)/4,.5+(2+252*(row%8)/8)/2048);
        joints.push(a,d,0,0);weights.push(1-t,t,0,0);
        if(row<rings&&side<sides){const i=row*(sides+1)+side;indices.push(i,i+sides+1,i+sides+2,i,i+sides+2,i+1);}
      }
    }
    const skin=new THREE.BufferGeometry();skin.setIndex(indices);skin.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));skin.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));skin.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));skin.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(joints,4));skin.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));skin.computeVertexNormals();b.mesh(skin);
    b.part(ball(.23*k,2),SB.head,c.p,[0,.03,.12*k],[0,0,0],[1,.65,1.38]);
    for(const sign of [-1,1]) {b.part(ball(.042*k,1),SB.head,c.g,[sign*.18*k,.08*k,.27*k],[0,0,0],[1,.8,1],1.5);b.part(cone(.03*k,.11*k,7),SB.jaw,0xecdeba,[sign*.1*k,.02,.25*k],[Math.PI,0,0]);}
    if(royal) for(let i=-2;i<=2;i++)b.part(oct(.078*k),SB.head,i%2?0xbda777:0x9edada,[i*.087*k,.21*k,.04*k],[0,0,-i*.21],[.64,1.6-.18*Math.abs(i),.65]);
  }else {
  for (let i = 0; i <= 6; i++) {
    const rr = (0.27 - i * 0.03) * k;
    b.part(ball(rr, 1), SB.body0 + i, i % 2 ? c.p : c.dark, [0, 0, -seg * 0.3], [0, 0, 0], [1, 0.8, 1.6]);
    b.part(cone(rr * 0.35, rr * 1.1, 4), SB.body0 + i, c.s, [0, rr * 0.85, -seg * 0.3], [-0.5, 0, 0]);
  }
  b.part(cyl(0.2 * k, 0.26 * k, 0.45 * k, 7), SB.neck0, c.p, [0, 0.2 * k, 0.04 * k], [0.2, 0, 0]);
  b.part(cyl(0.17 * k, 0.2 * k, 0.4 * k, 7), SB.neck1, c.p, [0, 0.18 * k, 0.05 * k], [0.25, 0, 0]);
  b.part(ball(.22*k,2),SB.head,c.p,[0,.02,.08*k],[0,0,0],[.9,.58,1.37]);
  for (let i=0;i<=6;i++) for (const side of [-1,1]) {
    const r=(.27-i*.03)*k;
    b.part(cone(r*.49,r*1.65,5),SB.body0+i,c.s,[side*r*.72,r*.32,-seg*.38],[-.78,0,-side*.56]);
  }
  b.part(box(0.28 * k, 0.07 * k, 0.32 * k), SB.jaw, c.dark, [0, 0, 0.12 * k]);
  for (const sx of [-1, 1]) {
    b.part(box(0.07 * k, 0.04 * k, 0.03), SB.head, c.g, [sx * 0.12 * k, 0.07 * k, 0.27 * k], [0, 0, 0], [1, 1, 1], c.glowK * 1.4);
    b.part(cone(0.025 * k, 0.12 * k, 3), SB.jaw, 0xf2ead8, [sx * 0.09 * k, 0.07 * k, 0.24 * k], [Math.PI, 0, 0]);
    b.part(cone(0.1 * k, 0.4 * k, 4), SB.head, c.s, [sx * 0.2 * k, 0.1 * k, -0.1 * k], [-1.1, 0, -sx * 0.6]);
  }
  if ((v.extras ?? []).includes('crystals') || (v.extras ?? []).includes('frost')) {
    for (let i = 1; i < 6; i += 2) b.part(oct(0.09 * k), SB.body0 + i, c.g, [0, 0.3 * k, -seg * 0.3], [0, 0, 0], [0.6, 1.8, 0.6], c.glowK);
  }
  }
  return b.build(key, 'serpent', { height: 1.45 * k, chestY: 0.75 * k, handR: SB.head, handL: SB.head, head: SB.head, stride: 1.4 * k, focus: null });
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
    for (const side of [-1,1]) {
      const wing = new THREE.Shape();
      wing.moveTo(0,.02); wing.quadraticCurveTo(.15,.2,.36,.09);
      wing.quadraticCurveTo(.26,.07,.23,-.06); wing.quadraticCurveTo(.13,.03,.1,-.09);wing.lineTo(0,-.04);
      const membrane = new THREE.ExtrudeGeometry(wing,{depth:.008,bevelEnabled:false,curveSegments:5});
      membrane.rotateX(Math.PI/2); membrane.rotateY(side<0?Math.PI:0);
      b.part(membrane,side>0?m+1:m+2,c.s,[0,0,0],[0,0,0],[k,k,k]);
    }
  }
  return b.build(key, 'swarm', { height: 1.6 * k, chestY: 1.0, handR: 1, handL: 1, head: 1, stride: 1.2, focus: null });
}

// The imported geometry and animation channels share a bind space. Weapon, health bar and
// projectile sockets use these same joints in local, remote and replayed actors.
const actorParents = [-1,0,1,2,3,3,5,6,3,8,9,1,11,1,13,3];
const actorRest = [[0,0,0],[0,.97,0],[0,1.12,0],[0,1.35,0],[0,1.57,-.03],[-.17,1.49,-.07],[-.25,1.20,-.08],[-.32,.96,-.08],[.17,1.49,-.07],[.25,1.20,-.08],[.32,.96,-.08],[-.1,.97,-.02],[-.14,.56,-.02],[.1,.97,-.02],[.14,.56,-.02],[0,1.49,-.15]];
function addJoints(b:Builder,names:string[],parents:number[],rest:number[][],scale:number,parent=-1,offset=[0,0,0]):number {
  const start=b.bones.length;
  rest.forEach(([x,y,z],i)=>{
    const pi=parents[i], anchor=pi<0?parent:start+pi;
    const origin=anchor<0?new THREE.Vector3():b.world[anchor];
    b.bone(names[i],anchor,x*scale+offset[0]-origin.x,y*scale+offset[1]-origin.y,z*scale+offset[2]-origin.z);
  });return start;
}
function addOutfit(b:Builder,look:ActorLook,v:VisualDef,scale:number,offset=[0,0,0],remap?:(joint:number)=>number,low=false) {
  const pieces:THREE.BufferGeometry[]=[];
  for(const part of outfitParts(look)) {
    const g=actorMesh(part,v.primary,remap,low);g.scale(scale,scale,scale);g.translate(offset[0],offset[1],offset[2]);
    if (!remap && part.endsWith('/mage_skirt')) b.skirt(g);
    b.mesh(g); pieces.push(g);
  }
  return pieces;
}
function fittedGear(b:Builder,src:string,bone:number,v:VisualDef,size:number,up=false,offset=[0,0,0]):void {
  const g=actorMesh('gear/'+src,v.secondary,()=>bone);
  if(up)g.rotateX(-Math.PI/2);
  g.scale(size,size,size);const anchor=b.world[bone];g.translate(anchor.x+offset[0],anchor.y+offset[1],anchor.z+offset[2]);b.mesh(g);
}
function dressedWeapon(b:Builder,v:VisualDef,c:Palette,size:number):Focus {
  const w=v.weapon;
  if(w==='shield_sword'||w==='shield_mace'||w==='shield_hammer'){
    fittedGear(b,'shield',HB.elL,v,size,true,[.075,-.14,.10]);
    fittedGear(b,w==='shield_sword'?'longsword':w==='shield_mace'?'mace':'war_hammer',HB.haR,v,size);
    return w==='shield_hammer'?{bone:HB.haR,off:[0,0,.6*size]}:null;
  }
  if(w==='daggers'||w==='shortswords') {for(const hand of [HB.haR,HB.haL])fittedGear(b,w==='daggers'?'dagger':'shortsword',hand,v,size);return null;}
  if(w==='sword'||w==='greatsword'||w==='hammer'||w==='axe'){fittedGear(b,w==='sword'?'longsword':w==='hammer'?'war_hammer':w==='axe'?'infantry_axe':'greatsword',HB.haR,v,size);return null;}
  if(w==='staff'||w==='carved_staff'){fittedGear(b,'greatstaff',HB.haR,v,size,true);return {bone:HB.haR,off:[0,size*1.08,0]};}
  if(w==='bow'){fittedGear(b,'longbow',HB.haL,v,size,true);return {bone:HB.haL,off:[0,0,.05]};}
  return addWeapon(b,v,c,size);
}
function paintedFitting(g:THREE.BufferGeometry,hex:number,tile=9) {
  const uv=g.getAttribute('uv'), n=g.getAttribute('position').count, rgb=new Float32Array(n*3);
  _c.setHex(hex).multiplyScalar(dyeGain(tile));
  for(let i=0;i<n;i++){uv.setXY(i,...surfaceUV(tile,uv.getX(i),uv.getY(i)));_c.toArray(rgb,i*3);}
  g.setAttribute('color',new THREE.BufferAttribute(rgb,3));return g;
}
function liveryOf(look:ActorLook):Livery {
  if(look==='minotaur')return 'forge';
  if(['arcanist','scholar','ritualist','tempest','stormcaller'].includes(look))return 'scholar';
  if(['friar','priest','abbot','lightweaver','weaver','sexton','binder'].includes(look))return 'votary';
  return ['bulwark','oathguard','watch','court','paladin'].includes(look)?'guard':'trail';
}
function face(b:Builder,v:VisualDef,size:number):void {
  const skin=0xc99779;const h=HB.head;
  for(const sign of [-1,1]) {
    b.part(ball(.014,1),h,0x453732,[sign*.036*size,.17*size,.136*size],[0,0,sign*.12],[1.43,.54,.55]);
    b.part(ball(.016,1),h,0x593f34,[sign*.038*size,.185*size,.134*size],[0,0,sign*.14],[1.4,.33,.5]);
  }
  b.part(ball(.020,1),h,skin,[0,.14*size,.148*size],[.14,0,0],[.62,1.1,.74]);
  b.part(ball(.014,1),h,0x985e4c,[0,.105*size,.135*size],[0,0,0],[1.25,.28,.44]);
}
function castHumanoid(key:string,v:VisualDef,look:ActorLook,id:string,low:boolean):RigTemplate {
  const b=new Builder(), c=palette(v), p=BUILD[v.build??'medium'];
  const scale=p.mul*(look==='minotaur'?.88:look==='skeleton'?.93:1);
  const restScale=look==='minotaur'?scale*1.33:scale;
  addJoints(b,Object.keys(HB),actorParents,dungeonAnchors(look) ?? actorRest,restScale);
  const outfit=addOutfit(b,look==='abbot'?'priest':look,v,scale,[0,0,0],undefined,low);
  const style=liveryOf(look), cape=v.extras?.some(x=>x==='cloak'||x==='cape');
  const shoulder=b.world[HB.shL], anchor=b.world[HB.cape];
  if(look!=='skeleton'){
    const cut={cx:0,shoulder:look==='minotaur'?2.19*scale:shoulder.y+.025*scale,halfWidth:look==='minotaur'?.30*scale:Math.max(.15*scale,shoulder.x),length:(style==='votary'?1.15:style==='scholar'?1.06:.88)*scale,front:1 as const};
    for(const back of cape?[false]:[false,true]){const panel=fitLivery(outfit,cut,style,v.primary,low,back);if(panel)b.mesh(panel);}
  }
  const generic=id==='@custom';
  const focus=generic?addWeapon(b,v,c,restScale):dressedWeapon(b,v,c,restScale);
  if(generic && v.headgear && v.headgear!=='none')addHeadgear(b,v,c,p.headR,0xc99779);
  if(!hasDungeonBody(look) && !['skeleton','minotaur','bulwark'].includes(look))face(b,v,restScale);
  if(cape)b.mount(mantle(style,v.primary,restScale,low),HB.cape,[0,look==='minotaur'?.16*scale:shoulder.y-anchor.y,look==='minotaur'?-.14*scale:0]);
  if(look==='minotaur' || (look==='bulwark' && v.extras?.includes('pauldrons'))){
    const boss=look==='minotaur';
    for(const joint of [HB.shR,HB.shL]){
      const iron=shoulderIron(outfit,joint,(boss?1.92:1.40)*scale,scale,boss,low);
      if(iron)b.mesh(iron);
    }
  }
  const ornaments={...v,extras:v.extras?.filter(x=>!['cloak','cape','robe','pauldrons','tabard','wings','scarf'].includes(x))};
  addExtras(b,generic?v:ornaments,c,{chestW:p.chestW,chestD:p.chestD,torso:p.torso,leg:p.leg,headR:p.headR,hipW:p.hipW});
  if(v.extras?.includes('wings')) {
    const feathers=actorMesh('hawk',v.secondary,()=>HB.chest);
    const attr=feathers.getAttribute('position');
    for(let i=0;i<attr.count;i++){const x=attr.getX(i),z=attr.getZ(i);attr.setXYZ(i,x*.22,1.43+Math.abs(x)*.12+z*.13,-.18-Math.abs(x)*.07);}
    feathers.scale(restScale,restScale,restScale);feathers.computeVertexNormals();b.mesh(feathers);
  }
  if(id==='boss.bellwarden') {
    for(const side of [-1,1]) { const joint=side<0?HB.shR:HB.shL;
      b.part(cyl(.12,.22,.26,12),joint,0xb0915b,[side*.05,-.05,0]);b.part(ball(.075),joint,0x493a2e,[side*.05,-.22,0]); }
  }
  if(look==='abbot') {
    for(let i=0;i<7;i++) {const a=i*Math.PI*2/7;b.part(cone(.075,.6,9),HB.hips,0x52645c,[Math.cos(a)*.19,-.46,Math.sin(a)*.2],[Math.PI+.2*Math.cos(a),0,.20*Math.sin(a)]);}
  }
  const height=restScale*1.91;
  return b.build(key,'humanoid',{height,chestY:restScale*1.36,stride:.84*scale,head:HB.head,handR:HB.haR,handL:HB.haL,focus});
}
const quadrupedParents=[-1,0,1,2,3,4,2,6,2,8,1,10,1,12,1,14,15];
const quadrupedRest=[[0,0,0],[0,.77,-.42],[0,.84,.29],[0,.95,.48],[0,1.12,.76],[0,1.01,.87],[.16,.76,.37],[.16,.40,.35],[-.16,.76,.37],[-.16,.40,.35],[.16,.75,-.46],[.16,.38,-.46],[-.16,.75,-.46],[-.16,.38,-.46],[0,.79,-.62],[0,.65,-.83],[0,.53,-1.03]];
function castBeast(key:string,v:VisualDef,look:ActorLook,id:string,low:boolean):RigTemplate {
  const b=new Builder(), c=palette(v), k=v.build==='huge'?1.23:v.build==='slim'?.85:1;
  addJoints(b,Object.keys(BB),quadrupedParents,quadrupedRest,k);
  const [source,factor]=look==='bull'?['bull_a',.39] as const:look==='mounted'?['horse',.273] as const:look==='ram'?['goat_male',39] as const:look==='mite'?['mite',.62] as const:['wolf',.48] as const;
  const g=actorMesh(source,v.primary,undefined,low);g.scale(factor*k,factor*k,factor*k);b.mesh(g);
  let height=1.4*k, handR:number=BB.jaw,handL:number=BB.head, focus:Focus=null;
  if(look==='bull') {
    for(const side of [-1,1]) {b.part(new THREE.TorusGeometry(.115,.026,6,12),BB.head,c.metal,[side*.22*k,.08*k,.20*k],[0,Math.PI/2,0]);}
    b.part(new THREE.TorusGeometry(.065*k,.015*k,6,12),BB.jaw,0xd8ad65,[0,-.065*k,.24*k]);
  }
  if(look==='mounted') {
    const rs=k*.73,seat=[0,.47*k,-.12*k];
    const start=addJoints(b,Object.keys(HB),actorParents,actorRest,rs,BB.front,seat);
    addOutfit(b,id==='boss.unbridled'?'court':'ranger',v,rs,seat,j=>j+start,low);
    handR=start+HB.haR;handL=start+HB.haL;
    fittedGear(b,'shortbow',handL,v,rs,true);focus={bone:handL,off:[0,.02,.07]};
    b.part(ball(.3,2),BB.front,0x665042,[0,.13*k,-.37*k],[0,0,0],[1,.42,1.45]);height=seat[1]+rs*1.91;
  }
  return b.build(key,'beast',{height,chestY:.82*k,stride:.78*k,handR,handL,head:look==='mounted'?17+HB.head:BB.head,focus});
}
function castFlock(key:string,v:VisualDef,look:ActorLook,low:boolean):RigTemplate {
  const b=new Builder();b.bone('root',-1,0,0,0);const ground=look==='leech',single=look==='shrike';
  for(let i=0;i<SWARM_MEMBERS;i++) {
    const m=b.bone('member'+i,0,0,ground?.06:1,0);
    b.bone('left'+i,m,.045,0,0);b.bone('right'+i,m,-.045,0,0);
    if(single && i>0)continue;
    const g=actorMesh(ground?'leech':single?'crow':low?'bat-low':'bat',v.primary,j=>m+j);
    if(ground){g.rotateX(Math.PI/2);g.scale(.25,.13,.34);}else {const scale=single?.17:.065;g.scale(scale,scale,scale);}
    g.translate(0,ground?.065:1,0);b.mesh(g);
  }
  return b.build(key,'swarm',{height:ground?.24:1.4,chestY:ground?.13:1,stride:.64,head:1,handR:1,handL:1,focus:null});
}
function buildCastModel(key:string,v:VisualDef,look:ActorLook,low:boolean,id:string):RigTemplate|undefined {
  if(look==='dross' || look==='stone') return buildGolem(key,v,look==='dross',low);
  if(look==='serpent'||look==='iceQueen')return buildSerpent(key,v,true,look==='iceQueen',low);
  if(outfitParts(look).length || look==='abbot') return castHumanoid(key,v,look,id,low);
  if(['bull','mounted','wolf','ram','mite'].includes(look)) return castBeast(key,v,look,id,low);
  if(['bat','shrike','leech'].includes(look)) return castFlock(key,v,look,low);
  return undefined;
}

function visualKey(v: VisualDef): string {
  return [v.archetype, v.build ?? '', v.primary, v.secondary, v.glow ?? '', v.weapon ?? '', v.headgear ?? '', (v.extras ?? []).join('+')].join('|');
}

/** builds and caches rig templates per distinct VisualDef (scale is applied per actor, not baked) */
export class RigLibrary {
  private readonly cache = new Map<string, RigTemplate>();
  get(v: VisualDef, defId = '', classKey?: ClassKey, low=false, explicitModel?:string): RigTemplate {
    const id=sourceModel(explicitModel??(classKey?unitObject(classKey)?.model??classKey:unitObject(defId)?.model??routeEnemy(defId)??defId));
    const look=(typeof DUNGEONRUSH_REFERENCE_GALLERY!=='undefined' && DUNGEONRUSH_REFERENCE_GALLERY)?undefined:classKey?classOutfits[id as typeof classKey]:enemyLooks.get(id)??(v.archetype==='humanoid'?'levy':undefined);
    const useLow=low;
    const form = (typeof DUNGEONRUSH_REFERENCE_GALLERY!=='undefined' && DUNGEONRUSH_REFERENCE_GALLERY)?referenceForm(v, defId, classKey):'guard';
    const key = visualKey(v) + '|' + (look??form) + (!classKey&&!defId?'|custom':'') + (useLow?'|low':'');
    let t = this.cache.get(key);
    if (!t) {
      const replacement=look && buildCastModel(key,v,look,useLow,classKey||defId||'@custom');
      if (replacement) t=replacement;
      else switch (v.archetype) {
        case 'beast': t = buildBeast(key, v); break;
        case 'floater': t = buildFloater(key, v); break;
        case 'golem': t = buildGolem(key, v, false, low); break;
        case 'serpent': t = buildSerpent(key, v); break;
        case 'swarm': t = buildSwarm(key, v); break;
        default: t = (typeof DUNGEONRUSH_REFERENCE_GALLERY!=='undefined' && DUNGEONRUSH_REFERENCE_GALLERY)?buildHumanoid(key,v,form):castHumanoid(key,v,'levy',defId,low);
      }
      bakeContactShade(t.body,t.height,low);
      t.look=look;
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
