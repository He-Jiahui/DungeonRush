import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { isIPv4 } from 'node:net';
import { basename } from 'node:path';
import { interfaces } from '../src/server/addresses.ts';
import { parseCli } from '../src/server/cli.ts';
import { hostedIndex } from '../src/server/http.ts';
import { startHost } from '../src/server/transport.ts';
import { catalogHash, contentHash } from '../src/net/contentHash.ts';
import { hdIndex } from './hd-packs.mjs';
import { iconFiles } from './icon-files.mjs';

// Build the matching client in memory. Large scene assets stay on disk under public/.
export async function serveRooms({ host, port, base, serveStatic, tls }) {
  const config = parseCli(['--host', host, '--port', String(port)]);
  // Windows can accept a wildcard bind even when localhost already serves a different app.
  // Bind the advertised interfaces together so the whole lobby moves to the same free port.
  if (process.platform === 'win32' && host === '0.0.0.0') config.hosts = interfaces().filter(isIPv4);
  // Use the LAN host's port fallback only when the caller didn't request a specific port.
  config.explicit = !!process.env.PORT;
  const [client, index, hd] = await Promise.all([
    build({
      entryPoints: { main: 'src/main.ts', 'lan-socket': 'src/net/socket-worker.js', 'skill-timeline': 'src/timeline/entry.ts' },
      bundle: true, format: 'esm', target: 'es2022', minify: true, outdir: '.', write: false,
      define: {
        DUNGEONRUSH_PAGES: 'false', DUNGEONRUSH_REFERENCE_GALLERY: 'false',
        DUNGEONRUSH_RULES_HASH: JSON.stringify(contentHash()),
        DUNGEONRUSH_CATALOG_HASH: JSON.stringify(catalogHash()),
      },
    }),
    readFile('public/index.html', 'utf8'),
    hdIndex(),
  ]);
  const assets = new Map();
  const page = { body: hostedIndex(index), mime: 'text/html; charset=utf-8' };
  assets.set(base, page);
  assets.set(base + 'index.html', page);
  for (const file of client.outputFiles)
    assets.set(base + 'build/' + basename(file.path), { body: file.contents, mime: 'text/javascript' });
  assets.set(base + 'hd/index.json', { body: Buffer.from(JSON.stringify(hd)), mime: 'application/json' });
  for (const file of iconFiles)
    assets.set(base + file, { body: await readFile(file), mime: file.endsWith('.json') ? 'application/json' : 'image/webp' });
  return startHost(config, assets, { multiRoom: true, serveStatic, tls, localIndex:host === '0.0.0.0' ? base : undefined });
}
