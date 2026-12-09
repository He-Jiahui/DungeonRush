import {ValePost} from './scenes/vale-post';
import {valeCurve} from './scenes/vale-curve';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js';
import type { ThemeDef } from '../core/types';
import type { QualityProfile } from './quality';

/**
 * The frame's finishing chain:
 *
 *   scene (HDR, MSAA) -> clamp -> [moon shafts] -> bloom -> tone map + sRGB (OutputPass) -> grade
 *
 * One PostStack per quality tier; the per-theme PostLook is applied when a session starts. On the low tier there is
 * no composer: render() draws straight to the canvas with the theme's tone curve and exposure, and the vignette is
 * left to the ScreenOverlay (see overlayVignette).
 *
 * Tone curve: Khronos PBR Neutral by default. Measured on this game's palette (three's curves evaluated on the colours
 * at 0.25x-5x brightness): ACES Filmic pushes the hostile telegraph fill (0xff3a12, hue 10 deg) to 25 deg at 2.5x and
 * 34 deg at 5x (toward yellow), bleaches the amber lamps (0xffb25e) to saturation 0.25 at 2.5x and crushes dark navy at
 * 0.25x to black; three's AgX (no look applied) keeps hue but drops the fill's saturation to 0.57 at 1x. Neutral holds
 * the fill at 8 deg / 0.86 at 1x and the lamps at 0.45 saturation at 2.5x, so the filmic contrast and colour come from
 * the grade instead, where they are per-theme and tested (tests/view/post.test.ts mirrors the grade and the curve).
 */

export type ToneCurve = 'neutral' | 'aces' | 'agx';

export interface PostLook {
  // ---- tone mapping (scene-referred HDR -> display) ----
  /** tone curve under OutputPass (and in the materials on the low tier) */
  toneMapping: ToneCurve;
  scatter?: boolean;
  /** renderer.toneMappingExposure on the composer tiers */
  valeScene?: "open" | "closed";
  exposure: number;
  /** low tier only (no bloom, no grade): tone curve and exposure used there, tuned to land near the graded frame */
  lowToneMapping: ToneCurve;
  lowExposure: number;

  // ---- bloom (scene-referred, before tone mapping) ----
  /** multiplies the quality tier's bloom strength */
  bloom: number;
  /** 0..1: how much the wide mips contribute (higher = softer, wider halos) */
  bloomRadius: number;
  /** HDR luminance where bloom starts to pick a pixel up */
  bloomThreshold: number;
  /** width of the soft knee above the threshold (a pixel is fully in at threshold + knee) */
  bloomKnee: number;

  // ---- grade (display-referred, after tone mapping) ----
  /** S-curve slope at the pivot (1 = none, 1.2 = punchy); applied to luminance, so hues do not drift */
  contrast: number;
  /** display luminance the S-curve turns around */
  pivot: number;
  /** 1 = unchanged; saturation is pushed along the grey axis and clipped by desaturating, so hue is exact */
  saturation: number;
  /** colour (0xRRGGBB) the shadows lean toward, and how far (0..1) */
  shadowTint: number;
  shadowTintAmount: number;
  /** colour the highlights lean toward, and how far (0..1) */
  highlightTint: number;
  highlightTintAmount: number;
  /** display luminance where the shadow tint hands over to the highlight tint */
  tintBalance: number;
  /** 0..1: how much strongly coloured pixels (VFX, telegraphs, team rings) are spared from the split tone */
  tintProtect: number;
  /** black level raised toward the shadow tint (display luminance, ~0.01-0.03) */
  lift: number;
  /** white level multiplier */
  gain: number;
  /** edge darkening 0..1 (owned by the grade on composer tiers, by the ScreenOverlay on low) */
  vignette: number;
  /** film grain amplitude, biased to the shadows (~0.012) */
  grain: number;

  // ---- screen-space light shafts from the key light (medium / high, open-air themes) ----
  /** strength (0 = off) */
  shafts: number;
  /** tint multiplied into the scattered light */
  shaftColor: number;
  /** HDR luminance a sky pixel needs before it scatters */
  shaftThreshold: number;
  /** screen radius (fraction of height) around the light that may scatter */
  shaftRadius: number;
  /** 0..1: how far toward the light each radial tap walks (higher = longer rays) */
  shaftLength: number;
}

