// Browser check of the production release path, including the node-renderer pass on a populated depth buffer.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { casts } from './catalogue.mjs';

const code = (await build({stdin:{contents:`
  import * as THREE from 'three'; import { ReferenceCasts } from './src/view/vfx/referenceCasts';
  import { loadSourceSpell } from './src/view/vfx/sourceSpellRuntime';
  import { SpellBackdrop } from './src/view/vfx/spellBackdrop';
  import { trackHostRaster } from './src/view/vfx/hostRasterState';
  import { installContent } from './src/content'; import { defaultSettings } from './src/meta/profile';
  import { ClarityGovernor } from './src/view/clarity';
  installContent();
  const gl = new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
  document.body.appendChild(gl.domElement); gl.setSize(320,200);
  const cam = new THREE.PerspectiveCamera(46,1.6,.1,120), scene = new THREE.Scene();
  const target = new THREE.WebGLRenderTarget(320,200);
  const actors = new THREE.Group(); scene.add(actors); let layer;
  const clock = defaultSettings(), world = {getEntity: id=>({id,pos:{x:0,z:0}})};
  const data = new Uint8Array(320*200*4);
  window.checkBackdrop = (tracked) => {
    const saved = new SpellBackdrop(), ctx = gl.getContext(), errors=[];
    const release=tracked?trackHostRaster(ctx,gl.domElement):()=>{};
    for(const colorSpace of [THREE.SRGBColorSpace,THREE.LinearSRGBColorSpace]) for(const samples of [4,0]){
      const surface=new THREE.WebGLRenderTarget(80,80,{samples,colorSpace});
      gl.setRenderTarget(surface);gl.clear();
      ctx.scissor(samples+1,4,60,57);
      ctx.clearColor(.23,.34,.67,.58);
      const before=saved.capture(gl);
      ctx.scissor(4,7,45,49);ctx.clearColor(.82,.16,.45,.71);
      const next=saved.capture(gl);
      if(String(before.scissorBox)!==String([samples+1,4,60,57]) ||
         String(next.scissorBox)!==String(ctx.getParameter(ctx.SCISSOR_BOX)) ||
         String(next.clear)!==String(ctx.getParameter(ctx.COLOR_CLEAR_VALUE)) ||
         Math.abs(before.clear[0]-.23)>1e-5) throw Error('Lost the host raster state');
      errors.push(ctx.getError());
      gl.setRenderTarget(null);surface.dispose();
    }
    saved.dispose();release();return errors;
  };
  window.checkFirstGrade = gain => {
    const base = new SpellBackdrop(), result = new SpellBackdrop();
    const surface = new THREE.WebGLRenderTarget(4,4);
    const sample = new THREE.Scene(), ctx = gl.getContext();
    const pixels = new Uint8Array(4);
    // Call from a live render as the spell layer does, without rendering its detached quad beforehand.
    sample.onAfterRender = () => {
      ctx.clearColor(.8,.2,.4,1);
      ctx.clear(ctx.COLOR_BUFFER_BIT);
      base.capture(gl);
      ctx.clearColor(.2,1,.8,.6);
      ctx.clear(ctx.COLOR_BUFFER_BIT);
      base.grade(gl,cam,result,new THREE.Color(.5,1,.25),gain);
    };
    try {
      gl.setRenderTarget(surface);
      gl.render(sample,cam);
      gl.readRenderTargetPixels(surface,2,2,1,1,pixels);
      return Array.from(pixels);
    } finally {
      gl.setRenderTarget(null);
      base.dispose();result.dispose();surface.dispose();
    }
  };
  window.trackRaster = () => {trackHostRaster(gl.getContext(),gl.domElement);};
  async function frame(obstacle=false) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(40,35,.4),new THREE.MeshBasicMaterial({color:0}));
    if(obstacle){wall.position.set(0,5,0);wall.quaternion.copy(cam.quaternion);
      wall.position.copy(cam.position).multiplyScalar(.75); scene.add(wall);}
    gl.setRenderTarget(target);gl.setClearColor(0);gl.clear();gl.render(scene,cam);
    gl.readRenderTargetPixels(target,0,0,320,200,data);
    scene.remove(wall);wall.geometry.dispose();wall.material.dispose();
    let pixels=0;for(let i=0;i<data.length;i+=4)if(Math.max(data[i],data[i+1],data[i+2])>12)pixels++;
    return pixels;
  }
  window.check = async ({id,family,key})=>{
    if (layer) layer.reset(); else layer = new ReferenceCasts(actors,()=>0,new ClarityGovernor());
    cam.position.set(12,8,18);cam.lookAt(0,1,3);cam.updateMatrixWorld();
    await loadSourceSpell(family,key);
    layer.handle({type:'abilityRelease',id:1,castId:17,abilityId:id,yaw:0,pos:{x:0,z:0},aimPoint:{x:0,z:0},feel:'large'},world,1,clock);
    await new Promise(r=>setTimeout(r,0)); await frame();
    await Promise.all([layer.glsl.initializing,layer.nodes.initializing]);
    // Find a visible early frame for each authored attack. Their emission peaks differ.
    let time=0, front=0, baseline;
    for(let i=0;i<18;i++){
      layer.update(1/60,world,clock);time+=1/60;
      if(i%3===2){front=await frame();if(front>=48)break;}
    }
    baseline=data.slice();
    actors.position.set(43,11,-37);actors.rotation.y=.74;actors.updateMatrixWorld(true);
    cam.position.applyMatrix4(actors.matrixWorld);cam.quaternion.premultiply(actors.quaternion);cam.updateMatrixWorld();
    const translated=await frame();
    let placementError=0;
    for(let i=0;i<data.length;i+=4)for(let k=0;k<3;k++)placementError+=Math.abs(data[i+k]-baseline[i+k]);
    placementError/=320*200*3;
    actors.position.set(0,0,0);actors.rotation.y=0;actors.updateMatrixWorld(true);
    cam.position.set(12,8,18);cam.lookAt(0,1,3);cam.updateMatrixWorld();
    const blocked=await frame(true);
    cam.position.set(-17,6,6);cam.lookAt(0,1,3);cam.updateMatrixWorld();
    const side=await frame();
    if(layer.nodes.error)throw layer.nodes.error;
    const result={id,front,side,blocked,translated,placementError,glError:gl.getContext().getError(),stages:[...layer.casts].filter(c=>!!c.stage).length};
    let lifetime=time;
    while(layer.casts.size && lifetime<30) {layer.update(1/30,world,clock);lifetime+=1/30;}
    return {...result,lifetime,retired:layer.casts.size===0};
  };
  window.checkParty = async (spells)=>{
    if(layer)layer.reset();else layer=new ReferenceCasts(actors,()=>0,new ClarityGovernor(),cam);
    cam.position.set(11,9,22);cam.lookAt(0,1,0);cam.updateMatrixWorld();
    await Promise.all(spells.map(s=>loadSourceSpell(s.family,s.key)));
    const events=spells.map((s,i)=>({type:'abilityRelease',id:i+1,castId:i+100,abilityId:s.id,yaw:0,
      pos:{x:(i-2)*2,z:-3},aimPoint:{x:(i-2)*2,z:0},feel:'large'}));
    for(const event of events)layer.handle(event,world,1,clock);
    await new Promise(done=>setTimeout(done,0));await frame();
    await Promise.all([layer.glsl.initializing,layer.nodes.initializing]);
    for(let i=0;i<10;i++)layer.update(1/60,world,clock);
    const count=layer.casts.size,visible=await frame(),blocked=await frame(true);
    layer.handle({type:'interrupted',id:2,castId:101,abilityId:spells[1].id,byId:9},world,1,clock);
    const afterInterrupt=layer.casts.size,first=events[0];
    const full={...world,restoredCasts:[{event:first,age:.7}]};
    layer.update(0,full,clock);layer.update(0,full,clock);
    const afterFull=layer.casts.size;
    layer.update(5,world,clock);
    const cached=layer.idle.get('shots2/horizon')?.stage;
    layer.handle({...events[2],castId:300},world,1,clock);
    await new Promise(done=>setTimeout(done,0));
    const replay=[...layer.casts][0]?.stage;
    const reused=!!cached && replay===cached;
    layer.update(.4,world,clock);
    layer.update(2.1,world,clock);
    return {count,visible,blocked,afterInterrupt,afterFull,reused,remaining:layer.casts.size+layer.idle.size,glError:gl.getContext().getError()};
  };`,resolveDir:resolve('.')},bundle:true,format:'esm',write:false,logLevel:'silent'})).outputFiles[0].contents;
