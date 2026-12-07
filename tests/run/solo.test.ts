import { msgKey } from '../../src/i18n/messages';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING } from '../../src/core/tuning';
import type { Role } from '../../src/core/types';
import { deathLimitFor, oathDescription, registerRunContent, SOLO_PASSIVE_NAME, SOLO_VIGIL, vigilDescription, vigilStatusId } from '../../src/run';
import { bossHpMult } from '../../src/run/scaling';
import { ST_LAST_LIGHT, ST_LAST_LIGHT_SPENT, SOLO_HEAL_SOURCE } from '../../src/run/solo';
import { eventsOf, installTestContent, makeRun } from './helpers';

installTestContent();

const ROLES: Role[] = ['tank', 'dps', 'healer'];

test('the Lone Vigil is kept in solo only, tuned per role', () => {
  assert.equal(SOLO_PASSIVE_NAME, 'Lone Vigil');
  assert.equal(oathDescription, vigilDescription, 'the old export name still works');
  for (const role of ROLES) {
    const solo = makeRun('dg.emberfall', { partyMode: 'solo', role });
    assert.ok(solo.world.hasStatus(solo.player, vigilStatusId(role)), role + ' keeps the vigil');
    const base = solo.player.baseStats;
    assert.ok(Math.abs(solo.player.stats.damageTakenMult - base.damageTakenMult * SOLO_VIGIL[role].taken) < 1e-9);
    assert.ok(Math.abs(solo.player.stats.damageDealtMult - base.damageDealtMult * SOLO_VIGIL[role].dealt) < 1e-9);
    const text = vigilDescription(role);
    assert.ok(text.includes('Last Light') && text.includes(Math.round((1 - SOLO_VIGIL[role].taken) * 100) + '% less damage'));
  }
  assert.ok(SOLO_VIGIL.healer.dealt > SOLO_VIGIL.dps.dealt && SOLO_VIGIL.tank.dealt > SOLO_VIGIL.dps.dealt, 'support roles bring the missing damage');
  const party = makeRun('dg.emberfall', { partyMode: 'party' });
  for (const m of party.party) for (const role of ROLES) assert.ok(!party.world.hasStatus(m, vigilStatusId(role)));
});

test('vigil sustain: damage dealt heals in pooled pulses, and calm restores health', () => {
  const f = makeRun('dg.emberfall', { partyMode: 'solo', role: 'dps' });
  const p = f.player;
  const foe = f.world.hostiles()[0];
  p.hp = p.stats.maxHp * 0.5;
  f.tick();
  const before = p.hp;
  const dealt = f.world.dealDamage(p.id, foe, foe.hp * 0.5, { raw: true, ignoreArmor: true });
  assert.ok(foe.alive && dealt > 0);
  const evs = f.run(0.6);
  const heals = eventsOf(evs, 'heal').filter((e) => e.targetId === p.id && e.abilityId === SOLO_HEAL_SOURCE);
  assert.equal(heals.length, 1, 'one pooled heal per pulse');
  assert.ok(Math.abs(heals[0].amount - dealt * SOLO_VIGIL.dps.leech) < 1, 'leech share of the damage dealt');
  assert.ok(p.hp > before);

  // nothing fighting: the delver recovers quickly once things calm down
  for (const h of f.world.hostiles()) f.world.resetHostile(h, true);
  p.hp = p.stats.maxHp * 0.3;
  f.run(4);
  assert.ok(p.hp > p.stats.maxHp * 0.5, 'out-of-combat recovery');
});

test('Last Light answers a heavy blow once, then rests', () => {
  const f = makeRun('dg.emberfall', { partyMode: 'solo', role: 'tank' });
  const p = f.player;
  const foe = f.world.hostiles()[0];
  f.world.dealDamage(foe.id, p, p.stats.maxHp * 0.9, { raw: true, ignoreArmor: true });
  assert.ok(p.alive && p.hp < p.stats.maxHp * 0.3);
  const evs = f.run(0.1);
  assert.ok(f.world.hasStatus(p, ST_LAST_LIGHT), 'Last Light fires');
  assert.ok(f.world.hasStatus(p, ST_LAST_LIGHT_SPENT), 'and goes on cooldown');
  assert.ok(eventsOf(evs, 'announce').some((e) => (msgKey(e.msg) === 'announce.lastLight')));
  f.run(4.5);
  assert.ok(p.hp > p.stats.maxHp * 0.4, 'Last Light restored health over its duration');
  assert.ok(!f.world.hasStatus(p, ST_LAST_LIGHT));
  p.hp = p.stats.maxHp * 0.5;
  f.world.dealDamage(foe.id, p, p.stats.maxHp * 0.4, { raw: true, ignoreArmor: true });
  f.run(0.1);
  assert.ok(!f.world.hasStatus(p, ST_LAST_LIGHT), 'no second Last Light while it rests');
});

