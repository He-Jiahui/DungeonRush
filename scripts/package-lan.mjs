import { execFileSync } from 'node:child_process';
import { mkdir, rm, cp, readFile, writeFile, chmod } from 'node:fs/promises';
import { resolve } from 'node:path';
execFileSync(process.execPath, ['scripts/stage-lan.mjs'], { stdio: 'inherit' });
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const name = 'dungeonrush-lan-' + pkg.version;
const root = 'dist-lan/' + name;
await rm(root, { recursive: true, force: true });
await mkdir(root, { recursive: true });
for (const file of ['server.mjs', 'server.mjs.map', 'client'])
  await cp('dist-lan/' + file, root + '/' + file, { recursive: true });
for (const f of ['start-server.sh', 'start-server.command', 'start-server.bat', 'README-LAN.txt'])
  await cp('packaging/' + f, root + '/' + f);
for (const f of ['start-server.sh', 'start-server.command']) await chmod(root + '/' + f, 0o755);
await writeFile(root + '/NOTICE', (await readFile('NOTICE', 'utf8')) + '\n' + (await readFile('packaging/NOTICE-LAN.txt', 'utf8')));
await cp('LICENSES', root + '/LICENSES', { recursive: true });
const info = execFileSync(process.execPath, [root + '/server.mjs', '--version'], { encoding: 'utf8' })
  .trim()
  .match(/^(\S+) protocol (\d+) content (\w+) catalog (\w+) seats (\d+)$/);
if (!info) throw Error('Server version unavailable');
await writeFile(
  root + '/VERSION',
  JSON.stringify({ buildId: info[1], protocol: Number(info[2]), contentHash: info[3], catalogHash:info[4], seats:Number(info[5]) }, null, 2) + '\n',
);
const zip = resolve(root + '.zip');
await rm(zip, { force: true });
if (process.platform === 'win32') execFileSync('tar.exe', ['-a', '-cf', zip, name], { cwd: 'dist-lan' });
else execFileSync('zip', ['-X', '-q', '-r', zip, name], { cwd: 'dist-lan' });
console.log(zip);
