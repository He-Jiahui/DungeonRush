import * as THREE from 'three';
import { PartSet } from './parts';

/**
 * Procedural props of the ranged classes' zone shows (bound fiends, traps, storm posts, falling arrows) and the snare
 * aura. Every prop is one static merged geometry (lit body + unlit glow) in an immediate-mode pool: a show asks for
 * next() each frame and places it; anything not asked for is hidden at end(). Articulated props are split into parts
 * whose pivot sits at the local origin (arms at the shoulder, jaw halves on the hinge line). Original shapes only.
 */

export interface PropItem {
  readonly group: THREE.Group;
  readonly bodyMat: THREE.MeshStandardMaterial;
  readonly glowMat: THREE.MeshBasicMaterial | null;
}

const box = (x: number, y: number, z: number): THREE.BufferGeometry => new THREE.BoxGeometry(x, y, z);
const cyl = (rt: number, rb: number, h: number, seg = 7): THREE.BufferGeometry => new THREE.CylinderGeometry(rt, rb, h, seg);
const cone = (r: number, h: number, seg = 5): THREE.BufferGeometry => new THREE.ConeGeometry(r, h, seg);
const ball = (r: number, detail = 1): THREE.BufferGeometry => new THREE.IcosahedronGeometry(r, detail);
const oct = (r: number): THREE.BufferGeometry => new THREE.OctahedronGeometry(r, 0);
const dodeca = (r: number): THREE.BufferGeometry => new THREE.DodecahedronGeometry(r, 0);

/** immediate-mode pool of one prop: each item owns its material clones so it can fade (alpha hash) and pulse its glow */
export class PropPool {
  private readonly items: PropItem[] = [];
  private used = 0;
  constructor(parent: THREE.Object3D, n: number, private readonly geo: { body: THREE.BufferGeometry | null; glow: THREE.BufferGeometry | null }, body: THREE.MeshStandardMaterial, glow: THREE.MeshBasicMaterial, shadow: boolean) {
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const bodyMat = body.clone();
      if (geo.body) {
        const m = new THREE.Mesh(geo.body, bodyMat);
        m.castShadow = shadow;
        m.receiveShadow = true;
        m.frustumCulled = false;
        g.add(m);
      }
      let glowMat: THREE.MeshBasicMaterial | null = null;
      if (geo.glow) {
        glowMat = glow.clone();
        const m = new THREE.Mesh(geo.glow, glowMat);
        m.frustumCulled = false;
        g.add(m);
      }
      g.visible = false;
      parent.add(g);
      this.items.push({ group: g, bodyMat, glowMat });
    }
  }
  begin(): void {
    this.used = 0;
  }
  /** the next free item, shown, reset to full opacity and unit glow (null when the pool is spent this frame) */
  next(): PropItem | null {
    if (this.used >= this.items.length) return null;
    const it = this.items[this.used++];
    it.group.visible = true;
    it.group.rotation.set(0, 0, 0);
    it.group.scale.set(1, 1, 1);
    it.bodyMat.opacity = 1;
    if (it.glowMat) {
      it.glowMat.opacity = 1;
      it.glowMat.color.setScalar(1);
    }
    return it;
  }
  end(): void {
    for (let i = this.used; i < this.items.length; i++) this.items[i].group.visible = false;
  }
  dispose(): void {
    for (const it of this.items) {
      it.group.removeFromParent();
      it.bodyMat.dispose();
      it.glowMat?.dispose();
    }
    this.geo.body?.dispose();
    this.geo.glow?.dispose();
  }
}

/** set an item's fade (alpha-hashed, so it needs no sorting) and glow strength */
export function propLook(it: PropItem, alpha: number, glow: number): void {
  const a = Math.max(0, Math.min(1, alpha));
  it.bodyMat.opacity = a;
  if (it.glowMat) {
    it.glowMat.opacity = a;
    it.glowMat.color.setScalar(Math.max(0, glow));
  }
}

