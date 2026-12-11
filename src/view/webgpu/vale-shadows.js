import {AlwaysDepth,DepthTexture,FloatType,LessEqualCompare,LinearFilter,NearestFilter,NodeMaterial,
  QuadMesh,RedFormat,RenderTarget,WebGPUCoordinateSystem} from 'three/webgpu';
import {float,vec4} from 'three/tsl';
import {Shadows} from '../../../references/unsung-vale/src/engine/shadows.js';

export function shadowTarget(w,h){
  const depth=new DepthTexture(w,h,FloatType);
  depth.minFilter=depth.magFilter=LinearFilter;
  depth.compareFunction=LessEqualCompare;
  return new RenderTarget(w,h,{format:RedFormat,type:FloatType,depthTexture:depth,minFilter:NearestFilter,magFilter:NearestFilter});
}

export function createValeShadows(pipe,quality,enabled=quality!=='low'){
  const shadows=new Shadows(pipe,enabled?{}:{size:1,staticSize:[1,1]});
  shadows.enabled=enabled;
  shadows.rate=quality==='high'?1:2;
  shadows.soft=quality==='high'?true:quality==='medium'?'near':false;
  shadows.setEnabled=next=>{
    if(shadows.enabled===next)return;
    shadows.enabled=next;
    shadows.size=next?1536:1;
    shadows.staticSize=next?[4096,1024]:[1,1];
    shadows.static.setSize(...shadows.staticSize);
    shadows.csm.setSize(shadows.size*2,shadows.size);
    shadows.uniforms.uShadowInfo.value.x=1/shadows.size;
    shadows.uniforms.uShadowInfo.value.y=1/shadows.staticSize[0];
    shadows.uniforms.uSoftLimit.value.z=1.2/shadows.size;
    shadows._staticDirty=true;
  };
  for(const cam of [shadows.staticCam,...shadows.cams])cam.coordinateSystem=WebGPUCoordinateSystem;
  const mat=new NodeMaterial();
  mat.name='Vale shadow cascade clear';
  mat.fragmentNode=vec4(1);
  mat.depthNode=float(1);
  mat.depthFunc=AlwaysDepth;
  mat.depthWrite=mat.depthTest=true;
  mat.toneMapped=false;
  const clear=new QuadMesh(mat);
  // WebGPU attachment clears affect the entire atlas. A depth-writing draw respects
  // the source cascade's viewport and preserves the other cascade between updates.
  pipe.clearShadow=()=>pipe.renderer.render(clear,clear.camera);
  shadows.release=()=>{mat.dispose();shadows.static.dispose();shadows.csm.dispose();};
  return shadows;
}
