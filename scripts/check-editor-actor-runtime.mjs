// Run with node --import tsx scripts/check-editor-actor-runtime.mjs and a live development server.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createHash } from 'node:crypto';
import { createServer, request } from 'node:http';
import { tmpdir } from 'node:os';
import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { installContent } from '../src/content.ts';
import { units } from '../src/objects/install.ts';
import { startHost } from '../src/server/transport.ts';
import { loadAssets } from '../src/server/http.ts';
import { parseCli } from '../src/server/cli.ts';
import { lanDefines } from '../scripts/lan-compatibility.mjs';
const editorOrigin = new URL(process.env.DR_EDITOR_URL ?? 'http://127.0.0.1:5173').origin;
const hash = (b) => createHash('sha256').update(b).digest('hex');
const data = [],
  views = [],
  acc = [];
let off = 0;
function field(arr, type, componentType, extra = {}) {
  const bytes = Buffer.from(arr.buffer);
  views.push({ buffer: 0, byteOffset: off, byteLength: bytes.length });
  data.push(bytes);
  off += bytes.length;
  while (off % 4) {
    data.push(Buffer.alloc(1));
    off++;
  }
  acc.push({
    bufferView: views.length - 1,
    type,
    componentType,
    count: arr.length / { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 }[type],
    ...extra,
  });
  return acc.length - 1;
}
const pos = field(new Float32Array([-0.4, 0, 0, 0.4, 0, 0, 0, 1.5, 0]), 'VEC3', 5126, {
    min: [-0.4, 0, 0],
    max: [0.4, 1.5, 0],
  }),
  joints = field(new Uint16Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]), 'VEC4', 5123),
  weights = field(new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]), 'VEC4', 5126),
  times = field(new Float32Array([0, 0.5, 1]), 'SCALAR', 5126, { min: [0], max: [1] }),
  rot = field(new Float32Array([0, 0, 0, 1, 0, 0, Math.sin(0.4), Math.cos(0.4), 0, 0, 0, 1]), 'VEC4', 5126);
const doc = {
  asset: { version: '2.0' },
  scene: 0,
  scenes: [{ nodes: [0, 2] }],
  nodes: [
    { name: 'DR_QA_root', children: [1] },
    { name: 'DR_QA_hand' },
    { name: 'DR_QA_imported_mesh', mesh: 0, skin: 0 },
  ],
  meshes: [
    { primitives: [{ attributes: { POSITION: pos, JOINTS_0: joints, WEIGHTS_0: weights }, material: 0 }] },
  ],
  materials: [{ doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [1, 0.2, 0.1, 1] } }],
  skins: [{ joints: [0, 1] }],
  animations: [
    {
      name: 'retired-root',
      samplers: [{ input: times, output: rot }],
      channels: [{ sampler: 0, target: { node: 0, path: 'rotation' } }],
    },
    {
      name: 'cast',
      samplers: [{ input: times, output: rot }],
      channels: [{ sampler: 0, target: { node: 1, path: 'rotation' } }],
    },
  ],
  buffers: [{ byteLength: off }],
  bufferViews: views,
  accessors: acc,
};
const text = Buffer.from(JSON.stringify(doc)),
  n = (text.length + 3) & ~3,
  blob = Buffer.alloc(28 + n + off);
blob.write('glTF');
blob.writeUInt32LE(2, 4);
blob.writeUInt32LE(blob.length, 8);
blob.writeUInt32LE(n, 12);
blob.write('JSON', 16);
blob.fill(32, 20, 20 + n);
text.copy(blob, 20);
blob.writeUInt32LE(off, 20 + n);
blob.writeUInt32LE(0x004e4942, 24 + n);
Buffer.concat(data).copy(blob, 28 + n);
const digest = hash(blob),
  model = 'glb.' + digest,
  clip = model + '/1',
  path = 'assets/models/' + digest + '.glb';
