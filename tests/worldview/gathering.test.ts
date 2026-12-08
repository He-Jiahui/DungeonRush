import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arenaWorld, spawnDummy, run } from '../ai/harness';
import { getEnemy, hasEnemy, registerEnemies } from '../../src/core/registry';
import type { CreatureTrait, IWorld } from '../../src/core/types';
import { makeRng } from '../../src/core/math';
import { rollComposition, compositionCost, formation } from '../../src/run/encounters';
import { BLUEPRINTS } from '../../src/run/dungeons';

function creature(w:IWorld,trait:CreatureTrait, packId=1,x=20) {
  const id='fixture.'+trait;
  const base=getEnemy('mob.ember.thrall');
  if (!hasEnemy(id)) registerEnemies([{...base,id,traits:[trait],brainParams:{summonId:base.id,summonCount:6,splitId:base.id},aggroRadius:1}]);
  return w.spawnEnemy(id,{x,z:20},{packId});
}
test('a seeded elite pool pays the selected cost and ranks face the approach',()=>{
  arenaWorld();
  const table={...BLUEPRINTS[0].tables['ember.pack'],elitePool:[{id:'fixture.elite',cost:5,weight:1}]};
  const roll=rollComposition(table,10,true,makeRng(1));assert.equal(roll[0],'fixture.elite');assert.ok(compositionCost(table,roll)>=8);
  const slots=formation({x:10,z:10},4,makeRng(1),{formation:'ranks',facing:0},['mob.ember.thrall','mob.ember.slinger','mob.ember.thrall','mob.ember.slinger']);assert.ok(slots[0].z-slots[1].z>=4);
});
for(const mode of ['solo','party'] as const){
  test(mode+' collapses without awarding a kill, then rises only once',()=>{
    const w=arenaWorld();w.partyMode=mode;const e=creature(w,'reassemble');const p=spawnDummy(w,{x:20,z:19});
    w.dealDamage(p.id,e,99999);assert.ok(e.alive);assert.equal(e.hp,60);assert.equal(p.meters.kills,0);assert.equal(w.getStatus(e,'st.e.fallen')?.duration,mode==='solo'?6:4);
    run(w,mode==='solo'?7.2:5.2);assert.equal(e.hp,120);w.dealDamage(p.id,e,99999);assert.equal(p.meters.kills,1);
  });
  test(mode+' caps summoned children and clears them on parent reset',()=>{
    const w=arenaWorld();w.partyMode=mode;const e=creature(w,'summoner');const p=spawnDummy(w,{x:20,z:19});w.alertPack(e,p.id);run(w,3.5);
    const adds=w.hostiles().filter(h=>h.tags.includes('summoner:'+e.id));assert.equal(adds.length,mode==='solo'?2:4);assert.ok(adds.every(h=>h.forces===0&&h.packId===1));w.resetHostile(e,true);assert.ok(adds.every(h=>!w.getEntity(h.id)));
  });
  test(mode+' split is delayed and mode limited',()=>{
    const w=arenaWorld();w.partyMode=mode;const e=creature(w,'split');w.kill(e);assert.equal(w.hostiles().length,0);run(w,1.6);assert.equal(w.hostiles().length,mode==='solo'?0:2);
  });
}
test('dormant is targetable and wakes slowly while rooted bodies resist displacement',()=>{
  const w=arenaWorld();const e=creature(w,'dormant');const p=spawnDummy(w,{x:22,z:20});assert.ok(w.hasStatus(e,'st.e.dormant'));assert.equal(w.dealDamage(p.id,e,30,{ignoreArmor:true,canCrit:false}),30);run(w,.5);assert.equal(e.action,null);assert.ok(e.inCombat);assert.ok(!w.hasStatus(e,'st.e.dormant'));
  const r=creature(w,'rooted',2,30);assert.ok(r.knockbackImmune);assert.equal(r.stats.moveSpeed,0);
});

