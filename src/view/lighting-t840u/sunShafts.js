import { Color, LessEqualCompare, Vector2, Vector3 } from 'three/webgpu';
import { Fn, abs, convert, float, getViewPosition, max, mix, perspectiveDepthToViewZ, reference, smoothstep, textureSize, uniform, uv, vec2, vec4 } from 'three/tsl';
import { godrays } from 'three/addons/tsl/display/GodraysNode.js';
import { shaftBudget } from './shaftBudget';

/** @typedef {import('three/webgpu').TextureNode} TextureNode */
/** @typedef {import('three/webgpu').Node<'float'>} Scalar */

// The march runs below display resolution. Only gather shaft texels whose first opaque
// surface is at the same depth as the full-resolution pixel. If a narrow rail or an
// actor has no matching neighbour, keep its silhouette; don't pull sky across it.
/** @param {TextureNode} beauty @param {TextureNode} depth @param {TextureNode} shafts
 * @param {import('three').PerspectiveCamera} camera @param {import('three/webgpu').Node<'color'>} tint
 * @param {Scalar} gain @param {import('three/webgpu').Node<'vec3'>} sunView */
function resolveShafts(beauty, depth, shafts, camera, tint, gain, sunView) {
  const near = reference('near', 'float', camera), far = reference('far', 'float', camera);
  const projectionInverse = uniform(camera.projectionMatrixInverse);
  /** @param {import('three/webgpu').Node<'vec2'>} at */
  const eyeDepth = (at) => perspectiveDepthToViewZ(depth.sample(at).r, near, far).negate();
  return Fn(() => {
    const at = uv(), base = beauty.sample(at).toConst();
    const z = eyeDepth(at).toConst();
    const size = /** @type {import('three/webgpu').Node<'vec2'>} */ (convert(textureSize(shafts), 'vec2')).toConst();
    const pixel = at.mul(size), cell = pixel.floor(), f = pixel.fract().sub(0.5);
    // A three-texel quadratic filter smooths the march's spatial dither without a
    // history buffer (and therefore without leaving a trail behind a moving actor).
    /** @param {Scalar} t */
    const weights = t => [float(0.5).sub(t).pow2().mul(0.5), float(0.75).sub(t.pow2()), t.add(0.5).pow2().mul(0.5)];
    const wx = weights(f.x), wy = weights(f.y);
    const tolerance = max(0.12, z.mul(0.035)); // metres; allow continuous sloped surfaces
    const sum = float(0).toVar(), total = float(0).toVar();
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
      const tap = cell.add(vec2(x - 0.5, y - 0.5)).div(size).toConst();
      const delta = abs(eyeDepth(tap).sub(z));
      const w = wx[x].mul(wy[y]).mul(smoothstep(tolerance, tolerance.mul(2), delta).oneMinus()).toConst();
      sum.addAssign(shafts.sample(tap).r.mul(w));
      total.addAssign(w);
    }
    // Back off in the near field, where player silhouettes need the most contrast.
    // Dust scatters most strongly looking towards the light. A side-lit field should
    // keep its contrast, while the air along a sunlit opening picks up the key colour.
    const ray = getViewPosition(at, float(0.5), projectionInverse).normalize();
    const forward = smoothstep(-0.35, 0.94, ray.dot(sunView));
    const phase = mix(0.2, 0.82, forward.mul(forward));
    const opacity = sum.div(max(total, 0.25)).mul(gain).mul(phase).mul(smoothstep(1.5, 6, z));
    return vec4(mix(base.rgb, tint.rgb, opacity), base.a);
  })();
}

/** Native Three.js post graph for a single shadow-casting sun. Inputs are borrowed.
 * Call select after the world/shadow draw, before submitting the display graph. */
export class SunShafts {
  /** @param {TextureNode} beauty Scene-linear HDR, same camera/UVs as depth.
   * @param {TextureNode} depth Resolved, raw perspective window depth.
   * @param {import('three').PerspectiveCamera} camera
   * @param {import('three').DirectionalLight} sun */
  constructor(beauty, depth, camera, sun) {
    this.beauty = beauty;
    this.depth = depth;
    this.camera = camera;
    this.sun = sun;
    this.size = new Vector2();
    this.tint = uniform(new Color());
    this.gain = uniform(1);
    this.sunView = uniform(new Vector3());
    this.targetPosition = new Vector3();
    /** @type {{ shadowDepth: import('three').DepthTexture, sceneDepth: import('three').Texture,
     * march: ReturnType<typeof godrays>, output: ReturnType<typeof resolveShafts> } | null} */
    this.graph = null;
  }

  /** Returns the original beauty node on bypass: no shaft draw, RT allocation or screen copy.
   * @param {import('three/webgpu').WebGPURenderer} renderer
   * @param {import('./shaftBudget').ShaftFrame} frame */
  select(renderer, frame) {
    const budget = shaftBudget(frame);
    const sun = this.sun, map = sun?.shadow?.map?.depthTexture;
    const sceneDepth = /** @type {import('three').DepthTexture | undefined} */ (this.depth?.value);
    if (!budget || !renderer.backend || !('isWebGPUBackend' in renderer.backend) || !renderer.backend.isWebGPUBackend ||
        !renderer.shadowMap.enabled ||
        renderer.logarithmicDepthBuffer || renderer.reversedDepthBuffer || !this.camera.isPerspectiveCamera ||
        !sceneDepth?.isDepthTexture || sceneDepth.isArrayTexture || sceneDepth.compareFunction !== null ||
        (sceneDepth.renderTarget?.samples ?? 0) > 1 ||
        !sun?.isDirectionalLight || !sun.visible || !sun.castShadow ||
        !(sun.intensity > 0) || !map?.isDepthTexture || map.isArrayTexture || map.compareFunction !== LessEqualCompare) return this.beauty;
    renderer.getDrawingBufferSize(this.size);
    if (Math.round(Math.min(this.size.x, this.size.y) * budget.scale) < 1) return this.beauty;

    // The addon binds a particular comparison texture when it builds the material.
    // A quality change can replace that map without replacing the light.
    if (!this.graph || this.graph.shadowDepth !== map || this.graph.sceneDepth !== sceneDepth) {
      this.dispose();
      const march = godrays(this.depth, this.camera, sun);
      march.density.value = 0.95;
      march.maxDensity.value = 0.22;
      march.distanceAttenuation.value = 1;
      const output = resolveShafts(this.beauty, this.depth, march.getTextureNode(), this.camera, this.tint, this.gain, this.sunView);
      this.graph = { shadowDepth: map, sceneDepth, march, output };
    }
    this.graph.march.resolutionScale = budget.scale;
    this.graph.march.raymarchSteps.value = budget.steps;
    this.sunView.value.setFromMatrixPosition(sun.matrixWorld)
      .sub(this.targetPosition.setFromMatrixPosition(sun.target.matrixWorld)).transformDirection(this.camera.matrixWorldInverse);
    this.tint.value.copy(sun.color);
    this.gain.value = Math.min(1, sun.intensity) * (frame.attention === 'engaged' ? 0.35 : 1);
    return this.graph.output;
  }

  dispose() {
    this.graph?.march.dispose();
    this.graph = null;
  }
}
