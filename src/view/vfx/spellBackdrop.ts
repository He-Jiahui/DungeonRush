import * as THREE from 'three';
import { hostRasterSnapshot } from './hostRasterState';

export function spellTargetState(renderer: THREE.WebGLRenderer) {
  return {
    ...hostRasterSnapshot(renderer.getContext() as WebGL2RenderingContext),
    target: renderer.getRenderTarget(),
    face: renderer.getActiveCubeFace(),
    level: renderer.getActiveMipmapLevel(),
  };
}

/** Preserve scene colour across the donor renderers, including opaque models and custom node shaders. */
export class SpellBackdrop {
  private readonly saved = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  private readonly material = new THREE.RawShaderMaterial({
    name: 'Source spell colour grade',
    glslVersion: THREE.GLSL3,
    uniforms: {
      backdrop: { value: this.saved.texture }, after: { value: this.saved.texture },
      tint: { value: new THREE.Color(0xffffff) }, gain: { value: 1 }, graded: { value: false },
    },
    // renderBufferDirect can run before a detached mesh has uploaded any attributes.
    vertexShader: `out vec2 vUv;
      void main(){
        vUv=vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
        gl_Position=vec4(vUv*2.-1.,0.,1.);
      }`,
    fragmentShader: `precision highp float; uniform sampler2D backdrop; uniform sampler2D after;uniform vec3 tint;uniform float gain;uniform bool graded; in vec2 vUv; out vec4 fragColor;
      void main(){
        vec3 base=texture(backdrop,vUv).rgb;
        if(graded)fragColor=vec4(base+(texture(after,vUv).rgb-base)*tint*gain,1.);
        else fragColor=vec4(base,1.);
      }`,
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneMinusConstantColorFactor, blendDst: THREE.ConstantColorFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  private readonly geometry = new THREE.BufferGeometry().setAttribute('position',
    new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3));
  private readonly quad = new THREE.Mesh(this.geometry,this.material);
  private readonly scene = new THREE.Scene();
  get shaderSample() { return this.quad; }

  capture(renderer: THREE.WebGLRenderer) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const state = spellTargetState(renderer);
    const {bounds,source,previousRead,scissor,target,face,level} = state;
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
    return state;
  }
  grade(renderer: THREE.WebGLRenderer, camera: THREE.Camera, after: SpellBackdrop, tint: THREE.Color, gain: number) {
    const target = renderer.getRenderTarget();
    const material = this.material;
    const weight = material.blendColor.copy(tint).multiplyScalar(gain);
    // The current colour attachment still contains the spell. Fixed-function blending
    // computes base * (1 - weight) + destination * weight, independently for each channel.
    const linear = target && THREE.ColorManagement.getTransfer(target.texture.colorSpace) === THREE.LinearTransfer
      && target.texture.internalFormat !== 'SRGB8_ALPHA8';
    if (linear && !target.samples && Math.min(weight.r, weight.g, weight.b) >= 0 && Math.max(weight.r, weight.g, weight.b) <= 1) {
      renderer.renderBufferDirect(camera, this.scene, this.geometry, material, this.quad, null);
      return;
    }
    after.capture(renderer);
    material.blendColor.setRGB(0, 0, 0);
    const u = material.uniforms;
    u.after.value = after.saved.texture;
    u.tint.value.copy(tint);
    u.gain.value = gain;
    u.graded.value = true;
    try {
      renderer.renderBufferDirect(camera, this.scene, this.geometry, material, this.quad, null);
    } finally {
      u.graded.value = false;
    }
  }
  dispose() {this.saved.dispose();this.material.dispose();this.geometry.dispose();}
}
