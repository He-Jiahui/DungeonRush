import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerCustomEffect } from '../../src/core/registry';
import type { EffectDef } from '../../src/core/types';
import { ability, arena, dummy, member, ofType, resetContent, run, status } from './helpers';

beforeEach(resetContent);

/** registers an instant 'none'-targeted ability around the given effects and uses it */
function cast(world: ReturnType<typeof arena>['world'], caster: Parameters<typeof world.tryUseAbility>[0], id: string, effects: EffectDef[], aim = {}) {
  if (!caster.abilities.some((a) => a.def.id === id)) {
    const def = ability(id, { targeting: 'none', range: 20, effects });
    caster.abilities.push({ def, cooldownLeft: 0, charges: 1, lockout: 0 });
  }
  assert.ok(world.tryUseAbility(caster, id, aim), 'cast ' + id);
}

test('damage: crit, shields, knockback, maxTargets, onHit and feel tiers', () => {
  const { world, events } = arena(40, 40);
  const p = member(world, 'dps', [], 10, 10);
  p.stats.crit = 1;
  const a = dummy(world, 10, 12);
  const b = dummy(world, 12, 11);
  world.addShield(a, 30, 5, null);
  status({ id: 'st.t.mark', duration: 5 });
  cast(world, p, 't.dmg', [{
    type: 'damage', shape: { kind: 'circle', radius: 4 }, amount: { power: 0.5 }, maxTargets: 1, knockback: 2, feel: 'small',
    onHit: [{ type: 'status', status: 'st.t.mark' }],
  }]);
  const dmg = ofType(events, 'damage');
  assert.equal(dmg.length, 1);
  assert.equal(dmg[0].targetId, a.id, 'maxTargets keeps the nearest');
  assert.equal(dmg[0].crit, true);
  assert.equal(dmg[0].feel, 'medium', 'a crit raises the tier one step');
  assert.equal(dmg[0].absorbed, 30);
  assert.equal(dmg[0].amount, Math.round(50 * 1.5) - 30);
  assert.equal(a.shield, 0);
  assert.ok(world.hasStatus(a, 'st.t.mark') && !world.hasStatus(b, 'st.t.mark'));
  run(world, 1);
  assert.ok(a.pos.z > 13.5, 'knocked back about 2 m');
});

test('damage: killing blow is at least medium, minimum 1, armor cap 0.75, invulnerable dodges once per release', () => {
  const { world, events } = arena();
  const p = member(world, 'dps', [], 10, 10);
  p.stats.crit = 0;
  const d = dummy(world, 10, 12, { extraMods: [{ stat: 'armor', add: 5 }] });
  assert.equal(d.stats.armor, 0.75);
  assert.equal(world.dealDamage(p.id, d, 0.1), 1);
  assert.equal(world.dealDamage(p.id, d, 100), 25);
  status({ id: 'st.t.immune', kind: 'buff', duration: 1, invulnerable: true });
  world.applyStatus(d, 'st.t.immune');
  const twice: EffectDef = { type: 'damage', shape: { kind: 'circle', radius: 5 }, amount: { base: 10 } };
  cast(world, p, 't.twice', [twice, twice]);
  assert.equal(ofType(events, 'dodged').length, 1);
  run(world, 1.1);
  world.dealDamage(p.id, d, 1e6, { feel: 'none' });
  const last = ofType(events, 'damage').at(-1)!;
  assert.equal(last.killed, true);
  assert.equal(last.feel, 'medium');
  assert.ok((last.overkill ?? 0) > 0);
});

