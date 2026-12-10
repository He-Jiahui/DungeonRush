import assert from 'node:assert/strict';
import test from 'node:test';
import type { SimEvent, TallySignal } from '../../src/core/types';
import { createSession } from '../../src/game/session';
import { setLocale, storedChoice } from '../../src/i18n';
import { newProfile } from '../../src/meta/profile';
import { sourceLabel } from '../../src/ui/tally/labels';

test('Sanctum conversion preserves the public heal and credits Oathlight in both Ledger locales', () => {
  const s = createSession({role:'healer', classKey:'paladin', spec:2, partyMode:'party', dungeonId:'dg.emberfall', depth:1, seed:422}, newProfile());
  const {world, player, playerId} = s;
  const [linked, other] = world.party().filter(p => p !== player);
  const events: SimEvent[] = [], signals: TallySignal[] = [];
  world.onEvent(e => { if (e.type === 'heal') events.push(e); });
  world.onTally(e => { if (e.type === 'heal') signals.push(e); });
  world.applyStatus(linked, 'st.pal.lamp', {srcId:playerId});
  linked.hp = other.hp = 1;
  assert.equal(world.heal(playerId, other, 100 / player.stats.healPower, {abilityId:'pal.sc.touch'}), 100);
  assert.equal(linked.hp, 31);
  assert.equal(events.length, 2);
  assert.deepEqual(events[1], {type:'heal', srcId:playerId, targetId:linked.id, amount:30, crit:false, pos:{...linked.pos}, abilityId:'st.pal.lamp', simTick:world.tick,simTime:world.time});
  const link = signals[1];
  assert.ok(link.type === 'heal' && link.statusId === 'st.pal.lamp' && link.abilityId === undefined && !link.hot);
  const sources = s.tally!.bySource(0, 'healing', playerId);
  assert.deepEqual([...sources].map(([key, row]) => [key, row.total]), [['a:pal.sc.touch',100], ['s:st.pal.lamp',30]]);
  const choice = storedChoice();
  try {
    for (const [locale, name] of [['en','Oathlight'], ['zh-CN','誓光']] as const) {
      setLocale(locale);
      assert.equal(sourceLabel([...sources.keys()][1], 'healing'), name);
    }
  } finally { setLocale(choice); }
});
