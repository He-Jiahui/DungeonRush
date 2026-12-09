import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import site from '../../../assets/lanterntown/navigation.json';
import type { StandaloneScene } from './standalone';

/** LanternTown's glbtown viewer. The original GLB contains the entire town, baked vertex lighting and panorama. */
export function createLanternTownScene(content: THREE.Scene, renderer: THREE.WebGLRenderer): StandaloneScene {
  const decoder=new DRACOLoader().setDecoderPath(new URL('scenes/',document.baseURI).href).setWorkerLimit(2);
  const loader=new GLTFLoader().setDRACOLoader(decoder);
  const environment=new THREE.Scene();
  environment.background=new THREE.Color(0x070a14);
  environment.add(content);
  const ambient=new THREE.HemisphereLight(0xbfd4ff,0x3a2a1a,1.2);
  environment.add(ambient);
  let disposed=false, failure:unknown;
  const root=new THREE.Group();
  root.position.set(-site.origin[0],0,-site.origin[1]);
  environment.add(root);
  function release(model:THREE.Object3D){
    const materials=new Set<THREE.Material>(), textures=new Set<THREE.Texture>();
    model.traverse(o=>{
      if(!(o instanceof THREE.Mesh))return;
      o.geometry.dispose();
      for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);
    });
    for(const m of materials){
      for(const v of Object.values(m))if(v instanceof THREE.Texture)textures.add(v);
      m.dispose();
    }
    for(const t of textures){t.dispose();t.source.data?.close?.();}
  }
  loader.loadAsync(new URL('scenes/lantern-town-best.glb',document.baseURI).href).then(gltf=>{
    if(disposed){release(gltf.scene);return;}
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(o=>{if(o instanceof THREE.Mesh)o.matrixAutoUpdate=false;});
    root.add(gltf.scene);
  }).catch(e=>{if(!disposed)failure=e;});
  const lens=new THREE.PerspectiveCamera(62,1,.08,1500);
  return {
    draw(camera){
      if(failure)throw failure;
      lens.position.copy(camera.position);
      lens.quaternion.copy(camera.quaternion);
      lens.aspect=camera.aspect;
      lens.fov=camera.fov;
      lens.updateProjectionMatrix();
      const exposure=renderer.toneMappingExposure,tone=renderer.toneMapping;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=.72;
      try{renderer.render(environment,lens);}
      finally{renderer.toneMappingExposure=exposure;renderer.toneMapping=tone;}
    },
    resize(){},
    dispose(){
      disposed=true;
      environment.remove(content);
      release(root);
      decoder.dispose();
    },
  };
}
