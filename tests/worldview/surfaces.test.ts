import { routeEnemy } from '../../src/run/keystones';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installAll } from '../ai/harness';
import { registerBosses } from '../../src/bosses';
import { allEnemies, allStatuses, getEnemy } from '../../src/core/registry';
import { resolveOverlay, SKIN, OVERLAY, RIM } from '../../src/view/surfaces';
import { SURFACE_SKINS, SURFACE_OVERLAYS, SURFACE_RIMS } from '../../src/view/presets';
installAll();
registerBosses();
test('all authored surfaces have shader codes and only the five existing ghosts receive skins', () => {
  for (const key of SURFACE_SKINS) assert.ok(Number.isInteger(SKIN[key]));
  for (const key of SURFACE_OVERLAYS) assert.ok(OVERLAY[key] > 0);
  for (const key of SURFACE_RIMS) assert.ok(Number.isInteger(RIM[key]));
  const skinned = allEnemies().filter(d=>d.visual.surface);
  const bodies = new Set(skinned.map(d=>routeEnemy(d.id)??d.id));
  assert.equal(bodies.size,5);
  for(const d of skinned) assert.deepEqual(d.visual.surface,getEnemy(routeEnemy(d.id)??d.id).visual.surface);
  assert.equal(getEnemy('mob.tide.wisp').visual.surface?.skin, 'ghost_water');
  for (const d of allStatuses()) if (d.surface) assert.ok(OVERLAY[d.surface]);
});
test('overlay order survives reversed application order and exposes the lower state again', () => {
  const states = ['st.veiled', 'st.phased', 'st.calcifying', 'st.frozen', 'st.petrified'].map((id) => ({
    id,
    stacks: 2,
  }));
  for (const expected of ['petrified', 'frozen', 'calcify', 'phased', 'veil']) {
    assert.equal(resolveOverlay(states)?.id, expected);
    assert.equal(resolveOverlay([...states].reverse())?.id, expected);
    states.pop();
  }
});
