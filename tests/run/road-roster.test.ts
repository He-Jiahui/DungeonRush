import test from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { getEnemy } from '../../src/core/registry';
import { ROADS } from '../../src/run/dungeons';
import { BOSS_INFO } from '../../src/bosses/info';
installContent();
for (const b of ROADS)
  test(`${b.info.name} fields its own roster and phase bosses`, () => {
    for (const t of Object.values(b.tables))
      for (const e of [...t.entries, t.elite]) {
        const mob = getEnemy(e.id);
        assert.equal(mob.forces, e.cost);
        assert.ok(mob.abilities.length);
      }
    for (const boss of b.bosses) {
      assert.equal(getEnemy(boss.enemyId).tier, boss.final ? 'boss' : 'miniboss');
      assert.equal(BOSS_INFO[boss.enemyId].phases, boss.final ? 3 : 2);
    }
  });

import { makeRng } from '../../src/core/math';
import { rollComposition } from '../../src/run/encounters';
import { buildLayout } from '../../src/run/layout';
import { cellIndex } from '../../src/run/validate';
for (const road of ROADS)
  test(`${road.info.id} pays for its teaching pulls and keeps trash within budget`, () => {
    let bodies = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const rng = makeRng(seed),
        layout = buildLayout(road.info.id, seed);
      for (const p of road.packs) {
        if (p.needsFloorAt && layout.tiles[cellIndex(layout, p.at)] !== 1) continue;
        const ids = rollComposition(road.tables[p.table], p.budget, !!p.elite, rng, p.lead);
        if (p.lead) assert.ok(ids.includes(p.lead));
        bodies += ids.length;
      }
      for (const a of road.arenas)
        for (const w of a.waves) {
          const ids = rollComposition(road.tables[w.table ?? a.table], w.budget, !!w.elite, rng, w.lead);
          if (w.lead) assert.ok(ids.includes(w.lead));
          bodies += ids.length;
        }
    }
    console.log(road.info.id, 'mean trash', bodies / 60);
    assert.ok(bodies / 60 >= 55 && bodies / 60 <= 70);
  });
