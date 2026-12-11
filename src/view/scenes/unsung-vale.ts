import * as THREE from 'three';
import {ShaderChunk} from 'three';
import type { StandaloneGraphics, StandaloneScene } from './standalone';
import {assets_unsung_vale_navigation as navigation} from '../../objects/gameplayResources';
import {hostTargetVersion} from '../vfx/hostRasterState';
import type {NativeFrame} from '../webgpu/frame';
import type {Settings} from '../../core/types';

export function nativeUnsungVale(content:THREE.Scene,frame:NativeFrame,quality:Settings['quality'],effects:(c:THREE.PerspectiveCamera)=>void):StandaloneScene{
  const abort=new AbortController(),lens=new THREE.PerspectiveCamera();
  const sun=new THREE.DirectionalLight(0xffddab,2.4),sky=new THREE.HemisphereLight(0xe4edff,0x686743,1.4);
  sun.position.set(70,100,60);content.add(sun,sky);
  let valley:{camera:THREE.PerspectiveCamera;render(dt:number):void;dispose():void}|undefined;
  function overlay(target:THREE.RenderTarget,cam:THREE.PerspectiveCamera,water:()=>void){
    lens.near=cam.near;lens.far=cam.far;lens.coordinateSystem=cam.coordinateSystem;
    lens.projectionMatrix.copy(cam.projectionMatrix);lens.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    frame.drawOverlay(target,null,content,lens,()=>effects(lens),water);
  }
  const ready=import(new URL('hd/fx-native/unsungvale.mjs',document.baseURI).href).then(async mod=>{
    if(abort.signal.aborted)return;
    const next=await mod.openNativeVale(frame.renderer,quality,abort.signal,overlay,(work:()=>Promise<unknown>)=>frame.enqueueWarm(work),frame.graphics);
    if(abort.signal.aborted)next.dispose();else valley=next;
  }).catch(error=>{if(!abort.signal.aborted)throw error;});
  void ready.catch(()=>{});
  return {ready,draw(camera,dt){
    if(!valley)return;
    lens.position.copy(camera.position);lens.quaternion.copy(camera.quaternion);
    lens.aspect=camera.aspect;lens.fov=camera.fov;
    const source=valley.camera;
    source.position.copy(lens.position);source.position.x+=navigation.origin[0];source.position.z+=navigation.origin[1];
    source.quaternion.copy(lens.quaternion);source.fov=lens.fov;source.aspect=lens.aspect;
    valley.render(dt);
  },resize(){/* Targets follow the shared drawing buffer. */},
  dispose(){abort.abort();valley?.dispose();content.remove(sun,sky);sun.dispose();sky.dispose();}};
}

interface Valley {
  layer: THREE.Group;
  setGraphics(options:StandaloneGraphics):void;
  stats():{calls:number;triangles:number};
  camera: THREE.PerspectiveCamera;
  resize(width:number,height:number):void;
  render(dt:number,reclaim:boolean):void;
  dispose():void;
}

export function createUnsungValeScene(content: THREE.Scene, renderer: THREE.WebGLRenderer): StandaloneScene {
  const canvas=renderer.domElement;
  const abort=new AbortController();
  const gl=renderer.getContext() as WebGL2RenderingContext;
  let lastDraw:number|undefined;
  let valley: Valley | undefined, disposed=false, failure: unknown;
  let graphics:StandaloneGraphics|undefined;
  const bufferSize=renderer.getDrawingBufferSize(new THREE.Vector2());
  const [ox,oz]=navigation.origin;
  const ready = import(new URL('scenes/unsung-vale.mjs',document.baseURI).href).then(async mod=>{
    if(disposed)return;
    const v: Valley=await mod.createVale(canvas,ShaderChunk,abort.signal,graphics);
    if(disposed){v.dispose();return;}
    valley=v;
    if(graphics)valley.setGraphics(graphics);
    valley.layer.position.set(ox,0,oz);
    valley.layer.add(content);
    valley.layer.updateMatrixWorld(true);
    valley.resize(bufferSize.x,bufferSize.y);
  }).catch(e=>{if(!disposed)failure=e;});
  return {
    ready,
    stats:()=>valley?.stats(),
    setGraphics(options){graphics=options;valley?.setGraphics(options);},
    draw(camera,dt){
      if(failure)throw failure;
      if(!valley)return;
      const lens=valley.camera;
      lens.position.copy(camera.position);
      lens.position.x+=ox;
      lens.position.z+=oz;
      lens.quaternion.copy(camera.quaternion);
      lens.fov=camera.fov;
      lens.aspect=camera.aspect;
      valley.layer.updateMatrixWorld(true);
      valley.render(dt,lastDraw===undefined || lastDraw!==hostTargetVersion(gl));
      lastDraw=hostTargetVersion(gl);
    },
    resize(){
      const {x:previousWidth,y:previousHeight}=bufferSize;
      renderer.getDrawingBufferSize(bufferSize);
      if(bufferSize.x!==previousWidth || bufferSize.y!==previousHeight)
        valley?.resize(bufferSize.x,bufferSize.y);
    },
    dispose(){
      disposed=true;
      abort.abort();
      if(valley){valley.layer.remove(content);valley.dispose();renderer.resetState();}
    },
  };
}
