import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerEnemies } from '../../src/core/registry';
import { DEG, yawTo } from '../../src/core/math';
import { ability, arena, dummy, member, ofType, resetContent, run, status } from './helpers';
import { SIM_DT } from '../../src/core/types';

beforeEach(resetContent);

const strike = (id: string, extra = {}) =>
  ability(id, { effects: [{ type: 'damage', shape: { kind: 'circle', radius: 3 }, amount: { base: 10 }, canCrit: false }], ...extra });

test('charges are consumed at use start and recover one cooldown at a time, scaled by haste', () => {
  const { world } = arena();
  const a = strike('t.charge', { cooldown: 2, charges: 2 });
  const p = member(world, 'dps', [a], 10, 10);
  const st = p.abilities[0];
  assert.ok(world.tryUseAbility(p, a.id));
  assert.equal(st.charges, 1);
  assert.ok(Math.abs(st.cooldownLeft - 2) < 1e-9);
  assert.ok(world.tryUseAbility(p, a.id));
  assert.equal(st.charges, 0);
  assert.equal(world.canUse(p, a.id), 'cooldown');
  run(world, 1.9);
  assert.equal(st.charges, 0);
  run(world, 0.2);
  assert.equal(st.charges, 1);
  run(world, 2);
  assert.equal(st.charges, 2);
  assert.equal(st.cooldownLeft, 0);

  p.baseStats.haste = 1;
  p.stats.haste = 1;
  assert.ok(world.tryUseAbility(p, a.id));
  assert.ok(Math.abs(st.cooldownLeft - 1) < 1e-9, 'haste 1 halves the cooldown');
  run(world, 1.02);
  assert.equal(st.charges, 2);
});

test('cost blocks use, gain is granted on release; tanks start empty and others full', () => {
  const { world } = arena();
  const spend = strike('t.spend', { cost: 60, gain: 0 });
  const build = strike('t.build', { gain: 15 });
  const tank = member(world, 'tank', [build], 8, 8);
  const dps = member(world, 'dps', [spend], 12, 12);
  assert.equal(tank.resource, 0);
  assert.equal(dps.resource, 100);
  assert.ok(world.tryUseAbility(dps, spend.id));
  assert.equal(world.canUse(dps, spend.id), 'cost');
  assert.ok(world.tryUseAbility(tank, build.id));
  assert.equal(tank.resource, 15);
});

test('requests are buffered for INPUT_BUFFER and fire as soon as legal', () => {
  const { world, events } = arena();
  const slow = strike('t.windup', { castTime: 0.3 });
  const quick = strike('t.quick');
  const p = member(world, 'dps', [slow, quick], 10, 10, true);
  p.intent.use.push(slow.id);
  world.step(SIM_DT);
  run(world, 0.1);
  p.intent.use.push(quick.id);
  run(world, 0.24);
  const starts = ofType(events, 'abilityStart').map((e) => e.abilityId);
  assert.deepEqual(starts, [slow.id, quick.id]);
  assert.equal(ofType(events, 'abilityFailed').length, 0);
  assert.equal(p.intent.use.length, 0, 'the sim consumes Intent.use');
});

test('an expired request emits abilityFailed exactly once for the player', () => {
  const { world, events } = arena();
  const slow = strike('t.long', { castTime: 1 });
  const quick = strike('t.quick');
  const p = member(world, 'dps', [slow, quick], 10, 10, true);
  const c = member(world, 'healer', [slow, quick], 14, 10, false);
  world.tryUseAbility(p, slow.id);
  world.tryUseAbility(c, slow.id);
  p.intent.use.push(quick.id);
  c.intent.use.push(quick.id);
  run(world, 0.6);
  const failed = ofType(events, 'abilityFailed');
  assert.equal(failed.length, 1);
  assert.equal(failed[0].id, p.id);
  assert.equal(failed[0].reason, 'busy');
});

test('requesting the basic again walks the chain, and the chain resets when its window lapses', () => {
  const { world, events } = arena();
  const b3 = strike('t.b3', { recovery: 0.2, tags: ['basic'] });
  const b2 = strike('t.b2', { recovery: 0.2, comboNext: 't.b3', comboWindow: 1, tags: ['basic'] });
  const b1 = strike('t.b1', { recovery: 0.2, comboNext: 't.b2', comboWindow: 1, tags: ['basic'] });
  const p = member(world, 'dps', [b1], 10, 10, true);
  assert.ok(p.abilities.some((a) => a.def.id === b2.id) && p.abilities.some((a) => a.def.id === b3.id), 'chain steps are added');
  const press = () => { p.intent.use.push(b1.id); run(world, 0.3); };
  press(); press(); press(); press();
  assert.deepEqual(ofType(events, 'abilityStart').map((e) => e.abilityId), ['t.b1', 't.b2', 't.b3', 't.b1']);
  run(world, 1.5);
  assert.equal(p.comboNext, null);
  press();
  assert.equal(ofType(events, 'abilityStart').at(-1)?.abilityId, 't.b1');
});

