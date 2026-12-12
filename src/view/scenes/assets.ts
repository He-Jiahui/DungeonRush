import * as THREE from 'three';
import type { Disposer } from '../util';
import {assets_route_textures as routeTextures} from '../../objects/gameplayResources';
import {textureUrl} from '../hdPacks';
const texturePacks=new Map(Object.entries(routeTextures).flatMap(([id,names])=>names.map(n=>[n,id] as const)));

// Textures belong to the session; the browser may cache the source bytes across runs.
const maps = new WeakMap<Disposer, Map<string, THREE.Texture>>();
const pending = new Set<Promise<unknown>>();
// Only jobs registered while building this scene belong to its entry barrier.
// The editor can still wait for all pending previews via sceneryReady().
let building: Promise<unknown>[] | undefined;
export function collectSceneAssets(build: () => void) {
  const previous = building;
  const jobs: Promise<unknown>[] = [];
  building = jobs;
  try { build(); } finally { building = previous; }
  return jobs;
}
export function track<T>(job: Promise<T>, required = true): Promise<T> {
  if (required) building?.push(job);
  pending.add(job);
  job.then(
    () => pending.delete(job),
    () => pending.delete(job),
  );
  return job;
}
export async function sceneryReady() {
  await Promise.all([...pending]);
}
export function picture(d: Disposer, name: string, data = false, fallback?: string | false) {
  let cache = maps.get(d);
  if (!cache) maps.set(d, (cache = new Map()));
  const old = cache.get(name);
  if (old) return old;
  const t = d.add(new THREE.Texture());
  cache.set(name, t);
  t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (typeof Image !== 'undefined') {
    void track((async()=>{
      async function decode(key:string){
        const img=new Image(),id=texturePacks.get(key);
        img.src=id?await textureUrl(id,key):`./scenes/${key}.webp`;
        await img.decode();return img;
      }
      let img:HTMLImageElement;
      try{img=await decode(name);}catch(error){
        if(fallback===false)return; // Optional detail with an in-shader fallback.
        if(!fallback)throw error;
        img=await decode(fallback);
      }
      if(t.userData.detailImage)return;
      t.image=img;
      t.needsUpdate=true;
    })()).catch((e) => console.error('Scene texture:', name, e));
  }
  return t;
}
export function batch(
  root: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  matrices: THREE.Matrix4[],
  shadow = true,
) {
  if (!matrices.length) return;
  const m = new THREE.InstancedMesh(geometry, material, matrices.length);
  matrices.forEach((v, i) => m.setMatrixAt(i, v));
  m.castShadow = shadow;
  m.receiveShadow = true;
  root.add(m);
  return m;
}
export function pose(x: number, y: number, z: number, yaw = 0, s = 1) {
  return new THREE.Matrix4()
    .makeRotationY(yaw)
    .scale(new THREE.Vector3(s, s, s))
    .setPosition(x, y, z);
}

/** Include this mesh when the native renderer compiles the entry draw list. */
export function prewarmOnEntry(mesh: THREE.Mesh | undefined): void {
  if (mesh) mesh.userData.prewarmOnEntry = true;
}
