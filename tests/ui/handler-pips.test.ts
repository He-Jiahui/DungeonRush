import assert from 'node:assert/strict';
import test from 'node:test';
import { installContent } from '../../src/content';
import { getAbility, registerCustomEffect } from '../../src/core/registry';
import { SIM_DT } from '../../src/core/types';
import { delivers, script, status } from '../../src/data/specs/skills';
import { createWorld } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec, registerTestDummy, TEST_DUMMY_ID } from '../../src/sim/testing';
import { skillLayers } from '../../src/ui/glyphs/composition';

installContent();
registerTestDummy();

function scenario(id: string) {
  const world = createWorld({ layout: makeTestLayout(32, 32), seed: 23 });
  const skill = getAbility(id);
  const caster = world.spawnPartyMember(makeTestMemberSpec('dps', { isPlayer: true, abilities: [skill] }), { x: 16, z: 16 }, 0);
  const target = world.spawnEnemy(TEST_DUMMY_ID, { x: 16, z: 18 });
  const neighbour = world.spawnEnemy(TEST_DUMMY_ID, { x: 17, z: 18 });
  const events: { at: number; receiver: number; kind: string; periodic: boolean }[] = [];
  world.onEvent(e => {
    if ((e.type === 'damage' || e.type === 'heal') && e.amount > 0 && e.srcId === caster.id) {
      events.push({ at: world.time, receiver: e.targetId, kind: e.type, periodic: !!(e.type === 'damage' ? e.dot : e.hot) });
    }
  });
  return { world, caster, target, neighbour, events, pips: skillLayers(skill)?.mods,
    release: (recipient = target) => world.applyEffects(caster, skill.effects, { target: recipient, abilityId: id }),
    advance: () => { for (let i = 0; i < Math.ceil(3.1 / SIM_DT); i++) world.step(SIM_DT); } };
}

for (const [id, effect, kind] of [
  ['priest.dc.toll', 'st.priest.toll', 'damage'],
  ['rog.vc.septic', 'st.rog.venom', 'damage'],
  ['mask.rm.seed3', 'st.mask.bloom', 'heal'],
] as const) {
  test(`${id} pips match periodic events on the recipient`, () => {
    const s = scenario(id);
    s.caster.hp /= 2;
    const spread = id === 'rog.vc.septic';
    if (spread) s.world.applyStatus(s.target, effect, { stacks: 2, srcId: s.caster.id });
    const recipient = spread ? s.neighbour : kind === 'heal' ? s.caster : s.target;
    assert.equal(s.world.hasStatus(recipient, effect), false);
    s.release();
    assert.equal(s.world.getStatus(recipient, effect)?.srcId, s.caster.id);
    s.advance();
    const ticks = s.events.filter(e => e.receiver === recipient.id && e.periodic && e.kind === kind);
    assert.equal(ticks.length, 3);
    ticks.forEach((e, i) => assert.ok(Math.abs(e.at - (i + 1)) < SIM_DT * 2));
    assert.deepEqual(s.pips, kind === 'heal' ? ['overtime'] : ['area', 'overtime']);
  });
}

test('Come Due consumes Venom for immediate damage and Second Glint heals once', () => {
  for (const id of ['rog.vc.comedue', 'heal.dm.glint']) {
    const s = scenario(id);
    s.caster.hp /= 2;
    if (id === 'rog.vc.comedue') s.world.applyStatus(s.target, 'st.rog.venom', { stacks: 2, srcId: s.caster.id });
    const recipient = id === 'rog.vc.comedue' ? s.target : s.caster;
    s.release(recipient);
    s.advance();
    assert.deepEqual(s.events.map(e => [e.receiver, e.periodic, e.at]), [[recipient.id, false, 0]]);
    assert.ok(!s.pips?.includes('overtime'));
  }
});

test('Ash Warden bites the attacker once and the cosmetic zone never ticks damage', () => {
  const s = scenario('ash.fl.warden');
  s.release();
  s.world.dealDamage(s.target.id, s.caster, 100, { canCrit: false });
  s.advance();
  assert.deepEqual(s.events.map(e => [e.receiver, e.periodic, e.at]), [[s.target.id, false, 0]]);
  assert.deepEqual(s.pips, []);
});

test('Glove summons the ticking follower and a Hawkreeve command redirects that follower', () => {
  const s = scenario('hawk.sl.stoop');
  s.world.applyStatus(s.caster, 'st.hawk.glove', { srcId: s.caster.id });
  const follower = s.world.zones.find(z => z.abilityId === 'hawk.follower');
  assert.ok(follower);
  s.release();
  s.advance();
  assert.ok(s.events.filter(e => e.receiver === s.target.id && e.at >= 1).length >= 2);
  assert.ok(!s.world.zones.some(z => z.def.bound?.fiend === 'emberling'));
  const base = getAbility('heal.dm.glint');
  assert.deepEqual(skillLayers({ ...base, effects: [status('st.hawk.glove')] })?.mods, ['area', 'overtime']);
  assert.ok(!s.pips?.includes('overtime'));
});

test('a recursive custom delivery still visits sibling statuses without invoking gameplay', () => {
  const id = 'test.handler-pips.cycle';
  registerCustomEffect(id, delivers({ effects: [script(id), status('st.ignited')] }, () => assert.fail('render invoked gameplay')));
  const base = getAbility('heal.dm.glint');
  assert.deepEqual(skillLayers({ ...base, effects: [script(id)] })?.mods, ['overtime']);
});
