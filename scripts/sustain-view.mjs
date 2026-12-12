// Measure actual wall throughput, not the reciprocal of serialized GPU samples.
import { chromium } from 'playwright-core';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { serveViewArt } from './view-art-files.mjs';

const [dungeonId='dg.emberfall', seconds='30', policy='adaptive', run='play'] = process.argv.slice(2);
if (!(Number(seconds) >= 1) || !['native','adaptive'].includes(policy) || !['play','pan'].includes(run))
  throw Error('Expected dungeonId, seconds, native|adaptive, play|pan');
const js=(await build({stdin:{contents:`import './src/view/dev/harness.ts';
  import { FrameBudget } from './src/view/frameBudget.ts'; window.budget=new FrameBudget();`,resolveDir:process.cwd()},
  bundle:true,write:false,format:'esm'})).outputFiles[0].contents;
const server=createServer((req,res)=>{
  if (req.url==='/bench.js') return res.writeHead(200,{'Content-Type':'text/javascript'}).end(js);
  if (req.url==='/') return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><link rel="icon" href="data:,"><body><script type=module src="/bench.js"></script>');
  if (!serveViewArt(req,res)) res.writeHead(404).end();
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist']});
  const page=await browser.newPage({viewport:{width:2560,height:1440}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(()=>window.__viewHarness && window.budget);
  const result=await page.evaluate(async ([dungeonId,seconds,adaptive,run])=>{
    const h=window.__viewHarness, v=h.view, b=window.budget;
    if(h.canvas.dataset.renderer!=='webgpu')throw Error('Missing WebGPU');
    v.native.device.addEventListener('uncapturederror',e=>console.error(e.error.message));
    h.start({dungeonId,quality:'high',seed:7,autoplay:run==='play'});
    await h.sceneryReady();await v.entryReady();
    const yaw=h.session.player.yaw;
    if(run==='pan'){
      h.frozen=true;
      v.debugPose(yaw,.4,8.5);
    }
    h.frames(12);await v.native.waitForSubmittedWork();
    b.reset(60);
    const intervals=[],cpu=[],modes={},passes={};let warnings=0,warningOverlaps=0;
    // Count real encoded passes, not just emitted simulation events. This
    // instrumentation lives only in the isolated benchmark browser context.
    const watched=new Set(['Release dynamics','Release ribbons','World radiance','Trimmed luminance']);
    for(const name of ['beginComputePass','beginRenderPass']){
      const encode=GPUCommandEncoder.prototype[name];
      GPUCommandEncoder.prototype[name]=function(descriptor){
        const label=descriptor?.label;
        if(watched.has(label))passes[label]=(passes[label]??0)+1;
        return encode.call(this,descriptor);
      };
    }
    const start=performance.now();let last=start;
    while(performance.now()-start<seconds*1000){
      await new Promise(requestAnimationFrame);
      const now=performance.now();
      if(!b.due(now,60,adaptive,false,v.adaptiveLighting))continue;
      v.setResolutionScale(b.scale);
      if(run==='pan')v.debugPose(yaw+.45*Math.sin((now-start)*.001),.4,8.5);
      const prior=passes['Release ribbons'];
      h.frames(1,Math.min(.12,(now-last)/1000));
      cpu.push(performance.now()-now);
      intervals.push(now-last);last=now;
      const image=v.native.stageSource?.target??(v.native.surfaceTextures?v.native.world:h.canvas);
      const mode=`${image.width}x${image.height}@${b.fps}`;
      modes[mode]=(modes[mode]??0)+1;
      if(v.native.shaftFrame.warningActive){
        warnings++;
        if(passes['Release ribbons']!==prior)warningOverlaps++;
      }
    }
    await v.native.waitForSubmittedWork();
    const elapsed=(performance.now()-start)/1000;
    const stats=data=>{data.sort((a,b)=>a-b);return [.5,.95,.99].map(p=>+data[Math.floor(data.length*p)].toFixed(2));};
    return {dungeonId,run,adaptive,elapsed,frames:cpu.length,fps:cpu.length/elapsed,modes,canvas:[h.canvas.width,h.canvas.height],warnings,
      intervalMs:stats(intervals),cpuMs:stats(cpu),passes,warningOverlaps,events:h.eventCounts};
  },[dungeonId,+seconds,policy==='adaptive',run]);
  console.log(JSON.stringify({...result,errors:errors.slice(0,4)}));
  if(errors.length||result.warningOverlaps||result.passes['Release dynamics']!==result.passes['Release ribbons'])process.exitCode=1;
} finally {await browser?.close();server.closeAllConnections();server.close();}
