// A source-camera comparison plus the actual player-camera adapter, with no remote assets.
import assert from 'node:assert/strict';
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
window.matchSource=(pose)=>{hero.visible=false;camera.position.fromArray(pose.eye);camera.position.x-=site.origin[0];camera.position.z-=site.origin[1];camera.quaternion.fromArray(pose.rotation);camera.fov=pose.fov;camera.updateProjectionMatrix();scene.draw(camera,0,0);};
window.setGoldenX=dx=>{camera.position.x+=dx;};
window.endGolden=()=>{scene.dispose();host.dispose();};
window.goldenInfo=()=>{const r=frame.contentWindow.__ride;return {status:frame.dataset.status,title:frame.title,frame:r?.dungeon?.frame?.sFront,position:r?.camera?.position?.toArray(),eye:r?.cameraman?.truePosition?.toArray(),expected:[camera.position.x+site.origin[0],camera.position.y,camera.position.z+site.origin[1]],gpu:r?.renderer?.backend?.isWebGPUBackend,adapter:r?.renderer?.backend?.device?.adapterInfo?.description};};
window.drawGolden(0);
`;
const code=(await build({stdin:{contents:harness,resolveDir:process.cwd()},bundle:true,write:false,format:'esm',target:'es2022'})).outputFiles[0].contents;
const donor=await readFile('references/golden-line/index.html'), native=await readFile('public/scenes/golden-line.html.gz');
const html='<!doctype html><meta charset=utf-8><style>*{margin:0}body>canvas{position:fixed;inset:0}</style><canvas></canvas><script type=module src="harness.js"></script>';
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  if(path==='/original')return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(donor);
  if(path==='/harness.js')return res.writeHead(200,{'content-type':'text/javascript'}).end(code);
  if(path==='/scenes/golden-line.html.gz')return res.writeHead(200,{'content-type':'application/octet-stream'}).end(native);
  res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(html);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url=`http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-webgpu','--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu']});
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
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.goldenInfo && ['webgpu','fallback'].includes(window.goldenInfo().status),null,{timeout:180000});
  await page.evaluate(()=>window.drawGolden(0));
  const start=await page.evaluate(()=>window.goldenInfo());
  assert.equal(start.status,'webgpu',start.title);
  assert.equal(start.gpu,true);assert.deepEqual(start.eye,start.expected);
  await page.screenshot({path:out+'/trackside.png'});
  await page.evaluate(()=>{window.setGoldenX(2);window.drawGolden(1);});
  const next=await page.evaluate(()=>window.goldenInfo());
  assert.deepEqual(next.eye,next.expected);
  assert.ok(Math.abs(next.frame-start.frame-18)<.001,'train advances 18 metres of track per authority second');
  await page.screenshot({path:out+'/trackside-next.png'});
  await page.evaluate(pose=>window.matchSource(pose),original);
  const matched=await page.evaluate(()=>window.goldenInfo());
  assert.deepEqual(matched.eye.map(x=>Math.round(x*10000)),original.eye.map(x=>Math.round(x*10000)));
  await page.screenshot({path:out+'/integrated-source-camera.png'});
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
} finally {await browser?.close();server.close();}
