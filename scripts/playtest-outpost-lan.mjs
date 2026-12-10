// Two browser seats on the production transport. All simulation updates use their ordinary fixed timestep.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { startHost } from '../src/server/transport.ts';
import { parseCli } from '../src/server/cli.ts';
import { loadAssets } from '../src/server/http.ts';
import { nearestUse } from '../src/run/beats/interact.ts';

const out = resolve(process.env.DR_LAN_PROOF || 'playtest-out/greywolf-lan');
await mkdir(out, {recursive:true});
const host = await startHost(parseCli(['--host','127.0.0.1','--port','0','--code','Q8AN42']),
  await loadAssets('dist-lan/client'), {manual:true});
const poll = setInterval(() => host.room.poll(), 100);
const pages = [], errors = [], stages = [], traffic = [];
let browser;
try {
  browser = await chromium.launch({
    ...(process.env.DR_BROWSER ? {executablePath:process.env.DR_BROWSER} : {channel:'chrome'}),
    args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-renderer-backgrounding',
      '--disable-background-timer-throttling','--disable-backgrounding-occluded-windows',
      ...(process.platform==='win32'?['--enable-gpu','--use-angle=d3d11','--force_high_performance_gpu']:[])],
  });
  for (const [name, seat] of [['Outpost Tank','Tank'],['Outpost Healer','Healer']]) {
    const page = await browser.newPage({locale:'en-US',viewport:{width:640,height:400}});
    pages.push(page);
    page.setDefaultTimeout(120000);
    page.on('pageerror', e => { errors.push(e.message); console.error(name,e.message); });
    await page.exposeFunction('logLanClose',(code,reason)=>traffic.push({at:Date.now(),name,type:'close',code,reason}));
    await page.addInitScript(() => {
      localStorage.setItem('dungeonrush.profile.v1', JSON.stringify({version:1,settings:{locale:'en',quality:'low'}}));
      const Native = WebSocket;
      window.WebSocket = class extends Native {
        constructor(...args) {
          super(...args);
          this.addEventListener('close',event=>window.logLanClose(event.code,event.reason));
        }
      };
    });
    page.on('websocket',socket=>{
      let first = true;
      socket.on('framereceived',({payload})=>{
        if (typeof payload !== 'string') return;
        if (payload.startsWith('{"type":"runStart"') || payload.startsWith('{"type":"complete"')) {
          const {type,runId}=JSON.parse(payload);
          traffic.push({at:Date.now(),name,type,runId});
          console.log(name,type);
        }
        else if (first && payload.startsWith('{"type":"snap"')) {first=false;console.log(name,'received first snapshot');}
      });
    });
    await page.goto(`http://127.0.0.1:${host.port}/#join=Q8AN42`, {waitUntil:'domcontentloaded'});
    await page.getByLabel('Player name').fill(name);
    await page.getByRole('button',{name:'Join lobby',exact:true}).click();
    await page.getByRole('button',{name:`Sit in ${seat}`,exact:true}).click();
  }
  const [leader, peer] = pages;
  await leader.getByRole('tablist',{name:'Dungeon',exact:true}).locator('[data-value="gw.outpost"]').click();
  await peer.getByRole('tablist',{name:'Dungeon',exact:true}).locator('[data-value="gw.outpost"][aria-selected=true]').waitFor();
  for (const page of [peer,leader]) await page.getByRole('button',{name:'Ready',exact:true}).click();
  await leader.getByRole('button',{name:'Start run',exact:true}).click();
  await Promise.all(pages.map(page=>page.waitForFunction(()=>document.querySelector('.dr-enter')?.getBoundingClientRect().width>0,undefined,{polling:250,timeout:180000})));
  console.log('Both intro cards are on screen');
  const run = host.room.run, session = run.session;
  assert.equal(session.options.dungeonId,'gw.outpost');
  const stats = { humanCasts:0, guards:0, uses:0, bossCasts:0 };
  session.world.onEvent(e=>{
    if (e.type==='stationUse') stats.uses++;
    if (e.type==='death' && e.team==='hostile') stats.guards++;
    if (e.type==='abilityRelease' && e.id===session.run.bossId) stats.bossCasts++;
    if (e.type==='abilityRelease' && session.world.getEntity(e.id)?.kind==='player') stats.humanCasts++;
  });
  const capture = async (page,name) => {
    const cdp = await page.context().newCDPSession(page);
    try {
      const shot = await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true});
      await writeFile(resolve(out,name+'.png'),Buffer.from(shot.data,'base64'));
    } finally { await cdp.detach(); }
    stages.push(name);
  };
  for (const page of pages) {
    await page.bringToFront();
    await page.locator('.dr-enter').click();
  }
  await capture(leader,'outpost-enter');
  const seat = run.entity('tank'), start = {...seat.pos};
  await leader.bringToFront();
  // A real gesture recaptures input after switching browser pages.
  await leader.locator('canvas').first().click({position:{x:60,y:200},force:true});
  await leader.keyboard.down('w');
  await leader.mouse.down();
  try {
    for (let i=0;i<100 && (!stats.humanCasts || Math.hypot(seat.pos.x-start.x,seat.pos.z-start.z)<0.15);i++) {
      for(let tick=0;tick<3;tick++) host.room.tick();
      await delay(40);
    }
  } finally { await leader.mouse.up(); await leader.keyboard.up('w'); }
  assert.ok(stats.humanCasts,'a browser input must release an ability');
  assert.ok(Math.hypot(seat.pos.x-start.x,seat.pos.z-start.z)>0.15,'the first seat must move');
  const pilots = [['tank','Outpost Tank'],['healer','Outpost Healer']];
  for (const [id,name] of pilots) run.drive(id,'bot',name);
  const arrival = await Promise.all(pages.map(page=>page.evaluate(()=>window.__omGame.getState().run.dungeon)));
  assert.deepEqual(arrival,['gw.outpost','gw.outpost']);
  let yieldAt = performance.now();
  let lastRoom;
  let bossPicture, bossCaptured = false;
  while(!session.run.result && session.world.time<680) {
    // Reconnection returns control to the human seat. Reattach the test pilot once the seat is online again.
    for (const [id,name] of pilots) {
      const actor = run.entity(id);
      if (actor.kind==='player' && !actor.brain && host.room.state().people.some(p=>p.seat===id && p.online))
        run.drive(id,'bot',name);
    }
    const beat=session.run.beat;
    if(beat?.type==='recover') for(const actor of session.world.party()) {
      if(actor.kind==='player' && nearestUse(beat.actors,actor,beat.room)!==undefined) actor.intent.interact=true;
    }
    host.room.tick();
    const room=session.run.rooms[session.run.roomIndex]?.id;
    if (lastRoom!==room) {console.log('Party reached',room,Math.round(session.world.time));lastRoom=room;}
    if (session.run.bossId && !bossPicture) {
      // The client may be waiting for the next full snapshot while the first boss frame is in flight.
      // Keep advancing the host during the screenshot just as the production host does.
      bossPicture = peer.waitForFunction(()=>!!window.__omGame.getState().run?.bossId, undefined,
        {timeout:180000,polling:250}).then(()=>capture(peer,'outpost-boss')).then(()=>{bossCaptured=true;return null;}, error=>error);
    }
    if (bossPicture && !bossCaptured && session.world.tick % 2 === 0) {
      await delay(30);
    } else if (performance.now() >= yieldAt) {
      await delay(5);
      yieldAt = performance.now()+20;
    }
  }
  assert.ok(stats.guards && stats.uses && stats.bossCasts);
  assert.ok(session.run.result?.success);
  console.log('Host settled',session.run.result.dungeonId,session.run.result.elapsed,stats);
  assert.ok(bossPicture);
  const captureError = await bossPicture;
  if (captureError) throw captureError;
  for(const page of pages) {
    await page.bringToFront();
    await page.waitForFunction(()=>{
      const button=document.querySelector('[data-k=res-hub]');
      const profile=JSON.parse(localStorage.getItem('dungeonrush.profile.v1'));
      return button?.getBoundingClientRect().width>0 && profile?.runsCompleted===1;
    },undefined,{polling:250,timeout:240000});
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('dungeonrush.profile.v1')));
    assert.equal(saved.runsCompleted,1);
    assert.equal(saved.lanApplied.length,1);
    if(page===leader) await capture(page,'outpost-result');
    await page.evaluate(()=>{
      const button=document.querySelector('[data-k=res-hub]');
      if (!(button instanceof HTMLButtonElement) || !button.getBoundingClientRect().width || button.disabled)
        throw Error('The settlement return button is unavailable');
      button.click();
    });
    await page.waitForFunction(()=>document.querySelector('.dr-lan:not([hidden]) [data-k=lan-dungeon]')?.getBoundingClientRect().width>0,
      undefined,{polling:250,timeout:120000});
  }
  assert.deepEqual(errors,[]);
  const record = {dungeon:'gw.outpost',seed:session.options.seed,stats,stages,arrival,result:session.run.result,errors,traffic};
  await writeFile(resolve(out,'outpost-run.json'),JSON.stringify(record,null,2));
  console.log('PASS two browser seats through settlement and lobby',stats);
} catch(error) {
  await writeFile(resolve(out,'outpost-last-failure.json'),JSON.stringify({error:String(error),traffic,stages,state:host.room.state().phase},null,2));
  for(const page of pages) {
    console.error('Last client state',await page.evaluate(()=>({phase:window.__omGame?.getState().phase,
      body:document.body.innerText.slice(-600),error:document.querySelector('[data-frame-error]')?.textContent})).catch(String));
  }
  throw error;
} finally { clearInterval(poll); await browser?.close(); await host.close(); }
