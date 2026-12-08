import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';
const server = spawn(process.execPath, ['scripts/serve.mjs', 'dist'], {
  env: { ...process.env, PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  const [line] = await once(createInterface({ input: server.stdout }), 'line', { signal: AbortSignal.timeout(10000) });
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(line.match(/http:\/\/localhost:\d+\//)[0]);
  await page.waitForFunction(() => !!window.__omGame?.getState());
  const action = (name, arg = {}) => page.evaluate(([n, a]) => window.__omGame.sendAction(n, a), [name, arg]);
  const folio = page.locator('[data-k="folio"]:visible');
  const check = async () => {
    await folio.waitFor();
    assert.equal(await folio.locator('select').count(), 0);
    await folio.getByRole('tab', { name: 'Answers' }).click();
    await folio.getByRole('tab', { name: 'Places' }).click();
  };
  await action('hubSelect', { tab: 'folio' });
  await check();
  await action('hubSelect', { tab: 'settings' });
  await page.getByRole('button', { name: 'Open the Folio' }).click();
  await check();
  await action('startRun', { role: 'healer', depth: 1, partyMode: 'party', seed: 242, dungeonId: 'dg.emberfall' });
  await action('pause');
  await page.getByRole('button', { name: 'Folio', exact: true }).click();
  await check();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Open the Folio' }).click();
  await check();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'Open the Folio' }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    'folio-open-paths / folio-no-select: hub tab, hub settings, pause root, pause settings, return paths passed',
  );
} finally {
  await browser?.close();
  server.kill();
}
