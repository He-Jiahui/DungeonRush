import { serveViewArt } from './view-art-files.mjs';
// Real actor shader, fixed-camera comparisons, and alternating 19-body frame samples.
// Pass a base src checkout (e.g. git archive BASE -- src) and an evidence directory.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const [base, out] = process.argv.slice(2);
assert.ok(base && out, 'usage: node scripts/check-worldview.mjs BASE_DIRECTORY EVIDENCE_DIRECTORY');
await mkdir(out, { recursive: true });
const skinned = new Set([
  'mob.tide.wisp',
  'boss.dross.add.mite',
  'boss.vharn.add.cinder',
  'boss.ysolde.add.reflection',
  'boss.eclipsed.add.mote',
]);
const roster = Object.keys(JSON.parse(await readFile('tests/worldview/roster.json', 'utf8'))).filter(
  (id) => !skinned.has(id),
);
assert.equal(roster.length, 28);
const files = {};
for (const [key, root] of [
  ['base', base],
  ['tip', '.'],
])
  files[key] = (
    await build({
      entryPoints: [root + '/src/view/dev/harness.ts'],
      bundle: true,
      format: 'esm',
      target: 'es2022',
      write: false,
    })
  ).outputFiles[0].text
    .replace(/Math\.random\(\) \* 0xffffffff/gi, 'window.uuidRandom() * 0xffffffff')
    .replace(/Math\.random\(\) \* 4294967295/g, 'window.uuidRandom() * 4294967295');
const server = createServer((req, res) => {
  if (serveViewArt(req,res)) return;
  const [key, ext] = req.url.slice(1).split('.');
  if (ext === 'js') {
    res.setHeader('content-type', 'text/javascript');
    res.end(files[key]);
  } else {
    res.setHeader('content-type', 'text/html');
    res.end(`<!doctype html><body><link rel="icon" href="data:,"><script type="module" src="/${key}.js"></script>`);
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
const errors = [];
try {
  const snapshots = new Map();
  for (const key of ['base', 'tip'])
    for (const quality of ['low', 'high'])
      for (const dungeon of ['emberfall', 'reliquary', 'moonwake']) {
        const page = await browser.newPage({ viewport: { width: 720, height: 432 } });
        page.on('pageerror', (e) => {
          errors.push(String(e));
          console.error(e);
        });
        page.on('console', (m) => {
          if (m.type() === 'error') errors.push(m.text());
        });
        await page.addInitScript(() => {
          let uid = 19;
          window.uuidRandom = () => (uid = (Math.imul(uid, 1664525) + 1013904223) >>> 0) / 4294967296;
          let seed = 17;
          Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
        });
        await page.goto(`http://127.0.0.1:${server.address().port}/${key}`);
        await page.waitForFunction(() => window.__viewHarness);
        await page.evaluate(
          ({ quality, dungeon, ids }) => {
            const h = window.__viewHarness;
            h.start({ dungeonId: 'dg.' + dungeon, quality, autoplay: false, seed: 7 });
            const s = h.session,
              w = s.world;
            for (const e of [...w.hostiles()]) w.despawn(e.id);
            const room = w.layout.rooms.find((r) => dungeon === 'reliquary' ? r.kind === 'arena' : r.kind === 'pack' || r.kind === 'corridor');
            const center = room.center;
            for (const e of w.party()) e.brain = null;

            for (let i = 0; i < 14; i++) {
              const e = w.spawnEnemy(
                ids[i],
                { x: center.x + ((i % 7) - 3) * 1.8, z: center.z + Math.floor(i / 7) * 2 },
                { yaw: Math.PI },
              );
              e.brain = null;
              e.aggroRadius = 0;
            }
            w.party()
              .slice(1)
              .forEach((e, i) => w.teleport(e, { x: center.x + (i - 1.5) * 2, z: center.z - 2.8 }));
            h.pose({ x: center.x, z: center.z - 4, yaw: 0, pitch: 0.42, distance: 11, settle: 5 });
            h.view.render(0.2, 0.2, 1);
            h.view.render(0.2, 0.2, 1);
            h.frozen = true;
          },
          { quality, dungeon, ids: quality === 'low' ? roster.slice(0, 14) : roster.slice(14) },
        );
        const name = dungeon + '-' + quality;
        const shot = await page.screenshot({ path: `${out}/${name}-${key}-default.png` });
        if (key === 'base') snapshots.set(name, shot);
        else {
          console.log(name, 'default PNG identical:', shot.equals(snapshots.get(name)));
          const result = await page.evaluate(
            ({ measure }) => {
              const h = window.__viewHarness,
                w = h.session.world,
                v = h.view,
                gl = v.renderer.getContext();
              const skins = ['default', 'stone', 'ghost', 'ghost_water', 'ghost_fire'];
              const statuses = [
                'st.veiled',
                'st.mage.rimebound',
                'st.phased',
                'st.calcifying',
                'st.frozen',
                'st.petrified',
              ];
              const actors = [...w.party(), ...w.hostiles()];
              const reset = () =>
                actors.forEach((e) => {
                  e.visual = { ...e.visual, surface: undefined };
                  e.statuses = [];
                });
              const cycle = (shift) =>
                actors.forEach((e, i) => {
                  const j = i + shift;
                  e.visual = {
                    ...e.visual,
                    surface: {
                      skin: skins[j % 5],
                      rim: ['none', 'fullmoon', 'eclipse'][j % 3],
                      seams: 0.25,
                      tideline: 0.28,
                    },
                  };
                  e.statuses =
                    j % 9 < 6
                      ? [{ id: statuses[j % 9], stacks: 2, srcId: e.id, timeLeft: 5, duration: 5, tickLeft: 0 }]
                      : [];
                });
              const pixel = new Uint8Array(4);
              const frames = (n, active) => {
                for (let i = 0; i < n; i++) {
                  if (active) cycle(i);
                  else reset();
                  v.render(1 / 60, 1 / 60, 1);
                  // Include the completed draw in each sample, not just command submission.
                  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
                }
              };
              const programs = v.debugInfo().programs;
              frames(8, true);
              const after = v.debugInfo().programs;
              const samples = { plain: [], surfaces: [] };
              if (measure) {
                for (let i = 0; i < 10; i++) {
                  for (const active of i % 2 ? [true, false] : [false, true]) {
                    reset();
                    frames(2, active);
                    const t = performance.now();
                    frames(10, active);
                    samples[active ? 'surfaces' : 'plain'].push((performance.now() - t) / 10);
                  }
                }
              }
              cycle(0);
              for (let i = 0; i < 12; i++) v.render(1 / 60, 1 / 60, 1);
              return { actors: actors.length, programs, after, samples };
            },
            { measure: quality === 'low' && dungeon === 'emberfall' },
          );
          console.log(name, JSON.stringify(result));
          assert.equal(result.actors, 19);
          assert.equal(result.programs, result.after);
          await page.screenshot({ path: `${out}/${name}-surfaces.png` });
          if (result.samples.plain.length) {
            const median = (arr) =>
              [...arr]
                .sort((a, b) => a - b)
                .slice(4, 6)
                .reduce((a, b) => a + b) / 2;
            const ratio = median(result.samples.surfaces) / median(result.samples.plain);
            await writeFile(out + '/timing.json', JSON.stringify({ ...result, ratio }, null, 2));
            console.log('Frame cost ratio', ratio);
            if (ratio > 1.1) process.exitCode = 1;
          }
          if (!shot.equals(snapshots.get(name))) process.exitCode = 1;
        }
        await page.close();
      }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}
