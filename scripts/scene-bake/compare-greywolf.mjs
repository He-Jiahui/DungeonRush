// Render the locked HTML and the shipped scene adapter on the same browser/GPU.
// node scripts/scene-bake/compare-greywolf.mjs [map id] [quality] [output dir]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {join} from 'node:path';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {maps} from '../../assets/greywolf/maps.js';

const [mapId='outpost',quality='high',dir='playtest-out/greywolf-source']=process.argv.slice(2);
const map=maps.find(m=>m.id===mapId);
assert.ok(map,`unknown map ${mapId}`);
assert.ok(['low','medium','high'].includes(quality));
const nav=JSON.parse(await readFile('assets/greywolf/navigation.json','utf8'))[mapId];
const html=await readFile('references/index.html','utf8');
const entry=/__m0_main_js\.boot\(\);/g;
assert.equal(html.match(entry)?.length,1);
const ids=Object.fromEntries([...html.matchAll(/^const (__m\d+_(\w+)_js) = \(function\(\)\{/gm)].map(m=>[m[2],m[1]]));
const builders={buildOutpost:'world_outpost',buildCourtyard:'world_courtyard',buildMine:'world_mine',
  buildGoblinCaves:'world_goblin_caves',buildHuangquan:'world_huangquan',buildYanluo:'world_yanluo'};
const reference=html.replace(entry,`window.captureWorld=()=>{
  const gfx=${ids.render}.createGfx({canvas:document.querySelector('#view'),quality:${JSON.stringify(quality)}});
  const level=${ids[builders[map.builder]]}.${map.builder}(gfx,${map.size??'{seed:20261111}'});
  const phys=${ids.physics}.createPhysics({heightAt:level.heightAt,bounds:level.bounds,colliders:level.colliders});
  gfx.setEnvironment(level.env);gfx.scene.add(level.group);level.setLanRender?.();gfx.setFireLights(level.fires);
  gfx.setShadowBounds(new THREE.Vector3().fromArray(level.bounds.min),new THREE.Vector3().fromArray(level.bounds.max));
  const player={pos:new THREE.Vector3(),grounded:true,speed:0,stepPhase:0};
  const rig=${ids.camera}.createCameraRig({cfg:${ids.config}.CFG,gfx,player,phys});
  const origin=${JSON.stringify(nav.origin)};
  return (s,first)=>{
    player.pos.set(s.x+origin[0],s.y,s.z+origin[1]);rig.yaw=s.yaw+Math.PI;rig.pitch=-s.pitch;
    if(first)rig.snap();rig.update(s.dt);gfx.update(s.dt);level.update(s.dt,gfx.time,gfx);
    rig.applyImpactView();gfx.render();rig.restoreImpactView();
    return gfx.renderer.domElement.toDataURL();
  };
};`);
const scene=await build({stdin:{contents:`
import * as T from 'three';
import {GreyWolfScene} from './src/view/scenes/greywolf';
import {CameraRig} from './src/view/camera';
import {TUNING} from './src/core/tuning';
window.captureWorld=()=>{
  const renderer=new T.WebGLRenderer({canvas:document.querySelector('#view'),antialias:true,alpha:false,depth:true,stencil:false,powerPreference:'high-performance'});
  const scene=new GreyWolfScene(new T.Scene(),renderer,{dungeonId:${JSON.stringify('gw.'+mapId)}},${JSON.stringify(quality)});
  const settings={fov:TUNING.camera.fov,mouseSensitivity:1,invertY:false};
  const rig=new CameraRig(settings);let lastYaw,lastPitch;
  return s=>{
    rig.yaw=s.yaw;
    if(s.yaw!==lastYaw || s.pitch!==lastPitch){scene.camera.setPose(s.yaw,s.pitch,1.91);lastYaw=s.yaw;lastPitch=s.pitch;}
    scene.camera.update(s.dt,s,s.y,0,0,rig,settings);scene.draw(rig.camera,s.dt);
    return scene.gfx.renderer.domElement.toDataURL();
  };
};
`,resolveDir:process.cwd()},bundle:true,write:false,minify:true,format:'iife'});
const server=createServer((req,res)=>{
  res.setHeader('content-type',req.url==='/stage.js'?'text/javascript':'text/html;charset=utf-8');
  res.end(req.url==='/stage.js'?scene.outputFiles[0].contents:req.url==='/reference'?reference:
    '<!doctype html><style>html,body{margin:0}canvas{position:fixed;inset:0;width:100%;height:100%}</style><canvas id="view"></canvas><script src="/stage.js"></script>');
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({...(process.env.DR_BROWSER?{executablePath:process.env.DR_BROWSER}:{channel:'chrome'}),
  args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const frames=[];
const col=nav.cols;
const {unzlibSync}=await import('fflate');
const floor=unzlibSync(Buffer.from(nav.floor,'base64'));
const y=new DataView(floor.buffer,floor.byteOffset,floor.byteLength).getInt16(2*(Math.floor(nav.spawn.z)*col+Math.floor(nav.spawn.x)),true)/100;
const frameCount=Number(process.env.DR_COMPARE_FRAMES||3),fps=24;
const poses=frameCount===3?[.068,.25,-.07].map((pitch,i)=>({...nav.spawn,y,pitch,yaw:nav.yaw+i*.37,dt:1/60})):
  Array.from({length:frameCount},(_,i)=>({...nav.spawn,y,pitch:.068+Math.sin(i/24)*.08,yaw:nav.yaw+i*.014,dt:1/fps}));
let device;
try{
  await mkdir(dir,{recursive:true});
  for(const variant of ['reference','repeat','game']){
    const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(theme=>{
      window.__GW_THEME=theme;
      window.resetRandom=()=>{let n=123456;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);};
      window.resetRandom();
    },map.theme);
    await page.goto(origin+(variant==='game'?'/game':'/reference'),{timeout:180000});
    await page.evaluate(()=>{window.resetRandom();window.frame=window.captureWorld();});
    device=await page.evaluate(()=>{
      const gl=document.querySelector('#view').getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info');
      return debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
    });
    for(const [i,pose] of poses.entries()){
      const image=await page.evaluate(({pose,first})=>window.frame(pose,first),{pose,first:!i});
      const png=Buffer.from(image.slice(image.indexOf(',')+1),'base64');
      const name=`${mapId}-${quality}-${i}-${variant}.png`;
      await writeFile(join(dir,name),png);
      frames.push({i,variant,name,sha256:createHash('sha256').update(png).digest('hex')});
    }
    await page.close();
    assert.deepEqual(errors,[],variant);
  }
  const results=[];
  const comparePage=await browser.newPage();
  for(let i=0;i<poses.length;i++){
    const triplet=frames.filter(f=>f.i===i);
    const images=await Promise.all(triplet.map(async f=>(await readFile(join(dir,f.name))).toString('base64')));
    const result=await comparePage.evaluate(async images=>{
      const bitmaps=await Promise.all(images.map(async s=>createImageBitmap(await(await fetch(`data:image/png;base64,${s}`)).blob())));
      const {width:w,height:h}=bitmaps[0];
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const [source,repeat,game]=bitmaps.map(b=>{ctx.drawImage(b,0,0);return ctx.getImageData(0,0,w,h);});
      const diff=ctx.createImageData(w,h);
      let variation=0,changed=0,outside=0,visible=0;
      for(let n=0;n<diff.data.length;n+=4){
        let base=0,delta=0;
        for(let c=0;c<3;c++){
          base=Math.max(base,Math.abs(source.data[n+c]-repeat.data[n+c]));
          const d=Math.abs(source.data[n+c]-game.data[n+c]);delta=Math.max(delta,d);diff.data[n+c]=d;
        }
        diff.data[n+3]=255;
        if(Math.max(...source.data.subarray(n,n+3))>20)visible++;
        if(base)variation++;if(delta)changed++;if(delta>base)outside++;
      }
      const side=document.createElement('canvas');side.width=w*3;side.height=h;const g=side.getContext('2d');
      g.drawImage(bitmaps[0],0,0);g.drawImage(bitmaps[2],w,0);g.putImageData(diff,w*2,0);
      return {variation,changed,outside,visible,side:side.toDataURL()};
    },images);
    const {side,...stats}=result;
    await writeFile(join(dir,`${mapId}-${quality}-${i}-comparison.png`),Buffer.from(side.split(',')[1],'base64'));
    results.push(stats);
  }
  await comparePage.close();
  if(frameCount>3){
    const ffmpeg=process.env.FFMPEG||'ffmpeg';
    const video=join(dir,`${mapId}-${quality}.webm`);
    execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',join(dir,`${mapId}-${quality}-%d-comparison.png`),
      '-frames:v',String(frameCount),'-c:v','libvpx-vp9','-threads','2','-crf','21','-b:v','0','-pix_fmt','yuv420p',video]);
    execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-xerror','-i',video,'-f','null','-']);
  }
  await writeFile(join(dir,`${mapId}-${quality}.json`),JSON.stringify({mapId,quality,device,browser:browser.version(),fps,poses,frames,results},null,2));
  console.log(mapId,quality,results.length,'frames;',results.reduce((sum,r)=>sum+r.outside,0),'pixels beyond reference repeat');
  for(const result of results){assert.ok(result.visible>1000,'blank reference');assert.equal(result.outside,0,'pixels beyond source repeat');}
}finally{await browser.close();server.close();}
