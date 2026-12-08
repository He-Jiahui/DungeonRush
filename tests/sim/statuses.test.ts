import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ability, arena, dummy, member, ofType, resetContent, run, status } from './helpers';

beforeEach(resetContent);

test('refresh resets duration and adds stacks up to max; mods apply per stack; hp is kept absolute and clamped', () => {
  const { world, events } = arena();
  status({ id: 'st.t.frail', kind: 'debuff', duration: 4, maxStacks: 3, mods: [{ stat: 'maxHp', mul: 0.8 }] });
  const p = member(world, 'dps', [], 10, 10);
  world.applyStatus(p, 'st.t.frail', { stacks: 2 });
  assert.equal(p.statuses[0].stacks, 2);
  assert.ok(Math.abs(p.stats.maxHp - 1050 * 0.64) < 1e-9);
  assert.ok(Math.abs(p.hp - 1050 * 0.64) < 1e-9, 'hp clamped to the new max');
  run(world, 3);
  world.applyStatus(p, 'st.t.frail', { stacks: 2 });
  assert.equal(p.statuses[0].stacks, 3, 'capped at maxStacks');
  assert.equal(p.statuses[0].timeLeft, 4, 'refreshed');
  run(world, 3.9);
  assert.ok(world.hasStatus(p, 'st.t.frail'));
  run(world, 0.2);
  assert.equal(world.hasStatus(p, 'st.t.frail'), false);
  assert.equal(p.stats.maxHp, 1050);
  assert.ok(p.hp < 700, 'expiry does not heal');
  assert.equal(ofType(events, 'statusApplied').at(-1)?.stacks, 3);
});

test('hots snapshot the applier healPower; onExpire runs with the applier as caster', () => {
  const { world, events } = arena();
  status({
    id: 'st.t.bloom', kind: 'buff', duration: 2, hot: { interval: 0.5, amount: { power: 0.2 } },
    onExpire: [{ type: 'heal', shape: { kind: 'target' }, amount: { base: 50 } }],
  });
  const h = member(world, 'healer', [], 10, 10);
  h.stats.healPower = 2;
  h.stats.crit = 0;
  const t = member(world, 'tank', [], 12, 10);
  t.hp = 500;
  world.applyStatus(t, 'st.t.bloom', { srcId: h.id });
  h.stats.healPower = 1;
  run(world, 2.05);
  const heals = ofType(events, 'heal');
  assert.deepEqual(heals.filter((e) => e.hot).map((e) => e.amount), [40, 40, 40, 40]);
  assert.equal(heals.filter((e) => !e.hot).length, 1, 'onExpire heal');
  assert.equal(heals.at(-1)?.srcId, h.id);
  assert.equal(t.hp, 500 + 160 + 50);
});

test('invulnerable targets reject hostile debuffs but accept allied buffs; flags derive from statuses', () => {
  const { world } = arena();
  status({ id: 'st.t.aegis', kind: 'buff', duration: 3, invulnerable: true });
  status({ id: 'st.t.root', kind: 'debuff', duration: 3, root: true, dispellable: true });
  status({ id: 'st.t.haste', kind: 'buff', duration: 6, slow: 0.5 });
  const p = member(world, 'dps', [], 10, 10);
  const d = dummy(world, 15, 10);
  world.applyStatus(p, 'st.t.aegis');
  assert.ok(p.invulnerable);
  assert.equal(world.applyStatus(p, 'st.t.root', { srcId: d.id }), null);
  assert.ok(world.applyStatus(p, 'st.t.haste', { srcId: p.id }));
  assert.equal(world.dealDamage(d.id, p, 500), 0);
  world.removeStatus(p, 'st.t.aegis');
  const cast = ability('t.net', { castTime: 1.6, interruptible: true, targeting: 'enemy', range: 10, effects: [{type:'status',status:'st.t.root'}] });
  d.abilities.push({def:cast,cooldownLeft:0,charges:1,lockout:0});
  assert.ok(world.tryUseAbility(d,cast.id,{targetId:p.id}));
  run(world,1.7);
  assert.ok(p.rooted);
  p.intent.move = { x: 1, z: 0 };
  run(world, 0.5);
  assert.ok(Math.abs(p.pos.x - 10) < 1e-9, 'rooted');
  world.removeStatus(p, 'st.t.root');
  const x0 = p.pos.x;
  run(world, 1);
  assert.ok(p.pos.x - x0 < 3.2 && p.pos.x - x0 > 2.5, 'slowed to half of 6 m/s');
});

test('several shields absorb soonest-expiring first and expire independently', () => {
  const { world } = arena();
  const p = member(world, 'tank', [], 10, 10);
  world.addShield(p, 100, 5);
  world.addShield(p, 40, 1);
  assert.equal(p.shield, 140);
  world.dealDamage(null, p, 50, { ignoreArmor: true });
  assert.equal(p.shield, 90);
  run(world, 1.1);
  assert.equal(p.shield, 90, 'the short shield was already consumed');
  run(world, 4);
  assert.equal(p.shield, 0);
  assert.equal(p.hp, 1700);
});

test('unknown ids fail loudly', () => {
  const { world } = arena();
  const p = member(world, 'dps', [], 10, 10);
  assert.throws(() => world.applyStatus(p, 'st.nope'), /unknown status id: st\.nope/);
  assert.throws(() => world.tryUseAbility(p, 'x.nope'), /unknown ability id: x\.nope/);
  assert.throws(() => world.spawnEnemy('mob.nope', { x: 5, z: 5 }), /unknown enemy id/);
  ability('t.registered');
  assert.equal(world.canUse(p, 't.registered'), 'unknown', 'registered but not on this entity');
});
