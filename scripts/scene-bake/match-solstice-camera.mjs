// Capture the game through the upstream Avenue lens and the actual monument object's world matrix.
import {readFile, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {serveViewArt} from '../view-art-files.mjs';

const name='playtest-out/reference-scenery/upstream/stonehenge-solstice';
const suffix=process.argv.includes('--centre')?'-centre':'';
const source=JSON.parse(await readFile(`${name}/camera${suffix}.json`,'utf8'));
const js=(await build({entryPoints:['src/view/dev/harness.ts'],bundle:true,format:'esm',write:false})).outputFiles[0].contents;
const server=createServer((req,res)=>{
  if(serveViewArt(req,res))return;
  if(req.url==='/harness.js')res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'}).end(js);
  else res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end('<!doctype html><meta charset=utf-8><link rel=icon href=data:,><script type=module src=/harness.js></script>');
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const browser=await chromium.launch({channel:process.env.DR_BROWSER||'msedge',args:['--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:800,height:450}});
  await page.goto(`http://127.0.0.1:${server.address().port}/?backend=webgl2`);
  await page.waitForFunction(()=>window.__viewHarness);
  const result=await page.evaluate(async source=>{
    const h=window.__viewHarness;
    h.start({quality:'high',dungeonId:'dg.steppe',depth:1,seed:7,autoplay:false});
    await h.sceneryReady();
    const view=h.view, rig=view.rig, lens=rig.camera;
    const object=view.scene.getObjectByName('Solstice survey');
    const worldMatrix=object.matrixWorld;
    object.updateWorldMatrix(true,false);
    const pos=lens.position.clone().fromArray(source.position).applyMatrix4(worldMatrix);
    const dir=lens.position.clone().fromArray(source.direction).transformDirection(worldMatrix);
    const up=lens.position.clone().fromArray(source.up).transformDirection(worldMatrix);
    h.pose({x:pos.x+3,z:pos.z,yaw:Math.atan2(dir.x,dir.z),pitch:.08,distance:4,settle:8});
    lens.position.copy(pos);lens.up.copy(up);
    lens.fov=source.fov;lens.aspect=source.aspect;lens.zoom=source.zoom;
    lens.updateProjectionMatrix();lens.lookAt(pos.clone().add(dir));lens.updateMatrixWorld(true);
    // The battle camera controller normally owns the eye. This frozen camera is only used by the capture.
    for(let i=0;i<5;i++){if(view.post)view.post.render();else view.renderer.render(view.scene,lens);}
    return {source,game:{position:pos.toArray(),direction:dir.toArray(),up:up.toArray(),fov:lens.fov,aspect:lens.aspect,zoom:lens.zoom},
      transform:worldMatrix.toArray(),activeMeshVertices:object.geometry.attributes.position.count,
      location:'Solstice survey at Ashwind Steppe',gameplayCamera:'development capture; player position is independent'};
  },source);
  await page.screenshot({path:`${name}/game-camera${suffix}.png`});
  await writeFile(`${name}/camera-transform${suffix}.json`,JSON.stringify(result,null,2));
  const plates=(await Promise.all([`camera${suffix}.png`,`game-camera${suffix}.png`].map(n=>readFile(`${name}/${n}`)))).map(b=>b.toString('base64'));
  const png=await page.evaluate(async ([data,location])=>{
    const images=await Promise.all(data.map(s=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(i);i.src='data:image/png;base64,'+s;})));
    const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=480;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#202325';ctx.fillRect(0,0,1600,480);
    ctx.fillStyle='#fff';ctx.font='16px sans-serif';
    [`Stonehenge Solstice — ${location} camera`,'DungeonRush — same transformed camera'].forEach((s,i)=>{
      ctx.fillText(s,i*800+10,22);ctx.drawImage(images[i],i*800,30,800,450);
    });
    return canvas.toDataURL('image/png').split(',')[1];
  },[plates,suffix?'Centre':'Avenue']);
  await writeFile(`${name}/matched-camera${suffix}.png`,Buffer.from(png,'base64'));
  console.log(JSON.stringify(result));
}finally{await browser.close();server.close();}
