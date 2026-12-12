import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Scene, Vector3 } from 'three';
import { ReleasePool } from '../../src/view/webgpu/spellPlumes';
import { FieldSources } from '../../src/view/webgpu/radianceField';

test('release trail slots are bounded and stable across expiry, pauses, overflow and reset',()=>{
  const pool=new ReleasePool(), p=new Vector3(1,2,3), offset=new Vector3(-11,0,40), data=new Float32Array(152);
  for(let i=0;i<9;i++)pool.push(i*.05,p,0,0xff0000,1,.2);
  p.setScalar(0);
  assert.equal(pool.pack(data,.4,offset),8);
  assert.deepEqual([...data.slice(56,64)],[-10,2,43,0,1,0,0,9]);
  assert.equal(data[75],2);
  assert.equal(pool.pack(data,.64,offset),7);
  assert.equal(data[75],0);
  const frozen=data.slice();
  assert.equal(pool.pack(data,.64,offset),7);
  assert.deepEqual(data,frozen);
  pool.clear();assert.equal(pool.pack(data,.65,offset),0);
});

test('indirect light uses at most two sockets and decays ahead of the visible tail',()=>{
  const pool=new ReleasePool(), p=new Vector3(1,2,3), data=new Float32Array(152), lights=new Float32Array(148);
  for(let i=0;i<5;i++)pool.push(1,p,0,0x00ff00,1,.2);
  const sources=new FieldSources(),camera=new PerspectiveCamera(),root=new Scene();
  data[52]=1;
  pool.pack(data,1,p);sources.update(lights,camera,root,data);
  assert.equal(lights[55],2);
  assert.deepEqual([...lights.slice(60,63)],[2,4,6]);
  assert.equal(lights[65],5);
  assert.equal(pool.pack(data,1.48,p),5);sources.update(lights,camera,root,data);
  assert.equal(lights[55],0);
});
