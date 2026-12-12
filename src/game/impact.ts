import { getAbility, hasAbility } from '../core/registry';
import type { ContactFeedback } from './feel';

/** The first settled HP loss owns the accent, including a channel that starts with a pulse. */
export function isHighlight(hit: ContactFeedback, playerId: number): boolean {
  if (hit.srcId !== playerId || hit.amount <= 0 || hit.dot || hit.primary === false) return false;
  if (hit.killed && hit.pulseIndex === undefined) return true;
  return hit.primary === true && !!hit.abilityId && hasAbility(hit.abilityId) &&
    !!getAbility(hit.abilityId).tags?.includes('ultimate');
}
