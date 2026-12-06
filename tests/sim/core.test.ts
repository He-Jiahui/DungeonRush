import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT } from '../../src/core/types';
import { ability, arena, dummy, member, ofType, resetContent, run, status } from './helpers';

beforeEach(resetContent);

test('createWorld spawns party and enemies and steps without NaN', () => {
  const { world, events } = arena();
  const p = member(world, 'dps', [], 10, 10, true);
  const d = dummy(world, 15, 10);
  p.intent.move = { x: 1, z: 0 };
  run(world, 1);
  assert.equal(ofType(events, 'spawn').length, 2);
  assert.ok(p.pos.x > 14 - p.radius - d.radius - 0.5, 'player moved toward +x');
  for (const e of world.entities) assert.ok(Number.isFinite(e.pos.x) && Number.isFinite(e.pos.z));
  assert.equal(world.tick, 60);
  assert.ok(Math.abs(world.time - 1) < 1e-9);
});

test('instant ability releases on the tick it starts and deals armor-mitigated damage', () => {
  const { world, events } = arena();
  const hit = ability('t.hit', {
    range: 3, effects: [{ type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 90 }, amount: { power: 1 }, canCrit: false }],
  });
  const p = member(world, 'dps', [hit], 10, 10, false, 0);
  const d = dummy(world, 10, 12, { extraMods: [{ stat: 'armor', add: 0.2 }] });
  assert.equal(world.tryUseAbility(p, 't.hit', { yaw: 0 }), true);
  assert.deepEqual(events.filter((e) => e.type.startsWith('ability')).map((e) => e.type), ['abilityStart', 'abilityRelease', 'abilityEnd']);
  const dmg = ofType(events, 'damage');
  assert.equal(dmg.length, 1);
  assert.equal(dmg[0].amount, 80);
  assert.equal(d.hp, 920);
  assert.equal(p.meters.damageDone, 80);
});

test('wind-up releases after castTime / (1 + haste)', () => {
  const { world, events } = arena();
  const slow = ability('t.slow', { castTime: 1, recovery: 0.5, effects: [{ type: 'damage', shape: { kind: 'circle', radius: 5 }, amount: { base: 10 } }] });
  const p = member(world, 'dps', [slow], 10, 10);
  p.baseStats.haste = 1;
  p.stats.haste = 1;
  dummy(world, 12, 10);
  assert.ok(world.tryUseAbility(p, 't.slow'));
  run(world, 0.45);
  assert.equal(ofType(events, 'abilityRelease').length, 0);
  run(world, 0.1);
  assert.equal(ofType(events, 'abilityRelease').length, 1);
  assert.equal(p.action?.phase, 'recovery');
  run(world, 0.55);
  assert.equal(p.action, null);
  assert.equal(ofType(events, 'abilityEnd').length, 1);
});

test('statuses apply, tick a snapshotted dot, and expire', () => {
  const { world, events } = arena();
  status({ id: 'st.t.burn', duration: 3, maxStacks: 3, dot: { interval: 1, amount: { power: 0.1 }, school: 'fire' } });
  const p = member(world, 'dps', [], 10, 10);
  const d = dummy(world, 12, 10);
  world.applyStatus(d, 'st.t.burn', { srcId: p.id });
  p.stats.power = 1000;
  run(world, 3.05);
  const ticks = ofType(events, 'damage').filter((e) => e.dot);
  assert.equal(ticks.length, 3);
  assert.ok(ticks.every((t) => t.amount === 10), 'per-tick amount snapshotted at application');
  assert.equal(world.hasStatus(d, 'st.t.burn'), false);
  assert.equal(ofType(events, 'statusRemoved')[0].expired, true);
});

test('SIM_DT is the fixed step', () => {
  assert.ok(Math.abs(SIM_DT - 1 / 60) < 1e-12);
});
