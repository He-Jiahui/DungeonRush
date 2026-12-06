import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta';
import { SIM_DT, type SimEvent } from '../../src/core/types';
import { hasPreset } from '../../src/audio/presets';
import { mergePlays, newSelectState, selectSounds, type SoundAction } from '../../src/audio/select';
import { musicInputs, sessionSoundCtx } from '../../src/audio/session';
import { MusicDirector } from '../../src/audio/music/director';

for (const dungeonId of ['dg.emberfall', 'dg.reliquary']) {
  test('real autoplay run (' + dungeonId + '): every event maps to existing presets and music follows the run', () => {
    const session = createSession({ dungeonId, depth: 1, role: 'dps', partyMode: 'party', autoplay: true, seed: 7 }, newProfile());
    const sctx = sessionSoundCtx(session, newSelectState());
    const director = new MusicDirector();
    const keys = new Map<string, number>();
    const states = new Set<string>();
    const types = new Set<string>();
    const acts: SoundAction[] = [];
    session.director.begin();
    const ticks = 60 * 150;
    for (let i = 0; i < ticks && session.run.phase !== 'complete' && session.run.phase !== 'failed'; i++) {
      const evs: SimEvent[] = session.step();
      acts.length = 0;
      for (const ev of evs) {
        types.add(ev.type);
        selectSounds(ev, sctx, acts);
      }
      for (const a of mergePlays(acts)) {
        if (a.kind !== 'play') continue;
        assert.ok(hasPreset(a.key), 'unknown preset ' + a.key);
        assert.ok(Number.isFinite(a.gain) && a.gain > 0 && Number.isFinite(a.pitch));
        if (a.pos) assert.ok(Number.isFinite(a.pos.x) && Number.isFinite(a.pos.z));
        keys.set(a.key, (keys.get(a.key) ?? 0) + 1);
      }
      if (i % 6 === 0) states.add(director.update(SIM_DT * 6, musicInputs(session, 'menu')).state);
    }
    assert.ok([...keys.keys()].some((k) => k.startsWith('hit.')), 'heard impacts');
    assert.ok([...keys.keys()].some((k) => k.startsWith('rel.') || k === 'move.dash'), 'heard releases');
    assert.ok(states.has('combat'), 'music reached combat: ' + [...states].join(','));
    console.log(dungeonId, 'events', [...types].sort().join(' '));
    console.log(dungeonId, 'music states', [...states].join(','), 'distinct sounds', keys.size);
  });
}
