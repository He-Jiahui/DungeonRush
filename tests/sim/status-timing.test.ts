import {test} from 'node:test';import assert from 'node:assert/strict';import {arena,dummy,member,resetContent,run,status} from './helpers';
test('an active timing window accelerates existing periodic effects without creating extra stacks',()=>{
 resetContent();status({id:'test.dot',duration:8,dot:{interval:1,amount:{base:10}}});status({id:'test.fast',kind:'buff',timerRate:{status:'test.dot',mult:2}});
 const {world}=arena(),p=member(world,'dps',[],5,5),e=dummy(world,10,5);world.applyStatus(e,'test.dot',{srcId:p.id});run(world,.5);world.applyStatus(p,'test.fast',{srcId:p.id});run(world,.25);assert.equal(e.hp,e.stats.maxHp-10);assert.equal(world.getStatus(e,'test.dot')?.stacks,1);
});
