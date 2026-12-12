import assert from 'node:assert/strict';
import { sortiePane } from './sortie-controls.mjs';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';
import { greyWolfDungeons } from '../src/run/dungeons/greywolf.ts';

const lan=process.argv.includes('--lan');
const output='playtest-out/source-scenes/'+(lan?'lan-selection':'selection');
await mkdir(output,{recursive:true});
const [build='dist',...requested]=process.argv.slice(2).filter(v=>v!=='--lan');
const args=lan?[build+'/server.mjs','--host','127.0.0.1','--port','0','--code','K7QP2M']:['scripts/serve.mjs',build];
const server=spawn(process.execPath,args,{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
let browser;
try{
  let url;
  for await(const line of createInterface({input:server.stdout})){
    const port=/localhost:(\d+)/.exec(line)?.[1];if(port){url=`http://127.0.0.1:${port}/`;break;}
  }
  assert.ok(url,'server exited before printing its URL');
  browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']});
  let failed=0;
  for(const bp of greyWolfDungeons){
    const id=bp.info.id;
    if(requested.length&&!requested.includes(id))continue;
    const context=await browser.newContext({viewport:{width:840,height:640},locale:'en-US'}),page=await context.newPage();
    const errors=[],responses=[],requests=new Set();
    page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500));});
    page.on('response',r=>{const path=new URL(r.url()).pathname;if(path.startsWith('/scenes/'))requests.add(path);if(r.status()>=400)responses.push([r.status(),path]);});
    page.setDefaultTimeout(180000);
    try{
      await page.addInitScript(()=>localStorage.setItem('dungeonrush.profile.v1',JSON.stringify({version:1,settings:{quality:'low',language:'en'}})));
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.locator(`[data-k="dg-${id}"]`).click();
      await sortiePane(page, 'party');
      await page.locator('[data-k="mode-solo"]').click();
      await page.locator('[data-k="start"]').click();
      await page.locator('.dr-enter').click();
      await page.waitForFunction(id=>window.__omGame?.getState().run?.dungeon===id&&!!document.querySelector('.dr-run'),id);
      if(['scene.night-watch','scene.bending-yard','scene.rune-court','scene.ritual-circle'].includes(id))
        await page.locator(`iframe[data-dungeon-stage="${id.slice(6)}"][data-rendered="true"]`).waitFor();
      await page.waitForLoadState('networkidle');
      const initial=await page.evaluate(()=>window.__omGame.getState());
      await page.waitForFunction(elapsed=>(window.__omGame.getState().run?.worldTime??window.__omGame.getState().run?.elapsed??0)>elapsed+.5,initial.run?.worldTime??initial.run?.elapsed??0,{timeout:15000}).catch(()=>{});
      await page.screenshot({path:`${output}/${id}.png`,timeout:120000});
      const state=await page.evaluate(()=>window.__omGame.getState());
      assert.equal(state.run.party.length,1);assert.equal(state.run.dungeon,id);assert.deepEqual(responses,[]);assert.deepEqual(errors,[]);
      console.log(id,'passed',requests.size,'scene resources');
    }catch(e){failed++;errors.push(String(e.message).slice(0,1000));console.log(id,'failed',errors);}
    finally{await writeFile(`${output}/${id}.json`,JSON.stringify({id,errors,responses,requests:[...requests]},null,2));await context.close();}
  }
  assert.equal(failed,0,'See individual selection results');
}finally{await browser?.close();server.kill();}
