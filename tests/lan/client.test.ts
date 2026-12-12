import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settle, invite, seatAction } from '../../src/net/clientRules';
import { newProfile, parseProfile } from '../../src/meta/profile';
import type { RunResult } from '../../src/core/types';
import { makeRng } from '../../src/core/math';
const result: RunResult = {
  lan: true,
  role: 'tank',
  partyMode: 'party',
  dungeonId: 'dg.emberfall',
  depth: 1,
  affixes: [],
  elapsed: 30,
  finalTime: 30,
  timeLimit: 120,
  deaths: 0,
  deathLimit: 5,
  beats: [], tokens: 0, forcesPct: 100,
  score: 2000,
  members: [],
  success: true,
  timed: true,
  upgrade: 2,
};
for (const [name, assist, left, end, depth] of [
  ['ordinary', false, false, true, 1],
  ['drop-in', false, false, true, 6],
  ['server bot', true, false, true, 1],
  ['personal autoplay', true, false, true, 1],
  ['tuning', true, false, true, 1],
  ['above Seal', false, false, true, 7],
  ['left', false, true, true, 1],
  ['lost at end', false, false, false, 1],
  ['leader abandoned', false, true, true, 1],
] as const)
  test('reward gate: ' + name, () => {
    const p = newProfile();
    const before = JSON.stringify(p);
    const r = settle(
      p,
      {
        ...result,
        depth,
        ...(name === 'leader abandoned' ? { success: false, failReason: 'abandoned' as const } : {}),
      },
      'healer',
      { assisted: assist, abandoned: left, connected: end },
      makeRng(42),
    );
    if (['ordinary', 'drop-in'].includes(name)) {
      assert.ok(r.reward.xpGained > 0);
      assert.equal(p.roles.tank.xp, 0);
      assert.equal(p.lastRole, 'healer');
      assert.equal(p.sealDepth, Math.max(6, depth + 2));
    } else assert.equal(JSON.stringify(p), before);
  });
test('manual invite stays on the LAN server origin, role action distinguishes drop-in from waiting', () => {
  assert.equal(invite('192.168.1.12:47615', 'ABCDEF'), 'https://192.168.1.12:47615/');
  assert.equal(invite('localhost:4173', ''), 'http://localhost:4173/');
  assert.equal(invite('127.0.0.1:4173', ''), 'http://127.0.0.1:4173/');
  assert.equal(invite('127.example.test:4173', ''), 'https://127.example.test:4173/');
  assert.equal(invite('javascript:alert(1)', 'X'), null);
  assert.equal(seatAction('running', true, false, false), 'take');
  assert.equal(seatAction('running', true, true, false), 'wait');
  assert.equal(seatAction('running', true, false, true), 'wait');
  assert.ok(parseProfile(JSON.stringify(newProfile())).ok);
});

test('ordinary address only accepts host and optional port', () => {
  for (const bad of [
    'http://host',
    'host/a',
    'host@evil',
    'host?x',
    'a#b',
    'host:99999',
    'a b',
    ' host',
    '8.8.999.1',
    '[::bad::bad]',
  ])
    assert.equal(invite(bad, ''), null, bad);
  assert.equal(invite('[::1]:47615', ''), 'http://[::1]:47615/');
});
test('replayed settlement is imported with its profile and never paid twice', () => {
  const p = newProfile();
  const flags = { assisted: false, abandoned: false, connected: true };
  const id = 'a'.repeat(32);
  settle(p, { ...result, classKey: 'mage' }, 'dps', flags, makeRng(1), id);
  const copy = parseProfile(JSON.stringify(p));
  assert.ok(copy.ok);
  const before = JSON.stringify(copy.profile);
  settle(copy.profile, { ...result, classKey: 'mage' }, 'dps', flags, makeRng(2), id);
  assert.equal(JSON.stringify(copy.profile), before);
  assert.ok(copy.profile.roles.mage.xp > 0);
});
