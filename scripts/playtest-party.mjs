// Check the production picker, HUD and results with isolated storage at both supported desktop sizes.
import { openSeat, sortiePane } from './sortie-controls.mjs';

export async function pickCompanion(page,seat,cls) {
  await openSeat(page, seat);
  await page.locator(`[data-k="comp-${seat}"] [data-value="${cls}:0"]`).click();
}

// Open a seat by keyboard, move within its grid, and keep focus on the confirmed pick after repaint.
export async function narrowCompanionFocus(browser, url, check, errors) {
  const page = await browser.newPage({viewport:{width:390, height:844}});
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  try {
    await page.goto(url);
    await sortiePane(page, 'party');
    const seat = page.locator('[data-k="seat-dps2"]');
    await seat.focus(); await page.keyboard.press('Enter');
    const choices = page.locator('[data-k="comp-dps2"] button');
    await page.keyboard.press('Tab');
    const first = await choices.first().evaluate(el => el === document.activeElement);
    await page.keyboard.press('ArrowRight');
    const value = await choices.evaluateAll(els => els.find(el=>el===document.activeElement)?.dataset.value);
    const next = page.locator(`[data-k="comp-dps2"] [data-value="${value}"]`);
    const inspect = () => next.evaluate(el => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
      return {focused:el === document.activeElement, checked:el.getAttribute('aria-checked'),
        hit:el.contains(hit), hitText:hit?.closest('button')?.textContent, y:r.y + r.height/2};
    });
    const arrow = await inspect();
    check('Narrow Sortie: Tab enters the opened seat and ArrowRight reaches a visible alternative',
      first && arrow.focused && arrow.checked === 'false' && arrow.hit, JSON.stringify(arrow));
    await page.keyboard.press('Enter');
    const enter = await inspect();
    check('Narrow Sortie: Enter keeps the new companion visible and focused',
      enter.focused && enter.checked === 'true' && enter.hit, JSON.stringify(enter));
  } finally { await page.close(); }
}

async function companionFocus(page, check) {
  await page.setViewportSize({width:1280, height:800});
  const panel = page.locator('.dr-party-bench');
  for (const [seat, value] of [
    ['dps2', 'hawkreeve:2'], ['dps2', 'paladin:1'], ['dps2', 'tank:1'],
    ['dps3', 'hawkreeve:2'], ['dps3', 'paladin:1'], ['dps3', 'tank:1'],
    ['healer', 'hollowmask:1'], ['healer', 'galecarver:1'], ['healer', 'paladin:2'],
    ['tank', 'hollowmask:0'], ['tank', 'tank:0'],
  ]) {
    await openSeat(page, seat);
    const button = panel.locator(`[data-k="comp-${seat}"] [data-value="${value}"]`);
    await button.scrollIntoViewIfNeeded();
    await button.focus();
    const before = await panel.evaluate(el => el.scrollTop);
    const wasUnchecked = await button.getAttribute('aria-checked') === 'false';
    await page.keyboard.press('Enter');
    const after = await panel.evaluate(el => el.scrollTop);
    const confirmed = await button.evaluate(el => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
      return el === document.activeElement && el.getAttribute('aria-checked') === 'true' && el.contains(hit);
    });
    check(`Enter confirms ${seat} ${value} under keyboard focus`,
      wasUnchecked && confirmed && Math.abs(after-before)<2, `party panel scroll ${before} to ${after}`);
    if (seat === 'dps2' && value === 'hawkreeve:2') {
      await page.keyboard.press('ArrowRight');
      check('ArrowRight from Talonstep moves to a different visible control in the party pane', await page.evaluate(() =>
        !!document.activeElement.closest('.dr-party-bench') && document.activeElement.dataset.value !== 'hawkreeve:2'));
    }
  }
}

