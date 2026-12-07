import * as THREE from 'three';
import type { DungeonLayout, ThemeDef } from '../core/types';
import { finiteOr } from './util';

/**
 * Large-scale atmosphere shared by every fogged material in the game.
 *
 * three.js fog is one density for the whole scene. Open-air instances need more than that to read as a place with
 * weather and scale: mist that pools low and thins with height (so a look over a parapet finds a hazed valley while
 * the court you stand in stays clear), haze that takes the colour of the sky behind it at distance (so far wings melt
 * into the horizon instead of into a flat fog colour), and a soft glow in the haze toward the moon or sun.
 *
 * Mechanism: installAtmosphere() replaces the four stock fog shader chunks once, so every built-in material (and any
 * ShaderMaterial that includes the fog chunks) gets the same model, and patches Material.prototype.onBeforeCompile to
 * hand each program the shared uniform objects below. With every extra term at 0 the result is exactly the stock
 * FogExp2, which is what the enclosed dungeons start from.
 *
 * Height layer: density(y) = a * exp(-k (y - base)). The optical depth of that along a view ray has a closed form
 * (the integral of an exponential), so the cost is a couple of exp() per fragment and no ray marching.
 */

export interface AtmosphereLook {
  /** base fog colour (0xRRGGBB) and exp2 density, as before */
  color: number;
  density: number;
  /** height layer: density at the base height, metres above the lowest floor where the base sits, falloff per metre */
  heightDensity: number;
  heightBase: number;
  heightFalloff: number;
  /** cap on fog opacity (0..1) so far silhouettes never vanish completely */
  maxOpacity: number;
  /** colour the haze drifts to at distance (usually the sky horizon) and the distance (m) where it has fully drifted; 0 = off */
  farColor: number;
  farDistance: number;
  /** in-scatter toward the key light: colour, strength (0 = off) and lobe exponent (higher = tighter glow) */
  glowColor: number;
  glowStrength: number;
  glowPower: number;
}

/** the atmosphere of a theme; themes without a sky keep the plain fog they always had unless tuned here */
export function atmosphereLook(theme: ThemeDef): AtmosphereLook {
  const density = Math.max(0, Math.min(0.2, finiteOr(theme.fogDensity, 0.02)));
  const base: AtmosphereLook = {
    color: theme.fog,
    density,
    heightDensity: 0,
    heightBase: 0,
    heightFalloff: 0,
    maxOpacity: 1,
    farColor: theme.sky ? theme.sky.horizon : theme.fog,
    farDistance: 0,
    glowColor: theme.key,
    glowStrength: 0,
    glowPower: 8,
  };
  return base;
}

const U = {
  uAtmoHeight: { value: new THREE.Vector4(0, 0, 0, 1) },
  uAtmoGlow: { value: new THREE.Vector4(0, 0, 0, 0) },
  uAtmoDir: { value: new THREE.Vector4(0, 1, 0, 8) },
  uAtmoFar: { value: new THREE.Vector4(0, 0, 0, 0) },
};

/** the shared uniform objects; a ShaderMaterial with fog: true that includes the fog chunks merges these into its own */
export function atmosphereUniforms(): Record<string, THREE.IUniform> {
  return U;
}

/** give a program the shared atmosphere uniforms (call from any material's own onBeforeCompile) */
export function withAtmosphere(shader: { uniforms: Record<string, THREE.IUniform> }): void {
  shader.uniforms.uAtmoHeight = U.uAtmoHeight;
  shader.uniforms.uAtmoGlow = U.uAtmoGlow;
  shader.uniforms.uAtmoDir = U.uAtmoDir;
  shader.uniforms.uAtmoFar = U.uAtmoFar;
}

export const FOG_PARS_VERTEX = /* glsl */ `
#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vFogWorld;
#endif`;

export const FOG_VERTEX = /* glsl */ `
#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  // world position from the view-space one (row-vector multiply = inverse of the view rotation)
  vFogWorld = cameraPosition + mvPosition.xyz * mat3( viewMatrix );
#endif`;

export const FOG_PARS_FRAGMENT = /* glsl */ `
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying float vFogDepth;
  varying vec3 vFogWorld;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  // x: density of the height layer at its base, y: base height (world Y), z: falloff per metre, w: opacity cap
  uniform vec4 uAtmoHeight;
  // rgb: in-scatter colour toward the key light, a: strength
  uniform vec4 uAtmoGlow;
  // xyz: unit vector toward the key light, w: lobe exponent
  uniform vec4 uAtmoDir;
  // rgb: colour the haze drifts to with distance, a: distance where it has fully drifted (0 = off)
  uniform vec4 uAtmoFar;
#endif`;

