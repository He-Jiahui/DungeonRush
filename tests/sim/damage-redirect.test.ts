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

test('adjacent next-hit marks both settle once and only the linked bearer heals',()=>{
  resetContent();
  for(const id of ['test.first','test.second'])status({id,kind:'buff',nextHit:{multiplier:2}});
  status({id:'test.share',kind:'buff',convert:{event:'damage',pct:.25}});
  const {world}=arena(),src=member(world,'dps',[],4,4),ally=member(world,'dps',[],5,4),enemy=dummy(world,6,4);
  for(const id of ['test.first','test.second'])world.applyStatus(src,id,{srcId:src.id});
  world.applyStatus(ally,'test.share',{srcId:src.id});
  ally.hp-=200;
  const before=ally.hp;
  const hit=()=>world.dealDamage(src.id,enemy,40,{canCrit:false,ignoreArmor:true});
  assert.equal(hit(),160);
  assert.equal(ally.hp-before,40);
  world.removeStatus(ally,'test.share');
  assert.equal(hit(),40);
  assert.equal(ally.hp-before,40);
});
