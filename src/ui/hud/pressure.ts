import { controlWindow, kickWindow, liveCast, pressureHit } from '../../core/castResponse';
import type { ISessionView, ReplicatedEntity } from '../../core/types';
import { t } from '../../i18n';
import { entityName } from '../content';
import { h, show, Txt } from '../dom';

/** Keep a named hit and a party hit visible together, including when the caster is off screen or untargeted. */
export class PressureWarnings {
  private readonly lanes = [this.row(), this.row()];
  readonly el = h('div', { class: 'dr-pressure-warnings', hidden: true }, ...this.lanes.map(l => l.el));
  private row() {
    const label = new Txt(h('span', { role: 'status' })), time = new Txt(h('time'));
    return { label, time, el: h('div', { class: 'dr-pressure-warning', hidden: true }, label.el, time.el) };
  }
  update(session: ISessionView) {
    const { world, playerId } = session;
    const lanes: ({ caster: ReplicatedEntity; member?: ReplicatedEntity; left: number } | undefined)[] = [];
    for (const caster of world.entities) {
      const a = caster.action;
      if (!caster.alive || !a?.warnedIds?.length || a.phase === 'recovery') continue;
      const def = liveCast(caster), party = pressureHit(def)?.unavoidable === 'party';
      const member = party ? undefined : world.getEntity(a.warnedIds[0]);
      if (party ? !a.warnedIds.includes(playerId) : !member?.alive) continue;
      const lane = party ? 1 : 0;
      const left = a.phase === 'channel' ? a.tickLeft : a.duration - a.t + (def?.channel?.interval ?? 0);
      const prior = lanes[lane];
      const personal = member?.id === playerId, priorPersonal = prior?.member?.id === playerId;
      if (!prior || (personal && !priorPersonal) || (personal === priorPersonal && left < prior.left)) lanes[lane] = { caster, member, left };
    }
    this.lanes.forEach((row, i) => {
      const threat = lanes[i]; show(row.el, !!threat);
      if (!threat) return;
      const { caster, member, left } = threat;
      const who = i === 1 ? t('hud.pressureParty') : member!.id === playerId ? t('hud.pressureYou') : t('hud.pressureAlly', { name: session.networked && member!.kind === 'player' ? member!.name : entityName(member!) });
      const answer = caster.action?.abilityId === 'boss.bellwarden.knell' ? t('hud.pressureCover') : kickWindow(caster) ? t('hud.pressureKick') : controlWindow(caster) ? t('hud.pressureControl') : t('hud.pressureGuard');
      row.label.set(who + ' · ' + answer);
      row.time.set(t('hud.pressureSeconds', { time: Math.max(0, left).toFixed(1) }));
    });
    show(this.el, lanes.some(Boolean));
  }
}
