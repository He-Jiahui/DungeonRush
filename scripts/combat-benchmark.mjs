// 1080p, native DPR 1. Measure wall-clock frame intervals in a live five-seat encounter.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { serveViewArt } from './view-art-files.mjs';

const bundle = await build({entryPoints:['src/view/dev/harness.ts'],bundle:true,format:'esm',write:false,logLevel:'silent'});
const root = resolve('public');
const server = createServer(async (req,res)=>{
  if (serveViewArt(req,res)) return;
  const url = new URL(req.url,'http://localhost');
  if (url.pathname === '/') return res.end('<html><head><link rel="icon" href="data:,"></head><body><script type="module" src="/harness.js"></script></body></html>');
  if (url.pathname === '/harness.js') return res.writeHead(200,{'content-type':'text/javascript'}).end(bundle.outputFiles[0].contents);
  const file = resolve(root,'.'+decodeURIComponent(url.pathname));
  if (!file.startsWith(root+sep)) return res.writeHead(403).end();
  try {res.end(await readFile(file));} catch {res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const out = process.env.DR_BENCH_OUT || '.cache/quality/benchmark';
await mkdir(out,{recursive:true});
let browser;
try {
  browser=await chromium.launch({channel:process.env.DR_BROWSER || 'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(()=>!!window.__viewHarness,null,{timeout:90000});
  const report=await page.evaluate(async()=>{
    const h=window.__viewHarness;
    h.start({dungeonId:'dg.moonwake',quality:'high',seed:242,classKey:'mage',depth:1});
    const room=h.session.run.rooms.find(r=>r.kind==='miniboss');
    if(!room || h.runToRoom(room.id,1800)<0) throw Error('Party did not reach the bell court');
    await h.sceneryReady();
    const gl=document.querySelector('canvas').getContext('webgl2'), info=gl.getExtension('WEBGL_debug_renderer_info');
    const adapter=info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    const deltas=[], cpu=[], firstCast={}, phases=[];
    const active=()=>h.session.world.hostiles().some(e=>e.defId==='boss.bellwarden' && e.alive && e.inCombat);
    const seek=()=>{for(let i=0;i<3600&&!active();i++)h.session.step();if(!active())throw Error('Bell warden did not engage');};
    const restart=()=>{h.start({dungeonId:'dg.moonwake',quality:'high',seed:242,classKey:'mage',depth:1});h.runToRoom(room.id,1800);seek();};
    seek();let elapsed=0, encounters=1, previous=await new Promise(requestAnimationFrame),warm=0, pending=[];
    const observe=()=>h.session.world.onEvent(ev=>{if(ev.type==='abilityStart' && !(ev.abilityId in firstCast))pending.push(ev.abilityId);if(ev.type==='bossPhase')pending.push('@phase');});
    observe();
    while(elapsed<60000){
      const now=await new Promise(requestAnimationFrame),delta=now-previous;previous=now;
      for(const id of pending) {if(id==='@phase')phases.push(delta);else firstCast[id]=delta;}pending=[];
      if(!active()) {restart(); observe(); encounters++; previous=await new Promise(requestAnimationFrame);continue;}
      if(warm>=3000){deltas.push(delta);elapsed+=delta;}else warm+=delta;
      const start=performance.now();h.frames(1,Math.min(.1,delta/1000));cpu.push(performance.now()-start);
    }
    deltas.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);
    return {adapter,room:room.id,party:h.session.world.party(true).length,frames:deltas.length,encounters,combatMs:elapsed,
      cpuP95:cpu[Math.floor(cpu.length*.95)],firstCast,phases,p50:deltas[Math.floor(deltas.length*.5)],p95:deltas[Math.floor(deltas.length*.95)],
      max:deltas.at(-1),stats:h.view.stats(),events:h.eventCounts};
  });
  await page.screenshot({path:out+'/combat.png',timeout:90000});
  if (process.argv.includes('--video')) {
    const encoded=await page.evaluate(async()=>{
      const h=window.__viewHarness;
      h.start({dungeonId:'dg.moonwake',quality:'high',seed:242,classKey:'mage',depth:1});
      if(h.runToRoom('belfry',1800)<0) throw Error('Bell court not reached');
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
    });
    await writeFile(out+'/bellwarden.webm',Buffer.from(encoded,'base64'));
  }
  await writeFile(out+'/report.json',JSON.stringify({...report,errors},null,2));
  console.log(JSON.stringify({adapter:report.adapter,p95:report.p95,frames:report.frames,errors:errors.length}));
  if(errors.length || report.p95>33.3) process.exitCode=1;
} finally {await browser?.close();server.close();}
