import * as THREE from 'three';
import type { ReplicatedEntity, Team, StatusInstance, Zone } from '../core/types';
import type { ActorView } from './actors';
import { DK, DS, MARK } from './decals';
import type { FxDeps } from './fx';
import type { DungeonView } from './dungeon';
import type { AbilityLook } from './looks';
import { BOLT_SEG, boltPool, ringPool, type MeshPool } from './fxpools';
import { ClassProps, propLook } from './classProps';
import { ClassZones } from './classZones';
import { HB } from './rig';
import { AURA_COLOR, GLYPH } from './palette';
import { DUST, EMBER, GLOW, MOTE, SHARD, SPARK, type EmitSpec } from './particles';
import type { ClassCast, ClassRelease, ClassStatusVfx, ProjectilePreset } from './presets';
import { clamp01, easeOutCubic, mixHex, scaleHex } from './util';

/**
 * Presentation of the later classes' abilities (Paladin, Rogue, Mage, Priest) and anything else that names their presets.
 * Every ability reads as a short staged show: ARM (the area on the ground), WIND-UP (energy gathers at the weapon focus),
 * RELEASE (a fast bright front), TRAVEL (trails record the path), IMPACT (flash, ring, debris and a short-lived mark on
 * the floor), DECAY. Everything is pooled and immediate-mode; floor heights come from the bound ground function so the
 * shows sit on terraces and stairs. Friendly ground effects never use the orange-red danger family.
 */

/** what FxSystem lends the class presets (its pools and helpers) */
export interface FxKit {
  readonly d: FxDeps;
  readonly pid: number;
  hasActorStatus(id:number,status:string):boolean;
  readonly dungeonView: DungeonView | null;
  groundAt(x: number, z: number): number;
  shock(x: number, z: number, radius: number, hex: number, life?: number, width?: number, delay?: number, strength?: number): void;
  pillar(x: number, z: number, radius: number, height: number, hex: number, life: number): void;
  shell(x: number, y: number, z: number, radius: number, hex: number, life: number, grow?: boolean, strength?: number): void;
  slash(x: number, y: number, z: number, yaw: number, radius: number, half: number, sweep: number, mirror: boolean, tilt: number, color: THREE.Color, strength: number): void;
  beamLine(x: number, y: number, z: number, x2: number, y2: number, z2: number, width: number, color: THREE.Color, life: number): void;
  distToPlayer(x: number, z: number): number;
  /** ids of living entities hostile to team within r of (x, z), at most max, written to out; returns the count */
  foes(x: number, z: number, r: number, team: Team, out: number[], max: number): number;
}

/** the release context FxSystem fills once per abilityRelease (reused, never allocated per event) */
export interface ReleaseCtx {
  id: number;
  look: AbilityLook;
  v: ActorView | undefined;
  hostile: boolean;
  /** strength: party effects stay below hostile ones */
  S: number;
  sk: number; a: number; b: number;
  /** area centre and extent */
  cx: number; cz: number; reach: number;
  /** caster position, facing and floor */
  x: number; z: number; yaw: number; base: number; chestH: number;
  /** floor at the area centre */
  gc: number;
  dist: number;
  aimX: number; aimZ: number;
}

const SMOKE: EmitSpec = { life: 2.4, size: 0.85, gravity: -0.1, drag: 1.4, growth: 2.0, stretch: 0, shape: 0, alpha: 0.16 };
const PUFF: EmitSpec = { life: 0.9, size: 0.45, gravity: -0.5, drag: 3.2, growth: 2.8, stretch: 0, shape: 0, alpha: 0.5 };
const RISE: EmitSpec = { life: 0.55, size: 0.16, gravity: -4, drag: 0.4, growth: 0.3, stretch: 0.09, shape: 1, alpha: 2.4 };
const DRIP: EmitSpec = { life: 0.55, size: 0.07, gravity: 7, drag: 0.5, growth: 0.6, stretch: 0.05, shape: 1, alpha: 1.3 };
const FLAKE: EmitSpec = { life: 0.9, size: 0.055, gravity: 1.4, drag: 2.0, growth: 0.5, stretch: 0, shape: 1, alpha: 1.6 };
const ICE: EmitSpec = { life: 0.75, size: 0.14, gravity: 13, drag: 0.8, growth: 0.5, stretch: 0.03, shape: 1, alpha: 1.1 };

const T = { RING: 0, MARK: 1, RUNE: 2, GLYPH: 3, BOLT: 4, TEAR: 5 } as const;
class Slot {
  alive = false;
  kind = 0;
  t = 0;
  life = 1;
  x = 0; y = 0; z = 0;
  yaw = 0;
  a = 0; b = 0; c = 0;
  vy = 0;
  flag = 0;
  seed = 0;
  /** bolts: the far end, width, kink scale, re-strike period and time, row offsets */
  x2 = 0; y2 = 0; z2 = 0;
  w = 0;
  jag = 0;
  reseed = 0;
  nextKink = 0;
  readonly off = new Float32Array((BOLT_SEG + 1) * 3);
  readonly color = new THREE.Color();
  readonly rim = new THREE.Color();
}

const C1 = new THREE.Color();
const C2 = new THREE.Color();
const C3 = new THREE.Color();
const V1 = new THREE.Vector3();
const V2 = new THREE.Vector3();
const V3 = new THREE.Vector3();
const STAR_WHITE = 0xfff3d6;
const RIME = 0xd8f4ff;
const SOOT = 0x5c605a;
// the ranged classes' signal colours (abilities may tint further with their own vfx colour)
const EMBER_HOT = 0xff7a2a;
const BRIM_GOLD = 0xffa040;
const CRIMSON = 0xb02838;
const FLETCH = 0xd8ff8a;
const STORM = 0x9ff0ff;
const WIND = 0xcff8ff;
const STREAK: EmitSpec = { life: 0.4, size: 0.06, gravity: 0, drag: 2.2, growth: 1.2, stretch: 0.02, shape: 1, alpha: 1.1 };
const rand = (a: number, b: number): number => a + Math.random() * (b - a);
/** reused id list for foe queries (never allocated per event) */
const FOES: number[] = [];

function countFor(rate: number, dt: number): number {
  const n = rate * dt;
  const whole = Math.floor(n);
  return whole + (Math.random() < n - whole ? 1 : 0);
}

export type CastFn = (fx: ClassFx, e: ReplicatedEntity, v: ActorView, look: AbilityLook, p: number, dt: number) => void;
export type ReleaseFn = (fx: ClassFx, c: ReleaseCtx) => void;
export type AuraFn = (fx: ClassFx, e: ReplicatedEntity, v: ActorView, st: StatusInstance, dt: number, pScale: number) => void;

// ───────────────────────── casts (every frame of a wind-up or channel; p = 0..1) ─────────────────────────

export const CLASS_CAST_FX: Record<ClassCast, CastFn> = {
  // a glyph ring drawn under the caster that fills around over the wind-up; ground spells draw a second one on the area
  rune_circle: (fx, e, v, look, p, dt) => {
    const D = fx.k.d.decals;
    C1.setHex(look.color).multiplyScalar(0.9);
    C2.setHex(mixHex(look.color, 0xffffff, 0.55));
    D.next()?.look(DS.rune, C1, C2, p, 0.95, { additive: true, layer: 2, seed: e.id }).shape(DK.circle, v.x, v.z, 0, 1.25 * v.scale);
    const tg = e.action?.telegraph;
    if (tg && tg.kind === 'circle' && (tg.radius ?? 0) > 1.5) {
      D.next()?.look(DS.rune, C1, C2, p, 0.85, { additive: true, layer: 3, seed: e.id + 3 }).shape(DK.circle, tg.pos.x, tg.pos.z, 0, tg.radius ?? 1);
    }
    const A = fx.k.d.add;
    const n = countFor(14 * A.scale, dt);
    C3.setHex(look.color).multiplyScalar(1.8);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 1.2 * v.scale;
      A.emit(v.x + Math.cos(ang) * r, v.gy + 0.05, v.z + Math.sin(ang) * r, 0, 1.2 + Math.random(), 0, C3, MOTE, 0.6, 0.7);
    }
    const f = v.castPoint(V1, 'handL');
    if (countFor(14, dt) > 0) A.emit(f.x, f.y, f.z, 0, 0, 0, C3, GLOW, 0.5, (0.2 + 0.5 * p) * fx.flashK);
  },
  // a small written sigil turning at the weapon focus while motes are drawn into it
  sigil_hand: (fx, e, v, look, p, dt) => {
    const f = v.castPoint(V1, 'handL');
    C1.setHex(look.color).multiplyScalar(1.7);
    fx.k.d.glyphs.add(f.x, f.y, f.z, (0.2 + 0.28 * p) * Math.max(0.8, v.scale), GLYPH.rune, C1, 0.35 + 0.6 * p, v.animT * 2.2);
    const A = fx.k.d.add;
    const n = countFor(22 * A.scale, dt);
    for (let i = 0; i < n; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = (Math.random() - 0.5) * Math.PI;
      const r = 0.45 + Math.random() * 0.3;
      const ox = Math.cos(th) * Math.cos(ph) * r;
      const oy = Math.sin(ph) * r;
      const oz = Math.sin(th) * Math.cos(ph) * r;
      A.emit(f.x + ox, f.y + oy, f.z + oz, -ox * 3.4, -oy * 3.4, -oz * 3.4, C1, MOTE, 0.28, 0.5);
    }
  },
  fiend_brand: (fx, e, v, look, p, dt) => fiendBrand(fx, e, v, look, p, dt),
  bow_draw: (fx, e, v, look, p, dt) => bowDraw(fx, e, v, look, p, dt),
  storm_carve: (fx, e, v, look, p, dt) => stormCarve(fx, e, v, look, p, dt),
  // soft light rising around the caster and a halo that brightens as the prayer completes
  prayer: (fx, e, v, look, p, dt) => {
    const A = fx.k.d.add;
    C1.setHex(look.color).multiplyScalar(1.5);
    const n = countFor(16 * A.scale, dt);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = (0.45 + Math.random() * 0.35) * v.scale;
      A.emit(v.x + Math.cos(ang) * r, v.gy + Math.random() * 0.4, v.z + Math.sin(ang) * r, 0, 1.1 + Math.random() * 0.8, 0, C1, MOTE, 0.9, 0.8);
    }
    const m = fx.rings.next();
    if (m) {
      const pulse = 1 + 0.12 * Math.sin(v.animT * 7);
      m.position.set(v.x, v.topY() + 0.22 * v.scale, v.z);
      m.rotation.set(0, 0, 0);
      m.scale.setScalar(0.3 * v.scale * pulse * (0.8 + 0.4 * p));
      const u = m.material.uniforms;
      (u.uColor.value as THREE.Color).setHex(look.color).multiplyScalar(1.4);
      u.uAlpha.value = (0.45 + 0.5 * p) * v.cameraFade;
      u.uWidth.value = 0.14;
      u.uTicks.value = 0;
    }
  },
};

