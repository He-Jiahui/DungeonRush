// Production build: bundles src/main.ts and copies public/ into dist/ (static, serve with any file server).
import { build } from 'esbuild';
import { cp, mkdir, rm } from 'node:fs/promises';

import { relative, resolve, sep } from 'node:path';

// DR_DIST lets parallel jobs build into their own directory (default dist/). The directory is deleted first, so it must
// be dist itself or a directory under .cache/ — never the project, its sources or public/.
const out = process.env.DR_DIST || 'dist';
const rel = relative(process.cwd(), resolve(out));
if (rel !== 'dist' && !(rel.startsWith('.cache' + sep) && rel.length > 7)) {
  console.error('DR_DIST must be "dist" or a directory under .cache/ (got "' + out + '")');
  process.exit(1);
}
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp('public', out, { recursive: true, filter: (src) => !src.includes('/build') });
const result = await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  outfile: out + '/build/main.js',
  minify: true,
  sourcemap: true,
  metafile: true,
  logLevel: 'info',
});
const bytes = Object.values(result.metafile.outputs).reduce((n, o) => n + o.bytes, 0);
console.log(out + '/ ready (' + (bytes / 1024).toFixed(0) + ' KiB incl. sourcemap). Serve with: npm run serve');
