// Browser module for original-source / DungeonRush visual parity captures.
import * as AppThree from 'three';
import { ReferenceCasts, referenceLifetime } from '../../src/view/vfx/referenceCasts';
import { ClarityGovernor } from '../../src/view/clarity';
import { installContent } from '../../src/content';
import { defaultSettings } from '../../src/meta/profile';
import { getAbility } from '../../src/core/registry';
import { loadSourceSpell, SpellRandom } from '../../src/view/vfx/sourceSpellRuntime';

installContent();
const width=240, height=150, dt=1/60;
const output=document.createElement('canvas');output.width=width;output.height=height;
const ctx=output.getContext('2d');
function randomSeed() {
  let a=9;
  Math.random=()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296;};
}
const quiet=()=>{};
export async function capture({side,family,key,id,placement,seconds,framesPerSecond,warmPrograms=false}) {
  let simulationTime=0;
  Object.defineProperty(performance,'now',{configurable:true,value:()=>1000+simulationTime*1000});
  Date.now=()=>1700000000000+Math.round(simulationTime*1000);
  const reference=side==='original';
  const raw=path=>import(new URL(`upstream/${path}.js`,location.href).href);
  const T=reference ? await import('/lib/build/three.module.js') : AppThree;
  const node=reference && family.startsWith('shots');
  const Renderer=node?(await import('/lib/build/three.webgpu.js')).WebGPURenderer:T.WebGLRenderer;
  const gl=new Renderer({preserveDrawingBuffer:true,antialias:false,...(node?{forceWebGL:true}:{})});
  if(node){await gl.init();gl._animation.stop();}
  gl.setSize(width,height,false);gl.outputColorSpace=T.LinearSRGBColorSpace;gl.setClearColor(0);
  const target=node?new T.RenderTarget(width,height,{type:T.UnsignedByteType}):new T.WebGLRenderTarget(width,height);
  const scene=new T.Scene();const root=new T.Group();scene.add(root);
  // Both sides consume the very same camera implementation and matrices.
  const {PerspectiveCamera}=await import('/lib/build/three.module.js');
  const cam=new PerspectiveCamera(46,width/height,.1,120);cam.layers.enable(1);
  const world={getEntity:()=>({id:1,pos:{x:0,z:0}})}, settings=defaultSettings();
  const distance=placement==='line'?Math.max(1.5,getAbility(id).range):0;
  let tick,layer,shot,manager,disposable=[];
  const setCamera = angle=>{
    cam.position.set(20*Math.sin(angle),8,20*Math.cos(angle));cam.lookAt(0,1,3);cam.updateMatrixWorld();
  };
  setCamera(.55);
  if(reference) {
    // All builds below are imported from the original checkout at their published paths.
    const [{AbilityManager},{ParticleEngine},{LightPool},{DecalSystem},{BurstSystem},{frame},{settings:cfg},
      {GLTFLoader},{HDRLoader}] = await Promise.all([raw('abilities/AbilityManager'),raw('particles/ParticleEngine'),
      raw('effects/LightPool'),raw('effects/GroundDecals'),raw('effects/BurstSphere'),raw('core/FrameUniforms'),
      raw('config/settings'),import('/lib/examples/jsm/loaders/GLTFLoader.js'),import('/lib/examples/jsm/loaders/HDRLoader.js')]);
    const models={},loader=new GLTFLoader();
    if(key==='cyber')models.serpent=(await raw('assets/SerpentGeometry')).buildSerpentGeometry((await loader.loadAsync('models/snake.glb')).scene,{ghosts:8});
    if(key==='drone')models.drone=(await raw('assets/DroneRig')).buildDroneRig((await loader.loadAsync('models/drone.glb')).scene,{span:cfg.drone.size});
    if(key==='monowheel')models.monowheel=(await raw('assets/MonowheelRig')).buildMonowheelRig((await loader.loadAsync('models/monowheelArmyBot.glb')).scene,{height:cfg.monowheel.size});
    if(key==='phoenix')models.phoenix=(await raw('assets/PhoenixRig')).buildPhoenixRig(await loader.loadAsync('models/phoenix_bird.glb'),{wingspan:cfg.phoenix.wingspan});
    if(family==='shots') await (await raw('loaders/ModelCache')).preloadModels();
    const hdr=await new HDRLoader().loadAsync('hdri/spruit_sunrise.hdr');hdr.mapping=T.EquirectangularReflectionMapping;
    if(frame.uEnvMap)frame.uEnvMap.value=hdr;
    if(node){scene.environment=hdr;scene.add(new T.HemisphereLight(0xefefff,0x635978,1.4));const sun=new T.DirectionalLight(0xffeacf,2);sun.position.set(7,12,5);scene.add(sun);}
    frame.uResolution?.value.set(width,height);frame.uCameraNear.value=cam.near;frame.uCameraFar.value=cam.far;
    if(!node && frame.uSceneDepth){const far=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);far.needsUpdate=true;frame.uSceneDepth.value=far;}
    const FissureSystem=(node||family==='linear')?(await raw('effects/GroundFissures')).FissureSystem:null;
    const originalRandom=Math.random, stream=new SpellRandom(9);
    Math.random=stream.random;
    const particles=new ParticleEngine(root),lights=new LightPool(root),decals=new DecalSystem(root),bursts=new BurstSystem(root);
    const fissures=FissureSystem?new FissureSystem(root):null;
    manager=new AbilityManager({scene:root,camera:cam,models,particles,lights,decals,bursts,fissures,
      environment:{registerShadowCaster:m=>m,registerShadowCasterWithPatch:(m,p)=>{m.onBeforeCompile=p;m.customProgramCacheKey=()=>p.toString();return m;}},
      shake:{add:quiet,rumble:quiet},flash:{trigger:quiet},isShowcase:()=>true});
    const origin=new T.Vector3(),forward=new T.Vector3(0,0,1);
    shot=family==='avatar'?manager.cast(new T.CatmullRomCurve3([origin,new T.Vector3(0,0,distance/2),new T.Vector3(0,0,distance)]),key):manager.cast(origin,forward,distance,key);
    Math.random=originalRandom;
    let recalled=false;
    tick=(t,d)=>{
      frame.uTime.value=t;frame.uDelta.value=d;
      stream.run(()=>{
        if(!recalled&&t>=referenceLifetime(id)){recalled=true;if(shot.recall)shot.recall();else shot.dismiss?.();}
        manager.update(d);particles.flush();decals.update(d);fissures?.update(d);bursts.update(d);lights.update(d);
      });
    };
    if(family==='linear'&&key==='beam') {
      for(let age=0;age<cfg.beam.charge;age+=dt){const d=Math.min(dt,cfg.beam.charge-age);tick(age+d-cfg.beam.charge,d);}
    }
    disposable=[manager,particles,lights,decals,bursts,fissures,hdr];
  } else {
    const loaded=await loadSourceSpell(family,key);
    layer=new ReferenceCasts(root,()=>0,new ClarityGovernor(),cam);
    layer.size.set(width,height);
    const pass=loaded.nodeRenderer?layer.nodes:layer.glsl;
    pass.init(gl,loaded.nodeRenderer||loaded.engine.WebGLRenderer);
    await pass.initializing;
    if(warmPrograms && !loaded.nodeRenderer){
      await layer.programs.request(gl,loaded,distance);
      if(!layer.programs.keys.size)throw Error('No source programs prepared for '+id);
    }
    randomSeed();
    layer.handle({type:'abilityRelease',id:1,castId:9,abilityId:id,yaw:0,pos:{x:0,z:0},aimPoint:{x:0,z:0},feel:'large'},world,1,settings);
    await new Promise(done=>setTimeout(done,0));
    tick=(_,d)=>layer.update(d,world,settings);
  }
  const frames=[];
  const rgba=new Uint8Array(width*height*4), image=new ImageData(width,height);
  let t=0;
  const count=Math.ceil(seconds*framesPerSecond);
  const diagnostic=[];
  for(let n=0;n<count;n++){
    const to=(n+1)/framesPerSecond;
    setCamera(.55+Math.min(1,t/seconds)*Math.PI*1.6);
    while(t<to-1e-6){const delta=Math.min(dt,to-t);t+=delta;simulationTime=t;tick(t,delta);}
    gl.setRenderTarget(target);gl.clear();
    if(node){
      // Drive the original renderer's normal animation-frame update explicitly while seeking.
      gl._nodes.nodeFrame.update();
      gl.info.frame=gl._nodes.nodeFrame.frameId;
      manager.preRender?.(gl,cam,cam);
    }
    gl.render(scene,cam);
    if(node) rgba.set(await gl.readRenderTargetPixelsAsync(target,0,0,width,height));
    else gl.readRenderTargetPixels(target,0,0,width,height,rgba);
    if(n<3) {
      const current=reference?shot:[...layer.casts][0]?.stage?.effect;
      const focus=reference?manager:[...layer.casts][0]?.stage?.manager;
      diagnostic.push({t,age:current?.age,seed:current?._seed,active:focus?.active?.length,
        origin:current?.origin?.toArray(),front:current?.front,phase:current?.phase});
    }
    for(let y=0;y<height;y++)image.data.set(rgba.subarray(y*width*4,(y+1)*width*4),(height-y-1)*width*4);
    for(let i=3;i<image.data.length;i+=4)image.data[i]=255;
    ctx.putImageData(image,0,0);
    frames.push(output.toDataURL('image/png').split(',')[1]);
  }
  const context=gl.getContext();
  const debug=context.getExtension('WEBGL_debug_renderer_info');
  const gpu=debug?context.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unknown';
  layer?.dispose();for(const o of disposable)o?.dispose?.();target?.dispose();gl.dispose();
  return {frames,gpu,diagnostic};
}
