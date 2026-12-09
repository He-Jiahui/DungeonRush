// Minimal loopback server for dist/. Example: npm run serve -- --base /DungeonRush/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({ options: { base: { type: 'string' } }, allowPositionals: true });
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
}).listen(port, '127.0.0.1', () => console.log('DungeonRush (static): http://localhost:' + server.address().port + base));
