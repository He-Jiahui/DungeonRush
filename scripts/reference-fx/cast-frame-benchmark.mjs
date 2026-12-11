// Replay two identical release events through the real dungeon view, using a fixed simulation step.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import assert from 'node:assert/strict';

const id = process.argv[2] || 'tank.br.mill';
const output = process.argv[3] || '.cache/cast-frame-benchmark.json';
const backend = process.env.DR_CAST_BACKEND || 'webgl';
const dungeonId = process.env.DR_CAST_DUNGEON || 'gw.courtyard';
const code = process.env.DR_CAST_BUNDLE ? await readFile(process.env.DR_CAST_BUNDLE) :
  (await build({entryPoints:['src/view/dev/harness.ts'], bundle:true, write:false, format:'esm'})).outputFiles[0].contents;
const root = resolve('public');
const server = createServer(async (req, res) => {
  const path = new URL(req.url,'http://localhost').pathname;
  if (path === '/') return res.writeHead(200,{'content-type':'text/html'}).end('<link rel="icon" href="data:,"><body><script type="module" src="/bench.js"></script>');
  if (path === '/bench.js') return res.writeHead(200,{'content-type':'text/javascript'}).end(code);
  const file = resolve(root,'.'+decodeURIComponent(path));
  if (!file.startsWith(root+sep)) return res.writeHead(403).end();
  try {
    const type = {'.mjs':'text/javascript','.js':'text/javascript','.json':'application/json'}[extname(file)] || 'application/octet-stream';
    const body = await readFile(file);
    res.writeHead(200,{'content-type':type}).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser = await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const page = await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
  const errors = [];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype;
    const stats=window.fxCounters={active:false,reads:0,ms:0,links:0,pipelines:[]};
    if(window.GPUDevice)for(const method of ['createRenderPipeline','createRenderPipelineAsync']){
      const original=GPUDevice.prototype[method];
      GPUDevice.prototype[method]=function(...args){stats.pipelines.push(args[0].label);return original.apply(this,args);};
    }
    const read=proto.getParameter,link=proto.linkProgram;
    proto.getParameter=function(...args){
      if(!stats.active)return read.apply(this,args);
      const start=performance.now();
      try{return read.apply(this,args);}finally{stats.reads++;stats.ms+=performance.now()-start;}
    };
    proto.linkProgram=function(...args){if(stats.active)stats.links++;return link.apply(this,args);};
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/${backend==='auto'?'':'?backend='+backend}`);
  await page.waitForFunction(()=>!!window.__viewHarness);
  const report = await page.evaluate(async ({id,dungeonId,hub})=>{
    const h = window.__viewHarness, view = h.view, layer = view.fx.referenceCasts;
    const prepare = layer.prepareLoadout.bind(layer);
    let loadoutMs, hubReady;
    layer.prepareLoadout = async (_ids,...renderer)=>{
      const start=performance.now();
      try{return await prepare([id],...renderer);}
      finally{loadoutMs=performance.now()-start;hubReady?.();}
    };
    const options = {dungeonId,classKey:'tank',seed:241,depth:1,quality:'medium',autoplay:false};
    const enter = async () => {
      const start = performance.now();
      h.start(options);
      await view.entryReady();
      await h.sceneryReady();
      return {ms:performance.now()-start,loadoutMs, materialFiles:performance.getEntriesByType('resource')
        .filter(x=>x.startTime>=start && x.name.includes('/greywolf-materials/')).length};
    };
    let hubWarm;
    const warmEntries=()=>[...layer.nodePrograms.entries.values(),...layer.nativeGLSLPrograms.entries.values()];
    let hubEntries=[];
    if (hub) {
      const ready=new Promise(resolve=>{hubReady=resolve;});
      view.prewarmLoadout([id],dungeonId);
      await ready;
      hubReady=undefined;
      hubEntries=warmEntries();
      hubWarm={ms:loadoutMs,samples:view.native?.spellSamples,variants:hubEntries.length};
    }
    const coldEntry = await enter();
    if(hubWarm)hubWarm.reused=warmEntries().filter(entry=>hubEntries.includes(entry)).length;
    const next = () => new Promise(done=>requestAnimationFrame(done));
    const draw = () => view.render(1/60,1/60,1);
    for(let i=0;i<30;i++){await next();draw();}
    const gl=view.renderer?.getContext(), driver=gl?.getExtension('WEBGL_debug_renderer_info');
    const counters=window.fxCounters;
    let marks;
    const render=layer.surface.onAfterRender;
    layer.surface.onAfterRender=function(...args){counters.active=true;try{return render.apply(this,args);}finally{counters.active=false;}};
    for(const pass of [layer.glsl,layer.nodes]){
      const renderStages=pass.drawStages;
      pass.drawStages=function(host,camera,stages,...rest){
        for(const cast of layer.casts) if(stages.includes(cast.stage)){
          const name=`${cast.id}#${cast.castId}/${cast.stage.family}/${cast.stage.key}`;
          if(!marks.has(name)){performance.mark(name);marks.add(name);}
        }
        return renderStages.call(this,host,camera,stages,...rest);
      };
    }
    const session=h.session, pos=session.player.pos;
    const casts=[];
    for(const castId of [701,702]){
      marks=new Set();let maxGap=0, peakCallback=0, regularReads=0,regularMs=0,regularFrames=0;
      counters.reads=counters.ms=counters.links=0;
      counters.pipelines=[];
      let previous=await next();
      const event={type:'abilityRelease',id:session.playerId,castId,abilityId:id,yaw:session.player.yaw,pos,aimPoint:pos,feel:'large'};
      performance.mark(`${id}#${castId}/release`);
      view.handleEvents([event]);
      for(let i=0;i<95;i++){
        const start=performance.now(), count=counters.reads, ms=counters.ms;
        draw();
        const callback=performance.now()-start;
        peakCallback=Math.max(peakCallback,callback);
        if(callback<25){regularFrames++;regularReads+=counters.reads-count;regularMs+=counters.ms-ms;}
        const now=await next();maxGap=Math.max(maxGap,now-previous);previous=now;
      }
      casts.push({castId,marks:[...marks],frames:95,maxGap,peakCallback,pipelines:[...counters.pipelines],links:counters.links,reads:counters.reads,readMs:counters.ms,regularFrames,regularReads,regularMs});
      // Run through expiry of the live cast and its short-lived idle stage.
      for(let i=0;i<480;i++)layer.update(1/60,session.world,view.settings,session.playerId);
    }
    const repeatEntry=await enter();
    return {id,options,backend:view.native?'webgpu':'webgl',adapter:driver ? gl.getParameter(driver.UNMASKED_RENDERER_WEBGL) : view.native?.device.adapterInfo.description,hubWarm,coldEntry,repeatEntry,casts};
  },{id,dungeonId,hub:process.argv.includes('--hub')});
  assert.equal(report.backend,backend==='auto'?'webgpu':backend);
  if(report.hubWarm && report.backend==='webgpu'){
    assert.ok(report.hubWarm.variants>0);
    assert.equal(report.hubWarm.reused,report.hubWarm.variants);
  }
  assert.ok(report.casts.every(c=>c.marks.length>0 && c.marks.every(name=>name.startsWith(`${id}#${c.castId}/`))),JSON.stringify(report.casts));
  assert.deepEqual(errors,[]);
  await mkdir(dirname(output),{recursive:true});
  await writeFile(output,JSON.stringify({...report,browser:browser.version()},null,2));
  console.log(JSON.stringify(report));
} finally { await browser?.close(); server.closeAllConnections(); server.close(); }
