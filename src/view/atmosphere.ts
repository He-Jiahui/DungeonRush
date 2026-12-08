import * as THREE from 'three';
import type { DungeonLayout, ThemeDef } from '../core/types';
import { finiteOr, scaleHex } from './util';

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
 * (the integral of an exponential), so the cost is a couple of exp() per fragment and no ray marching. The layer has
 * its own colour (moonlit mist, forge smoke) blended by its share of the optical depth, two octaves of slowly drifting
 * value noise sampled at the far end of the ray for patchy banks, and a clear zone that fades it in over the first
 * metres so the fight at the party's feet stays crisp. atmosphereOpacity() is the same model in TS for the tests.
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
  /** colour of the height layer's share of the haze (moonlit mist, forge smoke); the base exp2 share keeps `color` */
  mistColor: number;
  /** slow drifting patchiness of the height layer: relative amplitude (0 = off, 0.5 = +/-50 %) and feature size (m) */
  mistNoise: number;
  mistScale: number;
  /** the height layer fades in between these distances from the camera (m), so the fight at your feet stays clear; 0 = off */
  clearNear: number;
  clearFar: number;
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
    mistColor: theme.fog,
    mistNoise: 0,
    mistScale: 24,
    clearNear: 0,
    clearFar: 0,
  };
  if(theme.style==='steppe'||theme.style==='crag'||theme.style==='town'){
    const town=theme.style==='town',vale=theme.style==='crag';
    return {...base,heightDensity:town?.0011:vale?.0024:.0017,heightBase:-1,heightFalloff:.1,farDistance:town?150:vale?330:480,maxOpacity:.88,glowStrength:town?0:.13,glowColor:theme.key,glowPower:6,mistNoise:.07,clearNear:4,clearFar:18};
  }
  if (theme.style === 'citadel' && theme.sky) {
    // open-air night instance on a mountain: a thin clear exp2 for depth, a moonlit mist pooled a few metres under the
    // lowest court that thickens toward the sea of clouds below, haze that takes the horizon colour at distance and a
    // soft glow in it toward the moon. Budget (tests/view/atmosphere.test.ts): <= 5 % at 15 m, <= 25 % at 40 m at
    // court level, capped so far wings and landmark silhouettes always stay readable against the sky.
    return {
      ...base,
      density: Math.min(density, 0.009),
      heightDensity: 0.0062,
      heightBase: -3,
      heightFalloff: 0.15,
      maxOpacity: 0.86,
      // the dome's horizon haze is a touch brighter than the theme's horizon colour (see skyHorizon in sky.ts)
      farColor: scaleHex(theme.sky.horizon, 1.08),
      farDistance: 230,
      glowColor: theme.sky.orb ?? theme.key,
      glowStrength: 0.22,
      glowPower: 10,
      mistColor: 0x34446a,
      mistNoise: 0.22,
      mistScale: 26,
      clearNear: 4,
      clearFar: 28,
    };
  }
  if (theme.id === 'theme.emberfall') {
    // a low warm smoke hugging the foundry floor; the far haze leans to ember-brown instead of black so the long
    // halls read deeper without getting darker
    return {
      ...base,
      heightDensity: 0.026,
      heightBase: 0,
      heightFalloff: 0.5,
      maxOpacity: 0.92,
      farColor: 0x2a150c,
      farDistance: 70,
      mistColor: 0x5c2f18,
      mistNoise: 0.45,
      mistScale: 9,
      clearNear: 2,
      clearFar: 14,
    };
  }
  if (theme.id === 'theme.reliquary') {
    // a cold low mist over the drowned floor; the far haze keeps a little teal instead of going black
    return {
      ...base,
      heightDensity: 0.026,
      heightBase: 0,
      heightFalloff: 0.55,
      maxOpacity: 0.92,
      farColor: 0x0e2a32,
      farDistance: 70,
      mistColor: 0x1f5260,
      mistNoise: 0.45,
      mistScale: 8,
      clearNear: 2,
      clearFar: 14,
    };
  }
  return base;
}

