import { HalfFloatType, Matrix4, NearestFilter, NodeUtils, RGFormat } from 'three/webgpu';
import { Fn, cameraProjectionMatrix, cameraViewMatrix, emissive, metalness, mrt, normalView, output, outputStruct, positionWorld, roughness, uniform, vec2, vec4, velocity } from 'three/tsl';

export function motionSkin(mesh,enable){
  if(mesh.isSkinnedMesh)NodeUtils.getDataFromObject(mesh).useVelocity=enable;
}

export function surfaceFragment(material) {
  // Custom fragments bypass Three's automatic MRT handling. Apply fog and
  // premultiplication to color only, including in auxiliary single-target draws.
  const outputFor=material.setupOutput.bind(material);
  material.setupOutput=(builder,value)=>{
    const color=outputFor(builder,value);
    return builder.renderer.getMRT()?.has('surface') ? outputStruct(color,vec4(0),vec4(0),vec2(0)) : color;
  };
}

// Only PBR materials populate the physical property nodes. A zero normal
// marks unlit surfaces so consumers can fall back to depth reconstruction.
export function surfaceFrame(target) {
  const pbr = (value,leaf=vec4(0))=>Fn(({material})=>material.isMeshStandardNodeMaterial || material.isMeshStandardMaterial ? value :
    material.userData?.windLeaf ? leaf : vec4(0))();
  // Naming this attachment 'velocity' makes Three provision four more vertex
  // locations on *every* instance, beyond WebGPU limits on the field crops.
  const previous=uniform(new Matrix4());
  const motion=Fn(({object})=>{
    if(!object.isInstancedMesh)return velocity.clamp(-2,2);
    const point=vec4(positionWorld,1);
    const now=cameraProjectionMatrix.mul(cameraViewMatrix).mul(point), old=previous.mul(point);
    return now.xy.div(now.w.max(.01)).sub(old.xy.div(old.w.max(.01))).clamp(-2,2);
  })();
  // A negative roughness tags dyed actors without spending another attachment.
  const finish=Fn(({material})=>material.isPaintedActor ? roughness.negate() : roughness)();
  const graph=mrt({output, surface:pbr(vec4(normalView,finish),vec4(normalView,.89)),
    radiance:pbr(vec4(emissive,metalness)), motion});
  target.texture.name='output';
  const attachments=['surface','radiance','motion'].map(name=>{
    const t=target.texture.clone();
    t.name=name;
    t.type=HalfFloatType;
    t.minFilter=t.magFilter=NearestFilter;
    if(name==='motion')t.format=RGFormat;
    return t;
  });
  target.textures.push(...attachments);
  return {attachments,beauty:[target.texture],graph,advance(camera){previous.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);}};
}
