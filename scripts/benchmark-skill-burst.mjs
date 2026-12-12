// node scripts/benchmark-skill-burst.mjs [path/to/archived/src]
// Keep event serialization outside the timed section. Compare hashes before comparing costs.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: {
    resolveDir: resolve(process.argv[2] ?? 'src'),
    contents: `import {installContent} from './content';
      export {World} from './sim/world';
      export {makeTestMemberSpec, makeTestLayout} from './sim/testing';
      export {getAbility} from './core/registry';
      export {SIM_DT} from './core/types';
      installContent();`,
  },
  platform: 'node', format: 'esm', bundle: true, write: false,
});
const { World, getAbility, makeTestMemberSpec, makeTestLayout, SIM_DT } =
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));

const spell = getAbility('mage.eq.ult');
const center = { x: 20, z: 20 };
function stage() {
  const world = new World(makeTestLayout(40, 40), 242);
  const party = Array.from({ length: 5 }, (_, i) => world.spawnPartyMember(
    makeTestMemberSpec('dps', { isPlayer: i === 0, abilities: [spell] }), { x: 16 + i * 2, z: 14 }, 0,
  ));
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4, r = .94 * Math.sqrt(i);
    const target = world.spawnEnemy('mob.ember.crusher', { x: 20 + r * Math.sin(a), z: 20 + r * Math.cos(a) });
    target.brain = null;
    target.hp = 1e6; // Keep the entire pack alive through every field pulse.
    world.applyStatus(target, 'st.bleeding', { srcId: party[0].id, duration: 20 });
  }
  world.drainEvents();
  return { world, party };
}

function percentiles(values) {
  assert.ok(values.length, 'missing burst samples');
  values.sort((a, b) => a - b);
  const at = p => +values[Math.ceil(values.length * p) - 1].toFixed(4);
  return { count: values.length, p50: at(.5), p95: at(.95), p99: at(.99), max: at(1) };
}

const ticks = [], hits = [], burst = [], hash = createHash('sha256');
let damage = 0, events = 0;
for (let trial = -10; trial < 80; trial++) {
  const { world, party } = stage();
  for (let i = 0; i < 180; i++) {
    if (i === 2) for (const member of party) {
      member.resource = 100;
      member.intent.use = [spell.id];
      member.intent.aimPoint = center;
      member.intent.placements = [{ abilityId: spell.id, point: center }];
    }
    const start = performance.now();
    world.step(SIM_DT);
    const batch = world.drainEvents();
    const elapsed = performance.now() - start;
    if (trial < 0) continue;
    const count = batch.filter(ev => ev.type === 'damage').length;
    damage += count;
    events += batch.length;
    if (batch.length) hash.update(JSON.stringify(batch));
    ticks.push(elapsed);
    if (count) hits.push(elapsed);
    if (count >= 200) burst.push(elapsed);
  }
}
console.log(JSON.stringify({ ticksMs: percentiles(ticks), damageMs: percentiles(hits), burstMs: percentiles(burst),
  damage, events, sha256: hash.digest('hex') }, null, 2));