/** many copies of one small rigid mesh (falling and stuck arrows): one instanced draw */
export class InstPool {
  readonly mesh: THREE.InstancedMesh;
  private used = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  constructor(parent: THREE.Object3D, readonly capacity: number, geo: THREE.BufferGeometry, mat: THREE.Material) {
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.count = 0;
    parent.add(this.mesh);
  }
  begin(): void {
    this.used = 0;
  }
  /** place one copy pointing its +Z along (yaw, pitch) */
  add(x: number, y: number, z: number, yaw: number, pitch: number, scale: number): boolean {
    if (this.used >= this.capacity) return false;
    this.e.set(pitch, yaw, 0, 'YXZ');
    this.m.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e), this.s.set(scale, scale, scale));
    this.mesh.setMatrixAt(this.used++, this.m);
    return true;
  }
  end(): void {
    this.mesh.count = this.used;
    if (this.used > 0) this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
  }
}

// ───────────────────────── shapes ─────────────────────────

const HIDE = 0xc8325a;
const HIDE_D = 0x380f18;
const HORN = 0xd8c4a0;
const EMBERG = 0xffb060;
const GLOWK = 2.6;

function coalhound(): PartSet {
  const p=new PartSet();
  p.add(ball(.35),HIDE_D,[0,.61,0],[0,0,0],[.67,.85,1.7]);
  p.add(ball(.24),HIDE,[0,.86,.4]); p.add(box(.23,.15,.28),HIDE_D,[0,.79,.59]);
  p.add(cone(.09,.65),HIDE,[0,.66,-.64],[-1.15,0,0]);
  for(const side of [-1,1]) {
    p.add(cone(.095,.24,3),HIDE_D,[side*.15,1.07,.33],[-.3,0,side*.2]);
    p.add(oct(.034),EMBERG,[side*.148,.89,.58],[0,0,0],[1,.7,1],2);
    for(const z of [-.32,.31]) { p.add(cyl(.085,.055,.48),HIDE,[side*.15,.31,z]); p.add(box(.13,.09,.19),HIDE_D,[side*.15,.08,z+.04]); }
  }
  for(let i=0;i<4;i++)p.add(oct(.07),EMBERG,[0,.87,.24-i*.14],[0,0,0],[1,.4,1.3],1.5);
  return p;
}
function emberling(): PartSet {
  const p=new PartSet();p.add(oct(.2),HIDE,[0,.21,0],[0,0,0],[.8,1,.8]);
  p.add(cone(.14,.32,5),EMBERG,[0,.39,-.08],[-.5,0,.15],[1,1,1],1.6);
  for(const side of [-1,1])p.add(oct(.03),0xffdc80,[side*.07,.24,.12],[0,0,0],[1,.8,1],2);
  return p;
}
function preyRing(fangs:boolean): PartSet {
  const p=new PartSet();for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    p.add(new THREE.TorusGeometry(1,.022,4,14,1.23),0xd8443a,[0,0,0],[Math.PI/2,0,a],[1,1,1],1.2);
    if(fangs)p.add(cone(.07,.24,3),0xd8443a,[Math.sin(a)*.9,0,Math.cos(a)*.9],[-Math.PI/2,0,-a],[1,1,1],1.2);
  }return p;
}
/** a crouched horned fiend (≈0.8 m) facing +Z, origin at its haunches; arms are separate (FIEND_SHOULDER) */
export const FIEND_SHOULDER: readonly [number, number, number] = [0.17, 0.36, 0.1];
function fiendBody(): PartSet {
  const s = new PartSet();
  s.add(ball(0.2), HIDE, [0, 0.22, 0.02], [0.5, 0, 0], [1, 1.25, 0.9]);
  s.add(ball(0.15), HIDE_D, [0, 0.08, -0.04], [0, 0, 0], [1.1, 0.8, 1]);
  // head pushed forward, a short snout and a jaw hanging open
  s.add(ball(0.12), HIDE, [0, 0.46, 0.16]);
  s.add(box(0.11, 0.07, 0.12), HIDE_D, [0, 0.43, 0.27], [0.2, 0, 0]);
  s.add(box(0.1, 0.03, 0.1), HIDE_D, [0, 0.37, 0.25], [0.45, 0, 0]);
  for (const sx of [-1, 1]) {
    // swept horns (two segments) and pointed ears
    s.add(cone(0.035, 0.18, 5), HORN, [sx * 0.08, 0.57, 0.12], [-0.7, 0, -sx * 0.5]);
    s.add(cone(0.022, 0.12, 4), HORN, [sx * 0.15, 0.64, 0.03], [-1.6, 0, -sx * 0.4]);
    s.add(cone(0.03, 0.1, 3), HIDE_D, [sx * 0.12, 0.5, 0.1], [0, 0, -sx * 1.3]);
    // crouched hind legs: thigh forward, shin back, clawed foot
    s.add(cyl(0.06, 0.05, 0.2, 5), HIDE, [sx * 0.12, 0.08, 0.06], [-1.0, 0, 0]);
    s.add(cyl(0.045, 0.035, 0.18, 5), HIDE_D, [sx * 0.13, -0.02, -0.02], [0.6, 0, 0]);
    s.add(box(0.07, 0.03, 0.12), HIDE_D, [sx * 0.13, -0.1, 0.04]);
    for (let k = -1; k <= 1; k++) s.add(cone(0.012, 0.06, 3), HORN, [sx * 0.13 + k * 0.022, -0.1, 0.11], [Math.PI / 2, 0, 0]);
  }
  // spine ridge and a whip tail curling back and down
  for (let i = 0; i < 4; i++) s.add(cone(0.025, 0.08, 4), HORN, [0, 0.36 - i * 0.08, -0.12 - i * 0.02], [-0.9, 0, 0]);
  s.add(cone(0.05, 0.32, 5), HIDE, [0, 0.0, -0.24], [-2.0, 0, 0]);
  s.add(cone(0.03, 0.26, 4), HIDE_D, [0.05, -0.12, -0.44], [-2.4, 0.3, 0]);
  // glow: eyes, the maw, ember seams on the back, a burning tail tip
  for (const sx of [-1, 1]) s.add(box(0.035, 0.018, 0.02), 0xffd070, [sx * 0.045, 0.48, 0.27], [0, 0, sx * 0.3], [1, 1, 1], GLOWK * 1.5);
  s.add(box(0.07, 0.015, 0.06), EMBERG, [0, 0.395, 0.27], [0.3, 0, 0], [1, 1, 1], GLOWK);
  s.add(box(0.02, 0.18, 0.02), EMBERG, [0.05, 0.25, -0.16], [0.5, 0, 0.2], [1, 1, 1], GLOWK * 0.9);
  s.add(box(0.02, 0.14, 0.02), EMBERG, [-0.06, 0.2, -0.15], [0.5, 0, -0.3], [1, 1, 1], GLOWK * 0.9);
  s.add(oct(0.045), 0xffb060, [0.07, -0.2, -0.56], [0, 0, 0], [1, 1.6, 1], GLOWK * 1.4, 1);
  return s;
}
/** one fiend arm hanging along -Y from the shoulder pivot, three hooked claws at the end */
function fiendArm(): PartSet {
  const s = new PartSet();
  s.add(ball(0.05, 0), HIDE, [0, 0, 0]);
  s.add(cyl(0.045, 0.038, 0.18, 5), HIDE, [0, -0.09, 0]);
  s.add(cyl(0.038, 0.03, 0.17, 5), HIDE_D, [0, -0.26, 0.02], [0.25, 0, 0]);
  s.add(box(0.07, 0.05, 0.07), HIDE_D, [0, -0.36, 0.05]);
  for (let k = -1; k <= 1; k++) {
    s.add(cone(0.014, 0.11, 3), HORN, [k * 0.025, -0.41, 0.09], [Math.PI * 0.75, 0, 0]);
    s.add(cone(0.008, 0.04, 3), EMBERG, [k * 0.025, -0.46, 0.13], [Math.PI * 0.75, 0, 0], [1, 1, 1], GLOWK);
  }
  return s;
}

