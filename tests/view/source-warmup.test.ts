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

test('changing one equipped source retains shared linked variants and releases unused ones', () => {
  const removed:string[]=[];
  const shared={dispose(){removed.push('shared');}}, old={dispose(){removed.push('old');}};
  const props=new Map([[shared,{programs:new Map([['fire',{}]])}],[old,{programs:new Map([['ice',{}]])}]]);
  const warm=new SourceWarmup({renderer:{properties:props}});
  warm.pins.add(shared);warm.pins.add(old);
  warm.completed.set('a',new Set(['fire','ice']));
  warm.completed.set('b',new Set(['fire']));
  warm.retain(new Set(['b']));
  assert.deepEqual([...warm.keys],['fire']);
  assert.deepEqual([...warm.requested.keys()],['b']);
  assert.deepEqual(removed,['old']);
  warm.dispose();
  assert.deepEqual(removed,['old','shared']);
});
