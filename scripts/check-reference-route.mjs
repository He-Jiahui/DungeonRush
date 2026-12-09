// Exercise the release through the same Sortie controls used by players, mounted below a path.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';

const out = 'playtest-out/reference-integration';
const server = spawn(process.execPath, ['scripts/serve.mjs', process.env.DR_DIST || 'dist'], {
  env: { ...process.env, BASE: '/DungeonRush/', PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'],
});
const measurements = [];
let browser;
try {
  await mkdir(out, { recursive: true });
  const [line] = await once(createInterface({ input: server.stdout }), 'line', {signal: AbortSignal.timeout(15000)});
  const url = line.match(/http:\/\/localhost:\d+\/DungeonRush\//)[0];
  browser = await chromium.launch({ channel: process.env.DR_BROWSER || 'chrome', args: [
    '--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
    ...(process.platform === 'win32' ? ['--use-angle=d3d11','--enable-gpu'] : []),
  ] });
  for (const [quality, mode, corrupt] of [['high','solo',false], ['high','party',true], ['low','party',false]]) {
    const context = await browser.newContext({ viewport: quality === 'low' ? {width:440,height:800} : {width:960,height:600} });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(90000);
      const requests = [], errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
      page.on('request', req => { if (/\/hd\/(?:steppe|crags|tallowgate)\//.test(req.url())) requests.push(req.url()); });
      await page.addInitScript(({quality,mode}) => localStorage.setItem('dungeonrush.profile.v1',
        JSON.stringify({version:1,lastDungeon:'dg.steppe',lastClass:'mage',lastPartyMode:mode,settings:{quality}})), {quality, mode});
      if (corrupt) await page.route('**/hd/steppe/monument.gz?*', route =>
        route.fulfill({status:200,body:Buffer.from('damaged optional download')}));
      await page.goto(url);
      await page.waitForFunction(() => window.__omGame?.getState().phase === 'hub');
      assert.deepEqual(requests, [], 'hub is independent of HD packs');
      const enter = async () => {
        await page.locator('[data-k=start]').click();
        await page.waitForFunction(() => window.__omGame?.getState().run?.dungeon === 'dg.steppe', null, {timeout:90000});
        await page.locator('.dr-enter').first().click({timeout:60000});
        const before = await page.evaluate(() => window.__omGame.getState().players['player-1']);
        await page.keyboard.down('w');
        try {
          await page.waitForFunction(p => {
            const who = window.__omGame.getState().players['player-1'];
            return Math.hypot(who.x-p.x, who.z-p.z)>1;
          }, before, {timeout:30000});
        } finally { await page.keyboard.up('w'); }
      };
      await enter();
      if (quality === 'high') await page.waitForFunction(() =>
        performance.getEntriesByType('resource').some(r => r.name.includes('/hd/steppe/monument.gz?')), null, {timeout:45000});
      const state = await page.evaluate(() => window.__omGame.getState());
      assert.equal(state.run.party.length, mode === 'solo' ? 1 : 5);
      assert.equal(state.run.depth, 1);
      await page.screenshot({path:`${out}/${quality}-${mode}${corrupt ? '-fallback':''}.png`});
      const sceneRequests = () => requests.filter(x=>x.includes('/hd/steppe/')).length;
      const first = sceneRequests();
      if (quality === 'low') assert.equal(first, 0, 'low quality does not download HD scenery');
      assert.ok(requests.every(x => !/\/hd\/(tallowgate|crags)\//.test(x)), 'no assets for another road');
      if (quality === 'high') {
        await page.evaluate(() => window.__omGame.sendAction('hub'));
        await enter();
        if (corrupt) assert.ok(sceneRequests() > first, 'failed pack retried on next entry');
        else assert.equal(sceneRequests(), first, 'successful pack shared on next entry');
      }
      assert.deepEqual(errors, []);
      measurements.push({quality, mode, corrupt, party:state.run.party.length, sceneRequests:sceneRequests(), errors,
        stats:await page.evaluate(()=>window.__omGame.getStats())});
      console.log('PASS', quality, mode, corrupt ? 'damaged HD pack' : 'regular entry');
    } finally { await context.close(); }
  }
} finally {
  const report = measurements.length === 3 ? 'entry.json' : 'entry-partial.json';
  await writeFile(`${out}/${report}`, JSON.stringify(measurements,null,2));
  try { await browser?.close(); } finally { server.kill(); }
}
