import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

const output='playtest-out/source-scenes/stonehenge';
await mkdir(output,{recursive:true});
const bytes=await readFile('public/scenes/solstice-r160.mjs');
const page=(await readFile('references/stonehenge-solstice/index.html','utf8')).replaceAll('\r\n','\n')
  .replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js','/scenes/solstice-r160.mjs')
  .replace('window.__sh = {',`window.capture=(view)=>{setView(view,true); updateControls(0); U.uTime.value=0;
    sky.position.copy(camera.position); updateGrass(); renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);
    return {png:canvas.toDataURL(),pos:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov};};
    window.walkFrame=({x,z,tx,tz,time})=>{
      camera.position.set(x,terrainH(x,z)+1.72,z);
      camera.lookAt(tx,terrainH(tx,tz)+1.72,tz);
      camera.fov=55;camera.updateProjectionMatrix();U.uTime.value=time;
      sky.position.copy(camera.position);updateGrass();renderer.shadowMap.needsUpdate=true;
      renderer.render(scene,camera);renderer.getContext().finish();
      return {png:canvas.toDataURL(),pos:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov};
    };window.__sh = {`)
  .replace('requestAnimationFrame(frame);\n</script>', '</script>');
const harness=(await build({stdin:{contents:`
import * as T from 'three';
import {createStandaloneScene} from './src/view/scenes/standalone';
import nav from './assets/stonehenge/navigation.json';
const canvas=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',stencil:false});
r.setSize(innerWidth,innerHeight,false);
const sc=new T.Scene(), cam=new T.PerspectiveCamera(36,innerWidth/innerHeight,.25,14000);
const s=createStandaloneScene({dungeonId:'scene.stonehenge-solstice'},sc,r);
window.loaded=()=>sc.children.length===3;
window.run=(a)=>{cam.position.fromArray(a.pos);cam.position.x-=nav.origin[0];cam.position.z-=nav.origin[1];
cam.quaternion.fromArray(a.q);cam.fov=a.fov;cam.updateProjectionMatrix();s.draw(cam,a.dt??0);r.getContext().finish();return canvas.toDataURL();};`,resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})).outputFiles[0].contents;
const server=createServer((req,res)=>{
  if(req.url==='/scenes/solstice-r160.mjs')res.writeHead(200,{'Content-Type':'text/javascript'}).end(bytes);
  else if(req.url==='/harness.js')res.writeHead(200,{'Content-Type':'text/javascript'}).end(harness);
  else if(req.url==='/original')res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(page);
  else res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end('<style>*{margin:0}</style><canvas></canvas><script type=module src=/harness.js></script>');
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({channel:process.env.DR_BROWSER||'msedge',args:['--enable-unsafe-swiftshader']});
try{
  const ctx=await browser.newContext({viewport:{width:480,height:320},deviceScaleFactor:1});
  const original=await ctx.newPage(), repeatPage=await ctx.newPage(),game=await ctx.newPage(), errors=[];
  for(const p of [original,repeatPage,game]){
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  }
  await original.goto(base+'/original');
  await original.waitForFunction(()=>window.capture,null,{timeout:120000});
  await repeatPage.goto(base+'/original');
  await repeatPage.waitForFunction(()=>window.capture,null,{timeout:120000});
  await game.goto(base+'/game');
  await game.waitForFunction(()=>window.loaded?.(),null,{timeout:120000});
  const results=[];
  for(const view of ['avenue','centre']){
    const a=await original.evaluate(v=>window.capture(v),view);
    const repeat=await repeatPage.evaluate(v=>window.capture(v),view);
    const b=await game.evaluate(a=>window.run(a),a);
    const {diff,changed,repeatChanged,total,colors}=await game.evaluate(async([a,r,b])=>{
      const cv=document.createElement('canvas');cv.width=innerWidth;cv.height=innerHeight;const ctx=cv.getContext('2d');
      async function decode(url){const image=new Image;image.src=url;await image.decode();ctx.drawImage(image,0,0);return ctx.getImageData(0,0,cv.width,cv.height)}
      const [one,two,three]=await Promise.all([a,r,b].map(decode));let changed=0,repeatChanged=0;
      const colors=new Set(new Uint32Array(one.data.buffer)).size;
      for(let i=0;i<one.data.length;i+=4){let d=0,s=0;for(let c=0;c<3;c++){s|=one.data[i+c]-two.data[i+c];const v=Math.abs(three.data[i+c]-one.data[i+c]);d|=v;three.data[i+c]=Math.min(255,v*8);} if(d)changed++;if(s)repeatChanged++;}
      ctx.putImageData(three,0,0);return {diff:cv.toDataURL(),changed,repeatChanged,total:cv.width*cv.height,colors}
    },[a.png,repeat.png,b]);
    for(const [name,png]of Object.entries({original:a.png,dungeon:b,diff}))await writeFile(`${output}/${view}-${name}.png`,Buffer.from(png.split(',')[1],'base64'));
    results.push({view,changed,repeatChanged,total,colors});
  }
  console.log(JSON.stringify({results,errors},null,2));
  await writeFile(output+'/measurement.json',JSON.stringify({results,errors},null,2)+'\n');
  assert.deepEqual(errors,[]);
  for(const r of results){
    assert.ok(r.colors>1000,`${r.view} rendered too few distinct colors`);
    assert.ok(r.changed<=r.repeatChanged,`${r.view} exceeds reference repeat variation`);
  }
  const motion=output+'/motion';
  await mkdir(motion,{recursive:true});
  const nav=JSON.parse(await readFile('assets/stonehenge/navigation.json','utf8'));
  const floor=inflateSync(Buffer.from(nav.floor,'base64'));
  const cell=(x,z)=>Math.floor(z-nav.origin[1])*nav.cols+Math.floor(x-nav.origin[0]);
  const point=i=>({x:i%nav.cols+.5+nav.origin[0],z:Math.floor(i/nav.cols)+.5+nav.origin[1]});
  const clear=(x,z)=>[-.35,.35].every(dx=>[-.35,.35].every(dz=>floor.readInt16LE(cell(x+dx,z+dz)*2)!==-32768));
  const start=cell(18,-17),end=cell(4,-1),parents=new Map([[start,-1]]),queue=[start];
  for(let j=0;j<queue.length&&!parents.has(end);j++){
    const at=point(queue[j]);
    for(const [dx,dz] of [[-1,1],[-1,0],[0,1],[1,1],[-1,-1],[1,0],[0,-1],[1,-1]]){
      const x=at.x+dx,z=at.z+dz,n=cell(x,z);
      if(parents.has(n)||Math.hypot(x,z)>37||!clear(x,z)||!clear(at.x+dx*.5,at.z+dz*.5))continue;
      parents.set(n,queue[j]);queue.push(n);
    }
  }
  assert.ok(parents.has(end),'No route through the stone circle');
  const route=[];for(let i=end;i!==-1;i=parents.get(i)) route.unshift(point(i));
  const cumulative=[0];
  for(let i=1;i<route.length;i++) cumulative.push(cumulative.at(-1)+Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z));
  function along(distance){
    let i=1;while(i<cumulative.length-1&&cumulative[i]<distance)i++;
    const t=(distance-cumulative[i-1])/(cumulative[i]-cumulative[i-1]),p=route[i-1],q=route[i];
    return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t};
  }
  const frames=24,dt=1/12,poses=[];
  for(let i=0;i<frames;i++){
    const distance=cumulative.at(-1)*i/(frames-1),p=along(distance),look=along(distance+3);
    const pose={...p,tx:look.x,tz:look.z,time:dt*(i+1)};
    assert.ok(clear(pose.x,pose.z));
    const canonical=await original.evaluate(v=>window.walkFrame(v),pose);
    const repeated=await repeatPage.evaluate(v=>window.walkFrame(v),pose);
    const integrated=await game.evaluate(v=>window.run(v),{...canonical,png:undefined,dt});
    for(const [role,png] of Object.entries({original:canonical.png,repeat:repeated.png,dungeon:integrated})){
      await writeFile(`${motion}/${role}-${String(i).padStart(2,'0')}.png`,Buffer.from(png.split(',')[1],'base64'));
    }
    poses.push({...pose,position:canonical.pos,quaternion:canonical.q});
  }
  execFileSync('python',['scripts/scene-bake/stage-film.py',motion],{stdio:'inherit'});
  const delta=JSON.parse(await readFile(`${motion}/difference.json`,'utf8'));
  assert.equal(delta.length,frames);
  assert.ok(delta.every(row=>row.different<=row.repeatDifferent),'Motion exceeds repeat variation');
  assert.deepEqual(errors,[]);
  await writeFile(`${motion}/trajectory.json`,JSON.stringify({frames,dt,distanceMetres:cumulative.at(-1),route,poses,errors},null,2));
}finally{await browser.close();server.close();}
