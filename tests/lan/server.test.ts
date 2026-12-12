import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { startHost } from '../../src/server/transport';
import { Room } from '../../src/server/lobby';
import { privateAddress } from '../../src/server/addresses';
import { parseCli } from '../../src/server/cli';
import { replay, RunHost } from '../../src/server/runHost';
import { catalogHash, contentHash } from '../../src/net/contentHash';
import {seatBuild, summaryFromProfile } from '../../src/meta/summary';
import { newProfile } from '../../src/meta/profile';
import { SEAT_DEFAULTS } from '../../src/core/party';
import { PARTY_SEATS, type PartySeat } from '../../src/core/types';
import { PROTOCOL, type ClientMessage, type ServerMessage } from '../../src/net/protocol';
import {NetSession} from '../../src/net/netSession';
import {parse} from '../../src/net/replicate';
const opts = () => parseCli(['--port', '0', '--host', '127.0.0.1', '--code', 'K7QP2M', '--dev']);
const hello = (name: string, token?: string) => ({
  type: 'hello' as const,
  protocol: PROTOCOL,
  catalogHash: catalogHash(),
  contentHash: contentHash(),
  name,
  token,
  code: 'K7QP2M',
});
const seat = (role: PartySeat, sealDepth = 1) => ({
  type: 'sit' as const,
  seat: role,
  classKey: SEAT_DEFAULTS[role],
  ...seatBuild(newProfile(),SEAT_DEFAULTS[role]),
  summary: { ...summaryFromProfile(newProfile(), SEAT_DEFAULTS[role]), sealDepth },
});
test('default IPv4 wildcard binding, explicit private interfaces and public address validation', () => {
  for (const ip of ['::1', '127.0.0.1', '10.1.2.3', '::ffff:192.168.1.2', 'fd00::1', 'fe80::1'])
    assert.ok(privateAddress(ip), ip);
  for (const ip of ['0.0.0.0', '8.8.8.8', '172.32.0.1', '::', '2001:db8::1']) assert.equal(privateAddress(ip), false);
  assert.deepEqual(parseCli([]).hosts, ['0.0.0.0']);
  assert.deepEqual(parseCli(['--host', '0.0.0.0']).hosts, ['0.0.0.0']);
  assert.deepEqual(parseCli(['--host', '127.0.0.1']).hosts, ['127.0.0.1']);
  assert.throws(() => parseCli(['--host', '8.8.8.8']));
  assert.throws(() => parseCli(['--port', '80']));
});
function harness() {
  let now = 0;
  const room = new Room(opts(), () => now);
  const join = (name: string, token?: string) => {
    const messages: ServerMessage[] = [];
    const c = room.join(hello(name, token), (m) => {
      messages.push(m);
    });
    assert.ok(typeof c === 'number');
    return { id: c, messages, send: (m: ClientMessage) => room.act(c, m) };
  };
  return {
    room,
    join,
    advance: (ms: number) => {
      now += ms;
      room.poll();
    },
  };
}
test('with current hashes, the lobby requires the current wire protocol', () => {
  const { room } = harness();
  const current = hello('One');
  const messages: ServerMessage[] = [];
  const receive = (m: ServerMessage) => messages.push(m);
  assert.equal(room.join({ ...current, protocol: PROTOCOL - 1 }, receive), 'version');
  assert.equal(room.state().people.length, 0);
  const id = room.join(current, receive);
  assert.equal(typeof id, 'number');
  assert.ok(messages.some(m => m.type === 'welcome' && m.id === id && m.protocol === PROTOCOL));
});
test('a loading browser has a bounded snapshot queue and resumes from current full state', () => {
  const {room,advance} = harness();
  const messages: ServerMessage[] = [];
  const id = room.join({...hello('Loading tank'),snapshotReceipts:true}, m=>messages.push(m));
  assert.ok(typeof id==='number');
  room.act(id,seat('tank'));
  room.act(id,{type:'ready',ready:true});
  room.act(id,{type:'start'});
  advance(3100);
  const snapshots = () => messages.filter((m): m is Extract<ServerMessage,{type:'snap'}> => m.type==='snap');
  for(let i=0;i<60;i++) room.tick();
  assert.equal(snapshots().length,4);
  const last = snapshots().at(-1)!.snap;
  room.act(id,{type:'seenSnapshot',tick:last.tick+100});
  room.tick();room.tick();
  assert.equal(snapshots().length,4);
  room.act(id,{type:'seenSnapshot',tick:last.tick});
  room.tick();room.tick();
  assert.equal(snapshots().length,5);
  assert.equal(snapshots().at(-1)!.snap.full,true);
  assert.equal(snapshots().at(-1)!.snap.tick,room.run!.session.world.tick);
  room.act(id,{type:'abandon'});
  room.tick();
  const result=messages.find((m):m is Extract<ServerMessage,{type:'complete'}>=>m.type==='complete')!;
  assert.ok(result);
  advance(31000);
  assert.equal(room.state().phase,'results');
  room.act(id,{type:'receivedResult',runId:'a different run'});
  advance(1000);
  assert.equal(room.state().phase,'results');
  room.act(id,{type:'receivedResult',runId:result.runId});
  advance(1);
  assert.equal(room.state().phase,'lobby');
});
test('lowest Seal, contested seat, drop-in grace, abandon and replay', () => {
  const { room, join, advance } = harness();
  const a = join('One'),
    b = join('Two');
  a.send(seat('tank', 4));
  b.send(seat('tank'));
  assert.equal(room.state().people.find((p) => p.id === b.id)?.seat, null);
  b.send(seat('dps', 2));
  a.send({ type: 'settings', depth: 4, dungeonId: 'dg.reliquary' });
  assert.equal(room.state().depth, 2);
  for (const c of [a, b]) c.send({ type: 'ready', ready: true });
  a.send({ type: 'start' });
  advance(3001);
  assert.ok(room.run);
  const id = room.run.entity('healer').id;
  const c = join('Three');
  c.send(seat('healer'));
  assert.equal(room.run.entity('healer').kind, 'companion');
  c.send(seat('healer', 2));
  assert.equal(room.run.entity('healer').id, id);
  assert.equal(room.run.entity('healer').kind, 'player');
  const fourth = join('Four');
  fourth.send(seat('healer', 5));
  assert.equal(room.state().people.find((p) => p.id === fourth.id)?.seat, null);
  const token = c.messages.find((m) => m.type === 'welcome')!.token;
  room.disconnect(c.id);
  advance(3001);
  assert.ok(room.run.entity('healer').brain);
  fourth.send(seat('healer', 5));
  assert.equal(room.run.entity('healer').kind, 'companion');
  const back = join('Three', token);
  assert.equal(room.run.entity('healer').brain, null);
  assert.ok(back.messages.some((m) => m.type === 'snap' && m.snap.full));
  back.send({ type: 'leave' });
  back.send(seat('healer', 2));
  assert.equal(room.run.entity('healer').kind, 'companion');
  fourth.send(seat('healer', 2));
  assert.equal(room.run.entity('healer').name, 'Four');
  a.send({ type: 'abandon' });
  room.tick();
  assert.ok(fourth.messages.some((m) => m.type === 'complete' && m.result.failReason === 'abandoned'));
  assert.ok(!back.messages.some((m) => m.type === 'complete'));
});
test('Outpost reconnect restores the same five seats and a usable replica on the first full snapshot', async t=>{
  const host=await startHost(opts(),new Map(),{manual:true});
  t.after(()=>host.close());
  const origin=`http://127.0.0.1:${host.port}`;
  async function connect(role:PartySeat,token?:string){
    const ws=new WebSocket(origin.replace('http','ws')+'/ws',{headers:{Origin:origin}} as never);
    const messages:ServerMessage[]=[];
    ws.addEventListener('message',e=>messages.push(parse(e.data) as ServerMessage));
    await once(ws,'open');
    const send=(m:ClientMessage)=>ws.send(JSON.stringify(m));
    send(hello(role,token));
    if(!token)send(seat(role));
    return {ws,send,messages};
  }
  async function until(predicate:()=>boolean){
    const end=Date.now()+10000;
    while(!predicate() && Date.now()<end)await new Promise(r=>setTimeout(r,10));
    assert.ok(predicate(),'timed out waiting for the LAN state');
  }
  const clients: Awaited<ReturnType<typeof connect>>[]=[];
  for(const role of PARTY_SEATS)clients.push(await connect(role));
  await until(()=>host.room.state().people.filter(p=>p.seat).length===5);
  clients[0].send({type:'settings',depth:1,dungeonId:'gw.outpost'});
  await until(()=>host.room.state().dungeonId==='gw.outpost');
  for(const peer of clients)peer.send({type:'ready',ready:true});
  await until(()=>host.room.state().people.every(p=>p.ready));
  clients[0].send({type:'start'});
  await until(()=>host.room.state().phase==='starting');
  await new Promise(r=>setTimeout(r,3050));
  host.room.poll();
  await until(()=>clients.every(p=>p.messages.some(m=>m.type==='snap'&&m.snap.full)));
  const index=PARTY_SEATS.indexOf('healer'), healer=clients[index];
  const start=healer.messages.find(m=>m.type==='runStart')!;
  const welcome=healer.messages.find(m=>m.type==='welcome')!;
  const closed=once(healer.ws,'close');healer.ws.close();await closed;
  await until(()=>host.room.state().people.some(p=>p.seat==='healer'&&!p.online));
  const back=await connect('healer',welcome.token);
  await until(()=>back.messages.some(m=>m.type==='snap'&&m.snap.full));
  const resumed=back.messages.find(m=>m.type==='runStart')!;
  assert.equal(resumed.options.dungeonId,'gw.outpost');
  assert.equal(resumed.runId,start.runId);
  assert.equal(resumed.playerId,start.playerId);
  assert.equal(resumed.seat,'healer');
  assert.deepEqual(resumed.seats,start.seats);
  assert.deepEqual(resumed.options.loadout,start.options.loadout);
  const replica=new NetSession(resumed.options,resumed.playerId,resumed.layout);
  const snapshot=back.messages.find(m=>m.type==='snap'&&m.snap.full);
  assert.ok(snapshot?.type==='snap');replica.apply(snapshot.snap);
  assert.equal(replica.player.kind,'player');
  assert.equal(replica.player.classKey,SEAT_DEFAULTS.healer);
  for(const id of Object.values(start.seats))assert.equal(replica.world.getEntity(id)?.kind,'player');
});
test('five real loopback sockets finish an assisted dungeon; replay matches the result', async (t) => {
  const host = await startHost(opts(), new Map(), { manual: true, record: true });
  t.after(() => host.close());
  const origin = `http://127.0.0.1:${host.port}`;
  const clients: { socket: WebSocket; messages: ServerMessage[]; send: (m: ClientMessage) => void }[] = [];
  for (const role of PARTY_SEATS) {
    const socket = new WebSocket(origin.replace('http', 'ws') + '/ws', { headers: { Origin: origin } } as never);
    const messages: ServerMessage[] = [];
    socket.addEventListener('message', (e) => {
      const m = JSON.parse(e.data);
      if (m.type !== 'snap') messages.push(m);
    });
    await once(socket, 'open');
    const send = (m: ClientMessage) => socket.send(JSON.stringify(m));
    send(hello(role));
    send(seat(role));
    clients.push({ socket, messages, send });
  }
  const until = async (f: () => boolean) => {
    for (let i = 0; i < 400 && !f(); i++) await new Promise((r) => setTimeout(r, 10));
    assert.ok(f());
  };
  await until(() => host.room.state().people.filter((p) => p.seat).length === 5);
  for (const c of clients) c.send({ type: 'ready', ready: true });
  await until(() => host.room.state().people.every((p) => p.ready));
  clients[0].send({ type: 'bots' });
  clients[0].send({ type: 'start' });
  await until(() => host.room.state().phase === 'starting');
  await new Promise((r) => setTimeout(r, 3010));
  host.room.poll();
  const run = host.room.run!;
  // No wall-clock wait for six minutes of simulation: the same host tick is driven manually.
  for (let i = 0; i < 60000 && host.room.state().phase === 'running'; i++) {
    host.room.tick();
    if (i % 120 === 0) await new Promise((r) => setImmediate(r));
  }
  await until(() => clients.every((c) => c.messages.some((m) => m.type === 'complete')));
  for (const c of clients) {
    const m = c.messages.find((m) => m.type === 'complete')!;
    assert.ok(m.assisted && m.result.success);
  }
  assert.deepEqual(replay(run.record!), run.session.run.result);
  await host.close();
  await until(() => clients.every((c) => c.messages.some((m) => m.type === 'serverClosing')));
});
test('authenticated HTTP and WebSocket admission, static allowlist and rate limit', async (t) => {
  const h = await startHost(opts(), new Map());
  t.after(() => h.close());
  const base = `http://127.0.0.1:${h.port}`,
    url = base.replace('http', 'ws') + '/ws';
  assert.equal((await fetch(base + '/api/lan')).status, 200);
  assert.equal((await fetch(base + '/missing')).status, 404);
  assert.equal((await fetch(base + '/api/lan', { method: 'POST' })).status, 405);
  const { request } = await import('node:http');
  const wrongHost = await new Promise<number>((r) =>
    request(base + '/api/lan', { headers: { Host: 'unlisted.test' } }, (res) => {
      res.resume();
      r(res.statusCode!);
    }).end(),
  );
  assert.equal(wrongHost, 403);
  const bad = new WebSocket(url, { headers: { Origin: 'http://unlisted.test' } } as never);
  await once(bad, 'error');
  async function refused(m: ClientMessage | string) {
    const s = new WebSocket(url, { headers: { Origin: base } } as never);
    let code = '';
    s.onmessage = (e) => {
      code = JSON.parse(e.data).code;
    };
    await once(s, 'open');
    const closed = once(s, 'close');
    s.send(typeof m === 'string' ? m : JSON.stringify(m));
    const [ev] = await closed;
    return { code, status: ev.code };
  }
  assert.equal((await refused(' '.repeat(65537))).status, 1008);
  for (const protocol of [4,5]) assert.equal((await refused({ ...hello('A'), protocol })).code, 'version');
  assert.equal((await refused({ ...hello('A'), contentHash: 'old' })).code, 'version');
  for (let i = 0; i < 2; i++) assert.equal((await refused({ ...hello('A'), code: 'WRONG' })).code, 'code');
  assert.equal((await refused(hello('A'))).code, 'rate');
});
test('expired run reservations become available and old tokens cannot evict the new holder', () => {
  const { room, join, advance } = harness();
  const a = join('One');
  a.send(seat('tank'));
  a.send({ type: 'ready', ready: true });
  a.send({ type: 'start' });
  advance(3000);
  const b = join('Two');
  b.send(seat('healer'));
  const token = b.messages.find((m) => m.type === 'welcome')!.token;
  room.disconnect(b.id);
  advance(90001);
  const c = join('Three');
  c.send(seat('healer'));
  const late = join('Two', token);
  late.send(seat('healer'));
  assert.equal(room.run!.entity('healer').name, 'Three');
  assert.notEqual(b.id, late.id);
});
test('a full seated party can start a second run while a fourth client waits', () => {
  const { room, join, advance } = harness();
  const party = [join('A'), join('B'), join('C')];
  (['tank', 'dps', 'healer'] as const).forEach((role, i) => party[i].send(seat(role)));
  const start = () => {
    party.forEach((p) => p.send({ type: 'ready', ready: true }));
    party[0].send({ type: 'start' });
    advance(3001);
    assert.equal(room.state().phase, 'running');
  };
  start();
  const wait = join('D');
  wait.send(seat('dps'));
  party[0].send({ type: 'abandon' });
  room.tick();
  party.forEach((p) => p.send({ type: 'ack' }));
  assert.equal(room.state().phase, 'lobby');
  start();
  assert.equal(room.state().people.find((p) => p.id === wait.id)?.seat, null);
});
test('default port falls back without changing explicit port semantics', async (t) => {
  const a = await startHost(opts(), new Map());
  t.after(() => a.close());
  const config = { ...opts(), port: a.port };
  await assert.rejects(startHost(config, new Map()), /EADDRINUSE/);
  const b = await startHost({ ...config, explicit: false }, new Map());
  t.after(() => b.close());
  assert.ok(b.port > a.port && b.port <= a.port + 9);
});
test('slow consumers resume from a full baseline while peers keep receiving deltas', () => {
  const { room, join, advance } = harness();
  const a = join('Host');
  a.send(seat('tank'));
  a.send({ type: 'ready', ready: true });
  a.send({ type: 'start' });
  advance(3001);
  let slow = false;
  const packets: ServerMessage[] = [];
  const id = room.join(
    hello('Late'),
    (m) => packets.push(m),
    () => slow,
  );
  assert.equal(typeof id, 'number');
  room.act(id as number, seat('dps'));
  room.tick();
  room.tick();
  slow = true;
  packets.length = 0;
  for (let i = 0; i < 12; i++) room.tick();
  assert.equal(packets.filter((m) => m.type === 'snap').length, 0);
  assert.ok(a.messages.some((m) => m.type === 'snap' && !m.snap.full));
  slow = false;
  room.tick();
  room.tick();
  assert.ok(packets.some((m) => m.type === 'snap' && m.snap.full));
});
test('real socket enforces the configured per-client message burst', async (t) => {
  const h = await startHost(opts(), new Map());
  t.after(() => h.close());
  const origin = `http://127.0.0.1:${h.port}`;
  const s = new WebSocket(origin.replace('http', 'ws') + '/ws', { headers: { Origin: origin } } as never);
  await once(s, 'open');
  s.send(JSON.stringify(hello('Limit test')));
  await once(s, 'message');
  const closed = once(s, 'close');
  for (let i = 0; i < 300; i++) s.send('{"type":"ack"}');
  assert.equal((await closed)[0].code, 1008);
});
test('swaps require consent; unready cancels countdown; personal practice does not assist peers', () => {
  const { room, join, advance } = harness();
  const a = join('A'),
    b = join('B');
  a.send(seat('tank'));
  b.send(seat('dps'));
  a.send({ ...seat('dps'), type: 'swap' });
  assert.equal(room.swapRole(b.id), 'tank');
  b.send({ type: 'answer', accept: true, classKey: 'tank',...seatBuild(newProfile(),'tank') });
  assert.equal(room.state().people.find((p) => p.id === a.id)?.seat, 'dps');
  for (const x of [a, b]) x.send({ type: 'ready', ready: true });
  a.send({ type: 'start' });
  b.send({ type: 'ready', ready: false });
  advance(3100);
  assert.equal(room.state().phase, 'lobby');
  b.send({ type: 'ready', ready: true });
  a.send({ type: 'start' });
  advance(3100);
  b.send({ type: 'autoplay' });
  assert.equal(room.run!.entity('tank').brain, null);
  a.send({ type: 'abandon' });
  room.tick();
  assert.equal(a.messages.find((m) => m.type === 'complete')!.assisted, false);
  assert.equal(b.messages.find((m) => m.type === 'complete')!.assisted, true);
});
test('recording is published before any terminal snapshot or completion message', () => {
  let time = 0,
    published = false,
    reports = 0;
  const room = new Room(
    opts(),
    () => time,
    true,
    (r) => {
      assert.ok(r.result);
      published = true;
    },
  );
  const id = room.join(hello('Recorder'), (m) => {
    if (m.type === 'complete' || (m.type === 'snap' && m.snap.run.result)) {
      assert.ok(published, 'a visible result promises replay is ready');
      reports++;
    }
  }) as number;
  room.act(id, seat('tank'));
  room.act(id, { type: 'ready', ready: true });
  room.act(id, { type: 'start' });
  time = 3001;
  room.poll();
  room.act(id, { type: 'abandon' });
  room.tick();
  assert.equal(reports, 2);
});
test('eight slot admission, duplicate names, AI edits, idle move and waiting Start', () => {
  const { room, join, advance } = harness(),
    clients = Array.from({ length: 8 }, () => join('Alex'));
  const [a, b] = clients;
  assert.equal(room.state().people[1].name, 'Alex 2');
  assert.equal(
    room.join(hello('Full'), () => {}),
    'full',
  );
  a.send(seat('tank'));
  b.send(seat('dps3'));
  a.send({ type: 'aiPicks', prefill: true,specs:{}, picks: { dps: 'mage' } });
  b.send({ type: 'aiClass',spec:0, seat: 'dps', classKey: 'rogue' });
  assert.equal(room.state().aiPicks.dps, 'mage');
  a.send({ type: 'aiClass',spec:0, seat: 'dps', classKey: 'rogue' });
  assert.equal(room.state().fielded.dps.classKey, 'rogue');
  advance(119999);
  a.send({ type: 'moveWaiting', id: b.id });
  assert.equal(room.state().people[1].seat, 'dps3');
  advance(1);
  a.send({ type: 'moveWaiting', id: b.id });
  assert.equal(room.state().counts.waiting, 7);
  a.send({ type: 'ready', ready: true });
  a.send({ type: 'start' });
  advance(3000);
  assert.equal(room.state().phase, 'running');
  const token = a.messages.find((m) => m.type === 'welcome')!.token;
  room.disconnect(a.id);
  assert.equal(
    room.join(hello('Full'), () => {}),
    'full',
  );
  const back = join('Alex', token);
  assert.equal(back.id, a.id);
  assert.equal(room.state().counts.seated, 1);
});
test('reserved result survives ack and normal results timeout until original grace expires', () => {
  const { room, join, advance } = harness();
  const a = join('A'),
    b = join('B');
  a.send(seat('tank'));
  b.send(seat('dps3'));
  for (const c of [a, b]) c.send({ type: 'ready', ready: true });
  a.send({ type: 'start' });
  advance(3000);
  const token = b.messages.find((m) => m.type === 'welcome')!.token;
  room.disconnect(b.id);
  advance(3000);
  a.send({ type: 'abandon' });
  room.tick();
  a.send({ type: 'ack' });
  advance(50000);
  const back = join('B', token);
  const paid = back.messages.find((m) => m.type === 'complete');
  assert.equal(paid?.seat, 'dps3');
  assert.equal(paid?.classKey, 'rogue');
});
test('all AI finishes a run after the only human leaves; same typed name cannot rejoin', () => {
  const { room, join, advance } = harness();
  const a = join('Alex');
  a.send(seat('tank'));
  a.send({ type: 'ready', ready: true });
  a.send({ type: 'start' });
  advance(3000);
  a.send({ type: 'leave' });
  const other = join('alex');
  other.send(seat('tank'));
  assert.ok(other.messages.some((m) => m.type === 'error' && m.code === 'leftThisRun'));
  advance(31000);
  assert.equal(room.state().phase, 'running');
  for (let i = 0; i < 65000 && !room.run!.session.run.result; i++) room.tick();
  const finished=room.run!.session.run;
  assert.ok(finished.result?.success,JSON.stringify({room:finished.rooms[finished.roomIndex],objective:finished.objective,beat:finished.beat?.id,deaths:finished.deaths,elapsed:finished.elapsed}));
  assert.ok(!a.messages.some((m) => m.type === 'complete'));
});
test('refreshing an unready build preserves the host waiting deadline', () => {
  const { room, join, advance } = harness();
  const a = join('A'),
    b = join('B');
  a.send(seat('tank'));
  b.send(seat('dps'));
  advance(119000);
  b.send({ ...seat('dps'), summary: { ...seat('dps').summary, xp: 18 } });
  advance(1000);
  a.send({ type: 'moveWaiting', id: b.id });
  assert.equal(room.state().people[1].waiting, true);
});

