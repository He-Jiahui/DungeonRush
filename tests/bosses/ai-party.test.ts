/**
 * Beatability: the real class kits with the AI companion / autoplay brains fight each boss in its arena at
 * depth-1 baseline. Each boss must die inside a sane time with no wipe. This is the automated stand-in for the
 * proof-of-completion bot: it dodges telegraphs but is not clever.
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { clearRegistries } from '../../src/core/registry';
import { SIM_DT } from '../../src/core/types';
import {allClasses} from '../../src/core/registry';
import {specsFor} from '../../src/core/specs';
import type { ClassKey,SpecIndex,Entity } from '../../src/core/types';
import { createWorld, registerSimContent } from '../../src/sim';
import { makeTestLayout } from '../../src/sim/testing';
import { registerClassContent } from '../../src/data';
import { createAutoplayBrain, createCompanionBrain, registerAi } from '../../src/ai';
import { meta, newProfile } from '../../src/meta';
import { registerBosses } from '../../src/bosses';

before(() => {
  clearRegistries();
  registerSimContent();
  registerClassContent();
  registerAi();
  registerBosses();
});

const CASES = [
  { id: 'boss.dross', room: 24, min: 20, max: 120 },
  { id: 'boss.abbot', room: 24, min: 20, max: 120 },
  { id: 'boss.vharn', room: 30, min: 90, max: 300 },
  { id: 'boss.ysolde', room: 30, min: 90, max: 300 },
  { id: 'boss.bellwarden', room: 24, min: 20, max: 120 },
  { id: 'boss.eclipsed', room: 30, min: 90, max: 300 },
];

function playBoss(c: typeof CASES[number],healer:ClassKey='healer',index:SpecIndex=0) {
    const layout = makeTestLayout(c.room + 2, c.room + 2);
    const world = createWorld({ layout, seed: 11 });
    const center = layout.rooms[0].center;
    const boss = world.spawnEnemy(c.id, { x: center.x, z: center.z });
    const profile = newProfile();
    const party: Entity[] = (['tank', 'dps', 'healer'] as const).map((role, i) => {
      const spec = meta.buildMemberSpec(profile, role==='healer'?healer:role, {spec:role==='healer'?index:0,isPlayer: i === 0, playerRole: 'tank' });
      const e = world.spawnPartyMember(spec, { x: center.x - 2 + i * 2, z: center.z - 9 });
      e.brain = i === 0 ? createAutoplayBrain(role, () => null) : createCompanionBrain(role);
      return e;
    });
    const downedAt = new Map<number, number>();
    let deaths = 0;
    world.onEvent((ev) => {
      if (ev.type === 'death' && ev.team === 'party') { deaths++; downedAt.set(ev.id, world.time); }
    });
    while (boss.alive && world.time < c.max) {
      world.step(SIM_DT);
      world.drainEvents();
      assert.ok(party.some((p) => p.alive), 'party wiped at ' + world.time.toFixed(1) + ' s');
      // the run director's respawn rule: downed members return beside a living ally after 8 s
      for (const p of party) {
        const at = downedAt.get(p.id);
        if (p.alive || at === undefined || world.time - at < 8) continue;
        const ally = party.find((q) => q.alive);
        if (ally) { world.revive(p, 0.4, { x: ally.pos.x + 1, z: ally.pos.z }); downedAt.delete(p.id); }
      }
    }
    assert.ok(!boss.alive, c.id + ' survived ' + c.max + ' s at ' + Math.round((boss.hp / boss.stats.maxHp) * 100) + '% hp');
    assert.ok(world.time >= c.min, c.id + ' died suspiciously fast (' + world.time.toFixed(1) + ' s)');
    assert.ok(deaths <= 3, 'deaths: ' + deaths);
    console.log(c.id + ': AI party kill in ' + world.time.toFixed(1) + ' s with ' + deaths + ' deaths');
  return;
}
for(const c of CASES) test(c.id+' is beaten by an AI party without a wipe',()=>playBoss(c));
if(process.env.DR_TEST_SPEC_HEALERS==='1') {
  registerClassContent();
  for(const cls of allClasses()) for (const spec of specsFor(cls).filter(s=>s.role==='healer')) {
    for(const c of CASES) test(`${spec.id} heals the party through ${c.id}`,()=>playBoss(c,cls.key,spec.index));
  }
}
