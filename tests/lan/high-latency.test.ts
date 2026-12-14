import test from 'node:test';
import assert from 'node:assert/strict';
import { SnapshotWindow, SNAPSHOT_WINDOW_MS } from '../../src/net/snapshotWindow';
import { encodeControl, decodeControl, unbatch } from '../../src/net/wireMessages';
import { PeerSnapshotEncoder, SnapshotDecoder } from '../../src/net/compactSnapshot';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { Writer, wireLayout, parse, stringify } from '../../src/net/replicate';
import { NetSession, idleIntent } from '../../src/net/netSession';
import { readMessage } from '../../src/net/validate';
import type { SimEvent } from '../../src/core/types';

const session = () =>
  createSession(
    { role: 'tank', dungeonId: 'dg.emberfall', depth: 1, partyMode: 'solo', seed: 242 },
    newProfile(),
  );
test('v2 tagged controls preserve input edges, cursor, confirmed ground points, compact receipts and nested state', () => {
  const intent = {
    move: { x: 0.6, z: 0.8 },
    aimPoint: { x: 3.2, z: -1 },
    aimYaw: -1.4,
    facingYaw: 2.3,
    held: 255,
    cursorPoint: { x: 1, z: 2 },
    targetId: 7,
    use: ['tank.slam'],
    jump: true,
    placements: [{ abilityId: 'tank.slam', point: { x: 3, z: 4 } }],
  };
  const bytes = encodeControl({ type: 'input', intent, seq: 97 }),
    decoded = readMessage(decodeControl(bytes));
  assert.ok(decoded?.type === 'input');
  assert.deepEqual(decoded.intent.use, intent.use);
  assert.deepEqual(decoded.intent.placements, intent.placements);
  assert.equal(decoded.intent.jump, true);
  assert.equal(decoded.intent.held,255);
  assert.ok(Math.abs(decoded.intent.facingYaw! - 2.3) < 1 / 8192);
  assert.ok(Math.abs(decoded.intent.move.x - 0.6) < 1 / 1024);
  assert.ok(bytes.length < 65);
  assert.equal(encodeControl({ type: 'seenSnapshot', tick: 50 }).length, 3);
  assert.throws(() => decodeControl(bytes.subarray(0, bytes.length - 2)));
  const s = session(),
    m = {
      type: 'runStart' as const,
      runId: 'a',
      options: s.options,
      playerId: s.playerId,
      seats: { tank: 1, healer: 2, dps: 3, dps2: 4, dps3: 5 },
      seed: 242,
      seat: 'tank' as const,
      humans: ['tank' as const],
      layout: wireLayout(s.world.layout),
      assisted: false,
    };
  assert.deepEqual(parse(stringify(decodeControl(encodeControl(m)))), parse(stringify(m)));
});

test('300 ms RTT and 900 ms congestion replay every ordered delta and event, then a 2 s blackout expires once', () => {
  const s = session(),
    writer = new Writer(),
    encoder = new PeerSnapshotEncoder(2),
    decoder = new SnapshotDecoder(2),
    peer = new NetSession(s.options, s.playerId, wireLayout(s.world.layout));
  const sent: { at: number; packet: Uint8Array }[] = [],
    receipts: { at: number; tick: number }[] = [],
    expected: SimEvent[] = [],
    actual: SimEvent[] = [],
    ticks: number[] = [];
  let block = false,
    now = 0,
    closes = 0,
    batches = 0,
    observedGap = 0,
    last = 0;
  const window = new SnapshotWindow(
    (packet) => {
      sent.push({ at: now + 150, packet });
      if (unbatch(packet).length > 1) batches++;
    },
    () => block || (now >= 750 && now < 1650),
    () => closes++,
  );
  for (let i = 0; i <= 280; i++) {
    now = (i * 1000) / 60;
    while (receipts[0]?.at <= now) window.receipt(receipts.shift()!.tick, now);
    if (i <= 240 && i % 2 === 0) {
      const events = i === 0 ? [] : [...s.step(), ...s.step()];
      events.push({ type: 'beatCue', pos: { x: i, z: i }, note: i });
      expected.push(...events);
      const snap = writer.snap(s, events);
      window.push(snap.tick, encoder.encode({ type: 'snap', snap, ack: i }), i === 0, now);
    }
    window.flush(now);
    while (sent[0]?.at <= now) {
      const packet = sent.shift()!.packet;
      observedGap = Math.max(observedGap, now - last);
      last = now;
      for (const f of unbatch(packet)) {
        const m = decoder.decode(f);
        peer.apply(m.snap, now, m.ack);
        ticks.push(m.snap.tick);
        actual.push(...peer.drain());
      }
      receipts.push({ at: now + 150, tick: ticks.at(-1)! });
    }
  }
  assert.equal(closes, 0);
  assert.ok(batches > 1);
  assert.ok(observedGap >= 800);
  assert.deepEqual(
    ticks,
    Array.from({ length: 121 }, (_, i) => 2 * i),
  );
  assert.deepEqual(
    actual.map((e) => [e.type, e.castId, e.simTick]),
    expected.map((e) => [e.type, e.castId, e.simTick]),
  );
  assert.equal(peer.player.hp, s.player.hp);
  block = true;
  window.push(242, Uint8Array.of(1), false, now);
  window.flush(now + SNAPSHOT_WINDOW_MS - 1);
  assert.equal(closes, 0);
  window.flush(now + SNAPSHOT_WINDOW_MS + 1);
  window.flush(now + 4000);
  assert.equal(closes, 1);
});