test('pooled bags use peer identity, exclude waiting players and freeze at Start', () => {
  const {room,join,advance}=harness(), a=join('First'), b=join('Second');
  const item={...newProfile().roles.mage.gear.weapon!,uid:'same',ilvl:50};
  a.send({...seat('tank'),bag:[item]}); b.send({...seat('healer'),bag:[{...item,ilvl:51}]});
  const lenders=()=>Object.values(room.state().aiGear??{}).flatMap(g=>g.pieces.filter(p=>p.source==='bag').map(p=>p.owner));
  assert.deepEqual(lenders(),['Second','First']);
  b.send({type:'stand'}); assert.deepEqual(lenders(),['First']);
  b.send({...seat('healer'),bag:[item]}); assert.deepEqual(lenders(),['First','Second']);
  const preview=structuredClone(room.state().aiGear);
  for(const peer of [a,b]) peer.send({type:'ready',ready:true});
  a.send({type:'start'}); advance(3001); assert.ok(room.run);
  assert.deepEqual(room.state().aiGear,preview); b.send({type:'leave'});
  assert.deepEqual(room.state().aiGear,preview);
});

test('accepting a swap replaces both builds and both bags before the gear plan freezes', () => {
  const {room,join,advance}=harness(), a=join('First'), b=join('Second');
  a.send(seat('healer')); b.send(seat('tank'));
  const profile=newProfile(), weapon=profile.roles.mage.gear.weapon!;
  const tank=seatBuild(profile,'tank'), healer=seatBuild(profile,'paladin',2);
  const skills=[...healer.loadout.slice(0,3),'pal.ba.knellwave'];
  a.send({type:'swap',seat:'tank',classKey:'tank',...tank,bag:[{...weapon,uid:'first',ilvl:40}]});
  b.send({type:'answer',accept:true,classKey:'paladin',...healer,loadout:skills,bag:[{...weapon,uid:'second',ilvl:39}]});
  const pieces=Object.values(room.state().aiGear!).flatMap(g=>g.pieces.filter(p=>p.source==='bag'));
  assert.deepEqual(pieces.map(p=>[p.owner,p.ilvl]),[['First',40],['Second',39]]);
  for(const peer of [a,b]) peer.send({type:'ready',ready:true});
  a.send({type:'start'}); advance(3001);
  const entity=room.run!.entity('healer');
  assert.equal(entity.specId,'paladin.sanctum');
  assert.deepEqual([entity.loadout.a1,entity.loadout.a2,entity.loadout.a3,entity.loadout.a4],skills);
});