test('heal and shield scale with healPower; heals are capped at max hp', () => {
  const { world, events } = arena();
  const h = member(world, 'healer', [], 10, 10);
  h.stats.crit = 0;
  h.stats.healPower = 1.5;
  const t = member(world, 'tank', [], 12, 10);
  t.hp = 1000;
  cast(world, h, 't.heal', [{ type: 'heal', shape: { kind: 'circle', radius: 5 }, amount: { power: 2 } }]);
  assert.equal(t.hp, 1300);
  assert.equal(ofType(events, 'heal').find((e) => e.targetId === t.id)?.amount, 300);
  cast(world, h, 't.ward', [{ type: 'shield', shape: { kind: 'circle', radius: 5 }, amount: { base: 100 }, duration: 2 }]);
  assert.equal(t.shield, 150);
  run(world, 2.05);
  assert.equal(t.shield, 0, 'shield expired');
});

test('status effect defaults: debuffs go to the contextual enemy, buffs fall back to the caster', () => {
  const { world } = arena();
  status({ id: 'st.t.weak', kind: 'debuff', duration: 3 });
  status({ id: 'st.t.might', description: 'Power [×]', kind: 'buff', duration: 3, mods: [{ stat: 'power', mul: 1.2 }] });
  const p = member(world, 'dps', [], 10, 10);
  const d = dummy(world, 10, 12);
  p.targetId = d.id;
  cast(world, p, 't.st', [{ type: 'status', status: 'st.t.weak' }, { type: 'status', status: 'st.t.might' }]);
  assert.ok(world.hasStatus(d, 'st.t.weak'));
  assert.ok(world.hasStatus(p, 'st.t.might') && !world.hasStatus(d, 'st.t.might'));
  assert.ok(Math.abs(p.stats.power - 120) < 1e-9);
});

test('displace pushes and pulls (never past the caster); knockback-immune ignores it; elites take 30%', () => {
  const { world } = arena(40, 40);
  const p = member(world, 'tank', [], 20, 20);
  const near = dummy(world, 20, 23);
  const imm = dummy(world, 23, 20);
  imm.knockbackImmune = true;
  cast(world, p, 't.pull', [{ type: 'displace', shape: { kind: 'circle', radius: 8 }, mode: 'pull', distance: 10 }]);
  run(world, 1);
  assert.ok(near.pos.z < 21.5 && near.pos.z >= 20 + p.radius + near.radius - 0.35, 'pulled into melee, not through');
  assert.ok(Math.abs(imm.pos.x - 23) < 1e-6);
  const elite = dummy(world, 20, 16);
  elite.tier = 'elite';
  const plain = dummy(world, 16, 20);
  cast(world, p, 't.push', [{ type: 'displace', shape: { kind: 'circle', radius: 5 }, mode: 'push', distance: 4 }]);
  run(world, 1.5);
  assert.ok(plain.pos.x < 13, 'pushed ~4 m');
  assert.ok(elite.pos.z > 14.2 && elite.pos.z < 15.2, 'elite pushed ~1.2 m');
});

test('resource effect, cleanse removes only dispellable debuffs, custom effects receive params', () => {
  const { world } = arena();
  const p = member(world, 'healer', [], 10, 10);
  p.resource = 50;
  cast(world, p, 't.res', [{ type: 'resource', amount: -20 }]);
  assert.equal(p.resource, 30);
  status({ id: 'st.t.poison', kind: 'debuff', duration: 9, dispellable: true });
  status({ id: 'st.t.curse', kind: 'debuff', duration: 9 });
  status({ id: 'st.t.rot', kind: 'debuff', duration: 9, dispellable: true });
  const ally = member(world, 'dps', [], 11, 10);
  for (const id of ['st.t.poison', 'st.t.curse', 'st.t.rot']) world.applyStatus(ally, id);
  cast(world, p, 't.cleanse', [{ type: 'cleanse', shape: { kind: 'circle', radius: 5 }, count: 5 }]);
  assert.deepEqual(ally.statuses.map((s) => s.id), ['st.t.curse']);
  let seen: unknown = null;
  registerCustomEffect('fx.t.probe', (_w, ctx, params) => { seen = { caster: ctx.caster.id, params }; });
  cast(world, p, 't.custom', [{ type: 'custom', id: 'fx.t.probe', params: { k: 3 } }]);
  assert.deepEqual(seen, { caster: p.id, params: { k: 3 } });
});

