// Run with node --import tsx at the phase 0 commit. Output only to stdout, never overwrite a fixture.
import assert from 'node:assert/strict';
import { matrix } from '../tests/sim/montageMatrix';
import { summaryDigest } from '../tests/data/summaryDigest';
import { makeTestAbility } from '../src/sim/testing';
import rows from '../src/data/skill-axes';
import { applyAxis } from '../src/timeline/axis';
import { readFileSync } from 'node:fs';

assert.match(readFileSync('src/sim/abilities.ts', 'utf8'), /function timedEffects\(/, 'requires the unmodified v1 runtime');
const data = process.argv.includes('--summary')
  ? Object.fromEntries(rows.map(a => [a.id, summaryDigest(applyAxis(makeTestAbility(a.id), a))]))
  : matrix();
console.log(JSON.stringify(data, null, 2));
