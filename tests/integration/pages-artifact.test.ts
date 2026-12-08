import {sceneFiles} from '../../scripts/scene-files.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import cues from '../../src/audio/sample-cues.json';
import test from 'node:test';

test('Pages verifier rejects an absolute href and a sourcemap independently', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'dungeonrush-pages-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const dir of ['build', 'LICENSES', 'sfx', 'scenes']) await mkdir(join(root, dir));
  const html = '<meta name="robots" content="noindex"><link href="./build/main.js">';
  for (const [file, body] of Object.entries({
    'index.html': html, 'tuning.json': '{}', 'build-info.json': '{"commit":"unknown","version":"0.1.0"}',
    'build/main.js': '/*! @license Three.js Authors SPDX-License-Identifier: MIT */',
    ...Object.fromEntries(sceneFiles.map(path=>[path,'scene fixture'])),
    ...Object.fromEntries(Object.keys(cues).map(name => [`sfx/${name}.ogg`, 'sample'])),
    'LICENSES/MIT-earshot.txt': 'license', 'LICENSES/MIT-combat-vfx.txt': 'license',
    'NOTICE.txt': 'notice', 'LICENSES/Apache-2.0.txt': 'license', 'LICENSES/MIT-three.js.txt': 'license',
  })) await writeFile(join(root, file), body);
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
  t.diagnostic(absolute.stderr.trim());
  t.diagnostic(map.stderr.trim());
});
