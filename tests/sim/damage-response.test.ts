import assert from 'node:assert/strict';
import test from 'node:test';
import {installContent} from '../../src/content';
import {getAbility} from '../../src/core/registry';
import {SIM_DT,type SimEvent} from '../../src/core/types';
import {World} from '../../src/sim/world';
import {makeTestLayout,makeTestMemberSpec} from '../../src/sim/testing';
import {ofType} from './helpers';

installContent();

function encounter(id:string){
  const world=new World(makeTestLayout(40,40),242);
  const caster=world.spawnPartyMember(makeTestMemberSpec('dps',{abilities:[getAbility(id)]}),{x:16,z:16});
  const targets=[16,15,17].map(x=>world.spawnEnemy('mob.ember.thrall',{x,z:18}));
  for(const unit of [caster,...targets])unit.brain=null;
  for(const target of targets)target.hp=target.baseStats.maxHp=target.stats.maxHp=5000;
  const events:SimEvent[]=[];
  world.onEvent(event=>events.push(event));
  return {world,caster,targets,events};
}

test('Requiem snapshots Verses on release and returns only HP lost, once per pulse',()=>{
  const id='priest.dc.requiem', verses='st.priest.verses';
  const {world,caster,targets,events}=encounter(id);
  caster.hp=1;
  world.applyStatus(caster,verses,{srcId:caster.id,stacks:3});
  world.addShield(targets[2],5000,20,targets[2].id);
  assert.ok(world.tryUseAbility(caster,id,{targetId:targets[0].id}));
  for(let i=0;i<170 && !ofType(events,'drainSettled').length;i++)world.step(SIM_DT);
  assert.equal(world.hasStatus(caster,verses),false);
  const [first]=ofType(events,'drainSettled');
  assert.ok(first?.castId && first.pulseIndex===1);
  assert.deepEqual(first.targets.map(t=>t.id),targets.slice(0,2).map(t=>t.id));
  const heals=ofType(events,'heal').filter(e=>e.abilityId===id);
  assert.deepEqual(heals.map(e=>[e.castId,e.pulseIndex,e.simTick,e.amount]),[[first.castId,1,first.simTick,first.healed]]);
  assert.equal(first.healed,Math.round(.3*first.targets.reduce((sum,t)=>sum+t.amount,0)));
  for(const target of targets.slice(0,2))world.addShield(target,5000,20,target.id);
  for(let i=0;i<31;i++)world.step(SIM_DT);
  assert.equal(ofType(events,'drainSettled').length,1);
  assert.equal(ofType(events,'heal').filter(e=>e.abilityId===id).length,1);
  assert.ok(world.interrupt(caster,{force:true}));
  for(let i=0;i<120;i++)world.step(SIM_DT);
  const hits=ofType(events,'damage').filter(e=>e.abilityId===id);
  assert.deepEqual(hits.filter(e=>e.pulseIndex===2).map(e=>[e.targetId,e.amount]),targets.map(t=>[t.id,0]));
  assert.ok(hits.every(e=>e.pulseIndex===1 || e.pulseIndex===2));
});

test('Dusk Brand returns the actual resource on the same tick as a critical strike',()=>{
  for(const crit of [0,1]){
    const id='dps.ge.brand', {world,caster,targets,events}=encounter(id);
    const balances:number[]=[];
    for(const stats of [caster.baseStats,caster.stats])Object.assign(stats,{crit,resourceRegen:0});
    caster.resource=45;
    world.onEvent(e=>{if(e.type==='criticalRefund')balances.push(caster.resource);});
    assert.ok(world.tryUseAbility(caster,id,{targetId:targets[0].id}));
    for(let i=0;i<120;i++)world.step(SIM_DT);
    const [hit]=ofType(events,'damage').filter(e=>e.abilityId===id);
    assert.equal(hit.crit,Boolean(crit));
    assert.deepEqual(balances,crit?[45]:[]);
    assert.deepEqual(ofType(events,'criticalRefund').map(e=>[e.simTick,e.castId,e.targetId,e.amount]),
      crit?[[hit.simTick,hit.castId,targets[0].id,15]]:[]);
  }
});
