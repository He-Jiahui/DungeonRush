import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerEnemies } from '../../src/core/registry';
import type { EnemyDef } from '../../src/core/types';
import { ability, arena, dummy, member, ofType, resetContent, run } from './helpers';

beforeEach(resetContent);

function caster(id: string, interruptible: boolean): EnemyDef {
  ability('e.t.' + id, {
    castTime: 2, recovery: 0.5, range: 20, targeting: 'none', interruptible, cooldown: 1,
    effects: [{ type: 'damage', shape: { kind: 'circle', radius: 30 }, amount: { base: 50 } }],
  });
  const def: EnemyDef = {
    id: 'mob.t.' + id, name: id, tier: 'normal', stats: { maxHp: 400, power: 10, crit: 0, poise: 100 }, radius: 0.5,
    abilities: ['e.t.' + id], brain: 'none', forces: 3, aggroRadius: 12, visual: { archetype: 'humanoid', primary: 0, secondary: 0 },
  };
  registerEnemies([def]);
  return def;
}

test('interrupts cancel interruptible wind-ups, lock the ability and credit the interrupter', () => {
  const { world, events } = arena(40, 40);
  const credits: import('../../src/core/types').TallySignal[]=[];world.onTally(s=>credits.push(s));
  caster('acolyte', true);
  caster('brute', false);
  const kick = ability('t.kick', { range: 30, targeting: 'none', effects: [{ type: 'interrupt', shape: { kind: 'circle', radius: 30 } }] });
  const tank = member(world, 'tank', [kick], 20, 20);
  const soft = world.spawnEnemy('mob.t.acolyte', { x: 20, z: 24 });
  const hard = world.spawnEnemy('mob.t.brute', { x: 24, z: 20 });
  world.tryUseAbility(soft, 'e.t.acolyte');
  world.tryUseAbility(hard, 'e.t.brute');
  run(world, 0.5);
  assert.ok(world.tryUseAbility(tank, kick.id));
  assert.equal(soft.action, null);
  assert.equal(hard.action?.phase, 'windup');
  const ev = ofType(events, 'interrupted');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].byId, tank.id);
  assert.equal(tank.meters.interrupts, 1);
  assert.deepEqual(credits.filter(s=>s.type==='interrupt'),[{type:'interrupt',byId:tank.id,targetId:soft.id,abilityId:'e.t.acolyte'}]);
  world.interrupt(hard,{force:true,byId:tank.id});assert.equal(credits.filter(s=>s.type==='interrupt').length,1);
  assert.equal(soft.abilities[0].lockout, 3);
  run(world, 0.6);
  assert.equal(world.canUse(soft, 'e.t.acolyte'), 'locked');
  run(world, 2.45);
  assert.equal(world.canUse(soft, 'e.t.acolyte'), 'ok');
  assert.ok(world.tryUseAbility(hard, 'e.t.brute'));
  assert.equal(world.interrupt(hard), false, 'not interruptible');
  assert.equal(world.interrupt(hard, { force: true }), true);
  assert.equal(hard.abilities[0].lockout, 0, 'forced cancels do not lock by default');
});

test('stagger: accumulates to poise, stuns, interrupts, boosts damage taken, then a 6 s immunity; decays 20%/s', () => {
  const { world, events } = arena(40, 40);
  caster('acolyte', false);
  const p = member(world, 'dps', [], 20, 18);
  const h = world.spawnEnemy('mob.t.acolyte', { x: 20, z: 20 });
  world.dealDamage(p.id, h, 10, { stagger: 50, canCrit: false });
  run(world, 1);
  assert.ok(Math.abs(h.stagger - 30) < 0.5, 'decayed by 20 (20% of poise) in 1 s');
  world.tryUseAbility(h, 'e.t.acolyte');
  world.dealDamage(p.id, h, 10, { stagger: 80, canCrit: false });
  assert.equal(ofType(events, 'staggered').length, 1);
  assert.equal(ofType(events, 'staggered')[0].duration, 1.2);
  assert.ok(h.stunned && h.action === null);
  assert.equal(h.stagger, 0);
  assert.equal(h.stats.damageTakenMult, 1);
  assert.equal(world.getStatus(h, 'st.bared')?.duration, 2.7);
  world.dealDamage(p.id, h, 200, { stagger: 500, canCrit: false });
  assert.equal(ofType(events, 'staggered').length, 1, 'immune to stagger right after a stagger');
  assert.equal(h.stagger, 0);
  run(world, 6.1);
  world.dealDamage(p.id, h, 1, { stagger: 100, canCrit: false });
  assert.equal(ofType(events, 'staggered').length, 2);

  h.tier = 'boss';
  run(world, 6.5);
  world.dealDamage(p.id, h, 1, { stagger: 100, canCrit: false });
  assert.equal(ofType(events, 'staggered').at(-1)?.duration, 2.5, 'bosses get the long break window');
});

