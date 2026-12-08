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
