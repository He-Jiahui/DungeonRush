import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { SIM_DT, type EffectDef } from '../../src/core/types';
import { getAbility, registerAbilities } from '../../src/core/registry';
import { resolveAbility } from '../../src/meta/progression';
import { applyMontage, compileMontage, programFor, replaceDefinition } from '../../src/montage/compile';
import type { Notify, SkillMontage } from '../../src/montage/model';
import { montageFromDef } from '../../src/montage/upgrade';
import { decodeControl, encodeControl } from '../../src/net/wireMessages';
import { validatedIntent } from '../../src/net/validate';
import { makeTestAbility } from '../../src/sim/testing';
import { arena, dummy, member, ofType, resetContent, run, status } from './helpers';

beforeEach(resetContent);
const base = makeTestAbility('montage.runtime', { castTime: .2, recovery: .1 });
const hit = (key: string, at: number, damage: number, track = 'battle'): Notify => ({
  key, class: 'Effects', track, at, payload: [{ key, effect: { type: 'damage', shape: { kind: 'target' },
    amount: { base: damage }, canCrit: false } }],
});
function stage(m: SkillMontage) {
  const { world, events } = arena();
  const def = applyMontage(base, m);
  const actor = member(world, 'dps', [def], 10, 10, true);
  const target = dummy(world, 10, 11.5);
  assert.ok(world.tryUseAbility(actor, def.id, { targetId: target.id }));
  return { world, events, actor, target };
}

test('compiled cue order is independent of draft edits; muted tracks and skipped spans stay silent', () => {
  const m = montageFromDef(base);
  m.tracks.push({ id: 'last', name: 'Last' }, { id: 'off', name: 'Off', muted: true });
  m.notifies.push(hit('last', .1, 3, 'last'), hit('a', .1, 1), hit('off', .1, 40, 'off'), hit('b', .1, 2));
  const { actor, world, events } = stage(m);
  m.notifies.length = 0;
  const def = actor.abilities[0].def;
  assert.ok(Object.isFrozen(def.montage!.blocks[0].cues));
  assert.ok(!('montage' in structuredClone(def)));
  run(world, .4);
  assert.deepEqual(ofType(events, 'damage').map(e => [e.timelineKey, e.amount]), [['a',1], ['b',2], ['last',3]]);
  assert.equal(actor.action, null);
});

test('jump exits one status window, enters the middle of another and interruption cleans it up', () => {
  status({ id: 'st.one' }); status({ id: 'st.two' });
  const m = montageFromDef(base);
  m.sections[1].tag = 'channel';
  const track = 'battle';
  m.notifies.push({ key: 'one', class: 'StatusWindow', at: 0, duration: .1, params: { status: 'st.one' }, track },
    { key: 'two', class: 'StatusWindow', at: .15, duration: .14, params: { status: 'st.two' }, track },
    { key: 'skip', class: 'Jump', at: .05, params: { to: 'recovery' }, track }, hit('lost', .11, 10));
  const { actor, world, events } = stage(m);
  assert.ok(world.hasStatus(actor, 'st.one'));
  run(world, 4 * SIM_DT);
  assert.equal(actor.action?.section, 1);
  assert.equal(actor.action?.t, 0);
  assert.ok(!world.hasStatus(actor, 'st.one') && world.hasStatus(actor, 'st.two'));
  world.interrupt(actor, { force: true });
  assert.ok(!world.hasStatus(actor, 'st.two'));
  assert.equal(ofType(events, 'damage').length, 0);
  assert.equal(ofType(events, 'abilityRelease').length, 0);
});

test('entry guard stops zero-length chains even before the loop cap', () => {
  const m = montageFromDef(makeTestAbility(base.id));
  m.sections[0].next = 'windup'; m.sections[0].loops = 20;
  m.notifies = [];
  const { actor, events } = stage(m);
  assert.equal(actor.action, null);
  assert.equal(ofType(events, 'montageDiagnostic').length, 1);
  assert.equal(ofType(events, 'abilityEnd').length, 1);
});

test('modified timing and replacement payloads compile once per definition, economy alone reuses the program', () => {
  const m = montageFromDef(base);
  const def = applyMontage(base, m);
  assert.equal(programFor({ ...def, cost: 12 }), def.montage);
  const swap = { ...def, castTime: 0, effects: [hit('swap', 0, 12).payload![0].effect as EffectDef] };
  const program = programFor(swap);
  assert.equal(programFor(swap), program);
  assert.notEqual(program, def.montage);
  assert.equal(program.blocks[0].span, 0);
  assert.deepEqual(program.selections, swap.effects);
  assert.deepEqual(program.selections, compileMontage(montageFromDef(swap)).selections);
  replaceDefinition(def, swap);
  assert.equal(def.montage, program);
  assert.equal(programFor(def), program);
});

test('loadout cloning preserves non-summary cues unless modifiers change playback', () => {
  registerAbilities([base]);
  const m = montageFromDef(base);
  m.notifies.push({ key: 'extra', track: 'battle', class: 'Jump', at: .1, params: { to: 'recovery' } });
  replaceDefinition(getAbility(base.id), applyMontage(base, m));
  const resolve = (field: 'castTime' | 'cost') => resolveAbility(base.id,
    [{ rank: 1, mod: { kind: 'ability', abilityId: base.id, field, add: .2 } }]);
  assert.equal(resolve('cost').montage, getAbility(base.id).montage);
  assert.ok(resolveAbility(base.id, []).montage!.blocks[0].cues.some(n => n.key === 'extra'));
  assert.equal(resolve('castTime').montage!.blocks[0].span, .4);
});

test('control codec and host validation retain exactly one held bit per slot', () => {
  const { world } = arena();
  const actor = member(world, 'dps', [], 10, 10, true);
  for (const held of [1, 64, 128, 255, 0]) {
    const intent = { ...actor.intent, held };
    const msg = decodeControl(encodeControl({ type: 'input', seq: 1, intent }));
    assert.ok(msg.type === 'input');
    const accepted = validatedIntent(msg.intent, actor, world);
    assert.ok(accepted); assert.equal(accepted.held ?? 0, held);
  }
  assert.equal(validatedIntent({ ...actor.intent, held: 256 }, actor, world), null);
});
