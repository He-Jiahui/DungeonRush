import test from 'node:test';
import assert from 'node:assert/strict';
import { makeFx } from '../../src/objects/catalog';
import { compileModule } from '../../src/objects/particleGraph';
import { expandFx } from '../../src/objects/render';
import { sampleCurve } from '../../src/objects/curve';
import { axes, applyAxis, type AxisClip } from '../../src/timeline/axis';
import { validateAxis } from '../../src/timeline/validate';
import { installContent } from '../../src/content';
import { getAbility } from '../../src/core/registry';
import { createWorld } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import {
  flowRelease,
  graphEdges,
  graphHit,
  graphRequest,
  inspectFlow,
  acceptGraphInput,
  type SkillFlow,
} from '../../src/timeline/flows';
import { replaceReferences } from '../../src/objects/assetOperations';
import {sourceModel,type ModelRecord} from '../../src/objects/modelCatalog';
import {compatibleMotion,validateNativeMotion,type NativeMotionRecord} from '../../src/timeline/assets';
import {battles,battleCatalog,eraseBattle,type BattleAsset,type BattleLibrary} from '../../src/objects/battleAssets';
import {effectKeys} from '../../src/timeline/axis';
import {installEquipment,getItemBase,removeEquipmentOverride,applyEquipmentReplacements,equipmentReplacements,makeItem,gradedItem,ITEM_BASES} from '../../src/data/items';
import {itemRecord} from '../../src/data/gear/record';
import {checkEquipmentReplacements} from '../../src/data/gear/replacements';
import {sanitizeItem} from '../../src/meta/profile';
import {starterItem,refreshItemStats} from '../../src/meta/gear';
import {newProfile} from '../../src/meta/profile';
import {rollLoot,equip} from '../../src/meta/gear';
import {buildMemberSpec,computeStats} from '../../src/meta/progression';
import {makeRng} from '../../src/core/math';
import {activeProject,selectProject,type ProjectConfig} from '../../src/objects/project';
import {getClass,getEnemy} from '../../src/core/registry';
import {fxObject} from '../../src/objects/catalog';
import {validateProject} from '../../src/objects/projectValidation';
import nativeMontages from '../../src/data/skill-axes';
import {axisProjection} from '../../src/montage/projection';
const nativeAxes=nativeMontages.map(axisProjection);
import {installObject} from '../../src/objects/install';
import {call as roomCall} from '../../src/run/beats/casts';
installContent();
test('a cloned room objective remains castable by its original encounter trigger',()=>{
  const base='beat.stoke',id='custom.skill.qa-room';
  const axis={...structuredClone(axes.get(base)!),id,flows:[]};
  const obj={version:1 as const,kind:'skill' as const,id,base,name:'Room copy',axis};
  const project:ProjectConfig={version:1,axes:structuredClone(nativeAxes),objects:[obj],replacements:[{from:{kind:'skill',id:base},to:{kind:'skill',id}}]};
  validateProject(project);
  installObject(obj);
  const saved=activeProject;
  try{
    selectProject(project);
    const world=createWorld({layout:makeTestLayout(20,20),seed:242});
    const actor=world.spawnEnemy('mob.ember.crusher',{x:9,z:9});
    assert.equal(roomCall(world,actor,base),true);
    assert.equal(actor.action?.abilityId,id);
  }finally{selectProject(saved);axes.delete(id);}
});
test('retired native IDs resolve at runtime and sibling skill clones keep an available inheritance template',()=>{
  const saved=activeProject;
  const axis=structuredClone(axes.get('tank.slam')!);
  const clone=(id:string)=>({kind:'skill' as const,version:1 as const,id,base:axis.id,name:id,axis:{...structuredClone(axis),flows:[],id}});
  const a=clone('custom.a'),b=clone('custom.b');
  const project:ProjectConfig={version:1,axes:structuredClone(nativeAxes),objects:[a,b]};
  replaceReferences(project,{kind:'skill',id:axis.id},a.id);
  assert.equal(a.base,axis.id);assert.equal(b.base,axis.id);
  project.replacements=[{from:{kind:'skill',id:axis.id},to:{kind:'skill',id:a.id}}];
  validateProject(project);
  try{
    selectProject({...saved,replacements:[
      {from:{kind:'fx',id:'slash'},to:{kind:'fx',id:'ring'}},
      {from:{kind:'unit',id:'mage'},to:{kind:'unit',id:'dps'}},
      {from:{kind:'skill',id:'tank.slam'},to:{kind:'skill',id:'tank.ult'}},
    ]});
    assert.equal(getAbility('tank.slam').id,'tank.ult');
    assert.equal(getClass('mage').key,'dps');
    assert.equal(fxObject('slash')?.id,'ring');
    assert.equal(getEnemy('mob.ember.crusher').id,'mob.ember.crusher');
  }finally{selectProject(saved);}
});
test('model variants share their source rig, and cloned motions retain the source skeleton compatibility',()=>{
  const records=new Map<string,ModelRecord>([['model.copy',{id:'model.copy',name:'Copy',source:{kind:'model',id:'mage'}}]]);
  assert.equal(sourceModel('model.copy',records),'mage');
  records.set('mage',{id:'mage',name:'Mage',source:{kind:'model',id:'model.copy'}});
  assert.throws(()=>sourceModel('model.copy',records),/循环/);
  const clip:NativeMotionRecord={id:'motion.copy',name:'Idle copy',source:{kind:'motion',id:'idle'}};
  const motions=new Map([[clip.id,clip]]);
  assert.doesNotThrow(()=>validateNativeMotion(clip));
  assert.ok(compatibleMotion(clip.id,'humanoid',undefined,motions));
  assert.ok(!compatibleMotion(clip.id,'beast','wolf',motions));
  assert.throws(()=>validateNativeMotion({...clip,id:'wolf_walk'}),/骨架不兼容/);
});
test('phase windows and presentation lanes survive a v1 round trip and respect mute', () => {
  const a = structuredClone(axes.get('tank.slam')!);
  a.tracks = [
    { kind: 'motion', id: 'motion', name: 'motion' },
    { kind: 'battle', id: 'battle', name: 'battle' },
    { kind: 'fx', id: 'fx', name: 'fx' },
    { kind: 'timing', id: 't', name: 'timing' },
    { kind: 'presentation', id: 'presentation', name: 'presentation' },
  ];
  a.windows = [{ key: 'window', kind: 'timing', action: 'dodge', track: 't', at: 0, duration: 1 / 60 }];
  a.events.push({
    key: 'sound',
    phase: 'release',
    at: 0,
    track: 'presentation',
    presentation: true,
    effect: { type: 'soundCue', sound: 'hit.crit', duration: 0, gain: 0.5 },
  });
  const saved = JSON.parse(JSON.stringify(a));
  validateAxis(saved);
  assert.equal(saved.primaryHitOnly, true);
  const live = applyAxis(getAbility(a.id), saved);
  assert.equal(live.timingWindows?.length, 1);
  assert.ok(live.effects.some(e => e.type === 'soundCue'));
  assert.ok(live.timedEffects?.some(k => k.key === 'draw-weapon'));
  for (const t of a.tracks.slice(-2)) t.muted = true;
  const def = applyAxis(getAbility(a.id), a);
  assert.equal(def.timingWindows?.length, 0);
  assert.ok(!def.effects.some((e) => e.type === 'soundCue'));
  assert.ok(!def.timedEffects?.some(k => k.key === 'draw-weapon'));
});
test('seed-independent emitter modules sample live parameters, typed overrides and interpolation', () => {
  const fx = makeFx('demo');
  fx.modules = [
    {
      id: 'multiply',
      name: 'scale by age',
      output: 'out',
      nodes: [
        { id: 'age', op: 'age', value: 0 },
        { id: 'amp', op: 'parameter', parameter: 'amp', value: 0 },
        { id: 'out', op: 'multiply', value: 0, a: 'age', b: 'amp' },
      ],
    },
  ];
  fx.parameters = [{ id: 'amp', name: 'intensity', min: 0, max: 10, value: 1, description: '' }];
  fx.attributes = [{ id: 'v', name: 'velocity', type: 'vector', value: [0, 1, 0], description: '' }];
  fx.layers[0].emitter!.modules = { size: 'multiply' };
  fx.layers[0].velocityParameter = 'v';
  const clip = {
    asset: 'demo',
    duration: 1,
    at: 0,
    speed: 1,
    trim: 0,
    parameters: { amp: 4 },
    attributes: { v: [1, 2, 3] },
  } as unknown as AxisClip;
  const leaf = expandFx(clip, (id) => (id === 'demo' ? fx : undefined))[0];
  assert.deepEqual(leaf.emitter?.velocity, [1, 2, 3]);
  assert.equal(sampleCurve(leaf.emitter!.envelopes!.size!, 0.5), 2);
  fx.layers[0].emitter!.stack=[
    {type:'burst',value:5,enabled:true},{type:'lift',value:2,enabled:true},
    {type:'size',value:3,enabled:true},{type:'emission',value:30,enabled:false},
  ];
  const stacked=expandFx(clip,id=>id==='demo'?fx:undefined)[0].emitter!;
  assert.equal(stacked.burst,fx.layers[0].emitter!.burst+5);
  assert.deepEqual(stacked.velocity,[1,4,3]);
  assert.equal(stacked.rate,fx.layers[0].emitter!.rate);
  assert.equal(sampleCurve(stacked.envelopes!.size!,.5),6);
  assert.deepEqual(clip.attributes?.v,[1,2,3]);
  assert.equal(
    sampleCurve(
      [
        { x: 0, y: 2, mode: 'step' },
        { x: 1, y: 7 },
      ],
      0.9,
    ),
    2,
  );
  fx.modules[0].nodes[2].a = 'out';
  assert.throws(() => compileModule(fx.modules![0], { amp: 1 }), /循环/);
});
test('player and AI resolve the same hit, miss and priority branches inside the authored window', () => {
  const w = createWorld({ layout: makeTestLayout(20, 20), seed: 21 }),
    e = w.spawnPartyMember(makeTestMemberSpec('tank'), { x: 9, z: 9 }, 0);
  const [root, hit, miss] = ['tank.slam', 'tank.taunt', 'tank.wall'];
  const f: SkillFlow = {
    owner: e.defId,
    name: 'test',
    trigger: 'attack',
    window: 1,
    steps: [root, hit, miss],
    edges: [
      {
        from: root,
        to: hit,
        input: 'repeat',
        condition: 'hit',
        minResource: 0,
        start: 0.1,
        end: 0.3,
        priority: 3,
      },
      {
        from: root,
        to: miss,
        input: 'repeat',
        condition: 'miss',
        minResource: 0,
        start: 0.1,
        end: 0.3,
        priority: 1,
      },
    ],
  };
  flowRelease(w, e, { ...getAbility(root), flows: [f] });
  assert.equal(graphEdges(w, e).length, 0);
  for (let i = 0; i < 6; i++) w.step(1 / 60);
  assert.equal(graphRequest(w, e, root)?.to, miss);
  graphHit(e, root);
  assert.equal(graphEdges(w, e)[0]?.to, hit);
  assert.equal(graphRequest(w, e, root)?.to, hit);
  for (let i = 0; i < 13; i++) w.step(1 / 60);
  assert.equal(graphEdges(w, e).length, 0);
  acceptGraphInput(w, e, miss);
  flowRelease(w, e, { ...getAbility(root), id: miss, flows: [] });
  assert.deepEqual(graphEdges(w, e), []);
});
test('replacing references leaves authored labels and unrelated IDs intact', () => {
  const fx = makeFx('fx.demo', 'old'),
    a = structuredClone(axes.get('tank.slam')!);
  const p = { version: 1 as const, objects: [fx], axes: [a] };
  fx.name = 'old';
  replaceReferences(p, { kind: 'fx', id: 'old' }, 'new');
  assert.equal(fx.layers[0].asset, 'new');
  assert.equal(fx.name, 'old');
  assert.equal(fx.id, 'fx.demo');
});
test('two keyed battle clips share the event definition and retain independent hit identities; an unlinked clip keeps its own damage',()=>{
  const data=structuredClone(axes.get('tank.slam')!);
  const template:BattleAsset={id:'test.studio.shared',name:'Double strike',effect:{type:'damage',affects:'enemies',amount:{base:14},shape:{kind:'target'}}};
  const local={type:'damage',affects:'enemies',shape:{kind:'target'},amount:{base:6}} as const;
  const ref={kind:'battle' as const,id:template.id};
  data.events=[{key:'a',phase:'release',at:0,eventAsset:ref,effect:local},{key:'b',phase:'release',at:0,eventAsset:ref,effect:local},{key:'standalone',phase:'release',at:0,effect:local}];
  delete data.tracks;
  battles.set(template.id,template);
  try{
    const compile=()=>applyAxis(getAbility(data.id),data).effects;
    assert.deepEqual(compile().map(e=>e.type==='damage'&&e.amount.base),[14,14,6]);
    if(template.effect.type==='damage')template.effect.amount.base=48;
    const keys=compile();
    assert.deepEqual(keys.map(e=>e.type==='damage'&&e.amount.base),[48,48,6]);assert.deepEqual(keys.map(e=>effectKeys.get(e)),['a','b','standalone']);
    assert.notEqual(keys[0],keys[1]);
    const removed:BattleLibrary={items:[],removed:[]};eraseBattle(removed,'damage');
    assert.ok(!battleCatalog(removed).has('damage'));
    const restored=structuredClone(data);battles.delete(template.id);
    assert.throws(()=>validateAxis(restored),/找不到战斗事件资产/);
    replaceReferences({version:1,axes:[restored],objects:[]},{kind:'battle',id:template.id},'heal');
    assert.doesNotThrow(()=>validateAxis(restored));assert.equal(applyAxis(getAbility(data.id),restored).effects[0].type,'heal');
  }finally{battles.delete(template.id);}
});
test('a confirmed graph edge preempts a recovery and records the exact pose transition for replay',()=>{
  const w=createWorld({layout:makeTestLayout(20,20),seed:9});
  const root={...getAbility('tank.slam'),castTime:0,recovery:1,cost:0,targeting:'none' as const,effects:[],timedEffects:undefined,comboNext:undefined};
  const next={...root,id:'tank.wall',cancelsRecovery:false};
  const edge={from:'*',to:next.id,condition:'always' as const,minResource:1,start:.1,end:.25,priority:4,input:'skill' as const,blend:.18,interrupt:true};
  const e=w.spawnPartyMember(makeTestMemberSpec('tank',{abilities:[root,next]}),{x:9,z:9},0);
  e.brain=null;e.resource=e.stats.maxResource;
  e.abilities.find(s=>s.def.id===root.id)!.def={...root,flows:[{owner:e.defId,name:'反击',steps:[root.id,next.id],trigger:'attack',window:1,edges:[edge]}]};
  assert.ok(w.tryUseAbility(e,root.id));
  assert.equal(inspectFlow(w,e)?.reasons[0],'等待窗口开放');
  assert.equal(w.tryUseAbility(e,next.id),false);
  for(let i=0;i<7;i++)w.step(1/60);
  e.resource=0;assert.equal(inspectFlow(w,e)?.reasons[0],'资源不足');
  e.resource=e.stats.maxResource;
  assert.ok(w.tryUseAbility(e,next.id));assert.equal(e.action?.blendSeconds,.18);
  assert.equal(inspectFlow(w,e)?.taken,0);assert.equal(inspectFlow(w,e)?.state,next.id);
});
test('an authored armor drop observes its floor and source; equipping the real roll agrees with the combat sheet',()=>{
  const template={...getItemBase('arm.bulwarkplate')!,id:'custom.qa.armor',name:'QA armor',grade:'blue' as const,lines:['maxHp','resolve'] as ('maxHp'|'resolve')[],
    drop:{minDepth:6,maxDepth:6,weight:100000,source:'4' as const}};
  installEquipment(template);
  const roll=(depth:number,source:0|4)=>{const profile=newProfile();return rollLoot(profile,makeRng(242),{cls:'tank',depth,count:480,luck:0,guaranteeRare:false,sources:Array(480).fill(source)});};
  try{
    assert.ok(!roll(5,4).some(i=>i.baseId===template.id));
    assert.ok(!roll(6,0).some(i=>i.baseId===template.id));
    const drop=roll(6,4).find(i=>i.baseId===template.id);assert.ok(drop);assert.equal(drop.grade,'blue');assert.equal(drop.slot,'armor');
    const profile=newProfile(),before=computeStats(profile,'tank');
    profile.inventory.push(drop);assert.equal(equip(profile,'tank',drop.uid),true);
    const sheet=computeStats(profile,'tank'),spec=buildMemberSpec(profile,'tank',{isPlayer:true});
    assert.notEqual(sheet.maxHp,before.maxHp);assert.deepEqual(spec.stats,sheet);
    const world=createWorld({layout:makeTestLayout(20,20),seed:242});
    const actor=world.spawnPartyMember(spec,{x:9,z:9},0);
    assert.equal(actor.baseStats.maxHp,sheet.maxHp);
  }finally{removeEquipmentOverride(template.id);}
});
test('retiring starting equipment redirects new grants and keeps rolled lines, rank and upgrade through two save cycles',()=>{
  const original=getItemBase('wpn.wardmaul')!, replacement=getItemBase('wpn.oathbreaker')!;
  const previous=structuredClone(original);
  const records=[...equipmentReplacements.values()];
  const legacy=makeItem('qa.legacy.weapon',original,'rare',24,['maxHp']);
  legacy.upgrade=2;legacy.dropIlvl=20;refreshItemStats(legacy);
  const current=gradedItem('qa.graded.weapon',original,'blue',20,[{attr:'physAtk',q:1},{attr:'resolve',q:1.11,rank:2}],2);
  const encode=(item:typeof legacy)=>JSON.parse(JSON.stringify(item,itemRecord));
  const snapshot=[legacy,current].map(encode);
  try{
    applyEquipmentReplacements([...records,{previous,to:{kind:'gear',id:replacement.id}}]);
    assert.equal(getItemBase(original.id)?.id,replacement.id);
    assert.equal(starterItem('tank','weapon').baseId,replacement.id);
    assert.ok(!ITEM_BASES.some(b=>b.id===original.id));
    for(const [i,item] of [legacy,current].entries()){
      const restored=sanitizeItem(snapshot[i]);assert.ok(restored);refreshItemStats(restored);
      assert.deepEqual(restored.stats,item.stats);
      assert.deepEqual(encode(restored),snapshot[i]);
      assert.deepEqual(sanitizeItem(encode(restored))?.stats,item.stats);
    }
    const wrong=getItemBase('arm.bulwarkplate')!;
    assert.throws(()=>checkEquipmentReplacements([{previous,to:{kind:'gear',id:wrong.id}}],new Map([[wrong.id,wrong]])),/同部位/);
    assert.throws(()=>checkEquipmentReplacements([{previous,to:{kind:'gear',id:previous.id}}],new Map([[previous.id,previous]])),/循环/);
  }finally{applyEquipmentReplacements(records);}
  assert.equal(getItemBase(original.id)?.id,original.id);
});