test('movement and attack anticipation appear before a delayed ACK; rejection, stun and resync correct only presentation', () => {
  const s = session(),
    w = s.world,
    p = s.player;
  p.brain = null;
  for (const e of w.hostiles()) w.despawn(e.id);
  const center = w.layout.rooms.find((r) => r.kind === 'boss')!.center;
  w.teleport(p, center, 0);
  p.resource = p.stats.maxResource;
  const writer = new Writer(),
    peer = new NetSession(s.options, p.id, wireLayout(w.layout));
  const snap = () => parse(stringify(writer.snap(s, [])));
  peer.apply(snap(), 1000, -1);
  const it = { ...idleIntent(), move: { x: 0, z: 1 }, use: [p.loadout.basic!] };
  const life = peer.player.hp,
    resource = peer.player.resource;
  peer.world.prediction.input(0, it, peer.player, 1000);
  const pose = peer.world.renderPosition(p.id, 1050)!;
  assert.ok(pose.z > p.pos.z + 0.01);
  assert.deepEqual(peer.player.pos, p.pos);
  assert.equal(peer.world.renderAction(p.id, 1001)?.abilityId, p.loadout.basic);
  assert.equal(peer.player.action, null);
  assert.equal(peer.player.hp, life);
  assert.equal(peer.player.resource, resource);
  for (let i = 0; i < 6; i++) s.step();
  peer.apply(snap(), 1150, 0);
  assert.equal(peer.world.renderAction(p.id, 1150), undefined);
  assert.equal(peer.drain().length, 0);
  peer.world.prediction.input(1, idleIntent(), peer.player, 1150);
  p.stunned = true;
  peer.apply(snap(), 1210, 1);
  assert.deepEqual(peer.world.renderPosition(p.id, 1240), { ...p.pos, yaw: p.yaw });
  peer.apply(parse(stringify(writer.snap(s, [], true))), 1300, -1);
  assert.equal(peer.world.renderAction(p.id, 1301), undefined);
});

test('a recovered snapshot burst drains in order over several display intervals', async () => {
  const { SnapshotPlayback } = await import('../../src/net/snapshotPlayback');
  const delivered: number[][] = [];
  const q = new SnapshotPlayback((ms) => delivered.push(ms.map((m) => m.snap.tick)));
  const s = session(),
    writer = new Writer();
  const make = () => ({ type: 'snap' as const, snap: writer.snap(s, s.step()), ack: 0 });
  q.add([make()], 0);
  assert.deepEqual(delivered, [[1]]);
  const burst = Array.from({ length: 24 }, make);
  q.add(burst, 900);
  assert.ok(delivered.at(-1)!.length < 24);
  for (let t = 917; t < 1500; t += 17) q.pump(t);
  assert.deepEqual(
    delivered.flat(),
    Array.from({ length: 25 }, (_, i) => i + 1),
  );
  assert.equal(q.pending, 0);
});
