import assert from 'node:assert/strict';
import test from 'node:test';
import { Group } from 'three';
import { installContent } from '../../src/content';
import type { SimEvent } from '../../src/core/types';
import { defaultSettings } from '../../src/meta/profile';
import { makeFx } from '../../src/objects/catalog';
import { impactClip } from '../../src/objects/render';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { World } from '../../src/sim/world';
import { axes, clipSpan, fxInstances, type AxisClip } from '../../src/timeline/axis';
import { castHistory } from '../../src/core/castHistory';
import { validateAxis } from '../../src/timeline/validate';
import type { FxDeps } from '../../src/view/fx';
import { LookCache } from '../../src/view/looks';
import { AxisEffects } from '../../src/view/vfx/axisEffects';
import type { ReferenceCasts } from '../../src/view/vfx/referenceCasts';

test('delayed FX repeat after recovery, restore once by key and still cancel on interruption', () => {
  installContent();
  const w = new World(makeTestLayout(30, 30), 242);
  const actor = w.spawnPartyMember(makeTestMemberSpec('dps'), {x:10,z:10});
  const history = castHistory(w);
  const abilityId = 'tank.slam', original = axes.get(abilityId)!;
  const clip = { ...impactClip('extended/rend'), at:.25, duration:.125, count:3, interval:.5, yawStep:30, gain:.6 };
  const edited = JSON.parse(JSON.stringify({...original, source:null, clips:[clip]}));
  validateAxis(edited);
  assert.equal(clipSpan(clip), 1.125);
  assert.deepEqual(fxInstances(clip).map(c=>[c.at,c.yaw]), [[.25,0],[.75,30],[1.25,60]]);
  for (const invalid of [{count:0},{count:1.5},{count:65},{interval:-1},{gain:-.1},{yawStep:'x'}])
    assert.throws(() => validateAxis({...edited, clips:[{...clip, ...invalid}]}));
  const calls: number[] = [];
  const source = { handle: (e: {yaw:number}) => calls.push(Math.round(e.yaw*180/Math.PI)) } as unknown as ReferenceCasts;
  const deps = {parent:new Group(), time:{value:0}, settings:defaultSettings,
    actors:{get:()=>undefined}, looks:new LookCache()} as unknown as FxDeps;
  const layer = new AxisEffects(deps, source, () => 0);
  const release = {type:'abilityRelease', id:actor.id, abilityId, castId:82, yaw:0,
    pos:actor.pos, aimPoint:actor.pos, feel:'small'} as const;
  const end = {type:'abilityEnd', id:actor.id, abilityId, castId:82} as const;
  try {
    axes.set(abilityId, edited);
    w.emit(release);
    w.emit(end);
    layer.handle(release, w);
    layer.handle(end, w);
    for (let i=0;i<12;i++) layer.update(.125, w, actor.id);
    assert.deepEqual(calls,[0,30,60]);
    const restored = history.at(w.time+1).filter(r=>r.clipKey);
    assert.equal(restored.length,1);
    layer.handle(restored[0].event, w, restored[0].age, restored[0].clipKey);
    for (let i=0;i<4;i++) layer.update(.125, w, actor.id);
    assert.deepEqual(calls,[0,30,60,60]);
    assert.equal(history.at(w.time+1.375).length,0);
    const interrupt = {...end,type:'interrupted',byId:null} as const;
    w.emit(interrupt);
    assert.equal(history.at(w.time+.5).length,0);
    layer.handle(release,w);
    layer.handle(interrupt,w);
    for (let i=0;i<12;i++) layer.update(.125,w,actor.id);
    assert.equal(calls.length,4);
  } finally {
    axes.set(abilityId, original);
    layer.dispose();
  }
});

test('excess ring contacts skip socket lookup but keep their phase when slots reopen',()=>{
  installContent();
  const w=new World(makeTestLayout(30,30),242);
  const actor=w.spawnPartyMember(makeTestMemberSpec('dps'),{x:10,z:10});
  let reads=0;
  const deps={parent:new Group(),time:{value:0},settings:defaultSettings,looks:new LookCache(),
    actors:{get(){reads++;}}} as unknown as FxDeps;
  const layer=new AxisEffects(deps,{} as ReferenceCasts,()=>0);
  const clip:AxisClip={...impactClip('ring'),trigger:'hit',anchor:'ground',blend:0,duration:.3};
  try {
    for(let i=0;i<120;i++)layer.handle({type:'damage',srcId:actor.id,targetId:actor.id,abilityId:'dps.cut1',
      castId:501,amount:1,absorbed:0,crit:false,killed:false,school:'physical',feel:'small',pos:{x:10,z:10}},
      w,i<60?.25:0,undefined,[clip]);
    layer.update(.06,w,actor.id);
    assert.ok(layer.surfaces.full('ring'));
    assert.ok(reads>0 && reads<120);
    const phases:number[]=[];
    const draw=layer.surfaces.draw.bind(layer.surfaces);
    layer.surfaces.draw=(kind,pose,style)=>{phases.push(style.phase);return draw(kind,pose,style);};
    layer.update(.01,w,actor.id);
    assert.ok(phases.length && phases.every(p=>Math.abs(p-.2)<1e-6));
  } finally {layer.dispose();}
});

test('a confirmed hit resolves only its selected event clip and plays its nested source once', () => {
  installContent();
  const w = new World(makeTestLayout(30, 30), 242);
  const actor = w.spawnPartyMember(makeTestMemberSpec('dps'), {x:10,z:10});
  const calls: SimEvent[] = [];
  const source = { handle: (e: SimEvent) => calls.push(e) } as unknown as ReferenceCasts;
  const deps = {
    parent: new Group(), time: {value:0}, settings: defaultSettings,
    actors: {get: () => undefined}, looks: new LookCache(),
  } as unknown as FxDeps;
  const layer = new AxisEffects(deps, source, () => 0);
  const hit: AxisClip = {...impactClip('compound'), key:'contact', trigger:'hit', event:'strike'};
  const clips: AxisClip[] = [
    {...hit, kind:'motion', asset:'motion'},
    {...hit, trigger:'pulse', asset:'pulse'},
    {...hit, event:'later', asset:'other-event'},
    {...hit, key:'other-contact', asset:'other-clip'},
    hit,
  ];
  const effect = makeFx('compound', 'extended/rend');
  const resolved: string[] = [];
  try {
    layer.handle({
      type:'damage', srcId:actor.id, targetId:actor.id, abilityId:'dps.cut1', castId:502,
      amount:1, absorbed:0, crit:false, killed:false, school:'physical', feel:'small',
      timelineKey:'strike', pos:{x:12,z:13},
    }, w, 0, 'contact', clips, asset => {
      resolved.push(asset);
      return asset === effect.id ? effect : undefined;
    });
    assert.deepEqual(resolved, ['compound','extended/rend']);
    layer.update(1/60, w, actor.id);
    layer.update(1/60, w, actor.id);
    assert.equal(calls.length, 1);
    const [event] = calls;
    assert.ok(event.type === 'abilityRelease');
    assert.equal(event.castId, 502);
    assert.deepEqual(event.aimPoint, {x:12,z:13});
  } finally {
    layer.dispose();
  }
});
