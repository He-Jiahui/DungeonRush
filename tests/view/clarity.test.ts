import test from 'node:test';
import assert from 'node:assert/strict';
import { ClarityGovernor } from '../../src/view/clarity';
import type { VfxSignature } from '../../src/data/sigForms';
import type { Settings } from '../../src/core/types';
test('overlap, LOD floors, hush and quality caps', () => {
  const g = new ClarityGovernor(),
    p = { x: 0, z: 0 },
    s = { form: 'arc', loudness: 1 } as VfxSignature,
    q = { quality: 'medium' } as Settings;
  g.begin(0);
  g.hazards.push({ priority: 1, shape: { pos: p, kind: 'circle', radius: 3, yaw: 0 } });
  assert.equal(g.signature(s, true, false, p, 1, 0, q).alpha, 0.7);
  g.hazards[0].priority = 0;
  assert.equal(g.signature(s, false, false, p, 1, 0, q).lod, 3);
  assert.equal(g.signature({ ...s, loudness: 2 }, false, false, p, 1, 0, q).lod, 2);
  assert.equal(g.signature(s, true, false, p, 1, 0, q).fill, 0);
  assert.equal(g.signature({ ...s, form: 'mend' }, false, true, p, 1, 40, q).priority, 2);
  g.attention.update(0.3, true, true);
  assert.ok(Math.abs(g.attention.gain - 0.45) < 1e-8);
  assert.ok(g.admitCoverage(0.17));
  assert.ok(!g.admitCoverage(0.02));
  for (const [tier, n] of [
    ['low', 4],
    ['medium', 6],
    ['high', 8],
  ] as const) {
    g.begin(n);
    for (let i = 0; i < n; i++) assert.ok(g.burst(n, 0.4, tier));
    assert.ok(!g.burst(n, 0.4, tier));
  }
});
