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
