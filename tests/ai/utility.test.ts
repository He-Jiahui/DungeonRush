import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consideration, Curves, Hysteresis, UtilityAction, UtilitySelector } from '../../src/ai/utility';

test('curves clamp to 0..1 and treat NaN as 0', () => {
  for (const f of [Curves.linear, Curves.quadratic, Curves.inverseQuadratic, Curves.smoothstep, (t: number) => Curves.sigmoid(t)]) {
    for (const x of [-5, 0, 0.3, 1, 7, Number.NaN]) {
      const y = f(x);
      assert.ok(y >= 0 && y <= 1, 'in range for ' + x);
    }
    assert.equal(f(Number.NaN) <= f(0) + 1e-9, true);
  }
  assert.equal(Curves.inverseLerp(5, 10, 0), 0.5);
  assert.equal(Curves.inverseLerp(Number.POSITIVE_INFINITY, 0, 1), 0);
});

test('compensation keeps a veto and lifts multi-factor products', () => {
  assert.equal(Curves.compensate(0, 5), 0);
  const raw = 0.8 ** 5;
  assert.ok(Curves.compensate(raw, 5) > raw);
  assert.equal(Curves.compensate(0.7, 1), 0.7);
});

interface Ctx {
  a: number;
  b: number;
}

test('selector returns null when every action is vetoed', () => {
  const sel = new UtilitySelector<Ctx>([new UtilityAction('a', [consideration('x', (c: Ctx) => c.a)])]);
  assert.equal(sel.select({ a: 0, b: 0 }, 0), null);
});

test('hysteresis: near-ties do not flip-flop, clear wins do', () => {
  const A = new UtilityAction<Ctx>('A', [consideration('a', (c) => c.a)]);
  const B = new UtilityAction<Ctx>('B', [consideration('b', (c) => c.b)]);
  const sel = new UtilitySelector<Ctx>([A, B], { inertia: 0.1, minCommit: 0.5, overrideMargin: 0.25 });
  assert.equal(sel.select({ a: 0.6, b: 0.5 }, 0), A);
  // oscillating scores around a tie: committed choice holds
  let flips = 0;
  let last = A;
  for (let i = 1; i <= 40; i++) {
    const wobble = i % 2 === 0 ? 0.05 : -0.05;
    const pick = sel.select({ a: 0.55, b: 0.55 + wobble }, i * 0.1);
    if (pick !== last) flips++;
    last = pick ?? last;
  }
  assert.equal(flips, 0);
  // a decisive change wins even inside the commit window
  assert.equal(sel.select({ a: 0.2, b: 0.9 }, 4.05), B);
  // a vetoed current action is dropped at once
  assert.equal(sel.select({ a: 0.9, b: 0 }, 4.1), A);
});

test('two-threshold latch', () => {
  const h = new Hysteresis(0.25, 0.08);
  assert.equal(h.update(0.2), false);
  assert.equal(h.update(0.3), true);
  assert.equal(h.update(0.15), true, 'stays on between thresholds');
  assert.equal(h.update(0.05), false);
  assert.equal(h.update(Number.NaN), false);
});
