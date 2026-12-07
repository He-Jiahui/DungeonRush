// Class presentation rig: bundles the view dev harness (src/view/dev/harness.ts) into .cache/harness-classfx, serves it and
// drives headless Chrome through a fixed table of stills: every class idle (front and over-the-shoulder), the later
// classes' signature abilities frozen mid-cast (harness.gallery / fire / advance), status auras, the Moonwake roster's
// weapons and a Moonwake combat frame. Writes PNGs plus stats.json (console errors included) to the output directory.
// Usage: node scripts/shots-classes.mjs [--out <dir>] [--quality low|medium|high] [--only <shot,...>] [--headed]
//        node scripts/shots-classes.mjs --game [--out <dir>]   (real game build: a short autoplay run per new class,
//        requires DR_DIST=.cache/dist-classfx node scripts/build.mjs first; reports console errors)
// Nothing here touches dist/, playtest-out/ or .cache/harness.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const quality = arg('quality', 'medium');
const game = process.argv.includes('--game');
const out = arg('out', '.cache/shots/classfx' + (game ? '/game' : ''));
const only = arg('only', '') ? arg('only', '').split(',') : null;
const headed = process.argv.includes('--headed');
const port = Number(process.env.PORT) || 5700 + Math.floor(Math.random() * 400);
const dir = '.cache/harness-classfx';

