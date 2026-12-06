// Production build: bundles src/main.ts and copies public/ into dist/ (static, serve with any file server).
import { build } from 'esbuild';
import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true, filter: (src) => !src.includes('/build') });
const result = await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  outfile: 'dist/build/main.js',
  minify: true,
  sourcemap: true,
  metafile: true,
  logLevel: 'info',
});
const bytes = Object.values(result.metafile.outputs).reduce((n, o) => n + o.bytes, 0);
console.log('dist/ ready (' + (bytes / 1024).toFixed(0) + ' KiB incl. sourcemap). Serve with: npm run serve');
