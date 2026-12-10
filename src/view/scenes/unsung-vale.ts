import type * as THREE from 'three';
import {ShaderChunk} from 'three';
import type { StandaloneScene } from './standalone';
import navigation from '../../../assets/unsung-vale/navigation.json';
import {hostTargetVersion} from '../vfx/hostRasterState';

interface Valley {
  layer: THREE.Group;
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
  let width=canvas.clientWidth,height=canvas.clientHeight;
  const [ox,oz]=navigation.origin;
  const ready = import(new URL('scenes/unsung-vale.mjs',document.baseURI).href).then(async mod=>{
    if(disposed)return;
    const v: Valley=await mod.createVale(canvas,ShaderChunk,abort.signal);
    if(disposed){v.dispose();return;}
    valley=v;
    valley.layer.position.set(ox,0,oz);
    valley.layer.add(content);
    valley.layer.updateMatrixWorld(true);
    valley.resize(width,height);
  }).catch(e=>{if(!disposed)failure=e;});
  return {
    ready,
    stats:()=>valley?.stats(),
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
    resize(w,h){width=w;height=h;valley?.resize(w,h);},
    dispose(){
      disposed=true;
      abort.abort();
      if(valley){valley.layer.remove(content);valley.dispose();renderer.resetState();}
    },
  };
}
