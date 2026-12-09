import assert from 'node:assert/strict';
import test from 'node:test';
import { SourceWarmup } from '../../src/view/vfx/sourceWarmup';

test('changing loadouts cancels a queued compile before it can touch the new encounter',async()=>{
  let initialized=0;
  const pass={init:()=>initialized++,renderer:{},initializing:Promise.resolve()};
  const warm=new SourceWarmup(pass);
  const source={family:'extended',key:'quake',engine:{},nodeRenderer:null};
  const host={getContext:()=>({isContextLost:()=>false})};
  const first=warm.request(host,source,8);
  assert.equal(warm.request(host,source,8),first);
  assert.notEqual(warm.request(host,source,0),first);
  warm.reset();
  await warm.queue;
  assert.equal(initialized,0);
  assert.equal(warm.requested.size,0);
  assert.equal(warm.pins.size,0);
  warm.dispose();
});
