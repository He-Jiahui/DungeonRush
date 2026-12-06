/**
 * DungeonRush app shell: boots content, owns the frame loop, wires sim ↔ view ↔ ui ↔ audio ↔ input,
 * and exposes the window.__omGame automation hook (OpenGame convention: getState / getStats / sendAction /
 * runSelfTests / tuning) used by scripts/playtest.mjs.
 */
import { SIM_DT } from './core/types';
import type {
  AffixDef, DungeonInfo, IApp, IAudio, IGameSession, IInput, IMeta, IUi, IView, PartyMode, Profile, RewardSummary, Role,
  RunOptions, RunResult, Settings, SimEvent,
} from './core/types';
import { makeRng } from './core/math';
import { applyTuning, getTuning, setTuning, TUNING } from './core/tuning';
import { installContent } from './content';
import { meta } from './meta';
import { affixesFor, listDungeons, timeLimitFor } from './run';
import { createSession } from './game/session';
import { HitStop } from './game/feel';
import { PlayerControl } from './game/playerControl';
import { runSelfTests } from './game/selfTests';
import { createView } from './view';
import { createInput } from './input';
import { createUi } from './ui';
import { createAudio } from './audio';

const MAX_TICKS_PER_FRAME = 5;
/** seconds the world keeps running after the run ends before the results screen appears (victory / defeat beat) */
const RESULTS_DELAY = 2.4;

class App implements IApp {
  readonly meta: IMeta = meta;
  profile: Profile;
  readonly view: IView = createView();
  readonly input: IInput = createInput();
  readonly audio: IAudio = createAudio();
  private readonly ui: IUi = createUi();
  private readonly hitStop = new HitStop();
  private readonly control = new PlayerControl();

