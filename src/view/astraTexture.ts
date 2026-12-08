import * as THREE from 'three';
import { astraUrl } from '../art/astra';
import { track } from './scenes/assets';
import type { Disposer } from './util';

export type ArtMap = ReturnType<typeof artMap>;
/** The source material renders unchanged until the optional color layer has decoded. */
export function artMap(owner: Disposer, key: 'overlay.road' | 'overlay.sky' | 'overlay.frost') {
  const texture = owner.add(new THREE.Texture());
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  if (key !== 'overlay.sky') texture.wrapT = THREE.RepeatWrapping;
  const ready = { value: 0 };
  let disposed = false;
  owner.add({ dispose() { disposed = true; ready.value = 0; } });
  const url = astraUrl(key);
  if (url && typeof Image !== 'undefined') {
    const image = new Image();
    image.src = url;
    void track(image.decode().then(() => {
      if (disposed) return;
      texture.image = image;
      texture.needsUpdate = true;
      ready.value = 1;
    }).catch(() => { /* Keep the original lighting, terrain or actor finish. */ }));
  }
  return { texture, ready };
}