// a bound brand burns into the floor under the binder while the censer flares and sheds cinders
function fiendBrand(fx: ClassFx, e: ReplicatedEntity, v: ActorView, look: AbilityLook, p: number, dt: number): void {
  const D = fx.k.d.decals;
  C1.setHex(CRIMSON).multiplyScalar(1.1);
  C2.setHex(BRIM_GOLD);
  D.next()?.look(DS.rune, C1, C2, p, 0.95, { additive: true, layer: 2, seed: e.id + 11 }).shape(DK.circle, v.x, v.z, 0, 1.05 * v.scale);
  const tg = e.action?.telegraph;
  if (tg && tg.kind === 'circle' && (tg.radius ?? 0) > 1.5) {
    D.next()?.look(DS.rune, C1, C2, p, 0.8, { additive: true, layer: 3, seed: e.id + 5 }).shape(DK.circle, tg.pos.x, tg.pos.z, 0, tg.radius ?? 1);
  }
  const A = fx.k.d.add;
  C3.setHex(EMBER_HOT).multiplyScalar(1.9);
  const n = countFor(18 * A.scale, dt);
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2;
    const r = 1.05 * v.scale;
    A.emit(v.x + Math.cos(ang) * r, v.gy + 0.05, v.z + Math.sin(ang) * r, 0, 1.4 + Math.random() * 1.4, 0, C3, EMBER, 0.8, 1);
  }
  const f = v.castPoint(V1);
  if (countFor(16, dt) > 0) A.emit(f.x, f.y, f.z, 0, 0, 0, C3, GLOW, 0.55, (0.25 + 0.6 * p) * fx.flashK);
  if (Math.random() < dt * 14) A.emit(f.x, f.y - 0.05, f.z, rand(-0.3, 0.3), -0.4, rand(-0.3, 0.3), C3, EMBER, 0.9, 1);
  if (Math.random() < dt * 4) fx.k.d.norm.emit(f.x, f.y + 0.1, f.z, 0, 0.5, 0, C2.setHex(0x3a3030), PUFF, 0.6, 0.4);
}

/** the draw: the string pulled back to the anchor hand, an arrow nocked across the bow, light gathering at its head */
function bowDraw(fx: ClassFx, e: ReplicatedEntity, v: ActorView, look: AbilityLook, p: number, dt: number): void {
  const A = fx.k.d.add;
  C3.setHex(look.color).lerp(C1.setHex(FLETCH), 0.5).multiplyScalar(1.6);
  if (v.weapon !== 'bow') {
    const f = v.castPoint(V1);
    if (countFor(14, dt) > 0) A.emit(f.x, f.y, f.z, 0, 0, 0, C3, GLOW, 0.5, (0.2 + 0.5 * p) * fx.flashK);
    return;
  }
  const bones = v.bones;
  const grip = bones[HB.haL].localToWorld(V1.set(0, -0.02, 0.06));
  const top = bones[HB.haL].localToWorld(V2.set(0, 0.52, 0.06));
  const anchor = v.socket('handR', V3);
  const gx = grip.x;
  const gy = grip.y;
  const gz = grip.z;
  C2.setHex(0xf2f0e0).multiplyScalar(0.9);
  fx.strand(top.x, top.y, top.z, anchor.x, anchor.y, anchor.z, 0.02, C2, 0.8);
  bones[HB.haL].localToWorld(V2.set(0, -0.56, 0.06));
  fx.strand(V2.x, V2.y, V2.z, anchor.x, anchor.y, anchor.z, 0.02, C2, 0.8);
  // the nocked arrow runs from the anchor hand out past the grip
  let dx = gx - anchor.x;
  let dy = gy - anchor.y;
  let dz = gz - anchor.z;
  const L = Math.hypot(dx, dy, dz) || 1;
  dx /= L;
  dy /= L;
  dz /= L;
  const tipX = gx + dx * 0.18;
  const tipY = gy + dy * 0.18;
  const tipZ = gz + dz * 0.18;
  fx.props.arrows.add(tipX, tipY, tipZ, Math.atan2(dx, dz), -Math.asin(Math.max(-1, Math.min(1, dy))), 1.0);
  if (countFor(18, dt) > 0) A.emit(tipX, tipY, tipZ, 0, 0, 0, C3, GLOW, 0.4, (0.15 + 0.7 * p * p) * fx.flashK);
  const n = countFor((10 + 20 * p) * A.scale, dt);
  for (let i = 0; i < n; i++) {
    const ox = rand(-0.5, 0.5);
    const oy = rand(-0.5, 0.5);
    const oz = rand(-0.5, 0.5);
    A.emit(tipX + ox, tipY + oy, tipZ + oz, -ox * 3.5, -oy * 3.5, -oz * 3.5, C3, MOTE, 0.25, 0.45);
  }
}

/** storm gathering at the staff head: sparks drawn in, small forks crawling over it, a turning band */
function stormCarve(fx: ClassFx, e: ReplicatedEntity, v: ActorView, look: AbilityLook, p: number, dt: number): void {
  const f = v.castPoint(V1);
  const x = f.x;
  const y = f.y;
  const z = f.z;
  const A = fx.k.d.add;
  C3.setHex(STORM).multiplyScalar(1.8);
  const n = countFor((14 + 18 * p) * A.scale, dt);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = (Math.random() - 0.5) * Math.PI;
    const r = 0.5 + Math.random() * 0.4;
    const ox = Math.cos(th) * Math.cos(ph) * r;
    const oy = Math.sin(ph) * r;
    const oz = Math.sin(th) * Math.cos(ph) * r;
    A.emit(x + ox, y + oy, z + oz, -ox * 4, -oy * 4, -oz * 4, C3, SPARK, 0.6, 0.6);
  }
  if (Math.random() < dt * (8 + 16 * p)) {
    const th = Math.random() * Math.PI * 2;
    const r = 0.25 + Math.random() * 0.35;
    fx.bolt(x, y, z, x + Math.cos(th) * r, y + rand(-0.35, 0.25), z + Math.sin(th) * r, 0.035, STORM, 0.06, 1.5, 0);
  }
  if (countFor(16, dt) > 0) A.emit(x, y, z, 0, 0, 0, C3, GLOW, 0.5, (0.2 + 0.6 * p) * fx.flashK);
  const m = fx.rings.next();
  if (m) {
    m.position.set(x, y, z);
    m.rotation.set(0.3 * Math.sin(v.animT * 3), 0, 0.3 * Math.cos(v.animT * 3));
    m.scale.setScalar(0.22 + 0.12 * p);
    const u = m.material.uniforms;
    (u.uColor.value as THREE.Color).setHex(STORM).multiplyScalar(1.5);
    u.uAlpha.value = (0.4 + 0.5 * p) * v.cameraFade * fx.flashK;
    u.uWidth.value = 0.16;
    u.uTicks.value = 4;
    u.uSpin.value = 1.2;
  }
}

// ───────────────────────── releases (once, on abilityRelease) ─────────────────────────

function muzzle(fx: ClassFx, c: ReleaseCtx, hex: number, r1: number, life = 0.22): THREE.Vector3 {
  const v = c.v;
  const f = v ? v.castPoint(V1, 'handR') : V1.set(c.x, c.base + 1.2, c.z);
  const A = fx.k.d.add;
  const sy = Math.sin(c.yaw);
  const cy = Math.cos(c.yaw);
  // the release frame can catch a thrown or cocked arm behind the body: the flash always leaves from in front of it
  const ahead = (f.x - c.x) * sy + (f.z - c.z) * cy;
  if (ahead < 0.4) {
    f.x += sy * (0.4 - ahead);
    f.z += cy * (0.4 - ahead);
    f.y = Math.min(f.y, c.base + c.chestH * 1.35);
  }
  C1.setHex(hex).multiplyScalar(1.6);
  A.emit(f.x, f.y, f.z, 0, 0, 0, C1, GLOW, 0.9, 0.55 * fx.flashK);
  A.burst(f.x, f.y, f.z, C1, 7, 4, SPARK, { up: 0.1, dx: sy, dz: cy, bias: 0.75 });
  fx.ring(f.x + sy * 0.15, f.y, f.z + cy * 0.15, c.yaw, true, 0.08, r1, 0.16, hex, life, 0);
  return f;
}

