import {test} from 'node:test';
import assert from 'node:assert/strict';
import {KITS,registerClassContent} from '../../src/data';
import {timingTags,spenderCosts} from '../../src/core/abilityTags';
import {resolveAbility} from '../../src/meta';
registerClassContent();
test('timing chips are derived after modifiers; distinct costs include equipped spenders only',()=>{
 for(const kit of KITS)for(const authored of kit.abilities){
   assert.ok(authored.hudTags && authored.hudTags.length>=1 && authored.hudTags.length<=4);
   assert.ok(!authored.hudTags.includes('charge')&&!authored.hudTags.includes('channel'));
   const mods=kit.def.talents.flatMap(t=>t.mods.map(mod=>({mod,rank:t.maxRank})));
   for(const def of [resolveAbility(authored.id,[]),resolveAbility(authored.id,mods)]){
     assert.equal(def.hudTags?.includes('charge'),def.castTime>=.5);assert.equal(def.hudTags?.includes('channel'),(def.channel?.duration??0)>0);
     assert.deepEqual(timingTags(def),def.hudTags);
   }
 }
 assert.deepEqual(spenderCosts([{cost:30},{cost:22},{cost:30},{cost:0},{}]),[22,30]);
});
