import assert from 'node:assert/strict';
import test from 'node:test';
import {installContent} from '../../src/content';
import {getAbility} from '../../src/core/registry';
import {SIM_DT,type SimEvent} from '../../src/core/types';
import {World} from '../../src/sim/world';
import {makeTestLayout,makeTestMemberSpec} from '../../src/sim/testing';
import {ofType} from './helpers';

installContent();
function arena(ids:string[]){
  const world=new World(makeTestLayout(40,40),242);
  const caster=world.spawnPartyMember(makeTestMemberSpec('dps',{abilities:ids.map(getAbility)}),{x:16,z:16});
  caster.brain=null;
  const events:SimEvent[]=[];
  world.onEvent(e=>events.push(e));
  return {world,caster,events,step:(ticks:number)=>{for(let i=0;i<ticks;i++)world.step(SIM_DT);}};
}

test('return strike keeps its release point and measures the line to the caster at catch',()=>{
  const id='pal.gv.thrown',{world,caster,events,step}=arena([id]);
  const foes=[[16,24],[19,20],[16,20]].map(([x,z])=>{
    const e=world.spawnEnemy('mob.ember.thrall',{x,z});
    e.brain=null;e.hp=e.stats.maxHp=e.baseStats.maxHp=5000;return e;
  });
  assert.ok(world.tryUseAbility(caster,id,{targetId:foes[0].id}));
  const [launch]=ofType(events,'weaponReturn');
  assert.equal(launch.phase,'launch');
  world.teleport(caster,{x:22,z:16});world.teleport(foes[0],{x:33,z:33});
  step(13);
  const [,caught]=ofType(events,'weaponReturn');
  assert.deepEqual(caught.from,launch.from);
  assert.deepEqual(caught.to,caster.pos);
  assert.equal(caught.castId,launch.castId);
  assert.equal(caught.simTick!-launch.simTick!,12);
  assert.deepEqual(ofType(events,'damage').filter(e=>e.simTick===caught.simTick && e.abilityId===id)
    .map(e=>e.targetId),[foes[1].id]);
});

test('Rearm primes the next matching cast and leaves an earlier trap on its own timer',()=>{
  const ready='snare.gl.rearm',pit='snare.gl.pit';
  const {world,caster,events,step}=arena([pit,ready]);
  const point={x:18,z:21};
  assert.ok(world.tryUseAbility(caster,pit,{point}));
  const first=world.zones[0];
  assert.ok(first.def.trap);
  world.endAction(caster);
  assert.ok(world.tryUseAbility(caster,ready));
  world.endAction(caster);
  assert.ok(world.tryUseAbility(caster,pit,{point:{x:25,z:16}}));
  const second=world.zones[1];
  step(2);
  assert.ok(first.delayLeft>0);
  assert.equal(second.delayLeft,0);
  const [quick]=ofType(events,'trapQuickened');
  assert.equal(quick.zoneId,second.id);
  const [armed]=ofType(events,'zoneArmed');
  assert.deepEqual([armed.id,armed.castId,armed.simTick],[quick.zoneId,quick.castId,quick.simTick]);
});
