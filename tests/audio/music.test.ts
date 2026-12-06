import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildArrangement, FLAVOURS, flavourFor, isMusicState, STEPS_PER_BAR, TRACKS, type ScoredState } from '../../src/audio/music/arrange';
import { MusicDirector, nextLevel, type MusicInputs } from '../../src/audio/music/director';
import { INSTRUMENTS } from '../../src/audio/music/instruments';
import { chordMidis, degreeToMidi, midiToHz } from '../../src/audio/music/theory';

const SCORED: ScoredState[] = ['menu', 'explore', 'combat', 'boss', 'victory', 'defeat'];

test('theory helpers', () => {
  assert.equal(midiToHz(69), 440);
  assert.equal(degreeToMidi('ionian', 60, 0), 60);
  assert.equal(degreeToMidi('ionian', 60, 7), 72);
  assert.equal(degreeToMidi('ionian', 60, -1), 59);
  assert.deepEqual(chordMidis('aeolian', 57, 0), [57, 60, 64]);
});

test('arrangements are deterministic per state and flavour', () => {
  for (const s of SCORED) for (const f of FLAVOURS) assert.deepEqual(buildArrangement(s, f), buildArrangement(s, f));
});

test('arrangements are well-formed and differ by dungeon flavour', () => {
  for (const s of SCORED) {
    const sigs = new Set<string>();
    for (const f of FLAVOURS) {
      const a = buildArrangement(s, f);
      const total = a.bars * STEPS_PER_BAR;
      assert.equal(a.chords.length, a.bars);
      assert.ok(a.bpm >= 50 && a.bpm <= 160);
      assert.equal(a.oneShot, s === 'victory' || s === 'defeat');
      for (const t of TRACKS) {
        for (const ev of a.tracks[t]) {
          assert.ok(ev.step >= 0 && ev.step < total, s + ' ' + t + ' step');
          assert.ok(ev.midi >= 24 && ev.midi <= 108, s + ' ' + t + ' midi ' + ev.midi);
          assert.ok(ev.len >= 1 && ev.vel > 0 && ev.vel <= 1);
          assert.ok(ev.inst in INSTRUMENTS);
        }
        for (const lv of a.levels[t]) assert.ok(lv >= 0 && lv <= 1);
      }
      assert.ok(a.tracks.pad.length > 0 && a.tracks.bass.length > 0);
      sigs.add(JSON.stringify([a.bpm, a.root, a.scale, a.tracks.arp.map((e) => e.inst), a.tracks.perc.map((e) => e.inst)]));
    }
    if (s !== 'victory' && s !== 'defeat') assert.equal(sigs.size, FLAVOURS.length, s + ' flavours should differ');
  }
  // the boss adds layers as intensity rises; combat percussion gets denser at level 2
  const boss = buildArrangement('boss', 'foundry');
  assert.ok(boss.tracks.lead.some((e) => (e.min ?? 0) === 0));
  assert.ok(boss.levels.lead[2] > boss.levels.lead[0]);
  const combat = buildArrangement('combat', 'neutral');
  const at = (lv: number) => combat.tracks.perc.filter((e) => (e.min ?? 0) <= lv).length;
  assert.ok(at(2) > at(0));
  // foundry is darker (lower root) with metal percussion; reliquary has glass percussion and a longer echo
  const foundry = buildArrangement('combat', 'foundry');
  const reliquary = buildArrangement('combat', 'reliquary');
  assert.ok(foundry.root < reliquary.root);
  assert.ok(foundry.tracks.perc.some((e) => e.inst === 'metal'));
  assert.ok(reliquary.tracks.perc.some((e) => e.inst === 'glass'));
  assert.ok(reliquary.echo.feedback > foundry.echo.feedback);
});

test('flavour from dungeon id', () => {
  assert.equal(flavourFor('dg.emberfall'), 'foundry');
  assert.equal(flavourFor('dg.reliquary'), 'reliquary');
  assert.equal(flavourFor('dg.other', 'snow'), 'reliquary');
  assert.equal(flavourFor(null), 'neutral');
  assert.ok(isMusicState('boss') && !isMusicState('disco'));
});

