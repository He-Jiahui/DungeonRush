import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
import { resolve,sep } from 'node:path';
import { serveViewArt } from '../view-art-files.mjs';
const root=resolve('public'),out=resolve('playtest-out/actor-replacement');await mkdir(out,{recursive:true});
const bundles={};
for (const mode of ['before','after']) {
  bundles[mode]=(await build({entryPoints:['src/view/dev/harness.ts'],bundle:true,write:false,format:'esm',define:{DUNGEONRUSH_REFERENCE_GALLERY:String(mode==='before')}})).outputFiles[0].contents;
}
const server=createServer(async(req,res)=>{if(serveViewArt(req,res))return;const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/favicon.ico')return res.writeHead(204).end();
 if(path==='/')return res.end(`<body style="margin:0"><link rel="icon" href="data:,"><script type="module" src="/game-${req.url.includes('before')?'before':'after'}.js"></script></body>`);
 if(path.startsWith('/game-'))return res.writeHead(200,{'Content-Type':'text/javascript'}).end(bundles[path.slice(6,-3)]);
 const f=resolve(root,'.'+path);if(!f.startsWith(root+sep))return res.writeHead(403).end();try{res.end(await readFile(f));}catch{console.log('missing',path);res.writeHead(404).end();}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const results=[];
try{
for(const mode of ['after','before']) for(const quality of ['high','low']) {
 const page=await browser.newPage({viewport:{width:900,height:540}});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.location().url+' '+m.text().slice(0,400));});
 try{
 await page.goto(`http://127.0.0.1:${server.address().port}/?${mode}`);await page.waitForFunction(()=>window.__viewHarness);
 const stats=await page.evaluate(async(quality)=>{
  const h=window.__viewHarness; const ids=h.gallery({classes:['tank','hawkreeve','mage'],enemies:['boss.cinderhorn','boss.unbridled','mob.crag.vermin.rafterbat'],dungeonId:'dg.steppe',depth:1,seed:101,enemyDist:5.5,quality});
  const s=h.session,w=s.world,p=s.player;for(const u of w.hostiles())if(!Object.values(ids).includes(u.id))w.despawn(u.id);
  await h.sceneryReady();h.camera(p.yaw,.30,5.2,4);h.frozen=true;h.frames(2);
  const gl=h.canvas.getContext('webgl2');
  const extra=['mob.steppe.herd.jackal','mob.crag.vermin.rafterbat','mob.steppe.cindershod.bowrider','mob.tide.leech'];
  for(let i=0;i<16;i++){const a=i*Math.PI/8;const at=w.nearestWalkable({x:p.pos.x+5*Math.sin(a),z:p.pos.z+5*Math.cos(a)},.7);const e=w.spawnEnemy(extra[i%4],at); e.brain=null;}
  h.frames(3);gl.finish();const costs=[];for(let i=0;i<12;i++){const start=performance.now();h.frames(1);gl.finish();costs.push(performance.now()-start);}costs.sort((a,b)=>a-b);
  return {ids,stagedUnits:22,msMedian:costs[6],msP90:costs[10],...h.renderInfo(),resources:performance.getEntriesByType('resource').map(x=>({file:x.name.split('/').pop(),bytes:x.encodedBodySize})).filter(x=>x.file?.startsWith('game-')||x.file==='character-paint.webp')};
 },quality);
 await page.screenshot({path:`${out}/${mode}-${quality}.png`});
 if(mode==='after'&&quality==='high') {
  for(const [slug,enemy] of [['charge','boss.cinderhorn'],['rider','boss.unbridled'],['serpent','boss.ysolde']]) {
   const proof=await page.evaluate(async({enemy})=>{
    const h=window.__viewHarness,ids=h.gallery({classes:['tank'],enemies:[enemy],enemyDist:4.3,dungeonId:'dg.steppe',quality:'high'});
    const s=h.session,p=s.player,e=s.world.getEntity(ids[enemy]);await h.sceneryReady();h.camera(p.yaw,.26,4,3);
    const ability=e.abilities[0].def.id;const fired=h.fire(e.id,ability,{targetId:p.id,seconds:.38});h.frames(2);
    return {enemy,ability,fired,action:e.action?.abilityId??null};
   },{enemy});
   await page.screenshot({path:`${out}/${slug}.png`});(stats.actions??=[]).push(proof);
  }
 }
 results.push({mode,quality,stats,errors});console.log(mode,quality,stats.msMedian,stats.calls,JSON.stringify(stats.actions??[]),errors.join(' '));
 if(errors.length)throw Error(errors.join('\n'));
 }finally{await page.close();await writeFile(`${out}/combat.json`,JSON.stringify(results,null,2));}
}
}finally{await browser.close();server.close();}