test('damage by a party member alerts the whole pack; threat follows damage x threatMult', () => {
  const { world, events } = arena(40, 40);
  const tank = member(world, 'tank', [], 10, 10);
  const dps = member(world, 'dps', [], 12, 10);
  const a = dummy(world, 20, 20, { packId: 1 });
  const b = dummy(world, 22, 20, { packId: 1 });
  const c = dummy(world, 30, 30, { packId: 2 });
  world.dealDamage(dps.id, a, 100, { canCrit: false });
  assert.ok(a.inCombat && b.inCombat && !c.inCombat);
  assert.deepEqual(ofType(events, 'aggro').map((e) => e.id).sort(), [a.id, b.id].sort());
  assert.equal(b.threat[dps.id], 1);
  assert.equal(world.topThreat(b), dps);
  world.dealDamage(tank.id, a, 30, { canCrit: false });
  assert.equal(world.topThreat(a), tank, 'tank threatMult 4 beats 100 raw damage with 21 (30 x 0.7 armor-free)');
  const before = a.threat[dps.id];
  const healer = member(world, 'healer', [], 11, 11);
  tank.hp -= 400;
  world.heal(healer.id, tank, 400);
  assert.ok(Math.abs(a.threat[healer.id] - 100) < 1e-9 && Math.abs(b.threat[healer.id] - 100) < 1e-9, '0.5 x 400 split over 2');
  assert.equal(a.threat[dps.id], before);
});

test('death, despawn and revive', () => {
  const { world, events } = arena();
  const p = member(world, 'dps', [], 10, 10);
  const d = dummy(world, 12, 10);
  world.dealDamage(p.id, d, 5000, { canCrit: false });
  assert.equal(d.alive, false);
  const death = ofType(events, 'death')[0];
  assert.deepEqual([death.id, death.killerId, death.team, death.tier], [d.id, p.id, 'hostile', 'normal']);
  assert.equal(p.meters.kills, 1);
  run(world, 3.9);
  assert.ok(world.getEntity(d.id));
  run(world, 0.2);
  assert.equal(world.getEntity(d.id), undefined);
  assert.equal(ofType(events, 'despawn')[0].id, d.id);

  world.applyStatus(p, 'st.staggered');
  world.kill(p, null);
  assert.ok(!p.alive && p.downed && p.meters.deaths === 1 && p.statuses.length === 0);
  run(world, 10);
  assert.ok(world.getEntity(p.id), 'downed party members stay');
  assert.equal(world.party().length, 0);
  assert.equal(world.party(true).length, 1);
  world.revive(p, 0.4, { x: 5, z: 5 });
  assert.ok(p.alive && !p.downed);
  assert.equal(p.hp, 420);
  assert.ok(Math.abs(p.pos.x - 5) < 1e-9);
});

test('resetHostile clears combat state, keeps permanent statuses and optionally heals', () => {
  const { world } = arena();
  const p = member(world, 'dps', [], 10, 10);
  const d = dummy(world, 12, 10, { statuses: [] });
  world.dealDamage(p.id, d, 300, { canCrit: false });
  world.applyStatus(d, 'st.staggered');
  world.resetHostile(d, true);
  assert.deepEqual(d.threat, {});
  assert.equal(d.inCombat, false);
  assert.equal(d.hp, d.stats.maxHp);
  assert.equal(d.statuses.length, 0);
  assert.equal(d.stunned, false);
});
