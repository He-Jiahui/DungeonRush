import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRADE,
  GRADE_ORDER,
  LINE_WEIGHT,
  SLOT_WEIGHT,
  dropLevel,
  drawGrade,
  gradeWeights,
  specialRange,
} from '../../src/data/gear/budget';
import { PRIMARY, SECONDARY, ADVANCED } from '../../src/data/gear/attributes';
import { valueLines, shownLevel } from '../../src/data/gear/lines';
import { itemRecord } from '../../src/data/gear/record';
import { makeRng } from '../../src/core/math';
import { rollLoot } from '../../src/meta/gear';
import { newProfile, parseProfile, sanitizeItem } from '../../src/meta/profile';
import { KITS } from '../../src/data';
import { skillArt } from '../../src/ui/glyphs/skill/recipes';
import { ultimates } from '../../src/ui/glyphs/skill/ultimates';
import { skillGlyphDef } from '../../src/ui/glyphs';

test('grade budgets, source levels, pity across ineligible rolls, and band boundaries', () => {
  assert.deepEqual(GRADE_ORDER, ['white', 'green', 'blue', 'purple', 'yellow', 'orange', 'gold']);
  assert.equal(
    Object.values(SLOT_WEIGHT).reduce<number>((s,v)=>s+v,0),
    4.8,
  );
  assert.equal(dropLevel(10, 2, 4, 'gold'), 41);
  assert.equal(dropLevel(1, 0, 4, 'white'), 10);
  assert.deepEqual(LINE_WEIGHT, [1, 1.5, 1.95, 2.35, 2.7, 3, 3.25]);
  const rows = valueLines('armor', 'purple', 70, [
    { attr: 'maxHp', q: 1 },
    { attr: 'resolve', q: 1 },
    { attr: 'rally', q: 1 },
    { attr: 'brisk', q: 1 },
  ]);
  assert.ok(Math.abs(rows[1].add! - (3 * 70 * 1.22 * 1.35 * 0.8 * (2.35 - 1)) / 3.5 * (1 + 60/180)) < 1e-9);
  assert.equal(rows[3].add, 0.02 * 1.6 * 1.22 * 1.35 * (1 + 60/180));
  assert.equal(shownLevel(70, 2, [{ attr: 'maxHp', q: 0.85 }]), 72);
  assert.equal(shownLevel(70, 2, [{ attr: 'maxHp', q: 1.15 }]), 76);
  assert.deepEqual(specialRange('orange', 64), [1, 1]);
  assert.deepEqual(specialRange('orange', 65), [1, 2]);
  assert.deepEqual(specialRange('gold', 90), [2, 3]);
  const p = { orange: 28, gold: 78 };
  const result = (d: number) => drawGrade(0, gradeWeights(d, 0), p, false);
  assert.equal(result(10), 'green');
  assert.equal(result(2), 'white');
  assert.deepEqual(p, { orange: 29, gold: 79 });
  assert.equal(result(10), 'gold');
  assert.equal(result(5), 'orange');
  assert.deepEqual(p, { orange: 0, gold: 0 });
  assert.deepEqual(
    [PRIMARY, SECONDARY, ADVANCED].map(Object.keys).map((x) => x.length),
    [7, 12, 26],
  );
});

test('dropped gear round-trips ids and rolls; payload cannot set values, grant powers or choose another grade', () => {
  const p = newProfile(),
    rng = makeRng(734);
  const items = rollLoot(p, rng, {
    cls: 'hollowmask',
    role: 'tank',
    depth: 9,
    luck: 10,
    count: 60,
    guaranteeRare: true,
    sources: [4],
    sealUpgrade: 2,
  });
  for (const it of items) {
    assert.ok(it.lines.length >= GRADE[it.grade].min && it.lines.length <= GRADE[it.grade].max);
    const raw = JSON.parse(JSON.stringify(it, itemRecord));
    assert.equal(raw.stats, undefined);
    assert.equal(raw.ilvl, undefined);
    assert.deepEqual(sanitizeItem({ ...raw, stats: [{ stat: 'power', add: 1e12 }], ilvl: 999 }), it);
    assert.equal(sanitizeItem({ ...raw, lines: it.lines.map((l) => ({ ...l, q: 1.16 })) }), null);
    assert.equal(sanitizeItem({ ...raw, specials: [{ id: 'unregistered', roll: 0.5 }] }), null);
  }
  const v1 = {
    version: 1,
    shards: 42,
    roles: {
      paladin: {
        level: 12,
        spec: 2,
        gear: { weapon: null },
        gearByRole: {
          healer: {
            weapon: {
              uid: 'old-rod',
              baseId: 'wpn.lumenrod',
              rarity: 'epic',
              ilvl: 36,
              upgrade: 2,
              stats: [{}, { stat: 'healPower' }, { stat: 'haste' }],
              perk: { id: 'perk.honed' },
            },
          },
        },
      },
    },
  };
  const read = parseProfile(JSON.stringify(v1));
  assert.ok(read.ok);
  const role = read.profile.roles.paladin;
  const off = role.gearByRole!.healer!;
  assert.equal(role.gear.weapon, null);
  assert.equal(off.weapon?.grade, 'purple');
  assert.equal(off.weapon.dropIlvl, 32);
  assert.equal(off.weapon.perk?.id, 'perk.honed');
  assert.deepEqual(off.weapon.stats, [
    { stat: 'power', add: 61 },
    { stat: 'healPower', add: 0.091 },
    { stat: 'haste', add: 0.030 },
  ]);
  assert.equal(off.signet?.grade, 'white');
  assert.equal(role.spec, 2);
  assert.equal(read.profile.shards, 42);
  assert.deepEqual(parseProfile(JSON.stringify(read.profile, itemRecord)), read);
});

test('every playable skill has specified artwork, no two skills of a class have identical rendered layers, every ultimate is hand-authored', () => {
  for (const { def, abilities } of KITS) {
    const seen = new Map<string, string>();
    for (const a of abilities) {
      assert.ok(skillArt[a.id], a.id);
      const k = JSON.stringify(skillGlyphDef(a));
      assert.ok(!seen.has(k), `${a.id} duplicates ${seen.get(k)}`);
      seen.set(k, a.id);
    }
    for (const s of def.specs!) assert.ok(Object.hasOwn(ultimates, s.kit.ult), s.id);
  }
  assert.equal(new Set(Object.values(ultimates)).size, 36);
});
