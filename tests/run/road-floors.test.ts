import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRun } from './helpers';
import { getBlueprint } from '../../src/run/dungeons';
for (const partyMode of ['solo', 'party'] as const)
  test(`an unlit lamp takes a continuous ${partyMode} relight`, () => {
    const f = makeRun('dg.tallowgate', { partyMode });
    const i = f.director.state.floorActive!.findIndex(Boolean);
    const lamp = getBlueprint('dg.tallowgate').overlays![i];
    f.world.teleport(f.player, lamp.at);
    f.run(0.75);
    assert.equal(f.director.state.floorActive![i], true);
    f.run(0.35);
    assert.equal(f.director.state.floorActive![i], partyMode === 'party');
    f.run(1);
    assert.equal(f.director.state.floorActive![i], false);
  });

test('a finished Douse extinguishes nearby lamps, and distant lamps keep their state', () => {
  const f = makeRun('dg.tallowgate'),
    b = getBlueprint('dg.tallowgate'),
    s = f.director.state;
  const i = b.overlays!.findIndex((p) => p.room === 'assay'),
    p = b.overlays![i];
  assert.equal(s.floorActive![i], false);
  f.world.emit({
    type: 'abilityRelease',
    id: f.world.hostiles()[0].id,
    abilityId: 'e.snuffer.douse',
    pos: p.at,
    aimPoint: p.at,
    yaw: 0,
    feel: 'small',
  });
  assert.equal(s.floorActive![i], true);
  assert.equal(s.floorActive![0], false);
});

test('a fallen Steppe pier opens its precise footprint and can be restored', async () => {
  const { changePier } = await import('../../src/run/standingStones');
  const { buildLayout } = await import('../../src/run/layout');
  const l = buildLayout('dg.steppe', 7),
    i = l.props.findIndex((p) => p.kind === 'stalagmite' && p.pos.z > 140),
    pos = l.props[i].pos;
  const at = Math.floor(pos.z) * l.cols + Math.floor(pos.x),
    original = l.solid.slice();
  assert.equal(l.solid[at], 1);
  changePier(l, i, true);
  assert.equal(l.solid[at], 0);
  changePier(l, i, false);
  assert.deepEqual(l.solid, original);
});