test('combined interaction rules reject earlier hosts and recorded inputs',async()=>{
  const {RULES_REVISION,rulesFingerprint}=await import('../../src/net/contentHash');
  const room=new Room(opts(),()=>0);assert.equal(RULES_REVISION,16);
  assert.equal(room.join({...hello('Earlier rules'),contentHash:rulesFingerprint(2)},()=>{}),'version');
  assert.equal(room.join({...hello('Earlier rules 6'),contentHash:rulesFingerprint(6)},()=>{}),'version');
  assert.equal(room.join({...hello('Earlier rules 5'),contentHash:rulesFingerprint(5)},()=>{}),'version');
  assert.equal(room.join({...hello('Earlier rules 4'),contentHash:rulesFingerprint(4)},()=>{}),'version');
  assert.equal(room.join({...hello('Earlier rules 7'),contentHash:rulesFingerprint(7)},()=>{}),'version');
  assert.equal(room.join({...hello('Earlier rules 8'),contentHash:rulesFingerprint(8)},()=>{}),'version');
  const record = new RunHost({ dungeonId: 'dg.steppe', depth: 1, seed: 264, role: 'tank', partyMode: 'party' }, [
    { seat: 'tank', classKey: 'tank', summary: summaryFromProfile(newProfile(), 'tank') },
  ], true).record!;
  for (const previous of [9, 10, 11, 12, 13, 14, 15]) {
    const hash = rulesFingerprint(previous);
    assert.equal(room.join({ ...hello('Earlier interactions'), contentHash: hash }, () => {}), 'version');
    assert.throws(() => replay({ ...record, hash }), /Recording version mismatch/);
  }
  assert.equal(typeof room.join(hello('Current rules'),()=>{}),'number');
});

