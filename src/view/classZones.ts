import * as THREE from 'three';
import type { Zone } from '../core/types';
import type { ClassFx } from './classFx';
import { COLOSSUS_SHOULDER, FIEND_SHOULDER, FUSE_TIP, GREAT_CROWN, POST_CROWN, propLook, type PropItem } from './classProps';
import { MARK } from './decals';
import { DUST, EMBER, GLOW, MOTE, SHARD, SPARK, type EmitSpec } from './particles';
import { clamp01, easeOutCubic } from './util';

/**
 * Zone shows of the ranged classes: the roaming familiars, the enemy-latched Gnawling, the colossus slamming out of a rift,
 * the brimstone gate, the thrown traps (jaw and powder cask), the arrow volley, the storm-posts and the sky strike.
 * Each zone keeps a small state record from the frame it is first seen until its exit show has played; the exit is
 * driven by removal and its outcome (a duration-0 zone erupts as it leaves, a trap snaps or bursts when sprung,
 * and fizzles when it ran out). Ticks are read from the zone clock, so slams and bolts land on the real damage ticks.
 */

export const CLASS_ZONE_VISUALS = ['fiend_hound', 'fiend_emberling', 'fiend_swarm', 'fiend_warden', 'hawk_follow', 'hawk_circle', 'fiend_latch', 'fiend_colossus', 'brimstone_gate', 'snare_jaw', 'snare_cask', 'arrow_rain', 'storm_post', 'storm_crown', 'sky_strike'] as const;
type Vis = (typeof CLASS_ZONE_VISUALS)[number];
const VIS = new Set<string>(CLASS_ZONE_VISUALS);

const EMBER_HOT = 0xff7a2a;
const BRIM = 0xffa040;
const SMOKE_C = 0x2e2626;
const SNARE = 0xd8ff8a;
const POWDER = 0xffc070;
const STORM = 0x9ff0ff;
const STORM_W = 0xe0fbff;

const STREAK: EmitSpec = { life: 0.32, size: 0.05, gravity: 0, drag: 0, growth: 1, stretch: 0.012, shape: 1, alpha: 1.4 };
const WISP: EmitSpec = { life: 1.3, size: 0.4, gravity: -0.6, drag: 1.6, growth: 2.2, stretch: 0, shape: 0, alpha: 0.32 };
const FALL = 0.34;
const DROPS = 48;

interface ZState {
  vis: Vis;
  z: Zone;
  seen: number;
  /** seconds since first seen, and since armed (-1 before) */
  t: number;
  armT: number;
  /** tick counter of the zone clock (-1 before the first tick) */
  k: number;
  /** seconds since the zone left the world (-1 while it is still there) */
  goneT: number;
  sprung: boolean;
  x: number; zz: number; g: number;
  ownerX: number; ownerZ: number;
  /** where a thrown trap left the hand */
  sx: number; sy: number; sz: number;
  yaw: number;
  seed: number;
  /** arrow volley drops: x, z, landing time, flags (1 = landed) */
  drops: Float32Array | null;
  dropN: number;
  dropAcc: number;
  crackle: number;
  opacity?:number;
  previousTick: number;
  /** During a re-post the telegraph uses the new sim position while the old body sinks. */
  previousPost?: {x:number; z:number};
}

