import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import { installContent } from '../../src/content';
import { allClasses, getAbility } from '../../src/core/registry';
import type { SimEvent, WorldView } from '../../src/core/types';
import { defaultSettings } from '../../src/meta/profile';
import { ClarityGovernor } from '../../src/view/clarity';
import { FxSystem } from '../../src/view/fx';
import { ReferenceCasts, referenceBindings, sourceForAbility } from '../../src/view/vfx/referenceCasts';
installContent();

test('arena entry waits only for the local kit, including on native WebGPU', () => {
  const members = [1, 2, 3, 4, 5].map(id => ({id, loadout: {primary: 'spell' + id}}));
  const world = {layout: {dungeonId: 'scene.bending-yard', theme: {}}, party: () => members};
  const requests: string[][][] = [];
  function bind(native: boolean) {
    const fx = {
      d: {native, decals: {}}, signatures: {}, contacts: {preload() {}},
      prewarmLoadout(player: string[], allies: string[]) { requests.push([player, allies]); },
    };
    FxSystem.prototype.bind.call(fx as unknown as FxSystem, world as unknown as WorldView, 3, null);
  }
  bind(false);
  bind(true);
  assert.deepEqual(requests, [
    [['spell3'], ['spell1', 'spell2', 'spell4', 'spell5']],
    [['spell3'], ['spell1', 'spell2', 'spell4', 'spell5']],
  ]);
});

test('party warmup gates entry on player variants and queues unique companion variants in order', async t => {
  const layer = new ReferenceCasts(new THREE.Group(), () => 0, new ClarityGovernor());
  const document = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', {value: {}, configurable: true});
  t.after(() => {
    if (document) Object.defineProperty(globalThis, 'document', document);
    else Reflect.deleteProperty(globalThis, 'document');
    layer.dispose();
  });
  const starts: string[] = [];
  const releases: (() => void)[] = [];
  const jobs: Promise<void>[] = [];
  const prepare = (id:string, _source:unknown, _host:unknown, _native:unknown, after?:Promise<unknown>) => {
    const job = Promise.resolve(after).then(() => new Promise<void>(resolve => {
      starts.push(id);
      releases.push(resolve);
    }));
    jobs.push(job);
    return job;
  };
  Object.assign(layer, {prepareSource: prepare});
  const player = 'mage.ss.trailing', ally = 'mage.hf.ult', other = 'mage.ss.well';
  const ready = layer.prepareLoadout([player], undefined, undefined, [ally, player, ally, other]);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(starts, [player]);
  releases.shift()!();
  await ready;
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(starts, [player, ally]);
  releases.shift()!();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(starts, [player, ally, other]);
  releases.shift()!();
  await Promise.all(jobs);
});

test('shipped reference particle pools draw emitted slots across wrap and reset', async () => {
  const manifest = JSON.parse(readFileSync('public/hd/fx-native/sources.json', 'utf8'));
  for (const family of Object.keys(manifest.families)) {
    const { ParticleEngine } = await import(`../../public/hd/fx-native/${family}.mjs`);
    const engine = new ParticleEngine(new THREE.Group());
    try {
      const pool = engine.get('test-ring', { capacity: 4 });
      const emit = (count: number) => pool.emit(count, { position: new THREE.Vector3(), time: 1 });
      assert.equal(pool.geometry.instanceCount, 0, family);
      emit(3);
      assert.equal(pool.geometry.instanceCount, 3, family);
      emit(3);
      assert.equal(pool.cursor, 2, family);
      assert.equal(pool.geometry.instanceCount, 4, family);
      engine.reset();
      assert.equal(pool.geometry.instanceCount, 0, family);
      emit(1);
      assert.equal(pool.geometry.instanceCount, 1, family);
    } finally {
      engine.dispose();
    }
  }
});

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

