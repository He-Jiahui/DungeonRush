// Read the HDR target of the production WebGPU frame before and after an opaque occluder.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { resolve, sep } from 'node:path';
import { casts } from './catalogue.mjs';

const multisampled=process.argv.includes('--msaa');
const code=(await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';
import {installContent} from './src/content';
import {ReferenceCasts} from './src/view/vfx/referenceCasts';
import {axes} from './src/timeline/axis';
import {emitterPoints} from './src/objects/render';
import {loadSourceSpell} from './src/view/vfx/sourceSpellRuntime';
import {ClarityGovernor} from './src/view/clarity';
import {defaultSettings} from './src/meta/profile';
import {checkHandDetails} from './scripts/reference-fx/hand-details.js';
import {checkWarningCues} from './scripts/reference-fx/check-warning-cues.js';
import {checkValeFoliage} from './scripts/scene-bake/check-vale-foliage.js';
import {checkValeShadows} from './scripts/scene-bake/check-vale-shadows.js';
installContent();
const {openNativeFrame}=await import('/hd/fx-native/frame.mjs');
const frame=await openNativeFrame(document.querySelector('canvas'));
// A GLSL warmup with a different environment builds a different r185 shader
// even when geometry, material and light count already match the live draw.
const compileSource=frame.compileSource;
frame.compileSource=function(scene,camera,liveScene){
  if(scene.environment!==liveScene.environment)throw Error('Source warmup uses a different scene environment');
  return compileSource.call(this,scene,camera,liveScene);
};
frame.renderer.setSize(256,160);
frame.bind(.12);
window.handDetails=()=>checkHandDetails(frame);
window.valeFoliage=()=>checkValeFoliage(frame);
window.valeShadows=()=>checkValeShadows(frame);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1.6,.1,120);
scene.background=new T.Color(0);
camera.position.set(12,8,18);camera.lookAt(0,1,3);camera.updateMatrixWorld();
const parent=new T.Group();scene.add(parent);
const layer=new ReferenceCasts(parent,()=>0,new ClarityGovernor(),camera);
const world={getEntity:id=>({id,pos:{x:0,z:0}})},settings=defaultSettings();
const wall=new T.Mesh(new T.BoxGeometry(50,42,.4),new T.MeshBasicMaterial({color:0}));
wall.quaternion.copy(camera.quaternion);wall.position.copy(camera.position).multiplyScalar(.75);
scene.add(wall);
const foreground=new T.Scene();
const target=${multisampled} ? new T.WebGLRenderTarget(256,160,{
  type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(256,160)
}) : null;
if(target){
  scene.remove(wall);
  foreground.add(wall);
  foreground.background=new T.Color(0);
  frame.spellSamples=target.samples;
  await frame.prepareSpellPasses(target);
}
window.checkWarningCues=()=>checkWarningCues(frame,target,scene,foreground,camera,wall,layer);
window.checkSpellGrade = async (gain) => {
  const renderer=frame.renderer, oldColor=renderer.getClearColor(new T.Color()), oldAlpha=renderer.getClearAlpha();
  const originalCopy=renderer.copyTextureToTexture;
  let copies=0, reads=[];
  renderer.copyTextureToTexture=function(...args){copies++;return originalCopy.apply(this,args);};
  const sample=()=>renderer.readRenderTargetPixelsAsync(frame.world,3,4,1,1);
  const fill=(color,alpha)=>{renderer.setClearColor(new T.Color(...color),alpha);renderer.clear(true,false,false);};
  const draw=()=>{
    fill([.22,1.8,.65],.62);
    reads.push(sample());
    frame.spell(()=>{
      fill([5.1,.15,1.9],.23);
      reads.push(sample());
    },new T.Color(.8,.5,.2),gain);
    reads.push(sample());
  };
  try{
    if(target)frame.drawOverlay(target,null,scene,camera,draw);
    else frame.draw(scene,camera,draw);
    const values=await Promise.all(reads);
    return {copies,values:values.map(p=>Array.from(p.slice(0,4),v=>T.DataUtils.fromHalfFloat(v)))};
  }finally{renderer.copyTextureToTexture=originalCopy;renderer.setClearColor(oldColor,oldAlpha);}
};
window.checkEyeDepth=async()=>{
  const probeScene=new T.Scene(),lens=new T.PerspectiveCamera(50,1,.3,400);
  const quad=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshBasicMaterial());
  probeScene.add(quad);lens.updateMatrixWorld();
  const read=async(distance)=>{
    quad.visible=distance!==null;
    if(quad.visible)quad.position.z=-distance;
    const capture=()=>frame.spellDepth(lens);
    if(target){
      frame.drawHeight(probeScene,lens,target);
      frame.drawOverlay(target,null,new T.Scene(),lens,capture);
    }else frame.draw(probeScene,lens,capture);
    const tex=frame.softDepthTexture('shots2');
    const data=await frame.renderer.readRenderTargetPixelsAsync(tex.renderTarget,
      Math.floor(tex.image.width/2),Math.floor(tex.image.height/2),2,1,1);
    return T.DataUtils.fromHalfFloat(data[0]);
  };
  try{return [await read(3),await read(17),await read(null)];}
  finally{quad.geometry.dispose();quad.material.dispose();}
};
window.checkEmitter=async()=>{
  const probe=new T.Scene(),lens=new T.PerspectiveCamera(50,1.6,.1,100);
  probe.background=new T.Color(0);
  const sample=emitterPoints(1), live=emitterPoints(1);
  try{
    await frame.prepare(probe,lens,[sample]);
    live.position.z=-4;
    live.geometry.attributes.shade.setXYZW(0,1,1,1,1);
    live.geometry.attributes.diameter.setX(0,.18);
    probe.add(live);
    const draw=async()=>{
      frame.draw(probe,lens,()=>{});
      const pixels=await frame.renderer.readRenderTargetPixelsAsync(frame.world,0,0,256,160);
      let lit=0;
      for(let i=0;i<pixels.length;i+=4)if(pixels[i]>0)lit++;
      return lit;
    };
    const start=window.emitterPipelines;
    const lit=await draw();
    return {lit,newPipelines:window.emitterPipelines-start,missing:[...frame.pendingMaterials]};
  } finally {for(const p of [sample,live]){p.geometry.dispose();p.material.dispose();}}
};
window.checkArenaFloor=async arenaId=>{
  const monument=arenaId==='stonehenge-solstice';
  const open=arenaId==='night-watch'?(await import('/hd/fx-native/nightwatch.mjs')).openNightWatch:
    monument?(await import('/hd/fx-native/solstice.mjs')).openSolstice:arenaId==='ritual-circle'?(await import('/hd/fx-native/ritualcircle.mjs')).openRitualCircle:
    (await import('/hd/fx-native/castingcourts.mjs')).openCastingCourt;
  const r=frame.renderer;
  let readback,clearDepth=false;
  const arena=await open(r,new AbortController().signal,(hdr,lens)=>{
    if(clearDepth){const previous=r.getRenderTarget();r.setRenderTarget(hdr);r.clear(false,true,false);r.setRenderTarget(previous);}
    const read=()=>r.readRenderTargetPixelsAsync(hdr,0,0,hdr.width,hdr.height);
    const before=read();frame.drawOverlay(hdr,null,scene,lens,()=>layer.drawNative(frame,lens));
    readback=Promise.all([before,read()]).then(([a,b])=>{
      let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])n++;
      return n;
    });
  },arenaId);
  const source={family:'linear',key:'ice',placement:'target'},id='mage.hf.quill3';
  const lens=arena.camera;
  // The Heel Stone leans. Place the probe through the surveyed upper mass and
  // limit the cast footprint so it cannot legitimately extend beyond either edge.
  const x=monument?60.18:0,z=monument?-47.366:0;
  if(monument)parent.scale.setScalar(.15);
  lens.position.set(x,10,z+.02);lens.lookAt(x,0,z);lens.aspect=1.6;
  lens.updateProjectionMatrix();lens.updateMatrixWorld();wall.visible=false;
  const anchor=new T.Vector3();
  const sample=y=>{parent.position.set(x,y,z);arena.render(0,0,anchor);return readback;};
  try{
    frame.spellSamples=arena.target.samples;await frame.prepareSpellPasses(arena.target);
    await layer.prepareLoadout([id],undefined,frame);
    await layer.warmNative(frame,await loadSourceSpell(source.family,source.key),0);
    layer.handle({type:'abilityRelease',id:1,castId:241,abilityId:id,pos:{x:0,z:0},aimPoint:{x:0,z:0},yaw:0,feel:'large'},
      world,1,settings,0,{source,duration:3,speed:1,age:0,scale:1,place:()=>{}});
    await new Promise(done=>setTimeout(done,0));
    let above=0;
    for(let i=0;i<90 && above<20;i++){layer.update(1/60,world,settings);if(i%3===2)above=await sample(monument?6:1);}
    const hiddenHeight=monument?1:-10;
    const covered=await sample(hiddenHeight);
    if(monument){
      const previous=r.getRenderObjectFunction();
      r.setRenderObjectFunction((obj,sc,cam,geo,mat,...rest)=>{
        if(mat.name!=='Solstice stone')r.renderObject(obj,sc,cam,geo,mat,...rest);
      });
      try{return {arena:arenaId,id,above,covered,withoutStone:await sample(hiddenHeight)};}
      finally{r.setRenderObjectFunction(previous);}
    }
    clearDepth=true;
    return {arena:arenaId,id,above,covered,withoutFloorDepth:await sample(hiddenHeight)};
  }finally{parent.position.set(0,0,0);parent.scale.setScalar(1);layer.reset();arena.dispose();}
};
async function pixels(blocked){
  wall.visible=blocked;
  if(target){
    frame.drawHeight(foreground,camera,target);
    frame.drawOverlay(target,null,scene,camera,()=>layer.drawNative(frame,camera));
  }else frame.draw(scene,camera,()=>layer.drawNative(frame,camera));
  const data=await frame.renderer.readRenderTargetPixelsAsync(target??frame.world,0,0,256,160);
  let count=0;
  for(let i=0;i<data.length;i+=4)if(data[i]||data[i+1]||data[i+2])count++;
  return count;
}
window.checkGoldenWater=async()=>{
  const {openGoldenLine}=await import('/hd/fx-native/goldenline.mjs');
  const line=await openGoldenLine(frame.renderer,new AbortController().signal,()=>{});
  try{
    const {scene,streamer,world,dungeon}=line.ride;
    const water=scene.children.filter(mesh=>mesh.name==='water');
    const disposed=water.map(()=>0);
    let materialDisposed=false;
    water.forEach((mesh,i)=>{
      mesh.geometry.addEventListener('dispose',()=>disposed[i]++);
      mesh.material.addEventListener('dispose',()=>{materialDisposed=true;});
    });
    // Seek beyond the entire initial streaming range, then draw the next frame.
    streamer.setFocus(world.track.zOfS(dungeon.state.sFront)+20000);
    dungeon.step(1/60);
    dungeon.render();
    return {disposed,detached:water.every(mesh=>!mesh.parent),materialDisposed};
  }finally{line.dispose();}
};
window.checkValeFloor=async()=>{
  const {openNativeVale}=await import('/hd/fx-native/unsungvale.mjs');
  let discardDepth=false,showWater=true,readback,onlySurface;
  const meshes=new Map();
  const r=frame.renderer;
  // Return to the hub while both the asset workers and the first sky batch are pending,
  // then open a fresh valley on the same device.
  const leaving=new AbortController();
  const interrupted=openNativeVale(r,'low',leaving.signal);
  leaving.abort();
  try{
    const abandoned=await interrupted;
    abandoned.dispose();
    throw Error('Abandoned Vale entry completed');
  }catch(error){if(error!==leaving.signal.reason)throw error;}
  function delta(before,after){
    return Promise.all([before,after]).then(([a,b])=>{
      let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;
      return changed;
    });
  }
  const vale=await openNativeVale(r,'high',new AbortController().signal,(hdr,source,water)=>{
    camera.coordinateSystem=source.coordinateSystem;camera.near=source.near;camera.far=source.far;
    camera.projectionMatrix.copy(source.projectionMatrix);camera.projectionMatrixInverse.copy(source.projectionMatrixInverse);
    const read=()=>r.readRenderTargetPixelsAsync(hdr,0,0,hdr.width,hdr.height);
    if(onlySurface){
      const previous=r.getRenderObjectFunction(),before=read();
      r.setRenderObjectFunction((o,sc,cam,geo,mat,...args)=>{
        if(mat.name.startsWith('Dungeon ')){
          meshes.set(mat.name,o);
          if(mat.name!=='Dungeon '+onlySurface)return;
        }
        r.renderObject(o,sc,cam,geo,mat,...args);
      });
      try{water();}finally{r.setRenderObjectFunction(previous);}
      readback=delta(before,read());
      return;
    }
    frame.drawOverlay(hdr,null,scene,camera,()=>{
      if(discardDepth){r.setRenderTarget(hdr);r.clear(false,true,false);}
      const before=read();
      layer.drawNative(frame,camera);
      readback=delta(before,read());
    },showWater?water:undefined);
  });
  wall.visible=false;
  camera.position.set(0,10,.02);camera.lookAt(0,0,0);camera.updateMatrixWorld();
  vale.camera.position.copy(camera.position).add(new T.Vector3(-519,210.4,-70));
  vale.camera.quaternion.copy(camera.quaternion);vale.camera.aspect=1.6;
  async function sample(y,clear=false){
    parent.position.y=y;discardDepth=clear;vale.render(0);return readback;
  }
  try{
    const id='mage.hf.quill3',source={family:'linear',key:'ice',placement:'target'};
    await layer.prepareLoadout([id],undefined,frame);
    await layer.warmNative(frame,await loadSourceSpell(source.family,source.key),0);
    layer.handle({type:'abilityRelease',id:1,castId:241,abilityId:id,pos:{x:0,z:0},aimPoint:{x:0,z:0},yaw:0,feel:'large'},
      world,1,settings,0,{source,duration:3,speed:1,age:0,scale:1,place:()=>{}});
    await new Promise(done=>setTimeout(done,0));
    let visible=0;
    for(let i=0;i<90 && visible<20;i++){layer.update(1/60,world,settings);if(i%3===2)visible=await sample(1);}
    const floor={visible,covered:await sample(-12),depthCleared:await sample(-12,true)};
    // The Petal pool is three metres deep. Without its water pass the same cast
    // is visible in front of the lake bed, with no changes to the camera or spell.
    vale.camera.position.copy(camera.position).add(new T.Vector3(-300,173.2,-330));
    const aboveWater=await sample(1),submerged=await sample(-1.6);
    showWater=false;
    const withoutWater=await sample(-1.6);
    layer.reset();
    async function surface(name,eye,at){
      onlySurface=name;
      vale.camera.position.copy(eye);vale.camera.lookAt(at);
      vale.render(0);return readback;
    }
    const reflection=await surface('GLOSS',new T.Vector3(-519,212.05,-70),new T.Vector3(-485,214,-70));
    const geom=meshes.get('Dungeon FALL').geometry,info=geom.attributes.aInfo;
    let mid=0;
    while(mid<info.count && info.getY(mid)<info.getZ(0)*.5)mid+=2;
    const at=new T.Vector3().fromBufferAttribute(geom.attributes.position,mid);
    const fall=await surface('FALL',at.clone().add(new T.Vector3(12,4,33)),at);
    at.fromBufferAttribute(meshes.get('Dungeon MIST').geometry.attributes.iPos,0);
    const spray=await surface('MIST',at.clone().add(new T.Vector3(12,6,27)),at);
    return {id,...floor,aboveWater,submerged,withoutWater,reflection,fall,spray};
  }finally{layer.reset();vale.dispose();}
};
window.check=async(id,family,key,placement)=>{
  layer.reset();
  await layer.prepareLoadout([id],undefined,frame);
  const lib=await loadSourceSpell(family,key);
  // A muted base effect is absent from the equipped loadout. This catalogue fixture
  // explicitly injects that effect as a layer, so prepare its matching variant too.
  if(placement && axes.get(id)?.sourceGain===0)await layer.warmNative(frame,lib,placement==='line'?1.5:0);
  const event={type:'abilityRelease',id:1,castId:17,abilityId:id,pos:{x:0,z:0},aimPoint:{x:0,z:0},yaw:0,feel:'large'};
  layer.handle(event,world,1,settings,0,placement?{source:{family,key,placement},duration:3,speed:1,age:0,scale:1,place:()=>{}}:undefined);
  await new Promise(done=>setTimeout(done,0));
  const start=window.newPipelines;
  let visible=0;
  for(let i=0;i<150;i++){layer.update(1/60,world,settings);if(i%3===2 && (visible=await pixels(false))>12)break;}
  const blocked=await pixels(true);
  const stage=[...layer.casts][0]?.stage;
  return {id,source:stage?.family+'/'+stage?.key,visible,blocked,livePipelines:window.newPipelines-start,missing:[...frame.pendingMaterials]};
};`},external:['/hd/*'],bundle:true,format:'esm',write:false})).outputFiles[0].contents;

const root=resolve('public');
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/')return res.writeHead(200,{'content-type':'text/html'}).end('<link rel="icon" href="data:,"><canvas></canvas><script type="module" src="/probe.js"></script>');
  if(path==='/probe.js')return res.writeHead(200,{'content-type':'text/javascript'}).end(code);
  const file=resolve(root,'.'+path);
  if(!file.startsWith(root+sep))return res.writeHead(403).end();
  try {
    const body=await readFile(file);
    res.writeHead(200,{'content-type':/\.m?js$/.test(file)?'text/javascript':'application/octet-stream'}).end(body);
  } catch {res.writeHead(404).end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist']});
  const page=await browser.newPage(), errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,500));}});
  await page.addInitScript(()=>{
    window.graphics=[];
    window.newPipelines=0;
    window.emitterPipelines=0;
    for(const name of ['createRenderPipeline','createRenderPipelineAsync']){
      const create=GPUDevice.prototype[name];
      GPUDevice.prototype[name]=function(descriptor){
        if(descriptor.label?.includes('Dungeon spell'))window.newPipelines++;
        if(descriptor.label?.includes('Dungeon emitter'))window.emitterPipelines++;
        return create.call(this,descriptor);
      };
    }
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type!=='2d')window.graphics.push(type);
      return original.call(this,type,...args);
    };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.waitForFunction(()=>window.check);
  for(const gain of [2,7]){
    const {copies,values:[base,spell,graded]}=await page.evaluate(g=>window.checkSpellGrade(g),gain);
    console.log({gain,copies,base,spell,graded});
    const weights=[.8,.5,.2,0].map(c=>c*.2*gain);
    assert.equal(copies,multisampled || Math.max(...weights)>1 ? 2 : 1);
    assert.ok(base[1]>1 && spell[0]>1 && base[3]!==spell[3]);
    for(let i=0;i<4;i++){
      const expected=base[i]+(spell[i]-base[i])*weights[i];
      assert.ok(Math.abs(graded[i]-expected)<.004,'HDR spell grade '+i+': '+graded[i]+' vs '+expected);
    }
  }
  const distances=await page.evaluate(()=>window.checkEyeDepth());
  const emitter=await page.evaluate(()=>window.checkEmitter());
  console.log({emitter});
  assert.ok(emitter.lit>30);
  assert.deepEqual(emitter.missing,[]);
  assert.equal(emitter.newPipelines,0);
  console.log({softParticleEyeDepth:distances});
  for(const [i,expected] of [3,17,1000].entries())assert.ok(Math.abs(distances[i]-expected)<.04);
  const golden=process.argv.includes('--golden-water');
  const vale=process.argv.includes('--vale-floor');
  const flora=process.argv.includes('--vale-flora');
  const shadows=process.argv.includes('--vale-shadows');
  const ritual=process.argv.includes('--ritual-floor');
  const courts=process.argv.includes('--court-floors');
  const monument=process.argv.includes('--heel-stone');
  const cues=process.argv.includes('--warning-cues');
  if(cues){
    const result=await page.evaluate(()=>window.checkWarningCues());
    console.log({warningCues:result});
    assert.deepEqual(result.casts,['shots/cryo','linear/ice']);
    assert.ok(result.overlap>=20 && result.changed>=10 && result.newError<result.oldError);
    assert.equal(result.occludedLeaks,0);
  }
  const selected=process.argv.slice(2).filter(arg=>!['--msaa','--golden-water','--vale-floor','--vale-flora','--vale-shadows','--ritual-floor','--court-floors','--heel-stone','--warning-cues'].includes(arg));
  const families=selected.length ? selected : Object.keys(casts);
  const tests=[];
  for(const family of families)for(const [key,id,placement] of casts[family]){
    // These two fixtures exercise an ordinary release. The others explicitly exercise their authored timeline layer.
    const baseCast=id==='tank.br.mill'||id==='mage.ss.well';
    tests.push([id,family,key,baseCast?undefined:placement]);
  }
  if(golden){
    const result=await page.evaluate(()=>window.checkGoldenWater());
    console.log({goldenWater:result});
    assert.ok(result.disposed.length>0,'Expected a live water segment at the starting lake');
    assert.ok(result.disposed.every(count=>count===1));
    assert.ok(result.detached && !result.materialDisposed);
  }
  if(vale){
    const report=await page.evaluate(()=>window.checkValeFloor());
    console.log(report);
    assert.ok(report.visible>12 && report.depthCleared>0);
    assert.equal(report.covered,0);
    assert.ok(report.aboveWater>12 && report.withoutWater>0);
    assert.equal(report.submerged,0);
    assert.ok(report.reflection>0 && report.fall>0 && report.spray>0);
  }
  if(flora){
    const report=await page.evaluate(()=>window.valeFoliage());
    console.log(report);
    for(const key of ['near','wind','wood','mid','far','grass'])assert.ok(report[key]>0,key);
    assert.equal(report.woodMaterials,1);
    assert.equal(report.leafMaterials,1);
  }
  if(shadows){
    const result=await page.evaluate(()=>window.valeShadows());
    console.log(result);
    assert.ok(result.disabled);
    assert.deepEqual(result.staticDraws,[1,0,0,1]);
    assert.deepEqual(result.cascadeDraws,[2,2,0,2]);
    assert.ok(result.coverage.every(n=>n>0) && result.shadowed>0 && result.penumbra>0);
  }
  for(const arena of [...(ritual?['ritual-circle']:[]),...(courts?['bending-yard','rune-court','night-watch']:[]),...(monument?['stonehenge-solstice']:[])]){
    const result=await page.evaluate(id=>window.checkArenaFloor(id),arena);
    console.log(result);
    assert.ok(result.above>12 && (result.withoutStone??result.withoutFloorDepth)>0);
    assert.equal(result.covered,0);
  }
  const catalogue=selected.length||!(golden||vale||flora||shadows||ritual||courts||monument||cues);
  for(const test of catalogue?tests:[]){
    const result=await page.evaluate(args=>window.check(...args),test);
    console.log(result);
    assert.equal(result.source,test[1]+'/'+test[2]);
    assert.ok(result.visible>0);
    assert.equal(result.blocked,0);
    assert.deepEqual(result.missing,[]);
    assert.equal(result.livePipelines,0,'cold spell pipeline: '+test[0]);
  }
  if(families.includes('hand')&&catalogue){
    const detail=await page.evaluate(()=>window.handDetails());
    console.log(detail);
    for(const result of Object.values(detail))assert.ok(result.before>0 && result.after>0 && result.changed>3);
    assert.ok(detail.lamps.after>detail.lamps.before*2);
  }
  assert.deepEqual(await page.evaluate(()=>window.graphics),['webgpu']);
  assert.deepEqual(errors,[]);
} finally {await browser?.close();server.closeAllConnections();server.close();}
