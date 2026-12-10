import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Each reference goes through a fresh document, worker pool, renderer and baked world.
// Freeze at three source compositions. Preserve the DOM screenshot separately from the scene-only image.
export async function measureFidelity(browser, url, out) {
  const dir=join(out,'fidelity',process.env.DR_CAPTURE_LABEL||'latest');
  await mkdir(dir,{recursive:true});
  const states=[], errors=[], path=[];
  const times=[0,.5,1];
  const refs=['source-a','source-b','source-c'];
  const reuse=process.env.DR_FIDELITY_REFERENCE;
  if(reuse){
    const origin=join(out,'fidelity',reuse);
    states.push(...JSON.parse(await readFile(join(origin,'states.json'),'utf8')).filter(s=>refs.includes(s.run)));
    path.push(...JSON.parse(await readFile(join(origin,'poses.json'),'utf8')));
    for(const run of refs)for(const name of ['0','1','2','with-chrome'])
      await copyFile(join(origin,`${run}-${name}.png`),join(dir,`${run}-${name}.png`));
  }
  for (const run of [...(reuse?[]:refs),'integrated']) {
    const page=await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:1});
    page.on('pageerror',error=>errors.push(`${run}: ${error.message}`));
    try {
      const source=run.startsWith('source');
      if(source) await page.addInitScript(()=>{
        // The donor exports this switch before revealing its loading screen. Freeze its
        // public clock immediately so loading/RAF jitter never becomes wind or steam age.
        function freeze(){if(window.__ride?.setTimeScale)window.__ride.setTimeScale(0);else requestAnimationFrame(freeze);}
        requestAnimationFrame(freeze);
      });
      await page.goto(url+(source?'/original?hud=0':'/DungeonRush/'),{waitUntil:'domcontentloaded'});
      if(source) {
        await page.waitForFunction(()=>!!window.__ride?.compose,null,{timeout:180000});
        await page.evaluate(async()=>{
          const r=window.__ride;
          await r.ready;
          const update=r.modules.train.update.bind(r.modules.train);
          r.modules.train.update=frame=>{window.captureFrame=frame;return update(frame);};
        });
      } else {
        await page.waitForFunction(()=>window.goldenInfo?.().status==='webgpu',null,{timeout:180000});
      }
      for(const [index,at] of times.entries()){
        if(source) {
          const sequence=await page.evaluate(async({index,at})=>{
            const r=window.__ride;
            const poses=[];
            const snap=()=>poses.push({eye:r.cameraman.truePosition.toArray(),rotation:r.camera.quaternion.toArray(),fov:r.camera.fov,near:r.camera.near});
            if(index===0) {
              while(!window.captureFrame)await new Promise(requestAnimationFrame);
              const clock=window.captureFrame.time;
              const origin=r.world.track.sOfZ(1675);
              r.tod.set(.1);r.tod.update(clock);
              await r.compose({...r.presets.hero,from:origin+18*clock,time:r.tod.t,at:0});
              r.film.begin({width:800,height:450,scale:1});
              for(let i=0;i<12;i++)await r.film.next({first:true});
              await r.film.next({first:true});
              snap();
            } else {
              for(let n=0;n<Math.round((at-window.lastCaptureAt)*60);n++) {await r.film.next();snap();}
            }
            window.lastCaptureAt=at;
            return poses;
          },{index,at});
          if(run==='source-a')path.push(...sequence);
        } else {
          const pose=states.find(s=>s.run==='source-a'&&s.index===index);
          const first=states.find(s=>s.run==='source-a'&&s.index===0);
          await page.evaluate(([pose,at,path,offset])=>{
            // Run the same fixed simulation steps between sampled frames. A single half-second
            // seek would put the smoke integrator on a different trajectory.
            const start=window.lastCaptureAt??0;
            for(let n=1;n<=Math.round((at-start)*60);n++)window.matchSource(path[Math.round(start*60)+n],offset+start+n/60);
            window.matchSource(pose,offset+at);
            window.lastCaptureAt=at;
          },[pose,at,path,first.time]);
        }
        if(source && index===0) {
          await page.screenshot({path:join(dir,`${run}-with-chrome.png`)});
          await page.addStyleTag({content:'body > :not(canvas){visibility:hidden!important}body > canvas{opacity:1!important;transition:none!important}'});
        }
        // Both documents draw real zero-delta frames until workers and nearby terrain are ready,
        // then draw the same number of settled frames. An idle recorder otherwise draws nothing.
        await page.evaluate(async({source,at,pose})=>{
          const r=source?window.__ride:await document.querySelector('iframe').contentWindow.goldenReady;
          let stable=0;
          const deadline=performance.now()+90000;
          while(stable<12){
            if(performance.now()>deadline)throw Error('Terrain did not settle at sample '+at);
            await new Promise(requestAnimationFrame);
            if(source)await r.film.next({first:true});
            else window.matchSource(pose,pose.time);
            const frame=source?window.captureFrame:r.dungeon.frame;
            const z=r.world.track.zOfS(frame.sFront);
            stable=r.streamer.pending===0 && r.streamer.isReady(z,600,1500)?stable+1:0;
          }
        },{source,at,pose:states.find(s=>s.run==='source-a'&&s.index===index)});
        const meta=await page.evaluate(async source=>{
          const r=source?window.__ride:await document.querySelector('iframe').contentWindow.goldenReady;
          const f=source?window.captureFrame:r.dungeon.frame;
          const lens=r.camera;
          const chunkZ=[];
          r.scene?.traverse(o=>{if(o.isMesh && o.name==='terrain')chunkZ.push(o.position.z+f.originZ);});
          return {eye:r.cameraman.truePosition.toArray(),rotation:lens.quaternion.toArray(),fov:lens.fov,near:lens.near,far:lens.far,
            projection:lens.projectionMatrix.toArray(),time:f.time,train:f.sFront,origin:f.originZ,sun:r.tod.params.t,
            clearPoles:f.clearPoles,exposure:r.renderer.toneMappingExposure,shaderTime:r.renderer._nodes.nodeFrame.time,
            pending:r.streamer.pending,buffer:[r.renderer.domElement.width,r.renderer.domElement.height],
            chunkZ:[...new Set(chunkZ)].sort((a,b)=>a-b), device:r.renderer.backend.device.adapterInfo?.vendor};
        },source);
        states.push({run,index,at,...meta});
        await page.screenshot({path:join(dir,`${run}-${index}.png`)});
        if(!source){
          const native=page.frames().find(f=>f.parentFrame());
          await native.locator('canvas').screenshot({path:join(dir,`native-${index}.png`)});
        }
      }
      console.log(`Captured ${run}`);
    } finally { await page.close(); }
  }
  assert.deepEqual(errors,[]);
  await writeFile(join(dir,'states.json'),JSON.stringify(states,null,2));
  await writeFile(join(dir,'poses.json'),JSON.stringify(path,null,2));
  execFileSync(process.env.PYTHON||'python',['scripts/scene-bake/golden-line-metrics.py',dir],{stdio:'inherit'});
  const metrics=JSON.parse(await readFile(join(dir,'metrics.json'),'utf8'));
  console.log('Golden Line fidelity',JSON.stringify(metrics.summary));
}
