import { vdistSq } from '../../core/math';
import type { RunState, Vec2 } from '../../core/types';
import type { LabelKey } from '../../i18n/types';
import type { Actor, BeatBlueprint, LiveBeat, SlotType } from './types';

type Hero = { id: number; pos: Vec2 };

const objectiveKey = (run: RunState) => run.objective && 'key' in run.objective ? run.objective.key : null;
export const clearingRemainder = (run: RunState) =>
  objectiveKey(run) === 'beat.guide.clear' || objectiveKey(run) === 'beat.guide.awaitLast';

/** The director can still service a nearby optional station when a player backtracks. */
export function interactiveTask(run: RunState) {
  return (run.phase === 'intro' || run.phase === 'active') && objectiveKey(run) !== 'objective.regroup' ? run.beat : undefined;
}

/** Suppress stale task details on a wipe, backtrack, locked boss gate, or result screen. */
export function currentTask(run: RunState): LiveBeat | undefined {
  const b = interactiveTask(run);
  if (!b || b.room !== run.rooms[run.roomIndex]?.id) return;
  const key = objectiveKey(run);
  if (key === 'objective.slay' || key === 'objective.thin') return;
  if ((b.type === 'boss' || b.type === 'miniboss') && key !== 'objective.defeat') return;
  return b;
}

function nearest(actors: Actor[], pos: Vec2, eligible: (a: Actor, i: number) => boolean): Actor | undefined {
  let best: Actor | undefined, distance = Infinity;
  for (const [i, a] of actors.entries()) {
    if (a.done || a.cooldown || !eligible(a, i)) continue;
    const d = vdistSq(a, pos);
    if (d < distance) { distance = d; best = a; }
  }
  return best;
}

/** Local display target. Optional lessons/pledges must never divert the shared advance/AI route. */
export function playerObjectivePos({ run, player: hero }: { run: RunState; player: Hero }): Vec2 | null {
  const b = currentTask(run);
  if (!b || b.grade || clearingRemainder(run)) return run.objectivePos;
  if (b.instruction === 'key.entry') return run.objectivePos;
  if (b.type === 'lesson' || (b.type === 'pledge' && run.pledge === undefined))
    return nearest(b.actors, hero.pos, () => true) ?? run.objectivePos;
  // Independent work sites are chosen from this seat, not the host player's position.
  if (b.type === 'chase' || b.type === 'sabotage' || b.type === 'kindle')
    return nearest(b.actors, hero.pos, a => b.type !== 'kindle' || !a.lit) ?? run.objectivePos;
  if (b.type === 'carry' && b.room === 'meadows' && b.actors[0].carrier === hero.id)
    return nearest(b.actors, hero.pos, (_a, i) => i > 0) ?? run.objectivePos;
  if (b.type === 'defend') {
    const damaged = nearest(b.actors, hero.pos, a => a.meter < 100);
    if (damaged) return damaged;
  }
  if (b.type === 'surge' || (b.type === 'weigh' && b.room === 'assay')) {
    const pan = b.actors.at(-1)!;
    const carried = b.actors.find(a => a.carrier === hero.id);
    if (b.hideMeter) return pan;
    if (carried) {
      if (b.type === 'weigh' && b.meter.centre !== undefined && b.meter.value >= b.meter.centre - (b.meter.tolerance ?? 0)) return carried.anchor ?? pan;
      return pan;
    }
    // Once the scale is level, hold it there. If it is too heavy, take a crate back off.
    if (b.type === 'weigh' && b.meter.centre !== undefined && !b.hideMeter) {
      const delta = b.meter.value - b.meter.centre, tolerance = b.meter.tolerance ?? 0;
      if (Math.abs(delta) <= tolerance) return pan;
      if (delta > tolerance) return nearest(b.actors, hero.pos, a => a.kind === 'item' && a.carrier === undefined && vdistSq(a, pan) <= 2.2 ** 2) ?? pan;
    }
    const item = nearest(b.actors, hero.pos, a => a.kind === 'item' && a.carrier === undefined && (b.type !== 'weigh' || vdistSq(a, pan) > 2.2 ** 2));
    if (item) return item;
    if (b.actors.some(a => a.carrier !== undefined)) return pan;
  }
  return run.objectivePos;
}

export function itemLabel(room: string): LabelKey {
  switch (room) {
    case 'ossuary': return 'beat.target.lastBell';
    case 'meadows': return 'beat.target.offering';
    case 'chandlers': return 'beat.target.link';
    case 'assay': return 'beat.target.crate';
    case 'rise': return 'beat.target.stone';
    default: throw Error('No task item label for ' + room);
  }
}

const counted: Partial<Record<SlotType, LabelKey>> = {
  counterattack:'key.wavesCleared', chase: 'beat.count.carts', cleanse: 'beat.count.knots', sabotage: 'beat.count.bellows',
  defend: 'beat.count.stones', pull: 'beat.count.packs', quell: 'beat.count.voices',
  feed: 'beat.count.moonlight', rescue: 'beat.count.keepers', kindle: 'beat.count.lamps',
  surge: 'beat.count.cairn', toll: 'beat.count.notes', hunt: 'beat.count.foreman', carry: 'beat.count.offerings',
};
export function meterLabel(spec: BeatBlueprint): LabelKey {
  if (spec.type === 'lure') return spec.room === 'ford' ? 'beat.count.lines' : 'beat.count.pours';
  return counted[spec.type] ?? spec.instruction;
}
