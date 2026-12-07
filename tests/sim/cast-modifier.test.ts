import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,ability,dummy,member,resetContent,status} from './helpers';

test('a one-use cast modifier survives invalid targeting and does not mutate the equipped ability',()=>{
  resetContent();
  const bolt=ability('test.bolt',{targeting:'enemy',cost:30,castTime:1,range:4,effects:[{type:'damage',shape:{kind:'target'},amount:{base:20},canCrit:false}]});
  status({id:'test.haste',kind:'buff',castModifier:{ability:bolt.id,cost:0,castTime:0,potency:2,consume:true}});
  const {world}=arena(),src=member(world,'dps',[bolt],5,5,true);src.resource=0;
  world.applyStatus(src,'test.haste');assert.equal(world.tryUseAbility(src,bolt.id),false);assert.ok(world.hasStatus(src,'test.haste'));
  const foe=dummy(world,7,5);const hp=foe.hp;
  assert.ok(world.tryUseAbility(src,bolt.id,{targetId:foe.id}));assert.equal(hp-foe.hp,40);
  assert.equal(world.hasStatus(src,'test.haste'),false);assert.equal(world.canUse(src,bolt.id),'cost');
  assert.equal(src.abilities[0].def.cost,30);assert.equal(src.abilities[0].def.castTime,1);
});