/** a blow that leaves the delver alive under 30% health */
function heavyBlow(f: ReturnType<typeof makeRun>, srcId: number): void {
  const p = f.player;
  p.hp = p.stats.maxHp * 0.35;
  f.world.dealDamage(srcId, p, p.stats.maxHp * 0.15, { raw: true, ignoreArmor: true });
  assert.ok(p.alive && p.hp < p.stats.maxHp * 0.3);
}

test('Last Light closes bleeding wounds', () => {
  const f = makeRun('dg.emberfall', { partyMode: 'solo', role: 'dps' });
  const p = f.player;
  const foe = f.world.hostiles()[0];
  f.world.applyStatus(p, 'st.affix.gnaw', { srcId: foe.id, stacks: 3 });
  heavyBlow(f, foe.id);
  f.run(0.1);
  assert.ok(f.world.hasStatus(p, ST_LAST_LIGHT));
  assert.ok(!f.world.hasStatus(p, 'st.affix.gnaw'));
});

test('Last Light\'s rest survives death: a wipe does not hand out a fresh one', () => {
  const f = makeRun('dg.emberfall', { partyMode: 'solo', role: 'dps' });
  const p = f.player;
  const foe = f.world.hostiles()[0];
  heavyBlow(f, foe.id);
  f.run(0.1);
  assert.ok(f.world.hasStatus(p, ST_LAST_LIGHT));
  const firedAt = f.world.time;
  f.world.kill(p, foe.id);
  f.run(0.2);
  assert.ok(!p.alive);
  for (let i = 0; i < 20 * 60 && !p.alive; i++) f.tick();
  assert.ok(p.alive, 'back after the wipe');
  f.run(0.6);
  const spent = f.world.getStatus(p, ST_LAST_LIGHT_SPENT);
  assert.ok(spent, 'the rest marker is back on the revived delver');
  const left = 90 - (f.world.time - firedAt);
  assert.ok(Math.abs(spent.timeLeft - left) < 0.6, 'marker shows the time really left: ' + spent.timeLeft.toFixed(1) + ' vs ' + left.toFixed(1));
  heavyBlow(f, foe.id);
  f.run(0.1);
  assert.ok(!f.world.hasStatus(p, ST_LAST_LIGHT), 'no fresh Last Light after dying');
  p.hp = p.stats.maxHp;
  f.run(left + 1);
  assert.ok(!f.world.hasStatus(p, ST_LAST_LIGHT_SPENT), 'the rest ends on time');
  heavyBlow(f, foe.id);
  f.run(0.1);
  assert.ok(f.world.hasStatus(p, ST_LAST_LIGHT), 'and Last Light answers again');
});

test('solo bosses use their own hp share; five-seat party bosses use a larger health pool', () => {
  for (const depth of [1, 4, 9]) {
    const party = bossHpMult(depth, 'party');
    assert.ok(Math.abs(party - TUNING.run.partyBossHpMult * TUNING.run.hpPerDepth ** (depth - 1)) < 1e-9);
    assert.ok(Math.abs(bossHpMult(depth, 'solo') - TUNING.run.hpPerDepth ** (depth - 1) * TUNING.run.soloBossHpMult) < 1e-9);
  }
});

test('deathLimitFor is exported and never grows with depth', () => {
  assert.equal(deathLimitFor(1, 'solo'), 8);
  assert.equal(deathLimitFor(5, 'solo'), 6);
  assert.equal(deathLimitFor(10, 'solo'), 5);
  for (let d = 1; d < 20; d++) assert.ok(deathLimitFor(d + 1, 'solo') <= deathLimitFor(d, 'solo'));
});

test('registerRunContent is safe to call twice', () => {
  assert.doesNotThrow(() => registerRunContent());
  assert.doesNotThrow(() => registerRunContent());
});
