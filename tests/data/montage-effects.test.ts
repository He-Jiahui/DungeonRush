import assert from 'node:assert/strict';
import test from 'node:test';
import { installContent } from '../../src/content';
import { axes, clipSpan } from '../../src/timeline/axis';
import { recordKey, sampleChannel } from '../../src/timeline/automation';
import { asMontage, axisProjection } from '../../src/montage/projection';
import { validateMontage } from '../../src/montage/validate';
import { effectClip, effectStart, studioMontage, writeEffect } from '../../src/editor/clipTiming';
import { collapsePhase, deleteLane, moveItems } from '../../src/editor/montageEdits';

installContent();
const skill=()=>structuredClone(axes.get('tank.slam')!);
test('displaying a native spell is lossless until the author edits or deletes it',()=>{
  const source=skill();
  const {value,finish}=studioMontage(source);
  assert.equal(value.notifies.find(n=>n.key==='source')!.fx!.asset,'avatar/earth');
  const untouched=structuredClone(value);
  finish(untouched);
  assert.deepEqual(untouched,asMontage(source));
  const removed=structuredClone(value);
  deleteLane(removed,removed.notifies.find(n=>n.key==='source')!.track);
  finish(removed);
  validateMontage(removed);
  assert.equal(removed.source,null);
  assert.ok(!studioMontage(axisProjection(removed)).value.notifies.some(n=>n.key==='source'));
});

test('a repeated spell tail trims independently and follows the release without changing recovery',()=>{
  const {value,finish}=studioMontage(skill());
  const m=structuredClone(value),length=m.length;
  const n=m.notifies.find(n=>n.key==='source')!;
  const c=effectClip(m,n);
  Object.assign(c,{count:3,interval:.2,duration:.65});
  recordKey(c,'scale',0,1);recordKey(c,'scale',.2,3);
  writeEffect(m,n,c);finish(m);
  const key=new Set([n.key]);
  moveItems(m,key,'start',.1);
  moveItems(m,key,'end',-.05);
  const cut=effectClip(m,n);
  assert.ok(Math.abs(clipSpan(cut)-.9)<1e-8);
  assert.equal(cut.trim,.25);
  assert.equal(sampleChannel(cut,'scale',0),2);
  const before=effectStart(m,n);
  moveItems(m,new Set(['$commit']),'move',.05);
  assert.ok(Math.abs(effectStart(m,n)-before-.05)<1e-8);
  assert.equal(m.notifies.find(n=>n.key==='$release')!.at,.25);
  assert.equal(m.length,length);
  const saved=JSON.parse(JSON.stringify(m));
  validateMontage(saved);
  assert.equal(axisProjection(saved).clips.find(v=>v.key===n.key)?.count,3);
  const fx=saved.notifies.find(v=>v.key===n.key)?.fx;
  assert.ok(fx?.curves?.scale);
  fx.count=0;assert.throws(()=>validateMontage(saved),/数量/);
  fx.count=3;fx.curves.scale.reverse();assert.throws(()=>validateMontage(saved),/包络/);
});

test('removing the final recovery duration keeps a valid release and no residual recovery',()=>{
  const m=asMontage(skill());
  collapsePhase(m,'recovery');
  validateMontage(m);
  const axis=axisProjection(m);
  assert.equal(axis.recovery,0);
  assert.equal(axis.windup,.2);
  assert.ok(axis.events.some(e=>e.key==='release-2'));
});
