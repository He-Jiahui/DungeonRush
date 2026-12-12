import { astraFiles } from './astra-files.mjs';
import { classPreviewFiles } from './class-preview-files.mjs';
import { hdIndex, hdIndexPath } from './hd-packs.mjs';
// Build once, then exercise fresh Chrome contexts against the real loopback server.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';
import { checkGearInspection } from './check-gear-inspection.mjs';
import { checkLanternPips } from './check-skill-pips.mjs';
import { sceneFiles } from './scene-files.mjs';
import { atlasFiles } from './icon-files.mjs';
import { musicBank, sampleFiles } from './sample-files.mjs';
import { synthSound } from '../assets/greywolf/audio.js';

if (process.argv.length > 2) throw new Error('Local smoke only. Use BASE=/ or BASE=/DungeonRush/.');
const base = ('/' + (process.env.BASE || '/DungeonRush/') + '/').replace(/\/{2,}/g, '/');
const hd = await hdIndex();
const hdUrls = [hdIndexPath, ...Object.entries(hd.packs).flatMap(([id, files]) =>
  files.flatMap(asset => {
    const path=`hd/${id}/${asset.path}`;
    // Source spell modules resolve their imports and textures relative to the module URL.
    if(id==='fx-native'){
      const urls=[path,`${path}?v=${asset.sha256}`];
      if(asset.path.endsWith('.mjs'))urls.push(`${path}?prepare`);
      return urls;
    }
    // The material and mesh readers fetch these catalogued gzip files directly.
    if((id==='greywolf-materials' && asset.path.endsWith('.gz')) || path==='hd/steppe/drove-camp.mesh.gz' || path==='hd/tallowgate/lantern.mesh.gz')
      return [path,`${path}?v=${asset.sha256}`];
    return [`${path}?v=${asset.sha256}`];
  }))];
