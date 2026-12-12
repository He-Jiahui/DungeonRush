import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { defaultSettings, sanitizeProfile } from '../../src/meta/profile';
import { TerrainLod, nearSurface } from '../../src/view/terrainLod';
import { WarmupPool } from '../../src/view/warmupWorkers';

test('fresh and old automatic saves use web defaults while manual choices survive', () => {
  const defaults = defaultSettings();
  assert.equal(defaults.quality,'low');
  assert.equal(defaults.resolutionScale,.75);
  assert.equal(defaults.deviceQuality,false);
  const automatic = {quality:'high',deviceQuality:true,resolutionScale:1};
  const migrated = sanitizeProfile({settings:automatic}).settings;
  assert.equal(migrated.quality,'low');
  assert.equal(migrated.deviceQuality,false);
  assert.equal(migrated.resolutionScale,.75);
  assert.equal(sanitizeProfile({settings:{...automatic,resolutionScale:.5}}).settings.resolutionScale,.5);
  const manual = sanitizeProfile({settings:{...automatic,deviceQuality:false}}).settings;
  assert.equal(manual.quality,'high');
  assert.equal(manual.resolutionScale,1);
  const restored = sanitizeProfile({settings:{...migrated,...automatic}}).settings;
  assert.equal(restored.deviceQuality,true);
  assert.equal(restored.resolutionScale,1);
});

test('only nearby visible materials are requested, with hysteresis, deduplication and cleanup', async () => {
  const camera = new THREE.PerspectiveCamera(60,1,.1,220);
  const calls:string[] = [];
  let closed = 0;
  const terrain = new TerrainLod(undefined,async name=>{
    calls.push(name);
    return {width:256,height:256,close(){closed++;}};
  });
  terrain.patch(new THREE.BoxGeometry().translate(0,0,-40),'golden-ashlar');
  terrain.patch(new THREE.BoxGeometry().translate(0,0,-41),'golden-ashlar');
  terrain.patch(new THREE.BoxGeometry().translate(0,0,10),'golden-brick');
  terrain.patch(new THREE.BoxGeometry().translate(0,0,-40),undefined,true);
  terrain.start();
  terrain.update(camera,0);
  assert.equal(calls.length,0);
  assert.equal(terrain.children[3].visible,false);
  camera.position.z=-25;
  camera.updateMatrixWorld();
  terrain.update(camera,150);
  await Promise.resolve();
  terrain.update(camera,300);
  assert.deepEqual(calls,['golden-ashlar']);
  assert.equal(terrain.children[3].visible,true);
  assert.equal(nearSurface(23,true),true);
  assert.equal(nearSurface(23,false),false);
  camera.position.z=0;
  camera.rotation.y=Math.PI;
  camera.updateMatrixWorld();
  terrain.update(camera,450);
  await Promise.resolve();
  assert.deepEqual(calls,['golden-ashlar','golden-brick']);
  terrain.dispose();
  assert.equal(closed,2);
});

test('turning away cancels stale requests and disposal releases late images', async () => {
  const camera=new THREE.PerspectiveCamera(60,1,.1,220);
  let closed=0;
  const jobs:{signal:AbortSignal;finish:()=>void}[]=[];
  const terrain=new TerrainLod(undefined,(_,signal)=>new Promise<ImageBitmap>(resolve=>{
    jobs.push({signal,finish:()=>resolve({width:256,height:256,close(){closed++;}})});
  }));
  terrain.patch(new THREE.BoxGeometry().translate(0,0,-12),'golden-brick');
  terrain.start();
  terrain.update(camera,0);
  camera.rotation.y=Math.PI;
  camera.updateMatrixWorld();
  terrain.update(camera,300);
  assert.equal(jobs[0].signal.aborted,false);
  terrain.update(camera,700);
  assert.equal(jobs[0].signal.aborted,true);
  camera.rotation.y=0;
  camera.updateMatrixWorld();
  terrain.update(camera,900);
  terrain.dispose();
  assert.equal(jobs[1].signal.aborted,true);
  jobs.forEach(job=>job.finish());
  await Promise.resolve();
  assert.equal(closed,2);
});

test('a worker receives the URL before any bytes are fetched on the main thread',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const urls:string[]=[];
  const worker={
    onmessage:undefined as ((event:{data:{result:Uint8Array}})=>void)|undefined,
    postMessage(task:{url:string}) { urls.push(task.url); },
    terminate(){},
  };
  const pool=new WarmupPool(1,()=>worker as unknown as Worker);
  const url='https://example.invalid/sub/hd/greywolf-materials/stone-512.gz';
  const result=pool.decode({kind:'material',url,key:'stone',size:512});
  assert.deepEqual(urls,[url]);
  worker.onmessage?.({data:{result:new Uint8Array(8)}});
  assert.equal((await result).length,8);
  t.mock.timers.tick(10000);
});
