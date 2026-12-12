import {delayedLanLink} from './lan-delay-link.mjs';
import {tsImport} from 'tsx/esm/api';
const {decodeControl}=await tsImport('../src/net/wireMessages.ts',import.meta.url);
// Two independent browser profiles on loopback. This is automation, not real LAN acceptance.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
const server = spawn(
  process.execPath,
  ['dist-lan/server.mjs', '--port', '0', '--host', '127.0.0.1', '--code', 'K7QP2M'],
  { stdio: ['ignore', 'pipe', 'inherit'] },
);
server.on('exit',(code,signal)=>console.log('LAN host exit',code,signal));
let browser, link;
const twoClients = process.argv.includes('--two-clients');
try {
  const port = await new Promise((resolve, reject) => {
    let log = '';
    server.stdout.on('data', (b) => {
      log += b;
      const m = log.match(/http:\/\/localhost:(\d+)/);
      if (m) resolve(m[1]);
    });
    server.once('exit', (c) => reject(Error('Server exited: ' + c)));
  });
  if(process.argv.includes('--weak-network'))link=await delayedLanLink(port);
  const url = `http://127.0.0.1:${link?.port??port}/#join=K7QP2M`;
  browser = await chromium.launch({
    ...(process.env.DR_BROWSER ? {executablePath:process.env.DR_BROWSER} : {channel:'chrome'}),
    args: [
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      ...(process.platform === 'win32' ? ['--enable-gpu','--use-angle=d3d11','--force_high_performance_gpu'] : []),
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  });
  const errors = [];
  const sent = new Map();
  const client = async (name, profile = {}) => {
    const page = await browser.newPage({ viewport: { width: 800, height: 520 }, locale: 'en-US' });
    const frames = [];
    sent.set(name, frames);
    page.on('websocket', socket => {
      socket.on('framesent', ({payload}) => {
        const message=typeof payload==='string'?JSON.parse(payload):decodeControl(payload);
        if (['sit','swap','answer'].includes(message.type)) frames.push(message);
      });
      socket.on('framereceived', ({payload}) => {
        if (typeof payload !== 'string' || !/^\{"type":"(?:error|runStart|complete|serverClosing)"/.test(payload)) return;
        const m = JSON.parse(payload);
        console.log(name, m.type, m.code ?? m.options?.dungeonId ?? '');
      });
      socket.on('close', () => console.log(name, 'socket closed'));
    });
    page.on('pageerror', (e) => { errors.push(String(e)); console.error(name, e.message); });
    page.on('console', (m) => {
      if (m.text().startsWith('LAN transport:')||m.text().startsWith('LAN stream decode:')) console.log(name,m.text());
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.addInitScript(saved => {
      localStorage.setItem('dungeonrush.profile.v1', JSON.stringify(saved));
      const NativeWorker=window.Worker;
      window.Worker=class extends NativeWorker {
        constructor(url,options){super(url,options);if(!new URL(url,document.baseURI).pathname.endsWith('/lan-socket.js'))return;
          this.addEventListener('message',({data})=>{
            if(data.message?.type==='runStart'){const {runId,seat,playerId,seats}=data.message;window.__lanProof={generation:(window.__lanProof?.generation??0)+1,run:{runId,seat,playerId,seats},fullTick:null};}
            const connection=window.__lanProof;
            for(const m of data.snapshots??(data.snapshot?[data.snapshot]:[])){window.__compactSnapshotTick=m.snap.tick;if(connection&&m.snap.full&&Object.values(connection.run.seats).every(id=>m.snap.entities.set.some(e=>e.id===id)))connection.fullTick=m.snap.tick;}
          });
        }
      };
    }, { ...profile, settings: { ...profile.settings, quality: 'low', locale: 'en' } });
    await page.goto(url);
    await page.getByLabel('Player name').fill(name);
    console.log(name, 'renderer', await page.locator('#game').getAttribute('data-renderer'));
    await page.getByRole('button', { name: 'Join lobby', exact: true }).click();
    return page;
  };
  const loan = (uid, ilvl) => ({uid, baseId:'wpn.gloamfangs', rarity:'common', ilvl});
  const skills = ['pal.sc.touch','pal.sc.respite','pal.sc.unburden','pal.ba.knellwave'];
  const a = await client('Orrin', {version:1, inventory:[loan('orrin-loan',40)]}),
    b = await client('Maelis', {version:1, inventory:[loan('maelis-loan',39)], lastClass:'paladin',
      roles:{paladin:{spec:2, specs:{2:{loadout:skills}}}}});
  await a.setViewportSize({width:1280, height:800});
  assert.ok(await a.locator('[data-k=start]').evaluate(el => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.x+r.width/2, r.y+r.height/2)?.closest('.dr-lan');
  }), 'lobby covers the sticky Sortie button');
  await a.setViewportSize({width:800, height:520});
  await a.getByRole('button', { name: 'Sit in Healer' }).click();
  await b.getByRole('button', { name: 'Sit in Tank' }).click();
  await a.locator('[data-lan-seat=tank]').getByRole('button', {name:'Request swap'}).click();
  await b.getByRole('button', {name:'Accept', exact:true}).click();
  await b.locator('[data-pick=healer]').waitFor();
  assert.equal(await b.locator('[data-pick=healer]').locator('[aria-selected=true]').getAttribute('data-value'), 'paladin:2');
  for (const [name, types] of [['Orrin',['sit','swap']],['Maelis',['sit','answer']]]) {
    for (const type of types) {
      const message = sent.get(name).find(m=>m.type===type);
      assert.equal(message.bag[0].uid,name.toLowerCase()+'-loan');
      assert.equal(message.summary.level,1);
      assert.ok(Number.isInteger(message.spec));
      assert.equal(message.loadout.length,4);
    }
    await a.locator('[data-k=aiGear]').filter({hasText:name}).first().waitFor();
  }
  assert.deepEqual(sent.get('Maelis').find(m=>m.type==='answer').loadout,skills);
  console.log('PASS: sit, swap and accepted answer sent summary, nonempty bag, spec and four skills. Both lenders appear in the AI gear preview.');
  await a.evaluate(() => {
    for (const [seat, cls] of [
      ['dps2', 'rogue'],
      ['dps3', 'mage'],
    ]) {
      document.querySelector(`[data-pick=${seat}] [data-value="${cls}"]`).click();
    }
  });
  await a.waitForFunction(() => {
    const picks = JSON.parse(localStorage.getItem('dungeonrush.profile.v1'))?.companions;
    return picks?.dps2 === 'rogue' && picks.dps3 === 'mage';
  });
  await b.locator('[data-lan-seat=dps3]').filter({ hasText: 'Mage' }).waitFor();
  assert.equal(
    await a.evaluate(() => JSON.parse(localStorage.getItem('dungeonrush.profile.v1')).companions.dps3),
    'mage',
  );
  const dungeonId=process.argv.slice(2).find(arg=>!arg.startsWith('--'))??'dg.emberfall';
  const dungeon = page => page.getByRole('tablist',{name:'Dungeon',exact:true});
  assert.ok(await dungeon(b).getByRole('tab').count() > 0);
  assert.equal(await dungeon(b).locator('button:enabled').count(), 0);
  await dungeon(a).locator(`[data-value="${dungeonId}"]`).click();
  const ranged = ['ashbinder', 'snarewright', 'galecarver'];
  const seats = ['dps', 'dps2', 'dps3'];
  for (const [i, seat] of seats.entries()) {
    const pick = a.locator(`[data-pick=${seat}]`);
    const options = await pick.getByRole('tab').evaluateAll(nodes => nodes.map(n => n.dataset.value));
    assert.ok(ranged.every(cls => options.includes(cls)), seat + ' offers all ranged classes');
    await pick.locator(`[data-value="${ranged[i]}:${[1,2,2][i]}"]`).click();
    await b.waitForFunction(([s, cls]) => document.querySelector(`[data-lan-seat=${s}]`).textContent.toLowerCase().includes(cls), [seat, ranged[i]]);
  }
  await a.waitForFunction(()=>{
    const saved=JSON.parse(localStorage.getItem('dungeonrush.profile.v1')).companionSpecs;
    return ['dps','dps2','dps3'].every((seat,i)=>saved?.[seat] === [1,2,2][i]);
  });
  await a.setViewportSize({width:390, height:844});
  const tank = a.locator('[data-pick=tank] [aria-selected=true]');
  await tank.focus();
  const lobbyBody = a.locator('.dr-lan>.dr-panel');
  await lobbyBody.evaluate(el => { el.scrollTop = el.scrollHeight; });
  const viewport = () => lobbyBody.evaluate(el => ({
    top: el.scrollTop, max: el.scrollHeight - el.clientHeight,
    dungeonY: el.querySelector('[data-k=lan-dungeon]').getBoundingClientRect().y,
  }));
  const before = await viewport();
  const value = await tank.getAttribute('data-value');
  assert.ok(before.top > 0 && await tank.evaluate(el => el.getBoundingClientRect().bottom < 0));
  await b.getByRole('button', { name: 'Ready', exact: true }).click();
  await a.locator('[data-lan-seat=healer]').filter({hasText:'Ready'}).waitFor();
  const after = await viewport();
  assert.equal(after.top, Math.min(before.top, after.max));
  assert.ok(Math.abs(after.dungeonY - before.dungeonY) <= 1);
  assert.ok(await tank.evaluate((el, value) => el === document.activeElement && el.dataset.value === value, value));
  console.log('PASS: peer Ready preserved tank focus and dungeon position', { value, before, after });
  await a.setViewportSize({width:800, height:520});
  await a.getByRole('button', { name: 'Ready', exact: true }).click();
  await a.getByRole('button', { name: 'Start run', exact: true }).click();
  try {
    await a.waitForFunction(([classes, dungeon]) => {
      const run = window.__omGame.getState().run;
      return run?.dungeon === dungeon && classes.every(cls => run.party.some(p => p.kind === 'companion' && p.classKey === cls));
    }, [ranged, dungeonId], { timeout: 270000, polling: 250 });
  } catch (err) {
    for (const page of [a,b]) console.error('LAN entry state', await page.evaluate(() => ({
      phase: window.__omGame?.getState().phase,
      party: window.__omGame?.getState().run?.party,
      status: document.body.innerText.slice(-600),
    })));
    throw err;
  }
  await Promise.all([a,b].map(page=>page.waitForFunction(()=>Number.isInteger(window.__compactSnapshotTick),undefined,{timeout:90000})));
  console.log('LAN dungeon',dungeonId,'compact snapshots confirmed on both clients');
  const loaded = await b.waitForFunction(()=>{
    const run=window.__omGame.getState().run;
    return run?.specId==='paladin.sanctum' && run.loadout;
  }, undefined, { timeout: 90000, polling: 200 });
  const loadout = await loaded.jsonValue();
  assert.deepEqual([loadout.a1,loadout.a2,loadout.a3,loadout.a4],skills);
  console.log('PASS: swapped Paladin Sanctum spawned with the saved borrowed fourth skill.');
  if(link){
    const generation=await b.evaluate(()=>window.__lanProof.generation), connections=link.sockets, tick=await b.evaluate(()=>window.__compactSnapshotTick);
    link.stall(900);await new Promise(r=>setTimeout(r,1250));
    await b.waitForFunction(t=>window.__compactSnapshotTick>t+30,tick,{timeout:12000});
    assert.equal(await b.evaluate(()=>window.__lanProof.generation),generation);assert.equal(link.sockets,connections);
    console.log('PASS: 300 ms RTT plus jitter and 900 ms freeze recovered on both original connections');
  }
  if (process.argv.includes('--reconnect')) {
    await b.waitForFunction(()=>window.__lanProof?.fullTick!=null,null,{timeout:90000,polling:150});
    const before=await b.evaluate(()=>window.__lanProof);
    if(link){link.stall(2800);}else{
      await b.context().setOffline(true);
      await new Promise(r=>setTimeout(r,2400));
      await b.context().setOffline(false);
    }
    await b.waitForFunction(old=>{
      const current=window.__lanProof, app=window.__omGame.getState();
      return current.generation>old.generation && current.fullTick>=old.fullTick && current.fullTick!==null &&
        app.selfId==='seat-'+old.run.playerId && app.players[app.selfId]?.connected && app.run?.party.length===5;
    },before,{timeout:270000,polling:150});
    const after=await b.evaluate(()=>({proof:window.__lanProof, state:window.__omGame.getState().run}));
    assert.deepEqual(after.proof.run,before.run);
    assert.equal(after.state.dungeon,dungeonId);
    assert.equal(after.state.specId,'paladin.sanctum');
    assert.deepEqual([after.state.loadout.a1,after.state.loadout.a2,after.state.loadout.a3,after.state.loadout.a4],skills);
    console.log('PASS: new connection restored the same run, seat, five entity IDs and four skills',before.fullTick,after.proof.fullTick);
  }
  for (const [actor, observer] of [
    [a, b],
    [b, a],
  ]) {
    await actor.bringToFront();
    await actor.locator('.dr-enter').click({ force: true, timeout: 60000 });
    await actor.waitForFunction(() => window.__omGame.getState().inputActive && !document.pointerLockElement, undefined, { timeout: 60000, polling: 200 });
    const seat = await actor.waitForFunction(() => {
      const state = window.__omGame.getState();
      return state.run && state.selfId.startsWith('seat-') && state.selfId;
    }, undefined, { timeout: 60000, polling: 200 });
    const own = await seat.jsonValue();
    const connected = await observer.waitForFunction(id => {
      const p = window.__omGame.getState().players[id];
      return p?.connected && { x: p.x, z: p.z };
    }, own, { timeout: 60000, polling: 200 });
    const start = await connected.jsonValue();
    await actor.keyboard.down('w');
    try {
      await observer.waitForFunction(
        ([id, x, z]) => {
          const p = window.__omGame.getState().players[id];
          return p && Math.hypot(p.x - x, p.z - z) > 0.4;
        },
        [own, start.x, start.z],
        { timeout: 60000, polling: 200 },
      );
      const end = await observer.evaluate(id => window.__omGame.getState().players[id], own);
      console.log('PASS: replicated keyboard movement for', own, {start:[start.x,start.z], end:[end.x,end.z]});
    } finally {
      await actor.keyboard.up('w');
    }
  }
  for (const [page, other] of [
    [a, b],
    [b, a],
  ]) {
    await page.waitForFunction(() => {
      const s = window.__omGame.getState(),
        p = s.players[s.selfId],
        g = s.run?.playerObjectivePos,
        el = document.querySelector('.dr-obj-dist'); // On-screen goals use world brackets; both presentations update distance.
      if (!g || !p || !el || !['active','intro'].includes(s.phase)) return false;
      const distance = Math.hypot(g.x - p.x, g.z - p.z);
      const meters = el.textContent.match(/(\d+)\s*m\s*$/);
      return Number.isFinite(distance) && meters && Number(meters[1]) === Math.round(distance);
    }, undefined, { timeout: 60000, polling: 200 });
  }
  if (twoClients) {
    assert.deepEqual(errors, []);
    console.log('PASS: two browser profiles joined', dungeonId, 'and observed each other move and matched both objective distances.');
  } else {
  const c = await client('Vesper');
  for (const [page, seat] of [
    [c, 1],
    [await client('Fourth'), 2],
    [await client('Fifth'), 3],
  ]) {
    await page.getByRole('button', { name: 'Take over DPS ' + seat, exact: true }).click();
    await page.locator('.dr-enter').waitFor();
    assert.equal(await page.evaluate(() => window.__omGame.getState().run.specId), ['ashbinder.slowburn','snarewright.wayfarer','galecarver.groundwire'][seat-1]);
  }
  const sixth = await client('Waiting');
  await sixth.getByText(/Waiting: 1/).waitFor();
  assert.equal(await sixth.locator('.dr-enter:visible').count(), 0);
  await a.locator('.dr-pf-name').filter({ hasText: 'Vesper' }).waitFor();
  await b.close();
  await a.waitForFunction(() =>
    window.__omGame.getState().run.party.some((e) => e.role === 'healer' && e.kind === 'companion'),
  );
  await c.bringToFront();
  await c.locator('.dr-enter').click();
  await c.waitForFunction(() => window.__omGame.getState().inputActive && !document.pointerLockElement);
  await c.waitForTimeout(150);
  await c.keyboard.press('Escape');
  await c.getByText('The run continues while this menu is open.').waitFor();
  const tick = await c.evaluate(() => window.__omGame.getStats().tick);
  await c.waitForFunction((n) => window.__omGame.getStats().tick > n + 10, tick);
  assert.deepEqual(errors, []);
  console.log(
    'PASS: two humans moved on each other’s screens, disconnect/AI cover, three DPS takeovers, sixth waited, AI pick persisted and propagated, own objective distance, menu kept ticking, no browser errors.',
  );
  }
} finally {
  await browser?.close();
  await link?.close();
  if (server.exitCode === null) {
    const end = once(server, 'exit');
    server.kill('SIGINT');
    await end;
  }
}
