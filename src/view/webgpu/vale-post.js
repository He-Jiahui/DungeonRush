import {DataTexture,Matrix4} from 'three/webgpu';
import {AoPass,FogPass,TAAPass} from '../../../references/unsung-vale/src/engine/post.js';
import {Volumetrics} from '../../../references/unsung-vale/src/engine/volumetrics.js';
import {makeTarget} from './vale-pass.js';

/** The source post chain consumes bottom-left HDR and WebGPU window depth.
 * TAA reconstructs a display-sized history from the jittered scene resolution. */
export class ValePost {
  constructor(pipe,camera,quality){
    this.pipe=pipe;
    this.camera=camera;
    this.scale={low:.55,medium:.63,high:.8}[quality];
    pipe.camUniforms.uCamWorld={value:camera.matrixWorld};
    pipe.camUniforms.uProjInv={value:camera.projectionMatrixInverse};
    this.noVolume=new DataTexture(new Uint8Array([0,0,0,255]),1,1);
    this.noVolume.needsUpdate=true;
    this.fog=new FogPass(pipe);
    this.fog.noVolume=this.noVolume;
    // Water was built with the same atmosphere parameters as the final fog.
    this.fog.uniforms.uHaze.value=pipe.fog.uniforms.uHaze.value;
    this.fog.uniforms.uMist.value=pipe.fog.uniforms.uMist.value;
    pipe.fog=this.fog;
    this.ao=new AoPass(pipe);
    this.taa=new TAAPass(pipe);
    this.volume=quality==='low'?null:new Volumetrics(pipe);
    this.fogTarget=makeTarget(1,1);
    this.viewProj=new Matrix4();
  }
  resize(w,h,rw,rh){
    this.fogTarget.setSize(rw,rh);this.ao.setSize(rw,rh);
    this.volume?.setSize(rw,rh);this.taa.setSize(w,h);
  }
  jitter(w,h){
    const c=this.camera;
    this.viewProj.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
    this.taa.applyJitter(c,w,h);
  }
  render(renderer,color,depth,w,h){
    const vol=this.volume?.render(renderer,depth);
    const ao=this.ao.render(renderer,depth,this.camera);
    this.fog.render(renderer,color,depth,this.fogTarget,vol,this.volume?.maxDist??0,ao);
    const resolved=this.taa.render(renderer,this.fogTarget.texture,depth,w,h);
    this.taa.prevViewProj.copy(this.viewProj);
    return resolved;
  }
  dispose(){
    for(const r of [this.fogTarget,this.fog.pass,this.ao.pass,this.ao.target,this.volume?.pass,this.volume?.target,
      this.taa.pass,...(this.taa.history??[]),this.noVolume])r?.dispose();
  }
}
