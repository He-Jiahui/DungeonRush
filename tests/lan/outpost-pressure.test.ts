import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pointInShape } from '../../src/core/math';
import { markAftershock } from '../../src/mechanics/encounterTempo';
import { WEAK_LINK } from '../../src/mechanics/pressure';
import { summaryFromProfile } from '../../src/meta/summary';
import { NetSession } from '../../src/net/netSession';
import { parse, stringify, wireLayout, Writer } from '../../src/net/replicate';
import { nearestUse } from '../../src/run/beats/interact';
import { RunHost } from '../../src/server/runHost';
import { readCombat } from '../../src/ui/hud/combatRead';
import { starterProfile } from '../integration/progress';

test('Outpost: a reconnect during a boss aftershock restores the personal warning and follows it to settlement', () => {
  const options = { role: 'dps', partyMode: 'party', dungeonId: 'gw.outpost', depth: 1, seed: 7, autoplay: true } as const;
  const host = new RunHost(options, [{seat: 'dps', classKey: 'dps', summary: summaryFromProfile(starterProfile(), 'dps')}], false);
  host.drive('dps', 'bot', 'Vesperblade');
  const s = host.session;
  const writer = new Writer(false);
  let guest: NetSession | undefined;
  let zoneId: number | undefined;
  let recoveredLeft = 0, interactions = 0, marks = 0, aftershocks = 0;
  let bossEngaged = false, removed = false, outsideChecked = false;

  while (s.world.time < 600 && !s.run.result) {
    const beat = s.run.beat;
    if (beat?.type === 'recover' && nearestUse(beat.actors, s.player, beat.room) !== undefined)
      s.player.intent.interact = true;
    const events = host.step();
    for (const ev of events) {
      if (ev.type === 'stationUse' && ev.hero === s.playerId) interactions++;
      if (ev.type === 'bossEngage' && ev.defId === 'boss.keystone.outpost') bossEngaged = true;
      if (ev.type === 'abilityRelease' && ev.abilityId === WEAK_LINK && ev.id === s.run.bossId) marks++;
      if (ev.type === 'zoneSpawn' && s.world.zones.some(z => z.id === ev.id && z.abilityId === markAftershock.id)) aftershocks++;
    }
    if (!guest) {
      const field = s.world.zones.find(z => z.abilityId === markAftershock.id && z.delayLeft > 0 &&
        z.delayLeft < z.delay - .25 && pointInShape(z.shape, s.player.pos, s.player.radius));
      if (!field) continue;
      guest = new NetSession(options, s.playerId, wireLayout(s.world.layout));
      // A first full snapshot carries no earlier casts, spawns or audio events.
      guest.apply(parse(stringify(writer.snap(s, [], true))));
      assert.deepEqual(guest.drain(), []);
      const restored = guest.world.zones.find(z => z.id === field.id)!;
      assert.equal(restored.ownerId, s.run.bossId);
      assert.deepEqual(restored.shape, field.shape);
      assert.equal(restored.shape.radius, 6.5);
      assert.equal(restored.delay, 1.8);
      assert.equal(readCombat(guest).aftershockIn, field.delayLeft);
      recoveredLeft = field.delayLeft;
      zoneId = field.id;
    } else if (s.world.tick % 6 === 0 || s.run.result) {
      guest.apply(parse(stringify(writer.snap(s, []))));
      const field = guest.world.zones.find(z => z.id === zoneId);
      if (field) {
        assert.ok(field.delayLeft <= recoveredLeft);
        const outside = guest.world.party().find(p => !guest!.world.zones.some(z => z.abilityId === markAftershock.id &&
          pointInShape(z.shape, p.pos, p.radius)));
        if (outside && !outsideChecked) {
          const otherGuest = new NetSession(options, outside.id, wireLayout(s.world.layout));
          otherGuest.apply(parse(stringify(new Writer(false).snap(s, [], true))));
          assert.equal(readCombat(otherGuest).aftershockIn, undefined);
          outsideChecked = true;
        }
      } else if (!removed) {
        assert.equal(s.world.zones.some(z => z.id === zoneId), false);
        assert.equal(readCombat(guest).aftershockIn, undefined);
        removed = true;
      }
      guest.drain();
    }
  }
  assert.ok(bossEngaged && interactions > 0);
  assert.ok(marks > 0 && aftershocks === marks);
  assert.ok(guest && outsideChecked && removed, 'the restored circle expires on both ends and warns only occupants');
  assert.ok(s.run.result?.timed);
  assert.deepEqual(guest.run.result, parse(stringify(s.run.result)));
});
