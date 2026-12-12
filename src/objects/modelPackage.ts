import { zipSync, unzipSync, strFromU8, strToU8 } from 'fflate';
import { currentTarget,remoteRevision } from './connection';
import {retainModel,modelBytes} from './modelFiles';
import { activeProject, type ImportedModel } from './project';
import { importedModels, modelPath } from './importedModel';
import type { GameObject } from './catalog';
import {modelRecords,putModel,sourceModel,type ModelRecord} from './modelCatalog';
import {nativeMotionRecords,installNativeMotion,type NativeMotionRecord} from '../timeline/assets';
import {bakedMotions,motionSamples,type BakedMotion} from './motionData';
export async function uploadModel(hash: string, data: ArrayBuffer) {
  if(!remoteRevision){await retainModel(hash,data);return;}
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
  motionAssets?:NativeMotionRecord[];
  modelAssets?:ModelRecord[];
  motions?:BakedMotion[];
  models?: ImportedModel[];
  objects: GameObject[];
}
export async function packModels(value: Pack) {
  const files: Record<string, Uint8Array> = {};
  const used=new Set(value.objects.flatMap(o=>o.kind==='skill'?o.axis.clips.filter(c=>c.kind==='motion').map(c=>c.asset):
    o.kind==='unit'?[...Object.values(o.motions),...o.animation?.states.flatMap(s=>s.motion?[s.motion.id]:[])??[]]:[]));
  const motions=value.motions??[...bakedMotions.values()].filter(m=>used.has(m.id));
  for(const m of motions)used.add(m.source);
  const motionAssets=value.motionAssets??[...nativeMotionRecords.values()].filter(m=>used.has(m.id));
  const modelIds=new Set([...value.objects.flatMap(o=>o.kind==='unit'?[o.model]:[]),...motions.map(m=>m.target),...[...used].map(id=>id.split('/')[0])]);
  const records=new Map<string,ModelRecord>();
  for(const id of modelIds){
    let record=modelRecords.get(id);
    while(record&&!records.has(record.id)){records.set(record.id,record);record=record.source?modelRecords.get(record.source.id):undefined;}
  }
  const modelAssets=value.modelAssets??[...records.values()];
  const models =
    value.models ??
    [...new Set([...modelIds].map(id=>sourceModel(id)))].flatMap((id) => {
      const m = importedModels.get(id);
      return m ? [m] : [];
    });
  if (!models.length&&!motions.length&&!modelAssets.length&&!motionAssets.length) return;
  for (const m of models) {
    files[m.hash + '.glb'] = new Uint8Array(await modelBytes(m.hash,currentTarget().origin + '/' + modelPath(m.hash)));
  }
  files['project.json'] = strToU8(JSON.stringify({ ...value, models,motions,modelAssets,motionAssets }));
  return new Blob([new Uint8Array(zipSync(files, { level: 0 })).buffer], { type: 'application/zip' });
}
export async function readPackage(file: File) {
  if (!file.name.toLowerCase().endsWith('.zip'))
    return JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
  const packed=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:entry=>/^(?:\.\/)?(?:project\.json|(?:assets\/models\/)?[a-f0-9]{64}\.glb)$/.test(entry.name)});
  const files=Object.fromEntries(Object.entries(packed).map(([path,bytes])=>[path.split('/').at(-1)!,bytes]));
  if (!files['project.json']) throw Error('缺少 project.json');
  const data = JSON.parse(strFromU8(files['project.json'])) as Pack;
  for(const m of data.motions??[])motionSamples(m);
  for (const m of data.models ?? []) {
    if (!/^[a-f0-9]{64}$/.test(m.hash) || m.id !== 'glb.' + m.hash || !files[m.hash + '.glb'])
      throw Error('缺少模型或标识不匹配');
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(files[m.hash+'.glb']).buffer)),b=>b.toString(16).padStart(2,'0')).join('');
    if(digest!==m.hash)throw Error('模型内容哈希不匹配 '+m.id);
  }
  for(const m of data.models??[]){
    await uploadModel(m.hash,new Uint8Array(files[m.hash+'.glb']).buffer);
  }
  // Whole projects initialize all registries after the import is accepted.
  if('axes' in data)return data;
  for (const m of data.models ?? []) importedModels.set(m.id, m);
  activeProject.models = [...importedModels.values()];
  for(const m of data.modelAssets??[])putModel(m);
  for(const m of data.motionAssets??[])installNativeMotion(m);
  activeProject.motionAssets=[...nativeMotionRecords.values()];
  for(const m of data.motions??[])bakedMotions.set(m.id,m);
  activeProject.motions=[...bakedMotions.values()];
  return data;
}