test('detonate consumes an accepted primer, runs the bonus on that target, refunds and emits combo', () => {
  const { world, events } = arena();
  status({ id: 'st.t.ignited', kind: 'debuff', duration: 6, primer: 'ignite' });
  status({ id: 'st.t.chilled', kind: 'debuff', duration: 6, primer: 'chill' });
  const p = member(world, 'dps', [], 10, 10);
  p.resource = 0;
  const a = dummy(world, 10, 12);
  const b = dummy(world, 12, 10);
  world.applyStatus(a, 'st.t.ignited', { srcId: p.id });
  world.applyStatus(b, 'st.t.chilled', { srcId: p.id });
  cast(world, p, 't.det', [{
    type: 'detonate', shape: { kind: 'circle', radius: 5 }, primers: ['ignite'], refund: 10,
    bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { base: 77 }, canCrit: false }],
  }]);
  const combos = ofType(events, 'combo');
  assert.equal(combos.length, 1);
  assert.equal(combos[0].targetId, a.id);
  assert.equal(combos[0].primer, 'ignite');
  assert.ok(!world.hasStatus(a, 'st.t.ignited') && world.hasStatus(b, 'st.t.chilled'));
  assert.equal(p.meters.combos, 1);
  assert.equal(p.resource, 10);
  assert.equal(ofType(events, 'damage').find((e) => e.targetId === a.id)?.amount, 77);
});

test('summon spawns tagged, forceless pack-mates that inherit scaling and join the fight', () => {
  const { world } = arena(40, 40);
  const caller = dummy(world, 20, 20, { packId: 7, hpMult: 2, dmgMult: 1.5 });
  const p = member(world, 'tank', [], 20, 25);
  world.addThreat(caller, p.id, 50);
  cast(world, caller, 'e.t.call', [{ type: 'summon', enemyId: 'mob.test.dummy', count: 3, radius: 3 }]);
  const adds = world.hostiles().filter((e) => e !== caller);
  assert.equal(adds.length, 3);
  for (const s of adds) {
    assert.ok(s.tags.includes('summoner:' + caller.id));
    assert.equal(s.forces, 0);
    assert.equal(s.packId, 7);
    assert.equal(s.inCombat, true);
    assert.equal(s.stats.maxHp, 2000);
    assert.equal(s.stats.power, 15);
    assert.equal(world.topThreat(s), p);
    assert.ok(world.isWalkable(s.pos, s.radius));
  }
});

test('revive effect raises downed allies in the shape at the given hp fraction', () => {
  const { world, events } = arena();
  const h = member(world, 'healer', [], 10, 10);
  const down = member(world, 'dps', [], 12, 10);
  world.kill(down);
  assert.ok(down.downed);
  cast(world, h, 't.raise', [{ type: 'revive', shape: { kind: 'circle', radius: 5 }, hpPct: 0.5 }]);
  assert.ok(down.alive && !down.downed);
  assert.equal(down.hp, 525);
  assert.equal(ofType(events, 'revive')[0].byId, h.id);
});

test('taunt forces topThreat and lifts threat above the leader', () => {
  const { world, events } = arena();
  const tank = member(world, 'tank', [], 10, 10);
  const dps = member(world, 'dps', [], 12, 10);
  const d = dummy(world, 11, 12);
  world.dealDamage(dps.id, d, 500, { canCrit: false });
  assert.equal(world.topThreat(d), dps);
  cast(world, tank, 't.taunt', [{ type: 'taunt', shape: { kind: 'circle', radius: 6 }, duration: 3 }]);
  assert.equal(world.topThreat(d), tank);
  assert.ok(d.threat[tank.id] > d.threat[dps.id]);
  assert.equal(ofType(events, 'taunt').length, 1);
  run(world, 3.1);
  assert.equal(world.topThreat(d), tank, 'still on top by threat after the taunt fades');
});
