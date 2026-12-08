import { nearestUse } from '../run/beats/interact';
import type { ISessionView } from '../core/types';
import { t, renderMsg } from '../i18n';
import type { SlotType } from '../run/beats/types';
export function pips(n: number) {
  const k = Math.max(0, Math.min(4, Math.floor(n)));
  return '●'.repeat(k) + '○'.repeat(4 - k);
}
export const glyph: Record<SlotType, string> = {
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
  const { run, player } = session,
    b = run.beat;
  if (!b || b.grade || !player.alive || player.stunned || player.action?.phase === 'windup') return '';
  const i = nearestUse(b.actors, player),
    a = b.actors[i ?? -1];
  if (!a)
    return b.room === 'chandlers' && run.pockets.includes('dark-lantern') && run.lanternUntil === undefined
      ? key + ' · ' + t('beat.lantern')
      : '';
  const verb =
    b.type === 'pledge'
      ? renderMsg({ key: `beat.${run.info.thread!.id}.pledge${i}` as import('../i18n/types').LabelKey })
      : a.kind === 'item'
        ? t(a.carrier === player.id ? 'beat.putdown' : 'beat.pickup')
        : t(
            b.type === 'hunt'
              ? 'beat.decoy'
              : b.type === 'toll'
                ? 'beat.strike'
                : b.type === 'hold'
                  ? 'beat.stage'
                  : b.room === 'branding'
                    ? a.kind === 'captive'
                      ? 'beat.horn'
                      : 'beat.hobble'
                    : b.room === 'greatring'
                      ? 'beat.horn'
                      : b.type === 'boss' || b.type === 'miniboss' || b.type === 'lesson'
                        ? 'beat.ring'
                        : 'beat.deliver',
          );
  return key + ' · ' + verb;
}