export const FOG_FRAGMENT = /* glsl */ `
#ifdef USE_FOG
  vec3 atmoRay = vFogWorld - cameraPosition;
  float atmoLen = max( length( atmoRay ), 1e-4 );
  vec3 atmoView = atmoRay / atmoLen;
  #ifdef FOG_EXP2
    float atmoDepth = fogDensity * fogDensity * vFogDepth * vFogDepth;
  #else
    float atmoLin = smoothstep( fogNear, fogFar, vFogDepth );
    float atmoDepth = - log( max( 1.0 - atmoLin, 1e-4 ) );
  #endif
  if ( uAtmoHeight.x > 0.0 && uAtmoHeight.z > 0.0 ) {
    // heights above the layer base, floored a little below it so the density stays bounded under the base
    float k = uAtmoHeight.z;
    float lo = - 1.0 / k;
    float y0 = max( cameraPosition.y - uAtmoHeight.y, lo );
    float y1 = max( vFogWorld.y - uAtmoHeight.y, lo );
    float dy = y1 - y0;
    float e0 = exp( - k * y0 );
    // mean density along the ray: ( e^-k y0 - e^-k y1 ) / ( k dy ), with the level-ray limit taken explicitly
    float mean = abs( dy ) > 1e-3 ? ( e0 - exp( - k * y1 ) ) / ( k * dy ) : e0;
    atmoDepth += uAtmoHeight.x * mean * atmoLen;
  }
  float fogFactor = ( 1.0 - exp( - atmoDepth ) ) * ( uAtmoHeight.w > 0.0 ? uAtmoHeight.w : 1.0 );
  vec3 atmoColor = fogColor;
  if ( uAtmoFar.a > 0.0 ) atmoColor = mix( atmoColor, uAtmoFar.rgb, clamp( atmoLen / uAtmoFar.a, 0.0, 1.0 ) );
  if ( uAtmoGlow.a > 0.0 ) atmoColor += uAtmoGlow.rgb * ( uAtmoGlow.a * pow( max( dot( atmoView, uAtmoDir.xyz ), 0.0 ), max( uAtmoDir.w, 1.0 ) ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, atmoColor, fogFactor );
#endif`;

let installed = false;

/** replace the stock fog chunks and hook the shared uniforms into every material; safe to call more than once */
export function installAtmosphere(): void {
  if (installed) return;
  installed = true;
  THREE.ShaderChunk.fog_pars_vertex = FOG_PARS_VERTEX;
  THREE.ShaderChunk.fog_vertex = FOG_VERTEX;
  THREE.ShaderChunk.fog_pars_fragment = FOG_PARS_FRAGMENT;
  THREE.ShaderChunk.fog_fragment = FOG_FRAGMENT;
  THREE.Material.prototype.onBeforeCompile = function (shader: { uniforms: Record<string, THREE.IUniform> }): void {
    withAtmosphere(shader);
  } as THREE.Material['onBeforeCompile'];
}

const _col = new THREE.Color();

/** owns scene.fog / scene.background for a session and keeps the shared uniforms in step with the render target */
export class Atmosphere {
  look: AtmosphereLook | null = null;
  private baseY = 0;
  private readonly dir = new THREE.Vector3(0, 1, 0);

  apply(scene: THREE.Scene, layout: DungeonLayout, keyDir: THREE.Vector3): void {
    const t = layout.theme;
    const look = atmosphereLook(t);
    this.look = look;
    scene.fog = new THREE.FogExp2(look.color, look.density);
    scene.background = new THREE.Color(t.sky ? t.sky.horizon : t.fog);
    let minE = 0;
    if (layout.elevation) for (const v of layout.elevation) if (Number.isFinite(v)) minE = Math.min(minE, v);
    this.baseY = minE + look.heightBase;
    this.dir.copy(keyDir).normalize();
    this.update(false);
  }

  /**
   * Push the look into the shared uniforms. `direct` = the frame is drawn straight to the canvas (no composer): the
   * fog chunk then runs after tone mapping and output encoding, so colours go in as display values, the way three
   * feeds fogColor itself.
   */
  update(direct: boolean): void {
    const look = this.look;
    if (!look) return;
    const space = direct ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
    U.uAtmoHeight.value.set(look.heightDensity, this.baseY, look.heightFalloff, look.maxOpacity);
    _col.setHex(look.glowColor).getRGB(_col, space);
    U.uAtmoGlow.value.set(_col.r, _col.g, _col.b, look.glowStrength);
    U.uAtmoDir.value.set(this.dir.x, this.dir.y, this.dir.z, look.glowPower);
    _col.setHex(look.farColor).getRGB(_col, space);
    U.uAtmoFar.value.set(_col.r, _col.g, _col.b, look.farDistance);
  }

  clear(scene: THREE.Scene): void {
    scene.fog = null;
    scene.background = null;
    this.look = null;
    U.uAtmoHeight.value.set(0, 0, 0, 1);
    U.uAtmoGlow.value.set(0, 0, 0, 0);
    U.uAtmoFar.value.set(0, 0, 0, 0);
  }
}
