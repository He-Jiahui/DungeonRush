import type { Vec2, Zone } from '../core/types';
import { vdist } from '../core/math';

export const GALE_POST_IDS: ReadonlySet<string> = new Set([
  'gale.post', 'gale.ult', 'gale.rp.ult', 'gale.rp.post', 'gale.rp.spring', 'gale.gw.warpost',
]);

/** Overcharge selects the owner's post nearest the aim, breaking ties by spawn id. */
export function overchargePost(zones: readonly Zone[], owner: number, aim: Vec2, abilities?:readonly string[]) {
  let best: Zone | undefined, distance = Infinity;
  for (const z of zones) {
    if (z.ownerId !== owner || !(abilities?abilities.includes(z.abilityId??''):GALE_POST_IDS.has(z.abilityId??''))) continue;
    const d = vdist(z.shape.pos, aim);
    if (d < distance || (d === distance && best && z.id < best.id)) { best = z; distance = d; }
  }
  return best;
}
export const overchargeRadius = (z: Zone, fallback=6) => z.shape.kind === 'circle' ? z.shape.radius ?? fallback : fallback;
