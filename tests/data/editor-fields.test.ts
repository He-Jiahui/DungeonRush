import test from 'node:test';
import assert from 'node:assert/strict';
import {saveAsset} from '../../src/editor/saveAsset';
import {matches,nodes} from '../../src/montage/schema';
import ids from '../../src/editor/fieldIds.json';
import type {ProjectConfig} from '../../src/objects/project';
import {battleCatalog} from '../../src/objects/battleAssets';
import {initialValue} from '../../src/editor/fieldTable';
import axes from '../../src/data/skill-axes';
import {axisProjection} from '../../src/montage/projection';
import {storedProject} from '../../src/editor/projectFormat';
import {activeProject} from '../../src/objects/project';
import {dependencyPack} from '../../src/objects/check';
import {replaceReferences} from '../../src/objects/assetOperations';
import {emptyMontage} from '../../src/montage/showcases';

test('single-document saves overlay just the chosen record, even with unsaved sibling edits',()=>{
  const clean:ProjectConfig={version:1,axes:axes.slice(0,2).map(axisProjection),objects:[]};
  const draft=structuredClone(clean);
  draft.axes[0].montage!.defaults.cooldown=3;
  draft.axes[1].montage!.defaults.cooldown=5;
  draft.battleAssets={items:[...battleCatalog().values()].slice(0,2),removed:[]};
  const first=saveAsset(clean,draft,{kind:'skill',id:draft.axes[0].id});
  assert.deepEqual(first,{...clean,axes:[draft.axes[0],clean.axes[1]]});
  const item=draft.battleAssets.items[1];
  assert.deepEqual(saveAsset(first,draft,{kind:'battle',id:item.id}),{...first,battleAssets:{items:[item],removed:[]}});
  assert.notEqual(clean.axes[0].montage!.defaults.cooldown,3);
  assert.equal(draft.axes[1].montage!.defaults.cooldown,5);
});

test('field roots cover every effect variant and the battle library',()=>{
  const effect=nodes[ids.effect];assert.ok(typeof effect!=='string'&&effect.union);
  for(const i of effect.union)assert.ok(matches(i,initialValue(i)),`variant ${i}`);
  for(const row of battleCatalog().values())assert.ok(matches(ids.effect,row.effect),row.id);
});

test('project and dependency pack preserve native skills and notify class dependencies',()=>{
  const m=emptyMontage('custom.export','导出');
  const battle=[...battleCatalog().keys()][0];
  m.notifies.push({class:'custom.notify',key:'custom',track:'battle',at:.2});
  const object={kind:'skill' as const,version:1 as const,id:m.id,name:m.defaults.name,base:axes[0].id,axis:axisProjection(m)};
  const previous=activeProject.notifyClasses;
  try{
    activeProject.notifyClasses=[{id:'custom.notify',name:'事件',kind:'instant',parameters:[],
      onBegin:[{action:'effects',battle,args:[{fn:'target',args:[]},1]}]}];
    const pack=dependencyPack(object);
    const p=storedProject({version:1,axes:[axisProjection(axes[0])],objects:[object]});
    assert.deepEqual(p.axes[0],axes[0]);
    assert.deepEqual(pack.objects[0],{...object,axis:m});
    assert.deepEqual(p.objects[0],pack.objects[0]);
    assert.deepEqual(pack.notifyClasses,activeProject.notifyClasses);
    assert.equal(pack.battleAssets?.items[0]?.id,battle);
  }finally{activeProject.notifyClasses=previous;}
});

test('class and battle replacements skip unrelated notify keys, event names and labels',()=>{
  const m=emptyMontage('custom.remap','custom.notify');
  m.notifies.push({key:'custom.notify',class:'custom.notify',track:'battle',at:.1});
  m.triggers=[{name:'old',id:'old',events:[{event:'custom',key:'old'}],conditions:[],actions:[
    {action:'if',args:[true],then:[{action:'effects',battle:'old',args:[{fn:'target',args:[]},1]}]}]}];
  const p:ProjectConfig={version:1,axes:[axisProjection(m)],objects:[]};
  replaceReferences(p,{kind:'notify',id:'custom.notify'},'custom.other');
  replaceReferences(p,{kind:'battle',id:'old'},'new');
  const changed=p.axes[0].montage!,trigger=changed.triggers![0];
  assert.equal(changed.notifies[1].class,'custom.other');
  assert.equal(changed.notifies[1].key,'custom.notify');
  assert.equal(changed.defaults.name,'custom.notify');
  assert.equal(trigger.actions[0].then![0].battle,'new');
  assert.equal(trigger.events[0].key,'old');
});
