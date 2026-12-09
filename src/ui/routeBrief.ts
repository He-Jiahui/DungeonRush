import { scripts } from '../run/beats/scripts';
import { BEAT_TYPES, type SlotType } from '../run/beats/types';

const gradedTypes = new Set<SlotType>(BEAT_TYPES);

/** A short route can offer a single reserve. Lessons, pledges and bosses do not earn one. */
export function routeBrief(dungeonId: string) {
  const route = scripts.find(s => s.dungeonId === dungeonId);
  if (!route) return;
  const jobs = route.beats.filter(b => gradedTypes.has(b.type));
  if (!jobs.length) return;
  return { first: jobs[0], thread: route.thread, max: Math.min(route.thread.tokenMax, jobs.length) };
}