/** the summoned colossus: a fiend torso (≈3.4 m) standing out of the floor, origin at floor level, facing +Z */
export const COLOSSUS_SHOULDER: readonly [number, number, number] = [1.05, 2.3, 0.1];
function colossusBody(): PartSet {
  const s = new PartSet();
  // a molten skirt where the body leaves the rift
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    s.add(cone(0.32, 0.9, 4), HIDE_D, [Math.sin(a) * 0.7, 0.2, Math.cos(a) * 0.55], [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5]);
  }
  s.add(cyl(0.62, 0.8, 0.9, 8), HIDE_D, [0, 0.45, 0], [0, 0, 0], [1, 1, 0.8]);
  s.add(ball(0.85), HIDE, [0, 1.35, 0], [0, 0, 0], [1, 0.9, 0.75]);
  s.add(ball(1.0), HIDE, [0, 2.05, 0.1], [0.15, 0, 0], [1.25, 0.85, 0.8]);
  for (const sx of [-1, 1]) s.add(ball(0.5), HIDE_D, [sx * 0.95, 2.35, 0.05], [0, 0, 0], [1, 0.8, 1]);
  // a heavy head pushed low and forward, with a long jaw and curling horns
  s.add(ball(0.42), HIDE, [0, 2.75, 0.55], [0.2, 0, 0], [1, 0.9, 1.05]);
  s.add(box(0.5, 0.26, 0.46), HIDE_D, [0, 2.6, 0.92], [0.25, 0, 0]);
  s.add(box(0.46, 0.12, 0.4), HIDE_D, [0, 2.38, 0.86], [0.55, 0, 0]);
  for (const sx of [-1, 1]) {
    s.add(cone(0.16, 0.7, 6), HORN, [sx * 0.42, 3.02, 0.42], [-0.35, 0, -sx * 1.05]);
    s.add(cone(0.11, 0.6, 5), HORN, [sx * 0.85, 3.3, 0.25], [-0.9, 0, -sx * 0.35]);
    s.add(cone(0.06, 0.4, 4), HORN, [sx * 0.98, 3.6, 0.02], [-1.9, 0, sx * 0.3]);
    for (let k = 0; k < 3; k++) s.add(cone(0.04, 0.14, 3), HORN, [sx * (0.16 - k * 0.05), 2.46, 1.1], [Math.PI, 0, 0]);
  }
  for (let i = 0; i < 5; i++) s.add(cone(0.12, 0.5, 4), HORN, [0, 2.7 - i * 0.42, -0.55 + i * 0.03], [-1.0, 0, 0]);
  // glow: burning eyes, the maw, molten seams across the chest and the skirt
  for (const sx of [-1, 1]) s.add(box(0.13, 0.05, 0.04), 0xffd070, [sx * 0.15, 2.82, 0.92], [0, 0, sx * 0.3], [1, 1, 1], GLOWK * 1.6);
  s.add(box(0.38, 0.05, 0.3), EMBERG, [0, 2.48, 0.9], [0.4, 0, 0], [1, 1, 1], GLOWK * 1.3);
  for (const [x, y, rz, h] of [[-0.35, 2.0, 0.5, 0.7], [0.3, 1.9, -0.4, 0.8], [0.0, 1.55, 0.1, 0.6], [-0.2, 1.2, -0.6, 0.5], [0.25, 1.1, 0.7, 0.45]]) {
    s.add(box(0.07, h, 0.05), EMBERG, [x, y, 0.72 - Math.abs(y - 1.8) * 0.15], [0.2, 0, rz], [1, 1, 1], GLOWK * 1.1);
  }
  s.add(cyl(0.82, 0.86, 0.1, 10), 0xff5a1f, [0, 0.08, 0], [0, 0, 0], [1, 1, 0.8], GLOWK, 1);
  return s;
}
function colossusArm(): PartSet {
  const s = new PartSet();
  s.add(ball(0.42), HIDE_D, [0, 0, 0]);
  s.add(cyl(0.32, 0.27, 1.0, 7), HIDE, [0, -0.5, 0]);
  s.add(ball(0.3), HIDE_D, [0, -1.0, 0]);
  s.add(cyl(0.3, 0.36, 0.95, 7), HIDE, [0, -1.45, 0.05]);
  s.add(dodeca(0.46), HIDE_D, [0, -2.0, 0.08], [0.3, 0.2, 0], [1, 1.05, 1.15]);
  for (let k = -1; k <= 1; k++) s.add(cone(0.07, 0.3, 4), HORN, [k * 0.2, -2.0, 0.5], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 3; k++) s.add(cone(0.06, 0.24, 3), HORN, [0, -0.3 - k * 0.45, -0.3], [-1.9, 0, 0]);
  s.add(box(0.06, 0.8, 0.05), EMBERG, [0.12, -1.45, 0.38], [0.05, 0, 0.15], [1, 1, 1], GLOWK);
  s.add(box(0.05, 0.5, 0.05), EMBERG, [-0.15, -0.5, 0.3], [0, 0, -0.2], [1, 1, 1], GLOWK * 0.8);
  s.add(box(0.3, 0.06, 0.05), EMBERG, [0, -1.95, 0.5], [0, 0, 0], [1, 1, 1], GLOWK * 1.2);
  return s;
}