import { chainPack } from '../../src/sim/gathering';
import { validatePatrol } from '../../src/run/patrol';
import { makeRun } from '../run/helpers';
for(const mode of ['solo','party'] as const){
  test(mode+' caller has one interruptible cast and can link at most one pack',()=>{
    const w=arenaWorld();w.partyMode=mode;const p=spawnDummy(w,{x:20,z:19});const e=creature(w,'caller');const satellite=creature(w,'hold',2,35), third=creature(w,'hold',3,37);
    w.alertPack(e,p.id);run(w,1);assert.equal(e.action?.abilityId,'mw.call');assert.equal(satellite.inCombat,false);run(w,1.2);assert.equal(satellite.inCombat,mode==='party');assert.equal(w.hasStatus(e,'st.e.rallied'),mode==='solo');assert.equal(chainPack(w,e,third,p.id),false);
  });
  test(mode+' court pull and delayed ambush preserve planned forces',()=>{
    const bp=BLUEPRINTS[0], [one,two]=bp.packs;assert.equal(one.room,two.room);
    one.ambush=true;one.court={id:'fixture',head:true};two.court={id:'fixture',head:false};
    try{
      const f=makeRun(bp.info.id,{partyMode:mode});const w=f.world,head=w.hostiles().find(h=>h.packId===1000)!,sat=w.hostiles().find(h=>h.packId===1001)!;
      const goal=f.director.state.forcesRequired;assert.equal(w.hostiles().filter(h=>h.packId===1000).length,1);
      w.alertPack(head,f.player.id);f.run(1);assert.equal(w.hostiles().filter(h=>h.packId===1000).length,1);f.run(.4);assert.ok(w.hostiles().filter(h=>h.packId===1000).length>1);assert.equal(f.director.state.forcesRequired,goal);assert.equal(sat.inCombat,false);
      f.run(6.8);assert.equal(sat.inCombat,mode==='party');
    }finally{delete one.ambush;delete one.court;delete two.court;}
  });
}
test('unsafe patrol segments and a fifteenth chained body are rejected',()=>{
  const w=arenaWorld(),p=spawnDummy(w,{x:20,z:19}),e=creature(w,'caller');w.alertPack(e,p.id);
  for(let i=0;i<13;i++)w.spawnEnemy('mob.ember.thrall',{x:20,z:25},{inCombat:true,packId:10});
  assert.equal(chainPack(w,e,creature(w,'hold',2),p.id),false);
  const room={...w.layout.rooms[0],kind:'pack' as const,minX:1,minZ:1,maxX:40,maxZ:40,entry:{x:20,z:10}};
  assert.throws(()=>validatePatrol(w,room,[{x:10,z:10},{x:30,z:10}],.4),/Unsafe/);
  assert.doesNotThrow(()=>validatePatrol(w,room,[{x:10,z:25},{x:30,z:25}],.4));
});
test('interruption cancels a summon and a phase, bond respects kinship and a stunned aura lapses',()=>{
  const w=arenaWorld(),p=spawnDummy(w,{x:20,z:19}),s=creature(w,'summoner');w.alertPack(s,p.id);run(w,.3);assert.ok(w.interrupt(s));run(w,3);assert.equal(w.hostiles().length,1);
  const phase=creature(w,'phase');w.alertPack(phase,p.id);run(w,6,()=>w.hasStatus(phase,'st.phased'));assert.ok(w.interrupt(phase));assert.ok(!w.hasStatus(phase,'st.phased'));
  w.bloodKinship=true;const a=creature(w,'bond'),b=creature(w,'bond');w.kill(a);assert.ok(w.hasStatus(b,'st.e.unleashedStride'));assert.equal(b.stats.damageDealtMult,b.baseStats.damageDealtMult);
  const aura=creature(w,'aura');w.alertPack(aura,p.id);run(w,.1);assert.ok(w.hasStatus(b,'st.e.heldline'));w.applyStatus(aura,'st.staggered',{duration:2});run(w,1.2);assert.ok(!w.hasStatus(b,'st.e.heldline'));
});
