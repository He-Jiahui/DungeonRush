import type { ActionState } from '../core/types';
import { ordered, sectionSpan, type Notify, type Segment, type SkillMontage, type SlotTrack } from './model';
import { fxClip } from './projection';

export function montageTime(a: Pick<ActionState, 'section' | 'duration' | 't' | 'phase'>, m: SkillMontage) {
  // Older captured editor poses have only a phase tag.
  const i = m.sections[a.section] ? a.section : Math.max(0, m.sections.findIndex(s => s.tag === a.phase));
  return m.sections[i].start + sectionSpan(m, i) * (a.duration > 0 ? clamp(a.t / a.duration) : 1);
}
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const fade = (t: number, span?: number) => span ? clamp(t / span) : 1;
export interface SlotSample { track: SlotTrack; segment: Segment; elapsed: number; weight: number }

export function sampleSlots(a: ActionState, m: SkillMontage) {
  const time = montageTime(a, m), out: SlotSample[] = [];
  const envelope = Math.min(fade(time, m.blendIn ?? a.blendSeconds), fade(m.length - time, m.blendOut));
  for (const slot of ['full', 'upper', 'additive']) for (const track of m.slots) {
    if (track.muted || track.slot !== slot) continue;
    for (const segment of track.segments) {
      const elapsed = time - segment.at;
      if (elapsed < 0 || elapsed >= segment.duration) continue;
      let weight = Math.min(fade(elapsed, segment.blendIn), fade(segment.duration - elapsed, segment.blendOut));
      for (const other of track.segments) if (other.at < segment.at) {
        const overlap = other.at + other.duration - segment.at;
        if (overlap > 0) weight = Math.min(weight, clamp(elapsed / overlap));
      }
      if (segment.transition === 'smooth') weight = weight * weight * (3 - 2 * weight);
      out.push({ track, segment, elapsed, weight: weight * envelope });
    }
  }
  return out;
}

/** Legacy trimmed sources play at recorded speed; new segments stretch the selected range. */
export function sourcePhase({ segment: s, elapsed }: SlotSample, duration: number) {
  const { trim, speed } = s.parameters ?? {};
  const range = s.to - s.from;
  if (range === 0) return s.from;
  const local = s.loop || trim !== undefined || speed !== undefined
    ? ((trim ?? 0) + elapsed * (speed ?? 1)) / Math.max(.00001, duration * range) : elapsed / s.duration;
  return s.from + range * (s.loop ? local - Math.floor(local) : clamp(local));
}

const fxIndex = new WeakMap<SkillMontage, ReturnType<typeof indexFx>>();
function indexFx(m: SkillMontage) {
  const live = ordered(m), release = live.find(n => n.class === 'Commit')?.at ?? 0;
  const events: ReturnType<typeof fxClip>[] = [], ruler: Notify[] = [];
  // Only the host can evaluate a condition against cast-local variables and hit history.
  for (const n of live) if (n.class === 'Fx' && n.fx && !n.when?.length) {
    if (n.on || n.params?.trigger) events.push(fxClip(n, release));
    else ruler.push(n);
  }
  return { events, ruler };
}
export function viewFx(m: SkillMontage) {
  let index = fxIndex.get(m);
  if (!index) fxIndex.set(m, index = indexFx(m));
  return index;
}
