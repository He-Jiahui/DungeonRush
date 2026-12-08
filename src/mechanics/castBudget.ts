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
  const times = (packs.get(e.packId) ?? []).filter((t) => w.time - t < 10);
  if (times.length >= Number(tag.slice(7))) return false;
  if (commit) {
    times.push(w.time);
    packs.set(e.packId, times);
  }
  return true;
}
