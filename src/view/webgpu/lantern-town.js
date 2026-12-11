import {BakedTown,createLiteEngine,loadBake} from '../../../references/LanternTown/web/engine/lite.js';
import {TIERS} from '../../../references/LanternTown/web/engine/town.js';
import {applyLook} from 'town-look';
import {sceneOutput} from './scene-output';

export async function openTown(renderer,quality,signal,overlay,graphics={}) {
  const base=new URL('scenes/lantern-town/',document.baseURI).href.slice(0,-1);
  const bake=await loadBake(base,quality);
  signal.throwIfAborted();
  if(!bake)throw Error('LanternTown bake: '+loadBake.note);
  const canvas=renderer.domElement;
  const eng=await createLiteEngine({renderer,canvas,base,bake,width:canvas.width,height:canvas.height});
  eng.signal=signal;
  const query=new URLSearchParams(location.search);
  const exposure=applyLook(eng,query,TIERS[quality]);
  const town=new BakedTown(eng,bake,{wait:'near'});
  const pass=eng.scenePass, renderTown=pass.updateBefore.bind(pass);
  const outputSettings=sceneOutput(eng.pipeline,pass.getTextureNode('output'),graphics);
  pass.updateBefore=frame=>{
    renderTown(frame);
    overlay(pass.renderTarget,pass.getMRT(),eng.camera);
  };
  function dispose(){
    outputSettings.dispose();
    town.wait='all';
    for(const chunk of town.chunks)chunk.want=0;
    const resources=new Set([pass,eng.pipeline,eng.traaPass,eng.bloomPass,eng.nbPass,eng.mirrorPass,eng.probe?.rt,...(eng.probe?.rts??[])]);
    eng.scene.traverse(o=>{
      // Three owns the single quad geometry used by every Sprite on this device.
      if(!o.isSprite)resources.add(o.geometry);
      for(const m of Array.isArray(o.material)?o.material:[o.material])resources.add(m);
    });
    for(const t of [town.layers,town.layersBig,town.grid?.tex,town.wgrid?.tex,town.NR?.tex,bake.lm?.tex])resources.add(t);
    for(const r of resources)r?.dispose?.();
  }
  try{
    await town.load(base+'/out/town/town.json',()=>{});
    signal.throwIfAborted();
    if(Number.isFinite(town.data.frame?.water_z))eng.lib.u.tideY.value=town.data.frame.water_z;
    return {
      camera:eng.camera,
      render(t){
        const previous=renderer.toneMappingExposure;
        try {
          renderer.toneMappingExposure=exposure;
          eng.update(t);
          town.update(eng.camera,t);
          outputSettings.update();eng.render();
        }finally{renderer.toneMappingExposure=previous;}
      },
      dispose
    };
  }catch(error){dispose();throw error;}
}
