import { PeerSnapshotEncoder, SnapshotDecoder } from '../src/net/compactSnapshot';
import { sendLanMessage, snapshotDeflate } from '../src/server/sendLanMessage';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { WebSocketServer, WebSocket } from 'ws';
import { createSession } from '../src/game/session';
import { newProfile } from '../src/meta/profile';
import { NetSession } from '../src/net/netSession';
import { Writer, wireLayout, parse } from '../src/net/replicate';
import type { ServerMessage } from '../src/net/protocol';
import type { SimEvent } from '../src/core/types';

const legacy = process.argv.includes('--legacy');
const compression = legacy
  ? { ...snapshotDeflate, serverNoContextTakeover: true, zlibDeflateOptions: { level: 1 } }
  : snapshotDeflate;
const server = new WebSocketServer({ host: '127.0.0.1', port: 0, perMessageDeflate: compression });
await once(server, 'listening');
const s = createSession(
  { role: 'dps', dungeonId: 'dg.emberfall', depth: 1, partyMode: 'party', autoplay: true, seed: 242 },
  newProfile(),
);
const writer = new Writer(),
  peers: { client: WebSocket; sender: WebSocket; encoder: PeerSnapshotEncoder; replica: NetSession }[] = [];
const receivedEvents = new Map<WebSocket, number>();
const build: number[] = [],
  encode: number[] = [],
  apply: number[] = [],
  intervals: number[] = [];
let wire = 0,
  frames = 0,
  events = 0,
  full = 0,
  last = 0;
const summary = (values: number[]) => {
  const v = [...values].sort((a, b) => a - b);
  return {
    avg: +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(3),
    p95: +v[Math.floor(v.length * 0.95)].toFixed(3),
  };
};
try {
  for (const m of s.world.party(true)) {
    const connection = once(server, 'connection');
    const client = new WebSocket(`ws://127.0.0.1:${(server.address() as { port: number }).port}`);
    const [sender] = await connection;
    await once(client, 'open');
    const replica = new NetSession(s.options, m.id, wireLayout(s.world.layout));
    const encoder = new PeerSnapshotEncoder(2),
      decoder = new SnapshotDecoder(2);
    peers.push({ client, sender: sender as WebSocket, replica, encoder });
    client.on('message', (bytes, binary) => {
      const t = performance.now();
      const msg = (binary ? decoder.decode(bytes as Buffer) : parse(bytes.toString())) as Extract<
        ServerMessage,
        { type: 'snap' }
      >;
      replica.apply(msg.snap);
      receivedEvents.set(client, (receivedEvents.get(client) ?? 0) + replica.drain().length);
      assert.equal(binary, !legacy);
      apply.push(performance.now() - t);
      if (m.id === s.playerId) {
        frames++;
        if (last) intervals.push(t - last);
        last = t;
      }
    });
  }
  const initial = peers.map((p) => (p.client as any)._socket.bytesRead);
  let batch: SimEvent[] = [];
  const start = performance.now();
  for (let i = 0; i <= 600; i++) {
    if (i) {
      const es = s.step();
      batch.push(...es);
      events += es.length;
    }
    if (i % 2) continue;
    const a = performance.now(),
      snap = writer.snap(s, batch);
    build.push(performance.now() - a);
    batch = [];
    const t = performance.now();
    const arrivals = peers.map((p) => once(p.client, 'message'));
    for (const [index, p] of peers.entries())
      sendLanMessage(p.sender, { type: 'snap', snap, ack: i + index }, legacy ? undefined : p.encoder);
    encode.push(performance.now() - t);
    await Promise.all(arrivals);
    if (!i) full = (peers[0].client as any)._socket.bytesRead - initial[0];
    if (i < 600) await delay(Math.max(0, start + ((i + 2) * 1000) / 60 - performance.now()));
  }
  for (const [i, p] of peers.entries()) {
    assert.equal(receivedEvents.get(p.client), events);
    assert.equal(p.replica.world.tick, s.world.tick);
    assert.equal(p.replica.player.hp, s.world.getEntity(p.replica.playerId)!.hp);
    wire += (p.client as any)._socket.bytesRead - initial[i];
  }
  console.log(
    JSON.stringify({
      format: legacy ? 'legacy-json' : 'compact-v2',
      peers: peers.length,
      frames,
      events,
      ticks: s.world.tick,
      entities: s.world.entities.length,
      initialWireBytes: full,
      wireBytesPerPeer: Math.round(wire / peers.length),
      deltaKiBPerSec: +((wire / peers.length - full) / 1024 / 10).toFixed(1),
      buildMs: summary(build),
      encodeFiveMs: summary(encode),
      parseApplyMs: summary(apply),
      arrivalGapMs: summary(intervals),
    }),
  );
  assert.equal(frames, 301);
  if (!legacy && process.argv.includes('--budget'))
    assert.ok((wire / peers.length - full) / 10240 <= 5.23, '5.23 KiB/s snapshot budget exceeded');
} finally {
  for (const p of peers) {
    p.client.terminate();
    p.sender.terminate();
  }
  server.close();
}
