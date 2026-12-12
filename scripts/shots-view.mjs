import { stageViewArt } from './view-art-files.mjs';
import { measureContactPan, measureViewFrames } from './measure-view-frames.mjs';
// View screenshot rig: bundles the view dev harness (src/view/dev/harness.ts) into .cache/harness, serves it, drives
// headless Chrome through a fixed, reproducible table of camera shots and writes PNGs plus a stats JSON.
// Usage: node scripts/shots-view.mjs [--set <name>] [--out <dir>] [--quality low|medium|high] [--only <shot,...>] [--harness <dir>] [--headed] [--backend auto|webgpu|webgl2] [--measure]
//   sets: baseline (the two original dungeons), moonwake (the citadel art-direction angles), envlook (the environment-look
//   handoff frames across all three dungeons), synthetic (dev test map), transitions (party motion)
// Shots stand the player on a fixed spot (debug teleport) with a fixed camera yaw / pitch / distance, so every round of
// the art-direction loop captures exactly the same frames. Nothing here touches dist/ or playtest-out/.
// --contact-pan compares raw vs reprojected shading on frozen high WebGPU fidelity poses.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

/** stand the companions a few metres ahead of the player, either side of the view line (runs inside the page) */
function standParty(h, o) {
  const s = h.session;
  if (!s) return;
  const fx = Math.sin(o.yaw);
  const fz = Math.cos(o.yaw);
  let i = 0;
  for (const e of s.world.entities) {
    if (!e.alive || e.team !== 'party' || e.id === s.playerId) continue;
    const side = i % 2 ? 1.8 : -1.8;
    const ahead = 3.2 + 2 * Math.floor(i / 2);
    const at = s.world.nearestWalkable({ x: o.x + fx * ahead + fz * side, z: o.z + fz * ahead - fx * side }, e.radius);
    s.world.teleport(e, at, o.yaw);
    i++;
  }
}
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const set = arg('set', 'moonwake');
const quality = arg('quality', 'medium');
const backend = arg('backend', 'auto');
const out = arg('out', '.cache/shots/view/' + set);
const only = arg('only', '') ? arg('only', '').split(',') : null;
const headed = process.argv.includes('--headed');
const port = Number(process.env.PORT) || 5200 + Math.floor(Math.random() * 500);
// each art-direction job bundles its own harness copy, so parallel jobs never overwrite each other's page
const dir = arg('harness', '.cache/harness');

await mkdir(dir, { recursive: true });
await mkdir(out, { recursive: true });
await stageViewArt(dir);
await build({ entryPoints: ['src/view/dev/harness.ts'], bundle: true, format: 'esm', target: 'es2022', outfile: dir + '/harness.js', sourcemap: true, logLevel: 'warning' });
await writeFile(dir + '/index.html', '<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>view harness</title></head><body><script type="module" src="harness.js"></script></body></html>');