/** a thrown arc of motes from the hand to the area (the trap itself flies during the zone's delay) */
function tossArc(fx: ClassFx, c: ReleaseCtx, hex: number): void {
  const v = c.v;
  const h = v ? v.castPoint(V1, 'handR') : V1.set(c.x, c.base + 1.3, c.z);
  const A = fx.k.d.add;
  C1.setHex(hex).multiplyScalar(1.5);
  A.burst(h.x, h.y, h.z, C1, 6, 2, SPARK, { up: 0.4, dx: Math.sin(c.yaw), dz: Math.cos(c.yaw), bias: 0.6 });
  const d = Math.hypot(c.cx - h.x, c.cz - h.z);
  const top = 1.2 + d * 0.12;
  const n = Math.min(16, 6 + Math.round(d * 0.6));
  for (let i = 1; i <= n; i++) {
    const p = i / (n + 1);
    A.emit(h.x + (c.cx - h.x) * p, h.y + (c.gc - h.y) * p + 4 * top * p * (1 - p), h.z + (c.cz - h.z) * p, 0, 0, 0, C1, MOTE, 0.35 + p * 0.25, 0.5);
  }
}

/** short forks thrown out of a point roughly along a heading */
function forks(fx: ClassFx, x: number, y: number, z: number, yaw: number, n: number, len: number, spread: number, width: number, hex: number): void {
  for (let i = 0; i < n; i++) {
    const a = yaw + rand(-spread, spread);
    const L = len * rand(0.7, 1.1);
    fx.bolt(x, y, z, x + Math.sin(a) * L, y + rand(-0.4, 0.3), z + Math.cos(a) * L, width, hex, 0.1, 1.3, 0);
  }
}

