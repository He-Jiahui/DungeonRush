import * as T from 'three/webgpu';
import {reference} from 'three/tsl';
import {Terrain} from '../../../references/unsung-vale/src/world/terrain.js';
import {Water} from '../../../references/unsung-vale/src/world/water.js';
import {Waterfalls} from '../../../references/unsung-vale/src/world/waterfalls.js';
import {FloorGloss} from '../../../references/unsung-vale/src/world/arch/floorGloss.js';
import {Pipeline} from '../../../references/unsung-vale/src/engine/pipeline.js';
import {buildSites} from 'vale-build-sites';
import {loadValeMaterials} from '../scenes/vale-materials.js';
import {authoredMaterial,syncPipelineState} from './combat-materials.js';
import {valeStage} from './vale-pass.js';

export async function loadValeWorldInputs(renderer,signal){
  const [materials,heights]=await Promise.allSettled([
    loadValeMaterials(T,renderer.getMaxAnisotropy(),signal),Terrain.loadData(signal),
  ]);
  if(materials.status==='rejected')throw materials.reason;
  if(heights.status==='rejected'){materials.value.dispose();throw heights.reason;}
  return {baked:materials.value,...heights.value};
}

export async function createValeWorld(renderer,facade,sky,signal,sceneUniforms,quality,inputs){
  const {baked,core,region,meta}=inputs;
  const scene=new T.Scene(),surfaces=new T.Scene();
  const globals={...sky.uniforms,uSunDir:{value:sky.sunDir},uSunColor:{value:sky.sunColor},uSH:{value:sky.sh},
    uBounce:{value:.07},uTime:{value:0},uFrame:{value:0},uLamps:{value:Array.from({length:8},()=>new T.Vector4())}};
  const pipe={scene,sceneT:surfaces,sky,baked,renderer:facade,depthDefines:{},globals,terrainUniforms:{},sceneUniforms,time:0,
    camUniforms:{uCamPos:{value:new T.Vector3()}},
    fog:{uniforms:{uHaze:{value:new T.Vector4(4e-5,900,.025,0)},uMist:{value:new T.Vector4(2e-4,60,2,0)}}},
    cloudShadow:new T.Vector4(0,0,.7,.72),shadows:{scene:new T.Scene(),uniforms:{},addCaster(){}},
    setLamps:Pipeline.prototype.setLamps,lit:Pipeline.prototype.lit,_updateLamps:Pipeline.prototype._updateLamps,
    surface(name,source,objectUniforms){
      const material=authoredMaterial({name,vertex:valeStage(name+'_VERT'),fragment:valeStage(name+'_FRAG')},source,objectUniforms);
      syncPipelineState(material,source);
      material.uniforms=source.uniforms;
      return material;
    },
  };
  let terrain,water;
  function dispose(){
    const resources=new Set();
    for(const root of [scene,surfaces,pipe.shadows.scene])root.traverse(o=>{
      resources.add(o.geometry);resources.add(o.material);
      if(o.isInstancedMesh)o.dispose();
    });
    resources.add(water?.waves);
    if(terrain)for(const name of ['texHCore','texHRegion','nCore','nRegion','ao','sCore','sRegion','pathMask','noise','aoBake','shadowBake'])resources.add(terrain[name]);
    for(const resource of resources)resource?.dispose();
    scene.clear();surfaces.clear();pipe.shadows.scene.clear();
  }
  try{
    signal.throwIfAborted();
    terrain=new Terrain(pipe,core,region,meta);
    scene.add(terrain.mesh);
    const {arch,lattice,sites,forest,cover,rocks,dressing}=buildSites(pipe,terrain);
    const density=quality==='high'?1:quality==='medium'?.75:.55;
    cover.scale=density;cover.fade.value=cover.radius*density;
    const mapped=new Map(),treeMaterials=new Map();
    for(const root of [scene,surfaces])root.traverse(o=>{
      const source=o.material;
      if(!source?.isShaderMaterial)return;
      const name=source.defines.LEAF_ROSE?'LEAF_ROSE':source.defines.FIXED_ALPHA?'LEAF_VINE':source.name;
      if(name==='WOOD'||source.name==='LEAF'){
        // The same shader and atlases serve all species and both mesh LODs.
        // Fade distances, leaf layer/tile and bark tint vary per draw.
        o.valeFoliageUniforms=source.uniforms;
        if(!treeMaterials.has(name)){
          const fields=name==='WOOD'?{uFade:'vec2',uBarkTint:'vec3'}:{uFade:'vec2',uLeafLayer:'float',uLeafTile:'float'};
          const nodes=Object.fromEntries(Object.entries(fields).map(([key,type])=>
            [key,reference('valeFoliageUniforms.'+key+'.value',type)]));
          treeMaterials.set(name,pipe.surface(name,source,nodes));
        }
        o.material=treeMaterials.get(name);
      }else{
        if(!mapped.has(source))mapped.set(source,pipe.surface(name,source));
        o.material=mapped.get(source);
      }
    });
    water=new Water(pipe,terrain);
    const falls=new Waterfalls(pipe,terrain,arch.mesas);
    surfaces.add(water.group,falls.group);
    if(quality==='high')surfaces.add(new FloorGloss(pipe,sites.floors,arch.material.uniforms.uPlazas).group);
    // Ground occlusion and terrain shadows depend only on the fixed heights and sun.
    while(terrain._queue.length){
      terrain.bakeStep(32);
      await facade.settled();
      signal.throwIfAborted();
    }
    return {pipe,scene,surfaces,dispose,async prepare(target){
      const camera=new T.PerspectiveCamera(62,1,.3,120000);
      camera.coordinateSystem=renderer.coordinateSystem;
      const p=sites.vista;
      camera.position.set(p.x,p.y+3,p.z);
      camera.lookAt(p.x+40,p.y+6,p.z);
      camera.updateProjectionMatrix();camera.updateMatrixWorld();terrain.select(camera);forest.update(camera);cover.update(camera);
      const warm=new T.Scene(),seen=new Set();
      for(const root of [scene,surfaces])root.traverse(o=>{
        if(!o.isMesh || seen.has(o.material))return;
        const proxy=o.clone(false);
        proxy.valeFoliageUniforms=o.valeFoliageUniforms;
        proxy.frustumCulled=false;proxy.visible=true;
        warm.add(proxy);seen.add(o.material);
      });
      const previous=renderer.getRenderTarget();
      try{
        renderer.setRenderTarget(target);
        await renderer.compileAsync(warm,camera,scene);
      }finally{
        renderer.setRenderTarget(previous);
        for(const proxy of warm.children)if(proxy.isInstancedMesh)proxy.dispose();
        warm.clear();
      }
    },update(camera,dt){
      pipe.time+=dt;globals.uTime.value=pipe.time;globals.uFrame.value=(globals.uFrame.value+1)%64;
      pipe._updateLamps(camera);pipe.cloudShadow.x=sky.cloudTime*14;pipe.cloudShadow.y=sky.cloudTime*5;
      pipe.camUniforms.uCamPos.value.copy(camera.position);
      terrain.select(camera);lattice.update(dt);forest.update(camera);cover.update(camera);rocks.update(camera);dressing.update(camera);
    }};
  }catch(error){dispose();throw error;}
}