test('opening frame is shared and delayed receipts settle into deltas without repeated full frames', () => {
  const {room,advance}=harness();
  const join=(name:string)=>{
    const frames:Extract<ServerMessage,{type:'snap'}>[]=[];
    const id=room.join({...hello(name),snapshotReceipts:true},m=>{if(m.type==='snap')frames.push(m);});
    assert.equal(typeof id,'number');
    return {id:id as number,frames};
  };
  const fast=join('Fast'),slow=join('Delayed');
  room.act(fast.id,seat('tank'));
  room.act(slow.id,seat('healer'));
  for(const p of [fast,slow])room.act(p.id,{type:'ready',ready:true});
  room.act(fast.id,{type:'start'});advance(3100);
  assert.equal(fast.frames[0].snap,slow.frames[0].snap);
  let nextSlow=0;
  for(let i=0;i<180;i++){
    const lastFast=fast.frames.at(-1)!;room.act(fast.id,{type:'seenSnapshot',tick:lastFast.snap.tick});
    while(nextSlow<slow.frames.length&&slow.frames[nextSlow].snap.tick<=i-12){room.act(slow.id,{type:'seenSnapshot',tick:slow.frames[nextSlow++].snap.tick});}
    room.tick();
  }
  assert.equal(fast.frames.filter(f=>f.snap.full).length,1);
  assert.equal(slow.frames.filter(f=>f.snap.full).length,2);
  assert.equal(slow.frames.filter(f=>f.snap.tick>=50).length,fast.frames.filter(f=>f.snap.tick>=50).length);
});
