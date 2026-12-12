import embedded from './server-project.json';
import nativeAxes from '../data/skill-axes';
import {storedProject} from '../editor/projectFormat';
import { validateProject } from './projectValidation';
import {portableBaseline,type ProjectConfig} from './project';
import { modelBytes } from './modelFiles';
import { modelPath } from './importedModel';
import { currentTarget } from './connection';
let root: FileSystemDirectoryHandle | undefined;
let expected = portableBaseline??JSON.stringify(embedded);
async function write(file: FileSystemFileHandle, data: string | ArrayBuffer) {
  const writer = await file.createWritable();
  try {
    await writer.write(data);
    await writer.close();
  } catch (e) {
    await writer.abort().catch(() => {});
    throw e;
  }
}
export async function saveLocalProject(draft: ProjectConfig) {
  const pick = (
    window as Window & { showDirectoryPicker?: (options: object) => Promise<FileSystemDirectoryHandle> }
  ).showDirectoryPicker;
  if (!pick)
    throw Error('本地目录保存需要 localhost 或 HTTPS 的 Chrome / Edge。可在项目服务器面板导出整套草稿。');
  root ??= await pick.call(window, { id: 'dungeonrush-project', mode: 'readwrite' });
  const dir = root;
  const file = await (portableBaseline?dir.getFileHandle('project.json'):dir
    .getDirectoryHandle('src')
    .then((d) => d.getDirectoryHandle('objects'))
    .then((d) => d.getFileHandle('server-project.json')))
    .catch(() => {
      root = undefined;
      throw Error(portableBaseline?'请选择包含 project.json 的还原包目录':'请选择包含 src 和 public 的 DungeonRush 项目目录');
    });
  validateProject(draft);
  const snapshot=storedProject(draft);
  const byId = new Map(nativeAxes.map((a) => [a.id, JSON.stringify(a)]));
  const overlay = { ...snapshot, axes: snapshot.axes.filter((a) => JSON.stringify(a) !== byId.get(a.id)) };
  const next = JSON.stringify(portableBaseline?snapshot:overlay),
    read = async () =>
      JSON.stringify(JSON.parse((await (await file.getFile()).text()).replace(/^\uFEFF/, '')));
  await navigator.locks.request('dungeonrush-editor-project', async () => {
    const current = await read();
    if (current !== expected && current !== next) throw Error('磁盘项目已更新，请先导出当前草稿并重新加载。');
    if (snapshot.models?.length) {
      const models = await (portableBaseline?Promise.resolve(dir):dir.getDirectoryHandle('public'))
        .then((d) => d.getDirectoryHandle('assets', { create: true }))
        .then((d) => d.getDirectoryHandle('models', { create: true }));
      for (const m of snapshot.models) {
        const dst = await models.getFileHandle(m.hash + '.glb', { create: true });
        const digest = async (v: ArrayBuffer) =>
          [...new Uint8Array(await crypto.subtle.digest('SHA-256', v))]
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
        const old = await dst.getFile();
        if (old.size && (await digest(await old.arrayBuffer())) === m.hash) continue;
        const bytes = await modelBytes(m.hash, currentTarget().origin + '/' + modelPath(m.hash));
        if ((await digest(bytes)) !== m.hash) throw Error('模型内容与摘要不符 ' + m.name);
        await write(dst, bytes);
      }
    }
    if ((await read()) !== current) throw Error('保存期间磁盘版本发生了变化');
    await write(file, JSON.stringify(overlay, null, 2) + '\n');
    expected = next;
  });
}
