import { reviewGallery } from './skill-review-gallery.mjs';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, extname, join, sep } from 'node:path';
import { once } from 'node:events';
const root = resolve('public'),
  out = resolve(process.env.DR_REVIEW_OUT ?? 'playtest-out/skill-review');
await mkdir(out, { recursive: true });
const args = process.argv.slice(2);
const bundle = (
  await build({
    stdin: {
      contents: `import * as stage from './scripts/skill-review-stage';window.stage=stage;`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: 'esm',
    write: false,
    logLevel: 'silent',
  })
).outputFiles[0].contents;
const server = createServer(async (req, res) => {
  let path = new URL(req.url, 'http://local').pathname;
  if (path === '/') return res.end('<script type=module src="/stage.js"></script>');
  if (path === '/stage.js') {
    res.setHeader('content-type', 'text/javascript');
    return res.end(bundle);
  }
  try {
    const f = resolve(root, '.' + decodeURIComponent(path));
    if (!f.startsWith(root + sep)) throw Error();
    const bytes = await readFile(f);
    res.setHeader(
      'content-type',
      {
        '.mjs': 'text/javascript',
        '.js': 'text/javascript',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.json': 'application/json',
      }[extname(f)] ?? 'application/octet-stream',
    );
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--enable-unsafe-swiftshader', '--disable-gpu-watchdog', '--ignore-gpu-blocklist'],
});
const records = [];
try {
  let page;
  async function open() {
    await page?.close();
    page = await browser.newPage();
    page.on('pageerror', (e) => console.error(e.message));
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.waitForFunction(() => window.stage);
  }
  await open();
  const all = args.length ? args : await page.evaluate(() => window.stage.ids);
  for (const [i, id] of all.entries()) {
    if (i && i % 65 === 0) await open();
    try {
      const { image, ...row } = await page.evaluate((id) => window.stage.capture(id), id);
      await writeFile(join(out, id + '.webp'), Buffer.from(image.split(',')[1], 'base64'));
      records.push(row);
    } catch (e) {
      records.push({ id, error: e.message });
      console.error(id, e.message.slice(0, 300));
    }
    if ((i + 1) % 25 === 0) {
      await writeFile(join(out, 'review.json'), JSON.stringify(records));
      console.log(i + 1, '/', all.length);
    }
  }
  await writeFile(join(out, 'review.json'), JSON.stringify(records));
  await reviewGallery(out, records);
  console.log(records.length, 'reviewed;', records.filter((r) => !r.ok).length, 'not fired');
} finally {
  await browser.close();
  server.close();
}
