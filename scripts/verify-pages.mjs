import { astraFiles } from './astra-files.mjs';
import { classPreviewFiles } from './class-preview-files.mjs';
import { digest, hdFiles, hdIndex, hdIndexPath } from './hd-packs.mjs';
// Validate the built artifact, including when called on a temporary directory by the negative tests.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

import { gunzipSync } from 'node:zlib';
import { pagesEntry } from './pages-entry.mjs';
import { sceneFiles, standaloneFiles } from './scene-files.mjs';
import { iconFiles } from './icon-files.mjs';
import { sampleFiles } from './sample-files.mjs';

const root = process.argv[2] ?? 'dist';
const expectedHd = await hdIndex();
const hdPaths = hdFiles(expectedHd);
const hdDirs = new Set(['hd', ...Object.keys(expectedHd.packs).map(id => `hd/${id}`)]);
const required = [
  ...sampleFiles, ...sceneFiles, ...iconFiles, ...astraFiles, ...classPreviewFiles, 'actors/character-paint.webp', 'actors/SOURCES.md', ...hdPaths,
  'LICENSES/MIT-earshot.txt',
  'LICENSES/MIT-combat-vfx.txt',
  'index.html',
  'tuning.json',
  'build/main.js',
  'build/game.js.gz',
  'NOTICE.txt',
  'LICENSES/Apache-2.0.txt',
  'LICENSES/MIT-three.js.txt',
  'build-info.json',
];
const files = new Set();
const errors = [];
const standalone = new Set(standaloneFiles);
const sourceDirectories = new Set(standaloneFiles.flatMap(file => {
  const parts = file.split('/');
  return parts.slice(0,-1).map((_,index) => parts.slice(0,index+1).join('/'));
}));
let bytes = 0, artBytes = 0, hdBytes = 0, standaloneBytes = 0;
async function walk(dir = '') {
  for (const entry of await readdir(join(root, dir), { withFileTypes: true })) {
    const name = dir + entry.name;
    if (/\.map$/i.test(name)) { errors.push(`sourcemap is forbidden: ${name}`); continue; }
    if (entry.name.startsWith('.')) errors.push(`dotfile: ${name}`);
    if (entry.isDirectory() && (sourceDirectories.has(name) || hdDirs.has(name) || name === 'actors' || name === 'classes' || name === 'build' || name === 'LICENSES' || name === 'sfx' || name === 'scenes' || name === 'assets' || name === 'assets/icons' || name === 'astra')) await walk(name + '/');
    else if (entry.isFile() && (required.includes(name) || name.startsWith('LICENSES/'))) {
      files.add(name);
      const size = (await stat(join(root, name))).size;
      bytes += size;
      if (name.startsWith('astra/')) artBytes += size;
      if (name.startsWith('hd/') && name !== hdIndexPath) hdBytes += size;
      if (standalone.has(name)) standaloneBytes += size;
    } else errors.push(`unexpected entry: ${name}`);
  }
}

// This site has a static HTML entry point. Read quoted and unquoted attributes, ignoring comments.
function checkHtml(html) {
  const mount = new URL('https://example.invalid/project/');
  let noindex = false;
  for (const tag of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<([a-z][\w:-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    const attrs = {};
    for (const m of tag[2].matchAll(/\s+([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      const key = m[1].toLowerCase();
      const value = (m[2] ?? m[3] ?? m[4] ?? '').trim();
      attrs[key] = value.toLowerCase();
      if (!['src', 'href'].includes(key) || /^data:/i.test(value)) continue;
      // Require a simple relative file path. Reject escapes and encoded HTML entities in the path.
      const path = value.split(/[?#]/, 1)[0];
      if (!path || /^(?:\/|[a-z][\w+.-]*:)/i.test(path) || /[\\&\x00-\x1f]/.test(path)) {
        errors.push(`${key} must be a relative file URL: ${value}`); continue;
      }
      try {
        const url = new URL(value, mount);
        const name = decodeURIComponent(url.pathname.slice(mount.pathname.length));
        if (!url.href.startsWith(mount.href) || !files.has(name)) errors.push(`${key} does not resolve to a packaged file: ${value}`);
      } catch { errors.push(`invalid ${key}: ${value}`); }
    }
    if (tag[1].toLowerCase() === 'base' && Object.hasOwn(attrs, 'href')) errors.push('base href would change document-relative asset URLs');
    if (tag[1].toLowerCase() === 'meta' && attrs.name === 'robots' && attrs.content?.split(/[\s,]+/).includes('noindex')) noindex = true;
  }
  if (!noindex) errors.push('missing robots noindex meta');
}

await walk();
for (const file of required) if (!files.has(file)) errors.push(`missing regular file: ${file}`);
const baseBytes = bytes - artBytes - hdBytes - standaloneBytes;
if (baseBytes >= 8_000_000) errors.push(`base game must be smaller than 8 MB: ${baseBytes} bytes`);
if (files.has(hdIndexPath)) {
  try {
    const shipped = JSON.parse(await readFile(join(root, hdIndexPath), 'utf8'));
    if (JSON.stringify(shipped) !== JSON.stringify(expectedHd)) errors.push('HD catalog differs from source assets');
    for (const [id, assets] of Object.entries(expectedHd.packs)) for (const asset of assets) {
      const path = `hd/${id}/${asset.path}`;
      if (files.has(path) && digest(await readFile(join(root, path))) !== asset.sha256)
        errors.push('HD checksum mismatch: ' + path);
    }
  } catch (e) { errors.push('HD catalog: ' + e.message); }
}
if (artBytes >= 3_000_000) errors.push(`Astra editions must be smaller than 3 MB: ${artBytes} bytes`);
for (const file of ['tuning.json', 'build-info.json']) {
  if (files.has(file)) {
    try { JSON.parse(await readFile(join(root, file), 'utf8')); }
    catch (e) { errors.push(`${file}: ${e.message}`); }
  }
}
if (files.has('index.html')) checkHtml(await readFile(join(root, 'index.html'), 'utf8'));
if (files.has('build/main.js') && await readFile(join(root, 'build/main.js'), 'utf8') !== pagesEntry) {
  errors.push('unexpected Pages entry module');
}
if (files.has('build/game.js.gz')) {
  const js = gunzipSync(await readFile(join(root, 'build/game.js.gz'))).toString('utf8');
  if (/\bWebSocket\b|\baiGear\b/.test(js)) errors.push('LAN transport or pooled gear code in Pages bundle');
  if (js.includes('sourceMappingURL')) errors.push('sourceMappingURL found in build/main.js');
  const licensed = [...js.matchAll(/\/\*![\s\S]*?\*\//g)].some(([block]) =>
    block.includes('@license') && /three\.js authors/i.test(block) && block.includes('SPDX-License-Identifier: MIT'));
  if (!licensed) errors.push('missing three.js @license block in the game bundle');
  // Check literal fetch targets, asset directories and filenames in the emitted code.
  const absolute = js.match(/\bfetch\s*\(\s*["'`]\/|["'`]\/(?:[\w@%.~-]+\/|[\w@%~-]+\.[\w-]+(?:[?#/"'`]|$))/);
  if (absolute) errors.push(`root-absolute fetch or asset in the game bundle: ${absolute[0]}`);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log(`Verified ${files.size} Pages files (${bytes} bytes), base ${baseBytes} / 8,000,000 bytes, HD ${hdBytes} bytes, standalone scenes ${standaloneBytes} bytes, Astra ${artBytes} bytes.`);
