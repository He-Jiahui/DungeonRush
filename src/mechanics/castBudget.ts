import type { AbilityDef, Entity, IWorld } from '../core/types';
const timers = new WeakMap<IWorld, Map<number, number[]>>();
export function packCast(w: IWorld, e: Entity, def: AbilityDef, commit = false) {
  const tag = e.tags.find((t) => t.startsWith('budget.'));
  if (!def.interruptible || e.team !== 'hostile' || e.packId === null || !tag) return true;
  let packs = timers.get(w);
  if (!packs) {
    packs = new Map();
    timers.set(w, packs);
  }
  // A staggered second arrival has a separately telegraphed cast. Its crew's earlier casts
  // must not spend that lesson, including crews that originally budgeted zero interrupts.
  const arrival = e.tags.includes('run:reinforcement');
  const key = arrival ? -e.id : e.packId;
  const times = (packs.get(key) ?? []).filter((t) => w.time - t < 10);
  if (times.length >= (arrival ? 1 : Number(tag.slice(7)))) return false;
  if (commit) {
    times.push(w.time);
    packs.set(key, times);
  }
  return true;
}
