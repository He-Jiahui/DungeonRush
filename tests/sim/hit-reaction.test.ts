import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,dummy,member,resetContent,status} from './helpers';

test('a struck ward counters the attacker once without recursive retaliation',()=>{
  resetContent();status({id:'test.thorns',kind:'buff',onStruck:[{type:'damage',shape:{kind:'target'},amount:{base:16},canCrit:false}]});
  const {world}=arena(),holder=member(world,'dps',[],5,5),foe=dummy(world,6,5);
  world.applyStatus(holder,'test.thorns');world.applyStatus(foe,'test.thorns');const hp=foe.hp;
  world.dealDamage(foe.id,holder,40,{raw:true,ignoreArmor:true});assert.equal(hp-foe.hp,16);
});
