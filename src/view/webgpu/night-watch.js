import {ACESFilmicToneMapping,Color,LinearFilter,MeshStandardNodeMaterial,PerspectiveCamera,RenderPipeline,
  SRGBColorSpace,TextureLoader,UnsignedByteType,Vector2,Vector3} from 'three/webgpu';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {Fn,attribute,cameraPosition,convertToTexture,expression,ivec2,lights,modelWorldMatrix,normalLocal,normalMap,
  output,pass,positionGeometry,positionWorld,renderOutput,texture,textureLoad,uniform,uv,varyingProperty,vec2,vec3,vec4,wgslFn} from 'three/tsl';
import {Environment} from '../../../references/SoldierThirdPersonThreeJS/src/world/Environment.js';
import {Terrain} from '../../../references/SoldierThirdPersonThreeJS/src/world/Terrain.js';
import {Ground} from '../../../references/SoldierThirdPersonThreeJS/src/world/Ground.js';
import {GroundFog} from '../../../references/SoldierThirdPersonThreeJS/src/world/GroundFog.js';
import {Leaves} from '../../../references/SoldierThirdPersonThreeJS/src/world/Leaves.js';
import {Sky} from '../../../references/SoldierThirdPersonThreeJS/src/world/Sky.js';
import {Moon} from '../../../references/SoldierThirdPersonThreeJS/src/world/Moon.js';
import {Atmosphere} from '../../../references/SoldierThirdPersonThreeJS/src/world/Atmosphere.js';
import {settings} from '../../../references/SoldierThirdPersonThreeJS/src/config/settings.js';
import {frame} from '../../../references/SoldierThirdPersonThreeJS/src/core/FrameUniforms.js';
import {gradeNode} from '../../../references/VFXPlayground2Gen2ThreeJS/src/postprocessing/gradeNode.js';
import {authoredBindings,authoredMaterial,syncPipelineState} from './combat-materials';
import manifest from '../../../assets/combat-stages/apps.json';
import stages from './generated/watch-shaders.json';

