import * as THREE from 'three';
import type { StandaloneScene } from './standalone';
import stages from '../../../assets/combat-stages/navigation.json';

interface CombatStage {
  camera: THREE.PerspectiveCamera;
  layer: THREE.Group;
  occluders: THREE.Object3D[];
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
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0';
    host.insertAdjacentElement('afterend',canvas);
  }
  const focus=new THREE.Vector3(),forward=new THREE.Vector3();
  const composite=canvas===host?null:new THREE.Scene();
  const background=composite?new THREE.CanvasTexture(canvas):undefined;
  const depth=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:true,side:THREE.DoubleSide});
  if(composite&&background){
    background.colorSpace=THREE.SRGBColorSpace;background.generateMipmaps=false;
    composite.background=background;
    composite.add(new THREE.HemisphereLight(0xffecd3,0x424251,1.3));
  }
  let width=canvas.clientWidth,height=canvas.clientHeight, time=0, disposed=false, failure:unknown, stage:CombatStage|undefined;
  import(new URL(`scenes/stage-${id}.mjs`,document.baseURI).href).then(async m=>{
    if(disposed)return;
    const s:CombatStage=await m.createCombatStage(canvas,THREE.ShaderChunk);
    if(disposed){s.dispose();return;}
    stage=s;
    if(composite){
      composite.add(content);
      // Rasterize source geometry into the gameplay depth buffer. Its actual colors come
      // from the original WebGPU post-process, while host VFX keep their GLSL shaders.
      for(const obj of s.occluders){
        obj.updateWorldMatrix(true,true);
        obj.traverse(child=>{
          const mesh=child as THREE.Mesh;
          if(!mesh.isMesh || !mesh.visible || (mesh as THREE.InstancedMesh).isInstancedMesh) return;
          const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];
          if(mats.every(m=>m.transparent || !m.depthWrite))return;
          const proxy=new THREE.Mesh(mesh.geometry,depth);
          proxy.matrixAutoUpdate=false;proxy.matrix.copy(mesh.matrixWorld);
          proxy.matrix.elements[12]-=origin[0];proxy.matrix.elements[14]-=origin[1];
          proxy.renderOrder=-10000;composite.add(proxy);
        });
      }
    }else{s.layer.position.set(origin[0],0,origin[1]);s.layer.add(content);}
    s.resize(width,height);
  }).catch(e=>{if(!disposed)failure=e;});
  return {
    draw(camera,dt,clock,player){
      if(failure)throw failure;
      if(!stage)return;
      const lens=stage.camera;
      lens.position.copy(camera.position);lens.position.x+=origin[0];lens.position.z+=origin[1];
      lens.quaternion.copy(camera.quaternion);lens.fov=camera.fov;lens.aspect=camera.aspect;lens.updateProjectionMatrix();
      if(player)focus.set(player.x+origin[0],player.y??0,player.z+origin[1]);
      else{lens.getWorldDirection(forward);focus.copy(lens.position).addScaledVector(forward,4.5);}
      time=clock??time+dt;stage.render(dt,time,focus);
      if(composite&&background){background.needsUpdate=true;renderer.render(composite,camera);}
    },
    resize(w,h){width=w;height=h;stage?.resize(w,h);},
    dispose(){disposed=true;if(stage){stage.layer.remove(content);stage.dispose();renderer.resetState();}composite?.remove(content);background?.dispose();depth.dispose();if(canvas!==host)canvas.remove();}
  };
}