export const CLASS_RELEASE_FX: Record<ClassRelease, ReleaseFn> = {
  // a cinder flicked off the censer: a hot flash, a spray of embers along the throw and a breath of smoke
  cinder_cast: (fx, c) => {
    const big = c.look.feel === 'large' || c.look.feel === 'medium';
    const f = muzzle(fx, c, EMBER_HOT, big ? 0.6 : 0.42);
    C1.setHex(EMBER_HOT).multiplyScalar(1.9);
    fx.k.d.add.burst(f.x, f.y, f.z, C1, big ? 14 : 8, 2.6, EMBER, { up: 0.5, dx: Math.sin(c.yaw), dz: Math.cos(c.yaw), bias: 0.6 });
    fx.k.d.norm.burst(f.x, f.y, f.z, C2.setHex(0x3a3030), big ? 6 : 3, 1, PUFF, { up: 0.4 });
    if (big) fx.k.dungeonView?.punchLight(f.x, f.y, f.z, EMBER_HOT, 0.7 * fx.flashK);
  },
  // the binding call: a crimson flare at the censer and a small rift torn open in the air in front of the binder
  summon_rift: (fx, c) => {
    muzzle(fx, c, CRIMSON, 0.55, 0.3);
    const sy = Math.sin(c.yaw);
    const cy = Math.cos(c.yaw);
    const big = c.look.feel === 'large' || c.look.clip === 'cast_up';
    const d = 1.3;
    const x = c.x + sy * d;
    const z = c.z + cy * d;
    const y = c.base + c.chestH * (big ? 1.25 : 0.95);
    fx.tear(x, y, z, c.yaw, big ? 0.5 : 0.32, big ? 1.3 : 0.85, EMBER_HOT, big ? 0.8 : 0.55);
    C1.setHex(EMBER_HOT).multiplyScalar(2);
    fx.k.d.add.burst(x, y, z, C1, big ? 22 : 12, 2.4, EMBER, { up: 0.6, radius: 0.2 });
    fx.k.d.norm.burst(x, y, z, C2.setHex(0x2e2626), big ? 10 : 6, 1.4, PUFF, { up: 0.5, radius: 0.25 });
    fx.k.dungeonView?.punchLight(x, y, z, EMBER_HOT, (big ? 1.2 : 0.7) * fx.flashK);
  },
  // the string snaps: a ring punched at the bow, a pale streak down the line (up into the sky for a volley)
  arrow_loose: (fx, c) => {
    const v = c.v;
    const g = v ? v.socket('handL', V1) : V1.set(c.x, c.base + 1.3, c.z);
    const up = c.look.clip === 'cast_up';
    const big = c.look.feel === 'large';
    const sy = Math.sin(c.yaw);
    const cy = Math.cos(c.yaw);
    const dx = up ? sy * 0.35 : sy;
    const dy = up ? 0.94 : 0;
    const dz = up ? cy * 0.35 : cy;
    const col = mixHex(c.look.color, FLETCH, 0.5);
    fx.ring(g.x + dx * 0.2, g.y + dy * 0.2, g.z + dz * 0.2, c.yaw, !up, 0.06, big ? 0.7 : 0.42, big ? 0.12 : 0.16, col, big ? 0.24 : 0.16, 0);
    if (big) fx.ring(g.x + dx * 0.6, g.y + dy * 0.6, g.z + dz * 0.6, c.yaw, true, 0.1, 0.5, 0.08, 0xffffff, 0.2, 0);
    C1.setHex(col).multiplyScalar(1.6);
    const L = up ? 8 : big ? 7 : 4;
    fx.k.beamLine(g.x, g.y, g.z, g.x + dx * L, g.y + dy * L, g.z + dz * L, big ? 0.09 : 0.05, C1, big ? 0.18 : 0.12);
    fx.k.d.add.burst(g.x, g.y, g.z, C1, big ? 14 : 6, big ? 6 : 4, SPARK, { up: dy * 0.8, dx, dz, bias: 0.8 });
    if (big) {
      fx.k.shock(c.x, c.z, 1.6, col, 0.35, 0.12, 0, c.S + 0.2);
      fx.k.d.norm.burst(c.x, c.base + 0.15, c.z, C2.setHex(0x6a625a), 6, 2, DUST, { up: 0.1, flat: true });
    }
  },
  // the trap leaves the hand on a short arc
  trap_toss: (fx, c) => tossArc(fx, c, mixHex(c.look.color, FLETCH, 0.4)),
  // the staff is driven into the floor: a spark ring at the carver's feet, a fork run out to where the post rises
  totem_plant: (fx, c) => {
    const A = fx.k.d.add;
    fx.k.shock(c.x, c.z, 1.9, STORM, 0.45, 0.16, 0, c.S + 0.3);
    C1.setHex(STORM).multiplyScalar(1.8);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      A.emit(c.x + Math.cos(a) * 0.3, c.base + 0.12, c.z + Math.sin(a) * 0.3, Math.cos(a) * 6, 0.6, Math.sin(a) * 6, C1, SPARK, 1, 1);
    }
    fx.k.d.norm.burst(c.x, c.base + 0.15, c.z, C2.setHex(0x6a625a), 8, 2.4, DUST, { up: 0.15, flat: true, radius: 0.4 });
    const v = c.v;
    const f = v ? v.castPoint(V1) : V1.set(c.x, c.base + 1.6, c.z);
    if (Math.hypot(c.cx - c.x, c.cz - c.z) > 1.5) {
      fx.bolt(f.x, f.y, f.z, c.cx, c.gc + 0.3, c.cz, 0.1, STORM, 0.2, 1.1, 1);
      fx.ring(c.cx, c.gc + 0.1, c.cz, 0, false, 0.3, 2.4, 0.06, STORM, 0.5, 0);
      A.burst(c.cx, c.gc + 0.3, c.cz, C1, 14, 4, SPARK, { up: 0.9 });
    }
    fx.k.dungeonView?.punchLight(c.x, c.base + 1, c.z, STORM, 0.8 * fx.flashK);
  },
  // a jagged bolt out of the staff head: short forks for a thrown spark, a chained strike down a line, the leap's path
  lightning: (fx, c) => {
    const v = c.v;
    const f = v ? v.castPoint(V1) : V1.set(c.x, c.base + 1.4, c.z);
    const x0 = f.x;
    const y0 = f.y;
    const z0 = f.z;
    const A = fx.k.d.add;
    const col = mixHex(c.look.color, STORM, 0.5);
    C1.setHex(col).multiplyScalar(1.8);
    A.emit(x0, y0, z0, 0, 0, 0, C1, GLOW, 0.7, 0.6 * fx.flashK);
    if (c.look.projectile) {
      forks(fx, x0, y0, z0, c.yaw, 2, 1.8, 0.5, 0.05, col);
      A.burst(x0, y0, z0, C1, 6, 4, SPARK, { up: 0.2, dx: Math.sin(c.yaw), dz: Math.cos(c.yaw), bias: 0.7 });
      return;
    }
    if (c.look.dash) {
      const ax = c.aimX;
      const az = c.aimZ;
      const ag = fx.k.groundAt(ax, az);
      fx.bolt(x0, y0, z0, ax, ag + 1, az, 0.16, col, 0.26, 1, 2);
      fx.bolt(ax, ag + 9, az, ax, ag + 0.05, az, 0.24, STORM, 0.22, 1.2, 1);
      fx.k.shock(ax, az, 3.2, col, 0.45, 0.18, 0.12, 0.9);
      A.burst(ax, ag + 0.3, az, C1, 20, 6, SPARK, { up: 0.9, radius: 0.5 });
      fx.k.dungeonView?.punchLight(ax, ag + 1.5, az, col, 1.2 * fx.flashK);
      return;
    }
    // down a line: strike the first bodies along it (as many as the sim hits), else run out to the line's end
    const L = c.sk === DK.line ? c.a : Math.max(6, c.reach);
    const W = c.sk === DK.line ? Math.max(1, c.b) : 1.6;
    const sy = Math.sin(c.yaw);
    const cy = Math.cos(c.yaw);
    const n = fx.k.foes(c.x + sy * L * 0.5, c.z + cy * L * 0.5, L * 0.5 + 1.5, c.hostile ? 'hostile' : 'party', FOES, 12);
    let px = x0;
    let py = y0;
    let pz = z0;
    let hits = 0;
    let last = -1;
    while (hits < 2) {
      let best = -1;
      let bestT = Infinity;
      for (let i = 0; i < n; i++) {
        const t = fx.k.d.actors.get(FOES[i]);
        if (!t) continue;
        const rx = t.x - c.x;
        const rz = t.z - c.z;
        const along = rx * sy + rz * cy;
        const across = Math.abs(rx * cy - rz * sy);
        if (along < 0 || along > L || across > W * 0.5 + 0.6 || along <= last) continue;
        if (along < bestT) {
          bestT = along;
          best = i;
        }
      }
      if (best < 0) break;
      const t = fx.k.d.actors.get(FOES[best]);
      if (!t) break;
      const ty = t.chestY();
      fx.bolt(px, py, pz, t.x, ty, t.z, hits ? 0.12 : 0.16, col, 0.24, 1.1, hits ? 1 : 2);
      A.burst(t.x, ty, t.z, C1, 14, 5, SPARK, { up: 0.4 });
      fx.k.dungeonView?.punchLight(t.x, ty, t.z, col, 0.9 * fx.flashK);
      px = t.x;
      py = ty;
      pz = t.z;
      last = bestT;
      hits++;
    }
    if (hits === 0) {
      const ex = c.x + sy * L;
      const ez = c.z + cy * L;
      fx.bolt(x0, y0, z0, ex, fx.k.groundAt(ex, ez) + 1.0, ez, 0.14, col, 0.22, 1.1, 2);
    }
  },
  // a gust swept across the cone: three flat wind arcs, streaks blown outward, dust lifted off the floor
  gust: (fx, c) => {
    const r = Math.max(3, c.reach);
    const half = c.sk === DK.cone ? Math.min(Math.PI, (c.b * Math.PI) / 360) : 0.7;
    C1.setHex(WIND).multiplyScalar(1.15);
    for (let i = 0; i < 3; i++) fx.k.slash(c.x, c.base + 0.45 + i * 0.45, c.z, c.yaw, r * (0.55 + i * 0.22), half, 0.1 + i * 0.05, i === 1, 0.06, C1, 0.9);
    const A = fx.k.d.add;
    const N = fx.k.d.norm;
    C2.setHex(WIND).multiplyScalar(1.4);
    for (let i = 0; i < 34; i++) {
      const a = c.yaw + rand(-half, half);
      const s = rand(9, 17);
      const r0 = rand(0.4, 1.2);
      A.emit(c.x + Math.sin(a) * r0, c.base + rand(0.3, 1.8), c.z + Math.cos(a) * r0, Math.sin(a) * s, rand(-0.3, 0.6), Math.cos(a) * s, C2, STREAK, 1, 1);
    }
    C3.setHex(0x8a8478);
    for (let i = 0; i < 12; i++) {
      const a = c.yaw + rand(-half, half);
      const s = rand(4, 8);
      const r0 = rand(0.8, r * 0.7);
      N.emit(c.x + Math.sin(a) * r0, c.base + 0.15, c.z + Math.cos(a) * r0, Math.sin(a) * s, 0.4, Math.cos(a) * s, C3, DUST, 0.8, 0.8);
    }
    fx.k.shock(c.x, c.z, 1.4, WIND, 0.3, 0.12, 0, c.S);
  },
  // the bolt leaves the focus with a flash, a short forward spray and a ring punched in the air
  bolt_cast: (fx, c) => {
    const big = c.look.feel === 'large';
    const f = muzzle(fx, c, c.look.color, big ? 0.7 : 0.5);
    if (big) {
      fx.ring(f.x + Math.sin(c.yaw) * 0.35, f.y, f.z + Math.cos(c.yaw) * 0.35, c.yaw, true, 0.2, 0.85, 0.07, mixHex(c.look.color, 0xffffff, 0.4), 0.28, 0);
      fx.k.shock(c.x, c.z, 1.6, c.look.color, 0.4, 0.12, 0, c.S);
    }
  },
  // the star is thrown up from the raised wand; the zone's arming then marks the ground and brings it down
  meteor: (fx, c) => {
    const v = c.v;
    const f = v ? v.castPoint(V1, 'handR') : V1.set(c.x, c.base + 1.6, c.z);
    const A = fx.k.d.add;
    C1.setHex(STAR_WHITE).multiplyScalar(2);
    A.emit(f.x, f.y, f.z, 0, 0, 0, C1, GLOW, 0.9, 0.7 * fx.flashK);
    for (let i = 0; i < 8; i++) A.emit(f.x, f.y, f.z, (Math.random() - 0.5) * 0.6, 16 + Math.random() * 6, (Math.random() - 0.5) * 0.6, C1, RISE, 1, 1.2);
    fx.ring(f.x, f.y, f.z, 0, false, 0.1, 0.8, 0.12, c.look.color, 0.3, 0);
  },
  // a shaft of light: on a melee strike it lands on the struck ground; on a cast it flares at the focus
  smite: (fx, c) => {
    const col = c.look.color;
    if (c.look.projectile) {
      const f = muzzle(fx, c, col, 0.65);
      fx.glyph(f.x, f.y, f.z, GLYPH.sun, 0.4, 1.0, col, 0.3, 2);
      return;
    }
    const d = Math.min(2.2, Math.max(1, c.reach * 0.6));
    const px = c.x + Math.sin(c.yaw) * d;
    const pz = c.z + Math.cos(c.yaw) * d;
    const g = fx.k.groundAt(px, pz);
    fx.k.pillar(px, pz, 0.42, 7, col, 0.42);
    fx.k.shock(px, pz, Math.max(1.3, c.reach * 0.7), col, 0.5, 0.18, 0, c.S);
    fx.glyph(px, g + 0.7, pz, GLYPH.sun, 0.5, 1.4, col, 0.35, 1.5);
    fx.mark(px, pz, 1.3, MARK.rune, col, mixHex(col, 0xffffff, 0.5), 1.4);
    C1.setHex(col).multiplyScalar(1.8);
    fx.k.d.add.burst(px, g + 0.3, pz, C1, 16 * c.S + 4, 5, SPARK, { up: 1.2 });
    fx.k.dungeonView?.punchLight(px, g + 1.2, pz, col, 1.1 * c.S * fx.flashK);
  },
  // consecration: a gold wave runs out across the whole area from a light column at the caster
  hallow: (fx, c) => {
    const col = c.look.color;
    const r = Math.max(2, c.reach);
    // party-wide reaches (10-20 m) would otherwise sweep a near-white sheet over the whole fight
    const wide = r > 8 ? 0.5 : 1;
    fx.k.shock(c.x, c.z, r, col, 0.85 * wide, 0.32, 0, Math.max(0.6, c.S));
    fx.k.shock(c.x, c.z, r * 0.55, col, 0.6 * wide, 0.18, 0.1, c.S);
    fx.rune(c.x, c.z, Math.min(r * 0.6, 4.5), scaleHex(col, wide), scaleHex(mixHex(col, 0xffffff, 0.6), 0.4 + 0.6 * wide), 1.1, c.id);
    fx.k.pillar(c.x, c.z, 0.9 * (c.v?.scale ?? 1), 8, col, 0.9);
    C1.setHex(col).multiplyScalar(1.7);
    fx.k.d.add.burst(c.x, c.base + 0.2, c.z, C1, Math.min(60, 14 + r * 3), 1.4, MOTE, { up: 2.2, radius: Math.min(r * 0.85, 9) });
    fx.ring(c.x, c.base + 0.15, c.z, 0, false, 0.6, Math.min(r, 6), 0.06, col, 0.7, 1.4);
    fx.k.dungeonView?.punchLight(c.x, c.base + 1.5, c.z, col, 1.3 * fx.flashK);
  },
  // a burst of soot where the rogue stood (the Veiled status, if any, fades the body itself)
  vanish: (fx, c) => {
    const N = fx.k.d.norm;
    const y = c.base + c.chestH * 0.7;
    C1.setHex(SOOT);
    N.burst(c.x, y, c.z, C1, 14, 2.2, PUFF, { up: 0.4, radius: 0.35 });
    N.burst(c.x, c.base + 0.25, c.z, C1, 8, 2.6, PUFF, { up: 0.1, flat: true, radius: 0.4 });
    C2.setHex(c.look.color).multiplyScalar(1.2);
    fx.k.d.add.burst(c.x, y, c.z, C2, 6, 2, MOTE, { up: 0.6 });
    if (c.v) fx.k.d.actors.ghost(c.id, C3.setHex(0x3a3d3a), 0.4, 0.3);
  },
  // both blades cross in the target's back: an X of two short slashes and a driving line
  backstab: (fx, c) => {
    const big = c.look.feel === 'large';
    const d = Math.min(2.4, Math.max(1, c.reach)) * 0.7;
    const sy = Math.sin(c.yaw);
    const cy = Math.cos(c.yaw);
    const y = c.base + c.chestH * 0.9;
    C1.setHex(c.look.color).multiplyScalar(1.4);
    const r = big ? 1.5 : 1.15;
    fx.k.slash(c.x, y, c.z, c.yaw, r, 0.62, 0.09, false, 0.75, C1, c.S + 0.2);
    fx.k.slash(c.x, y, c.z, c.yaw, r, 0.62, 0.09, true, 0.75, C1, c.S + 0.2);
    const hx = c.x + sy * d;
    const hz = c.z + cy * d;
    fx.k.beamLine(c.x + sy * 0.3, y, c.z + cy * 0.3, hx + sy * 0.6, y, hz + cy * 0.6, big ? 0.11 : 0.08, C1, 0.18);
    fx.k.d.add.burst(hx, y, hz, C1, big ? 14 : 9, 5, SPARK, { up: 0.3, dx: sy, dz: cy, bias: 0.6 });
    if (c.look.school === 'nature') fx.k.d.add.burst(hx, y, hz, C2.setHex(AURA_COLOR.venom).multiplyScalar(1.5), 8, 1.5, DRIP, { up: 0.4 });
    if (big) fx.glyph(hx, y + 0.3, hz, GLYPH.cross, 0.3, 0.75, c.look.color, 0.25, 0.8);
  },
  // the hammer is flung with a gold flare; the projectile itself spins on its way
  hammer_throw: (fx, c) => {
    const f = muzzle(fx, c, c.look.color, 0.7, 0.26);
    C1.setHex(c.look.color).multiplyScalar(1.6);
    fx.k.d.add.burst(f.x, f.y, f.z, C1, 10, 2.2, MOTE, { up: 0.3, radius: 0.3 });
  },
  // frost bursts out of the seal: a hard pale ring, shards thrown up around it and rime left on the floor
  frost_nova: (fx, c) => {
    const r = Math.max(1.2, c.reach);
    const g = c.gc;
    fx.k.shock(c.cx, c.cz, r, RIME, 0.6, 0.3, 0, Math.max(0.7, c.S * 1.3));
    fx.k.shock(c.cx, c.cz, r * 0.6, c.look.color, 0.45, 0.14, 0.06, c.S);
    fx.mark(c.cx, c.cz, r, MARK.rime, 0x9fd8ff, 0xf2fbff, 2.4);
    const N = fx.k.d.norm;
    C1.setHex(0xe8f8ff);
    const n = Math.round(Math.min(40, 14 + r * 5) * N.scale);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rr = r * (0.55 + Math.random() * 0.45);
      const ox = Math.cos(ang);
      const oz = Math.sin(ang);
      N.emit(c.cx + ox * rr, g + 0.1, c.cz + oz * rr, ox * 1.5, 4 + Math.random() * 4, oz * 1.5, C1, ICE, 0.8 + Math.random() * 0.4, 0.8 + Math.random() * 0.8);
    }
    N.burst(c.cx, g + 0.2, c.cz, C2.setHex(0xcfe6f2), 10, 2.5, DUST, { up: 0.2, flat: true, radius: r * 0.5 });
    C3.setHex(RIME).multiplyScalar(1.8);
    fx.k.d.add.burst(c.cx, g + 0.5, c.cz, C3, 12, 3 + r, FLAKE, { up: 0.8, radius: r * 0.6 });
    fx.k.shell(c.cx, g + 0.3, c.cz, r * 0.55, RIME, 0.3, true, 0.5 * c.S);
    fx.k.dungeonView?.punchLight(c.cx, g + 1.2, c.cz, RIME, 1.0 * fx.flashK);
  },
};