// ── shot table: run(h) executes in the page; Q is the quality tier ──
const DUMMY = 'mob.ember.crusher';
const G = (classes, enemies = [DUMMY], dist = 9) => 'const ids = h.gallery({ dungeonId: "dg.emberfall", classes: ' + JSON.stringify(classes) + ', enemies: ' + JSON.stringify(enemies) + ', enemyDist: ' + dist + ', quality: Q }); const me = ids[' + JSON.stringify(classes[0]) + ']; const y = h.entity(me).yaw; const foe = ids[' + JSON.stringify(enemies[0] ?? '') + '];';
// camera behind-right of the player, looking the way it faces (the play view), or in front looking back at it
const BEHIND = (d = 6.5, p = 0.32) => 'h.camera(y + 0.55, ' + p + ', ' + d + ');';
const FRONT = (d = 4.5, p = 0.18) => 'h.camera(y + Math.PI - 0.35, ' + p + ', ' + d + ');';
const SIDE = (d = 7, p = 0.3) => 'h.camera(y + Math.PI / 2 + 0.25, ' + p + ', ' + d + ');';
const shot = (name, code) => ({ name, code });
const SHOTS = [
  shot('00-lineup-all', G(['mage', 'paladin', 'rogue', 'priest', 'tank', 'dps', 'healer'], []) + 'h.camera(y + Math.PI, 0.22, 11);'),
  shot('01-lineup-play-view', G(['mage', 'paladin', 'rogue', 'priest', 'tank', 'dps', 'healer'], []) + 'h.camera(y + 0.35, 0.34, 10);'),
  ...['paladin', 'rogue', 'mage', 'priest', 'tank', 'dps', 'healer'].flatMap((c) => [
    shot('10-idle-' + c + '-front', G([c], []) + FRONT()),
    shot('11-idle-' + c + '-back', G([c], []) + BEHIND()),
  ]),
  // Mage: wind-ups at the wand, the ground runes, the falling star
  shot('20-mage-bolt-windup', G(['mage']) + SIDE(5) + 'h.fire(me, "mage.bolt1", { targetId: foe, seconds: 0.15 });'),
  shot('21-mage-bolt-flight', G(['mage']) + SIDE(7) + 'h.fire(me, "mage.bolt1", { targetId: foe, seconds: 0.36 });'),
  shot('22-mage-lance-flight', G(['mage']) + SIDE(7) + 'h.fire(me, "mage.bolt3", { targetId: foe, seconds: 0.42 });'),
  shot('23-mage-lodestar-windup', G(['mage']) + SIDE(6) + 'h.fire(me, "mage.lodestar", { targetId: foe, seconds: 0.65 });'),
  shot('24-mage-lodestar-flight', G(['mage']) + BEHIND(8) + 'h.fire(me, "mage.lodestar", { targetId: foe, seconds: 1.02 });'),
  shot('25-mage-rime-cast', G(['mage']) + BEHIND(9, 0.45) + 'h.fire(me, "mage.rime", { targetId: foe, seconds: 0.2 });'),
  shot('26-mage-rime-impact', G(['mage']) + BEHIND(9, 0.45) + 'h.fire(me, "mage.rime", { targetId: foe, seconds: 0.42 });'),
  shot('27-mage-cinderfall-arming', G(['mage']) + BEHIND(9, 0.45) + 'h.fire(me, "mage.cinderfall", { targetId: foe, seconds: 0.9 });'),
  shot('28-mage-cinderfall-falling', G(['mage']) + BEHIND(10, 0.4) + 'h.fire(me, "mage.cinderfall", { targetId: foe, seconds: 1.68 });'),
  shot('29-mage-cinderfall-impact', G(['mage']) + BEHIND(10, 0.4) + 'h.fire(me, "mage.cinderfall", { targetId: foe, seconds: 1.93 });'),
  shot('30-mage-hush-beam', G(['mage']) + BEHIND(8) + 'h.fire(me, "mage.hush", { targetId: foe, seconds: 0.05 });'),
  shot('31-mage-glyphstorm', G(['mage']) + BEHIND(8) + 'h.fire(me, "mage.ult", { targetId: foe, seconds: 1.3 });'),
  // Priest
  shot('40-priest-prayer', G(['priest', 'tank']) + FRONT(6, 0.25) + 'h.fire(me, "priest.prayer", { targetId: ids.tank, seconds: 0.55 });'),
  shot('41-priest-psalm-flight', G(['priest']) + SIDE(7) + 'h.fire(me, "priest.psalm1", { targetId: foe, seconds: 0.3 });'),
  shot('42-priest-flare-smite', G(['priest']) + SIDE(6) + 'h.fire(me, "priest.psalm3", { targetId: foe, seconds: 0.3 });'),
  shot('43-priest-hush-sigil', G(['priest']) + SIDE(5) + 'h.fire(me, "priest.hush", { targetId: foe, seconds: 0.08 });'),
  shot('44-priest-mantle-rite', G(['priest', 'tank']) + FRONT(6, 0.25) + 'h.fire(me, "priest.rite", { targetId: ids.tank, seconds: 0.1 }); h.fire(me, "priest.mantle", { targetId: ids.tank, seconds: 0.5 });'),
  shot('45-priest-canticle', G(['priest', 'tank', 'dps']) + BEHIND(10, 0.45) + 'h.fire(me, "priest.ult", { seconds: 0.85 });'),
  // Rogue
  shot('50-rogue-settle-backstab', G(['rogue'], [DUMMY], 2.4) + SIDE(5) + 'h.fire(me, "rog.settle", { targetId: foe, seconds: 0.36 });'),
  shot('50b-rogue-jab-alt', G(['rogue'], [DUMMY], 2.4) + SIDE(5) + 'h.fire(me, "rog.jab1", { targetId: foe, seconds: 0.4 }); h.fire(me, "rog.jab2", { targetId: foe, seconds: 0.12 });'),
  shot('51-rogue-turncloak', G(['rogue']) + SIDE(8) + 'h.fire(me, "rog.turncloak", { targetId: foe, seconds: 0.12 });'),
  shot('52-rogue-smoke', G(['rogue']) + BEHIND(8, 0.45) + 'h.fire(me, "rog.smoke", { dist: 7, seconds: 1.2 });'),
  shot('53-rogue-roll-veil', G(['rogue']) + SIDE(6) + 'h.fire(me, "rog.roll", { seconds: 0.4 });'),
  shot('54-rogue-venom-stacks', G(['rogue']) + BEHIND(7) + 'h.status(foe, "st.rog.venom", 4, false); h.advance(0.6);'),
  shot('55-rogue-flurry', G(['rogue'], [DUMMY], 2.4) + SIDE(6) + 'h.fire(me, "rog.ult", { targetId: foe, seconds: 0.6 });'),
  // Paladin
  shot('60-paladin-knell-smite', G(['paladin'], [DUMMY], 2.6) + SIDE(6) + 'h.fire(me, "pal.toll3", { targetId: foe, seconds: 0.3 });'),
  shot('61-paladin-writ-flight', G(['paladin']) + SIDE(7) + 'h.fire(me, "pal.writ", { targetId: foe, seconds: 0.4 });'),
  shot('62-paladin-hallowed-stand', G(['paladin', 'priest']) + BEHIND(11, 0.5) + 'h.fire(me, "pal.stand", { seconds: 0.9 });'),
  shot('63-paladin-unbowed', G(['paladin']) + FRONT(5, 0.25) + 'h.fire(me, "pal.unbowed", { seconds: 0.5 });'),
  shot('64-paladin-censure', G(['paladin'], [DUMMY], 2.6) + SIDE(6) + 'h.fire(me, "pal.censure", { targetId: foe, seconds: 0.22 });'),
  shot('65-paladin-last-rampart', G(['paladin', 'rogue', 'mage']) + BEHIND(12, 0.5) + 'h.fire(me, "pal.ult", { seconds: 0.45 });'),
  // Moonwake roster weapons and a combat frame
  shot('70-moonwake-roster', 'const ids = h.gallery({ dungeonId: "dg.moonwake", classes: ["paladin"], enemies: ["mob.moon.vigilant", "mob.moon.bowman", "mob.moon.cantor", "mob.moon.stalker", "mob.moon.censer", "mob.moon.templar"], enemyDist: -4, quality: Q }); const y = h.entity(ids.paladin).yaw; h.camera(y + Math.PI, 0.22, 10);'),
  shot('71-moonwake-combat', 'h.start({ dungeonId: "dg.moonwake", seed: 7, classKey: "mage", companions: { tank: "paladin", healer: "priest" }, quality: Q }); h.runToRoom("garth", 900); h.runUntil("windup", 90);'),
  shot('72-emberfall-combat-rogue', 'h.start({ dungeonId: "dg.emberfall", seed: 7, classKey: "rogue", companions: { tank: "paladin", healer: "priest" }, quality: Q }); h.fastForward(20); h.runUntil("damage", 40); h.frames(20);'),
  // terrain-conforming decals: hazards over the nave dais rings and across the grand stair (before = old flat quad)
  ...[['after', true], ['before', false]].flatMap(([tag, on]) => {
    const MW = 'const ids = h.gallery({ dungeonId: "dg.moonwake", classes: ["paladin"], enemies: [], quality: Q }); const me = ids.paladin; h.conformDecals(' + on + ');';
    return [
      shot('80-dais-eclipse-ring-' + tag, MW + 'h.place(me, 31, 36, -Math.PI / 2); h.camera(-Math.PI / 2 + 0.3, 0.45, 12); h.zone({ shape: { kind: "ring", inner: 11, outer: 64 }, x: 42, z: 36, delay: 1.5, duration: 7, visual: "void_pool" }); h.advance(1.0);'),
      shot('81-dais-eclipse-ring-active-' + tag, MW + 'h.place(me, 31, 36, -Math.PI / 2); h.camera(-Math.PI / 2 + 0.3, 0.45, 12); h.zone({ shape: { kind: "ring", inner: 11, outer: 64 }, x: 42, z: 36, delay: 0.3, duration: 7, visual: "void_pool" }); h.advance(1.2);'),
      shot('82-dais-procession-band-' + tag, MW + 'h.place(me, 31, 40, -Math.PI / 2); h.camera(-Math.PI / 2 + 0.55, 0.4, 11); h.zone({ shape: { kind: "line", length: 40, width: 3.2 }, x: 38, z: 36, yaw: -Math.PI / 2, delay: 1.2, visual: "holy_ground" }); h.advance(0.8);'),
      shot('83-dais-ring-close-' + tag, MW + 'h.place(me, 27, 33, -Math.PI / 2); h.camera(-Math.PI / 2 + 0.6, 0.26, 7); h.zone({ shape: { kind: "ring", inner: 11, outer: 64 }, x: 42, z: 36, delay: 1.5, duration: 7, visual: "void_pool" }); h.advance(1.0);'),
      shot('85-emberfall-ring-' + tag, 'const ids = h.gallery({ dungeonId: "dg.emberfall", classes: ["paladin"], enemies: [], quality: Q }); const me = ids.paladin; h.conformDecals(' + on + '); const p = h.entity(me).pos; h.camera(0.4, 0.5, 12); h.zone({ shape: { kind: "ring", inner: 2, outer: 9 }, x: p.x, z: p.z, delay: 3, visual: "void_pool" }); h.advance(0.5);'),
      shot('84-stair-circle-' + tag, MW + 'h.place(me, 70, 49, Math.PI / 2); h.camera(Math.PI / 2 + 0.5, 0.5, 13); h.zone({ shape: { kind: "circle", radius: 5 }, x: 75, z: 49, delay: 2, visual: "void_pool" }); h.advance(1.2);'),
    ];
  }),
];

