import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import { installContent } from '../../src/content';
import { allClasses, getAbility } from '../../src/core/registry';
import type { SimEvent, WorldView } from '../../src/core/types';
import { defaultSettings } from '../../src/meta/profile';
import { ClarityGovernor } from '../../src/view/clarity';
import { ReferenceCasts, referenceBindings, referenceLifetime } from '../../src/view/vfx/referenceCasts';
installContent();

test('every source effect has distinct frames, a pinned preset, and a reachable specialization action',()=>{
  const reachable = new Set(allClasses().flatMap(c=>(c.specs??[]).flatMap(s=>[...s.pool,...Object.values(s.kit)])));
  for(const id of reachable){
    const next=getAbility(id).comboNext;
    if(next)reachable.add(next);
  }
  const sources=new Set<string>(), packs=new Set<string>(), ids=Object.keys(referenceBindings);
  assert.equal(ids.length,56);
  for(const [id,b] of Object.entries(referenceBindings)){
    assert.ok(b && reachable.has(id),id);
    const path=`public/hd/fx-${b.pack}/${id}`;
    const preset=JSON.parse(readFileSync(`${path}.json`,'utf8'));
    assert.equal(preset.ability,id);assert.match(preset.revision,/^[a-f0-9]{40}$/);
    assert.ok(Object.keys(preset.preset).length>0,id);
    const pixels=readFileSync(`${path}.webp`);
    assert.equal(pixels.toString('ascii',8,12),'WEBP');
    sources.add(`${preset.source}/${preset.key}`);packs.add(b.pack);
  }
  assert.equal(sources.size,56);assert.equal(packs.size,12);
});

test('remote release events place actual cast dimensions, and cancellation cleans up only the caster',()=>{
  const world={getEntity:(id:number)=>({id,pos:{x:2,z:3}})} as unknown as WorldView;
  const settings={...defaultSettings(),quality:'low' as const,reduceFlash:true};
  const parent=new THREE.Group(), layer=new ReferenceCasts(parent,()=>1,new ClarityGovernor());
  const emit=(ev:SimEvent)=>layer.handle(ev,world,1,settings);
  const fire=(id:number,abilityId:string)=>emit({type:'abilityRelease',id,abilityId,yaw:.7,pos:{x:2,z:3},aimPoint:{x:4,z:9},feel:'large'});
  fire(1,'mage.ss.trailing');fire(2,'mage.hf.ult');fire(3,'mage.ss.well');
  layer.update(.25,world,settings);
  assert.equal(parent.children.length,3);
  assert.equal(parent.children[0].children[0].scale.z,getAbility('mage.ss.trailing').range);
  assert.equal(parent.children[2].position.z,9);
  emit({type:'interrupted',id:2,abilityId:'mage.hf.ult',byId:8});
  assert.deepEqual(parent.children.map(c=>c.name),['Reference cast mage.ss.trailing','Reference cast mage.ss.well']);
  layer.update(.5,world,settings);
  assert.equal(parent.children.length,1,'independent field survives caster recovery');
  layer.update(referenceLifetime('mage.ss.well'),world,settings);
  assert.equal(parent.children.length,0);
  layer.dispose();
});
