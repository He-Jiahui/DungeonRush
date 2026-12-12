import * as THREE from 'three';
import { allClasses, getAbility, hasAbility } from '../core/registry';
import type { Role, Settings, Vec2 } from '../core/types';
import { resolveSignature } from '../data/signatures';
import type { VfxSignature } from '../data/sigForms';
import { signatureGeometry } from './signatureAtlas';
import { projectileJewels } from './signatureSurfaces';
import { signatureVertex, signatureFragment } from './vfx/signatureMaterial';
import type { DecalPool } from './decals';
import { ClarityGovernor } from './clarity';
import { HEAL_COLOR, SHIELD_COLOR, INTERRUPT_COLOR, ROLE_COLOR, SCHOOL_COLOR } from './palette';
const signatures = new Map<string, VfxSignature>();
export function playerSignature(id: string | undefined) {
  if (!id) return;
  if (!signatures.size)
    for (const c of allClasses())
      for (const s of c.specs ?? []) {
        const ids = new Set([...Object.values(s.kit), ...s.pool]);
        for (const id of ids) {
          if (!hasAbility(id)) continue;
          const def = getAbility(id);
          if (def.comboNext) ids.add(def.comboNext);
          signatures.set(id, resolveSignature(def, c, s));
        }
      }
  return signatures.get(id);
}
export function signatureTint(s: VfxSignature, role: Role) {
  switch (s.tint) {
    case 'class':
      return s.body;
    case 'role':
      return ROLE_COLOR[role];
    case 'heal':
      return HEAL_COLOR;
    case 'shield':
      return SHIELD_COLOR;
    case 'interrupt':
      return INTERRUPT_COLOR;
    case 'cleanse':
      return 0xd8fff4;
    case 'fire':
      return 0xffb347;
    default:
      return SCHOOL_COLOR[s.tint];
  }
}
export interface Stamp {
  s: VfxSignature;
  own: boolean;
  received: boolean;
  role: Role;
  x: number;
  y: number;
  z: number;
  yaw: number;
  width: number;
  reach: number;
  height: number;
  age: number;
  life: number;
  ground?: boolean;
  windup?: boolean;
  projectile?: boolean;
  phase?: number;
  opacity?: number;
}
export const lifeFor = (s: VfxSignature) =>
  Math.min(
    [0.18, 0.35, 0.6, 1.2][s.loudness],
    { tick: 0.18, snap: 0.28, sweep: 0.37, swell: 0.32, drop: 0.6, pulse: 0.6, hold: 1.2 }[s.beat],
  );
