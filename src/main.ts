import {observeFolio,commitFolio} from './meta/folio';
import { slateDump } from './ai/slate';
import { t as tr, getLocale, initLocale, missing } from './i18n';
import { renderMsg, msgKey } from './i18n/messages';
/**
 * DungeonRush app shell: boots content, owns the frame loop, wires sim ↔ view ↔ ui ↔ audio ↔ input,
 * and exposes the window.__omGame automation hook (OpenGame convention: getState / getStats / sendAction /
 * runSelfTests / tuning) used by scripts/playtest.mjs.
 */
import { CLASS_ROLE, PARTY_SEATS, seatRole, SIM_DT, isClassKey } from './core/types';
import type {
  AffixDef, ClassKey, DungeonInfo, IApp, IAudio, IGameSession, IInput, IMeta, IView, PartyMode, Profile, RewardSummary, Role,
  RunOptions, RunResult, Settings, SimEvent, ISessionView,
} from './core/types';
import { makeRng } from './core/math';
import { applyTuning, getTuning, setTuning, TUNING } from './core/tuning';
import { installContent } from './content';
import { meta } from './meta';
import { affixesFor, deathLimitFor, listDungeons, oathDescription, timeLimitFor } from './run';
import {specRole} from './core/specs';
import { createSession } from './game/session';
import { frameTimes, HitStop, PresentationBatch } from './game/feel';
import { PlayerControl } from './game/playerControl';
import { runSelfTests } from './game/selfTests';
import { createCanvasView } from './view';
import { WebGPUStartupError } from './view/renderCanvas';
import { FrameBudget } from './view/frameBudget';
import { createInput } from './input';
import { createUi, type HubSelection, type UiShell } from './ui';
import { tallyCommand } from './ui/tally/preferences';
import { createAudio } from './audio';
import { startFrameLoop } from '../assets/greywolf/frame.js';

const MAX_TICKS_PER_FRAME = 5;
/** seconds the world keeps running after the run ends before the results screen appears (victory / defeat beat) */
const RESULTS_DELAY = 2.4;

declare const DUNGEONRUSH_PAGES:boolean;
import type {LanMode} from './game/lanMode';
import {h} from './ui/dom';
import type {LanPanel} from './ui/screens/lan';
const lanModules = DUNGEONRUSH_PAGES ? null : await import('./game/lanMode');
class App implements IApp {
  lan?:LanMode;private offlinePanel?:LanPanel;
  openLan() {
    const root = document.querySelector('#ui .dr')!;
    if (DUNGEONRUSH_PAGES) {
      const panel = h('div',{class:'dr-screen dr-pause'},h('div',{class:'dr-panel dr-pause-sub'},
        h('h2',null,tr('lan.entry')),h('p',null,tr('lan.requires')),h('p',null,tr('lan.pagesOnly')),
        h('button',{class:'dr-btn',type:'button',onclick:()=>{panel.remove();root.querySelector<HTMLElement>('[data-k="lan"]')?.focus();}},tr('lan.back'))));
      root.append(panel);
      panel.querySelector('button')!.focus();
      return;
    }
    if (this.lan) { this.lan.open(); return; }
    this.offlinePanel ??= new lanModules!.LanPanel({sfx:name=>this.audio.ui(name),profile:()=>this.profile,send:()=>{},join:()=>{},edit:()=>{},back:()=>this.offlinePanel!.hide()});
    root.append(this.offlinePanel.el);
    this.offlinePanel.form('local','','');
  }
  readonly meta: IMeta = meta;
  profile: Profile;
  readonly input: IInput = createInput();
  readonly audio: IAudio = createAudio();
  private readonly ui: UiShell = createUi();
  private readonly hitStop = new HitStop();
  private readonly frameBudget = new FrameBudget();
  private frameCeiling = 60;
  private renderReal = 0;
  private renderSim = 0;
  private renderSession: ISessionView | null = null;
  private readonly presentation = new PresentationBatch();
  private readonly control = new PlayerControl();

