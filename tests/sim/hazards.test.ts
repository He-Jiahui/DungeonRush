import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import type { EffectDef, ProjectileEffect, ZoneEffect } from '../../src/core/types';
import { ability, arena, dummy, member, ofType, resetContent, run, status } from './helpers';

beforeEach(resetContent);

const hit = (base: number): EffectDef => ({ type: 'damage', shape: { kind: 'target' }, amount: { base }, canCrit: false });

let shots = 0;
function shoot(def: ProjectileEffect, targeting: 'direction' | 'ground' = 'direction') {
  return ability('t.shot.' + ++shots, { range: def.range, targeting, effects: [def] });
}

test('projectiles pierce a set number of targets then stop', () => {
  const { world, events } = arena(40, 20);
  const bolt = shoot({ type: 'projectile', speed: 30, range: 25, radius: 0.3, pierce: 1, onHit: [hit(10)] });
  const p = member(world, 'dps', [bolt], 5, 10);
  const targets = [10, 14, 18].map((x) => dummy(world, x, 10));
  assert.ok(world.tryUseAbility(p, bolt.id, { yaw: Math.PI / 2 }));
  run(world, 1.2);
  const hitIds = ofType(events, 'damage').map((e) => e.targetId);
  assert.deepEqual(hitIds, [targets[0].id, targets[1].id]);
  assert.equal(ofType(events, 'projectileEnd').length, 1);
  assert.equal(world.projectiles.length, 0);
});

test('a wall ends a projectile and runs onExpire at the impact point', () => {
  const { world, events } = arena(40, 20, { walls: [{ c0: 20, r0: 0, c1: 20, r1: 19 }] });
  const blast: EffectDef = { type: 'damage', shape: { kind: 'circle', radius: 1.5 }, amount: { base: 40 }, canCrit: false };
  const bolt = shoot({ type: 'projectile', speed: 60, range: 30, radius: 0.2, onExpire: [blast] });
  const p = member(world, 'dps', [bolt], 5, 10);
  const nearWall = dummy(world, 19, 10);
  nearWall.radius = 0.4;
  const beyond = dummy(world, 23, 10);
  // aim slightly above the dummy so the bolt reaches the wall
  assert.ok(world.tryUseAbility(p, bolt.id, { yaw: Math.atan2(15, 1.2) }));
  run(world, 0.6);
  const wallHit = ofType(events, 'projectileHit').find((e) => e.targetId === null);
  assert.ok(wallHit, 'wall hit event');
  assert.ok(wallHit!.pos.x <= 20 + 1e-6 && wallHit!.pos.x > 19.5);
  assert.ok(ofType(events, 'damage').some((e) => e.targetId === nearWall.id));
  assert.ok(!ofType(events, 'damage').some((e) => e.targetId === beyond.id), 'nothing passes the wall');
});

test('lobbed projectiles ignore bodies in flight and land on the aim point', () => {
  const { world, events } = arena(40, 20);
  const blast: EffectDef = { type: 'damage', shape: { kind: 'circle', radius: 1 }, amount: { base: 40 }, canCrit: false };
  const lob = shoot({ type: 'projectile', speed: 10, range: 12, radius: 0.3, lob: true, onHit: [hit(999)], onExpire: [blast] }, 'ground');
  const p = member(world, 'dps', [lob], 5, 10);
  const inPath = dummy(world, 9, 10);
  const atLanding = dummy(world, 15, 10);
  assert.ok(world.tryUseAbility(p, lob.id, { point: { x: 15, z: 10 } }));
  run(world, 0.9);
  assert.equal(world.projectiles.length, 1);
  assert.ok(world.projectiles[0].progress > 0.85 && world.projectiles[0].progress < 1);
  run(world, 0.2);
  assert.equal(world.projectiles.length, 0);
  const dmg = ofType(events, 'damage');
  assert.deepEqual(dmg.map((e) => e.targetId), [atLanding.id]);
  assert.ok(inPath.hp === inPath.stats.maxHp);
});

