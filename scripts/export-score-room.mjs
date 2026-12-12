import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const folder = process.argv[2];
if (!folder) throw Error('Provide the existing report directory for the standalone player');
const audio = await readFile('public/assets/audio/dungeon-ensemble.mp3');
const page = await readFile('scripts/score-room.html', 'utf8');
const result = await build({
  entryPoints: ['scripts/score-room.ts'], format: 'iife', bundle: true, minify: true,
  write: false, target: 'es2022',
  define: { EMBEDDED_AUDIO: JSON.stringify('data:audio/mpeg;base64,' + audio.toString('base64')) },
});
const js = result.outputFiles[0].text.replaceAll('</script', '<\\/script');
await writeFile(resolve(folder, 'music.html'), page.replace('/* MUSIC_APP */', () => js));