const server=createServer(async (req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname==='/') {res.setHeader('content-type','text/html');return res.end('<link rel=icon href=data:,><script type=module src="/entry.js"></script>');}
  if(pathname==='/entry.js'){res.setHeader('content-type','text/javascript');return res.end(code);}
  if(!/^\/hd\/fx-native\/[a-z0-9_.-]+$/.test(pathname)){res.writeHead(404);return res.end();}
  try {const contents=await readFile('public'+pathname);res.setHeader('content-type',extname(pathname)==='.mjs'?'text/javascript':'application/octet-stream');res.end(contents);}
  catch {res.writeHead(404);res.end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const executablePath=process.env.PLAYTEST_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync);
const browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog']});
try {
  const page=await browser.newPage();
  const errors=[];
  page.on('response',r=>{if(r.status()>=400) console.error('HTTP',r.status(),r.url());});
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',m=>{
    if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,1000));}
    else if(m.type()==='warning' && /already non-indexed|INVALID_(?:VALUE|OPERATION|ENUM)|FRAMEBUFFER_INCOMPLETE/i.test(m.text())){
      errors.push(m.text());console.error(m.text().slice(0,700));
    }
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForFunction(()=>window.check);
  assert.deepEqual(await page.evaluate(()=>window.checkBackdrop(false)),[0,0,0,0]);
  assert.deepEqual(await page.evaluate(()=>window.checkBackdrop(true)),[0,0,0,0]);
  await page.evaluate(()=>window.trackRaster());
  // base + (spell - base) * tint * gain, preserving the destination alpha.
  for(const [gain,expected] of [[.5,[.65,.60,.45,.60]],[2,[.20,1,.60,.60]]]){
    const graded=await page.evaluate(g=>window.checkFirstGrade(g),gain);
    expected.forEach((v,i)=>assert.ok(Math.abs(graded[i]-255*v)<=1,'First spell grade: '+graded));
  }
  const only=process.argv.slice(2);
  const report=only.length?`check-${only.join('-')}.json`:'check.json';
  const results=[], failures=[];
  await mkdir('playtest-out/native-casts',{recursive:true});
  for(const [family,list] of Object.entries(casts))for(const [key,id] of list){
    if(only.length&&!only.includes(id)&&!only.includes(family))continue;
    errors.length=0;
    try {
      const result=await page.evaluate(args=>window.check(args),{family,key,id});
      results.push(result);console.log(JSON.stringify(result));
      assert.ok(result.stages===1&&result.front>0&&result.side>0,id+' produced no three-dimensional effect');
      assert.ok(result.blocked<result.front,id+' failed opaque foreground occlusion');
      assert.ok(result.translated>0 && result.placementError<1,id+' changed when map placement moved with the camera');
      assert.ok(result.retired,id+' did not retire within 30 seconds');
      assert.equal(result.glError,0,id);assert.equal(errors.length,0,errors.join('\n').slice(0,1600));
    } catch(error) {failures.push([id,String(error),errors]);console.error(id,String(error).slice(0,800));}
    await writeFile('playtest-out/native-casts/'+report,JSON.stringify({results,failures},null,2));
  }
  if(!only.length || only.includes('party')) {
    const pick=(family,key)=>{const row=casts[family].find(r=>r[0]===key);return {family,key,id:row[1]};};
    const five=[pick('linear','beam'),pick('shots','cryo'),pick('shots2','horizon'),pick('hand','phoenix'),pick('extended','cyber')];
    const party=await page.evaluate(spells=>window.checkParty(spells),five);
    assert.equal(party.count,5);assert.equal(party.afterInterrupt,4);assert.equal(party.afterFull,3);
    assert.ok(party.visible>party.blocked);assert.equal(party.glError,0);
    assert.equal(party.reused,true);assert.equal(party.remaining,0);
    assert.deepEqual(errors,[]);
    await writeFile('playtest-out/native-casts/party.json',JSON.stringify(party,null,2));
  }
  assert.equal(failures.length,0,failures.map(f=>f[0]).join(', '));
} finally {await browser.close();server.close();}
