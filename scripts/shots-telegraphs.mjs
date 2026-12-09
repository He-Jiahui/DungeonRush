// Deterministic MB-263 visual fixture. The normal combat view consumes registered abilities and live zones.
// Usage: node scripts/shots-telegraphs.mjs <output directory> [--essential] [--motion]
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { sceneFiles } from './scene-files.mjs';

const out = process.argv[2] ?? '.cache/telegraph-shots';
await mkdir(out, { recursive: true });
const baseline = process.argv.includes('--baseline');
const bundle = await build({
  stdin: {
    contents: `import './src/view/dev/harness';
  import {getAbility} from './src/core/registry'; window.ability = getAbility;
  ${baseline ? '' : "import {telegraphProbe} from './src/view/dev/telegraphProbe'; window.probe = telegraphProbe;"}`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  write: false,
});
const server = createServer(async (req, res) => {
  if (req.url === '/game.js')
    res.writeHead(200, { 'Content-Type': 'text/javascript' }).end(bundle.outputFiles[0].contents);
  else if (sceneFiles.includes(req.url.slice(1))) res.end(await readFile(join('public', req.url.slice(1))));
  else if (req.url === '/')
    res
      .writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' })
      .end(
        '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script type="module" src="/game.js"></script>',
      );
  else res.writeHead(404).end();
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser, readback;
const errors = [],
  shots = {};
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' || /GL_INVALID_|WebGL: INVALID_/.test(m.text()))
      errors.push(`${m.text()} (${m.location().url})`);
  });
  await page.addInitScript(() => {
    let seed = 263;
    Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  });
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.waitForFunction(() => !!window.__viewHarness);
  const stage = async (essential) => {
    const h = window.__viewHarness;
    h.settings = {
      ...h.settings,
      fxDensity: essential ? 'essential' : 'full',
      reduceFlash: essential,
      reduceMotion: essential,
    };
    h.start({
      dungeonId: 'dg.steppe',
      classKey: 'paladin',
      depth: 3,
      seed: 7,
      autoplay: false,
      companions: { dps: 'snarewright', dps2: 'mage' },
      quality: essential ? 'low' : 'medium',
    });
    await h.sceneryReady();
    const s = h.session,
      w = s.world,
      p = s.player;
    const at = { x: 216, z: 129.4 },
      yaw = Math.PI;
    // Enter the real Branding Ground to obtain its steer-the-bull encounter markers.
    for (const [i, e] of w.party().entries()) {
      e.brain = null;
      w.teleport(e, { x: at.x + (i ? 6 + i : 0), z: at.z + (i ? 3 + i : 0) }, yaw);
    }
    for (let i = 0; i < 4; i++) s.step();
    const bull = w.hostiles().find((e) => e.defId === 'boss.cinderhorn');
    if (!bull || !s.run.beat?.actors.length) throw Error('Branding Ground did not activate');
    for (const e of w.hostiles()) {
      e.brain = null;
      e.action = null;
    }
    w.teleport(bull, { x: at.x, z: at.z - 4.8 }, 0);
    bull.inCombat = p.inCombat = true;
    p.targetId = bull.id;
    bull.targetId = p.id;
    h.frozen = true;
    h.camera(yaw, 0.98, 10.3, 35);
    const hunter = w.party().find((e) => e.classKey === 'snarewright');
    if (!hunter) throw Error('Snarewright missing');
    const drop = (owner, id, pos) => {
      const ab = window.ability(id),
        def = ab.effects.find((e) => e.type === 'zone');
      const z = w.spawnZone({ ownerId: owner.id, team: 'party', abilityId: id, school: ab.school, pos, yaw, def });
      z.delayLeft = 0;
      z.tickLeft = 0.22;
      z.timeLeft = z.duration - 1;
      return z;
    };
    const bloom = drop(p, 'pal.sc.respite', p.pos);
    const trap = drop(hunter, 'snare.cask', { x: at.x + 1.3, z: at.z - 0.6 });
    window.fixture = { bloom, trap, bull, p, at, yaw };
    h.frames(2);
  };
  const essential = process.argv.includes('--essential');
  await page.evaluate(stage, essential);
  const still = async (name) => {
    shots[name] = await page.evaluate(() => {
      const h = window.__viewHarness,
        s = h.session;
      return {
        room: s.run.rooms[s.run.roomIndex].id,
        camera: h.view.debugState().camera,
        stats: h.view.stats(),
        zones: s.world.zones.map((z) => ({
          id: z.abilityId,
          kind: z.shape.kind,
          pos: z.shape.pos,
          radius: z.shape.radius,
          delayLeft: z.delayLeft,
          tickLeft: z.tickLeft,
        })),
        beat: s.run.beat.actors.map((a) => ({ kind: a.kind, x: a.x, z: a.z, lit: a.lit })),
        cast: window.fixture.bull.action?.abilityId,
        phase: window.fixture.bull.action?.phase,
        castFraction: window.fixture.bull.action
          ? window.fixture.bull.action.t / window.fixture.bull.action.duration
          : null,
        quality: h.settings.quality,
        density: h.settings.fxDensity,
        reducedMotion: h.settings.reduceMotion,
        attention: h.view.fx.clarity.attention.state,
        clock: h.view.time.value,
        signatures: h.view.fx.signatures.count,
      };
    });
    await page.screenshot({ path: join(out, name + '.png') });
  };
  await still('01-branding-ground');
  await page.evaluate(() => {
    const h = window.__viewHarness,
      { bull, p } = window.fixture;
    const ab = window.ability('boss.cinderhorn.2');
    const ok = h.session.world.tryUseAbility(bull, ab.id, { yaw: 0, point: p.pos, targetId: p.id });
    if (!ok || !bull.action?.telegraph) throw Error('Iron Horns did not start');
    bull.action.t = bull.action.duration * 0.34;
    h.frames(1);
  });
  await still('02-iron-horns-windup');
  await page.evaluate(() => {
    const h = window.__viewHarness,
      a = window.fixture.bull.action;
    a.t = a.duration * 0.88;
    h.frames(1);
  });
  await still('03-iron-horns-imminent');
  await page.evaluate(() => {
    const h = window.__viewHarness,
      { bull } = window.fixture;
    // Let World's real cast machine emit the release, then draw the first impact frames.
    h.frozen = false;
    h.frames(14);
    h.frozen = true;
    if (bull.action?.phase === 'windup') throw Error('Iron Horns did not release');
  });
  await still('04-iron-horns-impact');
  await page.evaluate(() => {
    const h = window.__viewHarness,
      { bull, p, bloom, trap, yaw } = window.fixture;
    const w = h.session.world;
    w.removeZone(bloom.id);
    w.removeZone(trap.id);
    // Same selected target, fixed pose and camera. Advance only the presentation clock for the second exposure.
    bull.action = null;
    p.hp = p.stats.maxHp;
    p.targetId = bull.id;
    h.frozen = false;
    h.frames(45, 1 / 60, 4);
    h.frozen = true;
    const bearing = Math.PI * 0.67;
    h.place(p.id, bull.pos.x - 3.2, bull.pos.z + 1.8, bearing);
    h.camera(bearing, 1.0, 8.8, 24);
    h.view.time.value = 0.2;
    h.frames(1);
  });
  await still('05-target-bearing-a');
  await page.evaluate(() => {
    const h = window.__viewHarness;
    h.view.time.value += 0.35;
    h.frames(1);
  });
  await still('06-target-bearing-b');
  if (!baseline) {
    readback = await page.evaluate(() => window.probe(window.__viewHarness.view.renderer));
    const { early, late, ring, lane, cone, stack, spreadEarly, spreadLate, friendly, rotation, reducedRotation } =
      readback;
    assert.ok(late > early + 3, 'The cast front must reach the interior sample');
    assert.ok(readback.placementHole === 0 && readback.placementOutside === 0, 'Player preview preserves safe areas');
    assert.ok(readback.placementRim > 80 && readback.contestedRim < readback.placementRim * .55, 'Player rim yields to danger');
    assert.ok(readback.arrowForward[0] > 80 && readback.arrowForward[1] === 0 &&
      readback.arrowReversed[0] === 0 && readback.arrowReversed[1] > 80, 'Reference arrow follows the threatened player');
    assert.ok(ring[0] === 0 && ring[1] > 0 && ring[2] === 0, 'Annulus must retain a safe hole and outside');
    for (const [inside, outside] of [lane, cone]) assert.ok(inside > 0 && outside === 0, 'Rotated hit footprint');
    assert.ok(stack === 0 && spreadEarly === 0 && spreadLate > 0, 'No-fill verbs / last 20% of spread');
    assert.ok(
      friendly[0] > friendly[1] && friendly[1] > 0 && friendly[2] === 0,
      'C1 halves and C0 clears the friendly interior',
    );
    assert.ok(
      Math.abs(rotation + 0.35 * 1.2) < 0.1 && Math.abs(reducedRotation) < 0.01,
      'Target handedness, speed and reduced motion',
    );
  }
  if (process.argv.includes('--motion')) {
    await page.reload();
    await page.waitForFunction(() => !!window.__viewHarness);
    await page.evaluate(stage, essential);
    const movie = await page.evaluate(async () => {
      const h = window.__viewHarness,
        { bull, p, at } = window.fixture,
        w = h.session.world;
      // Leave the cask armed while the real boss cast progresses through release.
      w.teleport(bull, { x: at.x, z: at.z - 6.3 }, 0);
      const panel = document.createElement('canvas');
      panel.width = 960;
      panel.height = 540;
      const ctx = panel.getContext('2d'),
        stream = panel.captureStream(0),
        track = stream.getVideoTracks()[0];
      const writer = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 2500000 });
      const chunks = [];
      writer.ondataavailable = (e) => chunks.push(e.data);
      const done = new Promise((resolve) => (writer.onstop = resolve));
      let released = false;
      const off = w.onEvent((e) => {
        if (e.type === 'abilityRelease' && e.id === bull.id && e.abilityId === 'boss.cinderhorn.2') released = true;
      });
      writer.start();
      h.frozen = false;
      try {
        for (let i = 0; i < 38; i++) {
          const start = performance.now();
          if (i === 8 && !w.tryUseAbility(bull, 'boss.cinderhorn.2', { yaw: 0, point: p.pos, targetId: p.id }))
            throw Error('Motion cast refused');
          h.frames(1, 1 / 15);
          ctx.drawImage(h.canvas, 0, 0, panel.width, panel.height);
          track.requestFrame();
          await new Promise((resolve) => setTimeout(resolve, Math.max(1, 1000 / 15 - (performance.now() - start))));
        }
      } finally {
        writer.stop();
        await done;
        track.stop();
        off();
      }
      if (!released) throw Error('Motion capture missed Iron Horns release');
      const blob = new Blob(chunks, { type: 'video/webm' }),
        reader = new FileReader();
      return await new Promise((resolve) => {
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(blob);
      });
    });
    await writeFile(join(out, 'branding-ground-motion.webm'), Buffer.from(movie, 'base64'));
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(join(out, 'capture.json'), JSON.stringify({ errors, readback, shots }, null, 2) + '\n');
  await browser?.close();
  server.close();
}
