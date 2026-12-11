// 1080p, native DPR 1. Measure wall-clock frame intervals in a live five-seat encounter.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { serveViewArt } from './view-art-files.mjs';

const glDiagnostics=process.argv.includes('--profile') || process.argv.includes('--skip-programs');
const desktopTargetMs=1000/30;
const requestedBackend=process.env.DR_BENCH_BACKEND ?? (glDiagnostics?'webgl2':'auto');
if(!['auto','webgl2','webgpu'].includes(requestedBackend))throw Error('DR_BENCH_BACKEND must be auto, webgpu or webgl2');
if(glDiagnostics && requestedBackend!=='webgl2')throw Error('--profile and --skip-programs require the webgl2 backend');
const bundle = process.env.DR_BENCH_JS ? await readFile(process.env.DR_BENCH_JS) :
  (await build({entryPoints:['src/view/dev/harness.ts'],bundle:true,format:'esm',write:false,logLevel:'silent'})).outputFiles[0].contents;
const bundleHash=createHash('sha256').update(bundle).digest('hex');
const root = resolve(process.env.DR_BENCH_ASSETS || 'public');
const mediaTypes={'.mjs':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const server = createServer(async (req,res)=>{
  if (!process.env.DR_BENCH_ASSETS && serveViewArt(req,res)) return;
  const url = new URL(req.url,'http://localhost');
  if (url.pathname === '/') return res.end('<html><head><link rel="icon" href="data:,"></head><body><script type="module" src="/harness.js"></script></body></html>');
  if (url.pathname === '/harness.js') return res.writeHead(200,{'content-type':'text/javascript'}).end(bundle);
  const file = resolve(root,'.'+decodeURIComponent(url.pathname));
  if (!file.startsWith(root+sep)) return res.writeHead(403).end();
  try {const bytes=await readFile(file);res.writeHead(200,{'content-type':mediaTypes[extname(file)]??'application/octet-stream'}).end(bytes);} catch {res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const out = process.env.DR_BENCH_OUT || '.cache/quality/benchmark';
const dungeonId = process.env.DR_MAP || 'dg.moonwake';
await mkdir(out,{recursive:true});
let browser;
try {
  browser=await chromium.launch({channel:process.env.DR_BROWSER || 'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  page.on('console',m=>{
    const message=m.text();
    if(m.type()==='error' || /pipeline creation failed|GPUValidationError/i.test(message))errors.push(message);
  });
  const query=requestedBackend==='auto'?'':`?backend=${requestedBackend}`;
  await page.goto(`http://127.0.0.1:${server.address().port}/${query}`,{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>!!window.__viewHarness,null,{timeout:90000});
  const backend=await page.evaluate(()=>window.__viewHarness.view.native?'webgpu':'webgl2');
  if(requestedBackend!=='auto' && backend!==requestedBackend)throw Error(`Requested ${requestedBackend}, initialized ${backend}`);
  const captureMs=Number(process.env.DR_BENCH_MS??60000);
  const fixedFrames=Number(process.env.DR_BENCH_FRAMES??0);
  if(!Number.isInteger(fixedFrames) || fixedFrames<0)throw Error('Invalid fixed frame count');
  if (!Number.isFinite(captureMs) || captureMs<1000) throw Error('Invalid sample duration');
  const report=await page.evaluate(async({dungeonId,captureMs,fixedFrames,skipPrograms,measurePasses,desktopTargetMs})=>{
    const h=window.__viewHarness;
    // Record the browser's presentation cadence before starting the encounter.
    const idle=[];
    let idleStart=await new Promise(requestAnimationFrame);
    for(let i=0;i<120;i++){
      const now=await new Promise(requestAnimationFrame);
      if(i>=10)idle.push(now-idleStart);
      idleStart=now;
    }
    idle.sort((a,b)=>a-b);
    const idleRaf={frames:idle.length,p50:idle[Math.floor(idle.length*.5)],p95:idle[Math.floor(idle.length*.95)]};
    if(skipPrograms)h.view.fx.referenceCasts.programs.request=()=>Promise.resolve();
    const loadStart=performance.now();
    const options={dungeonId,quality:'high',seed:242,classKey:'mage',depth:1};
    h.start(options);
    const loadMs=performance.now()-loadStart;
    const room=h.session.run.rooms.find(r=>r.kind==='miniboss');
    if(!room || h.runToRoom(room.id,1800)<0) throw Error(`Party did not reach the miniboss in ${dungeonId}`);
    const readyStart=performance.now();
    const waitForEntry=()=>Promise.all([h.sceneryReady(),h.view.entryReady?.()]);
    await waitForEntry();
    const preparationWaitMs=performance.now()-readyStart;
    const native=h.view.native, casts=h.view.fx.referenceCasts;
    const preparedPrograms=native?casts.nodePrograms.entries.size+casts.nativeGLSLPrograms.entries.size:casts.programs.keys.size;
    const gl=native?null:h.view.renderer.getContext();
    const info=gl?.getExtension('WEBGL_debug_renderer_info');
    const gpuInfo=native?.device.adapterInfo;
    const adapter=gl?(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)):
      gpuInfo?.description || [gpuInfo?.vendor,gpuInfo?.architecture,gpuInfo?.device].filter(Boolean).join(' ') || 'WebGPU';
    let sunShadow;
    const sun=h.view.referenceScene?.gfx.scene.getObjectByName('sun');
    if(native && sun?.castShadow && sun.shadow.map){
      const {camera,matrix,intensity,radius}=sun.shadow;
      const depth=z=>sun.position.clone().set(0,0,-z).applyMatrix4(camera.matrixWorld).applyMatrix4(matrix).z;
      const near=depth(camera.near), far=depth(camera.far);
      sunShadow={intensity,radius,near,far,reversed:camera.reversedDepth};
      if(!(intensity>=0 && intensity<=1 && Math.abs(near-(camera.reversedDepth?1:0))<1e-4 &&
          Math.abs(far-(camera.reversedDepth?0:1))<1e-4))
        throw Error('Invalid native sunlight shadow: '+JSON.stringify(sunShadow));
    }
    const deltas=[], cpu=[], gpu=[], queries=[], firstCast={}, phases=[];
    const timer=gl?.getExtension('EXT_disjoint_timer_query_webgl2');
    const passMs={}, perFrame={},driverCalls={},instrumented=new WeakMap();
    let timingPass,drawMaterial,drawObject;
    const observePass=(object,method,name)=>{
      if(!object || typeof object[method]!=='function')return;
      let methods=instrumented.get(object);
      if(!methods){methods=new Set();instrumented.set(object,methods);}
      if(methods.has(method))return;
      methods.add(method);
      const draw=object[method];
      object[method]=function(...args){
        const start=performance.now(),previous=timingPass;
        const pass=typeof name==='function'?name(...args):name;
        timingPass=pass;
        try{return draw.apply(this,args);}
        finally{perFrame[pass]=(perFrame[pass]??0)+performance.now()-start;timingPass=previous;}
      };
    };
    const shaderNames=new WeakMap(),programNames=new WeakMap();
    if(measurePasses && gl){
      const source=gl.shaderSource,attach=gl.attachShader;
      gl.shaderSource=function(shader,code){
        const name=code.match(/^#define SHADER_NAME[ \t]+([^\s]+)/m)?.[1];
        shaderNames.set(shader,name??code.match(/^#define SHADER_TYPE[ \t]+([^\s]+)/m)?.[1]??'unnamed');
        return source.call(this,shader,code);
      };
      gl.attachShader=function(program,shader){
        const name=shaderNames.get(shader);
        if(name)programNames.set(program,name);
        return attach.call(this,program,shader);
      };
      const r=h.view.renderer,draw=r.renderBufferDirect;
      r.renderBufferDirect=function(camera,scene,geometry,material,object,group){
        drawMaterial=material;drawObject=object;
        try{return draw.call(this,camera,scene,geometry,material,object,group);}
        finally{drawMaterial=drawObject=undefined;}
      };
    }
    if(measurePasses && gl)for(const method of ['compileShader','linkProgram','getProgramInfoLog','getProgramParameter',
      'getActiveUniform','getUniformLocation','getActiveAttrib','getAttribLocation','bufferData','bufferSubData',
      'texImage2D','texSubImage2D','getParameter','drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
      const call=gl[method];
      gl[method]=function(...args){
        if(!timingPass)return call.apply(this,args);
        const key=timingPass+'/'+method+(method==='getParameter' ? '/0x'+args[0].toString(16) :
          method==='getProgramInfoLog'?'/'+[programNames.get(args[0])??'prepared',
            drawMaterial?.name||drawMaterial?.type,drawObject?.name||drawObject?.parent?.name||drawObject?.type].join('/'):'');
        const stat=driverCalls[key]??={count:0,totalMs:0,peakMs:0};
        const start=performance.now();
        try{return call.apply(this,args);}
        finally{const ms=performance.now()-start;stat.count++;stat.totalMs+=ms;stat.peakMs=Math.max(stat.peakMs,ms);}
      };
    }
    function attachPassTimers(){
      if(!measurePasses)return;
      const fx=h.view.fx;
      observePass(h.session,'step','simulation');
      observePass(h.view,'render','frameDraw');
      observePass(h.view.referenceScene,'draw','dungeonDraw');
      const renderer=h.view.native?.renderer ?? h.view.renderer;
      observePass(renderer,'render',scene=>scene===h.view.referenceScene?.gfx.scene?'hostScene':'auxiliaryScene');
      observePass(renderer.shadowMap,'render','shadowDraw');
      observePass(h.view.native,'drawSource','nativeSpellScene');
      observePass(fx?.referenceCasts,'update','sourceUpdate');
      observePass(fx?.referenceCasts?.nodes,'render','sourceNodeDraw');
      observePass(fx?.referenceCasts?.glsl,'render','sourceGLSLDraw');
      observePass(fx?.referenceCasts?.backdrop,'capture','backdropCapture');
      observePass(fx?.referenceCasts?.backdrop,'grade','backdropGrade');
      observePass(fx?.nativeTimeline,'update','settlementUpdate');
    }
    attachPassTimers();
    const active=()=>h.session.world.hostiles().some(e=>e.tier==='miniboss' && e.alive && e.inCombat);
    const seek=()=>{for(let i=0;i<3600&&!active();i++)h.session.step();if(!active())throw Error('Miniboss did not engage');};
    const restart=async()=>{h.start(options);attachPassTimers();h.runToRoom(room.id,1800);await waitForEntry();seek();};
    seek();let elapsed=0, encounters=1, previous=await new Promise(requestAnimationFrame),warm=0, pending=[];
    const ultWindows=new Map(), overlapFrames=[];
    const observe=()=>h.session.world.onEvent(ev=>{
      if(ev.type==='abilityStart' && !(ev.abilityId in firstCast))pending.push(ev.abilityId);
      if(ev.type==='bossPhase')pending.push('@phase');
      if(ev.type==='abilityRelease' && h.session.world.getEntity(ev.id)?.loadout.ult===ev.abilityId)
        ultWindows.set(ev.id,h.session.world.time+1);
    });
    observe();
    while(fixedFrames?deltas.length<fixedFrames:elapsed<captureMs){
      const now=await new Promise(requestAnimationFrame),delta=now-previous;previous=now;
      for(const id of pending) {if(id==='@phase')phases.push(delta);else firstCast[id]=delta;}pending=[];
      if([...ultWindows.values()].filter(end=>end>h.session.world.time).length>=2)overlapFrames.push(delta);
      if(!active()) {ultWindows.clear();await restart(); observe(); encounters++; previous=await new Promise(requestAnimationFrame);continue;}
      if(fixedFrames || warm>=3000){deltas.push(delta);elapsed+=delta;}else warm+=delta;
      const query=timer && deltas.length%8===0 && queries.length<4 ? gl.createQuery() : null;
      if(query)gl.beginQuery(timer.TIME_ELAPSED_EXT,query);
      const start=performance.now();h.frames(1,fixedFrames?1/30:Math.min(.1,delta/1000));cpu.push(performance.now()-start);
      for(const name of Object.keys(perFrame)){
        (passMs[name]??=[]).push(perFrame[name]);perFrame[name]=0;
      }
      if(query){gl.endQuery(timer.TIME_ELAPSED_EXT);queries.push(query);}
      while(queries.length && gl.getQueryParameter(queries[0],gl.QUERY_RESULT_AVAILABLE)) {
        const ready=queries.shift();
        if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpu.push(gl.getQueryParameter(ready,gl.QUERY_RESULT)/1e6);
        gl.deleteQuery(ready);
      }
    }
    queries.forEach(q=>gl.deleteQuery(q));
    deltas.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);gpu.sort((a,b)=>a-b);
    overlapFrames.sort((a,b)=>a-b);
    return {adapter,sunShadow,dungeonId,room:room.id,party:h.session.world.party(true).length,frames:deltas.length,encounters,combatMs:elapsed,
      idleRaf,intervalsAboveBudget:deltas.filter(ms=>ms>desktopTargetMs).length,
      framesAbove100Ms:deltas.filter(ms=>ms>100).length,framesAbove250Ms:deltas.filter(ms=>ms>250).length,
      p99:deltas[Math.floor(deltas.length*.99)],
      intervalsAboveOneAndAHalfRefreshes:deltas.filter(ms=>ms>1.5*idleRaf.p50).length,
      preparationWaitMs,preparedPrograms,fixedFrames,
      simultaneousUlts:{windowSeconds:1,frames:overlapFrames.length,p95:overlapFrames[Math.floor(overlapFrames.length*.95)]??null},
      loadMs, passMs, driverCalls, gpuSamples:gpu.length, gpuP95:gpu[Math.floor(gpu.length*.95)]??null,
      cpuP95:cpu[Math.floor(cpu.length*.95)],firstCast,phases,p50:deltas[Math.floor(deltas.length*.5)],p95:deltas[Math.floor(deltas.length*.95)],
      max:deltas.at(-1),stats:h.view.stats(),events:h.eventCounts};
  },{dungeonId,captureMs,fixedFrames,desktopTargetMs,skipPrograms:process.argv.includes('--skip-programs'),measurePasses:process.argv.includes('--timings')});
  await page.screenshot({path:out+'/combat.png',timeout:90000});
  if(process.argv.includes('--ults')){
    // Run separately from the natural encounter so forced casts cannot affect its frame percentiles.
    report.controlledUlts=await page.evaluate(async()=>{
      const h=window.__viewHarness, s=h.session,w=s.world,units=w.party(true).filter(e=>e.alive);
      if(units.length!==5)throw Error(`Expected five living seats, found ${units.length}`);
      const p=s.player, boss=w.hostiles().find(e=>e.alive && e.inCombat && e.tier==='miniboss');
      if(!boss)throw Error('No engaged miniboss for the overlap test');
      const yaw=Math.atan2(boss.pos.x-p.pos.x,boss.pos.z-p.pos.z);
      const tx=Math.cos(yaw),tz=-Math.sin(yaw),dx=Math.sin(yaw),dz=Math.cos(yaw);
      for(let i=0;i<units.length;i++){
        const e=units[i],k=e===p?0:(i%2?1:-1)*(1+Math.floor(i/2))*.95;
        const at=w.nearestWalkable({x:boss.pos.x-3.8*dx+k*tx,z:boss.pos.z-3.8*dz+k*tz},e.radius);
        w.teleport(e,at,yaw);e.brain=null;e.intent.use=[];e.intent.move.x=0;e.intent.move.z=0;
      }
      h.frozen=true;
      h.camera(yaw,.37,9.5,25);
      const camera=h.view.rig.camera;
      const pointVisible=(point,height,margin=1)=>{
        const pos=camera.position.clone().set(point.x,h.view.dungeon.ground(point.x,point.z)+height,point.z).project(camera);
        return pos.z>=-1 && pos.z<=1 && Math.abs(pos.x)<margin && Math.abs(pos.y)<margin;
      };
      for(const turn of [0,Math.PI/2,-Math.PI/2,Math.PI]){
        if(units.every(e=>pointVisible(e.pos,1,.85)))break;
        h.camera(yaw+turn,.56,11,20);
      }
      if(!units.every(e=>pointVisible(e.pos,1)))throw Error('Could not frame the five release origins');
      const releases=[], casts=[],live=new Map(),intervals=[],fiveSeatIntervals=[];
      const off=w.onEvent(ev=>{
        if(ev.type==='abilityRelease' && units.some(e=>e.id===ev.id && e.loadout.ult===ev.abilityId)){
          live.set(ev.id,{until:w.time+1,point:ev.pos});releases.push({ability:ev.abilityId,t:w.time,caster:ev.id});
        }
      });
      for(const e of units){
        const id=e.loadout.ult,a=e.abilities.find(a=>a.def.id===id);
        if(!a)continue;
        e.resource=e.stats.maxResource;a.charges=a.def.charges??1;a.cooldownLeft=0;a.lockout=0;
        w.endAction(e);
        const t=a.def.targeting==='ally'?p:boss;
        casts.push({id,accepted:w.tryUseAbility(e,id,{targetId:t.id,yaw,point:{...t.pos}})});
      }
      let prev=await new Promise(requestAnimationFrame),prevCount=0,peak=0;
      const start=w.time;
      h.frozen=false;
      while(w.time-start<4){
        const now=await new Promise(requestAnimationFrame),delta=now-prev;prev=now;
        if(prevCount>=2)intervals.push(delta);
        if(prevCount===5)fiveSeatIntervals.push(delta);
        h.frames(1,Math.min(.1,delta/1000));
        prevCount=[...live.values()].filter(v=>v.until>w.time && pointVisible(v.point,1)).length;
        peak=Math.max(peak,prevCount);
      }
      off();intervals.sort((a,b)=>a-b);
      if(!intervals.length)throw Error('No overlapping on-screen releases: '+JSON.stringify(casts));
      fiveSeatIntervals.sort((a,b)=>a-b);
      if(!fiveSeatIntervals.length)throw Error('No frame contained all five release origins: '+JSON.stringify({casts,releases,peak}));
      return {method:'five seats request equipped ultimates; screen-projected release origins within 1 sim second',
        fiveSeats:{frames:fiveSeatIntervals.length,p50:fiveSeatIntervals[Math.floor(fiveSeatIntervals.length*.5)],
          p95:fiveSeatIntervals[Math.floor(fiveSeatIntervals.length*.95)]},
        casts,releases,peak,frames:intervals.length,p50:intervals[Math.floor(intervals.length*.5)],
        p95:intervals[Math.floor(intervals.length*.95)],max:intervals.at(-1)};
    });
  }
  if(process.argv.includes('--profile')) report.components=await page.evaluate(async()=>{
    const h=window.__viewHarness, view=h.view, r=view.renderer, gl=r.getContext(), pixel=new Uint8Array(4);
    const particles=[view.add.mesh,view.norm.mesh,view.quarks.batch].filter(node=>node.visible);
    const decals=view.decals.slots.map(slot=>slot.mesh).filter(mesh=>mesh.visible);
    const gfx=view.referenceScene?.gfx;
    const names=['full','shadowUpdate','post',...(gfx?['ao','fog','bloom']:[]),'particles','decals'];
    const samples=Object.fromEntries(names.map(name=>[name,[]]));
    // Same frozen draw lists and camera. Force a shadow refresh in the full path to measure update frames.
    for(let pass=0;pass<8;pass++) for(let i=0;i<names.length;i++){
      const name=names[(pass+i)%names.length];
      const hidden=name==='particles'?particles:name==='decals'?decals:[];
      for(const mesh of hidden)mesh.visible=false;
      await new Promise(requestAnimationFrame);
      const mode=gfx?.debug.view, toggle=gfx?.debug.toggles[name], render=gfx?.render;
      try {
        if(gfx){
          if(toggle!==undefined)gfx.debug.toggles[name]=false;
          if(name==='post')gfx.debug.view='nopost';
          gfx.render=function(){return render.call(this,name!=='shadowUpdate');};
        }
        const start=performance.now();
        r.shadowMap.needsUpdate=name!=='shadowUpdate';
        if(name==='post' && !gfx)r.render(view.scene,view.rig.camera);
        else view.draw();
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        if(pass>1)samples[name].push(performance.now()-start);
      }finally{
        if(gfx){gfx.render=render;gfx.debug.view=mode;if(toggle!==undefined)gfx.debug.toggles[name]=toggle;}
        for(const mesh of hidden)mesh.visible=true;
      }
    }
    return {method:'Frozen world and camera, one feature disabled, synchronous framebuffer read in ms. Source post uses its nopost debug view.',samples,
      particleBatches:particles.length,visibleDecals:decals.length};
  });
  if (process.argv.includes('--video')) {
    const encoded=await page.evaluate(async(dungeonId)=>{
      const h=window.__viewHarness;
      h.start({dungeonId,quality:'high',seed:242,classKey:'mage',depth:1});
      if(h.runToRoom(h.session.run.rooms.find(r=>r.kind==='miniboss').id,1800)<0) throw Error('Miniboss room not reached');
      for(let i=0;i<3600&&!h.session.run.bossId;i++)h.session.step();
      const stream=document.querySelector('canvas').captureStream(30);
      const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:4500000});
      const chunks=[];
      recorder.ondataavailable=ev=>chunks.push(ev.data);
      const done=new Promise(resolve=>recorder.onstop=resolve);
      recorder.start();
      const start=performance.now();let previous=start;
      while(previous-start<24000){
        const now=await new Promise(requestAnimationFrame);
        h.frames(1,Math.min(.1,(now-previous)/1000));previous=now;
      }
      recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());
      return await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks));});
    },dungeonId);
    await writeFile(out+'/'+(dungeonId==='dg.moonwake'?'bellwarden':dungeonId)+'.webm',Buffer.from(encoded,'base64'));
  }
  await writeFile(out+'/report.json',JSON.stringify({...report,requestedBackend,backend,bundleHash,desktopTargetMs,errors},null,2));
  console.log(JSON.stringify({backend,adapter:report.adapter,p95:report.p95,frames:report.frames,errors:errors.length}));
  if(errors.length || report.p95>desktopTargetMs) process.exitCode=1;
} finally {await browser?.close();server.close();}
