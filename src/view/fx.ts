import { t as tr } from '../i18n';
import * as THREE from 'three';
import type { ReplicatedEntity, Team, WorldView, ResolvedShape, School, Settings, SimEvent, Vec2, Zone } from '../core/types';
import { TUNING } from '../core/tuning';
import type { ActorManager, ActorView } from './actors';
import type { CameraRig } from './camera';
import { DK, DS, type DecalPool } from './decals';
import type { DungeonView } from './dungeon';
import { PROJECTILE_PRESETS, ProjectileShapes, arcPool, beamPool, pillarPool, shellPool, type MeshPool, type ProjectilePreset } from './fxpools';
import type { GlyphLayer } from './billboards';
import type { LookCache } from './looks';
import { TEXT_STYLES, type FloatingText, type TextStyle } from './numbers';
import {
  AURA_COLOR, DANGER_FILL, DANGER_RIM, FRIENDLY_GOLD, FRIENDLY_TEAL, GLYPH, HEAL_COLOR, IMPACT_COLOR, INTERRUPT_COLOR, PRIMER_COLOR,
  PRIMER_GLYPH, ROLE_COLOR, SCHOOL_COLOR, SHIELD_COLOR, zoneLook, type ZoneLook,
} from './palette';
import { DUST, EMBER, GLOW, MOTE, SHARD, SPARK, type ParticleSystem } from './particles';
import type { QuarksLayer } from './quarksLayer';
import type { ScreenOverlay } from './screen';
import type { GroundFn } from './ground';
import { clamp01, easeOutCubic, finiteOr, hashStr, makeRadialTexture, mixHex } from './util';
import { chargePool, impactPool } from './vfx/vendor/combat';
import { ClassFx, type ReleaseCtx } from './classFx';
import { isClassCast, isClassRelease, isClassStatusVfx, type CoreCast, type ProjectilePreset as AnyPreset } from './presets';
import { getStatus, hasStatusDef } from '../core/registry';

/** presets that came with the later classes: coloured by their ability, with their own trails and impacts */
const CLASS_PROJECTILES: ReadonlySet<AnyPreset> = new Set<AnyPreset>([
  'arcane_bolt', 'frost_shard', 'fire_lance', 'holy_bolt', 'hammer', 'dagger', 'ember_flick', 'brimstone', 'hunt_arrow', 'barbed_arrow', 'gale_spark',
]);

const K = { ARC: 0, BEAM: 1, SHELL: 2, PILLAR: 3, SHOCK: 4, SHAPEFLASH: 5, SIGIL: 6, DISC: 7, GLYPH: 8, ZONEFADE: 9, BLADE_IMPACT: 10 } as const;

class Timed {
  alive = false;
  kind = 0;
  t = 0;
  life = 1;
  x = 0; y = 0; z = 0;
  x2 = 0; y2 = 0; z2 = 0;
  yaw = 0;
  a = 0; b = 0; c = 0;
  sk = 0;
  flag = 0;
  follow = -1;
  /** arcs: roll of the slash plane (0 = the default diagonal) */
  tilt = 0;
  readonly color = new THREE.Color();
  readonly rim = new THREE.Color();
}

interface ShapeCache { sk: number; a: number; b: number; x: number; z: number; yaw: number; hostile: boolean; heal: boolean }
interface ZoneState { bound:boolean; seen: number; armT: number; acc: number; sk: number; a: number; b: number; x: number; z: number; yaw: number; look: ZoneLook; hostile: boolean; heal: boolean; seed: number }
interface ProjSlot {
  group: THREE.Group;
  core: THREE.Mesh;
  glowMat: THREE.MeshBasicMaterial;
  halo: THREE.Sprite;
  haloMat: THREE.SpriteMaterial;
  id: number;
  seen: number;
  preset: ProjectilePreset;
  size: number;
  prevX: number; prevZ: number; currX: number; currZ: number;
  emitX: number; emitZ: number;
  startX: number; startZ: number;
  lobDist: number;
  expireR: number;
  spin: number;
  hostile: boolean;
}

const C1 = new THREE.Color();
const C2 = new THREE.Color();
const C3 = new THREE.Color();
const WHITE = new THREE.Color(1, 1, 1);
const V1 = new THREE.Vector3();
const V2 = new THREE.Vector3();

function shapeOf(s: ResolvedShape, out: ShapeCache): void {
  out.x = s.pos.x;
  out.z = s.pos.z;
  out.yaw = s.yaw;
  switch (s.kind) {
    case 'circle': out.sk = DK.circle; out.a = s.radius ?? 0; out.b = 0; break;
    case 'ring': out.sk = DK.ring; out.a = s.inner ?? 0; out.b = s.outer ?? 0; break;
    case 'cone': out.sk = DK.cone; out.a = s.range ?? 0; out.b = s.arcDeg ?? 90; break;
    default: out.sk = DK.line; out.a = s.length ?? 0; out.b = s.width ?? 0;
  }
}
/** the largest radius-like extent of a shape (for rings / flashes sized to the area) */
const extentOf = (sk: number, a: number, b: number): number => (sk === DK.ring ? Math.max(a, b) : sk === DK.line ? a * 0.5 : a);
/** hostile zones keep their preset pattern but move into the danger family so they read as "do not stand here" */
function dangerTint(look: ZoneLook, hostile: boolean): ZoneLook {
  if (!hostile) return look;
  return { ...look, color: mixHex(look.color, DANGER_FILL, 0.5), rim: mixHex(look.rim, DANGER_RIM, 0.8) };
}
function countFor(rate: number, dt: number): number {
  const n = rate * dt;
  const whole = Math.floor(n);
  return whole + (Math.random() < n - whole ? 1 : 0);
}

export interface FxDeps {
  parent: THREE.Object3D;
  time: THREE.IUniform;
  add: ParticleSystem;
  norm: ParticleSystem;
  decals: DecalPool;
  glyphs: GlyphLayer;
  numbers: FloatingText;
  actors: ActorManager;
  looks: LookCache;
  camera: CameraRig;
  overlay: ScreenOverlay;
  settings: () => Settings;
  /** optional three.quarks accent layer (crit / heavy hits) */
  quarks?: QuarksLayer | null;
}

