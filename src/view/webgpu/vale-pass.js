import {HalfFloatType,LinearFilter,NodeMaterial,QuadMesh,RenderTarget} from 'three/webgpu';
import {samplerComparison,screenCoordinate,screenSize,screenUV,texture,texture3D,uniform,vec2,wgslFn} from 'three/tsl';
import passes from './generated/vale-passes.json';

const functions=new WeakMap();
export function valeStage(name){return typeof passes[name]==='string'?passes[passes[name]]:passes[name];}
export function valeFragment(name,uniforms,{flipY=false}={}){
  const stage=valeStage(name);
  if(!stage)throw Error(`Missing native Vale pass ${name}`);
  const args={};
  for(const u of stage.uniforms){
    const box=uniforms[u.name];
    if(!box)throw Error(`${name}: missing uniform ${u.name}`);
    if(u.count){
      for(let i=0;i<u.count;i++)args[`arg_${u.name}_${i}`]=uniform(box.value[i],u.type).onRenderUpdate(()=>box.value[i]);
    }else args['arg_'+u.name]=uniform(box.value,box.value?.isColor?'color':u.type).onRenderUpdate(()=>box.value);
  }
  for(const [i,t] of stage.textures.entries()){
    const box=uniforms[t.name];
    if(!box?.value)throw Error(`${name}: missing ${t.name}`);
    const node=t.type==='sampler3D'?texture3D(box.value):texture(box.value);
    const compare=t.type==='sampler2DShadow';
    const bound=(compare?node.compare(0):t.loadOnly?node:node.gather(0)).onRenderUpdate(()=>box.value);
    args['drTex'+i]=bound;
    if(!t.loadOnly)args['drSampler'+i]=compare?samplerComparison(bound):bound;
  }
  for(const f of stage.inputs){
    if(f.name==='drWindowXY')args.in_drWindowXY=vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y));
    else if(f.name==='vUv')args.in_vUv=flipY?screenUV.flipY():screenUV;
    else throw Error(`${name}: unknown fullscreen input ${f.name}`);
  }
  if(!functions.has(stage))functions.set(stage,wgslFn(stage.wgsl));
  return functions.get(stage)(args);
}

export class FullscreenPass{
  constructor({fragment,uniforms={},flipY=false}){
    this.name=fragment;
    this.uniforms=uniforms;
    this.material=new NodeMaterial();
    this.material.name='Vale '+fragment;
    this.material.depthWrite=this.material.depthTest=this.material.toneMapped=false;
    this.mesh=new QuadMesh(this.material);
    this.flipY=flipY;
    this.mesh.onBeforeRender=()=>this.prepare();
  }
  prepare(){this.material.fragmentNode??=valeFragment(this.name,this.uniforms,{flipY:this.flipY});}
  render(renderer,target=null){renderer.setRenderTarget(target);renderer.render(this.mesh,this.mesh.camera);}
  renderRegion(renderer,target,x,y,w,h,layer=0){
    target.scissor.set(x,y,w,h);target.scissorTest=true;
    try{renderer.setRenderTarget(target,layer);renderer.render(this.mesh,this.mesh.camera);}
    finally{target.scissorTest=false;}
  }
  dispose(){this.material.dispose();}
}
export function makeTarget(w,h,opts={}){
  return new RenderTarget(w,h,{type:HalfFloatType,minFilter:LinearFilter,magFilter:LinearFilter,depthBuffer:false,...opts});
}

/** The source's asynchronous sky bake must never leave its target on the shared gameplay renderer. */
export class ValePassRenderer{
  constructor(renderer){this.renderer=renderer;this.target=null;this.layer=0;}
  setRenderTarget(target,layer=0){this.target=target;this.layer=layer;}
  render(mesh,camera){
    const r=this.renderer,previous=r.getRenderTarget(),face=r.getActiveCubeFace(),level=r.getActiveMipmapLevel(),clear=r.autoClear;
    try{
      r.autoClear=false;
      r.setRenderTarget(this.target,this.layer);
      r.render(mesh,camera);
    }finally{r.autoClear=clear;r.setRenderTarget(previous,face,level);}
  }
  settled(){return this.renderer.backend.device.queue.onSubmittedWorkDone();}
  async readRenderTargetPixelsAsync(target,x,y,w,h,dest){
    const data=await this.renderer.readRenderTargetPixelsAsync(target,x,y,w,h);
    dest.set(data);
  }
}
