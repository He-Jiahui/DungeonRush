// Browser playtest (OpenGame-style gate without the Studio): builds dist/, serves it, drives REAL inputs in headless
// Chrome, runs window.__omGame.runSelfTests(), captures screenshots into playtest-out/, and exits non-zero on any
// console error, failed self-test or failed assertion. Usage: npm run playtest [-- --headed] [--keep]
import { narrowCompanionFocus, partyLayouts, pickCompanion, soloEntries } from './playtest-party.mjs';
import { tallyControls, tallyRefresh } from './playtest-tally.mjs';
import { arenaJobs, walkLocale, switchLive } from './playtest-i18n.mjs';
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const headed = process.argv.includes('--headed');
const port = Number(process.env.PLAYTEST_PORT) || 4300 + Math.floor(Math.random() * 600);
const base = ('/' + (process.env.PLAYTEST_BASE || '') + '/').replace(/\/{2,}/g, '/');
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

// start from an empty playtest-out/, but keep playtest-out/env-look/: the environment-look screenshot sets live there
// (scripts/shots-view.mjs --set envlook) and are not this script's to delete
await mkdir(outDir, { recursive: true });
for (const name of await readdir(outDir)) if (name !== 'env-look') await rm(outDir + '/' + name, { recursive: true, force: true });
await run('node', ['scripts/build.mjs']);
const server = spawn('node', ['scripts/serve.mjs', process.env.DR_DIST || 'dist'], { env: { ...process.env, PORT: String(port), BASE: base }, stdio: 'ignore' });
await sleep(600);