const base = (over: Partial<MusicInputs> = {}): MusicInputs => ({
  hasSession: true,
  manual: 'menu',
  phase: 'active',
  threat: 0,
  bossActive: false,
  bossPhase: 1,
  bossPhases: 3,
  timeLeft: 400,
  flavour: 'foundry',
  ...over,
});

test('director: no session uses the manual state; explore by default in a run', () => {
  const d = new MusicDirector();
  assert.equal(d.update(0.016, base({ hasSession: false, manual: 'menu' })).state, 'menu');
  assert.equal(d.update(0.016, base({ hasSession: false, manual: 'victory' })).fallback, 'menu');
  assert.equal(d.update(0.016, base()).state, 'explore');
});

test('director: combat enters immediately and leaves only after a hold (no flapping)', () => {
  const d = new MusicDirector();
  assert.equal(d.update(0.016, base({ threat: 2 })).state, 'combat');
  // a pack dies, the next is pulled 2 s later: the state never drops back to explore
  for (let t = 0; t < 2; t += 0.1) assert.equal(d.update(0.1, base({ threat: 0 })).state, 'combat');
  assert.equal(d.update(0.1, base({ threat: 1 })).state, 'combat');
  let state = 'combat';
  let t = 0;
  for (; t < 10 && state === 'combat'; t += 0.1) state = d.update(0.1, base({ threat: 0 })).state;
  assert.equal(state, 'explore');
  assert.ok(t >= 4.9 && t <= 5.3, 'left combat after ~5 s, got ' + t);
});

test('director: boss beats combat, intensity follows the phase, outcome states are sticky', () => {
  const d = new MusicDirector();
  const p1 = d.update(0.016, base({ threat: 5, bossActive: true, bossPhase: 1 }));
  assert.equal(p1.state, 'boss');
  assert.equal(p1.level, 0);
  assert.equal(d.update(0.016, base({ threat: 5, bossActive: true, bossPhase: 2 })).level, 1);
  assert.equal(d.update(0.016, base({ threat: 5, bossActive: true, bossPhase: 3 })).level, 2);
  const v = d.update(0.016, base({ phase: 'complete', bossActive: true }));
  assert.equal(v.state, 'victory');
  assert.equal(v.fallback, 'none');
  assert.equal(d.update(0.016, base({ phase: 'failed' })).state, 'defeat');
});

test('director: intensity level uses hysteresis and smoothing', () => {
  assert.equal(nextLevel(0, 0.3), 0);
  assert.equal(nextLevel(0, 0.4), 1);
  assert.equal(nextLevel(1, 0.3), 1, 'stays between down and up thresholds');
  assert.equal(nextLevel(1, 0.15), 0);
  assert.equal(nextLevel(1, 0.75), 2);
  assert.equal(nextLevel(2, 0.55), 2);
  assert.equal(nextLevel(2, 0.45), 1);
  const d = new MusicDirector();
  const first = d.update(0.016, base({ threat: 20 }));
  assert.ok(first.intensity < 0.1, 'smoothed, not a jump');
  let last = first;
  for (let i = 0; i < 300; i++) last = d.update(0.016, base({ threat: 20 }));
  assert.equal(last.level, 2);
});

test('director: urgency in the last minute, stronger in the last 15 s, none in overtime', () => {
  const d = new MusicDirector();
  assert.equal(d.update(0.016, base({ timeLeft: 90 })).urgency, 0);
  assert.equal(d.update(0.016, base({ timeLeft: 59 })).urgency, 1);
  assert.equal(d.update(0.016, base({ timeLeft: 10 })).urgency, 2);
  assert.equal(d.update(0.016, base({ timeLeft: -5 })).urgency, 0);
  assert.equal(d.update(0.016, base({ timeLeft: 10, phase: 'intro' })).urgency, 0);
});

test('director: garbage dt is harmless', () => {
  const d = new MusicDirector();
  for (const dt of [Number.NaN, -1, Infinity, 1e9]) {
    const r = d.update(dt, base({ threat: 3 }));
    assert.ok(Number.isFinite(r.intensity));
  }
});
