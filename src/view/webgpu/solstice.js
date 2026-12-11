import * as T from 'three/webgpu';
import {Fn,attribute,cameraPosition,expression,mix,normalWorldGeometry,output,positionWorld,
  screenCoordinate,screenSize,texture,textureLoad,transformNormalToView,uniform,varyingProperty,vec2,vec3,vec4,wgslFn} from 'three/tsl';
import {buildMonument} from '../../../assets/stonehenge/scene.js';
import {loadSolsticeSurfaces} from '../scenes/solstice-surfaces';
import {authoredBindings,authoredMaterial,syncPipelineState} from './combat-materials';
import stages from './generated/solstice-shaders.json';

const functions=new WeakMap();
function invoke(stage,uniforms,inputs){
  if(!functions.has(stage))functions.set(stage,wgslFn(stage.wgsl));
  const args=authoredBindings(stage,{uniforms});
  for(const input of stage.inputs)args['in_'+input.name]=inputs[input.name]??attribute(input.name,input.type);
  return functions.get(stage)(args);
}

// The donor attenuates the total reflected specular term (wet chalk, worn paths
// and rough stone have different reflectance) after evaluating physical lighting.
class MonumentMaterial extends T.MeshStandardNodeMaterial{
  setupLightingModel(builder){
    const model=super.setupLightingModel(builder);
    const finish=model.finish.bind(model);
    model.finish=b=>{
      finish(b);
      const {directSpecular,indirectSpecular}=b.context.reflectedLight;
      b.context.outgoingLight.subAssign(directSpecular.add(indirectSpecular).mul(this.specularScale.oneMinus()));
    };
    return model;
  }
}
function surfaceMaterial(name,source,uniforms){
  const material=new MonumentMaterial();
  const inputs={vWPos:positionWorld,vWNrm:normalWorldGeometry};
  const color=invoke(stages[name+'Color'],uniforms,inputs).toVar('solsticeSurface');
  const normal=invoke(stages[name+'Normal'],uniforms,inputs).toVar('solsticeNormal');
  material.name='Solstice '+name;
  material.vertexColors=source.vertexColors;
  material.colorNode=color.rgb;
  material.roughnessNode=color.a;
  material.normalNode=normal.xyz;
  material.specularScale=normal.a;
  material.metalness=source.metalness;
  return material;
}
function bladeMaterial(ring,uniforms){
  const material=new T.MeshLambertNodeMaterial({side:T.DoubleSide});
  const all={...uniforms,...ring.u};
  const bladeColor=varyingProperty('vec3','solsticeBladeColor');
  material.name='Solstice windblown grass';
  material.positionNode=Fn(()=>{
    const p=invoke(stages.blade,all,{}).toVar('solsticeBladePos');
    bladeColor.assign(expression(stages.blade.outputs[0].read,'vec3'));
    return p.xyz;
  })();
  material.colorNode=bladeColor;
  material.normalNode=transformNormalToView(uniform(uniforms.uSunTilt.value).add(vec3(0,1,0)).normalize());
  return material;
}

// r160 samples its packed shadow map with nearest taps. The native map already
// stores the orthographic sun depth; convert the source tap offsets to top-left UV.
const filter=wgslFn(`fn solsticeSunShadow(depth:texture_depth_2d,p:vec3f,world:vec2f,scale:vec3f,pixel:vec2f)->f32 {
  let edge=1.-smoothstep(84.,126.,length(world)); if(edge<=0.){return 1.;}
  let dims=vec2i(textureDimensions(depth));
  let search=scale.xy*vec2f(.5,-.5);
  let offsets=array<vec2f,9>(vec2f(0.),vec2f(1.,0.),vec2f(-1.,0.),vec2f(0.,1.),vec2f(0.,-1.),
    vec2f(1.4142),vec2f(-1.4142),vec2f(1.4142,-1.4142),vec2f(-1.4142,1.4142));
  var sum=0.;var count=0.;
  for(var i=0;i<9;i++){
    let at=clamp(vec2i((p.xy+offsets[i]*search)*vec2f(dims)),vec2i(0),dims-1);
    let z=textureLoad(depth,at,0);if(z<p.z){sum+=z;count+=1.;}
  }
  if(count<.5){return 1.;}
  let dist=max((p.z-sum/count)*scale.z,0.);
  let radius=max(dist*.005*scale.xy,vec2f(.8)/vec2f(dims))*vec2f(1.,-1.);
  let angle=6.2832*fract(52.9829189*fract(dot(pixel,vec2f(.06711056,.00583715))));
  let rot=mat2x2f(cos(angle),sin(angle),-sin(angle),cos(angle));
  let disk=array<vec2f,12>(vec2f(-.326,-.406),vec2f(-.840,-.074),vec2f(-.696,.457),vec2f(-.203,.621),
    vec2f(.962,-.195),vec2f(.473,-.480),vec2f(.519,.767),vec2f(.185,-.893),
    vec2f(.507,.064),vec2f(.896,.412),vec2f(-.322,-.933),vec2f(-.792,-.598));
  var lit=0.;
  for(var i=0;i<12;i++){
    let at=clamp(vec2i((p.xy+rot*disk[i]*radius)*vec2f(dims)),vec2i(0),dims-1);
    lit+=step(p.z,textureLoad(depth,at,0));
  }
  return 1.-(1.-lit/12.)*edge*exp(-dist*dist/8100.);
}`);

