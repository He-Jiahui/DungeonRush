import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROADS } from '../../src/run/dungeons';
import { createSession } from '../../src/game/session';
import { starterProfile } from './progress';
for (const road of ROADS)
  for (const partyMode of ['party', 'solo'] as const)
    test(`${road.info.id} starter ${partyMode} clears on the clock`, () => {
      const s = createSession(
        { dungeonId: road.info.id, seed: 7, role: 'dps', partyMode, depth: 1, autoplay: true },
        starterProfile(),
      );
      while (s.world.time < 1000 && !s.run.result) s.step();
      console.log(
        road.info.id,
        partyMode,
        Math.round(s.run.elapsed),
        'seconds',
        s.run.deaths,
        'deaths',
        s.run.rooms[s.run.roomIndex].id,
        s.run.objective,
      );
      assert.ok(s.run.result?.timed);
    });
