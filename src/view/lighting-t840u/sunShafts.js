import { Color, LessEqualCompare, Matrix4, RedFormat, UnsignedByteType, Vector2, Vector3 } from 'three/webgpu';
import {
  Fn, abs, convert, float, getViewPosition, max, mix, perspectiveDepthToViewZ, reference, rtt,
  screenCoordinate, smoothstep, textureLoad, textureSize, uniform, uv, vec2, vec4, wgslFn,
} from 'three/tsl';
import { shaftBudget } from './shaftBudget';

/** @typedef {import('three/webgpu').TextureNode} TextureNode */
/** @typedef {import('three/webgpu').Node<'float'>} Scalar */

// Measure lit openings across the projected ray. An unbroken stretch of sunshine
// belongs to the scene's atmospheric fog, not to the shaft pass. The two flanks
// are in metres in the sun's orthographic plane, independent of the shadow LOD.
const marchGaps = wgslFn(`fn marchSunGaps(shadow: texture_depth_2d, surface: vec3f,
    toLight: mat4x4f, uvPerMetre: vec3f, sky: vec3f, pixel: vec2f, steps: f32) -> vec4f {
  let end = min(length(surface), 32.);
  if (end <= 1.5) { return vec4f(0.); }
  let origin = toLight[3].xyz;
  let delta = (toLight * vec4f(normalize(surface), 0.)).xyz;
  let axis = delta.xy / uvPerMetre.xy;
  let across = vec2f(-axis.y, axis.x) / max(length(axis), .001) * uvPerMetre.xy;
  let dims = vec2f(textureDimensions(shadow));
  let jitter = fract(52.9829189 * fract(dot(pixel, vec2f(.06711056, .00583715))));
  let stride = (end - 1.5) / steps;
  var sum = 0.;
  var skyLight = 0.;
  for (var i = 0; i < i32(steps); i++) {
    let t = 1.5 + (f32(i) + jitter) * stride;
    let p = origin + delta * t;
    if (any(p <= vec3f(0.)) || any(p >= vec3f(1.))) { continue; }
    let at = vec2f(p.x, 1. - p.y);
    let lit = textureLoad(shadow, vec2i(at * dims), 0) >= p.z + .075 * uvPerMetre.z;
    let weight = smoothstep(1.5, 4., t) * (1. - smoothstep(14., 32., t));

    // The grazing sun also reaches open hills through breaks in high clouds.
    // Project onto the light plane, anchored to the world, not the moving atlas.
    if (lit && sky.z > 0.) {
      let q = (p.xy - sky.xy) / uvPerMetre.xy;
      let wind = q + vec2f(1.45, .86) * sin(q.yx * vec2f(.61, .47));
      let period = vec2f(11.75, 6.6);
      let cell = (fract(wind / period) - .5) * period;
      let core = 1. - smoothstep(.12, 1., length(cell * vec2f(.42, 1.25)));
      let sliver = 1. - smoothstep(.08, 1., length((cell - vec2f(-.52, -1.03)) * vec2f(.68, 2.85)));
      skyLight += (core + .58 * sliver) * weight;
    }

    // Stagger probe widths along the ray so a gap has soft shoulders. Reject
    // nearby receivers: a sloped floor isn't an overhead blocker.
    let radius = .45 + 1.85 * fract(f32(i) * .618034 + jitter);
    let wing = across * vec2f(1., -1.) * radius;
    if (any(abs(at - .5) + abs(wing) >= vec2f(.5))) { continue; }
    let left = textureLoad(shadow, vec2i((at - wing) * dims), 0);
    let right = textureLoad(shadow, vec2i((at + wing) * dims), 0);
    let blocked = smoothstep(vec2f(.45), vec2f(1.6), (p.z - vec2f(left, right)) / uvPerMetre.z);
    // A view crossing several slits can see equal light on all three paths.
    // Subtract the flanks over the entire march, not just at the lit samples.
    let side = (blocked.x + blocked.y) * .5;
    sum += select(side - 1., mix(side, blocked.x * blocked.y, .55), lit) * weight;
  }
  let air = max(sum, skyLight * sky.z) * stride;
  let beam = smoothstep(.12, 1.4, air) * (1. - exp(-.64 * air));
  return vec4f(beam, 0., 0., 1.);
}`);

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
    const phase = mix(0.10, 0.17, forward.mul(forward));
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
    this.toLight = uniform(new Matrix4());
    this.uvPerMetre = uniform(new Vector3());
    this.sky = uniform(new Vector3());
    this.steps = uniform(0);
    this.targetPosition = new Vector3();
    /** @type {{ shadowDepth: import('three').DepthTexture, sceneDepth: import('three').Texture,
     * march: ReturnType<typeof rtt>, output: ReturnType<typeof resolveShafts> } | null} */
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
    if (Math.min(this.size.x, this.size.y) * budget.scale < 1) return this.beauty;

    // A quality change can replace the shadow attachment without replacing the light.
    if (!this.graph || this.graph.shadowDepth !== map || this.graph.sceneDepth !== sceneDepth) {
      this.dispose();
      const surface = getViewPosition(uv(), this.depth.sample(uv()).r, uniform(this.camera.projectionMatrixInverse));
      const gaps = marchGaps({
        shadow: textureLoad(map), surface, toLight: this.toLight, uvPerMetre: this.uvPerMetre,
        sky: this.sky, pixel: screenCoordinate.xy, steps: this.steps,
      });
      const march = rtt(gaps, null, null, { format: RedFormat, type: UnsignedByteType, depthBuffer: false });
      const output = resolveShafts(this.beauty, this.depth, march, this.camera, this.tint, this.gain, this.sunView);
      this.graph = { shadowDepth: map, sceneDepth, march, output };
    }
    this.graph.march.setResolutionScale(budget.scale);
    this.steps.value = budget.steps;
    this.toLight.value.multiplyMatrices(sun.shadow.matrix, this.camera.matrixWorld);
    const projection = sun.shadow.camera.projectionMatrix.elements;
    this.uvPerMetre.value.set(projection[0] * .5, projection[5] * .5, Math.abs(projection[10]));
    const direction = this.sunView.value.setFromMatrixPosition(sun.matrixWorld)
      .sub(this.targetPosition.setFromMatrixPosition(sun.target.matrixWorld)).normalize();
    // UV of the world origin cancels the shadow camera's texel snapping. The last
    // component fades out the cloud mask as the sun rises above the horizon.
    const light = sun.shadow.matrix.elements;
    this.sky.value.set(light[12], light[13], Math.min(1, Math.max(0, (.48 - direction.y) / .24)));
    direction.transformDirection(this.camera.matrixWorldInverse);
    this.tint.value.copy(sun.color);
    this.gain.value = Math.min(1, sun.intensity) * (frame.attention === 'engaged' ? 0.35 : 1);
    return this.graph.output;
  }

  dispose() {
    // The native r185 RTT node does not dispose its render target.
    this.graph?.march.renderTarget?.dispose();
    this.graph?.march.dispose();
    this.graph = null;
  }
}
