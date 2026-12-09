/** Exercise the bundled glyph painter at 16 CSS pixels and the actual game at both HUD widths. */
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { spawn, execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import assert from 'node:assert/strict';
const dir = process.argv[2] ?? 'playtest-out/graphic-shell';
await mkdir(dir, { recursive: true });
const bundle = await build({
  stdin: {
    contents: `import {KITS} from './src/data';import {glyph,skillGlyphDef,gearGlyph} from './src/ui/glyphs';import {GRADE_ORDER} from './src/data/gear/budget';import {CSS_TEXT} from './src/ui/styles';window.graphic={KITS,glyph,skillGlyphDef,gearGlyph,GRADE_ORDER,CSS_TEXT};`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'iife',
});
const out = '.cache/graphic-game';
execFileSync(process.execPath, ['scripts/build.mjs'], {
  env: { ...process.env, DR_DIST: out },
  stdio: 'inherit',
});
const server = spawn(process.execPath, ['scripts/serve.mjs', out], {
  env: { ...process.env, PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  const line = await once(createInterface({ input: server.stdout }), 'line', {
      signal: AbortSignal.timeout(15000),
    }),
    port = String(line).match(/localhost:(\d+)/)[1];
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  const sheet = await browser.newPage({ viewport: { width: 1030, height: 800 }, deviceScaleFactor: 1 });
  await sheet.setContent(
    '<body style="margin:24px;background:#171c25;color:#e7e4d5;font:15px system-ui"><main></main></body>',
  );
  await sheet.addScriptTag({ content: bundle.outputFiles[0].text });
  const measurements = await sheet.evaluate(() => {
    const { KITS, glyph, skillGlyphDef, gearGlyph, GRADE_ORDER, CSS_TEXT } = window.graphic;
    const main = document.querySelector('main'),
      seen = new Map(),
      duplicates = [];
    let total = 0,
      milliseconds = 0;
    for (const { def, abilities } of KITS) {
      const row = document.createElement('section');
      row.style = 'display:flex;align-items:center;gap:6px;height:42px;';
      const title = document.createElement('b');
      title.style = 'width:105px';
      title.textContent = def.name;
      row.append(title);
      for (const a of abilities) {
        const recipe = skillGlyphDef(a),
          start = performance.now(),
          c = glyph(recipe, a.name, 16);
        milliseconds += performance.now() - start;
        row.append(c);
        const pix = c.toDataURL();
        if (seen.has(pix)) duplicates.push([seen.get(pix), a.id]);
        seen.set(pix, a.id);
        total++;
      }
      main.append(row);
    }
    const row = document.createElement('section');
    row.className = 'dr';
    row.style = 'position:relative;display:flex;gap:24px;padding:12px';
    document.body.append(row);
    const style = document.createElement('style');
    style.textContent = CSS_TEXT;
    document.head.append(style);
    for (const g of GRADE_ORDER) {
      const card = document.createElement('span');
      card.className = 'dr-r-' + g;
      const frame = document.createElement('span');
      frame.className = 'dr-item-glyph';
      frame.append(gearGlyph('helm', g, 'helm.tank', g, 'tank', g === 'orange' ? 1 : g === 'gold' ? 3 : 0));
      card.append(frame, g);
      row.append(card);
    }
    const cues = document.createElement('section');
    cues.style = 'display:flex;gap:18px;padding:16px';
    for (const mark of [
      'soak',
      'avoid',
      'stack',
      'spread',
      'crack',
      'breakBolt',
      'pin',
      'leap',
      'horn',
      'crown',
      'knot',
    ]) {
      const sample = document.createElement('span');
      sample.append(glyph({ layers: [{ mark, color: '#E8D9B1' }] }, mark, 24), mark);
      cues.append(sample);
    }
    document.body.append(cues);
    return { total, distinct: seen.size, duplicates, rasterAndCopyMs: milliseconds };
  });
  assert.equal(measurements.distinct, measurements.total, JSON.stringify(measurements.duplicates));
  console.log(measurements);
  const cdp = await sheet.context().newCDPSession(sheet);
  for (const type of ['none', 'deuteranopia', 'protanopia', 'tritanopia']) {
    await cdp.send('Emulation.setEmulatedVisionDeficiency', { type });
    await sheet.screenshot({ path: `${dir}/atlas-16-${type}.png`, fullPage: true });
  }
  await writeFile(dir + '/glyph-measurements.json', JSON.stringify(measurements, null, 2) + '\n');
  for (const width of [1280, 560]) {
    const page = await browser.newPage({ viewport: { width, height: width === 560 ? 720 : 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${port}`);
    await page.waitForFunction(() => !!window.__omGame);
    await page.locator('[data-k="tab-gear"]').click();
    const gearIcons = page.locator('.dr-eq-slot .dr-item-glyph > :is(canvas,.dr-art[data-loaded])');
    await gearIcons.nth(7).waitFor();
    assert.equal(await gearIcons.count(), 8);
    await page.screenshot({ path: `${dir}/gear-${width}.png` });
    await page.locator('[data-k="tab-play"]').click();
    await page.locator('[data-k="start"]').first().click();
    await page.locator('.dr-enter').click();
    const icons = page.locator('.dr-slot-icon [data-icon^="skill."][data-loaded]');
    await icons.nth(7).waitFor();
    assert.equal(await icons.count(), 8);
    const captions = page.locator('.dr-actionbar .dr-skill-tags[aria-hidden=false]');
    assert.equal(await captions.count(), 8);
    for (const row of await captions.all()) {
      const words = await row.locator('.dr-skill-chip:visible').evaluateAll(els => els.map(el => ({
        label: el.innerText.trim(), size: parseFloat(getComputedStyle(el).fontSize),
      })));
      assert.ok(words.length && words.every(word => word.label && word.size >= 11));
    }
    await page.screenshot({ path: `${dir}/hud-${width}.png` });
    assert.deepEqual(errors, []);
    console.log(`${width}px: eight slots, one readable caption per slot, no page errors`);
    await page.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
