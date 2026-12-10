import { test } from 'node:test';
import assert from 'node:assert/strict';
import {setLocale} from '../../src/i18n';
import {
  fmtClock, fmtCompact, fmtCooldown, fmtInt, fmtStatDelta, fmtStatMod, fmtStatValue, fmtTalentMod, forcesPercent, hex, nextRunDepth,
  readTimer, rgbTriplet, useFailText,
} from '../../src/ui/format';

test('clock and cooldown formatting', () => {
  assert.equal(fmtClock(0), '0:00');
  assert.equal(fmtClock(510), '8:30');
  assert.equal(fmtClock(-75.9), '1:15');
  assert.equal(fmtClock(NaN), '0:00');
  assert.equal(fmtCooldown(12.01), '13');
  assert.equal(fmtCooldown(3), '3');
  assert.equal(fmtCooldown(2.94), '2.9');
  assert.equal(fmtCooldown(-1), '0.0');
});

test('numbers and colours', () => {
  assert.equal(fmtInt(1234567.4), '1,234,567');
  assert.equal(fmtInt(-1500), '-1,500');
  assert.equal(fmtCompact(4000), '4,000');
  assert.equal(fmtCompact(12400), '12.4k');
  assert.equal(fmtCompact(142000), '142k');
  assert.equal(fmtCompact(2_500_000), '2.5M');
  assert.equal(hex(0xff9a3c), '#ff9a3c');
  assert.equal(hex(-5), '#000000');
  assert.equal(rgbTriplet(0x102030), '16, 32, 48');
  assert.equal(forcesPercent(64), 64);
  assert.equal(forcesPercent(140), 100);
  assert.equal(forcesPercent(NaN), 0);
});

test('timer tiers follow the Seal thresholds (+3 at >= 40% left, +2 at >= 20%, +1 in time)', () => {
  const limit = 500;
  assert.deepEqual(readTimer(limit, 0, 0), { remaining: 500, upgrade: 3, untilDrop: 300, frac: 1 });
  assert.equal(readTimer(limit, 300, 0).upgrade, 3);
  assert.equal(readTimer(limit, 300.5, 0).upgrade, 2);
  assert.equal(readTimer(limit, 390, 10).upgrade, 2);
  assert.equal(readTimer(limit, 390, 11).upgrade, 1);
  const late = readTimer(limit, 480, 0);
  assert.equal(late.upgrade, 1);
  assert.equal(late.untilDrop, 20);
  const over = readTimer(limit, 520, 0);
  assert.equal(over.upgrade, 0);
  assert.equal(over.remaining, -20);
  assert.equal(over.frac, 0);
  assert.equal(readTimer(NaN, NaN, NaN).upgrade, 3);
});

test('stat lines', () => {
  setLocale('en');
  assert.equal(fmtStatMod({ stat: 'maxHp', add: 40 }), '+40 Vitality');
  assert.equal(fmtStatMod({ stat: 'haste', add: 0.03 }), '+3% Haste');
  assert.equal(fmtStatMod({ stat: 'power', mul: 1.08 }), '+8% Power [×]');
  assert.equal(fmtStatMod({ stat: 'damageTakenMult', mul: 0.9 }), '\u221210% Damage taken');
  assert.equal(fmtStatValue('armor', 0.3), '30%');
  assert.equal(fmtStatValue('moveSpeed', 6), '6.0 m/s');
  assert.equal(fmtStatValue('threatMult', 4), '\u00D74.0');
  assert.equal(fmtStatDelta('maxHp', 1000, 1359), '+359');
  assert.equal(fmtStatDelta('crit', 0.06, 0.05), '\u22121%');
  assert.equal(fmtStatDelta('power', 105, 105.2), '');
});

test('talent modifiers and failure text', () => {
  setLocale('en');
  const name = (id: string) => (id === 'dps.rend' ? 'Shadow Rend' : id);
  assert.equal(fmtTalentMod({ kind: 'ability', abilityId: 'dps.rend', field: 'cooldown', add: -1 }, name), 'Shadow Rend cooldown \u22121 s');
  assert.equal(fmtTalentMod({ kind: 'ability', abilityId: 'dps.rend', field: 'damage', mul: 1.1 }, name), 'Shadow Rend damage +10% [×]');
  assert.equal(fmtTalentMod({ kind: 'stat', mod: { stat: 'crit', add: 0.02 } }, name), '+2% Critical chance');
  assert.equal(useFailText('cost', 'Focus'), 'Not enough Focus');
  assert.equal(useFailText('busy', 'Focus'), '');
});

test('run-again depth', () => {
  assert.equal(nextRunDepth({ depth: 3, upgrade: 3 }, 8), 6);
  assert.equal(nextRunDepth({ depth: 7, upgrade: 2 }, 8), 8);
  assert.equal(nextRunDepth({ depth: 4, upgrade: 0 }, 2), 2);
  assert.equal(nextRunDepth({ depth: 1, upgrade: 0 }, 0), 1);
});
