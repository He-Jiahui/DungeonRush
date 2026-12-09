// adapted from StarKnightt/golden-line/src/vegetation/impostor.js at 279ad16b35cb5518c3bb581a433df336e0761625
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
const dir = resolve(process.argv[2], 'src/vegetation');
const contents = `import * as T from 'three/webgpu';import {captureImpostors} from ${JSON.stringify(dir + '/impostor.js')};import {buildPrototype,PROTOS} from ${JSON.stringify(dir + '/treegen.js')};import {createFoliageAtlas,createBarkTexture} from ${JSON.stringify(dir + '/textures.js')};
window.bake=async()=>{const r=new T.WebGPURenderer();await r.init();const im=await captureImpostors(r,[0,2,4,6].map(i=>buildPrototype(PROTOS[i])),createFoliageAtlas(),createBarkTexture());const out={frames:im.frames};for(const name of ['normal','albedo']){const t=im[name].image,c=document.createElement('canvas');c.width=t.width;c.height=t.height;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(t.data),t.width,t.height),0,0);out[name]=c.toDataURL('image/webp',.85).split(',')[1];}return out;};`;
const bundle = await build({
  stdin: { contents, resolveDir: process.cwd() },
  nodePaths: [resolve('node_modules')],
  bundle: true,
  write: false,
});
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage();
  await p.route('http://localhost:41122/', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }),
  );
  await p.goto('http://localhost:41122/');
  await p.addScriptTag({ content: bundle.outputFiles[0].text });
  const o = await p.evaluate(() => window.bake());
  await writeFile('src/view/scenes/woods-frames.json', JSON.stringify(o.frames) + '\n');
  for (const n of ['albedo', 'normal'])
    await writeFile('public/hd/steppe-textures/woods-' + n + '.webp', Buffer.from(o[n], 'base64'));
} finally {
  await b.close();
}