const functions=new WeakMap();
function callStage(stage,uniforms,inputs,overrides){
  if(!functions.has(stage))functions.set(stage,wgslFn(stage.wgsl));
  const args=authoredBindings(stage,{uniforms},overrides);
  for(const field of stage.inputs)args['in_'+field.name]=inputs[field.name]??attribute(field.name,field.type);
  return functions.get(stage)(args);
}
function rawMaterial(name,source){
  const native=authoredMaterial({name:'Night '+name,...stages[name]},source);
  syncPipelineState(native,source);
  return native;
}
function groundMaterial(ground){
  const source=ground.material,mat=new MeshStandardNodeMaterial();
  mat.name='Night forest floor';
  const cache=ground.cache.uniforms;
  const origin=uniform(cache.uTerrainCacheOrigin.value),spacing=uniform(cache.uTerrainCacheSpacing.value).onRenderUpdate(()=>cache.uTerrainCacheSpacing.value);
  mat.positionNode=Fn(()=>{
    const p=modelWorldMatrix.mul(vec4(positionGeometry,1)).xz;
    const cell=ivec2(p.sub(origin).div(spacing).add(.5).floor());
    const field=textureLoad(cache.uTerrainCache.value,cell).onRenderUpdate(()=>cache.uTerrainCache.value).toVar('watchGround');
    normalLocal.assign(field.xyz);
    return positionGeometry.add(vec3(0,field.w,0));
  })();
  const rough=uniform(source.roughness).onRenderUpdate(()=>source.roughness);
  const s=callStage(source.map?stages.floor:stages.bareFloor,ground.uniforms,{vGroundWorld:positionWorld},{
    drBase:source.map?texture(source.map).rgb:uniform(source.color,'color'),
    drRough:source.roughnessMap?texture(source.roughnessMap).g.mul(rough):rough,
  }).toVar('watchSoil');
  mat.colorNode=s.rgb;
  mat.roughnessNode=s.a;
  mat.metalness=0;mat.normalMap=source.normalMap;mat.normalScale.copy(source.normalScale);mat.aoMap=source.aoMap;
  return mat;
}
function leafMaterial(name,system,leaves){
  const source=system.material,mat=new MeshStandardNodeMaterial({side:source.side,transparent:source.transparent});
  const stage=stages[name],uniforms={...system.uniforms,...leaves.look};
  const varying=new Map(stage.outputs.map(field=>[field.name,varyingProperty(field.type,field.name)]));
  mat.positionNode=Fn(()=>{
    const p=callStage(stage,uniforms,{}).toVar('watchLeafPosition');
    for(const field of stage.outputs)varying.get(field.name).assign(expression(field.read,field.type));
    normalLocal.assign(expression(stage.outputs.find(f=>f.name==='vLeafNormal').read,'vec3'));
    return p.xyz;
  })();
  const atlas=varying.get('drAtlas'),base=texture(source.map,atlas).rgb;
  const tint=uniform(uniforms.uLeafTint.value,'color');
  const col=base.mul(tint.div(tint.dot(vec3(.299,.587,.114)).max(1e-4)));
  mat.colorNode=base.mix(col,uniform(uniforms.uLeafTintAmount.value).onRenderUpdate(()=>uniforms.uLeafTintAmount.value));
  mat.opacityNode=texture(source.alphaMap,atlas).g;
  mat.alphaTestNode=varying.get('vLeafCut').max(uniform(source.alphaTest).onRenderUpdate(()=>source.alphaTest));
  mat.normalNode=normalMap(texture(source.normalMap,atlas),uniform(source.normalScale));
  mat.roughnessNode=texture(source.roughnessMap,atlas).g.mul(uniform(source.roughness).onRenderUpdate(()=>source.roughness));
  const view=cameraPosition.sub(varying.get('vLeafWorld')).normalize();
  const through=view.negate().dot(uniform(frame.uLightDir.value)).max(0).pow(uniform(uniforms.uLeafBacklightPower.value).onRenderUpdate(()=>uniforms.uLeafBacklightPower.value));
  const thin=varying.get('vLeafNormal').normalize().dot(view).abs().mul(-.6).add(1);
  mat.emissiveNode=mat.colorNode.mul(uniform(uniforms.uLeafBacklight.value,'color')).mul(through.mul(thin));
  mat.name='Night '+name;mat.metalness=0;
  return mat;
}

import {sceneOutput} from './scene-output';

