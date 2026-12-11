// A loopback-only, ordered link for the real browser + host acceptance run.
import { createServer, request } from 'node:http';
import { once } from 'node:events';
import { WebSocketServer, WebSocket } from 'ws';
export async function delayedLanLink(upstreamPort) {
  const host = '127.0.0.1:' + upstreamPort,
    peers = new Set();
  let holdUntil = 0,
    sockets = 0;
  const relay = createServer((req, res) => {
    const r = request(
      {
        host: '127.0.0.1',
        port: upstreamPort,
        path: req.url,
        method: req.method,
        headers: { ...req.headers, host },
      },
      (back) => {
        res.writeHead(back.statusCode, back.headers);
        back.pipe(res);
      },
    );
    r.on('error', () => res.destroy());
    req.pipe(r);
  });
  const ws = new WebSocketServer({ noServer: true });
  relay.on('upgrade', (r, s, h) =>
    ws.handleUpgrade(r, s, h, (client) => {
      const upstream = new WebSocket('ws://' + host + '/ws', { headers: { Origin: 'http://' + host } });
      sockets++;
      peers.add(client);
      peers.add(upstream);
      function pipe(a, b, down) {
        let timer,
          seq = 0;
        const queue = [];
        function drain() {
          timer = undefined;
          if (b.readyState !== WebSocket.OPEN) return;
          while (queue.length && queue[0].due <= performance.now()) {
            const m = queue.shift();
            b.send(m.data, { binary: m.binary });
          }
          if (queue.length) timer = setTimeout(drain, Math.max(1, Math.ceil(queue[0].due - performance.now())));
        }
        b.once('open', drain);
        a.on('message', (data, binary) => {
          const now = performance.now(),
            due = Math.max(queue.at(-1)?.due ?? 0, now + 150 + ((++seq % 5) - 2) * 6, down ? holdUntil : 0);
          queue.push({ data, binary, due });
          if (!timer) drain();
        });
        a.on('error', () => {});
        a.once('close', (code, reason) => {
          clearTimeout(timer);
          queue.length = 0;
          peers.delete(a);
          console.log('Delay link closed', down ? 'host' : 'browser', code, reason.toString());
          if (b.readyState !== WebSocket.CLOSED) b.terminate();
        });
      }
      pipe(client, upstream, false);
      pipe(upstream, client, true);
    }),
  );
  relay.listen(0, '127.0.0.1');
  await once(relay, 'listening');
  return {
    port: relay.address().port,
    get sockets() {
      return sockets;
    },
    stall(ms) {
      holdUntil = performance.now() + ms;
    },
    async close() {
      for (const s of peers) s.terminate();
      ws.close();
      relay.closeAllConnections();
      await new Promise((r) => relay.close(r));
    },
  };
}
