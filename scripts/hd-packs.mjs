import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const hdIndexPath = 'hd/index.json';
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');

/** These directories contain only optional game data. Never include the reference checkouts. */
export async function hdIndex(root = 'public/hd') {
  const packs = {};
  const directories = await readdir(root, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const directory of directories.sort((a, b) => a.name.localeCompare(b.name))) {
    const id = directory.name;
    if (id === 'index.json' && directory.isFile()) continue;
    if (!directory.isDirectory() || !/^(greywolf-materials|steppe|crags|steppe-textures|crags-textures|tallowgate|golden-line|ui-skills|ui-status|fx-[a-z0-9-]+)$/.test(id))
      throw Error(`Unexpected HD pack: ${id}`);
    const entries = await readdir(join(root, id), { withFileTypes: true });
    packs[id] = await Promise.all(entries.sort((a,b) => a.name.localeCompare(b.name)).map(async entry => {
      const nativeModule = id === 'fx-native' && /^[a-z0-9-]+\.(mjs|jpg)$/.test(entry.name);
      const goldenModule = id === 'golden-line' && ['index.html','frame.mjs','player.mjs','audio-bank-worker.js','terrain-worker.js'].includes(entry.name);
      if (!entry.isFile() || (!nativeModule && !goldenModule && !/^[a-z0-9_-]+(?:\.[a-z0-9_-]+)*\.(webp|png|bin|json|ktx2|glb|gz)$/.test(entry.name)))
        throw Error(`Unexpected HD asset: ${id}/${entry.name}`);
      const bytes = await readFile(join(root, id, entry.name));
      if (!bytes.length) throw Error(`Empty HD asset: ${id}/${entry.name}`);
      return { path: entry.name, bytes: bytes.length, sha256: digest(bytes) };
    }));
  }
  return { version: 1, packs };
}

export const hdFiles = index => [hdIndexPath, ...Object.entries(index.packs).flatMap(
  ([id, files]) => files.map(file => `hd/${id}/${file.path}`)
)];

export async function writeHdIndex(output) {
  const index = await hdIndex();
  await mkdir(join(output, 'hd'), {recursive: true});
  await writeFile(join(output, hdIndexPath), JSON.stringify(index) + '\n');
}
