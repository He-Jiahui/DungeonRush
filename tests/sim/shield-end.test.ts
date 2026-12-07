import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,dummy,member,resetContent,run,status} from './helpers';

for(const reason of ['broken','expired'] as const)test(`shield end releases its area effect once when ${reason}`,()=>{
  resetContent();status({id:'test.chill',maxStacks:5});
  const {world}=arena(),caster=member(world,'healer',[],4,4),bearer=member(world,'tank',[],16,16),enemy=dummy(world,17,16);
  world.applyEffects(caster,[{type:'shield',shape:{kind:'target'},duration:1,amount:{base:20},onEnd:[{type:'status',status:'test.chill',shape:{kind:'circle',radius:3}}]}],{target:bearer});
  if(reason==='broken')world.dealDamage(enemy.id,bearer,100,{raw:true,ignoreArmor:true});
  run(world,2);assert.equal(world.getStatus(enemy,'test.chill')?.stacks,1);assert.equal(bearer.shield,0);
});
