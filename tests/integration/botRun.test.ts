/**
 * Proof of solo-completability: an autoplay brain drives the "player" through whole dungeon runs headlessly,
 * with AI companions (party mode) and alone (solo mode). These are the real sim, real content, real director.
 * They assert the run COMPLETES (final boss dead); timing/death numbers are logged for balance tracking.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT } from '../../src/core/types';
import type { PartyMode, Role, RunOptions, SimEvent } from '../../src/core/types';
import { installContent } from '../../src/content';
import { meta } from '../../src/meta';
import { listDungeons } from '../../src/run';
import { createSession } from '../../src/game/session';

installContent();

interface Outcome {
  phase: string; success: boolean; timed: boolean; simMinutes: number; deaths: number; penalty: number; rooms: string; bossPhases: number[];
  wipes: number; combos: number; interrupts: number; dodges: number; forcesPct: number; stuckRoom: string | null;
}

function playRun(opts: RunOptions, maxMinutes = 22): Outcome {
  const profile = meta.resetProfile();
  const session = createSession({ ...opts, autoplay: true }, profile);
  const maxTicks = Math.round((maxMinutes * 60) / SIM_DT);
  let wipes = 0, combos = 0, interrupts = 0, dodges = 0;
  const bossPhases: number[] = [];
  let ticks = 0;
  for (; ticks < maxTicks; ticks++) {
    const evs: SimEvent[] = session.step();
    for (const ev of evs) {
      if (ev.type === 'wipe') wipes++;
      else if (ev.type === 'combo') combos++;
      else if (ev.type === 'interrupted') interrupts++;
      else if (ev.type === 'dodged') dodges++;
      else if (ev.type === 'bossPhase') bossPhases.push(ev.phase);
    }
    if (ticks % 600 === 0) {
      for (const e of session.world.entities) {
        assert.ok(Number.isFinite(e.pos.x) && Number.isFinite(e.pos.z), 'non-finite position on ' + e.name);
      }
    }
    if (session.run.phase === 'complete' || session.run.phase === 'failed') break;
  }
  const r = session.run;
  return {
    phase: r.phase, success: !!r.result?.success, timed: !!r.result?.timed, simMinutes: (ticks * SIM_DT) / 60, deaths: r.deaths, penalty: r.penalty,
    rooms: r.rooms.map((x) => x.state[0]).join(''), bossPhases, wipes, combos, interrupts, dodges,
    forcesPct: r.forcesRequired > 0 ? r.forces / r.forcesRequired : 1,
    stuckRoom: r.phase === 'complete' ? null : (r.rooms[r.roomIndex]?.id ?? '?') + ' — ' + r.objective,
  };
}

const dungeons = listDungeons().map((d) => d.id);
const cases: { dungeonId: string; role: Role; partyMode: PartyMode }[] = [];
for (const dungeonId of dungeons) {
  for (const role of ['tank', 'dps', 'healer'] as Role[]) cases.push({ dungeonId, role, partyMode: 'party' });
  for (const role of ['tank', 'dps', 'healer'] as Role[]) cases.push({ dungeonId, role, partyMode: 'solo' });
}

for (const c of cases) {
  test('bot clears ' + c.dungeonId + ' as ' + c.role + ' (' + c.partyMode + ') at depth 1', () => {
    const out = playRun({ ...c, depth: 1 });
    console.log('  ' + JSON.stringify(out));
    assert.equal(out.phase, 'complete', 'run did not complete: stuck at ' + out.stuckRoom);
    assert.ok(out.success, 'final boss not defeated');
    assert.ok(out.bossPhases.includes(3), 'final boss never reached phase 3');
  });
}

test('depth scaling makes the same run harder (depth 6 hostiles have more hp than depth 1)', () => {
  const profile = meta.resetProfile();
  const dungeonId = dungeons[0];
  const hpAt = (depth: number): number => {
    const s = createSession({ dungeonId, depth, role: 'dps', partyMode: 'party', autoplay: true, seed: 7 }, profile);
    for (let i = 0; i < 30; i++) s.step();
    const hs = s.world.hostiles();
    assert.ok(hs.length > 0, 'no hostiles spawned');
    return hs.reduce((n, h) => n + h.stats.maxHp, 0) / hs.length;
  };
  const a = hpAt(1);
  const b = hpAt(6);
  assert.ok(b > a * 1.4, 'expected depth 6 hp > 1.4x depth 1, got ' + a.toFixed(0) + ' vs ' + b.toFixed(0));
});

test('a timed clear deepens the seal and grants loot', () => {
  const profile = meta.resetProfile();
  const session = createSession({ dungeonId: dungeons[0], depth: 1, role: 'dps', partyMode: 'party', autoplay: true }, profile);
  const maxTicks = Math.round((22 * 60) / SIM_DT);
  for (let i = 0; i < maxTicks && session.run.phase !== 'complete' && session.run.phase !== 'failed'; i++) session.step();
  const result = session.run.result;
  assert.ok(result, 'no run result');
  const before = profile.sealDepth;
  const reward = meta.applyRunResult(profile, result, session.world.rng.fork('loot'));
  assert.ok(reward.xpGained > 0);
  if (result.timed) {
    assert.equal(profile.sealDepth, Math.max(before, result.depth + result.upgrade));
    assert.ok(reward.items.length > 0, 'timed clear should drop loot');
  }
});