const server = (root) => spawn('node', ['scripts/serve.mjs', root], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
await mkdir(out, { recursive: true });
const errors = [];
const stats = {};
let srv;
const browser = await chromium.launch({ channel: 'chrome', headless: !headed, args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  if (game) {
    // the real game: a short autoplay run per new class (party mode, the other new classes as companions)
    srv = server(process.env.DR_DIST || '.cache/dist-classfx');
    await sleep(600);
    await page.goto('http://127.0.0.1:' + port + '/');
    await page.waitForFunction(() => !!window.__omGame, null, { timeout: 30000 });
    const runs = [
      { classKey: 'mage', companions: { tank: 'paladin', healer: 'priest' }, dungeonId: 'dg.moonwake' },
      { classKey: 'rogue', companions: { tank: 'paladin', healer: 'priest' }, dungeonId: 'dg.emberfall' },
      { classKey: 'paladin', companions: { dps: 'mage', healer: 'priest' }, dungeonId: 'dg.reliquary' },
      { classKey: 'priest', companions: { tank: 'paladin', dps: 'rogue' }, dungeonId: 'dg.moonwake' },
    ];
    for (const r of runs) {
      const before = errors.length;
      await page.evaluate((r) => window.__omGame.sendAction('startRun', { ...r, partyMode: 'party', autoplay: true }), r);
      await sleep(1500);
      await page.evaluate(() => window.__omGame.sendAction('speed', { mult: 4 }));
      await sleep(14000);
      await page.evaluate(() => window.__omGame.sendAction('speed', { mult: 1 }));
      await sleep(800);
      await page.screenshot({ path: out + '/game-' + r.classKey + '.png' });
      const st = await page.evaluate(() => window.__omGame.getState());
      stats[r.classKey] = { phase: st.phase, errors: errors.length - before, party: st.run?.party?.map((m) => m.classKey ?? m.role) };
      console.log(r.classKey, JSON.stringify(stats[r.classKey]));
      await page.evaluate(() => { window.__omGame.sendAction('failRun'); window.__omGame.sendAction('hub'); }).catch(() => undefined);
      await sleep(800);
    }
  } else {
    await mkdir(dir, { recursive: true });
    await build({ entryPoints: ['src/view/dev/harness.ts'], bundle: true, format: 'esm', target: 'es2022', outfile: dir + '/harness.js', sourcemap: true, logLevel: 'warning' });
    await writeFile(dir + '/index.html', '<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>class harness</title></head><body><script type="module" src="harness.js"></script></body></html>');
    srv = server(dir);
    await sleep(500);
    await page.goto('http://127.0.0.1:' + port + '/');
    await page.waitForFunction(() => !!window.__viewHarness, null, { timeout: 30000 });
    const list = only ? SHOTS.filter((s) => only.some((o) => s.name.startsWith(o))) : SHOTS;
    for (const s of list) {
      const t0 = Date.now();
      const before = errors.length;
      try {
        await page.evaluate(([code, q]) => { window.Q = q; return new Function('h', 'Q', code)(window.__viewHarness, q); }, [s.code, quality]);
        await page.evaluate(() => window.__viewHarness.frames(2));
      } catch (e) {
        errors.push(s.name + ': ' + e.message);
      }
      await page.screenshot({ path: out + '/' + s.name + '.png' });
      const rep = await page.evaluate(() => { const r = window.__viewHarness.report(); return { stats: r.stats, projectiles: r.projectiles, zones: r.zones }; });
      stats[s.name] = { ...rep, errors: errors.length - before, ms: Date.now() - t0 };
      console.log(s.name, JSON.stringify(rep.stats), 'proj', rep.projectiles, 'zones', rep.zones, (Date.now() - t0) + 'ms', errors.length > before ? 'ERR ' + errors.slice(before).join(' | ') : '');
    }
  }
} finally {
  await browser.close();
  srv?.kill();
}
await writeFile(out + '/stats.json', JSON.stringify({ quality, game, stats, errors }, null, 2));
console.log(errors.length ? 'console errors/warnings:\n' + errors.slice(0, 20).join('\n') : 'no console errors', '\nshots in ' + out);