test('dodges cancel wind-ups and recoveries; other abilities are busy', () => {
  const { world, events } = arena();
  const slow = strike('t.slowcast', { castTime: 0.5, recovery: 0.5 });
  const other = strike('t.other');
  const dodge = ability('t.dodge', {
    cancelsWindup: true, cancelsRecovery: true, charges: 2, cooldown: 3, tags: ['dodge'],
    effects: [{ type: 'dash', distance: 4, duration: 0.2, iframes: true }],
  });
  const p = member(world, 'dps', [slow, other, dodge], 10, 10);
  world.tryUseAbility(p, slow.id);
  assert.equal(world.canUse(p, other.id), 'busy');
  assert.ok(world.tryUseAbility(p, dodge.id));
  assert.equal(ofType(events, 'abilityRelease').filter((e) => e.abilityId === slow.id).length, 0);
  assert.ok(ofType(events, 'abilityEnd').some((e) => e.abilityId === slow.id));
  assert.ok(p.invulnerable && p.dashing);
  run(world, 0.25);
  assert.ok(!p.invulnerable && !p.dashing);
});

test('stun blocks everything; silence blocks all but basics; a fresh stun breaks a cast', () => {
  const { world, events } = arena();
  status({ id: 'st.t.silence', kind: 'debuff', duration: 2, silence: true });
  const basic = strike('t.basic', { tags: ['basic'] });
  const spell = strike('t.spell', { castTime: 1 });
  const p = member(world, 'dps', [basic, spell], 10, 10);
  world.tryUseAbility(p, spell.id);
  world.applyStatus(p, 'st.staggered');
  assert.equal(p.action, null);
  assert.equal(ofType(events, 'interrupted').length, 1);
  assert.equal(world.canUse(p, basic.id), 'cc');
  run(world, 1.3);
  assert.equal(p.stunned, false);
  world.applyStatus(p, 'st.t.silence', {srcId:p.id});
  assert.equal(world.canUse(p, spell.id), 'cc');
  assert.equal(world.canUse(p, basic.id), 'ok');
});

test('player aim assist snaps direction abilities to a hostile inside the narrowing cone', () => {
  const { world } = arena(40, 40);
  const swing = strike('t.swing', { range: 3 });
  const p = member(world, 'dps', [swing], 10, 10, true, 0);
  const near = dummy(world, 11, 13);
  assert.ok(world.tryUseAbility(p, swing.id, { yaw: 0 }));
  assert.ok(Math.abs((p.action?.yaw ?? p.yaw) - yawTo(p.pos, near.pos)) < 1e-6 || Math.abs(p.yaw - yawTo(p.pos, near.pos)) < 1e-6);
  assert.equal(p.targetId, near.id);

  const { world: w2 } = arena(40, 40);
  const bolt = strike('t.bolt', { range: 10 });
  const q = member(w2, 'dps', [bolt], 10, 5, true, 0);
  // edge ≈ 11 m of a 12 m reach: half-angle ≈ 12.5°
  const wide = dummy(w2, 10 + Math.sin(15 * DEG) * 11.5, 5 + Math.cos(15 * DEG) * 11.5);
  assert.ok(w2.tryUseAbility(q, bolt.id, { yaw: 0 }));
  assert.equal(q.yaw, 0, 'outside the narrowed cone: no snap');
  assert.equal(q.targetId, null);
  run(w2, 0.1);
  wide.pos.x = 10 + Math.sin(8 * DEG) * 11.5;
  wide.pos.z = 5 + Math.cos(8 * DEG) * 11.5;
  assert.ok(w2.tryUseAbility(q, bolt.id, { yaw: 0 }));
  assert.equal(q.targetId, wide.id);
});

