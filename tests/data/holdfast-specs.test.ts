import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { meta, newProfile } from '../../src/meta';
import { createWorld } from '../../src/sim';
import { makeTestLayout, registerTestDummy } from '../../src/sim/testing';
installContent();
test('Warcaller can equip two Bulwark skills, redirect damage, and guard without moving', () => {
  const kit = meta.buildMemberSpec(newProfile(), 'tank', {isPlayer:true, spec:2, loadout:['tank.wc.call','tank.wc.standard','tank.bw.mate','tank.bw.chain']});
  const world = createWorld({seed: 1, layout:makeTestLayout(25,25)});
  const player = world.spawnPartyMember(kit,{x:6,z:7},0);
  const ally = world.spawnPartyMember({...kit,isPlayer:false},{x:8,z:7},0);
  const enemy = world.spawnEnemy(registerTestDummy(),{x:12,z:7});
  player.resource = 100;
  assert.ok(world.tryUseAbility(player,'tank.bw.mate',{targetId:ally.id}));
  const hp=player.hp;world.dealDamage(enemy.id,ally,120,{raw:true});assert.ok(player.hp<hp);
  const pos={...player.pos};assert.ok(world.tryUseAbility(player,'tank.wc.set'));assert.deepEqual(player.pos,pos);assert.ok(!player.invulnerable);
  assert.equal(kit.abilities.some(a=>a.id==='tank.br.split'),false);
});
