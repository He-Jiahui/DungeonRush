import test from 'node:test';
import assert from 'node:assert/strict';
import { axes, applyAxis, clipSpan, clipTime, eventTime, liveClips, trackOf } from '../../src/timeline/axis';
import { editPhase, moveAxisItems, setClipDuration, trimAxisItem } from '../../src/timeline/timingEdits';
import { editorAxis, editTracks, removeItems, removeLane, removePhase, splitRepeats } from '../../src/timeline/trackEdits';
import { validateAxis } from '../../src/timeline/validate';
import { installContent } from '../../src/content';
import { getAbility } from '../../src/core/registry';

installContent();
const F = 1 / 60;
const close = (actual: number, wanted: number) =>
  assert.ok(Math.abs(actual - wanted) < 1e-8, `${actual} ≠ ${wanted}`);
function fixture() {
  const axis = structuredClone(axes.get('tank.slam')!);
  axis.windup = 30 * F;
  axis.channel = { duration: 60 * F, interval: 12 * F };
  axis.recovery = 30 * F;
  axis.tracks = [
    { kind: 'fx', name: 'Fx', id: 'fx' },
    { kind: 'battle', name: 'Events', id: 'battle' },
    { kind: 'timing', name: 'Windows A', id: 'wa' },
    { kind: 'timing', name: 'Windows B', id: 'wb' },
  ];
  const clip = axis.clips.find((c) => c.kind === 'fx')!;
  axis.clips = [
    {
      ...clip,
      key: 'v',
      kind: 'fx',
      trigger: 'release',
      event: undefined,
      at: 0,
      track: 'fx',
      duration: 18 * F,
      trim: 0,
      speed: 2,
    },
  ];
  const effect = { type: 'damage' as const, amount: { base: 1 }, shape: { kind: 'target' as const } };
  axis.events = [
    { key: 'cast', phase: 'windup', at: 6 * F, effect, track: 'battle' },
    { key: 'release', phase: 'release', at: 0, effect, track: 'battle' },
    { key: 'hold', phase: 'channel', at: 12 * F, effect, track: 'battle' },
    { key: 'pulse', phase: 'pulse', at: 0, effect, track: 'battle' },
  ];
  axis.windows = [
    { kind: 'timing', key: 'w1', track: 'wa', at: 36 * F, duration: 12 * F, action: 'link' },
    { kind: 'timing', key: 'w2', track: 'wa', at: 55 * F, duration: 9 * F, action: 'dodge' },
  ];
  return axis;
}
test('trimming channel boundaries moves release-bound cues and produces executable timing', () => {
  const a = fixture();
  editPhase(a, 'channel-span', 'left', 5.1 * F);
  close(a.windup, 35 * F);
  close(a.channel!.duration, 55 * F);
  close(clipTime(a, a.clips[0]), 35 * F);
  close(eventTime(a, a.events[1]), 35 * F);
  editPhase(a, 'channel-span', 'right', -80 * F);
  close(a.channel!.duration, 12 * F);
  editPhase(a, 'timing', 'body', -90 * F);
  close(a.windup, 6 * F);
  editPhase(a, 'pulse-step', 'body', 3 * F);
  close(a.channel!.interval, 15 * F);
  editPhase(a, 'end', 'body', -120 * F);
  validateAxis(a);
  const def = applyAxis(getAbility(a.id), a);
  close(def.castTime, a.windup);
  close(def.channel!.duration, a.channel!.duration);
  close(def.channel!.interval, 15 * F);
  close(def.recovery, a.recovery);
});
test('both trim handles respect source speed, clamp to a frame, and resize standalone timing windows', () => {
  const a = fixture(),
    c = a.clips[0],
    win = a.windows![0];
  trimAxisItem(a, 'v', 'left', 3.2 * F);
  close(c.trim, 6 * F);
  close(c.at, 3 * F);
  close(c.duration, 15 * F);
  trimAxisItem(a, 'v', 'left', -30 * F);
  close(c.trim, 0);
  close(c.at, 0);
  trimAxisItem(a, 'v', 'right', -90 * F);
  close(c.duration, F);
  trimAxisItem(a, 'w1', 'left', 4 * F);
  close(win.at, 40 * F);
  close(win.duration, 8 * F);
  trimAxisItem(a, 'w1', 'right', 3 * F);
  close(win.duration, 11 * F);
  validateAxis(a);
});
test('group moves preserve spacing, shift pulse-bound keys once, and reject incompatible lanes atomically', () => {
  const a = fixture(),
    keys = new Set(['w1', 'w2']);
  moveAxisItems(a, 'w1', keys, -100 * F, 'wb');
  close(a.windows![0].at, 0);
  close(a.windows![1].at, 19 * F);
  assert.deepEqual(
    a.windows!.map((w) => w.track),
    ['wb', 'wb'],
  );
  const before = structuredClone(a);
  assert.throws(() => moveAxisItems(a, 'w1', keys, F, 'fx'), /轨道/);
  assert.deepEqual(a, before);
  const c = a.clips[0];
  c.trigger = 'pulse';
  c.at = 2 * F;
  const start = clipTime(a, c);
  moveAxisItems(a, 'pulse', new Set(['pulse', 'v']), 4 * F);
  close(a.channel!.interval, 16 * F);
  close(c.at, 2 * F);
  close(clipTime(a, c), start + 4 * F);
  validateAxis(a);
});

