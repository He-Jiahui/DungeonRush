import assert from 'node:assert/strict';
import test from 'node:test';
import {frame,moveBoundary,moveItems,snapDelta} from '../../src/editor/montageEdits';
import {showcaseA} from '../../src/montage/showcases';
import {validateMontage} from '../../src/montage/validate';
import {axisProjection,storedSkill} from '../../src/montage/projection';

test('ripple moves following keys, Alt leaves the ruler fixed, and round trips retain the branch',()=>{
  const m=showcaseA(),n=m.notifies.find(n=>n.key==='hit3')!;
  moveBoundary(m,1,1,true);
  assert.deepEqual([frame(m.length),frame(n.at),frame(n.duration!)],[84,66,6]);
  moveBoundary(m,1,.85,false);
  assert.deepEqual([frame(m.length),frame(n.at),frame(m.sections[1].start)],[84,66,51]);
  validateMontage(m);
  assert.deepEqual(storedSkill(structuredClone(axisProjection(m))),m);
});

test('segment trim, slip, blend and multi-key movement use frame coordinates',()=>{
  const m=showcaseA();
  m.slots[0].segments.push({key:'segment',asset:'idle',at:0,duration:1,from:0,to:1});
  const s=m.slots[0].segments[0],keys=new Set(['segment']);
  moveItems(m,keys,'start',.2);moveItems(m,keys,'end',-.2);moveItems(m,keys,'slip',.1);
  moveItems(m,keys,'blendIn',.05);moveItems(m,keys,'blendOut',-.1);
  assert.deepEqual([s.at,s.duration,s.from,s.to,s.blendIn!,s.blendOut!].map(frame),[12,36,18,54,3,6]);
  keys.add('hit1');moveItems(m,keys,'move',-.5);
  assert.equal(frame(s.at),6);assert.equal(m.notifies.find(n=>n.key==='hit1')!.at,0);
  assert.equal(frame(snapDelta(m,s,keys,.392,'move',.02)),24);
});
