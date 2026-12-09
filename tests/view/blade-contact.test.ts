import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { ActorView } from '../../src/view/actors';
import { RigLibrary } from '../../src/view/rig';
import { LookCache } from '../../src/view/looks';
import { poseArray } from '../../src/view/anim';

test('three blade cuts and Cutting Heel reach the authored contact pose on their release event', () => {
  const game = createSession({ role: 'dps', dungeonId: 'dg.steppe', seed: 7, depth: 1, partyMode: 'solo' }, newProfile());
  const hero = game.player;
  const rig = new RigLibrary().get(hero.visual);
  const body = new ActorView(hero, rig, false);
  const looks = new LookCache();
  for (const id of ['dps.cut1', 'dps.cut2', 'dps.cut3', 'dps.kick']) {
    const look = looks.ability(id);
    const contact = poseArray(body.clipFor(look).S);
    body.onStart();
    body.onRelease(look);
    assert.deepEqual(body.ch, contact, id);
    body.update(hero, looks, 1, 1 / 60, 1 / 60, false);
    assert.deepEqual(body.ch, contact, `${id} first rendered frame`);
    for (let i = 0; i < 40; i++) body.update(hero, looks, 1, 1 / 60, 1 / 60, false);
    assert.notDeepEqual(body.ch, contact, `${id} recovered`);
  }
});
