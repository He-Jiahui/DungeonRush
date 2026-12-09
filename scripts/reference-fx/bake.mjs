// Bake the original meshes/materials (including upstream WebGPU/TSL) in Chromium.
// npm deps come from DungeonRush. No editor, avatar FBX, demo stage or screenshots enter the bake.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { casts, projects, packs } from './catalogue.mjs';

const only = process.argv.slice(2);
const browserPath = process.env.PLAYTEST_BROWSER || [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/chromium', '/usr/bin/google-chrome',
].find(existsSync);
const browser = await chromium.launch({executablePath: browserPath, args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog']});
let code='';
const server=createServer((req,res)=> {
  const js=req.url==='/entry.js';
  res.setHeader('content-type',js?'text/javascript':'text/html');
  res.end(js?code:'<!doctype html><meta charset=utf-8><script type=module src=/entry.js></script>');
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const url=`http://127.0.0.1:${server.address().port}/`;
try {
  for (const [family,project] of Object.entries(projects)) {
    const list=casts[family].filter(([key])=>!only.length||only.includes(family)||only.includes(`${family}/${key}`));
    if (!list.length) continue;
    const path=`./references/${project}/src`;
    const gpu=family.startsWith('shots');
    const fissures=existsSync(`${path}/effects/GroundFissures.js`);
    const entry=`
      import * as THREE from 'three';
      ${gpu?`import { WebGPURenderer } from 'three/webgpu';`:''}
      import { AbilityManager } from '${path}/abilities/AbilityManager.js';
      import { ParticleEngine } from '${path}/particles/ParticleEngine.js';
      import { DecalSystem } from '${path}/effects/GroundDecals.js';
      import { BurstSystem } from '${path}/effects/BurstSphere.js';
      import { LightPool } from '${path}/effects/LightPool.js';
      ${fissures?`import { FissureSystem } from '${path}/effects/GroundFissures.js';`:''}
      import { frame } from '${path}/core/FrameUniforms.js';
      import * as config from '${path}/config/settings.js';
      import { bakeCast } from './scripts/reference-fx/bake-cast.mjs';
      ${family==='extended'?`import {buildSerpentGeometry} from '${path}/assets/SerpentGeometry.js';`:''}
      window.capture=(key,shape,plate)=>bakeCast({THREE,AbilityManager,ParticleEngine,DecalSystem,BurstSystem,LightPool,frame,config,
        gpu:${gpu},avatar:${family==='avatar'},buildSerpentGeometry:${family==='extended'?'buildSerpentGeometry':'null'},FissureSystem:${fissures?'FissureSystem':'null'},WebGPURenderer:${gpu?'WebGPURenderer':'null'}},key,shape,plate);
      ${family==='shots'?`import {acquireCryoTextures} from '${path}/materials/shots/cryo/CryoTextures.js';
        window.cryoFloor=()=>acquireCryoTextures().dendriteMap.image.toDataURL('image/webp',.94).split(',')[1];`:''}
      window.ready=true;`;
    code=(await build({stdin:{contents:entry,resolveDir:resolve('.')},bundle:true,write:false,format:'esm',logLevel:'silent'})).outputFiles[0].text;
    for(const [key,id,shape] of list) {
      const out=`public/hd/fx-${packs[id.split('.')[0]]}`;
      await mkdir(out,{recursive:true});
      const page=await browser.newPage();
      try {
        await page.goto(url);
        await page.waitForFunction(()=>window.ready);
        if(key==='cryo'){
          await writeFile(`${out}/dendrite.webp`,Buffer.from(await page.evaluate(()=>window.cryoFloor()),'base64'));
        }
        const result=await page.evaluate(([k,s])=>window.capture(k,s),[key,shape]);
        await writeFile(`${out}/${id}.webp`,Buffer.from(result.image,'base64'));
        console.log(family,key,id,result.pixels);
      } catch(e){ console.error(`BAKE FAILED ${family}/${key}`,e.message); process.exitCode=1; }
      finally {await page.close();}
    }
  }
  // Keep the lightweight binding table independent of the presence of the reference checkouts at build time.
  const bindings={};
  for(const [family,project] of Object.entries(projects)){
    const base=`./references/${project}`;
    const { settings, ELEMENT_META }=await import(new URL(`../../references/${project}/src/config/settings.js`,import.meta.url));
    const revision=execFileSync('git',['-C',base,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
    for(const [key,id,placement] of casts[family]){
      const pack=packs[id.split('.')[0]], dir=`public/hd/fx-${pack}`;
      await mkdir(dir,{recursive:true});
      const meta=ELEMENT_META?.[key]??{};
      const preset=settings[key]??{};
      bindings[id]={pack,placement,color:meta.accent??preset.color??{fire:'#ff8238',water:'#54baff',earth:'#c99867',wind:'#a7ffe5'}[key]??'#b8edff'};
      const info={source:project,revision,key,ability:id,label:meta.label??key,preset};
      await writeFile(`${dir}/${id}.json`,JSON.stringify(info)+'\n');
    }
  }
  await writeFile('src/view/vfx/referenceBindings.json',JSON.stringify(bindings,null,2)+'\n');
} finally {server.close(); await browser.close();}
