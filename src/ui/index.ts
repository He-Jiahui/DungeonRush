import { classDefOf } from './components';
import { className, dungeonName } from './content';
import { onLocaleChange, t as tr } from '../i18n';
import { applyLang } from './i18n-dom';
/**
 * UI entry point: createUi() builds the whole DOM interface (hub, intro card, HUD, pause, results) inside the #ui root.
 * The UI only reads game state and acts through IApp; all styling comes from one injected <style> element.
 */
import type { ClassKey, IApp, ISessionView, IUi, RewardSummary, RunOptions, RunResult, SceneProgress, SimEvent } from '../core/types';
import { illustration } from './astraArt';
import type { UiCtx, UiSound } from './context';
import { h, show } from './dom';
import { Hud } from './hud/hud';
import { Modal } from './modal';
import { arrowNavigate } from './nav';
import { HubScreen, type HubSelection } from './screens/hub';
import { buildIntro } from './screens/intro';
import { PauseScreen } from './screens/pause';
import { buildResults } from './screens/results';
import { nextRunDepth } from './format';
import type { HubTab } from './screens/state';
import { CSS_TEXT } from './styles';
import { Tooltip } from './tooltip';

type MenuId = 'hub' | 'intro' | 'pause' | 'results' | null;

export type { HubSelection };
/** IUi plus the app shell's automation entry points */
export interface UiShell extends IUi {
  readonly preparingRun: boolean;
  prepareRun(opts: RunOptions, enter: () => void): void;
  setSceneProgress: SceneProgress;
  closeLoading(): void;
  showEntryError(): void;
  tallyState(): import('./hud/tally').TallyDock['state'];
  /** set the hub's selection and re-render; false when the hub is not the screen on show */
  hubSelect(sel: HubSelection): boolean;
}

/** minimum seconds between hover sounds so sweeping the mouse across a grid does not machine-gun */
const HOVER_GAP_MS = 70;

class Ui implements UiShell {
  tallyState() { return this.hud.tally.state; }
  private app!: IApp;
  private ctx!: UiCtx;
  private root!: HTMLElement;
  private hub!: HubScreen;
  private hud!: Hud;
  private pause!: PauseScreen;
  private loading!: HTMLDialogElement;
  private entryFrame = 0;
  private entryButton: HTMLButtonElement | null = null;
  private introEl!: HTMLElement;
  private resultsEl!: HTMLElement;
  private modal!: Modal;
  private menu: MenuId = null;
  private session: ISessionView | null = null;
  /** hub tab to open on the next showHub (set by the results screen's progression shortcuts) */
  private pendingTab: HubTab = 'play';
  private pendingClass: ClassKey | undefined;
  private lastHover = 0;
  private hoverEl: Element | null = null;
  private reducedMotion: MediaQueryList | null = null;

  init(rootEl: HTMLElement, app: IApp): void {
    this.app = app;
    if (!document.getElementById('dr-ui-style')) {
      document.head.appendChild(h('style', { id: 'dr-ui-style' }, CSS_TEXT));
    }
    this.reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    this.root = h('div', { class: 'dr' });
    applyLang(this.root);
    rootEl.appendChild(this.root);
    const tip = new Tooltip(this.root);
    this.modal = new Modal(this.root, (ok) => this.sfx(ok ? 'confirm' : 'click'));
    this.ctx = {
      app,
      tip,
      modal: this.modal,
      sfx: (name) => this.sfx(name),
      calm: () => !!this.reducedMotion?.matches || !!this.app.profile.settings.reduceMotion || this.app.profile.settings.reduceFlash,
      reduceFlash: () => this.app.profile.settings.reduceFlash,
    };
    this.hud = new Hud(this.ctx);
    this.hub = new HubScreen(this.ctx);
    this.pause = new PauseScreen(this.ctx);
    this.introEl = h('div', { class: 'dr-screen dr-intro', hidden: true });
    this.resultsEl = h('div', { class: 'dr-screen dr-results-screen', hidden: true });
    this.root.append(this.hud.el, this.hub.el, this.introEl, this.pause.el, this.resultsEl);
    this.loading = h('dialog', { class: 'dr-loading dr-panel', autofocus: true, 'aria-labelledby': 'dr-loading-title' });
    this.loading.addEventListener('cancel', e => e.preventDefault());
    this.root.append(this.loading);
    // modal + tooltip stay on top of every screen
    this.root.append(this.modal.layer, tip.el);

    window.addEventListener('keydown', (e) => this.onKey(e), true);
    this.root.addEventListener('pointerover', (e) => {
      const t = e.target instanceof Element ? e.target.closest('button:not([disabled])') : null;
      if (t === this.hoverEl) return;
      this.hoverEl = t;
      if (!t || !this.menu) return;
      const now = performance.now();
      if (now - this.lastHover < HOVER_GAP_MS) return;
      this.lastHover = now;
      this.sfx('hover');
    });
    onLocaleChange(() => this.relocalize());
    this.syncMotionClass();
    this.reducedMotion?.addEventListener('change', () => this.syncMotionClass());
  }