const sat = (v: number) => Math.max(0, Math.min(1, v));
const color = new THREE.Color();
function ink(c: THREE.Color, hex: number, own: boolean, peak: boolean, reduced: boolean) {
  c.setHex(hex);
  const L = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  if (!own) c.lerp(color.setRGB(L, L, L), 0.25);
  const gain = Math.min(own ? 1.6 : 1, (own ? (peak ? 0.8 : 0.47) : 0.3) / Math.max(0.001, L));
  c.multiplyScalar(gain * (reduced ? 0.55 : 1));
}
export class SignatureLayer {
  private atlas = new Map<string, THREE.BufferGeometry>();
  private empty = new THREE.BufferGeometry();
  private pool: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];
  sceneId = '';
  particleScale = 1;
  private used = 0;
  private live: Stamp[] = [];
  get shaderSample(){return this.pool[0];}
  constructor(parent: THREE.Object3D, private readonly time: THREE.IUniform<number>, masks: DecalPool['maskUniforms']) {
    for (const [name,size] of Object.entries({position:3,strokeCenter:3,fxSkin:4,ink:1}))
      this.empty.setAttribute(name,new THREE.Float32BufferAttribute(new Float32Array(size),size));
    this.empty.setIndex([0,0,0]);
    for (let i = 0; i < 144; i++) {
      const m = new THREE.Mesh(
        this.empty,
        new THREE.ShaderMaterial({
          name: 'Casting silk and petals',
          uniforms: {
            ...masks,
            uClock: { value: 0 },
            uPhase: { value: 0 },
            uMotes: { value: 0 },
            uGroundMask: { value: 0 },
            uSilhouette: { value: 0 },
            uFire: { value: 0 },
            uEdge: { value: 0 },
            uViewport: { value: new THREE.Vector4(0, 0, 1280, 720) },
            uWidth: { value: new THREE.Vector3(1, 1, 1) },
            uBody: { value: new THREE.Color() },
            uTint: { value: new THREE.Color() },
            uTrim: { value: new THREE.Color() },
            uAlpha: { value: 1 },
          },
          vertexShader: signatureVertex,
          fragmentShader: signatureFragment,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          forceSinglePass: true,
        }),
      );
      const viewport=m.material.uniforms.uViewport.value;
      m.onBeforeRender = renderer => {
        if(typeof renderer.getCurrentViewport === 'function')renderer.getCurrentViewport(viewport);
        else if(renderer.getRenderTarget())viewport.copy(renderer.getRenderTarget()!.viewport);
        else renderer.getViewport(viewport).multiplyScalar(renderer.getPixelRatio());
      };
      m.renderOrder = 29;
      m.visible = false;
      parent.add(m);
      this.pool.push(m);
    }
  }
  get count() {
    return this.used;
  }
  spawn(v: Stamp) {
    if (!v.windup && v.phase === undefined) {
      v.life = Math.min(v.s.form === 'skyfall' ? .24 : .18, v.life);
    }
    if (this.live.length < 120) this.live.push(v);
    else {
      const i = this.live.findIndex((p) => !p.own && !p.received && p.s.loudness < 2);
      if (i >= 0) this.live[i] = v;
    }
  }
  begin() {
    this.used = 0;
  }
  update(dt: number, focus: Vec2, g: ClarityGovernor, settings: Settings) {
    this.live.sort(
      (a, b) => Number(b.received) - Number(a.received) || Number(b.own) - Number(a.own) || b.s.loudness - a.s.loudness,
    );
    for (let i = 0; i < this.live.length;) {
      const v = this.live[i];
      if (v.age >= v.life) {
        this.live.splice(i, 1);
        continue;
      }
      this.draw(v, focus, g, settings);
      v.age += dt;
      i++;
    }
  }
  draw(v: Stamp, focus: Vec2, g: ClarityGovernor, settings: Settings) {
    const { s } = v;
    const style = g.signature(
      s,
      v.own,
      v.received,
      v,
      Math.max(v.width, v.reach),
      Math.hypot(v.x - focus.x, v.z - focus.z),
      settings,
    );
    if (style.lod >= 3 || this.used >= this.pool.length) return;
    const detail = style.lod < 2;
    const drop = s.form !== 'skyfall' ? 'whole' : v.windup ? 'marker' : v.age < 0.12 ? 'fall' : 'landing';
    const key = [
      drop,
      s.classKey,
      s.emblem,
      s.form,
      s.form === 'trap' && s.tint === 'fire',
      s.variant,
      s.carrier,
      s.flags.includes('ult'),
      s.flags.includes('pull'),
      s.flags.includes('push'),
      s.loudness > 0,
      detail,
    ].join(':');
    let geo = this.atlas.get(key);
    if (!geo) {
      geo = signatureGeometry(s, detail, drop);
      this.atlas.set(key, geo);
    }
    const m = this.pool[this.used++];
    m.geometry = geo;
    m.visible = true;
    m.rotation.y = v.yaw;
    const t = sat(v.phase ?? v.age / v.life);
    let scale = 1,
      lift = 0,
      forward = 0,
      alpha = 1;
    if (v.windup) scale = 0.2 + 0.8 * t;
    else if (v.phase !== undefined) {
      scale = s.beat === 'pulse' ? 1 - 0.065 * (1 - t) : 1;
    } else {
      switch (s.beat) {
        case 'tick':
        case 'snap': {
          const a = s.beat === 'tick' ? 0.06 : 0.04;
          scale = 0.85 + 0.15 * sat(v.age / a);
          alpha = sat((v.life - v.age) / (s.beat === 'tick' ? 0.08 : 0.18));
          break;
        }
        case 'sweep':
          scale = 0.69 + 0.31 * sat(t * 1.55);
          m.rotation.y += s.form === 'arc' ? (s.variant === 2 ? -1 : 1) * (0.5 - t) : 0;
          alpha = sat((1 - t) * 3);
          break;
        case 'drop':
          lift = 1 - sat(t * 3);
          alpha = sat((1 - t) * 3);
          break;
        case 'swell':
        case 'pulse':
          scale = 0.75 + 0.25 * t;
          alpha = sat((1 - t) * 3);
          break;
        case 'hold':
          alpha = Math.min(1, 0.2 + v.age / 0.2, (v.life - v.age) / 0.3);
          break;
      }
    }
    if (s.form === 'spin' && !v.windup && !settings.reduceMotion) m.rotation.y += (s.variant === 2 ? 1 : -1) * 2 * Math.PI * t;
    if (drop === 'marker') {
      scale = 0.7;
      lift = 0;
    }
    if (drop === 'fall') {
      lift = 1.3 * (1 - v.age / 0.12);
      scale = 1;
    }
    if (drop === 'landing') {
      lift = 0;
      scale = 0.35 + 0.65 * sat((v.age - 0.12) / 0.25);
      alpha = 1 - sat((v.age - 0.12) / 0.25);
    }
    if (s.form === 'bind' || (s.form === 'trap' && !v.ground)) scale = 1.2 - 0.36 * t;
    if (s.form === 'nova' || s.form === 'rally' || s.form === 'bloom') scale = 0.35 + 0.65 * t;
    if (s.form === 'mend') lift = t * 0.95;
    if (s.form === 'wash') lift = 1 - t;
    if (s.form === 'brand') lift = 0.3 * (1 - sat(t * 2));
    if (s.form === 'wave') forward = t * v.reach * 0.5;
    m.position.set(v.x + Math.sin(v.yaw) * forward, v.y + lift, v.z + Math.cos(v.yaw) * forward);
    if (!v.windup && !v.ground) scale *= .74;
    m.scale.set(v.width * scale, v.height * scale, v.reach * scale);
    // These authored meshes start at the wrist and put the jewel forward and above it.
    // In flight the jewel, rather than that empty pivot, is the simulated projectile head.
    const jewel=v.projectile && projectileJewels[s.form];
    if(jewel){
      const head=jewel.z*m.scale.z;
      m.position.x-=Math.sin(m.rotation.y)*head; m.position.z-=Math.cos(m.rotation.y)*head;
      m.position.y-=jewel.y*m.scale.y;
    }
    m.renderOrder =
      v.ground ||
      ['taunt', 'slam', 'rally', 'nova', 'seal', 'trap', 'bloom', 'step', 'roll', 'field', 'bind', 'stance'].includes(
        s.form,
      )
        ? 6
        : 29;
    const u = m.material.uniforms;
    u.uPhase.value = t;
    u.uClock.value = settings.reduceMotion ? 0 : this.time.value;
    u.uMotes.value = settings.reduceMotion ? 0 : style.particles * this.particleScale;
    u.uGroundMask.value = v.ground && style.fill < 1 ? 1 : 0;
    u.uSilhouette.value = style.lod === 2 ? 1 : 0;
    u.uFire.value = s.tint === 'fire' ? 1 : 0;
    u.uEdge.value =
      this.sceneId === 'theme.steppe' ||
      this.sceneId === 'theme.crags' ||
      ((this.sceneId === 'theme.reliquary' || this.sceneId === 'theme.tallowgate') &&
        ['heal', 'holy', 'cleanse', 'interrupt'].includes(s.tint))
        ? 1
        : 0;
    u.uWidth.value.set(...[m.scale.x, m.scale.y, m.scale.z].map((k) => Math.min(1.7, Math.max(0.14, 1.55 / k))));
    const peak = !v.windup && v.phase === undefined && v.age < 0.08 && style.peak;
    ink(u.uTint.value, signatureTint(s, v.role), v.own, peak, !!settings.reduceFlash);
    ink(u.uBody.value, style.lod === 2 ? signatureTint(s, v.role) : s.body, v.own, peak, !!settings.reduceFlash);
    ink(u.uTrim.value, style.lod === 2 ? signatureTint(s, v.role) : s.trim, v.own, peak, !!settings.reduceFlash);
    u.uAlpha.value = (v.opacity ?? 1) * style.alpha * alpha * (v.windup || v.ground ? 1 : .58);
    return style;
  }
  end() {
    for (let i = this.used; i < this.pool.length; i++) this.pool[i].visible = false;
  }
  clear() {
    this.live.length = 0;
    this.used = 0;
    this.end();
  }
  dispose() {
    for (const m of this.pool) {
      m.removeFromParent();
      m.material.dispose();
    }
    for (const g of this.atlas.values()) g.dispose();
    this.empty.dispose();
  }
}
