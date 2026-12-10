// After rebuilding the donor modules, compile their material variants from deterministic casts.
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve,sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';
import { casts } from './catalogue.mjs';
import { materialStage } from './material-stage.mjs';

const sources=(await build({stdin:{resolveDir:process.cwd(),contents:`
import {Group,PerspectiveCamera} from 'three';
import {SourceSpell,loadSourceSpell} from './src/view/vfx/sourceSpellRuntime';
import {shaderKey} from './src/view/webgpu/shader-key';
window.collect=async(family,entries)=>{
  const materials={};
  const camera=new PerspectiveCamera(45,1,.1,200);
  camera.position.set(0,3,8);camera.lookAt(0,1,0);camera.updateMatrixWorld();
  for(const [key,,placement] of entries){
    const lib=await loadSourceSpell(family,key);
    const stage=new SourceSpell(lib,new Group(),174);
    try {
      stage.view(camera,256,256);stage.start(placement==='line'?10:0);
      for(let tick=0;tick<960;tick++){
        stage.root.traverse(object=>{
          if(!object.material)return;
          const list=Array.isArray(object.material)?object.material:[object.material];
          for(const m of list){
            if(!m.isShaderMaterial)continue;
            const id=shaderKey(m,object);
            if(materials[id])continue;
            materials[id]={vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,defines:m.defines,
              instanced:object.isInstancedMesh && m.vertexShader.includes('USE_INSTANCING')};
          }
        });
        if(tick===240)stage.dismiss();
        if(!stage.advance(1/60,tick/60))break;
      }
    } finally { stage.dispose(); }
  }
  return materials;
};`},bundle:true,format:'esm',write:false})).outputFiles[0].contents;

function compile(materials) {
  const programs={},stages=[],index=new Map();
  const stageIndex=(stage,source,defines)=>{
    const compiled=materialStage('spell',stage,source,defines);
    const code=JSON.stringify(compiled);
    if(!index.has(code)){index.set(code,stages.length);stages.push(compiled);}
    return index.get(code);
  };
  for(const [key,m] of Object.entries(materials)){
    const defines=m.instanced?{...m.defines,USE_INSTANCING:''}:m.defines;
    programs[key]=[stageIndex('vert',m.vertexShader,defines),stageIndex('frag',m.fragmentShader,m.defines)];
  }
  return {stages,programs};
}

const root=resolve('public');
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/')return res.writeHead(200,{'content-type':'text/html'}).end('<link rel="icon" href="data:,"><script type="module" src="/collect.js"></script>');
  if(path==='/collect.js')return res.writeHead(200,{'content-type':'text/javascript'}).end(sources);
  const file=resolve(root,'.'+decodeURIComponent(path));
  if(!file.startsWith(root+sep))return res.writeHead(403).end();
  try {
    const bytes=await readFile(file);
    res.writeHead(200,{'content-type':path.endsWith('.mjs')?'text/javascript':'application/octet-stream'}).end(bytes);
  } catch {res.writeHead(404).end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({channel:process.env.DR_BROWSER || 'msedge'});
  const page=await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(()=>window.collect);
  const selected=process.argv.slice(2);
  for(const family of selected.length?selected:['linear','ext','avatar','extended','hand']){
    if(!Object.hasOwn(casts,family)||family.startsWith('shots'))throw Error(`Unknown GLSL family ${family}`);
    const materials=await page.evaluate(([f,entries])=>window.collect(f,entries),[family,casts[family]]);
    const pack=compile(materials);
    const bytes=gzipSync(JSON.stringify(pack),{level:9});
    await writeFile(`${root}/hd/fx-native/${family}-wgsl.json.gz`,bytes);
    console.log(`${family}: ${Object.keys(pack.programs).length} programs, ${pack.stages.length} distinct stages, ${bytes.length} bytes`);
  }
} finally {await browser?.close();server.closeAllConnections();server.close();}
