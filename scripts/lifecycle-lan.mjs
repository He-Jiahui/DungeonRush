// Integration fixtures drive the host clock in this process; the shipped server has no test-control endpoint.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { parseCli } from '../src/server/cli.ts';
import { startHost } from '../src/server/transport.ts';
import { loadAssets } from '../src/server/http.ts';
import { newProfile, sanitizeItem, PROFILE_KEY, BACKUP_KEY } from '../src/meta/profile.ts';
import { createAutoplayBrain } from '../src/ai/index.ts';
let clockOffset = 0;
const host = await startHost(
  parseCli(['--host', '127.0.0.1', '--port', '0', '--code', 'K7QP2M']),
  await loadAssets('dist-lan/client'),
  { now: () => performance.now() + clockOffset },
);
let browser;
const until = async (f) => {
  for (let i = 0; i < 300 && !f(); i++) await new Promise((r) => setTimeout(r, 10));
  assert.ok(f());
};
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const context = await browser.newContext({ viewport: { width: 850, height: 600 } });
  const p = await context.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  const prior = { ...newProfile(), shards: 27 };
  const loan = sanitizeItem({...prior.roles.mage.gear.weapon,uid:'lifecycle-loan',ilvl:24});
  prior.inventory.push(loan);
  await p.addInitScript(
    ({ key, profile }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(profile));
      const Native = WebSocket;
      window.WebSocket = class extends Native {
        constructor(...args) {
          super(...args);
          window.testSocket = this;
        }
      };
    },
    { key: PROFILE_KEY, profile: prior },
  );
  const url = `http://127.0.0.1:${host.port}/`;
  await p.goto(url);
  await p.getByRole('tab', { name: 'Settings' }).click();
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
  await p.locator('[data-k=tab-play]').click();
  await p.locator('[data-k=lan]').click();
  await p.getByLabel('Join code').fill('K7QP2M');
  await p.getByRole('button', { name: 'Join lobby' }).click();
  await p.getByRole('button', { name: 'Sit in Tank' }).click();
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
    await p.locator('.dr-enter').waitFor();
  };
  await start();
  const late = await browser.newPage();
  await late.goto(url + '#join=K7QP2M');
  await late.getByLabel('Player name').fill('Late healer');
  await late.getByRole('button', { name: 'Join lobby' }).click();
  await late.getByRole('button', { name: 'Take over DPS 3' }).click();
  await late.locator('.dr-enter').waitFor();
  // Simulate a timed finish quickly to exercise the real result message and browser persistence path.
  const s = host.room.run.session;
  for (const e of s.world.party()) if (e.kind === 'player') e.brain = createAutoplayBrain(e.role, () => s.run);
  for (let i = 0; i < 60000 && !s.run.result; i++) s.step();
  assert.ok(s.run.result.success && s.run.result.timed);
  await p.getByRole('button', { name: 'Return to lobby' }).waitFor();
  await late.getByRole('button', { name: 'Return to lobby' }).waitFor();
  const scores=async page=>{
    const scopes=page.locator('[data-k="result-scope"]');
    const ids=await scopes.getByRole('tab').evaluateAll(options=>options.map(o=>o.dataset.value));
    assert.ok(ids.length>1);await scopes.locator(`[data-value="${ids.at(-1)}"]`).click();
    return page.locator('.dr-meters .dr-meter-val').allTextContents();
  };
  assert.deepEqual(await scores(p),await scores(late));
  console.log('PASS: two seats display identical final boss numbers in all six result columns.');
  const drop = await late.evaluate((k) => JSON.parse(localStorage.getItem(k)), PROFILE_KEY);
  assert.deepEqual(await p.evaluate(k => JSON.parse(localStorage.getItem(k)).inventory.filter(it=>it.uid==='lifecycle-loan'),PROFILE_KEY), [loan]);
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
  await p.getByRole('button', { name: 'Return to lobby' }).click();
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
  await start();
  await p.evaluate(() => window.testSocket.close());
  await until(() => host.room.state().people.every((x) => !x.online));
  const session = host.room.run.session;
  for (const e of session.world.party())
    if (e.kind === 'player') e.brain = createAutoplayBrain(e.role, () => session.run);
  for (let i = 0; i < 80000 && !session.run.result; i++) session.step();
  assert.ok(session.run.result?.success);
  host.room.tick();
  await p.getByRole('button', { name: 'Return to lobby' }).waitFor();
  assert.equal(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).runsCompleted, PROFILE_KEY), 2);
  await p.getByRole('button', { name: 'Return to lobby' }).click();
  await until(() => host.room.state().phase === 'lobby');
  await start();
  const unchanged = await p.evaluate((k) => localStorage.getItem(k), PROFILE_KEY);
  await p.evaluate(() => window.testSocket.close());
  await until(() => host.room.state().people.every((x) => !x.online));
  const missed = host.room.run.session;
  for (const e of missed.world.party())
    if (e.kind === 'player') e.brain = createAutoplayBrain(e.role, () => missed.run);
  for (let i = 0; i < 80000 && !missed.run.result; i++) missed.step();
  assert.ok(missed.run.result?.success);
  host.room.tick();
  clockOffset += 90001;
  host.room.poll();
  await p.getByText('You were away when the run ended or your reservation expired. No rewards.').waitFor();
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), PROFILE_KEY), unchanged);
  assert.deepEqual(errors, []);
  console.log(
    'PASS: profile import/backup, duplicate-tab exclusion, invite scrub, paid full drop-in reward to the correct role, paid result once, next Seal cap, reconnect and full page reload during results, reserved settlement on reconnect, expired reservation unpaid.',
  );
} finally {
  await browser?.close();
  await host.close();
}
