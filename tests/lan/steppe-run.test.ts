import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RunHost } from '../../src/server/runHost';
import { NetSession } from '../../src/net/netSession';
import { Writer, wireLayout, stringify, parse } from '../../src/net/replicate';
import { summaryFromProfile } from '../../src/meta/summary';
import { starterProfile } from '../integration/progress';
import type { SimEvent } from '../../src/core/types';

test('seed 7 Steppe reaches the Orrun settlement on the LAN authority and a replicated client', () => {
  const options = { role: 'dps', partyMode: 'party', dungeonId: 'dg.steppe', depth: 1, seed: 7, autoplay: true } as const;
  const host = new RunHost(options, [
    { seat: 'dps', classKey: 'dps', summary: summaryFromProfile(starterProfile(), 'dps') },
  ], false);
  host.drive('dps', 'bot', 'Vesperblade');
  const { session } = host;
  const client = new NetSession(options, session.playerId, wireLayout(session.world.layout));
  const writer = new Writer();
  const engaged = new Set<string>(), events: SimEvent[] = [];
  let doors = 0, casts = 0, interrupts = 0, warnings = 0, snapshots = 0;
  while (session.world.time < 900 && !session.run.result) {
    for (const e of host.step()) {
      events.push(e);
      if (e.type === 'bossEngage') engaged.add(e.defId);
      if (e.type === 'door' && e.open) doors++;
      if (e.type === 'abilityRelease' && e.id === session.playerId) casts++;
      if (e.type === 'interrupted') interrupts++;
      if (e.type === 'abilityStart' && e.telegraph && e.id !== session.playerId) warnings++;
    }
    if (session.world.tick % 60 === 0 || session.run.result) {
      client.apply(parse(stringify(writer.snap(session, events))));
      client.drain();
      events.length = 0;
      snapshots++;
      assert.equal(client.run.roomIndex, session.run.roomIndex);
    }
  }
  assert.ok(session.run.result?.timed);
  assert.equal(session.run.rooms[session.run.roomIndex].id, 'greatring');
  assert.ok(engaged.has('boss.cinderhorn') && engaged.has('boss.unbridled'));
  assert.ok(doors > 0 && casts > 0 && warnings > 0);
  assert.deepEqual(client.run.result, parse(stringify(session.run.result)));
  console.log('Steppe LAN', { seconds: Math.round(session.run.elapsed), deaths: session.run.deaths, doors, casts, interrupts, warnings, snapshots });
});
