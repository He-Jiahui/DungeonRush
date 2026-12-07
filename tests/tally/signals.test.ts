import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { TallySignal } from '../../src/core/types';
import { arena, dummy, member, resetContent, run, status } from '../sim/helpers';

function setup() {
  resetContent();
  const { world, events } = arena();
  const p = member(world, 'healer', [], 0, 0),
    h = dummy(world, 0, 1);
  const signals: TallySignal[] = [];
  const off = world.onTally((s) => signals.push(s));
  return { world, events, p, h, signals, off };
}

test('tally reports shielding by giver and ability, partial and full overheal, independently of sim events', () => {
  const { world, p, h, signals, events, off } = setup();
  world.addShield(p, 6, 2, p.id, 'shield.one');
  world.addShield(p, 9, 3, p.id, 'shield.two');
  world.dealDamage(h.id, p, 25, { raw: true, ignoreArmor: true, abilityId: 'strike' });
  const hit = signals.find((s) => s.type === 'damage');
  assert.ok(hit?.type === 'damage');
  assert.equal(hit.dealt, 10);
  assert.equal(hit.absorbed, 15);
  assert.equal(hit.abilityId, 'strike');
  assert.deepEqual(
    hit.absorbs?.map((s) => [s.srcId, s.abilityId, s.amount]),
    [
      [p.id, 'shield.one', 6],
      [p.id, 'shield.two', 9],
    ],
  );
  world.heal(p.id, p, 20, { abilityId: 'mend' });
  world.heal(p.id, p, 7, { abilityId: 'mend' });
  assert.deepEqual(
    signals.flatMap((s) => (s.type === 'heal' ? [[s.healed, s.overheal]] : [])),
    [
      [10, 10],
      [0, 7],
    ],
  );
  assert.equal(events.filter((e) => e.type === 'heal').length, 1);
  const count = signals.length;
  off();
  world.heal(p.id, p, 7);
  assert.equal(signals.length, count);
});

test('periodic ticks retain status identity and a cleanse credits each removed debuff', () => {
  const { world, p, h, signals } = setup();
  status({ id: 'st.fixture.dot', dispellable: true, dot: { interval: 0.25, amount: { base: 12 } } });
  status({ id: 'st.fixture.hot', kind: 'buff', hot: { interval: 0.25, amount: { base: 4 } } });
  status({ id: 'st.fixture.second', dispellable: true });
  world.applyStatus(p, 'st.fixture.dot', { srcId: h.id });
  world.applyStatus(p, 'st.fixture.hot', { srcId: p.id });
  world.applyStatus(p, 'st.fixture.second', { srcId: h.id });
  run(world, 0.3);
  assert.ok(signals.some((s) => s.type === 'damage' && s.statusId === 'st.fixture.dot'));
  assert.ok(signals.some((s) => s.type === 'heal' && s.statusId === 'st.fixture.hot'));
  world.applyEffects(p, [{ type: 'cleanse', shape: { kind: 'circle', radius: 4 }, count: 5 }]);
  assert.deepEqual(
    signals.flatMap((s) => (s.type === 'cleanse' ? [[s.byId, s.targetId, s.statusId]] : [])),
    [
      [p.id, p.id, 'st.fixture.second'],
      [p.id, p.id, 'st.fixture.dot'],
    ],
  );
});

test('no subscriber short circuits the channel, including full overheal', () => {
  const { world, p, h, off } = setup();
  off();
  const concrete = world as import('../../src/sim/world').World;
  assert.equal(concrete.tracksTally, false);
  concrete.emitTally = () => assert.fail('an unsubscribed world emitted a signal');
  world.addShield(p, 3, 2, p.id, 'a.test');
  world.dealDamage(h.id, p, 20);
  world.heal(p.id, p, 200);
  world.heal(p.id, p, 200);
});
