import * as THREE from 'three';
import { hostRasterSnapshot } from './hostRasterState';

/** Preserve scene colour across the donor renderers, including opaque models and custom node shaders. */
export class SpellBackdrop {
  private readonly saved = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  private readonly material = new THREE.RawShaderMaterial({
    uniforms: { backdrop: { value: this.saved.texture }, keep: { value: .8 },after:{value:this.saved.texture},tint:{value:new THREE.Color(0xffffff)},gain:{value:1},graded:{value:false} },
    vertexShader: `attribute vec3 position; varying vec2 vUv;
      void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `precision highp float; uniform sampler2D backdrop; uniform float keep; uniform sampler2D after;uniform vec3 tint;uniform float gain;uniform bool graded; varying vec2 vUv;
      void main(){vec3 base=texture2D(backdrop,vUv).rgb;vec3 delta=texture2D(after,vUv).rgb-base;gl_FragColor=graded?vec4(base+delta*tint*gain,1.):vec4(base,keep);}`,
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  private readonly geometry = new THREE.BufferGeometry().setAttribute('position',
    new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3));
  private readonly quad = new THREE.Mesh(this.geometry,this.material);
  private readonly scene = new THREE.Scene();
  get shaderSample() { return this.quad; }

  capture(renderer: THREE.WebGLRenderer) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const target = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), level = renderer.getActiveMipmapLevel();
    const {bounds,source,previousRead,scissorBox,clear,scissor} = hostRasterSnapshot(gl);
    const [x,y,width,height] = bounds;
    // Read the host state together, before the copy submits more GPU work.
    // Both donor renderers restore this same state between their passes.
    const texture = target?.texture;
    const type = texture?.type ?? THREE.UnsignedByteType;
    const format = texture?.format ?? THREE.RGBAFormat;
    const colorSpace = texture?.colorSpace ?? THREE.NoColorSpace;
    const internalFormat = texture?.internalFormat ?? null;
    if (this.saved.texture.type !== type || this.saved.texture.format !== format ||
        this.saved.texture.colorSpace !== colorSpace || this.saved.texture.internalFormat !== internalFormat) {
      this.saved.dispose();
      Object.assign(this.saved.texture,{type,format,colorSpace,internalFormat});
    }
    this.saved.setSize(width,height);
    try {
      renderer.setRenderTarget(this.saved);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,source);
      gl.disable(gl.SCISSOR_TEST);
      gl.blitFramebuffer(x,y,x+width,y+height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    } finally {
      renderer.setRenderTarget(target,face,level);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,source);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,previousRead);
      gl.viewport(x,y,width,height);
      if (scissor) gl.enable(gl.SCISSOR_TEST); else gl.disable(gl.SCISSOR_TEST);
    }
    return {source,previousRead,bounds,scissorBox,scissor,clear,target,face,level};
  }

  blend(renderer: THREE.WebGLRenderer, camera: THREE.Camera, keep: number) {
    this.material.uniforms.keep.value = keep;
    renderer.renderBufferDirect(camera,this.scene,this.geometry,this.material,this.quad,null);
  }
  grade(renderer:THREE.WebGLRenderer,camera:THREE.Camera,after:SpellBackdrop,tint:THREE.Color,gain:number){
    const u=this.material.uniforms;u.after.value=after.saved.texture;u.tint.value.copy(tint);u.gain.value=gain;u.graded.value=true;
    try{renderer.renderBufferDirect(camera,this.scene,this.geometry,this.material,this.quad,null);}finally{u.graded.value=false;}
  }
  dispose() {this.saved.dispose();this.material.dispose();this.geometry.dispose();}
}
