// Run the pinned source baker offline. Preserve all four bytes of each texel, including
// the sRGB encoding in A and the linear normals/roughness/occlusion in B.
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';

const root=resolve('references/unsung-vale/src');
const three=resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||'.cache/upstream-vale/node_modules/three');
const impostorsOnly=process.argv.includes('--impostors');
if(JSON.parse(await readFile(three+'/package.json')).version!=='0.187.0')throw Error('Expected Three r187');
const directory=resolve('public/scenes/vale-materials');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const code=(await build({stdin:{resolveDir:root,contents:`
import * as T from 'three';
import {TextureForge} from './engine/forge.js';
import {TERRAIN_MATERIALS} from './world/terrainMaterials.js';
import {ARCH_MATERIALS} from './world/arch/archMaterial.js';
import {BARK,Forest} from './world/flora/forest.js';
import {bakeLeafAtlas} from './world/flora/leafAtlas.js';
const renderer=new T.WebGLRenderer({antialias:false});
const gl=renderer.getContext();
const forge=new TextureForge(renderer);
const sources={terrain:TERRAIN_MATERIALS,architecture:ARCH_MATERIALS,bark:[{name:'bark',code:BARK,bump:12}]};
window.bake=async name=>{
  const size=['terrain','architecture'].includes(name)?1024:512;
  const materials=sources[name];
  const count=name==='impostors'?1:materials?.length??10;
  let targets;
  if(name==='impostors'){
    const pipe={renderer,lit:()=>({uTime:{value:0},uFrame:{value:0}}),globals:{uSunDir:{value:new T.Vector3()}},
      camUniforms:{uCamPos:{value:new T.Vector3()}},depthDefines:{},shadows:{addCaster(){}}};
    const forest=new Forest(pipe,{});
    targets=[forest.impA,forest.impB];
  }else targets=(materials?forge.bake(materials,size):bakeLeafAtlas(renderer,size)).targets;
  const {width,height}=targets[0];
  const hashes={};
  for(let i=0;i<2;i++){
    const target=targets[i],kind=i===0?'a':'b',bytes=new Uint8Array(width*height*4*count);
    for(let layer=0;layer<count;layer++){
      renderer.setRenderTarget(target,layer);
      const row=bytes.subarray(layer*width*height*4,(layer+1)*width*height*4);
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,row);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Readback failed for '+name+' '+kind+' '+layer);
    }
    const digest=await crypto.subtle.digest('SHA-256',bytes);
    hashes[kind]=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    const response=await fetch('/'+name+'-'+kind,{method:'POST',headers:{'x-width':String(width),'x-height':String(height)},body:bytes});
    if(!response.ok)throw Error('Writing material data failed');
    target.dispose();
  }
  renderer.setRenderTarget(null);
  return {width,height,count,names:materials?.map(m=>m.name),hashes};
};`},alias:{three},format:'esm',bundle:true,write:false,plugins:[{name:'vale-bake-inputs',setup(api){
  api.onLoad({filter:/[/\\]flora[/\\]forest\.js$/},async({path})=>({contents:(await readFile(path,'utf8'))+'\nexport {BARK};'}));
  api.onLoad({filter:/[/\\]flora[/\\]leafAtlas\.js$/},async({path})=>({contents:(await readFile(path,'utf8')).replace(
    'return { a: a.texture, b: b.texture };','return { a: a.texture, b: b.texture, targets:[a,b] };')}));
}}]})).outputFiles[0].contents;
await mkdir(directory,{recursive:true});
const manifest=impostorsOnly?JSON.parse(await readFile(resolve(directory,'index.json'),'utf8')):{},written={};
const server=createServer(async(req,res)=>{
  if(req.url==='/')return res.writeHead(200,{'content-type':'text/html'}).end('<link rel="icon" href="data:,"><script type="module" src="/bake.mjs"></script>');
  if(req.url==='/bake.mjs')return res.writeHead(200,{'content-type':'text/javascript'}).end(code);
  const match=/^\/(terrain|architecture|bark|foliage|impostors)-([ab])$/.exec(req.url);
  if(!match || req.method!=='POST')return res.writeHead(404).end();
  try{
    const parts=[];for await(const part of req)parts.push(part);
    const bytes=Buffer.concat(parts),digest=hash(bytes),file=`${match[1]}-${match[2]}-${digest.slice(0,12)}.bin.gz`;
    const width=Number(req.headers['x-width']),height=Number(req.headers['x-height']);
    const plane=width*height,encoded=Buffer.allocUnsafe(bytes.length);
    if(!Number.isSafeInteger(plane)||width<1||height<1||bytes.length%(4*plane)!==0)throw Error('Invalid texture dimensions');
    for(let layer=0;layer<bytes.length;layer+=4*plane){
      for(let channel=0;channel<4;channel++){
        const start=layer+channel*plane;
        for(let i=0;i<plane;i++){
          const at=layer+4*i+channel;
          encoded[start+i]=i<width?bytes[at]:bytes[at]-bytes[at-4*width];
        }
      }
    }
    const compressed=gzipSync(encoded,{level:9});
    await writeFile(resolve(directory,file),compressed);
    written[match[1]+'-'+match[2]]={file,sha256:digest,bytes:bytes.length,compressedBytes:compressed.length};
    res.writeHead(200).end();
  }catch(error){res.writeHead(500).end(String(error));}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try{
  browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist']});
  const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.address().port}`);
  const errors=[];
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  for(const name of impostorsOnly?['impostors']:['terrain','architecture','bark','foliage','impostors']){
    const {width,height,count,names,hashes}=await page.evaluate(name=>window.bake(name),name);
    if(errors.length)throw Error(errors.join('\n'));
    const a=written[name+'-a'],b=written[name+'-b'];
    for(const [kind,asset] of Object.entries({a,b}))if(asset.sha256!==hashes[kind]||asset.bytes!==width*height*4*count)throw Error('Incomplete '+name);
    manifest[name]={...(name==='impostors'?{width,height}:{size:width}),count,names,a,b};
    console.log(name,count,width,height,a.compressedBytes+b.compressedBytes);
  }
  await writeFile(resolve(directory,'index.json'),JSON.stringify(manifest,null,2)+'\n');
}finally{await browser?.close();server.closeAllConnections();server.close();}
