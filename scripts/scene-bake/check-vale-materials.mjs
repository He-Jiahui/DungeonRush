// Verify every uploaded mip-zero array against the original WebGL baker's readback.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {mkdir,readFile,stat,writeFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';

const root=resolve('public'),report=resolve('.cache/native-frame/vale-materials');
await mkdir(report,{recursive:true});
const code=(await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';
import {loadValeMaterials} from './src/view/scenes/vale-materials.js';
import manifest from './public/scenes/vale-materials/index.json';
window.check=async()=>{
  const {openNativeFrame}=await import('/hd/fx-native/frame.mjs');
  const frame=await openNativeFrame(document.querySelector('canvas')),r=frame.renderer,d=r.backend.device;
  const validation=[];
  d.addEventListener('uncapturederror',e=>validation.push(e.error.message));
  const start=performance.now();
  const bake=await loadValeMaterials(T,r.getMaxAnisotropy());
  const loadMs=performance.now()-start;
  const results=[];
  try{
    for(const [name,s] of Object.entries(manifest))for(const kind of ['a','b']){
      const t=bake.sets[name][kind];
      r.initTexture(t);
      const gpu=r.backend.get(t).texture;
      const buffer=d.createBuffer({size:s[kind].bytes,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
      try{
        const encoder=d.createCommandEncoder();
        const width=s.width??s.size,height=s.height??s.size;
        encoder.copyTextureToBuffer({texture:gpu},{buffer,bytesPerRow:width*4,rowsPerImage:height},[width,height,s.count]);
        d.queue.submit([encoder.finish()]);await buffer.mapAsync(GPUMapMode.READ);
        const digest=await crypto.subtle.digest('SHA-256',buffer.getMappedRange());
        results.push({name,kind,layers:gpu.depthOrArrayLayers,levels:gpu.mipLevelCount,format:gpu.format,
          hash:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')});
      }finally{buffer.destroy();}
    }
    return {loadMs,results,validation};
  }finally{bake.dispose();frame.dispose();}
};`},external:['/hd/*'],bundle:true,format:'esm',write:false})).outputFiles[0].contents;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/')return res.writeHead(200,{'content-type':'text/html'}).end('<link rel="icon" href="data:,"><canvas></canvas><script type="module" src="/probe.js"></script>');
  if(path==='/probe.js')return res.writeHead(200,{'content-type':'text/javascript'}).end(code);
  const file=resolve(root,'.'+path);
  if(!file.startsWith(root+sep))return res.writeHead(403).end();
  try{
    const info=await stat(file);
    res.writeHead(200,{'content-length':info.size,'content-type':['.js','.mjs'].includes(extname(file))?'text/javascript':'application/octet-stream'});
    createReadStream(file).on('error',e=>res.destroy(e)).pipe(res);
  }catch{res.writeHead(404).end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try{
  browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist']});
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const address=`http://127.0.0.1:${server.address().port}`;
  await page.goto(address);await page.waitForFunction(()=>!!window.check);
  const result=await page.evaluate(()=>window.check());
  const manifest=JSON.parse(await readFile('public/scenes/vale-materials/index.json','utf8'));
  for(const {name,kind,layers,levels,format,hash} of result.results){
    assert.equal(hash,manifest[name][kind].sha256,name+' '+kind);
    assert.equal(layers,manifest[name].count);
    const s=manifest[name];
    assert.equal(levels,Math.floor(Math.log2(Math.max(s.width??s.size,s.height??s.size)))+1);
    assert.equal(format,kind==='a'?'rgba8unorm-srgb':'rgba8unorm');
  }
  assert.deepEqual([...errors,...result.validation],[]);
  await writeFile(resolve(report,'gpu-readback.json'),JSON.stringify(result,null,2));
  console.log(`${result.results.length} native textures verified in Edge ${browser.version()}`);
}finally{await browser?.close();server.closeAllConnections();server.close();}
