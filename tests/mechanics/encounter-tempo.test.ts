import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { getAbility } from '../../src/core/registry';
import { SIM_DT, type PartyMode } from '../../src/core/types';
import { WEAK_LINK } from '../../src/mechanics/pressure';
import { World } from '../../src/sim/world';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';

before(installContent);
for (const mode of ['party','solo'] as PartyMode[]) {
  test(`${mode}: boss mark resolves once, then a stationary warning gives the marked seat time to escape`, () => {
    const w = new World(makeTestLayout(80, 80), 242);
    w.partyMode = mode;
    const spawn = { x: 14, z: 14 };
    const member = () => w.spawnPartyMember(makeTestMemberSpec('dps', {isPlayer: true, abilities: []}), spawn);
    const hero = member(), ally = member();
    const boss = w.spawnEnemy('boss.vharn', {x: 18, z: 14});
    boss.brain = null;
    const def = boss.abilities.find(a => a.def.id === WEAK_LINK)!.def;
    const registered = getAbility(WEAK_LINK);
    assert.ok(def.cooldown < registered.cooldown);
    assert.equal(def.castTime, registered.castTime);
    assert.equal(registered.effects.some(e => e.type === 'zone'), false);
    assert.ok(w.tryUseAbility(boss, WEAK_LINK, {targetId: hero.id, point:spawn}));
    const tick = () => w.step(SIM_DT);
    for (let i = 0; i < 240 && !w.zones.length; i++) tick();
    const zone = w.zones.find(z => z.abilityId === 'mech.mark-aftershock')!;
    assert.equal(zone.ownerId, boss.id);
    assert.equal(zone.shape.radius, 6.5);
    assert.equal(zone.delay, mode === 'party' ? 1.8 : 2.2);
    const center = {...zone.shape.pos};
    const afterMark = hero.hp, beforeBurst = ally.hp;
    w.teleport(hero, {x:center.x + 9, z:center.z});
    tick();
    assert.deepEqual(zone.shape.pos, center);
    for (let i = 0; i < 150 && w.zones.includes(zone); i++) tick();
    assert.equal(hero.hp, afterMark);
    assert.ok(ally.hp < beforeBurst);
  });
}
