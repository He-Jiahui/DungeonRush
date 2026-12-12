import assert from 'node:assert/strict';
import test from 'node:test';
import type { ActionState } from '../../src/core/types';
import { montages } from '../../src/montage/catalog';
import { montageTime, sampleSlots, sourcePhase, viewFx } from '../../src/montage/sampling';
import { validateMontage } from '../../src/montage/validate';
import { bakeLook, rulerFrame } from '../../src/view/vfx/skillTimeline';
import { getAbility } from '../../src/core/registry';
import { installContent } from '../../src/content';

installContent();
const action = { castId:1, section:1, duration:.25, t:.0625, phase:'recovery' } as ActionState;
test('the scaled section clock samples trimmed, blended and looping slots in pose order', () => {
  const m=structuredClone(montages.get('tank.slam')!);
  m.sections=[{id:'a',name:'A',start:0},{id:'b',name:'B',start:1,rate:2}];
  m.length=2;
  m.slots=(['additive','upper','full','upper'] as const).map((slot,i)=>({name:slot,slot,id:String(i),muted:i===3,
    segments:[{key:String(i),at:1,duration:1,from:.2,to:.6,blendIn:.5,asset:'bash'}]}));
  assert.equal(montageTime(action,m),1.25);
  const samples=sampleSlots(action,m);
  assert.deepEqual(samples.map(s=>s.track.slot),['full','upper','additive']);
  assert.equal(samples[0].weight,.5);
  assert.ok(Math.abs(sourcePhase(samples[0],.5)-.3)<1e-8);
  samples[0].segment.loop=true;
  assert.ok(Math.abs(sourcePhase(samples[0],.5)-.3)<1e-8);
});

test('manual baking affects one draft; ruler FX follow rewind and event FX retain their source',()=>{
  const original=montages.get('mage.bolt1')!, m=structuredClone(original);
  bakeLook(m,getAbility(m.id));
  assert.ok(original.look && !m.look);
  const hit=m.notifies.find(n=>n.on?.event==='hit')!;
  hit.on!.source=m.notifies.find(n=>n.class==='Effects')!.payload![0].key;
  validateMontage(JSON.parse(JSON.stringify(m)));
  assert.equal(viewFx(m).events.find(c=>c.key===hit.key)?.event,hit.on!.source);
  const start={...action,section:0,t:0};
  const frame=rulerFrame(start,m);
  assert.ok(frame.cues.length);
  assert.equal(rulerFrame(start,m,frame.cursor).cues.length,0);
  assert.deepEqual(rulerFrame(start,m,{...frame.cursor,at:.1}).cues,frame.cues);
});
