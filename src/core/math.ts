import type { Rng, Vec2, ResolvedShape } from './types';

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export const v2 = (x = 0, z = 0): Vec2 => ({ x, z });
export const vcopy = (a: Vec2): Vec2 => ({ x: a.x, z: a.z });
export const vadd = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x + b.x, z: a.z + b.z });
export const vsub = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x - b.x, z: a.z - b.z });
export const vscale = (a: Vec2, s: number): Vec2 => ({ x: a.x * s, z: a.z * s });
export const vlen = (a: Vec2): number => Math.hypot(a.x, a.z);
export const vlenSq = (a: Vec2): number => a.x * a.x + a.z * a.z;
export const vdist = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.z - b.z);
export const vdistSq = (a: Vec2, b: Vec2): number => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
export const vdot = (a: Vec2, b: Vec2): number => a.x * b.x + a.z * b.z;
export const vlerp = (a: Vec2, b: Vec2, t: number): Vec2 => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
export function vnorm(a: Vec2): Vec2 {
  const l = Math.hypot(a.x, a.z);
  return l > 1e-9 ? { x: a.x / l, z: a.z / l } : { x: 0, z: 0 };
}
/** clamp vector length to max */
export function vclampLen(a: Vec2, max: number): Vec2 {
  const l = Math.hypot(a.x, a.z);
  return l > max && l > 0 ? { x: (a.x / l) * max, z: (a.z / l) * max } : { x: a.x, z: a.z };
}
/** unit forward vector of a yaw: (sin, cos) */
export const yawDir = (yaw: number): Vec2 => ({ x: Math.sin(yaw), z: Math.cos(yaw) });
/** yaw that faces from a toward b */
export const yawTo = (a: Vec2, b: Vec2): number => Math.atan2(b.x - a.x, b.z - a.z);
export const yawOf = (d: Vec2): number => Math.atan2(d.x, d.z);
/** wrap to (-PI, PI] */
export function wrapAngle(a: number): number {
  a = a % TAU;
  if (a > Math.PI) a -= TAU;
  else if (a <= -Math.PI) a += TAU;
  return a;
}
/** signed shortest difference b − a */
export const angleDiff = (a: number, b: number): number => wrapAngle(b - a);
/** rotate yaw a toward b by at most maxStep radians */
export function turnToward(a: number, b: number, maxStep: number): number {
  const d = angleDiff(a, b);
  return Math.abs(d) <= maxStep ? b : a + Math.sign(d) * maxStep;
}
export const clamp = (x: number, lo: number, hi: number): number => (x < lo ? lo : x > hi ? hi : x);
export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** frame-rate independent smoothing factor: lerp(a, b, damp(rate, dt)) */
export const damp = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);
export const isFiniteVec = (a: Vec2): boolean => Number.isFinite(a.x) && Number.isFinite(a.z);

/** point-in-resolved-shape test; pad grows the shape by a body radius */
export function pointInShape(shape: ResolvedShape, p: Vec2, pad = 0): boolean {
  const dx = p.x - shape.pos.x;
  const dz = p.z - shape.pos.z;
  const d = Math.hypot(dx, dz);
  switch (shape.kind) {
    case 'circle':
      return d <= (shape.radius ?? 0) + pad;
    case 'ring':
      return d <= (shape.outer ?? 0) + pad && d >= Math.max(0, (shape.inner ?? 0) - pad);
    case 'cone': {
      if (d > (shape.range ?? 0) + pad) return false;
      if (d <= pad + 0.05) return true;
      const half = ((shape.arcDeg ?? 90) * DEG) / 2;
      const off = Math.abs(angleDiff(shape.yaw, Math.atan2(dx, dz)));
      // widen the arc by the angle the body radius subtends at this distance
      return off <= half + Math.asin(Math.min(1, pad / Math.max(d, 1e-6)));
    }
    case 'line': {
      const s = Math.sin(shape.yaw);
      const c = Math.cos(shape.yaw);
      const along = dx * s + dz * c;
      const across = dx * c - dz * s;
      return along >= -pad && along <= (shape.length ?? 0) + pad && Math.abs(across) <= (shape.width ?? 0) / 2 + pad;
    }
  }
}

/** deterministic PRNG (mulberry32) */
export function makeRng(seed: number): Rng {
  let s = seed >>> 0 || 0x9e3779b9;
  const next = (): number => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng: Rng = {
    next,
    range: (a, b) => a + (b - a) * next(),
    int: (a, b) => Math.floor(a + (b - a + 1) * next()),
    pick: <T,>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    fork: (label = '') => makeRng(hashString(label) ^ Math.floor(next() * 4294967296)),
  };
  return rng;
}
export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
