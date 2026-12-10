/**
 * Depth / solo scaling, the death limit, the adaptive director's bounds and direction, and result math.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING } from '../../src/core/tuning';
import { AdaptiveDirector, SOLO_WAVE_SCALE, baseScaling, bossHpMult, deathLimitFor } from '../../src/run/scaling';
import { scoreFor, upgradeFor } from '../../src/run/result';
import { timeLimitFor } from '../../src/run';

test('depth and party-mode multipliers follow TUNING.run', () => {
  const d1 = baseScaling(1, 'party');
  assert.deepEqual(d1, { hpMult: TUNING.run.partyHpMult, dmgMult: 1, partyScale: 1 });
  const d5 = baseScaling(5, 'party');
  assert.ok(Math.abs(d5.hpMult - 1.105 * d1.hpMult * TUNING.run.hpPerDepth ** 4) < 1e-9);
  assert.ok(Math.abs(d5.dmgMult - 1.255 * TUNING.run.dmgPerDepth ** 4) < 1e-9);
  const solo = baseScaling(1, 'solo');
  assert.equal(solo.hpMult, TUNING.run.soloHpMult);
  assert.equal(solo.dmgMult, TUNING.run.soloDmgMult);
  assert.equal(solo.partyScale, SOLO_WAVE_SCALE);
  assert.ok(SOLO_WAVE_SCALE < 1, 'solo waves are smaller');
  for (const bad of [0, -3, NaN, Infinity]) {
    const s = baseScaling(bad, 'party');
    assert.ok(Number.isFinite(s.hpMult) && Number.isFinite(s.dmgMult));
  }
});

test('death budgets use fixed seats; Solo multipliers stay relative to authored values', () => {
  for (let depth = 1; depth <= 50; depth++) {
    assert.equal(deathLimitFor(depth, 'party'), depth < 5 ? 13 : depth < 10 ? 10 : 8);
    assert.equal(deathLimitFor(depth, 'solo'), depth < 5 ? 8 : depth < 10 ? 6 : 5);
    const extra = Math.max(0, Math.min(10, depth-2));
    const hp = (1+.035*extra)*(1.2**Math.min(9,depth-1)*(1+.055*Math.max(0,depth-10)));
    const damage = (1+.085*extra)*(1.13**Math.min(9,depth-1)*(1+.028*Math.max(0,depth-10)));
    assert.deepEqual(baseScaling(depth,'solo'),{hpMult:hp*.95,dmgMult:damage*.7,partyScale:.6});
    assert.equal(bossHpMult(depth,'solo'),hp*.58);
    assert.equal(bossHpMult(depth,'party'),hp*TUNING.run.partyBossHpMult);
  }
});

test('only the recent death term is normalized in Party', () => {
  for (const mode of ['party', 'solo'] as const) {
    const director = new AdaptiveDirector(mode);
    director.update(1,0,0.9);
    director.recordClear(60,30);
    const healthy = director.score();
    assert.ok(Math.abs(healthy - (0.55 + 0.35 * 0.5)) < 1e-9);
    director.recordDeath(0);
    assert.ok(Math.abs(healthy - director.score() - (mode === 'party' ? 0.18 : 0.3)) < 1e-9);
    director.update(1,91,null);
    assert.equal(director.score(),healthy);
  }
});

test('time limit is the par time at every depth', () => {
  assert.equal(timeLimitFor('dg.emberfall', 1), timeLimitFor('dg.emberfall', 12));
  assert.equal(timeLimitFor('dg.reliquary', 3), 540);
});

test('adaptive value climbs for a cruising party and falls for a struggling one, never leaving ±range', () => {
  const range = TUNING.run.adaptiveRange;
  const good = new AdaptiveDirector('party');
  let t = 0;
  for (let i = 0; i < 6000; i++) {
    t += 1 / 60;
    if (i % 600 === 0) good.recordClear(60, 30);
    good.update(1 / 60, t, 1);
    assert.ok(good.value <= range + 1e-12 && good.value >= -range - 1e-12);
  }
  assert.ok(good.value > range * 0.7, 'cruising → near +range (' + good.value + ')');

  const bad = new AdaptiveDirector('party');
  t = 0;
  for (let i = 0; i < 6000; i++) {
    t += 1 / 60;
    if (i % 900 === 0) bad.recordDeath(t);
    if (i % 600 === 0) bad.recordClear(60, 150);
    bad.update(1 / 60, t, 0.2);
    assert.ok(bad.value <= range + 1e-12 && bad.value >= -range - 1e-12);
  }
  assert.ok(bad.value < -range * 0.7, 'struggling → near −range (' + bad.value + ')');
});

test('adaptive value drifts slowly (no jumps) and is deterministic', () => {
  const run = (): number[] => {
    const a = new AdaptiveDirector('party');
    const out: number[] = [];
    let prev = 0;
    for (let i = 0; i < 1200; i++) {
      a.update(1 / 60, i / 60, i < 600 ? 1 : 0.1);
      if (i === 300) a.recordDeath(i / 60);
      assert.ok(Math.abs(a.value - prev) <= 0.02 / 60 + 1e-12);
      prev = a.value;
      out.push(a.value);
    }
    return out;
  };
  assert.deepEqual(run(), run());
});

test('seal upgrade by share of the clock left; score rewards speed and punishes deaths', () => {
  assert.equal(upgradeFor(500, 250), 3);
  assert.equal(upgradeFor(500, 300), 3);
  assert.equal(upgradeFor(500, 350), 2);
  assert.equal(upgradeFor(500, 400), 2);
  assert.equal(upgradeFor(500, 499), 1);
  assert.equal(upgradeFor(500, 500), 1);
  assert.equal(upgradeFor(500, 501), 0);
  const fast = scoreFor(3, 1, 500, 300, 0, true, 1);
  const slow = scoreFor(3, 1, 500, 480, 0, true, 1);
  const deaths = scoreFor(3, 1, 500, 300, 5, true, 1);
  const over = scoreFor(3, 1, 500, 700, 0, true, 1);
  const failed = scoreFor(3, 1, 500, 300, 9, false, 0.5);
  assert.ok(fast > slow && slow > over && over > 0);
  assert.ok(deaths < fast);
  assert.ok(failed < over);
  assert.ok(scoreFor(10, 3, 500, 300, 0, true, 1) > fast, 'deeper seals score more');
});
