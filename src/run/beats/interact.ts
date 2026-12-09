import type { ISessionView, Vec2 } from '../../core/types';
import type { LabelKey } from '../../i18n/types';
import type { Actor } from './types';

export function pledgeLabel(thread: string, choice: number): LabelKey {
  return `beat.${thread}.pledge${choice}` as LabelKey;
}

type Hero = { id: number; pos: Vec2 };

/** Shared hit-test for the local prompt and host arbitration. */
export function nearestUse(actors: Actor[], hero: Hero): number | undefined {
  return nearestUsable(actors, hero, 2.2);
}

/** Show each seat its own nearest pledge station. The party route still leads past this optional stop. */
export function playerObjectivePos(session: ISessionView): Vec2 | null {
  const { run } = session, beat = run.beat;
  if (beat?.type === 'pledge' && run.pledge === undefined &&
      run.objective && 'key' in run.objective && run.objective.key === beat.instruction) {
    const i = nearestUsable(beat.actors, session.player, Infinity);
    if (i !== undefined) return beat.actors[i];
  }
  return run.objectivePos;
}

/** Never let an item at its carrier's feet mask a receptacle. */
function nearestUsable(actors: Actor[], hero: Hero, reach: number): number | undefined {
  const carrying = actors.some((a) => a.carrier === hero.id);
  let best: number | undefined,
    score = Infinity;
  actors.forEach((a, i) => {
    if (!a.usable || a.done || a.cooldown || (a.carrier !== undefined && a.carrier !== hero.id)) return;
    const d = Math.hypot(a.x - hero.pos.x, a.z - hero.pos.z);
    if (d > reach) return;
    const k = d + (carrying && a.kind === 'item' ? 3 : 0);
    if (k < score) {
      best = i;
      score = k;
    }
  });
  return best;
}
