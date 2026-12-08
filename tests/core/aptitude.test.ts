import {legacyKit} from '../fixtures/legacyGear';
import { CLASS_KEYS, CLASS_ROLE, GEAR_SLOTS } from '../../src/core/types';
import { newProfile, meta } from '../../src/meta';
import { makeItem, getItemBase, STARTER_BASES, getPerk } from '../../src/data';
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyStatMods, defaultStats } from '../../src/core/stats';
// Exact sheet powers captured at 77dec2e: level, gear set, then player/companion.
const baseline = {
  tank: [
    100, 100, 167.73986250000002, 107, 108.1, 108.1, 177.58546312500002, 115.1, 124.3, 124.3, 197.27666437500005,
    131.3, 151.3, 160.3, 230.09533312500005, 167.3,
  ],
  paladin: [
    98, 98, 165.30885000000004, 105, 105.9, 105.9, 174.91134937500001, 112.9, 121.8, 121.8, 194.23789875000003, 128.8,
    148.2, 157.2, 226.32726375000001, 164.2,
  ],
  dps: [
    100, 100, 182.3259375, 107, 108.1, 108.1, 192.171538125, 115.1, 124.3, 124.3, 211.86273937500005, 131.3, 151.3,
    151.3, 244.68140812500005, 158.3,
  ],
  rogue: [
    100, 103, 182.3259375, 110, 108.1, 114.1, 192.171538125, 121.1, 124.3, 139.3, 211.86273937500005, 146.3, 151.3,
    166.3, 244.68140812500005, 173.3,
  ],
  mage: [
    100, 103, 182.3259375, 110, 108.1, 114.1, 192.171538125, 121.1, 124.3, 139.3, 211.86273937500005, 146.3, 151.3,
    166.3, 244.68140812500005, 173.3,
  ],
  ashbinder: [
    100, 103, 182.3259375, 110, 108.1, 114.1, 192.171538125, 121.1, 124.3, 136.3, 211.86273937500005, 143.3, 151.3,
    163.3, 244.68140812500005, 170.3,
  ],
  snarewright: [
    100, 103, 182.3259375, 110, 108.1, 114.1, 192.171538125, 121.1, 124.3, 139.3, 211.86273937500005, 146.3, 151.3,
    166.3, 244.68140812500005, 173.3,
  ],
  galecarver: [
    100, 103, 182.3259375, 110, 108.1, 114.1, 192.171538125, 121.1, 124.3, 139.3, 211.86273937500005, 146.3, 151.3,
    166.3, 244.68140812500005, 173.3,
  ],
  healer: [
    100, 100, 153.15378750000002, 107, 108.1, 108.1, 162.99938812500005, 115.1, 124.3, 124.3, 182.69058937500003,
    131.3, 151.3, 157.3, 215.50925812500006, 164.3,
  ],
  priest: [
    100, 100, 153.15378750000002, 107, 108.1, 108.1, 162.99938812500005, 115.1, 124.3, 124.3, 182.69058937500003,
    131.3, 151.3, 157.3, 215.50925812500006, 164.3,
  ],
  hollowmask: [
    100, 100, 167.73986250000002, 107, 108.1, 108.1, 177.58546312500002, 115.1, 124.3, 124.3, 197.27666437500005,
    131.3, 151.3, 166.3, 230.09533312500005, 173.3,
  ],
  hawkreeve: [
    100, 100, 182.3259375, 107, 108.1, 108.1, 192.171538125, 115.1, 124.3, 124.3, 211.86273937500005, 131.3, 151.3,
    166.3, 244.68140812500005, 173.3,
  ],
};
for (const cls of CLASS_KEYS)
  test(cls + ' preserves starter and rolled player/companion power', () => {
    const nums: number[] = [];
    for (const level of [1, 4, 10, 20])
      for (const rolled of [false, true]) {
        const p = newProfile();
        p.roles[cls].level = level;
        for(const slot of GEAR_SLOTS)p.roles[cls].gear[slot]=null;
        for(const it of rolled?legacyKit(cls,'mythic',17,3,'perk.honed'):legacyKit(cls))p.roles[cls].gear[it.slot]=it;
        nums.push(meta.buildMemberSpec(p,cls,{isPlayer:true}).stats.power);
        nums.push(meta.buildMemberSpec(p,cls,{isPlayer:false,playerRole:cls,loan:rolled?legacyKit(cls,'rare',15,1):legacyKit(cls)}).stats.power);
      }
    assert.deepEqual(nums, baseline[cls]);
  });
test('V15: derived power keeps the original rounding and add order', () => {
  const p = newProfile();
  for(const slot of GEAR_SLOTS)p.roles.dps.gear[slot]=null;
  for(const it of legacyKit('dps'))p.roles.dps.gear[it.slot]=it;
  p.roles.dps.level = 4;
  const starter = meta.buildMemberSpec(p, 'dps', { isPlayer: true }).stats;
  assert.equal(starter.weaponHit, (98.1 + 10) / 2);
  assert.equal(starter.mainAttr, 300);
  assert.equal(starter.attrCoef, 300);
  const geared = applyStatMods(starter, [
    { stat: 'power', add: 7 },
    { stat: 'power', mul: 1.05 },
  ]);
  assert.equal(geared.power, (98.1 + 10 + 7) * 1.05);
  assert.deepEqual(applyStatMods(geared, []), geared);
  assert.equal(applyStatMods(starter, [{ stat: 'mainAttr', add: 150 }]).power, starter.weaponHit * 2.5);
  assert.equal(applyStatMods(defaultStats({ power: 12 }), [{ stat: 'power', add: 4 }]).power, 16);
});
