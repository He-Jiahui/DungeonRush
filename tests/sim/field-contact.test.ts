import test from 'node:test';
import assert from 'node:assert/strict';
import {SIM_DT,type ZoneEffect} from '../../src/core/types';
import {HitStop} from '../../src/game/feel';
import {ability,arena,dummy,member,ofType,resetContent} from './helpers';

test('a damaging field reports one beat for real damage and absorption, and skips empty beats',()=>{
  resetContent();
  const {world,events}=arena();
  const field:ZoneEffect={type:'zone',at:'aim',shape:{kind:'circle',radius:3},interval:.25,duration:2,
    onTick:[{type:'damage',shape:{kind:'target'},amount:{base:16},school:'frost',canCrit:false,feel:'large'}]};
  const def=ability('test.field-contact',{range:15,targeting:'ground',effects:[field]});
  const owner=member(world,'dps',[def],12,9);
  const open=dummy(world,12,15),shielded=dummy(world,13,15);
  world.addShield(shielded,500,6,shielded.id);
  assert.ok(world.tryUseAbility(owner,def.id,{point:{x:12,z:15}}));
  const step=(count:number)=>{for(let i=0;i<count;i++)world.step(SIM_DT);};
  step(2);
  const initial=ofType(events,'damage').filter(e=>e.abilityId===def.id);
  assert.equal(initial.length,2);
  assert.ok(initial[0].amount>0 && initial[1].amount===0 && initial[1].absorbed>0);
  const [beat]=ofType(events,'abilityPulse');
  assert.ok(beat.zoneId && beat.castId);
  assert.equal(beat.damageSchool,'frost');
  for(const hit of initial)assert.deepEqual([hit.simTick,hit.zoneId,hit.castId,hit.pulseIndex],[beat.simTick,beat.zoneId,beat.castId,beat.index]);
  world.teleport(open,{x:25,z:25});world.teleport(shielded,{x:27,z:25});
  step(30);
  assert.equal(ofType(events,'abilityPulse').length,1);
  world.teleport(shielded,{x:13,z:15});step(15);
  const beats=ofType(events,'abilityPulse');
  assert.equal(beats.length,2);
  assert.ok(beats[1].index>beat.index+1);
  const stop=new HitStop();
  stop.onEvents(initial,{playerId:owner.id});
  stop.onEvents(initial,{playerId:open.id});
  assert.equal(stop.active,false);
  stop.onEvents([{...initial[0],pulseIndex:undefined,primary:true}],{playerId:owner.id});
  assert.ok(stop.active);
});
