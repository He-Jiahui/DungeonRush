import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import {assets_lanterntown_navigation as site} from '../../objects/gameplayResources';
import type { StandaloneGraphics, StandaloneScene } from './standalone';
import type { NativeFrame } from '../webgpu/frame';
import type { Settings } from '../../core/types';

export function nativeLanternTown(content:THREE.Scene,frame:NativeFrame,quality:Settings['quality'],effects:(lens:THREE.PerspectiveCamera)=>void):StandaloneScene {
  const abort=new AbortController(),lens=new THREE.PerspectiveCamera();
  const ambient=new THREE.HemisphereLight(0xbfd4ff,0x3a2a1a,1.2);
  content.add(ambient);
  let elapsed=0, town:{camera:THREE.PerspectiveCamera;render(t:number):void;dispose():void}|undefined;
  const overlay=(target:THREE.RenderTarget,mrt:ReturnType<typeof frame.renderer.getMRT>,source:THREE.PerspectiveCamera)=>{
    lens.near=source.near;
    lens.far=source.far;
    lens.coordinateSystem=source.coordinateSystem;
    lens.projectionMatrix.copy(source.projectionMatrix);
    lens.projectionMatrixInverse.copy(source.projectionMatrixInverse);
    frame.drawOverlay(target,mrt,content,lens,()=>effects(lens));
  };
  const ready=import(new URL('hd/fx-native/lanterntown.mjs',document.baseURI).href)
    .then(async mod=>{
      if(abort.signal.aborted)return;
      const opened=await mod.openTown(frame.renderer,quality,abort.signal,overlay,frame.graphics);
      if(abort.signal.aborted)opened.dispose();else town=opened;
    }).catch(error=>{if(!abort.signal.aborted)throw error;});
  void ready.catch(()=>{}); // LAN can enter before its scene has finished streaming.
  return {
    ready,
    draw(camera,dt,t){
      if(!town)return;
      const source=town.camera;
      source.position.copy(camera.position);
      source.position.x+=site.origin[0];
      source.position.z+=site.origin[1];
      source.quaternion.copy(camera.quaternion);
      source.aspect=camera.aspect;
      source.fov=camera.fov;
      source.updateProjectionMatrix();
      lens.position.copy(camera.position);
      lens.quaternion.copy(camera.quaternion);
      lens.fov=source.fov;
      lens.aspect=source.aspect;
      elapsed=t??elapsed+dt;
      town.render(elapsed);
    },
    resize(){/* The scene pass reads the shared renderer's drawing buffer size. */},
    dispose(){abort.abort();town?.dispose();ambient.removeFromParent();}
  };
}

interface TownStream {
  camera:THREE.PerspectiveCamera;
  setGraphics(options:StandaloneGraphics):void;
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
  let graphics:StandaloneGraphics|undefined;
  const source=new URL('scenes/lantern-town.mjs',document.baseURI);
  const streamReady = import(source.href).then(m=>m.createTown(canvas,width,height,graphics?.quality,graphics)).then((town:TownStream)=>{
    if(disposed){town.dispose();return;}
    stream=town;
    if(graphics)town.setGraphics(graphics);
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
    setGraphics(options:StandaloneGraphics){graphics=options;stream?.setGraphics(options);},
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
