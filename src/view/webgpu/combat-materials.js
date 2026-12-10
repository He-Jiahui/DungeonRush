import { DataTexture, MeshBasicNodeMaterial } from 'three/webgpu';
import { Fn, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, expression, modelNormalMatrix, modelViewMatrix,
  modelWorldMatrix, screenCoordinate, screenSize, texture, uniform, varyingProperty, vec2, wgslFn } from 'three/tsl';
import programs from './generated/combat-programs.json';
import { shaderKey } from './shader-key';

const matrices={modelMatrix:modelWorldMatrix,viewMatrix:cameraViewMatrix,modelViewMatrix,normalMatrix:modelNormalMatrix,
  projectionMatrix:cameraProjectionMatrix,cameraPosition};
const stages=new WeakMap();
const transparentPixel=new DataTexture(new Uint8Array([0,0,0,0]),1,1);
transparentPixel.needsUpdate=true;
function nativeStage(stage) {
  if(!stages.has(stage))stages.set(stage,wgslFn(stage.wgsl));
  return stages.get(stage);
}

function bindings(stage, source) {
  const args={};
  for(const u of stage.uniforms){
    const name='arg_'+u.name;
    if(matrices[u.name]){args[name]=matrices[u.name];continue;}
    const box=source.uniforms[u.name];
    if(!box)throw Error(`Missing shader uniform ${u.name} on ${source.name}`);
    const bind=value=>uniform(value(),value()?.isColor?'color':u.type).onRenderUpdate(value);
    if(!u.count)args[name]=bind(()=>box.value);
    else for(let i=0;i<u.count;i++)args[`${name}_${i}`]=bind(()=>box.value[i]);
  }
  for(const [i,t] of stage.textures.entries()){
    const box=source.uniforms[t.name];
    // r185 normally replaces nearest sampling with textureLoad and drops its
    // sampler binding. The imported WGSL explicitly takes both handles.
    const map=texture(box.value??transparentPixel).gather(0).onRenderUpdate(()=>box.value??transparentPixel);
    args[`drTex${i}`]=map;
    args[`drSampler${i}`]=map;
  }
  return args;
}

export function combatMaterial(source) {
  if(!source.isShaderMaterial)return;
  const program=programs[shaderKey(source)];
  if(!program)return;
  const {vertex,fragment}=program;
  const material=new MeshBasicNodeMaterial();
  material.name='Dungeon '+program.name;
  const va=bindings(vertex,source),fa=bindings(fragment,source);
  for(const input of vertex.inputs)va['in_'+input.name]=attribute(input.name,input.type);
  const varyings=new Map(vertex.outputs.map(o=>[o.name,varyingProperty(o.type,'drV_'+o.name)]));
  for(const input of fragment.inputs)fa['in_'+input.name]=input.name==='drWindowXY'
    ? vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y)) : varyings.get(input.name);
  material.vertexNode=Fn(()=>{
    const clip=nativeStage(vertex)(va).toVar('drClip');
    for(const o of vertex.outputs)varyings.get(o.name).assign(expression(o.read,o.type));
    return clip;
  })();
  material.fragmentNode=nativeStage(fragment)(fa);
  return material;
}

export function syncPipelineState(material,source) {
  for(const key of ['transparent','depthTest','depthWrite','depthFunc','colorWrite','side','forceSinglePass',
    'blending','blendSrc','blendDst','blendEquation','blendSrcAlpha','blendDstAlpha','blendEquationAlpha',
    'polygonOffset','polygonOffsetFactor','polygonOffsetUnits','toneMapped','fog','visible']){
    material[key]=source[key];
  }
}
