import {DepthTexture,FloatType,HalfFloatType,NearestFilter,NodeMaterial,PerspectiveCamera,QuadMesh,RedFormat,RenderPipeline,RenderTarget,Vector2} from 'three/webgpu';
import {ivec2,outputStruct,screenCoordinate,screenSize,texture,textureLoad,uniform} from 'three/tsl';
import {sceneOutput} from './scene-output';
import {Sky} from '../../../references/unsung-vale/src/engine/sky.js';
import {BloomPass} from '../../../references/unsung-vale/src/engine/post.js';
import {WORLD} from '../../../references/unsung-vale/src/world/layout.js';
import {FullscreenPass,ValePassRenderer,valeFragment} from './vale-pass.js';
import {createValeWorld,loadValeWorldInputs} from './vale-world.js';
import {ValePost} from './vale-post.js';

export async function openNativeVale(renderer,quality,signal,overlay,enqueue=work=>work(),graphics={}){
  signal.throwIfAborted();
  const facade=new ValePassRenderer(renderer),sky=new Sky(facade,WORLD.sun);
  const camera=new PerspectiveCamera(62,1,.3,120000);
  camera.coordinateSystem=renderer.coordinateSystem;
  const target=new RenderTarget(1,1,{type:HalfFloatType,depthTexture:new DepthTexture(1,1)});
  const snapshot=new RenderTarget(1,1,{count:2,type:HalfFloatType,depthBuffer:false});
  const linearDepth=snapshot.textures[1];
  linearDepth.type=FloatType;linearDepth.format=RedFormat;linearDepth.minFilter=linearDepth.magFilter=NearestFilter;
  const sceneUniforms={uOpaque:{value:snapshot.texture},uLinDepth:{value:linearDepth},uProjJ:{value:camera.projectionMatrix},uResolution:{value:new Vector2()}};
  // The source shaders address screen textures from the bottom left. Invert rows once
  // while capturing opaque HDR and positive view-space distance in a single draw.
  const coord=ivec2(screenCoordinate.x,screenSize.y.sub(1).sub(screenCoordinate.y));
  const d=textureLoad(target.depthTexture,coord).r,near=uniform(camera.near),far=uniform(camera.far);
  const distance=near.mul(far).div(d.oneMinus().mul(far.sub(near)).add(near));
  const copyMat=new NodeMaterial(),windowDepth=uniform(0);
  copyMat.fragmentNode=outputStruct(textureLoad(target.texture,coord),windowDepth.equal(1).select(d,d.greaterThanEqual(1).select(1e6,distance)));
  copyMat.depthWrite=copyMat.depthTest=copyMat.toneMapped=false;
  const copy=new QuadMesh(copyMat);
  const bloom=new BloomPass(),size=new Vector2();
  const skyPass=new FullscreenPass({fragment:'SKY_DRAW',flipY:true,uniforms:{...sky.uniforms,
    uProjInv:{value:camera.projectionMatrixInverse},uCamWorld:{value:camera.matrixWorld},
    uSunDir:{value:sky.sunDir},uSunColor:{value:sky.sunColor}}});
  const grade=new RenderPipeline(renderer);
  let world,baked,post,outputSettings;
  grade.outputColorTransform=false;
  const uniforms={uColor:{value:target.texture},uBloom:{value:target.texture},uBloomStrength:{value:.1},uExposure:{value:.29},
    uSaturation:{value:1.42},uContrast:{value:1.14},uVignette:{value:.22},uSharpen:{value:.5},uTexel:{value:new Vector2()}};
  function resize(){
    renderer.getDrawingBufferSize(size);
    if(post.taa.history && post.taa.history[0].width===size.x && post.taa.history[0].height===size.y)return;
    const rw=Math.max(2,Math.round(size.x*post.scale)),rh=Math.max(2,Math.round(size.y*post.scale));
    target.setSize(rw,rh);
    snapshot.setSize(rw,rh);sceneUniforms.uResolution.value.set(rw,rh);
    post.resize(size.x,size.y,rw,rh);
    bloom.setSize(size.x,size.y);
    uniforms.uTexel.value.set(1/size.x,1/size.y);
    uniforms.uSharpen.value=.45+.5*Math.min(1,(1-post.scale)/.45);
  }
  function dispose(){
    outputSettings?.dispose();
    world?.dispose();
    post?.dispose();
    baked?.dispose();
    for(const resource of [sky.noiseBase,sky.noiseDetail,sky.weather,sky.atmo,sky.cloudFront,sky.cloudBack,sky.cloudRaw,
      sky.env,sky.tiny,sky.atmoBake,sky.cloudBake,sky.cloudFilter,sky.resolve,skyPass,...(bloom.mips??[]),...(bloom.ups??[]),
      bloom.down,bloom.up,grade,target,snapshot,copyMat])resource?.dispose();
  }
  try{
    sky.setCloudQuality(quality==='high'?2048:1024,quality==='high'?56:44);
    sky.tilesPerFrame=quality==='low'?0:quality==='high'?3:1;
    // The sky facade restores the host target on every submission. Its bounded
    // GPU batches can overlap the asset workers and the asynchronous spell compiler.
    const [assets,lighting]=await Promise.allSettled([loadValeWorldInputs(renderer,signal),sky.bakeFull(signal)]);
    if(assets.status==='rejected')throw assets.reason;
    baked=assets.value.baked;
    if(lighting.status==='rejected')throw lighting.reason;
    signal.throwIfAborted();
    world=await createValeWorld(renderer,facade,sky,signal,sceneUniforms,quality,assets.value,graphics);
    post=new ValePost(world.pipe,camera,quality);
    resize();
    await enqueue(()=>{signal.throwIfAborted();return world.prepare(target);});
    signal.throwIfAborted();
    uniforms.uBloom.value=bloom.ups[0].texture;
    grade.outputNode=valeFragment('TONEMAP',uniforms,{flipY:true});
    outputSettings=sceneOutput(grade,texture(target.texture),graphics);
    return {camera,target,sky,dispose,render(dt){
      resize();
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      const cinematic=graphics.postEffects!==false;
      if(cinematic)post.jitter(target.width,target.height);
      else post.taa.reset=true;
      sky.update(dt);
      world.update(camera,dt);
      const previous=renderer.getRenderTarget();
      try{
        renderer.setRenderTarget(target);renderer.clear(true,true,false);
        skyPass.render(facade,target);
        facade.render(world.scene,camera);
        const water=()=>{
          near.value=camera.near;far.value=camera.far;
          windowDepth.value=0;
          facade.setRenderTarget(snapshot);facade.render(copy,copy.camera);
          facade.setRenderTarget(target);facade.render(world.surfaces,camera);
        };
        if(overlay)overlay(target,camera,water);else water();
        if(cinematic){
          windowDepth.value=1;
          facade.setRenderTarget(snapshot);facade.render(copy,copy.camera);
          const resolved=post.render(facade,snapshot.texture,linearDepth,target.width,target.height);
          uniforms.uColor.value=resolved;
          uniforms.uBloom.value=bloom.render(facade,resolved);
        }
        renderer.setRenderTarget(previous);outputSettings.update();grade.render();
      }finally{renderer.setRenderTarget(previous);}
    }};
  }catch(error){dispose();throw error;}
}
