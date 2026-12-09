import * as THREE from 'three';
import type { StandaloneScene } from './standalone';
import stages from '../../../assets/combat-stages/navigation.json';

interface CombatStage {
  camera: THREE.PerspectiveCamera;
  layer: THREE.Group;
  resize(w:number,h:number):void;
  render(dt:number,time:number,focus:THREE.Vector3):void;
  dispose():void;
}
export function combatStage(id:string,content:THREE.Scene,renderer:THREE.WebGLRenderer):StandaloneScene|null {
  if(!Object.hasOwn(stages,id))return null;
  const {origin}=stages[id as keyof typeof stages], host=renderer.domElement;
  let canvas=host;
  if(id==='ritual-circle'){
    // The source uses a WebGPU canvas; the DungeonRush input surface already owns WebGL2.
    canvas=document.createElement('canvas');
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    host.insertAdjacentElement('afterend',canvas);
  }
  const focus=new THREE.Vector3(),forward=new THREE.Vector3();
  let width=canvas.clientWidth,height=canvas.clientHeight, time=0, disposed=false, failure:unknown, stage:CombatStage|undefined;
  import(new URL(`scenes/stage-${id}.mjs`,document.baseURI).href).then(async m=>{
    if(disposed)return;
    const s:CombatStage=await m.createCombatStage(canvas);
    if(disposed){s.dispose();return;}
    stage=s;s.layer.position.set(origin[0],0,origin[1]);s.layer.add(content);s.resize(width,height);
  }).catch(e=>{if(!disposed)failure=e;});
  return {
    draw(camera,dt,clock){
      if(failure)throw failure;
      if(!stage)return;
      const lens=stage.camera;
      lens.position.copy(camera.position);lens.position.x+=origin[0];lens.position.z+=origin[1];
      lens.quaternion.copy(camera.quaternion);lens.fov=camera.fov;lens.aspect=camera.aspect;lens.updateProjectionMatrix();
      lens.getWorldDirection(forward);focus.copy(lens.position).addScaledVector(forward,4.5);
      time=clock??time+dt;stage.render(dt,time,focus);
    },
    resize(w,h){width=w;height=h;stage?.resize(w,h);},
    dispose(){disposed=true;if(stage){stage.layer.remove(content);stage.dispose();renderer.resetState();}if(canvas!==host)canvas.remove();}
  };
}
