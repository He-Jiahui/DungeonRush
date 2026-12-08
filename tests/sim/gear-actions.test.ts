import test from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {World} from '../../src/sim/world';
import {makeTestLayout,makeTestMemberSpec,registerTestDummy} from '../../src/sim/testing';
installContent();
const dummy=registerTestDummy();
test('Crowded Shield counts distinct successful victims once per release before its cooldown',()=>{
  for(const [count,pct] of [[1,3],[3,9],[5,12]]){
    const w=new World(makeTestLayout(24,24),303), p=w.layout.spawn;
    const e=w.spawnPartyMember(makeTestMemberSpec('tank',{gearBuild:{pure:false,specials:[{id:'sp.absorb.crowded-shield',factor:1,icd:8}]}}),p);
    for(let i=0;i<count;i++)w.spawnEnemy(dummy,{x:p.x+i+1,z:p.z});
    const taunt={type:'taunt',shape:{kind:'circle',radius:8},duration:4} as const;
    w.applyEffects(e,[taunt,taunt]); // Duplicate victims in one action still count only once.
    assert.ok(Math.abs(e.shield/e.stats.maxHp*100-pct)<1e-8);
    w.applyEffects(e,[taunt]);assert.equal(w.gear.counts(e).get('sp.absorb.crowded-shield'),1);
    for(let t=0;t<301;t++)w.step(1/60);assert.equal(e.shield,0);
    w.applyEffects(e,[taunt]);assert.equal(e.shield,0);
    for(let t=0;t<181;t++)w.step(1/60);w.applyEffects(e,[taunt]);assert.ok(e.shield>0);
  }
});
test('no-post Stormnail hits enemies through 3 m of the target; no-fiend Cinderheart bites only the target',()=>{
  for(const [set,area] of [['galecarver.thunderhead.set',true],['ashbinder.fiendleash.set',false]] as const){
    const w=new World(makeTestLayout(32,32),303), p=w.layout.spawn;
    const e=w.spawnPartyMember(makeTestMemberSpec('dps',{loadout:{heavy:'test.heavy'},gearBuild:{pure:false,set,crown:1,specials:[]}}),p);
    const victims=[0,3,3.1].map(dx=>w.spawnEnemy(dummy,{x:p.x+5+dx,z:p.z}));
    w.gear.signal(e,{kind:'onDetonate',ability:'test.heavy',target:victims[0]});
    assert.deepEqual(victims.map(a=>a.hp<a.stats.maxHp),[true,area,false]);
  }
});

test('the first taunting ground pulse counts the whole group before the shield cooldown starts',()=>{
  const w=new World(makeTestLayout(24,24),99), p=w.layout.spawn;
  const e=w.spawnPartyMember(makeTestMemberSpec('tank',{gearBuild:{pure:false,specials:[{id:'sp.absorb.crowded-shield',factor:1,icd:8}]}}),p);
  for(let i=1;i<=3;i++)w.spawnEnemy(dummy,{x:p.x+i,z:p.z});
  w.applyEffects(e,[{type:'zone',at:'self',shape:{kind:'circle',radius:6},duration:2,interval:1,onTick:[{type:'taunt',shape:{kind:'target'},duration:1.2}]}]);
  w.step(1/60);assert.ok(Math.abs(e.shield/e.stats.maxHp-.09)<1e-8);assert.equal(w.gear.counts(e).get('sp.absorb.crowded-shield'),1);
});
