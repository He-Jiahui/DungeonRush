import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.DR_EDITOR_URL ?? 'http://127.0.0.1:5173/';
const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--enable-unsafe-webgpu', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(new URL('skill-timeline.html?backend=webgl', base).href, { waitUntil: 'domcontentloaded' });
  await page.locator('#outlineRows summary').first().waitFor();
  const dialog = page.locator('dialog.reference-picker[open]'),
    query = page.getByLabel('搜索引用资产');
  await page.locator('#drawerToggle').click();
  const filter = page.getByLabel('资产类型', { exact: true }),
    search = page.getByLabel('搜索项目资产');
  await filter.selectOption('unit');
  await search.fill('mage');
  await page.locator('.drawer-grid [data-asset="unit/mage"]').dblclick();
  const model = page.locator('#objectProperties .asset-reference[data-drop-kind=model]');
  await model.locator('[data-pick]').click();
  assert.equal(await dialog.locator('.picker-kind').textContent(), '模型');
  await query.fill('mage');
  const mage = dialog.locator('[data-asset=mage]');
  await page.waitForFunction(
    () => document.querySelector('.pick-list [data-asset=mage] img')?.naturalWidth > 0,
  );
  assert.equal(await mage.getAttribute('aria-selected'), 'true');
  await query.fill('NOT-A-MODEL-887');
  assert.equal(await dialog.getByRole('option').count(), 0);
  await query.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  assert.equal(await model.locator('code').textContent(), 'mage');
  console.log('Model thumbnail, class filter and empty-result dismissal passed');
  await model.locator('[data-pick]').dblclick();
  await page.waitForSelector('body[data-page=model] .bone-tree button');
  await page.locator('.drawer-grid [data-asset="unit/mage"]').dblclick();
  const skill = page.locator('#objectProperties [data-field="添加技能"]');
  await skill.locator('[data-pick]').click();
  assert.equal(await dialog.locator('.picker-kind').textContent(), '技能');
  assert.ok((await dialog.getByRole('option').count()) < 20);
  assert.ok(
    await dialog.evaluate((d) => {
      const r = d.getBoundingClientRect();
      return r.width >= 250 && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
    }),
  );
  await query.fill('tank.slam');
  await dialog.locator('[data-asset="tank.slam"] [data-loaded=true]').waitFor();
  await query.press('Enter');
  assert.equal(await dialog.count(), 0);
  assert.ok(await page.locator('#objItems button[title="tank.slam"]').count());
  await page.locator('#skillHome').click();
  await page.locator('#addTrack').click();
  await page.getByLabel('轨道类型').selectOption('fx');
  await page.locator('.track-dialog .primary').click();
  await page.locator('.lane[data-kind=fx]').last().locator('span button').click();
  await page.locator('.studio-choices button').first().click();
  const fx = page.locator('#fields .asset-reference[data-field="片段资产"]');
  await fx.locator('[data-pick]').click();
  await query.fill('ring');
  const ring = dialog.locator('[data-asset=ring]');
  await page.waitForFunction(
    () => document.querySelector('.pick-list [data-asset=ring] img')?.naturalWidth > 0,
  );
  assert.ok(await ring.locator('strong').textContent());
  await ring.click();
  assert.equal(await fx.locator('code').textContent(), 'ring');
  assert.deepEqual(errors, []);
  console.log(
    'Reference picker: model and FX thumbnails, skill art, compatibility, search, keyboard selection and double-click navigation passed.',
  );
} finally {
  await browser.close();
}