const BASE: PostLook = {
  toneMapping: 'neutral',
  exposure: 1.35,
  lowToneMapping: 'neutral',
  lowExposure: 1.0,
  bloom: 1,
  bloomRadius: 0.55,
  bloomThreshold: 0.9,
  bloomKnee: 0.6,
  contrast: 1.15,
  pivot: 0.42,
  saturation: 1.05,
  shadowTint: 0x203048,
  shadowTintAmount: 0.25,
  highlightTint: 0xffe2c0,
  highlightTintAmount: 0.15,
  tintBalance: 0.45,
  tintProtect: 0.75,
  lift: 0.012,
  gain: 1,
  vignette: 0.3,
  grain: 0.012,
  shafts: 0,
  shaftColor: 0xffffff,
  shaftThreshold: 0.4,
  shaftRadius: 0.45,
  shaftLength: 0.7,
};

/** per-theme finishing; unknown themes derive their split tone from their fog and key colours */
export function postLook(theme: ThemeDef): PostLook {
  switch (theme.id) {
    // adapted from StarKnightt/golden-line/src/render/pipeline.js at 279ad16b35cb5518c3bb581a433df336e0761625
    case 'theme.steppe': return {...BASE,toneMapping:'aces',lowToneMapping:'aces',exposure:1.02,lowExposure:1.02,bloom:.45,bloomRadius:.55,bloomThreshold:1.35,bloomKnee:.01,contrast:1,saturation:1,shadowTintAmount:0,highlightTintAmount:0,lift:0,grain:0,vignette:0};
    // adapted from zalo/LanternTown/web/glbtown/main.js at 35caee91a7f8f2bbebe07b7da8265c80dc333ca6
    case 'theme.tallowgate': return {...BASE,scatter:true,toneMapping:'aces',lowToneMapping:'aces',exposure:.72,lowExposure:.72,bloom:.8,bloomThreshold:.72,bloomRadius:.72,contrast:1,shadowTintAmount:0,highlightTintAmount:0,lift:0,vignette:.2,grain:0,saturation:1};
    // adapted from Leonxlnx/unsung-vale/src/engine/pipeline.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
    case 'theme.crags': return {...BASE,valeScene:'open',toneMapping:'agx',lowToneMapping:'agx',exposure:.29,lowExposure:.29,bloom:.24,bloomRadius:.66,bloomThreshold:1.2,contrast:1,saturation:1,shadowTintAmount:0,highlightTintAmount:0,lift:0,vignette:.22,grain:.004};
    case 'theme.moonwake':
      // LanternTown night + golden-line dusk: navy shadows, amber/cream highlights, wide soft lamp halos, moon shafts
      return {
        ...BASE,
        scatter:true,toneMapping:'aces',lowToneMapping:'aces',
        exposure: .72,
        lowExposure: .72,
        bloom: 0.85,
        bloomRadius: 0.7,
        bloomThreshold: 0.62,
        bloomKnee: 0.7,
        contrast: 1.2,
        pivot: 0.36,
        saturation: 1.1,
        shadowTint: 0x24406e,
        shadowTintAmount: 0.26,
        highlightTint: 0xffc890,
        highlightTintAmount: 0.24,
        tintBalance: 0.42,
        lift: 0.01,
        vignette: 0.3,
        grain: 0.012,
        shafts: 1.0,
        shaftColor: 0xc4d4ff,
        shaftThreshold: 1.2,
        shaftRadius: 0.25,
        shaftLength: 0.9,
      };
    case 'theme.emberfall':
      // Golden Line's ACES with HDR bloom before display conversion. The interior keeps a fixed adapted eye.
      return {...BASE,toneMapping:'aces',lowToneMapping:'aces',exposure:1.1,lowExposure:1.1,bloom:.45,bloomRadius:.55,bloomThreshold:1.35,bloomKnee:.01,contrast:1,saturation:1,shadowTintAmount:0,highlightTintAmount:0,lift:0,grain:0,vignette:0};
    case 'theme.reliquary':
      // Reuse Vale's display curve and temporal chain, with a fixed eye for an enclosed room.
      return {...BASE,valeScene:'closed',toneMapping:'agx',lowToneMapping:'agx',exposure:1.12,lowExposure:1.12,bloom:.24,bloomRadius:.66,bloomThreshold:1.2,contrast:1,saturation:1,shadowTintAmount:0,highlightTintAmount:0,lift:0,vignette:.22,grain:.004};
    default:
      return {
        ...BASE,
        shadowTint: theme.fog,
        highlightTint: theme.key,
        shafts: theme.sky ? 0.4 : 0,
        shaftThreshold: 0.9,
        shaftColor: theme.sky?.orb ?? 0xffffff,
      };
  }
}

