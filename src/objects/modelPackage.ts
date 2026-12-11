import { zipSync, unzipSync, strFromU8, strToU8 } from 'fflate';
import { currentTarget } from './connection';
import { activeProject, type ImportedModel } from './project';
import { importedModels, modelPath } from './importedModel';
import type { GameObject } from './catalog';
export async function uploadModel(hash: string, data: ArrayBuffer) {
  const target = currentTarget(),
    headers = new Headers({ 'Content-Type': 'model/gltf-binary' });
  if (target.token) headers.set('Authorization', 'Bearer ' + target.token);
  const response = await fetch(target.origin + '/api/editor/project?model=' + hash, {
    method: 'PUT',
    headers,
    body: data,
    redirect: 'error',
  });
  if (!response.ok) throw Error((await response.json()).error ?? '模型写入失败');
}
interface Pack {
  models?: ImportedModel[];
  objects: GameObject[];
}
export async function packModels(value: Pack) {
  const files: Record<string, Uint8Array> = {};
  const models =
    value.models ??
    [...new Set(value.objects.flatMap((o) => (o.kind === 'unit' ? [o.model] : [])))].flatMap((id) => {
      const m = importedModels.get(id);
      return m ? [m] : [];
    });
  if (!models.length) return;
  for (const m of models) {
    const r = await fetch(currentTarget().origin + '/' + modelPath(m.hash));
    if (!r.ok) throw Error('找不到模型文件 ' + m.name);
    files[m.hash + '.glb'] = new Uint8Array(await r.arrayBuffer());
  }
  files['project.json'] = strToU8(JSON.stringify({ ...value, models }));
  return new Blob([new Uint8Array(zipSync(files, { level: 0 })).buffer], { type: 'application/zip' });
}
export async function readPackage(file: File) {
  if (!file.name.toLowerCase().endsWith('.zip'))
    return JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()));
  if (!files['project.json']) throw Error('缺少 project.json');
  const data = JSON.parse(strFromU8(files['project.json'])) as Pack;
  for (const m of data.models ?? []) {
    if (!/^[a-f0-9]{64}$/.test(m.hash) || m.id !== 'glb.' + m.hash || !files[m.hash + '.glb'])
      throw Error('缺少模型或标识不匹配');
    await uploadModel(m.hash, new Uint8Array(files[m.hash + '.glb']).buffer);
  }
  for (const m of data.models ?? []) importedModels.set(m.id, m);
  activeProject.models = [...importedModels.values()];
  return data;
}