export async function partyLayouts(browser, url, out, check, errors) {
  for (const locale of ['en', 'en-XA', 'zh-CN']) {
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(loc => localStorage.setItem('dungeonrush.locale', loc), locale);
    const action = (a, b) => page.evaluate(([a,b]) => window.__omGame.sendAction(a,b), [a,b]);
    const sizes = [[1280,720], [1024,640]];
    try {
      await page.goto(url);
      await page.locator('[data-k="class-tank"]').click();
      if (locale === 'en') {
        const rows = page.locator('.dr-comp-row');
        const labels = await rows.locator('.dr-comp-seat').allTextContents();
        const groups = await rows.locator('.dr-seat-toggle').evaluateAll(gs => gs.map(g => g.getAttribute('aria-label')));
        check('three DPS seats are numbered in picker and accessible labels', [1,2,3].every(i => labels[i]?.endsWith('DPS '+i) && groups[i].startsWith(`DPS ${i} ·`)));
      }
      await pickCompanion(page,'dps','rogue');
      const chosenNames = await page.locator('.dr-comp-name').allTextContents();
      await page.locator('[data-k="seat-dps"]').click();
      if (locale === 'en') check('picker numbers only the two Rogues', chosenNames.join('|') === 'Maelis|Tamsk 1|Ysmer|Tamsk 2', chosenNames.join(' | '));
      const widths = async (stage, inspect) => {
        for (const [width,height] of sizes) {
          await page.setViewportSize({width,height});
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const issues = await page.evaluate(inspect);
          check(`${locale} ${stage} at ${width}x${height}`, !issues.length, issues.join('; '));
          await page.screenshot({path:`${out}/party-${locale}-${width}-${stage}.png`});
        }
      };
      await widths('picker', () => {
        const panel = document.querySelector('.dr-party-bench'), rows = [...panel.querySelectorAll('.dr-comp-row')];
        const issues = rows.length === 4 ? [] : ['expected four rows'];
        const box = panel.getBoundingClientRect();
        for (const node of [...panel.querySelectorAll('.dr-comp-seat,.dr-comp-row button')]) {
          panel.scrollTop += node.getBoundingClientRect().top - box.top - panel.clientHeight / 2;
          const r = node.getBoundingClientRect();
          if (r.top < Math.max(0,box.top)-1 || r.bottom > Math.min(innerHeight,box.bottom)+1 || r.left < Math.max(0,box.left)-1 || r.right > Math.min(innerWidth,box.right)+1 || node.scrollWidth > node.clientWidth+1) issues.push(node.textContent.trim());
        }
        const start = document.querySelector('[data-k="start"]'), r = start.getBoundingClientRect();
        if (!start.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) issues.push('launch is covered');
        return issues;
      });
      await page.locator('[data-k="start"]').click();
      await page.locator('.dr-enter').click();
      await page.locator('.dr-pf-name').nth(4).waitFor();
      check(`${locale} HUD shows the entire Party death budget`, await page.locator('.dr-deaths i').count()===13 && await page.locator('.dr-death-text').textContent()==='0/13');
      const hudNames = await page.locator('.dr-pf-name').allTextContents();
      check(`${locale} picker names reach all four companion frames`, chosenNames.length===4 && chosenNames.every((n,i)=>hudNames[i+1]?.startsWith(n)));
      await widths('hud', () => {
        const frames = [...document.querySelectorAll('.dr-pf')].map(e => e.getBoundingClientRect());
        const pips = document.querySelector('.dr-deaths');
        const label = document.createRange();
        label.selectNodeContents(pips.previousElementSibling);
        if (label.getBoundingClientRect().right > pips.firstElementChild.getBoundingClientRect().left) return ['death markers cover the label'];
        const obstacles = ['.dr-run','.dr-actionbar'].map(s => document.querySelector(s).getBoundingClientRect());
        const hits = (a,b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        return frames.length===5 && frames.every((r,i) => r.width && r.height && r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight && ![...obstacles,...frames.slice(i+1)].some(b=>hits(r,b))) ? [] : ['frames clipped or overlapping'];
      });
      await action('failRun');
      await page.locator('.dr-results:visible').waitFor();
      const resultNames = await page.locator('.dr-meters tbody th').allTextContents();
      check(`${locale} results keep the four fielded names`, chosenNames.every((n,i)=>resultNames[i+1]?.includes(n)));
      await page.locator('[data-k="result-member"]').first().click();
      await page.locator('[data-k="result-detail"]:visible').waitFor();
      await widths('results', () => {
        const rows = [...document.querySelectorAll('.dr-meters tbody tr')];
        const meters = document.querySelector('.dr-result-tally').getBoundingClientRect();
        const rewards = document.querySelector('.dr-res-rewards').getBoundingClientRect();
        const issues = [];
        if (meters.left < rewards.right && rewards.left < meters.right && meters.top < rewards.bottom && rewards.top < meters.bottom) issues.push('meter columns overlap rewards');
        if (rows.length!==5 || !rows.every(row=>{
          row.scrollIntoView({block:'nearest'});
          const r=row.getBoundingClientRect();
          return r.width>0 && r.height>0 && r.left>=0 && r.right<=innerWidth+1 && r.top>=0 && r.bottom<=innerHeight;
        })) issues.push('five meter rows not reachable');
        return issues;
      });
      await action('hub');
      await action('startRun',{partyMode:'solo',role:'dps',autoplay:true});
      await action('failRun');
      await page.locator('.dr-results:visible [data-k="result-member"]').first().click();
      await widths('solo-open-detail',()=>{
        const detail=document.querySelector('[data-k="result-detail"]').getBoundingClientRect(),reward=document.querySelector('.dr-res-rewards').getBoundingClientRect();
        return detail.width>0&&detail.height>0&&!(detail.left<reward.right&&reward.left<detail.right&&detail.top<reward.bottom&&reward.top<detail.bottom)?[]:['opened Solo breakdown overlaps rewards'];
      });
      if (locale === 'en') {
        await action('hub');
        await action('hubSelect', {classKey:'dps', spec:0, partyMode:'party',
          companions:{tank:'tank', healer:'healer', dps2:'mage', dps3:'rogue'}, companionSpecs:{tank:0, healer:0, dps2:0, dps3:0}});
        await companionFocus(page, check);
      }
    } finally { await page.close(); }
  }
}

export async function soloEntries(browser, url, check, errors) {
  const p = await browser.newPage();
  p.on('pageerror', e=>errors.push(e.message));
  const act = (a,b) => p.evaluate(([a,b])=>window.__omGame.sendAction(a,b),[a,b]);
  const solo = async entry => {
    const intro = p.locator('.dr-enter:visible');
    if (await intro.count()) await intro.click();
    await p.locator('.dr-player-st [title="Lone Vigil"]:visible').waitFor();
    const state = await p.evaluate(()=>window.__omGame.getState());
    check(`Solo ${entry} fields one member with Lone Vigil`, state.run?.partyMode==='solo' && state.run.party.length===1 && await p.locator('.dr-pf').count()===1 && await p.locator('.dr-deaths i').count()===8);
  };
  try {
    await p.goto(url+'?autostart=mage&mode=solo&dps2=mage');
    await p.locator('.dr-enter').waitFor();
    await solo('autostart');
    await act('failRun'); await p.locator('.dr-res-actions [data-depth]').click();
    await solo('Run Again');
    await act('hub');
    const picks = () => p.evaluate(()=>window.__omGame.getState().profile.companions);
    const saved = await picks();
    await act('hubSelect',{partyMode:'solo',companions:{dps2:'rogue'}});
    await act('hubSelect',{companions:{tank:'paladin',healer:'priest',dps:'rogue',dps3:'mage'}});
    check('Solo hub automation keeps every saved Party pick', JSON.stringify(await picks())===JSON.stringify(saved));
    await p.locator('[data-k="start"]').click(); await solo('hubSelect and Start');
    await act('hub'); await act('startRun',{partyMode:'solo',companions:{dps3:'mage'}}); await solo('startRun');
    await act('hub'); await act('hubSelect',{partyMode:'party'});
    await p.locator('[data-k="start"]').click();
    const restored = await p.evaluate(()=>window.__omGame.getState().run.party.slice(1).map(e=>e.classKey));
    check('returning from Solo fields the saved Party', JSON.stringify(restored)===JSON.stringify([saved.tank,saved.healer,saved.dps2,saved.dps3]));
  } finally { await p.close(); }
}
