import {sceneryReady} from '../scenes/assets';
import {coverageProbe} from './coverageProbe';
/**
 * Development harness for the view: boots a real session (autoplay party) in a bare page and exposes a frame-stepped
 * driver on window.__viewHarness so headless browsers can stage deterministic scenes and screenshots.
 * Not part of the game bundle (src/main.ts never imports it).
 */
import { allEnemies } from '../../core/registry';
import { dragRadiansPerPixel } from '../../core/cameraControl';
import { SIM_DT } from '../../core/types';
import type { ClassKey, Entity, IGameSession, IView, RunOptions, Settings, SimEvent, Vec2 } from '../../core/types';
import { specRole } from '../../core/specs';
import { meta } from '../../meta';
import { HitStop } from '../../game/feel';
import { runSelfTests } from '../../game/selfTests';
import { createSession } from '../../game/session';
import { defaultSettings, newProfile } from '../../meta/profile';
import { listDungeons } from '../../run';
import { cameraBlocked } from '../camera';
import { createCanvasView } from '../index';

type Until = 'windup' | 'projectile' | 'zone' | 'combo' | 'damage' | 'arming';

class Harness {
  readonly sceneryReady = sceneryReady;
  session: IGameSession | null = null;
  settings: Settings = { ...defaultSettings(), quality: 'medium' };
  private acc = 0;
  private readonly hitStop = new HitStop();
  cameraViolations = 0;
  frameCount = 0;
  eventCounts: Record<string, number> = {};
  private lastEvents: SimEvent[] = [];
  /** while true, frames() renders without stepping the sim (still shots) */
  frozen = false;

  constructor(readonly canvas: HTMLCanvasElement, readonly view:IView) {
    this.view.init(canvas, this.settings);
    this.view.resize(window.innerWidth, window.innerHeight);
  }

  dungeons(): string[] {
    return listDungeons().map((d) => d.id);
  }

  start(
    opts: {
      depth?: number;
    dungeonId?: string;
      seed?: number;
      role?: 'tank' | 'dps' | 'healer';
      classKey?: ClassKey;
      spec?: RunOptions['spec'];
      loadout?: RunOptions['loadout'];
      companions?: RunOptions['companions'];
      autoplay?: boolean;
      quality?: Settings['quality'];
    } = {},
  ): string {
    if (opts.quality) this.setQuality(opts.quality);
    this.frozen = false;
    const dungeonId = opts.dungeonId ?? listDungeons()[0].id;
    const profile = newProfile(this.settings);
    const classKey = opts.classKey ?? opts.role ?? 'dps';
    const spec = opts.spec ?? 0;
    this.session = createSession(
      {
        dungeonId,
        depth: opts.depth ?? 2,
        role: specRole({ classKey, spec }),
        classKey,
        spec,
        loadout: opts.loadout,
        companions: opts.companions,
        partyMode: 'party',
        autoplay: opts.autoplay ?? true,
        seed: opts.seed ?? 7,
      },
      profile,
    );
    this.view.setSession(this.session);
    this.acc = 0;
    return dungeonId;
  }

  /** start a session on this dungeon unless one is already running there (shot tables reuse one session) */
  ensure(dungeonId: string, quality?: Settings['quality']): void {
    if (quality && quality !== this.settings.quality) this.setQuality(quality);
    if (this.session && this.session.options.dungeonId === dungeonId) return;
    this.start({ dungeonId, quality });
  }

  stop(): void {
    this.view.setSession(null);
    this.session = null;
  }

  setQuality(q: Settings['quality']): void {
    this.settings = { ...this.settings, quality: q };
    this.view.applySettings(this.settings);
  }

  /** advance n rendered frames of dt seconds each (sim stepped at its fixed rate underneath) */
  frames(n: number, dt = 1 / 60, renderEvery = 1): number {
    const s = this.session;
    for (let i = 0; i < n; i++) {
      const events: SimEvent[] = [];
      let simDt = 0;
      if (s && !this.frozen) {
        this.view.look(0, 0, 0);
        this.view.getAim();
        const scale = this.hitStop.update(dt);
        simDt = dt * scale;
        this.acc += simDt;
        let ticks = 0;
        while (this.acc >= SIM_DT && ticks < 8) {
          for (const ev of s.step()) events.push(ev);
          this.acc -= SIM_DT;
          ticks++;
        }
        if (events.length) {
          this.hitStop.onEvents(events, s);
          this.view.handleEvents(events);
          for (const ev of events) this.eventCounts[ev.type] = (this.eventCounts[ev.type] ?? 0) + 1;
        }
      }
      this.lastEvents = events;
      if (renderEvery <= 1 || this.frameCount % renderEvery === 0 || i === n - 1)
        this.view.render(
          dt * Math.max(1, renderEvery),
          simDt * Math.max(1, renderEvery),
          s ? Math.min(this.acc / SIM_DT, 1) : 1,
        );
      this.frameCount++;
      if (s) {
        // 3C invariant: the lens is never inside a wall (open air over a ledge or the void is allowed)
        const c = this.view.debugState().camera;
        if (cameraBlocked(s.world.layout, c.x, c.z, c.y)) this.cameraViolations++;
      }
    }
    return this.frameCount;
  }

