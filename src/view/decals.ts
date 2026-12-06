import * as THREE from 'three';
import type { ResolvedShape } from '../core/types';
import { DEG } from '../core/math';
import { GLSL_NOISE, finiteOr } from './util';

/** decal shape kinds (shader uKind) */
export const DK = { circle: 0, ring: 1, cone: 2, line: 3 } as const;
/** decal looks (shader uStyle) */
export const DS = { teleHostile: 0, teleFriendly: 1, zone: 2, shock: 3, sigil: 4, target: 5, disc: 6 } as const;

const VERT = /* glsl */ `
uniform vec2 uMin;
uniform vec2 uMax;
varying vec2 vLocal;
void main() {
  vec2 l = mix(uMin, uMax, uv);
  vLocal = l;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(l.x, 0.0, l.y, 1.0);
}
`;

// Local space: x = right of the shape yaw, y = forward (local +Z). The signed distance sd is > 0 inside and equals the
// distance to the nearest edge, so the rim band lies inward of the true hit edge (outer lip == hit boundary).
const FRAG = /* glsl */ `
uniform int uKind;
uniform vec4 uShape;
uniform int uStyle;
uniform vec3 uColor;
uniform vec3 uRim;
uniform float uProgress;
uniform float uAlpha;
uniform float uTime;
uniform float uPattern;
uniform float uSeed;
uniform float uHostile;
varying vec2 vLocal;
${GLSL_NOISE}
float sq(float x) { return x * x; }
void shapeSd(vec2 p, out float sd, out float fc, out float d) {
  d = length(p);
  if (uKind == 0) {
    sd = uShape.x - d; fc = d / max(uShape.x, 1e-3);
  } else if (uKind == 1) {
    sd = min(d - uShape.x, uShape.y - d); fc = (d - uShape.x) / max(uShape.y - uShape.x, 1e-3);
  } else if (uKind == 2) {
    float halfArc = uShape.y;
    float delta = halfArc - abs(atan(p.x, p.y));
    float side = halfArc >= 3.1415 ? 1e3 : (delta >= 0.0 ? d * sin(min(delta, 1.5708)) : -d * sin(min(-delta, 1.5708)));
    sd = min(uShape.x - d, side); fc = d / max(uShape.x, 1e-3);
  } else {
    sd = min(min(p.y, uShape.x - p.y), uShape.y * 0.5 - abs(p.x)); fc = p.y / max(uShape.x, 1e-3);
  }
}
void main() {
  vec2 p = vLocal;
  float sd; float fc; float d;
  shapeSd(p, sd, fc, d);
  float aa = max(fwidth(sd) * 0.7, 1e-4);
  float inside = smoothstep(-aa, aa, sd);
  vec3 col = uColor;
  float a = 0.0;
  if (uStyle <= 1) {
    float hostile = uStyle == 0 ? 1.0 : 0.0;
    float rimW = mix(0.07, 0.14, hostile);
    float rim = inside * (1.0 - smoothstep(rimW - aa, rimW + aa, sd));
    float pr = clamp(uProgress, 0.0, 1.0);
    float filled = 1.0 - smoothstep(pr - 0.012, pr + 0.012, fc);
    float front = (1.0 - smoothstep(0.0, 0.045, abs(fc - pr))) * step(pr, 0.995) * step(0.02, pr);
    float stripes = hostile * step(0.55, fract((p.x + p.y) * 0.8 - uTime * 0.7));
    float base = mix(0.05, 0.09, hostile) + stripes * 0.05;
    float fillA = filled * mix(0.12, 0.24 + 0.2 * pr, hostile);
    float pulse = hostile * step(0.8, pr) * (0.5 + 0.5 * sin(uTime * 38.0));
    float rimA = mix(0.55, 0.95, hostile);
    a = inside * (base + fillA + front * mix(0.35, 0.6, hostile)) + rim * rimA;
    vec3 fillCol = uColor * mix(1.0, 1.0 + 0.9 * pr, hostile);
    vec3 rimCol = uRim * (mix(1.1, 1.5, hostile) + 1.3 * pr * hostile + pulse * 0.8);
    col = mix(fillCol, rimCol, clamp(rim + front * 0.7, 0.0, 1.0));
  } else if (uStyle == 2) {
    float rim = inside * (1.0 - smoothstep(0.12 - aa, 0.12 + aa, sd));
    vec2 q = p + uSeed * 17.0;
    int pt = int(uPattern + 0.5);
    float pat = 0.0;
    if (pt == 0) {
      float n = fbm(q * 0.8 + vec2(0.0, -uTime * 0.7));
      float n2 = fbm(q * 2.1 - vec2(uTime * 0.45, uTime * 0.2));
      pat = clamp(pow(max(n * 0.75 + n2 * 0.45, 0.0), 2.4) * 1.7, 0.0, 1.5);
      col = mix(uColor * 0.55, uRim * 1.5, clamp(pat, 0.0, 1.0));
      a = 0.26 + 0.32 * clamp(pat, 0.0, 1.0);
    } else if (pt == 1) {
      float facet = floor(vnoise(q * 1.5) * 5.0) / 5.0;
      float glint = pow(max(vnoise(q * 7.0 + uTime * 0.6), 0.0), 10.0) * 4.0;
      col = mix(uColor * 0.6, uRim * 1.4, facet) + uRim * glint;
      a = 0.26 + 0.16 * facet + glint * 0.3;
    } else if (pt == 2) {
      float ang = atan(p.x, p.y);
      float rings = pow(max(0.5 + 0.5 * sin(fc * 14.0 + uTime * 2.2), 0.0), 10.0);
      float ticks = pow(abs(sin(ang * 12.0 + uTime * 0.5)), 26.0) * smoothstep(0.72, 0.9, fc);
      col = mix(uColor, uRim * 2.0, clamp(rings * 0.6 + ticks, 0.0, 1.0));
      a = 0.14 + 0.2 * rings + 0.45 * ticks + 0.12 * (1.0 - fc);
    } else if (pt == 3) {
      float r = uTime * 0.55 + d * 0.45;
      mat2 rot = mat2(cos(r), -sin(r), sin(r), cos(r));
      float n = fbm(rot * q * 0.75);
      pat = smoothstep(0.38, 0.72, n);
      col = mix(uColor * 0.4, uRim * 1.6, pat);
      a = 0.34 + 0.36 * pat;
    } else if (pt == 4) {
      float flick = step(0.35, h21(vec2(floor(uTime * 15.0), uSeed)));
      float rr = ridged(q * 1.1 + floor(uTime * 9.0) * 3.7);
      float bolt = smoothstep(0.92, 0.985, rr) * flick;
      col = mix(uColor * 0.55, uRim * 3.0, bolt);
      a = 0.2 + 0.1 * vnoise(q * 3.0 + uTime) + bolt * 0.75;
    } else if (pt == 5) {
      float ang = atan(p.x, p.y);
      float rings = pow(max(0.5 + 0.5 * cos(fc * 26.0), 0.0), 12.0);
      float ticks = pow(abs(sin(ang * 16.0 - uTime * 0.9)), 30.0) * step(0.78, fc);
      col = mix(uColor * 0.7, uRim * 1.8, clamp(rings + ticks, 0.0, 1.0));
      a = 0.16 + 0.35 * rings + 0.5 * ticks;
    } else {
      float rr = ridged(q * 0.65);
      float crack = smoothstep(0.88, 0.97, rr);
      float beat = 0.75 + 0.25 * sin(uTime * 6.0);
      col = mix(uColor * 0.35, uRim * 2.2 * beat, crack);
      a = 0.24 + crack * 0.7;
    }
    a = inside * a * 0.85 + rim * 0.9;
    col = mix(col * 0.8, uRim * mix(1.1, 1.6, uHostile), rim);
  } else if (uStyle == 3) {
    float w = max(uShape.y, 1e-3);
    float band = exp(-sq((d - uShape.x) / w));
    float flash = pow(1.0 - clamp(uProgress, 0.0, 1.0), 5.0) * (1.0 - smoothstep(0.0, max(uShape.x * 0.7, 0.2), d));
    a = band * 0.85 + flash * 0.3;
    col = uColor * (1.0 + 0.8 * band) + uRim * flash * 0.4;
  } else if (uStyle == 4) {
    float ang = atan(p.x, p.y);
    float rings = exp(-sq((fc - 0.96) * 40.0)) + 0.7 * exp(-sq((fc - 0.74) * 46.0)) + 0.5 * exp(-sq((fc - 0.5) * 50.0));
    float ticks = pow(abs(sin(ang * 18.0)), 14.0) * step(0.8, fc) * step(fc, 0.92);
    float sa = mod(ang + uTime * 0.45, 1.2566) - 0.6283;
    float star = exp(-sq((fc * cos(sa) - 0.62 * 0.809) * 30.0)) * step(fc, 0.74);
    float reveal = 1.0 - smoothstep(uProgress * 1.05 - 0.05, uProgress * 1.05, fc);
    float pulse = 0.85 + 0.15 * sin(uTime * 7.5);
    a = inside * reveal * (rings * 0.9 + ticks * 0.6 + star * 0.7 + 0.05) * pulse;
    col = mix(uColor, uRim * 1.8, clamp(rings * 0.5 + star * 0.5, 0.0, 1.0)) * 1.4;
  } else if (uStyle == 5) {
    float r0 = uShape.x;
    float ring = exp(-sq((d - r0) / 0.05));
    float ang = atan(p.x, p.y);
    float wa = mod(ang + uTime * 1.2, 1.5708) - 0.7854;
    float cl = clamp(r0 * 0.22, 0.12, 0.42);
    float k = (d - r0 - 0.06) / cl;
    float chev = step(0.0, k) * step(k, 1.0) * step(abs(wa) * d, (1.0 - k) * 0.75 * cl);
    a = ring * 0.8 + chev * 0.7;
    col = uColor * (1.0 + 0.3 * chev);
  } else {
    float f = 1.0 - clamp(fc, 0.0, 1.0);
    a = f * f;
    col = uColor * 1.4;
  }
  a = clamp(a, 0.0, 1.0);
  if (uHostile > 0.5) {
    // contrast underlay for danger shapes on any floor: a dark wash inside and a thin dark lip just outside the hit
    // edge, composited under the bright rim, so the shape separates by luminance even on a floor of the same hue
    float lip = (1.0 - inside) * (1.0 - smoothstep(0.0, 0.11, -sd));
    float shadeA = inside * 0.34 + lip * 0.72;
    float outA = a + shadeA * (1.0 - a);
    col = (col * a + vec3(0.025, 0.004, 0.0) * shadeA * (1.0 - a)) / max(outA, 1e-4);
    a = outA;
  }
  gl_FragColor = vec4(col, a * uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** one pooled decal quad; set shape then look every frame it is used */
export class DecalSlot {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly u: Record<string, THREE.IUniform>;
  private style = 0;
  constructor(geo: THREE.PlaneGeometry, base: THREE.ShaderMaterial, time: THREE.IUniform) {
    const mat = base.clone();
    mat.uniforms.uTime = time;
    this.u = mat.uniforms;
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.matrixAutoUpdate = true;
  }

  /**
   * Shape parameters by kind: circle (radius), ring (inner, outer), cone (range, arcDeg), line (length, width).
   * Style must be chosen first via look() when it changes the quad margin (target ring needs extra room).
   */
  shape(kind: number, x: number, z: number, yaw: number, a: number, b = 0): this {
    const sh = this.u.uShape.value as THREE.Vector4;
    const mn = this.u.uMin.value as THREE.Vector2;
    const mx = this.u.uMax.value as THREE.Vector2;
    a = Math.max(0.01, finiteOr(a, 0.01));
    b = Math.max(0, finiteOr(b, 0));
    const pad = this.style === DS.target ? a * 0.4 + 0.1 : this.style === DS.shock ? b * 2.5 + 0.1 : 0.12;
    this.u.uKind.value = kind;
    switch (kind) {
      case DK.circle:
        sh.set(a, b, 0, 0);
        mn.set(-a - pad, -a - pad);
        mx.set(a + pad, a + pad);
        break;
      case DK.ring: {
        const outer = Math.max(a, b);
        sh.set(Math.min(a, b), outer, 0, 0);
        mn.set(-outer - pad, -outer - pad);
        mx.set(outer + pad, outer + pad);
        break;
      }
      case DK.cone: {
        const half = Math.min(Math.PI, Math.max(0.01, (b * DEG) / 2));
        sh.set(a, half, 0, 0);
        const sx = half >= Math.PI / 2 ? a : a * Math.sin(half);
        const zMin = half >= Math.PI / 2 ? -a * Math.min(1, -Math.cos(half)) : 0;
        mn.set(-sx - pad, zMin - pad);
        mx.set(sx + pad, a + pad);
        break;
      }
      default:
        sh.set(a, b, 0, 0);
        mn.set(-b / 2 - pad, -pad);
        mx.set(b / 2 + pad, a + pad);
    }
    this.mesh.position.x = finiteOr(x, 0);
    this.mesh.position.z = finiteOr(z, 0);
    this.mesh.rotation.y = finiteOr(yaw, 0);
    return this;
  }

  /** resolved sim shape, verbatim (telegraph honesty) */
  resolved(s: ResolvedShape): this {
    switch (s.kind) {
      case 'circle': return this.shape(DK.circle, s.pos.x, s.pos.z, s.yaw, s.radius ?? 0);
      case 'ring': return this.shape(DK.ring, s.pos.x, s.pos.z, s.yaw, s.inner ?? 0, s.outer ?? 0);
      case 'cone': return this.shape(DK.cone, s.pos.x, s.pos.z, s.yaw, s.range ?? 0, s.arcDeg ?? 90);
      default: return this.shape(DK.line, s.pos.x, s.pos.z, s.yaw, s.length ?? 0, s.width ?? 0);
    }
  }

  look(style: number, color: THREE.Color, rim: THREE.Color, progress: number, alpha: number, opts?: { pattern?: number; seed?: number; additive?: boolean; layer?: number; hostile?: boolean }): this {
    this.style = style;
    this.u.uStyle.value = style;
    (this.u.uColor.value as THREE.Color).copy(color);
    (this.u.uRim.value as THREE.Color).copy(rim);
    this.u.uProgress.value = finiteOr(progress, 0);
    this.u.uAlpha.value = Math.max(0, Math.min(1, finiteOr(alpha, 0)));
    this.u.uPattern.value = opts?.pattern ?? 0;
    this.u.uSeed.value = opts?.seed ?? 0;
    // hostile telegraphs always get the contrast underlay; zones opt in (additive looks cannot darken, so never)
    this.u.uHostile.value = !opts?.additive && (style === DS.teleHostile || (style === DS.zone && opts?.hostile === true)) ? 1 : 0;
    const layer = opts?.layer ?? 0;
    const mat = this.mesh.material;
    const blending = opts?.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (mat.blending !== blending) mat.blending = blending;
    this.mesh.position.y = 0.025 + layer * 0.006;
    this.mesh.renderOrder = 4 + layer;
    this.mesh.visible = true;
    return this;
  }
}

/** immediate-mode decal pool: begin() each frame, next() per decal, end() hides the rest */
export class DecalPool {
  private readonly slots: DecalSlot[] = [];
  private used = 0;
  private readonly geo = new THREE.PlaneGeometry(1, 1);
  private readonly base: THREE.ShaderMaterial;
  constructor(parent: THREE.Object3D, capacity: number, time: THREE.IUniform) {
    this.base = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uMin: { value: new THREE.Vector2(-1, -1) },
        uMax: { value: new THREE.Vector2(1, 1) },
        uKind: { value: 0 },
        uShape: { value: new THREE.Vector4(1, 0, 0, 0) },
        uStyle: { value: 0 },
        uColor: { value: new THREE.Color() },
        uRim: { value: new THREE.Color() },
        uProgress: { value: 0 },
        uAlpha: { value: 1 },
        uTime: time,
        uPattern: { value: 0 },
        uSeed: { value: 0 },
        uHostile: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < capacity; i++) {
      const s = new DecalSlot(this.geo, this.base, time);
      this.slots.push(s);
      parent.add(s.mesh);
    }
  }
  begin(): void {
    this.used = 0;
  }
  next(): DecalSlot | null {
    return this.used < this.slots.length ? this.slots[this.used++] : null;
  }
  end(): void {
    for (let i = this.used; i < this.slots.length; i++) this.slots[i].mesh.visible = false;
  }
  /** show every look once so all program variants compile before play */
  warm(): void {
    const c = new THREE.Color(1, 1, 1);
    this.begin();
    for (let s = 0; s <= DS.disc; s++) this.next()?.look(s, c, c, 0.5, 1).shape(DK.circle, 0, 0, 0, 1, 0.2);
  }
  dispose(): void {
    this.geo.dispose();
    this.base.dispose();
    for (const s of this.slots) {
      s.mesh.removeFromParent();
      s.mesh.material.dispose();
    }
  }
}
