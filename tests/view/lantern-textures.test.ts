import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const root='public/scenes/lantern-town/out/web/_next/';
const manifest=JSON.parse(readFileSync(root+'manifest.json','utf8'));

test('town stream image hashes and sizes match the bytes sent to the browser',()=>{
  const files=JSON.parse(readFileSync('assets/lanterntown/stream-files.json','utf8'));
  const wanted=new Set(['manifest.json',manifest.gao.file,manifest.gsh.file]);
  for(const set of [manifest.tex,manifest.texl,manifest.texn])for(const layer of Object.values<any>(set)){
    let bytes=0;
    for(const key of layer.pages??layer.files)if(key){
      const name=key+'.webp';
      wanted.add(name);
      const file=files.find((r:{path:string})=>r.path==='out/web/_next/'+name);
      if(layer.each)assert.equal(file.size,layer.each[key]);
      bytes+=file.size;
    }
    assert.equal(bytes,layer.bytes);
  }
  for(const {path,sha256,size} of files){
    if(!/\.(webp|png)$|\/manifest.json$/.test(path))continue;
    assert.ok(wanted.delete(path.split('/').at(-1)));
    const bytes=readFileSync('public/scenes/lantern-town/'+path);
    assert.equal(bytes.length,size,path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256,path);
    if(!path.endsWith('.json'))assert.ok(size<256000,path);
  }
  assert.equal(wanted.size,0);
});

test('town page stride, texture arrays and contact maps stay aligned with the baked geometry',()=>{
  assert.equal(manifest.baked,1791232033);
  assert.equal(manifest.tex[256].size,128);
  assert.equal(manifest.tex[512].size,256);
  for(const tier of [512,768])assert.equal(manifest.texl[tier].size,tier);
  assert.equal(manifest.texn[1024].size,640);
  for(const axis of ['w','h'])assert.equal(manifest.gao[axis],manifest.gsh[axis]);
  assert.equal(manifest.gao.w*manifest.gao.texel,manifest.gao.sx);
  assert.equal(manifest.gao.h*manifest.gao.texel,manifest.gao.sz);
  for(const file of ['public/scenes/lantern-town.mjs','public/hd/fx-native/lanterntown.mjs']){
    const engine=readFileSync(file,'utf8');
    assert.match(engine,/big:\[512,"large"\]/);
    assert.match(engine,/sharp:512,big:\[768,"top"\]/);
    assert.ok(!engine.includes('.webp?v=${'));
  }
});
