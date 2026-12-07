import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import type { ThemeDef } from '../core/types';
import type { QualityProfile } from './quality';

/**
 * The frame's finishing chain: scene -> HDR clamp -> bloom -> tone map / output -> grade. One PostStack per quality
 * tier; the per-theme PostLook is applied when a session starts. On the low tier there is no composer and render()
 * draws straight to the canvas.
 */

export interface PostLook {
  /** renderer.toneMappingExposure */
  exposure: number;
  /** multiplies the quality tier's bloom strength */
  bloom: number;
  bloomRadius: number;
  bloomThreshold: number;
  /** blend toward an S-curve (0 = none) */
  contrast: number;
}

export function postLook(_theme: ThemeDef): PostLook {
  return { exposure: 1.1, bloom: 1, bloomRadius: 0.32, bloomThreshold: 1.15, contrast: 0.12 };
}

/** before bloom: clamp HDR and drop non-finite pixels, so no single hot or broken pixel can flood the bloom chain */
const ClampShader = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, uMax: { value: 4.0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uMax; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
      gl_FragColor = vec4(min(c.rgb, vec3(uMax)), c.a);
    }`,
};

/** final pass after OutputPass: contrast curve plus dither so dark fog gradients do not band */
const GradeShader = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, uSeed: { value: 0 }, uContrast: { value: 0.12 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uSeed; uniform float uContrast; varying vec2 vUv;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 s = c.rgb * c.rgb * (3.0 - 2.0 * c.rgb);
      c.rgb = mix(c.rgb, s, uContrast);
      c.rgb += (h(gl_FragCoord.xy) - 0.5) / 255.0;
      gl_FragColor = c;
    }`,
};

export class PostStack {
  private composer: EffectComposer | null = null;
  private bloom: UnrealBloomPass | null = null;
  private grade: ShaderPass | null = null;
  private look: PostLook | null = null;
  private bloomScale = 1;

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly scene: THREE.Scene, private readonly camera: THREE.Camera, private readonly q: QualityProfile) {
    if (!q.composer) return;
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: q.msaaSamples });
    const composer = new EffectComposer(renderer, target);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new ShaderPass(ClampShader));
    // only genuinely hot signals (emissive glows, hostile telegraph rims) cross the threshold
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), q.bloomStrength, 0.32, 1.15);
    composer.addPass(this.bloom);
    composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader);
    composer.addPass(this.grade);
    this.composer = composer;
  }

  /** true when frames go through the composer (false = straight to the canvas) */
  get active(): boolean {
    return !!this.composer;
  }

  setLook(look: PostLook): void {
    this.look = look;
    this.renderer.toneMappingExposure = look.exposure;
    if (this.bloom) {
      this.bloom.radius = look.bloomRadius;
      this.bloom.threshold = look.bloomThreshold;
    }
    if (this.grade) this.grade.uniforms.uContrast.value = look.contrast;
    this.applyBloom();
  }

  /** player setting: reduce-flash scales the bloom down */
  setBloomScale(k: number): void {
    this.bloomScale = k;
    this.applyBloom();
  }

  private applyBloom(): void {
    if (this.bloom) this.bloom.strength = this.q.bloomStrength * (this.look?.bloom ?? 1) * this.bloomScale;
  }

  setSize(width: number, height: number): void {
    if (!this.composer) return;
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(width, height);
  }

  render(): void {
    if (this.grade) this.grade.uniforms.uSeed.value = (this.grade.uniforms.uSeed.value + 0.618) % 7;
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.composer?.dispose();
    this.bloom?.dispose();
    this.grade?.dispose();
    this.composer = null;
    this.bloom = null;
    this.grade = null;
  }
}
