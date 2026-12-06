import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ability, arena, dummy, member, ofType, resetContent, run } from './helpers';

beforeEach(resetContent);

test('isWalkable, lineOfSight, raycast and nearestWalkable over the grid', () => {
  const { world } = arena(20, 20, { walls: [{ c0: 10, r0: 0, c1: 10, r1: 15 }] });
  assert.equal(world.isWalkable({ x: 5, z: 5 }, 0.5), true);
  assert.equal(world.isWalkable({ x: 9.6, z: 5 }, 0.5), false, 'overlaps the wall column');
  assert.equal(world.isWalkable({ x: 9.5, z: 5 }, 0.5), true, 'touching is allowed');
  assert.equal(world.isWalkable({ x: 0.5, z: 5 }), false, 'border');
  assert.equal(world.isWalkable({ x: NaN, z: 5 }), false);
  assert.equal(world.lineOfSight({ x: 5, z: 5 }, { x: 15, z: 5 }), false);
  assert.equal(world.lineOfSight({ x: 5, z: 17 }, { x: 15, z: 17 }), true, 'around the end of the wall');
  assert.ok(Math.abs(world.raycast({ x: 5, z: 5 }, Math.PI / 2, 20) - 5) < 1e-9);
  assert.equal(world.raycast({ x: 5, z: 17 }, Math.PI / 2, 4), 4, 'capped at maxDist');
  const p = world.nearestWalkable({ x: 10.4, z: 5 }, 0.5);
  assert.ok(world.isWalkable(p, 0.5));
  assert.ok(Math.abs(p.x - 9.5) < 0.05 && Math.abs(p.z - 5) < 0.05, 'closest free spot hugs the wall');
});

test('walking into a wall slides along it and never ends inside it', () => {
  const { world } = arena(20, 20, { walls: [{ c0: 10, r0: 0, c1: 10, r1: 15 }] });
  const p = member(world, 'dps', [], 8, 5);
  p.intent.move = { x: 0.7, z: 0.7 };
  run(world, 1.5);
  assert.ok(p.pos.x <= 10 - p.radius + 1e-6, 'stopped at the wall');
  assert.ok(p.pos.z > 8, 'slid along it');
  assert.ok(world.isWalkable(p.pos, p.radius));
});

test('no tunnelling through a one-cell wall at 60 m/s knockback', () => {
  const { world } = arena(30, 12, { walls: [{ c0: 12, r0: 0, c1: 12, r1: 11 }] });
  const p = member(world, 'tank', [], 3, 6);
  for (const startX of [9.3, 10.71, 11.2]) {
    const d = dummy(world, startX, 6);
    world.dealDamage(p.id, d, 1, { knockback: 7.5, from: { x: 0, z: 6 } });
    world.step(1 / 60);
    assert.ok(Math.abs(d.vel.x) > 30 || d.pos.x > 11.4, 'it really moved fast');
    run(world, 1);
    assert.ok(d.pos.x <= 12 - d.radius + 1e-6, 'stayed on its side of the wall (x=' + d.pos.x + ')');
    assert.ok(world.isWalkable(d.pos, d.radius));
    world.kill(d);
  }
});

test('dashes stop at walls and at enemy bodies unless they pass through', () => {
  const { world, events } = arena(30, 12, { walls: [{ c0: 20, r0: 0, c1: 20, r1: 11 }] });
  const dash = ability('t.dash', { effects: [{ type: 'dash', distance: 12, duration: 0.3 }] });
  const phase = ability('t.phase', { effects: [{ type: 'dash', distance: 6, duration: 0.2, through: true }] });
  const p = member(world, 'dps', [dash, phase], 12, 6, false, Math.PI / 2);
  assert.ok(world.tryUseAbility(p, dash.id, { yaw: Math.PI / 2 }));
  run(world, 0.4);
  assert.ok(Math.abs(p.pos.x - (20 - p.radius)) < 0.06, 'stopped flush against the wall, x=' + p.pos.x);
  const ev = ofType(events, 'dash')[0];
  assert.ok(Math.abs(ev.to.x - p.pos.x) < 1e-6, 'the event reports the real end point');

  world.teleport(p, { x: 3, z: 6 });
  const block = dummy(world, 8, 6);
  block.knockbackImmune = true;
  assert.ok(world.tryUseAbility(p, dash.id, { yaw: Math.PI / 2 }));
  run(world, 0.4);
  assert.ok(Math.abs(p.pos.x - (8 - block.radius - p.radius)) < 0.06, 'stopped at the body, x=' + p.pos.x);
  assert.ok(world.tryUseAbility(p, phase.id, { yaw: Math.PI / 2 }));
  run(world, 0.3);
  assert.ok(p.pos.x > 9.5, 'passed through');
});

test('doors toggle solidity, LOS and push out anyone caught when they close', () => {
  const layout = { walls: [{ c0: 10, r0: 0, c1: 10, r1: 3 }, { c0: 10, r0: 7, c1: 10, r1: 11 }], door: { c0: 10, r0: 4, c1: 10, r1: 6, id: 'door.a' } };
  const { world, events } = arena(20, 12, layout);
  const a = { x: 5, z: 5.5 };
  const b = { x: 15, z: 5.5 };
  assert.equal(world.lineOfSight(a, b), false);
  world.setDoorOpen('door.a', true);
  assert.equal(world.lineOfSight(a, b), true);
  assert.equal(world.layout.doors[0].open, true);
  assert.deepEqual(ofType(events, 'door')[0], { type: 'door', doorId: 'door.a', open: true });
  const p = member(world, 'dps', [], 10.5, 5.5);
  world.setDoorOpen('door.a', false);
  assert.ok(world.isWalkable(p.pos, p.radius), 'pushed out of the closing door');
  assert.ok(p.pos.x < 10 - p.radius + 1e-6 || p.pos.x > 11 + p.radius - 1e-6);
  assert.throws(() => world.setDoorOpen('door.missing', true), /unknown door/);
});

test('separation keeps hostiles from stacking and the party only nudges itself', () => {
  const { world } = arena();
  const a = dummy(world, 10, 10);
  const b = dummy(world, 10, 10);
  const c = member(world, 'dps', [], 15, 15);
  const d = member(world, 'tank', [], 15.3, 15);
  run(world, 1);
  assert.ok(Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) > a.radius + b.radius - 0.05);
  const pd = Math.hypot(c.pos.x - d.pos.x, c.pos.z - d.pos.z);
  assert.ok(pd > 0.3 && pd <= c.radius + d.radius + 1e-6);
});
