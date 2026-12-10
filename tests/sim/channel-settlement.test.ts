import assert from 'node:assert/strict';
import test from 'node:test';
import {installContent} from '../../src/content';
import {getAbility} from '../../src/core/registry';
import {SIM_DT,type SimEvent} from '../../src/core/types';
import {makeTestLayout,makeTestMemberSpec} from '../../src/sim/testing';
import {World} from '../../src/sim/world';
import {ofType} from './helpers';

installContent();
function encounter(id:string) {
  const w=new World(makeTestLayout(60,60),242);
  const caster=w.spawnPartyMember(makeTestMemberSpec('dps',{abilities:[getAbility(id)]}),{x:20,z:20});
  const target=w.spawnEnemy('mob.ember.thrall',{x:20,z:39});
  caster.brain=target.brain=null;
  const events:SimEvent[]=[];
  w.onEvent(event=>events.push(event));
  const until=(condition:()=>boolean)=>{
    for(let i=0;i<360 && !condition();i++)w.step(SIM_DT);
    assert.ok(condition(),`${id}: expected simulation beat`);
  };
  return {w,caster,target,events,until};
}

test('an empty channel beat stays quiet and the next occupied beat counts a fully absorbed hit',()=>{
  const id='dps.st.gyre',{w,caster,target,events,until}=encounter(id);
  assert.ok(w.tryUseAbility(caster,id));
  until(()=>caster.action?.pulseIndex===1);
  assert.deepEqual(ofType(events,'abilityPulse'),[]);
  w.teleport(target,{x:20,z:22});
  w.addShield(target,1000,10,target.id);
  until(()=>caster.action?.pulseIndex===2);
  const [pulse]=ofType(events,'abilityPulse'),[hit]=ofType(events,'damage');
  assert.ok(pulse.castId && hit.amount===0 && hit.absorbed>0);
  assert.deepEqual([pulse.index,pulse.castId,pulse.simTick],[2,hit.castId,hit.simTick]);
  assert.equal(hit.pulseIndex,2);
  assert.ok(events.indexOf(hit)<events.indexOf(pulse));
});

test('a healing channel emits a beat only for effective healing',()=>{
  const id='priest.ult',{w,caster,events,until}=encounter(id);
  assert.ok(w.tryUseAbility(caster,id));
  until(()=>caster.action?.pulseIndex===1);
  assert.deepEqual(ofType(events,'abilityPulse'),[]);
  caster.hp-=100;
  until(()=>caster.action?.pulseIndex===2);
  const [pulse]=ofType(events,'abilityPulse'),[heal]=ofType(events,'heal');
  assert.ok(heal.amount>0);
  assert.deepEqual([pulse.index,pulse.castId,pulse.simTick],[2,heal.castId,heal.simTick]);
});

test('an arrow released by an interrupted channel carries its launch index to its later contact',()=>{
  const id='snare.fs.quick',{w,caster,target,events,until}=encounter(id);
  assert.ok(w.tryUseAbility(caster,id,{targetId:target.id}));
  until(()=>ofType(events,'projectileSpawn').length===1);
  assert.ok(w.interrupt(caster,{force:true}));
  until(()=>ofType(events,'projectileEnd').length>0);
  const [release]=ofType(events,'projectileSpawn'),[hit]=ofType(events,'damage'),[end]=ofType(events,'projectileEnd');
  assert.deepEqual(ofType(events,'abilityPulse').map(e=>[e.index,e.simTick]),[[1,release.simTick]]);
  assert.ok(hit.simTick!>release.simTick!);
  for(const event of [release,hit,end])assert.deepEqual([event.castId,event.pulseIndex],[release.castId,1]);
});