  private _session: IGameSession | null = null;
  /** abilities the player has started this run (automation hook: lets a playtest prove a kit answers its keys) */
  private readonly playerUsed = new Set<string>();
  private entrySequence = 0;
  private enteredSession: ISessionView | null = null;
  private _paused = false;
  private _lastReward: RewardSummary | null = null;
  private acc = 0;
  private tickCount = 0;
  private pendingResult: { result: RunResult; delay: number } | null = null;
  private runEnded = false;
  /** automation-only sim fast-forward (window.__omGame.sendAction('speed', { mult })) */
  private debugSpeed = 1;
  /**
   * True when the current run was not played by a person under the normal rules: autoplay, a depth above the
   * profile's Seal (only reachable through the URL / automation hook) or any debug action. Assisted runs show
   * results but never write xp, loot, shards or Seal progress to the profile.
   */
  private assisted = false;
  /** sticky for the page's lifetime: live tuning was changed through the automation hook, so every later run is assisted */
  private tuned = false;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly uiRoot: HTMLElement, readonly view: IView) {
    installContent();
    this.profile = meta.loadProfile();
  }

  get session(){return this.lan?.session??this._session;}
  get paused(): boolean { return this._paused; }
  get lastReward(): RewardSummary | null { return this._lastReward; }

  boot(): void {
    this.view.init(this.canvas, this.profile.settings);
    this.configureGraphics();
    this.view.resize(window.innerWidth, window.innerHeight);
    this.audio.applySettings(this.profile.settings);
    this.input.attach(this.canvas);
    this.input.applySettings?.(this.profile.settings);
    this.ui.init(this.uiRoot, this);
    this.ui.showHub();
    if(!DUNGEONRUSH_PAGES && document.querySelector('meta[name="dungeonrush-lan"][content="1"]')){
    this.lan = new lanModules!.LanMode(this, {
      start: (s, resumed) => {
        if (!resumed) this.teardownSession();
        this._paused = false;
        this.runEnded = false;
        this.assisted = this.tuned;
        this.hitStop.reset();
        this.control.reset();
        if (resumed && this.enteredSession === s) {
          this.ui.onRunStart(s);
          this.audio.setMusic('explore');
        } else {
          this.cancelEntry();
          this.ui.prepareRun(s.options, () => void this.loadSession(s));
        }
      },
      suspend: () => {
        this.cancelEntry();
        this.control.reset();
        this.hitStop.reset();
        this.input.release();
        this.view.setGroundPreview?.(null);
      },
      reset: () => {
        this.cancelEntry();
        this.enteredSession = null;
        this.control.reset();
        this.hitStop.reset();
        this.input.release();
        this.view.setSession(null);
        this._paused = false;
        this.runEnded = false;
        this.ui.showHub();
        this.audio.setMusic('menu');
      },
      result: (result, reward) => {
        this.cancelEntry();
        this.runEnded = true;
        this._lastReward = reward;this.view.showLoot?.(reward.items);
        this.input.release();
        this.ui.onRunEnd(result, reward);
        this.audio.setMusic(result.success ? 'victory' : 'defeat');
      },
      assisted: () => this.tuned,
    });
    this.lan.boot();
    }else if(location.hash.startsWith('#join=')){history.replaceState(null,'',location.pathname+location.search);this.openLan();}
    this.audio.setMusic('menu');

    window.addEventListener('resize', () => this.view.resize(window.innerWidth, window.innerHeight));
    // browsers only start audio after a user gesture
    const unlock = (): void => this.audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.session && !this.runEnded) this.setPaused(true);
    });
    window.addEventListener('blur', () => {
      if (this.session && !this.session.options.autoplay && !this.runEnded) this.setPaused(true);
    });

    fetch('./tuning.json').then((r) => (r.ok ? r.json() : null)).then((j) => applyTuning(this.lan?.hosted?{feel:j?.feel}:j)).catch(() => undefined);
    this.installHook();
    this.autostartFromUrl();

    const app = this;
    const frame = (seconds: number) => this.frame(seconds);
    startFrameLoop({
      game: { frame },
      lan: { get active() { return !!app.lan?.session; }, frame },
      autoQuality() { /* Quality is selected in the DungeonRush settings panel. */ },
      stackOf: error => error instanceof Error ? error.stack ?? error.message : String(error),
      fatal: message => {
        console.error('[DungeonRush] frame error', message);
        let notice = this.uiRoot.querySelector<HTMLElement>('[data-frame-error]');
        if (!notice) {
          notice = document.createElement('pre');
          notice.dataset.frameError = '';
          notice.setAttribute('role', 'alert');
          this.uiRoot.append(notice);
        }
        notice.textContent = message;
      },
    });
  }

  // ───────────── IApp ─────────────

  listDungeons(): DungeonInfo[] { return listDungeons(); }
  affixesFor(dungeonId: string, depth: number): AffixDef[] { return affixesFor(dungeonId, depth); }
  timeLimitFor(dungeonId: string, depth: number): number { return timeLimitFor(dungeonId, depth); }
  deathLimitFor(depth: number, mode: PartyMode): number { return deathLimitFor(depth, mode); }
  soloOathText(role: Role): string { return oathDescription(role); }

  startRun(opts: RunOptions): void {
    if (this.lan?.state) {
      this.profile.lastClass = opts.classKey ?? opts.role;
      this.profile.lastRole = opts.role;
      this.profile.lastDungeon = opts.dungeonId;
      this.profile.lastPartyMode = opts.partyMode;
      this.commitProfile();
      this.openLan();
      return;
    }
    this.ui.prepareRun(opts, () => {
      // A hosted lobby can reconnect between the click and the next frame.
      if (this.lan?.state) { this.ui.showHub(); this.openLan(); return; }
      try {
        this.startLocalSession(opts, true);
      } catch (err) {
        console.warn('[DungeonRush] dungeon entry failed:', err);
        this.exitRun();
        this.ui.showEntryError();
      }
    });
  }

  private startLocalSession(opts: RunOptions, showLoading = false): void {
    opts = { ...opts, depth: Math.max(1, Math.floor(opts.depth) || 1) };
    // built before anything is torn down or saved: a class that does not fill the seat (or is not installed) throws here
    const session = createSession(opts, this.profile);
    this.teardownSession();
    this.assisted = !!opts.autoplay || opts.depth > this.profile.sealDepth || this.tuned;
    this.profile.lastClass = session.options.classKey ?? opts.role;
    this.profile.lastRole = session.player.role ?? opts.role;
    this.profile.lastDungeon = opts.dungeonId;
    this.profile.lastPartyMode = opts.partyMode;
    meta.saveProfile(this.profile);

    this._session = session;
    this.playerUsed.clear();
    this._paused = false;
    this.runEnded = false;
    this.pendingResult = null;
    this.acc = 0;
    this.debugSpeed = 1;
    this.hitStop.reset();
    this.control.reset();
    if (showLoading) void this.loadSession(session);
    else this.ui.prepareRun(session.options, () => void this.loadSession(session));
  }

  private cancelEntry() {
    ++this.entrySequence;
    this.ui.closeLoading();
  }

  private async loadSession(session: ISessionView) {
    const sequence = ++this.entrySequence;
    const current = () => this.session === session && this.entrySequence === sequence;
    this.enteredSession = null;
    this.input.release();
    try {
      this.view.setSession(session);
      await this.view.entryReady?.((...args) => {
        if (current()) this.ui.setSceneProgress(...args);
      });
      if (!current()) return;
      this.enteredSession = session;
      this.ui.onRunStart(session);
      this.audio.setMusic('explore');
    } catch (error) {
      if (!current()) return;
      console.warn('[DungeonRush] dungeon entry failed:', error);
      this.exitRun();
      this.ui.showEntryError();
    }
  }

  exitRun(): void {
    if(this.lan?.session||this.lan?.ended){this.lan.exit();return;}
    this.teardownSession();
    this.ui.showHub();
    this.audio.setMusic('menu');
  }

  setPaused(paused: boolean): void {
    if (this.ui.preparingRun) return;
    if (!this.session || this.runEnded) paused = false;
    if (paused === this._paused) return;
    this._paused = paused;
    if(paused){if(this._session)this._session.world.clearInputBuffer(this._session.player);this.input.release();this.control.idle(); this.view.setGroundPreview?.(null);this.lan?.idle();}
    else this.input.capture();
    this.ui.setPaused(paused);
  }

  updateSettings(patch: Partial<Settings>): void {
    Object.assign(this.profile.settings, patch);
    if (!Object.keys(patch).length || 'deviceQuality' in patch || 'quality' in patch || 'frameRate' in patch || 'resolutionScale' in patch) this.configureGraphics();
    else this.view.applySettings(this.profile.settings);
    this.input.applySettings?.(this.profile.settings);
    this.audio.applySettings(this.profile.settings);
    meta.saveProfile(this.profile);
  }

  commitProfile(): void {
    this.lan?.profileChanged();
    meta.saveProfile(this.profile);
  }

  private configureGraphics(): void {
    const s=this.profile.settings, device=this.view.graphicsRecommendation?.();
    if (s.deviceQuality && device) s.quality=device.quality;
    this.frameCeiling=typeof s.frameRate==='number'?s.frameRate:s.frameRate==='display'?0:device?.fps??60;
    this.frameBudget.reset(this.frameCeiling);
    this.view.applySettings(s);
    this.view.setResolutionScale?.(s.resolutionScale??1);
  }

  private present(real: number, sim: number, alpha: number, events: SimEvent[]): void {
    const session=this.session, settings=this.profile.settings;
    if (session!==this.renderSession) {
      this.presentation.clear();
      this.renderSession=session;
      this.renderReal=this.renderSim=0;
      this.frameBudget.reset(this.frameCeiling);
    }
    this.renderReal+=real;
    this.renderSim+=sim;
    const due = this.frameBudget.due(performance.now(),this.frameCeiling,!!session && !this._paused && settings.frameRate==='adaptive',!session,this.view.adaptiveLighting);
    const batch = this.presentation.take(events, due);
    if (!batch) return;
    if (session && batch.length) {
      this.view.handleEvents(batch);
      this.audio.handleEvents(batch, session);
      if (!this._paused && !session.options.autoplay) this.input.feedback?.(batch,session.playerId);
    }
    this.view.setResolutionScale?.((settings.resolutionScale??1)*this.frameBudget.scale);
    this.view.render(this.renderReal,this.renderSim,alpha);
    this.renderReal=this.renderSim=0;
  }

  // ───────────── frame loop ─────────────

  private frame(realDt: number): void {
    const session = this._session;
    const ctl = this.input.consume(this.session?.player);
    if (this.ui.preparingRun) {
      // Live snapshots continue to arrive. Don't replay old hits after loading.
      this.lan?.session?.drain();
      return;
    }
    const tallySession = this.session;
    if (ctl.tallyAction && tallySession && this.input.active && !this._paused && !tallySession.run.result) {
      tallyCommand(this, tallySession, ctl.tallyAction);
    }
    const lan = this.lan,
      replica = lan?.session;
    if (lan && replica) {
      if (ctl.pause && !lan.ended) this.setPaused(!this._paused);
      const playing = this.input.active && !document.hidden && !this._paused && !lan.ended;
      if (playing) {
        this.control.readFrame(replica, ctl, this.view, realDt);
      } else {
        this.control.idle(); this.view.setGroundPreview?.(null);
        replica.player.intent.move = { x: 0, z: 0 };
        delete replica.player.intent.facingYaw;
      }
      const now = performance.now();
      if (!lan.ended && lan.due(now)) {
        this.control.beforeTick(replica);
        lan.input(replica.player.intent, now);
        this.control.afterTick(replica);
      }
      const ev = replica.drain();
      if (ev.length) {
        observeFolio(replica,ev);
        this.hitStop.onEvents(ev, replica);
        this.ui.handleEvents(ev, replica);
      }
      const dt = frameTimes(realDt, this.hitStop.update(realDt), true);
      if (!document.hidden) this.present(realDt, dt.presentation, 1, ev);
      else this.presentation.clear();
      this.audio.update(realDt, replica);
      this.ui.update(realDt, replica);
      return;
    }
    let simDt = 0;
    const events: SimEvent[] = [];

    if (session) {
      if (ctl.pause && !this.runEnded) this.setPaused(!this._paused);
      const live = !this._paused;
      if (live) {
        const playing = !this.runEnded && this.input.active && !session.options.autoplay;
        if (playing) {
          this.control.readFrame(session, ctl, this.view, realDt);
        } else if (!session.options.autoplay) {
          // Outside gameplay, forget queued presses so nothing fires on resume.
          session.player.intent.move = { x: 0, z: 0 };
          delete session.player.intent.facingYaw;
          this.control.idle(); this.view.setGroundPreview?.(null);
        } else {
          this.view.look(ctl.lookX, ctl.lookY, ctl.zoom, ctl.stickLook);
        }

        const scale = this.hitStop.update(realDt);
        simDt = frameTimes(realDt, scale, false).simulation * this.debugSpeed;
        this.acc += simDt;
        let ticks = 0;
        const maxTicks = MAX_TICKS_PER_FRAME * this.debugSpeed;
        while (this.acc >= SIM_DT && ticks < maxTicks) {
          if (playing) this.control.beforeTick(session);
          const evs = session.step();
          if (playing) this.control.afterTick(session);
          for (const ev of evs) events.push(ev);
          this.acc -= SIM_DT;
          ticks++;
          this.tickCount++;
        }
        if (ticks === maxTicks) this.acc = 0; // drop time after a stall instead of spiralling

        if (events.length) {
          observeFolio(session,events);
          this.hitStop.onEvents(events, session);
          this.ui.handleEvents(events, session);
          for (const ev of events) {
            if (ev.type === 'runComplete') this.onRunComplete(ev.result);
            else if (ev.type === 'abilityStart' && ev.id === session.playerId) this.playerUsed.add(ev.abilityId);
          }
        }
        if (this.pendingResult) {
          this.pendingResult.delay -= realDt;
          if (this.pendingResult.delay <= 0) this.showResults();
        }
      }
    }

    const alpha = session && !this._paused ? Math.min(this.acc / SIM_DT, 1) : 1;
    if (!document.hidden) this.present(realDt, session && !this._paused ? simDt : 0, alpha, events);
    else this.presentation.clear();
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
    let reward: RewardSummary;
    // assisted runs and abandoned runs (which would otherwise be a start-and-quit xp farm) write nothing to the profile
    const abandoned = !pending.result.success && pending.result.failReason === 'abandoned';
    if (this.assisted || abandoned) {
      reward = { xpGained: 0, levelsGained: 0, shards: 0, items: [], sealDepth: this.profile.sealDepth, sealDelta: 0, newBest: false, unrewarded: this.assisted ? 'assisted' : 'abandoned' };
    } else {
      const rng = makeRng((Date.now() ^ (this.profile.runsCompleted * 2654435761)) >>> 0);
      if(this._session)commitFolio(this._session,this.profile);
      reward = meta.applyRunResult(this.profile, pending.result, rng);
      meta.saveProfile(this.profile);
    }
    this._lastReward = reward;this.view.showLoot?.(reward.items);
    this.input.release();
    this.ui.onRunEnd(pending.result, reward);
    this.audio.ui(pending.result.success ? 'victory' : 'defeat');
  }

  private teardownSession(): void {
    if (!this._session) return;
    this._session = null;
    this.enteredSession = null;
    ++this.entrySequence;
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

  /**
   * ?autostart=<role or class key> starts a run at once: a role plays that seat's founding class, a class key plays
   * that class in its own seat (?autostart=mage = the dps seat as Mage; ashbinder / snarewright / galecarver likewise).
   * Companion picks: &tank=paladin&dps=rogue&healer=priest.
   */
  private autostartFromUrl(): void {
    const q = new URLSearchParams(location.search);
    const pick = q.get('autostart');
    if (!isClassKey(pick)) return;
    const companions: RunOptions['companions'] = {};
    for (const seat of PARTY_SEATS) {
      const c = q.get(seat);
      if (isClassKey(c) && CLASS_ROLE[c] === seatRole(seat)) companions[seat] = c;
    }
    const dungeons = listDungeons();
    const dungeonId = dungeons.find(d => d.id === q.get('dungeon'))?.id ?? dungeons[0].id;
    this.startRun({
      dungeonId,
      depth: Math.max(1, Number(q.get('depth') ?? 1) | 0),
      role: CLASS_ROLE[pick],
      classKey: pick,
      companions,
      partyMode: q.get('mode') === 'solo' ? 'solo' : 'party',
      autoplay: q.get('autoplay') === '1',
      seed: q.has('seed') ? Number(q.get('seed')) >>> 0 : undefined,
    });
  }

  private installHook(): void {
    const app = this;
    const hook = {
      getState() {
        const s = app.session;
        const p = s?.player;
        return {
          i18n: { locale:getLocale(), missing:missing.size },
          tally: app.ui.tallyState(),
          selfId: app.lan?.session ? 'seat-' + s!.playerId : 'player-1',
          players: app.lan?.session
            ? Object.fromEntries(
                s!.world
                  .party(true)
                  .map((e) => [
                    'seat-' + e.id,
                    { connected: e.kind === 'player', x: e.pos.x, y: 0, z: e.pos.z, hp: e.hp, alive: e.alive },
                  ]),
              )
            : {
                'player-1': {
                  connected: true,
                  x: p?.pos.x ?? 0,
                  y: 0,
                  z: p?.pos.z ?? 0,
                  hp: p?.hp ?? 0,
                  alive: p?.alive ?? false,
                },
              },
          phase: s ? s.run.phase : 'hub',
          result: s?.run.result ?? null,
          paused: app._paused,
          inputActive: app.input.active,
          groundPreview: app.control.preview,
          playerAction: p?.action ? {abilityId:p.action.abilityId,phase:p.action.phase,point:{...p.action.aimPoint}} : null,
          assisted: app.assisted,
          run: s
            ? {
                dungeon: s.run.info.id, depth: s.options.depth, role: s.options.role, classKey: s.options.classKey ?? s.options.role,
                specId:p?.specId,loadout:p?.loadout,air:p?.air??0,companions: s.options.companions ?? null, partyMode: s.options.partyMode,
                elapsed: s.run.elapsed, penalty: s.run.penalty, timeLimit: s.run.timeLimit, deaths: s.run.deaths, deathLimit: s.run.deathLimit,
                forces: s.run.forces, forcesRequired: s.run.forcesRequired, roomIndex: s.run.roomIndex,
                room: s.run.rooms[s.run.roomIndex]?.id ?? null, zone: s.run.rooms[s.run.roomIndex]?.zone ?? null, roomKind: s.run.rooms[s.run.roomIndex]?.kind ?? null,
                wave: s.run.rooms[s.run.roomIndex]?.wave ?? 0, waves: s.run.rooms[s.run.roomIndex]?.waves ?? 0,
                objectivePos:s.run.objectivePos, playerObjectivePos:playerObjectivePos(s), objective: renderMsg(s.run.objective, 'en'), objectiveKey: msgKey(s.run.objective), bossId: s.run.bossId, bossPhase: s.run.bossPhase, playerAbilitiesUsed: [...app.playerUsed],
                hostiles: s.world.hostiles().length, party: s.world.party(true).map((e) => ({ id: e.id, kind:e.kind,seat:e.partySeat,specId:e.specId,role: e.role, classKey: e.classKey ?? e.role, name: e.name, hp: Math.round(e.hp), alive: e.alive })),
              }
            : null,
          profile: {
            sealDepth: app.profile.sealDepth, shards: app.profile.shards, runsCompleted: app.profile.runsCompleted, inventory: app.profile.inventory.length,
            lastClass: app.profile.lastClass, companions: { ...app.profile.companions },
          },
        };
      },
      getStats() {
        const v = app.view.stats();
        return { fps: v.fps, drawCalls: v.drawCalls, triangles: v.triangles, entities: app.session?.world.entities.length ?? 0, tick: app.lan?.session?.world.tick??app.tickCount,
          graphics:{quality:app.profile.settings.quality,targetFps:app.frameBudget.fps || 'display',
            resolutionScale:(app.profile.settings.resolutionScale??1)*app.frameBudget.scale, recommendation:app.view.graphicsRecommendation?.()} };
      },
      /**
       * actions: startRun {dungeonId?, depth?, role?, classKey?, companions?, partyMode?, autoplay?, seed?} (false when the class
       * does not fill the role or is not installed) | hubSelect {classKey?, dungeonId?, partyMode?, companions?, tab?} (false
       * outside the hub) | hub | pause | resume | capture | speed {mult} | killHostiles | failRun
       */
      sendAction(action: string, arg: Record<string, unknown> = {}) {
        if (app.ui.preparingRun && action !== 'hub') return false;
        const s = app._session;
        if(app.lan?.state){if(['pause','resume','capture'].includes(action)){app.lan.client.send({type:'assist'});}else return false;}
        switch (action) {
          case 'aiDump': return s ? slateDump(s.world) : null;
          case 'startRun': {
            const dungeons = listDungeons();
            const classKey = isClassKey(arg.classKey) ? arg.classKey : undefined;
            try {
              // Automation callers inspect the session or a validation refusal in this same turn.
              app.startLocalSession({
                dungeonId: (arg.dungeonId as string) ?? dungeons[0].id,
                depth: (arg.depth as number) ?? 1,
                role: (arg.role as Role) ?? (classKey ? specRole({classKey,spec:(arg.spec as RunOptions['spec'])??app.profile.roles[classKey].spec??0}) : 'dps'),
                spec:(arg.spec as RunOptions['spec'])??(classKey?app.profile.roles[classKey].spec:0),loadout:arg.loadout as RunOptions['loadout'],companionSpecs:arg.companionSpecs as RunOptions['companionSpecs'],
                classKey,
                companions: arg.companions as RunOptions['companions'],
                partyMode: ((arg.partyMode as PartyMode) ?? 'party'),
                autoplay: !!arg.autoplay,
                seed: arg.seed as number | undefined,
              });
            } catch (err) {
              console.warn('[DungeonRush] startRun refused:', err);
              return false;
            }
            return true;
          }
          case 'hubSelect': return !s && app.ui.hubSelect(arg as HubSelection);
          case 'hub': app.exitRun(); return true;
          case 'pause': app.setPaused(true); return true;
          case 'resume': app.setPaused(false); return true;
          case 'capture': app.input.capture(); return true;
          case 'speed':
            app.debugSpeed = Math.min(8, Math.max(1, Math.round(Number(arg.mult) || 1)));
            if (app.debugSpeed > 1) app.assisted = true;
            return true;
          case 'killHostiles': {
            // debug: kill every hostile currently in combat (lets automation fast-forward through a room honestly labelled as a cheat)
            if (!s) return false;
            app.assisted = true;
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
        set: (path: string, value: number) => {
          // changed rules are not the real game: this run and every later one on this page grant nothing
          if(app.lan?.state){app.lan.client.send({type:'assist'});if(!path.startsWith('feel.'))return false;}
          app.tuned = true;
          app.assisted = true;
          return setTuning(path, value);
        },
      },
    };
    (window as unknown as { __omGame: typeof hook }).__omGame = hook;
  }
}

async function start(): Promise<void> {
  const canvas = document.getElementById('game') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui');
  if (!canvas || !uiRoot) throw new Error('missing #game canvas or #ui root');
  const surface = await createCanvasView(canvas);
  const app = new App(surface.canvas, uiRoot, surface.view);
  app.boot();
  document.getElementById('boot')?.remove();
}

try {
  initLocale(location.search);
  document.documentElement.lang=getLocale();
  await start();
} catch (err) {
  console.error('[DungeonRush] boot failed', err);
  const boot = document.getElementById('boot');
  if (boot && err instanceof WebGPUStartupError) {
    boot.dataset.webgpuError = err.reason;
    const panel = document.createElement('section');
    panel.setAttribute('role', 'alert');
    const title = document.createElement('strong'), message = document.createElement('p');
    title.textContent = tr('boot.webgpuRequired');
    message.textContent = tr(`boot.webgpu.${err.reason}`) + ' ' + tr('boot.webglWarning');
    const retry = document.createElement('button');
    retry.textContent = tr('boot.retry');
    retry.onclick = () => location.reload();
    panel.append(title, message, retry);
    boot.replaceChildren(panel);
  } else if (boot) boot.textContent = tr('boot.failed');
}
import { playerObjectivePos } from './run/beats/guidance';