/**
 * The fog model in TS, line for line with FOG_FRAGMENT (tests and tuning use it; no WebGL). `viewDepth` is the
 * fragment's depth along the camera axis, `dist` its distance from the camera, `noise` the mist noise sample (0..1,
 * 0.5 = mean). Returns the optical depths of the two shares and the final fog opacity.
 */
export function atmosphereOpacity(
  look: AtmosphereLook,
  baseY: number,
  cameraY: number,
  fragY: number,
  dist: number,
  viewDepth = dist,
  noise = 0.5,
): { base: number; height: number; opacity: number } {
  const base = look.density * look.density * viewDepth * viewDepth;
  let height = 0;
  const k = look.heightFalloff;
  if (look.heightDensity > 0 && k > 0) {
    const lo = -1 / k;
    const y0 = Math.max(cameraY - baseY, lo);
    const y1 = Math.max(fragY - baseY, lo);
    const dy = y1 - y0;
    const e0 = Math.exp(-k * y0);
    const mean = Math.abs(dy) > 1e-3 ? (e0 - Math.exp(-k * y1)) / (k * dy) : e0;
    height = look.heightDensity * mean * Math.max(dist, 1e-4);
    if (look.mistNoise > 0) height *= Math.max(0, 1 + look.mistNoise * (noise * 2 - 1));
    if (look.clearFar > look.clearNear) {
      const t = Math.min(1, Math.max(0, (dist - look.clearNear) / (look.clearFar - look.clearNear)));
      height *= t * t * (3 - 2 * t);
    }
  }
  const cap = look.maxOpacity > 0 ? look.maxOpacity : 1;
  return { base, height, opacity: (1 - Math.exp(-(base + height))) * cap };
}

/**
 * Where the visible moon hangs: the key light's bearing turned a little toward the camera's usual heading and dropped
 * low over the horizon, so the disc is on screen from a third-person camera (the key itself stays high for shadows).
 * The sky dome, the sea of clouds and the haze glow all use this one direction.
 */
export function moonDirection(keyDir: THREE.Vector3, out = new THREE.Vector3()): THREE.Vector3 {
  const az = Math.atan2(keyDir.x, keyDir.z) - 0.42;
  const el = 0.25;
  return out.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
}

const U = {
  uAtmoDroveAir: { value: new THREE.Vector2() },
  uAtmoHeight: { value: new THREE.Vector4(0, 0, 0, 1) },
  uAtmoGlow: { value: new THREE.Vector4(0, 0, 0, 0) },
  uAtmoDir: { value: new THREE.Vector4(0, 1, 0, 8) },
  uAtmoFar: { value: new THREE.Vector4(0, 0, 0, 0) },
  uAtmoMist: { value: new THREE.Vector4(0, 0, 0, 0) },
  uAtmoNoise: { value: new THREE.Vector4(0, 24, 0, 0) },
  uAtmoTime: { value: 0 },
};

/** the shared uniform objects; a ShaderMaterial with fog: true that includes the fog chunks merges these into its own */
export function atmosphereUniforms(): Record<string, THREE.IUniform> {
  return U;
}

