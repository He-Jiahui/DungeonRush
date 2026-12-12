import {AxisEffects} from './vfx/axisEffects';
import {projectileFlightY} from './vfx/flightWake';
import { kickWindow, pressureHit } from '../core/castResponse';
import { fixationTarget } from '../core/fixation';
import {signStrip} from '../mechanics/signs';
import {atlasSigns} from '../ui/glyphs/mech';
import {pattern,severityOf,bandOf} from '../mechanics/library';
import { t as tr } from '../i18n';
import * as THREE from 'three';
import type { ReplicatedEntity, Team, WorldView, ResolvedShape, School, Settings, SimEvent, Vec2, Zone } from '../core/types';
import { TUNING } from '../core/tuning';
import { isHighlight } from '../game/impact';
import { feedbackFor } from '../timeline/axis';
import type { ActorManager, ActorView } from './actors';
import type { CameraRig } from './camera';
import { DK, DS, type DecalPool } from './decals';
import type { DungeonView } from './dungeon';
import { PROJECTILE_PRESETS, ProjectileShapes, arcPool, beamPool, pillarPool, shellPool, type MeshPool, type ProjectilePreset } from './fxpools';
import type { GlyphLayer } from './billboards';
import type { LookCache } from './looks';
import { TEXT_STYLES, type FloatingText, type TextStyle } from './numbers';
import {
  AURA_COLOR, INSTRUCT_COLOR, DANGER_FILL, DANGER_RIM, FRIENDLY_GOLD, FRIENDLY_TEAL, GLYPH, HEAL_COLOR, INTERRUPT_COLOR, PRIMER_COLOR,
  PRIMER_GLYPH, ROLE_COLOR, SCHOOL_COLOR, SHIELD_COLOR, zoneLook, type ZoneLook,
} from './palette';
import { DUST, EMBER, GLOW, MOTE, SHARD, SPARK, type ParticleSystem } from './particles';
import type { QuarksLayer } from './quarksLayer';
import type { ScreenOverlay } from './screen';
import type { GroundFn } from './ground';
import { clamp01, easeOutCubic, finiteOr, hashStr, makeRadialTexture, mixHex } from './util';
import { chargePool, impactPool } from './vfx/vendor/combat';
import { ClassFx } from './classFx';
import { isClassCast, isClassStatusVfx, type CoreCast, type ProjectilePreset as AnyPreset } from './presets';
import {WaveOrder} from './waveOrder';
import {waveContact} from '../core/waveContact';
import {ClarityGovernor} from './clarity';
import {SignatureLayer,playerSignature,signatureTint,lifeFor,type Stamp} from './signatureLayer';
import type {VfxSignature} from '../data/sigForms';
import {anySlotAction,passiveBrace,detonationReady,clarityOf,hostileMark,verbTile,type VerbMark} from './cues';
import {pointInShape} from '../core/math';
import { getAbility,hasAbility,getStatus, hasStatusDef } from '../core/registry';
import { ReferenceCasts } from './vfx/referenceCasts';
import { ContactLayer, contactCue } from './vfx/contactLayer';
import { ImpactFragments } from './vfx/impactFragments';
import { ReferenceTimeline } from './vfx/referenceTimeline';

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
interface ZoneState { seen: number; armT: number; acc: number; sk: number; a: number; b: number; x: number; z: number; yaw: number; look: ZoneLook; hostile: boolean; heal: boolean; seed: number }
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

