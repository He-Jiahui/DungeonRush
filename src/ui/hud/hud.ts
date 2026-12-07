/** HUD root: lays out every HUD part, routes sim events to them, and refreshes them per frame from cheap reads. */
import type { IGameSession, SimEvent } from '../../core/types';
import type { UiCtx } from '../context';
import { h, show } from '../dom';
import { comboName } from '../format';
import { Announcer } from './announcer';
import { BossFrame, PartyFrames, PlayerHud, TargetFrame } from './frames';
import { DownedOverlay, ObjectiveMarker, Reticle, Vignette, WipeOverlay } from './overlays';
import { RunPanel } from './runPanel';

/** combo callouts within this window stack into a counter */
const COMBO_CHAIN_WINDOW = 2.5;

export class Hud {
  readonly el: HTMLElement;
  private readonly player: PlayerHud;
  private readonly party: PartyFrames;
  private readonly boss = new BossFrame();
  private readonly target = new TargetFrame();
  private readonly runPanel: RunPanel;
  private readonly announcer: Announcer;
  private readonly vignette: Vignette;
  private readonly downed = new DownedOverlay();
  private readonly wipe = new WipeOverlay();
  private readonly reticle = new Reticle();
  private readonly objective: ObjectiveMarker;
  private bound: IGameSession | null = null;
  private comboCount = 0;
  private comboClock = 0;
  private forcesDone = false;
  /** wing the party is in; a change announces the new wing once */
  private zone = '';
  private readonly autoTag: HTMLElement;
  private readonly topStack: HTMLElement;

