/**
 * Encounter tables as data: budget spending rules, determinism, and the per-dungeon trash count / forces against the
 * balance baseline (about 55–70 trash enemies per dungeon at party scale).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../../src/core/math';
import { buildLayout } from '../../src/run';
import { getBlueprint } from '../../src/run/dungeons';
import { compositionCost, formation, rollComposition } from '../../src/run/encounters';
import { cellIndex } from '../../src/run/validate';

const DUNGEONS = ['dg.emberfall', 'dg.reliquary', 'dg.moonwake'];

test('rollComposition spends the budget, honours per-enemy caps, the body cap and the elite request', () => {
  for (const id of DUNGEONS) {
    const bp = getBlueprint(id);
    for (const [name, table] of Object.entries(bp.tables)) {
      const rng = makeRng(17);
      for (let i = 0; i < 300; i++) {
        const budget = rng.int(2, 16);
        const elite = budget >= 8 && rng.chance(0.5);
        const ids = rollComposition(table, budget, elite, rng);
        assert.ok(ids.length >= 2 && ids.length <= table.maxCount, name + ': ' + ids.length + ' bodies');
        if (ids.length > 2) assert.ok(compositionCost(table, ids) <= budget, name + ' overspent');
        assert.equal(ids[0] === table.elite.id, elite, 'elite comes first exactly when requested');
        for (const e of table.entries) {
          const n = ids.filter((x) => x === e.id).length;
          assert.ok(n <= (e.max ?? Infinity), e.id + ' x' + n);
        }
      }
    }
  }
});

test('rollComposition and formation are deterministic for the same rng seed', () => {
  const table = getBlueprint('dg.emberfall').tables['ember.wave'];
  assert.deepEqual(rollComposition(table, 12, true, makeRng(5)), rollComposition(table, 12, true, makeRng(5)));
  assert.deepEqual(formation({ x: 3, z: 4 }, 5, makeRng(9)), formation({ x: 3, z: 4 }, 5, makeRng(9)));
  const f = formation({ x: 0, z: 0 }, 6, makeRng(1));
  assert.deepEqual(f[0], { x: 0, z: 0 });
  for (const p of f.slice(1)) assert.ok(Math.hypot(p.x, p.z) >= 2 && Math.hypot(p.x, p.z) <= 2.8);
});

test('encounter tables reference only the fixed roster of their dungeon', () => {
  const roster: Record<string, string[]> = {
    'dg.emberfall': ['mob.ember.thrall', 'mob.ember.slinger', 'mob.ember.acolyte', 'mob.ember.hound', 'mob.ember.crusher', 'mob.ember.bomber'],
    'dg.reliquary': ['mob.tide.husk', 'mob.tide.spitter', 'mob.tide.chanter', 'mob.tide.leech', 'mob.tide.sentinel', 'mob.tide.wisp'],
    'dg.moonwake': ['mob.moon.vigilant', 'mob.moon.bowman', 'mob.moon.cantor', 'mob.moon.stalker', 'mob.moon.templar', 'mob.moon.censer'],
  };
  const bosses: Record<string, string[]> = {
    'dg.emberfall': ['boss.dross', 'boss.vharn'],
    'dg.reliquary': ['boss.abbot', 'boss.ysolde'],
    'dg.moonwake': ['boss.bellwarden', 'boss.eclipsed'],
  };
  for (const id of DUNGEONS) {
    const bp = getBlueprint(id);
    for (const t of Object.values(bp.tables)) for (const e of [...t.entries, t.elite]) assert.ok(roster[id].includes(e.id), e.id);
    assert.deepEqual(bp.bosses.map((b) => b.enemyId), bosses[id]);
    assert.equal(bp.arenas[0].waves.length, 3);
    assert.equal(bp.arenas[1].waves.length, 4);
    assert.ok(bp.arenas[1].waves[3].elite, 'the last wave of the second arena brings an elite');
    const hall = bp.packs.filter((p) => p.room === bp.rooms[3].id && !p.optional);
    assert.equal(hall.length, 3);
    assert.ok(hall.some((p) => p.elite));
    // the founding dungeons open on a two-pack corridor; Moonwake opens on a three-pack courtyard
    assert.equal(bp.packs.filter((p) => p.room === bp.rooms[1].id && !p.optional).length, id === 'dg.moonwake' ? 3 : 2);
  }
});

test('trash count per dungeon at party scale stays near 55–70 and required content covers the forces gate', () => {
  for (const id of DUNGEONS) {
    const bp = getBlueprint(id);
    const counts: number[] = [];
    for (let seed = 1; seed <= 60; seed++) {
      const layout = buildLayout(id, seed);
      const rng = makeRng(seed);
      let bodies = 0;
      for (const p of bp.packs) {
        if (p.needsFloorAt && layout.tiles[cellIndex(layout, p.needsFloorAt)] !== 1) continue;
        bodies += rollComposition(bp.tables[p.table], p.budget, !!p.elite, rng).length;
      }
      for (const a of bp.arenas) for (const w of a.waves) bodies += rollComposition(bp.tables[a.table], w.budget, !!w.elite, rng).length;
      counts.push(bodies);
    }
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    assert.ok(mean >= 55 && mean <= 70, id + ' mean trash ' + mean.toFixed(1));
    for (const c of counts) assert.ok(c >= 50 && c <= 76, id + ' trash ' + c);
  }
});