const CONTACT_PARTICLES = { fire: EMBER, frost: SHARD, shadow: MOTE, nature: MOTE,
  holy: GLOW, storm: SPARK, spark: SPARK, burst: DUST, heal: MOTE };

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
  renderer?: THREE.WebGLRenderer;
  native?: import('./webgpu/frame').NativeFrame;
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
  private readonly solidMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.5,
    metalness: 0.4,
    flatShading: true,
  });
  private readonly haloTex = makeRadialTexture(64, 1.8);
  private readonly primerStyles = new Map<string, TextStyle>();
  private readonly expireRadius = new WeakMap<object, number>();
  private readonly waves = new WaveOrder();
  readonly clarity = new ClarityGovernor();
  readonly signatures: SignatureLayer;
  private readonly referenceCasts: ReferenceCasts;
  private readonly contacts: ContactLayer;
  private readonly fragments:ImpactFragments;
  private readonly axisEffects:AxisEffects;
  private readonly nativeTimeline:ReferenceTimeline;
  private readonly releasedCasts=new Map<number,number>();
  private readonly pulseRecipients=new Map<number,{index:number;targets:Set<number>}>();
  private pulseTick=-1;
  private focus = { x: 0, z: 0 };
  private hits = new Map<string, number>();
  private hitTick = -1;
  private hops = new Map<string, Vec2>();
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
  private readonly stealthCache = new Map<string, boolean>();

  constructor(readonly d: FxDeps) {
    this.contacts=new ContactLayer(d.parent);
    this.fragments=new ImpactFragments(d.parent,(x,z)=>this.ground(x,z));
    this.referenceCasts = new ReferenceCasts(d.parent, (x,z) => this.ground(x,z), this.clarity,d.camera.camera);
    this.axisEffects=new AxisEffects(d,this.referenceCasts,(x,z)=>this.ground(x,z),this.clarity);
    this.nativeTimeline=new ReferenceTimeline(d.parent,(x,z)=>this.ground(x,z),this.axisEffects.surfaces);
    this.signatures = new SignatureLayer(d.parent, d.time, d.decals.maskUniforms);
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
  slash(
    x: number,
    y: number,
    z: number,
    yaw: number,
    radius: number,
    half: number,
    sweep: number,
    mirror: boolean,
    tilt: number,
    color: THREE.Color,
    strength: number,
  ): void {
    sweep *= .6;
    const t = this.spawn(K.ARC, sweep + .07);
    t.x = x;
    t.y = y;
    t.z = z;
    t.yaw = yaw;
    t.a = radius * .78;
    t.b = half;
    t.c = sweep;
    t.flag = mirror ? 1 : 0;
    t.tilt = tilt;
    t.color.copy(color);
    t.sk = strength;
  }
  /** a straight energy line between two points */
  beamLine(
    x: number,
    y: number,
    z: number,
    x2: number,
    y2: number,
    z2: number,
    width: number,
    color: THREE.Color,
    life: number,
  ): void {
    const t = this.spawn(K.BEAM, Math.min(.15, life * .55));
    t.x = x;
    t.y = y;
    t.z = z;
    t.x2 = x2;
    t.y2 = y2;
    t.z2 = z2;
    t.a = width * .72;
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

  bind(world: WorldView | null, playerId: number, dungeon: DungeonView | null, ground?: GroundFn, preview = false) {
    this.ground = ground ?? (() => 0);
    // decals over uneven raised floor conform to it (layouts without elevation keep the flat quads)
    this.signatures.sceneId = world?.layout.theme.id ?? '';
    this.d.decals.layout = world?.layout ?? null;
    this.world = world;
    if(world)this.contacts.preload();
    this.playerId = playerId;
    this.dungeon = dungeon;
    if (world) {
      const player: string[] = [], companions: string[] = [];
      if (!preview) for (const member of world.party(true)) {
        (member.id === playerId ? player : companions).push(...Object.values(member.loadout));
      }
      return this.prewarmLoadout(player, companions);
    }
  }

  async prewarmLoadout(ids:readonly string[], companionIds:readonly string[] = []) {
    if (this.d.native && this.d.settings().quality==='high' && this.d.settings().fxDensity!=='essential')
      this.axisEffects.prepareEmitters(ids,this.world?.getEntity(this.playerId)?.pos);
    await Promise.all([this.fragments.setDetail(this.d.settings()),this.referenceCasts.prepareLoadout(ids,this.d.renderer,this.d.native,companionIds)]);
  }
  prewarmPreview(ids:readonly string[]) { return this.referenceCasts.preparePreview(ids); }
  clearPreviewWarmup() { this.referenceCasts.clearPreviewWarmup(); }
  get hasVisibleSourceSpells() { return this.referenceCasts.hasVisibleStages; }
  drawNativeSpells(frame: import('./webgpu/frame').NativeFrame,camera:THREE.PerspectiveCamera) {
    this.referenceCasts.drawNative(frame,camera);
  }

  rewindPreview(world: WorldView, playerId: number): void {
    this.world = world;
    this.playerId = playerId;
    this.reset(true);
  }
  reset(keepStages = false): void {
    this.alertBudget = 6;
    this.axisEffects.reset();
    this.referenceCasts.reset(keepStages);
    this.contacts.reset();
    this.fragments.reset();
    this.nativeTimeline.reset();
    this.releasedCasts.clear();
    this.pulseRecipients.clear();
    for (const t of this.timed) t.alive = false;
    this.delayed.clear();
    this.braceTick.clear();
    this.waves.clear();
    this.signatures.clear();
    this.hits.clear();
    this.hops.clear();
    this.clarity.begin(Infinity);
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
      if (!t.alive) {
        slot = t;
        break;
      }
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
    const t = this.spawn(K.SHOCK, Math.min(.15, life * .42));
    t.x = x;
    t.z = z;
    t.a = Math.max(0.3, radius * .65);
    t.b = width * (0.6 + 0.4 * strength);
    t.t = -delay * .35;
    t.color.setHex(hex).multiplyScalar(1.1 * strength);
    t.rim.copy(t.color);
    t.c = strength;
  }

  pillar(x: number, z: number, radius: number, height: number, hex: number, life: number): void {
    const t = this.spawn(K.PILLAR, Math.min(.15, life * .45));
    t.x = x;
    t.z = z;
    t.a = radius * .70;
    t.b = height * .62;
    t.y = this.ground(x, z);
    t.color.setHex(hex);
  }

  shell(x: number, y: number, z: number, radius: number, hex: number, life: number, grow = true, strength = 1): void {
    const t = this.spawn(K.SHELL, Math.min(.15, life * .45));
    t.x = x;
    t.y = y;
    t.z = z;
    t.a = radius * .68;
    t.flag = grow ? 1 : 0;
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
    this.d.numbers.spawn(s, x, y, z, style, 0.9, 0, 1, 1, 0, id);
  }

  private primerStyle(primer: string): TextStyle {
    let s = this.primerStyles.get(primer);
    if (!s) {
      s = { color: '#' + C1.setHex(PRIMER_COLOR[primer] ?? 0xffffff).getHexString(), size: 1.3, stroke: '#140018' };
      this.primerStyles.set(primer, s);
    }
    return s;
  }

  // ───────────────────────── events ─────────────────────────

  handle(ev: SimEvent): void {
    const world = this.world;
    if (!world) return;
    this.axisEffects.handle(ev,world);
    this.referenceCasts.handle(ev, world, this.playerId, this.d.settings());
    if(ev.castId!==undefined && ev.pulseIndex!==undefined) {
      const tick=ev.simTick??world.tick;
      if(tick!==this.pulseTick){
        this.pulseRecipients.clear();
        this.pulseTick=tick;
      }
      const id=ev.type==='damage' && (ev.amount>0 || ev.absorbed>0) ? ev.targetId :
        ev.type==='heal' && ev.amount>0 ? ev.targetId : ev.type==='statusApplied' ? ev.id : undefined;
      if(id!==undefined){
        let beat=this.pulseRecipients.get(ev.castId);
        if(beat?.index!==ev.pulseIndex){
          beat={index:ev.pulseIndex,targets:new Set()};this.pulseRecipients.set(ev.castId,beat);
        }
        const actor=this.d.actors.get(id);
        if(actor && !beat.targets.has(id)){
          beat.targets.add(id);
          const tint=ev.type==='damage'?SCHOOL_COLOR[ev.school]:ev.type==='heal'?HEAL_COLOR:FRIENDLY_TEAL;
          this.shell(actor.x,actor.chestY(),actor.z,.77*actor.scale,tint,.23,true,this.d.settings().reduceFlash?.26:.74);
        }
      }
    }
    const A = this.d.add;
    const N = this.d.norm;
    A.priority = 6;
    if ((ev.type === 'zoneSpawn' || ev.type === 'zoneEnd') && ev.field?.kind === 'boundary') {
      const {pos,radius,school}=ev.field;
      const player=world.getEntity(this.playerId);
      const yaw=player ? Math.atan2(player.pos.x-pos.x,player.pos.z-pos.z) : 0;
      const color=C2.setHex(SCHOOL_COLOR[school]).multiplyScalar(this.d.settings().reduceFlash ? .36 : .85);
      for(const offset of [-.16,0,.16]){
        const x=pos.x+radius*Math.sin(yaw+offset), z=pos.z+radius*Math.cos(yaw+offset), y=this.ground(x,z);
        this.beamLine(x,y+.06,z,x,y+(ev.type === 'zoneEnd' ? .32 : .84),z,.055,color,.38);
      }
    }
    switch (ev.type) {
      case 'presentationCue':
        if (ev.cue.type === 'hitPause' && ev.id === this.playerId && !this.d.settings().reduceMotion)
          this.d.actors.get(ev.id)?.contact.pause(ev.cue.duration);
        break;
      case 'damage': {
        if(ev.abilityId==='st.ash.warden' && ev.srcId!=null)this.cfx.wardenStrike(ev.srcId);
        const tv = this.d.actors.get(ev.targetId);
        const target = world.getEntity(ev.targetId);
        const src = ev.srcId !== null ? world.getEntity(ev.srcId) : undefined;
        const p = this.chest(ev.targetId, ev.pos, V1);
        const heavy = ev.feel === 'large' || ev.feel === 'medium';
        const repeating=ev.dot || ev.pulseIndex!==undefined;
        const highlight=isHighlight(ev,this.playerId);
        const feedback = ev.srcId === this.playerId && ev.amount > 0 && ev.primary !== false ? feedbackFor(ev) : undefined;
        if (!repeating && ev.amount > 0 && ev.primary !== false &&
            (ev.srcId === this.playerId || ev.targetId === this.playerId) && !this.d.settings().reduceMotion) {
          tv?.contact.hit(ev, this.playerId, highlight, feedback?.holdMs);
          // A late projectile must not freeze the shooter's next action or a remote party member.
          if (src && (src.id === this.playerId || src.team !== 'party') &&
              (!src.action || (src.action.castId === ev.castId && src.action.abilityId === ev.abilityId)))
            this.d.actors.get(src.id)?.contact.hit(ev, this.playerId, highlight, feedback?.holdMs);
        }
        if (tv && ev.amount > 0) {
          tv.onHit(
            src ? src.pos : null,
            ev,
            !!target && (target.knockbackImmune || target.tier === 'boss' || target.tier === 'miniboss'),
            this.d.settings(),
          );
        }
        const sig = playerSignature(ev.abilityId),
          own = ev.srcId === this.playerId;
        const tick=ev.simTick??world.tick;
        if (this.hitTick !== tick) {
          this.hitTick = tick;
          this.hits.clear();
        }
        const key = ev.castId ?? (ev.srcId + ':' + ev.abilityId),
          nth = (this.hits.get(String(key)) ?? 0) + 1;
        this.hits.set(String(key), nth);
        // The first confirmed contact gets the directional spray. Later targets
        // in a cleave still flinch without covering the ground warning in sparks.
        if (ev.amount > 0 || ev.absorbed > 0) {
          const look = ev.abilityId ? this.d.looks.ability(ev.abilityId) : undefined;
          const primary = !repeating && (ev.primary ?? nth === 1);
          const yaw = ev.incomingYaw ?? src?.yaw ?? 0;
          const dx = Math.sin(yaw), dz = Math.cos(yaw);
          const radius = (target?.radius ?? .5) * .75;
          const x = ev.contact?.x ?? ev.pos.x - dx*radius, z = ev.contact?.z ?? ev.pos.z - dz*radius;
          const dist = this.distToPlayer(x,z);
          const strength = this.d.settings().reduceFlash ? .32 : primary ? .82 : .45;
          const impact = look?.impact ?? ev.school;
          const tint = C2.setHex(look?.color ?? SCHOOL_COLOR[ev.school]).multiplyScalar(strength);
          if (ev.amount > 0 && impact !== 'none') {
            const timeline=look?.timeline;
            const stone=timeline?.form==='crush' && ev.school==='physical';
            const shot=timeline?.form==='projectile';
            const cue=shot && (impact==='spark'||impact==='burst') ? contactCue(ev.school)??'launch'
              :stone?'burst':contactCue(impact) ?? 'spark';
            const visible=own || ev.targetId===this.playerId || (primary && dist<20);
            if(visible && !repeating){
              const size=primary?(timeline?.size??1.7):.88, life=timeline?.life??.24;
              const gain=strength*(this.clarity.overlap(ev.pos)<2?.56:1)*1.18;
              const floor=this.ground(x,z);
              this.contacts.spawn(cue,x,stone?floor+.47:p.y,z,size,life,gain,own?2:1);
              if(primary && timeline){
                this.nativeTimeline.contact(x,p.y,z,ev.school,look?.color??SCHOOL_COLOR[ev.school],look,gain,yaw,ev.castId??ev.targetId);
                if (ev.school === 'physical' && (timeline.form === 'chain' || timeline.form === 'thrust')) {
                  const edge = this.spawn(K.BLADE_IMPACT, .17);
                  edge.x = x;
                  edge.y = p.y;
                  edge.z = z;
                  edge.a = size * .65;
                  edge.color.copy(tint);
                }
                const count=this.d.settings().quality==='low'?Math.min(5,timeline.fragments):timeline.fragments;
                this.fragments.burst(x,stone?floor+.22:p.y,z,yaw,stone,
                  stone?C3.setHex(world.layout.theme.floor).lerp(WHITE,.18).getHex():(look?.color??SCHOOL_COLOR[ev.school]),count,ev.castId??ev.targetId);
                if(stone){
                  this.shock(x,z,size*.68,0xe6aa64,.42,.19,0,gain);
                  this.shock(x,z,size*.83,0xab764c,.50,.13,.075,gain*.72);
                  N.burst(x,floor+.15,z,C1.setHex(0xb19373),count,3.6,DUST,{up:.24,flat:true,radius:.45});
                } else if(shot){
                  this.beamLine(x-dx*.7,p.y,z-dz*.7,x+dx*.75,p.y+.08,z+dz*.75,.115,tint,.17);
                  this.contacts.spawn(cue,x+dx*.33,p.y+.12,z+dz*.33,size*.69,life*.92,gain*.68,1,.09);
                }
              }
            }
            const spec = CONTACT_PARTICLES[impact as keyof typeof CONTACT_PARTICLES] ?? SPARK;
            A.priority = own || ev.targetId === this.playerId ? 3 : 6;
            const count = primary && dist < 22 && this.d.settings().quality !== 'low' ? heavy ? 8 : 5 : 2;
            A.burst(x,p.y,z,tint,count,heavy ? 3.6 : 2.3,spec,{ up:.45, dx, dz, bias:.65 });
            if (primary && dist < 22) {
              if (impact === 'burst' || look?.clip === 'shield_bash' || look?.clip === 'slam')
                this.shock(x,z,heavy ? 1.25 : .75,tint.getHex(),.24,.09,0,strength);
              else if (impact === 'spark' && look?.clip.startsWith('swing'))
                this.slash(x,p.y,z,yaw,.64,.9,.08,look.clip === 'swing_l',.55,tint,strength);
              else if (impact === 'shadow' || impact === 'holy') this.shell(x,p.y,z,.42,tint.getHex(),.22,impact === 'holy');
            }
          }
          if (highlight) this.d.camera.addHighlight(ev.killed,dist,yaw,feedback?.shake);
          else if (own && primary && ev.amount > 0)
            this.d.camera.addImpact(ev.feel, dist, (ev.feel === 'large' ? 1 : ev.crit ? .9 : .65) * (feedback?.shake ?? 1), yaw);
          if (!ev.amount && ev.absorbed > 0 && !repeating && (own || ev.targetId === this.playerId))
            this.text(tr('hud.float.absorbed'), ev.targetId, ev.pos, TEXT_STYLES.absorb, .2);
        }
        if (sig && src && sig.form === 'chain' && ev.abilityId && !this.d.looks.ability(ev.abilityId).explicitLinks) {
          const id = src.id + ':' + ev.abilityId;
          const start = this.hops.get(id) ?? src.pos;
          const v = this.stamp(
            sig,
            src,
            ev.abilityId,
            ev.pos,
            Math.atan2(ev.pos.x - start.x, ev.pos.z - start.z),
            ev.targetId,
          );
          v.x = start.x;
          v.z = start.z;
          v.y = this.ground(v.x, v.z) + 0.65;
          v.width = 0.16;
          v.reach = Math.hypot(ev.pos.x - v.x, ev.pos.z - v.z);
          v.life = 0.12;
          this.signatures.spawn(v);
          this.hops.set(id, { ...ev.pos });
        }
        if (target && ev.targetId === this.playerId && ev.amount > 0) {
          const frac = ev.amount / Math.max(1, target.stats.maxHp);
          if (!repeating){
            this.d.camera.addTrauma(TUNING.feel.traumaPlayerHurt * Math.min(1, Math.max(0.35, frac / 0.12)), ev.incomingYaw);
            this.d.overlay.hurt(Math.min(0.6, 0.18 + frac * 3));
          }
        }
        if (target) this.number(ev, target);
        break;
      }
      case 'heal': {
        const target = world.getEntity(ev.targetId);
        if (ev.amount <= 0) break;
        const p = this.chest(ev.targetId,ev.pos,V1);
        const look = ev.abilityId ? this.d.looks.ability(ev.abilityId) : undefined;
        const color = look?.impact === 'heal' || look?.heal ? look.color : HEAL_COLOR;
        const healGain=this.d.settings().reduceFlash?.31:.95;
        if(!ev.hot)this.nativeTimeline.support(p.x,p.y,p.z,color,.89,healGain);
        this.contacts.spawn('heal',p.x,p.y,p.z,ev.hot?.82:2.45,.46,healGain,2);
        if(!ev.hot)this.contacts.spawn('holy',p.x,p.y+.35,p.z,1.55,.43,healGain*.7,2,.11);
        this.shell(p.x,p.y,p.z,ev.hot ? .32 : .64,color,.34,true,this.d.settings().reduceFlash ? .26 : .62);
        if (target) this.number(ev, target);
        break;
      }
      case 'shieldChange': {
        const p = this.chest(ev.targetId,ev.pos,V1);
        const radius = (world.getEntity(ev.targetId)?.radius ?? .5) + .25;
        const light = this.d.settings().reduceFlash ? .28 : .72;
        if(ev.phase==='gain'||ev.phase==='break')this.nativeTimeline.support(p.x,p.y,p.z,SHIELD_COLOR,radius,light,ev.phase==='break');
        if (ev.phase === 'absorb') {
          const yaw = ev.incomingYaw ?? 0;
          const x=p.x-Math.sin(yaw)*radius, z=p.z-Math.cos(yaw)*radius;
          this.contacts.spawn('shield',x,p.y,z,1.45,.28,light,2);
          this.nativeTimeline.support(x,p.y,z,SHIELD_COLOR,.58,light,true);
          this.shell(x,p.y,z,.62,SHIELD_COLOR,.3,true,light);
        } else if (ev.phase === 'break') {
          this.contacts.spawn('frost',p.x,p.y,p.z,2.25,.32,light,2);
          this.fragments.burst(p.x,p.y,p.z,0,false,SHIELD_COLOR,8,ev.targetId);
          A.burst(p.x,p.y,p.z,C1.setHex(SHIELD_COLOR).multiplyScalar(light),8,3.1,SHARD,{radius,up:.18});
        } else if(ev.phase==='gain') {
          this.contacts.spawn('shield',p.x,p.y,p.z,2.2,.44,light,2);
          this.shell(p.x,p.y,p.z,radius,SHIELD_COLOR,.32,true,light);
        } else {
          const stripped=ev.phase==='dispel';
          const shell=this.spawn(K.SHELL,stripped?.26:.46);
          shell.x=p.x; shell.y=p.y; shell.z=p.z;
          shell.a=radius*1.32; shell.flag=stripped?2:0;
          shell.color.setHex(stripped?0xabb9ff:SHIELD_COLOR).multiplyScalar(light);
          if(stripped){
            this.nativeTimeline.support(p.x,p.y,p.z,SHIELD_COLOR,radius,light,true);
            this.contacts.spawn('cleanse',p.x,p.y,p.z,1.65,.28,light,2);
          }
        }
        break;
      }
      case 'zoneDischarged': {
        const {x,z}=ev.pos, y=this.ground(x,z), powered=ev.consumed!==null;
        const gain=this.d.settings().reduceFlash?.28:.85;
        this.nativeTimeline.discharge(x,z,ev.radius,powered,gain);
        const color=this.d.settings().reduceFlash?0x5b81aa:0x9edfff;
        this.cfx.bolt(x+.42,y+(powered?5.5:3.2),z-.3,x,y+.13,z,powered?.23:.13,color,.23,1.2,powered?2:0);
        break;
      }
      case 'distraction': {
        const {x,z}=ev.pos,y=this.ground(x,z),gain=this.d.settings().reduceFlash?.28:.78;
        this.nativeTimeline.coin(x,z,gain);
        for(const target of ev.targets){
          const p=this.chest(target.id,target.pos,V1);
          this.beamLine(x,y+.16,z,p.x,p.y,p.z,.09,C1.setHex(0xf2b455).multiplyScalar(gain),.21);
          if(target.slowed)this.contacts.spawn('pulse',p.x,p.y,p.z,.95,.23,gain,1);
        }
        break;
      }
      case 'weaponReturn': {
        const gain=this.d.settings().reduceFlash?.30:.88;
        const from=V1.set(ev.from.x,this.ground(ev.from.x,ev.from.z)+1,ev.from.z);
        const to=this.chest(ev.srcId,ev.to,V2);
        if(ev.phase==='launch')this.nativeTimeline.returnHammer(this.shapes.geo.hammer,this.solidMat,ev.srcId,from,to,ev.simTime??world.time,ev.duration,gain);
        else{
          this.nativeTimeline.support(to.x,to.y,to.z,0xffca64,.75,gain,true);
          this.beamLine(from.x,from.y,from.z,to.x,to.y,to.z,.12,C1.setHex(0xffcb67).multiplyScalar(gain),.15);
        }
        break;
      }
      case 'trapsReadied':
      case 'comboPrepared': {
        const p=this.chest(ev.srcId,ev.pos,V1),gain=this.d.settings().reduceFlash?.30:.75;
        this.nativeTimeline.support(p.x,p.y,p.z,ev.type==='trapsReadied'?0xecad63:0x82cffa,1.05,gain,true);
        break;
      }
      case 'trapQuickened': {
        this.nativeTimeline.landing(ev.pos.x,ev.pos.z,.94,'physical',0xffc464,this.d.settings().reduceFlash?.28:.8);
        break;
      }
      case 'healthPaid': {
        const from=this.chest(ev.srcId,ev.pos,V1),to=this.chest(ev.targetId,ev.targetPos,V2);
        const gain=this.d.settings().reduceFlash?.28:.82;
        this.nativeTimeline.support(from.x,from.y,from.z,0xd87357,.72,gain,true);
        this.beamLine(from.x,from.y,from.z,to.x,to.y,to.z,.17,C1.setHex(0xffc873).multiplyScalar(gain),.30);
        this.nativeTimeline.support(to.x,to.y,to.z,0xffcf79,1.25,gain);
        break;
      }
      case 'resourceRestored':
      case 'criticalRefund': {
        if(ev.srcId===this.playerId)this.text('+'+Math.round(ev.amount),ev.srcId,ev.pos,TEXT_STYLES.callout,.34);
        break;
      }
      case 'drainSettled': {
        const end=this.chest(ev.srcId,ev.pos,V2);
        const gain=this.d.settings().reduceFlash?.27:.80;
        for(const target of ev.targets){
          const start=this.chest(target.id,target.pos,V1);
          this.nativeTimeline.drain(ev.srcId,start.x,start.y,start.z,gain);
          this.beamLine(start.x,start.y,start.z,end.x,end.y,end.z,.13,C1.setHex(0xbc77e8).multiplyScalar(gain),.25);
        }
        if(ev.healed>0)this.nativeTimeline.support(end.x,end.y,end.z,0xc59ae7,.74,gain,true);
        break;
      }
      case 'statusProgress': {
        if(!hasStatusDef(ev.statusId) || getStatus(ev.statusId).surface!=='frozen')break;
        const actor=this.d.actors.get(ev.targetId);
        const y=this.ground(ev.pos.x,ev.pos.z)+(actor?.chestH()??1)*(ev.applied?1:ev.hits/ev.required);
        const radius=(world.getEntity(ev.targetId)?.radius??.5)+.25;
        const gain=this.d.settings().reduceFlash?.32:.88;
        this.nativeTimeline.freezing(ev.pos.x,y,ev.pos.z,radius,gain,ev.applied);
        if(ev.applied)A.burst(ev.pos.x,y,ev.pos.z,C1.setHex(SCHOOL_COLOR.frost).multiplyScalar(gain),8,2.3,SHARD,{up:.9,radius:radius*.7});
        break;
      }
      case 'statusSpread': {
        const school=hasStatusDef(ev.statusId)?getStatus(ev.statusId).dot?.school:undefined;
        const color=SCHOOL_COLOR[school??'arcane'];
        const gain=this.d.settings().reduceFlash?.28:.82;
        const a=this.chest(ev.fromId,ev.from,V1), b=this.chest(ev.targetId,ev.pos,V2);
        this.beamLine(a.x,a.y,a.z,b.x,b.y,b.z,.085,C1.setHex(color).multiplyScalar(gain),.25);
        this.nativeTimeline.contact(b.x,b.y,b.z,school??'arcane',color,undefined,gain,Math.atan2(b.x-a.x,b.z-a.z),ev.targetId);
        break;
      }
      case 'cleansed': {
        const p = this.chest(ev.targetId,ev.pos,V1);
        const state = this.d.looks.status(ev.statusId);
        const actor = this.d.actors.get(ev.targetId);
        if (actor && state.vfx === 'binding') p.y = actor.gy + .23*actor.scale;
        if (actor && state.vfx === 'mouthSeal') p.y = actor.topY() - .22*actor.scale;
        const color = AURA_COLOR[state.vfx ?? ''] ?? PRIMER_COLOR[state.primer ?? ''] ?? FRIENDLY_TEAL;
        this.nativeTimeline.support(p.x,p.y,p.z,color,.62,this.d.settings().reduceFlash?.32:.78,true);
        this.contacts.spawn('cleanse',p.x,p.y,p.z,1.15,.32,this.d.settings().reduceFlash?.28:.72,3);
        A.burst(p.x,p.y,p.z,C1.setHex(color).multiplyScalar(this.d.settings().reduceFlash ? .32 : .75),6,2.8,MOTE,{up:1.2,radius:.36});
        break;
      }
      case 'fixation': {
        const p=this.chest(ev.targetId,ev.pos,V1);
        const gain=this.d.settings().reduceFlash?.3:.82;
        if(ev.phase==='start')this.nativeTimeline.pulse(p.x,p.y,p.z,INSTRUCT_COLOR,gain);
        else this.nativeTimeline.interrupt(p.x,p.y,p.z,INSTRUCT_COLOR,gain*.7);
        break;
      }
      case 'groupChecked': {
        const success = ev.present >= ev.required;
        const color = success ? FRIENDLY_TEAL : DANGER_RIM;
        this.shock(ev.pos.x,ev.pos.z,ev.radius,color,.32,.12,0,this.d.settings().reduceFlash ? .3 : .75);
        this.d.numbers.spawn(`${ev.present}/${ev.required}`, ev.pos.x,this.ground(ev.pos.x,ev.pos.z)+1.4,ev.pos.z,
          success ? TEXT_STYLES.callout : TEXT_STYLES.warn,.75,0,1,1,0,ev.id);
        break;
      }
      case 'abilityPulse': {
        const look = this.d.looks.ability(ev.abilityId);
        const pulseGain=this.d.settings().reduceFlash?.32:.96;
        if (ev.zoneId !== undefined) {
          const {x,z}=ev.pos;
          const y=this.ground(x,z)+.35;
          const color=ev.damageSchool?SCHOOL_COLOR[ev.damageSchool]:look.color;
          if(ev.damageSchool)this.nativeTimeline.pulse(x,y,z,color,pulseGain*.65,ev.damageSchool);
          else this.nativeTimeline.support(x,y,z,color,1.35,pulseGain);
          if(ev.lane){
            const streak=this.spawn(K.ZONEFADE,.23);
            Object.assign(streak,{sk:DK.line,x,z,yaw:ev.lane.yaw,a:ev.lane.length,b:ev.lane.width*.32});
            streak.color.setHex(color).multiplyScalar(pulseGain*.72);
            streak.rim.setHex(color).lerp(WHITE,.38).multiplyScalar(pulseGain);
          }
          A.burst(x,y,z,C1.setHex(color).multiplyScalar(pulseGain),ev.damageSchool?3:8,1.6,MOTE,{up:1.5,radius:.55});
          break;
        }
        this.d.actors.get(ev.id)?.motion?.onPulse(ev.abilityId);
        const p = this.chest(ev.id,ev.pos,V1);
        this.nativeTimeline.pulse(p.x,p.y,p.z,look.color,pulseGain);
        this.contacts.spawn('pulse',p.x,p.y,p.z,2.95,.36,pulseGain,2);
        this.shock(p.x,p.z,2.2,look.color,.38,.12,0,pulseGain*.75);
        this.shell(p.x,p.y,p.z,.83,look.color,.24,true,this.d.settings().reduceFlash ? .25 : .7);
        break;
      }
      case 'strikeOutcome': {
        if (ev.id !== this.playerId && ev.targetId !== this.playerId) break;
        if (ev.outcome === 'miss') {
          this.text(tr('hud.float.miss'), ev.id, ev.pos, TEXT_STYLES.ally, .15);
        } else if (ev.targetId !== undefined) {
          const p = this.chest(ev.targetId, ev.pos, V1);
          const gain = this.d.settings().reduceFlash ? .28 : .72;
          this.contacts.spawn('shield', ev.pos.x, p.y, ev.pos.z, 1.25, .20, gain, 2);
          this.text(tr('hud.float.blocked'), ev.targetId, ev.pos, TEXT_STYLES.absorb, .2);
        }
        break;
      }
      case 'dodged': {
        const target = world.getEntity(ev.targetId);
        const p = this.chest(ev.targetId, ev.pos, V1);
        if(ev.how==='cover'){
          this.nativeTimeline.support(p.x,p.y,p.z,0x96ddce,.82,this.d.settings().reduceFlash?.35:.88,true);
          this.text(tr('hud.cover.blocked'),ev.targetId,ev.pos,TEXT_STYLES.callout,.1);
          break;
        }
        if (target && target.invulnerable && !target.dashing) {
          if (ev.srcId === this.playerId) this.text(tr('hud.float.immune'), ev.targetId, ev.pos, TEXT_STYLES.absorb, .2);
          // a warded / immune target absorbs every hit: a small tinted glance, never a stacked afterimage
          A.burst(p.x, p.y, p.z, C2.setHex(AURA_COLOR.ward).multiplyScalar(1.2), 4, 2.5, SPARK, { up: 0.3 });
          break;
        }
        C1.setHex(target?.role ? ROLE_COLOR[target.role] : INTERRUPT_COLOR).multiplyScalar(0.9);
        this.d.actors.ghost(ev.targetId, C1, 0.4, 0.45);
        A.burst(p.x, p.y, p.z, C2.setHex(INTERRUPT_COLOR).multiplyScalar(1.5), 10, 3, SPARK, { up: 0.5 });
        if (target && (target.team === 'party' || ev.srcId === this.playerId))
          this.text(
            tr(ev.how === 'jump' ? 'hud.jump.cleared' : 'hud.float.dodge'),
            ev.targetId,
            ev.pos,
            TEXT_STYLES.warn,
            0.1,
          );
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
          N.burst(p.x, this.ground(p.x, p.z) + 0.2, p.z, C3.setHex(0x6a6058), big ? 24 : 8, 2.5, DUST, {
            up: 0.2,
            flat: true,
            radius: 0.6 * scale,
          });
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
        const caster=world.getEntity(ev.id);
        if(caster && this.distToPlayer(caster.pos.x,caster.pos.z)<30){
          const p=this.chest(ev.id,caster.pos,V1);
          this.nativeTimeline.start(ev.castId,ev.id,p.x,p.y,p.z,this.d.looks.ability(ev.abilityId),ev.castTime,
            this.d.settings().reduceFlash?.29:caster.team==='hostile'?.79:.64);
        }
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
      case 'abilityEnd': {
        if(ev.castId!==undefined)this.pulseRecipients.delete(ev.castId);
        this.nativeTimeline.stop(ev.castId);
        if(ev.castId!==undefined && this.releasedCasts.get(ev.id)===ev.castId){
          this.releasedCasts.delete(ev.id);
          const actor=this.d.actors.get(ev.id);
          const look=this.d.looks.ability(ev.abilityId);
          if(actor && look.timeline.stages.recovery!=='silent'){
            const tip=actor.castPoint(V1);
            this.nativeTimeline.recovery(tip.x,tip.y,tip.z,look,this.d.settings().reduceFlash?.24:.58);
          }
        }
        this.tele.delete(ev.id);
        break;
      }
      case 'interrupted': {
        this.nativeTimeline.stop(ev.castId);
        this.releasedCasts.delete(ev.id);
        const v = this.d.actors.get(ev.id);
        v?.onStart();
        const c = this.tele.get(ev.id);
        if (c) {
          const t = this.spawn(K.SHAPEFLASH, 0.12);
          t.sk = c.sk;
          t.a = c.a;
          t.b = c.b;
          t.x = c.x;
          t.z = c.z;
          t.yaw = c.yaw;
          t.flag = 1;
          t.color.setRGB(0.5, 0.5, 0.55);
          t.rim.setRGB(0.8, 0.8, 0.85);
          this.tele.delete(ev.id);
        }
        if (v) {
          const hy = v.gy + v.topH() * 0.85;
          this.nativeTimeline.interrupt(v.x,hy,v.z,INTERRUPT_COLOR,this.d.settings().reduceFlash?.32:.91);
          this.shell(v.x, hy, v.z, 0.9 * v.scale, INTERRUPT_COLOR, 0.28);
          A.burst(v.x, hy, v.z, C1.setHex(INTERRUPT_COLOR).multiplyScalar(2.4), 20, 6, SPARK, { up: 0.3 });
          this.text(tr('hud.float.interrupted'), ev.id, { x: v.x, z: v.z }, TEXT_STYLES.callout, 0.55);
          if (ev.byId === this.playerId) this.d.camera.addTrauma(0.15);
        }
        break;
      }
      case 'materialImmune': {
        const v = this.d.actors.get(ev.id);
        if (v) this.text(tr('hud.float.immune'), ev.id, { x: v.x, z: v.z }, TEXT_STYLES.warn, 0.5);
        break;
      }
      case 'blast': {
        const {x,z}=ev.pos, gain=this.d.settings().reduceFlash?.3:.9;
        this.nativeTimeline.blast(x,z,ev.radius,ev.school,SCHOOL_COLOR[ev.school],gain);
        const ring=this.spawn(K.SHAPEFLASH,.23);
        Object.assign(ring,{sk:DK.ring,x,z,yaw:0,a:Math.max(0,ev.radius-.20),b:ev.radius});
        const allied=world.getEntity(ev.id)?.team==='party';
        ring.color.setHex(allied?0xb58840:0xef6334).multiplyScalar(gain);
        ring.rim.setHex(allied?0xffe4a5:0xffab65).multiplyScalar(gain);
        break;
      }
      case 'aidResolved': {
        const tint=ev.outcome==='linked'?0xffb264:0xd1ad7f;
        const gain=this.d.settings().reduceFlash?.28:.74;
        for(const recipient of ev.recipients){
          const p=this.chest(recipient.id,recipient.pos,V1);
          this.nativeTimeline.support(p.x,p.y,p.z,tint,.8,gain);
        }
        break;
      }
      case 'gatherTell': {
        const t = this.spawn(K.SHAPEFLASH, ev.duration);
        t.x = ev.pos.x;
        t.z = ev.pos.z;
        t.sk = ev.end ? DK.line : DK.ring;
        t.a = ev.end ? Math.hypot(ev.end.x - t.x, ev.end.z - t.z) : Math.max(0, ev.radius - 0.14);
        t.b = ev.radius;
        t.yaw = ev.end ? Math.atan2(ev.end.x - t.x, ev.end.z - t.z) : 0;
        t.color.setHex(0x664a82);
        t.rim.setHex(0xbb8aca);
        break;
      }
      case 'staggered': {
        const v = this.d.actors.get(ev.id);
        const e = world.getEntity(ev.id);
        if (!v) break;
        this.shock(v.x, v.z, 1.6 * v.scale, 0xfff07a, 0.5);
        A.burst(v.x, v.topY(), v.z, C1.setHex(0xfff07a).multiplyScalar(2), 12, 3, SPARK, { up: 0.8 });
        if (e && e.team === 'hostile')
          this.text(
            tr('hud.float.staggered'),
            ev.id,
            e.pos,
            { color: '#fff07a', size: e.tier === 'boss' || e.tier === 'miniboss' ? 1.2 : 0.85, stroke: '#2a2000' },
            0.6,
          );
        break;
      }
      case 'statusRemoved': {
        const v = this.d.actors.get(ev.id);
        if (!v || (!['st.petrified','st.phased','st.unmoored'].includes(ev.statusId) && (!hasStatusDef(ev.statusId)||getStatus(ev.statusId).surface!=='frozen'))) break;
        v.flash = Math.max(0.35, v.flash);
        A.burst(v.x, v.chestY(), v.z, C1.setHex(ev.statusId === 'st.petrified' ? 0x999596 : 0xbcd8ff), 10, 3, SPARK, {
          up: 0.35,
        });
        break;
      }
      case 'statusExtended': {
        const actor=this.d.actors.get(ev.targetId);
        if(!actor || !hasStatusDef(ev.statusId))break;
        const def=getStatus(ev.statusId);
        const color=def.kind==='buff'?HEAL_COLOR:SCHOOL_COLOR[def.dot?.school??'shadow'];
        this.nativeTimeline.pulse(actor.x,actor.chestY(),actor.z,color,this.d.settings().reduceFlash?.23:.50);
        break;
      }
      case 'statusApplied': {
        const grant=hasStatusDef(ev.statusId)?getStatus(ev.statusId).grantCue:undefined;
        const receiver=grant && this.d.actors.get(ev.id);
        if(grant && receiver){
          const strength=this.d.settings().reduceFlash?.3:.85;
          this.nativeTimeline.blessing(receiver.x,receiver.chestY(),receiver.z,receiver.scale,grant,strength);
          A.burst(receiver.x,receiver.chestY(),receiver.z,C1.setHex(grant==='bloom'?0x80e9a4:0xffdb8d).multiplyScalar(strength),
            grant==='bloom'?7:4,1.7,MOTE,{radius:.4*receiver.scale,up:1.25});
        }
        if (passiveBrace(ev.statusId) && ev.srcId !== null && this.braceTick.get(ev.srcId) !== world.tick) {
          const source = world.getEntity(ev.srcId);
          if (source) this.shock(source.pos.x, source.pos.z, 22, INSTRUCT_COLOR, 0.4, 0.09, 0, 0.5);
          this.braceTick.set(ev.srcId, world.tick);
          break;
        }
        const sl = this.d.looks.status(ev.statusId);
        if (sl.primer) {
          const v = this.d.actors.get(ev.id);
          if (v)
            A.burst(
              v.x,
              v.topY() + 0.3,
              v.z,
              C1.setHex(PRIMER_COLOR[sl.primer] ?? 0xffffff).multiplyScalar(0.7),
              4,
              2,
              SPARK,
              { up: 0.6 },
            );
        }
        break;
      }
      case 'combo':
        this.combo(ev.srcId, ev.targetId, ev.primer, ev.pos);
        if(ev.returnTo){
          const start=this.chest(ev.targetId,ev.pos,V1), end=this.chest(ev.srcId,ev.returnTo,V2);
          this.nativeTimeline.recallBlades.launch(start,end,ev.srcId,(ev.castId??0)^ev.targetId);
        }
        break;
      case 'projectileSpawn': {
        const proj=world.projectiles.find(p=>p.id===ev.id);
        if(proj?.abilityId && proj.ownerId===this.playerId && !proj.lobTarget){
          const {x,z}=proj.pos;
          this.nativeTimeline.travel(proj.id,x,this.ground(x,z)+1,z,this.d.looks.ability(proj.abilityId),this.d.settings().reduceFlash?.26:.73);
        }
        break;
      }
      case 'projectileHit':
      case 'projectileEnd': {
        if (ev.type === 'projectileEnd' && ev.reason && ev.reason !== 'landing') break;
        const slot = this.proj.get(ev.id);
        const pj = world.projectiles.find((q) => q.id === ev.id);
        const school = pj?.school ?? 'physical';
        C1.setHex(SCHOOL_COLOR[school]).multiplyScalar(2.2);
        const gp = this.ground(ev.pos.x, ev.pos.z);
        const y =
          ev.type === 'projectileHit' && ev.targetId !== null
            ? this.chest(ev.targetId, ev.pos, V1).y
            : gp + (slot?.preset === 'bomb' ? 0.3 : 1.0);
        if (!slot || !slot.hostile) break;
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
        this.delayed.delete(ev.id);
        if (ev.triggered) this.cfx.trapSprung(ev.id);
        break;
      case 'zoneArmed': {
        if(ev.field?.kind==='wave' && ev.field.shape){
          this.waves.settled(ev.field.shape,ev.simTime??world.time);
          const here=world.getEntity(this.playerId)?.pos;
          if(here){
            const {x,z}=waveContact(ev.field.shape,here);
            if(Math.hypot(x-here.x,z-here.z)<8)
              this.nativeTimeline.landing(x,z,1.1,ev.field.school,SCHOOL_COLOR[ev.field.school],this.d.settings().reduceFlash?.26:.82);
          }
          break;
        }
        if(ev.field && ev.field.kind!=='boundary'){
          const {x,z}=ev.field.pos;
          this.nativeTimeline.landing(x,z,ev.field.radius,ev.field.school,SCHOOL_COLOR[ev.field.school],this.d.settings().reduceFlash?.27:.74);
        }
        if (ev.field?.kind === 'hail') {
          const {x,z}=ev.field.pos, y=this.ground(x,z);
          const ice=C1.setHex(SCHOOL_COLOR.frost).multiplyScalar(this.d.settings().reduceFlash ? .4 : .9);
          this.contacts.spawn('frost',x,y+.44,z,1.75,.26,this.d.settings().reduceFlash?.3:.69,3);
          this.beamLine(x,y+1.8,z,x,y+.03,z,.12,ice,.13);
          A.burst(x,y+.12,z,ice,this.d.settings().quality==='low'?3:8,3.5,SHARD,{up:.8,radius:.28});
          break;
        }
        const delayed = this.delayed.get(ev.id);
        if (delayed) {
          this.signatures.spawn({ ...delayed, phase: undefined, ground: false, age: 0, life: 0.37 });
          this.delayed.delete(ev.id);
          break;
        }
        const z = world.zones.find((q) => q.id === ev.id);
        if (!z || z.team === 'party') break;
        const st = this.zoneState(z);
        this.zones.delete(z.id);
        const r = extentOf(st.sk, st.a, st.b);
        this.shock(z.shape.pos.x, z.shape.pos.z, r, st.hostile ? DANGER_RIM : st.look.rim, 0.45, 0.2);
        if (!st.hostile) this.cfx.zoneArmed(z, st.look.color);
        if (z.duration <= 0 && !this.wavesOrderAbility(z.abilityId)) {
          const t = this.spawn(K.SHAPEFLASH, 0.12);
          t.sk = st.sk;
          t.a = st.a;
          t.b = st.b;
          t.x = st.x;
          t.z = st.z;
          t.yaw = st.yaw;
          t.flag = 0;
          t.color.setHex(st.hostile ? DANGER_FILL : st.look.color);
          t.rim.setHex(st.hostile ? DANGER_RIM : st.look.rim);
          const gz = this.ground(z.shape.pos.x, z.shape.pos.z);
          A.burst(
            z.shape.pos.x,
            gz + 0.3,
            z.shape.pos.z,
            C1.setHex(st.look.rim).multiplyScalar(2),
            Math.min(40, 8 + r * 6),
            5,
            SPARK,
            { up: 1, radius: r * 0.7, flat: true },
          );
          N.burst(z.shape.pos.x, gz + 0.2, z.shape.pos.z, C2.setHex(0x5a5048), 10, 3, DUST, {
            up: 0.3,
            radius: r * 0.6,
            flat: true,
          });
        }
        break;
      }
      case 'repositioned': {
        const height=this.d.actors.get(ev.id)?.chestH()??.9;
        const thrown=ev.placement==='throwBehindCaster', gain=this.d.settings().reduceFlash?.3:.83;
        this.nativeTimeline.reposition(ev.from,ev.to,height,thrown,gain);
        const y0=this.ground(ev.from.x,ev.from.z)+height, y1=this.ground(ev.to.x,ev.to.z)+height;
        const mx=(ev.from.x+ev.to.x)*.5, mz=(ev.from.z+ev.to.z)*.5;
        const middle=(y0+y1)*.5+(thrown?.9:.2);
        const tint=C1.setHex(thrown?0xeabf83:0xb993ff).multiplyScalar(gain);
        this.beamLine(ev.from.x,y0,ev.from.z,mx,middle,mz,.085,tint,.23);
        this.beamLine(mx,middle,mz,ev.to.x,y1,ev.to.z,.085,tint,.23);
        break;
      }
      case 'finisherSpent': {
        if(ev.id===this.playerId)this.text(`${ev.units}/${ev.limit}`,ev.id,ev.pos,TEXT_STYLES.callout,.25);
        break;
      }
      case 'dash': {
        const actor=this.d.actors.get(ev.id);
        if(actor)actor.leap=ev.arcHeight && ev.duration>0?{elapsed:Math.max(0,world.time-(ev.simTime??world.time)),duration:ev.duration,height:ev.arcHeight}:undefined;
        if(actor?.motion){
          const dx=ev.to.x-ev.from.x,dz=ev.to.z-ev.from.z;
          const s=Math.sin(actor.yaw),c=Math.cos(actor.yaw);
          actor.motion.onDash(dx*s+dz*c,dx*c-dz*s,ev.duration);
        }
        const e = world.getEntity(ev.id);
        if (e?.team === 'party') break;
        const rel = e?.action ? this.d.looks.ability(e.action.abilityId).release : '';
        const blink = rel === 'blink';
        if (rel === 'vanish') {
          // a soot burst where the dash began and where it ends; the body itself crosses unseen
          C1.setHex(0x5c605a);
          for (const p of [ev.from, ev.to])
            this.d.norm.burst(p.x, this.ground(p.x, p.z) + 0.9, p.z, C1, 12, 2.2, DUST, { up: 0.3, radius: 0.35 });
          this.d.actors.ghost(ev.id, C2.setHex(0x3a3d3a), 0.35, 0.3);
        } else if (blink) {
          C1.setHex(e?.role ? ROLE_COLOR[e.role] : FRIENDLY_GOLD).multiplyScalar(2.2);
          A.burst(ev.from.x, this.ground(ev.from.x, ev.from.z) + 1.1, ev.from.z, C1, 18, 3, MOTE, {
            up: 0.5,
            radius: 0.4,
          });
          A.burst(ev.to.x, this.ground(ev.to.x, ev.to.z) + 1.1, ev.to.z, C1, 18, 3, MOTE, { up: 0.5, radius: 0.4 });
          this.d.actors.ghost(ev.id, C1, 0.4, 0.6);
        } else {
          N.burst(ev.from.x, this.ground(ev.from.x, ev.from.z) + 0.15, ev.from.z, C1.setHex(0x6a625a), 7, 2.2, DUST, {
            up: 0.2,
            flat: true,
          });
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
          N.emit(
            dv.group.position.x + Math.cos(yaw) * f,
            dv.group.position.y + 0.2,
            dv.group.position.z - Math.sin(yaw) * f,
            (Math.random() - 0.5) * 1.5,
            0.5,
            (Math.random() - 0.5) * 1.5,
            C1.setHex(0x6a625a),
            DUST,
          );
        }
        break;
      }
      case 'waveStart':
        this.dungeon?.flareRoom(ev.roomId);
        break;
      case 'spawn': {
        if(ev.reinforcement){
          const {x,z}=ev.reinforcement.pos;
          const gain=this.d.settings().reduceFlash?.3:.82;
          this.nativeTimeline.landing(x,z,.95,'physical',0xffb76b,gain);
          this.pillar(x,z,.34,2.3,0xffb76b,.42);
          break;
        }
        const e = world.getEntity(ev.id);
        if (!e || e.team !== 'hostile' || world.time < 0.05) break;
        const theme = world.layout.theme.glow;
        const scale = Math.max(0.5, e.visual.scale ?? 1);
        this.pillar(e.pos.x, e.pos.z, 0.75 * scale, 4 * scale, theme, 0.8);
        const t = this.spawn(K.SIGIL, 0.9);
        t.x = e.pos.x;
        t.z = e.pos.z;
        t.a = 1.4 * scale;
        t.color.setHex(theme).multiplyScalar(1.0);
        t.rim.setHex(theme);
        A.burst(
          e.pos.x,
          this.ground(e.pos.x, e.pos.z) + 0.2,
          e.pos.z,
          C1.setHex(theme).multiplyScalar(2),
          14,
          1.6,
          MOTE,
          { up: 2, radius: 0.6 * scale },
        );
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
        v.flash = 0.55;
        break;
      }
      case 'bossDefeated': {
        const v = this.d.actors.get(ev.id);
        if (!v) break;
        this.shock(v.x, v.z, 14, FRIENDLY_GOLD, 1.4, 0.4);
        this.pillar(v.x, v.z, 2 * v.scale, 14, FRIENDLY_GOLD, 1.8);
        this.d.add.burst(v.x, v.chestY(), v.z, C1.setHex(FRIENDLY_GOLD).multiplyScalar(2.5), 80, 10, SPARK, {
          up: 0.6,
        });
        this.d.camera.addTrauma(0.8);
        this.d.overlay.flash(0xfff2d0, 0.25);
        break;
      }
      case 'aggro': {
        if (this.alertBudget < 1) break;
        this.alertBudget -= 1;
        const t = this.spawn(K.GLYPH, 1.5);
        t.follow = ev.id;
        t.flag = ev.targetId === this.playerId ? 35 : verbTile('switch');
        t.color.setHex(ev.targetId === this.playerId ? 0xff9867 : 0xeac486);
        break;
      }
      case 'taunt': {
        // The ability signature already carries the converging taunt chevrons.
        break;
      }
      case 'checkpoint': {
        const t = this.spawn(K.SIGIL, 1.4);
        t.x = ev.pos.x;
        t.z = ev.pos.z;
        t.a = 2.2;
        t.color.setHex(FRIENDLY_GOLD).multiplyScalar(1.2);
        t.rim.setHex(0xffffff);
        break;
      }
      case 'wipe':
        this.d.overlay.hurt(0.7);
        break;
      default:
        break;
    }
  }

  number(ev: Extract<SimEvent, { type: 'damage' | 'heal' }>, target: ReplicatedEntity,
         world = this.world!, playerId = this.playerId) {
    const cfg = this.d.settings();
    if (!cfg.showDamageNumbers || cfg.numberMode === 'off') return;
    const heal = ev.type === 'heal', amount = ev.amount;
    if (!amount) return;
    const mine = ev.srcId === playerId,
      received = target.id === playerId,
      large = ev.crit || (!heal && ev.killed) || (amount >= 0.1 * target.stats.maxHp && (heal || received));
    if (!mine && !received && (cfg.numberMode ?? 'mine') === 'mine') return;
    const dot = !!(heal ? ev.hot : ev.dot) || ev.pulseIndex !== undefined || ev.zoneId !== undefined,
      accent = mine && !received && !dot && !heal && !ev.crit && !ev.killed ? feedbackFor(ev)?.number : undefined,
      style = heal ? (ev.crit ? 'healCrit' : 'heal') : received ? 'hurt' : ev.crit ? 'dealtCrit' : dot ? 'dot' : mine ? accent ?? 'dealt' : 'ally';
    const actor = this.d.actors.get(target.id),
      p = target.pos;
    let x = p.x,
      z = p.z;
    const dx = Math.cos(this.d.camera.yaw),
      dz = -Math.sin(this.d.camera.yaw);
    for (let i = 0; i < 4 && this.clarity.overlap({ x, z }, 0) < 2; i++) {
      x += dx * 0.3;
      z += dz * 0.3;
    }
    const proj = V2.set(x, actor?.chestY() ?? 1, z).project(this.d.camera.camera);
    this.d.numbers.hit(
      {
        src: ev.srcId,
        target: target.id,
        amount,
        style,
        mine,
        received,
        large: large || accent === 'bold',
        crit: ev.crit,
        killed: !heal && ev.killed,
        heal,
        tick: dot,
        area: `${ev.simTick ?? world.tick}:${ev.srcId}:${ev.abilityId}:${style}:${+dot}`,
        center: proj ? Math.hypot(proj.x, proj.y) : Infinity,
        x,
        y: (actor?.topY() ?? this.ground(x, z) + 2) + 1.5,
        z,
      },
      cfg.numberMode ?? 'mine',
    );
  }
  private stamp(
    s: VfxSignature,
    e: ReplicatedEntity,
    id: string,
    aim: Vec2,
    yaw: number,
    targetId: number | null,
  ): Stamp {
    const def = getAbility(id),
      target = targetId === null ? undefined : this.world?.getEntity(targetId),
      shape = this.d.looks.ability(id).shape;
    const origin = e.pos,
      end = def.targeting === 'ground' ? aim : (target?.pos ?? aim),
      dist = Math.hypot(end.x - origin.x, end.z - origin.z);
    const radius =
      shape?.kind === 'circle'
        ? shape.radius
        : shape?.kind === 'cone'
          ? shape.range
          : shape?.kind === 'ring'
            ? shape.outer
            : 1.2;
    const anchored =
      (def.targeting === 'ally' && s.form !== 'tether') ||
      [
        'seal',
        'skyfall',
        'post',
        'field',
        'trap',
        'call',
        'brand',
        'bind',
        'kick',
        'ward',
        'rise',
        'mend',
        'wash',
      ].includes(s.form);
    const pt =
      anchored && (def.targeting === 'ground' || def.targeting === 'enemy' || def.targeting === 'ally') ? end : origin;
    if (s.form === 'kick' && (s.carrier === 'line' || s.carrier === 'cone')) {
      const distance = shape?.kind === 'line' ? shape.length : shape?.kind === 'cone' ? shape.range : (def.range ?? 2);
      return {
        ...this.stamp({ ...s, carrier: null }, e, id, aim, yaw, targetId),
        x: origin.x + Math.sin(yaw) * distance,
        z: origin.z + Math.cos(yaw) * distance,
        s,
      };
    }
    const long = ['chain', 'lunge', 'lance', 'tether', 'snap', 'leap', 'step', 'roll', 'wall', 'thrust'].includes(
      s.form,
    );
    const dash = def.effects.find((e) => e.type === 'dash'),
      len =
        shape?.kind === 'line'
          ? shape.length
          : (dash?.distance ?? (dist > 0.5 ? Math.min(def.range ?? dist, dist) : (def.range ?? 2)));
    const body = ['stance', 'ward', 'brand', 'kick', 'mend', 'wash', 'rise', 'post', 'call'].includes(s.form);
    let reach = long ? Math.max(1, len) : body ? 1.1 : Math.max(0.75, Math.min(radius, 7)),
      width = long ? 1 : reach;
    if (s.form === 'dart' || s.form === 'bolt' || s.form === 'volley') {
      reach = s.form === 'bolt' ? 2 : 1;
      width = 1;
    }
    return {
      s,
      own: e.id === this.playerId,
      received: targetId === this.playerId,
      role: e.role ?? 'dps',
      x: pt.x,
      y: this.ground(pt.x, pt.z) + 0.09,
      z: pt.z,
      yaw,
      width,
      reach,
      height: body ? 1.4 : 1,
      age: 0,
      life: lifeFor(s) * (e.id === this.playerId ? 1 : 0.7),
    };
  }
  private release(ev: Extract<SimEvent, { type: 'abilityRelease' }>) {
    const e = this.world?.getEntity(ev.id);
    if (!e) return;
    const look = this.d.looks.ability(ev.abilityId);
    this.nativeTimeline.stop(ev.castId);
    if(ev.castId!==undefined && this.distToPlayer(ev.pos.x,ev.pos.z)<24) {
      this.releasedCasts.set(ev.id,ev.castId);
      if(look.timeline.stages.release!=='silent'){
        const p=this.d.actors.get(ev.id)?.castPoint(V1);
        if(p)this.nativeTimeline.release(p.x,p.y,p.z,look,this.d.settings().reduceFlash?.31:.78);
      }
    }
    this.d.actors.get(ev.id)?.onRelease(look);
    const actor = this.d.actors.get(ev.id);
    const light = this.d.settings().reduceFlash ? .32 : .78;
    if (actor && (look.release === 'point' || look.release === 'tether')) {
      const hand = actor.socket('handR',V1);
      this.beamLine(hand.x,hand.y,hand.z,ev.aimPoint.x,this.ground(ev.aimPoint.x,ev.aimPoint.z)+.2,
        ev.aimPoint.z,.045,C1.setHex(look.color).multiplyScalar(light),.32);
    } else if (actor && (look.release === 'rallyCall' || look.release === 'summonCall' || look.release === 'brace')) {
      this.shell(actor.x,actor.chestY(),actor.z,look.release === 'brace' ? .65 : .95,look.color,.35,true,light);
      if (look.release === 'summonCall') this.pillar(actor.x,actor.z,.23,2.4,look.color,.42);
    }
    const cached = this.tele.get(ev.id);
    this.tele.delete(ev.id);
    const sig = playerSignature(ev.abilityId);
    if (e.team === 'party' && sig) {
      // Summon arrival/command cues complement the palette and signature chosen below.
      if(ev.abilityId==='ash.gnawling') {
        const v=this.d.actors.get(e.id), host=this.d.actors.get(e.action?.targetId ?? e.targetId ?? -1);
        if(v && host){const hand=v.socket('handR',V2);this.beamLine(hand.x,hand.y,hand.z,host.x,host.chestY(),host.z,.045,C2.setHex(0xff963f),.28);}
      }
      if(['ash.fl.sic','hawk.sl.stoop','hawk.sl.harry','hawk.sl.talon','hawk.ts.signal'].includes(ev.abilityId))this.cfx.commandStreak(ev.id,ev.aimPoint.x,ev.aimPoint.z);
      // In-flight missiles and persistent zones draw their own moving signature, once.
      if (
        (look.projectile && ['dart', 'bolt', 'volley'].includes(sig.form)) ||
        (getAbility(ev.abilityId).effects.some((f) => f.type === 'zone') &&
          ['field', 'wall', 'post', 'call', 'trap', 'skyfall'].includes(sig.form))
      )
        return;
      if (sig.form === 'chain') {
        this.hops.delete(e.id + ':' + ev.abilityId);
        return;
      } // Actual hit events connect each hop; never fabricate a nearby target.
      const stamp = this.stamp(sig, e, ev.abilityId, ev.aimPoint, ev.yaw, e.action?.targetId ?? e.targetId);
      if (sig.form === 'tether') {
        stamp.x = ev.pos.x;
        stamp.z = ev.pos.z;
        stamp.y = this.ground(stamp.x, stamp.z) + 0.4;
      }
      this.signatures.spawn(stamp);
      return;
    }
    if (cached && e.team === 'hostile') {
      const t = this.spawn(K.SHAPEFLASH, 0.12);
      Object.assign(t, { sk: cached.sk, a: cached.a, b: cached.b, x: cached.x, z: cached.z, yaw: cached.yaw, flag: 0 });
      t.color.setHex(DANGER_FILL);
      t.rim.setHex(DANGER_RIM);
    }
  }
  private combo(srcId: number, targetId: number, primer: string, pos: Vec2) {
    const hex = PRIMER_COLOR[primer] ?? FRIENDLY_GOLD;
    const t = this.spawn(K.SIGIL, 0.25);
    t.flag = 1;
    t.a = 1.3;
    t.x = pos.x;
    t.z = pos.z;
    t.color.setHex(hex);
    t.rim.copy(t.color);
    this.d.numbers.budget.detonation(srcId, targetId);
  }
  // ───────────────────────── per-frame ─────────────────────────

  private hostileFrame(world: WorldView, player: ReplicatedEntity | undefined, dt: number, depth: number) {
    const D = this.d.decals,
      marks: {
        shape: ResolvedShape;
        mark: VerbMark;
        p: number;
        priority: 0 | 1;
        armed: boolean;
        pattern: number;
        order: number;
        rankRims: number;
      }[] = [];
    let urgent = !!player && player.hp < 0.3 * player.stats.maxHp;
    this.d.overlay.beginDirections();
    const cam = this.d.camera.camera;
    const visible = (p: Vec2) => {
      V2.set(p.x, this.ground(p.x, p.z) + 0.3, p.z).project(cam);
      return Math.abs(V2.x) <= 1 && Math.abs(V2.y) <= 1 && V2.z >= -1 && V2.z <= 1;
    };
    const direction = (p: Vec2, sev: number) => {
      if (!visible(p)) {
        V2.set(p.x, this.ground(p.x, p.z) + 0.3, p.z).applyMatrix4(cam.matrixWorldInverse);
        this.d.overlay.direction(V2.x, V2.z >= 0 ? -Math.abs(V2.z) : V2.y, sev);
      }
    };
    const add = (
      shape: ResolvedShape,
      mark: VerbMark,
      p: number,
      personal = false,
      armed = false,
      pattern = 0,
      order = 1,
      rankRims = 0,
    ) => {
      const inside = !!player && pointInShape(shape, player.pos, player.radius),
        priority = clarityOf(mark.severity, p, inside, personal);
      marks.push({ shape, mark, p, priority, armed, pattern, order, rankRims });
      if (mark.verb !== 'hide' && mark.verb !== 'interrupt' && mark.verb !== 'brace') this.clarity.hazards.push({ shape, priority });
      if (!priority && (visible(shape.pos) || inside || this.distToPlayer(shape.pos.x, shape.pos.z) <= 25))
        urgent = true;
    };
    for (const e of world.entities) {
      if (e.team !== 'hostile' || !e.alive) continue;
      if(e.summonWarnings)for(const warning of e.summonWarnings){
        if(warning.until<=world.time)continue;
        const progress=clamp01((world.time-warning.start)/Math.max(.001,warning.until-warning.start));
        for(const point of warning.points){
          D.next()?.look(DS.placement,C1.setHex(0xa56b33),C2.setHex(0xffc16f),progress,.85,{layer:2,fill:.12})
            .shape(DK.circle,point.x,point.z,0,warning.radius);
          const floor=this.ground(point.x,point.z), column=this.pillars.next();
          if(column){
            column.position.set(point.x,floor,point.z);
            column.scale.set(.26,1.35+.6*progress,.26);
            column.material.uniforms.uColor.value.setHex(0xffb367);
            column.material.uniforms.uAlpha.value=this.d.settings().reduceFlash?.32:.7;
          }
          this.d.glyphs.add(point.x,floor+1.3+.6*progress,point.z,.48,GLYPH.rune,C2,.9);
        }
      }
      const a = e.action,
        v = this.d.actors.get(e.id);
      if (!a || !(a.phase === 'windup' || a.phase === 'channel')) continue;
      if(a.phase==='windup' && a.calledPackMember!=null && v){
        const ally=this.d.actors.get(a.calledPackMember), beam=ally && this.beams.next();
        if(beam && ally){
          beam.position.set(v.x,v.chestY(),v.z);
          const end=V2.set(ally.x,ally.chestY(),ally.z);
          beam.lookAt(end);beam.scale.set(.065,.065,beam.position.distanceTo(end));
          beam.material.uniforms.uColor.value.setHex(0xffbd78);
          beam.material.uniforms.uAlpha.value=this.d.settings().reduceFlash?.38:.8;
        }
      }
      const def = e.abilities.find(state => state.def.id === a.abilityId)?.def ?? (hasAbility(a.abilityId) ? getAbility(a.abilityId) : undefined);
      let shape = a.telegraph;
      if(shape && def?.effects.some(f=>f.type==='zone' && f.wash)){
        D.next()?.look(DS.teleFriendly,C1.setHex(FRIENDLY_TEAL),C1,clamp01(a.t/a.duration),.7,{layer:1,fill:0}).resolved(shape);
        continue;
      }
      const chase=def?.effects.find(f=>f.type==='fixate');
      if(chase && a.phase==='windup'){
        const prey=fixationTarget(world.party(),e.pos,chase.excludeRole);
        if(prey)this.huntMark(prey.id,.64);
        continue;
      }
      const dash = def?.effects.find((f) => f.type === 'dash');
      if (shape?.kind === 'line' && dash?.distance === 5 && shape.length === 12) shape = { ...shape, length: 5 };
      const m = hostileMark(a.abilityId, def, shape, e.tier),
        p = clamp01(a.t / Math.max(0.001, a.duration)),
        personal = a.targetId === this.playerId;
      const move = a.phase === 'windup' && shape ? pattern(def?.pattern) : undefined;
      const rank = move && severityOf(move, bandOf(depth), def);
      const rankRims = rank === 'knell' ? 2 : rank === 'breaker' ? 1 : 0;
      if (rankRims && move && shape && v?.group.visible) {
        this.d.glyphs.add(shape.pos.x, v.gy + .18, shape.pos.z, .5, 42 + atlasSigns.indexOf(move.signs[0]), C1.setHex(0xff5a36), 1);
      }
      if (m.verb === 'interrupt' && def?.interruptible && !kickWindow(e, def)) { m.verb = 'brace'; m.also = undefined; }
      if ((m.severity >= 2 || m.verb === 'interrupt') && v)
        this.d.glyphs.add(
          v.x,
          v.topY() + 1.25,
          v.z,
          0.62,
          verbTile(m.verb),
          C1.setHex(m.verb === 'interrupt' ? INTERRUPT_COLOR : INSTRUCT_COLOR),
          1,
        );
      const pressure = a.warnedIds && pressureHit(def)?.unavoidable;
      if ((m.verb === 'tankbuster' || pressure === 'marked') && a.targetId !== null) {
        const target = this.d.actors.get(a.targetId);
        if (target)
          this.d.glyphs.add(
            target.x,
            target.topY() + 1.25,
            target.z,
            0.62,
            verbTile(pressure ? 'brace' : 'tankbuster'),
            C1.setHex(INSTRUCT_COLOR),
            1,
          );
      }
      if (personal || a.warnedIds?.includes(this.playerId) || (shape && player && pointInShape(shape, player.pos, player.radius))) direction(e.pos, m.severity);
      const marked = pressure === 'marked' && a.targetId !== null ? world.getEntity(a.targetId) : undefined;
      if (marked?.alive) add({ kind: 'circle', pos: marked.pos, yaw: 0, radius: marked.radius + 0.5 }, { verb: 'brace', severity: 3 }, p, personal);
      if (pressure === 'party' && a.phase === 'windup')
        add({ kind: 'circle', pos: e.pos, yaw: 0, radius: 1 + 9 * p }, { verb: 'brace', severity: 3 }, p, true);
      // A marked seat carries the tell with them; do not paint a second, dodgeable floor footprint.
      if (pressure) shape = null;
      if (m.verb === 'interrupt') {
        const ready = player && anySlotAction(player,
          (a) =>
            a.charges > 0 &&
            a.lockout <= 0 &&
            playerSignature(a.def.id)?.form === 'kick' &&
            this.distToPlayer(e.pos.x, e.pos.z) <= 1.5 * (a.def.range ?? 3),
        );
        add({ kind: 'circle', pos: e.pos, yaw: this.d.camera.yaw, radius: e.radius * 1.2 }, m, p, !!ready);
        if (m.also === 'hide')
          for (const prop of world.layout.props) {
            if (prop.kind !== 'bell') continue;
            const dx = prop.pos.x - e.pos.x,
              dz = prop.pos.z - e.pos.z,
              l = Math.hypot(dx, dz);
            if (l < 0.1 || l > 35) continue;
            this.d.glyphs.add(
              prop.pos.x,
              this.ground(prop.pos.x, prop.pos.z) + 1.5 * prop.scale,
              prop.pos.z,
              0.62,
              verbTile('gap'),
              C1.setHex(INSTRUCT_COLOR),
              1,
            );
            add(
              {
                kind: 'cone',
                pos: prop.pos,
                yaw: Math.atan2(dx, dz),
                range: Math.min(8, l),
                arcDeg: (2 * Math.atan(prop.scale / l) * 180) / Math.PI,
              },
              { verb: 'hide', severity: 3 },
              p,
            );
          }
        if (m.also === 'brace' && a.phase === 'channel')
          add(
            { kind: 'circle', pos: e.pos, yaw: 0, radius: 16 },
            { verb: 'brace', severity: 2 },
            clamp01(1 - a.tickLeft / Math.max(0.01, def?.channel?.interval ?? 1)),
          );
        if (m.also !== 'avoid') continue;
      }
      if (shape) {
        add(shape, { ...m, verb: m.verb === 'interrupt' ? 'avoid' : m.verb }, p, m.verb === 'tankbuster' && personal,
          false, 0, 1, rankRims);
      } else if (m.severity === 3 && (visible(e.pos) || this.distToPlayer(e.pos.x, e.pos.z) <= 25)) urgent = true;
    }
    const waves = this.waves.update(world.time, world.zones);
    for (const spent of waves.spent)
      D.next()
        ?.look(DS.spent, C1.setHex(0x6c7182), C1, 1, clamp01((spent.until - world.time) / 0.6) * 0.55, { layer: 2 })
        .resolved(spent.shape);
    for (const z of world.zones) {
      if (z.team !== 'hostile') continue;
      const id = z.abilityId ?? '',
        def = hasAbility(id) ? getAbility(id) : undefined,
        owner = world.getEntity(z.ownerId);
      const m = hostileMark(id, def, z.shape, owner?.tier, z.duration > 0);
      if (m.verb === 'interrupt') m.verb = 'avoid';
      if (id === 'weather.lightning')
        for (const prop of world.layout.props) {
          if (
            (prop.kind === 'rubble' || prop.kind === 'stalagmite') &&
            Math.hypot(prop.pos.x - z.shape.pos.x, prop.pos.z - z.shape.pos.z) <= 5
          )
            this.d.glyphs.add(
              prop.pos.x,
              this.ground(prop.pos.x, prop.pos.z) + prop.scale,
              prop.pos.z,
              0.6,
              verbTile('gap'),
              C1.setHex(INSTRUCT_COLOR),
              1,
            );
        }
      const order = (waves.order.get(z.id)??1)*(waves.waiting.has(z.id)?-1:1);
      if (player && pointInShape(z.shape, player.pos, player.radius) && !visible(z.shape.pos)) {
        if (id.includes('stampede') && z.shape.kind === 'line') {
          const nx = Math.cos(z.shape.yaw),
            nz = -Math.sin(z.shape.yaw),
            off = (player.pos.x - z.shape.pos.x) * nx + (player.pos.z - z.shape.pos.z) * nz,
            delta = (Math.sign(off || 1) * (z.shape.width ?? 16)) / 2 - off;
          const edge = { x: player.pos.x + nx * delta, z: player.pos.z + nz * delta };
          V2.set(edge.x - player.pos.x, 0, edge.z - player.pos.z).applyQuaternion(cam.quaternion.clone().invert());
          this.d.overlay.direction(V2.x, -V2.z, 3);
        } else direction(z.shape.pos, m.severity);
      }
      add(
        z.shape,
        m,
        z.delayLeft > 0 ? clamp01(1 - z.delayLeft / Math.max(0.001, z.delay)) : 1,
        (m.verb === 'spread' && z.followId === this.playerId) || m.verb === 'soak' || m.verb === 'stack',
        z.delayLeft <= 0,
        zoneLook(z.def.visual, z.school, false).pattern,
        order,
      );
    }
    this.clarity.attention.update(
      dt,
      world.entities.some((e) => e.team === 'party' && e.inCombat) || marks.length > 0,
      urgent,
    );
    // The existing HUD vignette owns low health.
    D.setMasks(this.clarity.hazards);
    for (const h of marks.sort((a, b) => a.priority - b.priority)) {
      const { mark, shape } = h;
      const pips =
        mark.verb === 'stack' || mark.verb === 'soak'
          ? world.entities.filter((e) => e.team === 'party' && e.alive && pointInShape(shape, e.pos)).length
          : 0;
      let gapEnd = 0;
      if (mark.verb === 'gap' && shape.kind === 'line') {
        const sx = Math.sin(shape.yaw),
          sz = Math.cos(shape.yaw);
        for (const peer of marks) {
          if (peer === h || peer.mark.verb !== 'gap' || peer.shape.kind !== 'line' || peer.shape.yaw !== shape.yaw)
            continue;
          const dx = peer.shape.pos.x - shape.pos.x,
            dz = peer.shape.pos.z - shape.pos.z;
          if (Math.abs(dx * sz - dz * sx) > 0.15) continue;
          const along = dx * sx + dz * sz;
          if (along > 0 && along - (shape.length ?? 0) <= 5.2) {
            gapEnd = 1;
            break;
          }
          if (along < 0 && -along - (peer.shape.length ?? 0) <= 5.2) {
            gapEnd = -1;
            break;
          }
        }
      }
      D.next()
        ?.look(h.armed ? DS.zone : DS.teleHostile, C1.setHex(DANGER_FILL), C2.setHex(DANGER_RIM), h.p, 1, {
          hostile: true,
          layer: 3,
          verb: mark.verb,
          severity: mark.severity,
          pips,
          urgent: !h.priority,
          pattern: h.pattern,
          seed: h.order,
          secondary: mark.also,
          rankRims: h.rankRims,
          gapEnd,
          fill: mark.severity === 1 && this.distToPlayer(shape.pos.x, shape.pos.z) > 20 ? 0 : 1,
        })
        .resolved(shape);
    }
  }

  private delayed = new Map<number, Stamp>();
  private braceTick = new Map<number, number>();
  private wavesOrderAbility(id?: string) {
    return !!id && /\.(turn|wax|procession|toll|ropes|ripple)$/.test(id);
  }
  private propCounts = new Map<number, number>();
  private totalProps = 0;
  private propFrame(z: Zone, e: ReplicatedEntity, s: VfxSignature | undefined, dt:number) {
    const P = this.cfx.props,
      vis = z.def.visual,
      hawk = vis === 'hawk_follow' || (s?.classKey === 'hawkreeve' && s.form === 'call');
    const pool = hawk
      ? P.hawk
      : vis === 'fiend_latch'
        ? P.fiend
        : vis === 'fiend_colossus'
          ? P.colossus
          : vis === 'snare_jaw'
            ? P.jawBase
            : vis === 'snare_cask'
              ? P.cask
              : vis === 'storm_crown'
                ? P.greatPost
                : vis === 'storm_post'
                  ? P.post
                  : undefined;
    const binding=!!z.def.bound || vis==='hawk_circle';
    if (!binding && !pool && s?.form !== 'post' && s?.form !== 'call' && s?.form !== 'trap') return;
    const own = e.id === this.playerId,
      pos = z.shape.pos,
      body = hawk ? 0xf0d890 : (s?.body ?? FRIENDLY_TEAL),
      ground = this.ground(pos.x, pos.z),
      radius = 0.66;
    const d = this.d.decals,
      angle = Math.atan2(e.pos.x - pos.x, e.pos.z - pos.z),
      remaining = z.timeLeft <= 2 ? 2 : Math.max(3, Math.ceil((12 * z.timeLeft) / Math.max(0.01, z.duration)));
    for (let k = 0; k < (own ? 2 : 1); k++)
      d.next()
        ?.look(DS.owner, C1.setHex(body), C1, 1, own ? 0.8 : 0.4, { layer: 2, seed: remaining, pattern: own ? 1 : 0 })
        .shape(DK.circle, pos.x, pos.z, angle, radius + k * 0.13);
    const age = z.delayLeft > 0 ? z.delay - z.delayLeft : z.delay + z.duration - z.timeLeft;
    if (age < 0.6)
      this.beamLine(
        pos.x,
        ground + 0.45,
        pos.z,
        e.pos.x,
        this.ground(e.pos.x, e.pos.z) + 0.6,
        e.pos.z,
        0.024,
        C1.setHex(body).multiplyScalar(0.5),
        0.025,
      );
    const n = this.propCounts.get(e.id) ?? 0;
    if (binding) {
      const visible=n<2 && this.totalProps<8;
      if (visible) { this.propCounts.set(e.id,n+1); this.totalProps++; }
      const alpha=this.clarity.overlap(pos,0)<2 ? .35 : own ? 1 : .65;
      this.cfx.zoneFrame(z,dt,visible?alpha:0);
      return; // One renderer owns the creature; keep clarity's owner mark and effect budget above.
    }
    if (!pool || n >= 2 || this.totalProps >= 8) return;
    this.propCounts.set(e.id, n + 1);
    this.totalProps++;
    const it = pool.next();
    if (!it) return;
    it.group.position.set(pos.x, ground + (hawk ? 0.78 : 0), pos.z);
    it.group.rotation.y = e.yaw;
    it.group.scale.setScalar(
      hawk
        ? 0.92
        : vis === 'fiend_colossus'
          ? 0.24
          : vis === 'fiend_latch'
            ? 0.5
            : vis === 'storm_crown'
              ? 0.33
              : vis === 'storm_post'
                ? 0.6
                : 0.7,
    );
    const opacity = this.clarity.overlap(pos, 0) < 2 ? 0.35 : own ? 1 : 0.65;
    it.bodyMat.opacity = opacity;
    it.bodyMat.color.setHex(vis?.startsWith('fiend') ? 0xc8325a : 0xffffff);
    if (it.glowMat) {
      it.glowMat.opacity = opacity;
      it.glowMat.color.setScalar(own ? 0.52 : 0.32);
    }
  }

  private zoneState(z: Zone): ZoneState {
    let st = this.zones.get(z.id);
    if (!st) {
      const healing = z.def.onTick.some((e) => e.type === 'heal' || e.type === 'shield');
      st = {
        seen: this.frame,
        armT: 0,
        acc: 0,
        sk: 0,
        a: 0,
        b: 0,
        x: 0,
        z: 0,
        yaw: 0,
        look: dangerTint(zoneLook(z.def.visual, z.school, healing), z.team === 'hostile'),
        hostile: z.team === 'hostile',
        heal: healing,
        seed: (z.id * 0.37) % 7,
      };
      this.zones.set(z.id, st);
    }
    const c = st as unknown as ShapeCache;
    shapeOf(z.shape, c);
    return st;
  }

  update(world: WorldView, simDt: number, realDt: number, alpha: number, depth=1): void {
    this.frame++;
    const player = world.getEntity(this.playerId);
    if (player) this.focus = player.pos;
    this.d.decals.reduceMotion = !!this.d.settings().reduceMotion;
    this.d.decals.reduceFlash = !!this.d.settings().reduceFlash;
    this.d.numbers.reduceMotion = !!this.d.settings().reduceMotion;
    this.d.add.priority = 6;
    this.clarity.begin(world.time);
    this.signatures.particleScale = this.d.add.scale;
    this.signatures.begin();
    this.hostileFrame(world, player, realDt, depth);
    this.axisEffects.update(simDt,world,this.playerId);
    this.referenceCasts.update(simDt, world, this.d.settings(), this.playerId);
    this.contacts.update(simDt);
    const settings=this.d.settings(), detail=settings.quality!=='low' && settings.fxDensity!=='essential';
    this.fragments.setDetail(settings);
    this.fragments.update(simDt,detail?this.d.camera.camera:undefined,(this.d.renderer??this.d.native?.renderer)?.domElement.height,
      settings.dynamicShadows!=='off' && !this.clarity.hazards.length && this.clarity.attention.state!=='hush',
      !!this.d.native && detail && realDt===0 && simDt===0);
    this.nativeTimeline.update(simDt,world,this.d.actors,!!this.d.settings().reduceFlash,this.axisEffects.paintedFlights);
    this.signatures.update(simDt, this.focus, this.clarity, this.d.settings());
    this.alertBudget = Math.min(6, this.alertBudget + realDt * 8);
    const D = this.d.decals;
    const A = this.d.add;
    const N = this.d.norm;
    const pScale = A.scale;
    const steps = this.lastTick < 0 ? 0 : world.tick - this.lastTick;
    this.lastTick = world.tick;

    // Arena wear stays under the portal and encounter signals.
    const layout = world.layout;
    for (const room of layout.rooms) {
      if (room.kind !== 'arena' && room.kind !== 'boss' && room.kind !== 'miniboss') continue;
      const r = Math.min(room.maxX - room.minX, room.maxZ - room.minZ) * 0.32;
      D.next()
        ?.look(DS.arenaWear, C1.setHex(layout.theme.floor), C2.setHex(layout.theme.trim), 1, .36 * this.clarity.attention.gain)
        .shape(DK.circle, room.center.x, room.center.z, 0, r);
    }
    if (this.dungeon) {
      for (const p of this.dungeon.portals) {
        const fl = p.flare > 0 ? p.flare : 0.32 * this.clarity.attention.gain;
        D.next()
          ?.look(
            p.flare > 0 ? DS.teleHostile : DS.owner,
            C1.setHex(p.flare > 0 ? DANGER_FILL : 0x6c7182),
            C2.setHex(p.flare > 0 ? DANGER_RIM : 0x6c7182),
            1,
            fl,
            { layer: 1, seed: 12, fill: 0 },
          )
          .shape(DK.circle, p.pos.x, p.pos.z, 0, 1.4);
      }
      const bm = this.dungeon.beaconMarker();
      if (bm) {
        const dist = this.distToPlayer(bm.x, bm.z);
        if (dist <= 40)
          this.d.glyphs.add(
            bm.x,
            this.ground(bm.x, bm.z) + 1.1,
            bm.z,
            dist <= 12 ? 0.72 : 0.4,
            dist <= 12 ? 29 : GLYPH.diamond,
            C1.setHex(FRIENDLY_GOLD),
            bm.alpha * (this.clarity.attention.state === 'hush' ? 0.6 : 1),
          );
      }
    }

    for (const e of world.entities) {
      const v = this.d.actors.get(e.id);
      if (!v) continue;
      v.bodyCeiling.value =
        e.team === 'party' && this.clarity.attention.state !== 'calm' ? (e.id === this.playerId ? 0.47 : 0.3) : 100;
      v.uniforms.uBreak.value = 0;
      v.statusTint.setRGB(0, 0, 0);
      v.veilT = 0;
      if (!v.group.visible) continue;
      // telegraphs (exact resolved shapes from the sim)
      const a = e.alive ? e.action : null;
      if (a && (a.phase === 'windup' || a.phase === 'channel')) {
        const sig = playerSignature(a.abilityId);
        if (e.team === 'party' && sig) {
          const v = this.stamp(sig, e, a.abilityId, a.aimPoint, a.yaw, a.targetId);
          v.windup = a.phase === 'windup';
          v.phase = clamp01(a.t / Math.max(0.001, a.duration));
          this.signatures.draw(v, this.focus, this.clarity, this.d.settings());
        } else this.casting(e, v, a.phase === 'channel' ? 1 : clamp01(a.t / Math.max(0.001, a.duration)), simDt);
      }
      if (e.team === 'hostile' && e.alive && e.inCombat) {
        const onMe = e.targetId === this.playerId;
        const target = e.targetId === null ? undefined : world.getEntity(e.targetId);
        const bearing = target ? Math.atan2(target.pos.x-v.x, target.pos.z-v.z) : v.yaw;
        D.next()
          ?.look(DS.hostileBase, C1.setHex(onMe ? 0xb6442b : 0x9d7249), C2.setHex(onMe ? 0xffaa76 : 0xf0cb8e), 1, .94, {layer: 2, pattern: onMe ? 1 : 0})
          .shape(DK.circle, v.x, v.z, bearing, e.radius + .24);
        if (!onMe && e.targetId !== null && player?.role === 'tank' && world.getEntity(e.targetId)?.team === 'party')
          this.d.glyphs.add(v.x, v.topY() + 0.7, v.z, 0.48, verbTile('switch'), C1.setHex(INSTRUCT_COLOR), 1);
      }

      if (e.downed) this.d.glyphs.add(v.x, v.topY() + 0.65, v.z, 0.5, GLYPH.cross, C1.setHex(HEAL_COLOR), 1);
      else if (
        e.team === 'party' &&
        e.id !== this.playerId &&
        e.hp / e.stats.maxHp < (player?.role === 'healer' ? 0.35 : 0.2)
      )
        this.d.glyphs.add(v.x, v.topY() + 0.65, v.z, 0.5, GLYPH.ring, C1.setHex(HEAL_COLOR), 1);
      if (e.team === 'hostile' && e.alive && /oathsworn|reflection|squire/.test(e.defId))
        this.d.glyphs.add(v.x, v.topY() + 0.65, v.z, 0.5, verbTile('switch'), C1.setHex(INSTRUCT_COLOR), 1);
      // rings: party identity, current target
      if (e.team === 'party' && e.alive) {
        const role = e.role ?? 'dps';
        D.next()
          ?.look(
            DS.shock,
            C1.setHex(ROLE_COLOR[role]).multiplyScalar(e.id === this.playerId ? 0.9 : 0.6),
            C1,
            1,
            e.id === this.playerId ? 0.7 : 0.45,
            { additive: true },
          )
          .shape(DK.circle, v.x, v.z, 0, e.radius + 0.32, 0.04);
      }
      if (player && player.targetId === e.id && e.alive) {
        const hostileT = e.team === 'hostile';
        D.next()
          ?.look(DS.target, C1.setHex(hostileT ? 0xffc878 : FRIENDLY_TEAL).multiplyScalar(0.8), C1, 1, 0.82, {
            layer: 2,
          })
          .shape(DK.circle, v.x, v.z, 0, e.radius * 0.9 + 0.45);
      }
      if ((e.tier === 'boss' || e.tier === 'miniboss') && e.alive) {
        D.next()
          ?.look(DS.disc, C1.setHex(DANGER_FILL).multiplyScalar(0.35), C1, 1, 0.35, { layer: 0 })
          .shape(DK.circle, v.x, v.z, 0, e.radius * 1.8 + 1);
        if (v.stepped && v.scale >= 1.6) {
          N.burst(v.x, v.gy + 0.15, v.z, C2.setHex(0x6a625a), 6, 2, DUST, { up: 0.2, flat: true, radius: e.radius });
          const dPl = this.distToPlayer(v.x, v.z);
          if (dPl < 14) this.d.camera.addTrauma(0.06 * (1 - dPl / 14));
        }
      }
      if(player&&e.team==='hostile'&&e.alive&&this.distToPlayer(v.x,v.z)<=30){const mode=this.d.settings().enemySigns;const signs=signStrip(e,player.role??'dps',depth,'plate',player.targetId===e.id,mode);
        const crest=e.tags.includes('rank.great')?'mech.rank.great':e.tags.includes('rank.duty')?'mech.rank.duty':null;
        if(crest&&mode!=='off')signs.unshift(crest);signs.forEach((token,i)=>{const dx=(i-(signs.length-1)/2)*.38;this.d.glyphs.add(v.x+dx*Math.cos(this.d.camera.yaw),v.topY()+.55,v.z-dx*Math.sin(this.d.camera.yaw),.34,42+atlasSigns.indexOf(token),C1.setHex(0xff5a36),.94);});}
      const dormant = e.statuses.some((s) => s.id === 'st.e.dormant');
      if (e.alive && dormant && this.distToPlayer(v.x, v.z) <= 14) {
        D.next()
          ?.look(DS.target, C1.setHex(0x986eb4), C1, 1, 0.48, { layer: 1 })
          .shape(DK.circle, v.x, v.z, 0, e.radius + 0.35);
      }
      if(e.alive && e.tags.some(tag=>tag.startsWith('summoner:')))this.d.glyphs.add(v.x,v.topY()+.65,v.z,.3,GLYPH.diamond,C1.setHex(0xffb340),1);
      if (e.alive && e.tags.some((tag) => tag.startsWith('court:')))
        this.d.glyphs.add(v.x, v.topY() + 0.6, v.z, 0.28, GLYPH.diamond, C1.setHex(0xb193c4), 0.7);
      const skin = e.visual.surface?.skin;
      if (
        e.alive &&
        skin?.startsWith('ghost') &&
        !e.statuses.some((s) => s.id === 'st.petrified' || s.id === 'st.frozen')
      ) {
        const water = skin === 'ghost_water',
          fire = skin === 'ghost_fire';
        const glow = C1.setHex(water ? 0xab95c7 : fire ? 0xbd8552 : 0x9b85ba).multiplyScalar(0.26);
        D.next()
          ?.look(water ? DS.shock : DS.disc, glow, glow, 1, 0.24, { additive: true })
          .shape(DK.circle, v.x, v.z, 0, e.radius * (water ? 1.4 + 0.15 * Math.sin(v.animT * 4) : 1.6), 0.045);
        if ((fire || water) && countFor(4 * pScale, simDt))
          A.emit(
            v.x + e.radius * 0.55,
            v.chestY(),
            v.z,
            0,
            fire ? 0.7 : -0.65,
            0,
            C2.setHex(fire ? 0xf1a04a : 0xb1c8db),
            fire ? EMBER : MOTE,
            0.5,
            0.45,
          );
      }
      if (e.alive) this.auras(e, v, simDt, pScale);
    }

    this.propCounts.clear();
    this.totalProps = 0;
    // zones
    for (const z of world.zones) {
      if (z.team === 'hostile') continue;
      if(z.def.wash){
        D.next()?.look(DS.teleFriendly,C1.setHex(FRIENDLY_TEAL),C2.setHex(HEAL_COLOR),1,.78,{
          layer:1,fill:this.clarity.overlap(z.shape.pos)<2?0:.48,
        }).resolved(z.shape);
        continue;
      }
      const owner = world.getEntity(z.ownerId),
        sig = playerSignature(z.abilityId);
      if (!owner) continue;
      this.propFrame(z, owner, sig, simDt);
      if(z.def.bound?.hold==='post' && z.delayLeft>0){
        D.next()?.look(DS.teleFriendly,C1.setHex(FRIENDLY_TEAL),C2.setHex(0xc18c72),1-z.delayLeft/z.delay,.55,{layer:1,fill:this.clarity.overlap(z.shape.pos)<2?0:.5}).resolved(z.shape);
      }
      if (!sig && z.def.visual !== 'hawk_follow') {
        const heal = z.def.onTick.some((f) => f.type === 'heal'),
          c = heal ? HEAL_COLOR : FRIENDLY_TEAL;
        D.next()
          ?.look(DS.teleFriendly, C1.setHex(c), C1, 1, 0.6, {
            layer: 1,
            fill: this.clarity.overlap(z.shape.pos) < 2 ? 0 : 0.5,
          })
          .resolved(z.shape);
      }

      if (sig && z.abilityId) {
        const v = this.stamp(sig, owner, z.abilityId, z.shape.pos, z.shape.yaw, z.followId);
        v.x = z.shape.pos.x;
        v.z = z.shape.pos.z;
        v.y = this.ground(v.x, v.z) + 0.09;
        v.ground = true;
        if (sig.form === 'skyfall') {
          if (z.delayLeft <= 0) continue;
          this.delayed.set(z.id, { ...v, width: z.shape.radius ?? 1, reach: z.shape.radius ?? 1 });
          v.windup = true;
        }
        v.phase =
          z.delayLeft > 0
            ? 1 - z.delayLeft / Math.max(0.001, z.delay)
            : 1 - z.tickLeft / Math.max(0.001, z.def.interval ?? 0.5);
        v.width = z.shape.radius ?? z.shape.outer ?? z.shape.width ?? 1;
        v.reach = z.shape.length ?? v.width;
        if (sig.form === 'call') {
          v.width = v.reach = 0.6;
          v.opacity = 0.45;
        }
        if (sig.form === 'post') {
          v.height = 1.25;
        }
        if (z.def.trap && z.delayLeft > 0) v.opacity = 0.4;
        if (sig.tint === 'heal' && player && player.hp / player.stats.maxHp < 0.5 && this.distToPlayer(v.x, v.z) < 12)
          v.own = true;
        const admitted = this.signatures.draw(v, this.focus, this.clarity, this.d.settings());
        if (admitted && ['field', 'wall', 'trap', 'bloom'].includes(sig.form)) {
          // The conformed gameplay boundary shares its signature's LOD and overlap budget.
          const alpha = (v.own ? .56 : .33) * admitted.alpha * (v.opacity ?? 1);
          D.next()?.look(DS.teleFriendly, C1.setHex(signatureTint(sig, owner.role ?? 'dps')), C1, v.phase, alpha,
            { layer: 1 }).resolved(z.shape);
        }
      }
    }
    this.updateProjectiles(world, steps, alpha, simDt);
    this.signatures.end();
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
    if (
      a?.phase === 'windup' &&
      (look.cast === 'charge_glow' ||
        (e.team === 'hostile' && a.telegraph) ||
        (look.school !== 'physical' && look.cast !== 'none'))
    ) {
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
      t.x = hand.x;
      t.y = hand.y;
      t.z = hand.z;
      t.x2 = e.pos.x + Math.sin(yaw) * L;
      t.y2 = v.chestY();
      t.z2 = e.pos.z + Math.cos(yaw) * L;
      t.a = 0.12;
      t.color.copy(C1);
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
        const hand = v.hasFocus()
          ? v.castPoint(V1)
          : v.socket(v.tpl.archetype === 'humanoid' && v.weapon !== 'staff' ? 'handL' : 'handR', V1);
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
        for (let i = 0; i < n; i++)
          A.emit(
            hand.x + (Math.random() - 0.5) * 0.4,
            hand.y + Math.random() * 0.4,
            hand.z + (Math.random() - 0.5) * 0.4,
            0,
            0.8,
            0,
            C1,
            MOTE,
            0.5,
            0.6,
          );
        break;
      }
      case 'ground_rune':
        this.d.decals
          .next()
          ?.look(DS.sigil, C1.multiplyScalar(0.6), C2.setHex(look.color).multiplyScalar(1.4), p, 0.9, {
            additive: true,
            layer: 1,
          })
          .shape(DK.circle, v.x, v.z, 0, 1.3 * v.scale);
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

  private huntMark(id:number,strength:number){
    const target=this.d.actors.get(id);
    if(target)this.d.glyphs.add(target.x,target.topY()+.72,target.z,.65,42+atlasSigns.indexOf('mech.sign.hunt'),C1.setHex(INSTRUCT_COLOR),strength);
    return target;
  }

  private auras(e: ReplicatedEntity, v: ActorView, dt: number, pScale: number): void {
    const A = this.d.add;
    const N = this.d.norm;
    let primerCount = 0;
    let stun = e.stunned || (e.id === this.playerId && (e.rooted || e.silenced));
    let ward = false;
    if(e.fixation && e.fixation.until>(this.world?.time??0)){
      const target=this.huntMark(e.fixation.targetId,1), tether=target && this.beams.next();
      if(tether && target){
        tether.position.set(v.x,v.chestY(),v.z);
        const end=V2.set(target.x,target.chestY(),target.z);
        tether.lookAt(end);
        tether.scale.set(.055,.055,tether.position.distanceTo(end));
        tether.material.uniforms.uColor.value.setHex(INSTRUCT_COLOR);
        tether.material.uniforms.uAlpha.value=this.d.settings().reduceFlash?.42:.78;
      }
    }
    if (e.statuses.some((s) => s.id === 'st.petrified')) return;
    if (e.statuses.some((s) => s.id === 'st.phased'))
      this.d.glyphs.add(v.x, v.topY() + 0.65, v.z, 0.38, GLYPH.diamond, C1.setHex(0xb9a7ce), 1);
    const top = v.topY();
    const chest = v.chestY();
    const chestH = v.chestH();
    const topH = v.topH();
    const frozen=e.statuses.find(s=>hasStatusDef(s.id) && getStatus(s.id).surface==='frozen');
    if(frozen)this.nativeTimeline.frozen.add(e.id,v.x,v.gy,v.z,e.radius,topH,frozen.duration-frozen.timeLeft,frozen.timeLeft);
    for (const st of e.statuses) {
      const sl = this.d.looks.status(st.id);
      const guard=hasStatusDef(st.id) && getStatus(st.id).guardSurface;
      if(guard){
        const source=guard==='covered' && st.srcId!==null?this.d.actors.get(st.srcId):v;
        this.nativeTimeline.guards.add(guard,v.x,v.gy,v.z,source?.yaw??v.yaw,e.radius,topH,st.timeLeft,this.d.settings().reduceFlash);
      }
      if (sl.vfx === 'binding' || sl.vfx === 'mouthSeal') {
        const mouth = sl.vfx === 'mouthSeal';
        const closing = 1-clamp01((st.duration-st.timeLeft)/.25);
        const size = (mouth ? .21 : .48) * v.scale * (1+.5*closing);
        const y = mouth ? top-.22*v.scale : v.gy+.23*v.scale;
        const yaw = mouth ? this.d.camera.yaw : e.yaw;
        const dx = Math.cos(yaw)*size, dz = -Math.sin(yaw)*size;
        const lift = mouth ? .09*v.scale : .35*v.scale;
        const color = C1.setHex(AURA_COLOR[sl.vfx]).multiplyScalar(this.d.settings().reduceFlash ? .43 : .86);
        // Attach the crossed seal to the mouth and wrap the lower strands around both ankles.
        for (const side of [-1,1]) {
          const strand=this.beams.next();
          if(!strand)break;
          const depth=mouth ? -.19*v.scale : side*size*.42;
          const x=v.x+Math.sin(yaw)*depth, z=v.z+Math.cos(yaw)*depth;
          strand.position.set(x-side*dx,y-lift*.5,z-side*dz);
          const end=V2.set(x+side*dx,y+lift*.5,z+side*dz);
          strand.lookAt(end);
          strand.scale.set(.045*v.scale,.045*v.scale,strand.position.distanceTo(end));
          strand.material.uniforms.uColor.value.copy(color);
          strand.material.uniforms.uAlpha.value=.88;
        }
        continue;
      }
      if (st.id === 'st.staggered') stun = true;
      if (st.id === 'st.staggered' || (st.id === 'st.bared' && (st.breakUntil ?? 0) > (this.world?.time ?? 0))) {
        if (e.tier === 'boss' || e.tier === 'miniboss') {
          v.uniforms.uBreak.value = clamp01(st.timeLeft);
          this.d.decals
            .next()
            ?.look(DS.owner, C1.setHex(0xffe7a0), C1, 1, 0.9, { seed: 5 })
            .shape(DK.circle, v.x, v.z, 0, e.radius + 0.35);
        }
      }
      if (sl.vfx === 'enrage') {
        if (st.id === 'st.boss.enrage') {
          v.statusTint.r += 0.24;
          this.d.glyphs.add(v.x, top + 0.45, v.z, 0.56, 31, C1.setHex(DANGER_RIM), 1);
        } else if (e.team === 'hostile') {
          const haste = /quicken|stoked|tailwind/.test(st.id);
          this.d.glyphs.add(
            v.x,
            haste ? v.gy + 0.2 : chest,
            v.z,
            0.46,
            haste ? 32 : 33,
            C1.setHex(INSTRUCT_COLOR),
            0.8,
          );
        }
        continue;
      }

      if (
        sl.primer &&
        primerCount <
          (e.action?.phase === 'windup' || e.statuses.some((s) => s.id === 'st.boss.stack' || s.id === 'st.boss.spread')
            ? 2
            : 3)
      ) {
        const tile = PRIMER_GLYPH[sl.primer] ?? GLYPH.diamond;
        const p = this.player();
        const opportunity =
          p?.targetId === e.id &&
          anySlotAction(p,(a) => detonationReady(p,a,e,[sl.primer!],this.world!));
        const off = (primerCount - 0.5 * (Math.min(3, this.countPrimers(e)) - 1)) * 0.42;
        const bob = Math.sin(v.animT * 3 + primerCount) * 0.05;
        const pulse = st.timeLeft < 1.2 ? 0.68 + 0.32 * clamp01(st.timeLeft / 1.2) : 1;
        this.d.glyphs.add(
          v.x + off * Math.cos(this.d.camera.yaw),
          top + 0.75 + bob,
          v.z - off * Math.sin(this.d.camera.yaw),
          0.38,
          tile,
          C1.setHex(PRIMER_COLOR[sl.primer] ?? 0xffffff).multiplyScalar(1.6),
          pulse,
        );
        if (opportunity)
          this.d.glyphs.add(
            v.x + off * Math.cos(this.d.camera.yaw),
            top + 0.75 + bob,
            v.z - off * Math.sin(this.d.camera.yaw),
            0.5,
            34,
            C1.setHex(0xffe7a0),
            0.9,
          );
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
          for (let i = 0; i < n; i++)
            A.emit(
              v.x + (Math.random() - 0.5) * 0.6 * v.scale,
              v.gy + Math.random() * chestH * 1.4,
              v.z + (Math.random() - 0.5) * 0.6 * v.scale,
              0,
              0.6,
              0,
              C2,
              EMBER,
              1,
              1,
            );
          break;
        }
        case 'chill': {
          v.statusTint.g += 0.06;
          v.statusTint.b += 0.16;
          const n = countFor(6 * pScale, dt);
          C2.multiplyScalar(1.6);
          for (let i = 0; i < n; i++)
            A.emit(
              v.x + (Math.random() - 0.5) * 0.8 * v.scale,
              chest + Math.random() * 0.6,
              v.z + (Math.random() - 0.5) * 0.8 * v.scale,
              0,
              -0.3,
              0,
              C2,
              MOTE,
              1.2,
              0.6,
            );
          break;
        }
        case 'shock': {
          if (Math.random() < 6 * dt) {
            v.statusTint.r += 0.2;
            v.statusTint.g += 0.15;
            v.statusTint.b += 0.3;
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
          if (!sl.primer)
            this.d.glyphs.add(
              v.x,
              top + 1.1,
              v.z,
              0.55,
              st.id === 'st.boss.stack'
                ? verbTile('stack')
                : st.id === 'st.boss.spread'
                  ? verbTile('spread')
                  : GLYPH.mark,
              C1.setHex(hex).multiplyScalar(1.6),
              1,
            );
          break;
        default:
          break;
      }
    }
    if (stun) {
      if (e.id === this.playerId)
        this.d.decals
          .next()
          ?.look(DS.lock, C1.setHex(0x6c7182), C1, 1, 0.86, { layer: 2 })
          .shape(DK.circle, v.x, v.z, 0, e.radius + 0.29);
      this.d.glyphs.add(v.x, top + 0.4, v.z, 0.45, 30, C1.setHex(0x9da1b0), 1);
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
    const haloMat = new THREE.SpriteMaterial({
      map: this.haloTex,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
    const halo = new THREE.Sprite(haloMat);
    group.add(core, halo);
    group.visible = false;
    return {
      group,
      core,
      glowMat,
      halo,
      haloMat,
      id: -1,
      seen: 0,
      preset: 'bolt',
      size: 0.3,
      prevX: 0,
      prevZ: 0,
      currX: 0,
      currZ: 0,
      emitX: 0,
      emitZ: 0,
      startX: 0,
      startZ: 0,
      expireR: 1.5,
      spin: 0,
      hostile: false,
    };
  }

  private releaseProj(s: ProjSlot): void {
    s.group.visible = false;
    s.group.removeFromParent();
    s.id = -1;
    this.projFree.push(s);
  }

  private updateProjectiles(world: WorldView, steps: number, alpha: number, simDt: number): void {
    const A = this.d.add;
    for (const p of world.projectiles) {
      if (!Number.isFinite(p.pos.x + p.pos.z)) continue;
      const sig = playerSignature(p.abilityId);
      if (p.team === 'party' && sig && p.abilityId) {
        const owner = world.getEntity(p.ownerId);
        if (!owner) continue;
        const v = this.stamp(sig, owner, p.abilityId, p.pos, p.yaw, null);
        v.x = p.pos.x;
        v.z = p.pos.z;
        v.y = projectileFlightY(p,this.ground,v.x,v.z,v.x,v.z,true);
        v.width = 0.75;
        v.reach = sig.form === 'bolt' ? 1.7 : 0.8;
        v.phase = p.progress;
        v.projectile = true;
        this.signatures.draw(v, this.focus, this.clarity, this.d.settings());
        continue;
      }
      let s = this.proj.get(p.id);
      if (!s) {
        const free = this.projFree.pop();
        if (!free) continue;
        s = free;
        this.d.parent.add(s.group);
        s.id = p.id;
        const vis = p.def.visual;
        const preset: ProjectilePreset =
          vis && (PROJECTILE_PRESETS as readonly string[]).includes(vis)
            ? (vis as ProjectilePreset)
            : p.def.lob
              ? 'bomb'
              : p.school === 'physical'
                ? 'arrow'
                : p.school === 'frost'
                  ? 'shard'
                  : p.school === 'shadow' || p.school === 'arcane' || p.school === 'nature'
                    ? 'orb'
                    : 'bolt';
        s.preset = preset;
        s.core.geometry = this.shapes.geo[preset];
        s.core.material = this.shapes.solid[preset] ? this.solidMat : s.glowMat;
        s.size = Math.max(0.16, Math.min(1.2, p.radius));
        const thrown =
          preset === 'arrow' ||
          preset === 'axe' ||
          preset === 'bomb' ||
          preset === 'hammer' ||
          preset === 'dagger' ||
          preset === 'hunt_arrow';
        const sc =
          preset === 'wave'
            ? Math.max(0.8, p.radius * 1.2)
            : preset === 'barbed_arrow'
              ? 1.05
              : thrown
                ? 1.3
                : s.size * 0.8;
        s.core.scale.setScalar(sc);
        // hostile missiles carry more energy than friendly ones so the dodge read always wins
        const hostileP = p.team === 'hostile';
        // the later classes' missiles wear their ability's colour (starlight, cinder, candle, gilt), not the school's
        const hex =
          CLASS_PROJECTILES.has(preset) && p.abilityId
            ? this.d.looks.ability(p.abilityId).color
            : SCHOOL_COLOR[p.school];
        s.glowMat.color.setHex(hex).multiplyScalar(hostileP ? 2.0 : 1.4);
        s.haloMat.color
          .setHex(hex)
          .multiplyScalar(
            preset === 'arrow' || preset === 'axe' || preset === 'dagger' || preset === 'hunt_arrow'
              ? 0.5
              : preset === 'hammer' || preset === 'barbed_arrow'
                ? 0.6
                : hostileP
                  ? 1.0
                  : 0.35,
          );
        const hs =
          (preset === 'orb' || preset === 'brimstone'
            ? 2.2
            : preset === 'bomb'
              ? 0.9
              : preset === 'hammer'
                ? 1.2
                : 1.6) *
          s.size *
          (hostileP ? 1.6 : 1.2);
        if (hostileP) {
          s.core.geometry = this.shapes.geo.arcane_bolt;
          s.core.material = s.glowMat;
          s.core.scale.setScalar(Math.max(0.22, s.size));
          s.glowMat.color.setHex(DANGER_RIM);
          s.haloMat.color.setHex(DANGER_FILL);
        }
        s.halo.scale.set(hs, hs, 1);
        s.prevX = s.currX = s.emitX = s.startX = p.pos.x;
        s.prevZ = s.currZ = s.emitZ = s.startZ = p.pos.z;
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
      const y = projectileFlightY(p,this.ground,x,z,s.startX,s.startZ,false);
      if (p.def.lob || p.lobTarget) {
        const k = clamp01(p.progress);
        if (p.lobTarget) {
          const r = s.expireR;
          this.d.decals
            .next()
            ?.look(
              s.hostile ? DS.teleHostile : DS.teleFriendly,
              C1.setHex(s.hostile ? DANGER_FILL : FRIENDLY_TEAL),
              C2.setHex(s.hostile ? DANGER_RIM : 0xffffff),
              k,
              1,
              { layer: 3 },
            )
            .shape(DK.circle, p.lobTarget.x, p.lobTarget.z, 0, r);
        }
      }
      s.group.position.set(x, y, z);
      const yaw = Math.hypot(p.vel.x, p.vel.z) > 1e-3 ? Math.atan2(p.vel.x, p.vel.z) : p.yaw;
      s.group.rotation.set(0, finiteOr(yaw, 0), 0);
      s.spin +=
        simDt *
        (s.preset === 'axe'
          ? 18
          : s.preset === 'shard' || s.preset === 'frost_shard'
            ? 9
            : s.preset === 'bomb'
              ? 5
              : s.preset === 'hammer'
                ? 15
                : s.preset === 'dagger'
                  ? 22
                  : s.preset === 'arcane_bolt'
                    ? 6
                    : s.preset === 'gale_spark'
                      ? 14
                      : s.preset === 'brimstone'
                        ? 3
                        : 0);
      if (s.preset === 'axe' || s.preset === 'bomb' || s.preset === 'hammer' || s.preset === 'dagger')
        s.core.rotation.set(s.spin, 0, 0);
      else s.core.rotation.set(0, 0, s.spin);
      // missiles passing right in front of the lens fade out instead of flashing the whole frame
      const cam = this.d.camera.finalPos;
      const nearF = clamp01((Math.hypot(x - cam.x, y - cam.y, z - cam.z) - 1.2) / 3);
      s.haloMat.opacity =
        (s.preset === 'bomb' && !this.d.settings().reduceFlash ? 0.8 + 0.2 * Math.sin(s.spin) : 1) * nearF;
      s.core.visible = nearF > 0.25;
      // a holy bolt carries a turning sun so it reads as light, not as another orb
      if (s.preset === 'holy_bolt' && nearF > 0.05)
        this.d.glyphs.add(
          x,
          y,
          z,
          0.55 + s.size * 0.6,
          GLYPH.sun,
          C3.copy(s.glowMat.color).multiplyScalar(0.8),
          0.85 * nearF,
          s.spin + this.frame * 0.06,
        );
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
      if ((e.type === 'damage' || e.type === 'heal') && e.shape.kind === 'circle') {
        r = e.shape.radius;
        break;
      }
      if ((e.type === 'damage' || e.type === 'heal') && e.shape.kind === 'ring') {
        r = e.shape.outer;
        break;
      }
      if (e.type === 'zone' && e.shape.kind === 'circle') {
        r = e.shape.radius;
        break;
      }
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
          const r = t.flag===2 ? t.a*(1-k) : t.flag ? t.a * (0.25 + 0.75 * easeOutCubic(k * 1.4)) : t.a;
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
          D.next()
            ?.look(DS.shock, t.color, t.rim, k, (1 - k * k) * (0.4 + 0.6 * Math.min(1, t.c)), {
              additive: true,
              layer: 2,
            })
            .shape(DK.circle, t.x, t.z, 0, r, w);
          break;
        }
        case K.SHAPEFLASH:
          D.next()
            ?.look(
              t.flag === 1 ? DS.teleFriendly : DS.teleHostile,
              t.color,
              t.rim,
              1,
              (1 - k) * (t.flag === 1 ? 0.7 : 1),
              { layer: 3 },
            )
            .shape(t.sk, t.x, t.z, t.yaw, t.a, t.b);
          break;
        case K.ZONEFADE:
          D.next()
            ?.look(DS.zone, t.color, t.rim, 1, 1 - k, { pattern: t.flag, seed: t.c, layer: 1 })
            .shape(t.sk, t.x, t.z, t.yaw, t.a, t.b);
          break;
        case K.SIGIL:
          D.next()
            ?.look(
              t.flag === 1 ? DS.owner : DS.sigil,
              t.color,
              t.rim,
              Math.min(1, k * 3),
              k < 0.7 ? 1 : (1 - k) / 0.3,
              { additive: true, layer: 1 },
            )
            .shape(DK.circle, t.x, t.z, 0, t.a);
          break;
        case K.DISC:
          D.next()
            ?.look(DS.disc, t.color, t.rim, 1, 1 - k, { additive: true, layer: 2 })
            .shape(DK.circle, t.x, t.z, 0, t.a);
          break;
        case K.GLYPH: {
          const v = t.follow >= 0 ? this.d.actors.get(t.follow) : undefined;
          const e = world && t.follow >= 0 ? world.getEntity(t.follow) : undefined;
          if (!v || !e || !e.alive) {
            t.alive = false;
            break;
          }
          const motion = !this.d.settings().reduceMotion;
          const pop = motion ? 1 + Math.max(0, 0.25 - t.t) * 2.4 : 1;
          this.d.glyphs.add(
            v.x,
            v.topY() + .75 + (motion ? Math.min(.24,t.t*.24) : 0),
            v.z,
            0.5 * pop,
            t.flag,
            t.color,
            k < 0.7 ? 1 : (1 - k) / 0.3,
          );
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
    this.nativeTimeline.frozen.begin();
    this.nativeTimeline.guards.begin();
    this.impacts.begin();
    this.arcs.begin();
    this.beams.begin();
    this.shells.begin();
    this.pillars.begin();
  }
  end(): void {
    this.cfx.end();
    this.charges.end();
    this.nativeTimeline.frozen.end();
    this.nativeTimeline.guards.end();
    this.impacts.end();
    this.arcs.end();
    this.beams.end();
    this.shells.end();
    this.pillars.end();
  }

  /** One actual mesh per detached pool is sufficient because all its slots share a shader. */
  shaderSamples(): THREE.Object3D[] {
    const pools = [this.arcs, this.beams, this.shells, this.pillars, this.charges, this.impacts];
    const samples: THREE.Object3D[] = [
      ...pools.map(pool => pool.meshes[0]), ...this.cfx.shaderSamples(), ...this.d.decals.shaderSamples(!!this.d.native),
      ...this.nativeTimeline.shaderSamples(), ...this.axisEffects.shaderSamples(!!this.d.native && this.d.settings().quality==='high'), this.signatures.shaderSample,
    ];
    if (!this.d.add.mesh.visible) samples.push(this.d.add.mesh);
    if (this.d.native) samples.push(this.d.norm.mesh, this.contacts.mesh, ...this.d.numbers.shaderSamples());
    if (this.d.native && this.d.settings().quality==='high') samples.push(...this.shells.meshes.slice(1));
    if (!this.d.native) samples.push(...this.referenceCasts.shaderSamples());
    const projectile = this.projFree.at(-1);
    if (projectile) samples.push(projectile.group);
    return samples;
  }

  /** make every pooled mesh visible once so all programs compile during warm-up */
  warm(): void {
    for (const pool of [this.arcs, this.beams, this.shells, this.pillars, this.charges, this.impacts]) {
      pool.begin();
      pool.next();
    }
    this.cfx.warm();
    const s = this.projFree[this.projFree.length - 1];
    if (s) { this.d.parent.add(s.group); s.group.visible = true; }
  }
  unwarm(): void {
    this.end();
    for (const s of this.projFree) { s.group.visible = false; s.group.removeFromParent(); }
  }

  dispose(): void {
    this.referenceCasts.dispose();this.axisEffects.dispose();
    this.contacts.dispose();
    this.fragments.dispose();
    this.nativeTimeline.dispose();
    this.signatures.dispose();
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
