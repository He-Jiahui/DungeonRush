import type { AbilityDef } from './types';

export const contactTail = .12;
/** Decorative release lifetime. Active fields, summons and statuses are restored from the world snapshot. */
export function castDuration(ability: AbilityDef): number {
  return ability.channel?.duration ?? .32;
}
