import { HalfFloatType, Matrix4, NearestFilter, NodeUtils, RGFormat } from 'three/webgpu';
import { Fn, cameraProjectionMatrix, cameraViewMatrix, emissive, metalness, mrt, normalView, output, outputStruct, positionWorld, roughness, uniform, vec2, vec4, velocity, wgslFn } from 'three/tsl';

export function motionSkin(mesh,enable){
  if(mesh.isSkinnedMesh)NodeUtils.getDataFromObject(mesh).useVelocity=enable;
}

const adapted=new WeakSet();
export function surfaceFragment(material) {
  if(adapted.has(material))return;
  adapted.add(material);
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
export function surfaceFrame(target,town=null) {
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
  let surface=pbr(vec4(normalView,finish),vec4(normalView,.89));
  const radiance=pbr(vec4(emissive,metalness));
  let graph=mrt({output,surface,radiance,motion});
  const motionTexture=target.textures.find(t=>t.name==='velocity');
  if(town){
    // The street's authored wetness/planar-reflection mask costs eight
    // attachment bytes. Keep velocity.xy and pack HDR into two exact 11-bit
    // integers so the whole pass still fits the WebGPU 32 byte limit.
    const pack=wgslFn(`fn packLight(e:vec4f)->vec2f {
      let c=round(sqrt(clamp(e.rgb/8.,vec3f(0.),vec3f(1.)))*vec3f(31.,63.,31.));
      return vec2f(c.r+32.*c.g,c.b+32.*round(clamp(e.a,0.,1.)*63.));
    }`);
    const standard=surface;
    surface=Fn(({material})=>{
      const mask=material.mrtNode?.get('wet');
      return mask ? vec4(normalView,mask.g.clamp(.07,1)) : standard;
    })();
    const packed=pack({e:radiance});
    graph=mrt({...town.outputNodes,surface,radiance:packed,velocity:motion});
    graph.setBlendMode('wet',town.getBlendMode('wet'));
    motionTexture.format=RGFormat;
  }
  target.texture.name='output';
  const attachments=['surface','radiance','motion'].map(name=>{
    if(town && name==='motion')return motionTexture;
    const t=target.texture.clone();
    t.name=name;
    t.type=HalfFloatType;
    t.minFilter=t.magFilter=NearestFilter;
    if(name==='motion' || (town && name==='radiance'))t.format=RGFormat;
    return t;
  });
  target.textures.push(...attachments.filter(t=>t!==motionTexture));
  return {attachments,beauty:[target.texture],graph,advance(camera){previous.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);}};
}

// The independently bundled stages submit the world inside an r185 pass.
// Scope interception to its exact target, not its reflection or depth cameras.
// Do not retain the wrapper across a draw or change the pack's pass graph.
export function stageSurfaces(renderer){
  let active;
  function release(){
    if(!active)return;
    const {target,original,name,velocity,format}=active;
    target.dispose();
    target.textures=original;target.texture.name=name;
    if(velocity)velocity.format=format;
    active=undefined;
  }
  function attach(target,town){
    if(active?.target===target)return active;
    release();
    const original=target.textures,name=target.texture.name;
    const velocity=original.find(t=>t.name==='velocity'),format=velocity?.format;
    target.dispose();target.textures=original.slice();
    const surfaces=surfaceFrame(target,town);
    active={...surfaces,target,original,name,velocity,format};
    return active;
  }
  function draw(expected,submit){
    const render=renderer.render;
    renderer.render=function(scene,camera){
      const target=renderer.getRenderTarget(),authored=renderer.getMRT();
      const town=authored?.has('wet') && authored.has('velocity');
      if(!scene.isScene || !camera.isPerspectiveCamera || !target || (expected?target!==expected:!town))
        return render.call(renderer,scene,camera);
      renderer.render=render;
      const pass=attach(target,town?authored:null);
      pass.scene=scene;pass.camera=camera;
      const {transparent,opaque,autoClear}=renderer,background=scene.background,full=target.textures;
      scene.traverseVisible(o=>{
        const m=o.material;
        if(m?.fragmentNode && !m.transparent)surfaceFragment(m);
      });
      try{
        renderer.setMRT(pass.graph);renderer.transparent=false;
        render.call(renderer,scene,camera);
        pass.advance(camera);
        if(transparent){
          // Translucent glass must neither write the street mirror mask nor
          // cache a pipeline keyed by the temporarily compact velocity format.
          renderer.setMRT(null);target.textures=pass.beauty;
          scene.background=null;renderer.opaque=false;renderer.transparent=true;renderer.autoClear=false;
          render.call(renderer,scene,camera);
        }
      }finally{
        scene.background=background;target.textures=full;
        renderer.setMRT(authored);renderer.opaque=opaque;renderer.transparent=transparent;renderer.autoClear=autoClear;
      }
    };
    try{submit();}finally{renderer.render=render;}
  }
  return {draw,release,get active(){return active;}};
}
