import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installContent } from '../../src/content';
import { SIM_DT } from '../../src/core/types';
import { meta,newProfile } from '../../src/meta';
import { createWorld } from '../../src/sim';
import { makeTestLayout } from '../../src/sim/testing';
installContent();

test('Springpost makes one Sunshower instant for a target inside, preserving it when healing outside',()=>{
  const world=createWorld({layout:makeTestLayout(44,44),seed:3}),profile=newProfile();
  const actor=world.spawnPartyMember(meta.buildMemberSpec(profile,'galecarver',{isPlayer:true,spec:1,loadout:['gale.rp.spring','gale.rp.sunshower','gale.rp.cloak','gale.rp.lull']}),{x:20,z:20});
  const patient=world.spawnPartyMember(meta.buildMemberSpec(profile,'tank',{isPlayer:false}),{x:16,z:15});
  const starts:number[]=[];world.onEvent(ev=>{if(ev.type==='abilityStart'&&ev.abilityId==='gale.rp.sunshower')starts.push(ev.castTime);});
  const wait=()=>{for(let i=0;i<65;i++)world.step(SIM_DT);};
  assert.ok(world.tryUseAbility(actor,'gale.rp.spring',{point:{x:27,z:20}}));wait();
  const cast=()=>{actor.resource=100;assert.ok(world.tryUseAbility(actor,'gale.rp.sunshower',{targetId:patient.id}));wait();};
  cast();world.teleport(patient,{x:27,z:20});cast();cast();assert.ok(starts[0]>0);assert.equal(starts[1],0);assert.equal(starts[2],starts[0]);
});