execFileSync(process.execPath, ['scripts/build.mjs', '--pages'], { stdio: 'inherit' });
const server = spawn(process.execPath, ['scripts/serve.mjs', process.env.DR_DIST || 'dist'], {
  env: { ...process.env, BASE: base, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  const lines = createInterface({ input: server.stdout });
  const [line] = await Promise.race([
    once(lines, 'line', { signal: AbortSignal.timeout(10000) }),
    once(server, 'exit').then(([code]) => { throw new Error(`server stopped: ${code}`); }),
  ]);
  const port = /http:\/\/localhost:(\d+)\//.exec(line)?.[1];
  assert.ok(port, `missing listener address: ${line}`);
  const origin = `http://127.0.0.1:${port}`;
  if (base !== '/') {
    const outside = await fetch(origin + '/');
    assert.equal(outside.status, 404);
    console.log('GET / outside the mount: 404');
  }
  browser = await chromium.launch({ ...(process.env.DR_BROWSER ? {executablePath:process.env.DR_BROWSER} : {channel:'chrome'}),
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });

  async function boot(path, { redirect = false, partySize = 0 } = {}) {
    const context = await browser.newContext({ serviceWorkers: 'block', locale:'en-US' });
    try {
      const errors = [];
      const responses = [];
      const document = redirect ? base : path;
      const expected = [[200, document], [200, base + 'build/main.js'], [200, base + 'build/game.js.gz'], [200, base + 'tuning.json']];
      if (redirect) expected.push([301, path]);
      // Audio cues load on demand after a user gesture, from the same static mount.
      const media = new Set([...sampleFiles, musicBank, ...sceneFiles, ...atlasFiles, ...astraFiles, ...classPreviewFiles, 'actors/character-paint.webp', ...hdUrls].map(file => origin + base + file));
      const allowed = new Set([...expected.map(([, p]) => origin + p), ...media]);
      await context.route('**/*', (route) => {
        if (allowed.has(route.request().url())) return route.continue();
        errors.push('unexpected request: ' + route.request().url());
        return route.abort();
      });
      await context.routeWebSocket('**/*', (ws) => { errors.push('WebSocket attempt: ' + ws.url()); ws.close(); });
      if (!partySize && !redirect) await context.addInitScript(() => {
        // Observe audio buffers that actually enter the running Web Audio graph after a gesture.
        const play=AudioBufferSourceNode.prototype.start;
        window.__playedCues=[];
        AudioBufferSourceNode.prototype.start=function(...args){
          const result=play.apply(this,args);
          if(this.buffer && this.context.state==='running'){
            const samples=this.buffer.getChannelData(0);
            window.__playedCues.push({length:samples.length,rate:this.buffer.sampleRate,
              signal:[.13,.31,.57,.81].map(p=>samples[Math.floor(samples.length*p)])});
          }
          return result;
        };
        // Prismward has two ranks of Quick Lantern. The borrowed skill belongs to Dawnmender.
        localStorage.setItem('dungeonrush.profile.v1', JSON.stringify({version:1, roles:{healer:{
          level:4, spec:2, specs:{2:{talents:{'heal.t.hands':2, 'heal.t.swift':2}}},
        }}}));
      });
      const page = await context.newPage();
      // The first source scene compiles the HDR material and shadow variants during entry.
      // Other source-scene smoke checks give this same cold browser action three minutes.
      page.setDefaultTimeout(180000);
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('requestfailed', (r) => errors.push('failed request: ' + r.url()));
      page.on('response', (r) => responses.push([r.status(), r.url()]));
      await page.goto(origin + path, { waitUntil: 'networkidle' });
      assert.equal(page.url(), origin + document);
      if (partySize) {
        await page.waitForFunction((size) => {
          const state = window.__omGame?.getState();
          return state?.phase !== 'hub' && state?.run?.party.length === size;
        }, partySize);
        const scene=new URL(origin+path).searchParams.get('dungeon');
        if(scene)assert.equal(await page.evaluate(()=>window.__omGame.getState().run.dungeon),scene);
        const cls = new URL(origin + path).searchParams.get('autostart');
        assert.equal(await page.evaluate(() => window.__omGame.getState().run.classKey), cls);
      } else {
        await page.waitForFunction(() => window.__omGame?.getState().phase === 'hub');
        const tabs = page.locator('.dr-hub-top').getByRole('tab');
        assert.deepEqual(await tabs.locator('.dr-tab-label').allTextContents(), ['Sortie','Class Skills','Talents','Gear','Records','Folio','Settings','How to Play']);
        assert.equal(await page.locator('[data-k="aiGear"]').count(), 0);
        assert.equal(await page.getByText(/every seated player's bag/i).count(), 0);
        await page.getByRole('tab',{name:'Records',exact:true}).click();
        assert.ok(await page.getByText(/clear one in time to set your first record/i).isVisible());
        await page.getByRole('tab',{name:'Class Skills',exact:true}).click();
        assert.equal(await page.locator('[data-k="start"]').count(), 0);
        await page.getByRole('button',{name:'New preset',exact:true}).click();
        await page.getByLabel('Preset name',{exact:true}).fill('Ember route');
        const slot = page.locator('[data-k="skill-1"]');
        const previous = await slot.locator('.is-on').getAttribute('data-value');
        await slot.getByRole('tab').nth(2).click();
        await page.locator('[data-k=preset-a3]').click();
        assert.equal(await page.locator('[data-k=skill-3] .is-on').getAttribute('data-value'), previous);
        await page.getByRole('button',{name:'Use for Sortie',exact:true}).click();
        await page.getByRole('tab',{name:'Sortie',exact:true}).click();
        const selected = page.locator('[data-k="preset-select"] [aria-selected=true]');
        assert.equal(await selected.textContent(), 'Ember route');
        assert.equal(await page.locator('[data-k="skill-1"]').count(), 0);
        const modes = page.getByRole('radiogroup', { name: 'Party mode' }).getByRole('radio');
        assert.deepEqual(await modes.allTextContents(), ['Party', 'Solo']);
        assert.ok(await page.getByText(/portable LAN server.*local network/).isVisible(), 'missing offline play guidance');
        if (!redirect) {
          const hub = arg => page.evaluate(arg=>window.__omGame.sendAction('hubSelect',arg),arg);
          const poolCard = name => page.locator('.dr-pool .dr-tip-body').filter({
            has:page.getByText(name, {exact:true}),
          });
          await hub({classKey:'healer', spec:2, tab:'skills'});
          const lantern = poolCard('Lantern Touch');
          const lanternFacts = await lantern.locator('.dr-tip-facts').textContent();
          assert.match(lanternFacts, /0\.4 s/, 'borrowed Lantern Touch uses Prismward talent ranks');
          assert.equal(await lantern.getByText('Charge', {exact:true}).count(), 0);
          await hub({classKey:'mage',spec:2,partyMode:'solo',tab:'skills'});
          assert.equal(await poolCard('Trailing Star').getByText('Charge', {exact:true}).count(), 1);
          assert.equal(await poolCard('Hail Quills').getByText('Channel', {exact:true}).count(), 1);
          console.log('PASS: pool cards show Charge, Channel and the active spec’s ranked cast time.');
          await page.locator('[data-k="kit-a4"]').click();
          await page.locator('[data-k="loadout-4"]').locator('[data-value="mage.ss.trailing"]').click();
          await hub({tab:'settings'});
          const language = page.locator('[data-k="set-locale"]');
          await language.getByRole('radio', {checked:true}).focus();
          await page.keyboard.press('ArrowRight');
          assert.equal(await language.locator(':focus').getAttribute('data-value'), 'en');
          await page.keyboard.press('Enter');
          assert.equal(await language.locator(':focus').getAttribute('aria-checked'), 'true');
          assert.equal(await page.evaluate(() => localStorage.getItem('dungeonrush.locale')), 'en');
          const layouts=page.getByRole('radiogroup',{name:'Key layout'});
          await layouts.locator('[data-value=custom]').click();
          const capture=page.locator('[data-bind-action="a1"] button').first();
          await capture.click();await page.keyboard.press('Escape');assert.equal(await capture.textContent(),'Q');
          await capture.click();await page.keyboard.press('KeyT');assert.equal(await capture.textContent(),'T');
          await capture.click();await page.keyboard.press('KeyE');
          await page.getByRole('alertdialog').getByRole('button',{name:'Custom',exact:true}).click();
          assert.equal(await capture.textContent(),'E');
          assert.equal(await page.locator('[data-bind-action="a2"] button').first().textContent(),'T');
          await layouts.locator('[data-value=classic]').click();
          await page.getByRole('tab',{name:'Sortie',exact:true}).click();
          await page.locator('[data-k="start"]').click();
          await page.locator('.dr-enter').click();
          await page.waitForFunction(()=>window.__omGame.getState().inputActive && !document.pointerLockElement);
          const skill4 = page.locator('.dr-slot-a4 .dr-slot-key');
          assert.equal(await skill4.textContent(), 'X');
          await page.evaluate(() => window.__omGame.sendAction('pause'));
          await page.getByRole('button', {name:'Settings', exact:true}).click();
          const settings = page.getByRole('dialog', {name:'Settings'});
          await settings.getByRole('radiogroup', {name:'Key layout'}).locator('[data-value=hybrid]').click();
          await settings.getByRole('button', {name:/Back/}).click();
          await page.getByRole('button', {name:'Resume', exact:true}).click();
          assert.equal(await skill4.textContent(), 'Q');
          await page.waitForFunction(()=>window.__omGame.getState().inputActive && !document.pointerLockElement);
          const airborne=page.waitForFunction(()=>window.__omGame.getState().run.air>0,null,{polling:'raf',timeout:4500});
          await page.keyboard.press('Space');await airborne;
          const run=await page.evaluate(()=>window.__omGame.getState().run);
          assert.equal(run.specId,'mage.hoarfrost');assert.equal(run.loadout.a4,'mage.ss.trailing');
          console.log('Offline Hoarfrost borrowed Trailing Star, selected Hybrid, and jumped.');
        }
      }
      await page.waitForFunction(() => [...document.querySelectorAll('.dr-art[data-icon]')].some(el => el.style.backgroundImage && !el.textContent));
      assert.deepEqual(errors, []);
      const format = ([status, url]) => `${status} ${url}`;
      for (const [status,url] of responses.filter(([,url]) => media.has(url))) assert.equal(status,200,url);
      if (!partySize && !redirect) {
        const cues=await page.evaluate(()=>window.__playedCues);
        const played=cues.some(({length,rate,signal})=>{
          const samples=synthSound('ui_start',0,rate)?.ch[0];
          return samples?.length===length && [.13,.31,.57,.81].every((p,i)=>
            Math.abs(signal[i]-samples[Math.floor(samples.length*p)])<.0001);
        });
        assert.ok(played,'starting the selected dungeon plays the original Grey Wolf confirmation cue');
      }
      assert.deepEqual(responses.filter(([,url]) => !media.has(url)).map(format).sort(), expected.map(([s, p]) => format([s, origin + p])).sort());
      console.log(`${path}: ${partySize ? `run with ${partySize} player(s) including AI` : 'hub'}; ` +
        responses.map(([s, u]) => `${s} ${u.slice(origin.length)}`).join(', ') + '; no errors or sockets');
    } finally { await context.close(); }
  }
  await checkGearInspection(browser, origin + base);
  await checkLanternPips(browser, origin + base, process.env.DR_PIP_SHOTS);
  await boot(base);
  if (base !== '/') await boot(base.slice(0, -1), { redirect: true });
  await boot(base + '?autostart=dps&autoplay=1', { partySize: 5 });
  await boot(base + '?autostart=dps&autoplay=1&mode=solo', { partySize: 1 });
  for(const scene of ['dg.steppe','dg.tallowgate','dg.crags'])
    await boot(base+`?autostart=dps&autoplay=1&mode=solo&dungeon=${scene}`,{partySize:1});
  for (const cls of ['ashbinder', 'snarewright', 'galecarver'])
    await boot(base + `?autostart=${cls}&autoplay=1&mode=solo`, { partySize: 1 });
} finally {
  try { await browser?.close(); } finally { server.kill(); }
}
