import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NumberBudget, type NumberHit } from '../../src/view/numberBudget';
const base: NumberHit = {
  src: 1,
  target: 2,
  amount: 10,
  style: 'dealt',
  mine: true,
  received: false,
  large: false,
  crit: false,
  area: '1:1:a',
  center: 0,
  x: 0,
  y: 2,
  z: 0,
};
test('Mine hides allies, 250 ms merges include count, ticks have an independent one second window', () => {
  const b = new NumberBudget();
  b.submit({ ...base, mine: false }, 'mine');
  b.flush(0);
  assert.equal(b.entries.length, 0);
  for (const t of [0, 0.1, 0.21]) {
    b.submit(base, 'mine');
    b.flush(t);
  }
  assert.deepEqual([b.entries[0].amount, b.entries[0].n], [30, 3]);
  b.submit(base, 'mine');
  b.flush(0.26);
  assert.equal(b.entries.length, 2);
  b.clear();
  for (const t of [0, 0.85]) {
    b.submit({ ...base, tick: true }, 'mine');
    b.flush(t);
  }
  assert.equal(b.entries[0].amount, 20);
});
test('AOE keeps nearest four and centroid, critical hits win when capped', () => {
  const b = new NumberBudget();
  for (let i = 9; i >= 0; i--) b.submit({ ...base, target: i, center: i, x: i }, 'all');
  b.flush(0);
  assert.deepEqual(
    b.entries.map((h) => h.target),
    [0, 1, 2, 3, -1],
  );
  assert.equal(b.entries[4].x, 6.5);
  assert.equal(b.entries[4].amount, 60);
  b.clear();
  for (let i = 0; i < 20; i++) b.submit({ ...base, area: String(i), target: i, crit: i === 19, large: true }, 'all');
  b.flush(0);
  assert.equal(b.recent, 6);
  assert.equal(b.entries[0].target, 19);
});
