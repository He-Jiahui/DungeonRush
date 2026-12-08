import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { arena, member, dummy, status, resetContent, ofType, run } from './helpers';
import { upgradeV1Item,sanitizeItem } from '../../src/meta/profile';
beforeEach(resetContent);
test('fixed Critical and crit-only Gather; disabled crit preserves RNG stream', () => {
  const { world } = arena(),
    control = arena().world;
  const p = member(world, 'healer', [], 10, 10),
    t = dummy(world, 10, 12);
  p.stats.crit = 1;
  assert.equal(world.dealDamage(p.id, t, 100, { canCrit: false }), 100);
  assert.equal(world.rng.next(), control.rng.next());
  assert.equal(world.dealDamage(p.id, t, 100), 150);
  p.stats.critBonus = 0.3;
  p.stats.gather = 0.1;
  assert.equal(world.dealDamage(p.id, t, 100), 210);
  assert.equal(world.dealDamage(p.id, t, 100, { canCrit: false }), 110);
  p.hp = 1;
  assert.equal(world.heal(p.id, p, 100, { canCrit: true }), 195);
});
test('Steady Crit snapshots attacker at application, then replaces on refresh; zone pulses still crit', () => {
  const { world, events } = arena();
  const p = member(world, 'dps', [], 10, 10),
    t = dummy(world, 10, 12);
  p.stats.crit = 1;
  p.stats.critBonus = 0.4;
  status({ id: 'st.t.snapshot', dot: { interval: 1, amount: { base: 10 } } });
  world.applyStatus(t, 'st.t.snapshot', { srcId: p.id });
  p.stats.gather = 0.5;
  run(world, 1);
  let tick = ofType(events, 'damage').at(-1)!;
  assert.deepEqual([tick.amount, tick.crit, tick.dot], [19, false, true]);
  world.applyStatus(t, 'st.t.snapshot', { srcId: p.id });
  run(world, 1);
  assert.equal(ofType(events, 'damage').at(-1)!.amount, 29);
  world.applyEffects(
    p,
    [
      {
        type: 'zone',
        at: 'self',
        shape: { kind: 'circle', radius: 4 },
        duration: 0,
        onTick: [{ type: 'damage', amount: { base: 10 }, shape: { kind: 'target' } }],
      },
    ],
    {},
  );
  run(world, 0.1);
  assert.equal(ofType(events, 'damage').at(-1)!.crit, true);
});
for (const baseId of ['rlc.duelist', 'wpn.gloamfangs', 'wpn.thornpair', 'chm.keen'])
  test(baseId + ' repairs old critical line without losing a roll', () => {
    const main = baseId === 'rlc.duelist';
    const saved = {
      uid: 'old',
      baseId,
      ilvl: 20,
      rarity: 'rare',
      stats: [{ stat: main ? 'critMult' : 'power' }, { stat: main ? 'crit' : 'critMult' }],
    };
    const item = sanitizeItem(upgradeV1Item(saved))!;
    assert.equal(item.stats.length, 2);
    assert.equal(item.stats[main ? 0 : 1].stat, 'critBonus');
    assert.equal(item.stats[main ? 0 : 1].add, main ? 0.09 : 0.045);
    assert.deepEqual(sanitizeItem(item), item);
  });
