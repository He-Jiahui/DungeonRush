import test from 'node:test';
import assert from 'node:assert/strict';
import { abilityFacts } from '../../src/ui/components';
import { roleLabel, fmtStatValue, fmtInt, fmtClock, fmtCooldown, fmtTalentMod } from '../../src/ui/format';
import { setLocale } from '../../src/i18n';
import type { AbilityDef } from '../../src/core/types';
test('formatting renders at call time while clocks and compact combat digits stay invariant', () => {
  setLocale('en');
  const def = {cooldown:8, charges:2, cost:25, gain:1, castTime:.6, range:4} as AbilityDef;
  assert.equal(abilityFacts(def,'Focus'), '8 s cooldown · 2 charges · 25 Focus · +1 Focus · 0.6 s wind-up · 4 m');
  assert.equal(fmtTalentMod({kind:'addEffect', abilityId:'x'} as Parameters<typeof fmtTalentMod>[0],()=>'Hit'),'Hit gains an extra effect');
  for(const [n,out] of [[.0195,'1.9%'],[.3005,'30%'],[1.005,'100%'],[10.05,'1005%']] as const) assert.equal(fmtStatValue('crit',n),out);
  assert.equal(roleLabel('tank'),'Tank'); setLocale('en-XA');
  assert.match(roleLabel('tank'),/⟦/); assert.match(abilityFacts(def,'Focus'),/⟦/);
  assert.equal(fmtInt(12345),'12,345'); assert.equal(fmtClock(73),'1:13'); assert.equal(fmtCooldown(.54),'0.5'); setLocale('en');
});