// ───────────────────────── status auras (every frame the status holds) ─────────────────────────

export const CLASS_STATUS_FX: Record<ClassStatusVfx, AuraFn> = {
  // green drips off the body and one pip per stack over the head
  venom: (fx, e, v, st, dt, pScale) => {
    const A = fx.k.d.add;
    // a faint pulse only: emissive is unlit, so even small values recolour a dark body outright
    v.statusTint.g += (0.004 + 0.0015 * Math.min(5, st.stacks)) * (0.75 + 0.25 * Math.sin(v.animT * 5));
    C1.setHex(AURA_COLOR.venom).multiplyScalar(1.6);
    const n = countFor((2 + st.stacks * 1.2) * pScale, dt);
    for (let i = 0; i < n; i++) A.emit(v.x + (Math.random() - 0.5) * 0.6 * v.scale, v.chestY() + (Math.random() - 0.3) * 0.4, v.z + (Math.random() - 0.5) * 0.6 * v.scale, 0, -0.3, 0, C1, DRIP, 1, 1);
    if (st.stacks >= 2) {
      const k = Math.min(5, st.stacks);
      const cyaw = fx.k.d.camera.yaw;
      for (let i = 0; i < k; i++) {
        const off = (i - (k - 1) / 2) * 0.17;
        fx.k.d.glyphs.add(v.x + off * Math.cos(cyaw), v.topY() + 0.42, v.z - off * Math.sin(cyaw), 0.13, GLYPH.pip, C1, 0.9);
      }
    }
  },
  // a warm glint spiralling up the body
  blessing: (fx, e, v, st, dt, pScale) => {
    v.statusTint.r += 0.016;
    v.statusTint.g += 0.012;
    const n = countFor(5 * pScale, dt);
    C1.setHex(AURA_COLOR.blessing).multiplyScalar(1.6);
    for (let i = 0; i < n; i++) {
      const ang = v.animT * 3 + Math.random() * 0.8;
      const r = 0.42 * v.scale;
      fx.k.d.add.emit(v.x + Math.cos(ang) * r, v.gy + 0.2 + Math.random() * v.chestH(), v.z + Math.sin(ang) * r, 0, 0.8, 0, C1, MOTE, 1, 0.6);
    }
  },
  // shield plates turning at the waist, one ring brighter per stack
  bulwark: (fx, e, v, st) => {
    const m = fx.rings.next();
    if (!m) return;
    const r = Math.max(0.55, e.radius * 1.3 + 0.25);
    m.position.set(v.x, v.gy + v.chestH() * 0.55, v.z);
    m.rotation.set(0, 0, 0);
    m.scale.setScalar(r);
    const u = m.material.uniforms;
    (u.uColor.value as THREE.Color).setHex(AURA_COLOR.bulwark).multiplyScalar(0.8);
    u.uAlpha.value = (0.22 + 0.12 * Math.min(3, st.stacks)) * v.cameraFade;
    u.uWidth.value = 0.07;
    u.uTicks.value = 6;
    u.uSpin.value = 0.12;
  },
  // a drifting shroud; a veil the wearer cast on itself (stealth) also fades the body
  veil: (fx, e, v, st, dt, pScale) => {
    const N = fx.k.d.norm;
    const n = countFor(5 * pScale, dt);
    C1.setHex(AURA_COLOR.veil);
    for (let i = 0; i < n; i++) N.emit(v.x + (Math.random() - 0.5) * 0.7 * v.scale, v.gy + Math.random() * v.chestH() * 1.3, v.z + (Math.random() - 0.5) * 0.7 * v.scale, 0, 0.25, 0, C1, PUFF, 1, 0.6);
    if (st.srcId === e.id && fx.stealthy(st.id)) v.veilT = 1;
  },
  // a jaw trap clamped shut around the feet, its teeth glinting
  snared: (fx, e, v, st, dt, pScale) => {
    const P = fx.props;
    const base = P.jawBase.next();
    if (!base) return;
    const sc = Math.min(2.4, Math.max(0.95, e.radius * 2.3));
    base.group.position.set(v.x, v.gy + 0.01, v.z);
    base.group.rotation.set(0, v.yaw, 0);
    base.group.scale.setScalar(sc);
    const pulse = 0.6 + 0.4 * Math.max(0, Math.sin(v.animT * 6));
    propLook(base, v.cameraFade, pulse);
    base.group.updateMatrixWorld();
    for (let i = 0; i < 2; i++) {
      const j = P.jawHalf.next();
      if (!j) break;
      const side = i ? -1 : 1;
      j.group.position.set(0, 0.05, 0);
      base.group.localToWorld(j.group.position);
      j.group.rotation.set(side * 0.06 + side * 0.03 * Math.sin(v.animT * 22) * Math.min(1, st.timeLeft), v.yaw, 0, 'YXZ');
      j.group.scale.setScalar(sc);
      propLook(j, v.cameraFade, pulse);
    }
    v.statusTint.g += 0.006;
    const n = countFor(3 * pScale, dt);
    C1.setHex(AURA_COLOR.snared).multiplyScalar(1.6);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.36 * sc;
      fx.k.d.add.emit(v.x + Math.cos(a) * r, v.gy + 0.25 * sc, v.z + Math.sin(a) * r, 0, 0.4, 0, C1, SPARK, 0.8, 0.7);
    }
  },
};

/** pooled presentation state for the later classes' presets */
export class ClassFx {
  readonly rings: MeshPool;
  /** jagged lightning ribbons (and plain strands such as a drawn bowstring) */
  readonly bolts: MeshPool;
  /** the ranged classes' props: bound fiends, traps, storm-posts, volley arrows */
  readonly props: ClassProps;
  private readonly zones: ClassZones;
  private readonly slots: Slot[] = [];
  /** 1, or less with the reduce-flash setting: scales flashes, glows and punch lights */
  flashK = 1;

