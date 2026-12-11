import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import {storedModel} from './modelFiles';
import { activeProject, embeddedClipIndex, type ImportedModel } from './project';
export const importedModels = new Map((activeProject.models ?? []).map((m) => [m.id, m]));
const cached = new Map<string, Promise<GLTF>>();
export const modelPath = (hash: string) => `assets/models/${hash}.glb`;
let sourceBase = '';
export function modelServer(origin: string) {
  sourceBase = origin + '/';
}
export async function importModel(file: File, store: (hash: string, data: ArrayBuffer) => Promise<void>) {
  const data = await file.arrayBuffer(),
    hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), (n) =>
      n.toString(16).padStart(2, '0'),
    ).join('');
  const id = 'glb.' + hash;
  const existing = importedModels.get(id);
  if (existing) { await store(hash, data); return existing; }
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => {
    if (url.startsWith('blob:') || url.startsWith('data:')) return url;
    throw Error('请将纹理与缓冲区嵌入 GLB');
  });
  const gltf = await new GLTFLoader(manager).parseAsync(data, '');
  await store(hash, data);
  const model: ImportedModel = {
    id,
    hash,
    bones:[],
    name: file.name.replace(/\.glb$/i, ''),
    motions: gltf.animations.map((a, i) => ({
      id: `${id}/${i}`,
      name: a.name || `动作 ${i + 1}`,
      duration: a.duration,
    })),
  };
  gltf.scene.traverse(node=>{if(node instanceof THREE.Bone&&node.name&&!model.bones!.includes(node.name))model.bones!.push(node.name);});
  importedModels.set(id, model);
  cached.set(hash, Promise.resolve(gltf));
  return model;
}
export async function instantiateModel(model: ImportedModel) {
  let load = cached.get(model.hash);
  if (!load) {
    load = new GLTFLoader().loadAsync(sourceBase + modelPath(model.hash)).catch(async err=>{
      const bytes=await storedModel(model.hash);if(!bytes)throw err;return new GLTFLoader().parseAsync(bytes,'');
    });
    cached.set(model.hash, load);
    load.catch(() => cached.delete(model.hash));
  }
  const gltf = await load,
    root = clone(gltf.scene),
    mixer = new THREE.AnimationMixer(root);
  const bones: THREE.Bone[] = [];
  root.traverse((o) => {
    if (o instanceof THREE.Bone) bones.push(o);
  });
  let current: THREE.AnimationAction | undefined;
  function action(id: string,blend=.1) {
    if (!model.motions.some(m => m.id === id)) return;
    const clip = gltf.animations[embeddedClipIndex(model.id, id)];
    if (!clip) return;
    const next = mixer.clipAction(clip);
    if (next !== current) {
      if(blend>0)current?.fadeOut(blend);else current?.stop();
      next.reset();if(blend>0)next.fadeIn(blend);next.play();
      current = next;
    }
    return next;
  }
  const roots = bones.filter((b) => !(b.parent instanceof THREE.Bone)),
    rest = roots.map((b) => b.position.clone());
  return {
    root,
    bones,
    roots,
    rest,
    mixer,
    action,
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      root.removeFromParent();
      root.traverse((o) => {
        if (o instanceof THREE.SkinnedMesh) o.skeleton.dispose();
      });
    },
  };
}
