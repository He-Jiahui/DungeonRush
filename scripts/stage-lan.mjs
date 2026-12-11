import {build} from 'esbuild';
import { astraFiles } from './astra-files.mjs';
import { lanCompatibility } from './lan-compatibility.mjs';
import { classPreviewFiles } from './class-preview-files.mjs';
// Build the matching client served by the LAN process. Offline dist remains usable on ordinary static servers.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { hdFiles } from './hd-packs.mjs';
import { sceneFiles } from './scene-files.mjs';
import { iconFiles } from './icon-files.mjs';
import { sampleFiles } from './sample-files.mjs';
const buildEnv = { ...process.env, DR_LAN_BUILD_HASHES:JSON.stringify(await lanCompatibility()) };
execFileSync(process.execPath, ['scripts/build.mjs'], { stdio:'inherit', env:buildEnv });
execFileSync(process.execPath, ['scripts/build-server.mjs'], { stdio:'inherit', env:buildEnv });
const hash = (b) => createHash('sha256').update(b).digest('hex');
const js = await readFile('dist/build/main.js');
const filename = 'main-' + hash(js).slice(0, 12) + '.js';
const root = 'dist-lan/client';
await rm(root, { recursive: true, force: true });
await mkdir(root + '/build', { recursive: true });
await mkdir(root + '/sfx');
await mkdir(root + '/scenes');
await mkdir(root + '/astra');
await mkdir(root + '/assets/icons', { recursive: true });
const files = {};
const hd = hdFiles(JSON.parse(await readFile('dist/hd/index.json','utf8')));
const models=(JSON.parse(await readFile('src/objects/server-project.json','utf8')).models??[]).map(m=>'assets/models/'+m.hash+'.glb');
for (const [path, data] of [
  [
    'index.html',
    (await readFile('dist/index.html', 'utf8'))
      .replace('./build/main.js', './build/' + filename),
  ],
  ['build/' + filename, js],
  ['build/lan-socket.js', (await build({entryPoints:['src/net/socket-worker.js'],format:'iife',bundle:true,minify:true,write:false,target:'es2022'})).outputFiles[0].contents],
  ['build/main.js.map', await readFile('dist/build/main.js.map')],
  ...await Promise.all([...sampleFiles, ...sceneFiles, ...iconFiles, ...astraFiles, ...classPreviewFiles, 'actors/character-paint.webp', 'actors/SOURCES.md', ...hd,...models].map(async path => [path, await readFile('dist/' + path)])),
  ['tuning.json', await readFile('dist/tuning.json')],
]) {
  await mkdir(dirname(root + '/' + path), {recursive: true});
  await writeFile(root + '/' + path, data);
  files[path] = hash(data);
}
await writeFile(root + '/manifest.json', JSON.stringify(files, null, 2) + '\n');
