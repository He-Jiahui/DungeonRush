import { vdist } from '../core/math';
import type { Entity, IWorld } from '../core/types';

export const AIM = 'mech.001', WEAK_LINK = 'mech.005', DIRGE = 'mech.006';

/** Choose at the warning, never at impact. Rotate ties so an uninjured group shares the marks. */
export function markedMember(w: IWorld, source: Entity, range: number, weakest: boolean, previous?: number): Entity | null {
  const candidates = w.party().filter(m => vdist(source.pos, m.pos) - m.radius <= range && w.lineOfSight(source.pos, m.pos));
  const next = (e: Entity) => previous === undefined || e.id > previous ? 0 : 1;
  return candidates.sort((a, b) => (weakest ? a.hp / a.stats.maxHp - b.hp / b.stats.maxHp : 0) ||
    Number(a.role === 'tank') - Number(b.role === 'tank') || next(a) - next(b) || a.id - b.id)[0] ?? null;
}
