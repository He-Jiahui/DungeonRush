// Browser playtest (OpenGame-style gate without the Studio): builds dist/, serves it, drives REAL inputs in headless
// Chrome, runs window.__omGame.runSelfTests(), captures screenshots into playtest-out/, and exits non-zero on any
// console error, failed self-test or failed assertion. Usage: npm run playtest [-- --headed] [--keep]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const headed = process.argv.includes('--headed');
const port = Number(process.env.PLAYTEST_PORT) || 4300 + Math.floor(Math.random() * 600);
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
  page.on('response', (r) => { if (r.status() >= 400) errors.push('http ' + r.status() + ': ' + r.url()); });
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
  const startBtn = page.locator('[data-k="start"]').first();
  const usedUi = (await startBtn.count()) > 0;
  if (usedUi) { await startBtn.click(); } else { await action('startRun', { role: 'dps', partyMode: 'party' }); }
  check('run started from the hub UI (real click)', usedUi);
  await page.waitForFunction(() => window.__omGame.getState().phase !== 'hub', null, { timeout: 15000 });
  await sleep(500);
  await shot('02-intro');
  s = await state();
  check('run starts', s.run !== null && s.run.party.length === 3, JSON.stringify(s.run && { dungeon: s.run.dungeon, party: s.run.party.length }));

  // ── 3. real inputs: click to capture, walk, look, attack, dodge ──
  await page.locator('.dr-enter').first().click();
  await sleep(500);
  check('intro dismissed and mouse captured', await page.evaluate(() => document.pointerLockElement !== null), 'pointer lock');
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

  // ── 4. losing the mouse (what Esc does in a browser) pauses; pause / resume ──
  await page.evaluate(() => document.exitPointerLock());
  await sleep(400);
  check('pointer-lock loss pauses the game', (await state()).paused === true);
  await action('resume');
  await sleep(200);
  await action('pause');
  await sleep(300);
  check('pause works', (await state()).paused === true);
  await shot('04-paused');
  const tickA = (await stats()).tick;
  await sleep(400);
  check('sim frozen while paused', (await stats()).tick === tickA);
  await action('resume');
  await sleep(200);

  // ── 5. lose path: abandon the run → results (Run abandoned, no rewards) → hub ──
  await action('failRun');
  await page.waitForFunction(() => window.__omGame.getState().phase === 'failed', null, { timeout: 5000 });
  await sleep(3500);
  await shot('05-results-fail');
  check('lose path shows results', await page.locator('.dr-results, [class*="results"]').count() > 0);
  await action('hub');
  await sleep(400);
  check('returns to hub after a failed run', (await state()).phase === 'hub');

  // ── 6. full dungeon with the autoplay bot (real sim + AI + rendering + HUD + audio), fast-forwarded ──
  const profileBefore = (await state()).profile;
  await action('startRun', { role: 'dps', partyMode: 'party', autoplay: true, dungeonId: 'dg.emberfall' });
  await sleep(400);
  // autoplay sessions skip the intro card; nothing to click
  await sleep(1500);
  await shot('06-explore');
  await action('speed', { mult: 4 });
  const seen = { combat: false, arena: false, miniboss: false, boss: false, phase2: false, phase3: false };
  let selfTestedInCombat = false;
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline) {
    await sleep(500);
    s = await state();
    if (!s.run || s.phase === 'complete' || s.phase === 'failed') break;
    const r = s.run;
    const capture = async (key, name) => { if (!seen[key]) { seen[key] = true; await action('speed', { mult: 1 }); await sleep(1400); await shot(name); await action('speed', { mult: 4 }); } };
    if (r.hostiles > 0 && r.elapsed > 4 && r.roomIndex >= 1) await capture('combat', '07-combat');
    if (r.roomKind === 'arena' && r.wave >= 1 && r.hostiles > 0) await capture('arena', '08-arena');
    if (r.bossId !== null && r.roomIndex < 6) await capture('miniboss', '09-miniboss');
    if (r.bossId !== null && r.roomIndex >= 6) await capture('boss', '10-boss');
    if (r.bossId !== null && r.roomIndex >= 6 && r.bossPhase >= 2) await capture('phase2', '11-boss-phase2');
    if (r.bossId !== null && r.roomIndex >= 6 && r.bossPhase >= 3) await capture('phase3', '12-boss-phase3');
    if (seen.arena && !selfTestedInCombat && r.hostiles > 0) {
      selfTestedInCombat = true;
      const t = await page.evaluate(() => window.__omGame.runSelfTests());
      for (const [k, v] of Object.entries(t)) check('selftest(combat) ' + k, v.pass, v.detail);
      const st2 = await stats();
      check('frame rate measured in combat', st2.fps > 0, 'fps≈' + st2.fps.toFixed(0) + ' at 4× sim speed (headless software GL — not representative of a real GPU)');
    }
  }
  await action('speed', { mult: 1 });
  for (const [k, v] of Object.entries(seen)) check('bot run reached: ' + k, v);
  s = await state();
  check('bot run completes the dungeon (win path)', s.phase === 'complete' && s.result && s.result.success === true, JSON.stringify(s.result && { success: s.result.success, timed: s.result.timed, upgrade: s.result.upgrade, deaths: s.result.deaths, finalTime: Math.round(s.result.finalTime) }));
  await sleep(4000);
  await shot('13-results-win');
  s = await state();
  // anti-reward-hacking: a bot-played / fast-forwarded run must not write progress to the profile
  check('automated run grants no profile rewards', s.assisted === true && s.profile.runsCompleted === profileBefore.runsCompleted && s.profile.sealDepth === profileBefore.sealDepth && s.profile.shards === profileBefore.shards && s.profile.inventory === profileBefore.inventory, JSON.stringify(s.profile));
  await action('hub');
  await sleep(600);
  check('returns to hub after the win', (await state()).phase === 'hub');
  await shot('14-hub-after-win');

  check('no console/page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close();
  server.kill();
}
await writeFile(outDir + '/report.json', JSON.stringify({ results, errors }, null, 2));
console.log(failed ? '\nPLAYTEST FAILED' : '\nPLAYTEST PASSED', '(' + results.filter((r) => r.pass).length + '/' + results.length + ' checks) — screenshots in ' + outDir + '/');
process.exit(failed ? 1 : 0);