  constructor(ctx: UiCtx) {
    this.player = new PlayerHud(ctx);
    this.party = new PartyFrames(ctx);
    this.runPanel = new RunPanel(ctx);
    this.announcer = new Announcer(ctx);
    this.vignette = new Vignette(ctx);
    this.objective = new ObjectiveMarker(ctx);
    this.autoTag = h('div', { class: 'dr-autoplay', hidden: true, role: 'status' }, 'Autoplay');
    this.topStack = h('div', { class: 'dr-hud-top' }, this.boss.el, this.target.el);
    this.el = h('div', { class: 'dr-hud', hidden: true },
      this.vignette.el,
      this.objective.el,
      this.reticle.el,
      this.topStack,
      this.announcer.bannerLayer,
      this.announcer.calloutLayer,
      h('div', { class: 'dr-hud-left' }, this.party.el),
      h('div', { class: 'dr-hud-right' }, this.runPanel.el, this.autoTag, this.announcer.toastLayer),
      h('div', { class: 'dr-hud-bottom' }, this.player.el),
      this.downed.el,
      this.wipe.el,
    );
    // banners and callouts sit below whatever the top stack (boss + target frames) currently occupies
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(() => {
        const bottom = this.topStack.offsetTop + this.topStack.offsetHeight;
        this.el.style.setProperty('--top-stack', Math.round(Number.isFinite(bottom) ? bottom : 0) + 'px');
      }).observe(this.topStack);
    }
  }

  bind(session: IGameSession): void {
    this.bound = session;
    this.player.bind(session);
    this.runPanel.bind(session);
    this.announcer.reset();
    this.vignette.reset();
    this.wipe.reset();
    this.comboCount = 0;
    this.comboClock = 0;
    this.forcesDone = session.run.forcesRequired > 0 && session.run.forces >= session.run.forcesRequired;
    this.zone = session.run.rooms[session.run.roomIndex]?.zone ?? '';
    show(this.autoTag, !!session.options.autoplay);
    show(this.el, true);
  }

  unbind(): void {
    this.bound = null;
    this.announcer.reset();
    show(this.el, false);
  }

  setVisible(on: boolean): void {
    show(this.el, on && this.bound !== null);
  }

  update(dt: number, session: IGameSession): void {
    if (session !== this.bound) this.bind(session);
    const p = session.player;
    this.player.update(dt, session);
    this.party.update(dt, session);
    this.boss.update(dt, session);
    this.target.update(dt, session);
    this.runPanel.update(session);
    this.announcer.update(dt);
    const low = p.alive && !p.downed && p.hp / Math.max(1, p.stats.maxHp) < 0.3;
    this.vignette.update(dt, low);
    this.downed.update(session);
    this.wipe.update(dt);
    this.reticle.update(session);
    this.objective.update(session);
    if (this.comboClock > 0) this.comboClock -= dt;
  }

  handleEvents(events: readonly SimEvent[], session: IGameSession): void {
    if (session !== this.bound) this.bind(session);
    const me = session.playerId;
    const a = this.announcer;
    for (const ev of events) {
      switch (ev.type) {
        case 'damage':
          if (ev.targetId === me && ev.amount > 0 && !ev.dot) this.vignette.hit(ev.amount / Math.max(1, session.player.stats.maxHp));
          break;
        case 'abilityStart':
          if (ev.id === me) this.player.abilityFired(ev.abilityId);
          break;
        case 'abilityFailed':
          if (ev.id === me) this.player.abilityFailed(ev.abilityId, ev.reason);
          break;
        case 'interrupted':
          if (ev.id === me) {
            this.player.interrupted();
            a.callout('Interrupted', 'bad');
          } else if (ev.byId === me) a.callout('Interrupt', 'kick', 'cast broken');
          this.boss.interrupted(ev.id);
          this.target.interrupted(ev.id);
          break;
        case 'dodged':
          if (ev.targetId === me) a.callout('Dodge', 'dodge');
          break;
        case 'combo':
          if (ev.srcId === me) {
            this.comboCount = this.comboClock > 0 ? this.comboCount + 1 : 1;
            this.comboClock = COMBO_CHAIN_WINDOW;
            a.callout(comboName(ev.primer), 'combo', this.comboCount > 1 ? 'combo \u00D7' + this.comboCount : 'combo');
          }
          break;
        case 'death':
          if (ev.team === 'party' && ev.id !== me) {
            const e = session.world.getEntity(ev.id);
            if (e) a.toast(e.name + ' has fallen', 'bad');
          }
          break;
        case 'revive':
          if (ev.id === me) a.toast('Back on your feet', 'good');
          break;
        case 'timerPenalty':
          this.runPanel.penalty(ev.seconds, ev.reason);
          break;
        case 'wipe':
          this.wipe.trigger();
          break;
        case 'bossEngage':
          this.boss.engage(ev.id, ev.title ?? '');
          a.showCard('Boss', ev.name, ev.title ?? '', 'boss', 2.8);
          break;
        case 'bossPhase':
          this.boss.setPhaseName(ev.id, ev.name);
          if (ev.phase > 1) a.showCard('Phase ' + ev.phase + ' of ' + ev.of, ev.name ?? 'The fight shifts', '', 'phase', 2.2);
          break;
        case 'bossDefeated':
          a.announce(ev.name + ' falls', 'success', 3);
          break;
        case 'announce':
          a.announce(ev.text, ev.style, ev.duration);
          break;
        case 'waveStart':
          a.toast('Wave ' + ev.wave + ' of ' + ev.of, 'bad');
          break;
        case 'roomEnter': {
          // crossing into another wing of an instance gets a title card line; rooms inside a wing only change the run panel
          const room = session.run.rooms.find((r) => r.id === ev.roomId);
          const zone = room?.zone ?? '';
          if (zone && zone !== this.zone) a.announce(zone, 'info', 2.6, room?.name ?? '');
          this.zone = zone;
          break;
        }
        case 'roomCleared': {
          const room = session.run.rooms.find((r) => r.id === ev.roomId);
          a.toast((room?.name ?? 'Room') + ' cleared', 'good');
          break;
        }
        case 'checkpoint':
          a.toast('Checkpoint reached', 'info');
          break;
        case 'forces':
          if (!this.forcesDone && ev.required > 0 && ev.value >= ev.required) {
            this.forcesDone = true;
            a.toast('Enemy forces complete', 'good');
          }
          break;
        case 'runPhase':
          if (ev.phase === 'active') a.toast('The clock is running', 'info');
          break;
        default:
          break;
      }
    }
  }
}
