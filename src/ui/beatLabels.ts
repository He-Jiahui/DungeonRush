import { atFixture, nearestUse, pledgeLabel } from '../run/beats/interact';
import { FIELD_AID_PERCENT, fieldAidOffer } from '../run/fieldAid';
import type { ISessionView } from '../core/types';
import { interactiveTask, clearingRemainder, itemLabel } from '../run/beats/guidance';
import { t } from '../i18n';
import { fixtureLabel } from './taskGuidance';
import type { SlotType } from '../run/beats/types';
export function pips(n: number) {
  const k = Math.max(0, Math.min(4, Math.floor(n)));
  return '●'.repeat(k) + '○'.repeat(4 - k);
}
export const glyph: Record<SlotType, string> = {
  counterattack: '⚑',
  recover: '◇',
  pull: '⚔',
  surge: '≋',
  gauntlet: '↯',
  sabotage: '⚒',
  hunt: '◎',
  escort: '♙',
  toll: '♪',
  hold: '◉',
  carry: '◇',
  quell: '♭',
  feed: '◒',
  rescue: '⚿',
  kindle: '✧',
  chase: '➟',
  defend: '⬡',
  lure: '↪',
  slip: '◌',
  weigh: '⚖',
  seize: '⇈',
  cleanse: '✣',
  pledge: '⚑',
  lesson: '◦',
  reckoning: '▤',
  miniboss: '♜',
  boss: '♛',
};

export function interactPrompt(session: ISessionView, key: string) {
  const { run, player } = session, b = interactiveTask(run);
  if (b?.grade && fieldAidOffer(run, session.world, player)) {
    const verb = t('route.aidOffer', { thread: t(run.info.thread!.label), pct: FIELD_AID_PERCENT });
    return key ? t('beat.use', { key, verb }) : verb;
  }
  if (!b || b.grade || clearingRemainder(run) || !player.alive || player.downed || player.stunned || player.action?.phase === 'windup') return '';
  const i = nearestUse(b.actors, player, b.room, session.world);
  if (b.keystone) {
    if (b.keystone === 'defend' || b.keystone === 'priority') return '';
    if (i !== undefined) {
      const verb = fixtureLabel(b, i, 'action');
      return key ? t('beat.use', {key, verb}) : verb;
    }
    const active = b.actors.findIndex(a => !a.done);
    if (active >= 0 && b.actors.slice(active + 1).some(a => a.fixtureKind && !a.done && atFixture(a,player.pos,session.world))) {
      return t('fixture.locked', {action: fixtureLabel(b, active, 'action')});
    }
    return '';
  }
  let verb: string;
  if (i === undefined) {
    if (b.type !== 'slip' || !run.pockets.includes('dark-lantern') || run.lanternUntil !== undefined) return '';
    verb = t('beat.lantern');
  } else {
    const a = b.actors[i];
    if (b.type === 'pledge') {
      const thread = run.info.thread!.id;
      verb = t('beat.pledgePrompt', { choice: t(pledgeLabel(thread, i)) }) + ' · ' +
        t(`route.${thread}.${i}` as import('../i18n/types').LabelKey);
    }
    else if (b.type === 'counterattack') verb = t('key.signalEarly');
    else if (b.type === 'recover') verb = t('gw.claim');
    else if (b.type === 'boss' && run.info.thread?.id === 'relic') verb = t('fixture.spend');
    else if (a.kind === 'item') verb = t(a.carrier === player.id ? 'beat.guide.putDown' : 'beat.guide.take', { item: t(itemLabel(b.room)) });
    else if (b.room === 'ossuary' || b.room === 'assay' || b.room === 'rise') verb = t('beat.guide.deliver', { item: t(itemLabel(b.room)) });
    else if (b.type === 'toll') verb = t('beat.guide.strike', { n: i + 1 });
    else if (b.room === 'branding') verb = t(a.kind === 'captive' ? 'beat.horn' : 'beat.hobble');
    else verb = t(b.type === 'hunt' ? 'beat.decoy' : b.type === 'hold' ? 'beat.stage' : b.room === 'greatring' ? 'beat.horn' : 'beat.ring');
  }
  return key ? t('beat.use', { key, verb }) : verb;
}
