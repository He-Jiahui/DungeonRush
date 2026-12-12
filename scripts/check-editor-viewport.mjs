// Exercise responsive editor layout, page navigation and the live WebGPU preview in Edge.
// Run with the development server started. DR_EDITOR_URL can point to a staged build.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const url = new URL('skill-timeline.html', process.env.DR_EDITOR_URL ?? 'http://127.0.0.1:5173/');
url.searchParams.set('flow', '霜印');
url.searchParams.set('backend', 'webgl2'); // Legacy bookmarks must still use WebGPU.
const browser = await chromium.launch({channel:process.env.DR_BROWSER || 'msedge', args:['--enable-unsafe-webgpu', '--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage({viewport:{width:1250,height:920},deviceScaleFactor:0.8});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/GPUValidationError|texture size.*empty|index count of 0/i.test(m.text())) errors.push(m.text()); });
  await page.addInitScript(() => {
    // Motion and effect thumbnails also use canvases that never enter the DOM.
    const get = HTMLCanvasElement.prototype.getContext;
    window.webglRequests = [];
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes('webgl')) window.webglRequests.push(type);
      return get.call(this, type, ...args);
    };
    document.addEventListener('DOMContentLoaded', () => {
      document.querySelector('.screen').style.display = 'none';
    });
  });
  await page.goto(url.href, {waitUntil:'domcontentloaded'});
  await page.waitForSelector('body[data-page="flow"] .flow-strip', {timeout:120000});
  const screen = page.locator('main > .stage .screen');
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
  await page.locator('#skillHome').click();

  const type = page.getByLabel('资产类型', {exact:true});
  const search = page.getByLabel('搜索项目资产');
  await page.locator('.sources-tree').getByRole('button',{name:'特效',exact:true}).click();
  assert.equal(await type.inputValue(),'fx');
  const cards = page.locator('.drawer-grid button');
  await cards.first().waitFor();
  const first = await cards.first().getAttribute('data-asset');
  await page.locator('#contentDrawer footer button').last().click();
  assert.notEqual(await cards.first().getAttribute('data-asset'),first);
  await search.fill('no-such-asset-987654');
  assert.equal(await cards.count(),0);
  await search.fill('');
  assert.equal(await cards.first().getAttribute('data-asset'),first);
  await cards.first().click({button:'right'});
  await page.getByRole('button',{name:'收藏',exact:true}).click();
  await page.locator('#contentDrawer [aria-label="只看收藏"]').click();
  assert.equal(await cards.count(),1);
  await page.locator('#contentDrawer [aria-label="只看收藏"]').click();
  await page.locator('#addTrack').click();
  await page.getByLabel('轨道类型').selectOption('fx');
  await page.getByLabel('轨道名称').fill('命中演出');
  await page.locator('.track-dialog .primary').click();
  await page.locator('.lane[data-kind=fx]').last().locator('span button').click();
  await page.locator('.studio-choices button').first().click();
  const custom = page.locator('.lane[data-kind=fx]').last();
  assert.equal(await custom.locator('.block').count(), 1);
  const ref = page.locator('.asset-reference').first();
  await ref.locator('[data-pick]').click();
  await page.getByLabel('搜索引用资产').fill('ring');
  await page.locator('.pick-list [data-asset=ring]').click();
  assert.equal(await ref.locator('code').textContent(), 'ring');
  await page.locator('#undo').click();
  await page.locator('#unitHome').click();
  await search.fill('mage'); await cards.locator('xpath=self::*[@data-asset="unit/mage"]').dblclick();
  await page.waitForSelector('#objPreview[data-preview-id=mage] canvas');
  assert.equal(await page.locator('#objPreview canvas').getAttribute('data-renderer'), 'webgpu');
  const modelRef=page.locator('#objectProperties .asset-reference[data-drop-kind=model]');
  await type.selectOption('fx');await search.fill('ring');
  await page.locator('.drawer-grid [data-asset="fx/ring"]').dragTo(modelRef);
  assert.match(await modelRef.locator('.ref-error').textContent(),/需要模型/);
  assert.equal(await modelRef.locator('code').textContent(),'mage');
  await page.getByRole('button',{name:'属性与成长曲线'}).click();
  await page.locator('.stat-workspace > details > summary').click();
  const armor=page.locator('.fitting-slots .asset-reference').nth(2);
  await type.selectOption('gear');await search.fill('wpn.');
  await cards.first().dragTo(armor);
  assert.match(await armor.locator('.ref-error').textContent(),/装备/);
  await page.locator('#fxHome').click();
  await search.fill('charge'); await page.locator('[data-asset="fx/charge"]').dblclick();
  await page.waitForSelector('#objPreview[data-preview-id=charge] canvas');
  assert.equal(await page.locator('#objPreview canvas').getAttribute('data-renderer'), 'webgpu');
  await page.getByLabel('特效预览时间').fill('0.3');
  await page.waitForFunction(() => document.querySelector('#objControls output')?.textContent.startsWith('0.30'));
  await page.locator('#skillHome').click();
  await page.setViewportSize({width:900,height:648});
  // The virtualized drawer replaces the previous column set in its ResizeObserver.
  await page.waitForFunction(()=>document.querySelector('.drawer-grid button[data-kind=skill]')?.offsetHeight>=65);
  assert.ok(await cards.first().evaluate(c => c.offsetHeight >= 65));
  await page.locator('#flowHome').click();
  await type.selectOption('flow');
  await search.fill('神圣');
  await page.getByLabel('查找连招').evaluate(input=>{input.value='pal.sc.mend2';input.dispatchEvent(new Event('input'));});
  assert.match(await page.locator('#flowLibrary [data-owner]').textContent(), /paladin\.sanctum/);
  assert.ok(!(await page.locator('#status').getAttribute('class'))?.includes('error'));
  await page.locator('#flowLibrary [data-play]').click();
  await page.waitForFunction(() => document.querySelector('#flowNow').textContent.includes('已完成 3 招'), undefined, {timeout:90000});
  assert.deepEqual(await page.evaluate(() => window.webglRequests), []);
  assert.deepEqual(errors, []);
  console.log('WebGPU preview, five releases, viewport sizing, asset paging, track editing, references and object previews passed');
} finally { await browser.close(); }
