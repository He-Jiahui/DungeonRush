import test from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { getEnemy } from '../../src/core/registry';
import { ROADS } from '../../src/run/dungeons';
import { BOSS_INFO } from '../../src/bosses/info';
installContent();
for (const b of ROADS) test(`${b.info.name} fields its own roster and phase bosses`,()=>{
  for(const t of Object.values(b.tables)) for(const e of [...t.entries,t.elite]) {
    const mob=getEnemy(e.id); assert.equal(mob.forces,e.cost); assert.ok(mob.abilities.length);
  }
  for(const boss of b.bosses) { assert.equal(getEnemy(boss.enemyId).tier,boss.final?'boss':'miniboss'); assert.equal(BOSS_INFO[boss.enemyId].phases,boss.final?3:2); }
});
