import {sourceBodies,guardianId,keystones,isSourceDungeon} from '../../src/run/keystones';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import names from './roster.json';
import roadNames from './road-roster.json';
import { installAll } from '../ai/harness';
import { registerBosses } from '../../src/bosses';
import { allEnemies, getEnemy } from '../../src/core/registry';
import { BLUEPRINTS } from '../../src/run/dungeons';
import * as presets from '../../src/view/presets';

installAll();
registerBosses();
test('the named bestiary preserves its founding identities and labels every road creature', () => {
  // The practice target is a range fixture, not a named bestiary identity.
  const defs = allEnemies().filter((d) => !d.tags?.includes('dummy'));
  const sceneIds = new Set([...Object.keys(sourceBodies), ...Object.keys(keystones).filter(isSourceDungeon).map(guardianId)]);
  assert.deepEqual(new Set(defs.filter(d=>d.id.startsWith('mob.src.')||d.id.startsWith('boss.keystone.')).map(d=>d.id)),sceneIds);
  assert.deepEqual(Object.fromEntries(defs.filter(d=>!sceneIds.has(d.id)).map((d) => [d.id, d.name])), { ...names, ...roadNames });
  for (const d of defs) {
    assert.ok(d.kind && d.faction, d.id);
    if (d.tier !== 'boss' && d.tier !== 'miniboss') assert.ok(d.role, d.id);
  }
});
test('all trash fits the founding combat bands and every spawn entry buys its forces', () => {
  for (const d of allEnemies().filter((e) => e.id.startsWith('mob.') && !e.tags?.includes('dummy'))) {
    const band =
      d.tier === 'elite'
        ? [900, 55, 55, 0.2, 0.25, 220, 240]
        : d.tier === 'normal'
          ? [300, 30, 30, 0, 0.1, 45, 60]
          : [110, 18, 30, 0, 0, 15, 30];
    assert.equal(d.stats.maxHp, band[0]);
    for (const [value, low, high] of [
      [d.stats.power ?? 0, band[1], band[2]],
      [d.stats.armor ?? 0, band[3], band[4]],
      [d.stats.poise ?? 0, band[5], band[6]],
      [d.aggroRadius, 11, 14],
    ])
      assert.ok(value! >= low && value! <= high, d.id);
    assert.equal(!!d.knockbackImmune, d.tier === 'elite' || !!d.traits?.includes('rooted'));
  }
  for (const bp of BLUEPRINTS)
    for (const t of Object.values(bp.tables))
      for (const e of [t.elite, ...t.entries]) assert.equal(e.cost, getEnemy(e.id).forces);
});
test('surface vocabulary is available without a renderer', () => {
  assert.deepEqual(presets.SURFACE_SKINS, ['default', 'stone', 'ghost', 'ghost_water', 'ghost_fire']);
  assert.equal(presets.SURFACE_OVERLAYS.length, 6);
  assert.equal(presets.SURFACE_RIMS.length, 3);
});
