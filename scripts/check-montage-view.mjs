// Offline visual audit. Run from the repo root with Chrome installed.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { serveViewArt } from './view-art-files.mjs';

const out = '.cache/montage/contact', root = resolve('public');
await mkdir(out, {recursive:true});
const entry = `import {harnessReady} from './src/view/dev/harness';
  import {getAbility} from './src/core/registry';
  window.probe = { h: await harnessReady, getAbility };`;
const bundle = (await build({stdin:{contents:entry,resolveDir:process.cwd()}, bundle:true,
  format:'esm', write:false, logLevel:'silent'})).outputFiles[0].contents;
const server = createServer(async (req,res) => {
  if (serveViewArt(req,res)) return;
  const path = new URL(req.url,'http://localhost').pathname;
  if (path === '/') return res.end('<!doctype html><link rel="icon" href="data:,"><script type="module" src="/probe.js"></script>');
  if (path === '/probe.js') return res.writeHead(200,{'Content-Type':'text/javascript'}).end(bundle);
  const file = resolve(root,'.'+decodeURIComponent(path));
  if (!file.startsWith(root+sep)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200,{'Content-Type':extname(path)==='.mjs'?'text/javascript':'application/octet-stream'}).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let browser;
try {
  browser = await chromium.launch({channel:process.env.DR_BROWSER || 'chrome',
    args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-background-networking']});
  for (const [width,height] of [[960,540],[430,800]]) {
    const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
    const origin=`http://127.0.0.1:${server.address().port}`;
    await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    await page.goto(origin+'/?backend=webgl2',{timeout:180000});
    await page.waitForFunction(()=>!!window.probe,null,{timeout:120000});
    for (const id of ['tank.bash1','mage.bolt1','mage.hf.ult','mage.eq.ult']) {
      const { frames, damage, launch, range, delta } = await page.evaluate(async id=>{
        const {h,getAbility}=window.probe;
        const key=id.split('.')[0], enemy='mob.ember.crusher';
        const ids=h.gallery({dungeonId:'dg.emberfall',seed:242,classes:[key],enemies:[enemy],
          enemyDist:key==='tank'?2.25:6,quality:innerWidth<600?'low':'high'});
        const {world,player}=h.session, target=world.getEntity(ids[enemy]);
        await Promise.all([h.sceneryReady(),h.view.entryReady?.()]);
        target.stats.maxHp=target.hp=100000;
        if (!player.abilities.some(a=>a.def.id===id)) player.abilities.push({def:getAbility(id),cooldownLeft:0,charges:1,lockout:0});
        player.resource=player.stats.maxResource=1000;
        h.camera(player.yaw+.37,.32,innerWidth<600?9:6,12);
        const buffer=document.createElement('canvas');
        buffer.width=innerWidth;buffer.height=innerHeight;
        const ctx=buffer.getContext('2d',{willReadFrequently:true});
        const frames=[];
        let damage=0,launch=0,prior,range=0,delta=0;
        h.frozen=false;
        for(let f=1;f<=180 && (!damage || f<=damage+5);f++) {
          if(f===2) {
            player.intent.aimYaw=player.yaw;player.intent.targetId=target.id;
            player.intent.aimPoint={...target.pos};player.intent.use=[id];
          }
          h.frames(1);
          for(const e of h.lastEvents) if(e.abilityId===id) {
            if(e.type==='abilityRelease') launch=f;
            if(e.type==='damage' && e.amount>0 && e.targetId===target.id && !damage) damage=f;
          }
          ctx.drawImage(h.canvas,0,0,buffer.width,buffer.height);
          if(!damage)frames.length=0;
          frames.push(buffer.toDataURL('image/jpeg',.92).split(',')[1]);
          if(damage){
            const data=ctx.getImageData(0,0,buffer.width,buffer.height).data;
            let lo=255,hi=0;
            for(let i=0;i<data.length;i+=64){lo=Math.min(lo,data[i]);hi=Math.max(hi,data[i]);if(prior)delta+=Math.abs(prior[i]-data[i]);}
            range=range?Math.min(range,hi-lo):hi-lo;
            prior=data;
          }
        }
        return { frames,damage,launch,range,delta };
      },id);
      console.log({width,id,launch,damage,range,delta});
      assert.ok(damage && range>50 && delta>1000,'missing damage, blank canvas or static frames: '+id);
      assert.equal(frames.length,7);
      await Promise.all(frames.map((data,i)=>writeFile(`${out}/${width}-${id}-D${i-1}.jpg`,Buffer.from(data,'base64'))));
    }
    await page.screenshot({path:`${out}/${width}-viewport.png`});
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally {
  await browser?.close();
  server.close();
}
