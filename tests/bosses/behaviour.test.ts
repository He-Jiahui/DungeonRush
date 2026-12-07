/** Focused boss behaviours: soft enrage, scaled summons, the interrupt-or-punish signature cast, the break window. */
import { before, test } from 'node:test';
import { renderMsg } from '../../src/i18n/messages';
import { bossScript as dross } from '../../src/bosses/dross';
import assert from 'node:assert/strict';
import { SIM_DT } from '../../src/core/types';
import { getEnemy } from '../../src/core/registry';
import { createWorld } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { ST_ENRAGE } from '../../src/bosses/mechanics';
import { drive, installRegistries, startFight } from './harness';

before(installRegistries);

test('mini-bosses start stacking a soft enrage after two minutes', () => {
  const f = startFight('boss.dross', 24, 5);
  drive(f, { bossDps: 20, addDps: 400, until: (x) => x.world.time > 136, maxSeconds: 140 });
  const st = f.world.getStatus(f.boss, ST_ENRAGE);
  assert.ok(st && st.stacks >= 2, 'enrage stacks after 120 s');
  assert.ok(f.events.some((e) => e.type === 'announce' && e.style === 'danger' && renderMsg(e.msg, 'en') === dross.enrageText), 'enrage is announced');
  assert.ok(f.boss.stats.power > getEnemy('boss.dross').stats.power * 1.1, 'enrage raises damage');
});

test('summons inherit the boss depth / party scaling', () => {
  const layout = makeTestLayout(26, 26);
  const world = createWorld({ layout, seed: 3 });
  const c = layout.rooms[0].center;
  const boss = world.spawnEnemy('boss.dross', c, { hpMult: 2, dmgMult: 1.5 });
  const tank = world.spawnPartyMember(makeTestMemberSpec('tank', { stats: { ...makeTestMemberSpec('tank').stats, maxHp: 1e6 } }), { x: c.x, z: c.z - 5 });
  tank.hp = tank.stats.maxHp;
  for (let i = 0; i < 60; i++) world.step(SIM_DT);
  assert.ok(boss.inCombat, 'proximity aggro');
  // armor still applies to raw damage, so overshoot the 50% threshold
  world.dealDamage(tank.id, boss, boss.stats.maxHp * 0.6, { raw: true });
  const summons = () => world.entities.filter((e) => e.alive && e.tags.includes('summoner:' + boss.id));
  for (let i = 0; i < 300 && summons().length === 0; i++) world.step(SIM_DT);
  const adds = summons();
  assert.ok(adds.length > 0, 'phase 2 adds arrived');
  const def = getEnemy(adds[0].defId);
  assert.ok(Math.abs(adds[0].stats.maxHp - def.stats.maxHp * 2) < 1e-6, 'hp scaled like the boss');
  assert.ok(Math.abs(adds[0].baseStats.power - def.stats.power * 1.5) < 1e-6, 'damage scaled like the boss');
});

test('the signature cast can be interrupted; if it completes it punishes the party and empowers the boss', () => {
  const f = startFight('boss.dross', 24, 8);
  const { world, boss } = f;
  const tank = f.party[0];
  drive(f, { bossDps: 0, addDps: 0, until: (x) => x.boss.inCombat && x.boss.action === null, maxSeconds: 10 });
  drive(f, { bossDps: 0, addDps: 0, until: (x) => x.world.tryUseAbility(x.boss, 'boss.dross.heart'), maxSeconds: 10 });
  drive(f, { bossDps: 0, addDps: 0, until: (x) => (x.boss.action?.t ?? 0) > 1, maxSeconds: 3 });
  assert.ok(world.interrupt(boss, { byId: tank.id }), 'interruptible');
  const heart = boss.abilities.find((a) => a.def.id === 'boss.dross.heart')!;
  assert.ok(heart.lockout > 0, 'locked out after the interrupt');
  assert.ok(!f.events.some((e) => e.type === 'damage' && e.abilityId === 'boss.dross.heart'), 'no punishment when interrupted');
  drive(f, { bossDps: 0, addDps: 0, until: (x) => x.world.canUse(x.boss, 'boss.dross.heart') === 'ok' && x.world.tryUseAbility(x.boss, 'boss.dross.heart'), maxSeconds: 40 });
  drive(f, { bossDps: 0, addDps: 0, until: (x) => x.events.some((e) => e.type === 'abilityRelease' && e.abilityId === 'boss.dross.heart'), maxSeconds: 4 });
  const hits = f.events.filter((e) => e.type === 'damage' && e.abilityId === 'boss.dross.heart');
  assert.equal(hits.length, 3, 'every party member is scorched');
  assert.ok(world.hasStatus(boss, 'st.boss.dross.stoked'), 'boss empowered');
});

test('breaking a boss opens a 2.5 s window of +25% damage taken', () => {
  const f = startFight('boss.vharn', 30, 2);
  drive(f, { bossDps: 0, addDps: 0, until: (x) => x.boss.inCombat, maxSeconds: 5 });
  const { world, boss } = f;
  world.dealDamage(f.party[0].id, boss, 10, { raw: true, stagger: boss.stats.poise + 1 });
  const ev = world.drainEvents().find((e) => e.type === 'staggered' && e.id === boss.id);
  assert.ok(ev && ev.type === 'staggered' && ev.duration === 2.5, 'boss stagger lasts 2.5 s');
  assert.ok(Math.abs(boss.stats.damageTakenMult - 1.25) < 1e-9, '+25% damage taken');
  drive(f, { bossDps: 0, addDps: 0, until: (x) => !x.boss.stunned, maxSeconds: 3 });
  assert.ok(world.time > 2.4, 'the boss acts again after the window');
});
