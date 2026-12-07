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
  assert.equal(party.length, 5);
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
  assert.deepEqual(s.options.companions, { tank: ALT.tank, healer: ALT.healer, dps2: 'mage', dps3: 'rogue' });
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

test('each registered player class occupies one of five seats on every map; Solo keeps only their Lone Vigil', () => {
  const p = newProfile();
  assert.equal(p.lastPartyMode, 'party');
  for (const { id: dungeonId } of listDungeons()) for (const classKey of CLASS_KEYS) {
    const role = CLASS_ROLE[classKey];
    const base = opts({ dungeonId, role, classKey, depth: 5, partyMode: p.lastPartyMode });
    const s = createSession(base, p);
    const party = s.world.party();
    assert.deepEqual(party.map(e => e.role).sort(), ['dps', 'dps', 'dps', 'healer', 'tank']);
    assert.deepEqual(party.filter(e => e.kind === 'player').map(e => e.classKey), [classKey]);
    assert.equal(s.player.partySeat, role);
    assert.ok(party.filter(e => e.kind === 'companion').every(e => e.brain));
    assert.equal(new Set(party.map(e => e.partySeat)).size, 5);
    assert.equal(new Set(party.map(e => `${e.pos.x},${e.pos.z}`)).size, 5);
    assert.ok(party.every(e => s.world.isWalkable(e.pos, e.radius)));
    assert.equal(s.world.hasStatus(s.player, 'st.solo.vigil.' + role), false);
    const solo = createSession({ ...base, partyMode: 'solo', companions: p.companions }, p);
    assert.deepEqual(solo.world.party().map(e => e.classKey), [classKey]);
    solo.step();
    assert.ok(solo.world.hasStatus(solo.player, 'st.solo.vigil.' + role));
    assert.equal(solo.options.companions, undefined);
  }
});

test('DPS seats resolve independently, including repeats; replay uses actual seats and only those enter the seed', () => {
  const p = newProfile();
  p.companions.dps2 = 'rogue';
  const base = opts({ role: 'healer', companions: { dps: 'rogue', dps2: 'priest', dps3: 'rogue' } });
  const s = createSession(base, p);
  const dps = s.world.party().filter(e => e.role === 'dps');
  assert.deepEqual(dps.map(e => e.classKey), ['rogue', 'priest', 'rogue']);
  assert.equal(dps[1].specId,'priest.dirgecaller');
  assert.equal(new Set(dps.map(e => e.name)).size, 3);
  assert.deepEqual(buildResult(s.run, s.world, false).members.map(m => m.partySeat), s.world.party().map(e => e.partySeat));
  p.companions.dps2 = 'mage';
  const again = createSession(s.options, p);
  assert.deepEqual(again.options.companions, s.options.companions);
  assert.equal(again.world.rng.next(), s.world.rng.next());
  const seed = (picks: RunOptions['companions'], mode: RunOptions['partyMode'] = 'party') => defaultSeed(opts({ companions: picks, partyMode: mode }));
  assert.notEqual(seed({ dps2: 'rogue' }), seed({ dps3: 'mage' }));
  assert.notEqual(seed({ dps2: 'rogue' }), seed({}));
  assert.notEqual(seed({ dps3: 'mage' }), seed({}));
  assert.equal(seed({ dps: 'rogue' }), seed({}), 'occupied DPS 1 is ignored');
  assert.equal(seed({ dps2: 'rogue', dps3: 'mage' }, 'solo'), seed({}, 'solo'));
});

test('legacy seed table from 6688cd4: default Party, two non-default companions and Solo', () => {
  // Columns: dungeon, depth, Party tank/dps/healer, tank + Rogue + Priest, Solo tank/dps/healer.
  const rows = [
    ['dg.emberfall', 1, 3182968022, 1768565, 4101922167, 2401060091, 1328612205, 190595492, 3071409578],
    ['dg.emberfall', 5, 2965795170, 1859525505, 3079095403, 3056236391, 3957228609, 908502824, 2714336406],
    ['dg.reliquary', 1, 3302417578, 3678403353, 405290163, 2025020335, 900306265, 3567304656, 3607566286],
    ['dg.reliquary', 5, 1859608382, 282236813, 480959199, 1437625027, 254996069, 3844438764, 1769741538],
    ['dg.moonwake', 1, 3378509979, 2046352558, 1066644838, 4018265722, 1228099398, 961367125, 706382141],
    ['dg.moonwake', 5, 3327887511, 3211159466, 263069546, 3968376982, 1436738634, 3713656409, 1008385817],
  ] as const;
  for (const [dungeonId, depth, ...seeds] of rows) {
    for (const [i, role] of ROLES.entries()) {
      const base = opts({ dungeonId, depth, role, companions: newProfile().companions });
      assert.equal(defaultSeed(base), seeds[i]);
      assert.equal(defaultSeed({ ...base, companions: { [role]: ALT[role] } }), seeds[i]);
      for (const companions of [{ dps2: 'rogue' }, { dps3: 'mage' }] as const) {
        assert.notEqual(defaultSeed({ ...base, companions }), seeds[i]);
        assert.equal(defaultSeed({ ...base, companions, partyMode: 'solo' }), seeds[4+i]);
      }
    }
    assert.equal(defaultSeed(opts({ dungeonId, depth, role: 'tank', companions: { dps: 'rogue', healer: 'priest' } })), seeds[3]);
  }
});

test('only fielded companions with colliding names get ordinals in spawn order and results', () => {
  for (const [classKey, companions, names] of [
    ['rogue', { dps2: 'rogue', dps3: 'rogue' }, ['Orrin','Maelis','Tamsk 1','Tamsk 2']],
    ['tank', { dps: 'mage', dps2: 'mage', dps3: 'mage' }, ['Maelis','Ysmer 1','Ysmer 2','Ysmer 3']],
    ['tank', {}, ['Maelis','Vesh','Ysmer','Tamsk']],
  ] as const) {
    const s = createSession(opts({ role: CLASS_ROLE[classKey], classKey, companions }), newProfile());
    const party = s.world.party(true);
    assert.deepEqual(party.slice(1).map(e => e.name), names);
    for (const [i,e] of party.entries()) for (const other of party.slice(i+1)) assert.ok(Math.hypot(e.pos.x-other.pos.x,e.pos.z-other.pos.z)>=1);
    const rows = buildResult(s.run,s.world,true).members;
    assert.deepEqual(rows.slice(1).map(m=>m.name), names);
    assert.equal(new Set(rows.map(m=>m.id)).size, 5);
  }
});

test('a player changing role only masks their occupied seat, including after reload', () => {
  const p = newProfile();
  Object.assign(p.companions, {tank:'paladin', healer:'priest', dps:'rogue'});
  const seats = (cls: ClassKey) => createSession(opts({role:CLASS_ROLE[cls],classKey:cls}), meta.loadProfile()).options.companions;
  meta.saveProfile(p);
  assert.deepEqual(seats('tank'), {healer:'priest', dps:'rogue', dps2:'mage', dps3:'rogue'});
  assert.deepEqual(seats('healer'), {tank:'paladin', dps:'rogue', dps2:'mage', dps3:'rogue'});
  assert.deepEqual(seats('mage'), {tank:'paladin', healer:'priest', dps2:'mage', dps3:'rogue'});
  assert.deepEqual(seats('rogue'), seats('mage'));
  assert.equal(seats('tank')?.dps, 'rogue');
});
