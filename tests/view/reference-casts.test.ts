import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import { installContent } from '../../src/content';
import { allClasses, getAbility } from '../../src/core/registry';
import type { SimEvent, WorldView } from '../../src/core/types';
import { defaultSettings } from '../../src/meta/profile';
import { ClarityGovernor } from '../../src/view/clarity';
import { ReferenceCasts, referenceBindings, sourceForAbility } from '../../src/view/vfx/referenceCasts';
installContent();

test('all original programs ship with the pinned source assets and resolve from reachable specialization actions',()=>{
  const reachable = new Set(allClasses().flatMap(c=>(c.specs??[]).flatMap(s=>[...s.pool,...Object.values(s.kit)])));
  for(const id of reachable){
    const next=getAbility(id).comboNext;
    if(next)reachable.add(next);
  }
  const native=JSON.parse(readFileSync('public/hd/fx-native/sources.json','utf8'));
  const sources=new Set<string>(), packs=new Set<string>(), ids=Object.keys(referenceBindings);
  assert.equal(ids.length,56);
  for(const [id,b] of Object.entries(referenceBindings)){
    assert.ok(b && reachable.has(id),id);
    const path=`public/hd/fx-${b.pack}/${id}`;
    const preset=JSON.parse(readFileSync(`${path}.json`,'utf8'));
    assert.equal(preset.ability,id);assert.match(preset.revision,/^[a-f0-9]{40}$/);
    assert.ok(Object.keys(preset.preset).length>0,id);
    const mapped=sourceForAbility(id)!;
    const family=native.families[mapped.family];
    assert.equal(family.project,preset.source);
    assert.equal(family.revision,preset.revision);
    assert.equal(mapped.key,preset.key);
    assert.ok(native.modules[mapped.family+'.mjs']);
    sources.add(`${preset.source}/${preset.key}`);packs.add(b.pack);
  }
  assert.equal(sources.size,56);assert.equal(packs.size,12);
  for(const id of reachable) assert.ok(sourceForAbility(id),id);
});

test('remote release events place actual cast dimensions, and cancellation cleans up only the caster',()=>{
  const world={getEntity:(id:number)=>({id,pos:{x:2,z:3}})} as unknown as WorldView;
  const settings={...defaultSettings(),quality:'low' as const,reduceFlash:true};
  const parent=new THREE.Group(), layer=new ReferenceCasts(parent,()=>1,new ClarityGovernor());
  const emit=(ev:SimEvent)=>layer.handle(ev,world,1,settings);
  const fire=(id:number,abilityId:string)=>emit({type:'abilityRelease',id,abilityId,yaw:.7,pos:{x:2,z:3},aimPoint:{x:4,z:9},feel:'large'});
  fire(1,'mage.ss.trailing');fire(2,'mage.hf.ult');fire(3,'mage.ss.well');
  layer.update(.25,world,settings);
  const casts=()=>parent.children.filter(child=>child.userData.source);
  assert.equal(casts().length,3);
  assert.equal(casts()[0].userData.source,'linear/beam');
  assert.equal(casts()[1].userData.source,'shots/cryo');
  assert.equal(casts()[2].userData.source,'shots2/horizon');
  assert.equal(casts()[2].position.z,9);
  emit({type:'interrupted',id:2,abilityId:'mage.hf.ult',byId:8});
  assert.deepEqual(casts().map(c=>c.name),['Reference cast mage.ss.trailing','Reference cast mage.ss.well']);
  emit({type:'abilityEnd',id:3,abilityId:'mage.ss.well'});
  assert.ok(casts().some(c=>c.name==='Reference cast mage.ss.well'),'independent field survives caster recovery');
  emit({type:'wipe'});
  assert.equal(parent.children.length,0);
  layer.dispose();
});
