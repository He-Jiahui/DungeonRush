// node scripts/check-playable-entry.mjs http://127.0.0.1:4173/ [dungeon] [solo|party]
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const [url, dungeon = 'scene.golden-line', mode = 'solo'] = process.argv.slice(2);
const browser = await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist']});
try {
  const page = await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:720}});
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text());});
  await page.addInitScript(({dungeon,mode})=>{
    localStorage.setItem('dungeonrush.profile.v1',JSON.stringify({
      version:2, lastClass:'mage', lastDungeon:dungeon, lastPartyMode:mode,
      settings:{quality:'medium',deviceQuality:false},
    }));
  },{dungeon,mode});
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('.dr-start').waitFor();
  await page.evaluate(({dungeon,mode})=>{
    window.__omGame.sendAction('hubSelect',{dungeonId:dungeon,classKey:'mage',partyMode:mode});
    const observer=new MutationObserver(()=>{
      if (!document.querySelector('.dr-enter') || document.querySelector('.dr-loading:modal')) return;
      window.introMs=performance.now()-window.started;
      observer.disconnect();
    });
    observer.observe(document.body,{subtree:true,childList:true,attributes:true});
    window.started=performance.now();
    document.querySelector('.dr-start').click();
  },{dungeon,mode});
  await page.locator('.dr-enter').click();
  const origin=await page.evaluate(()=>{
    const state=window.__omGame.getState();
    return state.players[state.selfId];
  });
  await page.keyboard.down('w');
  await page.mouse.click(640,330,{delay:175});
  const playable=await page.waitForFunction(origin=>{
    const game=window.__omGame, state=game.getState(), player=state.players[state.selfId];
    const distance=Math.hypot(player.x-origin.x,player.z-origin.z);
    const abilities=state.run.playerAbilitiesUsed, {tick,triangles}=game.getStats();
    if (triangles>0 && distance>.2 && abilities.length) return {
      dungeon:state.run.dungeon, party:state.run.party.length, introMs:Math.round(window.introMs),
      playableMs:Math.round(performance.now()-window.started), tick, distance, abilities,
    };
  },origin,{timeout:15000});
  await page.keyboard.up('w');
  const first=await playable.jsonValue();
  console.log(first);
  assert.equal(first.dungeon,dungeon);
  assert.equal(first.party,mode==='party'?5:1);
  assert.ok(first.introMs>0 && first.playableMs<5000,'First movement and cast must register within 5 seconds');
  await page.waitForFunction(()=>document.querySelector('#game').dataset.detail!=='streaming',null,{timeout:180000});
  const result=await page.evaluate(()=>({
    detail:document.querySelector('#game').dataset.detail, detailMs:Math.round(performance.now()-window.started),
    tick:window.__omGame.getStats().tick, abilities:window.__omGame.getState().run?.playerAbilitiesUsed,
  }));
  console.log(result);
  assert.equal(result.detail,'ready');
  assert.ok(result.tick>first.tick && result.abilities.includes(first.abilities[0]));
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