/** turns sim state and events into transient visuals; never mutates the sim */
export class FxSystem {
  private readonly charges: MeshPool;
  private readonly impacts: MeshPool;
  private readonly arcs: MeshPool;
  private readonly beams: MeshPool;
  private readonly shells: MeshPool;
  private readonly pillars: MeshPool;
  private readonly timed: Timed[] = [];
  private readonly tele = new Map<number, ShapeCache>();
  private readonly zones = new Map<number, ZoneState>();
  private readonly proj = new Map<number, ProjSlot>();
  private readonly projFree: ProjSlot[] = [];
  private readonly shapes = new ProjectileShapes();
  private readonly solidMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.4, flatShading: true });
  private readonly haloTex = makeRadialTexture(64, 1.8);
  private readonly primerStyles = new Map<string, TextStyle>();
  private readonly expireRadius = new WeakMap<object, number>();
  private frame = 0;
  private lastTick = -1;
  private alertBudget = 0;
  private dungeon: DungeonView | null = null;
  private world: WorldView | null = null;
  /** floor height lookup of the bound layout: every "floor-level" effect is placed relative to it */
  private ground: GroundFn = () => 0;
  private playerId = -1;
  /** presets of the later classes (casts, releases, auras, zone shows, projectile trails) */
  private readonly cfx: ClassFx;
  private readonly rctx: ReleaseCtx = {
    id: -1, look: null as unknown as ReleaseCtx['look'], v: undefined, hostile: false, S: 1, sk: 0, a: 0, b: 0, cx: 0, cz: 0, reach: 0,
    x: 0, z: 0, yaw: 0, base: 0, chestH: 1, gc: 0, dist: 0, aimX: 0, aimZ: 0,
  };
  private readonly stealthCache = new Map<string, boolean>();

  constructor(readonly d: FxDeps) {
    this.charges = chargePool(d.parent, d.time);
    this.impacts = impactPool(d.parent, d.time);
    this.arcs = arcPool(d.parent, 12, d.time);
    this.beams = beamPool(d.parent, 12, d.time);
    this.shells = shellPool(d.parent, 28, d.time);
    this.pillars = pillarPool(d.parent, 12, d.time);
    for (let i = 0; i < 220; i++) this.timed.push(new Timed());
    for (let i = 0; i < 64; i++) this.projFree.push(this.makeProjSlot());
    this.cfx = new ClassFx(this, d.parent, d.time, (id) => this.isStealth(id));
  }

  // ── what ClassFx borrows ──
  hasActorStatus(id:number,status:string):boolean {return !!this.world?.getEntity(id)?.statuses.some(s=>s.id===status);}
  get pid(): number {
    return this.playerId;
  }
  get dungeonView(): DungeonView | null {
    return this.dungeon;
  }
  groundAt(x: number, z: number): number {
    return this.ground(x, z);
  }
  /** a swept slash arc at (x, y, z) facing yaw (tilt rolls it; mirror sweeps the other way) */
  slash(x: number, y: number, z: number, yaw: number, radius: number, half: number, sweep: number, mirror: boolean, tilt: number, color: THREE.Color, strength: number): void {
    const t = this.spawn(K.ARC, sweep + 0.2);
    t.x = x; t.y = y; t.z = z; t.yaw = yaw;
    t.a = radius; t.b = half; t.c = sweep;
    t.flag = mirror ? 1 : 0;
    t.tilt = tilt;
    t.color.copy(color);
    t.sk = strength;
  }
  /** a straight energy line between two points */
  beamLine(x: number, y: number, z: number, x2: number, y2: number, z2: number, width: number, color: THREE.Color, life: number): void {
    const t = this.spawn(K.BEAM, life);
    t.x = x; t.y = y; t.z = z; t.x2 = x2; t.y2 = y2; t.z2 = z2; t.a = width;
    t.color.copy(color);
  }
  /** ids of living entities hostile to team within r of (x, z) (at most max, written to out) */
  foes(x: number, z: number, r: number, team: Team, out: number[], max: number): number {
    const w = this.world;
    if (!w) return 0;
    let n = 0;
    for (const e of w.entities) {
      if (!e.alive || e.team === team) continue;
      if (Math.hypot(e.pos.x - x, e.pos.z - z) > r + e.radius) continue;
      out[n++] = e.id;
      if (n >= max) break;
    }
    return n;
  }
  /** a veil whose holder cast it on itself and that carries no expiry payload is stealth (fades the body) */
  private isStealth(statusId: string): boolean {
    let s = this.stealthCache.get(statusId);
    if (s === undefined) {
      const def = hasStatusDef(statusId) ? getStatus(statusId) : null;
      s = !!def && def.kind === 'buff' && !def.onExpire && !def.hot;
      this.stealthCache.set(statusId, s);
    }
    return s;
  }

  bind(world: WorldView | null, playerId: number, dungeon: DungeonView | null, ground?: GroundFn): void {
    this.ground = ground ?? (() => 0);
    // decals over uneven raised floor conform to it (layouts without elevation keep the flat quads)
    this.d.decals.layout = world?.layout ?? null;
    this.world = world;
    this.playerId = playerId;
    this.dungeon = dungeon;
  }

  reset(): void {
    for (const t of this.timed) t.alive = false;
    this.tele.clear();
    this.zones.clear();
    for (const s of this.proj.values()) this.releaseProj(s);
    this.proj.clear();
    this.cfx.reset();
    this.lastTick = -1;
    this.d.add.clear();
    this.d.norm.clear();
  }

  // ───────────────────────── helpers ─────────────────────────

  private spawn(kind: number, life: number): Timed {
    let slot: Timed | null = null;
    let oldest = this.timed[0];
    for (const t of this.timed) {
      if (!t.alive) { slot = t; break; }
      if (t.t / t.life > oldest.t / oldest.life) oldest = t;
    }
    const s = slot ?? oldest;
    s.alive = true;
    s.kind = kind;
    s.t = 0;
    s.life = Math.max(0.01, life);
    s.follow = -1;
    s.flag = 0;
    s.tilt = 0;
    return s;
  }

  /** expanding ground ring; strength < 1 for party effects so they never outshine hostile telegraphs */
  shock(x: number, z: number, radius: number, hex: number, life = 0.55, width = 0.18, delay = 0, strength = 1): void {
    const t = this.spawn(K.SHOCK, life);
    t.x = x; t.z = z; t.a = Math.max(0.3, radius); t.b = width * (0.6 + 0.4 * strength); t.t = -delay;
    t.color.setHex(hex).multiplyScalar(1.1 * strength);
    t.rim.copy(t.color);
    t.c = strength;
  }

  pillar(x: number, z: number, radius: number, height: number, hex: number, life: number): void {
    const t = this.spawn(K.PILLAR, life);
    t.x = x; t.z = z; t.a = radius; t.b = height; t.y = this.ground(x, z);
    t.color.setHex(hex);
  }

  shell(x: number, y: number, z: number, radius: number, hex: number, life: number, grow = true, strength = 1): void {
    const t = this.spawn(K.SHELL, life);
    t.x = x; t.y = y; t.z = z; t.a = radius; t.flag = grow ? 1 : 0;
    t.color.setHex(hex).multiplyScalar(strength);
  }

  private player(): ReplicatedEntity | undefined {
    return this.world?.getEntity(this.playerId);
  }

  distToPlayer(x: number, z: number): number {
    const v = this.d.actors.get(this.playerId);
    return v ? Math.hypot(v.x - x, v.z - z) : 0;
  }

  private chest(id: number | null, fallback: Vec2, out: THREE.Vector3): THREE.Vector3 {
    const v = id !== null ? this.d.actors.get(id) : undefined;
    if (v) return out.set(v.x, v.chestY(), v.z);
    return out.set(fallback.x, this.ground(fallback.x, fallback.z) + 1, fallback.z);
  }

  private text(s: string, id: number, fallback: Vec2, style: TextStyle, lift = 0.4): void {
    const v = this.d.actors.get(id);
    const x = v ? v.x : fallback.x;
    const z = v ? v.z : fallback.z;
    const y = (v ? v.topY() : this.ground(x, z) + 1.8) + lift;
    this.d.numbers.spawn(s, x, y, z, style, TUNING.feel.damageNumberLife * (style.size > 1.2 ? 1.25 : 1));
  }

  private primerStyle(primer: string): TextStyle {
    let s = this.primerStyles.get(primer);
    if (!s) {
      s = { color: '#' + C1.setHex(PRIMER_COLOR[primer] ?? 0xffffff).getHexString(), size: 1.3, stroke: '#140018' };
      this.primerStyles.set(primer, s);
    }
    return s;
  }

  private impactColor(preset: string, school: School, out: THREE.Color): THREE.Color {
    return out.setHex(IMPACT_COLOR[preset] ?? SCHOOL_COLOR[school] ?? 0xffffff);
  }

  // ───────────────────────── events ─────────────────────────

  handle(ev: SimEvent): void {
    const world = this.world;
    if (!world) return;
    const A = this.d.add;
    const N = this.d.norm;
    switch (ev.type) {
      case 'damage': {
        if(ev.abilityId==='st.ash.warden' && ev.srcId!=null)this.cfx.wardenStrike(ev.srcId);
        const tv = this.d.actors.get(ev.targetId);
        const target = world.getEntity(ev.targetId);
        const src = ev.srcId !== null ? world.getEntity(ev.srcId) : undefined;
        const p = this.chest(ev.targetId, ev.pos, V1);
        const look = ev.abilityId ? this.d.looks.ability(ev.abilityId) : null;
        const preset = look ? look.impact : '';
        this.impactColor(preset, ev.school, C1).multiplyScalar(1.6);
        const heavy = ev.feel === 'large' || ev.feel === 'medium';
        if (tv && (ev.amount > 0 || ev.absorbed > 0) && !ev.dot) {
          tv.onHit(src ? src.pos : null, heavy, !!target && (target.knockbackImmune || target.tier === 'boss' || target.tier === 'miniboss'));
        } else if (tv && ev.dot) {
          tv.flash = Math.max(tv.flash, 0.35);
        }
        let dx = 0;
        let dz = 0;
        if (src) {
          const L = Math.hypot(p.x - src.pos.x, p.z - src.pos.z);
          if (L > 1e-3) { dx = (p.x - src.pos.x) / L; dz = (p.z - src.pos.z) / L; }
        }
        if (ev.dot) {
          A.burst(p.x, p.y, p.z, C1, 3, 2.5, SPARK, { up: 0.6 });
        } else {
          const n = (ev.feel === 'large' ? 22 : ev.feel === 'medium' ? 13 : 8) + (ev.crit ? 8 : 0);
          A.burst(p.x, p.y, p.z, C1, n, ev.feel === 'large' ? 9 : 6.5, SPARK, { up: 0.35, dx, dz, bias: 0.55 });
          if (ev.amount > 0 && (ev.school === 'physical' || ev.crit)) {
            const hit = this.spawn(K.BLADE_IMPACT, ev.crit ? 0.30 : 0.22);
            hit.x = p.x; hit.y = p.y; hit.z = p.z;
            hit.a = ev.crit ? 1.7 : heavy ? 1.25 : 0.9;
            hit.color.copy(C1);
          } else A.emit(p.x, p.y, p.z, 0, 0, 0, C2.copy(C1).multiplyScalar(0.5), GLOW, 1, ev.feel === 'large' ? 1.0 : ev.crit ? 0.8 : 0.55);
          if ((ev.crit || ev.feel === 'large') && this.d.quarks) this.d.quarks.burst(p.x, p.y, p.z, C1.getHex(), ev.crit ? 28 : 16);
          if (preset === 'fire' || preset === 'shadow' || preset === 'nature') A.burst(p.x, p.y, p.z, C1, 5, 1.5, EMBER, { up: 1 });
          if (preset === 'frost') N.burst(p.x, p.y, p.z, C2.setHex(0xdff6ff), 6, 4, SHARD, { up: 0.6 });
          if (ev.feel === 'large') {
            this.shock(p.x, p.z, 1.3, C3.copy(C1).getHex(), 0.35, 0.14);
            this.dungeon?.punchLight(p.x, p.y + 0.5, p.z, C3.getHex(), 1.2);
          }
          const involves = ev.srcId === this.playerId || ev.targetId === this.playerId;
          this.d.camera.addImpact(ev.feel, this.distToPlayer(p.x, p.z), involves ? 1 : 0.35);
        }
        if (target && ev.targetId === this.playerId && ev.amount > 0) {
          const frac = ev.amount / Math.max(1, target.stats.maxHp);
          if (!ev.dot) this.d.camera.addTrauma(TUNING.feel.traumaPlayerHurt * Math.min(1, Math.max(0.35, frac / 0.12)));
          this.d.overlay.hurt(Math.min(0.6, 0.18 + frac * 3));
        }
        if (this.d.settings().showDamageNumbers && target) {
          let style: TextStyle;
          let s: string;
          if (ev.amount <= 0 && ev.absorbed > 0) {
            style = TEXT_STYLES.absorb;
            s = '(' + Math.round(ev.absorbed) + ')';
          } else if (ev.amount > 0) {
            s = String(Math.round(ev.amount));
            if (ev.targetId === this.playerId) style = TEXT_STYLES.hurt;
            else if (target.team === 'party') style = TEXT_STYLES.allyHurt;
            else if (ev.dot) style = TEXT_STYLES.dot;
            else if (ev.srcId === this.playerId) {
              style = ev.crit ? TEXT_STYLES.dealtCrit : TEXT_STYLES.dealt;
              if (ev.crit) s += '!';
            } else style = ev.crit ? TEXT_STYLES.dealt : TEXT_STYLES.ally;
          } else break;
          this.d.numbers.spawn(s, p.x, (tv ? tv.topY() : this.ground(p.x, p.z) + 1.8) + 0.2, p.z, style, TUNING.feel.damageNumberLife * (ev.crit ? 1.2 : 1));
        }
        break;
      }
      case 'heal': {
        if (ev.amount <= 0) break;
        const p = this.chest(ev.targetId, ev.pos, V1);
        C1.setHex(HEAL_COLOR).multiplyScalar(1.8);
        A.burst(p.x, p.y - 0.3, p.z, C1, ev.hot ? 2 : 7, 1.2, MOTE, { up: 1.2, radius: 0.5 });
        if (this.d.settings().showDamageNumbers && ev.amount >= 1) {
          const style = ev.crit ? TEXT_STYLES.healCrit : ev.hot ? { ...TEXT_STYLES.heal, size: 0.72 } : TEXT_STYLES.heal;
          const tv = this.d.actors.get(ev.targetId);
          this.d.numbers.spawn('+' + Math.round(ev.amount), p.x, (tv ? tv.topY() : this.ground(p.x, p.z) + 1.8) + 0.2, p.z, style, TUNING.feel.damageNumberLife);
        }
        break;
      }
      case 'dodged': {
        const target = world.getEntity(ev.targetId);
        const p = this.chest(ev.targetId, ev.pos, V1);
        if (target && target.invulnerable && !target.dashing) {
          // a warded / immune target absorbs every hit: a small tinted glance, never a stacked afterimage
          A.burst(p.x, p.y, p.z, C2.setHex(AURA_COLOR.ward).multiplyScalar(1.2), 4, 2.5, SPARK, { up: 0.3 });
          break;
        }
        C1.setHex(target?.role ? ROLE_COLOR[target.role] : INTERRUPT_COLOR).multiplyScalar(0.9);
        this.d.actors.ghost(ev.targetId, C1, 0.4, 0.45);
        A.burst(p.x, p.y, p.z, C2.setHex(INTERRUPT_COLOR).multiplyScalar(1.5), 10, 3, SPARK, { up: 0.5 });
        if (target && target.team === 'party') this.text(tr(ev.how==='jump'?'hud.jump.cleared':'hud.float.dodge'), ev.targetId, ev.pos, TEXT_STYLES.callout, 0.1);
        break;
      }
      case 'death': {
        const e = world.getEntity(ev.id);
        const v = this.d.actors.get(ev.id);
        const p = this.chest(ev.id, ev.pos, V1);
        const big = ev.tier === 'boss' || ev.tier === 'miniboss';
        const scale = v ? v.scale : 1;
        if (ev.team === 'hostile') {
          C1.setHex(e?.visual.primary ?? 0x806050);
          N.burst(p.x, p.y, p.z, C1, big ? 40 : 16, big ? 9 : 6, SHARD, { up: 0.8 });
          C2.setHex(e?.visual.glow ?? e?.visual.secondary ?? 0xffa060).multiplyScalar(2.4);
          A.burst(p.x, p.y, p.z, C2, big ? 50 : 16, big ? 7 : 4, EMBER, { up: 1 });
          N.burst(p.x, this.ground(p.x, p.z) + 0.2, p.z, C3.setHex(0x6a6058), big ? 24 : 8, 2.5, DUST, { up: 0.2, flat: true, radius: 0.6 * scale });
          this.shock(p.x, p.z, (big ? 6 : 1.8) * Math.max(1, scale * 0.7), C2.getHex(), big ? 0.9 : 0.5);
          if (big || ev.tier === 'elite') this.dungeon?.punchLight(p.x, p.y + 1, p.z, C2.getHex(), big ? 2.5 : 1.2);
          if (big) {
            this.pillar(p.x, p.z, 1.2 * scale, 9, C2.getHex(), 1.2);
            this.d.camera.addTrauma(ev.tier === 'boss' ? 0.75 : 0.5);
          }
        } else {
          C1.setHex(e?.role ? ROLE_COLOR[e.role] : 0xffffff).multiplyScalar(1.8);
          A.burst(p.x, p.y, p.z, C1, 18, 3, MOTE, { up: 0.8 });
          this.shock(p.x, p.z, 2, C1.getHex(), 0.6);
        }
        break;
      }
      case 'revive': {
        const v = this.d.actors.get(ev.id);
        if (!v) break;
        this.pillar(v.x, v.z, 0.9, 6, FRIENDLY_GOLD, 1.1);
        A.burst(v.x, v.gy + 0.3, v.z, C1.setHex(FRIENDLY_GOLD).multiplyScalar(2), 24, 2, MOTE, { up: 2, radius: 0.8 });
        this.shock(v.x, v.z, 2.2, FRIENDLY_GOLD, 0.7);
        this.text(tr('hud.float.revived'), ev.id, { x: v.x, z: v.z }, { color: '#ffe7a0', size: 0.85 }, 0.2);
        break;
      }
      case 'abilityStart': {
        this.d.actors.get(ev.id)?.onStart();
        if (ev.telegraph) {
          const c = this.tele.get(ev.id) ?? ({} as ShapeCache);
          shapeOf(ev.telegraph, c);
          const caster = world.getEntity(ev.id);
          c.hostile = caster?.team === 'hostile';
          c.heal = this.d.looks.ability(ev.abilityId).heal;
          this.tele.set(ev.id, c);
        } else {
          this.tele.delete(ev.id);
        }
        break;
      }
      case 'abilityRelease':
        this.release(ev);
        break;
      case 'abilityEnd':
        this.tele.delete(ev.id);
        break;
      case 'interrupted': {
        const v = this.d.actors.get(ev.id);
        const c = this.tele.get(ev.id);
        if (c) {
          const t = this.spawn(K.SHAPEFLASH, 0.3);
          t.sk = c.sk; t.a = c.a; t.b = c.b; t.x = c.x; t.z = c.z; t.yaw = c.yaw; t.flag = 1;
          t.color.setRGB(0.5, 0.5, 0.55); t.rim.setRGB(0.8, 0.8, 0.85);
          this.tele.delete(ev.id);
        }
        if (v) {
          const hy = v.gy + v.topH() * 0.85;
          this.shell(v.x, hy, v.z, 0.9 * v.scale, INTERRUPT_COLOR, 0.28);
          A.burst(v.x, hy, v.z, C1.setHex(INTERRUPT_COLOR).multiplyScalar(2.4), 20, 6, SPARK, { up: 0.3 });
          this.text(tr('hud.float.interrupted'), ev.id, { x: v.x, z: v.z }, TEXT_STYLES.callout, 0.55);
          if (ev.byId === this.playerId) this.d.camera.addTrauma(0.15);
        }
        break;
      }
      case 'materialImmune': {
        const v=this.d.actors.get(ev.id);
        if(v)this.text(tr('hud.float.immune'),ev.id,{x:v.x,z:v.z},TEXT_STYLES.callout,.5);
        break;
      }
      case 'gatherTell': {
        const t = this.spawn(K.SHAPEFLASH, ev.duration);
        t.x = ev.pos.x; t.z = ev.pos.z;
        t.sk = ev.end ? DK.line : DK.ring;
        t.a = ev.end ? Math.hypot(ev.end.x-t.x, ev.end.z-t.z) : Math.max(0, ev.radius-.14);
        t.b = ev.radius;
        t.yaw = ev.end ? Math.atan2(ev.end.x-t.x,ev.end.z-t.z) : 0;
        t.color.setHex(0x664a82); t.rim.setHex(0xbb8aca);
        break;
      }
      case 'staggered': {
        const v = this.d.actors.get(ev.id);
        const e = world.getEntity(ev.id);
        if (!v) break;
        this.shock(v.x, v.z, 1.6 * v.scale, 0xfff07a, 0.5);
        A.burst(v.x, v.topY(), v.z, C1.setHex(0xfff07a).multiplyScalar(2), 12, 3, SPARK, { up: 0.8 });
        if (e && e.team === 'hostile') this.text(tr('hud.float.staggered'), ev.id, e.pos, { color: '#fff07a', size: e.tier === 'boss' || e.tier === 'miniboss' ? 1.2 : 0.85, stroke: '#2a2000' }, 0.6);
        break;
      }
      case 'statusRemoved': {
        const v=this.d.actors.get(ev.id);
        if (!v || !['st.frozen','st.petrified','st.phased','st.unmoored'].includes(ev.statusId)) break;
        v.flash=Math.max(.35,v.flash);
        A.burst(v.x,v.chestY(),v.z,C1.setHex(ev.statusId==='st.petrified'?0x999596:0xbcd8ff),10,3,SPARK,{up:.35});
        break;
      }
      case 'statusApplied': {
        const sl = this.d.looks.status(ev.statusId);
        if (sl.primer) {
          const v = this.d.actors.get(ev.id);
          if (v) A.burst(v.x, v.topY() + 0.3, v.z, C1.setHex(PRIMER_COLOR[sl.primer] ?? 0xffffff).multiplyScalar(2), 8, 2, SPARK, { up: 0.6 });
        }
        break;
      }
      case 'combo':
        this.combo(ev.srcId, ev.targetId, ev.primer, ev.pos);
        break;
      case 'projectileHit':
      case 'projectileEnd': {
        const slot = this.proj.get(ev.id);
        const pj = world.projectiles.find((q) => q.id === ev.id);
        const school = pj?.school ?? 'physical';
        C1.setHex(SCHOOL_COLOR[school]).multiplyScalar(2.2);
        const gp = this.ground(ev.pos.x, ev.pos.z);
        const y = ev.type === 'projectileHit' && ev.targetId !== null ? this.chest(ev.targetId, ev.pos, V1).y : gp + (slot?.preset === 'bomb' ? 0.3 : 1.0);
        if (slot && CLASS_PROJECTILES.has(slot.preset)) {
          C1.copy(slot.glowMat.color).multiplyScalar(1.4);
          this.cfx.projectileImpact(slot.preset, ev.pos.x, y, ev.pos.z, C1, ev.type === 'projectileEnd');
        }
        A.burst(ev.pos.x, y, ev.pos.z, C1, ev.type === 'projectileEnd' ? 10 : 7, 4.5, SPARK, { up: 0.5 });
        A.emit(ev.pos.x, y, ev.pos.z, 0, 0, 0, C1, GLOW, 1, 0.8);
        if (ev.type === 'projectileEnd' && (slot?.preset === 'bomb' || pj?.def.lob)) {
          N.burst(ev.pos.x, gp + 0.2, ev.pos.z, C2.setHex(0x5a5048), 14, 3, DUST, { up: 0.3, flat: true });
          this.shock(ev.pos.x, ev.pos.z, Math.max(1.2, slot?.expireR ?? 1.5), C1.getHex(), 0.45);
          this.dungeon?.punchLight(ev.pos.x, gp + 1, ev.pos.z, C1.getHex(), 1);
        }
        break;
      }
      case 'zoneEnd':
        if (ev.triggered) this.cfx.trapSprung(ev.id);
        break;
      case 'zoneArmed': {
        const z = world.zones.find((q) => q.id === ev.id);
        if (!z) break;
        const st = this.zoneState(z);
        const r = extentOf(st.sk, st.a, st.b);
        this.shock(z.shape.pos.x, z.shape.pos.z, r, st.hostile ? DANGER_RIM : st.look.rim, 0.45, 0.2);
        if (!st.hostile) this.cfx.zoneArmed(z, st.look.color);
        if (z.duration <= 0) {
          const t = this.spawn(K.SHAPEFLASH, 0.35);
          t.sk = st.sk; t.a = st.a; t.b = st.b; t.x = st.x; t.z = st.z; t.yaw = st.yaw; t.flag = 0;
          t.color.setHex(st.hostile ? DANGER_FILL : st.look.color);
          t.rim.setHex(st.hostile ? DANGER_RIM : st.look.rim);
          const gz = this.ground(z.shape.pos.x, z.shape.pos.z);
          A.burst(z.shape.pos.x, gz + 0.3, z.shape.pos.z, C1.setHex(st.look.rim).multiplyScalar(2), Math.min(40, 8 + r * 6), 5, SPARK, { up: 1, radius: r * 0.7, flat: true });
          N.burst(z.shape.pos.x, gz + 0.2, z.shape.pos.z, C2.setHex(0x5a5048), 10, 3, DUST, { up: 0.3, radius: r * 0.6, flat: true });
          this.d.camera.addImpact('medium', this.distToPlayer(z.shape.pos.x, z.shape.pos.z), 0.6);
        }
        break;
      }
      case 'dash': {
        const e = world.getEntity(ev.id);
        const rel = e?.action ? this.d.looks.ability(e.action.abilityId).release : '';
        const blink = rel === 'blink';
        if (rel === 'vanish') {
          // a soot burst where the dash began and where it ends; the body itself crosses unseen
          C1.setHex(0x5c605a);
          for (const p of [ev.from, ev.to]) this.d.norm.burst(p.x, this.ground(p.x, p.z) + 0.9, p.z, C1, 12, 2.2, DUST, { up: 0.3, radius: 0.35 });
          this.d.actors.ghost(ev.id, C2.setHex(0x3a3d3a), 0.35, 0.3);
        } else if (blink) {
          C1.setHex(e?.role ? ROLE_COLOR[e.role] : FRIENDLY_GOLD).multiplyScalar(2.2);
          A.burst(ev.from.x, this.ground(ev.from.x, ev.from.z) + 1.1, ev.from.z, C1, 18, 3, MOTE, { up: 0.5, radius: 0.4 });
          A.burst(ev.to.x, this.ground(ev.to.x, ev.to.z) + 1.1, ev.to.z, C1, 18, 3, MOTE, { up: 0.5, radius: 0.4 });
          this.d.actors.ghost(ev.id, C1, 0.4, 0.6);
        } else {
          N.burst(ev.from.x, this.ground(ev.from.x, ev.from.z) + 0.15, ev.from.z, C1.setHex(0x6a625a), 7, 2.2, DUST, { up: 0.2, flat: true });
          const L = Math.hypot(ev.to.x - ev.from.x, ev.to.z - ev.from.z);
          const steps = Math.min(10, Math.ceil(L / 0.6));
          C2.setHex(e?.role ? ROLE_COLOR[e.role] : 0xffffff).multiplyScalar(1.6);
          for (let i = 0; i < steps; i++) {
            const f = i / Math.max(1, steps);
            const ex = ev.from.x + (ev.to.x - ev.from.x) * f;
            const ez = ev.from.z + (ev.to.z - ev.from.z) * f;
            A.emit(ex, this.ground(ex, ez) + 0.9 + Math.random() * 0.6, ez, 0, 0.3, 0, C2, MOTE, 0.5, 0.8);
          }
        }
        break;
      }
      case 'door': {
        const dv = this.dungeon?.doors.get(ev.doorId);
        if (!dv) break;
        const w = dv.def.width;
        const yaw = dv.group.rotation.y;
        for (let i = 0; i < 14; i++) {
          const f = (i / 13 - 0.5) * w;
          N.emit(dv.group.position.x + Math.cos(yaw) * f, dv.group.position.y + 0.2, dv.group.position.z - Math.sin(yaw) * f, (Math.random() - 0.5) * 1.5, 0.5, (Math.random() - 0.5) * 1.5, C1.setHex(0x6a625a), DUST);
        }
        break;
      }
      case 'waveStart':
        this.dungeon?.flareRoom(ev.roomId);
        break;
      case 'spawn': {
        const e = world.getEntity(ev.id);
        if (!e || e.team !== 'hostile' || world.time < 0.05) break;
        const theme = world.layout.theme.glow;
        const scale = Math.max(0.5, e.visual.scale ?? 1);
        this.pillar(e.pos.x, e.pos.z, 0.75 * scale, 4 * scale, theme, 0.8);
        const t = this.spawn(K.SIGIL, 0.9);
        t.x = e.pos.x; t.z = e.pos.z; t.a = 1.4 * scale; t.color.setHex(theme).multiplyScalar(1.0); t.rim.setHex(theme);
        A.burst(e.pos.x, this.ground(e.pos.x, e.pos.z) + 0.2, e.pos.z, C1.setHex(theme).multiplyScalar(2), 14, 1.6, MOTE, { up: 2, radius: 0.6 * scale });
        this.dungeon?.flareNear(e.pos);
        break;
      }
      case 'bossEngage': {
        const v = this.d.actors.get(ev.id);
        if (!v) break;
        this.shock(v.x, v.z, 9, DANGER_RIM, 1.0, 0.3);
        this.shock(v.x, v.z, 5, DANGER_FILL, 0.7, 0.2, 0.15);
        this.pillar(v.x, v.z, 1.4 * v.scale, 10, DANGER_RIM, 1.0);
        this.d.camera.addTrauma(0.35);
        break;
      }
      case 'bossPhase': {
        const v = this.d.actors.get(ev.id);
        if (!v) break;
        this.shock(v.x, v.z, 11, DANGER_RIM, 1.0, 0.35);
        this.shell(v.x, v.chestY(), v.z, 4 * v.scale, DANGER_RIM, 0.5);
        this.dungeon?.punchLight(v.x, v.gy + 2, v.z, DANGER_RIM, 2.5);
        this.d.camera.addTrauma(0.5);
        this.d.overlay.flash(0xff8a4a, 0.16);
        break;
      }
      case 'bossDefeated': {
        const v = this.d.actors.get(ev.id);
        if (!v) break;
        this.shock(v.x, v.z, 14, FRIENDLY_GOLD, 1.4, 0.4);
        this.pillar(v.x, v.z, 2 * v.scale, 14, FRIENDLY_GOLD, 1.8);
        this.d.add.burst(v.x, v.chestY(), v.z, C1.setHex(FRIENDLY_GOLD).multiplyScalar(2.5), 80, 10, SPARK, { up: 0.6 });
        this.d.camera.addTrauma(0.8);
        this.d.overlay.flash(0xfff2d0, 0.25);
        break;
      }
      case 'aggro': {
        if (this.alertBudget <= 0) break;
        this.alertBudget -= 1;
        const t = this.spawn(K.GLYPH, 0.9);
        t.follow = ev.id; t.flag = GLYPH.alert; t.color.setHex(0xff5a3a).multiplyScalar(1.3);
        break;
      }
      case 'taunt': {
        const v = this.d.actors.get(ev.id);
        if (v) this.shock(v.x, v.z, 1.4 * v.scale, 0xff6a5a, 0.45, 0.12);
        break;
      }
      case 'checkpoint': {
        const t = this.spawn(K.SIGIL, 1.4);
        t.x = ev.pos.x; t.z = ev.pos.z; t.a = 2.2; t.color.setHex(FRIENDLY_GOLD).multiplyScalar(1.2); t.rim.setHex(0xffffff);
        break;
      }
      case 'wipe':
        this.d.overlay.hurt(0.7);
        break;
      default:
        break;
    }
  }

  private release(ev: Extract<SimEvent, { type: 'abilityRelease' }>): void {
    const world = this.world as WorldView;
    const look = this.d.looks.ability(ev.abilityId);
    const v = this.d.actors.get(ev.id);
    const caster = world.getEntity(ev.id);
    v?.onRelease(look);
    const hostile = caster?.team === 'hostile';
    const cached = this.tele.get(ev.id);
    if (cached) {
      const t = this.spawn(K.SHAPEFLASH, 0.28);
      t.sk = cached.sk; t.a = cached.a; t.b = cached.b; t.x = cached.x; t.z = cached.z; t.yaw = cached.yaw; t.flag = 0;
      t.color.setHex(cached.hostile ? DANGER_FILL : cached.heal ? FRIENDLY_GOLD : FRIENDLY_TEAL);
      t.rim.setHex(cached.hostile ? 0xffd0a0 : 0xffffff);
      this.tele.delete(ev.id);
    }
    const sc = v ? v.scale : 1;
    const color = look.color;
    // party effects stay thin, coloured and mostly transparent; hostile ones carry the danger read
    const S = hostile ? 1 : 0.55;
    C1.setHex(color).multiplyScalar(hostile ? 1.5 : 1.1);
    // area size: the honest telegraph when there was one, else the ability's first shape
    let sk: number = DK.circle;
    let a = 2;
    let b = 0;
    let cx = ev.pos.x;
    let cz = ev.pos.z;
    if (cached) {
      sk = cached.sk; a = cached.a; b = cached.b; cx = cached.x; cz = cached.z;
    } else if (look.shape) {
      const s = look.shape;
      switch (s.kind) {
        case 'circle': sk = DK.circle; a = s.radius; if ((s.at ?? 'self') !== 'self') { cx = ev.aimPoint.x; cz = ev.aimPoint.z; } break;
        case 'ring': sk = DK.ring; a = s.inner; b = s.outer; if ((s.at ?? 'self') !== 'self') { cx = ev.aimPoint.x; cz = ev.aimPoint.z; } break;
        case 'cone': sk = DK.cone; a = s.range; b = s.arcDeg; break;
        case 'line': sk = DK.line; a = s.length; b = s.width; break;
        default: break;
      }
    }
    const reach = sk === DK.line ? a : sk === DK.ring ? b : a;
    // heights: base = the caster's floor, chestH = chest above it; gc = floor at the area centre
    const base = v ? v.gy : this.ground(ev.pos.x, ev.pos.z);
    const hand = v ? v.socket('handR', V2) : V2.set(ev.pos.x, base + 1.1, ev.pos.z);
    const chestH = v ? v.chestH() : 1.1;
    const chestY = base + chestH;
    const gc = cx === ev.pos.x && cz === ev.pos.z ? base : this.ground(cx, cz);
    if(ev.abilityId==='ash.gnawling') {
      const host=caster?.targetId!=null?this.d.actors.get(caster.targetId):undefined;
      this.beamLine(hand.x,hand.y,hand.z,host?.x??ev.aimPoint.x,host?.chestY()??gc+1,host?.z??ev.aimPoint.z,.045,C2.setHex(0xff963f),.28);
    }
    if(['ash.fl.sic','hawk.sl.stoop','hawk.sl.harry','hawk.sl.talon','hawk.ts.signal'].includes(ev.abilityId))this.cfx.commandStreak(ev.id,ev.aimPoint.x,ev.aimPoint.z);
    const sy = Math.sin(ev.yaw);
    const cy = Math.cos(ev.yaw);
    const dist = this.distToPlayer(ev.pos.x, ev.pos.z);
    const rel = look.release;
    if (isClassRelease(rel)) {
      const c = this.rctx;
      c.id = ev.id; c.look = look; c.v = v; c.hostile = hostile; c.S = S;
      c.sk = sk; c.a = a; c.b = b; c.cx = cx; c.cz = cz; c.reach = reach;
      c.x = ev.pos.x; c.z = ev.pos.z; c.yaw = ev.yaw; c.base = base; c.chestH = chestH; c.gc = gc; c.dist = dist;
      c.aimX = ev.aimPoint.x; c.aimZ = ev.aimPoint.z;
      this.cfx.release(rel, c);
      return;
    }
    switch (rel) {
      case 'slash_arc':
      case 'spin': {
        const t = this.spawn(K.ARC, (look.release === 'spin' ? 0.28 : 0.12) + 0.2);
        const clip = v ? v.clipFor(look) : null;
        t.x = ev.pos.x; t.y = base + chestH * 0.85; t.z = ev.pos.z; t.yaw = ev.yaw;
        t.a = Math.min(4.5, Math.max(1.1, reach));
        t.b = look.release === 'spin' ? Math.PI : sk === DK.cone ? Math.min(Math.PI, (b * Math.PI) / 360) : 1.1;
        t.c = look.release === 'spin' ? 0.28 : 0.12;
        const mirror = clip && (clip === v?.clipFor({ ...look, clip: 'swing_l', clipExplicit: true }) || look.clip === 'swing_l');
        t.flag = look.clip === 'overhead' ? 2 : mirror ? 1 : 0;
        t.color.copy(C1);
        t.sk = hostile ? 1 : 0.6;
        this.d.add.burst(ev.pos.x + sy * t.a * 0.8, t.y, ev.pos.z + cy * t.a * 0.8, C1, 6, 3, SPARK, { up: 0.3, dx: sy, dz: cy, bias: 0.4 });
        break;
      }
      case 'thrust': {
        const t = this.spawn(K.BEAM, 0.2);
        t.x = hand.x; t.y = chestY; t.z = hand.z;
        const L = Math.max(1.2, reach);
        t.x2 = ev.pos.x + sy * L; t.z2 = ev.pos.z + cy * L; t.y2 = this.ground(t.x2, t.z2) + chestH;
        t.a = Math.min(0.12, Math.max(0.06, (sk === DK.line ? b : 0.5) * 0.06));
        t.color.copy(C1);
        this.d.add.burst(t.x2, t.y2, t.z2, C1, 8, 5, SPARK, { up: 0.2, dx: sy, dz: cy, bias: 0.7 });
        break;
      }
      case 'slam':
      case 'shockwave':
      case 'roar': {
        const r = Math.max(1.2, reach);
        this.shock(cx, cz, r, color, 0.55, 0.22, 0, S);
        if (look.release === 'roar') {
          this.shock(cx, cz, r * 0.7, color, 0.5, 0.16, 0.1, S);
          this.shock(cx, cz, r * 1.2, color, 0.6, 0.16, 0.2, S);
        } else {
          this.shock(cx, cz, r * 0.6, color, 0.4, 0.12, 0.08, S * 0.7);
          const t = this.spawn(K.ZONEFADE, 0.7);
          t.sk = DK.circle; t.a = r * 0.85; t.b = 0; t.x = cx; t.z = cz; t.yaw = 0; t.flag = 6;
          t.color.setHex(color); t.rim.setHex(mixHex(color, 0xffffff, 0.4)); t.c = hashStr(ev.abilityId) % 97;
        }
        this.d.norm.burst(cx, gc + 0.25, cz, C2.setHex(0x6a625a), 10 + r * 4, 3 + r, DUST, { up: 0.25, flat: true, radius: r * 0.3 });
        this.d.add.burst(cx, gc + 0.3, cz, C1, (10 + r * 3) * S, 4 + r, SPARK, { up: 0.9, flat: true });
        this.dungeon?.punchLight(cx, gc + 1.2, cz, color, (look.feel === 'large' ? 1.6 : 0.9) * S);
        if (look.release !== 'roar' || dist < 12) this.d.camera.addImpact(look.feel === 'none' ? 'small' : look.feel, dist, ev.id === this.playerId ? 1 : 0.5);
        break;
      }
      case 'nova': {
        const r = Math.max(1.2, reach);
        this.shell(cx, gc + chestH * 0.6, cz, r, color, 0.3, true, 0.8 * S);
        this.shock(cx, cz, r, color, 0.45, 0.16, 0, S);
        this.d.add.burst(cx, gc + chestH, cz, C1, (18 + r * 4) * S, 3 + r * 1.5, SPARK, { up: 0.2, flat: true });
        this.dungeon?.punchLight(cx, gc + 1.4, cz, color, S);
        break;
      }
      case 'beam': {
        const t = this.spawn(K.BEAM, 0.35);
        t.x = hand.x; t.y = hand.y; t.z = hand.z;
        const L = sk === DK.line ? a : Math.hypot(ev.aimPoint.x - ev.pos.x, ev.aimPoint.z - ev.pos.z) || 8;
        t.x2 = ev.pos.x + sy * L; t.z2 = ev.pos.z + cy * L; t.y2 = this.ground(t.x2, t.z2) + chestH;
        t.a = Math.min(0.2, Math.max(0.08, (sk === DK.line ? b : 0.8) * 0.08));
        t.color.copy(C1).multiplyScalar(hostile ? 1 : 0.6);
        this.d.add.burst(t.x2, t.y2, t.z2, C1, 12, 4, SPARK, { up: 0.4 });
        this.dungeon?.punchLight(t.x2, t.y2 - chestH + 1.2, t.z2, color, 0.8);
        break;
      }
      case 'heal_burst': {
        const r = Math.max(1, reach);
        const t = caster && look.shape?.kind === 'circle' && (look.shape.at ?? 'self') === 'self' ? caster.pos : { x: cx, z: cz };
        this.pillar(t.x, t.z, Math.min(1.6, r * 0.35), 3, color, 0.6);
        this.shock(t.x, t.z, r, color, 0.6, 0.12, 0, S * 0.8);
        this.d.add.burst(t.x, this.ground(t.x, t.z) + 0.3, t.z, C1, (16 + r * 3) * 0.6, 1.5, MOTE, { up: 2.2, radius: r * 0.7 });
        break;
      }
      case 'buff_aura': {
        this.shell(ev.pos.x, base + chestH * 0.7, ev.pos.z, 1.2 * sc, color, 0.45, true, 0.6 * S);
        this.shock(ev.pos.x, ev.pos.z, 1.8 * sc, color, 0.6, 0.12, 0, S);
        this.d.add.burst(ev.pos.x, base + 0.2, ev.pos.z, C1, 16, 1.2, MOTE, { up: 2.4, radius: 0.8 * sc });
        break;
      }
      case 'blink':
        this.d.add.burst(ev.pos.x, chestY, ev.pos.z, C1, 14, 3, MOTE, { up: 0.4 });
        break;
      default:
        if (look.projectile) {
          this.d.add.emit(hand.x, hand.y, hand.z, 0, 0, 0, C1, GLOW, 0.8, 0.7);
          this.d.add.burst(hand.x, hand.y, hand.z, C1, 6, 3, SPARK, { up: 0.1, dx: sy, dz: cy, bias: 0.7 });
        }
    }
    if (hostile && look.feel === 'large' && dist < 10 && look.release !== 'slam' && look.release !== 'shockwave') this.d.camera.addImpact('medium', dist, 0.5);
  }

  private combo(srcId: number, targetId: number, primer: string, pos: Vec2): void {
    const p = this.chest(targetId, pos, V1);
    const hex = PRIMER_COLOR[primer] ?? 0xffffff;
    C1.setHex(hex).multiplyScalar(1.8);
    const A = this.d.add;
    A.emit(p.x, p.y, p.z, 0, 0, 0, C2.setHex(hex).multiplyScalar(0.9), GLOW, 1.2, 1.4);
    A.burst(p.x, p.y, p.z, C1, 36, 10, SPARK, { up: 0.3 });
    this.shock(p.x, p.z, 3.0, hex, 0.6, 0.22);
    this.shock(p.x, p.z, 1.8, hex, 0.4, 0.12, 0.06, 0.7);
    this.pillar(p.x, p.z, 0.6, 5, hex, 0.45);
    this.dungeon?.punchLight(p.x, p.y + 0.5, p.z, hex, 1.6);
    const involves = srcId === this.playerId;
    this.d.camera.addImpact('medium', this.distToPlayer(p.x, p.z), involves ? 1 : 0.5);
    if (involves) this.d.overlay.flash(hex, 0.1);
    this.text(tr('hud.float.combo'), targetId, pos, this.primerStyle(primer), 0.75);
  }

  // ───────────────────────── per-frame ─────────────────────────

  private zoneState(z: Zone): ZoneState {
    let st = this.zones.get(z.id);
    if (!st) {
      const healing = z.def.onTick.some((e) => e.type === 'heal' || e.type === 'shield');
      st = {
        bound:!!z.def.bound, seen: this.frame, armT: 0, acc: 0, sk: 0, a: 0, b: 0, x: 0, z: 0, yaw: 0,
        look: dangerTint(zoneLook(z.def.visual, z.school, healing), z.team === 'hostile'), hostile: z.team === 'hostile', heal: healing, seed: (z.id * 0.37) % 7,
      };
      this.zones.set(z.id, st);
    }
    const c = st as unknown as ShapeCache;
    shapeOf(z.shape, c);
    return st;
  }

  update(world: WorldView, simDt: number, realDt: number, alpha: number): void {
    this.frame++;
    this.alertBudget = Math.min(6, this.alertBudget + realDt * 8);
    const D = this.d.decals;
    const A = this.d.add;
    const N = this.d.norm;
    const pScale = A.scale;
    const steps = this.lastTick < 0 ? 0 : world.tick - this.lastTick;
    this.lastTick = world.tick;

    // static ground language: arena sigils, portal sigils, objective marker
    const layout = world.layout;
    C3.setHex(layout.theme.glow);
    for (const room of layout.rooms) {
      if (room.kind !== 'arena' && room.kind !== 'boss' && room.kind !== 'miniboss') continue;
      const r = Math.min(room.maxX - room.minX, room.maxZ - room.minZ) * 0.32;
      D.next()?.look(DS.sigil, C1.copy(C3).multiplyScalar(0.5), C2.copy(C3).multiplyScalar(0.7), 1, 0.35, { additive: true }).shape(DK.circle, room.center.x, room.center.z, 0, r);
    }
    if (this.dungeon) {
      for (const p of this.dungeon.portals) {
        const fl = 0.35 + p.flare * 0.65;
        D.next()?.look(DS.sigil, C1.copy(C3).multiplyScalar(0.7 + p.flare), C2.copy(C3).multiplyScalar(1 + p.flare), 1, fl, { additive: true, layer: 1 }).shape(DK.circle, p.pos.x, p.pos.z, 0, 1.4);
      }
      const bm = this.dungeon.beaconMarker();
      if (bm) D.next()?.look(DS.target, C1.copy(C3).lerp(WHITE, 0.5), C1, 1, bm.alpha * 0.9, { additive: true, layer: 1 }).shape(DK.circle, bm.x, bm.z, 0, 1.1);
    }

    const player = world.getEntity(this.playerId);
    for (const e of world.entities) {
      const v = this.d.actors.get(e.id);
      if (!v) continue;
      v.statusTint.setRGB(0, 0, 0);
      v.veilT = 0;
      if (!v.group.visible) continue;
      // telegraphs (exact resolved shapes from the sim)
      const a = e.alive ? e.action : null;
      if (a && a.phase === 'windup' && a.telegraph) {
        const p = a.duration > 0 ? clamp01(a.t / a.duration) : 1;
        const hostile = e.team === 'hostile';
        const heal = this.d.looks.ability(a.abilityId).heal;
        const fill = hostile ? DANGER_FILL : heal ? FRIENDLY_GOLD : FRIENDLY_TEAL;
        const rim = hostile ? DANGER_RIM : mixHex(fill, 0xffffff, 0.35);
        // the later classes' party-wide casts (10 m+ circles) are kept faint so they never blanket the floor or the
        // hostile telegraphs inside them; founding telegraphs keep their original strength
        const wide = !hostile && e.classKey !== undefined && e.classKey !== e.role && (a.telegraph.radius ?? 0) >= 6;
        D.next()?.look(hostile ? DS.teleHostile : DS.teleFriendly, C1.setHex(fill), C2.setHex(rim), p, hostile ? 1 : wide ? 0.22 : 0.75, { layer: hostile ? 3 : 2 }).resolved(a.telegraph);
        const c = this.tele.get(e.id);
        if (c) shapeOf(a.telegraph, c);
      }
      if (a && (a.phase === 'windup' || a.phase === 'channel')) this.casting(e, v, a.phase === 'windup' ? (a.duration > 0 ? clamp01(a.t / a.duration) : 1) : 1, simDt);

      // rings: party identity, current target
      if (e.team === 'party' && e.alive) {
        const role = e.role ?? 'dps';
        D.next()?.look(DS.shock, C1.setHex(ROLE_COLOR[role]).multiplyScalar(e.id === this.playerId ? 0.9 : 0.6), C1, 1, e.id === this.playerId ? 0.7 : 0.45, { additive: true }).shape(DK.circle, v.x, v.z, 0, e.radius + 0.32, 0.04);
      }
      if (player && player.targetId === e.id && e.alive) {
        const hostileT = e.team === 'hostile';
        D.next()?.look(DS.target, C1.setHex(hostileT ? 0xffc878 : FRIENDLY_TEAL).multiplyScalar(0.8), C1, 1, 0.7, { additive: true, layer: 2 }).shape(DK.circle, v.x, v.z, 0, e.radius * 0.9 + 0.45);
      }
      if ((e.tier === 'boss' || e.tier === 'miniboss') && e.alive) {
        D.next()?.look(DS.disc, C1.setHex(DANGER_FILL).multiplyScalar(0.35), C1, 1, 0.35, { layer: 0 }).shape(DK.circle, v.x, v.z, 0, e.radius * 1.8 + 1);
        if (v.stepped && v.scale >= 1.6) {
          N.burst(v.x, v.gy + 0.15, v.z, C2.setHex(0x6a625a), 6, 2, DUST, { up: 0.2, flat: true, radius: e.radius });
          const dPl = this.distToPlayer(v.x, v.z);
          if (dPl < 14) this.d.camera.addTrauma(0.06 * (1 - dPl / 14));
        }
      }
      const dormant=e.statuses.some(s=>s.id==='st.e.dormant');
      if(e.alive && dormant && this.distToPlayer(v.x,v.z)<=14){
        D.next()?.look(DS.target,C1.setHex(0x986eb4),C1,1,.48,{layer:1}).shape(DK.circle,v.x,v.z,0,e.radius+.35);
      }
      if(e.alive && e.tags.some(tag=>tag.startsWith('court:')))this.d.glyphs.add(v.x,v.topY()+.6,v.z,.28,GLYPH.diamond,C1.setHex(0xb193c4),.7);
      const skin=e.visual.surface?.skin;
      if (e.alive && skin?.startsWith('ghost') && !e.statuses.some(s=>s.id==='st.petrified' || s.id==='st.frozen')) {
        const water=skin==='ghost_water', fire=skin==='ghost_fire';
        const glow=C1.setHex(water?0xab95c7:fire?0xbd8552:0x9b85ba).multiplyScalar(.26);
        D.next()?.look(water?DS.shock:DS.disc,glow,glow,1,.24,{additive:true}).shape(DK.circle,v.x,v.z,0,e.radius*(water?1.4+.15*Math.sin(v.animT*4):1.6),.045);
        if ((fire || water) && countFor(4*pScale,simDt)) A.emit(v.x+e.radius*.55,v.chestY(),v.z,0,fire?.7:-.65,0,C2.setHex(fire?0xf1a04a:0xb1c8db),fire?EMBER:MOTE,.5,.45);
      }
      if (e.alive) this.auras(e, v, simDt, pScale);
    }

    // zones
    for (const z of world.zones) {
      const st = this.zoneState(z);
      st.seen = this.frame;
      this.cfx.zoneFrame(z, simDt);
      if (z.delayLeft > 0) {
        const p = 1 - z.delayLeft / Math.max(1e-3, z.delay);
        D.next()?.look(st.hostile ? DS.teleHostile : DS.teleFriendly, C1.setHex(st.hostile ? DANGER_FILL : st.look.color), C2.setHex(st.hostile ? DANGER_RIM : st.look.rim), p, st.hostile ? 1 : 0.8, { layer: st.hostile ? 3 : 2 }).resolved(z.shape);
        if (!st.hostile) {
          const owner = this.d.actors.get(z.ownerId);
          this.cfx.zoneArming(z, owner ? owner.x : z.shape.pos.x, owner ? owner.z : z.shape.pos.z, st.look.color);
        }
      } else {
        st.armT += simDt;
        const fadeIn = clamp01(st.armT / 0.25);
        const fadeOut = z.duration > 0 ? clamp01(z.timeLeft / 0.3) : 0;
        const rim = st.hostile ? mixHex(st.look.rim, DANGER_RIM, 0.55) : st.look.rim;
        if(!z.def.bound) D.next()?.look(DS.zone, C1.setHex(st.look.color), C2.setHex(rim), 1, fadeIn * Math.max(fadeOut, 0.001), { pattern: st.look.pattern, seed: st.seed, layer: 1, hostile: st.hostile }).resolved(z.shape);
        else if(z.ownerId===this.pid && ['post','latch'].includes(z.def.bound.hold)) D.next()?.look(DS.shock,C1.setHex(0x744543),C2.setHex(0xc18c72),1,.45).resolved(z.shape);
        const r = extentOf(st.sk, st.a, st.b);
        const n = countFor(Math.min(30, 4 + r * r * 1.5) * pScale, simDt);
        const gz = this.ground(z.shape.pos.x, z.shape.pos.z);
        C2.setHex(st.look.rim).multiplyScalar(2);
        const own = this.cfx.zoneActive(z, st.look.rim, gz, r, simDt);
        for (let i = 0; i < (own ? 0 : n); i++) {
          const ang = Math.random() * Math.PI * 2;
          const rr = Math.sqrt(Math.random()) * r * 0.9;
          const x = st.sk === DK.line ? z.shape.pos.x + Math.sin(st.yaw) * Math.random() * st.a + Math.cos(st.yaw) * (Math.random() - 0.5) * st.b : z.shape.pos.x + Math.cos(ang) * rr;
          const zz = st.sk === DK.line ? z.shape.pos.z + Math.cos(st.yaw) * Math.random() * st.a - Math.sin(st.yaw) * (Math.random() - 0.5) * st.b : z.shape.pos.z + Math.sin(ang) * rr;
          A.emit(x, gz + 0.1, zz, (Math.random() - 0.5) * 0.3, 0.5 + Math.random(), (Math.random() - 0.5) * 0.3, C2, st.look.pattern === 4 ? SPARK : EMBER, 1, 1.2);
        }
      }
    }
    for (const [id, st] of this.zones) {
      if (st.seen === this.frame) continue;
      if(st.bound){this.zones.delete(id);continue;}
      const t = this.spawn(K.ZONEFADE, 0.35);
      t.sk = st.sk; t.a = st.a; t.b = st.b; t.x = st.x; t.z = st.z; t.yaw = st.yaw; t.flag = st.look.pattern; t.c = st.seed;
      t.color.setHex(st.look.color);
      t.rim.setHex(st.hostile ? mixHex(st.look.rim, DANGER_RIM, 0.55) : st.look.rim);
      this.zones.delete(id);
    }

    this.updateProjectiles(world, steps, alpha, simDt);
    this.updateTimed(simDt);
    this.cfx.flashK = this.d.settings().reduceFlash ? 0.55 : 1;
    this.cfx.update(simDt);
  }

  private casting(e: ReplicatedEntity, v: ActorView, p: number, dt: number): void {
    const look = v.castLook;
    if (!look) return;
    const A = this.d.add;
    C1.setHex(look.color).multiplyScalar(2);
    const a = e.action;
    // The orb follows the cast socket on the sim clock, disappearing immediately on release/interrupt.
    if (a?.phase === 'windup' && (look.cast === 'charge_glow' || (e.team === 'hostile' && a.telegraph) || (look.school !== 'physical' && look.cast !== 'none'))) {
      const orb = this.charges.next();
      if (orb) {
        orb.position.copy(v.castPoint(V1));
        orb.scale.setScalar((0.12 + p * 0.25) * v.scale);
        orb.material.uniforms.uColor.value.setHex(e.team === 'hostile' ? DANGER_RIM : look.color);
        orb.material.uniforms.uCharge.value = (0.35 + 0.5 * p) * (this.d.settings().reduceFlash ? 0.45 : 1);
      }
    }
    if (a && a.phase === 'channel' && look.release === 'beam') {
      const hand = v.socket('handR', V1);
      const yaw = a.yaw;
      const L = Math.max(2, Math.hypot(a.aimPoint.x - e.pos.x, a.aimPoint.z - e.pos.z));
      const t = this.spawn(K.BEAM, 0.05);
      t.x = hand.x; t.y = hand.y; t.z = hand.z;
      t.x2 = e.pos.x + Math.sin(yaw) * L; t.y2 = v.chestY(); t.z2 = e.pos.z + Math.cos(yaw) * L;
      t.a = 0.12; t.color.copy(C1);
      return;
    }
    const cast = look.cast;
    if (isClassCast(cast)) {
      if (e.action) this.cfx.cast(cast, e, v, look, p, dt);
      return;
    }
    const core = cast as CoreCast;
    switch (core) {
      case 'charge_glow': {
        // the later classes' weapons carry their own focus (wand tip, censer, hammer head); the founding rules stay
        const hand = v.hasFocus() ? v.castPoint(V1) : v.socket(v.tpl.archetype === 'humanoid' && v.weapon !== 'staff' ? 'handL' : 'handR', V1);
        if (v.weapon === 'staff') hand.y += 1.3 * v.scale;
        const n = countFor(24, dt);
        for (let i = 0; i < n; i++) {
          const th = Math.random() * Math.PI * 2;
          const ph = (Math.random() - 0.5) * Math.PI;
          const r = 0.7 + Math.random() * 0.4;
          const ox = Math.cos(th) * Math.cos(ph) * r;
          const oy = Math.sin(ph) * r;
          const oz = Math.sin(th) * Math.cos(ph) * r;
          A.emit(hand.x + ox, hand.y + oy, hand.z + oz, -ox * 3.2, -oy * 3.2, -oz * 3.2, C1, MOTE, 0.3, 0.7);
        }
        if (countFor(18, dt) > 0) A.emit(hand.x, hand.y, hand.z, 0, 0, 0, C1, GLOW, 0.5, 0.25 + 0.7 * p);
        break;
      }
      case 'weapon_glow': {
        const hand = v.hasFocus() ? v.castPoint(V1) : v.socket('handR', V1);
        const n = countFor(16, dt);
        for (let i = 0; i < n; i++) A.emit(hand.x + (Math.random() - 0.5) * 0.4, hand.y + Math.random() * 0.4, hand.z + (Math.random() - 0.5) * 0.4, 0, 0.8, 0, C1, MOTE, 0.5, 0.6);
        break;
      }
      case 'ground_rune':
        this.d.decals.next()?.look(DS.sigil, C1.multiplyScalar(0.6), C2.setHex(look.color).multiplyScalar(1.4), p, 0.9, { additive: true, layer: 1 }).shape(DK.circle, v.x, v.z, 0, 1.3 * v.scale);
        break;
      case 'none':
        break;
      default: {
        // exhaustive over CoreCast: a cast preset added to presets.ts without a case here fails to compile
        const unknown: never = core;
        void unknown;
      }
    }
  }

  private auras(e: ReplicatedEntity, v: ActorView, dt: number, pScale: number): void {
    const A = this.d.add;
    const N = this.d.norm;
    let primerCount = 0;
    let stun = e.stunned;
    let ward = false;
    if(e.statuses.some(s=>s.id==='st.petrified'))return;
    if(e.statuses.some(s=>s.id==='st.phased'))this.d.glyphs.add(v.x,v.topY()+.65,v.z,.38,GLYPH.diamond,C1.setHex(0xb9a7ce),1);
    const top = v.topY();
    const chest = v.chestY();
    const chestH = v.chestH();
    const topH = v.topH();
    for (const st of e.statuses) {
      const sl = this.d.looks.status(st.id);
      if (st.id === 'st.staggered') stun = true;
      if (sl.primer && primerCount < 3) {
        const tile = PRIMER_GLYPH[sl.primer] ?? GLYPH.diamond;
        const off = (primerCount - 0.5 * (Math.min(3, this.countPrimers(e)) - 1)) * 0.42;
        const bob = Math.sin(v.animT * 3 + primerCount) * 0.05;
        const pulse = st.timeLeft < 1.2 ? 0.55 + 0.45 * Math.sin(v.animT * 18) : 1;
        this.d.glyphs.add(v.x + off * Math.cos(this.d.camera.yaw), top + 0.75 + bob, v.z - off * Math.sin(this.d.camera.yaw), 0.38, tile, C1.setHex(PRIMER_COLOR[sl.primer] ?? 0xffffff).multiplyScalar(1.6), pulse);
        primerCount++;
      }
      if (!sl.vfx) continue;
      if (isClassStatusVfx(sl.vfx)) {
        this.cfx.aura(sl.vfx, e, v, st, dt, pScale);
        continue;
      }
      const hex = AURA_COLOR[sl.vfx];
      if (hex === undefined) continue;
      C2.setHex(hex);
      switch (sl.vfx) {
        case 'burn': {
          v.statusTint.r += 0.16 + 0.05 * Math.sin(v.animT * 12);
          v.statusTint.g += 0.05;
          const n = countFor(14 * pScale, dt);
          C2.multiplyScalar(2.4);
          for (let i = 0; i < n; i++) A.emit(v.x + (Math.random() - 0.5) * 0.6 * v.scale, v.gy + Math.random() * chestH * 1.4, v.z + (Math.random() - 0.5) * 0.6 * v.scale, 0, 0.6, 0, C2, EMBER, 1, 1);
          break;
        }
        case 'chill': {
          v.statusTint.g += 0.06;
          v.statusTint.b += 0.16;
          const n = countFor(6 * pScale, dt);
          C2.multiplyScalar(1.6);
          for (let i = 0; i < n; i++) A.emit(v.x + (Math.random() - 0.5) * 0.8 * v.scale, chest + Math.random() * 0.6, v.z + (Math.random() - 0.5) * 0.8 * v.scale, 0, -0.3, 0, C2, MOTE, 1.2, 0.6);
          break;
        }
        case 'shock': {
          if (Math.random() < 6 * dt) {
            v.statusTint.r += 0.2; v.statusTint.g += 0.15; v.statusTint.b += 0.3;
            A.burst(v.x, chest + (Math.random() - 0.3) * chestH, v.z, C2.multiplyScalar(2.6), 5, 4, SPARK, { up: 0.2 });
          }
          break;
        }
        case 'regen':
        case 'poison':
        case 'enrage':
        case 'bleed': {
          const rate = sl.vfx === 'bleed' ? 5 : 7;
          const n = countFor(rate * pScale, dt);
          C2.multiplyScalar(sl.vfx === 'bleed' ? 1 : 1.8);
          for (let i = 0; i < n; i++) {
            const x = v.x + (Math.random() - 0.5) * 0.7 * v.scale;
            const z = v.z + (Math.random() - 0.5) * 0.7 * v.scale;
            if (sl.vfx === 'bleed') N.emit(x, chest, z, 0, 0, 0, C2, SHARD, 0.8, 0.5);
            else A.emit(x, v.gy + chestH * 0.4 + Math.random() * chestH, z, 0, 0.9, 0, C2, MOTE, 1, 0.8);
          }
          if (sl.vfx === 'enrage') v.statusTint.r += 0.12 + 0.1 * Math.sin(v.animT * 8);
          if (sl.vfx === 'poison') v.statusTint.g += 0.06;
          break;
        }
        case 'ward':
          ward = true;
          break;
        case 'shield':
          // drawn by the absorb shell below, from the entity's shield pool
          break;
        case 'stun':
          stun = true;
          break;
        case 'mark':
          if (!sl.primer) this.d.glyphs.add(v.x, top + 0.75, v.z, 0.4, GLYPH.mark, C1.setHex(hex).multiplyScalar(1.6), 1);
          break;
        default:
          break;
      }
    }
    if (stun) {
      for (let k = 0; k < 3; k++) {
        const ang = v.animT * 4 + (k * Math.PI * 2) / 3;
        const r = 0.35 * Math.max(1, v.scale * 0.7);
        this.d.glyphs.add(v.x + Math.cos(ang) * r, top + 0.2 + Math.sin(ang * 2) * 0.04, v.z + Math.sin(ang) * r, 0.2, GLYPH.star, C1.setHex(0xfff07a).multiplyScalar(1.5), 1, ang);
      }
    }
    if (e.shield > 0 || ward) {
      const m = this.shells.next();
      if (m) {
        // a thin tinted shell hugging the body: rim-lit, never a filled disc, so the wearer keeps its colours
        const u = m.material.uniforms;
        const r = Math.max(0.6, e.radius * 1.25 + 0.3);
        const ry = Math.max(r * 1.15, topH * 0.55);
        m.position.set(v.x, v.gy + topH * 0.5, v.z);
        m.scale.set(r, ry, r);
        (u.uColor.value as THREE.Color).setHex(ward ? AURA_COLOR.ward : SHIELD_COLOR).multiplyScalar(0.45);
        u.uAlpha.value = (0.4 + 0.08 * Math.sin(v.animT * 4)) * v.cameraFade;
        u.uPower.value = 3.2;
        u.uHex.value = 1;
      }
    }
  }

  private countPrimers(e: ReplicatedEntity): number {
    let n = 0;
    for (const st of e.statuses) if (this.d.looks.status(st.id).primer) n++;
    return n;
  }

  private makeProjSlot(): ProjSlot {
    const group = new THREE.Group();
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const core = new THREE.Mesh(this.shapes.geo.bolt, glowMat);
    const haloMat = new THREE.SpriteMaterial({ map: this.haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const halo = new THREE.Sprite(haloMat);
    group.add(core, halo);
    group.visible = false;
    this.d.parent.add(group);
    return { group, core, glowMat, halo, haloMat, id: -1, seen: 0, preset: 'bolt', size: 0.3, prevX: 0, prevZ: 0, currX: 0, currZ: 0, emitX: 0, emitZ: 0, startX: 0, startZ: 0, lobDist: 1, expireR: 1.5, spin: 0, hostile: false };
  }

  private releaseProj(s: ProjSlot): void {
    s.group.visible = false;
    s.id = -1;
    this.projFree.push(s);
  }

  private updateProjectiles(world: WorldView, steps: number, alpha: number, simDt: number): void {
    const A = this.d.add;
    for (const p of world.projectiles) {
      if (!Number.isFinite(p.pos.x + p.pos.z)) continue;
      let s = this.proj.get(p.id);
      if (!s) {
        const free = this.projFree.pop();
        if (!free) continue;
        s = free;
        s.id = p.id;
        const vis = p.def.visual;
        const preset: ProjectilePreset = vis && (PROJECTILE_PRESETS as readonly string[]).includes(vis) ? (vis as ProjectilePreset)
          : p.def.lob ? 'bomb' : p.school === 'physical' ? 'arrow' : p.school === 'frost' ? 'shard' : p.school === 'shadow' || p.school === 'arcane' || p.school === 'nature' ? 'orb' : 'bolt';
        s.preset = preset;
        s.core.geometry = this.shapes.geo[preset];
        s.core.material = this.shapes.solid[preset] ? this.solidMat : s.glowMat;
        s.size = Math.max(0.16, Math.min(1.2, p.radius));
        const thrown = preset === 'arrow' || preset === 'axe' || preset === 'bomb' || preset === 'hammer' || preset === 'dagger' || preset === 'hunt_arrow';
        const sc = preset === 'wave' ? Math.max(0.8, p.radius * 1.2) : preset === 'barbed_arrow' ? 1.05 : thrown ? 1.3 : s.size * 0.8;
        s.core.scale.setScalar(sc);
        // hostile missiles carry more energy than friendly ones so the dodge read always wins
        const hostileP = p.team === 'hostile';
        // the later classes' missiles wear their ability's colour (starlight, cinder, candle, gilt), not the school's
        const hex = CLASS_PROJECTILES.has(preset) && p.abilityId ? this.d.looks.ability(p.abilityId).color : SCHOOL_COLOR[p.school];
        s.glowMat.color.setHex(hex).multiplyScalar(hostileP ? 2.0 : 1.4);
        s.haloMat.color.setHex(hex).multiplyScalar(preset === 'arrow' || preset === 'axe' || preset === 'dagger' || preset === 'hunt_arrow' ? 0.5 : preset === 'hammer' || preset === 'barbed_arrow' ? 0.6 : hostileP ? 1.0 : 0.35);
        const hs = (preset === 'orb' || preset === 'brimstone' ? 2.2 : preset === 'bomb' ? 0.9 : preset === 'hammer' ? 1.2 : 1.6) * s.size * (hostileP ? 1.6 : 1.2);
        s.halo.scale.set(hs, hs, 1);
        s.prevX = s.currX = s.emitX = s.startX = p.pos.x;
        s.prevZ = s.currZ = s.emitZ = s.startZ = p.pos.z;
        s.lobDist = p.lobTarget ? Math.max(1, Math.hypot(p.lobTarget.x - p.pos.x, p.lobTarget.z - p.pos.z)) : 1;
        s.expireR = this.expireRadiusOf(p.def.onExpire);
        s.hostile = p.team === 'hostile';
        s.spin = 0;
        s.group.visible = true;
        this.proj.set(p.id, s);
      } else if (steps > 0) {
        s.prevX = steps === 1 ? s.currX : p.pos.x - p.vel.x / 60;
        s.prevZ = steps === 1 ? s.currZ : p.pos.z - p.vel.z / 60;
        s.currX = p.pos.x;
        s.currZ = p.pos.z;
      }
      s.seen = this.frame;
      const x = s.prevX + (s.currX - s.prevX) * alpha;
      const z = s.prevZ + (s.currZ - s.prevZ) * alpha;
      // flight height is relative to the floor under the missile; a lob arcs from the thrower's floor to the target's
      let y = this.ground(x, z) + 1.1;
      if (p.def.lob || p.lobTarget) {
        const k = clamp01(p.progress);
        const h = Math.min(4.5, Math.max(1.2, s.lobDist * 0.3));
        const g0 = this.ground(s.startX, s.startZ);
        const g1 = p.lobTarget ? this.ground(p.lobTarget.x, p.lobTarget.z) : g0;
        y = (g0 + 1.1) * (1 - k) + (g1 + 0.25) * k + 4 * h * k * (1 - k);
        if (p.lobTarget) {
          const r = s.expireR;
          this.d.decals.next()?.look(s.hostile ? DS.teleHostile : DS.teleFriendly, C1.setHex(s.hostile ? DANGER_FILL : FRIENDLY_TEAL), C2.setHex(s.hostile ? DANGER_RIM : 0xffffff), k, 1, { layer: 3 }).shape(DK.circle, p.lobTarget.x, p.lobTarget.z, 0, r);
        }
      }
      s.group.position.set(x, y, z);
      const yaw = Math.hypot(p.vel.x, p.vel.z) > 1e-3 ? Math.atan2(p.vel.x, p.vel.z) : p.yaw;
      s.group.rotation.set(0, finiteOr(yaw, 0), 0);
      s.spin += simDt * (s.preset === 'axe' ? 18 : s.preset === 'shard' || s.preset === 'frost_shard' ? 9 : s.preset === 'bomb' ? 5
        : s.preset === 'hammer' ? 15 : s.preset === 'dagger' ? 22 : s.preset === 'arcane_bolt' ? 6 : s.preset === 'gale_spark' ? 14 : s.preset === 'brimstone' ? 3 : 0);
      if (s.preset === 'axe' || s.preset === 'bomb' || s.preset === 'hammer' || s.preset === 'dagger') s.core.rotation.set(s.spin, 0, 0);
      else s.core.rotation.set(0, 0, s.spin);
      // missiles passing right in front of the lens fade out instead of flashing the whole frame
      const cam = this.d.camera.finalPos;
      const nearF = clamp01((Math.hypot(x - cam.x, y - cam.y, z - cam.z) - 1.2) / 3);
      s.haloMat.opacity = (s.preset === 'bomb' ? 0.5 + 0.5 * Math.sin(s.spin * 4) : 1) * nearF;
      s.core.visible = nearF > 0.25;
      // a holy bolt carries a turning sun so it reads as light, not as another orb
      if (s.preset === 'holy_bolt' && nearF > 0.05) this.d.glyphs.add(x, y, z, 0.55 + s.size * 0.6, GLYPH.sun, C3.copy(s.glowMat.color).multiplyScalar(0.8), 0.85 * nearF, s.spin + this.frame * 0.06);
      // trail sampled by distance, not by frame
      const dd = Math.hypot(x - s.emitX, z - s.emitZ);
      if (dd > 0.2) {
        const n = Math.min(6, Math.floor(dd / 0.2));
        C1.copy(s.glowMat.color).multiplyScalar(s.preset === 'arrow' ? 0.25 : 0.7);
        for (let i = 0; i < n; i++) {
          const f = (i + 1) / n;
          const ex = s.emitX + (x - s.emitX) * f;
          const ez = s.emitZ + (z - s.emitZ) * f;
          if (this.cfx.trail(s.preset, ex, y, ez, s.glowMat.color, s.size)) continue;
          if (s.preset === 'bomb') this.d.norm.emit(ex, y, ez, 0, 0.4, 0, C2.setHex(0x3a3430), DUST, 0.5, 0.4);
          else A.emit(ex, y + (Math.random() - 0.5) * 0.08, ez, 0, 0, 0, C1, MOTE, 0.35, s.size * 2.2);
        }
        s.emitX = x;
        s.emitZ = z;
      }
    }
    for (const [id, s] of this.proj) {
      if (s.seen !== this.frame) {
        this.proj.delete(id);
        this.releaseProj(s);
      }
    }
  }

  private expireRadiusOf(list: ReadonlyArray<{ type: string }> | undefined): number {
    if (!list) return 1.5;
    const cached = this.expireRadius.get(list);
    if (cached !== undefined) return cached;
    let r = 1.5;
    for (const e of list as ReadonlyArray<import('../core/types').EffectDef>) {
      if ((e.type === 'damage' || e.type === 'heal') && e.shape.kind === 'circle') { r = e.shape.radius; break; }
      if ((e.type === 'damage' || e.type === 'heal') && e.shape.kind === 'ring') { r = e.shape.outer; break; }
      if (e.type === 'zone' && e.shape.kind === 'circle') { r = e.shape.radius; break; }
    }
    this.expireRadius.set(list, r);
    return r;
  }

  private updateTimed(dt: number): void {
    const D = this.d.decals;
    const world = this.world;
    for (const t of this.timed) {
      if (!t.alive) continue;
      t.t += dt;
      if (t.t >= t.life) {
        t.alive = false;
        continue;
      }
      if (t.t < 0) continue;
      const k = t.t / t.life;
      switch (t.kind) {
        case K.BLADE_IMPACT: {
          const mesh = this.impacts.next();
          if (!mesh) break;
          mesh.position.set(t.x, t.y, t.z);
          const u = mesh.material.uniforms;
          u.uColor.value.copy(t.color);
          u.uAge.value = k;
          u.uSize.value = t.a;
          u.uOpacity.value = this.d.settings().reduceFlash ? 0.3 : 0.8;
          break;
        }
        case K.ARC: {
          const m = this.arcs.next();
          if (!m) break;
          const u = m.material.uniforms;
          const sweep = t.c;
          u.uHead.value = Math.min(1.25, (t.t / sweep) * 1.1);
          u.uFade.value = t.t < sweep ? 1 : 1 - (t.t - sweep) / (t.life - sweep);
          u.uHalf.value = t.b;
          u.uR1.value = t.a;
          u.uR0.value = t.a * 0.7;
          u.uFade.value *= t.sk > 0 ? t.sk : 1;
          (u.uColor.value as THREE.Color).copy(t.color);
          m.position.set(t.x, t.y, t.z);
          if (t.flag === 2) {
            m.rotation.set(0, t.yaw, Math.PI / 2, 'YXZ');
            m.scale.set(-1, 1, 1);
          } else {
            const roll = t.tilt !== 0 ? t.tilt : 0.32;
            m.rotation.set(0, t.yaw, t.flag === 1 ? roll : -roll, 'YXZ');
            m.scale.set(t.flag === 1 ? -1 : 1, 1, 1);
          }
          break;
        }
        case K.BEAM: {
          const m = this.beams.next();
          if (!m) break;
          const L = Math.hypot(t.x2 - t.x, t.y2 - t.y, t.z2 - t.z);
          if (L < 1e-3) break;
          const pinch = 1 - 0.94 * easeOutCubic(Math.max(0, (k - 0.4) / 0.6));
          m.position.set(t.x, t.y, t.z);
          m.lookAt(t.x2, t.y2, t.z2);
          m.scale.set(t.a * pinch, t.a * pinch, L);
          (m.material.uniforms.uColor.value as THREE.Color).copy(t.color);
          m.material.uniforms.uAlpha.value = 1 - k * k * k;
          break;
        }
        case K.SHELL: {
          const m = this.shells.next();
          if (!m) break;
          const r = t.flag ? t.a * (0.25 + 0.75 * easeOutCubic(k * 1.4)) : t.a;
          m.position.set(t.x, t.y, t.z);
          m.scale.setScalar(Math.max(0.01, r));
          const u = m.material.uniforms;
          (u.uColor.value as THREE.Color).copy(t.color);
          u.uAlpha.value = (1 - k) * 0.6;
          u.uPower.value = 2.4;
          u.uHex.value = 0;
          break;
        }
        case K.PILLAR: {
          const m = this.pillars.next();
          if (!m) break;
          m.position.set(t.x, t.y, t.z);
          const w = t.a * (1 - 0.5 * k);
          m.scale.set(w, t.b * (0.6 + 0.4 * easeOutCubic(k * 3)), w);
          (m.material.uniforms.uColor.value as THREE.Color).copy(t.color);
          m.material.uniforms.uAlpha.value = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
          break;
        }
        case K.SHOCK: {
          const r = t.a * Math.pow(Math.max(k, 0.001), 0.55);
          const w = t.b * (1.4 - 0.85 * k);
          D.next()?.look(DS.shock, t.color, t.rim, k, (1 - k * k) * (0.4 + 0.6 * Math.min(1, t.c)), { additive: true, layer: 2 }).shape(DK.circle, t.x, t.z, 0, r, w);
          break;
        }
        case K.SHAPEFLASH:
          D.next()?.look(t.flag === 1 ? DS.teleFriendly : DS.teleHostile, t.color, t.rim, 1, (1 - k) * (t.flag === 1 ? 0.7 : 1), { layer: 3 }).shape(t.sk, t.x, t.z, t.yaw, t.a, t.b);
          break;
        case K.ZONEFADE:
          D.next()?.look(DS.zone, t.color, t.rim, 1, 1 - k, { pattern: t.flag, seed: t.c, layer: 1 }).shape(t.sk, t.x, t.z, t.yaw, t.a, t.b);
          break;
        case K.SIGIL:
          D.next()?.look(DS.sigil, t.color, t.rim, Math.min(1, k * 3), k < 0.7 ? 1 : (1 - k) / 0.3, { additive: true, layer: 1 }).shape(DK.circle, t.x, t.z, 0, t.a);
          break;
        case K.DISC:
          D.next()?.look(DS.disc, t.color, t.rim, 1, 1 - k, { additive: true, layer: 2 }).shape(DK.circle, t.x, t.z, 0, t.a);
          break;
        case K.GLYPH: {
          const v = t.follow >= 0 ? this.d.actors.get(t.follow) : undefined;
          const e = world && t.follow >= 0 ? world.getEntity(t.follow) : undefined;
          if (!v || !e || !e.alive) { t.alive = false; break; }
          const pop = 1 + Math.max(0, 0.25 - t.t) * 2.4;
          this.d.glyphs.add(v.x, v.topY() + 0.75 + t.t * 0.3, v.z, 0.5 * pop, t.flag, t.color, k < 0.7 ? 1 : (1 - k) / 0.3);
          break;
        }
        default:
          break;
      }
    }
  }

  begin(): void {
    this.cfx.begin();
    this.charges.begin();
    this.impacts.begin();
    this.arcs.begin();
    this.beams.begin();
    this.shells.begin();
    this.pillars.begin();
  }
  end(): void {
    this.cfx.end();
    this.charges.end();
    this.impacts.end();
    this.arcs.end();
    this.beams.end();
    this.shells.end();
    this.pillars.end();
  }

  /** make every pooled mesh visible once so all programs compile during warm-up */
  warm(): void {
    for (const pool of [this.arcs, this.beams, this.shells, this.pillars, this.charges, this.impacts]) {
      pool.begin();
      pool.next();
    }
    this.cfx.warm();
    const s = this.projFree[this.projFree.length - 1];
    if (s) s.group.visible = true;
  }
  unwarm(): void {
    this.end();
    for (const s of this.projFree) s.group.visible = false;
  }

  dispose(): void {
    this.cfx.dispose();
    this.charges.dispose();
    this.impacts.dispose();
    this.arcs.dispose();
    this.beams.dispose();
    this.shells.dispose();
    this.pillars.dispose();
    for (const s of [...this.projFree, ...this.proj.values()]) {
      s.group.removeFromParent();
      s.glowMat.dispose();
      s.haloMat.dispose();
    }
    this.proj.clear();
    this.projFree.length = 0;
    this.shapes.dispose();
    this.solidMat.dispose();
    this.haloTex.dispose();
  }
}
