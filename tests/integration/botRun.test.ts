/**
 * Proof of solo-completability: an autoplay brain drives the "player" through whole dungeon runs headlessly,
 * with AI companions (party mode) and alone (solo mode). These are the real sim, real content, real director.
 * Completion is a hard requirement; deaths, the clock and the final boss fight length are asserted with slack around
 * the measured balance (see the numbers logged per run). Depth runs use real progression (tests/integration/progress).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT } from '../../src/core/types';
import type { PartyMode, Profile, Role, RunOptions, SimEvent } from '../../src/core/types';
import { installContent } from '../../src/content';
import { meta } from '../../src/meta';
import { listDungeons } from '../../src/run';
import { createSession } from '../../src/game/session';
import { progressedProfile, starterProfile } from './progress';

installContent();

interface Outcome {
  phase: string; success: boolean; timed: boolean; simMinutes: number; deaths: number; penalty: number; rooms: string; bossPhases: number[];
  wipes: number; combos: number; interrupts: number; dodges: number; forcesPct: number; stuckRoom: string | null;
  /** clock including penalties, and the limit it is measured against */
  finalTime: number; timeLimit: number;
  /** seconds from engaging the final boss to its death (0 if it never died) */
  finalBossSeconds: number;
}

function playRun(opts: RunOptions, profile: Profile = meta.resetProfile(), maxMinutes = 22): Outcome {
  const session = createSession({ ...opts, autoplay: true }, profile);
  const maxTicks = Math.round((maxMinutes * 60) / SIM_DT);
  let wipes = 0, combos = 0, interrupts = 0, dodges = 0, finalEngagedAt = 0, finalBossSeconds = 0;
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
      else if (ev.type === 'bossEngage' && session.world.getEntity(ev.id)?.tier === 'boss') finalEngagedAt = session.world.time;
      else if (ev.type === 'bossDefeated' && session.world.getEntity(ev.id)?.tier === 'boss') finalBossSeconds = session.world.time - finalEngagedAt;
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
    finalTime: r.elapsed + r.penalty, timeLimit: r.timeLimit, finalBossSeconds,
  };
}

const dungeons = listDungeons().map((d) => d.id);
const cases: { dungeonId: string; role: Role; partyMode: PartyMode }[] = [];
for (const dungeonId of dungeons) {
  for (const role of ['tank', 'dps', 'healer'] as Role[]) cases.push({ dungeonId, role, partyMode: 'party' });
  for (const role of ['tank', 'dps', 'healer'] as Role[]) cases.push({ dungeonId, role, partyMode: 'solo' });
}

/**
 * Measured at depth 1 with a starter profile (several seeds): party 5.1–6.6 min of 8.5–9 with 0–1 deaths; solo
 * 4.2–5.8 min with 0 deaths, final boss 108–183 s (tank in the Reliquary is the slowest). Slack covers seed noise.
 */
const SOLO_MAX_DEATHS = 3;
const PARTY_MAX_DEATHS = 2;

for (const c of cases) {
  test('bot clears ' + c.dungeonId + ' as ' + c.role + ' (' + c.partyMode + ') at depth 1', () => {
    const out = playRun({ ...c, depth: 1 });
    console.log('  ' + JSON.stringify(out));
    assert.equal(out.phase, 'complete', 'run did not complete: stuck at ' + out.stuckRoom);
    assert.ok(out.success, 'final boss not defeated');
    assert.ok(out.bossPhases.includes(3), 'final boss never reached phase 3');
    if (c.partyMode === 'party') {
      assert.ok(out.timed, 'party run overtime: ' + out.finalTime.toFixed(0) + ' s of ' + out.timeLimit);
      assert.ok(out.deaths <= PARTY_MAX_DEATHS, 'party deaths: ' + out.deaths);
    } else {
      // the healer may run a little long alone; the others must beat the clock
      const limit = c.role === 'healer' ? out.timeLimit * 1.15 : out.timeLimit;
      assert.ok(out.finalTime <= limit, 'solo ' + c.role + ' took ' + out.finalTime.toFixed(0) + ' s of ' + out.timeLimit);
      assert.ok(out.deaths <= SOLO_MAX_DEATHS, 'solo deaths: ' + out.deaths);
      assert.ok(out.finalBossSeconds >= 60 && out.finalBossSeconds <= 210, 'solo final boss fight lasted ' + out.finalBossSeconds.toFixed(0) + ' s');
    }
  });
}

// ───────────── depth progression ─────────────
// Measured (dps player, party, 2 seeds per dungeon): progressed profiles clear depth 8 in time (6.9–7.9 min), depth 10
// mostly in time, depth 12 overtime or failed, depth 15 failed; a starter profile is timed at 3, fails from depth 5–8.

test('a progressed party clears depth 5 and depth 8 in time', () => {
  for (const [dungeonId, depth] of [[dungeons[0], 5], [dungeons[1], 8]] as const) {
    const out = playRun({ dungeonId, depth, role: 'dps', partyMode: 'party', seed: 500 }, progressedProfile('dps', depth));
    console.log('  progressed d' + depth + ' ' + JSON.stringify(out));
    assert.equal(out.phase, 'complete', 'progressed party failed depth ' + depth + ': ' + out.stuckRoom);
    assert.ok(out.finalTime <= out.timeLimit * 1.05, 'depth ' + depth + ' took ' + out.finalTime.toFixed(0) + ' s of ' + out.timeLimit);
  }
});

test('deeper is harder: the same progressed party is slower at depth 12 than at depth 8, or fails', () => {
  const profile = progressedProfile('dps', 12);
  const at = (depth: number): Outcome => playRun({ dungeonId: dungeons[0], depth, role: 'dps', partyMode: 'party', seed: 500 }, structuredClone(profile));
  const shallow = at(8);
  const deep = at(12);
  console.log('  d8 ' + shallow.finalTime.toFixed(0) + ' s, d12 ' + deep.phase + ' ' + deep.finalTime.toFixed(0) + ' s');
  assert.equal(shallow.phase, 'complete');
  assert.ok(deep.phase !== 'complete' || deep.finalTime > shallow.finalTime * 1.15);
});

test('a starter profile does not clear depth 12', () => {
  const out = playRun({ dungeonId: dungeons[1], depth: 12, role: 'dps', partyMode: 'party', seed: 500 }, starterProfile());
  console.log('  starter d12 ' + JSON.stringify(out));
  assert.ok(!out.success, 'a fresh profile should not beat depth 12');
});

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
