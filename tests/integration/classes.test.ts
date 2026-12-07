/**
 * The multi-class path end to end: a session started with a class and companion picks spawns exactly those classes,
 * results and rewards carry the played class, and founding-class runs keep their seeds. Runs with whatever classes are
 * registered; a seat with a single registered class gets a test-only stand-in (tests/meta/standin.ts).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ClassKey, Role, RunOptions } from '../../src/core/types';
import { CLASS_KEYS, CLASS_ROLE, ROLES } from '../../src/core/types';
import { hashString, makeRng } from '../../src/core/math';
import { getClass, hasClass } from '../../src/core/registry';
import { installContent } from '../../src/content';
import { COMPANION_NAMES } from '../../src/data';
import { createSession, defaultSeed } from '../../src/game/session';
import { meta, newProfile } from '../../src/meta';
import { listDungeons } from '../../src/run';
import { buildResult } from '../../src/run/result';
import { secondClass } from '../meta/standin';

installContent();
const ALT: Record<Role, ClassKey> = { tank: secondClass('tank'), dps: secondClass('dps'), healer: secondClass('healer') };
const DUNGEON = listDungeons()[0].id;

const opts = (over: Partial<RunOptions> = {}): RunOptions => ({ dungeonId: DUNGEON, depth: 1, role: 'dps', partyMode: 'party', ...over });

test('a session started with a class and companion picks spawns exactly those classes', () => {
  const s = createSession(opts({ classKey: ALT.dps, companions: { tank: ALT.tank, healer: ALT.healer }, seed: 7 }), newProfile());
  const party = s.world.party(true);
  assert.equal(party.length, 3);
  assert.equal(s.player.classKey, ALT.dps);
  assert.equal(s.player.defId, getClass(ALT.dps).id);
  assert.equal(s.player.role, 'dps');
  for (const seat of ['tank', 'healer'] as const) {
    const e = party.find((m) => m.role === seat)!;
    assert.equal(e.classKey, ALT[seat], seat + ' companion class');
    assert.equal(e.defId, getClass(ALT[seat]).id);
    assert.equal(e.name, COMPANION_NAMES[ALT[seat]]);
    assert.ok(e.brain, seat + ' companion has a brain');
  }
  assert.equal(s.options.classKey, ALT.dps);
  assert.deepEqual(s.options.companions, { tank: ALT.tank, healer: ALT.healer });
  for (let i = 0; i < 60; i++) s.step(); // the mixed party simulates without throwing
});

test('companion picks fall back to the profile, then to the founding class', () => {
  const p = newProfile();
  p.companions.tank = ALT.tank;
  // no run picks: the profile's tank pick and the founding healer
  const a = createSession(opts({ seed: 3 }), p);
  assert.equal(a.world.party(true).find((e) => e.role === 'tank')!.classKey, ALT.tank);
  assert.equal(a.world.party(true).find((e) => e.role === 'healer')!.classKey, 'healer');
  // a pick for the wrong seat is ignored
  const b = createSession(opts({ seed: 3, companions: { tank: ALT.dps, healer: ALT.healer } }), newProfile());
  assert.equal(b.world.party(true).find((e) => e.role === 'tank')!.classKey, 'tank');
  assert.equal(b.world.party(true).find((e) => e.role === 'healer')!.classKey, ALT.healer);
  // solo: only the player, whatever the picks
  const c = createSession(opts({ seed: 3, partyMode: 'solo', classKey: ALT.dps, companions: { tank: ALT.tank } }), p);
  assert.deepEqual(c.world.party(true).map((e) => e.classKey), [ALT.dps]);
  // a missing kit falls back too
  const missing = CLASS_KEYS.find((k) => !hasClass(k));
  if (missing) {
    const seat = CLASS_ROLE[missing];
    const d = createSession(opts({ role: seat === 'dps' ? 'tank' : 'dps', seed: 3, companions: { [seat]: missing } }), newProfile());
    assert.equal(d.world.party(true).find((e) => e.role === seat)!.classKey, seat);
  }
});

test('a class that does not fill options.role, or is not installed, throws a clear error', () => {
  assert.throws(() => createSession(opts({ role: 'tank', classKey: ALT.dps }), newProfile()), /seat/);
  assert.throws(() => createSession(opts({ role: 'healer', classKey: 'tank' }), newProfile()), /tank seat/);
  assert.throws(() => createSession(opts({ classKey: 'warlock' as ClassKey }), newProfile()), /unknown class/);
  const missing = CLASS_KEYS.find((k) => !hasClass(k));
  if (missing) assert.throws(() => createSession(opts({ role: CLASS_ROLE[missing], classKey: missing }), newProfile()), /not registered/);
});

test('results carry the played class; rewards land on it only', () => {
  const s = createSession(opts({ classKey: ALT.dps, companions: { tank: ALT.tank, healer: ALT.healer }, seed: 7 }), newProfile());
  const res = buildResult(s.run, s.world, true);
  assert.equal(res.classKey, ALT.dps);
  assert.equal(res.role, 'dps');
  const byRole = (r: Role) => res.members.find((m) => m.role === r)!;
  assert.equal(byRole('dps').classKey, ALT.dps);
  assert.equal(byRole('tank').classKey, ALT.tank);
  assert.equal(byRole('healer').classKey, ALT.healer);
  const p = newProfile();
  const before = structuredClone(p.roles);
  const reward = meta.applyRunResult(p, { ...res, timed: true, upgrade: 1 }, makeRng(5));
  assert.ok(reward.xpGained > 0);
  for (const k of CLASS_KEYS) {
    if (k === ALT.dps) assert.ok(p.roles[k].level > before[k].level || p.roles[k].xp > before[k].xp, 'xp on ' + k);
    else assert.deepEqual({ level: p.roles[k].level, xp: p.roles[k].xp }, { level: before[k].level, xp: before[k].xp }, 'no xp on ' + k);
  }
  assert.equal(p.lastClass, ALT.dps);
  assert.equal(p.lastRole, 'dps');
});

test('defaultSeed is unchanged for founding runs and differs once a pick differs', () => {
  for (const role of ROLES) {
    for (const partyMode of ['party', 'solo'] as const) {
      const legacy = hashString(DUNGEON + '#3#' + role + '#' + partyMode);
      const base: RunOptions = { dungeonId: DUNGEON, depth: 3, role, partyMode };
      assert.equal(defaultSeed(base), legacy);
      const founding = Object.fromEntries(ROLES.filter((r) => r !== role).map((r) => [r, r]));
      assert.equal(defaultSeed({ ...base, classKey: role, companions: founding }), legacy, 'explicit founding picks hash the same');
    }
  }
  const base: RunOptions = { dungeonId: DUNGEON, depth: 3, role: 'dps', partyMode: 'party' };
  assert.notEqual(defaultSeed({ ...base, classKey: ALT.dps }), defaultSeed(base));
  assert.notEqual(defaultSeed({ ...base, companions: { tank: ALT.tank } }), defaultSeed(base));
  assert.equal(defaultSeed({ ...base, partyMode: 'solo', companions: { tank: ALT.tank } }), defaultSeed({ ...base, partyMode: 'solo' }), 'solo ignores companions');
  // a session that was not given a seed builds the same dungeon as before for a founding run
  const a = createSession(base, newProfile());
  const b = createSession({ ...base, seed: hashString(DUNGEON + '#3#dps#party') }, newProfile());
  assert.equal(a.world.rng.next(), b.world.rng.next());
});