  private found(kind: Until): boolean {
    const s = this.session;
    if (!s) return false;
    const w = s.world;
    switch (kind) {
      case 'windup':
        return w.entities.some(
          (e) =>
            e.alive &&
            e.team === 'hostile' &&
            e.action?.phase === 'windup' &&
            !!e.action.telegraph &&
            e.action.t > e.action.duration * 0.55,
        );
      case 'projectile':
        return w.projectiles.length >= 1;
      case 'zone':
        return w.zones.some((z) => z.delayLeft <= 0);
      case 'arming':
        return w.zones.some((z) => z.delayLeft > 0);
      case 'combo':
        return this.lastEvents.some((e) => e.type === 'combo');
      case 'damage':
        return this.lastEvents.some((e) => e.type === 'damage' && !e.dot);
    }
  }

  /** step until the condition holds or maxSeconds pass; resolves the seconds it took (-1 when not found) */
  runUntil(kind: Until, maxSeconds = 60): number {
    const total = Math.ceil(maxSeconds * 60);
    for (let i = 0; i < total; i++) {
      this.frames(1, 1 / 60, 6);
      if (this.found(kind)) {
        this.frames(1);
        return i / 60;
      }
    }
    return -1;
  }

  /** walk the party forward through the run quickly (sim only, no rendering) */
  fastForward(seconds: number): void {
    const s = this.session;
    if (!s) return;
    const n = Math.ceil(seconds / SIM_DT);
    for (let i = 0; i < n; i++) s.step();
  }

  /** spawn the first boss-tier enemy a few metres ahead of the player and turn the camera towards it */
  spawnBoss(): string | null {
    const s = this.session;
    if (!s) return null;
    const def = allEnemies().find((d) => d.tier === 'boss') ?? allEnemies().find((d) => d.tier === 'miniboss');
    if (!def) return null;
    const p = s.player;
    const aim = this.view.getAim();
    const at = s.world.nearestWalkable({ x: p.pos.x + Math.sin(aim.yaw) * 8, z: p.pos.z + Math.cos(aim.yaw) * 8 }, 1.5);
    const e = s.world.spawnEnemy(def.id, at);
    s.world.alertPack(e, s.playerId);
    return def.id + ' tier ' + def.tier;
  }

  /** current camera yaw (from the aim) and a look() that turns it to `yaw` */
  turnCamera(yaw: number): void {
    const cur = this.view.getAim().yaw;
    let d = yaw - cur;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.view.look(-d / dragRadiansPerPixel(this.settings.mouseSensitivity), 0, 0);
  }

  /** put the player 0.7 m from the nearest wall and swing the camera so its boom points into that wall */
  pressAgainstWall(): { wallDist: number; yaw: number } | null {
    const s = this.session;
    if (!s) return null;
    const p = s.player;
    let best = Infinity;
    let bestYaw = 0;
    for (let k = 0; k < 32; k++) {
      const yaw = (k / 32) * Math.PI * 2;
      const d = s.world.raycast(p.pos, yaw, 30);
      if (d < best) {
        best = d;
        bestYaw = yaw;
      }
    }
    if (!Number.isFinite(best)) return null;
    const off = Math.max(0, best - 0.75);
    const to: Vec2 = { x: p.pos.x + Math.sin(bestYaw) * off, z: p.pos.z + Math.cos(bestYaw) * off };
    s.world.teleport(p, s.world.nearestWalkable(to, p.radius), bestYaw + Math.PI);
    // camera yaw looks away from the wall, so the boom (behind the camera's forward) runs into it
    this.turnCamera(bestYaw + Math.PI);
    return { wallDist: best, yaw: bestYaw };
  }

  /**
   * Still shot: freeze the sim, stand the player at (x, z) facing yaw, set the camera orbit and let it settle.
   * yaw 0 looks toward +z; pitch is radians above the horizon the camera sits (positive looks down).
   */
  pose(o: {
    x: number;
    z: number;
    yaw: number;
    pitch?: number;
    distance?: number;
    settle?: number;
  }): Record<string, unknown> | null {
    const s = this.session;
    if (!s) return null;
    this.frozen = true;
    const p = s.player;
    const at = s.world.nearestWalkable({ x: o.x, z: o.z }, p.radius);
    s.world.teleport(p, at, o.yaw);
    // one tick so the actor views pick up the new position (they only read the sim when it advances)
    s.step();
    s.step();
    const v = this.view as unknown as { debugPose(yaw: number, pitch: number, d: number): void };
    v.debugPose(o.yaw, o.pitch ?? 0.42, o.distance ?? 8.5);
    this.frames(o.settle ?? 45);
    return { at, camera: this.view.debugState().camera };
  }

