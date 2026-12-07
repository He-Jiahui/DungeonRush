import {test} from 'node:test';import assert from 'node:assert/strict';import {arena,dummy,member,resetContent,run,status} from './helpers';
test('a planted ward prevents knockback and new harmful statuses until movement breaks it',()=>{
 resetContent();status({id:'test.plant',kind:'buff',knockbackImmune:true,blockDebuffs:true,endOnMove:true});status({id:'test.slow',slow:.5});const {world}=arena(),p=member(world,'dps',[],5,5,true),e=dummy(world,6,5);world.applyStatus(p,'test.plant');world.applyStatus(p,'test.slow',{srcId:e.id});assert.ok(!world.hasStatus(p,'test.slow'));world.dealDamage(e.id,p,25,{knockback:4});run(world,.3);assert.deepEqual(p.pos,{x:5,z:5});p.intent.move={x:0,z:1};run(world,.1);assert.ok(!world.hasStatus(p,'test.plant'));
});
