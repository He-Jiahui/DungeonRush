import test from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { WarmupPool, warmupConcurrency } from '../../src/view/warmupWorkers';

const material = {kind:'material',key:'brick',size:2,blob:new Blob([new Uint8Array(32)])} as const;
const programs = {programs:{fire:[0,1]},stages:['vertex','fragment']};
const pack = {kind:'wgsl',blob:new Blob([JSON.stringify(programs)])} as const;

class FakeWorker {
  onmessage?:Worker['onmessage'];
  onerror?:Worker['onerror'];
  stopped = false;
  posted:string[] = [];
  postMessage(task:{kind:string}) { this.posted.push(task.kind); }
  complete(result:unknown) { this.onmessage?.call(this as unknown as Worker, new MessageEvent('message',{data:{result}})); }
  fail() { this.onerror?.call(this as unknown as Worker, new Event('error') as ErrorEvent); }
  terminate() { this.stopped = true; }
}

function fakePool(limit:number) {
  const workers:FakeWorker[] = [];
  const pool = new WarmupPool(limit,()=>{
    const worker = new FakeWorker();
    workers.push(worker);
    return worker as unknown as Worker;
  });
  return {pool,workers};
}

test('warmup leaves CPU headroom, prioritizes WGSL and releases idle workers', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  assert.deepEqual([1,2,4,16].map(warmupConcurrency),[0,1,2,3]);
  const {pool,workers} = fakePool(2);
  const a = pool.decode(material), b = pool.decode(material), c = pool.decode(material), d = pool.decode(pack);
  assert.equal(workers.length,2);
  workers[0].complete(new Uint8Array(32));
  assert.deepEqual(workers[0].posted,['material','wgsl']);
  workers[1].complete(new Uint8Array(32));
  assert.deepEqual(workers[1].posted,['material','material']);
  workers[0].complete(programs);
  workers[1].complete(new Uint8Array(32));
  assert.deepEqual(await d,programs);
  await Promise.all([a,b,c]);
  assert.equal(workers.length,2);
  t.mock.timers.tick(10000);
  assert.ok(workers.every(w=>w.stopped));
});

test('scene disposal cancels running and queued jobs while unrelated loads can proceed', async () => {
  const {pool,workers} = fakePool(1);
  const controller = new AbortController();
  const a = pool.decode(material,controller.signal), b = pool.decode(material,controller.signal);
  const c = pool.decode(material);
  controller.abort();
  await Promise.all([a,b].map(p=>assert.rejects(p,{name:'AbortError'})));
  assert.equal(workers.length,2);
  assert.equal(workers[0].stopped,true);
  workers[1].complete(new Uint8Array(32));
  assert.deepEqual(await c,new Uint8Array(32));
  workers[1].fail();
});

test('worker failure recovers active and queued blobs without fetching again', async () => {
  const {pool,workers} = fakePool(1);
  const a = pool.decode(pack), b = pool.decode(material);
  workers[0].fail();
  assert.deepEqual(await a,programs);
  assert.deepEqual(await b,new Uint8Array(32));
  assert.deepEqual(await pool.decode(pack),programs);
  assert.equal(workers.length,1);
  const blocked = new WarmupPool(2,()=>{ throw Error('worker blocked'); });
  assert.deepEqual(await blocked.decode(pack),programs);
});

test('gzip and raw materials decode both RGBA planes, resetting deltas each row', async () => {
  const {pool} = fakePool(0);
  const delta = Uint8Array.from({length:32},(_,i)=>i+230);
  const expected = delta.map((x,i)=>i%8<4 ? x : x+delta[i-4]);
  for (const bytes of [delta,new Uint8Array(gzipSync(delta))]) {
    assert.deepEqual(await pool.decode({...material,blob:new Blob([bytes])}),expected);
  }
  await assert.rejects(pool.decode({...material,size:4}),/Incomplete material brick/);
  const bytes = readFileSync('public/hd/fx-native/linear-wgsl.json.gz');
  const decoded = await pool.decode({...pack,blob:new Blob([new Uint8Array(bytes)])});
  assert.deepEqual(decoded,JSON.parse(gunzipSync(bytes).toString()));
});

test('the shipped native spell loader uses the decoder and shares one family request', async () => {
  const root = 'public/hd/fx-native/';
  const {modules} = JSON.parse(readFileSync(root+'sources.json','utf8'));
  const modulePath = '../../public/hd/fx-native/frame.mjs';
  const {NativeFrame} = await import(modulePath);
  const source = Object.keys(modules).find(file=>readFileSync(root+file,'utf8').includes('-wgsl.json.gz'))!;
  assert.equal(createHash('sha256').update(readFileSync(root+source)).digest('hex'),modules[source]);
  const frame = new NativeFrame({info:{}}, {});
  const fetch = globalThis.fetch;
  let requests=0, decodes=0;
  globalThis.fetch = async () => { requests++; return new Response('fixture'); };
  try {
    const load = () => frame.loadSourcePrograms('linear', async (response:Response)=>{
      decodes++;
      assert.equal(await response.text(),'fixture');
      return programs;
    });
    assert.deepEqual(await Promise.all([load(),load()]),[true,true]);
    assert.equal(requests,1);
    assert.equal(decodes,1);
    assert.equal(await frame.loadSourcePrograms('shots'),false);
  } finally { globalThis.fetch = fetch; }
});
