import { DataTexture, DepthTexture, InstancedInterleavedBuffer, MeshBasicNodeMaterial, MeshLambertNodeMaterial } from 'three/webgpu';
import { Fn, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, expression, float, frontFacing, int, instancedDynamicBufferAttribute, mat3, mat4, modelNormalMatrix, modelViewMatrix,
  modelWorldMatrix, normalLocal, positionGeometry, positionLocal, positionWorld, reference, samplerComparison, screenCoordinate, screenSize, texture, transformNormalToView, uniform, varyingProperty, vec2, vec3, vec4, wgslFn } from 'three/tsl';
import programs from './generated/combat-programs.json';
import valeBlade from './generated/vale-blade.json';
import lanternAtlas from './generated/lantern-atlas.json';
import { shaderKey } from './shader-key';
import { gunzipSync } from 'fflate';
import { valeInteriorMaterial } from './vale-interior';

const families=new Map();
const sourcePrograms=new Map();
const convertedFamilies=new Set(['linear','ext','avatar','extended','hand']);
/** @param {string} family @param {typeof import('../warmupWorkers').decodePrograms} [decode] */
export function loadSourcePrograms(family,decode) {
  if(!convertedFamilies.has(family))return Promise.resolve(false);
  if(!families.has(family)){
    const load=async()=>{
      const response=await fetch(new URL(`${family}-wgsl.json.gz`,import.meta.url));
      if(!response.ok)throw Error(`Native spell programs ${family}: HTTP ${response.status}`);
      const data=decode?null:new Uint8Array(await response.arrayBuffer());
      const {programs:indices,stages}=decode?await decode(response):JSON.parse(new TextDecoder().decode(data[0]===0x1f&&data[1]===0x8b?gunzipSync(data):data));
      for(const [key,[v,f]] of Object.entries(indices))sourcePrograms.set(key,{name:'spell',vertex:stages[v],fragment:stages[f]});
      return true;
    };
    families.set(family,load().catch(error=>{families.delete(family);throw error;}));
  }
  return families.get(family);
}

// An authored ShaderMaterial can consume the full instance transform, including nonuniform scale.
const matrixBuffers=new WeakMap();
const instanceTransform=Fn((_,builder)=>{
  const source=builder.object.instanceMatrix;
  let interleaved=matrixBuffers.get(source);
  if(!interleaved){
    interleaved=new InstancedInterleavedBuffer(source.array,16);
    matrixBuffers.set(source,interleaved);
  }
  const columns=[0,4,8,12].map(offset=>instancedDynamicBufferAttribute(interleaved,'vec4',16,offset));
  columns[0].onObjectUpdate(()=>{interleaved.version=source.version;});
  return mat4(...columns);
});

const matrices={modelMatrix:modelWorldMatrix,viewMatrix:cameraViewMatrix,modelViewMatrix,normalMatrix:modelNormalMatrix,
  projectionMatrix:cameraProjectionMatrix,cameraPosition,drViewportSize:screenSize};
const stages=new WeakMap();
const transparentPixel=new DataTexture(new Uint8Array([0,0,0,0]),1,1);
transparentPixel.needsUpdate=true;
const emptyHeight=new DepthTexture(1,1);
const foliageDepth=wgslFn(`fn foliageDepth(p:vec3f,root:f32,flat:f32,eye:vec3f,view:mat4x4f,proj:mat4x4f)->f32 {
  var hit=p;
  if(flat>.5 && eye.y>p.y+.02) {
    let y=root+.004+max(p.y-root,0.)*.03;
    hit=eye+(p-eye)*((eye.y-y)/(eye.y-p.y));
  }
  let clip=proj*view*vec4f(hit,1.);
  return clamp(clip.z/clip.w,0.,1.);
}`);
// Both projection and instancing are already in the translated vertex stage.
// The standard local-position prelude would add a second, unused matrix buffer
// named after its runtime ID, giving every new cast a different pipeline.
class AuthoredShaderMaterial extends MeshBasicNodeMaterial {
  setupPosition(builder) {
    if(this.useSourceSkin && builder.object.isSkinnedMesh)super.setupPosition(builder);
  }
}
function nativeStage(stage) {
  if(!stages.has(stage))stages.set(stage,wgslFn(stage.wgsl));
  return stages.get(stage);
}

export function authoredBindings(stage, source, objectUniforms) {
  const args={};
  for(const u of stage.uniforms){
    const name='arg_'+u.name;
    if(objectUniforms?.[u.name]){args[name]=objectUniforms[u.name];continue;}
    if(u.name==='instanceMatrix'){args[name]=instanceTransform();continue;}
    if(matrices[u.name]){args[name]=matrices[u.name];continue;}
    const box=source.uniforms[u.name];
    if(!box){
      // Active GL uniforms start at zero, including optional inputs which a material never assigns.
      const zero=({float,int,vec2,vec3,vec4,mat3,mat4})[u.type](0);
      if(!u.count)args[name]=zero;
      else for(let i=0;i<u.count;i++)args[`${name}_${i}`]=zero;
      continue;
    }
    const bind=value=>uniform(value(),value()?.isColor?'color':u.type).onRenderUpdate(value);
    if(!u.count)args[name]=bind(()=>box.value);
    else for(let i=0;i<u.count;i++)args[`${name}_${i}`]=bind(()=>box.value[i]);
  }
  for(const [i,t] of stage.textures.entries()){
    const box=source.uniforms[t.name];
    // r185 normally replaces nearest sampling with textureLoad and drops its
    // sampler binding. The imported WGSL explicitly takes both handles.
    const fallback=t.depth?emptyHeight:transparentPixel;
    const node=texture(box.value??fallback);
    const compare=t.type==='sampler2DShadow';
    const map=(compare?node.compare(0):t.loadOnly?node:node.gather(0)).onRenderUpdate(()=>box.value??fallback);
    args[`drTex${i}`]=map;
    if(!t.loadOnly)args[`drSampler${i}`]=compare?samplerComparison(map):map;
  }
  return args;
}

