import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,dummy,member,resetContent,status} from './helpers';
test('purge removes enemy dispellable buffs and then shields, leaving unrelated statuses alone',()=>{
  resetContent();status({id:'test.buff',kind:'buff',dispellable:true});status({id:'test.debuff',dispellable:true});
  const {world}=arena(),src=member(world,'healer',[],5,5),enemy=dummy(world,8,5);
  world.addShield(enemy,35,10,enemy.id);world.applyStatus(enemy,'test.buff');world.applyStatus(enemy,'test.debuff');
  world.applyEffects(src,[{type:'cleanse',kind:'buff',shape:{kind:'target'},count:2}],{target:enemy});
  assert.ok(!world.hasStatus(enemy,'test.buff'));assert.ok(world.hasStatus(enemy,'test.debuff'));assert.equal(enemy.shield,0);
});
