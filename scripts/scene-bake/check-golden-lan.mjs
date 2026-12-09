// Start the extracted LAN release, enter through the lobby and verify the native scene under its real CSP.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';

const { version }=JSON.parse(await readFile('package.json','utf8'));
const name=`dungeonrush-lan-${version}`;
const extracted=await mkdtemp(join(tmpdir(),'golden-lan-'));
const out='playtest-out/golden-line';
await mkdir(out,{recursive:true});
const zip=resolve(process.argv[2]??`dist-lan/${name}.zip`);
execFileSync(process.platform==='win32'?'tar.exe':'unzip',process.platform==='win32'?['-xf',zip,'-C',extracted]:['-q',zip,'-d',extracted]);
await readFile(join(extracted,name,'client/hd/golden-line/player.mjs'));
const host=spawn(process.execPath,['server.mjs','--port','0','--host','127.0.0.1','--code','K7QP2M'],{cwd:join(extracted,name),stdio:['ignore','pipe','inherit']});
let browser;
try {
  const lines=createInterface({input:host.stdout});
  let origin;
  for await(const line of lines) {
    const match=line.match(/http:\/\/localhost:(\d+)/);
    if(match){origin=`http://127.0.0.1:${match[1]}`;break;}
  }
  assert.ok(origin);
  const csp=(await fetch(origin)).headers.get('Content-Security-Policy');
  assert.match(csp,/script-src 'self';/);
  assert.match(csp,/frame-ancestors 'none'/);
  browser=await chromium.launch({channel:'msedge',args:['--enable-gpu','--use-angle=d3d11','--enable-unsafe-webgpu','--ignore-gpu-blocklist']});
  const page=await browser.newPage({locale:'en-US',viewport:{width:960,height:540}});
  page.setDefaultTimeout(90000);
  const errors=[], workers=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('worker',w=>workers.push(w.url()));
  await page.addInitScript(()=>{
    window.violations=[];
    addEventListener('securitypolicyviolation',e=>window.violations.push([e.violatedDirective,e.blockedURI]));
  });
  await page.goto(origin+'/#join=K7QP2M');
  await page.getByLabel('Player name').fill('Golden test');
  await page.getByRole('button',{name:'Join lobby',exact:true}).click();
  await page.getByRole('button',{name:'Sit in Tank',exact:true}).click();
  const dungeon=page.locator('[data-k=lan-dungeon]');
  await dungeon.waitFor({timeout:30000});
  const maps=await dungeon.locator('[data-value]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-value')));
  assert.ok(maps.includes('scene.golden-line'), `Golden Line missing in lobby: ${maps.join(', ')}`);
  await dungeon.locator('[data-value="scene.golden-line"]').click();
  await page.getByRole('button',{name:'Ready',exact:true}).click();
  await page.getByRole('button',{name:'Start run',exact:true}).click();
  await page.waitForFunction(()=>['webgpu','fallback'].includes(document.querySelector('[data-golden-line]')?.dataset.status),null,{timeout:180000});
  const layer=page.locator('[data-golden-line]');
  assert.equal(await layer.getAttribute('data-status'),'webgpu',await layer.getAttribute('title'));
  assert.equal(await layer.locator('canvas').count(),1);
  const at=await page.evaluate(()=>window.__omGame.getState().run.dungeon);
  assert.equal(at,'scene.golden-line');
  assert.ok(workers.includes(`${origin}/hd/golden-line/terrain-worker.js`),'terrain worker loaded from the release');
  assert.ok(workers.every(u=>new URL(u).origin===origin),'all active workers are local');
  await page.screenshot({path:out+'/lan-csp.png'});
  const violations=await page.evaluate(()=>window.violations);
  assert.deepEqual(violations,[]);assert.deepEqual(errors,[]);
  await writeFile(out+'/lan-csp.json',JSON.stringify({at,workers,csp,violations,errors},null,2));
  console.log('PASS extracted LAN ZIP: real lobby → Golden Line WebGPU, same-origin terrain workers, zero CSP violations');
} finally {
  await browser?.close();
  if(host.exitCode===null){const stopped=once(host,'exit');host.kill();await stopped;}
}
