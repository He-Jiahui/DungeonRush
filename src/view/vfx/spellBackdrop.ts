import * as THREE from 'three';

/** Preserve scene colour across the donor renderers, including opaque models and custom node shaders. */
export class SpellBackdrop {
  private readonly saved = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  private readonly material = new THREE.RawShaderMaterial({
    uniforms: { backdrop: { value: this.saved.texture }, keep: { value: .8 } },
    vertexShader: `attribute vec3 position; varying vec2 vUv;
      void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `precision highp float; uniform sampler2D backdrop; uniform float keep; varying vec2 vUv;
      void main(){gl_FragColor=vec4(texture2D(backdrop,vUv).rgb,keep);}`,
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  private readonly geometry = new THREE.BufferGeometry().setAttribute('position',
    new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3));
  private readonly quad = new THREE.Mesh(this.geometry,this.material);
  private readonly scene = new THREE.Scene();

  capture(renderer: THREE.WebGLRenderer) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const target = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), level = renderer.getActiveMipmapLevel();
    const source = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
    const vp = renderer.getCurrentViewport(new THREE.Vector4());
    const { x, y, z: width, w: height } = vp;
    const format = target?.texture.type ?? THREE.UnsignedByteType;
    if (this.saved.texture.type !== format) {
      this.saved.dispose();
      this.saved.texture.type = format;
    }
    this.saved.setSize(width,height);
    const scissor = gl.isEnabled(gl.SCISSOR_TEST);
    renderer.setRenderTarget(this.saved);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,source);
    gl.disable(gl.SCISSOR_TEST);
    gl.blitFramebuffer(x,y,x+width,y+height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    renderer.setRenderTarget(target,face,level);
    gl.bindFramebuffer(gl.FRAMEBUFFER,source);
    gl.viewport(x,y,width,height);
    if (scissor) gl.enable(gl.SCISSOR_TEST);
  }

  blend(renderer: THREE.WebGLRenderer, camera: THREE.Camera, keep: number) {
    this.material.uniforms.keep.value = keep;
    renderer.renderBufferDirect(camera,this.scene,this.geometry,this.material,this.quad,null);
  }
  dispose() {this.saved.dispose();this.material.dispose();this.geometry.dispose();}
}