  /** run the sim (no rendering) until the run reaches the room with this id; returns seconds or -1 */
  runToRoom(id: string, maxSeconds = 900): number {
    const s = this.session;
    if (!s) return -1;
    this.frozen = false;
    const n = Math.ceil(maxSeconds / SIM_DT);
    for (let i = 0; i < n; i++) {
      const r = s.run;
      if (r.rooms[r.roomIndex]?.id === id) return i * SIM_DT;
      if (r.phase === 'complete' || r.phase === 'failed') return -1;
      s.step();
    }
    return -1;
  }

  // ───────── class / preset gallery (scripts/shots-classes.mjs) ─────────

  /**
   * A still line-up for presentation shots: the first class is the player (the camera follows it), the other classes and
   * the enemies are spawned in a row beside / in front of it. Every brain is switched off, so nobody moves unless fire()
   * asks for an ability. Returns the entity ids by class key / enemy def id.
   */
  gallery(o: {
    depth?: number;
    dungeonId?: string;
    seed?: number;
    classes: ClassKey[];
    enemies?: string[];
    spacing?: number;
    enemyDist?: number;
    quality?: Settings['quality'];
  }): Record<string, number> {
    const first = o.classes[0] ?? 'tank';
    this.start({ depth:o.depth, dungeonId: o.dungeonId, seed: o.seed ?? 7, classKey: first, autoplay: false, quality: o.quality });
    const s = this.session as IGameSession;
    const w = s.world;
    const p = s.player;
    for (const e of w.party(true)) if (e.id !== p.id) w.despawn(e.id);
    p.brain = null;
    const yaw = p.yaw;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const rx = -fz;
    const rz = fx;
    const sp = o.spacing ?? 2.2;
    const ids: Record<string, number> = { [first]: p.id };
    const profile = newProfile(this.settings);
    o.classes.slice(1).forEach((cls, i) => {
      const k = (i % 2 ? -1 : 1) * Math.ceil((i + 1) / 2) * sp;
      const spec = meta.buildMemberSpec(profile, cls, { isPlayer: false, playerRole: first });
      const at = w.nearestWalkable({ x: p.pos.x + rx * k, z: p.pos.z + rz * k }, 0.6);
      const e = w.spawnPartyMember(spec, at, yaw);
      e.brain = null;
      ids[cls] = e.id;
    });
    const ed = o.enemyDist ?? 9;
    const n = o.enemies?.length ?? 1;
    (o.enemies ?? []).forEach((id, i) => {
      const k = (i - (n - 1) / 2) * 2.6;
      const at = w.nearestWalkable({ x: p.pos.x + fx * ed + rx * k, z: p.pos.z + fz * ed + rz * k }, 0.8);
      const e = w.spawnEnemy(id, at);
      e.brain = null;
      w.teleport(e, at, Math.atan2(p.pos.x - at.x, p.pos.z - at.z));
      ids[id] = e.id;
    });
    // render a little of the (brainless) sim so every actor view exists and has finished its spawn-in
    this.advance(0.8);
    return ids;
  }

  /** hard-set the camera orbit around the player (yaw 0 looks toward +z) and let it settle */
  camera(yaw: number, pitch = 0.3, distance = 6, settle = 30): void {
    const v = this.view as unknown as { debugPose(yaw: number, pitch: number, d: number): void };
    v.debugPose(yaw, pitch, distance);
    this.frames(settle);
  }

  /**
   * Make an entity use an ability now (resource topped up, cooldowns cleared), aimed at a target entity or at a point
   * dist metres ahead, then run the sim for the given seconds and freeze it there (a still mid-cast).
   */
  fire(id: number, abilityId: string, o: { targetId?: number; dist?: number; seconds?: number } = {}): boolean {
    const s = this.session;
    if (!s) return false;
    const w = s.world;
    const e = w.getEntity(id);
    if (!e) return false;
    e.resource = Math.max(e.resource, e.stats.maxResource);
    for (const a of e.abilities) {
      a.cooldownLeft = 0;
      a.lockout = 0;
      a.charges = Math.max(a.charges, a.def.charges ?? 1);
    }
    const t = o.targetId !== undefined ? w.getEntity(o.targetId) : undefined;
    const dist = o.dist ?? 8;
    const point = t
      ? { x: t.pos.x, z: t.pos.z }
      : { x: e.pos.x + Math.sin(e.yaw) * dist, z: e.pos.z + Math.cos(e.yaw) * dist };
    const yaw = Math.atan2(point.x - e.pos.x, point.z - e.pos.z);
    e.targetId = t ? t.id : null;
    const ok = w.tryUseAbility(e, abilityId, { yaw, point, targetId: t ? t.id : null });
    this.advance(o.seconds ?? 0);
    return ok;
  }

