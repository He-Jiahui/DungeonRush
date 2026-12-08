// Inspect both build products and trap socket construction on every non-hosted entry path.
import { chromium } from 'playwright-core';
import { execFileSync, spawn } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
try {
  for (const pages of [true, false]) {
    const dir = '.cache/lan-entry-' + (pages ? 'pages' : 'local');
    execFileSync(process.execPath, ['scripts/build.mjs', ...(pages ? ['--pages'] : [])], {
      env: { ...process.env, DR_DIST: dir },
    });
    if (pages) {
      // Match the endpoint, not division by a minified identifier (e.g. total/ws.length).
      const transport = /WebSocket|\/ws(?=["'`/?#\s]|$)/;
      for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const path = entry.parentPath + '/' + entry.name;
        assert.ok(!path.endsWith('.map'), path);
        assert.doesNotMatch(await readFile(path, 'utf8'), transport, path);
      }
    }
    const port = 48000 + Math.floor(Math.random() * 12000),
      url = `http://127.0.0.1:${port}/`,
      server = spawn(process.execPath, ['scripts/serve.mjs', dir], {
        env: { ...process.env, PORT: String(port) },
        stdio: 'ignore',
      });
    try {
      for (let n = 0; n < 60; n++) {
        if (
          await fetch(url)
            .then((r) => r.ok)
            .catch(() => false)
        )
          break;
        await new Promise((r) => setTimeout(r, 60));
      }
      for (const hash of ['', '#join=ABCDEF', ...(!pages ? ['#join=STALE'] : [])]) {
        const page = await browser.newPage();
        try {
          await page.addInitScript(() => {
            window.socketCount = 0;
            window.WebSocket = class {
              constructor() {
                window.socketCount++;
                throw Error('Unexpected socket');
              }
            };
          });
          if (hash.endsWith('STALE')) {
            await page.route(url, async (r) => {
              const response = await r.fetch();
              await r.fulfill({
                response,
                body: (await response.text()).replace('<head>', '<head><meta name="dungeonrush-lan" content="1">'),
              });
            });
            await page.route('**/api/lan', (r) =>
              r.fulfill({ json: { protocol: 3, contentHash: 'old', catalogHash: 'old' } }),
            );
          }
          await page.goto(url + hash);
          if (!hash) await page.locator('[data-k=lan]').click();
          if (hash.endsWith('STALE')) await page.getByRole('button', { name: 'Reload', exact: true }).waitFor();
          else {
            await page.getByText(/LAN co-op needs a local-network environment/).waitFor();
            const field = page.getByLabel('Server address');
            assert.equal(await field.count(), pages ? 0 : 1);
            if (!pages) {
              await field.fill('http://bad.example/path');
              await page.getByRole('button', { name: 'Open server address' }).click();
              await page.getByText('Enter a valid server address.').waitFor();
              assert.equal(page.url(), url);
              assert.equal(await page.evaluate(() => window.socketCount), 0);
              const destination = 'http://127.0.0.1:47615/';
              await page.route(destination, (r) =>
                r.fulfill({ contentType: 'text/html', body: '<title>Host page</title>' }),
              );
              await field.fill('127.0.0.1:47615');
              await page.getByRole('button', { name: 'Open server address' }).click();
              await page.waitForURL(destination);
            }
          }
          assert.equal(await page.evaluate(() => window.socketCount), 0);
          assert.equal(await page.evaluate(() => location.hash), '');
          console.log('PASS', pages ? 'Pages' : 'ordinary', hash || 'hub', 'zero sockets');
        } finally {
          await page.close();
        }
      }
    } finally {
      server.kill();
    }
  }
} finally {
  await browser.close();
}
