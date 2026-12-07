import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,dummy,member,resetContent,run} from './helpers';
import {SIM_DT} from '../../src/core/types';

test('a follower pursues the current target at its speed limit and returns when the target is lost',()=>{
  resetContent();const {world}=arena();
  const owner=member(world,'dps',[],5,5,true),foe=dummy(world,15,5);
  const zone=world.spawnZone({ownerId:owner.id,team:owner.team,pos:owner.pos,def:{type:'zone',at:'self',shape:{kind:'circle',radius:1},duration:20,followSpeed:3,onTick:[]}});
  owner.targetId=foe.id;run(world,1);
  assert.ok(Math.abs(zone.shape.pos.x-8)<1e-7);assert.equal(world.party(true).length,1);
  owner.targetId=null;run(world,1+SIM_DT);assert.deepEqual(zone.shape.pos,owner.pos);
});