test('a full LAN snapshot catches up a cast once and a matching release continues its windup',()=>{
  const world={getEntity:(id:number)=>({id,pos:{x:2,z:3}}),restoredCasts:[] as NonNullable<WorldView['restoredCasts']>} as unknown as WorldView;
  const settings=defaultSettings();
  const root=new THREE.Group(),layer=new ReferenceCasts(root,()=>0,new ClarityGovernor());
  const start={type:'abilityStart',id:1,castId:317,abilityId:'mage.ss.trailing',yaw:0,castTime:.5,interruptible:true,telegraph:null} as const;
  const release={type:'abilityRelease',id:1,castId:317,abilityId:start.abilityId,yaw:.7,pos:{x:2,z:3},aimPoint:{x:3,z:8},feel:'large'} as const;
  const resumed={...world,restoredCasts:[{event:start,age:.2}]};
  layer.update(.01,resumed,settings);
  const group=root.children.find(c=>c.userData.source);
  assert.ok(group);
  layer.handle(release,resumed,1,settings);
  layer.update(.01,{...world,restoredCasts:[{event:release,age:.12}]},settings);
  assert.equal(root.children.filter(c=>c.userData.source).length,1);
  assert.equal(group.rotation.y,.7);
  layer.update(.01,{...world,restoredCasts:[{event:release,age:.4}]},settings);
  assert.equal(root.children.length,0,'a stale release must not replay its burst');
  layer.handle({type:'wipe'},world,1,settings);
  assert.equal(root.children.length,0);
  layer.dispose();
});

test('native focus admits the newest allied stage and seeks an older one when revealed',t=>{
  const world={getEntity:(id:number)=>({id,pos:{x:0,z:0},team:'party'})} as unknown as WorldView;
  const root=new THREE.Group(), layer=new ReferenceCasts(root,()=>0,new ClarityGovernor());
  const settings={...defaultSettings(),fxDensity:'focus' as const};
  const doc=Object.getOwnPropertyDescriptor(globalThis,'document');
  Object.defineProperty(globalThis,'document',{value:{},configurable:true});
  t.after(()=>{
    if(doc)Object.defineProperty(globalThis,'document',doc);else Reflect.deleteProperty(globalThis,'document');
    layer.dispose();
  });
  Reflect.set(layer,'native',{});
  for(const id of [2,3])layer.handle({type:'abilityRelease',id,abilityId:'mage.ss.well',castId:id,
    yaw:0,pos:{x:0,z:0},aimPoint:{x:2,z:1},feel:'medium'},world,1,settings);
  const started:number[][]=[];
  for(const cast of Reflect.get(layer,'casts')){
    assert.ok(cast.launch);
    cast.launch=()=>started.push([cast.actor,cast.elapsed]);
  }
  layer.update(.04,world,settings);
  assert.deepEqual(started,[[3,.04]]);
  layer.update(.04,world,{...settings,fxDensity:'full'});
  layer.update(.04,world,{...settings,fxDensity:'full'});
  assert.deepEqual(started,[[3,.04],[2,.08]]);
});

test('a burst of releases caps resident stages while an active player channel survives',()=>{
  const world={getEntity:(id:number)=>({id,pos:{x:0,z:0},team:'party'})} as unknown as WorldView;
  const settings={...defaultSettings(),quality:'low' as const};
  const root=new THREE.Group(), layer=new ReferenceCasts(root,()=>0,new ClarityGovernor());
  const fire=(actor:number,abilityId:string,castId:number)=>layer.handle({type:'abilityRelease',id:actor,
    castId,abilityId,yaw:0,pos:{x:0,z:0},aimPoint:{x:2,z:0},feel:'medium'},world,1,settings);
  fire(1,'mage.hf.ult',1);
  for(let i=0;i<24;i++)fire(2+i%4,'mage.ss.trailing',i+2);
  const resident=()=>root.children.filter(node=>node.userData.source);
  assert.equal(resident().length,5);
  layer.update(.34,world,settings);
  assert.deepEqual(resident().map(node=>node.name),['Reference cast mage.hf.ult']);
  layer.handle({type:'interrupted',id:1,abilityId:'mage.hf.ult',castId:1,byId:8},world,1,settings);
  assert.equal(root.children.length,0);
  layer.dispose();
});