// ---------------------------------------------------------------------------------------------------------------
// grade maths: one pure TS function (for tests) mirrored line by line in GRADE_GLSL below. Values are display-referred
// sRGB in 0..1; luminance is Rec. 709 weights on those values (a display-space "luma", which is what the eye grades).

export type RGB = [number, number, number];

/** derived per-look constants, shared by the TS grade and the shader uniforms */
export interface GradeParams {
  lift: RGB;
  gain: number;
  pivot: number;
  contrast: number;
  saturation: number;
  shadowTint: RGB;
  shadowAmount: number;
  highlightTint: RGB;
  highlightAmount: number;
  balance: number;
  protect: number;
}

const LUMA: RGB = [0.2126, 0.7152, 0.0722];
export const luma = (c: RGB): number => c[0] * LUMA[0] + c[1] * LUMA[1] + c[2] * LUMA[2];
const hexRGB = (hex: number): RGB => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
const fin = (x: number, d: number): number => (Number.isFinite(x) ? x : d);
const smooth = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** a tint colour scaled to luminance 1, so tinting by it moves hue without moving brightness */
function unitTint(hex: number): RGB {
  const c = hexRGB(hex);
  const y = Math.max(luma(c), 1e-3);
  return [c[0] / y, c[1] / y, c[2] / y];
}

export function gradeParams(look: PostLook): GradeParams {
  const st = unitTint(look.shadowTint);
  const lift = Math.max(0, Math.min(0.1, fin(look.lift, 0)));
  return {
    lift: [st[0] * lift, st[1] * lift, st[2] * lift],
    gain: Math.max(0.5, Math.min(1.5, fin(look.gain, 1))),
    pivot: Math.max(0.05, Math.min(0.95, fin(look.pivot, 0.42))),
    contrast: Math.max(0.5, Math.min(2, fin(look.contrast, 1))),
    saturation: Math.max(0, Math.min(2, fin(look.saturation, 1))),
    shadowTint: st,
    shadowAmount: clamp01(fin(look.shadowTintAmount, 0)),
    highlightTint: unitTint(look.highlightTint),
    highlightAmount: clamp01(fin(look.highlightTintAmount, 0)),
    balance: Math.max(0.05, Math.min(0.95, fin(look.tintBalance, 0.45))),
    protect: clamp01(fin(look.tintProtect, 0)),
  };
}

/** S-curve through (0,0), (pivot,pivot), (1,1) with slope k at the pivot; monotonic for any k > 0 */
export function sCurve(y: number, p: number, k: number): number {
  y = clamp01(y);
  return y < p ? p * Math.pow(y / p, k) : 1 - (1 - p) * Math.pow((1 - y) / (1 - p), k);
}

/** bring a colour back into 0..1 by pulling it toward its own grey (keeps luminance and hue) */
function fitGamut(c: RGB): RGB {
  const y = luma(c);
  const mx = Math.max(c[0], c[1], c[2]);
  const mn = Math.min(c[0], c[1], c[2]);
  let s = 1;
  if (mx > 1) s = Math.min(s, (1 - y) / Math.max(mx - y, 1e-5));
  if (mn < 0) s = Math.min(s, y / Math.max(y - mn, 1e-5));
  s = clamp01(s);
  return [clamp01(y + (c[0] - y) * s), clamp01(y + (c[1] - y) * s), clamp01(y + (c[2] - y) * s)];
}

