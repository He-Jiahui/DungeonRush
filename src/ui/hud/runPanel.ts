import { currentTask } from '../../run/beats/guidance';
import { taskReadout } from '../taskGuidance';
import { routeBrief } from '../routeBrief';
import {glyph,symbol} from '../glyphs';
import { iconArt } from '../iconArt';
import { getBlueprint } from '../../run/dungeons';
import { onPatch,chalkAt } from '../../run/roadFloors';
import { affixDesc, affixName, roomName, roomZone } from '../content';
import { t as tr } from '../../i18n';
/** Top-right run panel: countdown with Seal tiers, penalties, death pips, forces, affixes, room / wave, objective. */
import type { ISessionView } from '../../core/types';
import type { UiCtx } from '../context';
import { Bar, flag, h, pulse, show, Txt } from '../dom';
import { fmtClock, readTimer } from '../format';

export class RunPanel {
  readonly el: HTMLElement;
  private readonly clock: Txt;
  private readonly clockEl: HTMLElement;
  private readonly tierEl: HTMLElement;
  private readonly tier: Txt;
  private readonly tierNote: Txt;
  private readonly timeBar: Bar;
  private readonly deaths: HTMLElement;
  private readonly deathText: Txt;
  private readonly forces: Bar;
  private readonly forcesText: Txt;
  private readonly forcesEl: HTMLElement;
  private readonly affixes: HTMLElement;
  private readonly zoneEl: HTMLElement;
  private readonly zone: Txt;
  private readonly room: Txt;
  private readonly wave: Txt;
  private readonly objective: Txt;
  private readonly taskTitle = new Txt(h('strong', { class: 'dr-task-title' }));
  private readonly thread=new Txt(h('span',{class:'dr-zone',style:'color:#d8f27a'}));
  private readonly notch=h('i',{style:'position:absolute;top:0;bottom:0;border-left:2px solid white;background:#d8f27a44'});
  private readonly beatMeter=new Bar('dr-task-meter','dr-task-fill',[this.notch]);
  private readonly beatRead=new Txt(h('span',{class:'dr-task-read'}));
  private readonly groundCue=new Txt(h('span',{class:'dr-zone'}));
  private readonly penaltyEl: HTMLElement;
  private lastSecond = NaN;
  private deathLimit = -1;
  private deathCount = -1;
  private reserveMax = 0;

  constructor(private readonly ctx: UiCtx) {
    this.clockEl = h('div', { class: 'dr-clock', role: 'timer', 'aria-label': tr('hud.timeRemaining') });
    this.clock = new Txt(this.clockEl);
    this.tierEl = h('span', { class: 'dr-tier' });
    this.tier = new Txt(this.tierEl);
    const noteEl = h('span', { class: 'dr-tier-note' });
    this.tierNote = new Txt(noteEl);
    this.timeBar = new Bar('dr-timebar', 'dr-timebar-fill', [h('i', { class: 'dr-mark m40' }), h('i', { class: 'dr-mark m20' })]);
    this.penaltyEl = h('div', { class: 'dr-penalty', 'aria-live': 'assertive' });
    this.deaths = h('span', { class: 'dr-deaths', 'aria-hidden': 'true' });
    const deathTextEl = h('span', { class: 'dr-death-text' });
    this.deathText = new Txt(deathTextEl);
    this.forces = new Bar('dr-forces', 'dr-forces-fill');
    const forcesTextEl = h('span', { class: 'dr-forces-text' });
    this.forcesText = new Txt(forcesTextEl);
    this.forcesEl = h('div', { class: 'dr-run-row dr-forces-row' }, glyph(symbol('banner'),tr('hud.forces'),16), this.forces.el, forcesTextEl);
    this.affixes = h('div', { class: 'dr-run-affixes' });
    // wing of the instance (open-air dungeons name their wings); hidden where a dungeon has none
    this.zoneEl = h('div', { class: 'dr-zone' });
    this.zone = new Txt(this.zoneEl);
    const roomEl = h('span', { class: 'dr-room' });
    const waveEl = h('span', { class: 'dr-wave' });
    const objEl = h('div', { class: 'dr-objective', 'aria-live': 'polite', 'aria-atomic': 'true' });
    this.room = new Txt(roomEl);
    this.wave = new Txt(waveEl);
    this.objective = new Txt(objEl,true);
    this.el = h('div', { class: 'dr-run' },
      h('div', { class: 'dr-clock-wrap' }, this.clockEl, this.penaltyEl),
      h('div', { class: 'dr-tier-row' }, this.tierEl, noteEl),
      this.timeBar.el,
      h('div', { class: 'dr-run-row' }, glyph(symbol('crack'),tr('hud.deaths'),16), this.deaths, deathTextEl),
      this.forcesEl,this.thread.el,
      this.affixes,
      this.zoneEl, this.groundCue.el,
      h('div', { class: 'dr-run-room' }, roomEl, waveEl),
      h('div', { class: 'dr-task' }, this.taskTitle.el, objEl, this.beatMeter.el, this.beatRead.el),
    );
  }

