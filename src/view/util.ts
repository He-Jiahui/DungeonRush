import * as THREE from 'three';

/** Collects GPU resources so a whole scope (view or session) can be released in one call. */
export class Disposer {
  private items: { dispose(): void }[] = [];
  add<T extends { dispose(): void }>(item: T): T {
    this.items.push(item);
    return item;
  }
  dispose(): void {
    for (let i = this.items.length - 1; i >= 0; i--) this.items[i].dispose();
    this.items.length = 0;
  }
}

export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);
export const easeOutQuint = (t: number): number => 1 - Math.pow(1 - clamp01(t), 5);
export const easeInQuad = (t: number): number => clamp01(t) * clamp01(t);
export const smoothstep = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
/** overshoot ease for pops and swings */
export function easeOutBack(t: number, s = 1.70158): number {
  const x = clamp01(t) - 1;
  return 1 + x * x * ((s + 1) * x + s);
}
/** frame-rate independent smoothing factor */
export const damp = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);
export const finiteOr = (v: number, fallback: number): number => (Number.isFinite(v) ? v : fallback);

/** wrap an angle into (-PI, PI] */
export function wrapPi(a: number): number {
  a %= Math.PI * 2;
  if (a > Math.PI) a -= Math.PI * 2;
  else if (a <= -Math.PI) a += Math.PI * 2;
  return a;
}
export const lerpAngle = (a: number, b: number, t: number): number => a + wrapPi(b - a) * t;

/** deterministic hash → [0,1) for procedural variation (view-only) */
export function hash2(x: number, z: number): number {
  let h = Math.imul((x | 0) ^ 0x27d4eb2d, 0x165667b1) ^ Math.imul((z | 0) + 0x3c6ef372, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
/** smooth value noise in [0,1] */
export function valueNoise(x: number, z: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = hash2(xi, zi);
  const b = hash2(xi + 1, zi);
  const c = hash2(xi, zi + 1);
  const d = hash2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** stable string hash for cache keys and per-id variation */
export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const _c = new THREE.Color();
/** hex → linear Color scaled (values above 1 feed the bloom) */
export function hdr(hex: number, mul = 1, out = new THREE.Color()): THREE.Color {
  return out.setHex(hex).multiplyScalar(mul);
}
export function mixHex(a: number, b: number, t: number): number {
  const c1 = _c.setHex(a);
  const r = c1.r, g = c1.g, bl = c1.b;
  const c2 = _c.setHex(b);
  return _c.setRGB(r + (c2.r - r) * t, g + (c2.g - g) * t, bl + (c2.b - bl) * t).getHex();
}
export function scaleHex(a: number, s: number): number {
  const c = _c.setHex(a);
  return _c.setRGB(Math.min(1, c.r * s), Math.min(1, c.g * s), Math.min(1, c.b * s)).getHex();
}

/** shared radial-gradient texture for glows, halos and blob shadows */
export function makeRadialTexture(size = 64, power = 2): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5) / size * 2 - 1;
      const dy = (y + 0.5) / size * 2 - 1;
      const a = Math.pow(Math.max(0, 1 - Math.hypot(dx, dy)), power);
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** GLSL helpers shared by effect materials (noise family + tone-mapping-aware output). */
export const GLSL_NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float a = 0.5; float s = 0.0; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
float ridged(vec2 p) { return 1.0 - abs(vnoise(p) * 2.0 - 1.0); }
`;