export function combatMaterial(source,object) {
  if(source.userData.lanternAtlas && source.map){
    const material=new MeshBasicNodeMaterial({side:source.side,vertexColors:source.vertexColors});
    material.name='LanternTown atlas';
    const args=authoredBindings(lanternAtlas,{uniforms:{map:{value:source.map}}});
    const texel=nativeStage(lanternAtlas)({...args,in_vMapUv:attribute('uv','vec2'),in_vLayer:attribute('aLayer','float')});
    material.colorNode=vec4(uniform(source.color),1).mul(texel);
    material.opacityNode=reference('opacity','float',source);
    return material;
  }
  if(source.userData.valeInterior)return valeInteriorMaterial(source);
  if(source.userData.valeBladeTime)return valeBladeMaterial(source);
  if(!source.isShaderMaterial)return;
  const key=shaderKey(source,object);
  const program=programs[key]??sourcePrograms.get(key);
  if(!program)return;
  return authoredMaterial(program,source);
}

function valeBladeMaterial(source) {
  const material=new MeshLambertNodeMaterial({side:source.side});
  const pigment=varyingProperty('vec3','valeGrassPigment');
  const rootHeight=varyingProperty('float','valeGrassRootY');
  const clock=source.userData.valeBladeTime;
  const time=uniform(clock.value).onRenderUpdate(()=>clock.value);
  material.name='Vale meadow blades';
  material.positionNode=Fn(()=>{
    // Meadow instances only translate. Lambert has already applied that
    // translation when it evaluates positionNode.
    const root=positionLocal.sub(positionGeometry).toVar('valeGrassRoot');
    rootHeight.assign(modelWorldMatrix.mul(vec4(root,1)).y);
    const pose=nativeStage(valeBlade)({in_position:positionGeometry,in_rootPosition:root,arg_uTime:time}).toVar('valeGrassPose');
    pigment.assign(expression(valeBlade.outputs[0].read,'vec3'));
    return pose.xyz;
  })();
  material.colorNode=pigment;
  material.normalNode=transformNormalToView(vec3(.1,.98,.14).normalize());
  material.depthNode=foliageDepth({p:positionWorld,root:rootHeight,flat:float(1),eye:cameraPosition,
    view:cameraViewMatrix,proj:cameraProjectionMatrix});
  return material;
}

export function authoredMaterial(program,source,objectUniforms) {
  const {vertex,fragment}=program;
  const material=new AuthoredShaderMaterial();
  material.useSourceSkin=vertex.inputs.some(input=>input.name==='drSkinnedPosition');
  material.name='Dungeon '+program.name;
  const va=authoredBindings(vertex,source,objectUniforms),fa=authoredBindings(fragment,source,objectUniforms);
  for(const input of vertex.inputs){
    const adapted={drSkinnedPosition:positionLocal,drSkinnedNormal:normalLocal}[input.name];
    va['in_'+input.name]=input.name==='instanceColor'?Fn((_,builder)=>
      instancedDynamicBufferAttribute(builder.object.instanceColor,'vec3'))():adapted??attribute(input.name,input.type);
  }
  const varyings=new Map(vertex.outputs.map(o=>[o.name,varyingProperty(o.type,'drV_'+o.name)]));
  const fragmentInputs=new Map(varyings);
  fragmentInputs.set('drWindowXY',vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y)));
  fragmentInputs.set('drFront',frontFacing.select(1,0));
  for(const input of fragment.inputs)fa['in_'+input.name]=fragmentInputs.get(input.name);
  material.vertexNode=Fn(()=>{
    const clip=nativeStage(vertex)(va).toVar('drClip');
    for(const o of vertex.outputs)varyings.get(o.name).assign(expression(o.read,o.type));
    return clip;
  })();
  material.fragmentNode=nativeStage(fragment)(fa);
  if(program.groundDepth)material.depthNode=foliageDepth({p:varyings.get('vWorld'),root:varyings.get('vRootY'),
    flat:varyings.get('vFlat'),eye:cameraPosition,view:cameraViewMatrix,proj:cameraProjectionMatrix});
  return material;
}

export function syncPipelineState(material,source) {
  for(const key of ['transparent','depthTest','depthWrite','depthFunc','colorWrite','side','forceSinglePass',
    'blending','blendSrc','blendDst','blendEquation','blendSrcAlpha','blendDstAlpha','blendEquationAlpha',
    'polygonOffset','polygonOffsetFactor','polygonOffsetUnits','toneMapped','fog','visible']){
    material[key]=source[key];
  }
}
