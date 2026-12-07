import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { parseCli } from './cli';
import { authority, localName } from './addresses';
import { loadAssets } from './http';
import { startHost } from './transport';
import { applyTuning } from '../core/tuning';
import { replay } from './runHost';
import { parse } from '../net/replicate';
import { PROTOCOL } from '../net/protocol';
import { catalogHash, contentHash } from '../net/contentHash';
declare const BUILD_ID: string;
const buildId = typeof BUILD_ID === 'undefined' ? 'development' : BUILD_ID;
if (process.argv.includes('--version'))
  console.log(`${buildId} protocol ${PROTOCOL} content ${contentHash()} catalog ${catalogHash()} seats 5`);
else if (process.argv.includes('--help'))
  console.log(
    'DungeonRush LAN: --port N --host ADDRESS (repeatable) --name NAME --code CODE | --no-code --allow-public --dev --tuning FILE --record DIR --replay FILE --version',
  );
else if (process.argv[2] === '--replay') {
  console.log(JSON.stringify(replay(parse(await readFile(process.argv[3], 'utf8')))));
} else {
  const c = parseCli(process.argv.slice(2), process.env);
  if (c.noCode || c.allowPublic) console.warn('Warning: private hosting protections were explicitly relaxed.');
  if (c.tuning) applyTuning(JSON.parse(await readFile(c.tuning, 'utf8')));
  const assets = await loadAssets(fileURLToPath(new URL('./client/', import.meta.url)));
  const h = await startHost(c, assets, { buildId });
  console.log(`${c.name} LAN server ${buildId}, protocol ${PROTOCOL} · Players: 0/5 · waiting 0`);
  for (const ip of new Set(['localhost', localName(), ...c.hosts.filter((ip) => !ip.includes('%'))]))
    console.log(`  http://${authority(ip, h.port)}/#join=${c.code}`);
  console.log(`Join code: ${c.code || '(disabled)'}   Press Ctrl+C to stop.`);
  for (const sig of ['SIGINT', 'SIGTERM'] as const)
    process.once(sig, () => {
      void h.close();
    });
}
