/**
 * Development harness for the view: boots a real session (autoplay party) in a bare page and exposes a frame-stepped
 * driver on window.__viewHarness so headless browsers can stage deterministic scenes and screenshots.
 * Not part of the game bundle (src/main.ts never imports it).
 */
import { allEnemies } from '../../core/registry';
import { SIM_DT } from '../../core/types';
import type { IGameSession, IView, Settings, SimEvent, Vec2 } from '../../core/types';
import { HitStop } from '../../game/feel';
import { runSelfTests } from '../../game/selfTests';
import { createSession } from '../../game/session';
import { defaultSettings, newProfile } from '../../meta/profile';
import { listDungeons } from '../../run';
import { createView } from '../index';

type Until = 'windup' | 'projectile' | 'zone' | 'combo' | 'damage' | 'arming';

class Harness {
  readonly view: IView = createView();
  session: IGameSession | null = null;
  settings: Settings = { ...defaultSettings(), quality: 'medium' };
  private acc = 0;
  private readonly hitStop = new HitStop();
  cameraViolations = 0;
  frameCount = 0;
  eventCounts: Record<string, number> = {};
  private lastEvents: SimEvent[] = [];

  constructor(readonly canvas: HTMLCanvasElement) {
    this.view.init(canvas, this.settings);
    this.view.resize(window.innerWidth, window.innerHeight);
  }

  dungeons(): string[] {
    return listDungeons().map((d) => d.id);
  }

  start(opts: { dungeonId?: string; seed?: number; role?: 'tank' | 'dps' | 'healer'; quality?: Settings['quality'] } = {}): string {
    if (opts.quality) this.setQuality(opts.quality);
    const dungeonId = opts.dungeonId ?? listDungeons()[0].id;
    this.session = createSession({ dungeonId, depth: 2, role: opts.role ?? 'dps', partyMode: 'party', autoplay: true, seed: opts.seed ?? 7 }, newProfile(this.settings));
    this.view.setSession(this.session);
    this.acc = 0;
    return dungeonId;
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
      if (s) {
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
      if (renderEvery <= 1 || this.frameCount % renderEvery === 0 || i === n - 1) this.view.render(dt * Math.max(1, renderEvery), simDt * Math.max(1, renderEvery), s ? Math.min(this.acc / SIM_DT, 1) : 1);
      this.frameCount++;
      if (s) {
        const c = this.view.debugState().camera;
        if (c.y < s.world.layout.theme.wallHeight && !s.world.isWalkable({ x: c.x, z: c.z }, 0)) this.cameraViolations++;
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
        return w.entities.some((e) => e.alive && e.team === 'hostile' && e.action?.phase === 'windup' && !!e.action.telegraph && e.action.t > e.action.duration * 0.55);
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
    this.view.look(-d / (0.0022 * (this.settings.mouseSensitivity || 1)), 0, 0);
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
(window as unknown as { __viewHarness: Harness }).__viewHarness = new Harness(canvas);
