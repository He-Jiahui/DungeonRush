// Watch and serve public/ on the LAN (override the default port with PORT).
import { iconFiles } from './icon-files.mjs';
import { cp, mkdir } from 'node:fs/promises';
import { context } from 'esbuild';
import { writeHdIndex } from './hd-packs.mjs';

await mkdir('public/assets/icons', { recursive: true });
await Promise.all(iconFiles.map(file => cp(file, 'public/' + file)));
const port = Number(process.env.PORT || 5173);
const ctx = await context({
  entryPoints: { main: 'src/main.ts', 'skill-timeline': 'src/timeline/editor.ts' },
  plugins: [{ name: 'hd-index', setup(build) { build.onStart(() => writeHdIndex('public')); } }],
  bundle: true,
  define:{DUNGEONRUSH_PAGES:"false"},

  format: 'esm',
  target: 'es2022',
  outdir: 'public/build',
  sourcemap: true,
  logLevel: 'info',
});
await ctx.watch();
await ctx.serve({ servedir: 'public', port, host: '0.0.0.0' });
