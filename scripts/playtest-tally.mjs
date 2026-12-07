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
    'Tally is visible with pointer lock',
    original.visible && (await page.evaluate(() => !!document.pointerLockElement)),
    original.mode,
  );
  const forward = await key('n'),
    back = await key('Shift+n');
  check(
    'N and Shift-N cycle modes in opposite directions',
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
    const state = await key(i % 2 ? 'Shift+n' : 'n');
    costs.push(state.refreshMs);
  }
  costs.sort((a, b) => a - b);
  check(
    'Tally refresh budget',
    costs[6] < 0.3 && costs[11] < 1,
    JSON.stringify({ median: costs[6], p95: costs[11], samples: costs }),
  );
}