/** the colour grade, without the screen-position (vignette) and noise (grain, dither) terms */
export function gradeColor(input: RGB, g: GradeParams): RGB {
  let c: RGB = [clamp01(input[0]), clamp01(input[1]), clamp01(input[2])];
  // 1. lift / gain: black goes to the tinted lift, white to gain
  c = [g.lift[0] + c[0] * (g.gain - g.lift[0]), g.lift[1] + c[1] * (g.gain - g.lift[1]), g.lift[2] + c[2] * (g.gain - g.lift[2])];
  // 2. contrast: S-curve on luminance, applied as a ratio so every channel scales together
  //    (a brightening ratio stops where the brightest channel reaches 1, so saturated brights keep their saturation)
  const y0 = luma(c);
  const y1 = sCurve(y0, g.pivot, g.contrast);
  const m0 = Math.max(c[0], c[1], c[2]);
  const r = y0 > 1e-5 ? Math.min(y1 / y0, Math.max(1, 1 / Math.max(m0, 1e-5))) : 0;
  c = fitGamut([c[0] * r + (y0 > 1e-5 ? 0 : y1), c[1] * r + (y0 > 1e-5 ? 0 : y1), c[2] * r + (y0 > 1e-5 ? 0 : y1)]);
  // 3. saturation along the grey axis
  const y = luma(c);
  c = fitGamut([y + (c[0] - y) * g.saturation, y + (c[1] - y) * g.saturation, y + (c[2] - y) * g.saturation]);
  // 4. split tone: multiply by unit-luminance tints weighted by tone, sparing strongly coloured pixels, then restore
  //    the luminance exactly
  const mx = Math.max(c[0], c[1], c[2]);
  const chroma = mx > 1e-4 ? (mx - Math.min(c[0], c[1], c[2])) / mx : 0;
  const spare = 1 - g.protect * smooth(0.25, 0.8, chroma);
  const ws = (1 - smooth(0, g.balance, y)) * g.shadowAmount * spare;
  const wh = smooth(g.balance, 1, y) * g.highlightAmount * spare;
  const t: RGB = [0, 0, 0];
  for (let i = 0; i < 3; i++) t[i] = c[i] * (1 + (g.shadowTint[i] - 1) * ws) * (1 + (g.highlightTint[i] - 1) * wh);
  const yt = luma(t);
  const k = yt > 1e-5 ? y / yt : 1;
  return fitGamut([t[0] * k, t[1] * k, t[2] * k]);
}

/** vignette factor at uv (0..1), the same shape the ScreenOverlay draws */
export function vignetteAt(u: number, v: number, amount: number): number {
  const qx = (u - 0.5) * 1.3;
  const qy = v - 0.5;
  return 1 - amount * smooth(0.32, 0.78, Math.hypot(qx, qy));
}

