import assert from 'node:assert/strict';
import test from 'node:test';
import {installContent} from '../../src/content';
import {getAbility} from '../../src/core/registry';
import {SIM_DT,type SimEvent} from '../../src/core/types';
import {World} from '../../src/sim/world';
import {makeTestLayout,makeTestMemberSpec} from '../../src/sim/testing';
import {ofType} from './helpers';

installContent();
function party(id:string){
  const w=new World(makeTestLayout(40,40),242);
  const units=[[16,16],[16,13],[17,18]].map(([x,z])=>{
    const member=w.spawnPartyMember(makeTestMemberSpec('dps',{abilities:[getAbility(id)]}),{x,z});
    member.brain=null;
    return member;
  });
  const events:SimEvent[]=[];
  w.onEvent(e=>events.push(e));
  const step=(n:number)=>{for(let i=0;i<n;i++)w.step(SIM_DT);};
  return {w,units,events,step};
}

test('protection follows the rear half of the formation on each pulse, then expires after interruption',()=>{
  const id='pal.ba.lifted',{w,units:[caster,behind,ahead],step,events}=party(id);
  assert.ok(w.tryUseAbility(caster,id,{yaw:0,point:{x:16,z:20}}));
  step(20);
  assert.ok(w.hasStatus(caster,'st.pal.front') && w.hasStatus(behind,'st.pal.cover'));
  assert.equal(w.hasStatus(ahead,'st.pal.cover'),false);
  w.teleport(behind,{x:16,z:21});w.teleport(ahead,{x:17,z:14});
  step(30);
  assert.equal(w.hasStatus(behind,'st.pal.cover'),false);
  assert.ok(w.hasStatus(ahead,'st.pal.cover'));
  assert.ok(w.interrupt(caster,{force:true}));
  const pulses=ofType(events,'abilityPulse').length;
  step(25);
  assert.equal(w.hasStatus(caster,'st.pal.front'),false);
  assert.equal(w.hasStatus(ahead,'st.pal.cover'),false);
  assert.equal(ofType(events,'abilityPulse').length,pulses);
});

test('a full-health candle pulse is visible only while it restores Piety',()=>{
  const id='priest.vk.candle',{w,units:[caster],step,events}=party(id);
  caster.baseStats.resourceRegen=caster.stats.resourceRegen=0;
  assert.ok(w.tryUseAbility(caster,id,{point:{...caster.pos}}));
  for(let i=0;i<180 && !w.zones.length;i++)step(1);
  assert.ok(w.zones.length);
  caster.resource=caster.stats.maxResource-1;
  events.length=0;
  step(130);
  const gain=ofType(events,'resourceRestored'),pulses=ofType(events,'abilityPulse').filter(e=>e.zoneId);
  assert.equal(gain.length,1);
  assert.equal(gain[0].amount,1);
  assert.ok(gain[0].castId && gain[0].zoneId && gain[0].pulseIndex);
  assert.deepEqual(pulses.map(e=>[e.castId,e.zoneId,e.index,e.simTick]),
    [[gain[0].castId,gain[0].zoneId,gain[0].pulseIndex,gain[0].simTick]]);
  assert.equal(ofType(events,'heal').length,0);
});
