import * as THREE from 'three';
import { allClasses, getAbility, hasAbility } from '../core/registry';
import type { Role, Settings, Vec2 } from '../core/types';
import { resolveSignature } from '../data/signatures';
import type { VfxSignature } from '../data/sigForms';
import { signatureGeometry } from './signatureAtlas';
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
const vertex = `attribute vec3 strokeCenter;attribute float ink;uniform vec3 uWidth;uniform vec4 uViewport;
uniform float uSilhouette;varying float vInk,vEnd,vFacing;void main(){
 vec3 radial=(position-strokeCenter)*uWidth;vec4 mv=modelViewMatrix*vec4(strokeCenter+radial,1.);
 vec4 center=projectionMatrix*modelViewMatrix*vec4(strokeCenter,1.);vec4 pos=projectionMatrix*mv;
 vec2 offset=(pos.xy/max(.001,pos.w)-center.xy/max(.001,center.w))*uViewport.zw*.5;
 float px=length(offset);if(uSilhouette>.5&&px>.01&&px<1.)pos.xy+=(1.-px)*normalize(offset)*2.*pos.w/uViewport.zw;
 vFacing=abs(dot(normalize(normalMatrix*normalize(position-strokeCenter)),normalize(-mv.xyz)));
 vInk=ink;vEnd=clamp(abs(position.z)+abs(position.y)*.25,0.,1.);gl_Position=pos;}`;
const fragment = `uniform vec3 uBody,uTint,uTrim;uniform float uAlpha,uFire,uEdge,uSilhouette;varying float vInk,vEnd,vFacing;
 void main(){vec3 c=mix(mix(uBody,uTint,smoothstep(.32,.87,vEnd)),uTrim,vInk);
 if(uFire>.5&&uSilhouette<.5){float l=dot(uTint,vec3(.2126,.7152,.0722));c=mix(uTint,vec3(l),smoothstep(.80,.96,vFacing));c=mix(vec3(.042,.023,.016),c,smoothstep(.02,.27,vFacing));}
 c=mix(c,vec3(.010,.012,.016),uEdge*.60*(1.-smoothstep(.1,.35,vFacing)));gl_FragColor=vec4(c,uAlpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
export class SignatureLayer {
  private atlas = new Map<string, THREE.BufferGeometry>();
  private empty = new THREE.BufferGeometry();
  private pool: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];
  sceneId = '';
  private used = 0;
  private live: Stamp[] = [];
  constructor(parent: THREE.Object3D) {
    for (let i = 0; i < 144; i++) {
      const m = new THREE.Mesh(
        this.empty,
        new THREE.ShaderMaterial({
          uniforms: {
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
          vertexShader: vertex,
          fragmentShader: fragment,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          forceSinglePass: true,
        }),
      );
      m.onBeforeRender = (renderer) => {
        renderer.getCurrentViewport(m.material.uniforms.uViewport.value);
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
    m.scale.set(v.width * scale, v.height * scale, v.reach * scale);
    m.renderOrder =
      v.ground ||
      ['taunt', 'slam', 'rally', 'nova', 'seal', 'trap', 'bloom', 'step', 'roll', 'field', 'bind', 'stance'].includes(
        s.form,
      )
        ? 6
        : 29;
    const u = m.material.uniforms;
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
    u.uAlpha.value = (v.opacity ?? 1) * style.alpha * alpha * (v.ground ? style.rim : 1);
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
