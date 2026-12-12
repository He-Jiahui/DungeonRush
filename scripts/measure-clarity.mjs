// A fixed five-member party, eight enemies, and two area releases per second.
// node scripts/measure-clarity.mjs <output folder> [quality ...] [--webgpu]
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { serveViewArt } from './view-art-files.mjs';
import { nativeDecalMask } from './clarity-webgpu.mjs';
const gpu = process.argv.includes('--webgpu');
const qualities = process.argv.slice(3).filter(q => q !== '--webgpu');
const out = process.argv[2] ?? '.cache/clarity',
  dir = gpu ? '.cache/clarity-gpu-harness' : '.cache/clarity-harness';
await mkdir(out, { recursive: true });
await mkdir(dir, { recursive: true });
await build({
  entryPoints: ['src/view/dev/harness.ts'],
  bundle: true,
  format: 'esm',
  outfile: join(dir, 'harness.js'),
});
const js = await readFile(join(dir, 'harness.js'));
const server = createServer((req, res) => {
  if (req.url === '/harness.js') res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(js);
  else if (!serveViewArt(req,res))
    res
      .writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      .end(
        '<!doctype html><html><body><meta charset="utf-8"><link rel="icon" href="data:,"><script type="module" src="/harness.js"></script>',
      );
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
let browser;
const results = [],
  errors = [];
try {
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/?backend=' + (gpu ? 'webgpu' : 'webgl2'));
  await page.waitForFunction(() => !!window.__viewHarness, null, { timeout: 60000 });
  if (gpu) {
    await page.evaluate(() => {
      const native = window.__viewHarness.view.native;
      if (!native) throw Error('WebGPU required');
      native.device.addEventListener('uncapturederror', e => console.error(e.error.message));
    });
  } else {
    const lampProbe = await page.evaluate(() => window.__viewHarness.coverageProbe());
    await writeFile(join(out, 'near-camera-lamps.json'), JSON.stringify(lampProbe, null, 2));
    if (lampProbe.nearVisible || !lampProbe.litPixels || lampProbe.share > lampProbe.budget)
      errors.push('Near camera or lamp coverage exceeded: ' + JSON.stringify(lampProbe));
  }
  for (const quality of qualities.length ? qualities : ['low', 'medium', 'high'])
    for (const scene of ['emberfall', 'steppe', 'reliquary', 'moonwake', 'tallowgate', 'crags']) {
      const data = await page.evaluate(
        async ({ quality, scene }) => {
          let visualSeed = 251;
          Math.random = () => {
            visualSeed = (Math.imul(1664525, visualSeed) + 1013904223) >>> 0;
            return visualSeed / 4294967296;
          };
          const h = window.__viewHarness;
          const ids = h.gallery({
            dungeonId: 'dg.' + scene,
            classes: ['tank', 'dps', 'healer', 'mage', 'rogue'],
            enemies: Array(8).fill('boss.dross.add.mite'),
            quality,
            enemyDist: 9,
          });
          await Promise.all([h.sceneryReady(), h.view.entryReady()]);
          const s = h.session,
            p = s.player,
            w = s.world;
          const yaw = p.yaw;
          h.camera(yaw, 0.45, 8.5, 6);
          p.inCombat = true;
          const site = (side, ahead) =>
            w.nearestWalkable(
              {
                x: p.pos.x + Math.sin(yaw) * ahead + Math.cos(yaw) * side,
                z: p.pos.z + Math.cos(yaw) * ahead - Math.sin(yaw) * side,
              },
              1,
            );
          const at = site(2.2, 5.8),
            other = site(-2.2, 5.8),
            r = 1.3;
          for (const e of w.hostiles())
            if (e.defId !== 'boss.dross.add.mite' || Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) > 18)
              w.despawn(e.id);
          const second = w.spawnZone({
            ownerId: ids['boss.dross.add.mite'],
            abilityId: 'boss.dross.spit',
            team: 'hostile',
            pos: other,
            yaw,
            def: { type: 'zone', at: 'self', shape: { kind: 'circle', radius: r }, delay: 5, duration: 0, onTick: [] },
          });
          const zone = w.spawnZone({
            ownerId: ids['boss.dross.add.mite'],
            abilityId: 'boss.vharn.burden',
            team: 'hostile',
            pos: at,
            yaw,
            def: { type: 'zone', at: 'self', shape: { kind: 'circle', radius: r }, delay: 5, duration: 0, onTick: [] },
          });
          h.settings = {
            ...h.settings,
            reduceFlash: quality === 'low',
            reduceMotion: quality === 'low',
            fxDensity: quality === 'low' ? 'essential' : 'focus',
            numberMode: 'all',
          };
          h.view.applySettings(h.settings);
          const max = {
            burstDecorative: 0,
            brightPixelShare: 0,
            numbersVisible: 0,
            numbersSpawnPer250ms: 0,
            signatureMeshes: 0,
          };
          for (let i = 0; i < 64; i++) {
            if (i % 30 === 0) {
              for (const [j, who] of w.party().entries()) {
                const abilityId =
                  who.abilities.find((x) => x.def.hudTags?.includes('aoe_damage'))?.def.id ?? who.abilities[0].def.id;
                h.view.handleEvents([
                  { type: 'abilityRelease', id: who.id, abilityId, aimPoint: at, pos: who.pos, yaw, feel: 'medium' },
                  ...w
                    .hostiles()
                    .slice(0, 8)
                    .map((t) => ({
                      type: 'damage',
                      srcId: who.id,
                      targetId: t.id,
                      amount: 12,
                      absorbed: 0,
                      crit: j === 0,
                      school: 'physical',
                      pos: t.pos,
                      feel: 'medium',
                      abilityId,
                    })),
                ]);
              }
            }
            h.frames(1);
            const stats = h.renderInfo().vfx;
            for (const k of Object.keys(max)) max[k] = Math.max(max[k], stats[k]);
          }
          if (h.view.native) {
            for (let i = 0; i < 4; i++) {
              await new Promise(requestAnimationFrame);
              h.frames(1, 0);
              await h.view.native.waitForSubmittedWork();
            }
          }
          const samples = [];
          for (const [origin, required] of [
            [at, 4.5],
            [other, 3],
          ])
            for (let i = 0; i < 64; i++) {
              const a = (i * Math.PI) / 32;
              const project = (d) =>
                h.view.worldToScreen?.({ x: origin.x + d * Math.sin(a), z: origin.z + d * Math.cos(a) }, 0.05) ??
                h.view.project({ x: origin.x + d * Math.sin(a), z: origin.z + d * Math.cos(a) }, 0.05);
              const peer = origin === at ? other : at;
              const covered = [r - 0.1, r + 0.3].some(
                (d) => Math.hypot(origin.x + d * Math.sin(a) - peer.x, origin.z + d * Math.cos(a) - peer.z) < r + 0.41,
              );
              samples.push([project(r - 0.1), project(r + 0.3), required, covered]);
            }
          return {
            backend: h.canvas.dataset.renderer,
            worldSize: h.view.native && [h.view.native.world.width, h.view.native.world.height],
            samples,
            zone: zone.id,
            quality,
            scene,
            party: w.party().length,
            enemies: w.hostiles().length,
            stats: h.renderInfo().vfx,
            max,
          };
        },
        { quality, scene },
      );
      const png = await page.screenshot({ path: join(out, scene + '-' + quality + '.png') });
      // Depth witness: an unlit green swatch on the *same* conformed decal geometry answers
      // whether each reference point is floor or actor/prop. It never participates in the measured frame.
      const maskPath = join(out, scene + '-' + quality + '-depth.png');
      let mask;
      if (gpu) {
        mask = Buffer.from(await page.evaluate(nativeDecalMask), 'base64');
        await writeFile(maskPath, mask);
      } else {
        await page.evaluate(() => {
          const h = window.__viewHarness,
            v = h.view,
            restore = [];
          for (const slot of v.decals.slots) {
            const m = slot.mesh,
              mat = m.material;
            if (!m.visible || !mat.uniforms.uHostile.value || mat.uniforms.uShape.value.x !== 1.3) continue;
            const probe = mat.clone();
            probe.fragmentShader =
              probe.fragmentShader.slice(0, probe.fragmentShader.indexOf('void main() {')) +
              'void main(){gl_FragColor=vec4(0.,1.,0.,1.);}';
            m.material = probe;
            restore.push([m, mat, probe]);
          }
          v.renderer.render(v.scene, v.rig.camera);
          for (const [m, mat, p] of restore) {
            m.material = mat;
            p.dispose();
          }
        });
        mask = await page.screenshot({ path: maskPath });
      }
      const metrics = await page.evaluate(
        async ({ img, mask, samples }) => {
          const im = new Image();
          im.src = 'data:image/png;base64,' + img;
          await im.decode();
          const c = document.createElement('canvas');
          c.width = im.width;
          c.height = im.height;
          const ctx = c.getContext('2d');
          ctx.drawImage(im, 0, 0);
          const { data: d } = ctx.getImageData(0, 0, c.width, c.height);
          const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          const l = (x, y) => {
            const k = 4 * (Math.round(y) * c.width + Math.round(x));
            return 0.2126 * lin(d[k]) + 0.7152 * lin(d[k + 1]) + 0.0722 * lin(d[k + 2]);
          };
          im.src = 'data:image/png;base64,' + mask;
          await im.decode();
          // World depth follows internal resolution; samples use display pixels.
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(im, 0, 0, c.width, c.height);
          const md = ctx.getImageData(0, 0, c.width, c.height).data;
          const floor = (p) => {
            const k = 4 * (Math.round(p.y) * c.width + Math.round(p.x));
            return md[k + 1] > 245 && md[k] < 12 && md[k + 2] < 12;
          };
          let occluded = 0,
            peerFootprint = 0;
          const ratios = [];
          const perTier = {};
          const fails = [];
          for (const [a, b, required, covered] of samples) {
            if (covered) {
              peerFootprint++;
              continue;
            }
            if (!a || !b || [a, b].some((p) => p.x < 4 || p.x >= c.width - 4 || p.y < 4 || p.y >= c.height - 4))
              continue;
            if (!floor(a) || !floor(b)) {
              occluded++;
              continue;
            }
            let rim = 0;
            for (let dx = -2; dx <= 2; dx++)
              for (let dy = -2; dy <= 2; dy++) rim = Math.max(rim, l(a.x + dx, a.y + dy));
            const bg = l(b.x, b.y);
            const ratio = (rim + 0.05) / (bg + 0.05);
            (perTier[required] ??= []).push(ratio);
            ratios.push(ratio);
            if (ratio < required) fails.push({ x: a.x, y: a.y, ratio, required });
          }
          ratios.sort((a, b) => a - b);
          return {
            occluded,
            peerFootprint,
            minimumByThreshold: Object.fromEntries(Object.entries(perTier).map(([k, rs]) => [k, Math.min(...rs)])),
            rimSamples: ratios.length,
            minimum: ratios[0],
            median: ratios[ratios.length >> 1],
            failed: fails.length,
            fails,
          };
        },
        { img: png.toString('base64'), mask: mask.toString('base64'), samples: data.samples },
      );
      delete data.samples;
      results.push({ ...data, metrics });
      console.log(JSON.stringify(results.at(-1)));
    }
} finally {
  await browser?.close();
  server.close();
  await writeFile(join(out, 'measurements.json'), JSON.stringify({ results, errors }, null, 2));
}
if (
  errors.length ||
  results.some(
    (r) =>
      r.metrics.failed ||
      r.metrics.rimSamples < 40 ||
      r.max.numbersVisible > 14 ||
      r.max.numbersSpawnPer250ms > 6 ||
      r.max.brightPixelShare > 0.18001,
  )
)
  process.exitCode = 1;
