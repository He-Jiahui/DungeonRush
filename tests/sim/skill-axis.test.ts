import { validateAxis } from '../../src/timeline/validate';
import test from 'node:test';
import assert from 'node:assert/strict';
import { axes, applyAxis, type SkillAxis } from '../../src/timeline/axis';
import { arena, member, dummy, run, resetContent, ability, ofType } from '../sim/helpers';

test('all registered and room skills load round-trippable editable axes', async () => {
  const { installContent } = await import('../../src/content');
  installContent();
  const { allAbilities } = await import('../../src/core/registry');
  const { roomCasts } = await import('../../src/run/beats/casts');
  const defs = [...allAbilities(), ...roomCasts];
  assert.equal(defs.length, axes.size);
  for (const def of defs) {
    const a = JSON.parse(JSON.stringify(axes.get(def.id)));
    validateAxis(a);
    const compiled = applyAxis(def, a);
    assert.equal(compiled.castTime, a.windup, def.id);
    assert.equal(compiled.recovery, a.recovery, def.id);
    assert.deepEqual(
      compiled.effects,
      a.events.filter((k) => k.phase === 'release' && !k.at).map((k) => k.effect),
    );
  }
});

test('a second strike only lands once and cancels with its cast', () => {
  resetContent();
  const root = ability('test.axis', {
    castTime: 0.1,
    recovery: 0.5,
    targeting: 'direction',
    range: 3,
    effects: [],
  });
  const hit = {
    type: 'damage',
    amount: { base: 5 },
    shape: { kind: 'cone', range: 3, arcDeg: 90 },
    canCrit: false,
  } as const;
  const axis: SkillAxis = {
    version: 1,
    id: root.id,
    windup: 0.1,
    recovery: 0.5,
    visual: {},
    source: null,
    clips: [],
    events: [
      { key: 'one', at: 0, phase: 'release', effect: hit },
      { key: 'two', at: 0.2, phase: 'release', effect: { ...hit } },
    ],
  };
  for (const mode of ['hit', 'miss', 'cancel']) {
    const { world, events } = arena();
    const a = member(world, 'tank', [applyAxis(root, axis)], 8, 8);
    a.abilities[0].def = applyAxis(root, axis);
    dummy(world, 8, mode === 'miss' ? 16 : 10);
    assert.ok(world.tryUseAbility(a, root.id, { yaw: 0 }));
    run(world, 0.15);
    if (mode === 'cancel') (world as import('../../src/sim/world').World).endAction(a);
    run(world, 0.65);
    assert.deepEqual(
      ofType(events, 'damage')
        .filter((e) => e.abilityId === root.id)
        .map((e) => e.timelineKey),
      mode === 'hit' ? ['one', 'two'] : mode === 'cancel' ? ['one'] : [],
    );
  }
});
