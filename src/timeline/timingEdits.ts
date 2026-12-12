import {
  axisTracks,
  eventTime,
  itemKind,
  trackOf,
  type AxisClip,
  type BattleKey,
  type SkillAxis,
  type TimingWindow,
} from './axis';
import { fxObject } from '../objects/catalog';
import { spells } from './assets';
import {retimeKeys,trimKeys} from './automation';

const frame = 1 / 60;
const snap = (s: number) => Math.round(s * 60) / 60;
const atLeast = (s: number, minimum: number) => Math.max(Math.ceil((minimum - 1e-9) * 60) / 60, snap(s));
type Item = AxisClip | BattleKey | TimingWindow;
export type Edge = 'left' | 'right' | 'body';
const all = (a: SkillAxis): Item[] => [...a.clips, ...a.events, ...(a.windows ?? [])];
const channelEnd = (a: SkillAxis) => a.windup + (a.channel?.duration ?? 0);

/** Anchored keys keep their authored offsets. A phase cannot end before its last key. */
function minimumPhase(a: SkillAxis, phase: BattleKey['phase']) {
  return Math.max(0, ...a.events.filter((e) => e.phase === phase).map((e) => e.at));
}
export function minimumRecovery(a: SkillAxis) {
  return Math.max(
    minimumPhase(a, 'recovery'),
    minimumPhase(a, 'release') - (a.channel?.duration ?? 0),
    ...(a.windows ?? []).map((w) => w.at + w.duration - channelEnd(a)),
  );
}
function fitRecovery(a: SkillAxis) {
  const minimum = minimumRecovery(a);
  if (a.recovery + 1e-9 < minimum) a.recovery = atLeast(minimum, minimum);
}
function setRelease(a: SkillAxis, t: number) {
  a.windup = atLeast(t, minimumPhase(a, 'windup'));
}
function setChannelEnd(a: SkillAxis, t: number) {
  if (a.channel) a.channel.duration = atLeast(t - a.windup, Math.max(frame, minimumPhase(a, 'channel')));
  else setRelease(a, t);
}
export function editPhase(a: SkillAxis, key: string, edge: Edge, delta: number) {
  const shift = snap(delta),
    end = channelEnd(a),
    finish = end + a.recovery;
  if (!shift) return;
  switch (key) {
    case 'timing':
    case 'windup-span':
      setRelease(a, a.windup + shift);
      break;
    case 'channel-span':
      if (!a.channel) return;
      if (edge === 'right') setChannelEnd(a, end + shift);
      else if (edge === 'left') {
        const lastRelease = end - Math.max(frame, minimumPhase(a, 'channel'));
        setRelease(a, Math.min(lastRelease, a.windup + shift));
        setChannelEnd(a, end);
      } else setRelease(a, a.windup + shift);
      break;
    case 'end':
    case 'recovery-span':
      if (key === 'end' || edge === 'right') a.recovery = atLeast(a.recovery + shift, 0);
      else {
        setChannelEnd(a, end + shift);
        if (edge === 'left') a.recovery = atLeast(finish - channelEnd(a), 0);
      }
      break;
    case 'pulse-step':
      if (a.channel) a.channel.interval = atLeast(a.channel.interval + shift, frame);
      break;
    case 'link':
    case 'dodge':
      if (a.motion)
        a.motion[key] = Math.min(
          Math.round(a.recovery * 60),
          Math.max(0, a.motion[key] + Math.round(shift * 60)),
        );
      break;
    case 'buffer-span':
      if (a.motion) a.motion.buffer = Math.max(0, a.motion.buffer + Math.round(shift * 60));
      break;
    default:
      return;
  }
  fitRecovery(a);
  if (a.motion) {
    a.motion.windup = a.windup * 60;
    a.motion.recover = a.recovery * 60;
    const lastFrame = Math.floor(a.recovery * 60 + 1e-8);
    a.motion.link = Math.min(a.motion.link, lastFrame);
    a.motion.dodge = Math.min(a.motion.dodge, lastFrame);
  }
}

/** Fit a one-shot source to its new slot. Procedural parts already normalize to clip duration. */
export function setClipDuration(clip: AxisClip, duration: number) {
  retimeKeys(clip,duration/clip.duration);
  if (clip.kind === 'fx') {
    const fx = fxObject(clip.asset);
    if (fx ? !fx.loop : spells.has(clip.asset)) clip.speed *= clip.duration / duration;
  }
  clip.duration = duration;
}

