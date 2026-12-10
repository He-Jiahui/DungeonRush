// Set DR_SAMPLE_SRC to an archived src directory to replay the same staging commands on the old build.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { build } from 'esbuild';
import { serveViewArt } from './view-art-files.mjs';
import { samples } from './skill-sample-stage.mjs';
import { checkWarningOverlap } from './reference-fx/warning-overlap.mjs';

const source = resolve(process.env.DR_SAMPLE_SRC || 'src');
const ffmpeg = process.env.DR_FFMPEG || 'ffmpeg';
function encode(args,input) {
  const result=spawnSync(ffmpeg,['-nostdin','-hide_banner','-loglevel','error',...args],{input,windowsHide:true,maxBuffer:16*1024*1024});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error(result.stderr.toString());
  return result.stdout;
}
const bundle = (await build({stdin:{contents:"import './view/dev/harness'; export {createAudio} from './audio/index'; export {getAbility} from './core/registry'; export {makeRng} from './core/math';",
  resolveDir:source},bundle:true,format:'esm',write:false})).outputFiles[0].contents;
const root = resolve('public');
const server = createServer(async (req,res) => {
  if (serveViewArt(req,res)) return;
  const path = new URL(req.url,'http://localhost').pathname;
  if (path === '/practice') return res.writeHead(200,{'Content-Type':'text/html;charset=UTF-8'}).end(await readFile(new URL('./skill-sample-practice.html',import.meta.url)));
  if (path === '/stage.js') return res.writeHead(200,{'Content-Type':'text/javascript'}).end(await readFile(new URL('./skill-sample-stage.mjs',import.meta.url)));
  if (path === '/') return res.end('<body><link rel="icon" href="data:,"><script type="module" src="/game.js"></script></body>');
  if (path === '/game.js') return res.writeHead(200,{'Content-Type':'text/javascript'}).end(bundle);
  const file = resolve(root,'.'+decodeURIComponent(path));
  if (!file.startsWith(root+sep)) return res.writeHead(403).end();
  try { res.end(await readFile(file)); } catch { res.writeHead(404).end(); }
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
if(process.argv.includes('--warning')){
  const browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  try {
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await checkWarningOverlap(page,`http://127.0.0.1:${server.address().port}/`,
      '.cache/quality/warning-overlap',process.env.DR_MAP||'dg.emberfall',process.env.DR_SAMPLE_QUALITY||'high');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();server.close();}
} else if(process.argv.includes('--play')){
  console.log(`Skill practice http://127.0.0.1:${server.address().port}/practice`);
} else {
const out = process.env.DR_SAMPLE_OUT || '.cache/quality/timeline-samples/current';
await mkdir(out,{recursive:true});
let browser;
try {
  browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const qualities=process.env.DR_SAMPLE_QUALITY ? [process.env.DR_SAMPLE_QUALITY] : ['high','low'];
  for (const quality of qualities) for (const sample of samples) {
    assert.ok(quality==='high' || quality==='low','DR_SAMPLE_QUALITY must be high or low');
    if (process.argv[2] && !process.argv.slice(2).includes(sample[0])) continue;
    const name = `${sample[0]}-${quality}`;
    const page = await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.waitForFunction(()=>!!window.__viewHarness,null,{timeout:90000});
      const {frames,pcm,events,camera,captureView,adapter,peak,referenceDraws,phases,comparisons,audioCues} = await page.evaluate(async({sample,quality})=>{
        const [kind,,,duration]=sample;
        const h=window.__viewHarness;
        const {stageSample,fixSampleCamera}=await import('/stage.js');
        const {w,p,mob,actions,fire}=await stageSample(h,sample,quality);
        const captureView=fixSampleCamera(h,p);
        const contact=h.view.scene.getObjectByName('Reference contact frames');
        const drawn=new Set(),phases={};
        const groups=['Bursts','GroundDecals'].map(name=>h.view.scene.getObjectByName(name)).filter(Boolean);
        const comparisons={},attempts={};
        let probing=false;
        const observed=new WeakSet();
        function observe(child){
          if(observed.has(child))return;
          observed.add(child);
          const previous=child.onAfterRender;
          child.onAfterRender=function(...args){
            previous?.apply(this,args);
            if(!probing && child.userData.timelinePhase)drawn.add(child.userData.timelinePhase);
          };
        }
        for(const group of groups){
          group.children.forEach(observe);
          group.addEventListener('childadded',({child})=>observe(child));
        }
        const referenceDraws=contact?{calls:0,rows:{}}:null;
        if(contact){
          const until=performance.now()+10000;
          while(!contact.material.uniforms.atlas.value && performance.now()<until)await new Promise(r=>setTimeout(r,20));
          if(!contact.material.uniforms.atlas.value)throw Error('Reference contact atlas failed to load');
          contact.onAfterRender=()=>{
            const n=contact.geometry.instanceCount;
            if(!n)return;
            referenceDraws.calls++;
            for(let i=0;i<n;i++){
              const row=contact.geometry.getAttribute('frameRowGain').getY(i);
              referenceDraws.rows[row]=(referenceDraws.rows[row]??0)+1;
            }
          };
        }
        const camera=h.view.debugState().camera;
        const gl=h.canvas.getContext('webgl2'), info=gl.getExtension('WEBGL_debug_renderer_info');
        const adapter=gl.getParameter(info?.UNMASKED_RENDERER_WEBGL??gl.RENDERER);
        const events=[],frames=[];
        const start=w.time;
        w.onEvent(e=>{
          const zone=e.type==='zoneSpawn'?w.zones.find(z=>z.id===e.id):undefined;
          events.push({t:+(w.time-start).toFixed(4),videoFrame:frames.length,...e,
            ...(zone?{zoneShape:structuredClone(zone.shape)}:{})});
        });
        // Step the game's mixer and the render camera on one 30 Hz clock. Audio rendering
        // can run ahead of wall time even on machines that have no output device.
        const rate=48000, fps=30;
        const offline=new OfflineAudioContext(2,rate*(Math.ceil(duration)*2+3),rate);
        const ctor=window.AudioContext;
        const {createAudio}=await import('/game.js');
        const audioCues=[];
        // The frame driver pauses the offline clock while submitting work. Let the
        // game submit voices during these pauses, using native node and buffer methods.
        const graph=new Proxy(offline,{get(target,key){
          if(key==='state')return target.state==='closed'?'closed':'running';
          const value=Reflect.get(target,key,target);
          return typeof value==='function'?value.bind(target):value;
        }});
        let audio;
        window.AudioContext=function(){return graph;};
        try {
          audio=createAudio(undefined,(action,source,started)=>{
            audioCues.push({frame:frames.length, mixerSeconds:offline.currentTime, source, started,
              cue:action.key, castId:action.castId, simTick:action.simTick, simTime:action.simTime, pulseIndex:action.pulseIndex});
          });
          audio.applySettings(h.settings);
          audio.unlock();
        } finally {window.AudioContext=ctor;}
        const drawEvents=h.view.handleEvents.bind(h.view);
        h.view.handleEvents=events=>{drawEvents(events);audio.handleEvents(events,h.session);};
        const encodeBytes=async blob=>new Promise((ok,fail)=>{
          const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>fail(reader.error);
          reader.readAsDataURL(blob);
        });
        const lead=offline.suspend(0);
        const mixed=offline.startRendering();
        await lead;
        async function captureFrame(){
          for(const stage of drawn)(phases[stage]??=[]).push(frames.length);
          frames.push(h.canvas.toDataURL('image/jpeg',.92).split(',')[1]);
          const inspect=Array.from(drawn).filter(stage=>!comparisons[stage]?.changedPixels && (attempts[stage]??0)<3);
          if(inspect.length){
            const pixels=()=>{const bytes=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
              gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes);return bytes;};
            probing=true;
            try{
              h.view.draw();
              const on=pixels();
              for(const stage of inspect){
                const hidden=groups.flatMap(g=>g.children.filter(c=>c.visible && c.userData.timelinePhase===stage));
                if(!hidden.length)continue;
                attempts[stage]=(attempts[stage]??0)+1;
                hidden.forEach(c=>c.visible=false);
                try{
                  h.view.draw();
                  const off=pixels();let changed=0,peak=0;
                  for(let i=0;i<on.length;i+=4){
                    const delta=Math.max(Math.abs(on[i]-off[i]),Math.abs(on[i+1]-off[i+1]),Math.abs(on[i+2]-off[i+2]));
                    if(delta>=8)changed++;
                    peak=Math.max(peak,delta);
                  }
                  comparisons[stage]={frame:frames.length-1,changedPixels:changed,peak};
                }finally{hidden.forEach(c=>c.visible=true);}
              }
            }finally{h.view.draw();probing=false;}
          }
          drawn.clear();
          const next=offline.suspend(frames.length/fps);
          await offline.resume();
          await next;
        }
        let cancelled=false;
        h.frozen=false;
        while(w.time-start < duration){
          if(actions.length && w.time-start >= actions[0][0]){
            const [,id]=actions.shift();
            if(!fire(id))throw Error(`Refused ${id}`);
          }
          if(kind==='interrupt' && !cancelled && w.time-start>=3.2){
            if(!w.interrupt(mob,{byId:p.id}))throw Error('Interrupt refused');
            cancelled=true;
          }
          h.frames(1,1/fps);
          await captureFrame();
        }
        h.frozen=true;
        for(let i=0;i<12;i++){h.frames(1,1/fps);await captureFrame();}
        await offline.resume();
        const buffer=await mixed, left=buffer.getChannelData(0),right=buffer.getChannelData(1);
        const stereo=new Int16Array(frames.length*rate/fps*2);
        let peak=0;
        for(let i=0;i<stereo.length/2;i++){
          stereo[2*i]=Math.round(Math.max(-1,Math.min(1,left[i]))*32767);
          stereo[2*i+1]=Math.round(Math.max(-1,Math.min(1,right[i]))*32767);
          peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
        }
        return {frames,pcm:await encodeBytes(new Blob([stereo.buffer])),events,camera,captureView,adapter,peak,referenceDraws,phases,comparisons,audioCues};
      },{sample,quality});
      assert.ok(peak>.001,name+' silent mix');
      const stem=`${out}/${name}`, scratch=stem+'.'+process.pid;
      await writeFile(scratch+'.pcm',Buffer.from(pcm,'base64'));
      try {
        encode(['-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0',
          '-f','s16le','-ar','48000','-ac','2','-i',scratch+'.pcm','-c:v','libvpx','-deadline','realtime',
          '-cpu-used','6','-b:v','2600k','-pix_fmt','yuv420p','-c:a','libopus',scratch+'.webm'],
          Buffer.concat(frames.map(frame=>Buffer.from(frame,'base64'))));
        const hashes=encode(['-xerror','-i',scratch+'.webm','-map','0:v','-f','framemd5','pipe:1']).toString()
          .split('\n').filter(line=>/^0,/.test(line));
        assert.equal(hashes.length,frames.length,name+' decoded frame count');
        assert.ok(new Set(hashes.map(line=>line.split(',').at(-1).trim())).size>8,name+' static capture');
        encode(['-xerror','-i',scratch+'.webm','-map','0:a','-f','null','-']);
        await rename(scratch+'.webm',stem+'.webm');
      } finally {await unlink(scratch+'.pcm');}
      await writeFile(stem+'.json',JSON.stringify({seed:242,camera,captureView,adapter,frames:frames.length,fps:30,peak,referenceDraws,phases,comparisons,audioCues,errors,events},null,2));
      assert.deepEqual(errors,[]);
      if(referenceDraws && sample[0]!=='floor')assert.equal(referenceDraws.calls>0,sample[0]!=='miss',name+' reference draw');
      const ids=events.filter(e=>e.type==='damage').map(e=>e.abilityId);
      if(sample[0]==='combo') for(const n of [1,2,3])assert.ok(ids.includes('tank.bash'+n),name+' '+ids);
      if(sample[0]==='miss')assert.ok(!ids.includes('tank.slam'));
      if(sample[0]==='heavy')assert.ok(ids.includes('tank.slam'));
      if(sample[0]==='projectile')assert.ok(ids.includes('mage.bolt1'));
      if(sample[0]==='support')assert.ok(events.some(e=>e.type==='heal'&&e.abilityId==='heal.mend'&&e.amount>0));
      if(['interrupt','channel'].includes(sample[0]))assert.equal(ids.filter(id=>id==='mech.006').length,sample[0]==='interrupt'?1:3);
      if(['interrupt','channel'].includes(sample[0]) && events.some(e=>e.type==='abilityPulse' && e.simTick!==undefined)){
        const pulses=events.filter(e=>e.type==='abilityPulse');
        const sounds=audioCues.filter(c=>c.cue==='cast.pulse');
        assert.deepEqual(sounds.map(c=>[c.simTick,c.simTime,c.castId,c.pulseIndex]),
          pulses.map(e=>[e.simTick,e.simTime,e.castId,e.index]),name+' audio settlements');
        for(const cue of sounds){
          assert.ok(cue.started && phases.pulse?.includes(cue.frame),name+' audible pulse in its visible frame');
          assert.ok(Math.abs(cue.mixerSeconds-cue.frame/30)<=128/48000+.00001,name+' audio clock drift');
        }
      }
      if(sample[0]==='floor')assert.ok(events.filter(e=>e.type==='zoneArmed').length>=2);
      console.log(name, events.length, 'events');
    } finally { await page.close(); }
  }
} finally { await browser?.close(); server.close(); }
}
