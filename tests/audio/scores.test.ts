import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listDungeons } from '../../src/run';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta';
import { MusicDirector } from '../../src/audio/music/director';
import { musicInputs } from '../../src/audio/session';
import { LOOP_BARS, SCORES, scoreBar, type Cue } from '../../src/audio/music/scores';
import { Conductor } from '../../src/audio/music/scorePlayer';
import { CHARTS } from '../../src/audio/music/arrangement';

const cues: Cue[] = ['explore', 'encounter', 'combat', 'boss'];

test('mid-phrase changes, reversals and boss escalations keep one continuous grid on all maps', () => {
  for (const score of Object.values(SCORES)) {
    const music = new Conductor(score, 'explore');
    const n = score.pulse.length;
    let last = music.bpm, tick = 0, clock = 0;
    for (const [cue, count] of [['explore', 3], ['combat', 5], ['encounter', 2], ['boss', 56], ['explore', 52]] as const) {
      for (let i = 0; i < count; i++) {
        const f = music.next(cue, cue === 'boss' ? 2 : 0);
        assert.equal(f.slot, tick % n);
        assert.equal(f.bar, Math.floor(tick / n) % 32);
        assert.ok(Math.abs(f.bpm - last) <= 3.5);
        assert.ok(f.duration > 0 && Number.isFinite(clock += f.duration));
        assert.ok(f.notes.every(note => note.at >= 0 && note.at < f.duration && note.duration > 0 && note.gain > 0));
        if (!f.slot) assert.ok(f.notes.some(note => note.voice === 'piano'));
        if (cue === 'boss' && i === 55) assert.equal(f.bpm, score.tempo.boss + 6);
        last = f.bpm;
        tick++;
      }
    }
    assert.equal(last, score.tempo.explore);
  }
});

test('the foundry keeps its bed, offbeat hammer and separate pitched metal transients at every intensity', () => {
  const score = SCORES['dg.emberfall'];
  for (const cue of cues) {
    const { notes } = scoreBar(score, cue, 0);
    const hits = notes.filter(n => n.voice === 'hammer');
    assert.equal(hits.length, 2);
    assert.ok(notes.some(n => n.voice === 'lava'));
    for (const hit of hits) {
      const spark = notes.find(n => n.voice === 'spark' && n.at > hit.at)!;
      assert.ok(spark.midi > hit.midi + 12);
      assert.ok(notes.some(n => n.voice === 'anvil' && n.at > spark.at));
    }
  }
});

test('shared parts are not doubled while adjacent arrangements overlap', () => {
  const score = SCORES['scene.golden-line'];
  const conductor = new Conductor(score, 'explore');
  const f = conductor.next('boss', 2);
  const lhs = f.notes.filter(n => n.voice === 'piano' && n.at === 0 && n.midi < 48);
  assert.equal(lhs.length, 1);
  assert.equal(lhs[0].gain, .134);
  assert.ok(f.notes.some(n => n.voice === 'heart' && n.gain < .1));
});

test('every dungeon has its own melodic theme and four distinct arrangements', () => {
  const maps = listDungeons();
  const tunes = new Set<string>();
  for (const { id } of maps) {
    const score = SCORES[id];
    assert.ok(score, id);
    assert.match(score.pulse, /^[DTt.]+$/);
    assert.equal(score.pulse.match(/[DT]/g)?.length, 3, id);
    const chart = CHARTS[score.style];
    tunes.add(chart.line);
    const bars = chart.line.split(' ');
    assert.equal(bars.length, 8);
    assert.ok(bars.every(b => b.length === score.pulse.length), id);
    const [peace, contact, fight, boss] = cues.map(cue => scoreBar(score, cue, 0));
    assert.equal(new Set([peace, contact, fight, boss].map(b => b.duration)).size, 4);
    assert.ok(peace.notes.some(n => n.voice === score.solo));
    assert.ok(!peace.notes.some(n => n.voice === 'drum'));
    assert.ok(contact.notes.some(n => n.voice === 'heart'));
    assert.ok(fight.notes.some(n => n.voice === 'kick'));
    assert.ok(boss.notes.some(n => n.part === 'lead'));
    assert.ok(boss.notes.some(n => n.voice === 'choir' || n.voice.endsWith('Pad')));
    assert.ok(scoreBar(score, 'boss', 0, 2).notes.length > boss.notes.length);
  }
  assert.equal(tunes.size, maps.length);
});

test('the melody crosses the ninth in register and the bridge develops the answer', () => {
  const score = SCORES['scene.unsung-vale'];
  const theme = scoreBar(score, 'explore', 0).notes.filter(note => note.part === 'lead');
  assert.ok(theme[2].midi > theme[1].midi && theme[2].midi > theme[3].midi);
  for (const score of Object.values(SCORES)) {
    const rhythm = Array.from({length: 8}, (_, i) => scoreBar(score, 'explore', 16 + i)
      .notes.filter(note => note.part === 'lead').map(note => note.at).join(','));
    assert.ok(new Set(rhythm).size >= 6, score.title);
  }
});

test('all bars stay on the map grid, develop and return to the opening without a padding bar', () => {
  for (const score of Object.values(SCORES)) for (const cue of cues) {
    const length = LOOP_BARS[cue];
    const first = scoreBar(score, cue, 0);
    assert.deepEqual(scoreBar(score, cue, length), first);
    if (length > 8) assert.notDeepEqual(scoreBar(score, cue, 8), first);
    for (let i = 0; i < length; i++) {
      const bar = scoreBar(score, cue, i, 2, 2);
      assert.equal(bar.duration, first.duration);
      assert.ok(bar.notes.length < 64 && bar.notes.some(n => n.at === 0));
      for (const note of bar.notes) {
        assert.ok(note.at >= 0 && note.at < bar.duration);
        assert.ok(note.duration > 0 && note.duration <= bar.duration);
        assert.ok(note.midi >= 28 && note.midi <= 96 && note.gain > 0 && note.gain < 1);
      }
    }
  }
});

test('encounter respects sight, brief occlusion, surprise pulls, boss priority and run endings', () => {
  const session = createSession({ dungeonId: 'scene.golden-line', depth: 1, role: 'dps', partyMode: 'party', seed: 7 }, newProfile());
  session.director.begin();
  const hostile = session.world.entities.find(e => e.team === 'hostile')!;
  assert.ok(hostile);
  const director = new MusicDirector();
  const step = () => director.update(.25, musicInputs(session, 'menu'));
  hostile.pos = { ...session.player.pos };
  session.world.lineOfSight = () => false;
  assert.equal(step().encounter, false);
  session.world.lineOfSight = () => true;
  assert.equal(step().encounter, true);
  session.world.lineOfSight = () => false;
  assert.equal(step().encounter, true);
  for (let i = 0; i < 8; i++) step();
  assert.equal(step().encounter, false);
  hostile.inCombat = true;
  assert.equal(step().encounter, true);
  const combat = step();
  assert.equal(combat.encounter, false);
  assert.equal(combat.state, 'combat');
  session.run.bossId = hostile.id;
  session.run.bossPhase = 3;
  assert.equal(step().state, 'boss');
  assert.equal(step().level, 2);
  session.run.phase = 'complete';
  assert.equal(step().state, 'victory');
});