  constructor(readonly k: FxKit, parent: THREE.Object3D, time: THREE.IUniform, private readonly stealth: (statusId: string) => boolean) {
    this.rings = ringPool(parent, 24, time);
    this.bolts = boltPool(parent, 48, time);
    // material clones share uniform arrays: every bolt mesh gets its own row offsets
    for (const m of this.bolts.meshes) m.material.uniforms.uOff.value = Array.from({ length: BOLT_SEG + 1 }, () => new THREE.Vector3());
    this.props = new ClassProps(parent);
    this.zones = new ClassZones(this);
    for (let i = 0; i < 128; i++) this.slots.push(new Slot());
  }

  /** every frame, for every zone in the world (the ranged classes' zones keep a show of their own) */
  commandStreak(owner:number,x:number,z:number):void {this.zones.commandStreak(owner,x,z);}
  wardenStrike(owner:number):void {this.zones.wardenStrike(owner);}
  zoneFrame(z: Zone, dt: number, opacity=1): void {
    this.zones.frame1(z, dt, opacity);
  }

  trapSprung(id: number): void {
    this.zones.trapSprung(id);
  }

  /** a jagged bolt between two points: jag scales the kinks (1 ≈ a segment's length), forks adds side branches */
  bolt(x: number, y: number, z: number, x2: number, y2: number, z2: number, width: number, hex: number, life: number, jag = 1, forks = 0): void {
    const s = this.spawn(T.BOLT, life);
    s.x = x; s.y = y; s.z = z; s.x2 = x2; s.y2 = y2; s.z2 = z2;
    s.w = width;
    s.jag = jag;
    // a bolt with forks keeps its shape so they stay attached; a lone one re-strikes while it lives
    s.reseed = forks > 0 || life < 0.1 ? 0 : 0.05;
    s.nextKink = s.reseed;
    s.color.setHex(hex).multiplyScalar(1.6);
    this.kink(s);
    const L = Math.hypot(x2 - x, y2 - y, z2 - z);
    if (L < 1e-3) return;
    const dx = (x2 - x) / L;
    const dy = (y2 - y) / L;
    const dz = (z2 - z) / L;
    for (let i = 0; i < forks; i++) {
      this.boltPoint(s, 0.2 + Math.random() * 0.55, V2);
      const bl = L * (0.18 + Math.random() * 0.2);
      const bx = V2.x;
      const by = V2.y;
      const bz = V2.z;
      this.bolt(bx, by, bz, bx + (dx + rand(-0.9, 0.9)) * bl, by + (dy + rand(-0.5, 0.3)) * bl, bz + (dz + rand(-0.9, 0.9)) * bl, width * 0.45, hex, life * 0.8, jag, 0);
    }
  }

  /** re-roll a bolt's kinks: each inner row is pushed sideways, the end rows stay on the endpoints */
  private kink(s: Slot): void {
    const dx = s.x2 - s.x;
    const dy = s.y2 - s.y;
    const dz = s.z2 - s.z;
    const L = Math.hypot(dx, dy, dz) || 1;
    const fx = dx / L;
    const fy = dy / L;
    const fz = dz / L;
    // two directions across the bolt
    let ax = 0;
    let ay = 1;
    let az = 0;
    if (Math.abs(fy) > 0.9) { ax = 1; ay = 0; }
    let s1x = fy * az - fz * ay;
    let s1y = fz * ax - fx * az;
    let s1z = fx * ay - fy * ax;
    const l1 = Math.hypot(s1x, s1y, s1z) || 1;
    s1x /= l1; s1y /= l1; s1z /= l1;
    const s2x = fy * s1z - fz * s1y;
    const s2y = fz * s1x - fx * s1z;
    const s2z = fx * s1y - fy * s1x;
    const amp = (2 * s.jag * L) / BOLT_SEG;
    const o = s.off;
    for (let i = 0; i <= BOLT_SEG; i++) {
      if (i === 0 || i === BOLT_SEG || s.jag <= 0) {
        o[i * 3] = 0; o[i * 3 + 1] = 0; o[i * 3 + 2] = 0;
        continue;
      }
      const a = (Math.random() - 0.5) * amp;
      const b = (Math.random() - 0.5) * amp;
      o[i * 3] = s1x * a + s2x * b;
      o[i * 3 + 1] = s1y * a + s2y * b;
      o[i * 3 + 2] = s1z * a + s2z * b;
    }
  }

  /** a point on a bolt's drawn path at fraction f (0 at the start) */
  private boltPoint(s: Slot, f: number, out: THREE.Vector3): THREE.Vector3 {
    const fi = f * BOLT_SEG;
    const i0 = Math.max(0, Math.min(BOLT_SEG - 1, Math.floor(fi)));
    const k = fi - i0;
    const o = s.off;
    return out.set(
      s.x + (s.x2 - s.x) * f + o[i0 * 3] + (o[i0 * 3 + 3] - o[i0 * 3]) * k,
      s.y + (s.y2 - s.y) * f + o[i0 * 3 + 1] + (o[i0 * 3 + 4] - o[i0 * 3 + 1]) * k,
      s.z + (s.z2 - s.z) * f + o[i0 * 3 + 2] + (o[i0 * 3 + 5] - o[i0 * 3 + 2]) * k,
    );
  }

  /** a straight lit strand drawn this frame only (a bowstring, a tether) */
  strand(x: number, y: number, z: number, x2: number, y2: number, z2: number, width: number, color: THREE.Color, alpha: number): void {
    const m = this.bolts.next();
    if (!m) return;
    const u = m.material.uniforms;
    (u.uA.value as THREE.Vector3).set(x, y, z);
    (u.uB.value as THREE.Vector3).set(x2, y2, z2);
    const rows = u.uOff.value as THREE.Vector3[];
    for (let i = 0; i < rows.length; i++) rows[i].set(0, 0, 0);
    u.uWidth.value = width;
    (u.uColor.value as THREE.Color).copy(color);
    u.uAlpha.value = alpha;
  }

  /** a vertical slit of light facing yaw that opens and closes (a rift torn in the air) */
  tear(x: number, y: number, z: number, yaw: number, width: number, height: number, hex: number, life: number): void {
    const s = this.spawn(T.TEAR, life);
    s.x = x; s.y = y; s.z = z; s.yaw = yaw; s.a = width; s.b = height;
    s.color.setHex(hex).multiplyScalar(1.8);
  }

  /** a veiling status the holder put on itself and that carries no other payload (no expiry effect): stealth */
  stealthy(statusId: string): boolean {
    return this.stealth(statusId);
  }

  cast(name: ClassCast, e: ReplicatedEntity, v: ActorView, look: AbilityLook, p: number, dt: number): void {
    CLASS_CAST_FX[name](this, e, v, look, p, dt);
  }
  release(name: ClassRelease, c: ReleaseCtx): void {
    CLASS_RELEASE_FX[name](this, c);
  }
  aura(name: ClassStatusVfx, e: ReplicatedEntity, v: ActorView, st: StatusInstance, dt: number, pScale: number): void {
    CLASS_STATUS_FX[name](this, e, v, st, dt, pScale);
  }

  /** a ground-targeted strike still arming: the star-rune draws its glyph and, in the last moments, the falling star */
  zoneArming(z: Zone, ownerX: number, ownerZ: number, color: number): void {
    if (z.def.visual !== 'star_rune') return;
    const p = 1 - z.delayLeft / Math.max(1e-3, z.delay);
    const R = z.shape.radius ?? 2;
    const x = z.shape.pos.x;
    const zz = z.shape.pos.z;
    C1.setHex(color).multiplyScalar(0.9);
    C2.setHex(STAR_WHITE);
    this.k.d.decals.next()?.look(DS.rune, C1, C2, Math.min(1, p * 1.6), 0.9, { additive: true, layer: 3, seed: z.id }).shape(DK.circle, x, zz, 0, R);
    const FALL = 0.55;
    if (z.delayLeft > FALL) return;
    const k = clamp01(1 - z.delayLeft / FALL);
    const g = this.k.groundAt(x, zz);
    let dx = ownerX - x;
    let dz = ownerZ - zz;
    const L = Math.hypot(dx, dz) || 1;
    dx /= L;
    dz /= L;
    // the star comes in steeply from behind the caster so it reads from the usual camera
    // (low enough that the play camera, 8-10 m behind and above the caster, sees most of the fall)
    const sx = x + dx * 5;
    const sy = g + 11;
    const sz = zz + dz * 5;
    const e = k * Math.sqrt(k);
    const hx = sx + (x - sx) * e;
    const hy = sy + (g + 0.3 - sy) * e;
    const hz = sz + (zz - sz) * e;
    const tail = 0.22;
    C3.setHex(STAR_WHITE).multiplyScalar(1.7);
    this.k.beamLine(hx + (sx - x) * tail, hy + (sy - g) * tail, hz + (sz - zz) * tail, hx, hy, hz, 0.3, C3, 0.05);
    const A = this.k.d.add;
    A.emit(hx, hy, hz, 0, 0, 0, C3, GLOW, 0.4, 1.3 * this.flashK);
    C1.setHex(0xffa040).multiplyScalar(2.2);
    for (let i = 0; i < 3; i++) A.emit(hx, hy, hz, (Math.random() - 0.5) * 2, 1 + Math.random() * 2, (Math.random() - 0.5) * 2, C1, EMBER, 0.8, 1.2);
  }

