import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installContent } from '../../src/content';
import { createSession } from '../../src/game/session';
import { progressedProfile } from './progress';

installContent();

// Successful seed-242 party clears at 021a706, in seconds, for the four R5 misses.
for (const [dungeonId, depth, baseline] of [
  ['dg.steppe', 1, 360 + 44 / 60],
  ['dg.steppe', 4, 362 + 57 / 60],
  ['dg.crags', 1, 381 + 3 / 60],
  ['dg.crags', 4, 378 + 55 / 60],
] as const) {
  test(`${dungeonId} Depth ${depth} stays within 10% of its historical party clear`, () => {
    const seed = 242;
    const session = createSession(
      { dungeonId, depth, seed, role: 'dps', partyMode: 'party', autoplay: true },
      progressedProfile('dps', depth, seed),
    );
    while (!session.run.result && session.world.time <= baseline * 1.1 + 1) session.step();
    const result = session.run.result;
    assert.ok(result?.success, 'The party must clear within the timing window');
    assert.ok(Math.abs(result.finalTime - baseline) <= baseline * 0.1, `${result.finalTime}s against ${baseline}s`);
  });
}