const GRADE_GLSL = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uSeed;
  uniform vec3 uLift; uniform float uGain;
  uniform float uPivot; uniform float uContrast; uniform float uSat;
  uniform vec3 uShadowTint; uniform float uShadowAmt;
  uniform vec3 uHighTint; uniform float uHighAmt;
  uniform float uBalance; uniform float uProtect;
  uniform float uVignette; uniform float uGrain;
  varying vec2 vUv;
  const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
  float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
  float sCurve(float y, float p, float k) {
    y = clamp(y, 0.0, 1.0);
    return y < p ? p * pow(y / p, k) : 1.0 - (1.0 - p) * pow((1.0 - y) / (1.0 - p), k);
  }
  vec3 fitGamut(vec3 c) {
    float y = dot(c, LUMA);
    float mx = max(c.r, max(c.g, c.b));
    float mn = min(c.r, min(c.g, c.b));
    float s = 1.0;
    if (mx > 1.0) s = min(s, (1.0 - y) / max(mx - y, 1e-5));
    if (mn < 0.0) s = min(s, y / max(y - mn, 1e-5));
    return clamp(vec3(y) + (c - y) * clamp(s, 0.0, 1.0), 0.0, 1.0);
  }
  void main() {
    vec4 src = texture2D(tDiffuse, vUv);
    vec3 c = clamp(src.rgb, 0.0, 1.0);
    c = uLift + c * (uGain - uLift);
    float y0 = dot(c, LUMA);
    float y1 = sCurve(y0, uPivot, uContrast);
    float m0 = max(c.r, max(c.g, c.b));
    c = y0 > 1e-5 ? fitGamut(c * min(y1 / y0, max(1.0, 1.0 / max(m0, 1e-5)))) : vec3(y1);
    float y = dot(c, LUMA);
    c = fitGamut(vec3(y) + (c - y) * uSat);
    float mx = max(c.r, max(c.g, c.b));
    float chroma = mx > 1e-4 ? (mx - min(c.r, min(c.g, c.b))) / mx : 0.0;
    float spare = 1.0 - uProtect * smoothstep(0.25, 0.8, chroma);
    float ws = (1.0 - smoothstep(0.0, uBalance, y)) * uShadowAmt * spare;
    float wh = smoothstep(uBalance, 1.0, y) * uHighAmt * spare;
    vec3 t = c * (1.0 + (uShadowTint - 1.0) * ws) * (1.0 + (uHighTint - 1.0) * wh);
    float yt = dot(t, LUMA);
    c = fitGamut(t * (yt > 1e-5 ? y / yt : 1.0));
    // vignette (same shape the ScreenOverlay draws on the low tier)
    vec2 q = (vUv - 0.5) * vec2(1.3, 1.0);
    c *= 1.0 - uVignette * smoothstep(0.32, 0.78, length(q));
    // grain biased to the shadows, then a 1-LSB dither so dark fog gradients do not band
    float yg = dot(c, LUMA);
    c += (h(gl_FragCoord.xy * 0.731 + 17.0) - 0.5) * uGrain * (1.0 - yg) * (1.0 - yg) * 1.6;
    c += (h(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(c, src.a);
  }`;

const FS_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uSeed: { value: 0 },
    uLift: { value: new THREE.Vector3() },
    uGain: { value: 1 },
    uPivot: { value: 0.42 },
    uContrast: { value: 1 },
    uSat: { value: 1 },
    uShadowTint: { value: new THREE.Vector3(1, 1, 1) },
    uShadowAmt: { value: 0 },
    uHighTint: { value: new THREE.Vector3(1, 1, 1) },
    uHighAmt: { value: 0 },
    uBalance: { value: 0.45 },
    uProtect: { value: 0.75 },
    uVignette: { value: 0.3 },
    uGrain: { value: 0.012 },
  },
  vertexShader: FS_VERT,
  fragmentShader: GRADE_GLSL,
};

/** before bloom: clamp HDR and drop non-finite pixels, so no single hot or broken pixel can flood the bloom chain */
const ClampShader = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, uMax: { value: 4.0 } },
  vertexShader: FS_VERT,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uMax; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
      gl_FragColor = vec4(min(c.rgb, vec3(uMax)), c.a);
    }`,
};

// ---------------------------------------------------------------------------------------------------------------
// moon / sun shafts: screen-space radial light scattering at half resolution.
// 1. prefilter: keep only the bright part of the frame (sky glow, moon, lit cloud edges) and only near the light's
//    screen position; occluders (walls, towers, trees) are dark there, so they cut the rays for free.
// 2. two radial blur passes toward the light (12 taps each, the second with a shorter step, so the rays are long
//    and smooth at 24 effective taps per pixel).
// 3. composite: add onto the HDR frame (before bloom and tone mapping), faded when the light leaves the screen.

const SHAFT_PRE = /* glsl */ `
  uniform sampler2D tDiffuse; uniform vec2 uLight; uniform float uAspect; uniform float uThreshold; uniform float uRadius;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tDiffuse, vUv).rgb;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float m = smoothstep(uThreshold, uThreshold * 2.5 + 0.2, l);
    vec2 d = (vUv - uLight) * vec2(uAspect, 1.0);
    float fall = exp(-dot(d, d) / (uRadius * uRadius));
    gl_FragColor = vec4(c * (m * fall / max(l, 1e-3)) * min(l, 2.0), 1.0);
  }`;

const SHAFT_BLUR = /* glsl */ `
  uniform sampler2D tInput; uniform vec2 uLight; uniform float uStep;
  varying vec2 vUv;
  void main() {
    vec2 delta = (uLight - vUv) * (uStep / 12.0);
    vec2 p = vUv;
    vec3 sum = vec3(0.0);
    float w = 1.0, wsum = 0.0;
    for (int i = 0; i < 12; i++) {
      sum += texture2D(tInput, p).rgb * w;
      wsum += w;
      w *= 0.94;
      p += delta;
    }
    gl_FragColor = vec4(sum / wsum, 1.0);
  }`;

const SHAFT_COMPOSITE = /* glsl */ `
  uniform sampler2D tInput; uniform vec3 uColor;
  varying vec2 vUv;
  void main() { gl_FragColor = vec4(texture2D(tInput, vUv).rgb * uColor*smoothstep(.6,.68,vUv.y), 1.0); }`;

class ShaftsPass extends Pass {
  readonly light = new THREE.Vector2(0.5, 0.5);
  /** 0..1 visibility of the light (fades when it leaves the screen or goes behind the camera) */
  fade = 0;
  strength = 0;
  readonly color = new THREE.Color(1, 1, 1);
  private readonly a = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  private readonly b = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  private readonly pre: THREE.ShaderMaterial;
  private readonly blur: THREE.ShaderMaterial;
  private readonly comp: THREE.ShaderMaterial;
  private readonly quad = new FullScreenQuad();

  constructor() {
    super();
    this.needsSwap = false;
    this.pre = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: null }, uLight: { value: this.light }, uAspect: { value: 1 }, uThreshold: { value: 0.4 }, uRadius: { value: 0.45 } },
      vertexShader: FS_VERT,
      fragmentShader: SHAFT_PRE,
      depthTest: false,
      depthWrite: false,
    });
    this.blur = new THREE.ShaderMaterial({
      uniforms: { tInput: { value: null }, uLight: { value: this.light }, uStep: { value: 0.7 } },
      vertexShader: FS_VERT,
      fragmentShader: SHAFT_BLUR,
      depthTest: false,
      depthWrite: false,
    });
    this.comp = new THREE.ShaderMaterial({
      uniforms: { tInput: { value: null }, uColor: { value: new THREE.Vector3() } },
      vertexShader: FS_VERT,
      fragmentShader: SHAFT_COMPOSITE,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
  }

  configure(threshold: number, radius: number, length: number): void {
    this.pre.uniforms.uThreshold.value = Math.max(0.01, threshold);
    this.pre.uniforms.uRadius.value = Math.max(0.05, radius);
    this.blur.uniforms.uStep.value = Math.max(0.05, Math.min(1, length));
  }

  override setSize(width: number, height: number): void {
    const w = Math.max(1, Math.round(width / 2));
    const h = Math.max(1, Math.round(height / 2));
    this.a.setSize(w, h);
    this.b.setSize(w, h);
    this.pre.uniforms.uAspect.value = width / Math.max(1, height);
  }

  override render(renderer: THREE.WebGLRenderer, _write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget): void {
    const k = this.strength * this.fade;
    if (k <= 0.002) return;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    this.pre.uniforms.tDiffuse.value = read.texture;
    this.quad.material = this.pre;
    renderer.setRenderTarget(this.a);
    this.quad.render(renderer);
    const step = this.blur.uniforms.uStep.value as number;
    this.blur.uniforms.tInput.value = this.a.texture;
    this.quad.material = this.blur;
    renderer.setRenderTarget(this.b);
    this.quad.render(renderer);
    this.blur.uniforms.uStep.value = step * 0.3;
    this.blur.uniforms.tInput.value = this.b.texture;
    renderer.setRenderTarget(this.a);
    this.quad.render(renderer);
    this.blur.uniforms.uStep.value = step;
    (this.comp.uniforms.uColor.value as THREE.Vector3).set(this.color.r * k, this.color.g * k, this.color.b * k);
    this.comp.uniforms.tInput.value = this.a.texture;
    this.quad.material = this.comp;
    renderer.setRenderTarget(read);
    this.quad.render(renderer);
    renderer.autoClear = auto;
  }

  override dispose(): void {
    this.a.dispose();
    this.b.dispose();
    this.pre.dispose();
    this.blur.dispose();
    this.comp.dispose();
    this.quad.dispose();
  }
}

