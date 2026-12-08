import {pips} from '../beatLabels';
import { getBlueprint } from '../../run/dungeons';
import { onPatch,chalkAt } from '../../run/roadFloors';
import { affixDesc, affixName, roomName, roomZone } from '../content';
import { t as tr } from '../../i18n';
import { renderMsg } from '../../i18n/messages';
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
  private readonly thread=new Txt(h('span',{class:'dr-zone',style:'color:#d8f27a'}));
  private readonly notch=h('i',{style:'position:absolute;top:0;bottom:0;border-left:2px solid white;background:#d8f27a44'});
  private readonly beatMeter=new Bar('dr-forces','dr-forces-fill',[this.notch]);
  private readonly beatRead=new Txt(h('small',{style:'color:#d8f27a'}));
  private readonly groundCue=new Txt(h('span',{class:'dr-zone'}));
  private readonly penaltyEl: HTMLElement;
  private lastSecond = NaN;
  private deathLimit = -1;
  private deathCount = -1;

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
    this.forcesEl = h('div', { class: 'dr-run-row dr-forces-row' }, h('small', null, tr('hud.forces')), this.forces.el, forcesTextEl);
    this.affixes = h('div', { class: 'dr-run-affixes' });
    // wing of the instance (open-air dungeons name their wings); hidden where a dungeon has none
    this.zoneEl = h('div', { class: 'dr-zone' });
    this.zone = new Txt(this.zoneEl);
    const roomEl = h('span', { class: 'dr-room' });
    const waveEl = h('span', { class: 'dr-wave' });
    const objEl = h('div', { class: 'dr-objective' });
    this.room = new Txt(roomEl);
    this.wave = new Txt(waveEl);
    this.objective = new Txt(objEl,true);
    this.el = h('div', { class: 'dr-run' },
      h('div', { class: 'dr-clock-wrap' }, this.clockEl, this.penaltyEl),
      h('div', { class: 'dr-tier-row' }, this.tierEl, noteEl),
      this.timeBar.el,
      h('div', { class: 'dr-run-row' }, h('small', null, tr('hud.deaths')), this.deaths, deathTextEl),
      this.forcesEl,this.thread.el,
      this.affixes,
      this.zoneEl, this.groundCue.el,
      h('div', { class: 'dr-run-room' }, roomEl, waveEl),
      objEl,this.beatMeter.el,this.beatRead.el,
    );
  }

  bind(session: ISessionView): void {
    this.el.dataset.mode = session.options.partyMode;
    this.lastSecond = NaN;
    this.deathLimit = -1;
    this.deathCount = -1;
    this.affixes.replaceChildren(...session.run.affixes.map((a) => {
      const chip = h('span', { class: 'dr-run-affix', tabindex: '-1', 'aria-label': affixName(a) + ': ' + affixDesc(a) }, a.icon ?? '\u2726');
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
    const beat=run.beat,actor=beat?.actors.filter(a=>a.usable&&!a.done&&!a.cooldown&&Math.hypot(a.x-session.player.pos.x,a.z-session.player.pos.z)<=2.2).sort((a,b)=>Math.hypot(a.x-session.player.pos.x,a.z-session.player.pos.z)-Math.hypot(b.x-session.player.pos.x,b.z-session.player.pos.z))[0];
    this.thread.set(run.info.thread?tr(run.info.thread.label)+' '+pips(run.threadTokens):'');
    const live=beat&&!beat.grade&&beat.meter.max>0;show(this.beatMeter.el,!!live&&!beat.hideMeter);this.beatMeter.fill.style.background='#d8f27a';if(live)this.beatMeter.set(beat.meter.value/beat.meter.max);
    show(this.notch,!!live&&beat.meter.centre!==undefined);if(live&&beat.meter.centre!==undefined){const span=beat.meter.tolerance??0;this.notch.style.left=100*(beat.meter.centre-span)/beat.meter.max+'%';this.notch.style.width=200*span/beat.meter.max+'%'}
    const verb=actor&&beat?(beat.type==='pledge'?renderMsg({key:`beat.${run.info.thread!.id}.pledge${beat.actors.indexOf(actor)}` as import('../../i18n/types').MsgKey}):actor.kind==='item'?tr(actor.carrier===session.playerId?'beat.putdown':'beat.pickup'):tr(beat.type==='hunt'?'beat.decoy':beat.type==='toll'?'beat.strike':beat.type==='hold'?'beat.stage':beat.room==='branding'?(actor.kind==='captive'?'beat.horn':'beat.hobble'):beat.room==='greatring'?'beat.horn':beat.type==='boss'||beat.type==='miniboss'||beat.type==='lesson'?'beat.ring':'beat.deliver')):'';
    this.beatRead.set(live?(actor?this.ctx.app.input.actionLabel('interact')+' · '+verb+' · ':beat.room==='chandlers'&&run.pockets.includes('dark-lantern')&&run.lanternUntil===undefined?this.ctx.app.input.actionLabel('interact')+' · '+tr('beat.lantern')+' · ':'')+(beat.hideMeter?'—':Math.floor(beat.meter.value)+'/'+Math.ceil(beat.meter.max))+(beat.notes?.length?' · '+beat.notes.map(i=>i+1).join(' '):''):'');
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
    this.forcesText.set(req > 0 ? (frac >= 1 ? '\u2713 100%' : Math.floor(frac * 100) + '%') : '');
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
    this.room.set(room ? roomName(run.info.id,room.id) : '');
    this.wave.set(room && room.waves > 0 && room.state === 'active' ? tr('hud.wave', { value: Math.max(1, room.wave), waves: room.waves }) : '');
    this.objective.set(cue===tr('hud.overlay.unlit') ? renderMsg(run.objective)+' · '+tr('objective.relight') : renderMsg(run.objective));
  }
}
