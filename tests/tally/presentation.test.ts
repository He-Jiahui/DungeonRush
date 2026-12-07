import assert from 'node:assert/strict';
import test from 'node:test';
import { defaultMode, rate, RankOrder, cycleMode, cycleView } from '../../src/ui/tally/model';

test('role defaults, Solo view cycling and rates follow fight time', () => {
  assert.deepEqual(
    ['tank', 'healer', 'dps'].map((r) => defaultMode(r as 'tank' | 'healer' | 'dps')),
    ['taken', 'healing', 'damage'],
  );
  assert.equal(cycleView('mine', true), 'hidden');
  assert.equal(cycleView('hidden', true), 'mine');
  assert.equal(cycleView('party', false), 'mine');
  assert.equal(rate('damage', 20, 0.99), null);
  assert.equal(rate('healing', 20, 2), 10);
  assert.equal(rate('interrupts', 20, 2), null);
  assert.equal(cycleMode('damage', -1, true), 'cleanses');
  assert.equal(cycleMode('damage', -1, false), 'deaths');
});

test('a short-lived lead cannot reorder the live dock', () => {
  const order = new RankOrder();
  assert.deepEqual(order.update([1, 2], 0), [1, 2]);
  assert.deepEqual(order.update([2, 1], 0.25), [1, 2]);
  assert.deepEqual(order.update([1, 2], 0.75), [1, 2]);
  assert.deepEqual(order.update([2, 1], 1), [1, 2]);
  assert.deepEqual(order.update([2, 1], 1.75), [1, 2]);
  assert.deepEqual(order.update([2, 1], 2), [2, 1]);
});
