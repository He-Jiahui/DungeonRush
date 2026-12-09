// Exercise the shipped HUD and keyboard input against a local Pages build.
// Usage: node scripts/check-task-guidance.mjs [screenshot-directory]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';

const out = process.argv[2], evidence = [];
if (out) await mkdir(out, { recursive: true });
const server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
const lines = createInterface({ input: server.stdout });
let browser;
try {
  const [line] = await once(lines, 'line', { signal: AbortSignal.timeout(15000) });
  const origin = `http://127.0.0.1:${/localhost:(\d+)/.exec(line)[1]}`;
  browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  for (const locale of ['zh-CN', 'en']) {
    const page = await browser.newPage({ locale, viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(origin + '/?autostart=paladin&dungeon=dg.steppe&seed=242');
    await page.locator('.dr-enter').click();
    await page.waitForFunction(() => !!document.pointerLockElement);
    const capture = async tag => {
      const sample = await page.evaluate(() => {
        const text = sel => document.querySelector(sel)?.innerText ?? '';
        const state = window.__omGame.getState();
        const rect = e => { const { x, y, width, height } = e.getBoundingClientRect(); return { x, y, width, height }; };
        const elements = [...document.querySelectorAll('.dr-task,.dr-obj:not([hidden]) .dr-obj-dist,.dr-interact-prompt:not(:empty)')];
        return { viewport: [innerWidth, innerHeight], room: state.run.room, title: text('.dr-task-title'), job: text('.dr-objective'), readout: text('.dr-task-read'),
          prompt: text('.dr-interact-prompt'), banner: text('.dr-banner:not([hidden]) .dr-banner-text'), markers: elements.filter(e => e.matches('.dr-obj-dist')).map(e => ({ text: e.innerText, edge: e.parentElement.classList.contains('is-edge'), rect: rect(e) })),
          panel: rect(document.querySelector('.dr-run')), bounds: elements.map(rect), toasts: [...document.querySelectorAll('.dr-toasts .dr-toast')].filter(e => e.checkVisibility()).map(e => e.innerText), missing: state.i18n.missing };
      });
      assert.equal(sample.missing, 0);
      assert.ok(sample.bounds.every(r => r.x >= -1 && r.y >= -1 && r.x + r.width <= sample.viewport[0] + 1 && r.y + r.height <= sample.viewport[1] + 1), `${tag}: ${JSON.stringify(sample.bounds)}`);
      const overlap = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
      assert.ok(sample.markers.every(m => !overlap(m.rect, sample.panel)), `${tag}: marker hidden by mission panel`);
      if (sample.markers.length === 2) assert.ok(!overlap(sample.markers[0].rect, sample.markers[1].rect), `${tag}: posts indistinguishable`);
      evidence.push({ locale, tag, ...sample });
      if (out) await page.screenshot({ path: join(out, `${locale}-${tag}.png`) });
      return sample;
    };
    const field = await capture('find');
    assert.equal(field.room, 'camp');
    assert.match(field.job, /G/);
    assert.equal(field.markers.length, 2);
    assert.ok(field.markers.some(m => m.text.includes(locale === 'en' ? 'Herd-horn' : '牧角')));
    assert.ok(field.markers.some(m => m.text.includes(locale === 'en' ? 'Firebreak Rake' : '防火耙')));
    assert.equal(field.readout, '');
    const resize = async (width, height) => {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    };
    if (locale === 'zh-CN') {
      await resize(390, 844); await capture('narrow-find'); await resize(1280, 720);
    }
    // Walk to the horn with real controls. The opening camera faces +Z; right walks toward -X.
    const walk = async (key, axis, threshold, direction) => {
      await page.keyboard.down(key);
      try {
        await page.waitForFunction(([axis, threshold, direction]) => (window.__omGame.getState().players['player-1'][axis] - threshold) * direction >= 0,
          [axis, threshold, direction], { timeout: 15000 });
      } finally { await page.keyboard.up(key); }
    };
    await walk('w', 'z', 28.1, 1);
    await walk('d', 'x', 39.65, -1);
    await page.waitForFunction(() => document.querySelector('.dr-interact-prompt').textContent.includes('G'));
    const near = await capture('in-range');
    assert.ok(near.markers.some(m => m.edge) && near.markers.some(m => !m.edge), 'the nearby post and the off-screen alternative remain identifiable');
    assert.match(near.prompt, locale === 'en' ? /G.*Choose.*Herd-horn/ : /G.*选择：牧角/);
    await page.keyboard.press('g');
    await page.waitForFunction(() => window.__omGame.getState().run.objectiveKey === 'objective.advance', null, { timeout: 4000 });
    const picked = await capture('accepted');
    assert.equal(picked.prompt, '');
    assert.equal(picked.markers.length, 1);
    assert.match(picked.title, locale === 'en' ? /Selected.*Herd-horn/ : /已选.*牧角/);
    assert.match(picked.banner, locale === 'en' ? /Pledge taken.*Herd-horn/ : /已选择.*牧角/);
    assert.equal(await page.locator('.dr-banner:visible').filter({ hasText: locale === 'en' ? 'The Horn or the Rake' : '选择牧角或防火耙' }).count(), 0);
    await resize(390, 844);
    await capture('narrow');
    if (locale === 'zh-CN') {
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto(origin + '/?autostart=paladin&dungeon=dg.emberfall&seed=242');
      await page.locator('.dr-enter').click();
      await page.waitForFunction(() => !!document.pointerLockElement);
      // Walking straight through the yard skips its optional pledge and starts the real Causeway.
      await walk('w', 'z', 57.5, 1);
      await page.waitForFunction(() => /[1-9]\d?%/.test(document.querySelector('.dr-task-read').textContent), null, { timeout: 10000 });
      const working = await capture('closing-valve');
      assert.equal(working.room, 'causeway');
      assert.match(working.readout, /关闭阀门/);
      assert.equal(working.prompt, '');
      await page.waitForFunction(() => document.querySelector('.dr-task-title').textContent.includes('圆满'), null, { timeout: 12000 });
      await page.waitForFunction(() => [...document.querySelectorAll('.dr-toasts .dr-toast')].some(e => e.textContent.includes('圆满') && Number(getComputedStyle(e).opacity) > 0.9));
      const resolved = await capture('valve-resolved');
      assert.ok(resolved.toasts.some(t => t.includes('圆满') && t.includes('+1')));
      assert.equal(resolved.readout, '');
      assert.match(resolved.job, /推进/);
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  if (out) await writeFile(join(out, 'browser-guidance.json'), JSON.stringify(evidence, null, 2) + '\n');
  console.log(`PASS: ${evidence.length} HUD samples, two languages, keyboard selection, station progress and next-room guidance`);
} finally {
  await browser?.close(); lines.close(); server.kill();
}
