import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arena, dummy, member, resetContent, run } from './helpers';
import { SIM_DT } from '../../src/core/types';
import { vdist, angleDiff, yawTo } from '../../src/core/math';
import { registerClassContent } from '../../src/data';
import { getAbility } from '../../src/core/registry';

test('pursuit is speed limited; losing a living target sends the pet back to its slot', () => {
  resetContent();
  const { world } = arena();
  const owner = member(world, 'dps', [], 8, 8, true), foe = dummy(world, 18, 8);
  const pet = world.spawnZone({ ownerId: owner.id, team: owner.team, pos: owner.pos,
    def: { type: 'zone', at: 'self', shape: { kind: 'circle', radius: 1 }, duration: 20, followSpeed: 3, onTick: [] } });
  const spawn = { ...pet.shape.pos };
  assert.ok(vdist(spawn, owner.pos) >= 1.5 && vdist(spawn, owner.pos) <= 2.5);
  owner.targetId = foe.id;
  let travel = 0;
  for (let i = 0; i < Math.round(1 / SIM_DT); i++) {
    const prev = { ...pet.shape.pos };
    world.step(SIM_DT);
    const stride = vdist(pet.shape.pos, prev);
    assert.ok(stride <= 3 * SIM_DT + 1e-7);
    travel += stride;
  }
  assert.ok(travel > 2.9 && vdist(pet.shape.pos, foe.pos) < vdist(spawn, foe.pos));
  assert.equal(world.party(true).length, 1);
  owner.targetId = null;
  run(world, 2);
  assert.ok(vdist(pet.shape.pos, spawn) < 0.03);
  assert.equal(pet.followId, null);
});

for (const id of ['ash.fl.hound', 'ash.fl.feed', 'hawk.follower']) {
  test(`${id}: actual summon trails the caster, damages its prey from the edge and returns after a kill`, () => {
    resetContent();
    registerClassContent();
    const { world, events } = arena();
    const owner = member(world, 'dps', id === 'hawk.follower' ? [] : [getAbility(id)], 10, 8, true);
    if (id === 'hawk.follower') world.applyStatus(owner, 'st.hawk.glove', { srcId: owner.id });
    else assert.ok(world.tryUseAbility(owner, id));
    run(world, 0.3);
    const pet = world.zones.find(z => z.abilityId === id);
    assert.ok(pet);
    const initial = { ...pet.shape.pos };
    owner.intent.move = { x: 0, z: 1 };
    run(world, 0.45);
    assert.ok(pet.shape.pos.z < owner.pos.z - 1 && vdist(pet.shape.pos, initial) > 1);
    owner.intent.move = { x: 0, z: 0 };
    const foe = dummy(world, 17, 11);
    owner.targetId = foe.id;
    for (let i = 0; i < 2 / SIM_DT; i++) {
      world.step(SIM_DT);
      assert.ok(vdist(pet.shape.pos, owner.pos) > owner.radius + 0.3);
    }
    assert.equal(pet.followId, foe.id);
    assert.ok(vdist(pet.shape.pos, foe.pos) >= foe.radius + 0.3);
    assert.ok(vdist(pet.shape.pos, foe.pos) <= foe.radius + 0.5);
    assert.ok(Math.abs(angleDiff(pet.shape.yaw, yawTo(pet.shape.pos, foe.pos))) < 0.05);
    assert.ok(events.some(e => e.type === 'damage' && e.abilityId === id && e.targetId === foe.id));
    world.dealDamage(owner.id, foe, 1e6, { raw: true });
    run(world, 2);
    assert.equal(pet.followId, owner.id);
    assert.ok(vdist(pet.shape.pos, owner.pos) > 1.5 && vdist(pet.shape.pos, owner.pos) < 2.5);
  });
}

test('Sic switches a follower immediately to the commanded enemy’s edge and keeps it there', () => {
  resetContent();
  registerClassContent();
  const { world } = arena();
  const owner = member(world, 'dps', ['ash.fl.hound', 'ash.fl.sic'].map(getAbility), 10, 8, true);
  const old = dummy(world, 17, 10), next = dummy(world, 7, 12);
  owner.targetId = old.id;
  assert.ok(world.tryUseAbility(owner, 'ash.fl.hound'));
  run(world, 1);
  const pet = world.zones.find(z => z.abilityId === 'ash.fl.hound')!;
  assert.equal(pet.followId, old.id);
  assert.ok(world.tryUseAbility(owner, 'ash.fl.sic', { targetId: next.id }));
  run(world, SIM_DT);
  assert.equal(pet.followId, next.id);
  assert.ok(vdist(pet.shape.pos, next.pos) > next.radius);
  assert.ok(vdist(pet.shape.pos, next.pos) < next.radius + 0.5);
  const landing = { ...pet.shape.pos };
  run(world, 1);
  assert.ok(vdist(pet.shape.pos, landing) < 0.05);
  assert.ok(world.hasStatus(next, 'st.ash.grip'));
});
