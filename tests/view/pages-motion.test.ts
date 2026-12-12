import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { packMotion } from '../../scripts/pages-motion.mjs';
import { rotationSamples } from '../../src/view/motionSamples';

test('Pages packing preserves every rotation sample, hip track and timing field', () => {
  for (const bank of ['beast', 'combat', 'mixamo', 'study']) {
    const clips = JSON.parse(readFileSync(`src/art/${bank}-motion.json`, 'utf8'));
    for (const [id, original] of Object.entries<{data:string;frames:number}>(clips)) {
      const { data, ...fields } = original;
      const packed = packMotion(original);
      const { data: packedData, ...packedFields } = packed;
      assert.deepEqual(packedFields, fields, `${bank}/${id}`);
      assert.ok(packedData.length <= data.length);
      assert.deepEqual(rotationSamples(packed), rotationSamples(original), `${bank}/${id}`);
    }
  }
});
