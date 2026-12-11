import * as THREE from 'three';
import {assets_combat_stages_navigation as navigation} from '../../objects/gameplayResources';
import {assets_stonehenge_navigation as solstice} from '../../objects/gameplayResources';
import type {NativeFrame} from '../webgpu/frame';
import type {StandaloneScene} from './standalone';

type Arena={
  camera:THREE.PerspectiveCamera;
  target:THREE.RenderTarget;
  env:{sun:THREE.DirectionalLight;hemi:THREE.HemisphereLight};
  render(dt:number,t:number,player:THREE.Vector3):void;
  dispose():void;
};
const stages={
  'ritual-circle':{file:'ritualcircle',origin:navigation['ritual-circle'].origin},
  'bending-yard':{file:'castingcourts',origin:navigation['bending-yard'].origin},
  'rune-court':{file:'castingcourts',origin:navigation['rune-court'].origin},
  'stonehenge-solstice':{file:'solstice',origin:solstice.origin},
  'night-watch':{file:'nightwatch',origin:navigation['night-watch'].origin},
};
export function nativeCastingArena(id:keyof typeof stages,content:THREE.Scene,frame:NativeFrame,effects:(c:THREE.PerspectiveCamera)=>void):StandaloneScene{
  const abort=new AbortController(),lens=new THREE.PerspectiveCamera(),player=new THREE.Vector3();
  const sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight();
  content.add(sun,hemi);
  const {file,origin:[ox,oz]}=stages[id];
  let arena:Arena|undefined,elapsed=0;
  const overlay=(target:THREE.RenderTarget,source:THREE.PerspectiveCamera)=>{
    if(!arena)return;
    lens.coordinateSystem=source.coordinateSystem;
    lens.near=source.near;lens.far=source.far;
    lens.projectionMatrix.copy(source.projectionMatrix);
    lens.projectionMatrixInverse.copy(source.projectionMatrixInverse);
    sun.position.copy(arena.env.sun.position).sub(arena.env.sun.target.position);
    sun.color.copy(arena.env.sun.color);sun.intensity=arena.env.sun.intensity;
    hemi.color.copy(arena.env.hemi.color);hemi.groundColor.copy(arena.env.hemi.groundColor);hemi.intensity=arena.env.hemi.intensity;
    frame.drawOverlay(target,null,content,lens,()=>effects(lens));
  };
  const ready=import(new URL(`hd/fx-native/${file}.mjs`,document.baseURI).href).then(mod=>
    frame.enqueueWarm(async()=>{
      if(abort.signal.aborted)return;
      const open=id==='night-watch'?mod.openNightWatch:id==='stonehenge-solstice'?mod.openSolstice:id==='ritual-circle'?mod.openRitualCircle:mod.openCastingCourt;
      const next=await open(frame.renderer,abort.signal,overlay,id,frame.graphics);
      try{
        if(!abort.signal.aborted)await frame.prepareSpellPasses(next.target);
        if(abort.signal.aborted)next.dispose();else arena=next;
      }catch(error){next.dispose();throw error;}
    })).catch(error=>{if(!abort.signal.aborted)throw error;});
  void ready.catch(()=>{});
  return {ready,get entryTarget(){return arena?.target;},draw(camera,dt,t,p){
    if(!arena)return;
    lens.position.copy(camera.position);lens.quaternion.copy(camera.quaternion);
    lens.fov=camera.fov;lens.aspect=camera.aspect;
    const source=arena.camera;
    source.position.copy(lens.position);source.position.x+=ox;source.position.z+=oz;
    source.quaternion.copy(lens.quaternion);source.fov=lens.fov;source.aspect=lens.aspect;
    source.updateProjectionMatrix();source.updateMatrixWorld();
    if(p)player.set(p.x+ox,p.y??0,p.z+oz);
    elapsed=t??elapsed+dt;arena.render(dt,elapsed,player);
  },resize(){/* The source passes follow the shared renderer size. */},
  dispose(){abort.abort();arena?.dispose();content.remove(sun,hemi);sun.dispose();hemi.dispose();}};
}
