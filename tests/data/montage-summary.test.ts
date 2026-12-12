import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import rows from '../../src/data/skill-axes';
import { makeTestAbility } from '../../src/sim/testing';
import { montageFromDef, upgradeAxis } from '../../src/montage/upgrade';
import { validateMontage } from '../../src/montage/validate';
import { summarizeMontage } from '../../src/montage/summary';
import { axisProjection } from '../../src/montage/projection';
import { summaryDigest } from './summaryDigest';

test('all shipped abilities and room casts have the frozen v1 read model after a JSON round trip', () => {
  const expected = JSON.parse(readFileSync(new URL('../fixtures/montage-summary.json', import.meta.url), 'utf8'));
  const differences = [];
  for (const a of rows) {
    assert.equal(a.version,2,a.id);
    const m = JSON.parse(JSON.stringify(a));
    validateMontage(m);
    const def = summarizeMontage(makeTestAbility(a.id), m);
    if (summaryDigest(def) !== expected[a.id]) differences.push(a.id);
  }
  assert.equal(rows.length, Object.keys(expected).length);
  assert.deepEqual(differences, []);
});

test('first-pass summaries respect entry, section rate, skipped sections and bounded links', () => {
  const def = makeTestAbility('branch', { castTime: .6, recovery: .4 });
  const m = montageFromDef(def);
  m.sections[0].rate = 2;
  m.sections.push({ id: 'skipped', name: '尾段', start: 1 });
  m.length = 2;
  m.sections[1].next = 'recovery';
  m.sections[1].loops = 3;
  validateMontage(m);
  assert.equal(summarizeMontage(def, m).castTime, .3);
  assert.equal(summarizeMontage(def, m).recovery, .4);
  m.entry = 'skipped';
  assert.equal(summarizeMontage(def, m).castTime, 1);
});

test('sparse overlays inherit economy without importing a second copy of combat payloads', () => {
  const base = makeTestAbility('template', { cooldown: 13, name: 'Template', targeting: 'enemy', range: 42 });
  const m = upgradeAxis({ version: 1, id: 'clone', windup: .2, recovery: .3, source: null,
    visual: {}, events: [], clips: [] }, base);
  const view = axisProjection(m);
  assert.equal(view.rules?.name, 'Template');
  assert.equal(view.rules?.cooldown, 13);
  assert.equal(view.range, 42);
  assert.equal(view.targeting, 'enemy');
  assert.ok(!('effects' in m.defaults));
});

test('reject broken references, invalid payloads, bad section topology and ambiguous commits', () => {
  const m = montageFromDef(makeTestAbility('validate', { castTime: 1, recovery: 1 }));
  const commit = m.notifies.find(n => n.class === 'Commit')!;
  for (const patch of [{ at: -1 }, { at: 3 }, { class: 'Tracking', duration: 1.01 },
    { class: 'Jump', params: { to: 'missing' } }, { class: 'absent' }, { track: 'absent' },
    { class: 'SetVariable', params: { name: 'absent' } }, { class: 'Effects', payload: [{ key: 'effect', effect: { type: 'Fx' } }] },
    { class: 'Effects', payload: [{ key: 'effect', eventAsset: {kind:'battle', id:'absent'} }] },
    { class: 'Pulse', duration: 1, params: { interval: 0 } }, { key: 'second' }]) {
    assert.throws(() => validateMontage({ ...m, notifies: [commit, { ...commit, key: 'extra', ...patch }] }));
  }
  assert.throws(() => validateMontage({ ...m, sections: m.sections.slice().reverse() }));
  m.sections[1].next = 'windup';
  assert.throws(() => validateMontage(m), /循环/);
  m.sections[1].loops = 2;
  validateMontage(m);
});
