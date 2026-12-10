import { getStatus } from './registry';
import type { AbilityDef } from './types';

/** Time the game asks a source spell to persist before dismissing its remaining particles. */
export function castDuration(ability: AbilityDef): number {
  if (ability.channel) return ability.channel.duration;
  let seconds = Math.max(1, ability.recovery);
  for (const effect of ability.effects) {
    if(effect.type==='prime')continue; // the victim's mark outlives its delivery
    const duration = effect.type === 'status' ? getStatus(effect.status).duration
      : 'duration' in effect ? effect.duration : undefined;
    if (typeof duration === 'number' && Number.isFinite(duration)) seconds = Math.max(seconds, duration);
  }
  return seconds;
}