test('enemy targeting prefers the aim cone, reports range/noTarget; ally targeting smart-picks', () => {
  const { world, events } = arena(40, 40);
  const jab = ability('t.jab', { targeting: 'enemy', range: 5, effects: [{ type: 'damage', shape: { kind: 'target' }, amount: { base: 10 } }] });
  const mend = ability('t.mend', { targeting: 'ally', range: 20, effects: [{ type: 'heal', shape: { kind: 'target' }, amount: { base: 100 } }] });
  const p = member(world, 'healer', [jab, mend], 10, 10, false, 0);
  assert.equal(world.canUse(p, jab.id), 'noTarget');
  const behind = dummy(world, 10, 7);
  const ahead = dummy(world, 10.5, 14);
  p.intent.aimYaw = 0;
  assert.ok(world.tryUseAbility(p, jab.id));
  assert.equal(ofType(events, 'damage')[0].targetId, ahead.id, 'cone target beats the nearer one behind');
  const far = dummy(world, 30, 30);
  world.kill(behind);
  world.kill(ahead);
  p.intent.targetId = far.id;
  assert.equal(world.canUse(p, jab.id), 'range');

  const hurt = member(world, 'dps', [], 14, 10);
  hurt.hp = 300;
  p.hp = p.stats.maxHp * 0.9;
  p.intent.targetId = null;
  assert.ok(world.tryUseAbility(p, mend.id));
  assert.equal(hurt.hp, 400);
});

test('ground targeting clamps the aim point to range and to a walkable spot', () => {
  const { world, events } = arena(20, 20);
  const slam = ability('t.ground', { targeting: 'ground', range: 6, effects: [] });
  const p = member(world, 'dps', [slam], 10, 5);
  assert.ok(world.tryUseAbility(p, slam.id, { point: { x: 10, z: 40 } }));
  const aim = ofType(events, 'abilityRelease')[0].aimPoint;
  assert.ok(Math.abs(aim.x - 10) < 1e-6 && Math.abs(aim.z - 11) < 1e-6, 'clamped to 6 m');
  assert.ok(world.tryUseAbility(p, slam.id, { point: { x: 10, z: 0.2 } }));
  const wall = ofType(events, 'abilityRelease')[1].aimPoint;
  assert.ok(world.isWalkable(wall) && wall.z >= 1, 'pulled out of the border wall');
});

test('hostile wind-ups show an honest auto telegraph and tracking locks 0.2 s before release', () => {
  const { world, events } = arena(40, 40);
  ability('e.t.cleave', {
    castTime: 1, recovery: 0.5, range: 4, tracking: true, targeting: 'enemy',
    effects: [{ type: 'damage', shape: { kind: 'cone', range: 4, arcDeg: 60 }, amount: { base: 100 }, canCrit: false }],
  });
  registerEnemies([{
    id: 'mob.t.cleaver', name: 'Cleaver', tier: 'normal', stats: { maxHp: 500, power: 10, crit: 0 }, radius: 0.5,
    abilities: ['e.t.cleave'], brain: 'none', forces: 2, aggroRadius: 10,
    visual: { archetype: 'humanoid', primary: 0, secondary: 0 },
  }]);
  const h = world.spawnEnemy('mob.t.cleaver', { x: 10, z: 10 });
  const p = member(world, 'tank', [], 10, 13);
  h.intent.targetId = p.id;
  assert.ok(world.tryUseAbility(h, 'e.t.cleave'));
  const start = ofType(events, 'abilityStart')[0];
  assert.equal(start.telegraph?.kind, 'cone');
  assert.equal(start.telegraph?.range, 4);
  assert.equal(start.interruptible, false);
  // circle to the side while it tracks
  run(world, 0.4);
  world.teleport(p, { x: 13, z: 10 });
  run(world, 0.2);
  assert.ok(Math.abs((h.action?.telegraph?.yaw ?? 0) - Math.PI / 2) < 0.05, 'telegraph followed the target');
  run(world, 0.25);
  // inside the lock window: step out of the locked cone
  world.teleport(p, { x: 10, z: 13 });
  run(world, 0.3);
  assert.equal(ofType(events, 'abilityRelease').length, 1);
  assert.equal(ofType(events, 'damage').length, 0, 'dodged by leaving the locked telegraph');
});

test('channels tick channelEffects every interval, then recover', () => {
  const { world, events } = arena();
  const beam = ability('t.beam', {
    channel: { duration: 2, interval: 0.5 }, recovery: 0.3,
    effects: [], channelEffects: [{ type: 'damage', shape: { kind: 'circle', radius: 5 }, amount: { base: 10 }, canCrit: false }],
  });
  const p = member(world, 'dps', [beam], 10, 10);
  dummy(world, 12, 10);
  world.tryUseAbility(p, beam.id);
  assert.equal(p.action?.phase, 'channel');
  run(world, 2.05);
  assert.equal(ofType(events, 'damage').length, 4);
  assert.equal(p.action?.phase, 'recovery');
  run(world, 0.3);
  assert.equal(p.action, null);
});
