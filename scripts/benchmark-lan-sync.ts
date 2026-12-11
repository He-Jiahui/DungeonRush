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

const server = new WebSocketServer({ host: '127.0.0.1', port: 0, perMessageDeflate: snapshotDeflate });
await once(server, 'listening');
const s = createSession(
  { role: 'dps', dungeonId: 'dg.emberfall', depth: 1, partyMode: 'party', autoplay: true, seed: 242 },
  newProfile(),
);
const writer = new Writer(),
  peers: { client: WebSocket; sender: WebSocket; replica: NetSession }[] = [];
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
    peers.push({ client, sender: sender as WebSocket, replica });
    client.on('message', (bytes) => {
      const t = performance.now();
      const msg = parse(bytes.toString()) as Extract<ServerMessage, { type: 'snap' }>;
      replica.apply(msg.snap);
      replica.drain();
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
    for (const [index, p] of peers.entries()) sendLanMessage(p.sender, { type: 'snap', snap, ack: i + index });
    encode.push(performance.now() - t);
    await Promise.all(arrivals);
    if (!i) full = (peers[0].client as any)._socket.bytesRead - initial[0];
    if (i < 600) await delay(Math.max(0, start + ((i + 2) * 1000) / 60 - performance.now()));
  }
  for (const [i, p] of peers.entries()) {
    assert.equal(p.replica.world.tick, s.world.tick);
    assert.equal(p.replica.player.hp, s.world.getEntity(p.replica.playerId)!.hp);
    wire += (p.client as any)._socket.bytesRead - initial[i];
  }
  console.log(
    JSON.stringify({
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
} finally {
  for (const p of peers) {
    p.client.terminate();
    p.sender.terminate();
  }
  server.close();
}
