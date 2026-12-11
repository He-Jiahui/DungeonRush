// Exercise actual dungeon entry with the release client. Pass map IDs to select other routes.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { maps } from '../../assets/greywolf/maps.js';
import { checkFallback } from './backend-fallback.mjs';

const root = resolve(process.env.DR_DIST || 'dist');
await stat(resolve(root,'build/main.js'));
const output = resolve(process.env.DR_REPORT || '.cache/webgpu-entries');
await mkdir(output,{recursive:true});
const mime = {'.html':'text/html;charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm'};
const server = createServer(async (req,res)=>{
  const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file = resolve(root,'.'+(path==='/'?'/index.html':path));
  if (!file.startsWith(root+sep)) return res.writeHead(403).end();
  try {
    const info = await stat(file);
    if(!info.isFile())return res.writeHead(404).end();
    res.writeHead(200,{'content-length':info.size,'content-type':mime[extname(file)] || 'application/octet-stream'});
    createReadStream(file).on('error',error=>res.destroy(error)).pipe(res);
  } catch {res.writeHead(404).end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist']});
  const ids=process.argv.slice(2);
  if (ids.includes('--fallback')) await checkFallback(browser, `http://127.0.0.1:${server.address().port}`);
  const cases=ids.length?ids.filter(id=>id!=='--fallback'):maps.map(map=>'gw.'+map.id);
  for(const id of cases) {
    assert.match(id,/^[\w.-]+$/);
    const page=await browser.newPage({viewport:{width:768,height:480}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'||/entry failed|pipeline creation failed/i.test(m.text()))errors.push(m.text());});
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
    await page.addInitScript(quality=>{
      performance.setResourceTimingBufferSize(5000);
      localStorage.setItem('dungeonrush.profile.v1',JSON.stringify({version:2,settings:{quality},lastPartyMode:'solo'}));
      const probe=window.nativeProbe={contexts:[],devices:0,submissions:0,validation:[],checks:[]};
      const requestDevice=GPUAdapter.prototype.requestDevice;
      GPUAdapter.prototype.requestDevice=async function(...args){
        const device=await requestDevice.apply(this,args);
        probe.devices++;
        device.addEventListener('uncapturederror',e=>probe.validation.push(e.error.message));
        return device;
      };
      const context=HTMLCanvasElement.prototype.getContext, submit=GPUQueue.prototype.submit, module=GPUDevice.prototype.createShaderModule;
      HTMLCanvasElement.prototype.getContext=function(name,...args){
        if(name!=='2d')probe.contexts.push(name);
        return context.call(this,name,...args);
      };
      GPUQueue.prototype.submit=function(...args){probe.submissions++;return submit.apply(this,args);};
      GPUDevice.prototype.createShaderModule=function(...args){
        const shader=module.apply(this,args);
        probe.checks.push(shader.getCompilationInfo().then(info=>{
          for(const message of info.messages)if(message.type==='error')probe.validation.push(message.message);
        }));
        return shader;
      };
    },process.env.DR_QUALITY || 'low');
    const query=new URLSearchParams({autostart:'mage',mode:'solo',dungeon:id,seed:'241'});
    await page.goto(`http://127.0.0.1:${server.address().port}/?${query}`,{waitUntil:'domcontentloaded'});
    await page.locator('.dr-enter').first().click({timeout:180000});
    await page.waitForFunction(()=>window.__omGame.getStats().tick>5 && window.__omGame.getStats().drawCalls>0);
    if(id==='scene.lanterntown'){
      await page.waitForFunction(()=>window.__omGame.getStats().triangles>100000);
      await page.evaluate(()=>window.__omGame.sendAction('hub'));
      await page.waitForFunction(()=>window.__omGame.getState().phase==='hub');
      const since=await page.evaluate(()=>performance.now());
      assert.equal(await page.evaluate(id=>window.__omGame.sendAction('startRun',{dungeonId:id,classKey:'mage',partyMode:'solo',seed:241}),id),true);
      await page.waitForFunction(since=>performance.getEntriesByType('resource').some(e=>e.name.includes('/_next/base.') && e.startTime>=since) &&
        window.__omGame.getStats().triangles>100000 && window.__omGame.getState().run?.objective,since,{timeout:90000});
    }
    const court=['scene.bending-yard','scene.rune-court'].includes(id);
    if(court||['scene.golden-line','scene.unsung-vale','scene.ritual-circle','scene.stonehenge-solstice','scene.night-watch'].includes(id)){
      await page.evaluate(()=>window.__omGame.sendAction('hub'));
      await page.waitForFunction(()=>window.__omGame.getState().phase==='hub');
      assert.ok(await page.evaluate(id=>window.__omGame.sendAction('hubSelect',{dungeonId:id,classKey:'mage',partyMode:'solo'}),id));
      await page.locator('.dr-start').click();
      await page.locator('.dr-enter').first().click({timeout:180000});
      await page.waitForFunction(court=>window.__omGame.getStats().triangles>(court?0:100000) && window.__omGame.getState().run?.objective,court);
    }
    const report=await page.evaluate(async()=>{
      const {checks,...probe}=window.nativeProbe;
      await Promise.all(checks);
      const {run}=window.__omGame.getState();
      return {...probe,stats:window.__omGame.getStats(),dungeon:run.dungeon,objective:run.objective};
    });
    await page.screenshot({path:resolve(output,id+'.png')});
    await writeFile(resolve(output,id+'.json'),JSON.stringify({...report,errors},null,2));
    await page.close();
    assert.equal(report.dungeon,id);
    assert.deepEqual(report.contexts,['webgpu']);
    assert.equal(report.devices,1);
    if(id==='scene.lanterntown')assert.ok(report.stats.triangles>100000,'Authored town geometry missing from the native frame');
    if(id==='scene.golden-line')assert.ok(report.stats.triangles>100000,'Authored railway geometry missing from the native frame');
    if(id==='scene.unsung-vale')assert.ok(report.stats.triangles>100000,'Authored Vale geometry missing from the native frame');
    if(id==='scene.ritual-circle')assert.ok(report.stats.triangles>100000,'Authored ritual arena missing from the native frame');
    if(id==='scene.stonehenge-solstice')assert.ok(report.stats.triangles>300000,'Solstice terrain and grass missing from the native frame');
    if(id==='scene.night-watch')assert.ok(report.stats.triangles>100000,'Night Watch terrain missing from the native frame');
    assert.ok(report.submissions && report.stats.triangles>0 && report.objective);
    assert.deepEqual([...report.validation,...errors],[]);
    console.log(`${id}: ${report.stats.triangles} triangles, ${report.objective}`);
  }
} finally {await browser?.close();server.closeAllConnections();server.close();}
