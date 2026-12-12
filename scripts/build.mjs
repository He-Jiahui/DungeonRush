// Production build: bundles src/main.ts and copies public/ into dist/ (static, serve with any file server).
import { gzipSync } from 'node:zlib';
import { lanDefines } from './lan-compatibility.mjs';
import { pagesEntry } from './pages-entry.mjs';
import { pagesMotion } from './pages-motion.mjs';
import { iconFiles } from './icon-files.mjs';
import { writeHdIndex } from './hd-packs.mjs';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync, realpathSync } from 'node:fs';
import { basename, dirname, relative, resolve, sep } from 'node:path';

// External jobs may only create a fresh physical build directory. Never recursively clear an external path.
const pages = process.argv.includes('--pages');
const portable=process.argv.includes('--portable');
const out = process.env.DR_DIST || 'dist';
const abs = resolve(out);
let existing = abs;
while (!existsSync(existing)) existing = dirname(existing);
const rel = relative(realpathSync(process.cwd()), realpathSync(existing) + abs.slice(existing.length));
const external = /^[DEF]:\\cargo-targets\\DungeonRush\\build\\[\w-]+\\production$/i.test(abs) &&
  !existsSync(abs) && realpathSync.native(existing).toLowerCase() === existing.toLowerCase();
if (!external && rel !== 'dist' && !(rel.startsWith('.cache' + sep) && rel.length > 7)) {
  console.error('DR_DIST must be "dist" or a directory under .cache/ (got "' + out + '")');
  process.exit(1);
}
if (!external) await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const excluded = new Set(['build', 'assets/icons', 'hd/index.json']);
if (pages) {
  for (const path of ['skill-timeline.html', 'skill-timeline.css', 'objects']) excluded.add(path);
}
await cp('public', out, { recursive: true, filter: src => !excluded.has(relative('public', src).split(sep).join('/')) });
await writeHdIndex(out);
await mkdir(out + '/assets/icons', { recursive: true });
await Promise.all(iconFiles.map(file => cp(file, out + '/' + file)));
const result = await build({
  plugins:portable?[{name:'portable-project',setup(b){
    b.onResolve({filter:/^portable:(main|editor)$/},args=>({path:args.path,namespace:'snapshot'}));
    b.onLoad({filter:/.*/,namespace:'snapshot'},args=>({resolveDir:process.cwd(),contents:`
      import {selectPortableProject} from './src/objects/project';
      const response=await fetch('./project.json',{cache:'no-store'});
      if(!response.ok)throw Error('读取 project.json 失败 '+response.status);
      selectPortableProject(await response.json());
      await import('${args.path==='portable:main'?'./src/main':'./src/timeline/entry'}');` }));
  }}]:pages?[pagesMotion]:[],
  entryPoints: portable?{main:'portable:main','skill-timeline':'portable:editor'}:pages ? { main: 'src/main.ts' } : { main: 'src/main.ts', 'skill-timeline': 'src/timeline/entry.ts' },
  bundle: true,
  format: 'esm',
  target: 'es2022',
  outdir: out + '/build',
  define: { DUNGEONRUSH_REFERENCE_GALLERY: 'false', DUNGEONRUSH_PAGES: String(pages), ...(pages ? {} : await lanDefines()) },
  minify: true,
  // An eliminated network module must not be recoverable from a downloadable Pages source map.
  sourcemap: !pages,
  metafile: true,
  logLevel: 'info',
});
await Promise.all([
  cp('NOTICE', out + '/NOTICE.txt'),
  cp('LICENSES', out + '/LICENSES', { recursive: true, filter: src => basename(src) !== 'MIT-ws.txt' }),
]);
if (pages) {
  for (const output of Object.values(result.metafile.outputs)) {
    for (const [file, input] of Object.entries(output.inputs)) {
      if (input.bytesInOutput && /^src\/(?:net\/|game\/lanMode|ui\/screens\/lan\.)/.test(file)) {
        throw new Error('LAN code in Pages bundle: ' + file);
      }
    }
  }
  const inputs = Object.values(result.metafile.outputs).flatMap(o => Object.entries(o.inputs));
  for (const directory of ['src/net/', 'src/server/']) {
    const bytes = inputs.reduce((n, [file, data]) => n + (file.startsWith(directory) ? data.bytesInOutput : 0), 0);
    console.log(`Pages ${directory}: ${bytes} bytes in output`);
  }
  let commit = process.env.GITHUB_SHA;
  if (!commit) {
    try { commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
    catch { commit = 'unknown'; }
  }
  const program = await readFile(out + '/build/main.js');
  await writeFile(out + '/build/game.js.gz', gzipSync(program, { level: 9 }));
  await writeFile(out + '/build/main.js', pagesEntry);
  const { version } = JSON.parse(await readFile('package.json', 'utf8'));
  const html = await readFile(out + '/index.html', 'utf8');
  await Promise.all([
    writeFile(out + '/build-info.json', JSON.stringify({ commit, version }, null, 2) + '\n'),
    writeFile(out + '/index.html', html.replace('</head>', '<meta name="robots" content="noindex">\n</head>')),
  ]);
}
const bytes = Object.values(result.metafile.outputs).reduce((n, o) => n + o.bytes, 0);
console.log(out + '/ ready (' + (bytes / 1024).toFixed(0) + ' KiB ' + (pages ? 'bundle' : 'incl. sourcemap') + '). Serve with: npm run serve -- --static ' + JSON.stringify(out));
