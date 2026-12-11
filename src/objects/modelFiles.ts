/** Keep imported immutable GLBs available to a static editor between page loads. */
const memory = new Map<string, ArrayBuffer>();
async function database() {
  return await new Promise<IDBDatabase>((ok, fail) => {
    const r = indexedDB.open('dungeonrush-model-files', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('glb');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}
export async function retainModel(hash: string, data: ArrayBuffer) {
  memory.set(hash, data);
  const db = await database();
  try {
    await new Promise<void>((ok, fail) => {
      const tx = db.transaction('glb', 'readwrite');
      tx.objectStore('glb').put(data, hash);
      tx.oncomplete = () => ok();
      tx.onerror = () => fail(tx.error);
      tx.onabort = () => fail(tx.error);
    });
  } finally {
    db.close();
  }
}
export async function storedModel(hash: string) {
  if (memory.has(hash)) return memory.get(hash);
  const db = await database();
  try {
    return await new Promise<ArrayBuffer | undefined>((ok, fail) => {
      const r = db.transaction('glb').objectStore('glb').get(hash);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => fail(r.error);
    });
  } finally {
    db.close();
  }
}
export async function modelBytes(hash: string, url: string) {
  const local = await storedModel(hash).catch(() => undefined);
  if (local) return local;
  const r = await fetch(url);
  if (!r.ok) throw Error('模型文件未找到 ' + hash.slice(0, 12));
  return r.arrayBuffer();
}
