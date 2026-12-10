import test from 'node:test';
import assert from 'node:assert/strict';
import {setLocale} from '../../src/i18n';
import { meta, newProfile } from '../../src/meta';
import { damageSheetRows, fmtStatMod, fmtTalentMod } from '../../src/ui/format';
test('starter Vesperblade sheet exposes trained hit, named attribute, aptitude and damage operators', () => {
  setLocale('en');
  const stats = meta.computeStats(newProfile(), 'dps');
  assert.deepEqual(Object.fromEntries(damageSheetRows('dps', stats)), {
    'Weapon Hit': '45',
    Deftness: '300',
    Aptitude: '×2.00',
    'Damage [+]': '0%',
    'Damage [×]': '×1.00',
    'Critical damage [+]': '0%',
  });
  assert.equal(fmtStatMod({ stat: 'power', mul: 1.05 }), '+5% Power [×]');
  assert.equal(
    fmtTalentMod({ kind: 'ability', abilityId: 'a', field: 'damage', mul: 1.1 }, () => 'Lunge'),
    'Lunge damage +10% [×]',
  );
});