  /** run the sim (rendering every frame) for a while, then freeze */
  advance(seconds: number): void {
    this.frozen = false;
    this.frames(Math.max(1, Math.round(seconds * 60)));
    this.frozen = true;
  }

  /** put a status on an entity (stacks; self = applied by the holder itself) */
  status(id: number, statusId: string, stacks = 1, self = true): boolean {
    const w = this.session?.world;
    const e = w?.getEntity(id);
    if (!w || !e) return false;
    return !!w.applyStatus(e, statusId, { srcId: self ? e.id : null, stacks });
  }

  /** stand an entity at (x, z) facing yaw (sim frozen afterwards) */
  place(id: number, x: number, z: number, yaw: number): void {
    const w = this.session?.world;
    const e = w?.getEntity(id);
    if (!w || !e) return;
    w.teleport(e, w.nearestWalkable({ x, z }, e.radius), yaw);
    this.advance(0.05);
  }

  /**
   * Put a bare ground zone in the world (no damage): its decal is drawn exactly as a real one, which lets shots show
   * hazards over stairs and daises. Hostile by default; the owner is the player unless given.
   */
  zone(o: {
    shape:
      | { kind: 'circle'; radius: number }
      | { kind: 'ring'; inner: number; outer: number }
      | { kind: 'line'; length: number; width: number }
      | { kind: 'cone'; range: number; arcDeg: number };
    x: number;
    z: number;
    yaw?: number;
    delay?: number;
    duration?: number;
    visual?: string;
    team?: 'hostile' | 'party';
    ownerId?: number;
  }): number {
    const s = this.session;
    if (!s) return -1;
    const z = s.world.spawnZone({
      ownerId: o.ownerId ?? s.player.id,
      team: o.team ?? 'hostile',
      pos: { x: o.x, z: o.z },
      yaw: o.yaw ?? 0,
      def: {
        type: 'zone',
        at: 'self',
        shape: o.shape,
        delay: o.delay ?? 1.5,
        duration: o.duration ?? 6,
        interval: 0.5,
        onTick: [],
        visual: o.visual,
      },
    });
    return z.id;
  }

  /** dev switch for before/after shots: false draws every decal as the old single flat quad */
  conformDecals(on: boolean): void {
    const d = (this.view as unknown as { decals: { conform: boolean } | null }).decals;
    if (d) d.conform = on;
  }

  entity(id: number): Entity | undefined {
    return this.session?.world.getEntity(id);
  }

  coverageProbe() {
    return coverageProbe((this.view as unknown as { renderer: import('three').WebGLRenderer }).renderer);
  }
  renderInfo(): Record<string, unknown> {
    const v = this.view as unknown as { debugInfo(): Record<string, unknown> };
    return v.debugInfo();
  }

  loseContext(): boolean {
    const gl = (this.canvas.getContext('webgl2') ?? this.canvas.getContext('webgl')) as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) return false;
    ext.loseContext();
    (window as unknown as { __lostExt: WEBGL_lose_context }).__lostExt = ext;
    return true;
  }

  restoreContext(): boolean {
    const ext = (window as unknown as { __lostExt?: WEBGL_lose_context }).__lostExt;
    if (!ext) return false;
    ext.restoreContext();
    return true;
  }

  report(): Record<string, unknown> {
    const s = this.session;
    return {
      stats: this.view.stats(),
      debug: this.view.debugState(),
      cameraViolations: this.cameraViolations,
      frames: this.frameCount,
      entities: s?.world.entities.length ?? 0,
      hostiles: s?.world.hostiles().length ?? 0,
      projectiles: s?.world.projectiles.length ?? 0,
      zones: s?.world.zones.length ?? 0,
      events: this.eventCounts,
      selfTests: runSelfTests(s, this.view, this.hitStop),
    };
  }
}

const canvas = document.createElement('canvas');
canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block';
document.body.style.margin = '0';
document.body.style.background = '#000';
document.body.appendChild(canvas);
export const harnessReady = createCanvasView(canvas,'tool').then(surface=>{
  const harness = new Harness(surface.canvas,surface.view);
  (window as unknown as { __viewHarness: Harness }).__viewHarness = harness;
  return harness;
});
