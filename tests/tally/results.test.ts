import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { buildTallySummary } from '../../src/tally/summary';
import type { Span } from '../../src/tally/types';
import { resultSummary, scopeFor, slipVisible } from '../../src/ui/tally/postRun';

test('results prefer the carried summary, fall back to the frozen view, and preserve legacy results', () => {
  const s = createSession(
    { role: 'dps', partyMode: 'party', depth: 1, dungeonId: 'dg.emberfall', seed: 422, autoplay: true },
    newProfile(),
  );
  while (!s.run.result && s.world.tick < 65000) s.step();
  assert.ok(s.run.result?.success);
  const result = s.run.result,
    carried = result.tally!;
  assert.equal(resultSummary(result, s.tally), carried);
  const { tally, ...legacy } = result;
  assert.deepEqual(resultSummary(legacy, s.tally), buildTallySummary(s.tally!));
  assert.equal(resultSummary(legacy, undefined), undefined);
  assert.equal(scopeFor(carried, 0), carried.run);
  const boss = carried.encounters.find((e) => e.span.finalBoss)!;
  assert.equal(scopeFor(carried, boss.span.id), boss);
  assert.ok(boss.damage > 0 && boss.damage < carried.run.damage);
  assert.ok(boss.members.some((m) => m.modes.damage?.sources.length));
});

test('fight slips last four seconds for boss defeats, wipes and arenas; none for trash or final boss', () => {
  const boss: Span = {
    id: 1,
    kind: 'boss',
    roomId: 'belfry',
    attempt: 1,
    start: 5,
    end: 20,
    fightTime: 14,
    outcome: 'defeated',
    detail: true,
  };
  for (const s of [
    boss,
    { ...boss, outcome: 'wipe' as const },
    { ...boss, kind: 'arena' as const, outcome: 'cleared' as const },
  ]) {
    assert.equal(slipVisible(s, 19.99), false);
    assert.equal(slipVisible(s, 20), true);
    assert.equal(slipVisible(s, 23.99), true);
    assert.equal(slipVisible(s, 24), false);
  }
  assert.equal(slipVisible({ ...boss, end: null }, 20), false);
  assert.equal(slipVisible({ ...boss, kind: 'pack' }, 20), false);
  assert.equal(slipVisible({ ...boss, finalBoss: true }, 20), false);
});
