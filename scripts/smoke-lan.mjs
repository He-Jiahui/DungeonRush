// Smoke only the extracted release. The host cannot resolve dependencies from the checkout.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, access, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
const version = JSON.parse(await readFile('package.json')).version;
const zip = resolve(process.argv[2] ?? `dist-lan/dungeonrush-lan-${version}.zip`);
const windows = process.platform === 'win32';
const entries = execFileSync(windows ? 'tar.exe' : 'unzip', windows ? ['-tf', zip] : ['-Z1', zip], { encoding: 'utf8' }).trim().split(/\r?\n/);
for (const p of entries)
  assert.ok(!/(^|\/)(src|\.git|\.claude|node_modules|esc\.html|\.\.)($|\/)/.test(p) && !p.startsWith('/'), p);
const tmp = await mkdtemp(join(tmpdir(), 'dungeonrush-release-'));
let host;
try {
  if (windows) execFileSync('tar.exe', ['-xf', zip, '-C', tmp]);
  else execFileSync('unzip', ['-q', zip, '-d', tmp]);
  const [dir] = await readdir(tmp);
  const cwd = join(tmp, dir);
  for (const name of [
    'README-LAN.txt',
    'NOTICE',
    'LICENSES/MIT-ws.txt',
    'server.mjs.map',
    'client/manifest.json',
    'start-server.command',
    'start-server.bat',
    'start-server.sh',
  ])
    await access(join(cwd, name));
  assert.ok((await readFile(join(cwd, 'NOTICE'), 'utf8')).includes('https://github.com/websockets/ws'), 'LAN dependency credited in the extracted release');
  const versionData = JSON.parse(await readFile(join(cwd, 'VERSION'), 'utf8'));
  // Run the real launcher with a Node 23 version descriptor to cover its refusal path.
  const stub = join(tmp, 'old-node.cjs');
  await writeFile(stub, `Object.defineProperty(process.versions,'node',{value:'23.0.0'})`);
  const launcher = (env = process.env) => windows
    ? execFileSync('cmd.exe', ['/d','/c','start-server.bat','--version'], { cwd, env, input:'\r\n', encoding:'utf8' })
    : execFileSync('./start-server.sh', ['--version'], { cwd, env, encoding:'utf8' });
  assert.throws(() => launcher({ ...process.env, NODE_OPTIONS: '--require=' + JSON.stringify(stub) }),
    e => e.status === 1 && (String(e.stderr) + String(e.stdout)).includes('Install Node.js 24'));
  const record = join(tmp, 'records');
  host = spawn(
    process.execPath,
    ['server.mjs', '--port', '0', '--host', '127.0.0.1', '--code', 'K7QP2M', '--record', record],
    {
      cwd,
      stdio: ['ignore', 'pipe', 'inherit'],
      env: { ...process.env, NODE_PATH: '', NODE_OPTIONS: '' },
    },
  );
  const port = await new Promise((resolve, reject) => {
    let buf = '';
    host.stdout.on('data', (b) => {
      buf += b;
      const m = buf.match(/localhost:(\d+)/);
      if (m) resolve(m[1]);
    });
    host.once('exit', (c) => reject(Error('Early exit: ' + c)));
  });
  const origin = `http://127.0.0.1:${port}`;
  const root = await fetch(origin + '/');
  assert.equal(root.status, 200);
  const html = await root.text();
  assert.ok(html.includes('<meta name="dungeonrush-lan" content="1">'));
  const asset = html.match(/src="(.+?\.js)"/)[1];
  assert.equal((await fetch(new URL(asset, origin))).status, 200);
  const confirm = await fetch(origin + '/sfx/confirm.ogg');
  assert.equal(confirm.status, 200);
  assert.equal(confirm.headers.get('content-type'), 'audio/ogg');
  assert.equal(Buffer.from(await confirm.arrayBuffer()).toString('ascii', 0, 4), 'OggS');
  const hd = await (await fetch(origin + '/hd/index.json')).json();
  assert.equal(hd.version, 1);
  for (const [id, assets] of Object.entries(hd.packs)) for (const asset of assets) {
    const response = await fetch(`${origin}/hd/${id}/${asset.path}?v=${asset.sha256}`);
    assert.equal(response.status, 200);
    assert.equal((await response.arrayBuffer()).byteLength, asset.bytes);
  }
  const info = await (await fetch(origin + '/api/lan')).json();
  for (const k of ['contentHash', 'catalogHash', 'seats', 'protocol', 'buildId']) assert.equal(info[k], versionData[k]);
  assert.equal(info.seats, 5);
  assert.equal(info.protocol, 11);
  assert.match(
    launcher(),
    new RegExp('protocol ' + versionData.protocol + ' '),
  );
  if (!windows) assert.match(
    execFileSync('./start-server.command', ['--version'], { cwd, encoding: 'utf8' }),
    new RegExp('protocol ' + versionData.protocol + ' '),
  );
  for (const mismatch of ['protocol', 'contentHash', 'catalogHash', null]) {
    const valid = !mismatch;
    const ws = new WebSocket(origin.replace('http', 'ws') + '/ws', { headers: { Origin: origin } });
    await once(ws, 'open');
    const msg = once(ws, 'message');
    ws.send(
      JSON.stringify({
        type: 'hello',
        protocol: info.protocol,
        contentHash: info.contentHash,
        catalogHash: info.catalogHash,
        ...(mismatch ? { [mismatch]: mismatch === 'protocol' ? 8 : 'outdated' } : {}),
        name: 'Smoke',
        code: 'K7QP2M',
      }),
    );
    const m = JSON.parse((await msg)[0].data);
    assert.equal(valid ? m.type : m.code, valid ? 'welcome' : 'version');
    if (valid) {
      const waitFor = (type) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            ws.removeEventListener('message', listen);
            reject(Error('Timed out: ' + type));
          }, 8000);
          function listen(e) {
            const m = JSON.parse(e.data);
            if (m.type === type) {
              clearTimeout(timer);
              ws.removeEventListener('message', listen);
              resolve(m);
            }
          }
          ws.addEventListener('message', listen);
        });
      const start = waitFor('runStart');
      const send = (m) => ws.send(JSON.stringify(m));
      send({
        type: 'sit', bag: [],
        seat: 'dps3',
        classKey: 'rogue',spec:0,loadout:['rog.turncloak','rog.kick','rog.smoke','rog.ct.double'],
        summary: {
          level: 1,
          xp: 0,
          sealDepth: 1,
          gear: { weapon: null, helm: null, armor: null, grips: null, boots: null, charm: null, signet: null, relic: null },
          talents: {},
        },
      });
      send({ type: 'ready', ready: true });
      send({ type: 'start' });
      await start;
      send({
        type: 'input',
        seq: 1,
        intent: { move: { x: 0, z: 1 }, aimYaw: 0, aimPoint: null, targetId: null, use: [] },
      });
      await new Promise((r) => setTimeout(r, 100));
      const complete = waitFor('complete');
      send({ type: 'abandon' });
      const result = (await complete).result;
      assert.ok(result.lan);
      const files = await readdir(record);
      assert.equal(files.length, 1);
      const played = JSON.parse(
        execFileSync(process.execPath, ['server.mjs', '--replay', join(record, files[0])], { cwd, encoding: 'utf8' }),
      );
      assert.deepEqual(played, result);
      const end = once(host, 'exit');
      const closing = !windows && new Promise((r) =>
        ws.addEventListener('message', (e) => {
          if (JSON.parse(e.data).type === 'serverClosing') r();
        }),
      );
      host.kill('SIGINT');
      if (closing) await closing;
      const [code] = await end;
      if (!windows) assert.equal(code, 0);
    } else ws.close();
  }
  console.log(
    `PASS ${process.platform}/${process.arch} ${process.version}: ${dir} (${entries.length} entries); extracted, served client and HD assets, metadata/handshake verified, recording replayed${windows ? '' : ', clean SIGINT'}.`,
  );
} finally {
  if (host && host.exitCode === null) host.kill('SIGTERM');
  await rm(tmp, { recursive: true, force: true });
}
