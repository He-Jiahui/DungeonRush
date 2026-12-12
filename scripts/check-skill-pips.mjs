import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { skillsPane, sortiePane } from './sortie-controls.mjs';

/** Exercise the actual Pages artifact, including both sides of an in-place preset swap. */
export async function checkLanternPips(browser, url, output) {
  if (output) await mkdir(output, { recursive: true });
  const rows = [];
  const lantern = 'heal.mend', other = 'heal.pw.lattice';
  for (const [width, height] of [[1280, 800], [390, 844]]) {
    for (const rank of [0, 1, 2]) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale:'en-US' });
      try {
        const page = await context.newPage();
        await page.addInitScript(({ rank, lantern, other }) => {
          const key = 'healer/healer.prismward', id = key + '#1';
          const skills = [lantern, other, 'heal.pw.bend', 'heal.pw.dome'];
          localStorage.setItem('dungeonrush.profile.v1', JSON.stringify({ version: 1, lastClass: 'healer',
            roles: { healer: { level: 6, spec: 2, specs: { 2: { loadout: skills,
              talents: { 'heal.t.hands': 2, 'heal.t.swift': rank } } } } },
            skillPresets: { [key]: [{ id, name: 'Borrowed light', skills }] }, sortiePreset: { [key]: id } }));
        }, { rank, lantern, other });
        await page.goto(url);
        const tab = name => page.getByRole('tab', { name, exact: true }).click();
        await tab('Class Skills');
        const tile = (row, id) => row.locator('.dr-skill-art').filter({ has: page.locator(`[data-icon="skill.${id}"]`) });
        const choice = key => page.locator(`[data-k="${key}"] .is-on`);
        const kit = page.locator('[data-k="kit-a1"]');
        const pool = page.locator('.dr-pool').filter({ has: page.locator(`[data-icon="skill.${lantern}"]`) });
        await pool.locator('summary').click();
        const card = pool.locator('.dr-tip-body').filter({ has: page.locator(`[data-icon="skill.${lantern}"]`) });
        const expected = rank === 2 ? ['overtime'] : ['charged', 'overtime'];
        const read = async (surface, row, id = lantern, want = expected) => {
          const art = tile(row, id);
          await art.locator('.dr-art[data-loaded]').waitFor({ state: 'visible' });
          const pips = await art.locator('.dr-mods svg').evaluateAll(nodes => nodes.map(n => n.dataset.mark));
          assert.deepEqual(pips, want, `${width}px rank ${rank} ${surface} ${id}`);
          rows.push({ width, height, rank, surface, id, pips });
          if (output && id === lantern) {
            // Crop the live picture with its adjacent label, preserving its rendered size.
            const label = row.locator('.dr-choice-name,.dr-tip-head').first();
            const frame = await label.count() ? label : row;
            await frame.screenshot({ path: join(output, `${width}-r${rank}-${surface}.png`) });
          }
        };
        await read('kit', kit);
        await read('pool', card);
        await read('loadout', choice('loadout-1'));
        await skillsPane(page, 'preset');
        const second = page.locator('[data-k="preset-a2"]');
        await read('preset', choice('skill-1'));
        const otherPips = await tile(second, other).locator('.dr-mods svg').evaluateAll(ns => ns.map(n => n.dataset.mark));
        // Switch slot 1 to slot 2's spell. The displaced Lantern moves to slot 2, then back to slot 1.
        await page.locator(`[data-k="skill-1"] [data-value="${other}"]`).click();
        await read('swap-displaced', second);
        await read('swap-selected-other', choice('skill-1'), other, otherPips);
        await page.locator(`[data-k="skill-1"] [data-value="${lantern}"]`).click();
        await read('swap-selected', choice('skill-1'));
        await read('swap-displaced-other', second, other, otherPips);
        await page.getByRole('button', { name: 'Use for Sortie', exact: true }).click();
        await tab('Sortie');
        await sortiePane(page, 'class');
        const preview = page.locator('.dr-skill-preview').filter({ has: page.locator(`[data-icon="skill.${lantern}"]`) });
        await read('sortie', preview);
      } finally { await context.close(); }
    }
  }
  if (output) await writeFile(join(output, 'lantern-surfaces.json'), JSON.stringify(rows, null, 2) + '\n');
  console.log('Lantern Touch: kit, pool, loadout, preset, both swap paths and Sortie agree at ranks 0/1/2 on 1280 and 390.');
}
