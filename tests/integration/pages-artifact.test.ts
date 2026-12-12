import { gzipSync } from 'node:zlib';
import { pagesEntry } from '../../scripts/pages-entry.mjs';
import { astraFiles } from '../../scripts/astra-files.mjs';
import { classPreviewFiles } from '../../scripts/class-preview-files.mjs';
import {sceneFiles} from '../../scripts/scene-files.mjs';
import { hdIndex } from '../../scripts/hd-packs.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import icons from '../../assets/icons/manifest.json';
import cues from '../../src/audio/sample-cues.json';
import { BANK } from '../../src/audio/music/sampler';
import test from 'node:test';

test('Pages verifier rejects absolute links, sourcemaps and unlisted art assets independently', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'dungeonrush-pages-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const html = '<meta name="robots" content="noindex"><link href="./build/main.js">';
  const hd = await hdIndex();
  await mkdir(join(root, 'hd'));
  for (const id of Object.keys(hd.packs)) await cp(join('public/hd', id), join(root, 'hd', id), { recursive:true });
  await writeFile(join(root, 'hd/index.json'), JSON.stringify(hd));
  for (const [file, body] of Object.entries({
    'assets/icons/manifest.json': JSON.stringify(icons),
    ...Object.fromEntries(astraFiles.map(path => [path, 'art fixture'])),
    ...Object.fromEntries(classPreviewFiles.map(path => [path, 'class model fixture'])),
    'actors/character-paint.webp':'actor paint fixture', 'actors/SOURCES.md':'actor credits fixture',
    ...Object.fromEntries(Object.keys(icons.atlases).map(name => [`assets/icons/${name}.webp`, 'atlas'])),
    'index.html': html, 'tuning.json': '{}', 'build-info.json': '{"commit":"unknown","version":"0.1.0"}',
    'build/main.js': pagesEntry,
    'build/game.js.gz': gzipSync('/*! @license Three.js Authors SPDX-License-Identifier: MIT */'),
    ...Object.fromEntries(sceneFiles.map(path=>[path,'scene fixture'])),
    ...Object.fromEntries(Object.keys(cues).map(name => [`sfx/${name}.ogg`, 'sample'])),
    [BANK]: 'ensemble fixture',
    'LICENSES/MIT-earshot.txt': 'license', 'LICENSES/MIT-combat-vfx.txt': 'license',
    'NOTICE.txt': 'notice', 'LICENSES/Apache-2.0.txt': 'license', 'LICENSES/MIT-three.js.txt': 'license',
  })) {
    const path=join(root,file);
    await mkdir(dirname(path),{recursive:true});
    await writeFile(path,body);
  }
  const verify = () => spawnSync(process.execPath, ['scripts/verify-pages.mjs', root], { encoding: 'utf8' });
  const baseline = verify();
  assert.equal(baseline.status, 0, baseline.stderr);
  await writeFile(join(root, 'index.html'), html.replace('./build', '/build'));
  const absolute = verify();
  assert.equal(absolute.status, 1);
  assert.match(absolute.stderr, /href must be a relative file URL: \/build\/main\.js/);
  await writeFile(join(root, 'index.html'), html);
  await writeFile(join(root, 'build/main.js.map'), '{}');
  const map = verify();
  assert.equal(map.status, 1);
  assert.match(map.stderr, /sourcemap is forbidden: build\/main\.js\.map/);
  await rm(join(root, 'build/main.js.map'));
  await writeFile(join(root, 'assets/icons/unlisted.webp'), 'unlisted');
  const extraArt = verify();
  assert.equal(extraArt.status, 1);
  assert.match(extraArt.stderr, /unexpected entry: assets\/icons\/unlisted\.webp/);
  await rm(join(root, 'assets/icons/unlisted.webp'));
  await writeFile(join(root, 'build/game.js.gz'), gzipSync('/*! @license Three.js Authors SPDX-License-Identifier: MIT */ new WebSocket()'));
  const transport = verify();
  assert.equal(transport.status, 1);
  assert.match(transport.stderr, /LAN transport/);
  t.diagnostic(absolute.stderr.trim());
  t.diagnostic(map.stderr.trim());
});
