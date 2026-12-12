import {test} from 'node:test';import assert from 'node:assert/strict';import {arena,dummy,member,resetContent,run,status} from './helpers';
test('an active timing window accelerates existing periodic effects without creating extra stacks',()=>{
 resetContent();status({id:'test.dot',duration:8,dot:{interval:1,amount:{base:10}}});status({id:'test.fast',kind:'buff',timerRate:{status:'test.dot',mult:2}});
 const {world}=arena(),p=member(world,'dps',[],5,5),e=dummy(world,10,5);world.applyStatus(e,'test.dot',{srcId:p.id});run(world,.5);world.applyStatus(p,'test.fast',{srcId:p.id});run(world,.25);assert.equal(e.hp,e.stats.maxHp-10);assert.equal(world.getStatus(e,'test.dot')?.stacks,1);
});

test('a pulse can replace a later status without ticking the replacement in the same step', () => {
  resetContent();
  status({id:'test.first', duration:1, dot:{interval:.1,amount:{base:5}}});
  status({id:'test.second', duration:1, dot:{interval:.1,amount:{base:20}}});
  const {world}=arena(), p=member(world,'dps',[],5,5), e=dummy(world,10,5);
  world.applyStatus(e,'test.first',{srcId:p.id});
  world.applyStatus(e,'test.second',{srcId:p.id});
  world.onEvent(ev=>{
    if(ev.type==='damage' && ev.dot && ev.amount===5) {
      world.removeStatus(e,'test.second');
      world.applyStatus(e,'test.second',{srcId:p.id});
    }
  });
  run(world,.1);
  assert.equal(e.hp,e.stats.maxHp-5);
  assert.equal(world.getStatus(e,'test.second')?.tickLeft,.1);
});
