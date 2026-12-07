// Production build: bundles src/main.ts and copies public/ into dist/ (static, serve with any file server).
import { build } from 'esbuild';
import { cp, mkdir, rm } from 'node:fs/promises';

// DR_DIST lets parallel jobs build into their own directory (default dist/)
const out = process.env.DR_DIST || 'dist';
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
