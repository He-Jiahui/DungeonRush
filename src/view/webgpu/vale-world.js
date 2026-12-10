import * as T from 'three/webgpu';
import {Terrain} from '../../../references/unsung-vale/src/world/terrain.js';
import {Pipeline} from '../../../references/unsung-vale/src/engine/pipeline.js';
import {buildSites} from 'vale-build-sites';
import {loadValeMaterials} from '../scenes/vale-materials.js';
import {authoredMaterial,syncPipelineState} from './combat-materials.js';
import stages from './generated/vale-passes.json';

export async function createValeWorld(renderer,facade,sky,signal){
  const baked=await loadValeMaterials(T,renderer.getMaxAnisotropy(),signal);
  const scene=new T.Scene();
  const globals={...sky.uniforms,uSunDir:{value:sky.sunDir},uSunColor:{value:sky.sunColor},uSH:{value:sky.sh},
    uBounce:{value:.07},uTime:{value:0},uFrame:{value:0},uLamps:{value:Array.from({length:8},()=>new T.Vector4())}};
  const pipe={scene,sky,baked,renderer:facade,depthDefines:{},globals,terrainUniforms:{},time:0,
    cloudShadow:new T.Vector4(0,0,.7,.72),shadows:{uniforms:{},addCaster(){}},
    setLamps:Pipeline.prototype.setLamps,lit:Pipeline.prototype.lit,_updateLamps:Pipeline.prototype._updateLamps,
    surface(name,source){
      const material=authoredMaterial({name,vertex:stages[name+'_VERT'],fragment:stages[name+'_FRAG']},source);
      syncPipelineState(material,source);
      material.uniforms=source.uniforms;
      return material;
    },
  };
  let terrain;
  function dispose(){
    const resources=new Set();
    scene.traverse(o=>{resources.add(o.geometry);resources.add(o.material);});
    if(terrain)for(const name of ['texHCore','texHRegion','nCore','nRegion','ao','sCore','sRegion','pathMask','noise','aoBake','shadowBake'])resources.add(terrain[name]);
    for(const resource of resources)resource?.dispose();
    scene.clear();baked.dispose();
  }
  try{
    terrain=await Terrain.load(pipe);
    signal.throwIfAborted();
    scene.add(terrain.mesh);
    const {lattice,sites}=buildSites(pipe,terrain);
    // Ground occlusion and terrain shadows depend only on the fixed heights and sun.
    while(terrain._queue.length){
      terrain.bakeStep(32);
      await facade.settled();
      signal.throwIfAborted();
    }
    return {scene,dispose,async prepare(target){
      const camera=new T.PerspectiveCamera(62,1,.3,120000);
      camera.coordinateSystem=renderer.coordinateSystem;
      const p=sites.vista;
      camera.position.set(p.x,p.y+3,p.z);
      camera.lookAt(p.x+40,p.y+6,p.z);
      camera.updateProjectionMatrix();camera.updateMatrixWorld();terrain.select(camera);
      const warm=new T.Scene(),seen=new Set();
      scene.traverse(o=>{
        if(!o.isMesh || seen.has(o.material))return;
        const proxy=o.clone(false);
        proxy.frustumCulled=false;proxy.visible=true;
        warm.add(proxy);seen.add(o.material);
      });
      const previous=renderer.getRenderTarget();
      try{
        renderer.setRenderTarget(target);
        await renderer.compileAsync(warm,camera,scene);
      }finally{renderer.setRenderTarget(previous);warm.clear();}
    },update(camera,dt){
      pipe.time+=dt;globals.uTime.value=pipe.time;globals.uFrame.value=(globals.uFrame.value+1)%64;
      pipe._updateLamps(camera);pipe.cloudShadow.x=sky.cloudTime*14;pipe.cloudShadow.y=sky.cloudTime*5;
      terrain.select(camera);lattice.update(dt);
    }};
  }catch(error){dispose();throw error;}
}
