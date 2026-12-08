import {specsFor} from './specs';
import {getClass} from './registry';
import { hasClass } from './registry';
import { CLASS_ROLE, PARTY_SEATS, classesForRole, isClassKey, seatRole } from './types';
import type { ClassKey, CompanionPicks, PartySeat, SpecIndex, Vec2 } from './types';

/** Encounter totals were authored for the original trio. */
export const AUTHORED_PARTY = 3;
export const MAX_PARTY = PARTY_SEATS.length;

export const SEAT_DEFAULTS: Readonly<CompanionPicks> = { tank: 'tank', healer: 'healer', dps: 'dps', dps2: 'mage', dps3: 'rogue' };

/** Only field a registered kit; an invalid override must not hide a valid saved preference. */
export function resolveCompanion(seat: PartySeat, ...preferences: unknown[]): ClassKey {
  const role = seatRole(seat);
  for (const pick of [...preferences, SEAT_DEFAULTS[seat], ...classesForRole(role)]) {
    if (isClassKey(pick) && hasClass(pick) && specsFor(getClass(pick)).some(s=>s.role===role&&s.ai==='ready')) return pick;
  }
  throw new Error('No registered class for party seat ' + seat);
}

/** Resolve saved AI specialization for both the preview and the spawned member. */
export function companionSpec(seat: PartySeat, cls: ClassKey, saved?: SpecIndex): SpecIndex {
  const available = specsFor(getClass(cls)).filter(spec => spec.role === seatRole(seat) && spec.ai === 'ready');
  return (available.find(spec => spec.index === saved) ?? available[0]).index;
}

/** Leader-relative offsets in metres (right, forward), shared by spawn, follow and regroup. */
export const FORMATION: Readonly<Record<PartySeat, Vec2>> = {
  tank: { x: 1.6, z: -0.6 }, healer: { x: 0, z: -3.4 }, dps: { x: -1.6, z: -1.2 },
  dps2: { x: 2.6, z: -2.8 }, dps3: { x: -2.6, z: -2.8 },
};
