/** Adapted from achrefelouafi's ArcaneBloomMaterial, ArcaneRibbonMaterial, CinderFieldMaterial
 * and Samurai ShockRing. MIT, copyright (c) 2026 mohamedachrefelouafi; revisions in NOTICE. */
import { Vector3 } from 'three';

/** Arcane Bloom's cupped, twisting blade. Bake its parameter grid into the form atlas once;
 * the sim's pulse opens the whole whorl. u runs root to tip, v across the blade (-1..1). */
export function petalPoint(
  u: number,
  v: number,
  angle: number,
  len: number,
  width: number,
  pitch: number,
  curl: number,
) {
  const a = pitch + curl * u,
    tw = 0.32 * u * u;
  const out = new Vector3(Math.sin(angle), 0, Math.cos(angle)),
    up = new Vector3(0, 1, 0);
  const side = new Vector3(Math.cos(angle), 0, -Math.sin(angle));
  const radial = out.clone().multiplyScalar(Math.sin(a)).addScaledVector(up, Math.cos(a));
  const along = out.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, -Math.sin(a));
  const normal = along.cross(side).normalize();
  const w = len * width * Math.pow(Math.max(0, Math.sin(Math.pow(u, 0.83) * Math.PI)), 0.78);
  return out
    .multiplyScalar(0.15)
    .addScaledVector(radial, len * u)
    .addScaledVector(side, v * w * Math.cos(tw) - 0.52 * w * (1 - v * v) * Math.sin(tw))
    .addScaledVector(normal, v * w * Math.sin(tw) + 0.52 * w * (1 - v * v) * Math.cos(tw));
}

// One sheet instead of the demo's separate additive glow draw. The caller supplies
// palette, silhouette, simulation time and alpha; both lips, the wisp and the soft tips survive.
export const RIBBON_GLSL = /* glsl */ `
vec3 ribbonProfile(float t, float side, float seed, float clock) {
  float v = abs(side);
  float field = vnoise(vec2(t * 5.4 - clock * .64, side * 1.8 + seed * 9.1));
  float wisp = mix(.43, 1.0, smoothstep(.15, .78, field));
  float fill = pow(max(0.,1.-v), .72);
  float edge = smoothstep(.50, .83, v) * (1.-smoothstep(.83, 1., v));
  float ends = smoothstep(0., .075, t) * smoothstep(0., .095, 1.-t);
  return vec3(fill, edge, (.21 + .61 * fill + .37 * edge) * wisp * ends);
}
// Arcane Bloom's midrib and lateral venation, kept continuous on the cupped surface.
float petalVeins(float u, float v) {
  float rib = 1.-smoothstep(0., .10, abs(v));
  float lat = abs(fract(u * 6. + abs(v) * 1.4) - .5) * 2.;
  lat = (1.-smoothstep(.015, .19, lat)) * smoothstep(0., .14, u) * (1.-smoothstep(.76, 1., u));
  return rib * .8 + lat * .62 * (1.-smoothstep(.5, .95, abs(v)));
}`;

// CinderField's warped zero crossings and ember bed. The source tears its perimeter;
// only the *interior* can tear here: the hit edge and the clock belong to the simulation.
export const GROUND_FX_GLSL = /* glsl */ `
vec2 cinderBed(vec2 p, float clock) {
  vec2 wp = p * .93;
  vec2 warp = vec2(vnoise(wp * .5), vnoise(wp.yx * .5 + 11.3)) * 1.65;
  vec2 q=wp+warp;
  float field = (vnoise(q)*.73 + vnoise(q*2.13+7.1)*.27)*2.-1.;
  float crack = 1.-smoothstep(.018, .12 + fwidth(field), abs(field));
  float speck = vnoise(p * 6.2 + vec2(clock * .18, 31.7));
  return vec2(crack, pow(speck, 9.));
}
// ShockRing's outward wave with a thinning crest and a wake *behind* it. Unlike
// an impact burst, a cast warning takes its front from the linear gameplay timer.
float pressureWake(float d, float front) {
  float w = mix(.08, .028, front);
  float wave = 1.-smoothstep(w, w+.07, abs(d-front));
  float wake = smoothstep(front-.35, front, d) * step(d,front) * .22;
  return (wave+wake) / (.55+front);
}`;
