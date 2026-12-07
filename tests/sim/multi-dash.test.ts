import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,ability,dummy,member,resetContent,run} from './helpers';
test('channel visits each nearby hostile once and returns to its starting position',()=>{
 resetContent();const {world}=arena();const circuit=ability('test.circuit',{channel:{duration:1,interval:.2},circuit:{radius:10,maxTargets:3},channelEffects:[{type:'damage',shape:{kind:'target'},amount:{base:50},canCrit:false}]});
 const hero=member(world,'dps',[circuit],5,5,true),a=dummy(world,9,5),b=dummy(world,12,5);const origin={...hero.pos};
 world.tryUseAbility(hero,circuit.id);run(world,.3);assert.ok(hero.pos.x>5);run(world,1);assert.equal(a.hp,a.stats.maxHp-50);assert.equal(b.hp,b.stats.maxHp-50);assert.deepEqual(hero.pos,origin);
});
