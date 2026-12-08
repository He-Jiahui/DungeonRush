import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aptitude,
  LEGACY_HIT_SHARE,
  resolveHit,
  steadyCrit,
  collectZones,
  type HitInput,
} from '../../src/core/damage';
const base: HitInput = {
  strike: 150,
  gatherBase: 0,
  gather: [0.1, 0.15],
  compoundBase: 1,
  compound: [0.1, 0.15],
  crit: false,
  bared: false,
  armor: 0.15,
  taken: 1,
  shield: 0,
};
const v = (fields: Partial<HitInput> = {}) => resolveHit({ ...base, ...fields });
const plain = { gather: [], compound: [] };
test('V1–2: trained weapon and aptitude', () => {
  assert.equal(100 * LEGACY_HIT_SHARE * aptitude(300, 300), 100);
  assert.equal(aptitude(495, 330), 2.5);
  assert.equal(aptitude(999, 0), 1);
  assert.equal(aptitude(-20, 300), 1);
});
test('V3–5: full product, critical, Bared and critical Gather', () => {
  assert.equal(v().zones.gather, 1.25);
  assert.equal(v().zones.compound, 1.1 * 1.15);
  assert.equal(v().hp, 202);
  assert.equal(v({ crit: true, bared: true }).hp, 363);
  assert.equal(v({ crit: true, bared: true, gatherBase: 0.3 }).hp, 450);
});
test('V6–7: shield holds and shield breaks', () => {
  for (const [strike, absorbed, hp] of [
    [400, 150, 200],
    [120, 120, 0],
  ]) {
    const r = v({ ...plain, strike, armor: 0.2, shield: 150 });
    assert.deepEqual([r.absorbed, r.hp], [absorbed, hp]);
  }
});
test('V8: fixed tick snapshot and live Bared', () => {
  const steady = steadyCrit(0.3, 0.4);
  assert.equal(steady, 1.27);
  const strike = 6 * steady * 1.2;
  assert.equal(v({ ...plain, strike }).hp, 8);
  assert.equal(v({ ...plain, strike, bared: true }).hp, 9);
});
test('V9: keep largest Compound per source', () => {
  const m = { zone: 'compound', source: 'a', value: 0.2 } as const;
  assert.deepEqual(collectZones([m, m, { ...m, value: 0.1 }]), { gather: [], compound: [0.2] });
});
test('V10–12: Gather and connected-hit floors; noncritical zone', () => {
  assert.equal(v({ gather: [-0.6, -0.5] }).zones.gather, 0.1);
  assert.equal(v({ ...plain, strike: 0.3 }).hp, 1);
  assert.equal(v().zones.critical, 1);
  assert.equal(v({ compound: [-3] }).zones.compound, 0);
});
test('V13: armor before taken at the half boundary', () => {
  const r = v({ ...plain, strike: 90, compoundBase: 1.15, armor: 0.2, taken: 1.25 });
  assert.equal(r.preGuard, 103.49999999999999);
  assert.equal(r.hp, 104);
});
test('V14: a sliver of shield cannot swallow the connecting hit', () => {
  const r = v({ ...plain, strike: 1, armor: 0, taken: 0.5, shield: 0.3 });
  assert.deepEqual([r.absorbed, r.hp], [0.3, 1]);
});
test('nonfinite strike does nothing, nonfinite product falls back to 1', () => {
  for (const strike of [Infinity, NaN]) assert.equal(v({ strike }).hp, 0);
  assert.equal(v({ compoundBase: Infinity }).hp, 1);
});
