import { PressureWarnings, pendingLabel, stopLabel } from './pressure';
import { readCombat } from './combatRead';
import { resultToast, taskReadout } from '../taskGuidance';
import { clearingRemainder, currentTask } from '../../run/beats/guidance';
import { scriptFor } from '../../run/beats/scripts';
import type { LabelKey } from '../../i18n/types';
import {getStatus,hasStatusDef} from '../../core/registry';
import { statusName, entityName, roomName, roomZone } from '../content';
import { t as tr } from '../../i18n';
import { renderMsg } from '../../i18n/messages';
/** HUD root: lays out every HUD part, routes sim events to them, and refreshes them per frame from cheap reads. */
import type { ISessionView, SimEvent } from '../../core/types';
import type { UiCtx } from '../context';
import { h, show } from '../dom';
import { comboName } from '../format';
import { Announcer } from './announcer';
import { BossFrame, PartyFrames, PlayerHud, TargetFrame } from './frames';
import { EdgeThreats, DownedOverlay, ObjectiveMarker, Reticle, Vignette, WipeOverlay } from './overlays';
import { RunPanel } from './runPanel';
import { FightSlip } from './slip';
import { TallyDock } from './tally';
import { DownedRecap } from '../tally/recap';
import { GreyWolfHud } from './greywolf';

/** combo callouts within this window stack into a counter */
const COMBO_CHAIN_WINDOW = 2.5;

export class Hud {
  private readonly sourceHud = new GreyWolfHud();
  readonly tally: TallyDock;
  private readonly slip: FightSlip;
  readonly el: HTMLElement;
  private readonly player: PlayerHud;
  private readonly party: PartyFrames;
  private readonly boss = new BossFrame();
  private readonly pressure = new PressureWarnings();
  private readonly target:TargetFrame;
  private readonly runPanel: RunPanel;
  private readonly announcer: Announcer;
  private readonly vignette: Vignette;
  private readonly downed = new DownedOverlay();
  private readonly recap = new DownedRecap();
  private readonly wipe = new WipeOverlay();
  private readonly reticle = new Reticle();
  private readonly objective: ObjectiveMarker;
  private readonly edges:EdgeThreats;
  private bound: ISessionView | null = null;
  private jumpHintShown=false;
  private taskId = '';
  private comboCount = 0;
  private comboClock = 0;
  private forcesDone = false;
  /** wing the party is in; a change announces the new wing once */
  private zone = '';
  private readonly autoTag: HTMLElement;
  private readonly topStack: HTMLElement;

  private observer?: ResizeObserver;

  constructor(private readonly ctx: UiCtx) {
    this.tally = new TallyDock(ctx);
    this.slip = new FightSlip(ctx);
    this.player = new PlayerHud(ctx);
    this.party = new PartyFrames(ctx);this.target=new TargetFrame(ctx);
    this.runPanel = new RunPanel(ctx);
    this.announcer = new Announcer(ctx);
    this.vignette = new Vignette(ctx);
    this.objective = new ObjectiveMarker(ctx);this.edges=new EdgeThreats(ctx);
    this.autoTag = h('div', { class: 'dr-autoplay', hidden: true, role: 'status' }, tr('hud.autoplay'));
    this.topStack = h('div', { class: 'dr-hud-top' }, this.boss.el, this.target.el, this.pressure.el);
    this.el = h('div', { class: 'dr-hud', hidden: true },
      this.sourceHud.el, this.vignette.el,
      this.edges.el,this.objective.el,
      this.reticle.el,
      this.topStack,
      this.announcer.bannerLayer,
      this.announcer.calloutLayer,
      h('div', { class: 'dr-hud-left' }, this.party.el),
      h('div', { class: 'dr-hud-right' }, this.runPanel.el, this.autoTag, this.slip.el, this.announcer.toastLayer),
      h('div', { class: 'dr-hud-bottom' }, this.player.el),
      this.tally.el, this.tally.notice.el,
      this.downed.el,
      this.recap.el, this.recap.status,
      this.wipe.el,
    );
    this.objective.avoidPanels(this.party.el, this.runPanel.el.parentElement!, this.topStack, this.announcer.bannerLayer, this.player.el);
    // banners and callouts sit below whatever the top stack (boss + target frames) currently occupies
    if (typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(() => {
        const bottom = this.topStack.offsetTop + this.topStack.offsetHeight;
        this.el.style.setProperty('--top-stack', Math.round(Number.isFinite(bottom) ? bottom : 0) + 'px');
        const actionHeight = this.player.el.getBoundingClientRect().height;
        if (actionHeight > 0) this.sourceHud.el.style.setProperty('--source-action-height', `${Math.ceil(actionHeight + 18)}px`);
      });
      this.observer.observe(this.topStack);
      this.observer.observe(this.player.el);
    }
  }

