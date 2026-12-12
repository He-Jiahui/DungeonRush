// node scripts/benchmark-webgpu-burst.mjs .cache/feel3/base 30 2 [dg.emberfall dg.steppe scene.golden-line]
// The browser is isolated. No diagnostics or GPU readbacks in the game bundle.
import { chromium } from 'playwright-core';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { musicBank } from './sample-files.mjs';
import { serveViewArt } from './view-art-files.mjs';

const [out='.cache/feel3/probe',seconds='30',repeats='2',...scenes]=process.argv.slice(2);
if (!scenes.length) scenes.push('dg.emberfall','dg.steppe','scene.golden-line');
if (!(+seconds>=3 && +repeats>=1)) throw Error('Expected output directory, seconds (>=3), runs and scene ids');
await mkdir(out,{recursive:true});
const js=(await build({stdin:{resolveDir:process.cwd(),contents:`
  import './src/view/dev/harness';
  import { FrameBudget } from './src/view/frameBudget';
  import { Input } from './src/input';
  import { createAudio } from './src/audio';
  import { getAbility } from './src/core/registry';
  import { SIM_DT } from './src/core/types';
  import { PresentationBatch } from './src/game/feel';
  window.tools={FrameBudget, Input, createAudio, getAbility, SIM_DT, PresentationBatch};`},
  format:'esm',bundle:true,write:false})).outputFiles[0].contents;