  relocalize(): void {
    applyLang(this.root);
    this.ctx.tip.hide();
    this.hub.relocalize();
    if (this.menu === 'pause') this.pause.relocalize();
    const old = this.hud;
    this.hud = new Hud(this.ctx);
    old.el.replaceWith(this.hud.el);
    old.dispose();
    if (this.session) this.hud.bind(this.session);
    this.hud.setVisible(this.menu !== 'hub' && this.menu !== 'results');
  }

  get preparingRun(): boolean { return this.loading.open; }

  prepareRun(opts: RunOptions, enter: () => void): void {
    if (this.preparingRun) return;
    const cls = classDefOf(this.ctx, opts.classKey, opts.role);
    const dungeon = this.app.listDungeons().find(d => d.id === opts.dungeonId);
    this.ctx.tip.hide();
    this.loading.replaceChildren(h('div', null,
      dungeon ? illustration('loading.' + dungeon.id, 'dr-loading-art') : null,
      h('h2', { id: 'dr-loading-title' }, tr('play.preparingDungeon')),
      cls && dungeon ? h('p', null, tr('play.depth', { name: className(cls), value: dungeonName(dungeon), depth: opts.depth })) : null,
      h('div', { class: 'dr-loading-meta' },
        h('span', { class: 'dr-loading-stage', 'aria-live': 'polite' }),
        h('strong', { class: 'dr-loading-percent' })),
      h('div', { class: 'dr-loading-track', role: 'progressbar', 'aria-labelledby': 'dr-loading-title',
        'aria-valuemin': 0, 'aria-valuemax': 100 }, h('div', { class: 'dr-loading-fill' })),
    ));
    this.setSceneProgress('layout', 0);
    this.entryButton = this.activeScreen()?.querySelector<HTMLButtonElement>('button[data-autofocus]:not(:disabled)') ?? null;
    if (this.entryButton) this.entryButton.disabled = true;
    this.loading.showModal();
    // A single frame callback still runs before paint. Leave one frame for the dialog first.
    this.entryFrame = requestAnimationFrame(() => { this.entryFrame = requestAnimationFrame(enter); });
  }

  setSceneProgress: SceneProgress = (phase, percent, done, total) => {
    const stage = tr(`play.loading.${phase}`);
    const label = total ? `${stage}  ${done} / ${total}`
      : phase === 'lighting' && done ? tr('play.loading.pipelines', { count: done }) : stage;
    const track = this.loading.querySelector<HTMLElement>('.dr-loading-track')!;
    track.setAttribute('aria-valuenow', String(percent));
    track.setAttribute('aria-valuetext', `${label} · ${percent}%`);
    track.querySelector<HTMLElement>('.dr-loading-fill')!.style.width = percent + '%';
    this.loading.querySelector('.dr-loading-percent')!.textContent = percent + '%';
    this.loading.querySelector('.dr-loading-stage')!.textContent = label;
  };

  closeLoading(): void {
    cancelAnimationFrame(this.entryFrame);
    if (this.entryButton) this.entryButton.disabled = false;
    this.entryButton = null;
    if (this.preparingRun) this.loading.close();
  }

  showEntryError(): void {
    const retry = this.hub.el.querySelector<HTMLButtonElement>('.dr-start');
    retry?.append(h('small', { role: 'alert' }, tr('play.entryFailed')));
    retry?.focus();
  }

  showHub(): void {
    this.closeLoading();
    delete this.root.dataset.realm;
    this.session = null;
    this.hud.unbind();
    this.modal.close(false);
    const tab = this.pendingTab;
    const cls = this.pendingClass;
    this.pendingTab = 'play';
    this.pendingClass = undefined;
    this.hub.open(tab, cls);
    this.setMenu('hub');
  }

  hubSelect(sel: HubSelection): boolean {
    if (this.menu !== 'hub' || !sel || typeof sel !== 'object') return false;
    return this.hub.select(sel);
  }

