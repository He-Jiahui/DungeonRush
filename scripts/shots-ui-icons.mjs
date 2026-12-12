// Visual QA only: private browser contexts with deterministic loot/status fixtures. Never save a test profile to disk.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { skillsPane } from './sortie-controls.mjs';

const shots = process.argv[2];
if (!shots) throw Error('Usage: node scripts/shots-ui-icons.mjs <screenshot directory> (after build:pages)');
await mkdir(shots, {recursive:true});
// Only this in-memory bundle exposes the fixture handle; it is never written to dist or shipped.
const entry = (await readFile('src/main.ts','utf8')).replace('app.boot();', 'window.captureApp = app; app.boot();');
const fixture = await build({stdin:{contents:entry, resolveDir:process.cwd()+'/src', loader:'ts'}, bundle:true,
  format:'esm', target:'es2022', define:{DUNGEONRUSH_PAGES:'true'}, write:false});
const server = spawn(process.execPath, ['scripts/serve.mjs', process.env.DR_DIST || 'dist'], {env:{...process.env, PORT:'0', BASE:'/DungeonRush/'},stdio:['ignore','pipe','inherit']});
let browser;
try {
  const [line] = await once(createInterface({input:server.stdout}),'line');
  const url = line.match(/http:\/\/localhost:\d+\/DungeonRush\//)[0];
  browser = await chromium.launch({channel:'chrome', args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  for (const [width,height] of [[1280,800],[390,844]]) {
    const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor:1});
    const issues = [];
    page.on('pageerror', e => issues.push(e.message));
    await page.route('**/build/main.js', route => route.fulfill({contentType:'text/javascript',body:fixture.outputFiles[0].text}));
    const quality = width === 1280 ? 'high' : 'low';
    await page.addInitScript(quality => {
      const items=['wpn.wardmaul','arm.sunwovenrobe','chm.keen','rlc.chalice'];
      const inventory=items.map((baseId,i)=>({uid:`icon-fixture-${i}`,baseId,ilvl:18+i,rarity:['common','rare','epic','mythic'][i]}));
      localStorage.setItem('dungeonrush.profile.v1',JSON.stringify({version:1,inventory,shards:82,roles:{mage:{level:8}},lastClass:'mage',
        settings:{quality,deviceQuality:false}}));
    },quality);
    const originals = [];
    page.on('request', request => { if (/\/hd\/ui-(skills|status)\//.test(request.url())) originals.push(request.url()); });
    await page.goto(url);
    await page.waitForFunction(()=>window.__omGame?.getState().phase==='hub');
    const hub = tab => page.evaluate(tab=>window.__omGame.sendAction('hubSelect',{tab,classKey:'mage',spec:1}),tab);
    const shot = async (name,selector) => {
      const target=page.locator(selector).first(); await target.waitFor({state:'visible'});
      await target.evaluate(el => el.scrollIntoView({block:'center',inline:'nearest'}));
      await page.waitForFunction(()=>[...document.querySelectorAll('.dr-art')].filter(el=>el.offsetWidth>0 && el.dataset.icon!=='skill.').every(el=>el.style.backgroundImage));
      await page.screenshot({path:`${shots}/${width}-${name}.png`});
    };
    await hub('skills');await skillsPane(page,'class');await shot('class-picker','.dr-role-card');
    await skillsPane(page,'book');await shot('spec-picker','.dr-spec-strip');
    await skillsPane(page,'preset');
    await shot('preset','.dr-preset .dr-skill-preview');
    await skillsPane(page,'book');
    await shot('kit','.dr-kit-row');
    await page.locator('.dr-pool summary').first().click();await shot('spec-pool','.dr-pool[open] .dr-tip-body');
    await hub('talents');await shot('talents','.dr-talent');
    await hub('gear');assert.equal(await page.locator('.dr-inv-grid .dr-item[data-uid^="icon-fixture-"]').count(),4);await shot('gear','.dr-inv-grid');
    assert.deepEqual(originals, []);
    await page.evaluate(()=>window.__omGame.sendAction('startRun',{classKey:'mage',spec:1,partyMode:'solo',seed:248}));
    await page.locator('.dr-enter').click();
    await page.evaluate(()=>{
      const s=window.captureApp.session;
      for (const id of ['st.ignited','st.bared','st.src.courtyard.pace']) s.world.applyStatus(s.player,id,{duration:24,stacks:2});
    });
    const edition = quality === 'high' ? 'original' : 'base';
    await page.locator(`.dr-hud .dr-slot .dr-art[data-edition="${edition}"]`).first().waitFor();
    await page.locator(`.dr-player-st [data-icon="status.st.ignited"][data-edition="${edition}"]`).waitFor();
    await page.locator('.dr-player-st [data-icon="status.st.src.courtyard.pace"][data-loaded]').waitFor();
    assert.equal(originals.length, quality === 'high' ? 5 : 0);
    await shot('hud','.dr-slot-basic');
    await page.evaluate(()=>{
      const app=window.captureApp;
      app.input.release();
      app.ui.onRunEnd({dungeonId:app.listDungeons()[0].id,depth:1,affixes:[],partyMode:'solo',role:'dps',classKey:'mage',success:true,timed:true,upgrade:1,elapsed:201,finalTime:201,timeLimit:300,deaths:0,deathLimit:3,forcesPct:1,score:100,members:[{id:1,role:'dps',classKey:'mage',name:'Mage',isPlayer:true,damageDone:7200,healingDone:0,damageTaken:640,deaths:0,interrupts:2,combos:3}]},
        {xpGained:180,levelsGained:0,shards:16,items:app.profile.inventory,sealDepth:2,sealDelta:1,newBest:true});
    });
    await shot('results-loot','.dr-loot-card');assert.deepEqual(issues,[]);await page.close();
  }
  for (const offline of [false,true]) {
    const page=await browser.newPage();
    await page.route('**/atlas_skills.webp',r=>r.abort());
    if (offline) await page.route('**/hd/ui-skills/**',r=>r.abort());
    await page.goto(url);await page.locator('[data-k="tab-skills"]').click();
    if (offline) await page.waitForFunction(()=>[...document.querySelectorAll('.dr-kit-icon .dr-art')].some(el=>el.textContent.trim()));
    else await page.locator('.dr-kit-icon [data-edition="original"]').first().waitFor();
    assert.ok(await page.locator('.dr-role-card img').first().evaluate(el=>el.complete && el.naturalWidth>0));
    await page.close();
  }
  console.log('Desktop and narrow icons, HD request budgets, original recovery and offline glyphs verified.');
} finally {await browser?.close();server.kill();}