export function trimAxisItem(a: SkillAxis, key: string, edge: 'left' | 'right', delta: number) {
  const event=a.events.find(e=>e.key===key);
  if(event&&!event.eventAsset&&(event.effect.type==='hitVolume'||event.effect.type==='summon')){
    const effect=event.effect;
    let duration=effect.type==='summon'?effect.lifetime:effect.duration;if(duration==null)return;
    if(edge==='right')duration=atLeast(duration+delta,frame);
    else {const start=eventTime(a,event),shift=Math.max(-start,Math.min(snap(delta),duration-frame));repositionEvent(a,event,start+shift);duration-=shift;}
    if(effect.type==='summon')effect.lifetime=duration;else effect.duration=duration;
    fitRecovery(a);return;
  }
  const item = a.clips.find((c) => c.key === key) ?? a.windows?.find((w) => w.key === key);
  if (!item) return;
  // The bar covers all repeats. Changing a trim edge must not move every following start.
  if ('asset' in item && (item.count ?? 1) > 1) item.interval ??= item.duration;
  if (edge === 'right') {
    const duration = atLeast(item.duration + delta, frame);
    if ('asset' in item) setClipDuration(item, duration);
    else item.duration = duration;
  }
  else {
    const bound = Math.max(-item.at, 'asset' in item ? -item.trim / item.speed : -Infinity);
    const shift =
      Math.max(
        Math.ceil((bound - 1e-9) * 60),
        Math.min(Math.floor((item.duration - frame + 1e-9) * 60), Math.round(delta * 60)),
      ) / 60;
    item.at = Math.max(0, item.at + shift);
    item.duration = Math.max(frame, item.duration - shift);
    if ('asset' in item) {
      trimKeys(item,shift);
      item.trim = Math.max(0, item.trim + shift * item.speed);
    }
  }
  fitRecovery(a);
}
function repositionEvent(a: SkillAxis, e: BattleKey, t: number) {
  if (e.phase === 'pulse') return;
  if (t < a.windup) e.phase = 'windup';
  else if (e.phase === 'release' || e.phase === 'windup') e.phase = 'release';
  else e.phase = a.channel && t < channelEnd(a) ? 'channel' : 'recovery';
  const origin = e.phase === 'windup' ? 0 : e.phase === 'recovery' ? channelEnd(a) : a.windup;
  e.at = Math.max(0, t - origin);
}
/** Apply the same frame delta to all selected items; incompatible rows reject the entire gesture. */
export function moveAxisItems(
  a: SkillAxis,
  primary: string,
  keys: ReadonlySet<string>,
  delta: number,
  destination?: string,
) {
  const items = all(a).filter((i) => i.key === primary || keys.has(i.key)),
    anchor = items.find((i) => i.key === primary);
  if (!anchor) return;
  const target = axisTracks(a).find((t) => t.id === destination);
  const compatible = (item: Item) => target && (target.kind === itemKind(item) ||
    ('asset' in item && item.kind === 'fx' && (target.kind === 'fx' || target.kind === 'presentation')));
  if (destination && !compatible(anchor))
    throw Error('请选择与片段类型相同的目标轨道');
  const movesPulse = !!a.channel && items.some((i) => 'phase' in i && i.phase === 'pulse');
  const lower = Math.max(
    ...items.map((i) => {
      if ('phase' in i)
        return i.phase === 'pulse' && a.channel ? frame - a.channel.interval : -eventTime(a, i);
      if (movesPulse && 'asset' in i && i.trigger === 'pulse') return -Infinity;
      if ('asset' in i && i.kind === 'fx' && i.trigger === 'release' && !i.event) return -a.windup - i.at;
      return -i.at;
    }),
  );
  const shift = Math.max(Math.ceil((lower - 1e-9) * 60), Math.round(delta * 60)) / 60;
  if (movesPulse && a.channel) a.channel.interval += shift;
  for (const item of items) {
    if (shift) {
      if ('phase' in item) repositionEvent(a, item, eventTime(a, item) + shift);
      else if ('asset' in item && item.kind === 'fx' && item.trigger === 'release' && !item.event && item.at + shift < -1e-9) {
        // Crossing the release marker explicitly places the effect in the windup.
        item.trigger = 'start';
        item.at = Math.max(0, a.windup + item.at + shift);
      } else if (!(movesPulse && 'asset' in item && item.trigger === 'pulse'))
        item.at = Math.max(0, item.at + shift);
    }
    if (target && compatible(item) && trackOf(a, item)?.id !== target.id) {
      item.track = target.id;
      if ('asset' in item && item.kind === 'fx') {
        if (target.kind === 'presentation') item.presentation = true;
        else delete item.presentation;
      }
    }
  }
  fitRecovery(a);
}
