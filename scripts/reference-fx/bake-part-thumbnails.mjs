import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { writeFile, mkdir } from 'node:fs/promises';
const bundle = await build({
  stdin: {
    contents: `import {installContent} from './src/content';import {animatedThumb} from './src/objects/fxStage';installContent();window.bake=async id=>{const blob=await animatedThumb(id);return Array.from(new Uint8Array(await blob.arrayBuffer()));};`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
  logLevel: 'silent',
});
const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  await page.route('**/object-baker.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<script type="module" src="./baker.js"></script>' }),
  );
  await page.route('**/baker.js', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: Buffer.from(bundle.outputFiles[0].contents) }),
  );
  await page.goto((process.env.DR_EDITOR_URL || 'http://127.0.0.1:5173') + '/object-baker.html', {
    waitUntil: 'domcontentloaded',
    timeout: 90000,
  });
  await page.waitForFunction(() => typeof window.bake === 'function');
  await mkdir('public/objects/thumbs', { recursive: true });
  for (const key of ['slash', 'beam', 'ring', 'charge', 'pillar', 'burst']) {
    const bytes = await page.evaluate((id) => window.bake(id), key);
    await writeFile(`public/objects/thumbs/${key}.webp`, Buffer.from(bytes));
    console.log(key, bytes.length);
  }
} finally {
  await browser.close();
}
