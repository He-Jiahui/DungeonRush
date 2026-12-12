import { setTimeout as wait } from 'node:timers/promises';

export async function tallyControls(page, check) {
  const read = () => page.evaluate(() => window.__omGame.getState().tally);
  const key = async (code) => {
    await page.keyboard.press(code);
    await wait(330);
    return read();
  };
  const original = await read();
  check(
    'Tally is visible with a free cursor',
    original.visible && (await page.evaluate(() => window.__omGame.getState().inputActive && !document.pointerLockElement)),
    original.mode,
  );
  const forward = await key('n'),
    back = await key('v');
  check(
    'N and V cycle modes in opposite directions',
    forward.mode !== original.mode && back.mode === original.mode,
  );
  const run = await key('b');
  await key('b');
  check('B switches the live scope to the whole run', run.span === 'Whole run', run.span);
  await key('m');
  const hidden = await key('m');
  await wait(550);
  const idle = await read();
  await key('m');
  check('hidden Tally does no refresh work', !hidden.visible && idle.refreshes === hidden.refreshes);
  const base = page.viewportSize(),
    costs = [];
  for (const width of [1280, 900, 560]) {
    await page.setViewportSize({ width, height: 720 });
    await wait(360);
    const geometry = await page.evaluate(() => {
      const panel = document.querySelector('.dr-hud-tally'),
        b = panel.getBoundingClientRect();
      const conflicts = ['.dr-hud-left', '.dr-hud-bottom', '.dr-hud-right'].filter((selector) => {
        const other = document.querySelector(selector).getBoundingClientRect();
        return (
          other.width &&
          other.height &&
          Math.min(other.right, b.right) > Math.max(other.left, b.left) &&
          Math.min(other.bottom, b.bottom) > Math.max(other.top, b.top)
        );
      });
      return { width: b.width, conflicts, nodes: panel.querySelectorAll('*').length };
    });
    check(
      'Tally dock at ' + width + 'px',
      width === 560 ? geometry.width === 0 : geometry.width > 0 && !geometry.conflicts.length && geometry.nodes <= 50,
      JSON.stringify(geometry),
    );
  }
  await page.setViewportSize(base);
  await wait(400);
  for (let i = 0; i < 12; i++) {
    const state = await key(i % 2 ? 'v' : 'n');
    costs.push(state.refreshMs);
  }
  costs.sort((a, b) => a - b);
  check(
    'Tally refresh budget',
    costs[6] < 0.3 && costs[11] < 1,
    JSON.stringify({ median: costs[6], p95: costs[11], samples: costs }),
  );
}

// Exercise the mounted UI with the same host writer and client mirror used by LAN.
export async function tallyRefresh(browser, check) {
  const { build } = await import('esbuild');
  const bundle = await build({
    entryPoints: ['tests/ui/tallyRefreshFixture.ts'],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'tallyFixture',
  });
  const page = await browser.newPage({viewport:{width:800, height:360}});
  try {
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.evaluate(() => { window.fixture = tallyFixture.mount(); });
    const recap = page.locator('details');
    await recap.locator('summary').focus();
    await page.keyboard.press('Enter');
    const originalRecap = await recap.elementHandle();
    if (!(await originalRecap.evaluate((el) => el.open))) throw Error('Enter did not open the recap');
    const totals = page.locator('table').first().locator('tbody td');
    const before = await totals.allTextContents();
    await wait(550);
    const [from, to] = await page.evaluate(() => window.fixture.advance());
    const after = await totals.allTextContents();
    check(
      'LAN delta updates Ledger totals',
      to > from && before.join() !== after.join(),
      `revision ${from} to ${to}, totals ${before} to ${after}`,
    );
    check(
      'Last Moments stays open with keyboard focus on the same recap',
      await originalRecap.evaluate((el) => el.isConnected && el.open && el.querySelector('summary') === document.activeElement),
      await page.evaluate(() => document.activeElement.tagName),
    );
    const focused = page.locator('[data-k=ledger-scope] [data-value=fight]');
    await focused.focus();
    const old = await focused.elementHandle();
    const panel = page.locator('.dr-pause-ledger');
    const scroll = await panel.evaluate(el => { el.scrollTop = el.scrollHeight; return el.scrollTop; });
    const offscreen = await focused.evaluate(el => el.getBoundingClientRect().bottom < el.closest('.dr-pause-ledger').getBoundingClientRect().top);
    await page.evaluate(() => window.fixture.closeFight());
    check('Closing a fight adds its scope and restores keyboard focus on the replacement tab',
      await page.locator('[data-k=ledger-scope] [role=tab]').count() > 2 &&
      await old.evaluate(el => !el.isConnected) && await focused.evaluate(el => el === document.activeElement));
    const restoredScroll = await panel.evaluate(el => el.scrollTop);
    check('Closing a fight preserves the scrolled recap and offscreen scope focus',
      offscreen && scroll > 0 && restoredScroll === scroll && await focused.evaluate(el => el === document.activeElement),
      `Ledger scroll ${scroll} to ${restoredScroll}`);
    for (const [mode, short, long] of [
      ['damage', 'DPS', 'damage per second'],
      ['healing', 'HPS', 'healing per second'],
    ]) {
      await page.locator('[data-k=ledger-mode]').locator(`[data-value="${mode}"]`).click();
      await page.evaluate(() => window.fixture.refreshDock());
      const row = page.locator('.dr-tally-row:visible').first();
      const text = await row.innerText();
      const accessible = await row.ariaSnapshot();
      check('Live ' + short + ' row exposes ' + long, text.includes(short) && accessible.includes(long),
        JSON.stringify({ text, accessible }));
    }
  } finally {
    await page.close();
  }
}