const V1 = new THREE.Vector3();
const C1 = new THREE.Color();
const C2 = new THREE.Color();
const easeOutBack = (k: number): number => {
  const c = 1.7;
  const x = clamp01(k) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
const rand = (a: number, b: number): number => a + Math.random() * (b - a);

export class ClassZones {
  private readonly states = new Map<number, ZState>();
  private readonly free: ZState[] = [];
  private frame = 0;
  private readonly ringTargets=new Set<number>();
  private readonly foes: number[] = [];

  constructor(private readonly fx: ClassFx) {}

  static handles(visual: string | undefined): boolean {
    return !!visual && VIS.has(visual);
  }

  /** every frame, for every zone in the world (arming or active) */
  frame1(z: Zone, dt: number, opacity=1): void {
    const vis = z.def.visual;
    if (!vis || !VIS.has(vis)) return;
    let s = this.states.get(z.id);
    if (!s) {
      s = this.make(z, vis as Vis);
      this.states.set(z.id, s);
    }
    if(z.delayLeft>0 && s.armT>=0){
      s.previousPost={x:s.x,z:s.zz};this.puff(s.x,s.g,s.zz,.6,EMBER_HOT);
      s.t=0;s.armT=-1;s.k=-1;s.previousTick=-1;
    }
    s.opacity=opacity;
    s.seen = this.frame;
    s.z = z;
    s.t += dt;
    s.x = z.shape.pos.x;
    s.zz = z.shape.pos.z;
    s.g = this.fx.k.groundAt(s.x, s.zz);
    const ov = this.fx.k.d.actors.get(z.ownerId);
    if (ov) {
      s.ownerX = ov.x;
      s.ownerZ = ov.z;
    }
    if (z.delayLeft <= 0) {
      if (s.armT < 0) {
        s.armT = 0;
        this.armed(s);
      } else s.armT += dt;
      if (!z.def.trap && z.duration > 0) {
        const iv = Math.max(1e-3, z.def.interval ?? 0.5);
        if(z.def.bound){
          if((s.previousTick<0 || z.tickLeft>s.previousTick+1e-5) && z.tickLeft>0){s.k++;this.tick(s);}
          s.previousTick=z.tickLeft;
        } else {
        const k = Math.floor((z.duration - z.timeLeft) / iv + 1e-4);
        if (k !== s.k) {
          s.k = k;
          this.tick(s);
        }
        }
      }
    }
  }

  private make(z: Zone, vis: Vis): ZState {
    const s: ZState = this.free.pop() ?? {
      vis, z, seen: 0, t: 0, armT: -1, k: -1, goneT: -1, sprung: false, x: 0, zz: 0, g: 0, ownerX: 0, ownerZ: 0, sx: 0, sy: 0, sz: 0,
      yaw: 0, seed: 0, drops: null, previousTick:-1, dropN: 0, dropAcc: 0, crackle: 0,
    };
    s.vis = vis; s.z = z; s.previousPost=undefined; s.previousTick=-1; s.t = 0; s.armT = -1; s.k = -1; s.goneT = -1; s.sprung = false; s.dropN = 0; s.dropAcc = 0; s.crackle = 0;
    s.x = z.shape.pos.x; s.zz = z.shape.pos.z; s.g = this.fx.k.groundAt(s.x, s.zz);
    s.seed = Math.random() * 100;
    const ov = this.fx.k.d.actors.get(z.ownerId);
    s.ownerX = ov ? ov.x : s.x;
    s.ownerZ = ov ? ov.z : s.zz;
    if (ov) {
      const h = ov.castPoint(V1, 'handR');
      s.sx = h.x; s.sy = h.y; s.sz = h.z;
    } else {
      s.sx = s.x; s.sy = s.g + 1.2; s.sz = s.zz;
    }
    if(z.def.bound && ov){
      this.fx.k.beamLine(s.sx,s.sy,s.sz,s.x,s.g+.35,s.zz,.018,C1.setHex(0xc8684a),.6);
      this.puff(s.x,s.g,s.zz,.45,EMBER_HOT);
    }
    s.yaw = Math.atan2(s.ownerX - s.x, s.ownerZ - s.zz);
    if (vis === 'arrow_rain' && !s.drops) s.drops = new Float32Array(DROPS * 4);
    return s;
  }

  /** the frame a zone arms (its delay ran out) */
  private armed(s: ZState): void {
    const k = this.fx.k;
    const A = k.d.add;
    const N = k.d.norm;
    const R = s.z.shape.radius ?? 2;
    switch (s.vis) {
      case 'fiend_latch':
        this.puff(s.x, s.g, s.zz, 0.6, EMBER_HOT);
        break;
      case 'snare_jaw':
      case 'snare_cask':
        N.burst(s.x, s.g + 0.1, s.zz, C1.setHex(0x6a625a), 8, 1.6, DUST, { up: 0.2, flat: true, radius: 0.3 });
        A.burst(s.x, s.g + 0.15, s.zz, C2.setHex(s.vis === 'snare_jaw' ? SNARE : POWDER).multiplyScalar(1.6), 6, 2, SPARK, { up: 0.6 });
        this.fx.ring(s.x, s.g + 0.06, s.zz, 0, false, 0.2, R * 0.9, 0.05, s.vis === 'snare_jaw' ? SNARE : POWDER, 0.4, 0);
        break;
      case 'storm_post':
      case 'storm_crown':
        k.shock(s.x, s.zz, R * 0.45, STORM, 0.45, 0.16, 0, 0.8);
        N.burst(s.x, s.g + 0.2, s.zz, C1.setHex(0x5a5048), 12, 3, DUST, { up: 0.3, flat: true, radius: 0.6 });
        A.burst(s.x, s.g + 0.3, s.zz, C2.setHex(STORM).multiplyScalar(1.8), 20, 5, SPARK, { up: 0.7, flat: true });
        k.dungeonView?.punchLight(s.x, s.g + 2, s.zz, STORM, 0.9 * this.fx.flashK);
        break;
      case 'fiend_colossus':
        k.shock(s.x, s.zz, R, BRIM, 0.55, 0.22, 0, 0.9);
        N.burst(s.x, s.g + 0.3, s.zz, C1.setHex(SMOKE_C), 14, 3, WISP, { up: 0.5, radius: R * 0.4 });
        k.d.camera.addImpact('medium', k.distToPlayer(s.x, s.zz), s.z.ownerId === k.pid ? 0.8 : 0.5);
        break;
      default:
        break;
    }
  }

  /** a damage tick of a ticking zone (read off its clock) */
  private tick(s: ZState): void {
    const k = this.fx.k;
    const A = k.d.add;
    switch (s.vis) {
      case 'fiend_hound': case 'fiend_emberling': case 'hawk_follow': case 'fiend_latch': {
        if(s.z.followId===s.z.ownerId)break;
        const follower = s.z.def.followSpeed !== undefined;
        if (follower && (s.z.followId === null || !k.foes(s.x, s.zz, s.z.shape.radius ?? 2, s.z.team, this.foes, 1))) break;
        const hv = this.latchHost(s);
        const x = hv ? hv.x : s.x;
        const z = hv ? hv.z : s.zz;
        const y = hv ? hv.chestY() : s.g + 0.5;
        A.burst(x, y, z, C1.setHex(EMBER_HOT).multiplyScalar(2), 10, 3.5, SPARK, { up: 0.5 });

        C2.setHex(EMBER_HOT).multiplyScalar(1.3);
        k.slash(x, y, z, Math.atan2(x - s.ownerX, z - s.ownerZ) + Math.PI, 0.6, 0.7, 0.08, (s.k & 1) === 1, 1.2, C2, 0.7);
        break;
      }
      case 'fiend_colossus':
        // the slam itself is placed by the arm pose in draw(); nothing more here
        break;
      case 'storm_post':
      case 'storm_crown':
        this.stormTick(s);
        break;
      default:
        break;
    }
  }

  private stormTick(s: ZState): void {
    const k = this.fx.k;
    const A = k.d.add;
    const great = s.vis === 'storm_crown';
    const R = s.z.shape.radius ?? 6;
    const cy = s.g + (great ? GREAT_CROWN : POST_CROWN) * this.postScale(s);
    const n = k.foes(s.x, s.zz, R, s.z.team, this.foes, great ? 4 : 3);
    C1.setHex(STORM).multiplyScalar(1.8);
    A.emit(s.x, cy, s.zz, 0, 0, 0, C1, GLOW, great ? 1.6 : 1.1, 1.4 * this.fx.flashK);
    for (let i = 0; i < n; i++) {
      const v = k.d.actors.get(this.foes[i]);
      if (!v) continue;
      const ty = v.chestY();
      this.fx.bolt(s.x, cy, s.zz, v.x, ty, v.z, great ? 0.2 : 0.15, STORM, 0.2, 1.1, 1);
      A.burst(v.x, ty, v.z, C1, 9, 4, SPARK, { up: 0.4 });
    }
    if (n === 0 || great) {
      // with nothing to strike (and always under the great post) a fork runs to the floor inside the ward
      const a = Math.random() * Math.PI * 2;
      const r = rand(0.35, 0.8) * R;
      const gx = s.x + Math.cos(a) * r;
      const gz = s.zz + Math.sin(a) * r;
      const gg = k.groundAt(gx, gz);
      this.fx.bolt(s.x, cy, s.zz, gx, gg + 0.05, gz, great ? 0.16 : 0.12, STORM_W, 0.16, 1.2, 1);
      k.shock(gx, gz, 1.2, STORM, 0.3, 0.1, 0, 0.6);
      A.burst(gx, gg + 0.1, gz, C1, 6, 3, SPARK, { up: 0.6 });
    }
    k.dungeonView?.punchLight(s.x, cy, s.zz, STORM, (great ? 1.1 : 0.8) * this.fx.flashK);
  }

  private postScale(s: ZState): number {
    return s.vis === 'storm_crown' ? 1 : 1;
  }

  /** Remote views receive the outcome even when the final zone object was never replicated. */
  trapSprung(id: number): void {
    const s = this.states.get(id);
    if (s) s.sprung = true;
  }

  /** the zone left the world this frame: play its exit */
  private gone(s: ZState): void {
    const z = s.z;
    s.sprung ||= !!z.triggered;
    const k = this.fx.k;
    const A = k.d.add;
    const N = k.d.norm;
    const R = z.shape.radius ?? 2;
    const x = s.x;
    const zz = s.zz;
    const g = s.g;
    const own = z.ownerId === k.pid ? 1 : 0.6;
    const dist = k.distToPlayer(x, zz);
    switch (s.vis) {
      case 'brimstone_gate': {
        k.pillar(x, zz, R * 0.42, 9, EMBER_HOT, 0.6);
        k.shock(x, zz, R * 1.05, BRIM, 0.7, 0.34, 0, 1);
        k.shock(x, zz, R * 0.6, 0xff5a1f, 0.5, 0.2, 0.05, 0.9);
        k.shell(x, g + 0.8, zz, R * 0.6, EMBER_HOT, 0.35, true, 0.8);
        this.fx.mark(x, zz, R * 0.85, MARK.scorch, 0x1a1410, 0xff8a3a, 3.2);
        A.burst(x, g + 0.4, zz, C1.setHex(BRIM).multiplyScalar(2.2), 44, 9, SPARK, { up: 1.3, radius: R * 0.3 });
        A.burst(x, g + 0.3, zz, C1, 30, 3.2, EMBER, { up: 1.8, radius: R * 0.5 });
        N.burst(x, g + 0.3, zz, C2.setHex(0x2a2220), 18, 7, SHARD, { up: 1.4, radius: R * 0.3 });
        N.burst(x, g + 0.5, zz, C2.setHex(SMOKE_C), 16, 3, WISP, { up: 0.8, radius: R * 0.5 });
        A.emit(x, g + 1.2, zz, 0, 0, 0, C1.setHex(BRIM).multiplyScalar(2), GLOW, 1.4, 2.6 * this.fx.flashK);
        k.dungeonView?.punchLight(x, g + 1.5, zz, EMBER_HOT, 2.4 * this.fx.flashK);
        k.d.camera.addImpact('large', dist, own);
        break;
      }
      case 'sky_strike': {
        const top = g + 15;
        const ox = Math.sin(s.yaw) * 2.5;
        const oz = Math.cos(s.yaw) * 2.5;
        this.fx.bolt(x + ox, top, zz + oz, x, g + 0.05, zz, 0.55, STORM_W, 0.32, 1.25, 3);
        this.fx.bolt(x + ox * 0.6, top, zz + oz * 0.6, x, g + 0.05, zz, 0.22, STORM, 0.2, 1.6, 1);
        k.pillar(x, zz, R * 0.35, 12, STORM, 0.35);
        k.shock(x, zz, R * 1.3, STORM_W, 0.6, 0.32, 0, 1);
        k.shock(x, zz, R * 0.7, STORM, 0.45, 0.16, 0.05, 0.9);
        this.fx.mark(x, zz, R * 0.8, MARK.scorch, 0x10161a, 0x9ff0ff, 2.6);
        A.burst(x, g + 0.3, zz, C1.setHex(STORM_W).multiplyScalar(2.2), 40, 9, SPARK, { up: 1.1, radius: 0.4 });
        N.burst(x, g + 0.2, zz, C2.setHex(0x4a4a50), 14, 3.5, DUST, { up: 0.3, flat: true, radius: R * 0.4 });
        A.emit(x, g + 1, zz, 0, 0, 0, C1.setHex(STORM).multiplyScalar(2), GLOW, 1.6, 2.8 * this.fx.flashK);
        k.dungeonView?.punchLight(x, g + 2.5, zz, STORM_W, 2.8 * this.fx.flashK);
        k.d.camera.addImpact('large', dist, own);
        break;
      }
      case 'snare_jaw':
        if (s.sprung) {
          A.burst(x, g + 0.25, zz, C1.setHex(SNARE).multiplyScalar(2), 16, 5, SPARK, { up: 0.8 });
          A.burst(x, g + 0.3, zz, C2.setHex(0xfff0d0).multiplyScalar(1.8), 10, 4, SPARK, { up: 0.2, flat: true });
          C2.setHex(SNARE).multiplyScalar(1.4);
          k.slash(x, g + 0.35, zz, s.yaw, 0.55, 0.9, 0.06, false, 1.57, C2, 0.9);
          k.slash(x, g + 0.35, zz, s.yaw + Math.PI, 0.55, 0.9, 0.06, true, 1.57, C2, 0.9);
          N.burst(x, g + 0.1, zz, C1.setHex(0x6a625a), 8, 2, DUST, { up: 0.2, flat: true });
          k.d.camera.addImpact('medium', dist, own * 0.7);
        }
        break;
      case 'snare_cask':
        if (s.sprung) {
          k.shock(x, zz, R * 1.1, POWDER, 0.6, 0.3, 0, 1);
          k.shock(x, zz, R * 0.55, 0xff7a2a, 0.45, 0.18, 0.04, 0.9);
          k.shell(x, g + 0.6, zz, R * 0.55, POWDER, 0.3, true, 0.8);
          this.fx.mark(x, zz, R * 0.75, MARK.scorch, 0x1a1410, 0xffb060, 3);
          A.burst(x, g + 0.5, zz, C1.setHex(POWDER).multiplyScalar(2.2), 40, 9, SPARK, { up: 1.1, radius: 0.3 });
          A.burst(x, g + 0.4, zz, C1.setHex(EMBER_HOT).multiplyScalar(2), 24, 3.5, EMBER, { up: 1.6, radius: R * 0.4 });
          N.burst(x, g + 0.4, zz, C2.setHex(0x5a4028), 18, 7, SHARD, { up: 1.3, radius: 0.3 });
          N.burst(x, g + 0.6, zz, C2.setHex(0x3a3634), 16, 3, WISP, { up: 0.9, radius: R * 0.4 });
          A.emit(x, g + 0.8, zz, 0, 0, 0, C1.setHex(POWDER).multiplyScalar(2), GLOW, 1.4, 2.4 * this.fx.flashK);
          k.dungeonView?.punchLight(x, g + 1.2, zz, POWDER, 2.2 * this.fx.flashK);
          k.d.camera.addImpact('large', dist, own);
        } else {
          N.burst(x, g + FUSE_TIP[1], zz, C2.setHex(0x5a5654), 5, 0.8, WISP, { up: 1 });
        }
        break;
      case 'hawk_follow': case 'fiend_swarm': case 'fiend_hound': case 'fiend_emberling': case 'fiend_warden':
      case 'fiend_latch':
        this.puff(x, g, zz, 0.5, EMBER_HOT);
        break;
      case 'fiend_colossus':
        A.burst(x, g + 0.5, zz, C1.setHex(BRIM).multiplyScalar(2), 24, 3, EMBER, { up: 1.8, radius: R * 0.3 });
        break;
      case 'storm_post':
      case 'storm_crown':
        A.burst(x, g + 1, zz, C1.setHex(STORM).multiplyScalar(1.8), 14, 3, SPARK, { up: 0.6, radius: 0.3 });
        N.burst(x, g + 0.2, zz, C2.setHex(0x5a5048), 10, 2.4, DUST, { up: 0.2, flat: true, radius: 0.5 });
        break;
      default:
        break;
    }
  }

  /** how long a zone's exit show keeps drawing after it left the world */
  private static afterlife(s: ZState): number {
    switch (s.vis) {
      case 'brimstone_gate': return 1.0;
      case 'snare_jaw': return s.sprung ? 0.55 : 0.5;
      case 'snare_cask': return s.sprung ? 0 : 0.5;
      case 'fiend_latch': return 0.4;
      case 'fiend_colossus': return 0.9;
      case 'arrow_rain': return 0.5;
      case 'storm_post': case 'storm_crown': return 0.6;
      default: return 0;
    }
  }

  private puff(x: number, g: number, z: number, r: number, hex: number): void {
    const k = this.fx.k;
    k.d.norm.burst(x, g + 0.5, z, C1.setHex(SMOKE_C), 10, 1.6, WISP, { up: 0.6, radius: r });
    k.d.add.burst(x, g + 0.5, z, C2.setHex(hex).multiplyScalar(1.8), 14, 2.6, EMBER, { up: 1.2, radius: r });
  }

  commandStreak(owner:number,x:number,z:number):void {
    for(const s of this.states.values())if(s.goneT<0 && s.z.ownerId===owner && ['heel','latch'].includes(s.z.def.bound?.hold??''))
      this.fx.k.beamLine(s.x,s.g+.45,s.zz,x,this.fx.k.groundAt(x,z)+.5,z,.05,C1.setHex(EMBER_HOT),.4);
  }
  wardenStrike(owner:number):void {for(const s of this.states.values())if(s.z.ownerId===owner && s.vis==='fiend_warden')s.crackle=.28;}
  update(dt: number): void {
    this.ringTargets.clear();
    for (const [id, s] of this.states) {
      if (s.seen !== this.frame) {
        if (s.goneT < 0) {
          s.goneT = 0;
          this.gone(s);
        } else s.goneT += dt;
        if (s.goneT >= ClassZones.afterlife(s)) {
          this.states.delete(id);
          this.free.push(s);
          continue;
        }
      }
      if(s.opacity) this.draw(s, dt);
    }
    this.frame++;
  }

  reset(): void {
    for (const s of this.states.values()) this.free.push(s);
    this.states.clear();
  }

  // ───────────────────────── per-frame drawing ─────────────────────────

  private draw(s: ZState, dt: number): void {
    switch (s.vis) {
      case 'hawk_follow': case 'hawk_circle': case 'fiend_swarm': case 'fiend_emberling': case 'fiend_hound': this.drawSummon(s); break;
      case 'fiend_warden':
      case 'fiend_latch': this.drawLatch(s, dt); break;
      case 'fiend_colossus': this.drawColossus(s, dt); break;
      case 'brimstone_gate': this.drawGate(s, dt); break;
      case 'snare_jaw': this.drawJaw(s, dt); break;
      case 'snare_cask': this.drawCask(s, dt); break;
      case 'arrow_rain': this.drawRain(s, dt); break;
      case 'storm_post':
      case 'storm_crown': this.drawPost(s, dt); break;
      case 'sky_strike': this.drawSky(s, dt); break;
      default: {
        const never: never = s.vis;
        void never;
      }
    }
  }

  /** a gone zone's exit progress 0..1 (0 while it is still in the world) */
  private static out(s: ZState): number {
    if (s.goneT < 0) return 0;
    const L = ClassZones.afterlife(s);
    return L > 0 ? clamp01(s.goneT / L) : 1;
  }

  private latchHost(s: ZState) {
    const { def, followId, ownerId } = s.z;
    if (def.follow !== 'target' || def.followSpeed !== undefined || followId === null || followId === ownerId || s.goneT >= 0) return undefined;
    return this.fx.k.d.actors.get(followId);
  }

  private drawSummon(s: ZState):void {
    const z=s.z, P=this.fx.props, k=this.fx.k, owner=k.d.actors.get(z.ownerId);
    const prey=z.followId!=null && z.followId!==z.ownerId?k.d.actors.get(z.followId):undefined;
    if(z.def.bound?.hold==='heel' && prey && z.ownerId===k.pid && !this.ringTargets.has(prey.id)){
      this.ringTargets.add(prey.id);
      const ring=(k.hasActorStatus(prey.id,'st.ash.prey')?P.markedPrey:P.prey).next();
      if(ring){ring.group.position.set(prey.x,prey.gy+.045,prey.z);ring.group.scale.setScalar(prey.scale*.85);}
    }
    const hawk=s.vis==='hawk_follow', circle=s.vis==='hawk_circle', swarm=s.vis==='fiend_swarm';
    const extras=hawk && k.hasActorStatus(z.ownerId,'st.hawk.mews')?2:0;
    if(hawk){const perch=owner?.bones.find(b=>b.name==='gloveHawk');perch?.scale.setScalar(prey?.fade?0:1);}
    const sinking=swarm && z.delayLeft>0 ? s.previousPost : undefined;
    if(z.delayLeft>0 && !sinking)return;
    const n=swarm?6:1+extras;
    for(let i=0;i<n;i++){
      if(hawk && !prey && i===0)continue; // the rig owns the perched silhouette
      const body=(hawk||circle?P.hawk:s.vis==='fiend_hound'?P.hound:P.sprite).next();if(!body)continue;
      const a=s.t*(swarm?1.6:2)+i*Math.PI*2/n, stride=Math.sin(10*s.t+i), airborne=hawk||circle;
      const orbit=swarm?2.4+Math.sin(i*2.4+s.t):circle?3:hawk?(i?1.1:.42):0;
      const x=(sinking?.x??s.x)+Math.sin(a)*orbit, zz=(sinking?.z??s.zz)+Math.cos(a)*orbit;
      const strike=1-clamp01(z.tickLeft/(z.def.interval??1));
      const y=k.groundAt(x,zz)+(airborne?2.2-.9*Math.pow(strike,6):s.vis==='fiend_hound'?.025+.035*Math.abs(stride):.08+.17*Math.abs(stride));
      body.group.position.set(x,y,zz);body.group.rotation.set(airborne?strike*.28:s.vis==='fiend_hound'?(prey?.fade ? .18*Math.pow(strike,4) : -.18):0,orbit?a+Math.PI/2:z.shape.yaw,airborne?.16*Math.sin(a):0,'YXZ');
      body.group.scale.setScalar(Math.max(.01,sinking?z.delayLeft/z.delay:easeOutBack(s.t/.28)));propLook(body,s.opacity??1,1);
    }
  }

  private drawLatch(s: ZState, dt: number): void {
    const P = this.fx.props;
    const hv = this.latchHost(s);
    let x: number;
    let y: number;
    let z: number;
    let yaw: number;
    let sc: number;
    if (hv && hv.fade > 0.05) {
      // clinging to the host on the side that faces the binder, a little toward its shoulder so the camera sees it
      let dx = s.ownerX - hv.x;
      let dz = s.ownerZ - hv.z;
      const L = Math.hypot(dx, dz) || 1;
      dx /= L;
      dz /= L;
      const hr = 0.42 * hv.scale;
      x = hv.x + dx * hr - dz * hr * 0.45;
      z = hv.z + dz * hr + dx * hr * 0.45;
      y = hv.gy + hv.chestH() * 0.92;
      yaw = Math.atan2(hv.x - x, hv.z - z);
      sc = 1.3 * Math.max(0.9, Math.min(1.6, hv.scale));
      s.x = hv.x; s.zz = hv.z; s.g = hv.gy;
    } else {
      x = s.x;
      z = s.zz;
      y = s.g + (s.z.abilityId === 'hawk.follower' ? 1.25 : 0.12);
      yaw = s.z.shape.yaw;
      sc = s.vis==='fiend_warden'?1.9:1;
    }
    const pop = easeOutBack(s.t / 0.28);
    const out = ClassZones.out(s);
    const S = sc * Math.max(0.01, pop) * (1 - 0.6 * out);
    const body = P.fiend.next();
    if (!body) return;
    const bob = Math.sin(s.t * 7 + s.seed) * (s.z.def.followSpeed !== undefined ? 0.055 : 0.02);
    body.group.position.set(x, y + bob, z);
    body.group.rotation.set(s.vis==='fiend_warden'?-.18:.35, yaw, 0, 'YXZ');
    body.group.scale.setScalar(S);
    propLook(body, (s.opacity??1)*(1-out), 1 + 0.25 * Math.sin(s.t * 11));
    // rake on the damage ticks: the striking arm swings down through the tick, the other scratches
    const iv = Math.max(1e-3, s.z.def.interval ?? 1);
    const p = s.armT >= 0 && s.goneT < 0 ? 1 - clamp01(s.z.tickLeft / iv) : 0.5;
    s.crackle=Math.max(0,s.crackle-dt);
    const strike = s.vis==='fiend_warden' ? -2.4+2.9*Math.sin(Math.PI*s.crackle/.28) : p < 0.14 ? -2.5 + (2.9 * p) / 0.14 : 0.4 - 2.9 * clamp01((p - 0.35) / 0.6);
    for (let si = 0; si < 2; si++) {
      const sx = si ? 1 : -1;
      const arm = P.fiendArm.next();
      if (!arm) break;
      const mine = (s.k & 1) === (sx > 0 ? 1 : 0);
      const ang = mine ? strike : -1.1 + 0.35 * Math.sin(s.t * 13 + sx);
      body.group.updateMatrixWorld();
      V1.set(sx * FIEND_SHOULDER[0], FIEND_SHOULDER[1], FIEND_SHOULDER[2]);
      body.group.localToWorld(V1);
      arm.group.position.copy(V1);
      arm.group.rotation.set(0.35 + ang, yaw, -sx * 0.25, 'YXZ');
      arm.group.scale.setScalar(S);
      propLook(arm, (s.opacity??1)*(1-out), 1);
    }
    const A = this.fx.k.d.add;
    const n = Math.min(4, Math.floor(dt * 14 * A.scale + Math.random()));
    C1.setHex(EMBER_HOT).multiplyScalar(1.8);
    for (let i = 0; i < n; i++) A.emit(x + rand(-0.15, 0.15) * S, y + rand(0, 0.45) * S, z + rand(-0.15, 0.15) * S, rand(-0.3, 0.3), rand(0.6, 1.4), rand(-0.3, 0.3), C1, EMBER, 0.8, 1);
  }

  private drawColossus(s: ZState, dt: number): void {
    const k = this.fx.k;
    const P = this.fx.props;
    const z = s.z;
    const R = z.shape.radius ?? 5;
    const S = (R / 5) * 1.15;
    const out = ClassZones.out(s);
    // it rises off to one flank of the area (so the target never hides it from the binder) and
    // turns to the middle, slamming its fists down there
    const fx = Math.sin(s.yaw);
    const fz = Math.cos(s.yaw);
    const old = z.delayLeft>0 ? s.previousPost : undefined;
    const cx=old?.x??s.x, cz=old?.z??s.zz;
    const bx = cx - fx * R * 0.15 + fz * R * 0.62;
    const bz = cz - fz * R * 0.15 - fx * R * 0.62;
    const bg = k.groundAt(bx, bz);
    const face = Math.atan2(cx - bx, cz - bz);
    const rise = old ? clamp01(z.delayLeft/z.delay) : s.previousPost ? easeOutCubic(clamp01(s.armT/.28)) : easeOutCubic(clamp01(s.t / (z.delay + 0.55)));
    const sink = out * out;
    const H = 3.6 * S;
    const baseY = bg - (1 - rise) * H - sink * H;
    const rift = P.rift.next();
    if (rift) {
      rift.group.position.set(bx, bg + 0.02, bz);
      rift.group.scale.set(1.6 * S * Math.max(0.05, rise) * (1 - out * 0.9), 1, 1.6 * S * Math.max(0.05, rise) * (1 - out * 0.9));
      propLook(rift, s.opacity??1, 0.8 + 0.4 * Math.sin(s.t * 6));
    }
    const body = P.colossus.next();
    if (!body) return;
    const iv = Math.max(1e-3, z.def.interval ?? 0.6);
    const active = s.armT >= 0 && s.goneT < 0;
    const p = active ? 1 - clamp01(z.tickLeft / iv) : 0.5;
    // the slam: fist comes down through the tick, then the arm climbs back over the shoulder for the next one
    const up = -2.75;
    const down = -0.55;
    const strike = p < 0.12 ? up + (down - up) * easeOutCubic(p / 0.12) : p < 0.3 ? down : down + (up - down) * easeOutCubic(clamp01((p - 0.3) / 0.6));
    const lean = active ? 0.32 * (p < 0.12 ? p / 0.12 : Math.max(0, 1 - (p - 0.12) / 0.4)) : 0;
    body.group.position.set(bx, baseY, bz);
    body.group.rotation.set(lean + 0.05 * Math.sin(s.t * 1.7), face, 0, 'YXZ');
    body.group.scale.setScalar(S);
    propLook(body, s.opacity??1, 1 + 0.3 * Math.sin(s.t * 4));
    body.group.updateMatrixWorld();
    for (let si = 0; si < 2; si++) {
      const sx = si ? 1 : -1;
      const arm = P.colossusArm.next();
      if (!arm) break;
      const mine = (Math.max(0, s.k) & 1) === (sx > 0 ? 1 : 0);
      const ang = mine && active ? strike : -0.45 + 0.15 * Math.sin(s.t * 2 + sx);
      V1.set(sx * COLOSSUS_SHOULDER[0], COLOSSUS_SHOULDER[1], COLOSSUS_SHOULDER[2]);
      body.group.localToWorld(V1);
      arm.group.position.copy(V1);
      arm.group.rotation.set(lean + ang, face, -sx * 0.18, 'YXZ');
      arm.group.scale.setScalar(S * 1.15);
      propLook(arm, s.opacity??1, 1);
      // the frame the fist lands, the floor under it takes the blow
      if (mine && active && p < 0.12 && p + dt / iv >= 0.12) {
        arm.group.updateMatrixWorld();
        V1.set(0, -2.0, 0.1);
        arm.group.localToWorld(V1);
        const gx = V1.x;
        const gz = V1.z;
        const gg = k.groundAt(gx, gz);
        k.shock(gx, gz, R * 0.75, BRIM, 0.5, 0.24, 0, 0.9);
        this.fx.mark(gx, gz, 1.4 * S, MARK.scorch, 0x1a1410, 0xff8a3a, 1.6);
        k.d.add.burst(gx, gg + 0.3, gz, C1.setHex(BRIM).multiplyScalar(2), 22, 6, SPARK, { up: 1, radius: 0.5 });
        k.d.add.burst(gx, gg + 0.3, gz, C1, 10, 2.5, EMBER, { up: 1.5, radius: 0.8 });
        k.d.norm.burst(gx, gg + 0.2, gz, C2.setHex(0x3a3230), 12, 5, SHARD, { up: 1.2, radius: 0.5 });
        k.d.norm.burst(gx, gg + 0.2, gz, C2.setHex(0x5a5048), 10, 3, DUST, { up: 0.3, flat: true, radius: 1 });
        k.dungeonView?.punchLight(gx, gg + 1.2, gz, EMBER_HOT, 1.4 * this.fx.flashK);
        k.d.camera.addImpact('medium', k.distToPlayer(gx, gz), z.ownerId === k.pid ? 0.8 : 0.5);
      }
    }
    const A = k.d.add;
    const n = Math.min(6, Math.floor(dt * 24 * A.scale + Math.random()));
    C1.setHex(BRIM).multiplyScalar(1.8);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = rand(0.3, 1.4) * S;
      A.emit(bx + Math.cos(a) * r, bg + 0.1, bz + Math.sin(a) * r, 0, rand(1.2, 2.6), 0, C1, EMBER, 1, 1.2);
    }
    if (Math.random() < dt * 6) k.d.norm.emit(bx + rand(-1, 1) * S, bg + 0.4, bz + rand(-1, 1) * S, 0, 0.8, 0, C2.setHex(SMOKE_C), WISP, 1, 1.2);
  }

  private drawGate(s: ZState, dt: number): void {
    const k = this.fx.k;
    const z = s.z;
    const R = z.shape.radius ?? 4;
    const out = ClassZones.out(s);
    const p = s.goneT >= 0 ? 1 : 1 - clamp01(z.delayLeft / Math.max(1e-3, z.delay));
    const rift = this.fx.props.rift.next();
    if (rift) {
      const r = R * (0.2 + 0.38 * easeOutCubic(p)) * (1 - 0.7 * out);
      rift.group.position.set(s.x, s.g + 0.02, s.zz);
      rift.group.rotation.set(0, s.seed, 0);
      rift.group.scale.set(r, 1 + p * 0.6, r);
      // it quakes harder as it fills, then cools after the eruption
      const shake = s.goneT < 0 ? p * p * 0.06 : 0;
      rift.group.position.x += Math.sin(s.t * 60) * shake;
      rift.group.position.z += Math.cos(s.t * 53) * shake;
      propLook(rift, 1 - out * out, (0.6 + 1.4 * p) * (1 - out) + 0.15);
    }
    if (s.goneT >= 0) return;
    const A = k.d.add;
    const n = Math.min(8, Math.floor(dt * (8 + 40 * p * p) * A.scale + Math.random()));
    C1.setHex(BRIM).multiplyScalar(1.6 + p);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * R * 0.55;
      A.emit(s.x + Math.cos(a) * r, s.g + 0.05, s.zz + Math.sin(a) * r, 0, rand(1, 2.5 + 3 * p), 0, C1, EMBER, 1, 1.2);
    }
    if (p > 0.6 && Math.random() < dt * 10) k.d.norm.emit(s.x + rand(-1, 1) * R * 0.4, s.g + 0.3, s.zz + rand(-1, 1) * R * 0.4, 0, 1.2, 0, C2.setHex(SMOKE_C), WISP, 1, 1);
  }

  /** a thrown trap's flight progress during the zone delay (1 once landed); the in-flight position is written to V1 */
  private flight(s: ZState): number {
    const z = s.z;
    if (s.armT >= 0 || s.goneT >= 0) return 1;
    const p = 1 - clamp01(z.delayLeft / Math.max(1e-3, z.delay));
    const d = Math.hypot(s.x - s.sx, s.zz - s.sz);
    const h = 1.2 + d * 0.12;
    V1.set(s.sx + (s.x - s.sx) * p, s.sy + (s.g - s.sy) * p + 4 * h * p * (1 - p), s.sz + (s.zz - s.sz) * p);
    return p;
  }

  private drawJaw(s: ZState, dt: number): void {
    const P = this.fx.props;
    const fp = this.flight(s);
    const flying = fp < 1;
    const out = ClassZones.out(s);
    const base = P.jawBase.next();
    if (!base) return;
    const yaw = s.seed;
    let x = s.x;
    let y = s.g + 0.01;
    let z = s.zz;
    let tumble = 0;
    if (flying) {
      x = V1.x; y = V1.y; z = V1.z;
      tumble = fp * Math.PI * 3;
    }
    // open: jaws flat on the floor; sprung: they slam upright and bite; expired: they fold slowly and sink
    let open: number;
    if (flying) open = 0;
    else if (s.goneT < 0) open = easeOutBack(s.armT / 0.18);
    else if (s.sprung) open = 1 - clamp01(s.goneT / 0.06);
    else open = 1 - easeOutCubic(clamp01(s.goneT / 0.35));
    const fade = s.goneT < 0 ? 1 : s.sprung ? 1 - clamp01((s.goneT - 0.3) / 0.25) : 1 - out;
    const sinkY = s.goneT >= 0 && !s.sprung ? -0.2 * out : 0;
    const sc = 1.15;
    base.group.position.set(x, y + sinkY, z);
    base.group.rotation.set(tumble, yaw, 0, 'YXZ');
    base.group.scale.setScalar(sc);
    const pulse = 0.7 + 0.5 * Math.max(0, Math.sin(s.t * 3.2));
    propLook(base, fade, s.goneT < 0 && !flying ? pulse : 0.4);
    base.group.updateMatrixWorld();
    const snap = s.sprung && s.goneT >= 0 ? Math.sin(clamp01(s.goneT / 0.12) * Math.PI) * 0.18 : 0;
    for (let si = 0; si < 2; si++) {
      const side = si ? -1 : 1;
      const j = P.jawHalf.next();
      if (!j) break;
      j.group.position.set(0, 0.05, 0);
      base.group.localToWorld(j.group.position);
      // open = ±(π/2 - small), closed = a small cross-over so the teeth interlock
      const closed = side * 0.06 - side * snap;
      const ang = closed + (side * (Math.PI / 2 - 0.04) - closed) * open;
      j.group.rotation.set(ang + tumble, yaw, 0, 'YXZ');
      j.group.scale.setScalar(sc);
      propLook(j, fade, s.goneT < 0 && !flying ? pulse : 0.6);
    }
    if (!flying && s.goneT < 0 && Math.random() < dt * 2) {
      const a = Math.random() * Math.PI * 2;
      this.fx.k.d.add.emit(x + Math.cos(a) * 0.4, y + 0.06, z + Math.sin(a) * 0.4, 0, 0.3, 0, C1.setHex(SNARE).multiplyScalar(1.6), SPARK, 1, 0.8);
    }
  }

  private drawCask(s: ZState, dt: number): void {
    const P = this.fx.props;
    if (s.goneT >= 0 && s.sprung) return;
    const fp = this.flight(s);
    const flying = fp < 1;
    const out = ClassZones.out(s);
    const c = P.cask.next();
    if (!c) return;
    let x = s.x;
    let y = s.g;
    let z = s.zz;
    let tumble = 0;
    if (flying) {
      x = V1.x; y = V1.y - 0.35; z = V1.z;
      tumble = fp * Math.PI * 2.5;
    }
    const land = !flying && s.armT >= 0 && s.armT < 0.2 ? Math.sin((s.armT / 0.2) * Math.PI) * 0.12 : 0;
    c.group.position.set(x, y - out * 0.3, z);
    c.group.rotation.set(tumble + land, s.seed, Math.sin(s.t * 2.3) * 0.02, 'YXZ');
    c.group.scale.set(1 + land * 0.6, 1 - land, 1 + land * 0.6);
    const lit = s.goneT < 0 ? 1 : 0.15;
    propLook(c, 1 - out, lit * (0.8 + 0.6 * Math.random()));
    if (s.goneT < 0) {
      // the fuse spits sparks; the closer anything walks the faster it sputters is not read here: steady is clearer
      c.group.updateMatrixWorld();
      V1.set(FUSE_TIP[0], FUSE_TIP[1], FUSE_TIP[2]);
      c.group.localToWorld(V1);
      const A = this.fx.k.d.add;
      const n = Math.min(4, Math.floor(dt * 22 * A.scale + Math.random()));
      C1.setHex(POWDER).multiplyScalar(2);
      for (let i = 0; i < n; i++) A.emit(V1.x, V1.y, V1.z, rand(-0.8, 0.8), rand(0.8, 2.2), rand(-0.8, 0.8), C1, SPARK, 0.7, 0.8);
      if (Math.random() < dt * 4) this.fx.k.d.norm.emit(V1.x, V1.y + 0.05, V1.z, 0, 0.5, 0, C2.setHex(0x5a5654), WISP, 0.4, 0.5);
    }
  }

  private drawRain(s: ZState, dt: number): void {
    const k = this.fx.k;
    const z = s.z;
    const d = s.drops;
    if (!d) return;
    const R = z.shape.radius ?? 5;
    const out = ClassZones.out(s);
    // drops start early enough that the first ones land as the zone arms, and stop so the last land as it ends
    const live = s.goneT < 0 && (z.delayLeft <= FALL) && (z.delayLeft > 0 || z.timeLeft > FALL * 0.5);
    if (live) {
      s.dropAcc += dt * 26;
      while (s.dropAcc >= 1) {
        s.dropAcc -= 1;
        const i = s.dropN % DROPS;
        s.dropN++;
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * R * 0.92;
        d[i * 4] = s.x + Math.cos(a) * r;
        d[i * 4 + 1] = s.zz + Math.sin(a) * r;
        d[i * 4 + 2] = s.t + FALL;
        d[i * 4 + 3] = 0;
      }
    }
    // they come in steeply from over the archer's shoulder
    let dx = s.x - s.ownerX;
    let dz = s.zz - s.ownerZ;
    const L = Math.hypot(dx, dz) || 1;
    dx /= L;
    dz /= L;
    const H = 9;
    const back = 3.2;
    const yaw = Math.atan2(dx, dz);
    const pitch = Math.atan2(H, back);
    const A = k.d.add;
    const N = k.d.norm;
    const n = Math.min(s.dropN, DROPS);
    for (let i = 0; i < n; i++) {
      const px = d[i * 4];
      const pz = d[i * 4 + 1];
      const tl = d[i * 4 + 2];
      const gg = k.groundAt(px, pz);
      const rem = tl - s.t;
      if (rem > 0) {
        const f = rem / FALL;
        const x = px - dx * back * f;
        const y = gg + H * f;
        const zz = pz - dz * back * f;
        this.fx.props.arrows.add(x, y, zz, yaw, pitch, 1.1);
        if (Math.random() < 0.5) A.emit(x - dx * 0.3, y + 0.8, zz - dz * 0.3, (dx * back) / FALL, -H / FALL, (dz * back) / FALL, C1.setHex(SNARE).multiplyScalar(1.2), STREAK, 0.8, 0.7);
      } else {
        if (d[i * 4 + 3] === 0) {
          d[i * 4 + 3] = 1;
          if (Math.random() < 0.6) N.emit(px, gg + 0.1, pz, rand(-0.4, 0.4), 0.4, rand(-0.4, 0.4), C2.setHex(0x6a625a), DUST, 0.5, 0.5);
          if (Math.random() < 0.5) A.emit(px, gg + 0.05, pz, rand(-1, 1), rand(1, 2), rand(-1, 1), C1.setHex(0xfff0d0).multiplyScalar(1.4), SPARK, 0.6, 0.6);
        }
        // stuck in the floor, shaft tilted the way it came in, sinking away as the volley ends
        this.fx.props.arrows.add(px, gg - 0.12 - out * 0.8, pz, yaw, pitch * 0.92, 1.1);
      }
    }
  }

  private drawPost(s: ZState, dt: number): void {
    const k = this.fx.k;
    const z = s.z;
    const great = s.vis === 'storm_crown';
    const P = this.fx.props;
    const item: PropItem | null = great ? P.greatPost.next() : P.post.next();
    if (!item) return;
    const out = ClassZones.out(s);
    const H = great ? GREAT_CROWN + 0.3 : POST_CROWN + 0.2;
    const rise = easeOutBack(s.t / Math.max(0.25, z.delay + 0.1));
    const y = s.g - (1 - Math.min(1, rise)) * H - out * out * H;
    item.group.position.set(s.x, y, s.zz);
    item.group.rotation.set(0, s.yaw, 0);
    const armed = s.armT >= 0 && s.goneT < 0;
    const flick = armed ? 1 + 0.35 * Math.sin(s.t * 17) * Math.sin(s.t * 7.3) : 0.6;
    propLook(item, 1, flick * (1 - out));
    const cy = y + (great ? GREAT_CROWN : POST_CROWN);
    if (s.goneT >= 0) return;
    const R = z.shape.radius ?? 6;
    // the crown's ring: a small turning band on the post, a storm wheel over the great post
    const m = this.fx.rings.next();
    if (m) {
      m.position.set(s.x, cy + (great ? 0.5 : 0.25), s.zz);
      m.rotation.set(0, 0, 0);
      m.scale.setScalar(great ? 1.6 : 0.55);
      const u = m.material.uniforms;
      (u.uColor.value as THREE.Color).setHex(STORM).multiplyScalar(1.4);
      u.uAlpha.value = (armed ? 0.7 : 0.35) * this.fx.flashK;
      u.uWidth.value = great ? 0.08 : 0.12;
      u.uTicks.value = great ? 9 : 5;
      u.uSpin.value = great ? 0.5 : 0.3;
    }
    if (great) {
      const m2 = this.fx.rings.next();
      if (m2) {
        m2.position.set(s.x, cy + 0.9, s.zz);
        m2.rotation.set(0.25 * Math.sin(s.t), 0, 0.25 * Math.cos(s.t));
        m2.scale.setScalar(2.4);
        const u = m2.material.uniforms;
        (u.uColor.value as THREE.Color).setHex(STORM_W).multiplyScalar(1.1);
        u.uAlpha.value = 0.4 * this.fx.flashK;
        u.uWidth.value = 0.05;
        u.uTicks.value = 14;
        u.uSpin.value = -0.35;
      }
      // motes riding the wheel
      const A = k.d.add;
      C1.setHex(STORM).multiplyScalar(2);
      for (let i = 0; i < 3; i++) {
        const a = s.t * 2.2 + (i * Math.PI * 2) / 3;
        A.emit(s.x + Math.cos(a) * 1.55, cy + 0.5, s.zz + Math.sin(a) * 1.55, 0, 0, 0, C1, MOTE, 0.25, 1.1);
      }
    }
    // idle crackle around the crown stone (frequent over the great post)
    s.crackle -= dt;
    if (armed && s.crackle <= 0) {
      s.crackle = great ? rand(0.07, 0.16) : rand(0.18, 0.4);
      const a = Math.random() * Math.PI * 2;
      const r = great ? rand(1.2, 2.4) : rand(0.4, 0.8);
      this.fx.bolt(s.x, cy, s.zz, s.x + Math.cos(a) * r, cy + rand(-0.4, great ? 1.2 : 0.4), s.zz + Math.sin(a) * r, great ? 0.08 : 0.05, STORM, 0.09, 1.4, 0);
    }
    if (armed && Math.random() < dt * (great ? 6 : 2)) {
      const a = Math.random() * Math.PI * 2;
      const r = rand(0.5, 1) * R;
      k.d.add.emit(s.x + Math.cos(a) * r, s.g + 0.05, s.zz + Math.sin(a) * r, 0, rand(0.5, 1.5), 0, C1.setHex(STORM).multiplyScalar(1.6), SPARK, 0.7, 0.8);
    }
  }

  private drawSky(s: ZState, dt: number): void {
    if (s.goneT >= 0) return;
    const k = this.fx.k;
    const z = s.z;
    const p = 1 - clamp01(z.delayLeft / Math.max(1e-3, z.delay));
    const top = s.g + 13;
    const A = k.d.add;
    C1.setHex(STORM).multiplyScalar(1.5 + p);
    A.emit(s.x, top, s.zz, 0, 0, 0, C1, GLOW, 1.2 + p, (0.4 + 0.8 * p) * this.fx.flashK);
    // pilot forks feeling down for the point
    s.crackle -= dt;
    if (s.crackle <= 0) {
      s.crackle = rand(0.03, 0.07);
      const L = 3 + p * 8;
      this.fx.bolt(s.x + rand(-0.6, 0.6), top, s.zz + rand(-0.6, 0.6), s.x + rand(-0.8, 0.8), top - L, s.zz + rand(-0.8, 0.8), 0.07, STORM, 0.06, 1.3, 0);
    }
    const n = Math.min(6, Math.floor(dt * 30 * A.scale + Math.random()));
    const R = z.shape.radius ?? 2;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = R * (1 - p * 0.6);
      A.emit(s.x + Math.cos(a) * r, s.g + 0.05, s.zz + Math.sin(a) * r, -Math.cos(a) * 3, 0.4, -Math.sin(a) * 3, C1, SPARK, 0.6, 0.8);
    }
  }
}
