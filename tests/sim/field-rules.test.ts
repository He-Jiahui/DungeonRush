import assert from 'node:assert/strict';
import test from 'node:test';
import {installContent} from '../../src/content';
import {getAbility} from '../../src/core/registry';
import {SIM_DT,type SimEvent} from '../../src/core/types';
import {World} from '../../src/sim/world';
import {makeTestLayout,makeTestMemberSpec} from '../../src/sim/testing';
import {ofType} from './helpers';

installContent();

function arena(id:string){
  const w=new World(makeTestLayout(40,40),242);
  const caster=w.spawnPartyMember(makeTestMemberSpec('dps',{abilities:[getAbility(id)]}),{x:16,z:16});
  caster.brain=null;
  const events:SimEvent[]=[];
  w.onEvent(e=>events.push(e));
  const step=(n:number)=>{for(let i=0;i<n;i++)w.step(SIM_DT);};
  return {w,caster,events,step};
}

test('the standard sounds one beat when threat rises and skips an empty interval',()=>{
  const id='tank.wc.standard', {w,caster,events,step}=arena(id);
  const enemy=w.spawnEnemy('mob.ember.thrall',{x:18,z:19});enemy.brain=null;
  assert.ok(w.tryUseAbility(caster,id,{point:{x:17,z:19}}));
  for(let i=0;i<100 && !ofType(events,'threatRaised').length;i++)step(1);
  const [first]=ofType(events,'threatRaised');
  assert.deepEqual(first.targets,[enemy.id]);
  assert.equal(enemy.threat[caster.id],10);
  w.teleport(enemy,{x:36,z:36});step(60);
  assert.equal(ofType(events,'threatRaised').length,1);
  w.teleport(enemy,{x:18,z:19});step(30);
  const grants=ofType(events,'threatRaised'),beats=ofType(events,'abilityPulse');
  assert.equal(grants.length,2);
  assert.equal(enemy.threat[caster.id],20);
  assert.ok(first.zoneId && first.castId);
  assert.deepEqual(beats.map(e=>[e.castId,e.zoneId,e.index,e.simTick]),
    grants.map(e=>[e.castId,e.zoneId,e.pulseIndex,e.simTick]));
  assert.ok(beats[1].index>beats[0].index+1);
});

test('coin turns the enemies in earshot and sheds only non-tank threat',()=>{
  const id='rog.sh.coin',{w,caster,events}=arena(id);
  const tank=w.spawnPartyMember(makeTestMemberSpec('tank'),{x:17,z:16});tank.brain=null;
  const aim={x:20,z:20};
  const foes=[26,26.1].map(x=>{
    const enemy=w.spawnEnemy('mob.ember.thrall',{x,z:20});enemy.brain=null;
    w.addThreat(enemy,tank.id,60);w.addThreat(enemy,caster.id,100);return enemy;
  });
  assert.ok(w.tryUseAbility(caster,id,{point:aim}));
  const [coin]=ofType(events,'distraction');
  assert.deepEqual(coin.targets.map(t=>[t.id,t.slowed]),[[foes[0].id,true]]);
  assert.equal(foes[0].yaw,-Math.PI/2);
  assert.deepEqual(foes.map(e=>[e.threat[tank.id],e.threat[caster.id]]),[[60,70],[60,100]]);
});
