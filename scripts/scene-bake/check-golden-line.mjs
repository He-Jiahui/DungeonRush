// A source-camera comparison plus the actual player-camera adapter, with no remote assets.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { build } from 'esbuild';

const out='playtest-out/golden-line';
await mkdir(out,{recursive:true});
const harness = `
import * as T from 'three';
import site from './assets/golden-line/navigation.json';
import {unzlibSync} from 'fflate';
import {createGoldenLineScene} from './src/view/scenes/golden-line';
const raw=unzlibSync(Uint8Array.from(atob(site.floor),c=>c.charCodeAt(0)));
const heights=new DataView(raw.buffer), n=site.cols*site.rows;
const layout={...site,elevation:new Float32Array(n),solid:new Uint8Array(n)};
for(let i=0;i<n;i++){const h=heights.getInt16(i*2,true);layout.solid[i]=Number(h===-32768);layout.elevation[i]=h===-32768?0:h/100;}
const host=new T.WebGLRenderer({canvas:document.querySelector('canvas')});host.setSize(800,450);
const content=new T.Scene(),camera=new T.PerspectiveCamera(53,800/450,.2,400);
const scene=createGoldenLineScene(layout,content,host);
const hero=new T.Mesh(new T.CapsuleGeometry(.45,1),new T.MeshStandardMaterial({color:0x4857c8}));
const {x,z}=site.spawn,y=layout.elevation[Math.floor(z)*site.cols+Math.floor(x)];
hero.position.set(x,y+1,z);content.add(hero);
camera.position.set(x-6,y+3,z-6);camera.lookAt(x+3,y+1,z+4);
const frame=document.querySelector('iframe');
window.drawGolden=(time,dt=1/60)=>scene.draw(camera,dt,time);
window.matchSource=(pose,time=0)=>{hero.visible=false;camera.position.fromArray(pose.eye);camera.position.x-=site.origin[0];camera.position.z-=site.origin[1];camera.quaternion.fromArray(pose.rotation);camera.fov=pose.fov;if(pose.near!==undefined)camera.near=pose.near;camera.updateProjectionMatrix();scene.draw(camera,0,time);};
window.setGoldenX=dx=>{camera.position.x+=dx;};
window.endGolden=()=>{scene.dispose();host.dispose();};
window.goldenInfo=()=>({status:frame.dataset.status,title:frame.title});
window.goldenCamera=async()=>{const r=await frame.contentWindow.goldenReady;return {...window.goldenInfo(),frame:r.dungeon.frame.sFront,position:r.camera.position.toArray(),eye:r.cameraman.truePosition.toArray(),expected:[camera.position.x+site.origin[0],camera.position.y,camera.position.z+site.origin[1]],gpu:r.renderer.backend.isWebGPUBackend,adapter:r.renderer.backend.device.adapterInfo?.description};};
window.drawGolden(0);
`;
const baseline=process.argv.includes('--baseline');
const pinned=path=>execFileSync('git',['show',`cb74fc5:${path}`],{maxBuffer:5_000_000});
const plugins=baseline?[{name:'original-adapter',setup(b){
  b.onLoad({filter:/[\\/]src[\\/]view[\\/]scenes[\\/]golden-line\.ts$/},()=>({
    contents:pinned('src/view/scenes/golden-line.ts'),loader:'ts',resolveDir:process.cwd()+'/src/view/scenes',
  }));
}}]:[];
const code=(await build({stdin:{contents:harness,resolveDir:process.cwd()},plugins,bundle:true,write:false,format:'esm',target:'es2022'})).outputFiles[0].contents;
const donor=await readFile('references/golden-line/index.html');
const html='<!doctype html><meta charset=utf-8><style>*{margin:0}body>canvas{position:fixed;inset:0}</style><canvas></canvas><script type=module src="harness.js"></script>';
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  if(path==='/original')return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(donor);
  if(path==='/DungeonRush/harness.js')return res.writeHead(200,{'content-type':'text/javascript'}).end(code);
  if(path.startsWith('/DungeonRush/hd/golden-line/')){
    const file=path.split('/').pop();
    if(!['index.html','player.mjs','frame.mjs','terrain-worker.js','audio-bank-worker.js'].includes(file))return res.writeHead(404).end();
    const resource='public/hd/golden-line/'+file;
    return res.writeHead(200,{'content-type':file.endsWith('.html')?'text/html':'text/javascript'}).end(baseline?pinned(resource):await readFile(resource));
  }
  res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(html);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url=`http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-webgpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu']});
  if(process.argv.includes('--fidelity')){
    const { measureFidelity }=await import('./golden-line-fidelity.mjs');
    await measureFidelity(browser,url,out);
  } else {
  const page=await browser.newPage({viewport:{width:800,height:450}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'/original?hud=0',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__ride?.compose,null,{timeout:150000});
  await page.evaluate(async()=>{await window.__ride.ready;await window.__ride.compose({shot:'drone',base:1675,time:.1,at:0});});
  await page.screenshot({path:out+'/upstream.png'});
  const original=await page.evaluate(()=>{
    const r=window.__ride;
    return {...r.info(),eye:r.cameraman.truePosition.toArray(),rotation:r.camera.quaternion.toArray(),fov:r.camera.fov};
  });
  const poses=[];
  if(process.argv.includes('--motion')){
    await mkdir(out+'/motion',{recursive:true});
    for(let i=0;i<16;i++){
      const pose=await page.evaluate(async frame=>{
        const ride=window.__ride;
        await ride.compose({shot:'drone',seed:5,base:1675,time:.1,at:frame/8});
        return {s:ride.info().s,eye:ride.cameraman.truePosition.toArray(),rotation:ride.camera.quaternion.toArray(),fov:ride.camera.fov};
      },i);
      poses.push(pose);
      await page.screenshot({path:`${out}/motion/original-${String(i).padStart(2,'0')}.png`});
    }
  }
  await page.goto(url+'/DungeonRush/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.goldenInfo && ['webgpu','fallback'].includes(window.goldenInfo().status),null,{timeout:180000});
  await page.evaluate(()=>window.drawGolden(0));
  const start=await page.evaluate(()=>window.goldenCamera());
  assert.equal(start.status,'webgpu',start.title);
  assert.equal(start.gpu,true);assert.deepEqual(start.eye,start.expected);
  await page.screenshot({path:out+'/trackside.png'});
  await page.evaluate(()=>{window.setGoldenX(2);window.drawGolden(1);});
  const next=await page.evaluate(()=>window.goldenCamera());
  assert.deepEqual(next.eye,next.expected);
  assert.ok(Math.abs(next.frame-start.frame-18)<.001,'train advances 18 metres of track per authority second');
  await page.screenshot({path:out+'/trackside-next.png'});
  await page.evaluate(pose=>window.matchSource(pose),original);
  const matched=await page.evaluate(()=>window.goldenCamera());
  assert.deepEqual(matched.eye.map(x=>Math.round(x*10000)),original.eye.map(x=>Math.round(x*10000)));
  await page.screenshot({path:out+'/integrated-source-camera.png'});
  if(poses.length){
    for(const [i,pose] of poses.entries()){
      await page.evaluate(([pose,time])=>window.matchSource(pose,time),[pose,(pose.s-poses[0].s)/18]);
      const info=await page.evaluate(()=>window.goldenCamera());
      assert.ok(Math.abs(info.frame-pose.s)<.01);
      await page.screenshot({path:`${out}/motion/integrated-${String(i).padStart(2,'0')}.png`});
    }
    const encoder=process.env.DR_FFMPEG||execFileSync(process.env.PYTHON||'python',['-c',
      "import sys;sys.path.append('.cache/reference-scene-sources/encoder');import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"],{encoding:'utf8'}).trim();
    const movie=out+'/original-integrated-motion.webm';
    execFileSync(encoder,['-hide_banner','-loglevel','error','-y','-framerate','8','-i',out+'/motion/original-%02d.png',
      '-framerate','8','-i',out+'/motion/integrated-%02d.png','-filter_complex','hstack','-frames:v','16',
      '-c:v','libvpx-vp9','-threads','2','-cpu-used','6','-pix_fmt','yuv420p',movie]);
    const checked=execFileSync(encoder,['-loglevel','error','-i',movie,'-f','framemd5','-'],{encoding:'utf8'}).split('\n').filter(s=>/^0,/.test(s));
    assert.equal(checked.length,16);
    assert.equal(new Set(checked.map(s=>s.split(',').at(-1).trim())).size,16);
    await writeFile(out+'/motion/poses.json',JSON.stringify(poses,null,2));
  }
  await page.evaluate(()=>window.endGolden());assert.equal(await page.locator('iframe').count(),0);
  assert.deepEqual(errors,[]);
  await page.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}));
  // Browsers with no adapter still have the walkable terrain and combat canvas.
  await page.addInitScript(()=>{delete Navigator.prototype.gpu;});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.goldenInfo?.().status==='fallback',null,{timeout:30000});
  await page.evaluate(()=>window.drawGolden(0));
  assert.equal(await page.locator('body > canvas').isVisible(),true);
  await writeFile(out+'/verification.json',JSON.stringify({original,start,next,matched,fallback:true,errors},null,2));
  console.log(JSON.stringify({original,start,next}));
  }
} finally {await browser?.close();server.close();}