  bind(session: ISessionView): void {
    this.bound = session;
    this.sourceHud.bind(session);
    this.player.bind(session);
    this.runPanel.bind(session);
    const bossId = session.run.bossId;
    const boss = bossId !== null ? session.world.getEntity(bossId) : null;
    if (boss) {
      this.boss.engage(boss.id,renderMsg({content:'boss',id:boss.defId,field:'title'}));
      if (session.run.bossPhase > 1) this.boss.setPhaseName(boss.id,renderMsg({content:'boss',id:boss.defId,field:`phase.${session.run.bossPhase}.name`}));
    }
    this.announcer.reset();
    this.taskId = '';
    // The opening beat starts before the HUD (and late LAN seats) subscribe.
    const task = currentTask(session.run);
    if (task && !task.grade && !clearingRemainder(session.run) && !(task.type === 'pledge' && session.run.pledge !== undefined) && !(task.type === 'lesson' && task.actors[0]?.done))
      this.introduce(task);
    this.vignette.reset();
    this.wipe.reset();
    this.comboCount = 0;
    this.comboClock = 0;
    this.forcesDone = session.run.forcesRequired > 0 && session.run.forces >= session.run.forcesRequired;
    this.zone = session.run.rooms[session.run.roomIndex]?.zone ?? '';
    show(this.autoTag, !!session.options.autoplay);
    show(this.el, true);
  }

  private introduce(task: { id: string; title: LabelKey; instruction: LabelKey }): void {
    if (task.id === this.taskId) return;
    this.taskId = task.id;
    const session = this.bound;
    const job = session && currentTask(session.run)?.id === task.id
      ? taskReadout(session.run, session.player, this.ctx.app.input.actionLabel('interact')).job : tr(task.instruction);
    const title = tr(task.title);
    this.announcer.dismiss('beat.banner');
    this.announcer.announce(title, 'info', 4, job === title ? '' : job, 'beat.banner');
  }

  dispose(): void {
    this.observer?.disconnect();
    this.objective.dispose();
    this.unbind();
    this.el.remove();
  }

  unbind(): void {
    this.bound = null;
    this.announcer.reset();
    show(this.el, false);
  }

  setVisible(on: boolean): void {
    if (on && this.bound) this.player.refreshKeyLabels();
    show(this.el, on && this.bound !== null);
  }

  update(dt: number, session: ISessionView, showTally: boolean): void {
    if (session !== this.bound) this.bind(session);
    this.sourceHud.update(session, dt);
    const p = session.player;
    this.tally.update(dt, session, showTally && !this.el.hidden);
    this.player.update(dt, session);
    const read = readCombat(session, slot => !!this.ctx.app.input.label(slot)), call = read.call;
    const hint = (id: number | null) => {
      if (id === null) return;
      const label = call?.target.id === id ? stopLabel(call.rank,this.ctx.app.input.label(call.slot)) : pendingLabel(read,id,session.playerId);
      return label ? {id,label} : undefined;
    };
    this.party.update(dt, session, read.marked);
    this.pressure.update(session, read, slot => this.ctx.app.input.label(slot));
    this.boss.update(dt, session, this.ctx.app.profile.settings.enemySigns, hint(session.run.bossId));
    this.target.update(dt, session, this.ctx.app.profile.settings.enemySigns, hint(p.targetId));
    this.runPanel.update(session);
    this.announcer.update(dt);
    const low = p.alive && !p.downed && p.hp / Math.max(1, p.stats.maxHp) < 0.3;
    this.vignette.update(dt, low);
    this.slip.update(session,showTally);
    this.downed.update(session);
    this.recap.update(session, showTally);
    this.wipe.update(dt);
    this.reticle.update(session);
    this.objective.update(session);this.edges.update(session);
    if (this.comboClock > 0) this.comboClock -= dt;
  }

