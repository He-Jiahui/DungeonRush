// Exercise actual dungeon entry with the release client. Pass map IDs to select other routes.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { maps } from '../../assets/greywolf/maps.js';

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
  const cases=ids.length?ids:maps.map(map=>'gw.'+map.id);
  for(const id of cases) {
    assert.match(id,/^[\w.-]+$/);
    const page=await browser.newPage({viewport:{width:768,height:480}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'||/entry failed|pipeline creation failed/i.test(m.text()))errors.push(m.text());});
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
    await page.addInitScript(()=>{
      localStorage.setItem('dungeonrush.profile.v1',JSON.stringify({version:2,settings:{quality:'low'},lastPartyMode:'solo'}));
      const probe=window.nativeProbe={contexts:[],submissions:0,validation:[],checks:[]};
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
    });
    const query=new URLSearchParams({backend:'webgpu',autostart:'mage',mode:'solo',dungeon:id,seed:'241'});
    await page.goto(`http://127.0.0.1:${server.address().port}/?${query}`,{waitUntil:'domcontentloaded'});
    await page.locator('.dr-enter').first().click({timeout:180000});
    await page.waitForFunction(()=>window.__omGame.getStats().tick>5 && window.__omGame.getStats().drawCalls>0);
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
    assert.ok(report.submissions && report.stats.triangles>0 && report.objective);
    assert.deepEqual([...report.validation,...errors],[]);
    console.log(`${id}: ${report.stats.triangles} triangles, ${report.objective}`);
  }
} finally {await browser?.close();server.closeAllConnections();server.close();}
