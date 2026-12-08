import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRun } from './helpers';

for (const lob of [false, true]) {
  const kind = lob ? 'lob' : 'straight shot';
  test(`Crags ${kind} entering from the approach drifts only on the bridge`, () => {
    const { world, player, tick, events } = makeRun('dg.crags', { seed: 7 });
    // Both shots fly 24 m north. The second stays on the lower terrace.
    const launch = (z: number) => world.spawnProjectile({
      ownerId: player.id, team: 'party', pos: { x: 184, z }, yaw: 0,
      def: { type: 'projectile', speed: 30, range: 24, radius: 0.25, lob, affects: 'self' },
    });
    const span = launch(114), terrace = launch(91);
    const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} should equal ${expected}`);
    for (let frame = 0; frame <= 48; frame++) {
      const distance = frame * 0.5;
      near(span.pos.z, 114 + distance);
      near(terrace.pos.z, 91 + distance);
      near(span.pos.x, 184 + 0.1 * Math.min(16, Math.max(0, distance - 4)));
      near(terrace.pos.x, 184);
      if (lob) {
        // Both landing decals must predict the actual impact from the first visible frame.
        near(span.lobTarget!.x, 185.6);
        near(span.lobTarget!.z, 138);
        near(terrace.lobTarget!.x, 184);
      }
      if (frame === 28) near(span.vel.x, 3); // halfway across, the tracer points downwind
      if (frame === 44) near(span.vel.x, 0); // on the stair, the shot resumes its launch heading
      if (frame < 48) tick();
    }
    for (const p of [span, terrace]) {
      assert.ok(events.some(e => e.type === 'projectileEnd' && e.id === p.id && e.pos.x === p.pos.x && e.pos.z === p.pos.z));
      assert.ok(!world.projectiles.includes(p));
    }
  });
}