  private _session: IGameSession | null = null;
  private _paused = false;
  private _lastReward: RewardSummary | null = null;
  private acc = 0;
  private lastTime = 0;
  private tickCount = 0;
  private pendingResult: { result: RunResult; delay: number } | null = null;
  private runEnded = false;
  private frameErrors = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly uiRoot: HTMLElement) {
    installContent();
    this.profile = meta.loadProfile();
  }

  get session(): IGameSession | null { return this._session; }
  get paused(): boolean { return this._paused; }
  get lastReward(): RewardSummary | null { return this._lastReward; }

  boot(): void {
    this.view.init(this.canvas, this.profile.settings);
    this.view.resize(window.innerWidth, window.innerHeight);
    this.audio.applySettings(this.profile.settings);
    this.input.attach(this.canvas);
    this.ui.init(this.uiRoot, this);
    this.ui.showHub();
    this.audio.setMusic('menu');

    window.addEventListener('resize', () => this.view.resize(window.innerWidth, window.innerHeight));
    // browsers only start audio after a user gesture
    const unlock = (): void => this.audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    // clicking the playfield during a run re-captures the mouse
    this.canvas.addEventListener('click', () => {
      if (this._session && !this._paused && !this.runEnded && !this.input.active) this.input.capture();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this._session && !this.runEnded) this.setPaused(true);
    });

    fetch('./tuning.json').then((r) => (r.ok ? r.json() : null)).then((j) => applyTuning(j)).catch(() => undefined);
    this.installHook();
    this.autostartFromUrl();

    this.lastTime = performance.now();
    const frame = (now: number): void => {
      requestAnimationFrame(frame);
      const realDt = Math.min(Math.max((now - this.lastTime) / 1000, 0), 0.1);
      this.lastTime = now;
      try {
        this.frame(realDt);
      } catch (err) {
        // keep the loop alive but do not spam: surface the first few errors loudly
        if (this.frameErrors++ < 5) console.error('[DungeonRush] frame error', err);
      }
    };
    requestAnimationFrame(frame);
  }

  // ───────────── IApp ─────────────

  listDungeons(): DungeonInfo[] { return listDungeons(); }
  affixesFor(dungeonId: string, depth: number): AffixDef[] { return affixesFor(dungeonId, depth); }
  timeLimitFor(dungeonId: string, depth: number): number { return timeLimitFor(dungeonId, depth); }

  startRun(opts: RunOptions): void {
    this.teardownSession();
    this.profile.lastRole = opts.role;
    this.profile.lastDungeon = opts.dungeonId;
    this.profile.lastPartyMode = opts.partyMode;
    meta.saveProfile(this.profile);

    const session = createSession(opts, this.profile);
    this._session = session;
    this._paused = false;
    this.runEnded = false;
    this.pendingResult = null;
    this.acc = 0;
    this.hitStop.reset();
    this.control.reset();
    this.view.setSession(session);
    this.ui.onRunStart(session);
    this.audio.setMusic('explore');
  }

  exitRun(): void {
    this.teardownSession();
    this.ui.showHub();
    this.audio.setMusic('menu');
  }

  setPaused(paused: boolean): void {
    if (!this._session || this.runEnded) paused = false;
    if (paused === this._paused) return;
    this._paused = paused;
    if (paused) this.input.release();
    this.ui.setPaused(paused);
  }

  updateSettings(patch: Partial<Settings>): void {
    Object.assign(this.profile.settings, patch);
    this.view.applySettings(this.profile.settings);
    this.audio.applySettings(this.profile.settings);
    meta.saveProfile(this.profile);
  }

  commitProfile(): void {
    meta.saveProfile(this.profile);
  }

  // ───────────── frame loop ─────────────

  private frame(realDt: number): void {
    const session = this._session;
    const ctl = this.input.consume();
    let simDt = 0;
    const events: SimEvent[] = [];

    if (session) {
      if (ctl.pause && !this.runEnded) this.setPaused(!this._paused);
      const live = !this._paused;
      if (live) {
        const playing = !this.runEnded && this.input.active && !session.options.autoplay;
        if (playing) {
          this.view.look(ctl.lookX, ctl.lookY, ctl.zoom);
          this.control.frame(session, ctl, this.view.getAim());
        } else if (!session.options.autoplay) {
          const it = session.player.intent;
          it.move = { x: 0, z: 0 };
        } else {
          this.view.look(ctl.lookX, ctl.lookY, ctl.zoom);
        }

        const scale = this.hitStop.update(realDt);
        simDt = realDt * scale;
        this.acc += simDt;
        let ticks = 0;
        while (this.acc >= SIM_DT && ticks < MAX_TICKS_PER_FRAME) {
          if (playing) this.control.beforeTick(session);
          const evs = session.step();
          if (playing) this.control.afterTick(session);
          for (const ev of evs) events.push(ev);
          this.acc -= SIM_DT;
          ticks++;
          this.tickCount++;
        }
        if (ticks === MAX_TICKS_PER_FRAME) this.acc = 0; // drop time after a stall instead of spiralling

        if (events.length) {
          this.hitStop.onEvents(events, session);
          this.view.handleEvents(events);
          this.audio.handleEvents(events, session);
          this.ui.handleEvents(events, session);
          for (const ev of events) if (ev.type === 'runComplete') this.onRunComplete(ev.result);
        }
        if (this.pendingResult) {
          this.pendingResult.delay -= realDt;
          if (this.pendingResult.delay <= 0) this.showResults();
        }
      }
    }

    const alpha = session && !this._paused ? Math.min(this.acc / SIM_DT, 1) : 1;
    this.view.render(realDt, session && !this._paused ? simDt : 0, alpha);
    this.audio.update(realDt, session);
    this.ui.update(realDt, session);
  }

  private onRunComplete(result: RunResult): void {
    if (this.runEnded) return;
    this.runEnded = true;
    this.pendingResult = { result, delay: RESULTS_DELAY };
    this.audio.setMusic(result.success ? 'victory' : 'defeat');
  }

  private showResults(): void {
    const pending = this.pendingResult;
    if (!pending) return;
    this.pendingResult = null;
    const rng = makeRng((Date.now() ^ (this.profile.runsCompleted * 2654435761)) >>> 0);
    const reward = meta.applyRunResult(this.profile, pending.result, rng);
    meta.saveProfile(this.profile);
    this._lastReward = reward;
    this.input.release();
    this.ui.onRunEnd(pending.result, reward);
    this.audio.ui(pending.result.success ? 'victory' : 'defeat');
  }

  private teardownSession(): void {
    if (!this._session) return;
    this._session = null;
    this._paused = false;
    this.runEnded = false;
    this.pendingResult = null;
    this.hitStop.reset();
    this.control.reset();
    this.input.release();
    this.view.setSession(null);
    this.ui.setPaused(false);
  }

  // ───────────── automation hook ─────────────

  private autostartFromUrl(): void {
    const q = new URLSearchParams(location.search);
    const role = q.get('autostart');
    if (role !== 'tank' && role !== 'dps' && role !== 'healer') return;
    const dungeons = listDungeons();
    const dungeonId = q.get('dungeon') ?? dungeons[0].id;
    this.startRun({
      dungeonId,
      depth: Math.max(1, Number(q.get('depth') ?? 1) | 0),
      role,
      partyMode: q.get('mode') === 'solo' ? 'solo' : 'party',
      autoplay: q.get('autoplay') === '1',
      seed: q.has('seed') ? Number(q.get('seed')) >>> 0 : undefined,
    });
  }

  private installHook(): void {
    const app = this;
    const hook = {
      getState() {
        const s = app._session;
        const p = s?.player;
        return {
          selfId: 'player-1',
          players: { 'player-1': { connected: true, x: p?.pos.x ?? 0, y: 0, z: p?.pos.z ?? 0, hp: p?.hp ?? 0, alive: p?.alive ?? false } },
          phase: s ? s.run.phase : 'hub',
          result: s?.run.result ?? null,
          paused: app._paused,
          run: s
            ? {
                dungeon: s.run.info.id, depth: s.options.depth, role: s.options.role, partyMode: s.options.partyMode,
                elapsed: s.run.elapsed, penalty: s.run.penalty, timeLimit: s.run.timeLimit, deaths: s.run.deaths, deathLimit: s.run.deathLimit,
                forces: s.run.forces, forcesRequired: s.run.forcesRequired, roomIndex: s.run.roomIndex,
                room: s.run.rooms[s.run.roomIndex]?.id ?? null, objective: s.run.objective, bossId: s.run.bossId, bossPhase: s.run.bossPhase,
                hostiles: s.world.hostiles().length, party: s.world.party(true).map((e) => ({ id: e.id, role: e.role, hp: Math.round(e.hp), alive: e.alive })),
              }
            : null,
          profile: { sealDepth: app.profile.sealDepth, shards: app.profile.shards, runsCompleted: app.profile.runsCompleted, inventory: app.profile.inventory.length },
        };
      },
      getStats() {
        const v = app.view.stats();
        return { fps: v.fps, drawCalls: v.drawCalls, triangles: v.triangles, entities: app._session?.world.entities.length ?? 0, tick: app.tickCount };
      },
      /** actions: startRun {dungeonId?, depth?, role?, partyMode?, autoplay?, seed?} | hub | pause | resume | autoplay {on} | killHostiles | winRun | failRun | capture */
      sendAction(action: string, arg: Record<string, unknown> = {}) {
        const s = app._session;
        switch (action) {
          case 'startRun': {
            const dungeons = listDungeons();
            app.startRun({
              dungeonId: (arg.dungeonId as string) ?? dungeons[0].id,
              depth: (arg.depth as number) ?? 1,
              role: ((arg.role as Role) ?? 'dps'),
              partyMode: ((arg.partyMode as PartyMode) ?? 'party'),
              autoplay: !!arg.autoplay,
              seed: arg.seed as number | undefined,
            });
            return true;
          }
          case 'hub': app.exitRun(); return true;
          case 'pause': app.setPaused(true); return true;
          case 'resume': app.setPaused(false); return true;
          case 'capture': app.input.capture(); return true;
          case 'killHostiles': {
            // debug: kill every hostile currently in combat (lets automation fast-forward through a room honestly labelled as a cheat)
            if (!s) return false;
            for (const h of s.world.hostiles()) if (h.inCombat) s.world.kill(h, s.playerId);
            return true;
          }
          case 'failRun': if (!s) return false; s.director.abandon(); return true;
          default: return false;
        }
      },
      runSelfTests() {
        return runSelfTests(app._session, app.view, app.hitStop);
      },
      tuning: {
        get: (path?: string) => (path ? getTuning(path) : JSON.parse(JSON.stringify(TUNING))),
        set: (path: string, value: number) => setTuning(path, value),
      },
    };
    (window as unknown as { __omGame: typeof hook }).__omGame = hook;
  }
}

function start(): void {
  const canvas = document.getElementById('game') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui');
  if (!canvas || !uiRoot) throw new Error('missing #game canvas or #ui root');
  const app = new App(canvas, uiRoot);
  app.boot();
  document.getElementById('boot')?.remove();
}

try {
  start();
} catch (err) {
  console.error('[DungeonRush] boot failed', err);
  const boot = document.getElementById('boot');
  if (boot) boot.textContent = 'DungeonRush failed to start — see the console.';
}
