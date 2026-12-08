/**
 * Regression: Moonwake's wave arenas are wider than the enemy leash distance. A wave enemy chasing a ranged delver
 * across the court used to cross the leash line, reset to full health, walk home and charge again, for ever, and the
 * arena never ended. These are the two autoplay runs an independent review found stuck in Moonwell Garth; both must
 * now clear every room, and no wave enemy may ever drop out of combat while a delver is alive.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT } from '../../src/core/types';
import { installContent } from '../../src/content';
import { meta } from '../../src/meta';
import { createSession } from '../../src/game/session';

installContent();

for (const c of [{ seed: 2, depth: 3 }, { seed: 18, depth: 2 }]) {
  test('moonwake: a solo mage clears both wave arenas (seed ' + c.seed + ', depth ' + c.depth + ')', () => {
    const session = createSession({ dungeonId: 'dg.moonwake', depth: c.depth, role: 'dps', classKey: 'mage', partyMode: 'solo', autoplay: true, seed: c.seed }, meta.resetProfile());
    const { world } = session;
    const rooms = session.run.rooms;
    const arenas = rooms.map((r, i) => (r.id === 'garth' || r.id === 'rampart' ? i : -1)).filter((i) => i >= 0);
    assert.equal(arenas.length, 2);
    let waveResets = 0;
    const inCombat = new Map<number, boolean>();
    const maxTicks = Math.round(900 / SIM_DT);
    let reached = 0;
    for (let t = 0; t < maxTicks; t++) {
      session.step();
      const run = session.run;
      reached = Math.max(reached, run.roomIndex);
      if (t % 6 === 0 && world.party(false).length > 0) {
        for (const h of world.hostiles()) {
          if (!h.tags.includes('run:wave')) continue;
          if (inCombat.get(h.id) && !h.inCombat && !h.custom.routing && h.hp > 0) waveResets++;
          inCombat.set(h.id, h.inCombat);
        }
      }
      if (run.phase === 'complete' || run.phase === 'failed' || reached > arenas[1]) break;
    }
    assert.equal(waveResets, 0, 'no wave enemy reset');
    assert.ok(reached > arenas[1], 'passed Stormwatch Rampart (reached room ' + reached + ': ' + rooms[reached]?.name + ')');
  });
}
