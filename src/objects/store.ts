import type { GameObject } from './catalog';
import { revision } from './library';
let expected = revision;
const digest = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
async function write(h: FileSystemFileHandle, text: string) {
  const w = await h.createWritable();
  await w.write(text);
  await w.close();
}
/** Write immutable object revisions first. Publishing one index atomically makes the set visible to builds. */
export async function storeObjects(dir: FileSystemDirectoryHandle, objects: GameObject[]) {
  const index = await dir.getFileHandle('library.ts');
  const read = async () => await (await index.getFile()).text();
  const current = await read();
  if (!current.includes(`export const revision='${expected}';`))
    throw Error('磁盘对象库已更新，请先导出草稿并刷新');
  const folder = await dir.getDirectoryHandle('definitions', { create: true }),
    imports: string[] = [];
  for (const [i, o] of [...objects]
    .sort((a, b) => (a.kind + '/' + a.id).localeCompare(b.kind + '/' + b.id))
    .entries()) {
    const text = JSON.stringify(o, null, 2) + '\n',
      hash = await digest(text),
      name = `${o.kind}-${o.id.replace(/[^\w.-]/g, '_')}-${hash.slice(0, 16)}.json`;
    const h = await folder.getFileHandle(name, { create: true });
    if ((await (await h.getFile()).text()) !== text) await write(h, text);
    imports.push(`import o${i} from './definitions/${name}';`);
  }
  const next = await digest(imports.join('\n'));
  if ((await read()) !== current) throw Error('保存冲突，请重新载入');
  await write(
    index,
    imports.join('\n') +
      `\nexport const revision='${next}';\nexport default [${imports.map((_, i) => 'o' + i).join(',')}];\n`,
  );
  expected = next;
}
