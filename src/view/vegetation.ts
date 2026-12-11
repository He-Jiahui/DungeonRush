import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import { atmosphereUniforms } from './atmosphere';
import { lightLook } from './lightrig';
import type { QualityProfile } from './quality';
import { CHUNK, FLAT_MAX_H, GRASS_FIELDS, LEAF_FIELDS, PLANT_CHUNK, PLANT_FIELDS, TREE_FIELDS, chunkKey, grassKeep, planVegetation, vegTier, type Inst, type VegPlanStats } from './vegplan';

/**
 * Living ground cover for a citadel layout: a lawn and verges of wind-blown grass, ferns and moon-pale flower spikes,
 * ivy on the lower courses of the court walls, leafy crowns on the trees and tall conifer silhouettes standing in the
 * void beyond the walls. Built once per session from a deterministic plan (vegplan.ts), drawn with instancing,
 * animated in the vertex shader.
 *
 * Shading follows the scene's own light rig (lightLook: hemisphere fill and moon key), with the lantern light and
 * the moon shadow of walls and crowns baked per instance by the plan, and every material sits in the shared height
 * fog (atmosphere.ts) through the stock fog chunks.
 *
 * Readability: grass and low plants on the walkable floor write a depth flattened onto the ground (their height
 * squeezed into the 2 cm under the decal lift), so ground telegraphs, party rings and other decals always draw over
 * them while the blades still sort correctly among themselves and against figures. The flattened depth lies along the
 * view ray, so a short blade within a hand's width in front of a wall foot or a riser can lose to it; the verge there
 * is tall grass, which keeps its true depth.
 */
export interface VegetationStats { blades: number; plants: number; drawCalls: number; triangles: number }

const _box = new THREE.Box3();
const _v = new THREE.Vector3();

/** linear-light uniform colour from a hex */
const col = (hex: number): THREE.Color => new THREE.Color(hex);

const COMMON = /* glsl */ `
  uniform float uTime;uniform vec3 uWindAttention;
  uniform vec3 uHemiSky;
  uniform vec3 uHemiGround;
  uniform float uHemiI;
  uniform vec3 uKeyColor;
  uniform float uKeyI;
  uniform vec3 uKeyDir;
  uniform float uAmbient;
  const vec2 WIND = vec2( 0.83, 0.55 );
  // a travelling gust front (two waves across the wind) in 0..1
  float vegGust( vec2 p ) {
    float a = dot( p, WIND );
    float b = dot( p, vec2( -WIND.y, WIND.x ) );
    float g = sin( a * 0.12 - uTime * 1.35 + sin( b * 0.05 ) * 1.5 ) * 0.62 + sin( a * 0.31 - uTime * 2.3 + b * 0.09 ) * 0.38;
    return g * 0.5 + 0.5;
  }
  // diffuse light on foliage: wrapped key (light through thin leaves) and hemisphere fill, plus the baked lamp light
  vec3 vegLight( vec3 albedo, vec3 N, float lit, vec3 warm, float wrapK ) {
    float ndl = dot( N, uKeyDir );
    float w = clamp( ( ndl + wrapK ) / ( 1.0 + wrapK ), 0.0, 1.0 );
    vec3 hemi = mix( uHemiGround, uHemiSky, N.y * 0.5 + 0.5 ) * uHemiI * uAmbient;
    return albedo * ( ( hemi + uKeyColor * uKeyI * w * lit ) * RECIPROCAL_PI + warm );
  }
`;

/** depth of a fragment re-projected onto the ground band under the decals (see the class comment) */
const FLAT = FLAT_MAX_H.toFixed(3);
const FLAT_DEPTH = /* glsl */ `
  uniform mat4 projectionMatrix;
  varying vec3 vWorld;
  varying float vRootY;
  varying float vFlat;
  void vegFlatDepth() {
    if ( vFlat > 0.5 && cameraPosition.y > vWorld.y + 0.02 ) {
      float yv = vRootY + 0.004 + max( vWorld.y - vRootY, 0.0 ) * 0.03;
      float t = ( cameraPosition.y - yv ) / ( cameraPosition.y - vWorld.y );
      vec3 P = cameraPosition + ( vWorld - cameraPosition ) * t;
      vec4 clip = projectionMatrix * viewMatrix * vec4( P, 1.0 );
      gl_FragDepth = clamp( clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0 );
    } else {
      gl_FragDepth = gl_FragCoord.z;
    }
  }
`;

