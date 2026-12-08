import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRun } from './helpers';
import { markGround } from '../../src/run/wilderness';

test('a neutral strike waits for its mark, credits engaged kills and leaves idle packs alone', () => {
  const f = makeRun('dg.steppe');
  const [idle, engaged] = f.world.hostiles();
  for (const e of [idle, engaged]) f.world.teleport(e, f.player.pos);
  engaged.inCombat = true;
  engaged.hp = 1;
  f.tick();
  const zone = markGround(f.world, 'weather.lightning', f.player.pos, { kind: 'circle', radius: 4 }, 1.6, 100);
  const hp = idle.hp;
  f.run(1.5);
  assert.ok(engaged.alive);
  f.run(0.2);
  assert.equal(engaged.alive, false);
  assert.equal(idle.hp, hp);
  assert.ok(f.director.state.forces >= engaged.forces);
  assert.ok(f.events.some((e) => e.type === 'zoneArmed' && e.id === zone.id));
});