const ensemble=await readFile(join('public',musicBank));
const server=createServer((req,res)=>{
  if(req.url==='/'+musicBank)return res.writeHead(200,{'Content-Type':'audio/mpeg'}).end(ensemble);
  if(req.url==='/bench.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(js);
  if(req.url==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><link rel="icon" href="data:,"><body><script type=module src="/bench.js"></script>');
  if(!serveViewArt(req,res))res.writeHead(404).end();
});

async function prepare(dungeonId) {
  const h=window.__viewHarness,v=h.view,{Input,createAudio,getAbility}=window.tools;
  if(h.canvas.dataset.renderer!=='webgpu'||!h.dungeons().includes(dungeonId))throw Error('Expected WebGPU and valid dungeon');
  v.native.device.addEventListener('uncapturederror',e=>console.error(e.error.message));
  let seed=251;
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const input=new Input(), counts={sounds:0,layers:0,pad:0,numbers:0};
  input.applySettings({...h.settings,controllerRumble:true});
  Object.assign(input,{padEngaged:true,lastDevice:'pad',env:{document,now:()=>performance.now()},
    actuator:{playEffect:async()=>{counts.pad++;}}});
  const audio=createAudio(undefined,(action,key,started)=>{
    if(started){counts.sounds++; if(action.key.startsWith('contact.')) counts.layers++;}
  });
  audio.applySettings(h.settings);audio.unlock();audio.setMusic('explore');
  // Install the test loadouts before the real native shader / loadout warm-up.
  const bind=v.setSession.bind(v);
  v.setSession=s=>{
    const w=s.world,p=s.player,party=w.party(),yaw=p.yaw,spell=getAbility('mage.eq.ult');
    for(const e of [...w.entities])if(!party.includes(e))w.despawn(e.id);
    for(const e of party){
      e.brain=null;e.loadout.ult=spell.id;
      if(!e.abilities.some(a=>a.def.id===spell.id))e.abilities.push({def:spell,cooldownLeft:0,charges:1,lockout:0});
    }
    const center=w.nearestWalkable({x:p.pos.x+Math.sin(yaw)*7,z:p.pos.z+Math.cos(yaw)*7},.7);
    const pack=[];
    const lead=w.spawnEnemy('mob.ember.crusher',center);
    lead.brain=null;lead.hp=1;
    for(let i=0;i<24;i++){
      const a=i*2.4,r=.84*Math.sqrt(i);
      const target=w.spawnEnemy('mob.ember.crusher',w.nearestWalkable({x:center.x+r*Math.sin(a),z:center.z+r*Math.cos(a)},.7));
      target.hp=1e6;target.brain=null;pack.push(target);
    }
    w.drainEvents();window.fixture={party,pack,center,spell,input,audio,counts};
    bind(s);
  };
  h.start({quality:'high',dungeonId,seed:7,classKey:'mage',spec:1,autoplay:false});
  v.setResolutionScale(1);
  await h.sceneryReady();await v.entryReady();
  v.debugPose(h.session.player.yaw,.4,8.5);
  const spawn=v.numbers.spawn.bind(v.numbers);
  v.numbers.spawn=(...args)=>{const n=spawn(...args);if(n)counts.numbers++;return n;};
  for(let i=0;i<12;i++) {await new Promise(requestAnimationFrame);v.render(1/60,1/60,1);audio.update(1/60,h.session);}
  await v.native.waitForSubmittedWork();
}

async function measure({seconds,burst,profile}) {
  const {party,pack,center,spell,input,audio,counts}=window.fixture;
  const {SIM_DT,FrameBudget,PresentationBatch}=window.tools;
  const h=window.__viewHarness,v=h.view,s=h.session,w=s.world,d=v.native.device;
  const b=new FrameBudget(),batcher=new PresentationBatch(),frames=[],ticks=[];
  if(!d.features.has('timestamp-query'))throw Error('Timestamp queries required');
  // Resolve asynchronously into distinct frame slots. Waiting each frame would
  // serialize JS and Metal and turn this into a different benchmark.
  const capacity=512,slots=Array.from({length:16},()=>({
    queries:d.createQuerySet({type:'timestamp',count:capacity}),
    dst:d.createBuffer({size:capacity*8,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC}),
    read:d.createBuffer({size:capacity*8,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),
    pass:[],pending:null,
  }));
  let f,slot;
  const origins={};
  if(profile){
    const renderer=v.native.renderer,render=renderer.renderObject;
    renderer.renderObject=function(object,scene,camera,geometry,material,...rest){
      const i=f?.compile.length??0,n=f?.buffers??0;
      const result=render.call(this,object,scene,camera,geometry,material,...rest);
      if(f && (i!==f.compile.length||n!==f.buffers)){
        const key=[scene.overrideMaterial?.type,material?.name||material?.type,object.name,object.parent?.name,geometry?.attributes?.position?.count].join(':');
        for(let j=i;j<f.compile.length;j++)f.compile[j].push(key);
        if(f.buffers!==n)origins['object '+key]=(origins['object '+key]??0)+f.buffers-n;
      }
      return result;
    };
  }
  for(const key of ['beginRenderPass','beginComputePass']){
    const proto=GPUCommandEncoder.prototype,original=proto[key];
    proto[key]=function(desc){
      if(!f||desc.timestampWrites)return original.call(this,desc);
      const i=slot.pass.length*2;
      if(i>=capacity)throw Error('Timestamp capacity exceeded');
      // Three leaves most of its passes unnamed. Keep the observed attachment
      // signature rather than assuming pass N always belongs to the same effect.
      slot.pass.push(desc.label || (key==='beginComputePass' ? 'compute'
        : `${desc.colorAttachments.length} color${desc.depthStencilAttachment?' + depth':''}`));
      return original.call(this,{...desc,timestampWrites:{querySet:slot.queries,beginningOfPassWriteIndex:i,endOfPassWriteIndex:i+1}});
    };
  }
  function resolve(frame,slot){
    const n=slot.pass.length*2,enc=d.createCommandEncoder();
    enc.resolveQuerySet(slot.queries,0,n,slot.dst,0);
    enc.copyBufferToBuffer(slot.dst,0,slot.read,0,n*8);d.queue.submit([enc.finish()]);
    slot.pending=slot.read.mapAsync(GPUMapMode.READ).then(()=>{
      frame.retired=performance.now()-frame.start;
      const ts=new BigUint64Array(slot.read.getMappedRange(),0,n);
      let a=ts[0],z=ts[1];
      for(let j=0;j<n;j+=2){
        if(ts[j]<a)a=ts[j];if(ts[j+1]>z)z=ts[j+1];
        const label=slot.pass[j/2],cost=Number(ts[j+1]-ts[j])/1e6;
        if(label==='Release ribbons'||label==='Release dynamics'){frame.plumes+=cost;frame.passes++;}
        if(label==='World radiance')frame.field++;
        if(cost>frame.longest){frame.longest=cost;frame.pass=label||`#${j/2}`;}
      }
      frame.gpu=Number(z-a)/1e6;
      slot.read.unmap();slot.pending=null;slot.pass.length=0;
    });
  }
  for(const key of ['createRenderPipeline','createComputePipeline','createRenderPipelineAsync','createComputePipelineAsync','createShaderModule','createTexture','createBuffer']){
    const original=d[key].bind(d);
    d[key]=desc=>{
      const start=performance.now(),obj=original(desc);
      if(f){
        if(profile){
          const key=new Error().stack.split('\n').slice(2,10).map(s=>s.trim().split(' (')[0]).join(' ');
          const id=key+' '+(desc.label??'')+' '+(desc.size??'');
          origins[id]=(origins[id]??0)+1;
        }
        f.create+=performance.now()-start;
        if(key==='createBuffer')f.buffers++;
        else if(key==='createTexture')f.textures++;
        else f.compile.push([key,desc.label]);
      }
      return obj;
    };
  }
  for(const key of ['writeBuffer','writeTexture','copyExternalImageToTexture']){
    const original=d.queue[key].bind(d.queue);
    d.queue[key]=function(...args){
      if(f){if(key==='writeBuffer')f.writes++;else f.uploads++;}
      return original(...args);
    };
  }
  for(const [object,key,name] of [[v,'draw','draw'],[v.fx,'update','effects'],[v.actors,'sync','actors'],
    [v.numbers,'update','numbers'],[v.rig,'update','camera'],[v.fx.referenceCasts,'drawNative','sourceDraw']]){
    const original=object[key].bind(object);
    object[key]=function(...args){const t=performance.now(),r=original(...args);if(f)f[name]+=performance.now()-t;return r;};
  }
  b.reset(60);
  let acc=0,dt=0,sim=0,skips=0;
  await new Promise(requestAnimationFrame);
  const start=performance.mark('burst-origin').startTime;
  let last=start,prev=start;
  while(performance.now()-start<seconds*1000){
    const raf=await new Promise(requestAnimationFrame),now=performance.now();
    const delta=Math.min(.12,(now-prev)/1000);dt+=delta;acc+=delta;prev=now;
    if(!f)f={start:now,raf,actors:0,numbers:0,camera:0,draw:0,sourceDraw:0,effects:0,create:0,buffers:0,textures:0,compile:[],
      writes:0,uploads:0,passes:0,plumes:0,longest:0,field:0,sim:0,hits:0,kills:0,crit:0,release:0,skips:0};
    const events=[];
    while(acc>=SIM_DT){
      if(burst && sim%360===2){
        if(sim===2)for(const e of pack)w.applyStatus(e,'st.bleeding',{srcId:s.playerId,duration:seconds+2});
        for(const e of party){
          // Align all five windups regardless of the seat's starter gear.
          e.stats.haste=0;e.stats.brisk=0;
          const a=e.abilities.find(a=>a.def.id===spell.id);
          a.cooldownLeft=0;a.charges=1;e.resource=100;e.intent.use=[spell.id];
          e.intent.aimPoint=center;e.intent.placements=[{abilityId:spell.id,point:center}];
        }
      }
      const t=performance.now();w.step(SIM_DT);const batch=w.drainEvents();
      const ms=performance.now()-t;ticks.push(ms);f.sim+=ms;
      for(const event of batch){
        if(event.type==='damage'){f.hits++;if(event.crit)f.crit++;if(event.killed)f.kills++;}
        if(event.type==='abilityRelease')f.release++;
        events.push(event);
      }
      acc-=SIM_DT;sim++;
    }
    const batch=batcher.take(events,b.due(now,60,true,false,v.adaptiveLighting));
    if(!batch){f.skips++;audio.update(delta,s);skips++;continue;}
    f.start=now;f.raf=raf;
    f.interval=now-last;last=now;f.scale=b.scale;f.fps=b.fps;f.lag=now-raf;
    slot=slots[frames.length%slots.length];
    if(slot.pending)throw Error('GPU timestamp ring overrun');
    const t=performance.now();if(batch.length)v.handleEvents(batch);
    const a=performance.now();f.dispatch=a-t;
    if(batch.length)audio.handleEvents(batch,s);
    const padStart=performance.now();
    if(batch.length)input.feedback(batch,s.playerId);
    const r=performance.now();f.audio=r-a;f.pad=r-padStart;
    v.setResolutionScale(b.scale);v.render(dt,dt,acc/SIM_DT);dt=0;
    audio.update(delta,s);
    f.warning=v.native.shaftFrame.warningActive;
    f.cpu=performance.now()-now;
    resolve(f,slot);frames.push(f);f=null;
  }
  await Promise.all(slots.map(slot=>slot.pending));await v.native.waitForSubmittedWork();
  return {start,elapsed:(performance.now()-start)/1000,frames,ticks,counts,skips,origins,party:party.length,alive:pack.filter(e=>e.alive).length};
}

function summarize(result,trace){
  const {frames,ticks,start,elapsed,counts,skips,party,alive}=result;
  const origin=trace.find(e=>e.name==='burst-origin');
  if(!origin)throw Error('Missing trace clock');
  const gc=trace.filter(e=>e.tid===origin.tid && e.dur && /^(MinorGC|MajorGC|V8.GCScavenger|V8.GCCompactor)$/.test(e.name)).sort((a,b)=>a.ts-b.ts);
  const stats=values=>{
    values.sort((a,b)=>a-b);
    return [.5,.95,.99,1].map(p=>+values[Math.ceil(values.length*p)-1]?.toFixed(3));
  };
  const stalls={},modes={};
  for(let i=0;i<frames.length;i++){
    const row=frames[i],prev=frames[i-1];
    const a=origin.ts+(row.start-start)*1000,z=origin.ts+((frames[i+1]?.start??start+elapsed*1000)-start)*1000;
    let cursor=a,us=0;
    for(const g of gc){const from=Math.max(cursor,g.ts),to=Math.min(z,g.ts+g.dur);if(to>from){us+=to-from;cursor=to;}}
    row.gc=us/1000;
    modes[row.scale]=(modes[row.scale]??0)+1;
    if(row.interval<=1000/60)continue;
    // Correlate the prior submission with the following gap. CPU and GPU
    // overlap; timestamps are not additive and a pending map isn't proof of a GPU stall.
    const cause=!prev?'startup':row.skips?'budget gate':
      prev.cpu>=1000/60 ? (prev.compile.length?'cold pipeline':prev.gc>1&&prev.cpu-prev.gc<1000/60?'GC overlap':
        prev.sim>=1000/60?'simulation':prev.buffers>60?'buffer churn':prev.draw>=prev.cpu/2?'draw':
        prev.dispatch+prev.audio+prev.effects+prev.numbers>5?'feedback':'other CPU'):
      prev.gpu>=1000/60 ? (prev.plumes>1?'GPU + ribbons':'GPU'):
      prev.gc>=1?'GC overlap':row.raf-prev.raf<20?'callback jitter':prev.retired>=25?'queue pending':'RAF gap';
    row.after=cause;
    stalls[cause]=(stalls[cause]??0)+1;
  }
  const sum=k=>frames.reduce((a,f)=>a+f[k],0),series=k=>stats(frames.map(f=>f[k]));
  return {party,alive,counts,skips,modes,frames:frames.length,fps:+(frames.length/elapsed).toFixed(2),elapsed,
    interval:series('interval'),cpu:series('cpu'),gpu:series('gpu'),ticks:stats(ticks),tickOver:ticks.filter(t=>t>1000/60).length,
    stalls,over:frames.filter(f=>f.after).length,miss:frames.filter(f=>f.interval>25).length,
    hits:sum('hits'),peak:Math.max(...frames.map(f=>f.hits)),kills:sum('kills'),crit:sum('crit'),release:sum('release'),passes:sum('passes'),field:sum('field'),
    overlap:frames.filter(f=>f.passes&&f.warning).length,gc:sum('gc'),compile:frames.reduce((n,f)=>n+f.compile.length,0),
    uploads:sum('uploads'),textures:sum('textures'),buffers:sum('buffers')};
}

await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try{
  browser=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
  const profile=!!process.env.PROFILE;
  for(let run=0;run<+repeats;run++)for(const scene of scenes)for(const burst of (profile||process.env.BURST_ONLY?[true]:run%2?[true,false]:[false,true])){
    const id=`${scene}-${run}-${burst?'burst':'idle'}`,errors=[],trace=[];
    const page=await browser.newPage({viewport:{width:2560,height:1440}});
    page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(()=>window.__viewHarness&&window.tools);
    await page.evaluate(prepare,scene);
    const cdp=await page.context().newCDPSession(page);
    cdp.on('Tracing.dataCollected',({value})=>{for(const e of value)if(e.name==='burst-origin'||e.name.includes('GC'))trace.push(e);});
    await cdp.send('Tracing.start',{categories:'blink.user_timing,v8,devtools.timeline'});
    if(profile)await cdp.send('HeapProfiler.startSampling',{samplingInterval:4096,includeObjectsCollectedByMinorGC:true,includeObjectsCollectedByMajorGC:true});
    const data=await page.evaluate(measure,{seconds:+seconds,burst,profile});
    if(profile)data.profile=(await cdp.send('HeapProfiler.stopSampling')).profile.head;
    const complete=new Promise(done=>cdp.once('Tracing.tracingComplete',done));
    await cdp.send('Tracing.end');await complete;
    const summary=summarize(data,trace);
    console.log(id,JSON.stringify(summary),errors.slice(0,2));
    await writeFile(join(out,id+'.json'),JSON.stringify({id,summary,errors,...data}));
    await page.close();
    if(errors.length||summary.overlap||summary.alive!==24||summary.party!==5||!summary.gpu[0]||burst&&
      (summary.peak<240||!summary.crit||!summary.kills||summary.release<5*Math.floor(+seconds/6)||
       !data.counts.pad||!data.counts.layers||!data.counts.numbers||!scene.startsWith('scene.')&&!summary.passes))process.exitCode=1;
  }
}finally{await browser?.close();server.closeAllConnections();server.close();}
