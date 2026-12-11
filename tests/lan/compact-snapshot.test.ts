import test from 'node:test';
import assert from 'node:assert/strict';
import { SnapshotDecoder, PeerSnapshotEncoder } from '../../src/net/compactSnapshot';
import { Writer, parse, stringify, wireLayout } from '../../src/net/replicate';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { NetSession } from '../../src/net/netSession';
import type { SimEvent } from '../../src/core/types';
// Compare all transmitted fields (including clocks, cast IDs, hit outcomes and tallies) to the JSON transport.
function compare(actual: any, want: any, field = '', spatial = false) {
  if (typeof want === 'number' && spatial) {
    const tolerance = ['x', 'y', 'z'].includes(field)
      ? 1 / 32
      : ['yaw', 'aimYaw', 'incomingYaw'].includes(field)
        ? 1 / 128
        : 0;
    if (tolerance) {
      assert.ok(Math.abs(actual - want) <= tolerance + 1e-10, `${field}: ${actual} vs ${want}`);
      return;
    }
  }
  if (want === null || typeof want !== 'object') {
    assert.equal(actual, want, field);
    return;
  }
  assert.equal(Array.isArray(actual), Array.isArray(want));
  assert.deepEqual(
    Object.keys(actual)
      .filter((k) => actual[k] !== undefined)
      .sort(),
    Object.keys(want).sort(),
    field,
  );
  for (const k of Object.keys(want))
    compare(actual[k], want[k], k, spatial || ['pos', 'vel', 'action', 'shape', 'events', 'yaw'].includes(k));
}
for (const dungeonId of [
  'dg.emberfall',
  'dg.reliquary',
  'dg.moonwake',
  'dg.steppe',
  'dg.tallowgate',
  'dg.crags',
]) {
  test(`compact snapshots preserve every combat field and bound spatial error in ${dungeonId}`, () => {
    const s = createSession(
      { role: 'dps', dungeonId, depth: 1, partyMode: 'party', autoplay: true, seed: 242 },
      newProfile(),
    );
    const writer = new Writer(),
      sender = new PeerSnapshotEncoder(),
      reader = new SnapshotDecoder(),
      peer = new NetSession(s.options, s.playerId, wireLayout(s.world.layout));
    let events: SimEvent[] = [];
    for (let i = 0; i <= 600; i++) {
      if (i) events.push(...s.step());
      if (i % 2) continue;
      const snap = writer.snap(s, events, i === 326),
        packet = { type: 'snap' as const, ack: i - 1, snap };
      events = [];
      const encoded = sender.encode(packet);
      const decoded = reader.decode(encoded);
      compare(decoded, parse(stringify(packet)));
      peer.apply(decoded.snap);
      peer.drain();
      for (const e of s.world.entities) {
        const other = peer.world.getEntity(e.id)!;
        assert.equal(other.hp, e.hp);
        assert.equal(other.alive, e.alive);
        assert.equal(other.resource, e.resource);
        assert.ok(Math.abs(other.pos.x - e.pos.x) <= 1 / 32 + 1e-10);
      }
    }
  });
}
test('independent slow or reconnecting peer re-baselines without disturbing other readers', () => {
  const s = createSession(
    { role: 'tank', dungeonId: 'dg.emberfall', partyMode: 'party', depth: 1, seed: 3 },
    newProfile(),
  );
  const writer = new Writer();
  const fast = new PeerSnapshotEncoder(),
    slow = new PeerSnapshotEncoder(),
    a = new SnapshotDecoder(),
    b = new SnapshotDecoder();
  for (let i = 0; i < 12; i++) {
    const snap = writer.snap(s, s.step());
    const pkt = { type: 'snap' as const, ack: i, snap };
    assert.equal(a.decode(fast.encode(pkt)).ack, i);
    if (i === 0 || i === 1 || i >= 7) {
      const own = { ...pkt, ack: i + 99, snap: i === 7 ? new Writer(false).snap(s, [], true) : snap };
      compare(b.decode(slow.encode(own)), parse(stringify(own)));
    }
    if (i === 5) {
      assert.throws(() => new SnapshotDecoder().decode(fast.encode(pkt)), /baseline/i);
    }
  }
});
