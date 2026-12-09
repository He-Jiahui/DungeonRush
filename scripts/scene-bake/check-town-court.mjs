// Compare the author's two town cameras and walk both sides of the fountain with normal simulation input.
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import assert from 'node:assert/strict';
import {serveViewArt} from '../view-art-files.mjs';

const output='playtest-out/tallowgate-court';
const donor=resolve('references/LanternTown'), baked=resolve('.cache/reference-scene-sources');
const town=JSON.parse(await readFile(resolve(baked,'town.json'),'utf8'));
const shots=town.shots.filter(s=>['02_gate_view','05_fountain_close'].includes(s.name));
assert.equal(shots.length,2);
const bundle=(await build({entryPoints:['src/view/dev/harness.ts'],bundle:true,write:false,format:'esm'})).outputFiles[0].contents;
await mkdir(output,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.wasm':'application/wasm'};
const server=createServer(async(req,res)=>{
  if(serveViewArt(req,res))return;
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/game')return res.end('<body style="margin:0"><script type="module" src="/harness.js"></script></body>');
  if(path==='/harness.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(bundle);
  if(path==='/favicon.ico')return res.writeHead(204).end();
  let file=resolve(donor,'.'+path);
  if(!file.startsWith(donor+sep))return res.writeHead(403).end();
  if(path.startsWith('/web/node_modules/')) file=resolve('node_modules',path.slice('/web/node_modules/'.length));
  if(path.endsWith('/town.json')||path.endsWith('/town_lo.glb')) file=resolve(baked,path.split('/').pop());
  try{
    let bytes=await readFile(file);
    if(path==='/web/glbtown/main.js'){
      bytes=Buffer.from(bytes.toString().replace('window.__view = { P, nav','window.__view = { camera, renderer, scene, P, nav'));
    }
    res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream'}).end(bytes);
  }catch{res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base=`http://127.0.0.1:${server.address().port}`;
let browser;
try{
  browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const viewport={width:800,height:450};
  const source=await browser.newPage({viewport}), game=await browser.newPage({viewport});
  const errors=[]; for(const p of [source,game]) p.on('pageerror',e=>errors.push(e.message));
  await source.goto(base+'/web/glbtown/index.html?file=town_lo.glb');
  await source.waitForFunction(()=>window.__view?.renderer,null,{timeout:90000});
  await game.goto(base+'/game');
  await game.waitForFunction(()=>window.__viewHarness);
  await game.evaluate(async()=>{
    const h=window.__viewHarness;
    h.start({dungeonId:'dg.tallowgate',classKey:'paladin',quality:'high',depth:1,seed:7,autoplay:false});
    await h.sceneryReady(); h.frozen=true; h.frames(6);
  });
  const cameras=[];
  for(const shot of shots){
    const original=await source.evaluate(s=>{
      const {camera,scene,renderer}=window.__view;
      camera.position.set(s.pos[0],s.pos[2],-s.pos[1]); camera.lookAt(s.target[0],s.target[2],-s.target[1]);
      camera.fov=s.fov;camera.aspect=800/450; camera.updateProjectionMatrix();renderer.render(scene,camera);
      return renderer.domElement.toDataURL('image/png').split(',')[1];
    },shot);
    await writeFile(`${output}/${shot.name}-source.png`,Buffer.from(original,'base64'));
    const fixed=await game.evaluate(s=>{
      const h=window.__viewHarness,v=h.view,c=v.rig.camera, transform=([x,y,z])=>[99-x,z,57.2+y];
      c.position.set(...transform(s.pos));c.lookAt(...transform(s.target));c.fov=s.fov;c.aspect=800/450;c.updateProjectionMatrix();c.updateMatrixWorld();
      if(v.post)v.post.render();else v.renderer.render(v.scene,c);
      return {gamePosition:c.position.toArray(),fov:c.fov,image:v.renderer.domElement.toDataURL('image/png').split(',')[1]};
    },shot);
    await writeFile(`${output}/${shot.name}-game.png`,Buffer.from(fixed.image,'base64'));
    cameras.push({name:shot.name,source:shot.pos,sourceTarget:shot.target,gamePosition:fixed.gamePosition,fov:fixed.fov});
  }
  const walks=[];
  for(const side of [-1,1]){
    const proof=await game.evaluate(async side=>{
      const h=window.__viewHarness;
      h.start({dungeonId:'dg.tallowgate',classKey:'paladin',quality:'high',depth:1,seed:7,autoplay:false});
      await h.sceneryReady();h.frozen=true;
      const s=h.session,w=s.world,hero=s.player,positions=[],start={...hero.pos};
      let ticks=0,blocked=0,nearestBowl=Infinity;
      const waypoints=[{x:100,z:32},{x:100,z:46},{x:100+side*5,z:51},{x:100+side*5,z:59},{x:100+side*4,z:63}];
      for(const to of waypoints){
        let arrived=false;
        for(let t=0;t<1000;t++){
          const dx=to.x-hero.pos.x,dz=to.z-hero.pos.z,d=Math.hypot(dx,dz);
          if(d<.4){arrived=true;break;}
          hero.intent.move={x:dx/d,z:dz/d};hero.intent.aimYaw=Math.atan2(dx,dz);
          s.step();ticks++;
          if(!w.isWalkable(hero.pos,hero.radius))blocked++;
          nearestBowl=Math.min(nearestBowl,Math.hypot(hero.pos.x-100,hero.pos.z-57.2));
        }
        positions.push({to,actual:{...hero.pos},arrived});
        if(!arrived)break;
      }
      hero.intent.move={x:0,z:0};h.camera(0,.17,5,6);
      return {side,start,ticks,blocked,nearestBowl,alive:hero.alive,positions};
    },side);
    walks.push(proof);
    await game.screenshot({path:`${output}/walk-${side}.png`});
  }
  await writeFile(`${output}/check.json`,JSON.stringify({cameras,walks,errors},null,2)+'\n');
  assert.deepEqual(errors,[]);
  for(const walk of walks)assert.ok(walk.alive&&walk.blocked===0&&walk.positions.length===5&&walk.positions.every(p=>p.arrived),JSON.stringify(walk));
  console.log('Matched two source cameras and walked both sides of the fountain',walks.map(w=>w.ticks));
}finally{await browser?.close();server.close();}
