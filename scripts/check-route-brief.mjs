// node --import tsx scripts/check-route-brief.mjs dist dg.reliquary
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';
import { setLocale, t } from '../src/i18n/index.ts';
import { routeBrief } from '../src/ui/routeBrief.ts';
import { scriptFor } from '../src/run/beats/scripts.ts';

const [build = 'dist', dungeonId = 'dg.reliquary'] = process.argv.slice(2);
const brief = routeBrief(dungeonId);
assert.ok(brief, `No graded objective for ${dungeonId}`);
setLocale('zh-CN');
const first = t('route.first', { job: t(brief.first.instruction) });
const reserve = t('route.reserve', { thread: t(brief.thread.label), n: 0, max: brief.max });
const server = spawn(process.execPath, ['scripts/serve.mjs', build], {
  env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  const [line] = await once(createInterface({ input: server.stdout }), 'line', { signal: AbortSignal.timeout(30000) });
  const port = /localhost:(\d+)/.exec(line)[1];
  browser = await chromium.launch({ channel: 'chrome', args: [
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
    ...(process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu'] : []),
  ] });
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1000, height: 720 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(90000);
  await page.addInitScript(() => localStorage.setItem('dungeonrush.profile.v1',
    JSON.stringify({ version: 1, settings: { quality: 'low' } })));
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
  await page.locator(`[data-k="dg-${dungeonId}"]`).click();
  await page.locator('[data-k="mode-solo"]').click();
  assert.ok((await page.locator('.dr-setup').innerText()).includes(first));
  await page.locator('[data-k="start"]').click();
  await page.locator('.dr-enter').waitFor();
  assert.ok((await page.locator('.dr-intro-card').innerText()).includes(first));
  await page.locator('.dr-enter').click();
  await page.locator('.dr-run').getByText(reserve, { exact: true }).waitFor();
  assert.ok((await page.locator('.dr-run-room').innerText()).includes(`1/${scriptFor(dungeonId).beats.length}`));
  console.log(`${dungeonId} · ${first} · ${reserve} · 正常入口通过`);
} finally {
  await browser?.close();
  server.kill();
}