  bind(session: ISessionView): void {
    this.reserveMax = routeBrief(session.run.info.id)?.max ?? 0;
    show(this.thread.el, this.reserveMax > 0);
    this.el.dataset.mode = session.options.partyMode;
    this.lastSecond = NaN;
    this.deathLimit = -1;
    this.deathCount = -1;
    this.affixes.replaceChildren(...session.run.affixes.map((a) => {
      const chip = h('span', { class: 'dr-run-affix', tabindex: '-1', 'aria-label': affixName(a) + ': ' + affixDesc(a) }, iconArt(a.id, a.icon ?? '\u2726'));
      this.ctx.tip.bind(chip, () => h('div', { class: 'dr-tip-body' }, h('div', { class: 'dr-tip-title' }, affixName(a)), h('p', { class: 'dr-tip-text' }, affixDesc(a))));
      return chip;
    }));
    show(this.affixes, session.run.affixes.length > 0);
    this.penaltyEl.textContent = '';
  }

  penalty(seconds: number, reason: string): void {
    this.penaltyEl.textContent = tr('hud.s', { value: Math.round(seconds) });
    this.penaltyEl.title = reason === 'wipe' ? tr('hud.partyWipe') : tr('hud.partyMemberFell');
    const frames: Keyframe[] = this.ctx.calm()
      ? [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }]
      : [{ opacity: 1, transform: 'translateY(0) scale(1.35)' }, { opacity: 1, transform: 'translateY(-4px) scale(1)', offset: 0.6 }, { opacity: 0, transform: 'translateY(-14px)' }];
    pulse(this.penaltyEl, frames, 1600);
    this.penaltyEl.style.opacity = '0';
    if (!this.ctx.reduceFlash()) pulse(this.clockEl, [{ color: '#ff5a36', textShadow: '0 0 18px rgba(255,90,54,.9)' }, { color: '', textShadow: '' }], 700);
  }

  update(session: ISessionView): void {
    const run = session.run;
    const beat=run.beat;
    this.thread.set(run.info.thread && this.reserveMax ? tr('route.reserve', { thread: tr(run.info.thread.label), n: run.threadTokens, max: this.reserveMax }) : '');
    const task = taskReadout(run, session.player, this.ctx.app.input.actionLabel('interact'));
    this.taskTitle.set(task.title);
    show(this.taskTitle.el.parentElement!, !!task.job);
    this.beatRead.set(task.readout);
    show(this.beatRead.el, !!task.readout);
    show(this.beatMeter.el, task.fraction !== undefined);
    if (task.fraction !== undefined) this.beatMeter.set(task.fraction);
    const meter = beat?.meter;
    const notched = task.fraction !== undefined && meter?.centre !== undefined;
    show(this.notch, notched);
    if (notched) {
      const span = meter.tolerance ?? 0;
      this.notch.style.left = 100 * (meter.centre! - span) / meter.max + '%';
      this.notch.style.width = 200 * span / meter.max + '%';
    }
    const t = readTimer(run.timeLimit, run.elapsed, run.penalty);
    const sec = Math.floor(t.remaining);
    if (sec !== this.lastSecond) {
      this.lastSecond = sec;
      this.clock.set((t.remaining < 0 ? '+' : '') + fmtClock(t.remaining < 0 ? -t.remaining : t.remaining));
      const intro = run.phase === 'intro';
      this.tier.set(t.upgrade > 0 ? '+' + t.upgrade : tr('hud.overtime'));
      this.tierNote.set(intro ? tr('hud.startsWhenYouMoveOut') : t.upgrade > 1 ? tr('hud.dropsIn', { value: fmtClock(t.untilDrop) }) : t.upgrade === 1 ? tr('hud.inTime') : tr('hud.sealHolds'));
      this.el.dataset.tier = String(t.upgrade);
      flag(this.el, 'is-urgent', t.remaining > 0 && t.remaining <= 60 && run.phase === 'active');
    }
    this.timeBar.set(t.frac);
    if (run.deathLimit !== this.deathLimit || run.deaths !== this.deathCount) {
      if (run.deathLimit !== this.deathLimit) {
        this.deathLimit = run.deathLimit;
        this.deaths.replaceChildren();
        for (let i = 0; i < run.deathLimit; i++) this.deaths.appendChild(h('i'));
      }
      this.deathCount = run.deaths;
      for (let i = 0; i < this.deaths.children.length; i++) flag(this.deaths.children[i], 'on', i < run.deaths);
      this.deathText.set(run.deaths + '/' + run.deathLimit);
      flag(this.el, 'is-deathwarn', run.deathLimit - run.deaths <= 1);
    }
    const req = run.forcesRequired > 0 ? run.forcesRequired : 0;
    const frac = req > 0 ? Math.min(1, run.forces / req) : 1;
    this.forces.set(frac);
    this.forcesText.set(req > 0 ? tr('route.forces', { pct: Math.floor(frac * 100) }) : '');
    flag(this.forcesEl, 'is-done', frac >= 1);
    show(this.forcesEl, req > 0);

    let cue='';
    if(run.wind!==undefined) cue=tr('hud.wind')+' '+['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(run.wind/(Math.PI/4))+8)%8];
    if(run.floorActive){const patches=getBlueprint(run.info.id).overlays??[],i=patches.findIndex((p,i)=>run.floorActive![i]&&onPatch(p,session.player.pos));
      if(i>=0){const p=patches[i];cue=tr(p.kind==='unlit'?'hud.overlay.unlit':p.kind==='wornway'?'hud.overlay.wornway':chalkAt(p,session.player.pos,run.scaleAngle??0)?'hud.overlay.chalk':'hud.overlay.ink');}}
    const marked=run.weighMarks?.[session.playerId];
    if(marked!==undefined)cue+=' → '+tr(marked?'hud.overlay.chalk':'hud.overlay.ink');
    this.groundCue.set(cue);show(this.groundCue.el,!!cue);
    const room = run.rooms[run.roomIndex];
    this.zone.set(room?.zone ? roomZone(run.info.id,room.id) : '');
    show(this.zoneEl, !!room?.zone);
    this.room.set(room ? tr('route.stage', { n: run.roomIndex + 1, max: run.rooms.length, room: roomName(run.info.id, room.id) }) : '');
    this.wave.set(room && beat?.type === 'surge' && room.wave > 0 && room.state === 'active' ? tr('hud.wave', { value: Math.max(1, room.wave), waves: room.waves }) : '');
    this.objective.set(!currentTask(run) && cue===tr('hud.overlay.unlit') ? task.job+' · '+tr('objective.relight') : task.job);
  }
}