// pose: player spot (x, z), camera yaw (radians, 0 = looking toward +z), pitch (radians, + looks down), distance (m)
const still = ([name, x, z, yaw, pitch, distance]) => ({ name, run: new Function('h', 'h.ensure("dg.moonwake", Q); (' + standParty.toString() + ')(h, ' + JSON.stringify({ x, z, yaw }) + '); h.pose(' + JSON.stringify({ x, z, yaw, pitch, distance }) + ');') });
async function transition(h,name){
  h.gallery({dungeonId:'dg.emberfall',quality:Q,classes:['dps'],enemies:[]});
  await h.sceneryReady();await h.view.entryReady();
  const player=h.session.player,yaw=player.yaw,actor=h.view.actors.get(player.id);
  h.camera(yaw+Math.PI-.35,.12,3.35,16);
  // Feed a gallery actor velocity at a fixed position. No simulation ticks
  // during the pose; a moving camera would confound the silhouette comparison.
  function step(speed,n){
    player.vel.x=speed*Math.sin(yaw);player.vel.z=speed*Math.cos(yaw);
    for(let i=0;i<n;i++)h.view.render(1/60,1/60,1);
  }
  if(name==='turn'){
    actor.currYaw=actor.prevYaw=player.yaw=yaw+.98;step(0,5);
  }else{
    step(5,name==='start'?6:25);
    if(name==='brake')step(0,6);
    if(name==='aim'||name==='cancel'){
      player.action={phase:'windup',abilityId:'dps.cut2',castId:67,t:.22,duration:.45,yaw:yaw+.92,
        aimPoint:{x:player.pos.x+4,z:player.pos.z}};
      step(5,9);
      if(name==='cancel'){player.action=null;actor.onStart();step(5,4);}
    }
  }
  h.frozen=true;
}
const SETS = {
  transitions:['start','run','brake','turn','aim','cancel'].map(name=>({name,
    run:new Function('h',`return (${transition.toString()})(h,${JSON.stringify(name)})`)})),
  baseline: [
    { name: 'ember-start', run: (h) => { h.start({ dungeonId: 'dg.emberfall', seed: 7, quality: Q }); h.frames(90); } },
    { name: 'ember-25s', run: (h) => { h.start({ dungeonId: 'dg.emberfall', seed: 7, quality: Q }); h.fastForward(25); h.frames(60); } },
    { name: 'ember-combat', run: (h) => { h.start({ dungeonId: 'dg.emberfall', seed: 7, quality: Q }); h.fastForward(20); h.runUntil('windup', 40); } },
    { name: 'reliq-start', run: (h) => { h.start({ dungeonId: 'dg.reliquary', seed: 7, quality: Q }); h.frames(90); } },
    { name: 'reliq-25s', run: (h) => { h.start({ dungeonId: 'dg.reliquary', seed: 7, quality: Q }); h.fastForward(25); h.frames(60); } },
    { name: 'reliq-combat', run: (h) => { h.start({ dungeonId: 'dg.reliquary', seed: 7, quality: Q }); h.fastForward(20); h.runUntil('windup', 40); } },
  ],
  // the citadel art-direction angles: [name, player x, z, camera yaw, pitch, distance]. The four companions are stood
  // just ahead of the player on every still, so they never sit between the lens and the scene (they would fade there)
  moonwake: [
    ['01-arrival', 124, 47, 0, 0.06, 9],
    ['02-bailey-wide', 124, 64, 0, 0.22, 17],
    ['03-bailey-stair', 124, 98, 0, 0.3, 11],
    ['04-overlook', 104, 116, 2.52, 0.3, 10],
    ['05-cloister', 104, 132, Math.PI / 2, 0.3, 13],
    ['06-scriptorium', 66, 134, -Math.PI / 2, 0.32, 12],
    ['07-belfry', 35, 93, 2.58, 0.16, 11],
    ['08-rampart', 75, 94, Math.PI, 0.3, 13],
    ['09-vigil-stair', 75, 53, Math.PI + 0.12, 0.3, 11],
    ['10-nave-window', 52, 36, -Math.PI / 2, 0.12, 11],
    ['11-bailey-to-nave', 100, 72, -1.98, 0.04, 9],
    ['12-scriptorium-gallery', 60, 140, Math.PI, 0.5, 10],
    // handoff postcards: the bailey from the rampart parapet, the garth down the grand stair, the boss door looking up
    // the vigil stair at the nave
    ['14-postcard-rampart', 84, 80, Math.PI / 2 + 0.25, 0.38, 13],
    ['15-garth-overlook', 128, 116, Math.PI - 0.16, 0.36, 10],
    ['16-boss-door', 71, 35, -Math.PI / 2, 0.04, 12],
  ].map(still).concat([
    { name: '13-combat-garth', run: (h) => { h.start({ dungeonId: 'dg.moonwake', seed: 7, quality: Q }); h.runToRoom('garth', 900); h.runUntil('windup', 90); } },
    // the final boss with its telegraphs, from a fixed high orbit behind the party (the autoplay bot plays the run)
    { name: '17-nave-boss', run: (h) => { h.start({ dungeonId: 'dg.moonwake', seed: 7, quality: Q }); h.runToRoom('nave', 2400); h.fastForward(6); h.view.debugPose(-Math.PI / 2, 0.55, 15); h.runUntil('windup', 90); } },
  ]),
  // the environment-look handoff set: Moonwake's hub entry, courtyard, wings, overlooks and boss approach, then one
  // exploring and one fighting frame of each enclosed dungeon (node scripts/shots-view.mjs --set envlook --out
  // playtest-out/env-look/after)
  envlook: [
    ['moonwake-01-hub-entry', 124, 47, 0, 0.06, 9],
    ['moonwake-02-courtyard', 124, 64, 0, 0.22, 17],
    ['moonwake-03-courtyard-stair', 124, 98, 0, 0.3, 11],
    ['moonwake-04-wing-cloister', 104, 132, Math.PI / 2, 0.3, 13],
    ['moonwake-05-wing-scriptorium', 66, 134, -Math.PI / 2, 0.32, 12],
    ['moonwake-06-wing-belfry', 35, 93, 2.58, 0.16, 11],
    ['moonwake-07-overlook-rampart', 84, 80, Math.PI / 2 + 0.25, 0.38, 13],
    ['moonwake-08-overlook-garth', 128, 116, Math.PI - 0.16, 0.36, 10],
    ['moonwake-09-overlook-outward', 124, 50, Math.PI, 0.1, 10],
    ['moonwake-10-boss-approach', 71, 35, -Math.PI / 2, 0.04, 12],
    ['moonwake-11-boss-nave', 52, 36, -Math.PI / 2, 0.12, 11],
  ].map(still).concat([
    { name: 'moonwake-12-combat-garth', run: (h) => { h.start({ dungeonId: 'dg.moonwake', seed: 7, quality: Q }); h.runToRoom('garth', 900); h.runUntil('windup', 90); } },
    { name: 'emberfall-01-start', run: (h) => { h.start({ dungeonId: 'dg.emberfall', seed: 7, quality: Q }); h.frames(90); } },
    { name: 'emberfall-02-combat', run: (h) => { h.start({ dungeonId: 'dg.emberfall', seed: 7, quality: Q }); h.fastForward(20); h.runUntil('windup', 40); } },
    { name: 'reliquary-01-start', run: (h) => { h.start({ dungeonId: 'dg.reliquary', seed: 7, quality: Q }); h.frames(90); } },
    { name: 'reliquary-02-combat', run: (h) => { h.start({ dungeonId: 'dg.reliquary', seed: 7, quality: Q }); h.fastForward(20); h.runUntil('windup', 40); } },
  ]),
};
let SHOTS = SETS[set];
if (!SHOTS) {
  const mod = await import('./shots-view-table.mjs').catch(() => null);
  SHOTS = mod?.SETS?.[set];
}
if (!SHOTS) throw new Error('unknown shot set ' + set);
if (only) SHOTS = SHOTS.filter((s) => only.includes(s.name));
if (!SHOTS.length) throw new Error('No matching shots in ' + set);