/** give a program the shared atmosphere uniforms (call from any material's own onBeforeCompile) */
export function withAtmosphere(shader: { uniforms: Record<string, THREE.IUniform> }): void {
  shader.uniforms.uAtmoDroveAir = U.uAtmoDroveAir;
  shader.uniforms.uAtmoHeight = U.uAtmoHeight;
  shader.uniforms.uAtmoGlow = U.uAtmoGlow;
  shader.uniforms.uAtmoDir = U.uAtmoDir;
  shader.uniforms.uAtmoFar = U.uAtmoFar;
  shader.uniforms.uAtmoMist = U.uAtmoMist;
  shader.uniforms.uAtmoNoise = U.uAtmoNoise;
  shader.uniforms.uAtmoTime = U.uAtmoTime;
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
  uniform vec2 uAtmoDroveAir; // field weight, direct-to-display flag
  // rgb: in-scatter colour toward the key light, a: strength
  uniform vec4 uAtmoGlow;
  // xyz: unit vector toward the key light, w: lobe exponent
  uniform vec4 uAtmoDir;
  // rgb: colour the haze drifts to with distance, a: distance where it has fully drifted (0 = off)
  uniform vec4 uAtmoFar;
  // rgb: colour of the height layer's share of the haze, a: 1 = use it (0 = the height layer takes fogColor too)
  uniform vec4 uAtmoMist;
  // x: mist patchiness amplitude (0 = off), y: feature size (m), z: clear-zone start, w: clear-zone end (m; w <= z = off)
  uniform vec4 uAtmoNoise;
  uniform float uAtmoTime;
  float atmoHash( vec2 p ) { p = fract( p * vec2( 233.34, 851.73 ) ); p += dot( p, p + 23.45 ); return fract( p.x * p.y ); }
  float atmoNoise( vec2 p ) {
    vec2 i = floor( p ); vec2 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
    return mix( mix( atmoHash( i ), atmoHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( atmoHash( i + vec2( 0.0, 1.0 ) ), atmoHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
  }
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
  float atmoMistDepth = 0.0;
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
    atmoMistDepth = uAtmoHeight.x * mean * atmoLen;
    if ( uAtmoNoise.x > 0.0 ) {
      // two octaves of slowly drifting value noise at the far end of the ray: patchy banks rather than a flat sheet
      vec2 q = vFogWorld.xz / max( uAtmoNoise.y, 1.0 ) + vec2( 0.031, 0.017 ) * uAtmoTime;
      float n = atmoNoise( q ) * 0.65 + atmoNoise( q * 2.7 + 5.3 ) * 0.35;
      atmoMistDepth *= max( 0.0, 1.0 + uAtmoNoise.x * ( n * 2.0 - 1.0 ) );
    }
    if ( uAtmoNoise.w > uAtmoNoise.z ) atmoMistDepth *= smoothstep( uAtmoNoise.z, uAtmoNoise.w, atmoLen );
  }
  float atmoTotal = atmoDepth + atmoMistDepth;
  float fogFactor = ( 1.0 - exp( - atmoTotal ) ) * ( uAtmoHeight.w > 0.0 ? uAtmoHeight.w : 1.0 );
  vec3 atmoColor = fogColor;
  if ( uAtmoMist.a > 0.0 && atmoTotal > 1e-5 ) atmoColor = mix( fogColor, uAtmoMist.rgb, atmoMistDepth / atmoTotal );
  if ( uAtmoFar.a > 0.0 ) atmoColor = mix( atmoColor, uAtmoFar.rgb, clamp( atmoLen / uAtmoFar.a, 0.0, 1.0 ) );
  if ( uAtmoGlow.a > 0.0 ) atmoColor += uAtmoGlow.rgb * ( uAtmoGlow.a * pow( max( dot( atmoView, uAtmoDir.xyz ), 0.0 ), max( uAtmoDir.w, 1.0 ) ) );
  vec3 layered = mix(gl_FragColor.rgb, atmoColor, fogFactor);
  if (uAtmoDroveAir.x > 0.) {
    // Golden Line render/atmosphere.js, 279ad16: air and valley extinction, then directional in-scatter.
    // The source field occupies 2.2 metres per game metre. Its valley base is 33 m below the rail.
    float dist=atmoLen*2.2, h=max((vFogWorld.y-cameraPosition.y)*2.2/19.,-40.);
    float integral=abs(h)<.001 ? 1.-h*.5 : (1.-exp(-h))/h;
    float valley=.0021*exp(min(-(cameraPosition.y*2.2+33.)/19.,2.2))*dist*integral;
    float depth=.00021*max(dist-35.,0.) + valley*smoothstep(20.,220.,dist);
    vec3 trans=exp(-vec3(.9,1.,1.16)*depth);
    float toward=max(dot(normalize(atmoView.xz+vec2(.00001,0.)),normalize(uAtmoDir.xz)),0.);
    float mu=max(dot(atmoView,uAtmoDir.xyz),0.);
    vec3 away=mix(vec3(.3564,.3372,.4125),vec3(.6314,.6157,.6745),uAtmoDroveAir.y);
    vec3 sun=mix(vec3(.8228,.3467,.1384),vec3(.9176,.6235,.4078),uAtmoDroveAir.y);
    vec3 glow=mix(vec3(1.,.3813,.0865),vec3(1.,.651,.3255),uAtmoDroveAir.y);
    vec3 haze=mix(away,sun,pow(toward,3.))+glow*1.15*(.2*pow(mu,7.)+.45*pow(mu,48.));
    layered=mix(layered,gl_FragColor.rgb*trans+haze*(1.-trans),uAtmoDroveAir.x);
  }
  gl_FragColor.rgb = layered;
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
    U.uAtmoDroveAir.value.x = t.style === 'steppe' ? 1 : 0;
    scene.fog = new THREE.FogExp2(look.color, look.density);
    scene.background = new THREE.Color(t.sky ? t.sky.horizon : t.fog);
    let minE = 0;
    if (layout.elevation) for (const v of layout.elevation) if (Number.isFinite(v)) minE = Math.min(minE, v);
    this.baseY = minE + look.heightBase;
    // under a sky with a visible moon the haze glows toward the disc the player sees, not toward the (higher) shadow key
    if (t.style==='citadel' && t.sky && t.sky.orb !== undefined) moonDirection(keyDir, this.dir);
    else this.dir.copy(keyDir).normalize();
    this.update(false);
  }

  /** Blend the field air into the local monument light at the Wardrings. */
  setFieldLight(dir: THREE.Vector3, fieldWeight: number): void {
    U.uAtmoDroveAir.value.x = fieldWeight;
    if (dir.lengthSq() > 1e-8) this.dir.copy(dir).normalize();
  }

  /**
   * Push the look into the shared uniforms. `direct` = the frame is drawn straight to the canvas (no composer): the
   * fog chunk then runs after tone mapping and output encoding, so colours go in as display values, the way three
   * feeds fogColor itself.
   */
  update(direct: boolean, time?: number): void {
    const look = this.look;
    if (!look) return;
    U.uAtmoTime.value = time !== undefined && Number.isFinite(time) ? time : (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    U.uAtmoDroveAir.value.y = direct ? 1 : 0;
    const space = direct ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
    U.uAtmoHeight.value.set(look.heightDensity, this.baseY, look.heightFalloff, look.maxOpacity);
    _col.setHex(look.glowColor).getRGB(_col, space);
    U.uAtmoGlow.value.set(_col.r, _col.g, _col.b, look.glowStrength);
    U.uAtmoDir.value.set(this.dir.x, this.dir.y, this.dir.z, look.glowPower);
    _col.setHex(look.farColor).getRGB(_col, space);
    U.uAtmoFar.value.set(_col.r, _col.g, _col.b, look.farDistance);
    _col.setHex(look.mistColor).getRGB(_col, space);
    U.uAtmoMist.value.set(_col.r, _col.g, _col.b, look.heightDensity > 0 ? 1 : 0);
    U.uAtmoNoise.value.set(look.mistNoise, look.mistScale, look.clearNear, look.clearFar);
  }

  clear(scene: THREE.Scene): void {
    scene.fog = null;
    scene.background = null;
    this.look = null;
    U.uAtmoHeight.value.set(0, 0, 0, 1);
    U.uAtmoGlow.value.set(0, 0, 0, 0);
    U.uAtmoFar.value.set(0, 0, 0, 0);
    U.uAtmoMist.value.set(0, 0, 0, 0);
    U.uAtmoNoise.value.set(0, 24, 0, 0);
  }
}
