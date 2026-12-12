// Integration fixtures drive the host clock in this process; the shipped server has no test-control endpoint.
import { chromium } from 'playwright-core';
import { sortiePane } from './sortie-controls.mjs';
import assert from 'node:assert/strict';
import { parseCli } from '../src/server/cli.ts';
import { startHost } from '../src/server/transport.ts';
import { loadAssets } from '../src/server/http.ts';
import { newProfile, sanitizeItem, PROFILE_KEY, BACKUP_KEY } from '../src/meta/profile.ts';
import { createAutoplayBrain } from '../src/ai/index.ts';
import { nearestUse } from '../src/run/beats/interact.ts';
import { setImmediate as yieldToSockets } from 'node:timers/promises';
import { mkdir, writeFile } from 'node:fs/promises';
const dungeonId = process.argv[2] || 'gw.outpost';
let clockOffset = 0;
const sockets = new Map();
const host = await startHost(
  parseCli(['--host', '127.0.0.1', '--port', '0', '--code', 'K7QP2M']),
  await loadAssets('dist-lan/client'),
  { manual:true, now: () => clockOffset, onPeerConnected:(id,socket)=>sockets.set(id,socket) },
);
let browser;
const until = async (f) => {
  for (let i = 0; i < 300 && !f(); i++) await new Promise((r) => setTimeout(r, 10));
  assert.ok(f());
};
async function pressButton(button) {
  await button.waitFor({state:'visible'});
  await button.evaluate(el=>{
    if(!(el instanceof HTMLButtonElement) || el.disabled)throw Error('Button unavailable');
    el.click();
  });
}
// Terminal packets and profile writes use the real worker socket and page handlers.
// Leave GPU time for both pages while the test reads the results and imports saves.
function scheduleLifecycleFrames() {
  const nativeFrame=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=callback=>nativeFrame(time=>{
    if(document.querySelector('[data-k=res-hub]')?.isConnected){
      setTimeout(()=>callback(performance.now()),250);
    }else callback(time);
  });
}
try {
  browser = await chromium.launch({
    ...(process.env.DR_BROWSER ? { executablePath: process.env.DR_BROWSER } : { channel: 'chrome' }),
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding',
      '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows',
      ...(process.platform === 'win32' ? ['--use-angle=d3d11','--enable-gpu','--force_high_performance_gpu'] : [])],
  });
  const context = await browser.newContext({ viewport: { width: 640, height: 400 }, locale:'en-US' });
  context.setDefaultTimeout(120000);
  const p = await context.newPage();
  await p.addInitScript(scheduleLifecycleFrames);
  const errors = [];
  const pageError = error => { errors.push(String(error)); console.error(error); };
  p.on('pageerror', pageError);
  p.on('console', m => { if (m.type() === 'error') console.error('Browser:', m.text()); });
  p.on('websocket', socket => {
    let first = true;
    socket.on('close', () => console.log('Host browser socket closed', host.room.state().phase));
    socket.on('framereceived', ({payload}) => {
      if (typeof payload !== 'string') return;
      if (/^\{"type":"(?:runStart|error|complete)"/.test(payload)) console.log('Received', JSON.parse(payload).type);
      else if (first && payload.startsWith('{"type":"snap"')) {
        first = false;
        console.log('Received first snapshot', payload.length, 'characters');
      }
    });
  });
  const prior = { ...newProfile(), shards: 27 };
  prior.settings = { ...prior.settings, locale:'en', quality:'low' };
  const loan = sanitizeItem({...prior.roles.mage.gear.weapon,uid:'lifecycle-loan',dropIlvl:24});
  prior.inventory.push(loan);
  await p.addInitScript(
    ({ key, profile }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(profile));
    },
    { key: PROFILE_KEY, profile: prior },
  );
  const url = `http://127.0.0.1:${host.port}/`;
  await p.goto(url);
  await p.locator('[data-k=tab-settings]').click();
  await p.locator('input[type=file]').setInputFiles({
    name: 'profile.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...prior, shards: 38 })),
  });
  await p.getByRole('alertdialog').getByRole('button', { name: 'Import profile' }).click();
  assert.deepEqual(
    await p.evaluate(
      ([a, b]) => [JSON.parse(localStorage.getItem(a)).shards, JSON.parse(localStorage.getItem(b)).shards],
      [PROFILE_KEY, BACKUP_KEY],
    ),
    [38, 27],
  );
  const savedLoan=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).inventory.find(item=>item.uid==='lifecycle-loan'),PROFILE_KEY);
  assert.equal(savedLoan.dropIlvl,24);
  await p.locator('[data-k=tab-play]').click();
  await sortiePane(p, 'party');
  await p.locator('[data-k=lan]').click();
  await p.getByLabel('Join code').fill('K7QP2M');
  await p.getByRole('button', { name: 'Join lobby' }).click();
  await p.getByRole('button', { name: 'Sit in Tank' }).click();
  await p.getByRole('tablist', {name:'Dungeon',exact:true}).locator(`[data-value="${dungeonId}"]`).click();
  await p.locator('[data-k="aiGear"]').first().waitFor();
  const planned = Object.values(host.room.state().aiGear).flatMap(g=>g.pieces).filter(piece=>piece.source==='bag');
  assert.equal(planned.length,1);
  assert.equal(planned[0].owner,host.room.state().people[0].name);
  const duplicate = await context.newPage();
  await duplicate.goto(url + '#join=K7QP2M');
  await duplicate.getByRole('button', { name: 'Join lobby' }).click();
  await duplicate.getByText('This browser is already in the party in another tab.').waitFor();
  assert.equal(await duplicate.evaluate(() => location.hash), '');
  await duplicate.close();
  const start = async () => {
    await p.getByRole('button', { name: 'Ready', exact: true }).click();
    await p.getByRole('button', { name: 'Start run' }).click();
    await until(()=>host.room.state().phase==='starting');
    clockOffset+=5000;
    host.room.poll();
    try {
      await p.locator('.dr-enter').waitFor({timeout:120000});
    } catch (error) {
      console.error('Entry state', host.room.state().phase, await p.evaluate(() => ({
        phase: window.__omGame?.getState().phase, body: document.body.innerText.slice(-1000),
        error: document.querySelector('[data-frame-error]')?.textContent,
      })));
      throw error;
    }
  };
  await start();
  assert.equal(host.room.run.session.options.dungeonId, dungeonId);
  const late = await browser.newPage({locale:'en-US', viewport:{width:640,height:400}});
  late.setDefaultTimeout(120000);
  await late.addInitScript(scheduleLifecycleFrames);
  late.on('pageerror', pageError);
  await late.addInitScript(key => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({version:1, settings:{locale:'en', quality:'low'}}));
  }, PROFILE_KEY);
  await late.goto(url + '#join=K7QP2M', {waitUntil:'domcontentloaded'});
  await late.getByLabel('Player name').fill('Late healer');
  await late.getByRole('button', { name: 'Join lobby' }).click();
  await late.getByRole('button', { name: 'Take over DPS 3' }).click();
  await late.locator('.dr-enter').waitFor();
  // Finish loading the actual run before accelerating the authoritative simulation.
  for(const page of [p,late]){
    await page.bringToFront();
    await pressButton(page.locator('.dr-enter'));
  }
  // Simulate a timed finish quickly to exercise the real result message and browser persistence path.
  const s = host.room.run.session;
  const advanceFight = async (session, beforeFinish=false) => {
    console.log('Starting accelerated fight', host.room.state().people.map(({name,online,seat})=>({name,online,seat})));
    for (const e of session.world.party()) if (e.kind === 'player') e.brain = createAutoplayBrain(e.role, () => session.run);
    let nextYield = performance.now() + 30;
    for (let i = 0; i < 80000 && !session.run.result; i++) {
      const beat = session.run.beat;
      if (beat?.type === 'recover') {
        for (const actor of session.world.party()) {
          if (actor.kind === 'player' && nearestUse(beat.actors, actor, beat.room) !== undefined) actor.intent.interact = true;
        }
      }
      host.room.run.step();
      const boss=session.run.bossId && session.world.getEntity(session.run.bossId);
      if(beforeFinish && boss?.alive && boss.hp<boss.stats.maxHp*.2) return;
      if (performance.now() >= nextYield) {
        await yieldToSockets();
        nextYield = performance.now() + 30;
      }
    }
    host.room.tick();
    console.log('Host settlement', host.room.state().phase, session.run.result?.dungeonId, session.run.result?.elapsed,
      host.room.state().people.map(({name,online,seat})=>({name,online,seat})));
    assert.ok(session.run.result,`Run stalled in ${session.run.rooms[session.run.roomIndex]?.id} at ${session.world.time}s`);
  };
  await advanceFight(s);
  assert.ok(s.run.result.success && s.run.result.timed);
  const resultButton = async page=>{
    await page.bringToFront();
    const button=page.locator('[data-k=res-hub]');
    await button.waitFor({state:'visible'});
    return button;
  };
  for(const page of [p,late])await resultButton(page);
  const scores=async page=>{
    await page.bringToFront();
    const values=await page.evaluate(()=>{
      const scopes=document.querySelectorAll('[data-k=result-scope] [role=tab]');
      if(scopes.length<2)throw Error('The result has no final encounter');
      const last=scopes[scopes.length-1];last.click();
      if(last.getAttribute('aria-selected')!=='true')throw Error('Final encounter did not become active');
      return Array.from(document.querySelectorAll('.dr-meters .dr-meter-val'),cell=>cell.textContent);
    });
    assert.equal(values.length,30,'five party members with six statistics each');
    return values;
  };
  assert.deepEqual(await scores(p),await scores(late));
  console.log('PASS: two seats display identical final boss numbers in all six result columns.');
  const drop = await late.evaluate((k) => JSON.parse(localStorage.getItem(k)), PROFILE_KEY);
  assert.deepEqual(await p.evaluate(k => JSON.parse(localStorage.getItem(k)).inventory.filter(it=>it.uid==='lifecycle-loan'),PROFILE_KEY), [savedLoan]);
  assert.equal(drop.inventory.some(it=>it.uid===loan.uid),false);
  assert.equal(drop.timedClears,1);
  assert.equal(drop.records[s.run.result.dungeonId].classKey,'rogue');
  assert.equal(drop.records[s.run.result.dungeonId].mode,'lan');
  assert.equal(drop.lastClass, 'rogue');
  assert.equal(drop.runsCompleted, 1);
  assert.equal(drop.sealDepth, Math.max(6, 1 + s.run.result.upgrade));
  assert.equal(await late.locator('.dr-results tbody tr').filter({ hasText: 'you' }).count(), 1);
  // Reload the paid drop-in before acknowledgment: the new page must republish its saved Seal.
  await late.reload();
  await late.getByRole('heading', { name: 'LAN lobby' }).waitFor();
  // Closing during results must recover to a usable lobby without paying the result twice.
  await pressButton(await resultButton(p));
  await until(() => host.room.state().cap > 1);
  assert.equal(host.room.state().people.find((p) => p.name === 'Late healer')?.seal, drop.sealDepth);
  assert.equal(await late.evaluate((k) => JSON.parse(localStorage.getItem(k)).runsCompleted, PROFILE_KEY), 1);
  await late.getByRole('button', { name: 'Disconnect' }).click();
  await late.close();
  await p.getByRole('spinbutton', { name: 'Seal depth' }).fill('2');
  await p.getByRole('spinbutton', { name: 'Seal depth' }).press('Tab');
  await until(() => host.room.state().depth === 2);
  const paid = await p.evaluate((k) => localStorage.getItem(k), PROFILE_KEY);
  assert.equal(JSON.parse(paid).runsCompleted, 1);
  assert.equal(JSON.parse(paid).lanApplied.length,1);
  await start();
  const seat=host.room.state().leader;
  const dropLeader=async()=>{
    // Stop new connections before dropping the established server socket. The real
    // socket worker still owns the token and its normal reconnect timer.
    await context.setOffline(true);
    sockets.get(seat).terminate();
    await until(()=>host.room.state().people.some(x=>x.id===seat && !x.online));
    clockOffset+=3001;
    host.room.poll();
    assert.equal(host.room.run.entity('tank').kind,'companion');
    assert.ok(host.room.run.entity('tank').brain);
  };
  await dropLeader();
  const originalEntity=host.room.run.entity('tank').id;
  await context.setOffline(false);
  await until(()=>host.room.state().people.some(x=>x.id===seat && x.online && x.seat==='tank'));
  assert.equal(host.room.run.entity('tank').id,originalEntity);
  assert.equal(host.room.run.entity('tank').kind,'player');
  console.log('PASS: after three seconds offline AI takes the tank, and the reconnecting player reclaims the same entity.');
  const session = host.room.run.session;
  await advanceFight(session,true);
  await dropLeader();
  await advanceFight(session);
  assert.ok(session.run.result?.success);
  host.room.tick();
  await context.setOffline(false);
  await resultButton(p);
  const redeemed=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),PROFILE_KEY);
  assert.equal(redeemed.runsCompleted,2);
  assert.equal(new Set(redeemed.lanApplied).size,2);
  await pressButton(await resultButton(p));
  await until(() => host.room.state().phase === 'lobby');
  await start();
  const unchanged = await p.evaluate((k) => localStorage.getItem(k), PROFILE_KEY);
  const missed = host.room.run.session;
  await advanceFight(missed,true);
  await dropLeader();
  await advanceFight(missed);
  assert.ok(missed.run.result?.success);
  host.room.tick();
  clockOffset += 90001;
  host.room.poll();
  await context.setOffline(false);
  await p.getByText('You were away when the run ended or your reservation expired. No rewards.').waitFor();
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), PROFILE_KEY), unchanged);
  assert.deepEqual(errors, []);
  await mkdir('playtest-out/lan-lifecycle',{recursive:true});
  await writeFile('playtest-out/lan-lifecycle/results.json',JSON.stringify({
    dungeonId,browser:browser.version(),driver:'production socket worker',errors,
    sessions:[s,session,missed].map(({options,run})=>({depth:options.depth,seed:options.seed,
      success:run.result.success,timed:run.result.timed,elapsed:run.result.elapsed})),
    partyStatsCompared:30,restoredEntityId:originalEntity,aiAfterMs:3001,
    lateJoinPaidRuns:drop.runsCompleted,leaderPaidRunsBeforeReconnect:JSON.parse(paid).runsCompleted,
    leaderPaidRunsAfterReconnect:redeemed.runsCompleted,distinctReceipts:redeemed.lanApplied.length,
    expiredAfterMs:90001,expiredSaveUnchanged:true,
  },null,2)+'\n');
  console.log(
    'PASS: profile import/backup, duplicate-tab exclusion, invite scrub, paid full drop-in reward to the correct role, paid result once, next Seal cap, reconnect and full page reload during results, reserved settlement on reconnect, expired reservation unpaid.',
  );
} finally {
  await browser?.close();
  await host.close();
}
