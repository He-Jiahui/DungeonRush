import {createRide} from 'golden-ride';

export async function openGoldenLine(renderer,signal,overlay,graphics={}){
  const owned={};
  const previousShadow=renderer.shadowMap.enabled, previousExposure=renderer.toneMappingExposure;
  let disposed=false,restored=false;
  function restore(){
    if(restored)return;
    restored=true;
    renderer.shadowMap.enabled=previousShadow;
    renderer.toneMappingExposure=previousExposure;
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    owned.streamer?.dispose();
    owned.lighting?.csm.dispose();
    owned.atmosphere?.dispose();
    owned.post?.scenePass.dispose();
    owned.post?.bloom.dispose();
    owned.post?.pipeline.dispose();
    const resources=new Set(Object.values(owned.textures??{}));
    owned.scene?.traverse(o=>{
      if(!o.isSprite && o.geometry)resources.add(o.geometry);
      for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)resources.add(m);
      o.shadow?.dispose();
      if(o.isInstancedMesh)o.dispose();
    });
    for(const resource of resources)resource.dispose();
    owned.scene?.clear();
    signal.removeEventListener('abort',restore);
    restore();
  }
  try{
    signal.throwIfAborted();
    signal.addEventListener('abort',restore,{once:true});
    renderer.shadowMap.enabled=graphics.shadows??true;
    const ride=await createRide(renderer,signal,part=>Object.assign(owned,part),overlay);
    return {ride,dispose,target:owned.post.scenePass.renderTarget};
  }catch(error){dispose();throw error;}
}
