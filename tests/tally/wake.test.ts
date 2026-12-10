import assert from 'node:assert/strict';
import test from 'node:test';
import type { SimEventOf } from '../../src/core/types';
import { createSession } from '../../src/game/session';
import { setLocale, storedChoice } from '../../src/i18n';
import { newProfile } from '../../src/meta/profile';
import { sourceLabel } from '../../src/ui/tally/labels';

test('Dirgecaller periodic conversion keeps the public heal and credits Wake Held in both Ledger locales', () => {
  const s = createSession({role:'dps', classKey:'priest', spec:2, partyMode:'party', dungeonId:'dg.emberfall', depth:1, seed:422}, newProfile());
  const {world, player, playerId} = s;
  const ally = world.party().find(p => p !== player)!;
  ally.hp = 1;
  world.applyStatus(player, 'st.priest.wake', {srcId:playerId});
  world.applyStatus(world.hostiles()[0], 'st.priest.censersmoke', {srcId:playerId});
  let damage=0;world.onEvent(e=>{if(e.type==='damage'&&e.srcId===playerId&&e.dot)damage+=e.amount;});
  const heals: SimEventOf<'heal'>[] = [];
  let healTick=-1,healTime=-1;
  world.onEvent(e => { if (e.type === 'heal' && e.srcId === playerId) {
    healTick=world.tick;healTime=world.time;heals.push(e);
  }});
  for (let i = 0; i < 60; i++) s.step(); // First Censer Smoke tick.
  const converted=Math.round(damage*.25*player.stats.healPower);assert.ok(converted>0);
  assert.deepEqual(heals, [{type:'heal', srcId:playerId, targetId:ally.id, amount:converted, crit:false, pos:{...ally.pos}, abilityId:'st.priest.wake',simTick:healTick,simTime:healTime}]);
  const sources = [...s.tally!.bySource(0, 'healing', playerId)];
  assert.deepEqual(sources.map(([key, row]) => [key, row.total, row.count]), [['s:st.priest.wake', converted, 1]]);
  const choice = storedChoice();
  try {
    for (const [locale, name] of [['en','Wake Held'], ['zh-CN','守灵中']] as const) {
      setLocale(locale);
      assert.equal(sourceLabel(sources[0][0], 'healing'), name);
    }
  } finally { setLocale(choice); }
});
