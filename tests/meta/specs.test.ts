import {legacyKit} from '../fixtures/legacyGear';
import {GEAR_SLOTS} from '../../src/core/types';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CLASS_KEYS } from '../../src/core/types';
import { meta, newProfile, autoTalents, parseProfile } from '../../src/meta';
import { specOf, specRole } from '../../src/core/specs';
import { registerClassContent } from '../../src/data';
registerClassContent();
for(const classKey of CLASS_KEYS) test(`${classKey}: heritage resolution matches both complete base snapshots`,()=>{
  const p=newProfile();
  for(const slot of GEAR_SLOTS)p.roles[classKey].gear[slot]=null;
  for(const it of legacyKit(classKey))p.roles[classKey].gear[it.slot]=it;
  for (const level of [1,20]) {
    const rp=p.roles[classKey]; rp.level=level; if(level===20) rp.talents=autoTalents(classKey,level);
    const {specId,...kit}=meta.buildMemberSpec(p,classKey,{isPlayer:true});
    const pick={classKey,spec:0 as const}; assert.equal(specId,specOf(pick).id); assert.equal(kit.role,specRole(pick));
    const golden=JSON.parse(readFileSync(new URL(`../fixtures/heritage/${classKey}-${level}.json`,import.meta.url),'utf8'));
    // Compare all original combat data; derived presentation has a separate integrity gate.
    for(const a of kit.abilities)a.hudTags=a.hudTags?.filter(t=>t!=='charge'&&t!=='channel').sort();
    for(const a of golden.abilities)a.hudTags?.sort();
    assert.deepEqual(JSON.parse(JSON.stringify(kit)),golden);
  }
});
test('additive saves preserve extension fields and repair an invalid equipped kit',()=>{
 const p=newProfile();const raw={...p,futureField:{lore:1},roles:{...p.roles,paladin:{...p.roles.paladin,spec:9,specs:{0:{loadout:['wrong'],talents:{}}}}}};
 const loaded=parseProfile(JSON.stringify(raw));assert.ok(loaded.ok);assert.deepEqual(Reflect.get(loaded.profile,'futureField'),raw.futureField);
 assert.equal(loaded.profile.roles.paladin.spec,0);assert.deepEqual(loaded.profile.roles.paladin.specs?.[0]?.loadout,specOf({classKey:'paladin',spec:0}).defaultLoadout);
});

import { getClass } from '../../src/core/registry';
import { createSession,defaultSeed } from '../../src/game/session';
import { makeRng } from '../../src/core/math';
import { resolveCompanion } from '../../src/core/party';
import { gearForRole } from '../../src/meta/gear';
import { getItemBase } from '../../src/data/items';
test('cross-role pick controls the seat, equipment, XP, and seed; an AI-ineligible spec cannot occupy it',()=>{
 const cls=getClass('paladin'),original=cls.specs!,base=original[0], ids=[cls.loadout.a1,cls.loadout.a2,cls.loadout.a3,cls.loadout.heavy];
 const opt={role:'healer',spec:1,classKey:'paladin',depth:1,dungeonId:'dg.reliquary',partyMode:'solo'} as const;
 cls.specs=[base,{...base,index:1,id:'test.sanctum',role:'healer',baseStats:getClass('healer').baseStats,ai:'player-only',defaultLoadout:ids,pool:ids}];
 try {
  const p=newProfile();p.roles.paladin.spec=1;
  const session=createSession(opt,p);assert.equal(session.player.role,'healer');assert.equal(session.player.specId,'test.sanctum');
  assert.equal(session.player.loadout.a4,ids[3]);assert.equal(resolveCompanion('healer','paladin'),'healer');
  assert.throws(()=>createSession({...opt,role:'tank'},p),/seat/);
  assert.equal(defaultSeed(opt),defaultSeed({...opt,loadout:ids}));assert.notEqual(defaultSeed(opt),defaultSeed({...opt,loadout:[...ids].reverse()}));
  assert.equal(getItemBase(gearForRole(p,'paladin').weapon!.baseId)?.role,'healer');
  session.director.abandon();meta.applyRunResult(p,session.run.result!,makeRng(1));assert.ok(p.roles.paladin.xp>0);assert.equal(p.roles.healer.xp,0);
 }finally{cls.specs=original;}
});