  /** the moment a zone arms (first tick); returns true when the preset drew its own impact */
  zoneArmed(z: Zone, color: number): void {
    if (z.def.visual !== 'star_rune') return;
    const x = z.shape.pos.x;
    const zz = z.shape.pos.z;
    const R = z.shape.radius ?? 2;
    const g = this.k.groundAt(x, zz);
    const A = this.k.d.add;
    const N = this.k.d.norm;
    this.k.shock(x, zz, R * 1.1, STAR_WHITE, 0.7, 0.34, 0, 1);
    this.k.shock(x, zz, R * 0.6, 0xff9a3a, 0.5, 0.2, 0.05, 0.9);
    this.k.shell(x, g + 0.6, zz, R * 0.7, 0xffc070, 0.35, true, 0.8);
    this.k.pillar(x, zz, R * 0.35, 9, STAR_WHITE, 0.45);
    this.mark(x, zz, R * 0.85, MARK.scorch, 0x1a1410, 0xff8a3a, 3.2);
    C1.setHex(0xffb060).multiplyScalar(2.2);
    A.burst(x, g + 0.4, zz, C1, 40, 8, SPARK, { up: 1.1, radius: R * 0.3 });
    A.burst(x, g + 0.3, zz, C1, 24, 2.5, EMBER, { up: 1.5, radius: R * 0.6 });
    N.burst(x, g + 0.3, zz, C2.setHex(0x3a332c), 18, 6, SHARD, { up: 1.2, radius: R * 0.3 });
    N.burst(x, g + 0.2, zz, C2.setHex(0x5a5048), 16, 3.5, DUST, { up: 0.3, flat: true, radius: R * 0.6 });
    A.emit(x, g + 1, zz, 0, 0, 0, C3.setHex(color).lerp(C2.setHex(STAR_WHITE), 0.6).multiplyScalar(2), GLOW, 1.2, 2.4 * this.flashK);
    this.ring(x, g + 0.2, zz, 0, false, 0.5, R * 1.15, 0.05, STAR_WHITE, 0.55, 0.6);
    this.k.dungeonView?.punchLight(x, g + 1.5, zz, 0xffb060, 2.2 * this.flashK);
    const dist = this.k.distToPlayer(x, zz);
    this.k.d.camera.addImpact('large', dist, z.ownerId === this.k.pid ? 1 : 0.6);
  }

