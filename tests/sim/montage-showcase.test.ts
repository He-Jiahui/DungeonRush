import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {showcaseA} from '../../src/montage/showcases';
import {applyMontage} from '../../src/montage/compile';
import {validateMontage} from '../../src/montage/validate';
import type {SkillMontage} from '../../src/montage/model';
import {makeTestAbility} from '../../src/sim/testing';
import {arena,member,dummy,ofType,resetContent,run} from './helpers';

beforeEach(resetContent);
function stage(m:SkillMontage){
  validateMontage(m);
  const {world,events}=arena();
  const def=applyMontage(makeTestAbility(m.id),m);
  const actor=member(world,'dps',[def],10,10,true),target=dummy(world,10,11.5);
  assert.ok(world.tryUseAbility(actor,def.id,{targetId:target.id,yaw:0}));
  return {world,actor,target,events};
}
test('showcase A: second contact alone gates the finisher',()=>{
  for(const connected of [true,false]){
    const {world,actor,target,events}=stage(showcaseA());
    run(world,.4);
    if(!connected)world.teleport(target,{x:10,z:18},0);
    run(world,.25);
    world.teleport(target,{x:10,z:11.5},0);
    run(world,1);
    assert.deepEqual(ofType(events,'damage').map(e=>e.timelineKey),connected?['hit1','hit2','hit3']:['hit1']);
    assert.deepEqual(events.filter(e=>e.type.startsWith('ability')).map(e=>e.type),['abilityStart','abilityRelease','abilityEnd']);
    assert.equal(actor.action,null);
  }
});