/** a torn ring of brimstone shards around a molten pool, radius 1 at scale 1 */
function riftRing(): PartSet {
  const s = new PartSet();
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + (i % 2) * 0.1;
    const r = 0.95 + (i % 3) * 0.05;
    const h = 0.28 + ((i * 7) % 5) * 0.06;
    s.add(cone(0.14, h, 4), i % 2 ? HIDE_D : 0x2a1a1c, [Math.sin(a) * r, h * 0.35, Math.cos(a) * r], [Math.cos(a) * 0.55, a, -Math.sin(a) * 0.55]);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    s.add(dodeca(0.1), 0x2a1a1c, [Math.sin(a) * 1.08, 0.03, Math.cos(a) * 1.08], [a, a * 2, 0], [1.4, 0.5, 1]);
  }
  s.add(cyl(0.9, 0.9, 0.03, 16), 0xff6a24, [0, 0.025, 0], [0, 0, 0], [1, 1, 1], GLOWK * 0.9);
  s.add(cyl(0.45, 0.45, 0.035, 12), 0xffd08a, [0, 0.03, 0], [0, 0, 0], [1, 1, 1], GLOWK * 1.2);
  return s;
}

const IRON = 0x3a3c3e;
const IRON_D = 0x232426;
/** the jaw trap's base: a plate, the pressure pan, hinge springs and a staked chain; radius ≈0.42 */
function jawBase(): PartSet {
  const s = new PartSet();
  s.add(cyl(0.12, 0.14, 0.04, 10), IRON, [0, 0.02, 0]);
  s.add(box(0.84, 0.035, 0.08), IRON_D, [0, 0.018, 0]);
  for (const sx of [-1, 1]) {
    s.add(new THREE.TorusGeometry(0.05, 0.016, 4, 8), IRON, [sx * 0.43, 0.05, 0], [0, Math.PI / 2, 0]);
    s.add(new THREE.TorusGeometry(0.05, 0.016, 4, 8), IRON, [sx * 0.47, 0.05, 0], [0, Math.PI / 2, 0]);
  }
  for (let i = 0; i < 4; i++) s.add(new THREE.TorusGeometry(0.03, 0.01, 3, 6), IRON_D, [0.52 + i * 0.05, 0.015, -0.12 - i * 0.03], [Math.PI / 2, 0, i % 2 ? Math.PI / 2 : 0]);
  s.add(cone(0.025, 0.2, 4), 0x4a3a28, [0.72, 0.04, -0.25], [Math.PI, 0, 0]);
  s.add(cyl(0.07, 0.07, 0.012, 10), 0xd8ff8a, [0, 0.045, 0], [0, 0, 0], [1, 1, 1], GLOWK * 0.8);
  return s;
}
/** one toothed jaw: a semicircle in the XY plane from (r,0,0) over (0,r,0) to (-r,0,0); the hinge is the X axis */
export const JAW_R = 0.4;
function jawHalf(): PartSet {
  const s = new PartSet();
  s.add(new THREE.TorusGeometry(JAW_R, 0.02, 4, 14, Math.PI), IRON, [0, 0, 0]);
  for (let i = 1; i < 10; i++) {
    const a = (i / 10) * Math.PI;
    s.add(cone(0.022, 0.08, 3), 0xc8ccc8, [Math.cos(a) * JAW_R * 0.93, Math.sin(a) * JAW_R * 0.93, 0], [0, 0, a + Math.PI / 2]);
  }
  s.add(new THREE.TorusGeometry(JAW_R * 0.9, 0.006, 3, 14, Math.PI), 0xd8ff8a, [0, 0, 0.012], [0, 0, 0], [1, 1, 1], GLOWK * 0.7);
  return s;
}