export async function openNightWatch(renderer,signal,overlay,_id,graphics={}){
  signal.throwIfAborted();
  const owned=new Set();
  const host={gl:renderer,convertCache(source){
    const m=rawMaterial('cache',source);owned.add(m);return m;
  }};
  const camera=new PerspectiveCamera(55,1,.1,400);
  camera.coordinateSystem=renderer.coordinateSystem;camera.layers.enable(1);
  const env=new Environment(host,camera),scene=env.scene,terrain=new Terrain(),air=new Atmosphere();
  const sky=new Sky(air),moon=new Moon(),ground=new Ground(env,{terrain,atmosphere:air});
  const deps={terrain,atmosphere:air,cache:ground.cache};
  const fog=new GroundFog(deps),leaves=new Leaves({...deps,environment:env});
  scene.add(sky.mesh,moon.mesh,ground.mesh,fog.mesh,leaves.group);
  const passNode=pass(scene,camera,{samples:settings.post.samples});
  passNode.renderTarget.samples=settings.post.samples;
  const color=passNode.getTextureNode('output'),sceneDraw=passNode.updateBefore.bind(passNode);
  passNode.updateBefore=f=>{sceneDraw(f);overlay(passNode.renderTarget,camera);};
  const post=settings.post;
  const glow=post.enabled && post.bloomStrength>.001?bloom(color,3*post.bloomStrength,post.bloomRadius,post.bloomThreshold):null;
  const display=convertToTexture(renderOutput(glow?vec4(color.rgb.add(glow.rgb),1):color,ACESFilmicToneMapping,SRGBColorSpace),
    null,null,{type:UnsignedByteType,minFilter:LinearFilter,magFilter:LinearFilter,depthBuffer:false});
  const grade={uTime:uniform(0),uAberration:uniform(post.chromaticAberration),uVignette:uniform(post.vignette),
    uContrast:uniform(post.contrast),uSaturation:uniform(post.saturation),uTemperature:uniform(post.temperature),
    uLift:uniform(post.lift),uGain:uniform(post.gain),uGrain:uniform(post.grain),uFlashStrength:uniform(0),uFlashColor:uniform(new Color())};
  const pipeline=new RenderPipeline(renderer,gradeNode(display,grade));pipeline.outputColorTransform=false;
  const outputSettings=sceneOutput(pipeline,color,graphics);
  scene.fogNode=callStage(stages.haze,air.uniforms,{vRadiance:output.rgb,vSurface:positionWorld});
  const textureLoader=new TextureLoader();
  const url=name=>{
    const path=name.replace(/^\.\//,''),hash=manifest['night-watch'].assets[path];
    if(!hash)throw Error('Missing Night Watch asset '+path);
    return new URL(`scenes/combat-apps/data/${hash.slice(0,20)}.${path.split('.').pop()}`,document.baseURI).href;
  };
  const assets={loadTexture:name=>textureLoader.loadAsync(url(name))};
  function assign(mesh,material){mesh.material=material;owned.add(material);}
  function dispose(){
    outputSettings.dispose();
    for(const m of owned)m.dispose();
    for(const obj of [leaves,fog,ground,terrain,moon,sky,env,glow,passNode,pipeline])obj?.dispose();
    display.renderTarget?.dispose();display.dispose();scene.clear();
  }
  try{
    const jobs=await Promise.allSettled([ground.loadTextures(assets),leaves.load(assets,host),moon.load(assets),
      new HDRLoader().loadAsync(url('hdri/spruit_sunrise.hdr')).then(async probe=>{
        if(signal.aborted){probe.dispose();return;}await env.loadEnvironment(probe);frame.uEnvMap.value=env.equirect;
      })]);
    for(const job of jobs)if(job.status==='rejected')throw job.reason;
    signal.throwIfAborted();
    terrain.update();ground.update(0,0,0);env.update();
    sky.discEnabled=!moon.active;sky.update(0);moon.update();
    assign(sky.mesh,rawMaterial('sky',sky.material));assign(moon.mesh,rawMaterial('moon',moon.material));
    assign(fog.mesh,rawMaterial('fog',fog.material));assign(ground.mesh,groundMaterial(ground));
    const worldLights=settings.environment.keyCharacterOnly?lights([env.ambient,env.hemi]):null;
    ground.mesh.material.lightsNode=worldLights;
    for(const key of ['litter','drift']){
      const system=leaves[key];
      if(system){assign(system.mesh,leafMaterial(key,system,leaves));system.mesh.material.lightsNode=worldLights;}
    }
    const last=new Vector2(),velocity=new Vector2(),anchor=new Vector3();let placed=false;
    function update(dt,t,p){
      const h=terrain.heightAt(p.x,p.z);
      if(placed && dt>0)velocity.set((p.x-last.x)/dt,(p.z-last.y)/dt);else velocity.set(0,0);
      last.set(p.x,p.z);placed=true;anchor.set(p.x,h,p.z);
      terrain.update();air.update();sky.discEnabled=!moon.active;sky.update(t);moon.update();
      env.setFocus(p.x,p.z,h);env.update();ground.update(t,p.x,p.z);fog.update(t,anchor);
      leaves.update(dt,t,anchor,velocity);grade.uTime.value=t;
    }
    update(0,0,anchor);
    const previous=renderer.getRenderTarget();
    try{renderer.setRenderTarget(passNode.renderTarget);await renderer.compileAsync(scene,camera);}
    finally{renderer.setRenderTarget(previous);}
    signal.throwIfAborted();
    return {camera,env,target:passNode.renderTarget,dispose,render(dt,t,p){
      const exposure=renderer.toneMappingExposure;
      try{renderer.toneMappingExposure=post.exposure;update(dt,t,p);outputSettings.update();pipeline.render();}
      finally{renderer.toneMappingExposure=exposure;}
    }};
  }catch(error){dispose();throw error;}
}
