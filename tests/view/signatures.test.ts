import test from 'node:test';
import assert from 'node:assert/strict';
import { KITS, registerClassContent } from '../../src/data';
import { resolveSignature } from '../../src/data/signatures';
import rows from './fixtures/signatures.json';
import idx from '../../src/data/signatureIndex.json';
registerClassContent();
test('all live abilities match Appendix A and no spec has a duplicated signature', () => {
  const dup = new Set<string>(),
    diff: string[] = [];
  let count = 0;
  for (const kit of KITS)
    for (const a of kit.abilities) {
      const [owner, ...want] = rows[a.id as keyof typeof rows];
      const spec = kit.def.specs!.find((s) => s.id === owner)!;
      const s = resolveSignature(a, kit.def, spec);
      const got = [s.form, s.carrier, s.tint, s.beat, s.loudness, s.variant, s.flags];
      for (let i = 0; i < got.length; i++)
        if (JSON.stringify(got[i]) !== JSON.stringify(want[i]))
          diff.push(`${a.id} ${i}: ${JSON.stringify(got[i])} -> ${JSON.stringify(want[i])}`);
      const key = JSON.stringify([owner, ...got.slice(0, 4), s.variant]);
      if (dup.has(key)) diff.push(`duplicate ${a.id}`);
      dup.add(key);
      count++;
    }
  assert.equal(count, 426);
  assert.equal(diff.join('\n'), '');
});
test('55 authored fragments and a partial definition override retain other fields', () => {
  assert.equal(Object.keys(idx.OV).length, 55);
  const k = KITS[0],
    a = k.abilities.find((a) => a.id === 'tank.bash3')!,
    spec = k.def.specs![0];
  const s = resolveSignature(a, k.def, spec);
  assert.equal(s.form, 'slam');
  assert.deepEqual(resolveSignature({ ...a, vfx: { sig: { beat: 'hold' } } }, k.def, spec), { ...s, beat: 'hold' });
});
