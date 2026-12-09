import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createReadStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { basename } from 'node:path';
import { chromium } from 'playwright-core';
import { build } from 'esbuild';

const output='playtest-out/source-scenes/lanterntown';
await mkdir(output,{recursive:true});
const bundle=(await build({bundle:true,format:'esm',write:false,stdin:{resolveDir:process.cwd(),contents:`
import * as THREE from 'three';
import {createSession} from './src/game/session';
import {newProfile} from './src/meta/profile';
import {createStandaloneScene} from './src/view/scenes/standalone';
const session=createSession({dungeonId:'scene.lanterntown',depth:1,role:'dps',partyMode:'solo',seed:7},newProfile());
const r=new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true});
r.setSize(480,320);const content=new THREE.Scene(),stage=createStandaloneScene(session.world.layout,content,r);
const camera=new THREE.PerspectiveCamera(62,1.5,.08,1500);
window.draw=(p)=>{camera.position.set(p.x+43,p.y,p.z+23);camera.lookAt(p.tx+43,p.ty,p.tz+23);stage.draw(camera,0);return {draws:r.info.render.calls,tris:r.info.render.triangles};};
`}})).outputFiles[0].contents;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/scene.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(bundle);
  if(path.startsWith('/scenes/')){
    const f='public/scenes/'+basename(path);
    try{const size=(await stat(f)).size;res.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.wasm')?'application/wasm':'model/gltf-binary','Content-Length':size});createReadStream(f).pipe(res);return;}
    catch{return res.writeHead(404).end();}
  }
  res.writeHead(200,{'Content-Type':'text/html'}).end('<meta charset=utf-8><link rel=icon href=data:,><style>*{margin:0}</style><canvas></canvas><script type=module src=/scene.js></script>');
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const browser=await chromium.launch({channel:process.env.DR_BROWSER||'msedge',args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:480,height:320}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const shots={gate:{x:-.4,y:1.65,z:34.5,tx:-1,ty:3.4,tz:15},fountain:{x:-11.25,y:1.65,z:0,tx:-1,ty:2,tz:0}};
  await page.waitForFunction(p=>window.draw?.(p)?.tris>100000,shots.gate,{timeout:240000,polling:1000});
  const captures=[];
  for(const [name,pose]of Object.entries(shots)){
    const counters=await page.evaluate(p=>window.draw(p),pose);
    await page.screenshot({path:`${output}/${name}.png`,timeout:120000});
    captures.push({name,...counters});
  }
  console.log({captures,errors});await writeFile(`${output}/measurement.json`,JSON.stringify({captures,errors},null,2));
  assert.deepEqual(errors,[]);
}finally{await browser.close();server.close();}
