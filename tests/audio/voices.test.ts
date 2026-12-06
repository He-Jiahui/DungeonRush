import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRI } from '../../src/audio/recipe';
import { VoiceGate } from '../../src/audio/voices';

test('retrigger gap blocks the same key inside the gap only', () => {
  const g = new VoiceGate();
  assert.ok(g.admit('hit', 0.062, PRI.NORMAL, 1.0, 0.1));
  assert.equal(g.admit('hit', 0.062, PRI.NORMAL, 1.03, 0.1), false);
  assert.ok(g.admit('other', 0.062, PRI.NORMAL, 1.03, 0.1));
  assert.ok(g.admit('hit', 0.062, PRI.NORMAL, 1.07, 0.1));
});

test('voice budget drops low priority first, keeps critical', () => {
  const g = new VoiceGate({ maxVoices: 10, lowShare: 0.5, normalShare: 0.8, burstWindow: 0.12, burstLimit: 100 });
  for (let i = 0; i < 5; i++) assert.ok(g.admit('n' + i, 0.06, PRI.NORMAL, 1, 1));
  assert.equal(g.check('low', 0.06, PRI.LOW, 1), 'budget');
  assert.equal(g.check('normal', 0.06, PRI.NORMAL, 1), 'ok');
  for (let i = 5; i < 8; i++) assert.ok(g.admit('n' + i, 0.06, PRI.NORMAL, 1, 1));
  assert.equal(g.check('normal', 0.06, PRI.NORMAL, 1), 'budget');
  assert.equal(g.check('high', 0.06, PRI.HIGH, 1), 'ok');
  for (let i = 8; i < 10; i++) assert.ok(g.admit('h' + i, 0.06, PRI.HIGH, 1, 1));
  assert.equal(g.check('high', 0.06, PRI.HIGH, 1), 'budget');
  assert.equal(g.check('sting', 0.06, PRI.CRITICAL, 1), 'ok');
  // voices expire
  assert.equal(g.live(2.5), 0);
  assert.equal(g.check('low', 0.06, PRI.LOW, 2.5), 'ok');
});

test('burst limiter drops normal sounds after many starts in a short window', () => {
  const g = new VoiceGate({ maxVoices: 100, lowShare: 1, normalShare: 1, burstWindow: 0.12, burstLimit: 9 });
  for (let i = 0; i < 9; i++) assert.ok(g.admit('k' + i, 0.06, PRI.NORMAL, 5 + i * 0.005, 0.05));
  assert.equal(g.check('late', 0.06, PRI.NORMAL, 5.05), 'burst');
  assert.equal(g.check('late', 0.06, PRI.HIGH, 5.05), 'ok');
  assert.equal(g.check('late', 0.06, PRI.NORMAL, 5.3), 'ok');
});

test('a 30-enemy fight tick stays inside the budget', () => {
  const g = new VoiceGate();
  let admitted = 0;
  for (let tick = 0; tick < 60; tick++) {
    const now = tick / 60;
    for (let e = 0; e < 30; e++) if (g.admit('hit.k' + (e % 8), 0.062, e % 3 === 0 ? PRI.LOW : PRI.NORMAL, now, 0.2)) admitted++;
    assert.ok(g.live(now) <= g.cfg.maxVoices);
  }
  assert.ok(admitted > 0 && admitted < 60 * 30 / 4);
});