test('homing projectiles curve onto their target', () => {
  const { world, events } = arena(40, 40);
  const seeker = ability('t.seeker', {
    range: 20, targeting: 'enemy', effects: [{ type: 'projectile', speed: 15, range: 30, radius: 0.3, homing: 6, onHit: [hit(10)] }],
  });
  const p = member(world, 'healer', [seeker], 10, 10, false, 0);
  const d = dummy(world, 20, 18);
  p.intent.aimYaw = -Math.PI / 2;
  assert.ok(world.tryUseAbility(p, seeker.id, { yaw: -Math.PI / 2, targetId: d.id }));
  run(world, 2);
  assert.equal(ofType(events, 'damage')[0]?.targetId, d.id);
});

test('zones arm after their delay, tick every interval for their duration, then end', () => {
  const { world, events } = arena();
  const z: ZoneEffect = { type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 2 }, delay: 1, duration: 2, interval: 0.5, onTick: [hit(5)] };
  const pool = ability('t.pool', { targeting: 'ground', range: 10, effects: [z] });
  const p = member(world, 'dps', [pool], 5, 5);
  const d = dummy(world, 10, 10);
  assert.ok(world.tryUseAbility(p, pool.id, { point: { x: 10, z: 10 } }));
  assert.equal(world.zones.length, 1);
  run(world, 0.95);
  assert.equal(ofType(events, 'zoneArmed').length, 0);
  run(world, 0.1);
  assert.equal(ofType(events, 'zoneArmed').length, 1);
  assert.equal(ofType(events, 'damage').length, 1, 'first tick lands as it arms');
  run(world, 2.1);
  assert.equal(ofType(events, 'damage').length, 4, 'duration / interval ticks');
  assert.equal(ofType(events, 'zoneEnd').length, 1);
  assert.equal(world.zones.length, 0);
  assert.equal(d.hp, d.stats.maxHp - 20);
});

test('a zone with duration 0 bursts exactly once; follow zones move with their entity', () => {
  const { world, events } = arena(40, 40);
  const burst: ZoneEffect = { type: 'zone', at: 'self', shape: { kind: 'circle', radius: 3 }, delay: 0.5, duration: 0, onTick: [hit(7)] };
  const aura: ZoneEffect = { type: 'zone', at: 'self', shape: { kind: 'circle', radius: 1.5 }, duration: 3, interval: 0.25, follow: 'caster', onTick: [hit(1)] };
  const nova = ability('t.nova', { targeting: 'none', effects: [burst] });
  const ring = ability('t.aura', { targeting: 'none', effects: [aura] });
  const p = member(world, 'dps', [nova, ring], 10, 10);
  dummy(world, 11, 11);
  world.tryUseAbility(p, nova.id);
  run(world, 1.5);
  assert.equal(ofType(events, 'damage').length, 1);
  world.tryUseAbility(p, ring.id);
  p.intent.move = { x: 1, z: 0 };
  run(world, 1);
  const zone = world.zones[0];
  assert.ok(Math.abs(zone.shape.pos.x - p.pos.x) < 1e-9 && Math.abs(zone.shape.pos.z - p.pos.z) < 1e-9);
});

test('a zone tick that hits an invulnerable target twice emits one dodged', () => {
  const { world, events } = arena();
  const z: ZoneEffect = { type: 'zone', at: 'self', shape: { kind: 'circle', radius: 3 }, duration: 0, onTick: [hit(5), hit(5)] };
  const pool = ability('t.dz', { targeting: 'none', effects: [z] });
  const p = member(world, 'dps', [pool], 10, 10);
  const d = dummy(world, 11, 10);
  status({ id: 'st.t.immune', kind: 'buff', duration: 5, invulnerable: true });
  world.applyStatus(d, 'st.t.immune');
  world.tryUseAbility(p, pool.id);
  run(world, 0.1);
  assert.equal(ofType(events, 'dodged').length, 1);
});