const GRASS_VERT = /* glsl */ `
  #include <common>
  #include <fog_pars_vertex>
  ${COMMON}
  attribute vec4 aBlade;  // per vertex: the blade's angle in the fan, height share, root offset, lean share
  attribute vec3 aRoot;
  attribute vec4 aShape;  // height, width, yaw, lean
  attribute vec4 aTint;   // dry, lit, seed, rank
  attribute vec3 aWarm;
  uniform vec3 uLush;
  uniform vec3 uDry;
  uniform vec3 uRoot;
  uniform vec3 uSheen;
  varying vec3 vCol;
  varying vec3 vWorld;
  varying float vRootY;
  varying float vFlat;
  void main() {
    float t = position.y;
    float side = position.x;
    float dist = distance( cameraPosition, aRoot );
    // distance thinning (matches grassKeep on the CPU): tufts whose rank is past the kept fraction shrink away, the
    // rest widen a little so the far lawn keeps its cover
    float keep = clamp( 1.0 - ( dist - 25.0 ) / 50.0, 0.2, 1.0 );
    float vis = 1.0 - smoothstep( keep - 0.06, keep, aTint.w );
    float h = aShape.x * aBlade.y * vis;
    float w = aShape.y * vis * ( 1.0 / sqrt( keep ) ) * ( 1.0 + dist * 0.012 );
    // each blade of the tuft leaves the root on its own heading and arches outward along it
    float ang = aShape.z + aBlade.x;
    vec2 dir = vec2( cos( ang ), sin( ang ) );
    vec2 perp = vec2( -dir.y, dir.x );
    float seed = fract( aTint.z + aBlade.x * 0.37 );
    vec3 root = aRoot + vec3( dir.x, 0.0, dir.y ) * aBlade.z;
    // wind: the gust front bends the blade along the wind, a quick flutter shivers it; both grow toward the tip
    float g = vegGust( aRoot.xz );
    float flutter = sin( uTime * ( 6.0 + seed * 4.0 ) + seed * 40.0 + aRoot.x * 1.7 ) * ( 0.05 + 0.1 * g );
    vec2 bend = dir * aShape.w * aBlade.w * 0.55 + WIND * ( g * g * 0.65 + 0.1 ) + perp * flutter;
    bend*=mix(max(.4,uWindAttention.z),1.,smoothstep(11.,12.,length(aRoot.xz-uWindAttention.xy)));
    float b2 = min( dot( bend, bend ), 1.6 );
    vec3 p = root;
    p.xz += bend * h * t * t + perp * side * w * ( 1.0 - 0.85 * t );
    p.y += h * t * ( 1.0 - 0.3 * b2 * t );
    // shading normal: mostly up (the sward reads as a lit surface), rounded across the blade, leaning with the bend
    vec3 N = normalize( vec3( -bend.x * 0.6 + perp.x * side * 1.2, 1.0, -bend.y * 0.6 + perp.y * side * 1.2 ) );
    vec3 tone = mix( uLush, uDry, aTint.x ) * ( 0.86 + seed * 0.28 );
    // deep green at the root (the shade inside the sward), the blade's own tone above
    vec3 albedo = mix( uRoot, tone, smoothstep( 0.0, 0.65, t ) ) * ( 0.95 + 0.12 * t );
    float lit = aTint.y;
    vec3 c = vegLight( albedo, N, lit, aWarm, 0.7 );
    // backlit sheen: looking toward the moon the tips catch a silver rim; a faint silver on every tip in moonlight
    vec3 V = normalize( cameraPosition - p );
    float back = pow( clamp( dot( -V, uKeyDir ) * 0.5 + 0.5, 0.0, 1.0 ), 6.0 );
    c += uSheen * uKeyColor * uKeyI * ( back * 0.05 + 0.006 ) * t * t * lit;
    vCol = c;
    vWorld = p;
    vRootY = aRoot.y;
    vFlat = aShape.x < ${FLAT} ? 1.0 : 0.0;
    vec4 mvPosition = viewMatrix * vec4( p, 1.0 );
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const GRASS_FRAG = /* glsl */ `
  #include <common>
  #include <fog_pars_fragment>
  ${FLAT_DEPTH}
  varying vec3 vCol;
  void main() {
    gl_FragColor = vec4( vCol, 1.0 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
    vegFlatDepth();
  }
`;

/**
 * Plants: ferns, flower spikes and ivy. One unit geometry per kind; per vertex: uv (leaflet / petal cut-outs), aBend
 * (0 at the root, 1 at the tip: how much wind moves it), aPart (0 leaf / stem, 1 blossom).
 */
const PLANT_VERT = /* glsl */ `
  #include <common>
  #include <fog_pars_vertex>
  ${COMMON}
  attribute float aBend;
  attribute float aPart;
  attribute vec3 aRoot;
  attribute vec4 aXf;     // size, height, yaw, seed
  attribute vec4 aCol;    // albedo rgb, glow
  attribute vec4 aEnv;    // warm rgb, lit
  attribute float aTilt;
  uniform vec3 uStem;
  varying vec3 vCol;
  varying vec3 vGlow;
  varying vec2 vUv;
  varying float vPart;
  varying vec3 vWorld;
  varying float vRootY;
  varying float vFlat;
  void main() {
    float size = aXf.x;
    float height = aXf.y;
    float yaw = aXf.z;
    float seed = aXf.w;
    float cy = cos( yaw );
    float sy = sin( yaw );
    vec3 lp = position;
    vec3 ln = normal;
    #ifdef IVY
      // a card on the wall: local x along the wall, y up, z out of the wall (yaw turns +z to the wall's normal)
      float r = aTilt + ( seed - 0.5 ) * 2.4;
      lp.xy = mat2( cos( r ), sin( r ), -sin( r ), cos( r ) ) * lp.xy;
      lp *= size;
      lp.z += 0.04 + ( lp.y + size * 0.5 ) * 0.25;
    #elif defined( FLOWER )
      lp.y *= height;
      lp.xz *= aPart > 0.2 ? size : 1.0;
      lp.x += aTilt * lp.y * lp.y / max( height, 0.05 );
    #else
      lp *= vec3( size, height, size );
    #endif
    vec3 p = vec3( cy * lp.x + sy * lp.z, lp.y, -sy * lp.x + cy * lp.z );
    vec3 N = normalize( vec3( cy * ln.x + sy * ln.z, ln.y, -sy * ln.x + cy * ln.z ) );
    float g = vegGust( aRoot.xz );
    float flutter = sin( uTime * ( 4.5 + seed * 3.0 ) + seed * 31.0 ) * ( 0.04 + 0.08 * g );
    #ifdef IVY
      // leaves shiver on the wall, lifting off it a little in the gusts
      p += vec3( sin( yaw ), 0.0, cos( yaw ) ) * ( g * 0.05 + flutter * 0.4 ) * size;
      p.y += flutter * 0.03;
    #else
      vec2 sway = WIND * ( g * g * 0.22 + 0.03 ) + vec2( flutter, -flutter * 0.6 );
      p.xz += sway * aBend * aBend * max( height, size * 0.5 );
    #endif
    p += aRoot;
    vec3 albedo = aCol.rgb;
    #ifdef FLOWER
      albedo = aPart > 0.5 ? aCol.rgb : uStem;
    #endif
    // root darkening
    albedo *= mix( 0.45, 1.05, smoothstep( 0.0, 0.8, aBend ) );
    #ifdef IVY
      float wrapK = 0.35;
    #else
      float wrapK = 0.8;
      N = normalize( N + vec3( 0.0, 0.6, 0.0 ) );
    #endif
    vec3 c = vegLight( albedo * ( 0.85 + seed * 0.3 ), N, aEnv.a, aEnv.rgb, wrapK );
    vCol = c;
    vGlow = aPart > 0.5 ? aCol.rgb * aCol.a * 0.35 : vec3( 0.0 );
    vUv = uv;
    vPart = aPart;
    vWorld = p;
    vRootY = aRoot.y;
    #ifdef IVY
      vFlat = 0.0;
    #elif defined( FLOWER )
      vFlat = height < ${FLAT} ? 1.0 : 0.0;
    #else
      vFlat = height < ${FLAT} && size < 0.8 ? 1.0 : 0.0;
    #endif
    vec4 mvPosition = viewMatrix * vec4( p, 1.0 );
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const PLANT_FRAG = /* glsl */ `
  #include <common>
  #include <fog_pars_fragment>
  ${FLAT_DEPTH}
  uniform sampler2D uLeaf;
  varying vec3 vCol;
  varying vec3 vGlow;
  varying vec2 vUv;
  varying float vPart;
  void main() {
    vec3 c = vCol;
    #ifdef IVY
      vec4 tx = texture2D( uLeaf, vec2( 0.5 + vUv.x * 0.5, vUv.y ) );
      if ( tx.a < 0.5 ) discard;
      c *= tx.rgb * 1.5;
    #elif defined( FLOWER )
      if ( vPart > 0.5 ) {
        vec2 q = vUv * 2.0 - 1.0;
        float r = length( q );
        float a = atan( q.y, q.x );
        if ( r > 0.55 + 0.45 * abs( cos( a * 2.5 ) ) ) discard;
        c = c * mix( 0.75, 1.15, r ) + vGlow * ( 1.2 - r );
      }
    #else
      // fern frond: pinnate leaflets cut from the strip, serrated toward the tip
      float u = vUv.x;
      float v = abs( vUv.y * 2.0 - 1.0 );
      float seg = fract( u * 13.0 + v * 0.9 );
      float leaflet = ( 1.0 - u * 0.75 ) * ( 0.35 + 0.65 * smoothstep( 0.0, 0.35, seg ) * smoothstep( 1.0, 0.55, seg ) );
      if ( v > leaflet && v > 0.08 ) discard;
      c *= 0.8 + 0.4 * seg;
    #endif
    gl_FragColor = vec4( c, 1.0 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
    vegFlatDepth();
  }
`;

/** crown cards: camera-facing leaf sprays around each tree's crown, lit by a crown-shaped normal */
const LEAF_VERT = /* glsl */ `
  #include <common>
  #include <fog_pars_vertex>
  ${COMMON}
  attribute vec3 aRoot;
  attribute vec4 aCard;   // size, rotation, seed, bloom
  attribute vec4 aNrm;    // shading normal, lit
  attribute vec4 aWarm;   // warm rgb, height above the tree's foot
  attribute float aDepth;
  uniform vec3 uLeafA;
  uniform vec3 uLeafB;
  uniform vec3 uBloom;
  uniform vec3 uTrans;
  varying vec3 vCol;
  varying vec2 vUv;
  varying float vBloom;
  void main() {
    float seed = aCard.z;
    float g = vegGust( aRoot.xz * 0.5 );
    float hgt = aWarm.w;
    // the whole crown leans with the gusts (more at the top), each spray flutters on its own
    vec3 center = aRoot;
    center.xz += WIND * ( g * 0.12 + 0.02 ) * hgt * hgt / 36.0;
    center += vec3( sin( uTime * 2.7 + seed * 50.0 ), sin( uTime * 3.1 + seed * 23.0 ) * 0.6, cos( uTime * 2.3 + seed * 37.0 ) ) * ( 0.025 + 0.04 * g );
    vec4 mvPosition = viewMatrix * vec4( center, 1.0 );
    float r = aCard.y + sin( uTime * 1.7 + seed * 12.0 ) * 0.08;
    vec2 corner = position.xy * aCard.x;
    mvPosition.xy += mat2( cos( r ), sin( r ), -sin( r ), cos( r ) ) * corner;
    gl_Position = projectionMatrix * mvPosition;
    vec3 N = normalize( aNrm.xyz );
    float lit = aNrm.w;
    vec3 albedo = mix( uLeafA, uLeafB, seed ) * ( 1.0 - aDepth * 0.45 );
    vec3 c = vegLight( albedo, N, lit, aWarm.rgb, 0.45 );
    // light through the crown's rim: looking toward the moon, the thin edge of the crown glows
    vec3 V = normalize( cameraPosition - center );
    float back = pow( clamp( dot( -V, uKeyDir ), 0.0, 1.0 ), 3.0 );
    float rim = pow( 1.0 - abs( dot( N, V ) ), 2.0 );
    c += uTrans * uKeyColor * uKeyI * ( back * 0.5 + rim * 0.08 ) * ( 1.0 - aDepth ) * max( lit, 0.35 ) * RECIPROCAL_PI;
    if ( aCard.w > 0.5 ) c = vegLight( uBloom, N, max( lit, 0.6 ), aWarm.rgb, 0.8 ) + uBloom * 0.18;
    vCol = c;
    vUv = uv;
    vBloom = aCard.w;
    #include <fog_vertex>
  }
`;

const LEAF_FRAG = /* glsl */ `
  #include <common>
  #include <fog_pars_fragment>
  uniform sampler2D uLeaf;
  varying vec3 vCol;
  varying vec2 vUv;
  varying float vBloom;
  void main() {
    vec4 tx = texture2D( uLeaf, vec2( vUv.x * 0.5, vUv.y ) );
    if ( tx.a < 0.5 ) discard;
    vec3 c = vCol * ( vBloom > 0.5 ? vec3( 1.0 ) : tx.rgb * 1.45 );
    gl_FragColor = vec4( c, 1.0 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

/** conifer silhouettes: dark, moon-rimmed, deep in the haze */
const TREE_VERT = /* glsl */ `
  #include <common>
  #include <fog_pars_vertex>
  ${COMMON}
  uniform vec3 uBody;
  varying vec3 vCol;
  void main() {
    vec4 wp = modelMatrix * instanceMatrix * vec4( position, 1.0 );
    float sway = max( position.y, 0.0 );
    float g = vegGust( wp.xz * 0.3 );
    wp.xz += WIND * ( g * 0.35 + 0.05 ) * sway * sway;
    vec3 N = normalize( mat3( modelMatrix ) * mat3( instanceMatrix ) * normal );
    vec3 tone = vec3( 1.0 );
    #ifdef USE_INSTANCING_COLOR
      tone = instanceColor;
    #endif
    vec3 albedo = uBody * tone * mix( 0.5, 1.0, smoothstep( -0.2, 0.6, position.y ) );
    vec3 c = vegLight( albedo, N, 1.0, vec3( 0.0 ), 0.2 );
    vec3 V = normalize( cameraPosition - wp.xyz );
    float rim = pow( 1.0 - abs( dot( N, V ) ), 3.0 ) * max( dot( N, uKeyDir ) + 0.3, 0.0 );
    c += uKeyColor * uKeyI * rim * 0.03;
    vCol = c;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const TREE_FRAG = /* glsl */ `
  #include <common>
  #include <fog_pars_fragment>
  varying vec3 vCol;
  void main() {
    gl_FragColor = vec4( vCol, 1.0 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

export const vegetationShaders = {
  grass:{vertexShader:GRASS_VERT,fragmentShader:GRASS_FRAG},
  fern:{vertexShader:PLANT_VERT,fragmentShader:PLANT_FRAG},
  flower:{vertexShader:PLANT_VERT,fragmentShader:PLANT_FRAG,defines:{FLOWER:''}},
  ivy:{vertexShader:PLANT_VERT,fragmentShader:PLANT_FRAG,defines:{IVY:''}},
  crown:{vertexShader:LEAF_VERT,fragmentShader:LEAF_FRAG},
  conifer:{vertexShader:TREE_VERT,fragmentShader:TREE_FRAG},
};

// ───────────────────────────── geometry ─────────────────────────────

/**
 * A tuft: five thin blades springing from a small patch round one root, each a sliver (one triangle; the vertex
 * shader still curves it with the lean and the wind), 5 triangles in all. Per vertex: x across the blade (-0.5..0.5), y along it (0..1), and aBlade (the blade's
 * heading in the fan, its share of the tuft height, how far from the root it springs, its share of the outward lean).
 */
function tuftGeometry(): THREE.InstancedBufferGeometry {
  const blades: [number, number, number, number, number][] = [
    [0.0, 1.0, 0.01, 0.9, 1],
    [2.5, 0.84, 0.04, 1.15, 1],
    [4.3, 0.72, 0.055, 1.35, 1],
    [1.25, 0.92, 0.035, 1.1, 1],
    [5.4, 0.66, 0.06, 1.5, 1],
  ];
  const pos: number[] = [];
  const bl: number[] = [];
  const idx: number[] = [];
  for (const [ang, hs, off, lean, segs] of blades) {
    const v0 = pos.length / 3;
    const ys = segs === 2 ? [0, 0.55] : [0];
    for (const y of ys) {
      pos.push(-0.5, y, 0, 0.5, y, 0);
      for (let k = 0; k < 2; k++) bl.push(ang, hs, off, lean);
    }
    pos.push(0, 1, 0);
    bl.push(ang, hs, off, lean);
    if (segs === 2) idx.push(v0, v0 + 1, v0 + 3, v0, v0 + 3, v0 + 2, v0 + 2, v0 + 3, v0 + 4);
    else idx.push(v0, v0 + 1, v0 + 2);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aBlade', new THREE.Float32BufferAttribute(bl, 4));
  g.setIndex(idx);
  return g;
}

/** a fern: seven arching fronds, each a strip of four segments with uv (along, across) for the leaflet cut-out */
function fernGeometry(): THREE.InstancedBufferGeometry {
  const F = 7;
  const S = 4;
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const bend: number[] = [];
  const idx: number[] = [];
  for (let f = 0; f < F; f++) {
    const a = (f / F) * Math.PI * 2 + (f % 2) * 0.35;
    const len = 0.8 + ((f * 37) % 7) / 7 * 0.3;
    const up = 0.75 + ((f * 13) % 5) / 5 * 0.4;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const base = pos.length / 3;
    for (let s = 0; s <= S; s++) {
      const u = s / S;
      const r = u * len * 0.8;
      const y = len * (up * u - (up * 0.85) * u * u);
      const half = 0.17 * len * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)) + 0.02;
      for (const side of [-1, 1]) {
        // across the frond: horizontal, with a slight V so the frond is a shallow trough
        pos.push(dx * r - dz * side * half, y + half * 0.25, dz * r + dx * side * half);
        nor.push(-dx * 0.3, 1, -dz * 0.3);
        uv.push(u, side < 0 ? 0 : 1);
        bend.push(u);
      }
      if (s < S) {
        const v = base + s * 2;
        idx.push(v, v + 1, v + 3, v, v + 3, v + 2);
      }
    }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aBend', new THREE.Float32BufferAttribute(bend, 1));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(new Float32Array(bend.length), 1));
  g.setIndex(idx);
  return g;
}

/** a flower spike: a crossed stem of height 1 and four crossed blossom cards climbing its top half */
function flowerGeometry(): THREE.InstancedBufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const bend: number[] = [];
  const part: number[] = [];
  const idx: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[], n: number[], p: number, bd: number[]): void => {
    const v = pos.length / 3;
    pos.push(...a, ...b, ...c, ...d);
    for (let k = 0; k < 4; k++) nor.push(...n);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    bend.push(...bd);
    part.push(p, p, p, p);
    idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
  };
  const W = 0.012;
  for (const r of [0, Math.PI / 2]) {
    const cx = Math.cos(r);
    const cz = Math.sin(r);
    quad([-cx * W, 0, -cz * W], [cx * W, 0, cz * W], [cx * W * 0.5, 1, cz * W * 0.5], [-cx * W * 0.5, 1, -cz * W * 0.5], [cz, 0.4, -cx], 0, [0, 0, 1, 1]);
  }
  const heads: [number, number][] = [[0.62, 0.07], [0.74, 0.064], [0.86, 0.056], [0.97, 0.045]];
  heads.forEach(([y, s], k) => {
    const r0 = k * 0.9;
    for (const r of [r0, r0 + Math.PI / 2]) {
      const cx = Math.cos(r) * s;
      const cz = Math.sin(r) * s;
      // tipped toward the sky a little so the heads read from the high camera
      quad([-cx, y - s * 0.6, -cz], [cx, y - s * 0.6, cz], [cx, y + s * 1.2, cz], [-cx, y + s * 1.2, -cz], [0, 1, 0], 1, [y, y, y, y]);
    }
    // a flat floret facing up
    quad([-s, y + 0.01, -s], [s, y + 0.01, -s], [s, y + 0.01, s], [-s, y + 0.01, s], [0, 1, 0], 1, [y, y, y, y]);
  });
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aBend', new THREE.Float32BufferAttribute(bend, 1));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  g.setIndex(idx);
  return g;
}

/**
 * A posy: five small blossoms on short stems, splayed round one root. Each head is a flat floret facing up and one
 * upright card; the stems are single slivers. aPart: 0.25 stems (scaled with the posy's size), 1 heads.
 */
function posyGeometry(): THREE.InstancedBufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const bend: number[] = [];
  const part: number[] = [];
  const idx: number[] = [];
  const heads: [number, number, number, number][] = [
    [0, 0, 1, 0.055],
    [0.12, 0.05, 0.78, 0.05],
    [-0.08, 0.12, 0.9, 0.048],
    [-0.11, -0.07, 0.7, 0.045],
    [0.06, -0.12, 0.84, 0.05],
  ];
  heads.forEach(([hx, hz, hy, s], k) => {
    // stem: a sliver from the root to the head
    let v = pos.length / 3;
    pos.push(-0.008, 0, 0, 0.008, 0, 0, hx, hy, hz);
    for (let q = 0; q < 3; q++) nor.push(0, 0.5, 1);
    uv.push(0, 0, 1, 0, 0.5, 1);
    bend.push(0, 0, hy);
    part.push(0.25, 0.25, 0.25);
    idx.push(v, v + 1, v + 2);
    // flat floret facing up
    v = pos.length / 3;
    pos.push(hx - s, hy, hz - s, hx + s, hy, hz - s, hx + s, hy, hz + s, hx - s, hy, hz + s);
    for (let q = 0; q < 4; q++) nor.push(0, 1, 0);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    bend.push(hy, hy, hy, hy);
    part.push(1, 1, 1, 1);
    idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
    // upright card so the head still reads from low cameras
    const r = k * 1.3;
    const cx = Math.cos(r) * s;
    const cz = Math.sin(r) * s;
    v = pos.length / 3;
    pos.push(hx - cx, hy - s * 0.7, hz - cz, hx + cx, hy - s * 0.7, hz + cz, hx + cx, hy + s * 1.1, hz + cz, hx - cx, hy + s * 1.1, hz - cz);
    for (let q = 0; q < 4; q++) nor.push(0, 1, 0);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    bend.push(hy, hy, hy, hy);
    part.push(1, 1, 1, 1);
    idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
  });
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aBend', new THREE.Float32BufferAttribute(bend, 1));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  g.setIndex(idx);
  return g;
}

/** a unit card centred on the origin (x, y in -0.5..0.5) with its normal on +z */
function cardGeometry(): THREE.InstancedBufferGeometry {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setAttribute('aBend', new THREE.Float32BufferAttribute([0.3, 0.3, 1, 1], 1));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute([0, 0, 0, 0], 1));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

/** a conifer: a lumpy flame-shaped crown on a trunk that runs far down out of sight; unit height, unit width */
function conifer(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const N = 12;
  for (let k = 0; k <= N; k++) {
    const y = k / N;
    // widest a quarter of the way up, a long taper to the spire, tiers of boughs as a ripple
    const prof = Math.pow(Math.sin(Math.min(1, y * 1.9 + 0.12) * Math.PI * 0.5), 0.7) * Math.pow(1 - y, 0.85);
    const r = Math.max(0.004, 0.5 * prof * (0.86 + 0.14 * Math.cos(y * 31)));
    pts.push(new THREE.Vector2(r, y));
  }
  const crown = new THREE.LatheGeometry(pts, 7);
  // break the lathe's regularity: push vertices in and out by a hash of their position (seam-safe)
  const p = crown.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const k = 1 + 0.22 * Math.sin(a * 3 + y * 17) * Math.sin(y * 9.0 + a * 2);
    p.setXYZ(i, x * k, y, z * k);
  }
  crown.computeVertexNormals();
  const trunk = new THREE.CylinderGeometry(0.035, 0.06, 2.6, 5, 1, true).translate(0, -1.3 + 0.08, 0);
  const g = mergeTwo(crown, trunk);
  crown.dispose();
  trunk.dispose();
  return g;
}

function mergeTwo(a: THREE.BufferGeometry, b: THREE.BufferGeometry): THREE.BufferGeometry {
  const A = a.index ? a.toNonIndexed() : a;
  const Bn = b.index ? b.toNonIndexed() : b;
  const pa = A.getAttribute('position').array as Float32Array;
  const pb = Bn.getAttribute('position').array as Float32Array;
  const na = A.getAttribute('normal').array as Float32Array;
  const nb = Bn.getAttribute('normal').array as Float32Array;
  const pos = new Float32Array(pa.length + pb.length);
  pos.set(pa);
  pos.set(pb, pa.length);
  const nor = new Float32Array(na.length + nb.length);
  nor.set(na);
  nor.set(nb, na.length);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (A !== a) A.dispose();
  if (Bn !== b) Bn.dispose();
  return g;
}

/** leaf atlas: left half a spray of small crown leaves, right half a cluster of ivy leaves (grey shading, alpha cut) */
function leafAtlas(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const S = 128;
  const cv = document.createElement('canvas');
  cv.width = S * 2;
  cv.height = S;
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  let seed = 7;
  const rnd = (): number => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const leaf = (x: number, y: number, len: number, wid: number, ang: number, shade: number): void => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const g = Math.round(150 + shade * 105);
    ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.5, wid, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,60,60,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(len * 0.1, 0);
    ctx.lineTo(len * 0.9, 0);
    ctx.stroke();
    ctx.restore();
  };
  // crown spray: twigs radiating from the centre, leaves along them
  ctx.strokeStyle = 'rgb(90,86,80)';
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + rnd() * 0.5;
    const L = S * (0.28 + rnd() * 0.16);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(S / 2, S / 2);
    ctx.lineTo(S / 2 + Math.cos(a) * L, S / 2 + Math.sin(a) * L);
    ctx.stroke();
    for (let j = 1; j <= 3; j++) {
      const t = j / 3.2;
      const x = S / 2 + Math.cos(a) * L * t;
      const y = S / 2 + Math.sin(a) * L * t;
      for (const sd of [-1, 1]) leaf(x, y, S * (0.15 + rnd() * 0.06), S * 0.055, a + sd * (0.7 + rnd() * 0.3), rnd());
    }
    leaf(S / 2 + Math.cos(a) * L, S / 2 + Math.sin(a) * L, S * 0.16, S * 0.06, a, 0.6 + rnd() * 0.4);
  }
  // ivy: five three-lobed leaves on a short runner
  const ivyLeaf = (x: number, y: number, r: number, ang: number, shade: number): void => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const g = Math.round(140 + shade * 110);
    ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
    ctx.beginPath();
    for (let k = 0; k <= 60; k++) {
      const a = (k / 60) * Math.PI * 2;
      const lobes = 0.62 + 0.38 * Math.pow(Math.abs(Math.cos(a * 1.5)), 0.8);
      const rr = r * lobes * (a > Math.PI * 0.85 && a < Math.PI * 1.15 ? 0.55 : 1);
      const px = Math.cos(a - Math.PI / 2) * rr;
      const py = Math.sin(a - Math.PI / 2) * rr;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,70,70,0.5)';
    ctx.lineWidth = 1;
    for (const a of [-0.9, 0, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.3);
      ctx.lineTo(Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8);
      ctx.stroke();
    }
    ctx.restore();
  };
  const spots: [number, number, number][] = [[0.5, 0.5, 0.3], [0.27, 0.32, 0.22], [0.74, 0.3, 0.21], [0.3, 0.74, 0.2], [0.72, 0.72, 0.23]];
  for (const [x, y, r] of spots) ivyLeaf(S + x * S, y * S, r * S, (rnd() - 0.5) * 1.2, rnd());
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 2;
  return tex;
}

// ───────────────────────────── instancing ─────────────────────────────

interface Chunk { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; n: number; box: THREE.Box3; tris: number }

/** split an instance list into chunks; each chunk gets its rows (order kept, or sorted by a field) */
function chunked(inst: Inst, size: number, sortField?: string): Map<number, number[]> {
  const out = new Map<number, number[]>();
  const xi = inst.fields.indexOf('x');
  const zi = inst.fields.indexOf('z');
  for (let i = 0; i < inst.n; i++) {
    const k = chunkKey(inst.data[i * inst.stride + xi], inst.data[i * inst.stride + zi], size);
    const list = out.get(k);
    if (list) list.push(i);
    else out.set(k, [i]);
  }
  if (sortField) {
    const si = inst.fields.indexOf(sortField);
    for (const list of out.values()) list.sort((a, b) => inst.data[a * inst.stride + si] - inst.data[b * inst.stride + si]);
  }
  return out;
}

function instanceData(inst: Inst, rows: number[], fields: readonly string[]): Float32Array {
  const w = fields.length;
  const out = new Float32Array(rows.length * w);
  const at = fields.map((f) => inst.fields.indexOf(f));
  for (let k = 0; k < rows.length; k++) {
    const o = rows[k] * inst.stride;
    for (let j = 0; j < w; j++) out[k * w + j] = at[j] >= 0 ? inst.data[o + at[j]] : 0;
  }
  return out;
}

/** Pack chosen fields of the given rows into an instanced attribute. */
function attr(inst: Inst, rows: number[], fields: readonly string[]): THREE.InstancedBufferAttribute {
  return new THREE.InstancedBufferAttribute(instanceData(inst, rows, fields), fields.length);
}

const plantLayout = {
  aRoot: ['x', 'y', 'z'],
  aXf: ['size', 'height', 'yaw', 'seed'],
  aCol: ['r', 'g', 'b', 'glow'],
  aEnv: ['wr', 'wg', 'wb', 'lit'],
  aTilt: ['tilt'],
};
const plantFields = Object.values(plantLayout).flat();

export class VegetationView {
  readonly root = new THREE.Group();
  readonly windAttention = { value: new THREE.Vector3(0, 0, 1) };
  stats: VegetationStats = { blades: 0, plants: 0, drawCalls: 0, triangles: 0 };
  /** the plan's own numbers (tests and the dev overlay read them) */
  planStats: VegPlanStats | null = null;
  private readonly grassChunks: Chunk[] = [];
  private readonly disposables: { dispose(): void }[] = [];

  constructor(layout: DungeonLayout, q: QualityProfile, time: THREE.IUniform, keyDir: THREE.Vector3) {
    this.root.name = 'vegetation';
    const t = layout.theme;
    const look = lightLook(t);
    const kd = keyDir.clone().normalize();
    const tier = vegTier(q);
    const plan = planVegetation(layout, tier, {
      keyDir: { x: kd.x, y: kd.y, z: kd.z },
      lampColor: look.lampColor,
      lampScale: look.lampScale,
      fillScale: look.fillScale,
    });
    this.planStats = plan.stats;
    // the low tier keeps its draw calls few: big grass chunks (its blades are few anyway) and one mesh per plant kind
    const grassChunk = tier === 'low' ? 64 : CHUNK;
    const plantChunk = tier === 'low' ? 4096 : PLANT_CHUNK;

    const shared: Record<string, THREE.IUniform> = {
      uTime: time,
      uWindAttention: this.windAttention,
      uHemiSky: { value: col(look.hemiSky) },
      uHemiGround: { value: col(look.hemiGround) },
      uHemiI: { value: look.hemiIntensity },
      uKeyColor: { value: col(look.keyColor) },
      uKeyI: { value: look.keyIntensity },
      uKeyDir: { value: kd },
      // the stone also takes the environment light; foliage gets the same lift as extra fill
      uAmbient: { value: 1.5 },
    };
    const atmo = atmosphereUniforms();
    const mat = (
      vert: string,
      frag: string,
      own: Record<string, THREE.IUniform>,
      defines: Record<string, string> = {},
      side: THREE.Side = THREE.DoubleSide,
    ): THREE.ShaderMaterial => {
      const m = new THREE.ShaderMaterial({
        uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...atmo, ...shared, ...own },
        vertexShader: vert,
        fragmentShader: frag,
        defines,
        fog: true,
        side,
      });
      this.disposables.push(m);
      return m;
    };
    const leafTex = leafAtlas();
    if (leafTex) this.disposables.push(leafTex);

    // ── grass ──
    const blade = tuftGeometry();
    this.disposables.push(blade);
    const grassMat = mat(GRASS_VERT, GRASS_FRAG, {
      uLush: { value: col(0x6a9a78) },
      uDry: { value: col(0xa2ac8c) },
      uRoot: { value: col(0x34573c) },
      uSheen: { value: col(0xd6e6f0) },
    });
    const G = plan.grass;
    for (const rows of chunked(G, grassChunk, 'rank').values()) {
      const geo = new THREE.InstancedBufferGeometry();
      geo.index = blade.index;
      geo.setAttribute('position', blade.getAttribute('position'));
      geo.setAttribute('aBlade', blade.getAttribute('aBlade'));
      geo.setAttribute('aRoot', attr(G, rows, ['x', 'y', 'z']));
      geo.setAttribute('aShape', attr(G, rows, ['h', 'w', 'yaw', 'lean']));
      geo.setAttribute('aTint', attr(G, rows, ['dry', 'lit', 'seed', 'rank']));
      geo.setAttribute('aWarm', attr(G, rows, ['wr', 'wg', 'wb']));
      geo.instanceCount = rows.length;
      const box = this.boundsOf(G, rows, 0.8);
      geo.boundingBox = box.clone();
      geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const mesh = new THREE.Mesh(geo, grassMat);
      mesh.name = 'grass';
      mesh.matrixAutoUpdate = false;
      this.root.add(mesh);
      this.disposables.push(geo);
      this.grassChunks.push({ mesh, geo, n: rows.length, box, tris: 5 });
    }

    // ── ferns, flowers, ivy ──
    const plantMesh = (
      inst: Inst,
      base: THREE.InstancedBufferGeometry,
      m: THREE.ShaderMaterial,
      name: string,
      size = plantChunk,
    ): void => {
      this.disposables.push(base);
      if (inst.n === 0) return;
      for (const rows of chunked(inst, size).values()) {
        const geo = new THREE.InstancedBufferGeometry();
        geo.index = base.index;
        for (const k of ['position', 'normal', 'uv', 'aBend', 'aPart']) geo.setAttribute(k, base.getAttribute(k));
        // Five mesh attributes plus one instance stream fit the WebGPU eight-buffer limit.
        const data = new THREE.InstancedInterleavedBuffer(instanceData(inst, rows, plantFields), plantFields.length);
        let offset = 0;
        for (const [name, fields] of Object.entries(plantLayout)) {
          geo.setAttribute(name, new THREE.InterleavedBufferAttribute(data, fields.length, offset));
          offset += fields.length;
        }
        geo.instanceCount = rows.length;
        const box = this.boundsOf(inst, rows, name === 'ivy' ? 1 : 1.4);
        geo.boundingBox = box.clone();
        geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
        const mesh = new THREE.Mesh(geo, m);
        mesh.name = name;
        mesh.matrixAutoUpdate = false;
        this.root.add(mesh);
        this.disposables.push(geo);
      }
    };
    const leafU = { uLeaf: { value: leafTex } };
    plantMesh(plan.ferns, fernGeometry(), mat(PLANT_VERT, PLANT_FRAG, { uStem: { value: col(0x3c5a48) } }), 'ferns');
    const flowerMat = mat(PLANT_VERT, PLANT_FRAG, { uStem: { value: col(0x4a6e58) } }, { FLOWER: '' });
    plantMesh(plan.flowers, flowerGeometry(), flowerMat, 'flowers');
    // few and cheap: one draw for all of them
    plantMesh(plan.posies, posyGeometry(), flowerMat, 'posies', 4096);
    if (leafTex)
      plantMesh(
        plan.ivy,
        cardGeometry(),
        mat(PLANT_VERT, PLANT_FRAG, { uStem: { value: col(0x3c5a48) }, ...leafU }, { IVY: '' }),
        'ivy',
      );

    // ── tree crowns ──
    const LV = plan.leaves;
    if (LV.n > 0 && leafTex) {
      const card = cardGeometry();
      this.disposables.push(card);
      const rows = Array.from({ length: LV.n }, (_, i) => i);
      const geo = new THREE.InstancedBufferGeometry();
      geo.index = card.index;
      geo.setAttribute('position', card.getAttribute('position'));
      geo.setAttribute('uv', card.getAttribute('uv'));
      geo.setAttribute('aRoot', attr(LV, rows, ['x', 'y', 'z']));
      geo.setAttribute('aCard', attr(LV, rows, ['size', 'rot', 'seed', 'bloom']));
      geo.setAttribute('aNrm', attr(LV, rows, ['nx', 'ny', 'nz', 'lit']));
      geo.setAttribute('aWarm', attr(LV, rows, ['wr', 'wg', 'wb', 'sway']));
      geo.setAttribute('aDepth', attr(LV, rows, ['depth']));
      geo.instanceCount = LV.n;
      const box = this.boundsOf(LV, rows, 1.5);
      geo.boundingBox = box.clone();
      geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const m = mat(LEAF_VERT, LEAF_FRAG, {
        uLeaf: { value: leafTex },
        uLeafA: { value: col(0x4b7a68) },
        uLeafB: { value: col(0x86b09a) },
        uBloom: { value: col(0xdff6f0) },
        uTrans: { value: col(0xb8e0a8) },
      });
      const mesh = new THREE.Mesh(geo, m);
      mesh.name = 'crowns';
      mesh.matrixAutoUpdate = false;
      this.root.add(mesh);
      this.disposables.push(geo);
    }

    // ── conifer silhouettes beyond the walls ──
    const SV = plan.silhouettes;
    if (SV.n > 0) {
      const geo = conifer();
      this.disposables.push(geo);
      const m = mat(TREE_VERT, TREE_FRAG, { uBody: { value: col(0x22363a) } }, {}, THREE.FrontSide);
      const mesh = new THREE.InstancedMesh(geo, m, SV.n);
      const M = new THREE.Matrix4();
      const Q = new THREE.Quaternion();
      const P = new THREE.Vector3();
      const S = new THREE.Vector3();
      const C = new THREE.Color();
      const up = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i < SV.n; i++) {
        const o = i * SV.stride;
        const f = (name: string): number => SV.data[o + TREE_FIELDS.indexOf(name as (typeof TREE_FIELDS)[number])];
        M.compose(
          P.set(f('x'), f('y'), f('z')),
          Q.setFromAxisAngle(up, f('yaw')),
          S.set(f('width'), f('height'), f('width')),
        );
        mesh.setMatrixAt(i, M);
        const tone = 0.75 + f('tone') * 0.5;
        mesh.setColorAt(i, C.setRGB(tone, tone * (0.95 + f('seed') * 0.1), tone));
      }
      mesh.computeBoundingSphere();
      this.disposables.push(mesh);
      mesh.name = 'conifers';
      mesh.matrixAutoUpdate = false;
      this.root.add(mesh);
    }

    let tris = 0;
    let calls = 0;
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      calls++;
      const g = m.geometry as THREE.InstancedBufferGeometry;
      const per = (g.index ? g.index.count : g.getAttribute('position').count) / 3;
      tris +=
        per * ((o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh).count : (g.instanceCount ?? 1));
    });
    this.stats = {
      blades: plan.stats.blades,
      plants: plan.stats.flowers + plan.stats.ferns + plan.stats.ivy + plan.stats.leaves,
      drawCalls: calls,
      triangles: tris,
    };
  }

  private boundsOf(inst: Inst, rows: number[], pad: number): THREE.Box3 {
    const b = new THREE.Box3();
    const xi = inst.fields.indexOf('x');
    const yi = inst.fields.indexOf('y');
    const zi = inst.fields.indexOf('z');
    for (const i of rows)
      b.expandByPoint(
        _v.set(inst.data[i * inst.stride + xi], inst.data[i * inst.stride + yi], inst.data[i * inst.stride + zi]),
      );
    b.min.addScalar(-pad);
    b.max.addScalar(pad);
    return b;
  }

  /** distance thinning: each grass chunk draws the prefix of its rank-sorted blades the nearest point needs */
  update(_realDt: number, _focus: { x: number; z: number }, camera: THREE.Vector3): void {
    for (const c of this.grassChunks) {
      const d = c.box.distanceToPoint(camera);
      const keep = grassKeep(d);
      const n = Math.min(c.n, Math.ceil(c.n * keep) + 8);
      c.geo.instanceCount = n;
      c.mesh.visible = d < 120;
    }
  }

  dispose(): void {
    this.root.removeFromParent();
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
    this.grassChunks.length = 0;
  }
}