  onRunStart(session: ISessionView): void {
    this.closeLoading();
    this.root.dataset.realm = session.options.dungeonId;
    this.session = session;
    this.modal.close(false);
    this.hud.bind(session);
    // automated runs (playtests, attract mode) never block on the intro card; the HUD shows an AUTOPLAY tag instead
    if (session.options.autoplay) {
      this.introEl.replaceChildren();
      this.setMenu(null);
      return;
    }
    this.introEl.replaceChildren(buildIntro(this.ctx, session, () => {
      if (this.menu === 'intro') this.setMenu(null);
    }));
    this.setMenu('intro');
  }

  update(realDt: number, session: ISessionView | null): void {
    if(this.menu==='pause')this.pause.updateLedger();
    const dt = Number.isFinite(realDt) ? Math.max(0, Math.min(0.25, realDt)) : 0;
    if (session && this.menu !== 'hub' && this.menu !== 'results') this.hud.update(dt, session, this.menu === null);
    this.syncMotionClass();
  }

  handleEvents(events: SimEvent[], session: ISessionView): void {
    if (this.menu === 'hub' || this.menu === 'results') return;
    this.hud.handleEvents(events, session);
  }

  onRunEnd(result: RunResult, reward: RewardSummary): void {
    const scaling = this.session ? { ...this.session.run.scaling } : null;
    const opts = this.session?.options;
    this.modal.close(false);
    this.hub.markNew(reward.items.map((it) => it.uid));
    this.resultsEl.replaceChildren(buildResults(this.ctx, result, reward, scaling, {
      again: () => {
        this.sfx('confirm');
        this.app.startRun({
          dungeonId: result.dungeonId,
          depth: nextRunDepth(result, this.app.profile.sealDepth),
          role: result.role,
          classKey: result.classKey,
          spec: opts?.spec, loadout: opts?.loadout, companionSpecs: opts?.companionSpecs,
          companions: opts?.companions,
          partyMode: result.partyMode,
          autoplay: opts?.autoplay,
        });
      },
      hub: (tab) => {
        this.sfx('click');
        this.pendingTab = tab ?? 'play';
        this.pendingClass = tab ? result.classKey ?? result.role : undefined;
        this.app.exitRun();
      },
    }));
    this.hud.setVisible(false);
    this.setMenu('results');
  }

  setPaused(paused: boolean): void {
    if (paused) {
      if (this.menu === 'results' || this.menu === 'hub') return;
      this.pause.open();
      this.setMenu('pause');
    } else if (this.menu === 'pause') {
      this.modal.close(false);
      this.setMenu(null);
    }
  }

  // ───────────── internals ─────────────

  private sfx(name: UiSound): void {
    this.app.audio.ui(name);
  }

  private setMenu(menu: MenuId): void {
    this.menu = menu;
    this.ctx.tip.hide();
    show(this.hub.el, menu === 'hub');
    show(this.introEl, menu === 'intro');
    show(this.pause.el, menu === 'pause');
    show(this.resultsEl, menu === 'results');
    this.hud.setVisible(menu !== 'hub' && menu !== 'results');
    this.root.classList.toggle('is-menu', menu !== null);
    if (menu === 'hub') this.hub.focusDefault();
    else if (menu === 'pause') this.pause.focusDefault();
    else if (menu === 'intro' || menu === 'results') {
      const el = menu === 'intro' ? this.introEl : this.resultsEl;
      el.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    } else if (document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  private activeScreen(): HTMLElement | null {
    if (this.modal.open) return this.modal.layer;
    switch (this.menu) {
      case 'hub': return this.hub.el;
      case 'intro': return this.introEl;
      case 'pause': return this.pause.el;
      case 'results': return this.resultsEl;
      default: return null;
    }
  }

  private onKey(e: KeyboardEvent): void {
    if (this.preparingRun) return;
    if((e.target as HTMLElement|null)?.closest?.('[data-capturing]'))return;
    const scope = e.key.startsWith('Arrow') && !this.modal.open
      ? this.root.querySelector<HTMLElement>('.dr-lan:not([hidden])') ?? this.activeScreen()
      : this.activeScreen();
    if (!scope) return;
    if (e.key === 'Escape') {
      let handled = false;
      if (this.modal.open) {
        this.modal.close(false);
        handled = true;
      } else if (this.menu === 'hub') handled = this.hub.back();
      else if (this.menu === 'pause') handled = this.pause.back();
      if (handled) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      return;
    }
    if (e.key.startsWith('Arrow') && arrowNavigate(e, scope)) e.preventDefault();
  }

  private syncMotionClass(): void {
    const calm = this.ctx.calm();
    if (this.root.classList.contains('is-calm') !== calm) this.root.classList.toggle('is-calm', calm);
  }
}

export function createUi(): UiShell {
  return new Ui();
}