test('legacy spells retain native playback until edited, then round-trip as a single independent clip', () => {
  const original = axes.get('tank.slam')!;
  const draft = editTracks(structuredClone(original), a => { a.recovery += F; });
  assert.deepEqual(draft.source, original.source);
  assert.deepEqual(draft.tracks, original.tracks);
  assert.deepEqual(draft.clips, original.clips);
  const view = editorAxis(draft);
  const spell = view.clips.at(-1)!;
  assert.equal(spell.asset, 'avatar/earth');
  assert.equal(trackOf(view, view.clips[0])?.id, 'fx');
  const changed = editTracks(draft, a => {
    const c = a.clips.at(-1)!;
    setClipDuration(c, 2.75);
    close(c.speed*c.duration, spell.speed*spell.duration);
    c.count = 3;
    c.interval = .25;
    c.yawStep = -30;
    moveAxisItems(a, c.key, new Set(), .45, 'fx');
    trimAxisItem(a, c.key, 'right', .25);
    close(clipSpan(c), 3.5);
  });
  const saved = JSON.parse(JSON.stringify(changed));
  validateAxis(saved);
  assert.equal(saved.source, null);
  assert.equal(editorAxis(saved).clips.length, original.clips.length + 1);
  assert.equal(saved.clips.at(-1)?.track, 'fx');
  let n = 0;
  splitRepeats(saved, spell.key, () => 'copy-' + ++n);
  const parts = saved.clips.slice(-3);
  assert.deepEqual(parts.map(c => c.yaw), [0,-30,-60]);
  parts.forEach((c,i) => close(c.at, .45 + i*.25));
  parts[0].offset[0] = 7;
  assert.equal(parts[1].offset[0], 0);
  removeItems(saved, new Set(parts.map(c => c.key)));
  assert.deepEqual(saved.clips, original.clips);
  validateAxis(saved);
});

test('delete and mute handle the original spell lane, implicit tracks and dangling event bindings', () => {
  const original = axes.get('tank.slam')!;
  const view = editorAxis(original);
  const { key, track } = view.clips.at(-1)!;
  for (const remove of [false,true]) {
    const a = editTracks(structuredClone(original), draft => {
      if (remove) removeLane(draft, track!);
      else removeItems(draft, new Set([key]));
    });
    assert.equal(a.source, null);
    assert.deepEqual(a.clips, original.clips);
    assert.equal(a.tracks?.some(t => t.id === track), !remove);
    validateAxis(a);
  }
  const muted = editTracks(structuredClone(original), a => { a.tracks!.at(-1)!.muted = true; });
  assert.equal(muted.source, null);
  assert.deepEqual(liveClips(muted),original.clips);
  const implicit = structuredClone(original);
  implicit.events = implicit.events.filter(e => !e.presentation);
  delete implicit.tracks;
  implicit.clips[0].event = implicit.events[0].key;
  const cleared = editTracks(implicit, a => removeLane(a,'battle'));
  assert.equal(cleared.clips[0].event, undefined);
  assert.deepEqual(cleared.source, original.source);
  validateAxis(cleared);
});

test('removing action phases keeps their surviving events, windows and cancellation settings valid', () => {
  const a = fixture();
  a.clips[0].trigger = 'pulse';
  removePhase(a, 'channel-span');
  assert.equal(a.channel, undefined);
  assert.equal(a.clips.length, 0);
  validateAxis(a);
  removePhase(a, 'recovery-span');
  assert.equal(a.recovery, 0);
  assert.equal(a.motion!.link, 0);
  assert.equal(a.windows!.length, 0);
  validateAxis(a);
  removePhase(a,'windup-span');
  assert.equal(a.windup, 0);
  assert.equal(a.events.length, 2);
  assert.ok(a.events.every(k => k.phase === 'release' && k.at === 0));
  validateAxis(a);
});

test('a release effect can cross into windup and move between FX and presentation tracks', () => {
  const a = fixture();
  a.tracks!.push({kind:'presentation', id:'pres', name:'Presentation'});
  const clip = a.clips[0];
  moveAxisItems(a, clip.key, new Set(), -10*F, 'pres');
  close(clipTime(a,clip), 20*F);
  assert.equal(clip.trigger,'start');
  assert.equal(clip.presentation,true);
  assert.equal(trackOf(a,clip)?.id,'pres');
  moveAxisItems(a, clip.key, new Set(), 0, 'fx');
  assert.equal(trackOf(a,clip)?.id,'fx');
  validateAxis(a);
});
