import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorld} from '../../src/sim';
import {makeTestLayout,makeTestMemberSpec,registerTestDummy} from '../../src/sim/testing';
import { SIM_DT, type Shape, type ZoneEffect, type SimEvent } from '../../src/core/types';
import {installContent} from '../../src/content';
import {allHazards} from '../../src/bosses/mechanics';
import {getAbility} from '../../src/core/registry';
import {GROUNDSWELL_ZONE} from '../../src/run/affixes';
import {runEffects} from '../../src/sim/effects';
import {meta, newProfile} from '../../src/meta';
import {World} from '../../src/sim/world';
installContent();
const ids=['e.crusher.quake','e.thrall.cleave','e.sentinel.sweep','affix.groundswell','boss.abbot.undertow','boss.ysolde.ripple','boss.bellwarden.toll','boss.bellwarden.ropes'];
function arena(){const w=createWorld({layout:makeTestLayout(70,70),seed:17}) as World;
 const p=w.spawnPartyMember(makeTestMemberSpec('dps'),{x:30,z:33},0),boss=w.spawnEnemy(registerTestDummy(),{x:30,z:30});return {w,p,boss};}
test('air lasts thirty ticks, has no invulnerability, and takes twenty-one grounded ticks to recharge',()=>{
 const {w,p}=arena(); p.intent.jump=true;w.step(SIM_DT);assert.ok(p.air!>0);assert.equal(p.invulnerable,false);
 for(let i=1;i<30;i++)w.step(SIM_DT);assert.equal(p.air,0);
 for(let i=0;i<21;i++){p.intent.jump=true;w.step(SIM_DT);assert.equal(p.air,0);}
 p.intent.jump=true;w.step(SIM_DT);assert.ok(p.air!>0);
});
test('Longcast jumps out of Planted Stance once every other root is clear', () => {
  const {w,boss} = arena();
  const kit = meta.buildMemberSpec(newProfile(), 'hawkreeve', {isPlayer:true, spec:1,
    loadout:['hawk.lc.plant', 'hawk.lc.quiver', 'hawk.lc.stake', 'hawk.lc.whistle']});
  const hawk = w.spawnPartyMember(kit, {x:25,z:25}, 0);
  assert.ok(w.tryUseAbility(hawk, 'hawk.lc.plant'));
  for (let i = 0; i < 36; i++) w.step(SIM_DT);
  assert.ok(hawk.rooted && w.hasStatus(hawk, 'st.hawk.plant'));

  // Main's worldview rule (74ed7e1): hostile control on a party member only lands through a completed, warned windup.
  // Apply the second root through that warned path so it still represents an external hostile root.
  w.applyStatusInternal(hawk, 'st.hawk.root', boss.id, undefined, undefined, 1, true);
  hawk.intent.jump = true;
  w.step(SIM_DT);
  assert.ok(!hawk.air && w.hasStatus(hawk, 'st.hawk.plant'));
  w.removeStatus(hawk, 'st.hawk.root');
  w.step(SIM_DT); // The buffered jump now has only the stance root to clear.
  assert.ok(hawk.air! > 0, 'take off while Planted Stance is still active');
  assert.equal(w.hasStatus(hawk, 'st.hawk.plant'), false);
  assert.equal(hawk.rooted, false);
});
for(const id of ids)test(`${id}: low hit and all riders miss only inside the jump window or outside the footprint`,()=>{
 const zone=id==='affix.groundswell'?GROUNDSWELL_ZONE:allHazards().find(h=>h.abilityId===id)?.zone;
 const effects=zone?undefined:getAbility(id).effects;
 const shape=zone?.shape ?? (effects![0] as {shape:Shape}).shape;
 assert.equal(shape.plane,'ground');
 function impact(air:number,outside=false){const {w,p,boss}=arena();const events:SimEvent[]=[];w.onEvent(e=>events.push(e));
   p.pos={x:30,z:30+(shape.kind==='ring'?(shape.inner+shape.outer)/2:shape.kind==='line'?3:1)};if(outside)p.pos.x=60;
   p.air=air;const before=p.hp;
   if(zone){w.spawnZone({ownerId:boss.id,team:'hostile',abilityId:id,pos:boss.pos,def:{...zone,delay:0} as ZoneEffect});w.step(SIM_DT);}
   else runEffects(w,effects!,{caster:boss,target:p,aimPoint:p.pos,origin:boss.pos,yaw:0,abilityId:id,amountMult:1},w.newSerial());
   return {lost:before-p.hp,burn:p.statuses.length,knock:Math.hypot(w.rt(p).knock.x,w.rt(p).knock.z),clear:events.filter(e=>e.type==='dodged'&&e.how==='jump').length};
 }
 assert.ok(impact(0).lost>0);assert.ok(impact(.49).lost>0);assert.equal(impact(0,true).lost,0);
 assert.deepEqual(impact(.25),{lost:0,burn:0,knock:0,clear:1});
});
