interface HdAsset {
  path: string;
  bytes: number;
  sha256: string;
}

type Pack = ReadonlyMap<string, Uint8Array>;
const pending = new Map<string, Promise<Pack>>();
let catalog: Promise<Record<string, HdAsset[]>> | undefined;
function getCatalog(){
  return catalog??=readCatalog().catch(error=>{catalog=undefined;throw error;});
}

/** Fetch and decode a single scene texture only when its material is constructed. */
export async function textureUrl(pack:string,name:string) {
  const asset=(await getCatalog())[pack]?.find(a=>a.path===name+'.webp');
  if(!asset || !/^[a-f0-9]{64}$/.test(asset.sha256))throw Error(`Unregistered scene texture ${pack}/${name}`);
  return `./hd/${pack}/${asset.path}?v=${asset.sha256}`;
}

async function readCatalog() {
  const res = await fetch('./hd/index.json', {cache: 'no-cache'});
  if (!res.ok) throw Error('HD catalog unavailable');
  const index = await res.json();
  if (index.version !== 1 || !index.packs || typeof index.packs !== 'object') throw Error('Unknown HD catalog');
  return index.packs as Record<string, HdAsset[]>;
}

/** Optional artwork is shared by concurrent sessions. Incomplete downloads can be retried on re-entry. */
export function loadHdPack(id: string, files?: readonly string[]): Promise<Pack> {
  if (!/^(steppe|crags|tallowgate|ui-skills|ui-status|fx-[a-z0-9-]+)$/.test(id)) return Promise.resolve(new Map());
  const selection = files && new Set(files);
  const key = selection ? id + ':' + [...selection].sort().join(',') : id;
  const cached = pending.get(key);
  if (cached) return cached;
  const job = getCatalog().then(async index => {
    const entries = (index[id] ?? []).filter(asset => !selection || selection.has(asset.path));
    const result = new Map<string, Uint8Array>();
    await Promise.all(entries.map(async asset => {
      if (!/^[a-z0-9_-]+(?:\.[a-z0-9_-]+)+$/.test(asset.path) || !/^[0-9a-f]{64}$/.test(asset.sha256))
        throw Error('Invalid HD entry');
      const res = await fetch(`./hd/${id}/${asset.path}?v=${asset.sha256}`);
      if (!res.ok) throw Error('HD asset unavailable');
      const buffer = await res.arrayBuffer();
      if (buffer.byteLength !== asset.bytes) throw Error('Incomplete HD asset');
      if (globalThis.crypto?.subtle) {
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
        if (Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('') !== asset.sha256)
          throw Error('Mismatched HD asset');
      }
      result.set(asset.path, new Uint8Array(buffer));
    }));
    return result;
  }).catch(() => {
    pending.delete(key);
    return new Map<string, Uint8Array>();
  });
  pending.set(key, job);
  return job;
}