const CURVES: Record<ToneCurve, THREE.ToneMapping> = {
  neutral: THREE.NeutralToneMapping,
  aces: THREE.ACESFilmicToneMapping,
  agx: THREE.AgXToneMapping,
};

/** where on screen (uv) a direction from the camera lands, and how visible it is (0 behind / far off screen .. 1) */
export function lightOnScreen(camera: THREE.Camera, dir: THREE.Vector3, outUv: THREE.Vector2): number {
  _v.copy(dir).normalize();
  camera.getWorldDirection(_fwd);
  const facing = _fwd.dot(_v);
  if (facing <= 0.05) return 0;
  _p.copy(camera.position).addScaledVector(_v, 1000).project(camera);
  if (!Number.isFinite(_p.x) || !Number.isFinite(_p.y)) return 0;
  outUv.set(_p.x * 0.5 + 0.5, _p.y * 0.5 + 0.5);
  const ox = Math.max(0, -outUv.x, outUv.x - 1);
  const oy = Math.max(0, -outUv.y, outUv.y - 1);
  return smooth(0.05, 0.3, facing) * (1 - smooth(0, 0.45, Math.hypot(ox, oy)));
}
const _v = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _p = new THREE.Vector3();

export class PostStack {
  private composer: EffectComposer | null = null;
  private direct:RenderPass | null=null;
  private vale:ValePost | null=null;
  private bloom: UnrealBloomPass | null = null;
  private grade: ShaderPass | null = null;
  private shafts: ShaftsPass | null = null;
  private clamp: ShaderPass | null = null;
  private output: OutputPass | null = null;
  private look: PostLook | null = null;
  private bloomScale = 1;
  private keyDir: THREE.Vector3 | null = null;

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly camera: THREE.Camera,
    private readonly q: QualityProfile,
  ) {
    if (!q.composer) return;
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: q.msaaSamples });
    const composer = new EffectComposer(renderer, target);
    this.direct=new RenderPass(scene,camera);composer.addPass(this.direct);
    this.vale=new ValePost(scene,camera);composer.addPass(this.vale);
    this.clamp = new ShaderPass(ClampShader);
    composer.addPass(this.clamp);
    if (q.shafts) {
      this.shafts = new ShaftsPass();
      this.shafts.enabled = false;
      composer.addPass(this.shafts);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), q.bloomStrength, BASE.bloomRadius, BASE.bloomThreshold);
    composer.addPass(this.bloom);
    this.output = new OutputPass();
    this.output.material.fragmentShader=this.output.material.fragmentShader.replace('varying vec2 vUv;',valeCurve+'\nvarying vec2 vUv;').replace('AgXToneMapping( gl_FragColor.rgb )','valeCurve( gl_FragColor.rgb * toneMappingExposure )');
    composer.addPass(this.output);
    this.grade = new ShaderPass(GradeShader);
    composer.addPass(this.grade);
    this.composer = composer;
  }

  /** true when frames go through the composer (false = straight to the canvas) */
  get active(): boolean {
    return !!this.composer;
  }

  /** vignette the ScreenOverlay should draw: none when the grade owns it, the theme's when there is no composer */
  get overlayVignette(): number {
    return this.composer ? 0 : (this.look?.vignette ?? BASE.vignette);
  }

  setLook(look: PostLook): void {
    this.look = look;
    if(this.vale && this.direct && this.bloom){this.vale.town=!!look.scatter;this.vale.enabled=!!look.valeScene || !!look.scatter;this.vale.terrainFog=look.valeScene==='open';this.vale.taa.reset=true;this.direct.enabled=this.bloom.enabled=!this.vale.enabled;}
    const r = this.renderer;
    if (this.composer) {
      r.toneMapping = CURVES[look.toneMapping] ?? THREE.NeutralToneMapping;
      r.toneMappingExposure = look.exposure;
    } else {
      r.toneMapping = CURVES[look.lowToneMapping] ?? THREE.NeutralToneMapping;
      r.toneMappingExposure = look.lowExposure;
    }
    if (this.bloom) {
      this.bloom.radius = look.bloomRadius;
      this.bloom.threshold = look.bloomThreshold;
      (this.bloom.highPassUniforms as Record<string, THREE.IUniform>).smoothWidth.value = Math.max(
        0.01,
        look.bloomKnee,
      );
    }
    if (this.grade) {
      this.grade.enabled=!look.scatter;
      const g = gradeParams(look);
      const u = this.grade.uniforms;
      (u.uLift.value as THREE.Vector3).fromArray(g.lift);
      u.uGain.value = g.gain;
      u.uPivot.value = g.pivot;
      u.uContrast.value = g.contrast;
      u.uSat.value = g.saturation;
      (u.uShadowTint.value as THREE.Vector3).fromArray(g.shadowTint);
      u.uShadowAmt.value = g.shadowAmount;
      (u.uHighTint.value as THREE.Vector3).fromArray(g.highlightTint);
      u.uHighAmt.value = g.highlightAmount;
      u.uBalance.value = g.balance;
      u.uProtect.value = g.protect;
      u.uVignette.value = clamp01(fin(look.vignette, 0.3));
      u.uGrain.value = Math.max(0, Math.min(0.05, fin(look.grain, 0)));
    }
    if (this.shafts) {
      this.shafts.configure(look.shaftThreshold, look.shaftRadius, look.shaftLength);
      this.shafts.color.setHex(look.shaftColor).convertSRGBToLinear();
    }
    this.applyBloom();
    this.applyShafts();
  }

  /** direction toward the light that casts screen-space shafts (the visible moon / sun); null = none (enclosed) */
  setKeyLight(dir: THREE.Vector3 | null): void {
    this.keyDir = dir ? dir.clone().normalize() : null;
    this.applyShafts();
  }

  /** No bloom in the Solstice source; blend the two rigs at the edge of the Wardrings. */
  setSolsticeWeight(w:number) {
    this.renderer.toneMappingExposure=1.02-.16*w;
    // Golden Line's resting HDR bloom strength is absolute; the monument has no bloom.
    if(this.bloom)this.bloom.strength=.2*this.bloomScale*(1-w);
  }

  /** player setting: reduce-flash scales the bloom down */
  private shaftGain = 1;
  set ambientGain(g: number) {
    this.shaftGain = g;
    if (this.vale) {
      // Do not retain old warnings in temporal history when a wind-up takes priority.
      this.vale.taa.blend.value = 1 - .9 * g;
      this.vale.bloomScale = this.bloomScale * g;
    }
    this.applyShafts();
  }
  setBloomScale(k: number): void {
    this.bloomScale = k;
    if(this.vale)this.vale.bloomScale=k*this.shaftGain;
    this.applyBloom();
    this.applyShafts();
  }

  private applyBloom(): void {
    if (this.bloom) {
      this.bloom.strength = this.q.bloomStrength * (this.look?.bloom ?? 1) * this.bloomScale;
    }
  }

  private applyShafts(): void {
    const s = this.shafts;
    if (!s) return;
    const k = this.keyDir ? Math.max(0, fin(this.look?.shafts ?? 0, 0)) * this.bloomScale * this.shaftGain : 0;
    s.strength = k;
    s.enabled = k > 0;
  }

  setSize(width: number, height: number): void {
    if (!this.composer) return;
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(width, height);
    // Blur is a broad, low-frequency effect. Leave scene colour, depth, ground
    // warnings and the final grade at native resolution.
    const bloomScale = this.renderer.getPixelRatio() * .65;
    this.bloom?.setSize(Math.max(1,Math.round(width*bloomScale)),Math.max(1,Math.round(height*bloomScale)));
  }

  render(): void {
    if (this.grade) this.grade.uniforms.uSeed.value = (this.grade.uniforms.uSeed.value + 0.618) % 7;
    const s = this.shafts;
    if (s && s.enabled && this.keyDir) {
      this.camera.updateMatrixWorld();
      s.fade = lightOnScreen(this.camera, this.keyDir, s.light);
    }
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.vale?.dispose();this.vale=null;
    this.composer?.dispose();
    this.bloom?.dispose();
    this.grade?.dispose();
    this.shafts?.dispose();
    this.clamp?.dispose();
    this.output?.dispose();
    this.clamp = null;
    this.output = null;
    this.composer = null;
    this.bloom = null;
    this.grade = null;
    this.shafts = null;
  }
}
