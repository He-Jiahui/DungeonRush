import test from 'node:test';
import assert from 'node:assert/strict';
import { matches, type HitTags, type HitCondition, type DamageMod } from '../../src/core/damage';
import { registerStatuses } from '../../src/core/registry';
import { makeTestMemberSpec } from '../../src/sim/testing';
import { arena, dummy, resetContent, run, ofType, status } from '../sim/helpers';
import { validateDamageCopy, validateStatMod } from '../../src/core/damageContent';
import { fmtDamageMod } from '../../src/ui/format';
import {setLocale} from '../../src/i18n';
import { meta, newProfile } from '../../src/meta';
import { getClass } from '../../src/core/registry';
const tags: HitTags = {
  school: 'frost',
  dot: true,
  abilityId: 'ice',
  crit: true,
  targetTier: 'elite',
  targetBared: true,
  targetShielded: true,
  targetHpFrac: 0.4,
  targetMarks: new Set(['primer:chill', 'tag:cc', 'st.cold']),
  selfMarks: new Set(['st.fury']),
};
const cases: [HitCondition, HitCondition][] = [
  [{ school: ['frost'] }, { school: ['fire'] }],
  [{ dot: true }, { dot: false }],
  [{ abilityId: ['ice'] }, { abilityId: ['spark'] }],
  [{ crit: true }, { crit: true, school: ['holy'] }],
  [{ targetTier: ['elite'] }, { targetTier: ['boss'] }],
  [{ targetBared: true }, { targetBared: false }],
  [{ targetShielded: true }, { targetShielded: false }],
  [{ targetHas: ['primer:chill'] }, { targetHas: ['tag:slow'] }],
  [{ targetHpBelow: 0.41 }, { targetHpBelow: 0.4 }],
  [{ targetHpAbove: 0.39 }, { targetHpAbove: 0.4 }],
  [{ selfHas: ['st.fury'] }, { selfHas: ['st.none'] }],
];
for (const [yes, no] of cases)
  test('condition: ' + Object.keys(yes)[0], () => {
    assert.ok(matches(yes, tags));
    assert.equal(matches(no, tags), false);
  });
const power: DamageMod = { source: 'kit.ice', value: 0.2, zone: 'compound' };
test('worn duplicates count once; target stacks and source conditions snapshot at application', () => {
  resetContent();
  const { world, events } = arena();
  const p = world.spawnPartyMember({ ...makeTestMemberSpec('dps'), damageMods: [power, power] }, { x: 10, z: 10 });
  const t = dummy(world, 10, 12);
  status({
    id: 'st.t.open',
    description: 'Extra tick damage [+].',
    maxStacks: 3,
    primer: 'chill',
    tags: ['cold'],
    takenMods: [
      {
        zone: 'gather',
        value: 0.1,
        source: 'open',
        perStack: true,
        when: { dot: true, targetHas: ['tag:cold'], abilityId: ['ice'] },
      },
    ],
  });
  status({ id: 'st.t.burn', dot: { interval: 1, amount: { base: 100 }, school: 'fire' } });
  world.applyStatus(t, 'st.t.open', { stacks: 2 });
  assert.equal(world.dealDamage(p.id, t, 100), 120);
  world.applyEffects(p, [{ type: 'status', status: 'st.t.burn' }], { target: t, abilityId: 'ice' });
  world.removeStatus(t, 'st.t.open');
  run(world, 1);
  assert.equal(ofType(events, 'damage').at(-1)?.amount, 144);
});
test('ranked damage mods reach the member sheet in both zones', () => {
  const p = newProfile();
  meta.buildMemberSpec(p, 'mage', { isPlayer: true });
  const cls = getClass('mage'),
    t = cls.talents[0];
  const old = t.mods;
  try {
    t.mods = [
      { kind: 'damage', mod: power },
      { kind: 'damage', mod: { ...power, zone: 'gather' } },
    ];
    p.roles.mage.talents[t.id] = 2;
    const mods = meta.buildMemberSpec(p, 'mage', { isPlayer: true }).damageMods!;
    assert.deepEqual(
      mods.map((m) => m.value),
      [1.2 ** 2 - 1, 0.4],
    );
  } finally {
    t.mods = old;
  }
});
test('registration rejects reserved conditions, wrong operators, coefficient mods and worn Compound stat', () => {
  for (const when of [{ byApplier: true }, { minRange: 0 }, { area: false }] as const)
    assert.throws(
      () =>
        registerStatuses([
          {
            id: 'st.t.reserved',
            name: 'Reserved',
            kind: 'buff',
            duration: 2,
            description: 'Boost [×]',
            damageMods: [{ ...power, when }],
          },
        ]),
      /condition/,
    );
  for (const stat of ['critBonus', 'gather'] as const) assert.throws(() => validateStatMod({ stat, mul: 1.2 }));
  assert.throws(() => validateStatMod({ stat: 'damageDealtMult', add: 0.2 }));
  assert.throws(() => validateStatMod({ stat: 'attrCoef', add: 1 }));
  assert.throws(() => validateStatMod({ stat: 'damageDealtMult', mul: 1.2 }, true));
});
test('copy rejects missing, wrong and stray tags and formats a conditional line', () => {
  setLocale('en');
  for (const description of ['Extra damage.', 'Extra damage [+].', 'Extra damage [×] [+].'])
    assert.throws(() => validateDamageCopy({ id: 'kit', description, damageMods: [power] }));
  assert.throws(() => validateDamageCopy({ id: 'kit', description: 'Health [×]' }));
  assert.equal(
    fmtDamageMod({ ...power, zone: 'gather', value: 0.15, when: { targetTier: ['elite'] } }),
    '+15% damage to elites [+]',
  );
});
test('registered English and preview Chinese descriptions declare the same damage operators', async () => {
  const { installContent } = await import('../../src/content');
  installContent();
  const { allStatuses, allClasses, allAffixes, getStatus } = await import('../../src/core/registry');
  const { PERKS } = await import('../../src/data');
  const { zhCN } = await import('../../src/i18n/locales/zh-CN');
  const preview: Record<string, string> = zhCN.content;
  for (const [kind, defs] of [
    ['status', allStatuses()],
    ['talent', allClasses().flatMap((c) => c.talents)],
    ['perk', PERKS],
    ['affix', allAffixes()],
  ] as const) {
    for (const d of defs) {
      if (d.id.startsWith('st.t.')) continue;
      validateDamageCopy(d, kind === 'perk', getStatus);
      const description = preview[`${kind}:${d.id}.description`];
      assert.ok(description, d.id);
      validateDamageCopy({ ...d, description }, kind === 'perk', getStatus);
    }
  }
});
