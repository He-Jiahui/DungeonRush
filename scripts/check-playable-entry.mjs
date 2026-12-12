// node scripts/check-playable-entry.mjs http://127.0.0.1:4173/ [dungeon] [solo|party] [default|low|medium|high]
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const [url, dungeon = 'scene.golden-line', mode = 'solo', preset='default'] = process.argv.slice(2);
const browser = await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist']});
try {
  const page = await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:720}});
  const errors = [];
  page.setDefaultTimeout(180000);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',msg=>{if(msg.type()==='error'||msg.text().includes('GPUValidationError')) errors.push(msg.text());});
  await page.addInitScript(({dungeon,mode,preset})=>{
    localStorage.setItem('dungeonrush.profile.v1',JSON.stringify({
      version:2, lastClass:'mage', lastDungeon:dungeon, lastPartyMode:mode,
      settings:preset==='default'?{}:{quality:preset,deviceQuality:false},
    }));
  },{dungeon,mode,preset});
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('.dr-start').waitFor();
  await page.evaluate(({dungeon,mode})=>{
    window.__omGame.sendAction('hubSelect',{dungeonId:dungeon,classKey:'mage',partyMode:mode});
    window.samples = [];
    const observer=new MutationObserver(()=>{
      const progress = document.querySelector('.dr-loading:modal [role=progressbar]');
      const detail = document.querySelector('#game').dataset.detail;
      if (progress) {
        const value=Number(progress.getAttribute('aria-valuenow'));
        if (value!==window.samples.at(-1)?.value) {
          const state=window.__omGame.getState();
          window.samples.push({value,detail,tick:window.__omGame.getStats().tick,
            elapsed:state.run?.elapsed??0,input:state.inputActive,intro:!!document.querySelector('.dr-enter')});
        }
        return;
      }
      if (!document.querySelector('.dr-enter')) return;
      window.entryDetail=detail;
      window.introMs=performance.now()-window.started;
      observer.disconnect();
    });
    observer.observe(document.body,{subtree:true,childList:true,attributes:true});
    window.started=performance.now();
    document.querySelector('.dr-start').click();
  },{dungeon,mode});
  await page.locator('.dr-enter').waitFor();
  const {samples, entryDetail}=await page.evaluate(()=>({samples:window.samples,entryDetail:window.entryDetail}));
  assert.equal(entryDetail,'ready');
  assert.equal(samples[0].value,0);
  assert.equal(samples.at(-1).value,100);
  assert.equal(samples.at(-1).detail,'ready');
  assert.ok(samples.length>=5 && samples.every((s,i)=>i===0 || s.value>samples[i-1].value));
  assert.ok(samples.every(s=>!s.tick && !s.elapsed && !s.input && !s.intro),'No simulation or controls while loading');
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
  assert.ok(first.introMs>0 && first.playableMs-first.introMs<5000,'Movement and cast must register within 5 seconds of entry');
  await page.waitForTimeout(1600);
  const result=await page.evaluate(()=>({
    detail:document.querySelector('#game').dataset.detail, elapsedMs:Math.round(performance.now()-window.started),
    tick:window.__omGame.getStats().tick, abilities:window.__omGame.getState().run?.playerAbilitiesUsed,
  }));
  console.log(result);
  assert.equal(result.detail,'ready');
  assert.ok(result.tick>first.tick && result.abilities.includes(first.abilities[0]));
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
