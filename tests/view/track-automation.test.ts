import test from 'node:test';
import assert from 'node:assert/strict';
import { Object3D } from 'three';
import { checkAutomation, localTime, sampleChannel, recordKey } from '../../src/timeline/automation';
import { fxInstances } from '../../src/timeline/axis';
import { impactClip, envelopeGain, placeLeaf } from '../../src/objects/render';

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
