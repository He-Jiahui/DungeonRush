// npm run serve enables LAN access. Direct invocations (including smoke tests) stay on loopback.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { BlockList } from 'node:net';
import { networkInterfaces } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  options: { base: { type: 'string' }, host: { type: 'string', default: '127.0.0.1' } },
  allowPositionals: true,
});
const host = values.host === 'localhost' ? '127.0.0.1' : values.host;
// Keep this script standalone for portable archives. Accept only loopback and private IPv4 peers.
const localIPv4 = new BlockList();
localIPv4.addSubnet('127.0.0.0', 8);
localIPv4.addSubnet('10.0.0.0', 8);
localIPv4.addSubnet('172.16.0.0', 12);
localIPv4.addSubnet('192.168.0.0', 16);
localIPv4.addSubnet('169.254.0.0', 16);
if (host !== '0.0.0.0' && !localIPv4.check(host)) throw Error('Use a local IPv4 address or 0.0.0.0 for --host');

const root = resolve(positionals[0] || 'dist');
const base = ('/' + (values.base ?? process.env.BASE ?? '') + '/').replace(/\/{2,}/g, '/');
const port = Number(process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.css': 'text/css',
  '.map': 'application/json',
  '.ogg': 'audio/ogg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const server = createServer(async (req, res) => {
  try {
    if (!localIPv4.check(req.socket.remoteAddress)) { res.writeHead(403).end(); return; }
    const url = new URL(req.url || '/', 'http://x');
    if (base !== '/' && url.pathname === base.slice(0, -1)) {
      res.writeHead(301, { location: base + url.search }).end(); return;
    }
    if (!url.pathname.startsWith(base)) { res.writeHead(404).end('not found'); return; }
    let p = join(root, decodeURIComponent(url.pathname.slice(base.length)));
    if (p !== root && !p.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    if ((await stat(p)).isDirectory()) p = join(p, 'index.html');
    const body = await readFile(p);
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
}).listen(port, host, () => {
  const url = address => `http://${address}:${server.address().port}${base}`;
  const primary = host === '0.0.0.0' || host === '127.0.0.1' ? 'localhost' : host;
  console.log('DungeonRush (static): ' + url(primary));
  if (host !== '0.0.0.0') return;
  for (const [name, addresses] of Object.entries(networkInterfaces())) {
    for (const { family, internal, address } of addresses ?? []) {
      if (family === 'IPv4' && !internal && localIPv4.check(address))
        console.log(`Network (${name}): ${url(address)}`);
    }
  }
});
