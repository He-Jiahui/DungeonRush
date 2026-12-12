import test from 'node:test';
import assert from 'node:assert/strict';
import { Object3D } from 'three';
import { checkAutomation, localTime, sampleChannel, recordKey } from '../../src/timeline/automation';
import { fxInstances } from '../../src/timeline/axis';
import { impactClip, envelopeGain, placeLeaf,expandFx } from '../../src/objects/render';
import {makeFx} from '../../src/objects/catalog';
import {retimeKeys,trimKeys} from '../../src/timeline/automation';
import {retimeEffect} from '../../src/objects/effectTiming';
import {sampleCurve} from '../../src/objects/curve';

test('shared FX trimming preserves the draft, offsets, system tangents and normalized particle curves',()=>{
  const source=makeFx('test.material');
  source.envelopes={scale:[{x:0,y:1,mode:'smooth',slope:.75},{x:1,y:4,slope:.25}]};
  source.layers[0].duration=1.2;
  source.layers[0].at=.1;
  source.layers[0].speed=2;
  source.layers[0].emitter!.envelopes={size:[{x:0,y:1},{x:1,y:0}]};
  const result=retimeEffect(source,.3,.9,2);
  assert.ok(Math.abs(result.duration-.3)<1e-8);
  assert.ok(Math.abs(result.layers[0].trim-.4)<1e-8);
  assert.equal(result.layers[0].speed,4);
  assert.equal(result.tail,source.tail/2);
  assert.deepEqual(result.layers[0].emitter,source.layers[0].emitter);
  for(const x of [0,.1,.2,.3]){
    const expected=sampleCurve(source.envelopes.scale!,.3+x*2);
    assert.ok(Math.abs(sampleCurve(result.envelopes!.scale!,x)-expected)<1e-8);
  }
  assert.equal(source.layers[0].trim,0);
  assert.throws(()=>retimeEffect(source,0,2,1),/裁剪范围/);
});

test('recording replaces the point at the current frame, preserves tangents, and replays per repeat',()=>{
  const c={...impactClip('slash'),duration:1,count:3,interval:.5,yawStep:45};
  recordKey(c,'scale',.5,3);
  recordKey(c,'yaw',.5,45);
  c.curves!.scale![1].slope=.3;
  recordKey(c,'scale',.5+1e-10,5);
  assert.equal(c.curves!.scale!.length,2);
  assert.equal(c.curves!.scale![1].slope,.3);
  assert.equal(sampleChannel(c,'scale',localTime(c,.75)),3);
  assert.equal(sampleChannel(c,'yaw',localTime(c,.5)),0);
  const cp=fxInstances(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(cp.map(k=>sampleChannel(k,'yaw',.5)),[45,90,135]);
  assert.equal(localTime(c,1.75),.75);
  checkAutomation(c);
  c.curves!.scale!.reverse();
  assert.throws(()=>checkAutomation(c),/关键帧/);
});
test('delayed layers sample scale, rotation and opacity from the parent instance clock',()=>{
  const clip=impactClip('slash');
  clip.at=3.25;
  clip.gain=.5;
  recordKey(clip,'opacity',1,0);
  recordKey(clip,'scale',1,3);
  recordKey(clip,'pitch',1,90);
  const leaf={instanceStart:3,clip,nodes:[]},g=new Object3D();
  placeLeaf(leaf,.25,g);
  assert.equal(g.scale.x,2);
  assert.ok(Math.abs(g.rotation.x-Math.PI/4)<1e-6);
  assert.equal(envelopeGain(leaf,.25),.25);
  assert.equal(envelopeGain({...leaf,instanceStart:3.25},0),.5);
});
test('cropping through a smooth tangent and retiming preserves the motion after the new in point',()=>{
  const c=impactClip('slash');
  c.curves={scale:[{x:0,y:1,slope:1,mode:'smooth'},{x:1,y:3,slope:-.5}]};
  const original=structuredClone(c);
  trimKeys(c,.25);retimeKeys(c,2);
  for(const t of [0,.25,.5,1,1.5])
    assert.ok(Math.abs(sampleChannel(c,'scale',t)-sampleChannel(original,'scale',t/2+.25))<1e-7);
});
test('a short clip still emits rate particles even when the life exceeds the clip duration',()=>{
  const fx=makeFx('short');const layer=fx.layers[0];
  layer.duration=.4;layer.speed=2;layer.trim=.1;layer.emitter!.life=1;
  const c=impactClip(fx.id);c.duration=.2;
  const [short]=expandFx(c,()=>fx);
  assert.equal(short.emissionEnd,.9);assert.equal(short.clip.duration,.2);
  c.duration=3;
  assert.equal(expandFx(c,()=>fx)[0].clip.duration,.9);
});
