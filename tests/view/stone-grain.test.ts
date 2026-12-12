import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {NoColorSpace,RED_GREEN_RGTC2_Format} from 'three';
import {stoneGrain} from '../../src/view/webgpu/stoneGrain';

test('stone normal is linear BC5 with every mip through the 1px tail',()=>{
  const data=readFileSync('public/hd/fx-grain/stone.ktx2');
  const t=stoneGrain(data);
  assert.ok(t);
  assert.equal(t.format,RED_GREEN_RGTC2_Format);
  assert.equal(t.colorSpace,NoColorSpace);
  assert.deepEqual(t.mipmaps?.map(m=>m.width),[256,128,64,32,16,8,4,2,1]);
  assert.equal(t.generateMipmaps,false);
  assert.equal(stoneGrain(data.subarray(0,-1)),undefined);
  data.writeUInt32LE(1,44);
  assert.equal(stoneGrain(data),undefined);
  t.dispose();
});
