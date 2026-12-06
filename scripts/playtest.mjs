// Browser playtest (OpenGame-style gate without the Studio): builds dist/, serves it, drives REAL inputs in headless
// Chrome, runs window.__omGame.runSelfTests(), captures screenshots into playtest-out/, and exits non-zero on any
// console error, failed self-test or failed assertion. Usage: npm run playtest [-- --headed] [--keep]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const headed = process.argv.includes('--headed');
const port = 4317;
const outDir = 'playtest-out';
const results = [];
const errors = [];
let failed = false;
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  if (!pass) failed = true;
  console.log((pass ? '  PASS ' : '  FAIL ') + name + (detail ? ' — ' + detail : ''));
};

const run = (cmd, args) => new Promise((resolve, reject) => {
  const p = spawn(cmd, args, { stdio: 'inherit' });
  p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(cmd + ' ' + args.join(' ') + ' exited ' + code))));
});

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await run('node', ['scripts/build.mjs']);
const server = spawn('node', ['scripts/serve.mjs', 'dist'], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
await sleep(600);

const browser = await chromium.launch({ channel: 'chrome', headless: !headed, args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  const shot = (name) => page.screenshot({ path: outDir + '/' + name + '.png' });
  const state = () => page.evaluate(() => window.__omGame.getState());
  const stats = () => page.evaluate(() => window.__omGame.getStats());
  const action = (a, arg) => page.evaluate(([a, arg]) => window.__omGame.sendAction(a, arg), [a, arg]);

  // ── 1. boot → hub ──
  await page.goto('http://127.0.0.1:' + port + '/');
  await page.waitForFunction(() => !!window.__omGame, null, { timeout: 20000 });
  await sleep(800);
  let s = await state();
  check('boots to hub', s.phase === 'hub', 'phase=' + s.phase);
  await shot('01-hub');

  // ── 2. start a run through the real UI when possible (click the Start control), else through the hook ──
  const startBtn = page.locator('[data-action="start-run"]').first();
  if (await startBtn.count()) { await startBtn.click(); } else { await action('startRun', { role: 'dps', partyMode: 'party' }); }
  await page.waitForFunction(() => window.__omGame.getState().phase !== 'hub', null, { timeout: 15000 });
  await sleep(500);
  await shot('02-intro');
  s = await state();
  check('run starts', s.run !== null && s.run.party.length === 3, JSON.stringify(s.run && { dungeon: s.run.dungeon, party: s.run.party.length }));

  // ── 3. real inputs: click to capture, walk, look, attack, dodge ──
  await page.mouse.click(640, 360);
  await sleep(400);
  const p0 = (await state()).players['player-1'];
  await page.keyboard.down('w');
  await sleep(1200);
  await page.keyboard.up('w');
  const p1 = (await state()).players['player-1'];
  const moved = Math.hypot(p1.x - p0.x, p1.z - p0.z);
  check('W moves the player', moved > 2, 'moved ' + moved.toFixed(2) + ' m');
  await page.mouse.move(700, 360);
  await page.mouse.down();
  await sleep(700);
  await page.mouse.up();
  await page.keyboard.press('Space');
  await sleep(300);
  await page.keyboard.press('q');
  await sleep(500);
  await shot('03-moving');
  let tests = await page.evaluate(() => window.__omGame.runSelfTests());
  for (const [k, v] of Object.entries(tests)) check('selftest(explore) ' + k, v.pass, v.detail);
  const st = await stats();
  check('renders frames', st.drawCalls > 0 && st.triangles > 0, JSON.stringify(st));

  // ── 4. pause / resume ──
  await action('pause');
  await sleep(300);
  check('pause works', (await state()).paused === true);
  await shot('04-paused');
  const tickA = (await stats()).tick;
  await sleep(400);
  check('sim frozen while paused', (await stats()).tick === tickA);
  await action('resume');
  await sleep(200);

  // ── 5. combat with the autoplay bot: fresh run, watch it fight (real sim, real AI, real rendering) ──
  await action('startRun', { role: 'dps', partyMode: 'party', autoplay: true });
  await sleep(500);
  let sawCombat = false;
  let sawArena = false;
  for (let i = 0; i < 90 && !(sawCombat && sawArena); i++) {
    await sleep(1000);
    s = await state();
    if (s.run && s.run.hostiles > 0 && s.run.elapsed > 2 && !sawCombat) {
      const dmg = await page.evaluate(() => window.__omGame.getState().run.party.some((m) => m.hp > 0));
      sawCombat = dmg;
      await sleep(2500);
      await shot('05-combat');
    }
    if (s.run && s.run.roomIndex >= 2 && !sawArena) { sawArena = true; await sleep(3000); await shot('06-arena'); }
  }
  check('autoplay reaches combat', sawCombat);
  check('autoplay progresses rooms', sawArena, 'roomIndex=' + (s.run && s.run.roomIndex));
  tests = await page.evaluate(() => window.__omGame.runSelfTests());
  for (const [k, v] of Object.entries(tests)) check('selftest(combat) ' + k, v.pass, v.detail);
  const st2 = await stats();
  check('frame rate measured', st2.fps > 0, 'fps≈' + st2.fps.toFixed(0) + ' (headless software GL is not representative of a real GPU)');

  // ── 6. lose path: abandon → results or hub, then back to hub ──
  await action('failRun');
  await sleep(4000);
  await shot('07-after-fail');
  await action('hub');
  await sleep(500);
  check('returns to hub', (await state()).phase === 'hub');
  await shot('08-hub-again');

  check('no console/page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close();
  server.kill();
}
await writeFile(outDir + '/report.json', JSON.stringify({ results, errors }, null, 2));
console.log(failed ? '\nPLAYTEST FAILED' : '\nPLAYTEST PASSED', '(' + results.filter((r) => r.pass).length + '/' + results.length + ' checks) — screenshots in ' + outDir + '/');
process.exit(failed ? 1 : 0);