  handleEvents(events: readonly SimEvent[], session: ISessionView): void {
    if (session !== this.bound) this.bind(session);
    const me = session.playerId;
    const a = this.announcer;
    for (const ev of events) {
      switch (ev.type) {
        case 'damage':
          if (ev.targetId === me && ev.amount > 0 && !ev.dot) this.vignette.hit(ev.amount / Math.max(1, session.player.stats.maxHp));
          break;
        case 'abilityStart':
          if (!this.jumpHintShown && ev.telegraph?.low && session.world.getEntity(ev.id)?.team==='hostile') {
            this.jumpHintShown=true;
            a.callout(tr('hud.jump.hint',{key:this.ctx.app.input.actionLabel('jump')}),'dodge');
          }
          if (ev.id === me) this.player.abilityFired(ev.abilityId);
          break;
        case 'abilityFailed':
          if (ev.id === me) this.player.abilityFailed(ev.abilityId, ev.reason);
          break;
        case 'statusApplied':
          if (ev.id===me && hasStatusDef(ev.statusId)&&((d)=>d.stun||d.root||d.silence)(getStatus(ev.statusId))) a.callout(statusName(ev.statusId),'bad');
          break;
        case 'interrupted':
          if (ev.id === me) {
            this.player.interrupted();
            a.callout(tr('hud.interrupted'), 'bad');
          } else if (ev.byId === me) a.callout(tr('hud.interrupt'), 'kick', tr('hud.castBroken'));
          this.boss.interrupted(ev.id);
          this.target.interrupted(ev.id);
          break;
        case 'dodged':
          if (ev.targetId === me) a.callout(tr(ev.how==='jump'?'hud.jump.cleared':'hud.dodge'), 'dodge');
          break;
        case 'combo':
          if (ev.srcId === me) {
            this.comboCount = this.comboClock > 0 ? this.comboCount + 1 : 1;
            this.comboClock = COMBO_CHAIN_WINDOW;
            a.callout(comboName(ev.primer), 'combo', this.comboCount > 1 ? tr('hud.combo2', { comboCount: this.comboCount }) : tr('hud.combo'));
          }
          break;
        case 'death':
          if (ev.team === 'party' && ev.id !== me) {
            const e = session.world.getEntity(ev.id);
            if (e) a.toast(tr('hud.hasFallen', { name: entityName(e) }), 'bad');
          }
          break;
        case 'revive':
          if (ev.id === me) a.toast(tr('hud.backOnYourFeet'), 'good');
          break;
        case 'timerPenalty':
          this.runPanel.penalty(ev.seconds, ev.reason);
          break;
        case 'wipe':
          this.taskId = '';
          a.dismiss('beat.banner');
          this.wipe.trigger();
          break;
        case 'bossEngage':
          this.boss.engage(ev.id, renderMsg({content:'boss',id:ev.defId,field:'title'}));
          a.showCard(tr('hud.boss'), renderMsg({content:'boss',id:ev.defId,field:'name'}), renderMsg({content:'boss',id:ev.defId,field:'title'}), 'boss', 2.8);
          break;
        case 'bossPhase':
          const phaseName = renderMsg({content:'boss',id:ev.defId,field:`phase.${ev.phase}.name`});
          this.boss.setPhaseName(ev.id, phaseName);
          if (ev.phase > 1) a.showCard(tr('hud.phaseOf', { phase: ev.phase, of: ev.of }), phaseName, '', 'phase', 2.2);
          break;
        case 'bossDefeated':
          a.announce(tr('hud.falls', { value: renderMsg({content:'boss',id:ev.defId,field:'name'}) }), 'success', 3);
          break;
        case 'beatStart': {
          const task = scriptFor(session.run.info.id).beats.find(b => b.id === ev.id);
          if (task) this.introduce(task);
          break;
        }
        case 'pledgeChosen':
          a.dismiss('beat.banner');
          break;
        case 'beatResolve':
          a.dismiss('beat.banner');
          a.toast(resultToast(session.run, ev.id, ev.grade), ev.grade === 'full' ? 'good' : ev.grade === 'lapsed' ? 'bad' : 'info');
          break;
        case 'announce': {
          const key = 'key' in ev.msg ? ev.msg.key : '';
          if (key === 'beat.banner' || key === 'beat.full' || key === 'beat.partial') break; // Handled by beatStart/beatResolve.
          if (key === 'beat.feedback.practiced' || key === 'beat.feedback.missed') {
            a.dismiss('beat.banner');
            a.toast(renderMsg(ev.msg), key === 'beat.feedback.missed' ? 'bad' : 'good');
          } else if (key.startsWith('beat.feedback.')) a.toast(renderMsg(ev.msg));
          else a.announce(renderMsg(ev.msg), ev.style, ev.duration, '', key || undefined);
          break;
        }
        case 'waveStart':
          a.toast(tr('hud.waveOf', { wave: ev.wave, of: ev.of }), 'bad');
          break;
        case 'roomEnter': {
          // crossing into another wing of an instance gets a title card line; rooms inside a wing only change the run panel
          const room = session.run.rooms.find((r) => r.id === ev.roomId);
          const zone = room?.zone ?? '';
          if (room && zone && zone !== this.zone) a.announce(roomZone(session.run.info.id,room.id), 'info', 2.6, roomName(session.run.info.id,room.id));
          this.zone = zone;
          break;
        }
        case 'roomCleared': {
          if (session.run.beats.some(b => b.room === ev.roomId)) break; // The named grade is the clear toast.
          const room = session.run.rooms.find((r) => r.id === ev.roomId);
          a.toast(tr('hud.cleared', { value: (room ? roomName(session.run.info.id,room.id) : tr('hud.room')) }), 'good');
          break;
        }
        case 'checkpoint':
          a.toast(tr('hud.checkpointReached'), 'info');
          break;
        case 'forces':
          if (!this.forcesDone && ev.required > 0 && ev.value >= ev.required) {
            this.forcesDone = true;
            a.toast(tr('hud.enemyForcesComplete'), 'good');
          }
          break;
        case 'runPhase':
          if (ev.phase === 'active') a.toast(tr('hud.theClockIsRunning'), 'info');
          break;
        default:
          break;
      }
    }
  }
}
