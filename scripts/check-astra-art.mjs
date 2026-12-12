// Exercise the shipped Pages entry below its repository prefix (not a gallery or a mocked DOM).
import assert from 'node:assert/strict';
import { sortiePane } from './sortie-controls.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';
import { astraFiles } from './astra-files.mjs';

const out = process.env.DR_ART_PROOF;
if (out) await mkdir(out, { recursive: true });
const base = '/DungeonRush/';
const server = spawn(process.execPath, ['scripts/serve.mjs', process.env.DR_DIST || 'dist'], {
  env: {...process.env, BASE: base, PORT: '0'}, stdio: ['ignore','pipe','inherit'],
});
let browser;
try {
  const [line] = await once(createInterface({input: server.stdout}), 'line', {signal: AbortSignal.timeout(20000)});
  const url = line.match(/http:\/\/localhost:\d+\/DungeonRush\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const page = await browser.newPage({viewport:{width:1440,height:900},locale:'en-US'});
  const media = new Set(astraFiles.map(f => new URL(f,url).href)), seen = new Set(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); if (media.has(r.url())) seen.add(r.url()); });
  page.on('requestfailed', r => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(`${r.failure()?.errorText} ${r.url()}`); });
  await page.addInitScript(() => localStorage.setItem('dungeonrush.profile.v1',JSON.stringify({version:1, settings:{folioEntries:'all'}})));
  await page.goto(url);
  await page.waitForFunction(() => window.__omGame?.getState().phase === 'hub');
  const select = arg => page.evaluate(a => window.__omGame.sendAction('hubSelect',a),arg);
  const image = async key => {
    const node = page.locator(`[data-astra="${key}"]:visible`).first();
    await node.waitFor(); await node.scrollIntoViewIfNeeded();
    const [w,h,src] = await node.evaluate(async img => { await img.decode(); return [img.naturalWidth,img.naturalHeight,img.currentSrc]; });
    assert.ok(w > 0 && h > 0 && media.has(src), key); return node;
  };
  const shot = async name => {
    if (out) { await page.evaluate(() => document.fonts.ready); await page.screenshot({path:resolve(out,name+'.png'), animations:'disabled'}); }
  };
  await select({classKey:'tank',spec:0,tab:'play'});
  await image('hero.tank.0'); await image('route.dg.emberfall'); await shot('after-sortie');
  await page.locator('[data-k=class-ashbinder]').click();
  await page.locator('[data-k=sortie-spec] [data-value="2"]').click(); await image('hero.ashbinder.2');
  await select({tab:'skills',classKey:'ashbinder',spec:2});
  await image('signature.ash.kb.ult'); await shot('after-class-signature');
  await select({tab:'folio'});
  await page.locator('[data-k=folio-bosses] [data-value="boss.vharn"]').click();
  await image('foe.boss.vharn'); await shot('after-folio-vharn');
  assert.equal(await page.locator('[data-k=folio-bosses] :focus').getAttribute('data-value'),'boss.vharn','Folio keeps keyboard focus on the selected boss after repaint');
  await page.setViewportSize({width:390,height:844});
  const painted = await (await image('foe.boss.vharn')).evaluate(img=>{
    const box=img.getBoundingClientRect(), scale=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight);
    return {width:img.naturalWidth*scale,height:img.naturalHeight*scale};
  });
  assert.ok(painted.width>=108 && painted.height>=162,'phone boss painting must retain its readable area: '+JSON.stringify(painted));
  await shot('after-narrow-folio');
  await page.setViewportSize({width:1440,height:900});
  await page.locator('[data-k=folio-place] [data-value="dg.reliquary"]').click();
  await page.locator('.dr-folio-columns [data-value="mob.tide.leech"]').click();
  await image('foe.mob.tide.leech'); await shot('after-folio-leech');
  await page.locator('.dr-folio-columns [data-value="mob.tide.husk"]').click();
  assert.equal(await page.locator('.dr-folio-portrait').count(),0,'no guessed art for a Drowned Husk');
  await select({tab:'play',classKey:'tank',spec:0,dungeonId:'dg.emberfall',partyMode:'party'});
  await page.locator('[data-k=start]').click(); await image('loading.dg.emberfall'); await shot('after-intro');
  await page.locator('.dr-enter').click();
  await page.waitForFunction(() => [...document.querySelectorAll('.dr-pf img')].filter(img=>img.complete && img.naturalWidth>0).length===5);
  assert.equal(await page.locator('.dr-pf img[data-astra^="face."]').count(),5);
  await shot('after-party-hud');
  const narrow = await browser.newPage({viewport:{width:390,height:844}, locale:'zh-CN'});
  await narrow.goto(url); await narrow.waitForFunction(() => window.__omGame?.getState().phase==='hub');
  assert.ok(await narrow.locator('.dr-hero-portrait').evaluate(async el=>{await el.decode();const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight;}),'first narrow visit must show the selected hero without scrolling');
  if(out) await narrow.screenshot({path:resolve(out,'after-narrow-first-visit.png')});
  await sortiePane(narrow, 'class');
  await narrow.locator('[data-k=class-priest]').click();
  await narrow.locator('.dr-hero-portrait').scrollIntoViewIfNeeded(); await narrow.locator('.dr-hero-portrait').evaluate(i=>i.decode());
  assert.equal(await narrow.locator('.dr-hub').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true,'narrow hub overflows');
  if(out) await narrow.screenshot({path:resolve(out,'after-narrow-portrait.png')});
  await narrow.evaluate(()=>window.__omGame.sendAction('hubSelect',{tab:'folio'}));
  await narrow.locator('[data-k=folio-bosses] [data-value="boss.vharn"]').click();
  assert.equal(await narrow.locator('.dr-folio-portrait').count(),0,'undiscovered portraits stay hidden');
  await narrow.close();
  for (const [width,height] of [[320,568],[844,390]]) {
    const compact = await browser.newPage({viewport:{width,height},locale:'en-US'});
    await compact.goto(url); await compact.waitForFunction(()=>window.__omGame?.getState().phase==='hub');
    assert.ok(await compact.locator('.dr-hero-portrait').evaluate(i=>i.getBoundingClientRect().bottom<=innerHeight),'initial hero '+width);
    await compact.evaluate(()=>window.__omGame.sendAction('startRun',{classKey:'mage',partyMode:'party',dungeonId:'dg.steppe',depth:6,seed:7}));
    await compact.locator('.dr-loading-vignette').evaluate(i=>i.decode());
    assert.equal(await compact.locator('.dr-intro-card .dr-affix').count(),2);
    const enter = compact.locator('.dr-enter');
    assert.ok(await enter.evaluate(e=>{const r=e.getBoundingClientRect();return e===document.activeElement && r.top>=0 && r.bottom<=innerHeight && e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'focused entry button must be visible and hit-testable at '+width+'x'+height);
    if(out) await compact.screenshot({path:resolve(out,`after-intro-${width}x${height}.png`)});
    await compact.close();
  }
  assert.deepEqual(errors,[]);
  const receipt={mount:base,build:await (await fetch(new URL('build-info.json',url))).json(),phoneBossPaintedPixels:painted,visibleEditions:[...seen].map(u=>u.slice(url.length)).sort(),errors};
  if(out) await writeFile(resolve(out,'browser-art.json'),JSON.stringify(receipt,null,2)+'\n');
  console.log(`PASS: Sortie, spec switch, ultimate, boss and enemy leaves, discovery gating, entry, five portraits and narrow layout (${seen.size} art responses).`);
} finally { try {await browser?.close();} finally {server.kill();} }
