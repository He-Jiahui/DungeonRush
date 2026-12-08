import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { buildTallySummary } from '../../src/tally/summary';

const fixture = () =>
  createSession({ partyMode: 'solo', role: 'dps', dungeonId: 'dg.emberfall', depth: 1, seed: 422 }, newProfile());

test('opening hit, wipe lockout and a new boss attempt', () => {
  const s = fixture(),
    { world, player } = s,
    tally = s.tally!;
  const boss = world.hostiles().find((e) => e.tier === 'boss')!;
  const hit = () => world.dealDamage(boss.id, player, 12, { raw: true, ignoreArmor: true, abilityId: 'test.ambush' });
  const opening = hit();
  const first = tally.currentSpanId()!;
  assert.ok(opening > 0);
  assert.equal(tally.totals(first, 'taken').get(player.id)?.total, opening);
  world.emit({ type: 'bossEngage', id: boss.id, defId: boss.defId });
  world.emit({ type: 'wipe' });
  const duringLockout = hit();
  assert.equal(tally.currentSpanId(), first);
  assert.equal(tally.totals(first, 'taken').get(player.id)?.total, opening);
  assert.equal(tally.totals(0, 'taken').get(player.id)?.total, opening + duringLockout);
  assert.equal(tally.spans().at(-1)?.outcome, 'wipe');
  world.emit({ type: 'revive', id: player.id, byId: null });
  hit();
  world.emit({ type: 'bossEngage', id: boss.id, defId: boss.defId });
  assert.equal(tally.spans().at(-1)?.attempt, 2);
  assert.notEqual(tally.currentSpanId(), first);
});

test('lingering damage between fights counts in the run and cannot open a fight', () => {
  const s = fixture(),
    { world, player } = s,
    t = s.tally!,
    h = world.hostiles()[0];
  world.kill(h);
  const dealt = world.dealDamage(h.id, player, 9, { raw: true, ignoreArmor: true });
  assert.equal(t.currentSpanId(), null);
  assert.ok(dealt > 0);
  assert.equal(t.totals(0, 'taken').get(player.id)?.total, dealt);
});

test('a fatal hit is retained, a scripted death has no fabricated killing blow, and summaries are independent', () => {
  const s = fixture(),
    { world, player } = s,
    t = s.tally!,
    h = world.hostiles()[0];
  for (let i = 0; i < 16; i++)
    world.dealDamage(h.id, player, 1, { raw: true, ignoreArmor: true, abilityId: 'test.prior' });
  world.dealDamage(h.id, player, player.hp * 4, { raw: true, ignoreArmor: true, abilityId: 'test.last' });
  assert.equal(player.alive, false);
  const first = t.recaps()[0];
  assert.equal(first.lines.length, 12);
  assert.equal(first.lines.at(-1)?.source, 'a:test.last');
  assert.equal(first.lines.at(-1)?.lethal, true);
  assert.equal(first.lines.at(-1)?.hpAfter, 0);
  world.revive(player, 1);
  world.kill(player, null);
  assert.equal(t.recaps().length, 2);
  assert.equal(
    t.recaps()[1].lines.some((l) => l.lethal),
    false,
  );
  const summary = buildTallySummary(t);
  summary.recaps[0].lines.length = 0;
  assert.equal(first.lines.length, 12);
});