/** a banded powder cask (≈0.75 m) with a lit fuse; FUSE_TIP is where the spark sits */
export const FUSE_TIP: readonly [number, number, number] = [0.12, 0.92, 0.06];
function cask(): PartSet {
  const s = new PartSet();
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const y = (i / 8) * 0.72;
    const b = Math.sin((i / 8) * Math.PI);
    prof.push(new THREE.Vector2(0.24 + 0.06 * b, y));
  }
  s.add(new THREE.LatheGeometry(prof, 10), 0x6a4626, [0, 0, 0]);
  s.add(cyl(0.245, 0.245, 0.02, 10), 0x4a301a, [0, 0.72, 0]);
  s.add(cyl(0.245, 0.245, 0.02, 10), 0x4a301a, [0, 0.0, 0]);
  for (const y of [0.1, 0.36, 0.62]) {
    const r = 0.24 + 0.06 * Math.sin((y / 0.72) * Math.PI) + 0.008;
    s.add(cyl(r, r, 0.04, 12), IRON_D, [0, y, 0]);
  }
  s.add(cyl(0.035, 0.04, 0.05, 6), IRON, [0.08, 0.75, 0.04]);
  s.add(cyl(0.01, 0.01, 0.16, 4), 0x2a2620, [0.1, 0.83, 0.05], [0.2, 0, -0.3]);
  // a painted powder chevron and the burning fuse tip
  s.add(box(0.03, 0.2, 0.01), 0xffe08a, [-0.05, 0.36, 0.295], [0, 0, 0.55], [1, 1, 1], GLOWK * 0.6);
  s.add(box(0.03, 0.2, 0.01), 0xffe08a, [0.05, 0.36, 0.295], [0, 0, -0.55], [1, 1, 1], GLOWK * 0.6);
  s.add(oct(0.03), 0xffc070, [FUSE_TIP[0], FUSE_TIP[1], FUSE_TIP[2]], [0, 0, 0], [1, 1.4, 1], GLOWK * 1.8, 1);
  return s;
}

