import assert from 'node:assert/strict';
import test from 'node:test';
import { installContent } from '../../src/content';
import { getAbility, registerCustomEffect } from '../../src/core/registry';
import { SIM_DT, type RunState } from '../../src/core/types';
import { delivers, script, status } from '../../src/data/specs/skills';
import { createWorld } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec, registerTestDummy, TEST_DUMMY_ID } from '../../src/sim/testing';
import { skillLayers } from '../../src/ui/glyphs/composition';
import { buildMemberSpec } from '../../src/meta/progression';
import { newProfile } from '../../src/meta/profile';
import { buildLayout } from '../../src/run';
import {getBlueprint} from '../../src/run/dungeons';
import { BeatRoom } from '../../src/run/beats/encounter';
import type { Encounter } from '../../src/run/beats/parts';
import { scripts } from '../../src/run/beats/scripts';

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

test('Glove passive has a ticking area follower', () => {
  const base = getAbility('heal.dm.glint');
  assert.deepEqual(skillLayers({ ...base, effects: [status('st.hawk.glove')] })?.mods, ['area', 'overtime']);
});

const commands = ['hawk.sl.harry', 'hawk.sl.stoop', 'hawk.sl.talon', 'hawk.ts.signal'];
for (const ringBell of [false, true]) {
  test(ringBell ? 'after the Sanctum bell each command delivers the area and over-time shown on its tile'
    : 'with Glove present each command retargets the original hawk', () => {
    const seed = 4921;
    const sanctum = scripts.find(s => s.dungeonId === 'dg.reliquary')!.beats.find(b => b.room === 'sanctum')!;
    const at = sanctum.params.points[0];
    for (const id of commands) {
      const world = createWorld({ layout: buildLayout('dg.reliquary', seed), seed });
      const build = id === 'hawk.ts.signal' ? { spec: 2 as const, loadout: [id, 'hawk.ts.close', 'hawk.ts.heel', 'hawk.ts.fling'] }
        : { spec: 0 as const };
      const player = world.spawnPartyMember(buildMemberSpec(newProfile(), 'hawkreeve', { ...build, isPlayer: true }), at, 0);
      const target = world.spawnEnemy(TEST_DUMMY_ID, { x: at.x, z: at.z + 2 });
      const neighbour = world.spawnEnemy(TEST_DUMMY_ID, { x: at.x + 1, z: at.z + 2 });
      const hawk = world.zones.find(z => z.abilityId === 'hawk.follower');
      assert.ok(hawk);
      if (ringBell) {
        // Only the bell's station and its recipients participate in this encounter fixture.
        const state: Partial<RunState> = { info:getBlueprint('dg.reliquary').info, options: { dungeonId: 'dg.reliquary', role: 'dps', partyMode: 'solo', depth: 1 }, threadTokens: 1, pledge: 0, pockets: [] };
        const host = { boss: () => target, enemies: () => [target, neighbour], entry: at, centre: at } as Encounter;
        const room = new BeatRoom(world, state as RunState, sanctum, host);
        room.initialize();
        player.intent.interact = true;
        room.tick(SIM_DT);
        assert.equal(world.zones.length, 0, id);
        assert.ok(world.hasStatus(player, 'st.hawk.glove'), id);
      }
      const credit = ringBell ? id : 'hawk.follower';
      const hits = new Map<number, number[]>();
      world.onEvent(event => {
        if (event.type !== 'damage' || event.srcId !== player.id || event.abilityId !== credit || event.amount <= 0) return;
        const times = hits.get(event.targetId) ?? [];
        times.push(world.time);
        hits.set(event.targetId, times);
      });
      player.resource = player.stats.maxResource;
      assert.ok(world.tryUseAbility(player, id, { targetId: target.id }), id);
      for (let tick = 0; tick < Math.ceil(3.2 / SIM_DT); tick++) world.step(SIM_DT);
      const pets = world.zones.filter(z => z.ownerId === player.id && z.def.bound);
      assert.equal(pets.length, 1, id);
      assert.equal(pets[0].abilityId, credit, id);
      assert.equal(pets[0].def.bound?.fiend, ringBell ? 'emberling' : 'hawk', id);
      assert.equal(pets[0].followId, target.id, id);
      if (!ringBell) assert.equal(pets[0].id, hawk.id, id);
      for (const recipient of [target, neighbour]) {
        for (const second of [1, 2, 3]) {
          assert.ok(hits.get(recipient.id)?.some(t => Math.abs(t - second) < SIM_DT), `${credit} on ${recipient.id} at ${second}s`);
        }
      }
      assert.deepEqual(skillLayers(getAbility(id))?.mods, ['area', 'overtime'], id);
    }
  });
}

test('a recursive custom delivery still visits sibling statuses without invoking gameplay', () => {
  const id = 'test.handler-pips.cycle';
  registerCustomEffect(id, delivers({ effects: [script(id), status('st.ignited')] }, () => assert.fail('render invoked gameplay')));
  const base = getAbility('heal.dm.glint');
  assert.deepEqual(skillLayers({ ...base, effects: [script(id)] })?.mods, ['overtime']);
});
