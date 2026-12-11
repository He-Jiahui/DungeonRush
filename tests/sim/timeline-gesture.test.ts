import test from 'node:test';
import assert from 'node:assert/strict';
import { axes, applyAxis, clipTime, eventTime } from '../../src/timeline/axis';
import { editPhase, moveAxisItems, trimAxisItem } from '../../src/timeline/timingEdits';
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
