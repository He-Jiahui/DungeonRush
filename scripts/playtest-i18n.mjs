// Browser coverage for user-visible localization. Run against the production bundle, with isolated storage.
import { pickCompanion } from './playtest-party.mjs';
import { tsImport } from 'tsx/esm/api';
const { pending } = await tsImport('../src/i18n/pending.ts', import.meta.url);

const { zhCN } = await tsImport('../src/i18n/locales/zh-CN.ts', import.meta.url);

// Stable HUD instruction keys from the authored arena beats (independent of display locale).
export const arenaJobs = {
  'dg.emberfall': { bellows: 'beat.idg.ember.3.job', crucible: 'beat.idg.ember.6.job' }, // sabotage, lure
  'dg.moonwake': { garth: 'beat.idg.moon.3.job', rampart: 'beat.idg.moon.6.job' }, // feed, kindle
};

export async function walkLocale(browser, url, out, check, errors, locale) {
  const xa = locale === 'en-XA';
  const label = xa ? 'pseudo' : locale;
  const p=await browser.newPage({locale: xa ? 'en-US' : locale, viewport:{width:1280,height:720}});
  p.on('pageerror',e=>errors.push(e.message)); p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await p.addInitScript(pseudo=>{
    if (sessionStorage.getItem('fixture')) return;
    sessionStorage.setItem('fixture','1'); if (pseudo) localStorage.setItem('dungeonrush.locale','en-XA');
    localStorage.setItem('dungeonrush.profile.v1', JSON.stringify({version:1,sealDepth:3,inventory:[{uid:'probe',baseId:'wpn.wardmaul',rarity:'epic',ilvl:12}]}));
  },xa);
  const key=k=>p.locator(`[data-k="${k}"]:visible`).first();
  const act=(action,arg)=>p.evaluate(([a,b])=>window.__omGame.sendAction(a,b),[action,arg]);
  const leaks=[], overflow=[], inspected=new Map();
  const probes=['.dr-tab','.dr-chip','.dr-res-chip','.dr-run-row','.dr-pf-name','.dr-target-name','.dr-boss-name','.dr-boss-phase','.dr-objective'];
  // Give Chrome a paint after layout changes before sampling geometry or capturing pixels.
  const afterPaint = () => p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  async function measure(stage){
    for(const [width,height] of [[1024,640],[1280,720]]){
      await p.setViewportSize({width,height});
      await afterPaint();
      const rows=await p.evaluate(selectors=>selectors.flatMap(sel=>Array.from(document.querySelectorAll(sel)).filter(e=>e.checkVisibility()&&e.clientWidth>0&&e.textContent.trim()).map(e=>({sel,w:e.clientWidth,sw:e.scrollWidth,text:e.textContent,title:e.title}))),probes);
      for(const row of rows){
        inspected.set(width+row.sel,true);
        if(row.sw>row.w+1 || !['.dr-run-row','.dr-tab'].includes(row.sel)&&!row.title) overflow.push(`${stage}@${width} ${row.sel} ${row.sw}/${row.w} ${row.text} title=${row.title}`);
      }
    }
  }
  async function scan(stage){
    const found=xa ? await p.locator('.dr').evaluate(root=>{
      const bad=new Set(), walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        const node=walker.currentNode, el=node.parentElement, text=node.textContent.trim();
        if(!el.checkVisibility() || !text || text.includes('⟦') && text.includes('⟧') || !/[A-Za-z]/.test(text)) continue;
        // Brand, physical controls, endonyms, fixed Roman tiers and compact meter suffixes.
        // Only a failed crest image may show the initial of the adjacent localized class label.
        if(!el.style.backgroundImage && el.matches('.dr-role-card .dr-role-badge .dr-art[data-icon^="class.crest."]')) {
          const label=el.closest('.dr-role-card').querySelector('.dr-role-name').textContent;
          if(label.startsWith('⟦') && text===Array.from(label.slice(1))[0]?.toUpperCase()) continue;
        }
        if(el.closest('.dr-title') && /^(Dungeon|Rush)$/.test(text)) continue;
        if(el.closest('kbd,.dr-slot-key') && /^(WASD|W A S D|W\/A\/S\/D|[A-Z0-9]|LMB|RMB|MMB|Space|Shift|Esc|Tab|RT|LT|RB|LB|D-pad|[LR] Stick|Start|Arrow Keys)$/.test(text)) continue;
        if(el.closest('[data-k="set-locale"]') && text==='English') continue;
        if(/^(?:I|II|III|IV|[\d,.]+[kM])$/.test(text)) continue;
        bad.add(text.slice(0,100));
      }
      return [...bad];
    }) : [];
    leaks.push(...found.map(x=>stage+': '+x));
    // Capture the settled 1280px view before the two-size probe resizes its compositor surface.
    await afterPaint();
    await p.screenshot({path:`${out}/${xa ? 'xa' : locale}-${stage}.png`});
    await measure(stage);
  }
  try {
    await p.goto(url); await key('tab-play').waitFor();
    if (!xa) {
      const lang = () => p.locator('html').getAttribute('lang');
      check('Simplified Chinese browser boots into the translated hub on Automatic', await lang()===locale && await key('tab-play').textContent()===zhCN.ui['hub.play']);
      await key('tab-settings').click();
      const picker = key('set-locale');
      check('automatic detection leaves the preference unset', await picker.locator('[aria-checked=true]').getAttribute('data-value')==='auto' &&
        await p.evaluate(()=>localStorage.getItem('dungeonrush.locale')===null));
      await picker.locator('[data-value=en]').click();
      await p.reload(); await key('tab-settings').click();
      check('stored English wins over the Chinese browser after reload', await lang()==='en' && await picker.locator('[aria-checked=true]').getAttribute('data-value')==='en');
      await picker.locator('[data-value=auto]').click();
      check('returning to Automatic restores the Chinese browser locale', await lang()===locale && await picker.locator('[aria-checked=true]').getAttribute('data-value')==='auto');
      await picker.locator(`[data-value="${locale}"]`).click();
      check('explicit preview selection updates the page and label', await lang()===locale &&
        await picker.locator('[aria-checked=true]').textContent()==='简体中文（预览）');
      await p.reload(); await key('tab-play').waitFor();
      check('explicit preview survives reload and renders the translated hub', await lang()===locale && await key('tab-play').textContent()==='出战');
      await key('tab-play').click();
    }
    // Walk the added classes and the new dungeon through the same controls a player uses.
    // Mage last: the HUD check below expects the Mage as the chosen class.
    await key('tab-skills').click();
    for (const cls of ['tank','dps','healer','paladin','priest','rogue','ashbinder','snarewright','galecarver','hollowmask','hawkreeve','mage']) {
      const card=key('class-'+cls); await card.click();
      check(label+' selected '+cls+' kit', await p.locator('.dr-class-name').innerText() === await card.locator('.dr-role-name').innerText());
    }
    await scan('skills');
    await key('kit-basic').hover(); await p.locator('.dr-tip:visible').waitFor();await scan('tooltip');
    await key('tab-play').click();
    await pickCompanion(p,'tank','paladin'); await pickCompanion(p,'healer','priest');
    await key('dg-dg.moonwake').click();
    await scan('play');
    for(const tab of ['records','talents','gear','settings','howto']){
      await key('tab-'+tab).click();await scan(tab);
      if(tab==='gear'){
        await p.locator('.dr-inv-grid .dr-item').first().click();await scan('inspect');await key('salvage').click();
        await p.locator('.dr-modal-body:visible').waitFor();await scan('salvage');await p.locator('.dr-modal-actions button').first().click();
      }
      if(tab==='settings'){await key('reset').click();await scan('reset');await p.locator('.dr-modal-actions button').first().click();}
    }
    await key('tab-play').click();await key('start').click();await p.locator('.dr-enter').waitFor();await scan('intro');await p.locator('.dr-enter').click();
    const labels = await p.locator('.dr-slot-a1 + .dr-skill-captions .dr-skill-tags[aria-hidden=false] .dr-skill-chip canvas').evaluateAll(els=>els.map(el=>el.getAttribute('aria-label')));
    check(label+' combat chips localize control and area damage', labels.length >= 2 && (xa ? labels.every(n => n.includes('⟦')) : ['crowd_control','aoe_damage'].every(k => labels.includes(zhCN.ui['hud.role.'+k]))));
    const zone=await p.locator('.dr-run > div.dr-zone').innerText();
    check(label+' Moonwake wing localized',xa ? zone.includes('⟦') : zone===zhCN.content['room:dg.moonwake/gate.zone'],zone);
    const members=await p.locator('.dr-pf-name').allTextContents();
    check(label+' chosen companion identities reach the HUD',members.length===5 && (xa ? members.every(n=>n.includes('⟦')) : ['class:class.mage.name','companion:paladin.name','companion:priest.name','companion:mage.name','companion:rogue.name'].map(k=>zhCN.content[k]).every(n=>members.some(text=>text.includes(n)))),members.join(' | '));
    await act('pause');await p.locator('.dr-pause-card:visible').waitFor();await scan('pause');
    for(const [i,name] of [[1,'settings'],[2,'ledger'],[3,'howto']]){await p.locator('.dr-menu-col button').nth(i).click();await scan('pause-'+name);await p.locator('.dr-sub-head button').click();}
    await act('resume');await act('failRun');await p.locator('.dr-results:visible').waitFor();await scan('failed');await act('hub');
    await act('startRun',{role:'dps',partyMode:'party',companions:{tank:'tank',healer:'healer'},dungeonId:'dg.emberfall',autoplay:true,seed:794});await act('speed',{mult:4});
    // Capture a real non-boss target before it dies; freeze the same frame for both measurements.
    await p.waitForFunction(()=>{
      const name=document.querySelector('.dr-target-name');
      if(!name?.checkVisibility() || !name.textContent.trim()) return false;
      window.__omGame.sendAction('pause'); return true;
    },null,{timeout:90000});
    await scan('target-frame');await act('resume');
    const frame = await p.waitForFunction(jobs => {
      const r = window.__omGame.getState().run, hud = document.querySelector('.dr-objective');
      if (r?.dungeon === 'dg.emberfall' && r.roomKind === 'arena' && r.hostiles > 0 &&
          jobs[r.room] && r.objectiveKey === jobs[r.room] && hud?.checkVisibility() && hud.textContent.trim()) {
        return { key: r.objectiveKey, text: hud.textContent.trim(), room: r.room, hostiles: r.hostiles };
      }
    }, arenaJobs['dg.emberfall'], {timeout:180000});
    const objective = await frame.jsonValue();
    check(label+' active arena instruction is localized', xa ? objective.text.includes('⟦') : objective.text === zhCN.ui[objective.key], JSON.stringify(objective));
    await act('speed',{mult:1});await scan('arena-objective');await act('speed',{mult:4});
    await p.locator('.dr-bosscard:visible').first().waitFor({timeout:180000});await scan('boss-card');
    await p.waitForFunction(()=>window.__omGame.getState().phase==='complete',null,{timeout:240000});
    await p.locator('.dr-results:visible').waitFor();await scan('complete');
    for(const width of [1024,1280]) for(const sel of probes) if(!inspected.has(width+sel)) overflow.push('not sampled '+width+' '+sel);
    check(label+' overflow at both viewports and full text on clamped labels',!overflow.length,overflow.join(' | '));
    const state=await p.evaluate(()=>window.__omGame.getState().i18n);
    const expected=Object.keys(pending[locale] ?? {}).length;
    check(label+' walk: missing matches pending', state.locale===locale && state.missing===expected, `missing=${state.missing}, pending=${expected}`);
    if(xa) check('pseudo walk: no visible English leaks',!leaks.length,leaks.join(' | '));
  } finally {await p.close();}
}
/** Exercise live switching through the same language choices available to players. */
export async function switchLive(browser,url,check,errors){
  const p=await browser.newPage(); p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const languages=p.locator('[data-k="set-locale"]:visible');
  async function choose(locale){
    await languages.locator(`[data-value="${locale}"]`).click();
  }
  const lang=()=>p.locator('html').getAttribute('lang');
  const mark=()=>p.evaluate(()=>{window.qaHook=window.__omGame;window.qaNav=performance.getEntriesByType('navigation').length;});
  const same=()=>p.evaluate(()=>window.qaHook===window.__omGame&&window.qaNav===performance.getEntriesByType('navigation').length);
  try{
    await p.goto(url);await p.locator('[data-k="tab-settings"]').click();const en=await p.locator('.dr-tab').first().textContent();
    check('picker lists Automatic, English and the labelled preview only',JSON.stringify(await languages.getByRole('radio').evaluateAll(xs=>xs.map(x=>x.dataset.value)))==='["auto","en","zh-CN"]' && await languages.locator('[data-value="zh-CN"]').textContent()==='简体中文 (preview)');
    await mark();await choose('zh-CN');check('hub switches without navigation',await same()&&await lang()==='zh-CN'&&(await p.locator('.dr-tab').first().textContent())!==en);
    await p.reload(); await p.locator('[data-k="tab-settings"]').click();check('explicit locale survives reload',await lang()==='zh-CN');
    await choose('en');check('English tab text is restored',await lang()==='en'&&await p.locator('.dr-tab').first().textContent()===en);
    await p.locator('[data-k="tab-play"]').click();await p.locator('[data-k="start"]').click();await p.locator('.dr-enter').click();
    await p.evaluate(()=>window.__omGame.sendAction('pause'));await p.locator('.dr-menu-col button').nth(1).click();const tick=await p.evaluate(()=>window.__omGame.getStats().tick);await mark();await choose('zh-CN');
    check('pause switch preserves the frozen simulation and rebinds one HUD',await same()&&await p.locator('.dr-hud').count()===1&&await p.evaluate(t=>window.__omGame.getState().paused&&window.__omGame.getStats().tick===t,tick));
    await p.evaluate(()=>window.__omGame.sendAction('resume'));await p.waitForFunction(t=>window.__omGame.getStats().tick>t,tick);
    check('resumed HUD and active run use the new locale',await p.locator('.dr-run').innerText().then(s=>/\p{Script=Han}/u.test(s)) && await p.locator('.dr').getAttribute('lang')==='zh-CN' && await p.evaluate(()=>window.__omGame.getState().i18n.missing===0));
  }finally{await p.close();}
}
