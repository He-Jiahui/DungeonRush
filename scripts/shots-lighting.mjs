// Companion to measure-lighting.mjs. Fix both the display and the internal
// resolution: the game's persisted render scale is not a camera preset.
import { chromium } from 'playwright-core';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { mkdir,writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { serveViewArt } from './view-art-files.mjs';

const [out='.cache/render-audit/lighting',...args]=process.argv.slice(2);
const names=args.filter(x=>!x.startsWith('--'));
const direct=args.includes('--direct');
const buffers=args.includes('--buffers');
const omit=args.filter(x=>x.startsWith('--') && x!=='--direct' && x!=='--buffers').map(x=>x.slice(2));
if(omit.some(x=>!['contacts','film','plumes'].includes(x)))throw Error('Optional omissions: --contacts --film --plumes');
if(!names.length)names.push('dg.emberfall','dg.steppe','combat','cast','hero-tank');
await mkdir(out,{recursive:true});
const bundle=await build({entryPoints:['src/view/dev/harness.ts'],bundle:true,format:'esm',write:false});
const server=createServer((req,res)=>{
  if(req.url==='/bench.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(bundle.outputFiles[0].contents);
  if(req.url==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><link rel="icon" href="data:,"><body><script type=module src="/bench.js"></script>');
  if(!serveViewArt(req,res))res.writeHead(404).end();
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try{
  browser=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist']});
  for(const name of names){
    const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(()=>window.__viewHarness!==undefined);
    const info=await page.evaluate(async ({name,omit,direct})=>{
      let seed=251;
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      const h=window.__viewHarness,v=h.view;
      // Keep the high-tier rig, lens, authored output and spell timing. Omit
      // only the optional material/lighting path in the control capture.
      if(direct)v.native.setSurfaces=()=>{};
      if(h.canvas.dataset.renderer!=='webgpu')throw Error('Expected native WebGPU');
      v.native.device.addEventListener('uncapturederror',e=>console.error(e.error.message));
      const battle=name==='cast'||name==='combat',portrait=name==='hero-tank';
      const dungeonId=battle||portrait?'dg.emberfall':name,quality='high';
      if(!h.dungeons().includes(dungeonId))throw Error(`Unknown pose ${name}`);
      if(battle)h.gallery({dungeonId,quality,classes:['tank','dps','healer','mage','rogue'],enemies:Array(8).fill('boss.dross.add.mite'),enemyDist:9});
      else if(portrait)h.gallery({dungeonId,quality,classes:['tank'],enemies:[]});
      else h.start({dungeonId,quality,seed:7,autoplay:false});
      v.setResolutionScale(1);
      await h.sceneryReady();await v.entryReady();
      if(direct && v.contacts)v.contacts.draw=()=>{};
      for(const key of omit){
        if(!v[key])throw Error(`No ${key} on ${name}`);
        v[key].draw=()=>{};
      }
      const p=h.session.player,yaw=p.yaw;
      if(portrait)h.camera(yaw+Math.PI-.35,.12,2.9,16);
      else h.camera(yaw,.4,8.5,8);
      if(battle){
        const at={x:p.pos.x+Math.sin(yaw)*5,z:p.pos.z+Math.cos(yaw)*5};
        if(name==='combat')h.zone({...at,shape:{kind:'circle',radius:2},delay:5});
        for(const who of h.session.world.party()){
          const move=who.abilities.find(a=>a.def.hudTags?.includes('aoe_damage'))??who.abilities[0];
          v.handleEvents([{type:'abilityRelease',id:who.id,abilityId:move.def.id,aimPoint:at,pos:who.pos,yaw,feel:'medium'}]);
        }
        h.advance(.16);
      }
      h.frozen=true;h.frames(3);await v.native.waitForSubmittedWork();
      for(let i=0;i<3;i++){
        await new Promise(requestAnimationFrame);h.frames(1,0);await v.native.waitForSubmittedWork();
      }
      await new Promise(requestAnimationFrame);
      return {name,omit,direct,quality,camera:v.debugState().camera,size:[h.canvas.width,h.canvas.height],
        warning:v.native.shaftFrame.warningActive,lighting:!!v.contacts?.active,film:!!v.film?.active,
        surfaces:v.contacts?.active?.surfaces.map(t=>[t.width,t.height,t.format])};
    },{name,omit,direct});
    await page.screenshot({path:join(out,name+'.png')});
    if(buffers)info.readback=await page.evaluate(async()=>{
      const h=window.__viewHarness,f=h.view.native;
      const pass=f.stageSource,target=pass?.target??f.world;
      const textures=pass?.attachments??f.surfaceTextures;
      if(!textures?.length)throw Error('No surface textures');
      const read=async texture=>{
        const index=target.textures.indexOf(texture);
        const raw=await f.renderer.readRenderTargetPixelsAsync(target,0,0,target.width,target.height,index);
        return new Float16Array(raw.buffer,raw.byteOffset,raw.byteLength/2);
      };
      const surface=await read(textures[0]);
      let world=0,actor=0,invalid=0;
      const coverage=new Uint16Array(64*36);
      for(let i=0;i<surface.length;i+=4){
        const n=surface[i]**2+surface[i+1]**2+surface[i+2]**2;
        if(!Number.isFinite(n+surface[i+3]))invalid++;
        if(n>.8 && n<1.2){
          if(surface[i+3]<0){
            actor++;
            coverage[Math.floor(i/4/1280/20)*64+Math.floor(i/4%1280/20)]++;
          }else world++;
        }
      }
      const activity=async t=>{
        let moving=0;
        for(const v of await read(t)){
          if(!Number.isFinite(v))invalid++;
          if(Math.abs(v)>.0001)moving++;
        }
        return moving;
      };
      const emissionMetal=await activity(textures[1]),still=await activity(textures[2]);
      h.camera(h.session.player.yaw+.025,.4,8.5,1);
      await f.waitForSubmittedWork();
      const pan=await activity(textures[2]);
      const tiles=[];
      for(const [i,count] of coverage.entries())if(count>320)tiles.push([i%64*20,Math.floor(i/64)*20]);
      return {world,actor,invalid,emissionMetal,still,pan,tiles};
    });
    if(buffers && (!info.readback.world || !info.readback.actor || info.readback.invalid || !info.readback.pan))
      errors.push('Invalid surface readback: '+JSON.stringify(info.readback));
    await writeFile(join(out,name+'.json'),JSON.stringify({info,errors},null,2));
    const {tiles,...counts}=info.readback??{};
    console.log(name,info.size,info.surfaces,counts,errors.slice(0,2));
    if(errors.length)process.exitCode=1;
    await page.close();
  }
}finally{await browser?.close();server.closeAllConnections();server.close();}