  /** particles of an active zone; returns true when the preset owns them (the generic embers are then skipped) */
  zoneActive(z: Zone, rimHex: number, gz: number, r: number, dt: number): boolean {
    const vis = z.def.visual;
    if (ClassZones.handles(vis)) return true;
    if (vis === 'smoke') {
      // low, slow soot puffs: translucent enough that the floor and any telegraph under them still read
      const N = this.k.d.norm;
      const n = countFor(Math.min(10, 2 + r * 1.2) * N.scale, dt);
      C1.setHex(0x6c7268);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random()) * r * 0.85;
        N.emit(z.shape.pos.x + Math.cos(ang) * rr, gz + 0.25 + Math.random() * 0.5, z.shape.pos.z + Math.sin(ang) * rr, (Math.random() - 0.5) * 0.3, 0.12, (Math.random() - 0.5) * 0.3, C1, SMOKE, 0.8 + Math.random() * 0.5, 0.8 + Math.random() * 0.6);
      }
      return true;
    }
    if (vis === 'hallowed') {
      const A = this.k.d.add;
      const n = countFor(Math.min(24, 3 + r * r * 0.4) * A.scale, dt);
      C1.setHex(rimHex).multiplyScalar(1.6);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random()) * r * 0.95;
        A.emit(z.shape.pos.x + Math.cos(ang) * rr, gz + 0.05, z.shape.pos.z + Math.sin(ang) * rr, 0, 0.7 + Math.random() * 0.8, 0, C1, MOTE, 1.1, 0.6);
      }
      return true;
    }
    if (vis === 'frost_field' && z.team === 'party') {
      const A = this.k.d.add;
      const n = countFor(Math.min(16, 3 + r * r * 0.3) * A.scale, dt);
      C1.setHex(RIME).multiplyScalar(1.4);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random()) * r * 0.9;
        A.emit(z.shape.pos.x + Math.cos(ang) * rr, gz + 0.1 + Math.random() * 0.6, z.shape.pos.z + Math.sin(ang) * rr, 0, -0.2, 0, C1, FLAKE, 1.3, 1);
      }
      return true;
    }
    return false;
  }

  /** per-preset trail of a projectile in flight, sampled by distance (returns false for the founding presets) */
  trail(preset: ProjectilePreset, x: number, y: number, z: number, color: THREE.Color, size: number): boolean {
    const A = this.k.d.add;
    const N = this.k.d.norm;
    switch (preset) {
      case 'arcane_bolt':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.7), MOTE, 0.35, size * 2.2);
        if (Math.random() < 0.5) A.emit(x, y, z, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, C2.copy(color).lerp(C3.setRGB(1, 1, 1), 0.5).multiplyScalar(1.6), SPARK, 0.6, 0.6);
        return true;
      case 'frost_shard':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.5), MOTE, 0.25, size * 1.6);
        if (Math.random() < 0.6) A.emit(x, y, z, (Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4, C2.setHex(RIME).multiplyScalar(1.6), FLAKE, 0.7, 1);
        return true;
      case 'fire_lance':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.8), MOTE, 0.3, size * 2.4);
        A.emit(x, y, z, (Math.random() - 0.5) * 0.6, 0.8 + Math.random(), (Math.random() - 0.5) * 0.6, C2.copy(color).multiplyScalar(1.8), EMBER, 0.8, 1.2);
        if (Math.random() < 0.3) N.emit(x, y, z, 0, 0.6, 0, C3.setHex(0x2e2824), DUST, 0.6, 0.35);
        return true;
      case 'holy_bolt':
        A.emit(x, y, z, 0, 0.35, 0, C1.copy(color).multiplyScalar(0.8), MOTE, 0.5, size * 1.8);
        return true;
      case 'hammer':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.5), MOTE, 0.25, size * 1.6);
        if (Math.random() < 0.5) A.emit(x, y, z, (Math.random() - 0.5), Math.random(), (Math.random() - 0.5), C2.copy(color).multiplyScalar(1.6), SPARK, 0.5, 0.7);
        return true;
      case 'dagger':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.35), MOTE, 0.2, size * 1.2);
        return true;
      case 'ember_flick':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.7), MOTE, 0.3, size * 1.8);
        if (Math.random() < 0.7) A.emit(x, y, z, rand(-0.3, 0.3), 0.6 + Math.random(), rand(-0.3, 0.3), C2.copy(color).multiplyScalar(1.6), EMBER, 0.7, 1);
        return true;
      case 'brimstone':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.8), MOTE, 0.4, size * 2.6);
        A.emit(x, y, z, rand(-0.5, 0.5), 0.8 + Math.random(), rand(-0.5, 0.5), C2.copy(color).multiplyScalar(1.8), EMBER, 0.9, 1.3);
        if (Math.random() < 0.7) N.emit(x, y + 0.1, z, rand(-0.2, 0.2), 0.7, rand(-0.2, 0.2), C3.setHex(0x2a2220), PUFF, 0.9, size * 1.6);
        return true;
      case 'hunt_arrow':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.3), MOTE, 0.22, size * 1.1);
        return true;
      case 'barbed_arrow':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.7), MOTE, 0.35, size * 2.2);
        if (Math.random() < 0.6) A.emit(x, y, z, rand(-0.8, 0.8), rand(-0.4, 0.8), rand(-0.8, 0.8), C2.copy(color).multiplyScalar(1.6), SPARK, 0.5, 0.7);
        return true;
      case 'gale_spark':
        A.emit(x, y, z, 0, 0, 0, C1.copy(color).multiplyScalar(0.6), MOTE, 0.25, size * 1.8);
        if (Math.random() < 0.6) A.emit(x, y, z, rand(-1.5, 1.5), rand(-1, 1.5), rand(-1.5, 1.5), C2.copy(color).multiplyScalar(1.7), SPARK, 0.6, 0.6);
        if (Math.random() < 0.22) this.bolt(x, y, z, x + rand(-0.7, 0.7), y + rand(-0.5, 0.4), z + rand(-0.7, 0.7), 0.035, STORM, 0.07, 1.5, 0);
        return true;
      default:
        return false;
    }
  }

  /** extra flourish when a later-class projectile lands */
  projectileImpact(preset: ProjectilePreset, x: number, y: number, z: number, color: THREE.Color, ended: boolean): void {
    const A = this.k.d.add;
    const N = this.k.d.norm;
    const g = this.k.groundAt(x, z);
    switch (preset) {
      case 'arcane_bolt':
        this.ring(x, y, z, 0, false, 0.1, 0.7, 0.14, color.getHex(), 0.22, 0);
        break;
      case 'frost_shard':
        N.burst(x, y, z, C1.setHex(0xe8f8ff), 8, 4, ICE, { up: 0.6 });
        break;
      case 'fire_lance':
        A.burst(x, y, z, C1.copy(color).multiplyScalar(1.8), 8, 2, EMBER, { up: 1 });
        if (ended) this.mark(x, z, 0.8, MARK.scorch, 0x1a1410, 0xff8a3a, 1.6);
        break;
      case 'holy_bolt':
        this.glyph(x, y, z, GLYPH.sun, 0.3, 0.75, color.getHex(), 0.25, 1.5);
        break;
      case 'hammer':
        this.k.shock(x, z, 1.3, color.getHex(), 0.4, 0.14, 0, 0.8);
        this.glyph(x, y, z, GLYPH.sun, 0.35, 0.9, color.getHex(), 0.28, 1);
        N.burst(x, g + 0.2, z, C1.setHex(0x6a625a), 6, 2, DUST, { up: 0.2, flat: true });
        break;
      case 'dagger':
        A.burst(x, y, z, C1.copy(color).multiplyScalar(1.4), 5, 3, SPARK, { up: 0.3 });
        break;
      case 'ember_flick':
        A.burst(x, y, z, C1.copy(color).multiplyScalar(1.6), 7, 2, EMBER, { up: 1 });
        break;
      case 'brimstone':
        A.burst(x, y, z, C1.copy(color).multiplyScalar(1.8), 14, 3, EMBER, { up: 1.2 });
        N.burst(x, y, z, C2.setHex(0x2a2220), 8, 1.5, PUFF, { up: 0.6 });
        this.k.shock(x, z, 1.5, BRIM_GOLD, 0.35, 0.12, 0, 0.8);
        if (ended) this.mark(x, z, 1, MARK.scorch, 0x1a1410, 0xff8a3a, 1.8);
        this.k.dungeonView?.punchLight(x, y, z, EMBER_HOT, 0.9 * this.flashK);
        break;
      case 'hunt_arrow':
        A.burst(x, y, z, C1.setHex(0xfff0d0).multiplyScalar(1.4), 5, 3, SPARK, { up: 0.3 });
        N.burst(x, y, z, C2.setHex(0x6a5038), 3, 2, SHARD, { up: 0.5 });
        break;
      case 'barbed_arrow':
        A.burst(x, y, z, C1.copy(color).multiplyScalar(1.6), 14, 5, SPARK, { up: 0.4 });
        this.ring(x, y, z, 0, false, 0.15, 0.9, 0.1, color.getHex(), 0.22, 0);
        this.k.shock(x, z, 1.3, FLETCH, 0.3, 0.1, 0, 0.7);
        break;
      case 'gale_spark':
        for (let i = 0; i < 3; i++) {
          const a = Math.random() * Math.PI * 2;
          this.bolt(x, y, z, x + Math.cos(a) * 1.1, y + rand(-0.5, 0.4), z + Math.sin(a) * 1.1, 0.05, STORM, 0.1, 1.4, 0);
        }
        A.burst(x, y, z, C1.copy(color).multiplyScalar(1.6), 8, 4, SPARK, { up: 0.3 });
        break;
      default:
        break;
    }
  }

  // ───────── pooled primitives ─────────

  private spawn(kind: number, life: number): Slot {
    let s: Slot | null = null;
    let oldest = this.slots[0];
    for (const t of this.slots) {
      if (!t.alive) { s = t; break; }
      if (t.t / t.life > oldest.t / oldest.life) oldest = t;
    }
    const slot = s ?? oldest;
    slot.alive = true;
    slot.kind = kind;
    slot.t = 0;
    slot.life = Math.max(0.01, life);
    return slot;
  }

  /** an expanding ring: horizontal, or vertical facing yaw (muzzle rings); vy lifts it while it grows */
  ring(x: number, y: number, z: number, yaw: number, vertical: boolean, r0: number, r1: number, width: number, hex: number, life: number, vy: number): void {
    const s = this.spawn(T.RING, life);
    s.x = x; s.y = y; s.z = z; s.yaw = yaw; s.flag = vertical ? 1 : 0;
    s.a = r0; s.b = r1; s.c = width; s.vy = vy;
    s.color.setHex(hex).multiplyScalar(1.5);
  }

  /** a short-lived floor mark (scorch, rime, a fading seal) that sits on the ground under it */
  mark(x: number, z: number, radius: number, pattern: number, hex: number, rimHex: number, life: number): void {
    const s = this.spawn(T.MARK, Math.min(.14, life * .36));
    s.x = x; s.z = z; s.a = radius * .65; s.flag = pattern; s.seed = Math.random() * 7;
    s.color.setHex(hex);
    s.rim.setHex(rimHex);
  }

  /** a glyph ring drawn quickly on the floor then faded */
  rune(x: number, z: number, radius: number, hex: number, rimHex: number, life: number, seed: number): void {
    const s = this.spawn(T.RUNE, life);
    s.x = x; s.z = z; s.a = radius; s.seed = seed;
    s.color.setHex(hex);
    s.rim.setHex(rimHex);
  }

  /** a billboard glyph that pops from size a to b and fades */
  glyph(x: number, y: number, z: number, tile: number, size0: number, size1: number, hex: number, life: number, spin: number): void {
    const s = this.spawn(T.GLYPH, life);
    s.x = x; s.y = y; s.z = z; s.flag = tile; s.a = size0; s.b = size1; s.c = spin;
    s.color.setHex(hex).multiplyScalar(1.8);
  }

  update(dt: number): void {
    const D = this.k.d.decals;
    for (const s of this.slots) {
      if (!s.alive) continue;
      s.t += dt;
      if (s.t >= s.life) {
        s.alive = false;
        continue;
      }
      const k = s.t / s.life;
      switch (s.kind) {
        case T.RING: {
          const m = this.rings.next();
          if (!m) break;
          const r = s.a + (s.b - s.a) * easeOutCubic(k);
          m.position.set(s.x, s.y + s.vy * s.t, s.z);
          if (s.flag) m.rotation.set(Math.PI / 2, s.yaw, 0, 'YXZ');
          else m.rotation.set(0, 0, 0);
          m.scale.setScalar(Math.max(0.01, r));
          const u = m.material.uniforms;
          (u.uColor.value as THREE.Color).copy(s.color);
          u.uAlpha.value = Math.pow(1 - k, 1.5) * this.flashK;
          u.uWidth.value = s.c;
          u.uTicks.value = 0;
          break;
        }
        case T.MARK: {
          const fade = Math.min(1, s.t / 0.06) * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4);
          D.next()?.look(DS.mark, s.color, s.rim, k, fade, { pattern: s.flag, seed: s.seed, layer: 0 }).shape(DK.circle, s.x, s.z, 0, s.a);
          break;
        }
        case T.RUNE:
          D.next()?.look(DS.rune, s.color, s.rim, Math.min(1, k * 4), k < 0.6 ? 1 : (1 - k) / 0.4, { additive: true, layer: 2, seed: s.seed }).shape(DK.circle, s.x, s.z, 0, s.a);
          break;
        case T.GLYPH: {
          const size = s.a + (s.b - s.a) * easeOutCubic(k);
          this.k.d.glyphs.add(s.x, s.y, s.z, size, s.flag, s.color, (1 - k) * this.flashK, s.t * s.c);
          break;
        }
        case T.BOLT: {
          const m = this.bolts.next();
          if (!m) break;
          if (s.reseed > 0 && s.t >= s.nextKink) {
            this.kink(s);
            s.nextKink = s.t + s.reseed;
          }
          const u = m.material.uniforms;
          (u.uA.value as THREE.Vector3).set(s.x, s.y, s.z);
          (u.uB.value as THREE.Vector3).set(s.x2, s.y2, s.z2);
          const rows = u.uOff.value as THREE.Vector3[];
          const o = s.off;
          for (let i = 0; i <= BOLT_SEG; i++) rows[i].set(o[i * 3], o[i * 3 + 1], o[i * 3 + 2]);
          u.uWidth.value = s.w * (1 - 0.45 * k);
          (u.uColor.value as THREE.Color).copy(s.color);
          u.uAlpha.value = (k < 0.15 ? 1 : Math.pow(1 - (k - 0.15) / 0.85, 1.4)) * (0.75 + 0.25 * Math.random()) * this.flashK;
          break;
        }
        case T.TEAR: {
          const m = this.rings.next();
          if (!m) break;
          const open = Math.sin(Math.min(1, k * 1.15) * Math.PI);
          m.position.set(s.x, s.y, s.z);
          m.rotation.set(Math.PI / 2, s.yaw, 0, 'YXZ');
          m.scale.set(Math.max(0.01, s.a * open), 1, Math.max(0.01, s.b * (0.6 + 0.4 * open)));
          const u = m.material.uniforms;
          (u.uColor.value as THREE.Color).copy(s.color);
          u.uAlpha.value = Math.min(1, open * 1.4) * this.flashK;
          u.uWidth.value = 0.22;
          u.uTicks.value = 0;
          if (Math.random() < 0.5) {
            this.k.d.add.emit(s.x + rand(-0.4, 0.4) * s.a * open, s.y + rand(-0.4, 0.4) * s.b, s.z, rand(-0.5, 0.5), rand(0.2, 1.2), rand(-0.5, 0.5), C1.copy(s.color), EMBER, 0.7, 1);
          }
          break;
        }
        default:
          break;
      }
    }
    this.zones.update(dt);
  }

  begin(): void {
    this.rings.begin();
    this.bolts.begin();
    this.props.begin();
  }
  end(): void {
    this.rings.end();
    this.bolts.end();
    this.props.end();
  }
  shaderSamples() { return [this.rings.meshes[0], this.bolts.meshes[0]]; }
  warm(): void {
    this.rings.begin();
    this.rings.next();
    this.bolts.begin();
    this.bolts.next();
    this.props.warm();
  }
  reset(): void {
    for (const s of this.slots) s.alive = false;
    this.zones.reset();
  }
  dispose(): void {
    this.rings.dispose();
    this.bolts.dispose();
    this.props.dispose();
  }
}
