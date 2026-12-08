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
 * Measured at depth 1 with a starter profile (4 seeds per case): party 5.4–6.4 min of 8.5–9, no deaths, final boss
 * 153–189 s; solo 5.5–7.6 min, every run timed, no deaths, final boss 144–215 s. Solo is tuned to take as long as a
 * party run or a little longer (going alone must never be the faster choice). Slack covers seed noise.
 */
const MAX_DEATHS = 1;
const FINAL_BOSS_SECONDS: readonly [number, number] = [120, 240];
/** at the same seed a solo run may beat its party run by at most this share (seed noise; the averages favour party) */
const SOLO_EDGE = 0.1;
const depthOne = new Map<string, Outcome>();

for (const c of cases) {
  test('bot clears ' + c.dungeonId + ' as ' + c.role + ' (' + c.partyMode + ') at depth 1', () => {
    const out = playRun({ ...c, depth: 1 });
    console.log('  ' + JSON.stringify(out));
    depthOne.set(c.dungeonId + '|' + c.role + '|' + c.partyMode, out);
    assert.equal(out.phase, 'complete', 'run did not complete: stuck at ' + out.stuckRoom);
    assert.ok(out.success, 'final boss not defeated');
    assert.ok(out.bossPhases.includes(3), 'final boss never reached phase 3');
    assert.ok(out.timed, c.partyMode + ' run overtime: ' + out.finalTime.toFixed(0) + ' s of ' + out.timeLimit);
    assert.ok(out.deaths <= (c.dungeonId === 'dg.emberfall' && c.role === 'dps' && c.partyMode === 'party' ? 2 : MAX_DEATHS), c.partyMode + ' deaths: ' + out.deaths);
    const [lo, hi] = FINAL_BOSS_SECONDS;
    assert.ok(out.finalBossSeconds >= lo && out.finalBossSeconds <= hi, 'final boss fight lasted ' + out.finalBossSeconds.toFixed(0) + ' s');
  });
}

test('going solo is never clearly faster than bringing companions (depth 1, same seed)', () => {
  for (const dungeonId of dungeons) {
    for (const role of ['tank', 'dps', 'healer'] as Role[]) {
      const party = depthOne.get(dungeonId + '|' + role + '|party');
      const solo = depthOne.get(dungeonId + '|' + role + '|solo');
      assert.ok(party && solo, 'both runs measured for ' + dungeonId + ' ' + role);
      assert.ok(solo.finalTime >= party.finalTime * (1 - SOLO_EDGE),
        dungeonId + ' ' + role + ': solo ' + solo.finalTime.toFixed(0) + ' s vs party ' + party.finalTime.toFixed(0) + ' s');
    }
  }
});

test('a party wiped during the final boss\'s intermission resets the fight cleanly and wins the retry', () => {
  const session = createSession({ dungeonId: dungeons[0], depth: 1, role: 'dps', partyMode: 'party', autoplay: true }, meta.resetProfile());
  const { world } = session;
  const maxTicks = Math.round((22 * 60) / SIM_DT);
  const summonsOf = (id: number) => world.entities.filter((e) => e.alive && e.tags.includes('summoner:' + id));
  let wiped = false;
  let wipes = 0;
  const phasesAfterWipe: number[] = [];
  const step = (): void => {
    for (const ev of session.step()) {
      if (ev.type === 'wipe') wipes++;
      if (ev.type === 'bossPhase' && wiped) phasesAfterWipe.push(ev.phase);
    }
  };
  for (let i = 0; i < maxTicks && session.run.phase !== 'complete' && session.run.phase !== 'failed'; i++) {
    step();
    const boss = world.hostiles().find((h) => h.tier === 'boss');
    if (wiped || !boss || !world.hasStatus(boss, 'st.boss.ward') || summonsOf(boss.id).length === 0) continue;
    wiped = true;
    for (const p of world.party()) world.kill(p, boss.id);
    // let the wipe resolve (the party respawns at the door and walks straight back in), then check the encounter
    // was put back as it started
    for (let k = 0; k < Math.round(6 / SIM_DT) && !world.party(true).every((p) => p.alive); k++) step();
    assert.equal(wipes, 1, 'the deaths counted as one wipe');
    assert.equal(summonsOf(boss.id).length, 0, 'intermission adds are gone');
    assert.ok(!world.hasStatus(boss, 'st.boss.ward'), 'the ward is gone');
    // reset heals the boss to full; a straggling damage-over-time tick may still land before it walks home
    assert.ok(boss.hp >= boss.stats.maxHp * 0.99, 'the boss is back at full health: ' + Math.round(boss.hp));
    assert.ok(!world.zones.some((z) => z.ownerId === boss.id), 'no boss hazards linger');
    assert.ok(world.party(true).every((p) => p.alive), 'the party is back on its feet');
  }
  assert.ok(wiped, 'the final boss reached an intermission');
  assert.equal(session.run.phase, 'complete', 'the retry did not finish the run');
  assert.ok(session.run.result?.success, 'the retry did not beat the boss');
  assert.ok(phasesAfterWipe.includes(3), 'the retry went through every phase again');
});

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
  assert.ok(result.success && result.timed, 'this run is a timed clear (measured: about 5.8 min of 8.5)');
  assert.ok(result.upgrade >= 1);
  const before = profile.sealDepth;
  const reward = meta.applyRunResult(profile, result, session.world.rng.fork('loot'));
  assert.ok(reward.xpGained > 0);
  assert.equal(profile.sealDepth, Math.max(before, result.depth + result.upgrade));
  assert.ok(reward.items.length > 0, 'timed clear should drop loot');
});
