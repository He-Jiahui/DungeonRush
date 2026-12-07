import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { MODES, type TallyRow } from '../../src/tally/types';
import { buildTallySummary } from '../../src/tally/summary';

const sum = (rows: ReadonlyMap<unknown, TallyRow>) => [...rows.values()].reduce((a, b) => a + b.total, 0);
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
for (const partyMode of ['party', 'solo'] as const)
  test('observer reconciles through the last combat tick: ' + partyMode, () => {
    const s = createSession(
      { dungeonId: 'dg.emberfall', depth: 1, role: 'dps', partyMode, seed: 422, autoplay: true },
      newProfile(),
    );
    const t = s.tally;
    assert.ok(t);
    let froze = false;
    function reconcile() {
      for (const p of s.world.party(true)) {
        near(sum(t!.bySource(0, 'damage', p.id)), p.meters.damageDone);
        near(sum(t!.bySource(0, 'healing', p.id)), p.meters.healingDone);
        near(sum(t!.byPeer(0, 'taken', p.id)), p.meters.damageTaken);
        for (const m of ['interrupts', 'deaths', 'combos'] as const)
          near(t!.totals(0, m).get(p.id)?.total ?? 0, p.meters[m]);
        near(t!.kills(0).get(p.id) ?? 0, p.meters.kills);
        for (const span of t!.spans())
          if (span.detail)
            for (const m of MODES) {
              near(sum(t!.bySource(span.id, m, p.id)), sum(t!.byPeer(span.id, m, p.id)));
              near(sum(t!.byPeer(span.id, m, p.id)), t!.totals(span.id, m).get(p.id)?.total ?? 0);
            }
      }
    }
    s.world.onEvent((e) => {
      if (e.type === 'runComplete') {
        reconcile();
        froze = true;
      }
    });
    while (!s.run.result && s.world.tick < 65000) {
      s.step();
      if (!froze && s.world.tick % 600 === 0) reconcile();
    }
    assert.ok(froze);
    const revision = t.revision;
    s.step();
    assert.equal(t.revision, revision);
    assert.ok(t.spans().some((x) => x.kind === 'boss' && x.outcome === 'defeated'));
    near(
      t.spans()[0].fightTime,
      t
        .spans()
        .slice(1)
        .reduce((n, v) => n + v.fightTime, 0),
    );
  });

test('I8/I10/I11: a wiped boss run retains distinct attempts and bounded, deterministic detail', () => {
  function play() {
    const s = createSession(
      { dungeonId: 'dg.emberfall', depth: 1, role: 'dps', partyMode: 'party', seed: 422, autoplay: true },
      newProfile(),
    );
    const t = s.tally!;
    let wiped = false,
      locked = false;
    s.world.onEvent((e) => {
      if (e.type === 'wipe') locked = true;
      else if (e.type === 'revive') locked = false;
    });
    while (!s.run.result && s.world.tick < 65000) {
      s.step();
      if (locked)
        assert.ok(
          t
            .spans()
            .slice(1)
            .every((x) => x.end !== null),
        );
      const boss = s.world.getEntity(s.run.bossId ?? -1);
      if (!wiped && boss?.tier === 'boss' && boss.hp < 0.95 * boss.stats.maxHp) {
        wiped = true;
        for (const p of s.world.party()) s.world.kill(p, boss.id);
      }
    }
    assert.ok(wiped && s.run.result?.success);
    const fights = t.spans().slice(1),
      attempts = fights.filter((f) => f.finalBoss);
    assert.deepEqual(
      attempts.map((f) => [f.attempt, f.outcome]),
      [
        [1, 'wipe'],
        [2, 'defeated'],
      ],
    );
    assert.ok(fights.filter((f) => f.detail).length <= 14);
    assert.ok(t.recaps().length <= s.run.deathLimit + 1);
    assert.ok(t.recaps().every((r) => r.lines.length <= 12));
    const cells = [];
    for (const span of t.spans()) {
      let damage = 0;
      for (const mode of MODES)
        for (const [actor, row] of t.totals(span.id, mode)) {
          if (mode === 'damage' || mode === 'taken') damage += row.total;
          const sources = [...t.bySource(span.id, mode, actor)],
            peers = [...t.byPeer(span.id, mode, actor)];
          if (!span.detail) assert.equal(sources.length + peers.length, 0);
          cells.push([span.id, mode, actor, row, sources, peers]);
        }
      if (span.id) assert.ok(damage > 0);
    }
    return JSON.stringify([t.spans(), cells, t.recaps(), buildTallySummary(t)]);
  }
  assert.equal(play(), play());
});
