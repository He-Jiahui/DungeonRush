import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import site from '../../../assets/lanterntown/navigation.json';
import type { StandaloneScene } from './standalone';

interface TownStream {
  camera:THREE.PerspectiveCamera;
  render(time:number):void;
  settle(time:number):Promise<void>;
  resize(width:number,height:number):void;
  dispose():void;
}
/** The original town runtime draws the colour plate. Its finest geometry supplies combat occlusion. */
export function createLanternTownScene(content: THREE.Scene, renderer: THREE.WebGLRenderer): StandaloneScene {
  const decoder=new DRACOLoader().setDecoderPath(new URL('scenes/',document.baseURI).href).setWorkerLimit(2);
  const loader=new GLTFLoader().setDRACOLoader(decoder);
  const environment=new THREE.Scene();
  environment.background=new THREE.Color(0x070a14);
  const ambient=new THREE.HemisphereLight(0xbfd4ff,0x3a2a1a,1.2);
  environment.add(ambient);
  let disposed=false, failure:unknown;
  const canvas=document.createElement('canvas');
  let plate:THREE.CanvasTexture|undefined;
  let width=renderer.domElement.width,height=renderer.domElement.height,clock=0,stream:TownStream|undefined;
  const source=new URL('scenes/lantern-town.mjs',document.baseURI);
  const streamReady = import(source.href).then(m=>m.createTown(canvas,width,height)).then((town:TownStream)=>{
    if(disposed){town.dispose();return;}
    stream=town;
    town.resize(width,height);
    // The native engine has already claimed this canvas. Present its WebGPU
    // surface directly beneath combat instead of re-uploading it to GL each frame.
    if (renderer.domElement.parentElement && canvas.getContext('webgpu')) {
      canvas.dataset.sceneBackend = 'webgpu';
      canvas.setAttribute('aria-hidden','true');
      canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      renderer.domElement.before(canvas);
      environment.background=null;
    } else {
      plate=new THREE.CanvasTexture(canvas);
      plate.colorSpace=THREE.SRGBColorSpace;
      plate.generateMipmaps=false;
      plate.minFilter=plate.magFilter=THREE.NearestFilter;
      environment.background=plate;
    }
    if(root.children.length)environment.add(content);
  }).catch(e=>{if(!disposed)failure=e;});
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
  const modelReady = loader.loadAsync(new URL('scenes/lantern-town-best.glb',document.baseURI).href).then(gltf=>{
    if(disposed){release(gltf.scene);return;}
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(o=>{if(o instanceof THREE.Mesh){
      o.matrixAutoUpdate=false;
      for(const m of Array.isArray(o.material)?o.material:[o.material])m.colorWrite=false;
      o.renderOrder=-100;
    }});
    root.add(gltf.scene);
    if(stream)environment.add(content);
  }).catch(e=>{if(!disposed)failure=e;});
  const lens=new THREE.PerspectiveCamera(62,1,.08,1500);
  const stage={
    ready: Promise.all([streamReady, modelReady]),
    async settle(){await stream?.settle(clock);},
    draw(camera:THREE.PerspectiveCamera,dt:number,worldTime?:number){
      if(failure)throw failure;
      if(!stream)return;
      lens.position.copy(camera.position);
      lens.quaternion.copy(camera.quaternion);
      lens.aspect=camera.aspect;
      lens.fov=camera.fov;
      lens.updateProjectionMatrix();
      const native=stream.camera;
      native.position.copy(lens.position);native.position.x+=site.origin[0];native.position.z+=site.origin[1];
      native.quaternion.copy(lens.quaternion);native.fov=lens.fov;native.aspect=lens.aspect;native.updateProjectionMatrix();
      clock=worldTime??clock+dt;stream.render(clock);
      if(plate)plate.needsUpdate=true;
      const exposure=renderer.toneMappingExposure,tone=renderer.toneMapping;
      renderer.toneMapping=THREE.NoToneMapping;
      renderer.toneMappingExposure=1;
      const alpha=renderer.getClearAlpha();
      if(!plate)renderer.setClearAlpha(0);
      try{renderer.render(environment,lens);}
      finally{if(!plate)renderer.setClearAlpha(alpha);renderer.toneMappingExposure=exposure;renderer.toneMapping=tone;}
    },
    resize(){width=renderer.domElement.width;height=renderer.domElement.height;stream?.resize(width,height);},
    dispose(){
      disposed=true;
      environment.remove(content);
      release(root);
      decoder.dispose();
      stream?.dispose();plate?.dispose();canvas.remove();
    },
  };
  return stage;
}
