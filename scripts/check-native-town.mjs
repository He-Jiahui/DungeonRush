import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createReadStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { basename } from 'node:path';
import { chromium } from 'playwright-core';
import { build } from 'esbuild';

const vale=process.argv.includes('--vale');
const stageId=process.argv.find(s=>s.startsWith('--stage='))?.slice(8);
const sceneId=stageId??(vale?'unsung-vale':'lanterntown');
const output='playtest-out/source-scenes/'+sceneId;
await mkdir(output,{recursive:true});
const bundle=(await build({bundle:true,format:'esm',write:false,stdin:{resolveDir:process.cwd(),contents:`
import * as THREE from 'three';
import {createSession} from './src/game/session';
import {newProfile} from './src/meta/profile';
import {createStandaloneScene} from './src/view/scenes/standalone';
const session=createSession({dungeonId:'scene.${sceneId}',depth:1,role:'dps',partyMode:'solo',seed:7},newProfile());
const r=new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true});
r.setSize(480,320);const content=new THREE.Scene(),stage=createStandaloneScene(session.world.layout,content,r);
const camera=new THREE.PerspectiveCamera(62,1.5,.08,1500);
window.draw=(p)=>{camera.position.set(p.x+${stageId?41:vale?529:43},p.y,p.z+${stageId?41:vale?95:23});camera.lookAt(p.tx+${stageId?41:vale?529:43},p.ty,p.tz+${stageId?41:vale?95:23});stage.draw(camera,1/60,1);return {ready:!!content.parent,draws:r.info.render.calls,tris:r.info.render.triangles};};
`}})).outputFiles[0].contents;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/scene.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(bundle);
  if(path.startsWith('/scenes/')){
    const f='public'+path;
    try{const size=(await stat(f)).size;res.writeHead(200,{'Content-Type':f.endsWith('.js')||f.endsWith('.mjs')?'text/javascript':f.endsWith('.wasm')?'application/wasm':'application/octet-stream','Content-Length':size});createReadStream(f).pipe(res);return;}
    catch{return res.writeHead(404).end();}
  }
  res.writeHead(200,{'Content-Type':'text/html'}).end('<meta charset=utf-8><link rel=icon href=data:,><style>*{margin:0}</style><canvas></canvas><script type=module src=/scene.js></script>');
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const browser=await chromium.launch({channel:process.env.DR_BROWSER||'msedge',args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:480,height:320}}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,500));}});
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const shots=stageId?{approach:{x:0,y:3,z:10,tx:0,ty:.8,tz:-3},release:{x:7,y:2,z:2,tx:0,ty:.5,tz:0}}:vale?{terrace:{x:-519,y:212.05,z:-70,tx:-485,ty:214,tz:-70},arcade:{x:-515,y:212.05,z:-82,tx:-490,ty:214,tz:-65}}:{gate:{x:-.4,y:1.65,z:34.5,tx:-1,ty:3.4,tz:15},fountain:{x:-11.25,y:1.65,z:0,tx:-1,ty:2,tz:0}};
  const ready=await page.waitForFunction(({pose,ownRenderer})=>{
    try{const state=window.draw?.(pose);return ownRenderer?state?.ready:state?.tris>100000;}
    catch(error){return String(error.stack||error);}
  },{pose:Object.values(shots)[0],ownRenderer:vale||!!stageId},{timeout:240000,polling:1000});
  assert.equal(await ready.jsonValue(),true);
  const captures=[];
  for(const [name,pose]of Object.entries(shots)){
    const counters=await page.evaluate(p=>window.draw(p),pose);
    await page.screenshot({path:`${output}/${name}.png`,timeout:120000});
    captures.push({name,...counters});
  }
  console.log({captures,errors});await writeFile(`${output}/measurement.json`,JSON.stringify({captures,errors},null,2));
  assert.deepEqual(errors,[]);
}finally{await browser.close();server.close();}
