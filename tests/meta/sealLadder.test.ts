import test from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { makeRng } from '../../src/core/math';
import { MAX_SEAL_DEPTH } from '../../src/core/sealDepth';
import { GRADE, dropLevel, itemLevelParts, setBaseLevel } from '../../src/data/gear/budget';
import { SETS } from '../../src/data/gear/powers';
import { itemRecord } from '../../src/data/gear/record';
import { shownLevel } from '../../src/data/gear/lines';
import { newProfile, parseProfile, sanitizeItem } from '../../src/meta/profile';
import { equip, refineItem, refinementCost, rollLoot, unequip, upgradeItem } from '../../src/meta/gear';
import { addXp, xpToNext } from '../../src/meta/progression';
import { readSummary, summaryFromProfile } from '../../src/meta/summary';
import { setSpec } from '../../src/meta/powerLoot';
import { createSession } from '../../src/game/session';
import { applyRunResult } from '../../src/meta/rewards';
import { affixesFor } from '../../src/run';

installContent();

test('entry loot cannot produce a twenty-level all-white kit, even with the best roll and full smithing',()=>{
  const profile=newProfile(), rng=makeRng(721);
  for(let depth=1;depth<=50;depth++){
    const pool=rollLoot(profile,rng,{cls:'dps',depth,count:24,luck:3,guaranteeRare:false,sealUpgrade:3});
    if(depth<=2){
      assert.ok(pool.some(it=>it.grade==='white'));
      const best=shownLevel(dropLevel(depth,3,4,'white'),GRADE.white.upgradeCap,[{attr:'physAtk',q:1.15}]);
      assert.ok(best<20);
    } else assert.ok(pool.every(it=>it.grade!=='white'));
    assert.equal(dropLevel(depth,1,2,'purple')-GRADE.purple.ilvlBonus,dropLevel(depth,1,2,'blue')-GRADE.blue.ilvlBonus);
  }
});

test('an equipped or stored set keeps its rolls and refinement while its owner levels, including save and host replay',()=>{
  const p=newProfile(),rng=makeRng(4631);
  const item=rollLoot(p,rng,{cls:'dps',depth:12,count:160,luck:6,guaranteeRare:true}).find(it=>it.setId)!;
  assert.ok(item?.cls && item.setId);
  const cls=item.cls, spec=setSpec(SETS.find(s=>s.id===item.setId)!);
  p.inventory.push(item);p.roles[cls].spec=spec.index;p.shards=5000;
  assert.ok(equip(p,cls,item.uid));assert.ok(upgradeItem(p,item.uid));
  const index=item.lines.findIndex((l,i)=>i>0 && l.attr!=='kit');
  const key=item.lines[index].attr, stat=()=>item.stats.find(m=>m.stat===key)!.add!;
  const before=stat(), oldLevel=item.ilvl, initial=p.shards;
  const price=refinementCost(item,index)!;
  assert.ok(refineItem(p,item.uid,index));assert.equal(initial-p.shards,price);
  assert.ok(Math.abs(stat()-before*1.08)<1e-8);assert.equal(item.ilvl,oldLevel);
  const rolled=structuredClone(item.lines), identity=item.uid;
  addXp(p,cls,xpToNext(1));assert.equal(item.dropIlvl,setBaseLevel(2)+GRADE.green.ilvlBonus);
  assert.ok(stat()>before*1.08);assert.ok(unequip(p,cls,item.slot));
  addXp(p,cls,1e8);assert.equal(p.roles[cls].level,50);
  assert.equal(item.dropIlvl,setBaseLevel(50)+GRADE.green.ilvlBonus);
  assert.deepEqual(item.lines,rolled);assert.equal(item.uid,identity);assert.equal(item.upgrade,1);
  const parts=itemLevelParts(item);assert.equal(parts.base+parts.quality+parts.smithing,item.ilvl);
  const raw=JSON.parse(JSON.stringify(item,itemRecord));assert.equal(raw.baseLevel,setBaseLevel(50));assert.equal(raw.dropIlvl,undefined);
  assert.deepEqual(sanitizeItem(raw),item);
  const old={...raw,dropIlvl:raw.baseLevel+GRADE.green.ilvlBonus};delete old.baseLevel;
  assert.deepEqual(sanitizeItem(old),item);
  assert.equal(sanitizeItem({...raw,lines:raw.lines.map((l:object,i:number)=>i===index?{...l,rank:4}:l)}),null);
  const save=parseProfile(JSON.stringify(p,itemRecord));assert.ok(save.ok);
  assert.deepEqual(save.profile.inventory.find(x=>x.uid===identity),item);
  assert.ok(equip(save.profile,cls,identity));
  const summary=summaryFromProfile(save.profile,cls,spec.index);
  assert.deepEqual(readSummary(JSON.parse(JSON.stringify(summary,itemRecord)),cls,spec.index)?.gear[item.slot],item);
});

test('the summit caps the playable session and seal unlock while still grading a fast final clear',()=>{
  const p=newProfile();p.sealDepth=49;
  const s=createSession({depth:51,dungeonId:'gw.outpost',role:'dps',partyMode:'solo',seed:2},p,false);
  assert.equal(s.run.options.depth,MAX_SEAL_DEPTH);assert.equal(s.options.depth,50);
  assert.equal(affixesFor('gw.outpost',50).length,6);
  const reward=applyRunResult(p,{dungeonId:'gw.outpost',depth:49,success:true,timed:true,upgrade:3,affixes:[],partyMode:'solo',role:'dps',elapsed:100,timeLimit:375,finalTime:100,deaths:0,deathLimit:5,beats:[],tokens:0,forcesPct:100,members:[],score:100},makeRng(19));
  assert.equal(reward.sealDepth,50);assert.equal(reward.sealDelta,1);
});
