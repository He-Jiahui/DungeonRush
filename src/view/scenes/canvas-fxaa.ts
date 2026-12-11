import { FramebufferTexture, LinearFilter, ShaderMaterial, UniformsUtils, Vector2, type WebGLRenderer } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

/** Filter the completed display-space framebuffer after scenery and combat have shared its depth. */
export class CanvasFxaa {
  private color?: FramebufferTexture;
  private readonly size = new Vector2();
  private readonly material = new ShaderMaterial({
    vertexShader: FXAAShader.vertexShader,
    fragmentShader: FXAAShader.fragmentShader,
    uniforms: UniformsUtils.clone(FXAAShader.uniforms),
    depthTest: false, depthWrite: false, toneMapped: false,
  });
  private readonly quad = new FullScreenQuad(this.material);

  draw(renderer: WebGLRenderer) {
    const {x:width,y:height}=renderer.getDrawingBufferSize(this.size);
    if (!width || !height) return;
    if (!this.color || this.color.image.width!==width || this.color.image.height!==height) {
      this.color?.dispose();
      this.color=new FramebufferTexture(width,height);
      this.color.minFilter=this.color.magFilter=LinearFilter;
      this.material.uniforms.tDiffuse.value=this.color;
      this.material.uniforms.resolution.value.set(1/width,1/height);
    }
    renderer.copyFramebufferToTexture(this.color);
    const previous=renderer.autoClear;
    try {
      renderer.autoClear=false;
      this.quad.render(renderer);
    } finally { renderer.autoClear=previous; }
  }

  dispose() {
    this.color?.dispose();
    this.quad.dispose();
    this.material.dispose();
  }
}
