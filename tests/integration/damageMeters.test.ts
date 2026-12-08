import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta';
import type { Entity } from '../../src/core/types';
test('seed 422 reconciles every source meter to health loss plus absorbed damage', () => {
  const s = createSession(
    { dungeonId: 'dg.emberfall', role: 'dps', depth: 1, partyMode: 'party', autoplay: true, seed: 422 },
    newProfile(),
  );
  const sources = new Map<number, Entity>(),
    totals = new Map<number, number>();
  let shieldEvents = 0;
  s.world.onEvent((e) => {
    if (e.type === 'damage' && e.srcId !== null) {
      const source = s.world.getEntity(e.srcId)!;
      sources.set(source.id, source);
      totals.set(source.id, (totals.get(source.id) ?? 0) + (e.amount + e.absorbed));
      if (e.absorbed > 0) shieldEvents++;
    }
  });
  for (let i = 0; i < 60 * 90; i++) s.step();
  assert.ok(sources.size > 5 && shieldEvents > 0);
  for (const [id, source] of sources) assert.equal(source.meters.damageDone, totals.get(id), source.name);
});