installContent();
const unit = structuredClone(units().get(process.env.DR_ACTOR_CLASS==='tank'?'tank':'mage'));
const modelCopy = 'model.qa-combat-copy';
Object.assign(unit, { model: modelCopy, motions: { idle: clip, attack: clip, walk: clip, run: clip } });
unit.animation={initial:'locomotion',states:[{id:'locomotion',name:'QA',motion:{kind:'motion',id:clip},speed:1.1}],edges:[]};
const project = {
  version: 1,
  axes: [],
  objects: [unit],
  modelAssets: [{id:modelCopy,name:'QA combat copy',source:{kind:'model',id:model}}],
  models: [
    {
      id: model,
      hash: digest,
      name: 'qa',
      bones: ['DR_QA_root', 'DR_QA_hand'],
      motions: [{ id: clip, name: 'cast', duration: 1 }],
    },
  ],
};
const bundle = (
  await build({
    entryPoints: ['src/main.ts'],
    bundle: true,
    write: false,
    target: 'es2022',
    format: 'esm',
    define: { ...(await lanDefines()), DUNGEONRUSH_REFERENCE_GALLERY: 'false', DUNGEONRUSH_PAGES: 'false' },
    plugins: [
      {
        name: 'qa-project',
        setup(b) {
          // Test both backends in an isolated renderer probe. Production launches stay WebGPU.
          b.onLoad({filter:/[\\/]src[\\/]main\.ts$/},async ({path})=>{
            const source=await readFile(path,'utf8');
            assert.ok(source.includes('createCanvasView(canvas)'));
            return {loader:'ts',contents:source.replace('createCanvasView(canvas)',"createCanvasView(canvas,'tool')")};
          });
          b.onLoad({ filter: /server-project\.json$/ }, () => ({
            loader: 'json',
            contents: JSON.stringify(project),
          }));
        },
      },
    ],
  })
).outputFiles[0].contents;
const root = await mkdtemp(join(tmpdir(), 'dr-model-lan-'));
await mkdir(join(root, 'assets/models'), { recursive: true });
await writeFile(join(root, path), blob);
const html = Buffer.from('<!doctype html><title>GLB transport probe</title>');
await writeFile(join(root, 'index.html'), html);
await writeFile(join(root, 'manifest.json'), JSON.stringify({ [path]: digest, 'index.html': hash(html) }));
const ip = '127.0.0.1';
const lan = await startHost(
  parseCli(['--host', ip, '--port', '0', '--code', 'ABCDEF'], {}),
  await loadAssets(root),
  { manual: true },
);
const lanURL = `http://${ip}:${lan.port}/${path}`;
const receipt = await fetch(lanURL);
assert.equal(receipt.status, 200);
assert.equal(hash(Buffer.from(await receipt.arrayBuffer())), digest);
console.log('LAN asset verified', ip, blob.length, digest.slice(0, 12));
const server = createServer((req, res) => {
  const p = req.url.split('?')[0];
  if (p === '/build/main.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript' });
    res.end(bundle);
    return;
  }
  if (p === '/' + path) {
    void fetch(lanURL).then(async (r) => {
      res.writeHead(r.status, { 'Content-Type': 'model/gltf-binary' });
      res.end(Buffer.from(await r.arrayBuffer()));
    });
    return;
  }
  const u = request(editorOrigin + req.url, (r) => {
    res.writeHead(r.statusCode, r.headers);
    r.pipe(res);
  });
  u.on('error', () => res.end());
  req.pipe(u);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const b = await chromium.launch({
  channel: process.env.DR_BROWSER || 'msedge',
  args: ['--enable-unsafe-webgpu', '--enable-unsafe-swiftshader'],
});
try {
  for (const backend of ['webgpu', 'webgl']) {
    const c = await b.newContext({ viewport: { width: 800, height: 600 } }),
      p = await c.newPage();
    const errors = [];
    const missing=new Set();
    p.on('response',r=>{if(!r.ok()&&r.status()>=400)missing.add(new URL(r.url()).pathname);});
    p.on('pageerror', (e) => { if(!errors.length)console.error(e.stack?.slice(0,480));errors.push(e.message); });
    p.on('console', (m) => {
      if (/dungeon entry failed|scene texture|shader error/i.test(m.text()))console.log(m.text().slice(0,500));
    });
    await p.addInitScript(() => {
      window.scenes = [];
      window.__THREE_DEVTOOLS__ = new EventTarget();
      window.__THREE_DEVTOOLS__.addEventListener('observe', (e) => {
        if (e.detail.isScene) window.scenes.push(e.detail);
      });
    });
    await p.goto(`http://127.0.0.1:${server.address().port}/?backend=${backend}`, {
      waitUntil: 'domcontentloaded',
    });
    await p.waitForFunction(() => !!window.__omGame, undefined, { timeout: 120000 });
    await p.evaluate(() => window.focus());
    assert.equal(
      await p.evaluate(unitClass =>
        window.__omGame.sendAction('startRun', {
          dungeonId:'gw.courtyard',
          classKey: unitClass,
          role: unitClass==='tank'?'tank':'dps',
          partyMode: 'solo',
          depth: 1,
          autoplay: true,
          seed: 242,
        }),
      unit.id,
      ),
      true,
    );
    await p.waitForFunction(()=>!!window.__omGame.getState().run,undefined,{timeout:180000});
    await p.waitForFunction(
      () => !!window.scenes.map((s) => s.getObjectByName('DR_QA_imported_mesh')).find(Boolean),
      undefined,
      { timeout: 120000 },
    );
    await p.evaluate(() => {
      window.actorFrames = [];
      // The loading scene may be discarded before the first presented frame.
      const seen = new WeakSet();
      const attach = () => {
        for (const scene of window.scenes) {
          const mesh=scene.getObjectByName('DR_QA_imported_mesh');
          if(!mesh||seen.has(mesh))continue;
          seen.add(mesh);
          window.qaMesh=mesh;
          mesh.onAfterRender = () => {
            window.actorFrames.push(mesh.skeleton.bones[1].quaternion.z);
            if (window.actorFrames.length > 600) window.actorFrames.shift();
          };
        }
        requestAnimationFrame(attach);
      };
      attach();
    });
    try {
      await p.waitForFunction(
        () => window.actorFrames.length>=3 &&
          Math.max(...window.actorFrames)-Math.min(...window.actorFrames)>0.001,
        undefined,{timeout:180000});
    }catch(e){
      console.log('missing',Array.from(missing).slice(0,16));
      if(process.env.DR_REPORT)await p.screenshot({path:join(process.env.DR_REPORT,'actor-'+backend+'.png')});
      console.log(backend,await p.evaluate(()=>({frames:window.actorFrames.slice(-6),
        rotation:window.qaMesh.skeleton.bones.map(b=>b.quaternion.z),visible:window.qaMesh.visible,
        text:document.body.innerText.slice(0,220),sceneCount:window.scenes.length,
        ancestors:(()=>{const r=[];for(let a=window.qaMesh;a;a=a.parent)r.push([a.name,a.visible]);return r;})(),
        run:window.__omGame.getState().run?.phase,renderer:document.querySelector('#game').dataset.renderer})));
      throw e;
    }
    console.log(
      backend,
      await p.evaluate(() => ({
        renderer: document.querySelector('#game').dataset.renderer,
        draws: window.actorFrames.length,
        rotationSpan: Math.max(...window.actorFrames) - Math.min(...window.actorFrames),
        classKey: window.__omGame.getState().run.classKey,
      })),
      errors,
    );
    assert.deepEqual(errors, []);
    assert.equal(
      await p.locator('#game').getAttribute('data-renderer'),
      backend==='webgl'?'webgl2':'webgpu',
    );
    await c.close();
  }
} finally {
  await b.close();
  server.closeAllConnections();
  await new Promise((ok) => server.close(ok));
  await lan.close();
}