import {sceneOutput} from './scene-output';

export async function openSolstice(renderer,signal,overlay,_id,graphics={}){
  const pixels=await loadSolsticeSurfaces(signal);
  signal.throwIfAborted();
  const adapter={shadowMap:{},capabilities:{getMaxAnisotropy:()=>renderer.getMaxAnisotropy()},render};
  const model=buildMonument(T,adapter,pixels),{scene,camera,U,sunLight,sky}=model;
  camera.coordinateSystem=renderer.coordinateSystem;
  const target=new T.RenderTarget(1,1,{samples:4,type:T.HalfFloatType,depthTexture:new T.DepthTexture()});
  const grade=new T.RenderPipeline(renderer,texture(target.texture));
  const outputSettings=sceneOutput(grade,grade.outputNode,graphics);
  const size=new T.Vector2();
  const replacements=new Map([[model.groundMat,surfaceMaterial('ground',model.groundMat,U)],
    [model.stoneMat,surfaceMaterial('stone',model.stoneMat,U)],
    ...[model.grassNear,model.grassFar].map(r=>[r.mesh.material,bladeMaterial(r,U)])]);
  const skyMat=authoredMaterial({name:'Solstice sky',vertex:stages.skyVertex,fragment:stages.skyFragment},sky.material);
  syncPipelineState(skyMat,sky.material);skyMat.fog=false;
  replacements.set(sky.material,skyMat);
  scene.traverse(o=>{if(replacements.has(o.material))o.material=replacements.get(o.material);});
  const scale=uniform(U.uShadowP.value),sun=uniform(U.uSunDir.value);
  const away=uniform(U.uHorA.value,'color'),toward=uniform(U.uHorB.value,'color'),density=uniform(U.uFogDensity.value);
  scene.fogNode=Fn(()=>{
    const ray=positionWorld.sub(cameraPosition);
    const m=ray.xz.add(1e-5).normalize().dot(sun.xz.add(1e-5).normalize()).max(0);
    const horizon=mix(away,toward,m.pow(3).mul(m.mul(.65).add(.35)));
    const transmittance=ray.dot(ray).mul(density.mul(density)).negate().exp();
    return vec4(mix(horizon,output.rgb,transmittance),output.a);
  })();
  sunLight.shadow.autoUpdate=false;
  sunLight.shadow.filterNode=Fn(({depthTexture,shadowCoord})=>filter({
    depth:textureLoad(depthTexture),p:shadowCoord,world:positionWorld.xz,scale,
    pixel:vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y))
  }));
  function resize(){
    renderer.getDrawingBufferSize(size);target.setSize(size.x,size.y);
  }
  function render(){
    resize();
    const previous=renderer.getRenderTarget(),exposure=renderer.toneMappingExposure,shadows=renderer.shadowMap.enabled;
    try{
      renderer.toneMappingExposure=adapter.toneMappingExposure;renderer.shadowMap.enabled=graphics.shadows??true;
      if (sunLight.castShadow!==renderer.shadowMap.enabled) {sunLight.castShadow=renderer.shadowMap.enabled;sunLight.shadow.needsUpdate=sunLight.castShadow;}
      if(adapter.shadowMap.needsUpdate){sunLight.shadow.needsUpdate=true;adapter.shadowMap.needsUpdate=false;}
      renderer.setRenderTarget(target);renderer.render(scene,camera);
      overlay(target,camera);
      renderer.setRenderTarget(previous);outputSettings.update();grade.render();
    }finally{renderer.setRenderTarget(previous);renderer.toneMappingExposure=exposure;renderer.shadowMap.enabled=shadows;}
  }
  function dispose(){
    outputSettings.dispose();
    grade.dispose();target.dispose();model.dispose();
    for(const source of replacements.keys())source.dispose();
  }
  try{
    resize();
    signal.throwIfAborted();
    const previous=renderer.getRenderTarget(),enabled=renderer.shadowMap.enabled;
    try{
      renderer.shadowMap.enabled=graphics.shadows??true;renderer.setRenderTarget(target);
      await renderer.compileAsync(scene,camera);
    }finally{renderer.setRenderTarget(previous);renderer.shadowMap.enabled=enabled;}
    signal.throwIfAborted();
    return {camera,target,env:{sun:sunLight,hemi:model.hemi},render:dt=>model.draw(dt),dispose};
  }catch(error){dispose();throw error;}
}
