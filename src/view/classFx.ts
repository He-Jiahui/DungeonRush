import * as THREE from 'three';
import type { ReplicatedEntity, StatusInstance, Zone } from '../core/types';
import type { ActorView } from './actors';
import { DK, DS, MARK } from './decals';
import type { FxDeps } from './fx';
import type { DungeonView } from './dungeon';
import type { AbilityLook } from './looks';
import { ringPool, type MeshPool } from './fxpools';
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
  readonly dungeonView: DungeonView | null;
  groundAt(x: number, z: number): number;
  shock(x: number, z: number, radius: number, hex: number, life?: number, width?: number, delay?: number, strength?: number): void;
  pillar(x: number, z: number, radius: number, height: number, hex: number, life: number): void;
  shell(x: number, y: number, z: number, radius: number, hex: number, life: number, grow?: boolean, strength?: number): void;
  slash(x: number, y: number, z: number, yaw: number, radius: number, half: number, sweep: number, mirror: boolean, tilt: number, color: THREE.Color, strength: number): void;
  beamLine(x: number, y: number, z: number, x2: number, y2: number, z2: number, width: number, color: THREE.Color, life: number): void;
  distToPlayer(x: number, z: number): number;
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

const T = { RING: 0, MARK: 1, RUNE: 2, GLYPH: 3 } as const;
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
  readonly color = new THREE.Color();
  readonly rim = new THREE.Color();
}

const C1 = new THREE.Color();
const C2 = new THREE.Color();
const C3 = new THREE.Color();
const V1 = new THREE.Vector3();
const STAR_WHITE = 0xfff3d6;
const RIME = 0xd8f4ff;
const SOOT = 0x5c605a;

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

export const CLASS_RELEASE_FX: Record<ClassRelease, ReleaseFn> = {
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
};

/** pooled presentation state for the later classes' presets */
export class ClassFx {
  readonly rings: MeshPool;
  private readonly slots: Slot[] = [];
  /** 1, or less with the reduce-flash setting: scales flashes, glows and punch lights */
  flashK = 1;

  constructor(readonly k: FxKit, parent: THREE.Object3D, time: THREE.IUniform, private readonly stealth: (statusId: string) => boolean) {
    this.rings = ringPool(parent, 24, time);
    for (let i = 0; i < 64; i++) this.slots.push(new Slot());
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
    const s = this.spawn(T.MARK, life);
    s.x = x; s.z = z; s.a = radius; s.flag = pattern; s.seed = Math.random() * 7;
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
        default:
          break;
      }
    }
  }

  begin(): void {
    this.rings.begin();
  }
  end(): void {
    this.rings.end();
  }
  warm(): void {
    this.rings.begin();
    this.rings.next();
  }
  reset(): void {
    for (const s of this.slots) s.alive = false;
  }
  dispose(): void {
    this.rings.dispose();
  }
}
