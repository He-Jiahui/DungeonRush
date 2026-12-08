import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arenaWorld, spawnDummy, run } from '../ai/harness';
import { getEnemy, getStatus, hasAbility, registerAbilities, registerEnemies } from '../../src/core/registry';
import { registerBosses } from '../../src/bosses';
import { SIM_DT } from '../../src/core/types';
import type { IWorld } from '../../src/core/types';
function caster(w: IWorld, status: string, castTime = 1.6) {
  const id = 'fixture.' + status + castTime;
  if (!hasAbility(id)) {
    registerAbilities([
      {
        id,
        name: 'Binding',
        description: 'Fixture',
        effects: [{ type: 'status', status }],
        targeting: 'enemy',
        range: 20,
        castTime,
        recovery: 0,
        interruptible: true,
        cooldown: 0,
      },
    ]);
    registerEnemies([{ ...getEnemy('mob.ember.acolyte'), id, abilities: [id], brain: 'fixture.none' }]);
  }
  return w.spawnEnemy(id, { x: 12, z: 12 });
}
for (const mode of ['party', 'solo'] as const)
  for (const id of ['st.frozen', 'st.unmoored', 'st.e.netted', 'st.e.pounced', 'st.e.interdicted', 'st.petrified'])
    test(mode + ' ' + id + ' requires a real cast and grants grace on cleanse', () => {
      const w = arenaWorld();
      w.partyMode = mode;
      const p = spawnDummy(w, { x: 14, z: 12 }),
        e = caster(w, id);
      p.stats.poise = p.baseStats.poise = 50;
      assert.equal(w.applyStatus(p, id, { srcId: e.id }), null);
      assert.ok(w.tryUseAbility(e, e.defId, { targetId: p.id }));
      run(w, 1.65);
      const effect = w.getStatus(p, id);
      assert.ok(effect);
      assert.equal(effect.duration, getStatus(id).duration * (mode === 'solo' ? 0.6 : 1));
      assert.ok(getStatus(id).dispellable);
      w.dealDamage(e.id, p, 1, { stagger: 9999 });
      assert.equal(p.stagger, 0);
      assert.ok(!w.hasStatus(p, 'st.staggered'));
      w.removeStatus(p, id);
      assert.equal(w.getStatus(p, 'st.cc_grace')?.duration, mode === 'solo' ? 8 : 6);
      assert.ok(w.tryUseAbility(e, e.defId, { targetId: p.id }));
      run(w, 1.7);
      assert.ok(!w.hasStatus(p, id));
    });
test('a stagger, interrupted windup and short cast each exclude party control', () => {
  const w = arenaWorld(),
    p = spawnDummy(w, { x: 14, z: 12 }),
    e = caster(w, 'st.frozen');
  p.stats.poise = p.baseStats.poise = 50;
  w.dealDamage(e.id, p, 1, { stagger: 9999 });
  assert.equal(w.getStatus(p, 'st.cc_grace')?.duration, 6);
  w.tryUseAbility(e, e.defId, { targetId: p.id });
  run(w, 1.7);
  assert.ok(!w.hasStatus(p, 'st.frozen'));
  run(w, 5);
  w.tryUseAbility(e, e.defId, { targetId: p.id });
  run(w, 0.5);
  w.interrupt(e);
  run(w, 1.3);
  assert.ok(!w.hasStatus(p, 'st.frozen'));
  const fast = caster(w, 'st.frozen', 0.5);
  w.tryUseAbility(fast, fast.defId, { targetId: p.id });
  run(w, 0.6);
  assert.ok(!w.hasStatus(p, 'st.frozen'));
});
test('calcification resolves once and the elemental and boss immunities follow their bodies', () => {
  const w = arenaWorld(),
    p = spawnDummy(w, { x: 14, z: 12 }),
    e = caster(w, 'st.calcifying');
  for (let i = 0; i < 3; i++) {
    w.tryUseAbility(e, e.defId, { targetId: p.id });
    run(w, 1.7);
  }
  assert.ok(w.hasStatus(p, 'st.petrified'));
  assert.ok(!w.hasStatus(p, 'st.calcifying'));
  registerBosses();
  for (const id of ['boss.dross', 'boss.ysolde']) {
    const b = w.spawnEnemy(id, { x: 25, z: 25 });
    for (const st of ['st.frozen', 'st.petrified', 'st.phased'])
      assert.equal(w.applyStatus(b, st, { srcId: p.id }), null);
  }
  for (const [id, duration] of [
    ['mob.tide.wisp', 3],
    ['boss.dross.add.mite', 1],
  ] as const) {
    const b = w.spawnEnemy(id, { x: 25, z: 25 });
    assert.equal(w.applyStatus(b, 'st.calcifying', { srcId: p.id }), null);
    assert.equal(w.applyStatus(b, 'st.frozen', { srcId: p.id })?.duration, duration);
  }
});

import { createCompanionBrain } from '../../src/ai';
import { meta, newProfile } from '../../src/meta';
for (const cls of ['priest', 'healer'] as const)
  test(cls + ' companion cleanses an unmoored ally before natural expiration', () => {
    const w = arenaWorld(),
      p = spawnDummy(w, { x: 14, z: 12 }),
      e = caster(w, 'st.unmoored');
    w.alertPack(e, p.id);
    w.tryUseAbility(e, e.defId, { targetId: p.id });
    run(w, 1.65);
    assert.ok(w.hasStatus(p, 'st.unmoored'));
    const healer = w.spawnPartyMember(meta.buildMemberSpec(newProfile(), cls, { isPlayer: false }), { x: 14, z: 14 });
    healer.brain = createCompanionBrain('healer');
    const log = run(w, 2);
    assert.ok(
      log.events.some(
        (ev) => ev.type === 'statusRemoved' && ev.id === p.id && ev.statusId === 'st.unmoored' && !ev.expired,
      ),
    );
  });

for (const [pushAt, shouldFreeze] of [[0.05, true], [1, false]] as const) {
  test(`ground-only freeze after knockback at ${pushAt}s requires a full second of marked ground`, () => {
    const w = arenaWorld();
    const id = 'fixture.ground.freeze';
    const circle = { kind: 'circle', radius: 2 } as const;
    if (!hasAbility(id)) {
      registerAbilities([{
        id, name: 'Frost Ring', description: 'Fixture', targeting: 'none', range: 0,
        telegraph: circle, castTime: 1.2, recovery: 0, cooldown: 0,
        effects: [{ type: 'status', status: 'st.frozen', shape: circle }],
      }]);
      registerEnemies([{ ...getEnemy('mob.ember.acolyte'), id, abilities: [id], brain: 'fixture.none' }]);
    }
    const e = w.spawnEnemy(id, { x: 12, z: 12 });
    const ally = spawnDummy(w, { x: 10, z: 12 });
    const target = spawnDummy(w, { x: 19, z: 13.5 });
    const pos = { ...target.pos };
    assert.ok(w.tryUseAbility(e, id));
    run(w, pushAt);
    w.dealDamage(ally.id, e, 1, { knockback: 8, canCrit: false });
    let covered = 0;
    run(w, 1.25 - pushAt, undefined, () => {
      const mark = e.action?.telegraph;
      if (mark && Math.hypot(pos.x - mark.pos.x, pos.z - mark.pos.z) <= 2 + target.radius) covered += SIM_DT;
    });
    assert.deepEqual(target.pos, pos);
    assert.ok(covered > 0);
    assert.equal(covered >= 1, shouldFreeze);
    assert.equal(w.hasStatus(target, 'st.frozen'), shouldFreeze);
  });
}
