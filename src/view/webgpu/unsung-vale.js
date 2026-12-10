import {DepthTexture,HalfFloatType,PerspectiveCamera,RenderPipeline,RenderTarget,Vector2} from 'three/webgpu';
import {Sky} from '../../../references/unsung-vale/src/engine/sky.js';
import {BloomPass} from '../../../references/unsung-vale/src/engine/post.js';
import {WORLD} from '../../../references/unsung-vale/src/world/layout.js';
import {FullscreenPass,ValePassRenderer,valeFragment} from './vale-pass.js';
import {createValeWorld} from './vale-world.js';

export async function openNativeVale(renderer,quality,signal,overlay){
  const facade=new ValePassRenderer(renderer),sky=new Sky(facade,WORLD.sun);
  const camera=new PerspectiveCamera(62,1,.3,120000);
  camera.coordinateSystem=renderer.coordinateSystem;
  const target=new RenderTarget(1,1,{type:HalfFloatType,depthTexture:new DepthTexture(1,1)});
  const bloom=new BloomPass(),size=new Vector2();
  const skyPass=new FullscreenPass({fragment:'SKY_DRAW',flipY:true,uniforms:{...sky.uniforms,
    uProjInv:{value:camera.projectionMatrixInverse},uCamWorld:{value:camera.matrixWorld},
    uSunDir:{value:sky.sunDir},uSunColor:{value:sky.sunColor}}});
  const grade=new RenderPipeline(renderer);
  let world;
  grade.outputColorTransform=false;
  const uniforms={uColor:{value:target.texture},uBloom:{value:target.texture},uBloomStrength:{value:.1},uExposure:{value:.29},
    uSaturation:{value:1.42},uContrast:{value:1.14},uVignette:{value:.22},uSharpen:{value:.5},uTexel:{value:new Vector2()}};
  function resize(){
    renderer.getDrawingBufferSize(size);
    if(target.width===size.x && target.height===size.y && bloom.mips)return;
    target.setSize(size.x,size.y);
    bloom.setSize(size.x,size.y);
    uniforms.uTexel.value.set(1/size.x,1/size.y);
  }
  function dispose(){
    world?.dispose();
    for(const resource of [sky.noiseBase,sky.noiseDetail,sky.weather,sky.atmo,sky.cloudFront,sky.cloudBack,sky.cloudRaw,
      sky.env,sky.tiny,sky.atmoBake,sky.cloudBake,sky.cloudFilter,sky.resolve,skyPass,...(bloom.mips??[]),...(bloom.ups??[]),
      bloom.down,bloom.up,grade,target])resource?.dispose();
  }
  try{
    sky.setCloudQuality(quality==='high'?2048:1024,quality==='high'?56:44);
    sky.tilesPerFrame=quality==='low'?0:quality==='high'?3:1;
    await sky.bakeFull(signal);
    signal.throwIfAborted();
    world=await createValeWorld(renderer,facade,sky,signal);
    resize();
    await world.prepare(target);
    signal.throwIfAborted();
    uniforms.uBloom.value=bloom.ups[0].texture;
    grade.outputNode=valeFragment('TONEMAP',uniforms);
    return {camera,target,sky,dispose,render(dt){
      resize();
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      sky.update(dt);
      world.update(camera,dt);
      const previous=renderer.getRenderTarget();
      try{
        renderer.setRenderTarget(target);renderer.clear(true,true,false);
        skyPass.render(facade,target);
        facade.render(world.scene,camera);
        overlay(target,camera);
        uniforms.uBloom.value=bloom.render(facade,target.texture);
        renderer.setRenderTarget(previous);grade.render();
      }finally{renderer.setRenderTarget(previous);}
    }};
  }catch(error){dispose();throw error;}
}
