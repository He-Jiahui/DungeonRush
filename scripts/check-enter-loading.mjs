// Focused browser check against a running local Pages or LAN build. Pass its base URL.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const url = new URL(process.argv[2]);
const proof = process.env.DR_ENTRY_PROOF;
if (proof) await mkdir(proof, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1280, height: 720 } });
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.addInitScript(() => {
    localStorage.setItem('dungeonrush.profile.v1', JSON.stringify({ version: 1, sealDepth: 4,
      bestDepth: { 'dg.moonwake': 3 }, lastClass: 'ashbinder', lastDungeon: 'dg.moonwake', roles: { ashbinder: { spec: 1 } } }));
  });
  await page.goto(url.href);
  const start = page.locator('.dr-start');
  const loading = page.locator('.dr-loading');
  await start.waitFor();
  const subtitle = await start.locator('small').innerText();
  const screenshot = async name => { if (proof) await page.screenshot({ path: join(proof, name + '.png') }); };
  await screenshot('01-sortie');

  // Observe the native click and next animation frame without replacing the clock or delaying entry.
  await page.evaluate(() => {
    const button = document.querySelector('.dr-start');
    const sample = () => ({ modal: document.querySelector('.dr-loading').matches(':modal'), disabled: button.disabled,
      state: window.__omGame.getState().phase, title: document.querySelector('#dr-loading-title')?.textContent,
      detail: document.querySelector('.dr-loading p')?.textContent });
    button.addEventListener('click', () => {
      window.entryAtClick = sample();
      button.click(); // the disabled native button must not submit again
      window.duplicateEntry = window.__omGame.sendAction('startRun');
      requestAnimationFrame(() => { window.entryAtFrame = sample(); });
    }, { once: true });
  });
  const frames = [];
  const cdp = await page.context().newCDPSession(page);
  if (proof) {
    cdp.on('Page.screencastFrame', frame => {
      void cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId });
      frames.push(frame.data);
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, everyNthFrame: 1 });
  }
  await start.click();
  await page.locator('.dr-enter').waitFor();
  if (proof) {
    await cdp.send('Page.stopScreencast');
    for (const [i, data] of frames.entries()) await writeFile(join(proof, `click-frame-${i}.jpg`), Buffer.from(data, 'base64'));
  }
  const [click, frame, duplicate, run] = await page.evaluate(() => [window.entryAtClick, window.entryAtFrame,
    window.duplicateEntry, window.__omGame.getState().run]);
  assert.deepEqual(click, { modal: true, disabled: true, state: 'hub', title: '正在准备地下城…', detail: subtitle });
  assert.deepEqual(frame, click);
  assert.equal(duplicate, false);
  assert.deepEqual([run.classKey, run.dungeon, run.depth, run.party.length], ['ashbinder', 'dg.moonwake', 4, 5]);
  assert.equal(run.specId, 'ashbinder.slowburn');
  assert.equal(await loading.isVisible(), false);
  await screenshot('03-intro');
  await page.locator('.dr-enter').click();
  await page.waitForFunction(() => window.__omGame.getState().inputActive && !document.pointerLockElement);
  assert.ok(await page.locator('.dr-hud').isVisible());
  await screenshot('04-hud');
  console.log('Chinese entry: loading at click and first frame; duplicate refused; chosen party reached the playable HUD.', JSON.stringify(run.specId));

  await page.evaluate(() => { window.__omGame.sendAction('failRun'); });
  const again = page.locator('.dr-results-screen [data-autofocus]');
  await again.waitFor();
  await again.evaluate(button => { button.click(); window.againLoading = button.disabled && !!document.querySelector('.dr-loading:modal'); });
  assert.equal(await page.evaluate(() => window.againLoading), true);
  await page.locator('.dr-enter').waitFor();
  assert.equal(await page.evaluate(() => window.__omGame.getState().run.specId), run.specId);
  console.log('Run Again: guarded entry returned to the intro with the same spec.');

  // Obsolete dungeon links now fall back to an installed dungeon. Leave it
  // during loading, then exercise a failure after the first draw.
  await page.goto(new URL('?autostart=mage&dungeon=invalid', url).href);
  await page.waitForFunction(() => document.querySelector('#game').dataset.detail === 'loading');
  const fallback = await page.evaluate(() => window.__omGame.getState().run?.dungeon);
  assert.ok(fallback && fallback !== 'invalid');
  await page.evaluate(() => window.__omGame.sendAction('hub'));
  await start.waitFor();
  assert.equal(await page.locator('#game').getAttribute('data-detail'), null);
  const error = start.getByRole('alert');
  await page.evaluate(() => {
    const intro = document.querySelector('.dr-intro');
    intro.replaceChildren = () => { delete intro.replaceChildren; throw new Error('Test: failed to bind intro'); };
  });
  await start.click();
  await loading.waitFor({ state: 'hidden' });
  await error.waitFor();
  assert.equal(await error.textContent(), '未能进入地下城，请重试。');
  assert.ok(await start.isEnabled());
  assert.ok(await start.evaluate(el => el === document.activeElement));
  assert.equal(await loading.isVisible(), false);
  assert.equal(await page.evaluate(() => window.__omGame.getState().run), null);
  await screenshot('05-retry');
  await start.click();
  await page.locator('.dr-enter').waitFor();
  console.log('Fallback, early exit and intro failure returned to a clean hub. Retry succeeded.');

  await page.goto(new URL('?autostart=mage&mode=solo&autoplay=1', url).href);
  await page.locator('.dr-autoplay').waitFor();
  assert.equal(await page.evaluate(() => window.__omGame.getState().run.party.length), 1);
  assert.equal(await loading.isVisible(), false);
  assert.deepEqual(errors, []);
  console.log('URL autoplay reached the solo HUD; no browser errors.');
} finally { await browser.close(); }