/** an arrow of the volley pointing along +Z, tip at the origin (so a stuck arrow's tip sits on the floor) */
function volleyArrow(): THREE.BufferGeometry {
  return new PartSet()
    .add(cyl(0.016, 0.016, 0.8, 4), 0x5a4028, [0, 0, -0.42], [Math.PI / 2, 0, 0])
    .add(cone(0.045, 0.14, 4), 0xd0d4d8, [0, 0, -0.04], [Math.PI / 2, 0, 0], [1, 1, 0.5])
    .add(box(0.11, 0.006, 0.15), 0xa8d878, [0, 0, -0.74])
    .add(box(0.006, 0.11, 0.15), 0xe8f0d0, [0, 0, -0.74])
    .build().body as THREE.BufferGeometry;
}

const WOOD = 0x5a4430;
const WOOD_D = 0x3a2a1e;
const STORM = 0x9ff0ff;
/** a carved storm-post (≈2.4 m), origin at the floor; POST_CROWN is the stone in its forked crown */
export const POST_CROWN = 2.45;
function stormPost(): PartSet {
  const s = new PartSet();
  s.add(cyl(0.13, 0.17, 2.2, 7), WOOD, [0, 1.1, 0]);
  for (const y of [0.25, 0.95, 1.65]) s.add(cyl(0.185, 0.19, 0.09, 7), WOOD_D, [0, y, 0]);
  // a carved face looking out of the post, two short arms hung with charms
  s.add(box(0.26, 0.34, 0.12), WOOD_D, [0, 1.3, 0.12]);
  s.add(box(0.06, 0.12, 0.08), WOOD, [0, 1.27, 0.2]);
  s.add(box(0.5, 0.07, 0.07), WOOD_D, [0, 1.85, 0], [0, 0, 0.08]);
  for (const sx of [-1, 1]) {
    s.add(box(0.012, 0.22, 0.012), 0x2a2620, [sx * 0.23, 1.72, 0]);
    s.add(oct(0.035), 0xd8d0b8, [sx * 0.23, 1.6, 0], [0, 0, 0], [1, 1.6, 1]);
  }
  // the forked crown cradling a storm stone
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    s.add(cone(0.05, 0.42, 4), WOOD_D, [Math.sin(a) * 0.1, 2.32, Math.cos(a) * 0.1], [Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45]);
  }
  // glow: the carved grooves, the face's eyes and mouth, the crown stone
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    s.add(box(0.02, 0.5, 0.02), STORM, [Math.sin(a) * 0.165, 0.6, Math.cos(a) * 0.165], [0, a, 0], [1, 1, 1], GLOWK * 0.8);
  }
  for (const sx of [-1, 1]) s.add(box(0.05, 0.025, 0.02), STORM, [sx * 0.065, 1.38, 0.185], [0, 0, 0], [1, 1, 1], GLOWK * 1.4);
  s.add(box(0.12, 0.025, 0.02), STORM, [0, 1.2, 0.185], [0, 0, 0], [1, 1, 1], GLOWK);
  s.add(oct(0.12), STORM, [0, POST_CROWN, 0], [0, 0.4, 0], [1, 1.35, 1], GLOWK * 1.5);
  return s;
}
/** the great post (≈3.9 m) with antler tines and a ring of standing stones; GREAT_CROWN is its storm stone */
export const GREAT_CROWN = 3.95;
function greatPost(): PartSet {
  const s = new PartSet();
  s.add(cyl(0.2, 0.3, 3.5, 8), WOOD, [0, 1.75, 0]);
  for (const y of [0.3, 1.1, 1.9, 2.7]) s.add(cyl(0.29, 0.31, 0.12, 8), WOOD_D, [0, y, 0]);
  s.add(box(0.4, 0.5, 0.18), WOOD_D, [0, 2.25, 0.2]);
  s.add(box(0.4, 0.5, 0.18), WOOD_D, [0, 2.25, -0.2]);
  s.add(box(0.9, 0.1, 0.1), WOOD_D, [0, 3.05, 0]);
  // antler tines branching out of the crown
  for (const sx of [-1, 1]) {
    s.add(cone(0.06, 0.8, 5), HORN, [sx * 0.3, 3.75, 0], [0, 0, -sx * 0.7]);
    s.add(cone(0.04, 0.45, 4), HORN, [sx * 0.5, 4.1, 0.08], [0.3, 0, -sx * 0.2]);
    s.add(cone(0.035, 0.35, 4), HORN, [sx * 0.25, 3.95, -0.1], [-0.4, 0, -sx * 0.25]);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    s.add(dodeca(0.24), 0x4a4e52, [Math.sin(a) * 0.85, 0.14, Math.cos(a) * 0.85], [a, 0, 0.2], [0.8, 1.3, 0.8]);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    s.add(box(0.025, 0.9, 0.025), STORM, [Math.sin(a) * 0.27, 1.0, Math.cos(a) * 0.27], [0, a, 0], [1, 1, 1], GLOWK * 0.8);
  }
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) s.add(box(0.07, 0.03, 0.02), STORM, [sx * 0.09, 2.36, sz * 0.3], [0, 0, 0], [1, 1, 1], GLOWK * 1.4);
  s.add(oct(0.2), STORM, [0, GREAT_CROWN, 0], [0, 0.4, 0], [1, 1.4, 1], GLOWK * 1.6);
  return s;
}

