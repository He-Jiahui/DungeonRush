import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,dummy,member,resetContent,status} from './helpers';
test('redirection splits a hit once, including when the two protectors cover each other',()=>{
  resetContent();status({id:'test.cover',kind:'buff',redirect:{pct:.4}});
  const {world}=arena(),a=member(world,'dps',[],5,5),b=member(world,'dps',[],7,5),enemy=dummy(world,11,5);
  world.applyStatus(a,'test.cover',{srcId:b.id});world.applyStatus(b,'test.cover',{srcId:a.id});
  const before=[a.hp,b.hp];world.dealDamage(enemy.id,a,100,{raw:true,ignoreArmor:true});
  assert.deepEqual([before[0]-a.hp,before[1]-b.hp],[60,40]);
});
