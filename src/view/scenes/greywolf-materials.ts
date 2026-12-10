import * as THREE from 'three';
import { gunzipSync } from 'three/addons/libs/fflate.module.js';

// Keep decoded, immutable texels between runs. GPU textures still belong to the session.
const decoded = new Map<string, Uint8Array>();
const byteLimit = 96 * 1024 * 1024;
let cachedBytes = 0;
function remember(key: string, bytes: Uint8Array) {
  cachedBytes -= decoded.get(key)?.byteLength ?? 0;
  decoded.delete(key);
  decoded.set(key, bytes);
  cachedBytes += bytes.byteLength;
  while (cachedBytes > byteLimit) {
    const [oldest, data] = decoded.entries().next().value!;
    decoded.delete(oldest);
    cachedBytes -= data.byteLength;
  }
}

/** Stream the donor's baked RGBA targets. Both alpha channels contain material data. */
export class GreyWolfMaterials {
  private readonly controller = new AbortController();
  private readonly pending = new Set<Promise<void>>();
  private readonly textures: THREE.DataTexture[] = [];

  readonly load = (name: string, size: number, anisotropy: number) => {
    const make = (pixel: number[], colorSpace: string) => {
      const texture = new THREE.DataTexture(Uint8Array.from(pixel), 1, 1);
      texture.colorSpace = colorSpace;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true;
      texture.anisotropy = anisotropy;
      texture.needsUpdate = true;
      this.textures.push(texture);
      return texture;
    };
    const t0 = make([128,128,128,255], THREE.SRGBColorSpace);
    const t1 = make([128,128,200,0], THREE.NoColorSpace);
    const job = this.read(name, size, [t0,t1]);
    this.pending.add(job);
    job.then(() => this.pending.delete(job), error => {
      if (!this.controller.signal.aborted) console.error('Dungeon material', name, error);
    });
    return {t0,t1,size};
  };

  private async read(name: string, size: number, textures: THREE.DataTexture[]) {
    const key = `${name}-${size}`;
    const bytes = decoded.get(key) ?? await this.decode(key, size);
    if (!bytes || this.controller.signal.aborted) return;
    remember(key, bytes);
    const length = size * size * 4;
    textures.forEach((texture, i) => {
      texture.dispose();
      texture.image = {data:bytes.subarray(i * length, (i + 1) * length), width:size, height:size};
      texture.needsUpdate = true;
    });
  }

  private async decode(key: string, size: number) {
    const response = await fetch(`./hd/greywolf-materials/${key}.gz`, {signal:this.controller.signal});
    if (!response.ok) throw Error(`Material ${key} returned HTTP ${response.status}`);
    const packed = new Uint8Array(await response.arrayBuffer());
    const bytes = packed[0] !== 0x1f || packed[1] !== 0x8b ? packed : typeof DecompressionStream === 'function'
      ? new Uint8Array(await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
      : gunzipSync(packed);
    const stride = size * 4, length = size * stride;
    if (bytes.length !== length * 2) throw Error(`Incomplete material ${key}`);
    let slice = performance.now();
    for (let row = 0; row < 2 * size; row++) {
      const end = (row + 1) * stride;
      for (let i = end - stride + 4; i < end; i++) bytes[i] += bytes[i-4];
      if (row % 64 === 0 && performance.now() - slice > 5) {
        await new Promise(resolve => setTimeout(resolve, 0));
        slice = performance.now();
        if (this.controller.signal.aborted) return;
      }
    }
    return bytes;
  }

  async ready() { await Promise.all(this.pending); }

  dispose() {
    this.controller.abort();
    for (const texture of this.textures) texture.dispose();
    this.textures.length = 0;
    this.pending.clear();
  }
}
