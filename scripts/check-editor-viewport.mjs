// Exercise responsive editor layout, page navigation and the live WebGPU preview in Edge.
// Run with the development server started. DR_EDITOR_URL can point to a staged build.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = new URL('skill-timeline.html', process.env.DR_EDITOR_URL ?? 'http://127.0.0.1:5173/');
url.searchParams.set('flow', '霜印');
const browser = await chromium.launch({channel:'msedge', args:['--enable-unsafe-webgpu', '--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage({viewport:{width:1250,height:920},deviceScaleFactor:0.8});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/GPUValidationError|texture size.*empty|index count of 0/i.test(m.text())) errors.push(m.text()); });
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.screen').style.display = 'none';
  }));
  await page.goto(url.href, {waitUntil:'domcontentloaded'});
  await page.waitForSelector('#flowLibrary[open]', {timeout:120000});
  const screen = page.locator('.screen');
  const canvas = screen.locator('canvas');
  assert.equal(await canvas.getAttribute('data-renderer'), 'webgpu');
  assert.ok(await canvas.evaluate(c => c.width > 0 && c.height > 0));
  await screen.evaluate(e => e.style.removeProperty('display'));
  await page.locator('#flowLibrary [data-play]').click();
  await page.waitForFunction(() => document.querySelector('#flowNow').textContent.includes('已完成 5 招'), undefined, {timeout:90000});
  await screen.evaluate(e => { e.style.cssText = 'flex:none;width:1px;height:1px;min-height:0'; });
  await page.waitForFunction(() => document.querySelector('.screen canvas').width <= 2);
  assert.ok(await canvas.evaluate(c => c.width > 0 && c.height > 0));
  await screen.evaluate(e => { e.style.cssText = ''; });
  await page.waitForFunction(() => document.querySelector('.screen canvas').width > 100);

  const cards = page.locator('#assets button');
  assert.equal(await cards.count(), 8);
  const first = await cards.first().getAttribute('title');
  await page.locator('#assetNext').click();
  assert.notEqual(await cards.first().getAttribute('title'), first);
  await page.locator('#searchAsset').fill('no-such-asset-987654');
  assert.equal(await cards.count(), 0);
  assert.ok(await page.locator('#assetNext').isDisabled());
  await page.locator('#searchAsset').fill('');
  assert.equal(await cards.first().getAttribute('title'), first);
  await cards.first().click({button:'right'});
  await page.locator('#objectMenu button').last().click();
  await page.locator('#favorites').check();
  assert.equal(await cards.count(), 1);
  await page.locator('#favorites').uncheck();
  await page.setViewportSize({width:900,height:648});
  assert.ok(await cards.first().evaluate(c => c.offsetHeight >= 65));
  assert.deepEqual(errors, []);
  console.log('WebGPU preview, five releases, hidden/tiny layouts and asset paging passed');
} finally { await browser.close(); }
