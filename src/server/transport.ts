import {encodeControl,decodeControl,CONTROL} from '../net/wireMessages';
import {SnapshotWindow} from '../net/snapshotWindow';
import {PeerSnapshotEncoder} from '../net/compactSnapshot';
import {sendLanMessage,snapshotDeflate} from './sendLanMessage';
import { createServer, type RequestListener, type Server } from 'node:http';
import { createServer as createSecureServer } from 'node:https';
import { WebSocketServer, WebSocket } from 'ws';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { authority, joinHosts, privateAddress } from './addresses';
import { Room } from './lobby';
import { MAX_ROOMS, RoomDirectory } from './rooms';
import { readMessage } from '../net/validate';
import { catalogHash, contentHash } from '../net/contentHash';
import { PROTOCOL, type ServerMessage } from '../net/protocol';
import { stringify } from '../net/replicate';
import type { Config } from './cli';
import type { Assets } from './http';
// Allow a full 40-item bag and keep a hard 64 KiB read limit. Advertise it as the same LAN policy
// violation as a burst limit; ws still owns frame handling and fragmentation.
class PolicySocket extends WebSocket {
  override close(code?: number, reason?: string | Buffer) {
    super.close(code === 1009 ? 1008 : code, reason);
  }
}
export async function startHost(
  c: Config,
  assets: Assets,
  options: { now?: () => number; manual?: boolean; record?: boolean; buildId?: string;
    multiRoom?: boolean; serveStatic?: RequestListener;
    tls?: {cert: Buffer; key: Buffer}; localIndex?: string;
    onPeerConnected?: (id:number, socket:WebSocket) => void } = {},
) {
  const buildId = options.buildId ?? 'development';
  if (c.recordDir) mkdirSync(c.recordDir, { recursive: true });
  const makeRoom = (code: string) => new Room(
    { ...c, code },
    options.now ?? (() => performance.now()),
    !!c.recordDir || !!options.record,
    (r) => {
      if (!c.recordDir) return;
      const final = join(c.recordDir, randomUUID() + '.json');
      const pending = final + '.part';
      try {
        writeFileSync(pending, stringify(r), { flag: 'wx' });
        renameSync(pending, final);
      } finally {
        rmSync(pending, { force: true });
      }
    },
    buildId,
  );
  const room = makeRoom(c.code);
  const directory = options.multiRoom ? new RoomDirectory(makeRoom, options.now) : null;
  // Reserve HTTP capacity in addition to the eight sockets allowed in each room.
  const connectionLimit = 32 + (directory ? MAX_ROOMS * 8 : 0);
  const ws = new WebSocketServer({
    WebSocket: PolicySocket,
    noServer: true,
    maxPayload: 64 * 1024,
    perMessageDeflate: snapshotDeflate,
  });
  const tcp = new Set<import('node:net').Socket>();
  const sockets = new Set<WebSocket>();
  const binaryPeers = new WeakSet<WebSocket>();
  const beat = new Map<WebSocket, PeerHeartbeat>();
  const failures = new Map<string, { count: number; until: number }>();
  let allowed = new Set<string>();
  let servers: (Server | import('node:https').Server)[] = [];
  const scheme = options.tls ? 'https://' : 'http://';
  let port = c.port;
  const compatible = { seats: 5, catalogHash: catalogHash(), protocol: PROTOCOL, contentHash: contentHash(), buildId };
  const make = () => {
    const handle: RequestListener = (req, res) => {
      const host = req.headers.host?.toLowerCase();
      if (!host || !allowed.has(host) || (!c.allowPublic && !privateAddress(req.socket.remoteAddress ?? ''))) {
        res.writeHead(403).end();
        return;
      }
      const path = (req.url ?? '').split('?')[0];
      // A browser on the host can use WebGPU on loopback. Never send a
      // different LAN client to its own localhost or redirect API requests.
      if (!options.tls && options.localIndex && req.method === 'GET' &&
          (path === options.localIndex || path === options.localIndex + 'index.html') &&
          req.socket.localAddress && req.socket.remoteAddress === req.socket.localAddress &&
          !req.socket.localAddress.startsWith('127.') && host === authority(req.socket.localAddress, port)) {
        res.writeHead(307, {Location: 'http://localhost:' + port + req.url, 'Cache-Control': 'no-store'}).end();
        return;
      }
      if (directory && (path === '/api/rooms/public' || path === '/api/rooms/private')) {
        if (req.method !== 'POST') { res.writeHead(405, { Allow: 'POST' }).end(); return; }
        if (req.headers.origin !== scheme + host) { res.writeHead(403).end(); return; }
        const code = directory.create(path === '/api/rooms/public' ? 'public' : 'private');
        res.writeHead(code ? 201 : 503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify(code ? { code } : { error: 'roomsFull' }));
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
      }
      if (directory && path === '/api/rooms') {
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify(directory.list()));
        return;
      }
      const file =
        path === '/api/lan'
          ? {
              mime: 'application/json',
              body: Buffer.from(
                JSON.stringify({
                  ...compatible,
                  name: c.name,
                  ...(directory ? { multiRoom: true } : {
                    phase: room.state().phase,
                    occupied: room.state().people.filter((p) => p.seat).length,
                  }),
                }),
              ),
            }
          : assets.get(path);
      if (!file) {
        if (options.serveStatic && !path.startsWith('/api/')) {
          options.serveStatic(req, res);
          return;
        }
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, {
        Connection: 'close',
        'Content-Type': file.mime,
        'Content-Length': file.body.length,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        // GLTFLoader fetches embedded textures through locally created blob URLs.
        'Content-Security-Policy': `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob: ${options.tls ? 'wss' : 'ws'}://${host}; frame-ancestors 'none'; base-uri 'none'`,
      });
      res.end(req.method === 'HEAD' ? undefined : file.body);
    };
    const timeouts = { headersTimeout: 5000, requestTimeout: 10000 };
    const server = options.tls ? createSecureServer({...timeouts, ...options.tls}, handle) : createServer(timeouts, handle);
    server.maxConnections = connectionLimit;
    server.on('connection', (s) => {
      if (tcp.size >= connectionLimit) {
        s.destroy();
        return;
      }
      tcp.add(s);
      s.once('close', () => tcp.delete(s));
    });
    server.setTimeout(15000);
    server.on('upgrade', (req, sock, head) => {
      const ip = req.socket.remoteAddress ?? '';
      const host = req.headers.host?.toLowerCase();
      if (
        !host ||
        !allowed.has(host) ||
        req.headers.origin !== scheme + host ||
        req.url !== '/ws' ||
        (!c.allowPublic && !privateAddress(ip))
      ) {
        sock.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        return;
      }
      ws.handleUpgrade(req, sock, head, (s) => {
        sockets.add(s);
        // Choose once at hello. All subsequent actions and disconnects stay in that room.
        let session = room;
        let id: number | null = null;
        let tokens = 240,
          last = performance.now();
        const heartbeatState = new PeerHeartbeat(performance.now());
        let compact:PeerSnapshotEncoder|undefined;
        let binarySession=false;
        const window=new SnapshotWindow(bytes=>s.send(bytes,{binary:true,compress:true}),()=>s.bufferedAmount>65536,()=>s.close(4002,'snapshot window expired'));
        const send = (m: ServerMessage) => {
          if(m.type==='runStart') heartbeatState.sceneStarted(performance.now());
          if(s.readyState!==WebSocket.OPEN)return;
          if(!binarySession){sendLanMessage(s,m,compact);return;}
          if(m.type==='snap'){window.push(m.snap.tick,compact!.encode(m),m.snap.full,m.snap.time*1000);return;}
          if(m.type==='complete')window.flush((session.run?.session.world.time??0)*1000,true);
          if(m.type==='runStart')window.reset();
          s.send(encodeControl(m),{binary:true,compress:m.type==='runStart'});
        };
        const reject = (code: string) => {
          send({ type: 'error', code, fatal: true });
          s.close(1008, code);
        };
        const timeout = setTimeout(() => s.close(1008, 'helloTimeout'), 5000);
        beat.set(s, heartbeatState);
        s.on('pong', () => heartbeatState.acknowledge(performance.now()));
        s.on('error', () => {});
        s.on('message', (data, binary) => {
          if (s.readyState !== WebSocket.OPEN) return;
          const now = performance.now();
          tokens = Math.min(240, tokens + (now - last) * 0.12);
          last = now;
          if (--tokens < 0) {
            reject('limit');
            return;
          }
          let raw: unknown;
          try {
            if(binary){if((id!==null&&!binarySession)||!(data instanceof Buffer)||data[0]!==CONTROL)throw Error();raw=decodeControl(data);}
            else{if(binarySession)throw Error();raw=JSON.parse(data.toString());}
          } catch {
            reject('invalid');
            return;
          }
          const m = readMessage(raw, id === null ? undefined : session.swapRole(id));
          if (id === null) {
            const f = failures.get(ip);
            if (f && f.count >= 5 && now < f.until) {
              reject('rate');
              return;
            }
            const head = raw as Partial<typeof compatible & { type: string; code: string }> | null;
            if(m?.type==='hello' && m.compactSnapshots){if((m.compactSnapshots===2)!==binary){reject('invalid');return;}binarySession=m.compactSnapshots===2;compact=new PeerSnapshotEncoder(m.compactSnapshots);}else if(binary){reject('invalid');return;}
            let result: number | string;
            if (head?.type === 'hello' && (head.protocol !== PROTOCOL ||
                head.contentHash !== compatible.contentHash || head.catalogHash !== compatible.catalogHash)) {
              result = 'version';
            } else if (m?.type !== 'hello') {
              result = 'invalid';
            } else {
              const target = directory ? directory.find(m.code) : room;
              if (!target) result = 'code';
              else {
                session = target;
                result = session.join(m, send, () => s.bufferedAmount > 1048576);
              }
            }
            if (typeof result === 'string') {
              if (['invalid', 'code', 'version'].includes(result)) {
                const count = f && now < f.until ? f.count + 1 : 1;
                failures.set(ip, { count, until: count === 5 || !f || now >= f.until ? now + 60000 : f.until });
              }
              reject(result);
              return;
            }
            id = result;
            if(binarySession)binaryPeers.add(s);
            clearTimeout(timeout);
            options.onPeerConnected?.(id,s);
          } else if (!m || m.type === 'hello') {
            if(raw && typeof raw==='object' && ['sit','swap','answer','aiClass','aiPicks'].includes((raw as {type:string}).type)) send({type:'error',code:'loadout'});
            else reject('invalid');
          } else {
            if(m.type==='input' || m.type==='seenSnapshot') heartbeatState.receivedInput(now);
            if(binarySession&&m.type==='syncProbe'){send({type:'syncPong',tick:session.run?.session.world.tick??0});return;}
            if(binarySession&&m.type==='seenSnapshot')window.receipt(m.tick,(session.run?.session.world.time??0)*1000);
            session.act(id,m);
          }
        });
        s.on('close', () => {
          clearTimeout(timeout);
          sockets.delete(s);
          beat.delete(s);
          if (id !== null) session.disconnect(id);
        });
      });
    });
    return server;
  };
  for (let attempt = 0; ; attempt++) {
    try {
      port = c.port ? c.port + attempt : 0;
      for (const host of c.hosts) {
        const srv = make();
        await new Promise<void>((ok, no) => {
          srv.once('error', no);
          srv.listen({ host, port, ipv6Only: host.includes(':') }, () => {
            srv.off('error', no);
            ok();
          });
        });
        servers.push(srv);
        port = (srv.address() as { port: number }).port;
      }
      break;
    } catch (err) {
      await Promise.all(servers.map((s) => new Promise<void>((r) => s.close(() => r()))));
      servers = [];
      if (c.explicit || attempt >= 9 || (err as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw err;
    }
  }
  allowed = new Set(joinHosts(c.hosts).map((ip) => authority(ip.toLowerCase(), port)));
  if (port === (options.tls ? 443 : 80)) {
    for (const name of joinHosts(c.hosts)) allowed.add(new URL(scheme + authority(name, port)).host);
  }
  let lastHeartbeat = performance.now();
  const heartbeat = setInterval(() => {
    const now = performance.now();
    const hostStalled = now - lastHeartbeat > 10000;
    lastHeartbeat = now;
    for (const [s, peer] of beat) {
      if (s.readyState !== WebSocket.OPEN) continue;
      if (hostStalled) peer.resumePolling();
      if (peer.expired(now)) {
        // Let the I/O phase process replies already queued during a long host tick.
        setImmediate(() => { if (s.readyState === WebSocket.OPEN && peer.expired(performance.now())) s.terminate(); });
      } else {
        peer.probe(now);
        s.ping();
      }
    }
    for (const [ip, f] of failures) if (performance.now() >= f.until) failures.delete(ip);
  }, 5000);
  const clocks = new WeakMap<Room, { then: number; acc: number }>();
  function advance(active: Room) {
    const previousRun = active.run;
    active.poll();
    if (!active.run) return;
    const now = performance.now();
    const time = clocks.get(active);
    if (!time || previousRun !== active.run) {
      // Don't charge layout creation or the initial snapshot to the new run.
      clocks.set(active, { then: now, acc: 0 });
      return;
    }
    time.acc += now - time.then;
    time.then = now;
    if (time.acc > 1000) {
      console.warn('Simulation backlog dropped');
      time.acc = 1000 / 60;
    }
    let steps = 0;
    while (time.acc >= 1000 / 60 && steps++ < 5) {
      active.tick();
      time.acc -= 1000 / 60;
    }
  }
  const clock = options.manual ? null : setInterval(() => {
    if (directory) directory.advance(advance);
    else advance(room);
  }, 8);
  let closed = false;
  async function close() {
    if (closed) return;
    closed = true;
    clearInterval(heartbeat);
    if (clock) clearInterval(clock);
    for (const s of sockets) {
      if (s.readyState === WebSocket.OPEN) {
        if(binaryPeers.has(s))s.send(encodeControl({type:'serverClosing'}),{binary:true,compress:false});
        else s.send(JSON.stringify({ type: 'serverClosing' }));
        s.close(1001, 'serverClosing');
      }
    }
    const reap = setTimeout(() => {
      for (const s of sockets) s.terminate();
    }, 500);
    await Promise.all(
      servers.map(
        (s) =>
          new Promise<void>((r) => {
            s.close(() => r());
            s.closeAllConnections();
          }),
      ),
    );
    clearTimeout(reap);
    ws.close();
  }
  return { room, port, close };
}
import { PeerHeartbeat } from './heartbeat';