test('long trash splits at arena engagement; wave gaps stay open; cleared and wiped attempts close separately', () => {
  const s = fixture(),
    { world, player } = s,
    t = s.tally!,
    enemy = world.hostiles()[0];
  // This fixture scripts both arena boundaries and its hits. Do not let a real caster leave a
  // firepot on the player: that would correctly reopen combat during the asserted quiet window.
  for (const h of world.hostiles()) h.brain = null;
  const tick = (n: number) => {
    for (let i = 0; i < n; i++) s.step();
  };
  const hit = () => world.dealDamage(player.id, enemy, 4, { raw: true, ignoreArmor: true });
  hit();
  const pack = t.currentSpanId()!;
  tick(190);
  world.emit({ type: 'waveStart', roomId: 'fixture', wave: 1, of: 2 });
  const first = t.currentSpanId()!;
  assert.notEqual(pack, first);
  assert.equal(t.spans().find((f) => f.id === pack)?.outcome, 'ended');
  hit();
  for (const e of world.hostiles()) world.resetHostile(e);
  tick(180);
  assert.equal(t.spans().at(-1)?.end, null);
  world.emit({ type: 'waveStart', roomId: 'fixture', wave: 2, of: 2 });
  assert.equal(t.currentSpanId(), first);
  for (const h of world.hostiles()) {
    world.resetHostile(h);
    h.brain = null;
  }
  world.emit({ type: 'roomCleared', roomId: 'fixture' });
  tick(165);
  assert.equal(t.spans().find((f) => f.id === first)?.outcome, 'cleared');
  world.emit({ type: 'waveStart', roomId: 'fixture', wave: 1, of: 2 });
  hit();
  world.emit({ type: 'wipe' });
  assert.equal(t.spans().at(-1)?.attempt, 2);
  assert.equal(t.spans().at(-1)?.outcome, 'wipe');
});

test('a quiet pull is dropped; stable rows do not grow with hit count; all retained totals plus independently measured quiet hits reconcile', () => {
  const s = fixture(),
    { world, player } = s,
    t = s.tally!,
    enemy = world.hostiles()[0];
  world.emit({ type: 'aggro', id: enemy.id, targetId: player.id });
  for (let i = 0; i < 165; i++) s.step();
  assert.equal(t.spans().length, 1);
  const between = world.dealDamage(null, player, 8, { raw: true });
  for (let i = 0; i < 100; i++) world.dealDamage(enemy.id, player, 1, { raw: true, abilityId: 'test.repeat' });
  const run = t.totals(0, 'taken').get(player.id)!.total;
  assert.equal(
    run,
    between +
      t
        .spans()
        .slice(1)
        .reduce((v, f) => v + (t.totals(f.id, 'taken').get(player.id)?.total ?? 0), 0),
  );
  assert.equal(t.bySource(0, 'taken', player.id).size, 2);
  assert.equal(t.bySource(0, 'taken', player.id).get('a:test.repeat')?.count, 100);
});

test('teammate damage stays on the dealer, targets the ally seat and excludes overkill', () => {
  const s = createSession(
    { partyMode: 'party', role: 'dps', dungeonId: 'dg.emberfall', depth: 1, seed: 422 },
    newProfile(),
  );
  const ally = s.world.party(true)[1],
    dealt = s.world.dealDamage(s.playerId, ally, ally.hp * 10, {
      raw: true,
      ignoreArmor: true,
      abilityId: 'test.team',
    });
  const credit = s.tally!.byPeer(0, 'damage', s.playerId).get('p:' + ally.id);
  assert.equal(credit?.total, dealt);
  assert.ok(credit!.aux1 > 0);
  assert.equal(s.tally!.currentSpanId(), null);
});

test('Last Moments applies its ten-second window before folding periodic hits', () => {
  const s = fixture(),
    { world, player } = s,
    enemy = world.hostiles()[0];
  for (const h of world.hostiles()) h.brain = null;
  let ticks = 0,
    perTick = 0;
  for (let i = 0; i < 16; i++) {
    perTick = world.dealDamage(enemy.id, player, 3, { statusId: 'st.test.periodic', dot: true, raw: true });
    for (let j = 0; j < 55; j++) {
      world.step(1 / 60);
      ticks++;
    }
  }
  world.kill(player, enemy.id);
  const lines = s.tally!.recaps()[0].lines;
  const kept = Array.from({ length: 16 }, (_, i) => i).filter((i) => (ticks - 55 * i) / 60 <= 10).length;
  assert.equal(lines.length, 1);
  assert.equal(lines[0].amount, kept * perTick);
});
