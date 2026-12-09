// Offline only. Execute with paths to the two pinned checkouts. No screenshot is used as a game texture.
// adapted from StarKnightt/golden-line/src/render/atmosphere.js at 279ad16b35cb5518c3bb581a433df336e0761625
// adapted from Leonxlnx/unsung-vale/src/engine/pipeline.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import routeTextures from '../../assets/route-textures.json' with {type:'json'};
const [gold, vale, mode] = process.argv.slice(2);
const q = JSON.stringify;
const pipeline = await readFile(vale + '/src/engine/pipeline.js', 'utf8');
const disc = pipeline.slice(
  pipeline.indexOf('  vec4 s = sampleSkySmooth(rd);'),
  pipeline.indexOf('  outColor = vec4(col, 1.0);'),
);
const waterText = await readFile(vale + '/src/world/water.js', 'utf8');
const waves = waterText.split('const WAVE_BAKE = /* glsl */ `')[1].split('`;')[0];
const leafText = await readFile(vale + '/src/world/flora/leafAtlas.js', 'utf8');
const cluster = leafText.split('const CLUSTER = /* glsl */ `')[1].split('`;')[0];
const bundle = await build({
  entryPoints: [fileURLToPath(new URL(mode === 'gold' ? './gold-browser.js' : './vale-browser.js', import.meta.url))],
  alias: { '@vale': vale, '@gold': gold },
  define: {
    VALE_SOLAR_DISC: q(disc),
    VALE_WAVE_BAKE: q(waves.replace('height(vUv));', '1.);')),
    VALE_LEAF_BAKE: q(
      cluster.replace(
        'outColor = vec4(mix(mean, col, step(0.01, alpha)), alpha);',
        'outColor = vec4(pow(mix(mean, col, step(0.01, alpha)),vec3(1./2.2)), alpha);',
      ),
    ),
  },
  bundle: true,
  write: false,
  nodePaths: [resolve('node_modules')],
  logLevel: 'silent',
});
const b = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage();
  p.on('console', (m) => console.log(m.type(), m.text()));
  await p.exposeFunction('savePic', (n, d) => {
    const pack=Object.entries(routeTextures).find(([,names])=>names.includes(n))?.[0];
    return writeFile((pack?`public/hd/${pack}/`:'public/scenes/')+n+'.webp',Buffer.from(d,'base64'));
  });
  await p.goto('about:blank');
  await p.addScriptTag({ content: bundle.outputFiles[0].text });
  await p.evaluate(() => window.bake());
} finally {
  await b.close();
}
