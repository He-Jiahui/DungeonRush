import type { Vec2 } from '../../core/types';
import type { LabelKey } from '../../i18n/types';
import type { Actor } from './types';
export { playerObjectivePos } from './guidance';

export function pledgeLabel(thread: string, choice: number): LabelKey {
  return `beat.${thread}.pledge${choice}` as LabelKey;
}

/** Shared hit-test for the local prompt and host arbitration. Never let the item at its carrier's feet mask a receptacle. */
export function nearestUse(actors: Actor[], hero: { id: number; pos: Vec2 }, room?: string): number | undefined {
  const carrying = actors.some((a) => a.carrier === hero.id);
  let best: number | undefined,
    score = Infinity;
  actors.forEach((a, i) => {
    if (!a.usable || a.done || a.cooldown || (a.carrier !== undefined && a.carrier !== hero.id)) return;
    if (carrying && a.kind === 'item' && a.carrier !== hero.id) return;
    if (!carrying && a.kind === 'station' && (room === 'ossuary' || room === 'assay' || room === 'rise')) return;
    const d = Math.hypot(a.x - hero.pos.x, a.z - hero.pos.z);
    if (d > 2.2) return;
    const k = d + (carrying && a.kind === 'item' ? 3 : 0);
    if (k < score) {
      best = i;
      score = k;
    }
  });
  return best;
}