const server = spawn('node', ['scripts/serve.mjs', dir], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
await sleep(500);
const browser = await chromium.launch({ channel: 'chrome', headless: !headed, args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const errors = [];
const stats = {};
try {
  const page = await browser.newPage({ viewport: { width: Number(arg('width','1280')), height: Number(arg('height','800')) } });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  await page.goto('http://127.0.0.1:' + port + '/?backend=' + encodeURIComponent(backend));
  await page.waitForFunction(() => !!window.__viewHarness, null, { timeout: 30000 });
  const actual = await page.evaluate(() => window.__viewHarness.canvas.dataset.renderer);
  if (backend !== 'auto' && actual !== backend) throw new Error(`Requested ${backend}, got ${actual}`);
  for (const shot of SHOTS) {
    const t0 = Date.now();
    const src = '(' + shot.run.toString() + ')(window.__viewHarness)';
    await page.evaluate(([src, q]) => { window.Q = q; return (0, eval)(src); }, [src, quality]);
    await page.evaluate(async () => {
      const h = window.__viewHarness;
      await h.sceneryReady();
      if (h.session !== window.lastShotSession) {
        await h.view.entryReady();
        window.lastShotSession = h.session;
      }
      h.frames(2);
      await h.view.native?.waitForSubmittedWork();
      // A drained command queue need not be the image Chrome is presenting.
      // Submit the final pose across refreshes without advancing either clock.
      if(h.view.native){
        for(let i=0;i<3;i++){
          await new Promise(requestAnimationFrame);
          h.frames(1,0);await h.view.native.waitForSubmittedWork();
        }
        await new Promise(requestAnimationFrame);
      }
      if (!h.view.stats().triangles) throw new Error('No triangles drawn after entry');
    });
    await page.screenshot({ path: out + '/' + shot.name + '.png' });
    const rep = await page.evaluate(() => { const r = window.__viewHarness.report(); return { stats: r.stats, camera: r.debug.camera, cameraViolations: r.cameraViolations, render: window.__viewHarness.renderInfo?.() }; });
    const frames = process.argv.includes('--measure') ? await page.evaluate(measureViewFrames) : undefined;
    const pan = process.argv.includes('--contact-pan') ? await measureContactPan(page, out + '/' + shot.name) : undefined;
    stats[shot.name] = { ...rep, backend:actual, ms: Date.now() - t0,frames,pan };
    console.log(shot.name, JSON.stringify(rep.stats), rep.render ? JSON.stringify(rep.render) : '', (Date.now() - t0) + 'ms');
  }
} finally {
  await browser.close();
  server.kill();
}
await writeFile(out + '/stats.json', JSON.stringify({ set, quality, stats, errors }, null, 2));
console.log(errors.length ? 'console errors/warnings:\n' + errors.slice(0, 12).join('\n') : 'no console errors', '\nshots in ' + out);

if (errors.some(e=>e.startsWith('error:')||e.startsWith('pageerror:')||/WebGL: INVALID_|GL_INVALID_/.test(e)) || Object.values(stats).some(r=>r.render?.look?.shaderFailures)) process.exitCode=1;
