import { axisTracks, fxInstances, trackOf, type AxisClip, type SkillAxis } from './axis';
import { fxObject, sourceDuration } from '../objects/catalog';

function unused(base: string, ids: string[]) {
  while (ids.includes(base)) base += '-';
  return base;
}

/** Show an old full spell as a regular FX clip without changing its native playback on load. */
export function editorAxis(axis: SkillAxis): SkillAxis {
  if (!axis.source) return axis;
  const { family, key, placement } = axis.source;
  const asset = family + '/' + key;
  const tracks = axisTracks(axis);
  const lane = { id: unused('source-fx', tracks.map(t => t.id)), name: '法术特效', kind: 'fx' as const };
  const custom = fxObject(asset);
  const clip: AxisClip = {
    key: unused('source', [...axis.clips, ...axis.events, ...axis.windows ?? []].map(c => c.key)),
    kind: 'fx', asset, trigger: 'release', track: lane.id, at: 0,
    duration: custom ? sourceDuration(asset) : axis.channel?.duration ?? .32,
    speed: custom || axis.channel ? 1 : 2.5, gain: axis.sourceGain ?? 1,
    anchor: placement === 'ground' || placement === 'target' ? 'ground' : 'caster',
    trim: 0, scale: 1, offset: [0, 0, 0], yaw: 0, blend: 0,
  };
  // Unassigned clips use the first track of their kind. Keep that order intact.
  return { ...axis, source: null, tracks: [...tracks, lane], clips: [...axis.clips, clip] };
}

/** Only materialize the legacy spell when editing it or its lane. */
export function editTracks(a: SkillAxis, change: (draft: SkillAxis) => void) {
  const view = editorAxis(a);
  if (view === a) { change(a); return a; }
  const lane = view.tracks!.at(-1)!, clip = view.clips.at(-1)!;
  const before = JSON.stringify([lane, clip]);
  change(view);
  const members = view.clips.filter(c => c.track === lane.id);
  if (members.length === 1 && JSON.stringify([view.tracks!.find(t => t.id === lane.id), members[0]]) === before) {
    view.clips = view.clips.filter(c => c !== members[0]);
    view.tracks = view.tracks!.filter(t => t.id !== lane.id);
    view.source = a.source;
    if (!a.tracks && JSON.stringify(view.tracks) === JSON.stringify(axisTracks(a))) delete view.tracks;
  } else {
    delete view.sourceGain;
  }
  return view;
}

export function removeItems(a: SkillAxis, keys: ReadonlySet<string>) {
  a.events = a.events.filter(e => !keys.has(e.key));
  a.clips = a.clips.filter(c => !keys.has(c.key));
  if (a.windows) a.windows = a.windows.filter(w => !keys.has(w.key));
  for (const c of a.clips) if (c.event && keys.has(c.event)) delete c.event;
}

export function laneKeys(a: SkillAxis, id: string) {
  return new Set([...a.clips, ...a.events, ...a.windows ?? []]
    .filter(item => trackOf(a, item)?.id === id).map(item => item.key));
}

export function removeLane(a: SkillAxis, id: string) {
  removeItems(a, laneKeys(a, id));
  a.tracks = axisTracks(a).filter(t => t.id !== id);
}

export function splitRepeats(a: SkillAxis, key: string, unique: () => string) {
  const index = a.clips.findIndex(c => c.key === key);
  if (index < 0) return;
  const instances = fxInstances(a.clips[index]).map((c, i) => ({
    ...structuredClone(c), key: i === 0 ? key : unique(),
  }));
  a.clips.splice(index, 1, ...instances);
}

/** Removing a phase must leave a playable timeline. Move its events to the adjacent boundary. */
export function removePhase(a: SkillAxis, key: string) {
  if (key === 'channel-span') {
    const removed = new Set(a.events.filter(e => e.phase === 'channel' || e.phase === 'pulse').map(e => e.key));
    a.clips = a.clips.filter(c => c.trigger !== 'pulse' && (!c.event || !removed.has(c.event)));
    removeItems(a, removed);
    delete a.channel;
    a.recovery = Math.max(a.recovery, ...a.events.filter(e => e.phase === 'release').map(e => e.at),
      ...(a.windows ?? []).map(w => w.at + w.duration - a.windup));
    return;
  }
  if (key === 'windup-span') {
    a.windup = 0;
    for (const e of a.events) if (e.phase === 'windup') {
      e.phase = 'release';
      e.at = 0;
    }
  } else if (key === 'recovery-span') {
    a.recovery = 0;
    for (const e of a.events) {
      if (e.phase === 'recovery') { e.phase = 'release'; e.at = a.channel?.duration ?? 0; }
      if (e.phase === 'release') e.at = Math.min(e.at, a.channel?.duration ?? 0);
    }
    if (a.motion) a.motion.link = a.motion.dodge = 0;
  }
  const end = a.windup + (a.channel?.duration ?? 0) + a.recovery;
  if (a.windows) a.windows = a.windows.filter(w => w.at < end)
    .map(w => ({ ...w, duration: Math.min(w.duration, end - w.at) }));
}