const browser = await chromium.launch({ channel: 'chrome', headless: !headed, args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
try {
  await tallyRefresh(browser, check);
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push('http ' + r.status() + ': ' + r.url()); });
  const shot = (name) => page.screenshot({ path: outDir + '/' + name + '.png' });
  const state = () => page.evaluate(() => window.__omGame.getState());
  const stats = () => page.evaluate(() => window.__omGame.getStats());
  const action = (a, arg) => page.evaluate(([a, arg]) => window.__omGame.sendAction(a, arg), [a, arg]);

  // ── 1. boot → hub ──
  await page.goto('http://127.0.0.1:' + port + base);
  await page.waitForFunction(() => !!window.__omGame, null, { timeout: 20000 });
  await sleep(800);
  let s = await state();
  check('boots to hub', s.phase === 'hub', 'phase=' + s.phase);
  check('default i18n state is English with no missing keys', s.i18n.locale==='en' && s.i18n.missing===0);
  check('default document language is English', await page.locator('html').getAttribute('lang') === 'en');
  const chromeProbe = await browser.newPage();
  await chromeProbe.addInitScript(() => localStorage.setItem('dungeonrush.locale','en-XA'));
  await chromeProbe.goto(page.url());
  await chromeProbe.locator('[data-k="tab-settings"]').click();
  check('pseudo settings chrome and reset dialog use catalog text', await (async () => {
    await chromeProbe.locator('[data-k="reset"]').click();
    return (await chromeProbe.locator('.dr-modal-body').innerText()).includes('⟦') &&
      (await chromeProbe.locator('.dr-tab').allTextContents()).every(s => s.includes('⟦'));
  })());
  await chromeProbe.close();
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
  check('run starts', s.run !== null && s.run.party.map(p => p.role).sort().join(',') === 'dps,dps,dps,healer,tank', JSON.stringify(s.run && { dungeon: s.run.dungeon, party: s.run.party.length }));

  // ── 3. real inputs: click to capture, walk, look, attack, dodge ──
  await page.locator('.dr-enter').first().click();
  await sleep(500);
  check('intro dismissed and mouse captured', await page.evaluate(() => document.pointerLockElement !== null), 'pointer lock');
  await tallyControls(page,check);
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
  check('results list all five party members', await page.locator('.dr-meters tbody tr').count() === 5);
  await action('hub');
  await sleep(400);
  check('returns to hub after a failed run', (await state()).phase === 'hub');

  await page.locator('[data-k="mode-solo"]').click();
  check('Solo hides companion seats and shows Lone Vigil', await page.locator('.dr-comp-row').count() === 0 && await page.locator('[data-k="oath"]').isVisible());
  await page.locator('[data-k="start"]').click();
  s = await state();
  check('Solo from the hub fields only the player', s.run?.partyMode === 'solo' && s.run.party.length === 1);
  await action('failRun');
  await action('hub');
  await page.locator('[data-k="mode-party"]').click();
  check('returning to Party restores four pickers', await page.locator('.dr-comp-row').count() === 4);

  // ── 6. full dungeon with the autoplay bot (real sim + AI + rendering + HUD + audio), fast-forwarded ──
  const profileBefore = (await state()).profile;
  await action('startRun', { role: 'dps', partyMode: 'party', autoplay: true, dungeonId: 'dg.emberfall' });
  await sleep(400);
  // autoplay sessions skip the intro card; nothing to click
  await sleep(1500);
  await shot('06-explore');
  await action('speed', { mult: 4 });
  const seen = { combat: false, arena: false, miniboss: false, boss: false, phase2: false, phase3: false };
  // Sample the instruction, live hostiles, and self-tests in the same browser turn,
  // before a screenshot or a speed change can advance the encounter.
  const testedRooms = new Set();
  async function testArena(r, dungeon, label) {
    const job = arenaJobs[dungeon][r.room];
    if (!job || r.objectiveKey !== job || testedRooms.has(r.room)) return false;
    const sample = await page.evaluate(({ dungeon, room, job }) => {
      const game = window.__omGame, now = game.getState().run;
      if (now?.dungeon !== dungeon || now.room !== room || now.roomKind !== 'arena' ||
          now.objectiveKey !== job || now.hostiles <= 0) return null;
      return { tests: game.runSelfTests(), stats: game.getStats(), hostiles: now.hostiles };
    }, { dungeon, room: r.room, job });
    if (!sample) return false;
    testedRooms.add(r.room);
    check(dungeon+' arena: '+r.room, Object.keys(sample.tests).length > 0, `${job}, ${sample.hostiles} hostiles`);
    for (const [k, v] of Object.entries(sample.tests)) check(`selftest(${label}) ` + k, v.pass, v.detail);
    check(`${label} frame rate measured in combat`, sample.stats.fps > 0, `fps≈${sample.stats.fps.toFixed(0)} (headless software GL)`);
    return true;
  }
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline) {
    await sleep(500);
    s = await state();
    if (!s.run || s.phase === 'complete' || s.phase === 'failed') break;
    const r = s.run;
    const capture = async (key, name) => { if (!seen[key]) { seen[key] = true; await action('speed', { mult: 1 }); await sleep(1400); await shot(name); await action('speed', { mult: 4 }); } };
    if (await testArena(r, 'dg.emberfall', 'combat')) await capture('arena', '08-arena');
    if (r.hostiles > 0 && r.elapsed > 4 && r.roomIndex >= 1) await capture('combat', '07-combat');
    if (r.bossId !== null && r.roomIndex < 6) await capture('miniboss', '09-miniboss');
    if (r.bossId !== null && r.roomIndex >= 6) await capture('boss', '10-boss');
    if (r.bossId !== null && r.roomIndex >= 6 && r.bossPhase >= 2) await capture('phase2', '11-boss-phase2');
    if (r.bossId !== null && r.roomIndex >= 6 && r.bossPhase >= 3) await capture('phase3', '12-boss-phase3');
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

  // ── 7. the added classes: pick each in the hub with real clicks, start from the UI, then an in-run combat smoke
  //      with the bot; the four AI seats are filled by added classes too, so AI companions play them here as well ──
  const ADDED = [
    { key: 'mage', seat: 'dps', companions: { tank: 'paladin', healer: 'priest', dps2: 'rogue', dps3: 'mage' } },
    { key: 'rogue', seat: 'dps', companions: { tank: 'paladin', healer: 'priest', dps2: 'rogue', dps3: 'mage' } },
    { key: 'priest', seat: 'healer', companions: { tank: 'paladin', dps: 'mage', dps2: 'rogue', dps3: 'mage' } },
    { key: 'paladin', seat: 'tank', companions: { dps: 'rogue', healer: 'priest', dps2: 'rogue', dps3: 'mage' } },
    { key: 'ashbinder', seat: 'dps', companions: { tank: 'paladin', healer: 'priest', dps2: 'snarewright', dps3: 'ashbinder' } },
    { key: 'snarewright', seat: 'dps', companions: { tank: 'paladin', healer: 'priest', dps2: 'galecarver', dps3: 'snarewright' } },
    { key: 'galecarver', seat: 'dps', companions: { tank: 'paladin', healer: 'priest', dps2: 'ashbinder', dps3: 'galecarver' } },
  ];
  let shotNo = 15;
  const nn = () => String(shotNo++).padStart(2, '0');
  for (const c of ADDED) {
    // start every class from the founding companions so the picker clicks below have to do the work
    await action('hubSelect', { tab: 'play', partyMode: 'party', dungeonId: 'dg.emberfall', companions: { tank: 'tank', dps: 'dps', healer: 'healer', dps2: 'dps', dps3: 'dps' } });
    await sleep(200);
    const card = page.locator('[data-k="class-' + c.key + '"]').first();
    const hasCard = (await card.count()) > 0;
    if (hasCard) await card.click();
    await sleep(200);
    let pickersFound = 0;
    for (const [seat, cls] of Object.entries(c.companions)) {
      await pickCompanion(page,seat,cls);
      pickersFound++;
      await sleep(120);
    }
    s = await state();
    const picked = hasCard && (await card.getAttribute('aria-checked')) === 'true';
    const startLabel = ((await page.locator('[data-k="start"]').first().textContent()) || '').toLowerCase();
    check('hub: ' + c.key + ' selectable with real clicks', picked && startLabel.includes(c.key), 'aria-checked=' + picked + ', start button: ' + startLabel.replace(/\s+/g, ' ').trim());
    const compOk = pickersFound === Object.keys(c.companions).length && Object.entries(c.companions).every(([seat, cls]) => s.profile.companions[seat] === cls);
    check('hub: companions for ' + c.key + ' picked with real clicks', compOk, pickersFound + ' pickers clicked, ' + JSON.stringify(s.profile.companions));
    await page.locator('[data-k="class-' + c.key + '"]').first().scrollIntoViewIfNeeded();
    await shot(nn() + '-hub-class-' + c.key);
    await page.locator('[data-k="start"]').first().click();
    await page.waitForFunction(() => window.__omGame.getState().phase !== 'hub', null, { timeout: 15000 });
    await sleep(400);
    s = await state();
    const partyKeys = s.run ? s.run.party.map((p) => p.classKey).sort().join(',') : '';
    const want = [c.key, ...Object.values(c.companions)].sort().join(',');
    check('run: ' + c.key + ' starts from the hub with the chosen party', !!s.run && s.run.classKey === c.key && s.run.role === c.seat && partyKeys === want, partyKeys);
    // real inputs on the new kit: basic chain (hold), heavy, three skills, dodge
    await page.locator('.dr-enter').first().click();
    await sleep(400);
    // Read the combat bar with the pointer captured, including both jobs of signature tools.
    const roleSamples = {
      paladin: ['a2', ['Area taunt', 'Party heal']], priest: ['ult', ['Revive', 'Party heal']],
      rogue: ['a2', ['Stop cast', 'Control']], mage: ['a1', ['Control', 'AoE']],
      ashbinder: ['a1', ['Summon', 'AoE']], snarewright: ['a1', ['Control', 'AoE']],
      galecarver: ['a3', ['Move', 'Shield', 'AoE']],
    };
    const issues = await page.evaluate(([key, wanted]) => {
      const slots = [...document.querySelectorAll('.dr-actionbar .dr-skill')];
      const issues = slots.length === 8 ? [] : ['expected eight slots'];
      const rects = new Set();
      for (const s of slots) {
        const col = s.getBoundingClientRect(), icon = s.querySelector('.dr-slot').getBoundingClientRect();
        const art = s.querySelector('.dr-slot-icon .dr-art');
        if (!art?.style.backgroundImage || art.textContent || art.clientWidth < 24 || art.clientHeight < 24) issues.push('missing or undersized skill illustration');
        else {
          const rect = art.style.backgroundImage + ' ' + art.style.backgroundPosition;
          if (rects.has(rect)) issues.push('repeated equipped skill illustration');
          rects.add(rect);
        }
        const chips = [...s.querySelectorAll('.dr-skill-tags[aria-hidden=false] .dr-skill-chip')];
        const shown = chips.filter(chip => chip.checkVisibility({visibilityProperty:true}));
        if (!shown.length) issues.push('unlabelled slot');
        if (chips.length > shown.length) {
          const tags = chips[0].parentElement, more = tags.querySelector('.dr-more-wide');
          if (shown.length !== 3 || !more?.checkVisibility() || more.textContent !== '+'+(chips.length-shown.length) ||
              !chips.every(chip => tags.title.includes(chip.querySelector('canvas')?.getAttribute('aria-label')))) issues.push('missing overflow tag summary');
        }
        for (const chip of shown) {
          const r = chip.getBoundingClientRect();
          if (r.width <= 0 || r.top < icon.bottom || r.bottom > innerHeight ||
            r.left < Math.max(0,col.left)-1 || r.right > Math.min(innerWidth,col.right)+1 || chip.scrollWidth > chip.clientWidth+1) issues.push(chip.textContent);
        }
        if (s.querySelector('.dr-slot-'+key) && !wanted.every(text => chips.some(chip => chip.querySelector('canvas')?.getAttribute('aria-label')===text))) issues.push('signature labels');
      }
      return issues;
    }, roleSamples[c.key]);
    check('hud: ' + c.key + ' jobs visible below all eight combat slots', !issues.length, issues.join(', '));
    const q0 = (await state()).players['player-1'];
    await page.keyboard.down('w');
    await sleep(900);
    await page.keyboard.up('w');
    // Check W before any skill can move the player again (Recoil Shot moves 5 m back).
    const afterWalk = (await state()).players['player-1'];
    const walked = Math.hypot(afterWalk.x - q0.x, afterWalk.z - q0.z);
    await page.mouse.down();
    await sleep(900);
    await page.mouse.up();
    // let the chain's recovery end, then hold the heavy like a hand would, and give each skill room to start
    await sleep(700);
    await page.mouse.down({ button: 'right' });
    await sleep(250);
    await page.mouse.up({ button: 'right' });
    await sleep(1300);
    for (const k of ['q', 'e', 'r']) { await page.keyboard.press(k); await sleep(800); }
    await page.keyboard.press('Space');
    await sleep(400);
    const sAfter = await state();
    const q1 = sAfter.players['player-1'];
    // the keys must have started abilities of THIS kit: the basic chain (ids ending in a step number) plus at least
    // three different ones among heavy / skills / dodge
    const usedNow = sAfter.run ? sAfter.run.playerAbilitiesUsed : [];
    const chainUsed = usedNow.filter((id) => /\d$/.test(id));
    const othersUsed = usedNow.filter((id) => !/\d$/.test(id));
    // right mouse must start the heavy (the Rogue's spends Tally notches, and a fresh Rogue has none to spend)
    const HEAVY = { mage: 'mage.lodestar', priest: 'priest.hush', paladin: 'pal.censure', ashbinder: 'ash.cinderheart', snarewright: 'snare.longdraw', galecarver: 'gale.nail' };
    const heavyOk = c.key === 'rogue' || usedNow.includes(HEAVY[c.key]);
    check('run: ' + c.key + ' answers real inputs', walked > 1.5 && q1.alive && chainUsed.length >= 1 && othersUsed.length >= 3 && heavyOk, 'moved ' + walked.toFixed(2) + ' m, abilities started: ' + usedNow.join(', '));
    await page.evaluate(() => document.exitPointerLock());
    await sleep(200);
    await action('failRun');
    await page.waitForFunction(() => window.__omGame.getState().phase === 'failed', null, { timeout: 5000 });
    await action('hub');
    await sleep(300);
    // combat smoke: the bot plays the class through the first rooms of Emberfall at 4× with the same companions
    await action('startRun', { classKey: c.key, companions: c.companions, partyMode: 'party', autoplay: true, dungeonId: 'dg.emberfall' });
    await sleep(600);
    // the HUD must describe THIS party (entity ids repeat between runs; frames once kept the previous run's names)
    const frameNames = await page.evaluate(() => [...document.querySelectorAll('.dr-pf-name')].map((e) => (e.textContent || '').toLowerCase()));
    check('hud: party frames show the ' + c.key + ' party', frameNames.length === 5 && new Set(frameNames).size === 5 && frameNames[0].includes(c.key) && Object.values(c.companions).every((k) => frameNames.some((n) => n.includes(k))), frameNames.join(' | '));
    const names = (await state()).run.party.slice(1).map(p => p.name);
    const baseNames = {paladin:'Haldis', priest:'Lioren', rogue:'Tamsk', mage:'Ysmer', ashbinder:'Corvane', snarewright:'Ettra', galecarver:'Brannoch'};
    const seats = ['tank','healer','dps','dps2','dps3'].filter(seat=>seat!==c.seat);
    const classes = seats.map(seat=>c.companions[seat]);
    const expectedNames = classes.map((key,i)=>baseNames[key]+(classes.filter(k=>k===key).length>1 ? ' '+classes.slice(0,i+1).filter(k=>k===key).length : ''));
    check('hud: collision-only names for '+c.key, expectedNames.every((n,i)=>names[i]===n && frameNames[i+1].split(' · ')[0]===n.toLowerCase()), frameNames.join(' | '));
    await action('speed', { mult: 4 });
    let fought = false;
    let last = null;
    const until = Date.now() + 70000;
    while (Date.now() < until) {
      await sleep(400);
      s = await state();
      if (!s.run || s.phase === 'complete' || s.phase === 'failed') break;
      last = s.run;
      if (!fought && s.run.hostiles > 1 && s.run.roomIndex >= 1 && s.run.forces > 0) {
        fought = true;
        await action('speed', { mult: 1 });
        await sleep(1500);
        await shot(nn() + '-run-class-' + c.key);
        await action('speed', { mult: 4 });
      }
      if (fought && s.run.roomIndex >= 2) break;
    }
    await action('speed', { mult: 1 });
    check('run: ' + c.key + ' bot fights through the opening rooms', fought && !!last && last.roomIndex >= 2 && last.party.filter((p) => p.alive).length === 5 && s.phase !== 'failed',
      JSON.stringify(last && { room: last.room, forces: Math.round(last.forces), deaths: last.deaths, alive: last.party.filter((p) => p.alive).length }));
    if (s.run && s.phase !== 'complete' && s.phase !== 'failed') { await action('failRun'); await sleep(300); }
    await action('hub');
    await sleep(400);
    check('returns to hub after the ' + c.key + ' smoke', (await state()).phase === 'hub');
  }

  // ── 8. Moonwake Citadel: hub entry with a real click, arrival with real inputs + self-tests on the open-air map,
  //      then a full bot run that visits every wing ──
  await action('hubSelect', { tab: 'play', classKey: 'dps', partyMode: 'party', companions: { tank: 'tank', healer: 'healer' } });
  await sleep(200);
  const moonCard = page.locator('[data-k="dg-dg.moonwake"]').first();
  const hasMoon = (await moonCard.count()) > 0;
  if (hasMoon) await moonCard.click();
  await sleep(300);
  check('hub: Moonwake Citadel is listed and selectable', hasMoon && (await moonCard.getAttribute('aria-checked')) === 'true');
  await shot(nn() + '-hub-moonwake');
  await page.locator('[data-k="start"]').first().click();
  await page.waitForFunction(() => window.__omGame.getState().phase !== 'hub', null, { timeout: 15000 });
  await sleep(500);
  s = await state();
  check('Moonwake run starts from the hub', !!s.run && s.run.dungeon === 'dg.moonwake' && s.run.party.map(p => p.role).sort().join(',') === 'dps,dps,dps,healer,tank' && typeof s.run.zone === 'string' && s.run.zone.length > 0, JSON.stringify(s.run && { dungeon: s.run.dungeon, room: s.run.room, zone: s.run.zone }));
  await page.locator('.dr-enter').first().click();
  await sleep(400);
  const m0 = (await state()).players['player-1'];
  await page.keyboard.down('w');
  await sleep(2200);
  await page.keyboard.up('w');
  const m1 = (await state()).players['player-1'];
  check('Moonwake: W walks the arrival terrace', Math.hypot(m1.x - m0.x, m1.z - m0.z) > 4, 'moved ' + Math.hypot(m1.x - m0.x, m1.z - m0.z).toFixed(2) + ' m');
  await shot(nn() + '-moonwake-arrival');
  tests = await page.evaluate(() => window.__omGame.runSelfTests());
  for (const [k, v] of Object.entries(tests)) check('selftest(moonwake explore) ' + k, v.pass, v.detail);
  const mst = await stats();
  check('Moonwake renders frames', mst.drawCalls > 0 && mst.triangles > 0, JSON.stringify(mst));
  await page.evaluate(() => document.exitPointerLock());
  await sleep(200);
  await action('failRun');
  await page.waitForFunction(() => window.__omGame.getState().phase === 'failed', null, { timeout: 5000 });
  await action('hub');
  await sleep(400);

  await action('startRun', { role: 'dps', partyMode: 'party', autoplay: true, dungeonId: 'dg.moonwake' });
  await sleep(1200);
  await action('speed', { mult: 4 });
  const moonRooms = [];
  const moonZones = new Set();
  const moonSeen = { combat: false, arena: false, miniboss: false, boss: false, phase3: false };
  const moonDeadline = Date.now() + 330000;
  while (Date.now() < moonDeadline) {
    await sleep(400);
    s = await state();
    if (!s.run || s.phase === 'complete' || s.phase === 'failed') break;
    const r = s.run;
    const still = async (name, settle = 1300) => { await action('speed', { mult: 1 }); await sleep(settle); await shot(nn() + '-' + name); await action('speed', { mult: 4 }); };
    if (await testArena(r, 'dg.moonwake', 'moonwake combat')) { moonSeen.arena = true; await still('moonwake-arena-' + r.room); }
    if (r.room && !moonRooms.includes(r.room)) { moonRooms.push(r.room); if (r.zone) moonZones.add(r.zone); await still('moonwake-' + r.room, 1800); }
    if (!moonSeen.combat && r.hostiles > 2 && r.room === 'bailey' && r.forces > 0) { moonSeen.combat = true; await still('moonwake-bailey-combat'); }
    if (!moonSeen.miniboss && r.bossId !== null && r.room === 'belfry') { moonSeen.miniboss = true; await still('moonwake-miniboss', 2600); }
    if (!moonSeen.boss && r.bossId !== null && r.room === 'nave') { moonSeen.boss = true; await still('moonwake-boss', 2600); }
    if (!moonSeen.phase3 && r.bossId !== null && r.room === 'nave' && r.bossPhase >= 3) { moonSeen.phase3 = true; await still('moonwake-boss-phase3', 2000); }
  }
  await action('speed', { mult: 1 });
  check('Moonwake bot run visits all eight spaces in route order', moonRooms.join('>') === 'gate>bailey>garth>scriptorium>belfry>rampart>ascent>nave', moonRooms.join('>'));
  check('Moonwake names at least four wings', moonZones.size >= 4, [...moonZones].join(' | '));
  for (const rooms of Object.values(arenaJobs)) for (const room of Object.keys(rooms))
    check('combat self-tests ran during the authored arena: ' + room, testedRooms.has(room));
  for (const [k, v] of Object.entries(moonSeen)) check('Moonwake bot run reached: ' + k, v);
  s = await state();
  check('Moonwake bot run completes the instance (win path)', s.phase === 'complete' && s.result && s.result.success === true, JSON.stringify(s.result && { success: s.result.success, timed: s.result.timed, upgrade: s.result.upgrade, deaths: s.result.deaths, finalTime: Math.round(s.result.finalTime) }));
  await sleep(4000);
  await shot(nn() + '-moonwake-results');
  await action('hub');
  await sleep(500);
  check('returns to hub after Moonwake', (await state()).phase === 'hub');

  await narrowCompanionFocus(browser, page.url(), check, errors);
  await partyLayouts(browser, page.url(), outDir, check, errors);
  await soloEntries(browser, page.url(), check, errors);
  await switchLive(browser,page.url(),check,errors);
  for (const locale of ['en-XA','zh-CN']) await walkLocale(browser, page.url(), outDir, check, errors, locale);
  check('no console/page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} finally {
  await browser.close();
  server.kill();
}
await writeFile(outDir + '/report.json', JSON.stringify({ results, errors }, null, 2));
console.log(failed ? '\nPLAYTEST FAILED' : '\nPLAYTEST PASSED', '(' + results.filter((r) => r.pass).length + '/' + results.length + ' checks) — screenshots in ' + outDir + '/');
process.exit(failed ? 1 : 0);
