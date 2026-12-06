import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING } from '../../src/core/tuning';
import type { Role } from '../../src/core/types';
import { deathLimitFor, oathDescription, oathStatusId, registerRunContent, SOLO_OATH } from '../../src/run';
import { bossHpMult } from '../../src/run/scaling';
import { ST_LAST_LIGHT, ST_LAST_LIGHT_SPENT, SOLO_HEAL_SOURCE } from '../../src/run/solo';
import { eventsOf, installTestContent, makeRun } from './helpers';

installTestContent();

const ROLES: Role[] = ['tank', 'dps', 'healer'];

test('the Lone Delver\'s Oath is sworn in solo only, tuned per role', () => {
  for (const role of ROLES) {
    const solo = makeRun('dg.emberfall', { partyMode: 'solo', role });
    assert.ok(solo.world.hasStatus(solo.player, oathStatusId(role)), role + ' carries the oath');
    const base = solo.player.baseStats;
    assert.ok(Math.abs(solo.player.stats.damageTakenMult - base.damageTakenMult * SOLO_OATH[role].taken) < 1e-9);
    assert.ok(Math.abs(solo.player.stats.damageDealtMult - base.damageDealtMult * SOLO_OATH[role].dealt) < 1e-9);
    const text = oathDescription(role);
    assert.ok(text.includes('Last Light') && text.includes(Math.round((1 - SOLO_OATH[role].taken) * 100) + '% less damage'));
  }
  assert.ok(SOLO_OATH.healer.dealt > SOLO_OATH.dps.dealt && SOLO_OATH.tank.dealt > SOLO_OATH.dps.dealt, 'support roles bring the missing damage');
  const party = makeRun('dg.emberfall', { partyMode: 'party' });
  for (const m of party.party) for (const role of ROLES) assert.ok(!party.world.hasStatus(m, oathStatusId(role)));
});

test('oath sustain: damage dealt heals in pooled pulses, and calm restores health', () => {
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
  assert.ok(Math.abs(heals[0].amount - dealt * SOLO_OATH.dps.leech) < 1, 'leech share of the damage dealt');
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
  assert.ok(eventsOf(evs, 'announce').some((e) => e.text.startsWith('Last Light')));
  f.run(4.5);
  assert.ok(p.hp > p.stats.maxHp * 0.4, 'Last Light restored health over its duration');
  assert.ok(!f.world.hasStatus(p, ST_LAST_LIGHT));
  p.hp = p.stats.maxHp * 0.5;
  f.world.dealDamage(foe.id, p, p.stats.maxHp * 0.4, { raw: true, ignoreArmor: true });
  f.run(0.1);
  assert.ok(!f.world.hasStatus(p, ST_LAST_LIGHT), 'no second Last Light while it rests');
});

test('solo bosses use their own hp share; party bosses keep full depth scaling', () => {
  for (const depth of [1, 4, 9]) {
    const party = bossHpMult(depth, 'party');
    assert.ok(Math.abs(party - TUNING.run.hpPerDepth ** (depth - 1)) < 1e-9);
    assert.ok(Math.abs(bossHpMult(depth, 'solo') - party * TUNING.run.soloBossHpMult) < 1e-9);
  }
});

test('deathLimitFor is exported and never grows with depth', () => {
  assert.equal(deathLimitFor(1), 8);
  assert.equal(deathLimitFor(5), 6);
  assert.equal(deathLimitFor(10), 5);
  for (let d = 1; d < 20; d++) assert.ok(deathLimitFor(d + 1) <= deathLimitFor(d));
});

test('registerRunContent is safe to call twice', () => {
  assert.doesNotThrow(() => registerRunContent());
  assert.doesNotThrow(() => registerRunContent());
});
