// Sample the original lighting dome, which uses ground bounce below the horizon and has no visible sun disk.
// The upstream file is read only. Expose its private skyEnvironment function in the offline bundle.
// Usage: node scripts/scene-bake/golden-env.mjs /path/to/StarKnightt__golden-line
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = resolve(process.argv[2]);
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
  import * as T from 'three/webgpu'; import { uv,vec3,cos,sin } from 'three/tsl';
  import { createAtmosphere } from '@gold/src/render/atmosphere.js';
  import { createNoiseTextures } from '@gold/src/render/noise-textures.js';
  import { createTimeOfDay } from '@gold/src/render/timeofday.js';
  window.bake = async () => {
    const r=new T.WebGPURenderer({forceWebGL:true,preserveDrawingBuffer:true}); await r.init(); r.setSize(512,256);
    const sky=createAtmosphere({renderer:r,scene:new T.Scene(),textures:createNoiseTextures()});
    sky.apply(createTimeOfDay({start:.24}).params);
    const az=uv().x.sub(.5).mul(2*Math.PI),el=uv().y.sub(.5).mul(Math.PI);
    const m=new T.MeshBasicNodeMaterial();m.colorNode=sky.skyEnvironment(vec3(cos(az).mul(cos(el)),sin(el),sin(az).mul(cos(el)))).div(8);
    const s=new T.Scene();s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));
    const c=new T.OrthographicCamera(-1,1,1,-1,.1,10);c.position.z=1;r.render(s,c);
    return r.domElement.toDataURL('image/webp',.94).split(',')[1];
  };`,
  },
  alias: { '@gold': root },
  nodePaths: [resolve('node_modules')],
  bundle: true,
  write: false,
  plugins: [
    {
      name: 'field-irradiance',
      setup(b) {
        b.onLoad({ filter: /\/render\/atmosphere\.js$/ }, async ({ path }) => {
          const s = await readFile(path, 'utf8');
          if (!s.includes('skyColor: skyVisible,')) throw Error('Expected the pinned Golden Line atmosphere');
          return {
            contents: s.replace('skyColor: skyVisible,', 'skyColor: skyVisible, skyEnvironment,'),
            loader: 'js',
          };
        });
      },
    },
  ],
});
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
try {
  const p = await browser.newPage();
  await p.goto('about:blank');
  await p.addScriptTag({ content: bundle.outputFiles[0].text });
  await writeFile(
    'public/scenes/golden-ibl.webp',
    Buffer.from(await p.evaluate(() => window.bake()), 'base64'),
  );
} finally {
  await browser.close();
}