/** every pool the zone shows and the snare aura draw from */
export class ClassProps {
  readonly hound: PropPool; readonly sprite: PropPool; readonly hawk: PropPool; readonly prey: PropPool; readonly markedPrey: PropPool;
  readonly fiend: PropPool;
  readonly fiendArm: PropPool;
  readonly colossus: PropPool;
  readonly colossusArm: PropPool;
  readonly rift: PropPool;
  readonly jawBase: PropPool;
  readonly jawHalf: PropPool;
  readonly cask: PropPool;
  readonly post: PropPool;
  readonly greatPost: PropPool;
  readonly arrows: InstPool;
  private readonly pools: PropPool[];
  private readonly bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.12, flatShading: true, alphaHash: true });
  private readonly glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, alphaHash: true });
  private readonly arrowMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2, flatShading: true });

  constructor(parent: THREE.Object3D) {
    const P = (n: number, s: PartSet, shadow: boolean): PropPool => new PropPool(parent, n, s.build(), this.bodyMat, this.glowMat, shadow);
    this.hound=P(5,coalhound(),true); this.sprite=P(35,emberling(),false);
    this.prey=P(3,preyRing(false),false); this.markedPrey=P(3,preyRing(true),false);
    const hawk = new PartSet();
    hawk.add(oct(0.22), 0xc09952, [0, 0, 0], [0, 0, 0], [0.62, 0.67, 1.8]);
    hawk.add(ball(0.105), 0xf0d890, [0, 0.09, 0.28]);
    hawk.add(cone(0.056, 0.14), 0x4b3925, [0, 0.055, 0.39], [Math.PI * 0.64, 0, 0]);
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++)
        hawk.add(
          oct(0.23),
          i === 0 ? 0xe8ca80 : 0x826941,
          [side * (0.17 + i * 0.1), 0.02 + i * 0.014, -i * 0.09],
          [0, side * (0.42 + i * 0.12), side * 0.1],
          [1.12, 0.1, 0.48],
        );
    this.hawk = P(20, hawk, true);
    this.fiend = P(8, fiendBody(), true);
    this.fiendArm = P(16, fiendArm(), false);
    this.colossus = P(2, colossusBody(), true);
    this.colossusArm = P(4, colossusArm(), true);
    this.rift = P(6, riftRing(), false);
    this.jawBase = P(12, jawBase(), false);
    this.jawHalf = P(24, jawHalf(), false);
    this.cask = P(6, cask(), true);
    this.post = P(6, stormPost(), true);
    this.greatPost = P(2, greatPost(), true);
    this.arrows = new InstPool(parent, 160, volleyArrow(), this.arrowMat);
    this.pools = [this.hound,this.sprite,this.hawk,this.prey,this.markedPrey,this.fiend, this.fiendArm, this.colossus, this.colossusArm, this.rift, this.jawBase, this.jawHalf, this.cask, this.post, this.greatPost];
  }
  begin(): void {
    for (const p of this.pools) p.begin();
    this.arrows.begin();
  }
  end(): void {
    for (const p of this.pools) p.end();
    this.arrows.end();
  }
  /** show one of each so every program compiles during warm-up */
  warm(): void {
    for (const p of this.pools) {
      p.begin();
      p.next();
    }
    this.arrows.begin();
    this.arrows.add(0, -50, 0, 0, 0, 1);
    this.arrows.end();
  }
  dispose(): void {
    for (const p of this.pools) p.dispose();
    this.arrows.dispose();
    this.bodyMat.dispose();
    this.glowMat.dispose();
    this.arrowMat.dispose();
  }
}
