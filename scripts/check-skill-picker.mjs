// Run against a locally served build:pages artifact. Optional second argument saves the live hover/focus views.
import assert from 'node:assert/strict';
import { skillsPane, sortiePane } from './sortie-controls.mjs';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const [url, output] = process.argv.slice(2);
if (!url || !['127.0.0.1', 'localhost'].includes(new URL(url).hostname)) throw Error('Expected a loopback Pages URL');
if (output) await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const [locale, width, height] of [['zh-CN', 1600, 900], ['en', 1280, 800], ['zh-CN', 390, 844]]) {
    const page = await browser.newPage({ locale, viewport: { width, height } });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    try {
      await page.goto(url);
      const el = key => page.locator(`[data-k="${key}"]`);
      const cell = (key, value) => el(key).locator(`[data-value="${value}"]`);
      const selected = key => el(key).locator('.is-on').getAttribute('data-value');
      const tip = page.getByRole('tooltip');
      const shot = async label => { if (output) await page.screenshot({ path: join(output, `${locale}-${width}-${label}.png`) }); };
      const checkTip = async (target, mode = 'hover') => {
        if (mode === 'hover') await target.hover();
        await tip.waitFor();
        const title = await tip.locator('.dr-tip-title').innerText(), text = await tip.locator('.dr-tip-text').innerText();
        assert.ok((await target.getAttribute('aria-label')).includes(title) && title.length > 0);
        assert.ok((await target.getAttribute('aria-description')).includes(text) && text.length > 3);
        assert.equal(/\p{Script=Han}/u.test(title) && /\p{Script=Han}/u.test(text), locale === 'zh-CN');
        const box = await tip.boundingBox();
        assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height);
      };
      const painted = async selector => {
        await page.waitForFunction(sel => {
          const nodes = [...document.querySelectorAll(sel)];
          return nodes.length > 0 && nodes.every(n => n.dataset.loaded === 'true' && n.style.backgroundImage);
        }, selector);
      };
      await el('tab-skills').click();
      await skillsPane(page, 'class');
      if (width === 390) {
        await page.setViewportSize({width:320, height:568});
        const roster = page.locator('.dr-spellbook .dr-roles');
        assert.ok(await roster.evaluate(e => e.clientHeight > 0 && e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1));
        await shot('small-roster');
        await page.setViewportSize({width, height});
      }
      await el('class-snarewright').click();
      await skillsPane(page, 'book');
      const jaw = 'snare.gripjaw', recoil = 'snare.recoil';
      for (const sel of ['.dr-hub-body', '.dr-class-panel']) {
        assert.ok(await page.locator(sel).evaluate(e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1), sel);
      }
      assert.equal(await page.locator('.dr-class-panel .dr-kit-row').count(), 8);
      assert.equal(await page.locator('.dr-class-panel .dr-skill-grid').count(), 1);
      for (const i of [2, 3, 4, 1]) {
        await el(`kit-a${i}`).click();
        assert.equal(await el(`kit-a${i}`).getAttribute('aria-pressed'), 'true');
        const row = page.locator('.dr-class-panel .dr-loadout-choice');
        await painted(`[data-k="loadout-${i}"] .dr-art`);
        const buttons = row.getByRole('radio');
        assert.ok(await buttons.count() > 4);
        assert.ok(await buttons.evaluateAll(bs => bs.every(b => !b.innerText.trim() && b.ariaLabel &&
          b.querySelector('.dr-skill-art .dr-art').dataset.icon === `skill.${b.dataset.value}`)));
        assert.equal(await row.locator('button[tabindex="0"]').count(), 1);
        assert.equal(await row.locator('button[aria-checked="true"]').count(), 1);
        const badge = await row.locator('kbd').boundingBox(), grid = await row.locator('.dr-skill-grid').boundingBox();
        assert.ok(badge.y + badge.height <= grid.y + 1 && grid.x >= 0 && grid.x + grid.width <= width);
      }
      if (width >= 1280) { await page.mouse.move(0, 0); await shot('class-overview'); }
      const first = cell('loadout-1', jaw);
      await checkTip(first);
      assert.ok(await tip.locator('.dr-chip').count() > 0);
      await shot('class-hover');
      // Enter the grid from the action belt, inspect the next skill, then equip it.
      await el('kit-dodge').focus();
      await page.keyboard.press('Tab');
      assert.equal(await el('loadout-1').locator(':focus').getAttribute('data-value'), jaw);
      await page.keyboard.press('ArrowRight');
      const next = cell('loadout-1', recoil);
      assert.ok(await next.evaluate(b => b === document.activeElement));
      await checkTip(next, 'focus');
      await page.keyboard.press('Enter');
      assert.equal(await selected('loadout-1'), recoil);
      assert.ok(await next.evaluate(b => b === document.activeElement));
      await el('kit-a2').click();
      assert.equal(await selected('loadout-2'), jaw);
      // At the borrowing limit, the next off-spec choice still explains itself and cannot change the kit.
      await el('kit-a3').click();
      await cell('loadout-3', 'snare.fs.quick').click();
      await el('kit-a4').click();
      await cell('loadout-4', 'snare.fs.through').click();
      await el('kit-a1').click();
      const locked = cell('loadout-1', 'snare.fs.whistle');
      assert.equal(await locked.getAttribute('aria-disabled'), 'true');
      await checkTip(locked);
      assert.ok(await tip.locator('.dr-tip-warn').isVisible());
      await locked.focus();
      await page.keyboard.press('Enter');
      assert.equal(await selected('loadout-1'), recoil);
      await el('tab-play').click();
      await sortiePane(page, 'class');
      await el('class-galecarver').click();
      const groundwire = cell('sortie-spec', '2');
      await painted('.dr-spec-strip .dr-art');
      await groundwire.click();
      await page.mouse.move(0, 0);
      await checkTip(groundwire);
      await shot('sortie-spec-hover');
      assert.equal(await selected('sortie-spec'), '2');
      const previews = page.locator('.dr-preset .dr-skill-preview');
      const previewIds = () => previews.locator('.dr-art').evaluateAll(ns => ns.map(n => n.dataset.icon.slice(6)));
      await painted('.dr-skill-preview .dr-art');
      const skills = ['gale.gw.warpost', 'gale.gw.lash', 'gale.gw.palm', 'gale.gw.borne'];
      assert.deepEqual(await previewIds(), skills);
      await checkTip(previews.first());
      await shot('sortie-recommended-hover');
      await groundwire.focus();
      await page.keyboard.press('Tab');
      assert.ok(await previews.first().evaluate(n => document.activeElement === n));
      await checkTip(previews.first(), 'focus');
      // Edit a named copy and verify that the swapped identities and selection persist in Sortie.
      if (locale === 'en') {
        await page.getByRole('button', { name: 'Edit in Class Skills' }).click();
        await page.getByRole('button', { name: 'New preset', exact: true }).click();
        await page.getByLabel('Preset name', { exact: true }).fill('Storm pair');
        await page.locator('.dr-preset').evaluate(panel => { panel.scrollTop = 0; });
        await checkTip(cell('skill-1', skills[1]));
        await shot('preset-edit-hover');
        await cell('skill-1', skills[1]).click();
        await el('preset-a2').click();
        assert.equal(await selected('skill-2'), skills[0]);
        await page.getByRole('button', { name: 'Delete', exact: true }).click();
        await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).click();
        assert.equal(await el('preset-name').inputValue(), 'Storm pair');
        await page.getByRole('button', { name: 'Use for Sortie' }).click();
        await el('tab-play').click();
        const custom = el('preset-select').getByRole('tab', { name: 'Storm pair' });
        assert.equal(await custom.getAttribute('aria-selected'), 'true');
        assert.equal(await custom.locator('.dr-skill-art').count(), 4);
        assert.deepEqual(await previewIds(), [skills[1], skills[0], ...skills.slice(2)]);
        await el('preset-select').getByRole('tab', { name: 'Recommended' }).click();
        assert.deepEqual(await previewIds(), skills);
      }
      assert.deepEqual(errors, []);
      console.log(`${locale} ${width}x${height}: painted choices, hover, keyboard, swap, disabled reason and Sortie slots verified.`);
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
