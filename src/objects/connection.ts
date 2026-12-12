import { portableBaseline, selectProject, type ProjectConfig } from './project';
const key = 'dr.editor.connection.v1';
interface Target {
  origin: string;
  token: string;
}
interface Snapshot {
  draft?: boolean;
  project: ProjectConfig;
  etag: string;
}
export let importedDraft = false;
let target: Target = { origin: location.origin, token: '' };
try {
  const saved = sessionStorage.getItem(key);
  if (saved) target = JSON.parse(saved);
} catch {
  /* Local mode also works without browser storage. */
}
export let remoteRevision = '';
export let connectionMessage = '';
export const currentTarget = () => ({ ...target });
export function serverOrigin(text: string) {
  const u = new URL(text || location.origin);
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password)
    throw Error('请输入 HTTP(S) 服务器地址');
  return u.origin;
}
async function call(t: Target, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (t.token) headers.set('Authorization', 'Bearer ' + t.token);
  // Local reads assemble the entire native library from individual files before returning an ETag.
  const local=['localhost','127.0.0.1','[::1]'].includes(new URL(t.origin).hostname);
  const r = await fetch(t.origin + '/api/editor/project', {
    ...init,
    headers,
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
    // Local reads assemble the library before returning; writes wait for the server's 90 s validation deadline.
    signal: AbortSignal.timeout(init.method === 'PUT' ? 110000 : local ? 45000 : 10000),
  });
  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    throw Object.assign(Error(body.error ?? `服务器返回 HTTP ${r.status}`), { status: r.status });
  }
  const etag = r.headers.get('etag');
  if (!etag) throw Error('此地址没有可用的配置服务');
  return { r, etag };
}
export async function fetchProject(t: Target): Promise<Snapshot> {
  const { r, etag } = await call(t);
  const project = await r.json();
  if (project.version !== 1 || !Array.isArray(project.axes) || !Array.isArray(project.objects))
    throw Error('服务器配置格式不兼容');
  return { etag, project };
}
// Keep the loaded snapshot across a page reinitialization so custom classes and previews start from a clean registry.
async function handoff(action: 'get' | 'put' | 'delete', id: string, value?: Snapshot) {
  const db = await new Promise<IDBDatabase>((ok, fail) => {
    const r = indexedDB.open('dr-editor-handoff', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('snapshots');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
  try {
    return await new Promise<Snapshot | undefined>((ok, fail) => {
      const tx = db.transaction('snapshots', 'readwrite'),
        store = tx.objectStore('snapshots');
      const r = action === 'get' ? store.get(id) : action === 'put' ? store.put(value, id) : store.delete(id);
      tx.oncomplete = () => ok(r.result as Snapshot | undefined);
      tx.onabort = () => fail(tx.error);
      tx.onerror = () => fail(tx.error);
    });
  } finally {
    db.close();
  }
}
export async function activate(t: Target, snapshot: Snapshot) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
  await handoff('put', id, snapshot);
  sessionStorage.setItem(key, JSON.stringify(t));
  sessionStorage.setItem(key + '.pending', id);
  location.reload();
}
export async function rememberDeleted(snapshot:Snapshot){
  await handoff('put','deleted-asset',snapshot);sessionStorage.setItem('dr.asset-delete.undo','available');
}
export async function undoDeleted(){
  const snapshot=await handoff('get','deleted-asset');
  if(!snapshot)throw Error('没有可恢复的删除记录');
  sessionStorage.removeItem('dr.asset-delete.undo');await activate(target,{...snapshot,etag:remoteRevision});
}
export async function bootConnection() {
  try {
    let data: Snapshot | undefined;
    const pending = sessionStorage.getItem(key + '.pending');
    if (pending) {
      data = await handoff('get', pending);
      await handoff('delete', pending);
      sessionStorage.removeItem(key + '.pending');
    }
    if(!data&&portableBaseline&&!sessionStorage.getItem(key)){connectionMessage='已加载还原包中的 project.json';return;}
    data ??= await fetchProject(target);
    remoteRevision = data.etag;
    selectProject(data.project);
    importedDraft = !!data.draft;
    connectionMessage = importedDraft ? '已导入整套草稿' : '已加载服务器配置';
  } catch (e) {
    const err = e as Error & { status?: number };
    if (err.status !== 404) connectionMessage = '服务器未连接 · ' + err.message;
  }
}
export async function putProject(project: import('../editor/projectFormat').StoredProject) {
  if (!remoteRevision) throw Error('请先连接并加载服务器配置');
  const { etag } = await call(target, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'If-Match': remoteRevision },
    body: JSON.stringify(project),
  });
  remoteRevision = etag;
  const content=project.gameplay||project.worldContent||project.replacements?.length||project.statuses?.length;
  const assets=project.models?.length||project.equipment?.length||project.equipmentReplacements?.length||project.motions?.length||project.battleAssets||project.modelAssets?.length||project.motionAssets?.length;
  if(!project.notifyClasses&&!content&&!assets)return;
  const snapshot=await fetchProject(target);
  if(project.notifyClasses&&JSON.stringify(snapshot.project.notifyClasses)!==JSON.stringify(project.notifyClasses))
    throw Error('配置服务未保存通知类');
  if(content){
    if(JSON.stringify(snapshot.project.gameplay)!==JSON.stringify(project.gameplay)||JSON.stringify(snapshot.project.worldContent)!==JSON.stringify(project.worldContent)||JSON.stringify(snapshot.project.statuses??[])!==JSON.stringify(project.statuses??[])||JSON.stringify(snapshot.project.replacements)!==JSON.stringify(project.replacements))throw Error('配置服务没有保存资产替换记录，请更新服务后重试。');
  }
  if(assets){
    if(JSON.stringify(snapshot.project.motionAssets??[])!==JSON.stringify(project.motionAssets??[])||JSON.stringify(snapshot.project.modelAssets??[])!==JSON.stringify(project.modelAssets??[])||JSON.stringify(snapshot.project.battleAssets)!==JSON.stringify(project.battleAssets)||JSON.stringify(snapshot.project.motions??[])!==JSON.stringify(project.motions??[])||JSON.stringify(snapshot.project.models??[])!==JSON.stringify(project.models??[])||
       JSON.stringify(snapshot.project.equipmentReplacements??[])!==JSON.stringify(project.equipmentReplacements??[])||JSON.stringify(snapshot.project.equipment??[])!==JSON.stringify(project.equipment??[]))throw Error('当前配置服务没有保存全部资产字段，请重启项目开发服务后再保存。草稿仍在编辑器中。');
  }
}
