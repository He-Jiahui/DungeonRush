// Watch and serve public/ on the LAN (override the default port with PORT).
import { createServer, request } from 'node:http';
import { networkInterfaces } from 'node:os';
import { projectApi, apiPath } from './editor-project-api.mjs';
import { iconFiles } from './icon-files.mjs';
import { cp, mkdir } from 'node:fs/promises';
import { context } from 'esbuild';
import { writeHdIndex } from './hd-packs.mjs';

await mkdir('public/assets/icons', { recursive: true });
await Promise.all(iconFiles.map((file) => cp(file, 'public/' + file)));
const port = Number(process.env.PORT || 5173);
const ctx = await context({
  entryPoints: { main: 'src/main.ts', 'skill-timeline': 'src/timeline/entry.ts' },
  plugins: [
    {
      name: 'hd-index',
      setup(build) {
        build.onStart(() => writeHdIndex('public'));
      },
    },
  ],
  bundle: true,
  define: { DUNGEONRUSH_PAGES: 'false' },

  format: 'esm',
  target: 'es2022',
  outdir: 'public/build',
  sourcemap: true,
  logLevel: 'info',
});
await ctx.watch();
const built = await ctx.serve({ servedir: 'public', port: 0, host: '127.0.0.1' });
const api = projectApi();
const server = createServer((req, res) => {
  if (req.url?.split('?')[0] === apiPath) {
    void api(req, res);
    return;
  }
  const upstream = request(
    {
      hostname: '127.0.0.1',
      port: built.port,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, host: '127.0.0.1' },
    },
    (r) => {
      res.writeHead(r.statusCode ?? 502, r.headers);
      r.pipe(res);
    },
  );
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502);
    res.end();
  });
  res.on('close', () => upstream.destroy());
  req.pipe(upstream);
});
const host = process.env.DR_LOOPBACK ? '127.0.0.1' : '0.0.0.0';
server.listen(port, host, () => {
  console.log(`Local: http://localhost:${port}/skill-timeline.html`);
  if (process.env.DR_LOOPBACK) return;
  for (const a of Object.values(networkInterfaces()).flat())
    if (a?.family === 'IPv4' && !a.internal) console.log(`Network: http://${a.address}:${port}/`);
});
