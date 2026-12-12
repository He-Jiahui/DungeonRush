import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { WebSocket } from 'ws';
import { newProfile } from '../../src/meta/profile';
import { seatBuild, summaryFromProfile } from '../../src/meta/summary';
import { catalogHash, contentHash } from '../../src/net/contentHash';
import { PROTOCOL, type ClientMessage, type ServerMessage } from '../../src/net/protocol';
import type { PublicRoom } from '../../src/net/rooms';
import { parseCli } from '../../src/server/cli';
import { Room } from '../../src/server/lobby';
import { RoomDirectory } from '../../src/server/rooms';
import { startHost } from '../../src/server/transport';

const config = () => parseCli(['--port', '0', '--host', '127.0.0.1']);
const hello = (code: string, name: string, token?: string) => ({
  type: 'hello' as const, protocol: PROTOCOL, contentHash: contentHash(), catalogHash: catalogHash(), code, name, token,
});
const tank = () => ({
  type: 'sit' as const, seat: 'tank' as const, classKey: 'tank' as const,
  ...seatBuild(newProfile(), 'tank'), summary: summaryFromProfile(newProfile(), 'tank'),
});

test('empty rooms expire, but disconnected seats keep their reservation', () => {
  let now = 0;
  const rooms = new RoomDirectory(code => new Room({ ...config(), code }, () => now), () => now);
  const step = (ms: number) => { now += ms; rooms.advance(room => room.poll()); };
  const empty = rooms.create('private')!, code = rooms.create('public')!;
  assert.deepEqual(rooms.list(), []);
  const room = rooms.find(code)!;
  const id = room.join(hello(code, 'Arin'), () => {});
  assert.equal(typeof id, 'number');
  room.act(Number(id), tank());
  step(31_000);
  assert.equal(rooms.find(empty), undefined);
  assert.equal(rooms.list()[0].leader, 'Arin');
  room.disconnect(Number(id));
  step(14_999);
  assert.equal(rooms.find(code), room);
  assert.deepEqual(rooms.list(), []);
  step(1);
  step(30_001);
  assert.equal(rooms.find(code), undefined);
});

test('public and private parties run independently on one port', async t => {
  const host = await startHost(config(), new Map(), { multiRoom: true });
  t.after(() => host.close());
  const origin = 'http://127.0.0.1:' + host.port;
  const list = async (): Promise<PublicRoom[]> => (await fetch(origin + '/api/rooms')).json();
  async function create(visibility: string) {
    const res = await fetch(origin + '/api/rooms/' + visibility, { method: 'POST', headers: { Origin: origin } });
    assert.equal(res.status, 201);
    const code: string = (await res.json()).code;
    assert.match(code, /^[A-Z0-9]{6}$/);
    return code;
  }
  assert.equal((await fetch(origin + '/api/rooms/public', { method: 'POST' })).status, 403);
  const pub = await create('public'), secret = await create('private');
  assert.notEqual(pub, secret);
  async function connect(code: string, name: string, token?: string) {
    const socket = new WebSocket(origin.replace('http:', 'ws:') + '/ws', { origin });
    const messages: ServerMessage[] = [];
    socket.on('message', raw => messages.push(JSON.parse(raw.toString())));
    const send = (msg: ClientMessage) => socket.send(JSON.stringify(msg));
    await once(socket, 'open');
    send(hello(code, name, token));
    async function wait<K extends ServerMessage['type']>(type: K) {
      const end = Date.now() + 15_000;
      while (Date.now() < end) {
        const msg = messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type);
        if (msg) return msg;
        await delay(10);
      }
      throw Error('Timed out waiting for ' + type + ' from ' + name);
    }
    return { messages, wait, send, socket };
  }
  const wrong = await connect('000000', 'Unknown');
  assert.equal((await wrong.wait('error')).code, 'code');
  const a = await connect(pub, 'Sun'), b = await connect(secret, 'Moon');
  for (const peer of [a, b]) {
    await peer.wait('welcome');
    peer.send(tank());
    peer.send({ type: 'ready', ready: true });
    peer.send({ type: 'start' });
  }
  const [first, second] = await Promise.all([a.wait('runStart'), b.wait('runStart')]);
  assert.notEqual(first.runId, second.runId);
  assert.equal(first.seat, 'tank');
  assert.equal(second.seat, 'tank');
  await Promise.all([a.wait('snap'), b.wait('snap')]);
  const rooms = await list();
  assert.deepEqual(rooms.map(r => [r.code, r.leader, r.phase]), [[pub, 'Sun', 'running']]);
  assert.ok(!JSON.stringify(rooms).includes(secret));
  const token = (await b.wait('welcome')).token;
  b.socket.close();
  await once(b.socket, 'close');
  const back = await connect(secret, 'Moon', token);
  assert.equal((await back.wait('runStart')).runId, second.runId);
  a.send({ type: 'abandon' });
  await a.wait('complete');
  assert.ok(!back.messages.some(m => m.type === 'complete'));
  for (const peer of [a, back]) peer.socket.close();
});
