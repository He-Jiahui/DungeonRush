import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { arena, member, dummy, status, resetContent, ofType, run } from './helpers';
import { en } from '../../src/i18n/locales/en';
import { bossBreakVisible } from '../../src/ui/hud/frames';
beforeEach(resetContent);
test('two appliers extend one Bared timer; damage and ticks read the live flag', () => {
  const { world, events } = arena(),
    a = member(world, 'tank', [], 10, 10),
    b = member(world, 'dps', [], 11, 10),
    t = dummy(world, 10, 12);
  t.tier = 'boss';
  status({ id: 'st.t.periodic', dot: { interval: 1, amount: { base: 10 } } });
  world.applyStatus(t, 'st.t.periodic', { srcId: b.id });
  const first = world.applyStatus(t, 'st.bared', { srcId: a.id, duration: 2 })!;
  run(world, 0.5);
  const previous = { ...first };
  world.applyStatus(t, 'st.bared', { srcId: b.id, duration: 1 });
  assert.deepEqual(first, previous);
  world.applyStatus(t, 'st.bared', { srcId: b.id, duration: 3 });
  assert.deepEqual([first.timeLeft, first.duration, first.srcId, first.stacks], [3, 3, b.id, 1]);
  for (const src of [a, b]) assert.equal(world.dealDamage(src.id, t, 100, { canCrit: false }), 120);
  run(world, 0.5);
  assert.equal(ofType(events, 'damage').at(-1)?.amount, 12);
  run(world, 2.6);
  assert.equal(t.bared, false);
  assert.equal(world.dealDamage(a.id, t, 100, { canCrit: false }), 100);
});
test('boss chip spans the stagger and its Bared tail', () => {
  const { world } = arena(),
    t = dummy(world, 10, 12);
  t.tier = 'boss';
  world.applyStatus(t, 'st.staggered', { duration: 2.5 });
  assert.equal(world.getStatus(t, 'st.bared')?.duration, 4);
  assert.equal(t.stats.damageTakenMult, 1);
  assert.equal(en['hud.brokenDamage'], 'Broken · Bared');
  run(world, 2.6);
  assert.equal(t.stunned, false);
  assert.ok(bossBreakVisible(t, world.time));
  run(world, 1.5);
  assert.equal(bossBreakVisible(t, world.time), false);
});
