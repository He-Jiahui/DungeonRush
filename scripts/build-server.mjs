import { build } from 'esbuild';
import { lanDefines } from './lan-compatibility.mjs';
import { execFileSync } from 'node:child_process';
import { readFile, mkdir } from 'node:fs/promises';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const version =
  pkg.version + '+' + execFileSync('git', ['rev-parse', '--short=12', 'HEAD'], { encoding: 'utf8' }).trim();
await mkdir('dist-lan', { recursive: true });
const r = await build({
  entryPoints: ['src/server/main.ts'],
  outfile: 'dist-lan/server.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node24',
  sourcemap: true,
  minify: true,
  metafile: true,
  define: {
    ...await lanDefines(),
    BUILD_ID: JSON.stringify(version),
    'process.env.WS_NO_BUFFER_UTIL': '"1"',
    'process.env.WS_NO_UTF_8_VALIDATE': '"1"',
  },
  banner: {
    js: "import {createRequire as __createRequire} from 'node:module'; const require=__createRequire(import.meta.url);",
  },
});
for (const file of Object.keys(r.metafile.inputs))
  if ((/node_modules\/three\//.test(file) && !/node_modules\/three\/src\/math\/(Vector3|Quaternion|MathUtils)\.js$/.test(file)) || /src\/(ui|view|input|audio)\//.test(file))
    throw Error('Server unexpectedly includes ' + file);
for (const out of Object.values(r.metafile.outputs))
  for (const dep of out.imports)
    if (dep.external && !process.getBuiltinModule(dep.path)) throw Error('Unbundled dependency: ' + dep.path);
console.log(
  `Built ${version}: ${Object.keys(r.metafile.inputs).length} modules; no browser modules or external packages.`,
);
