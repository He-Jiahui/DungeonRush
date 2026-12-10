import { liveCast } from '../../core/castResponse';
import { markAftershock } from '../../mechanics/encounterTempo';
import { vdist } from '../../core/math';
import type { ISessionView, SlotKey } from '../../core/types';
import { t } from '../../i18n';
import { abilityName, entityName } from '../content';
import { h, show, Txt } from '../dom';
import type { CombatRead, Warning } from './combatRead';

export function stopLabel(rank: number, key: string) {
  return t(rank === 3 ? 'hud.stopKey' : 'hud.controlKey', { key });
}
export function pendingLabel(read: CombatRead, casterId: number, playerId: number) {
  const stop = read.pending.get(casterId);
  if (stop) return t(stop.rank === 3 ? (stop.by.id === playerId ? 'hud.yourKickSent' : 'hud.allyKickSent') :
    (stop.by.id === playerId ? 'hud.yourControlSent' : 'hud.allyControlSent'));
}
function roleAnswer(s: ISessionView, warning: Warning, read: CombatRead, key: (slot: SlotKey) => string) {
  const { caster, member } = warning, p = s.player;
  if (caster.action?.abilityId === 'boss.bellwarden.knell') return t('hud.takeBellCover');
  if (p.role === 'healer') {
    if (!member) return t('hud.prepareParty');
    const canWard = read.ward && vdist(p.pos, member.pos) - member.radius <= read.ward.range && s.world.lineOfSight(p.pos, member.pos);
    return t(canWard ? 'hud.prepareMark' : 'hud.healMark');
  }
  if (member && member.id !== p.id) return t(p.role === 'tank' ? 'hud.holdThreat' : 'hud.keepAttacking');
  return read.guard ? t('hud.guardKey', { key: key(read.guard) }) : t('hud.prepareImpact');
}

/** Separate lanes stay readable even with an idle lock and a caster off screen. */
export class PressureWarnings {
  private readonly lanes = [this.row(), this.row()];
  private readonly aftershock = this.row();
  private readonly otherCast = this.row();
  readonly el = h('div', { class: 'dr-pressure-warnings', hidden: true }, ...this.lanes.map(l => l.el), this.aftershock.el, this.otherCast.el);
  private row() {
    const who = new Txt(h('b')), answer = new Txt(h('span')), time = new Txt(h('time'));
    return { who, answer, time, el: h('div', { class: 'dr-pressure-warning', hidden: true },
      h('span', { class: 'dr-pressure-info', role: 'status' }, who.el, answer.el), time.el) };
  }
  update(session: ISessionView, read: CombatRead, keyLabel: (slot: SlotKey) => string) {
    this.lanes.forEach((row, i) => {
      const threat = read.lanes[i]; show(row.el, !!threat);
      if (!threat) return;
      const { caster, member, left } = threat;
      const who = i === 1 ? t('hud.pressureParty') : member!.id === session.playerId ? t('hud.pressureYou') :
        t('hud.pressureAlly', { name: session.networked && member!.kind === 'player' ? member!.name : entityName(member!) });
      const call = read.call?.target.id === caster.id ? read.call : undefined;
      const count = read.counts[i];
      row.who.set((count > 1 ? t('hud.multipleWarns', { who, n: count }) : who) + ' · ' + entityName(caster));
      // If a cast frame already reports the incoming stop, keep the impact lane available for preparation.
      const framed = caster.id === session.player.targetId || (caster.id === session.run.bossId && session.run.phase === 'active');
      const incoming = framed ? undefined : pendingLabel(read,caster.id,session.playerId);
      row.answer.set(call ? stopLabel(call.rank,keyLabel(call.slot)) : incoming ?? roleAnswer(session,threat,read,keyLabel));
      row.time.set(t(threat.pulses ? 'hud.nextPulseCount' : i === 1 && count > 1 ? 'hud.firstImpactSeconds' : 'hud.pressureSeconds', { time: Math.max(0, left).toFixed(1), n:threat.pulses }));
    });
    const call = read.call;
    const offFrame = call && !read.lanes.some(l => l?.caster.id === call.target.id) && call.target.id !== session.player.targetId &&
      !(call.target.id === session.run.bossId && session.run.phase === 'active');
    show(this.otherCast.el, !!offFrame);
    if (call && offFrame) {
      const e = call.target, a = e.action!;
      this.otherCast.who.set(entityName(e) + ' · ' + abilityName(liveCast(e) ?? a.abilityId));
      this.otherCast.answer.set(stopLabel(call.rank, keyLabel(call.slot)));
      this.otherCast.time.set(t('hud.pressureSeconds', { time: Math.max(0, a.duration - a.t).toFixed(1) }));
    }
    show(this.aftershock.el, read.aftershockIn !== undefined);
    if (read.aftershockIn !== undefined) {
      this.aftershock.who.set(abilityName(read.aftershockAbility ?? markAftershock.id));
      this.aftershock.answer.set(t('hud.leaveAftershock'));
      this.aftershock.time.set(t('hud.pressureSeconds', { time: read.aftershockIn.toFixed(1) }));
    }
    show(this.el, read.lanes.some(Boolean) || !!offFrame || read.aftershockIn !== undefined);
  }
}
