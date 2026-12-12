import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listDungeons } from '../../src/run';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta';
import { MusicDirector } from '../../src/audio/music/director';
import { musicInputs } from '../../src/audio/session';
import { LOOP_BARS, SCORES, scoreBar, type Cue } from '../../src/audio/music/scores';

const cues: Cue[] = ['explore', 'encounter', 'combat', 'boss'];

test('every dungeon has its own melodic theme and four distinct arrangements', () => {
  const maps = listDungeons();
  const tunes = new Set<string>();
  for (const { id } of maps) {
    const score = SCORES[id];
    assert.ok(score, id);
    assert.match(score.pulse, /^[DTt.]+$/);
    assert.equal(score.pulse.match(/[DT]/g)?.length, 3, id);
    tunes.add(JSON.stringify(score.melody));
    const [peace, contact, fight, boss] = cues.map(cue => scoreBar(score, cue, 0));
    assert.equal(new Set([peace, contact, fight, boss].map(b => b.duration)).size, 4);
    assert.ok(peace.notes.some(n => n.voice === score.solo));
    assert.ok(!peace.notes.some(n => n.voice === 'drum'));
    assert.ok(contact.notes.some(n => n.voice === 'heart'));
    assert.ok(fight.notes.some(n => n.voice === 'drum'));
    assert.ok(boss.notes.some(n => n.voice === 'choir'));
    assert.ok(boss.notes.some(n => n.voice === 'horn'));
    assert.ok(scoreBar(score, 'boss', 0, 2).notes.length > boss.notes.length);
  }
  assert.equal(tunes.size, maps.length);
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
      assert.ok(bar.notes.length < 48 && bar.notes.some(n => n.at === 0));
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
