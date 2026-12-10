import * as THREE from 'three';
import type { DungeonLayout, LightDef } from '../core/types';
import { STAIR_MIN_FLIGHT, STAIR_RISER, type GroundFn } from './ground';
import type { QualityProfile } from './quality';
import { withAtmosphere } from './atmosphere';
import { lightLook } from './lightrig';
import { addPointedArch, citadelStone } from './props';
import { PartSet } from './parts';
import { roomAround, roomCells } from './rooms';
import { Disposer, clamp01, hash2, mixHex, scaleHex, valueNoise } from './util';

/**
 * Architecture of an open-air, multi-level instance (ThemeDef.style 'citadel'): stepped floors and grand stairs from
 * DungeonLayout.elevation, tall ashlar walls with a plinth course, string course, cornice, pilasters inside and
 * buttresses outside, crenellations over open courts, ledges drawn as a retaining wall with a balustrade on top, and
 * deep retaining faces wherever a floor ends at the void so the underside of a terrace is never visible.
 *
 * Static lamp light (LayoutDef.lights) is baked into a per-vertex light attribute, occluded by walls, so every lamp in
 * the instance pools warm light on the stone at no per-frame cost; the dynamic torch pool only adds the nearest few.
 * Geometry is merged per 48-cell chunk (frustum culling still works) and the repeated trim is instanced.
 */

const CHUNK = 48;
/** stair riser height the treads are cut to (shared with the ground decals, which ride the tread tops) */
const RISER = STAIR_RISER;
/** two floor cells further apart than this are on different levels */
const LEVEL_GAP = 0.75;
/** metres the walls step in when they follow a stair or a level change (tops stay in tidy courses) */
const TOP_STEP = 2;
/** fewest ramp cells in a row along their axis that are drawn as a flight of stairs */
const MIN_FLIGHT = STAIR_MIN_FLIGHT;
const KEY_FLAT = new THREE.Vector3(0.42, 0, 0.3).normalize();
const UP = new THREE.Vector3(0, 1, 0);
const MOSS = 0x5d7a60;
/** cool sky fill baked into faces in moon shadow, and its strength (kept low: the night is navy, lamps are the warmth) */
const MOON_FILL = 0x7286c4;
const MOON_FILL_K = 0.3;
const VERDIGRIS = 0x5f9a8a;

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d') as CanvasRenderingContext2D, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

/** dressed ashlar: 8 courses of tall blocks over 4 m, chamfered edges, weathering streaks and lichen spots */
function drawAshlar(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#969aa0';
  ctx.fillRect(0, 0, s, s);
  const courses = 6;
  const ch = s / courses;
  for (let r = 0; r < courses; r++) {
    let x = -hash2(r, 3) * ch * 2;
    let k = 0;
    while (x < s) {
      const w = ch * (1.5 + hash2(r * 7 + k, 11) * 1.4);
      const g = 192 + Math.floor(hash2(r * 13 + k, 5) * 44);
      const warm = Math.floor(hash2(k, r + 40) * 4);
      for (const px of [x, x - s]) {
        const y0 = r * ch;
        const grd = ctx.createLinearGradient(0, y0, 0, y0 + ch);
        grd.addColorStop(0, 'rgb(' + (g + 4 + warm) + ',' + (g + 6) + ',' + (g + 8) + ')');
        grd.addColorStop(1, 'rgb(' + (g - 16 + warm) + ',' + (g - 15) + ',' + (g - 13) + ')');
        ctx.fillStyle = grd;
        ctx.fillRect(px + 2, y0 + 2, w - 4, ch - 4);
        // chamfer: lit top edge, shaded lower edge
        ctx.fillStyle = 'rgba(255,255,250,0.14)';
        ctx.fillRect(px + 2, y0 + 2, w - 4, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(px + 2, y0 + ch - 5, w - 4, 3);
        ctx.fillRect(px + w - 4, y0 + 2, 2, ch - 4);
      }
      x += w;
      k++;
    }
  }
  for (let k = 0; k < 3200; k++) {
    const v = Math.floor(hash2(k, 15) * 90);
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.16)';
    ctx.fillRect(hash2(k, 16) * s, hash2(k, 17) * s, 2, 2);
  }
  // lichen blotches (pale, slightly green) and rain streaks
  for (let k = 0; k < 40; k++) {
    const x = hash2(k, 50) * s;
    const y = hash2(k, 51) * s;
    const r = 4 + hash2(k, 52) * 14;
    ctx.fillStyle = 'rgba(150,170,130,' + (0.08 + hash2(k, 53) * 0.12).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let k = 0; k < 10; k++) {
    const x = hash2(k, 30) * s;
    const grd = ctx.createLinearGradient(0, 0, 0, s);
    grd.addColorStop(0, 'rgba(20,24,22,0.0)');
    grd.addColorStop(1, 'rgba(20,24,22,0.22)');
    ctx.fillStyle = grd;
    ctx.fillRect(x, hash2(k, 31) * s * 0.5, 3 + hash2(k, 32) * 8, s);
  }
}

/** fine stone grain without joints, for trim boxes that are stretched per instance */
function drawGrain(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#d8d6d0';
  ctx.fillRect(0, 0, s, s);
  for (let k = 0; k < 900; k++) {
    const v = 150 + Math.floor(hash2(k, 71) * 100);
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + (v - 4) + ',0.35)';
    ctx.fillRect(hash2(k, 72) * s, hash2(k, 73) * s, 2, 2);
  }
}

/** pale square pavers over 4 m: rows of slabs, mossy joints, wear and a few cracks */
function drawPavers(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#56604f';
  ctx.fillRect(0, 0, s, s);
  const rows = 4;
  const rh = s / rows;
  for (let r = 0; r < rows; r++) {
    let x = -hash2(r, 1) * rh * 0.5;
    let k = 0;
    while (x < s) {
      const w = rh * (0.75 + hash2(r * 17 + k, 2) * 0.7);
      const g = 186 + Math.floor(hash2(r * 31 + k, 3) * 48);
      for (const ox of [0, -s]) {
        const px = x + ox;
        const grd = ctx.createRadialGradient(px + w / 2, r * rh + rh / 2, 4, px + w / 2, r * rh + rh / 2, w * 0.8);
        grd.addColorStop(0, 'rgb(' + (g + 3) + ',' + (g + 5) + ',' + (g + 7) + ')');
        grd.addColorStop(1, 'rgb(' + (g - 21) + ',' + (g - 19) + ',' + (g - 17) + ')');
        ctx.fillStyle = grd;
        ctx.fillRect(px + 4, r * rh + 4, w - 8, rh - 8);
      }
      x += w;
      k++;
    }
  }
  for (let k = 0; k < 3000; k++) {
    const v = Math.floor(hash2(k, 5) * 80);
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.14)';
    ctx.fillRect(hash2(k, 6) * s, hash2(k, 7) * s, 2, 2);
  }
  ctx.strokeStyle = 'rgba(40,44,40,0.45)';
  ctx.lineWidth = 1.5;
  for (let k = 0; k < 7; k++) {
    let x = hash2(k, 11) * s;
    let y = hash2(k, 12) * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 5; j++) {
      x += (hash2(k, j + 20) - 0.5) * 50;
      y += (hash2(k, j + 40) - 0.5) * 50;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/** speckle and hairline cracks shared by the floor textures */
function weather(ctx: CanvasRenderingContext2D, s: number, seed: number, speck: number, cracks: number, alpha = 0.14): void {
  for (let k = 0; k < speck; k++) {
    const v = Math.floor(hash2(k, seed) * 80);
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 4) + ',' + alpha + ')';
    ctx.fillRect(hash2(k, seed + 1) * s, hash2(k, seed + 2) * s, 2, 2);
  }
  ctx.strokeStyle = 'rgba(36,40,44,0.45)';
  ctx.lineWidth = 1.4;
  for (let k = 0; k < cracks; k++) {
    let x = hash2(k, seed + 3) * s;
    let y = hash2(k, seed + 4) * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      x += (hash2(k, j + seed + 5) - 0.5) * 46;
      y += (hash2(k, j + seed + 9) - 0.5) * 46;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/** courtyard setts (bailey): rows of small squared cobbles, 25 cm, cool grey with dark joints */
function drawCobble(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#4b4f54';
  ctx.fillRect(0, 0, s, s);
  const rows = 16;
  const rh = s / rows;
  for (let r = 0; r < rows; r++) {
    let x = -hash2(r, 61) * rh;
    let k = 0;
    while (x < s) {
      const w = rh * (0.85 + hash2(r * 41 + k, 62) * 0.6);
      const g = 150 + Math.floor(hash2(r * 29 + k, 63) * 62);
      for (const ox of [0, -s]) {
        ctx.fillStyle = 'rgb(' + (g - 3) + ',' + g + ',' + (g + 5) + ')';
        ctx.fillRect(x + ox + 2.5, r * rh + 2.5, w - 5, rh - 5);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(x + ox + 2.5, r * rh + 2.5, w - 5, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.14)';
        ctx.fillRect(x + ox + 2.5, r * rh + rh - 5, w - 5, 2.5);
      }
      x += w;
      k++;
    }
  }
  weather(ctx, s, 160, 2200, 3);
}

/** cloister garth: pale flags set in low moss and grass, the joints wide and green, a few flags sunk under the turf */
function drawGarden(ctx: CanvasRenderingContext2D, s: number): void {
  // mid sage turf, the colour of the grass roots, so any gap in the sward reads as more grass
  ctx.fillStyle = '#8cb07e';
  ctx.fillRect(0, 0, s, s);
  // turf: short strokes in a few close greens, no strong spots
  for (let k = 0; k < 5200; k++) {
    const g = 150 + Math.floor(hash2(k, 81) * 50);
    ctx.fillStyle = 'rgba(' + Math.floor(g * 0.74) + ',' + g + ',' + Math.floor(g * 0.68) + ',0.5)';
    ctx.fillRect(hash2(k, 82) * s, hash2(k, 83) * s, 1.5, 2 + hash2(k, 84) * 4);
  }
  const rows = 4;
  const rh = s / rows;
  for (let r = 0; r < rows; r++) {
    let x = -hash2(r, 85) * rh * 0.6;
    let k = 0;
    while (x < s) {
      const w = rh * (0.75 + hash2(r * 19 + k, 86) * 0.6);
      // about one flag in five is lost under the turf
      if (hash2(r * 7 + k, 92) > 0.2) {
        const g = 168 + Math.floor(hash2(r * 23 + k, 87) * 40);
        for (const ox of [0, -s]) {
          ctx.fillStyle = 'rgb(' + (g - 4) + ',' + g + ',' + (g - 1) + ')';
          ctx.fillRect(x + ox + 8, r * rh + 8, w - 16, rh - 16);
          // turf creeping over one edge of the flag
          ctx.fillStyle = 'rgba(118,152,106,0.55)';
          ctx.fillRect(x + ox + 8, r * rh + rh - 8 - 6 - hash2(k, r + 93) * 10, w - 16, 6 + hash2(k, r + 93) * 10);
        }
      }
      x += w;
      k++;
    }
  }
  weather(ctx, s, 170, 1200, 2, 0.08);
}

/** scriptorium: inlaid floor, 2 m panels of pale stone with a slate lozenge framed in verdigris copper */
function drawInlaid(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#6c7178';
  ctx.fillRect(0, 0, s, s);
  const p = s / 2;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const x0 = i * p;
    const y0 = j * p;
    ctx.fillStyle = (i + j) % 2 ? '#c9c8c2' : '#d2d0c9';
    ctx.fillRect(x0 + 3, y0 + 3, p - 6, p - 6);
    const cx = x0 + p / 2;
    const cy = y0 + p / 2;
    const r = p * 0.3;
    const diamond = (rr: number): void => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - rr);
      ctx.lineTo(cx + rr, cy);
      ctx.lineTo(cx, cy + rr);
      ctx.lineTo(cx - rr, cy);
      ctx.closePath();
    };
    ctx.fillStyle = '#7aa49a';
    diamond(r + 5);
    ctx.fill();
    ctx.fillStyle = '#9aa0a8';
    diamond(r);
    ctx.fill();
    ctx.fillStyle = '#cfcdc5';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c8e82';
    ctx.lineWidth = 3;
    ctx.stroke();
    // corner quarter-rounds where four panels meet
    ctx.fillStyle = '#8c929a';
    for (const [qx, qy] of [[x0, y0], [x0 + p, y0], [x0, y0 + p], [x0 + p, y0 + p]]) {
      ctx.beginPath();
      ctx.arc(qx, qy, p * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  weather(ctx, s, 180, 1800, 2, 0.08);
}

/** rampart walk: rough, uneven slabs, chipped, with wide dark joints and more weathering */
function drawRough(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#3f4246';
  ctx.fillRect(0, 0, s, s);
  let y = 0;
  let r = 0;
  while (y < s) {
    const rh = s * (0.13 + hash2(r, 101) * 0.12);
    let x = -hash2(r, 102) * 60;
    let k = 0;
    while (x < s) {
      const w = rh * (0.8 + hash2(r * 13 + k, 103) * 1.2);
      const g = 128 + Math.floor(hash2(r * 17 + k, 104) * 70);
      const j1 = hash2(k, r + 105) * 8;
      const j2 = hash2(k, r + 106) * 8;
      for (const ox of [0, -s]) {
        ctx.fillStyle = 'rgb(' + g + ',' + (g + 1) + ',' + (g + 3) + ')';
        ctx.beginPath();
        ctx.moveTo(x + ox + 5 + j1, y + 5);
        ctx.lineTo(x + ox + w - 5, y + 5 + j2);
        ctx.lineTo(x + ox + w - 5 - j2, Math.min(s, y + rh) - 5);
        ctx.lineTo(x + ox + 5, Math.min(s, y + rh) - 5 - j1);
        ctx.closePath();
        ctx.fill();
      }
      x += w;
      k++;
    }
    y += rh;
    r++;
  }
  weather(ctx, s, 190, 4200, 10, 0.2);
}

/** nave: large polished pale slabs with faint veining */
function drawPolished(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#7c8088';
  ctx.fillRect(0, 0, s, s);
  const p = s / 2;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const g = 200 + Math.floor(hash2(i, j + 120) * 22);
    ctx.fillStyle = 'rgb(' + g + ',' + (g + 1) + ',' + (g + 4) + ')';
    ctx.fillRect(i * p + 2, j * p + 2, p - 4, p - 4);
  }
  ctx.lineWidth = 1.2;
  for (let k = 0; k < 18; k++) {
    ctx.strokeStyle = 'rgba(120,126,138,' + (0.12 + hash2(k, 121) * 0.18).toFixed(3) + ')';
    ctx.beginPath();
    let x = hash2(k, 122) * s;
    let y = hash2(k, 123) * s;
    ctx.moveTo(x, y);
    for (let j = 0; j < 6; j++) {
      x += 30 + hash2(k, j + 124) * 40;
      y += (hash2(k, j + 130) - 0.5) * 50;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/** the nave's processional runner: dark slate slabs inlaid with copper lozenges, leading to the apse */
function drawRunner(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#4a5059';
  ctx.fillRect(0, 0, s, s);
  const p = s / 2;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const x0 = i * p;
    const y0 = j * p;
    ctx.fillStyle = '#6f7782';
    ctx.fillRect(x0 + 2, y0 + 2, p - 4, p - 4);
    const cx = x0 + p / 2;
    const cy = y0 + p / 2;
    ctx.strokeStyle = '#7fb3a4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - p * 0.32);
    ctx.lineTo(cx + p * 0.32, cy);
    ctx.lineTo(cx, cy + p * 0.32);
    ctx.lineTo(cx - p * 0.32, cy);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#b8c6d6';
    ctx.beginPath();
    ctx.arc(cx, cy, p * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
  weather(ctx, s, 200, 900, 0, 0.08);
}

/** floor gloss per paving style: face / joint roughness and the strength of the world-space wet patches (× theme wetness) */
interface FloorGloss { face: number; joint: number; wet: number }

/**
 * Roughness map read back from a floor's own colour drawing, so gloss always lines up with the paving: dark joints,
 * cracks and turf are rough, the slab faces smoother (brighter, flatter slabs smoothest). Data texture: linear, the
 * value goes in every channel and the material's roughness stays 1.
 */
function roughnessMap(color: HTMLCanvasElement, gl: FloorGloss, anisotropy: number): THREE.CanvasTexture {
  const s = color.width;
  const src = (color.getContext('2d') as CanvasRenderingContext2D).getImageData(0, 0, s, s).data;
  const n = s * s;
  const lum = new Float32Array(n);
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) {
    const v = (0.3 * src[i * 4] + 0.59 * src[i * 4 + 1] + 0.11 * src[i * 4 + 2]) / 255;
    lum[i] = v;
    hist[Math.min(255, Math.floor(v * 255))]++;
  }
  // the slab-face tone and the joint tone from the drawing's own histogram (70th and 8th percentiles)
  const pct = (p: number): number => {
    let acc = 0;
    for (let k = 0; k < 256; k++) {
      acc += hist[k];
      if (acc >= p * n) return k / 255;
    }
    return 1;
  };
  const face = pct(0.7);
  const span = Math.max(0.05, face - pct(0.08));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const img = ctx.createImageData(s, s);
  for (let i = 0; i < n; i++) {
    const joint = clamp01((face - lum[i]) / span);
    // slabs a little brighter than the median face tone are the worn, polished ones
    const worn = clamp01((lum[i] - face) / 0.12);
    const r = gl.face + (gl.joint - gl.face) * joint * Math.sqrt(joint) - worn * 0.08;
    const v = Math.round(clamp01(r) * 255);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Standard material plus a baked-light attribute added as received light (bake × albedo). With wet > 0, up-facing
 * surfaces also get large world-space wet patches (no tiling repeat): darker albedo and much lower roughness, so the
 * moon, the environment and the lamp spots leave glossy streaks across the paving.
 */
export function bakedMaterial(params: THREE.MeshStandardMaterialParameters, wet = 0): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial(params);
  const uWet = { value: wet };
  mat.onBeforeCompile = (shader) => {
    withAtmosphere(shader);
    shader.uniforms.uWet = uWet;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aBake;\nvarying vec3 vBake;\nvarying vec3 vWetP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake = aBake;\nvWetP = vec3((modelMatrix * vec4(transformed, 1.0)).xz, normal.y);');
    // A standard stone BRDF contributes no direct light behind its surface normal.
    // Reject those lights before the shadow filters and the specular BRDF run.
    const directLights = THREE.ShaderChunk.lights_fragment_begin
      .replace(/(get(?:Point|Spot|Directional)LightInfo\([^;]+;)/g,
        '$1\n directLight.visible = directLight.visible && dot(geometryNormal, directLight.direction) > 0.0;')
      .replaceAll('RE_Direct( directLight,', 'if (directLight.visible) RE_Direct( directLight,');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <lights_fragment_begin>', directLights)
      .replace('#include <common>', `#include <common>
varying vec3 vBake;
varying vec3 vWetP;
uniform float uWet;
float drWetHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float drWetNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(drWetHash(i), drWetHash(i + vec2(1.0, 0.0)), u.x), mix(drWetHash(i + vec2(0.0, 1.0)), drWetHash(i + vec2(1.0, 1.0)), u.x), u.y);
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float drWet = 0.0;
if (uWet > 0.0 && vWetP.z > 0.5) {
  vec2 wp = vWetP.xy;
  float m = drWetNoise(wp * 0.16) * 0.62 + drWetNoise(wp * 0.53 + 7.3) * 0.28 + drWetNoise(wp * 2.1 + 3.1) * 0.1;
  drWet = smoothstep(0.5, 0.64, m) * uWet;
  diffuseColor.rgb *= 1.0 - 0.3 * drWet;
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.12), drWet);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vBake * diffuseColor.rgb;');
  };
  mat.customProgramCacheKey = () => 'dr-baked';
  return mat;
}

class Mesher {
  pos: number[] = [];
  nor: number[] = [];
  uv: number[] = [];
  col: number[] = [];
  bake: number[] = [];
  idx: number[] = [];
  get count(): number {
    return this.pos.length / 3;
  }
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, c: THREE.Color, b: THREE.Color): void {
    this.pos.push(x, y, z);
    this.nor.push(nx, ny, nz);
    this.uv.push(u, v);
    this.col.push(c.r, c.g, c.b);
    this.bake.push(b.r, b.g, b.b);
  }
  tri4(): void {
    const v = this.count - 4;
    this.idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
  build(): THREE.BufferGeometry | null {
    if (this.idx.length === 0) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aBake', new THREE.Float32BufferAttribute(this.bake, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere();
    return g;
  }
}

interface Ramp { axis: 0 | 1; dir: 1 | -1; lo: number; hi: number; n: number }
/** a baked light: position, colour × strength, reach R, soft core radius² s, grid cell (c, rr), w = 1 for a lantern */
interface BakedLight { x: number; y: number; z: number; r: number; g: number; b: number; R: number; c: number; rr: number; s: number; w: number }

/**
 * Paving per wing, so each part of the instance has its own ground without hurting telegraph readability (all are
 * mid-tone and low-contrast at gameplay distance). Index 0 is the plain flagstone used for stairs and anything unstyled.
 */
const FLOOR_STYLES: { name: string; draw: (ctx: CanvasRenderingContext2D, s: number) => void; rough: number; gloss: FloorGloss }[] = [
  { name: 'pavers', draw: drawPavers, rough: 0.86, gloss: { face: 0.62, joint: 0.93, wet: 0.55 } },
  // the bailey's setts are a hero surface: rain-polished domes between rough joints, wet patches that mirror the lamps
  { name: 'cobble', draw: drawCobble, rough: 0.9, gloss: { face: 0.46, joint: 0.95, wet: 1 } },
  { name: 'garden', draw: drawGarden, rough: 0.93, gloss: { face: 0.68, joint: 0.96, wet: 0.25 } },
  { name: 'inlaid', draw: drawInlaid, rough: 0.68, gloss: { face: 0.34, joint: 0.62, wet: 0.35 } },
  { name: 'rough', draw: drawRough, rough: 0.95, gloss: { face: 0.72, joint: 0.97, wet: 0.7 } },
  // the nave: polished slabs that hold a soft reflection of the sky and the lamps
  { name: 'polished', draw: drawPolished, rough: 0.42, gloss: { face: 0.2, joint: 0.55, wet: 0.45 } },
  { name: 'runner', draw: drawRunner, rough: 0.5, gloss: { face: 0.3, joint: 0.5, wet: 0.3 } },
];
const PAVERS = 0;
const COBBLE = 1;
const GARDEN = 2;
const INLAID = 3;
const ROUGH = 4;
const POLISHED = 5;
const RUNNER = 6;

/**
 * Paving style per floor cell from what each room is: a court with a colossus is cobbled, with a paved apron around
 * the landmark and a paved processional avenue through it (a leading line from the gate to the far stair); a garden
 * round a fountain is moss and flags inside a paved cloister walk, with paths crossing at the fountain; a roofed hall
 * is inlaid; a high, low-walled terrace is a rough battlement walk; the boss nave is polished with a dark runner on
 * its long axis to the apse. Everything else keeps the plain flagstones.
 */
export function floorStyles(L: DungeonLayout, owner: Int16Array, el: (c: number, r: number) => number): Uint8Array {
  const { cols, rows } = L;
  const out = new Uint8Array(cols * rows);
  const cs = L.cell;
  const inRoom = (room: DungeonLayout['rooms'][number], p: { x: number; z: number }): boolean => p.x >= room.minX && p.x <= room.maxX && p.z >= room.minZ && p.z <= room.maxZ;
  const plan = L.rooms.map((room) => {
    const lm = L.props.find((p) => p.kind === 'colossus' && inRoom(room, p.pos));
    const well = L.props.find((p) => p.kind === 'fountain' && inRoom(room, p.pos));
    const cc = Math.floor((room.center.x - L.origin.x) / cs);
    const cr = Math.floor((room.center.z - L.origin.z) / cs);
    if (room.kind === 'boss') return { s: POLISHED, lm, well, alongX: Math.abs(room.entry.x - room.center.x) >= Math.abs(room.entry.z - room.center.z) };
    if (room.ceiling === 'hall') return { s: INLAID, lm, well, alongX: true };
    if (lm) return { s: COBBLE, lm, well, alongX: true };
    if (well) return { s: GARDEN, lm, well, alongX: true };
    if ((room.wallHeight ?? L.theme.wallHeight) <= 6 && el(cc, cr) >= 4) return { s: ROUGH, lm, well, alongX: true };
    return { s: PAVERS, lm, well, alongX: true };
  });
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    if (L.tiles[i] !== 1) continue;
    const k = owner[i];
    if (k < 0) continue;
    const room = L.rooms[k];
    const pl = plan[k];
    const x = L.origin.x + (c + 0.5) * cs;
    const z = L.origin.z + (r + 0.5) * cs;
    let s = pl.s;
    if (s === COBBLE && pl.lm) {
      const lm = pl.lm;
      const rad = 2.6 * (lm.scale || 1) + 4.5;
      // gate-to-stair avenue on the landmark's facing axis, and the apron round the plinth
      const ax = Math.abs(Math.sin(lm.yaw)) > 0.7;
      const off = ax ? Math.abs(z - lm.pos.z) : Math.abs(x - lm.pos.x);
      if (Math.hypot(x - lm.pos.x, z - lm.pos.z) < rad || off <= 4) s = PAVERS;
    } else if (s === GARDEN && pl.well) {
      const w = pl.well;
      // a cloister walk round the edge of the garth
      let edge = false;
      for (let dr = -3; dr <= 3 && !edge; dr++) for (let dc = -3; dc <= 3; dc++) {
        const cc = c + dc;
        const rr = r + dr;
        if (cc < 0 || rr < 0 || cc >= cols || rr >= rows || owner[rr * cols + cc] !== k) { edge = true; break; }
      }
      if (edge || Math.hypot(x - w.pos.x, z - w.pos.z) < 2.6 * (w.scale || 1) + 2.5 || Math.abs(x - w.pos.x) <= 2 || Math.abs(z - w.pos.z) <= 1.5) s = PAVERS;
    } else if (s === POLISHED) {
      const off = pl.alongX ? Math.abs(z - room.center.z) : Math.abs(x - room.center.x);
      if (off <= 2.5) s = RUNNER;
    }
    out[i] = s;
  }
  return out;
}

interface LandmarkCtx {
  owner: Int16Array;
  tile: (c: number, r: number) => number;
  el: (c: number, r: number) => number;
  top: Float32Array;
  DEEP: number;
  pale: number;
}

/** voussoirs of one side of a pointed rib (local XY plane), springing at x = -span/2, kept up to `keep` of the way to the crown */
function ribSide(ps: PartSet, span: number, spring: number, ring: number, depth: number, hex: number, keep: number, segs = 9): void {
  const R = span * 0.8;
  const off = R - span / 2;
  const crownAng = Math.acos(off / R);
  const n = Math.max(1, Math.round(segs * keep));
  for (let k = 0; k < n; k++) {
    const a0 = (k / segs) * crownAng;
    const a1 = ((k + 1) / segs) * crownAng;
    const am = (a0 + a1) / 2;
    const rm = R + ring / 2;
    const x = off - Math.cos(am) * rm;
    const y = spring + Math.sin(am) * rm;
    const len = 2 * rm * Math.sin((a1 - a0) / 2) + 0.04;
    ps.add(new THREE.BoxGeometry(len, ring, depth), hex, [x, y, 0], [0, 0, -(am + Math.PI / 2) + Math.PI]);
  }
}

/**
 * Landmark architecture the layout implies but does not carve (all of it outside the walkable floor or above head
 * height, so the sim and the camera never meet it):
 *  - the broken bell tower: rises beyond the court of a mini-boss room that holds a fallen bell, on the line from the
 *    court's centre through the bell, so the bell lies where the tower dropped it; its belfry stage is open to the
 *    sky (an empty frame) and its crown is broken, a silhouette that reads from the courtyards below
 *  - the roofless nave's vault: arcade arches linking the column heads along each row and broken stubs of the
 *    transverse ribs reaching across, all springing from the existing columns 15 m up
 */
function buildLandmarks(L: DungeonLayout, root: THREE.Object3D, d: Disposer, k: LandmarkCtx): void {
  const mat = d.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0.04, flatShading: true }));
  const glowMat = d.add(new THREE.MeshBasicMaterial({ vertexColors: true }));
  const inRoom = (room: DungeonLayout['rooms'][number], p: { x: number; z: number }): boolean => p.x >= room.minX && p.x <= room.maxX && p.z >= room.minZ && p.z <= room.maxZ;
  const cs = L.cell;
  const cellOf = (x: number, z: number): [number, number] => [Math.floor((x - L.origin.x) / cs), Math.floor((z - L.origin.z) / cs)];
  const addMesh = (ps: PartSet, x: number, y: number, z: number, yaw: number): void => {
    const geo = ps.build().body;
    if (!geo) return;
    d.add(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
  };
  const pale = k.pale;
  const shade = scaleHex(pale, 0.86);

  // ── the broken bell tower ──
  const court = L.rooms.find((r) => r.kind === 'miniboss' && L.props.some((p) => p.kind === 'bell' && inRoom(r, p.pos)));
  const bell = court ? L.props.find((p) => p.kind === 'bell' && inRoom(court, p.pos)) : undefined;
  if (court && bell) {
    let dx = bell.pos.x - court.center.x;
    let dz = bell.pos.z - court.center.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.5) { dx = 0; dz = -1; } else { dx /= len; dz /= len; }
    const half = 4.5;
    const clear = (x: number, z: number): boolean => {
      const [c0, r0] = cellOf(x - half - 1, z - half - 1);
      const [c1, r1] = cellOf(x + half + 1, z + half + 1);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const t = k.tile(c, r);
        if (t === 1 || t === 3) return false;
      }
      return true;
    };
    for (let s = 6; s < 40; s++) {
      const tx = bell.pos.x + dx * s;
      const tz = bell.pos.z + dz * s;
      if (!clear(tx, tz)) continue;
      const [cc, cr] = cellOf(court.center.x, court.center.z);
      const floor = k.el(cc, cr);
      const y0 = k.DEEP;
      const stage = floor + 22;
      const crown = stage + 9;
      const W2 = half * 2;
      const ps = new PartSet();
      // shaft with clasping corner buttresses that step in twice
      ps.add(new THREE.BoxGeometry(W2, stage - y0, W2), pale, [0, (stage + y0) / 2, 0]);
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const bx = sx * (half + 0.15);
        const bz = sz * (half + 0.15);
        ps.add(new THREE.BoxGeometry(1.9, floor + 8 - y0, 1.9), shade, [bx, (floor + 8 + y0) / 2, bz]);
        ps.add(new THREE.BoxGeometry(1.5, 9, 1.5), shade, [bx, floor + 12.5, bz]);
        ps.add(new THREE.BoxGeometry(1.1, stage - floor - 17 + 0.2, 1.1), shade, [bx, (stage + floor + 17) / 2, bz]);
      }
      // string courses and narrow lancets up the shaft
      for (const y of [floor + 8, floor + 15, stage - 0.2]) ps.add(new THREE.BoxGeometry(W2 + 0.5, 0.35, W2 + 0.5), scaleHex(pale, 1.05), [0, y, 0]);
      for (let f = 0; f < 4; f++) {
        const a = (f * Math.PI) / 2;
        const nx = Math.sin(a);
        const nz = Math.cos(a);
        for (const y of [floor + 4, floor + 11.5, floor + 18]) ps.add(new THREE.BoxGeometry(0.45, 2.4, 0.1), 0x161a1f, [nx * (half + 0.02), y, nz * (half + 0.02)], [0, a, 0]);
      }
      // the belfry stage: corner piers and pointed openings on every face, open to the sky behind
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ps.add(new THREE.BoxGeometry(2.2, crown - stage, 2.2), pale, [sx * (half - 1.1), (crown + stage) / 2, sz * (half - 1.1)]);
      const arch = new PartSet();
      arch.add(new THREE.BoxGeometry(W2 - 4.4, 0.5, 0.9), shade, [0, 0.25, 0]);
      addPointedArch(arch, W2 - 4.4, 5.0, 0.5, 0.9, pale, 7);
      arch.add(new THREE.BoxGeometry(0.4, 4.6, 0.6), shade, [0, 2.6, 0]);
      const archGeo = arch.build().body;
      if (archGeo) {
        for (let f = 0; f < 4; f++) {
          const g = archGeo.clone().applyMatrix4(new THREE.Matrix4().makeRotationY((f * Math.PI) / 2).setPosition(Math.sin((f * Math.PI) / 2) * (half - 0.45), stage, Math.cos((f * Math.PI) / 2) * (half - 0.45)));
          ps.add(g, pale, [0, 0, 0]);
        }
        archGeo.dispose();
      }
      // spandrels over the openings and a cornice, broken away on one side
      for (let f = 0; f < 4; f++) {
        const a = (f * Math.PI) / 2;
        const broken = f === 1;
        const h = broken ? 0.6 : 1.4;
        ps.add(new THREE.BoxGeometry(W2, h, 0.9), pale, [Math.sin(a) * (half - 0.45), crown - h / 2, Math.cos(a) * (half - 0.45)], [0, a, 0]);
      }
      // the empty bell frame: two heavy beams and the stump of the headstock, a chain end hanging
      ps.add(new THREE.BoxGeometry(W2 - 2, 0.55, 0.55), 0x4e3f2e, [0, stage + 5.6, 0.9]);
      ps.add(new THREE.BoxGeometry(W2 - 2, 0.55, 0.55), 0x4e3f2e, [0, stage + 5.6, -0.9]);
      ps.add(new THREE.BoxGeometry(1.6, 0.6, 0.6), 0x4e3f2e, [0.6, stage + 5.0, 0], [0, 0, 0.5]);
      for (let j = 0; j < 6; j++) ps.add(new THREE.TorusGeometry(0.12, 0.035, 4, 8), 0x2c2e30, [-0.8, stage + 5.2 - j * 0.22, 0], [0, j % 2 ? Math.PI / 2 : 0, 0]);
      ps.add(new THREE.BoxGeometry(W2 - 0.6, 0.5, W2 - 0.6), shade, [0, stage + 0.25, 0]);
      // a broken crown: corner pinnacles (one snapped), ragged merlons
      [[-1, -1, 4.2], [1, -1, 1.2], [1, 1, 3.6], [-1, 1, 4.6]].forEach(([sx, sz, h], j) => {
        ps.add(new THREE.BoxGeometry(1.4, h * 0.45, 1.4), pale, [sx * (half - 0.7), crown + h * 0.225, sz * (half - 0.7)]);
        if (h > 2) ps.add(new THREE.ConeGeometry(0.9, h * 0.6, 4), pale, [sx * (half - 0.7), crown + h * 0.45 + h * 0.3, sz * (half - 0.7)], [0, Math.PI / 4, 0]);
        else ps.add(new THREE.DodecahedronGeometry(0.7, 0), shade, [sx * (half - 0.7) - sx * 0.6, crown + 0.6, sz * (half - 0.7)], [j, j, 0], [1, 0.6, 1]);
      });
      for (let j = 0; j < 4; j++) {
        if (j === 1) continue;
        const a = (j * Math.PI) / 2;
        for (const u of [-1.2, 1.2]) {
          const h = 0.5 + hash2(j, u > 0 ? 3 : 4) * 0.8;
          ps.add(new THREE.BoxGeometry(0.9, h, 0.7), pale, [Math.sin(a) * (half - 0.45) + Math.cos(a) * u, crown + h / 2, Math.cos(a) * (half - 0.45) - Math.sin(a) * u], [0, a, 0]);
        }
      }
      addMesh(ps, tx, 0, tz, Math.atan2(dx, dz));
      break;
    }
  }

  // ── pinnacles on the corners of the boss sanctum: the tallest, spikiest silhouette on the skyline, each tipped with
  // a small moon-silver finial, so the High Sanctum can be picked out from every court below ──
  for (const room of L.rooms) {
    if (room.kind !== 'boss') continue;
    const corners: { s: number; c: number; r: number }[] = [
      { s: -Infinity, c: -1, r: -1 }, { s: -Infinity, c: -1, r: -1 }, { s: -Infinity, c: -1, r: -1 }, { s: -Infinity, c: -1, r: -1 },
    ];
    const [c0, r0] = cellOf(room.minX - 2, room.minZ - 2);
    const [c1, r1] = cellOf(room.maxX + 2, room.maxZ + 2);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      if (k.tile(c, r) !== 2 || !Number.isFinite(k.top[r * L.cols + c])) continue;
      let touches = false;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (k.tile(c + dc, r + dr) === 1 && k.owner[(r + dr) * L.cols + c + dc] === L.rooms.indexOf(room)) touches = true;
      if (!touches) continue;
      [c + r, c - r, -c + r, -c - r].forEach((s, j) => {
        if (s > corners[j].s) corners[j] = { s, c, r };
      });
    }
    const finial = mixHex(L.theme.glow, 0xe8f2ff, 0.5);
    for (const q of corners) {
      if (q.c < 0) continue;
      const y = k.top[q.r * L.cols + q.c];
      const ps = new PartSet();
      ps.add(new THREE.BoxGeometry(1.8, 3.2, 1.8), pale, [0, 1.6, 0]);
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ps.add(new THREE.ConeGeometry(0.3, 1.8, 4), pale, [sx * 0.8, 4.0, sz * 0.8], [0, Math.PI / 4, 0]);
      ps.add(new THREE.BoxGeometry(2.0, 0.3, 2.0), shade, [0, 3.2, 0]);
      ps.add(new THREE.ConeGeometry(0.95, 7.5, 4), pale, [0, 6.9, 0], [0, Math.PI / 4, 0]);
      ps.add(new THREE.OctahedronGeometry(0.32, 0), finial, [0, 11.0, 0], [0, 0, 0], [1, 1.7, 1], 1.4);
      const built = ps.build();
      if (built.body) {
        d.add(built.body);
        const mesh = new THREE.Mesh(built.body, mat);
        mesh.position.set(L.origin.x + (q.c + 0.5) * cs, y, L.origin.z + (q.r + 0.5) * cs);
        mesh.castShadow = true;
        root.add(mesh);
      }
      if (built.glow) {
        d.add(built.glow);
        const g = new THREE.Mesh(built.glow, glowMat);
        g.position.set(L.origin.x + (q.c + 0.5) * cs, y, L.origin.z + (q.r + 0.5) * cs);
        root.add(g);
      }
    }
  }

  // ── the roofless nave's broken vault ──
  for (const room of L.rooms) {
    if (room.kind !== 'boss' || room.ceiling === 'hall') continue;
    const cols = L.props.filter((p) => p.kind === 'column' && inRoom(room, p.pos));
    if (cols.length < 2) continue;
    const H = room.wallHeight ?? L.theme.wallHeight;
    const [cc, cr] = cellOf(room.center.x, room.center.z);
    const floor = k.el(cc, cr);
    const spring = floor + Math.round((H - 0.4) * 2) / 2 - 0.1;
    const rib = scaleHex(pale, 0.96);
    for (const p of cols) {
      // longitudinal arcade arch to the next column in the same row
      const next = cols
        .filter((q) => q !== p && (Math.abs(q.pos.z - p.pos.z) < 0.5 || Math.abs(q.pos.x - p.pos.x) < 0.5))
        .map((q) => ({ q, dd: Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) }))
        .filter(({ q, dd }) => dd < 12 && (q.pos.x > p.pos.x + 0.5 || q.pos.z > p.pos.z + 0.5))
        .sort((a, b) => a.dd - b.dd)[0];
      if (next) {
        const span = next.dd;
        const ps = new PartSet();
        addPointedArch(ps, span, 0, 0.55, 0.8, rib, 7);
        addMesh(ps, (p.pos.x + next.q.pos.x) / 2, spring, (p.pos.z + next.q.pos.z) / 2, Math.atan2(next.q.pos.z - p.pos.z, next.q.pos.x - p.pos.x) * -1 + 0);
      }
      // a transverse rib stub reaching toward the nave's axis, broken off a third of the way up
      // ribs run across the nave's short dimension, from the column rows to its long axis
      const tx = room.center.x - p.pos.x;
      const tz = room.center.z - p.pos.z;
      const acrossX = room.maxX - room.minX < room.maxZ - room.minZ;
      const dist = acrossX ? Math.abs(tx) : Math.abs(tz);
      if (dist < 4) continue;
      const ps = new PartSet();
      ribSide(ps, dist * 2, 0, 0.6, 0.75, rib, 0.32 + hash2(Math.round(p.pos.x), Math.round(p.pos.z)) * 0.14);
      // the rib springs at local x = -dist; place the springing on the column head, facing the axis
      const dirYaw = acrossX ? (tx > 0 ? 0 : Math.PI) : tz > 0 ? -Math.PI / 2 : Math.PI / 2;
      const ox = p.pos.x + (acrossX ? Math.sign(tx) : 0) * dist;
      const oz = p.pos.z + (acrossX ? 0 : Math.sign(tz)) * dist;
      addMesh(ps, ox, spring, oz, dirYaw);
    }
  }
}

export interface CitadelStats { floorCells: number; wallCells: number; ledgeCells: number; stairCells: number; chunks: number; trim: number; parapet: number; bakedLights: number }

export function buildCitadel(L: DungeonLayout, q: QualityProfile, root: THREE.Object3D, d: Disposer, anisotropy: number, ground: GroundFn): { stats: CitadelStats; wallTop: (x: number, z: number) => number } {
  const { cols, rows } = L;
  const cs = L.cell;
  const ox = L.origin.x;
  const oz = L.origin.z;
  const n = cols * rows;
  const T = L.tiles;
  const E = L.elevation ?? new Float32Array(n);
  const theme = L.theme;
  const ledgeH = theme.ledgeHeight ?? 1.1;
  const inG = (c: number, r: number): boolean => c >= 0 && r >= 0 && c < cols && r < rows;
  const tile = (c: number, r: number): number => (inG(c, r) ? T[r * cols + c] : 0);
  const el = (c: number, r: number): number => {
    if (!inG(c, r)) return 0;
    const v = E[r * cols + c];
    return Number.isFinite(v) ? v : 0;
  };
  let minE = Infinity;
  for (let i = 0; i < n; i++) if (T[i] !== 0) minE = Math.min(minE, Number.isFinite(E[i]) ? E[i] : 0);
  if (!Number.isFinite(minE)) minE = 0;
  const DEEP = minE - 16;
  const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // ── per-cell wall height and ceiling from the rooms around it ──
  // room look settings per cell from a flood of each room's floor (room boxes may overlap)
  const owner = roomCells(L);
  const wallH = new Float32Array(n).fill(theme.wallHeight);
  const hall = new Uint8Array(n);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (T[r * cols + c] === 0) continue;
    const k = roomAround(L, owner, c, r, 2);
    if (k < 0) continue;
    const room = L.rooms[k];
    wallH[r * cols + c] = room.wallHeight ?? theme.wallHeight;
    if (room.ceiling === 'hall') hall[r * cols + c] = 1;
  }

  // ── stairs: a floor cell whose same-level neighbours rise across it is cut into treads ──
  const floorLvl = (c: number, r: number, ref: number): number => {
    if (tile(c, r) !== 1) return NaN;
    const v = el(c, r);
    return Math.abs(v - ref) <= LEVEL_GAP ? v : NaN;
  };
  const ramps = new Map<number, Ramp>();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (tile(c, r) !== 1) continue;
    const h = el(c, r);
    const f = (cc: number, rr: number): number => {
      const v = floorLvl(cc, rr, h);
      return Number.isNaN(v) ? h : v;
    };
    const gx = f(c + 1, r) - f(c - 1, r);
    const gz = f(c, r + 1) - f(c, r - 1);
    if (Math.max(Math.abs(gx), Math.abs(gz)) < 0.05) continue;
    const axis: 0 | 1 = Math.abs(gx) >= Math.abs(gz) ? 0 : 1;
    const g = axis === 0 ? gx : gz;
    ramps.set(r * cols + c, { axis, dir: g > 0 ? 1 : -1, lo: h, hi: h, n: 1 });
  }
  // a stair is a flight: ramp cells in a run shorter than MIN_FLIGHT along their axis (the rings of a round dais) are
  // drawn as flat terraces with risers between them instead of being cut into treads
  const runOf = (i0: number, rp: Ramp): number => {
    let n = 1;
    for (const k of [1, -1]) {
      let c = i0 % cols;
      let r = (i0 - c) / cols;
      for (;;) {
        c += rp.axis === 0 ? k : 0;
        r += rp.axis === 1 ? k : 0;
        const o = inG(c, r) ? ramps.get(r * cols + c) : undefined;
        if (!o || o.axis !== rp.axis || o.dir !== rp.dir) break;
        n++;
      }
    }
    return n;
  };
  for (const i of [...ramps.keys()].filter((i) => runOf(i, ramps.get(i) as Ramp) < MIN_FLIGHT)) ramps.delete(i);
  for (const [i, rp] of ramps) {
    const c = i % cols;
    const r = (i - c) / cols;
    const h = el(c, r);
    const step = (k: 1 | -1): number => {
      const cc = c + (rp.axis === 0 ? k : 0);
      const rr = r + (rp.axis === 1 ? k : 0);
      const v = floorLvl(cc, rr, h);
      if (Number.isNaN(v)) return NaN;
      return ramps.has(rr * cols + cc) ? (h + v) / 2 : v;
    };
    let lo = step(-rp.dir as 1 | -1);
    let hi = step(rp.dir);
    const half = Math.abs((Number.isNaN(hi) ? h : hi) - (Number.isNaN(lo) ? h : lo)) / 2 || 0.25;
    if (Number.isNaN(lo)) lo = h - half;
    if (Number.isNaN(hi)) hi = h + half;
    if (hi < lo) [lo, hi] = [hi, lo];
    rp.lo = lo;
    rp.hi = hi;
    rp.n = Math.max(1, Math.round((hi - lo) / RISER));
    if (hi - lo < 0.03) ramps.delete(i);
  }
  /** drawn surface height of floor cell (c, r) at local (fx, fz) in [0, 1] */
  const surf = (c: number, r: number, fx: number, fz: number): number => {
    const rp = ramps.get(r * cols + c);
    if (!rp) return el(c, r);
    let u = rp.axis === 0 ? fx : fz;
    if (rp.dir < 0) u = 1 - u;
    const k = Math.min(rp.n - 1, Math.max(0, Math.floor(u * rp.n)));
    return rp.lo + ((k + 1) * (rp.hi - rp.lo)) / rp.n;
  };

  // ── ledge and wall blocks: base (lowest floor beside them, or deep at the void) and top ──
  const base = new Float32Array(n).fill(NaN);
  const top = new Float32Array(n).fill(NaN);
  const dist = new Int8Array(n).fill(-1);
  const lowestAround = (c: number, r: number): number => {
    let lo = Infinity;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dc && !dr) continue;
      const t = tile(c + dc, r + dr);
      if (t === 0) return DEEP;
      if (t === 1) lo = Math.min(lo, el(c + dc, r + dr));
    }
    return lo;
  };
  let ledgeCells = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (tile(c, r) !== 3) continue;
    const i = r * cols + c;
    // a band of ledge cells between two levels is one retaining block: every cell takes the upper level's height
    let tp = el(c, r);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (tile(c + dc, r + dr) === 3 && el(c + dc, r + dr) - el(c, r) > 1.0) tp = Math.max(tp, el(c + dc, r + dr));
    const lo = lowestAround(c, r);
    top[i] = tp;
    base[i] = Number.isFinite(lo) ? Math.min(lo, tp) : tp - 1;
    ledgeCells++;
  }
  const queue: number[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (tile(c, r) !== 2) continue;
    let touches = false;
    for (let dr = -1; dr <= 1 && !touches; dr++) for (let dc = -1; dc <= 1; dc++) {
      const t = tile(c + dc, r + dr);
      if (t === 1 || t === 3) { touches = true; break; }
    }
    if (!touches) continue;
    const i = r * cols + c;
    dist[i] = 0;
    let hi = -Infinity;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const t = tile(c + dc, r + dr);
      if (t === 1 || t === 3) hi = Math.max(hi, el(c + dc, r + dr) + wallH[(r + dr) * cols + c + dc]);
    }
    top[i] = Math.ceil((Math.max(hi, el(c, r) + wallH[i]) - 0.01) / TOP_STEP) * TOP_STEP;
    let lo = lowestAround(c, r);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (tile(c + dc, r + dr) === 3) lo = Math.min(lo, base[(r + dr) * cols + c + dc]);
    }
    base[i] = Number.isFinite(lo) ? lo : el(c, r);
    queue.push(i);
  }
  // wall mass behind the face (up to 3 cells) inherits its neighbours' top so tops read as solid from above
  for (let qi = 0; qi < queue.length; qi++) {
    const i = queue[qi];
    if (dist[i] >= 3) continue;
    const c = i % cols;
    const r = (i - c) / cols;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const cc = c + dc;
      const rr = r + dr;
      if (tile(cc, rr) !== 2) continue;
      const j = rr * cols + cc;
      if (dist[j] === -1) {
        dist[j] = dist[i] + 1;
        top[j] = top[i];
        base[j] = base[i];
        queue.push(j);
      } else if (dist[j] === dist[i] + 1) {
        top[j] = Math.max(top[j], top[i]);
        base[j] = Math.min(base[j], base[i]);
      }
    }
  }
  const wallCells = queue.length;

  // ── baked lamp light ──
  // lanterns (flickering) pool warm light wide and soft: a soft-source falloff 1 / (1 + d²/r²) whose core radius grows
  // with the lamp's height, windowed to zero at its reach, shaded downward so the pool lies on the paving and washes
  // the foot of the walls while the facade above stays moonlit. The cool moon / magic lights are only a faint fill.
  const look = lightLook(L.theme);
  const lights: BakedLight[] = [];
  const lc = new THREE.Color();
  for (const l of L.lights as LightDef[]) {
    if (!Number.isFinite(l.pos.x + l.pos.z + l.height)) continue;
    const warm = !!l.flicker;
    lc.setHex(warm ? mixHex(l.color, look.lampColor, 0.35) : l.color);
    const inten = Math.max(0, Math.min(4, l.intensity));
    const R = warm ? Math.min(26, Math.max(7, l.radius * 1.9)) : Math.min(18, Math.max(5, l.radius * 0.9));
    const k = inten * (warm ? 0.5 * look.lampScale : 0.13 * look.fillScale);
    const core = warm ? Math.max(3.5, Math.max(2, l.height) * 1.3 + 1.5) : R * 0.35;
    lights.push({ x: l.pos.x, y: ground(l.pos.x, l.pos.z) + l.height, z: l.pos.z, r: lc.r * k, g: lc.g * k, b: lc.b * k, R, c: Math.floor((l.pos.x - ox) / cs), rr: Math.floor((l.pos.z - oz) / cs), s: core * core, w: warm ? 1 : 0 });
  }
  const BUCKET = 16;
  const bcols = Math.ceil(cols / BUCKET) + 1;
  const buckets = new Map<number, BakedLight[]>();
  for (const l of lights) {
    const c0 = Math.floor((l.x - l.R - ox) / cs / BUCKET);
    const c1 = Math.floor((l.x + l.R - ox) / cs / BUCKET);
    const r0 = Math.floor((l.z - l.R - oz) / cs / BUCKET);
    const r1 = Math.floor((l.z + l.R - oz) / cs / BUCKET);
    for (let br = r0; br <= r1; br++) for (let bc = c0; bc <= c1; bc++) {
      const key = br * bcols + bc;
      const list = buckets.get(key) ?? [];
      list.push(l);
      buckets.set(key, list);
    }
  }
  /** true when a wall cell lies on the grid line between the light's cell and (c1, r1) */
  const occluded = (l: BakedLight, x: number, z: number): boolean => {
    const c1 = Math.floor((x - ox) / cs);
    const r1 = Math.floor((z - oz) / cs);
    const dc = c1 - l.c;
    const dr = r1 - l.rr;
    const steps = Math.max(Math.abs(dc), Math.abs(dr));
    for (let s = 1; s < steps; s++) {
      const c = Math.round(l.c + (dc * s) / steps);
      const r = Math.round(l.rr + (dr * s) / steps);
      if (tile(c, r) === 2) return true;
    }
    return false;
  };
  const fillCol = new THREE.Color(MOON_FILL).multiplyScalar(MOON_FILL_K);
  const bakeAt = (x: number, y: number, z: number, nx: number, ny: number, nz: number, out: THREE.Color): THREE.Color => {
    // a faint cool fill on faces turned away from the moon, so walls in moon shadow stay a readable deep blue-grey
    // without flattening the night (the hemisphere and the environment carry the rest)
    const away = Math.max(0, -(nx * KEY_FLAT.x + nz * KEY_FLAT.z));
    out.copy(fillCol).multiplyScalar(ny > 0.5 ? 0.2 : 0.45 + away * 0.75);
    const list = buckets.get(Math.floor((z - oz) / cs / BUCKET) * bcols + Math.floor((x - ox) / cs / BUCKET));
    if (!list) return out;
    const sx = x + nx * 0.3;
    const sz = z + nz * 0.3;
    for (const l of list) {
      const dx = l.x - x;
      const dy = l.y - y;
      const dz = l.z - z;
      const dd2 = dx * dx + dy * dy + dz * dz;
      if (dd2 >= l.R * l.R) continue;
      const dd = Math.sqrt(dd2);
      const lam = dd > 1e-3 ? (dx * nx + dy * ny + dz * nz) / dd : 1;
      if (lam <= 0) continue;
      if (occluded(l, sx, sz)) continue;
      const edge = 1 - dd2 / (l.R * l.R);
      const fall = (edge * edge) / (1 + dd2 / l.s);
      const down = dd > 1e-3 ? dy / dd : 1;
      let k: number;
      if (ny > 0.5) {
        // paving: wrapped Lambert under a wide, soft downward cone
        const cone = clamp01((down - 0.02) / 0.5);
        k = (0.35 + 0.65 * lam) * fall * cone * Math.sqrt(cone);
      } else {
        // walls: a warm wash at the foot that dies out above the lantern
        const cone = clamp01((down + 0.18) / 0.55);
        k = lam * fall * cone * cone * (l.w ? 0.85 : 0.4);
      }
      out.r += l.r * k;
      out.g += l.g * k;
      out.b += l.b * k;
    }
    return out;
  };

  // ── meshing ──
  const chunkCols = Math.ceil(cols / CHUNK);
  const chunkRows = Math.ceil(rows / CHUNK);
  const stoneM: Mesher[] = [];
  /** floor meshers per paving style, then per chunk */
  const floorM: Mesher[][] = FLOOR_STYLES.map(() => []);
  for (let k = 0; k < chunkCols * chunkRows; k++) {
    stoneM.push(new Mesher());
    for (const list of floorM) list.push(new Mesher());
  }
  const paving = floorStyles(L, owner, el);
  const chunkOf = (c: number, r: number): number => Math.floor(r / CHUNK) * chunkCols + Math.floor(c / CHUNK);
  // pale ashlar: the theme's warm stone pulled toward a cool moonlit grey, so lamp pools read warm against it
  const floorBase = new THREE.Color(mixHex(theme.floor, 0x9aa4b0, 0.42));
  const wallBase = new THREE.Color(citadelStone(theme));
  const moss = new THREE.Color(MOSS);
  const verd = new THREE.Color(VERDIGRIS);
  const C = new THREE.Color();
  const B = new THREE.Color();

  /** wall / retaining-face colour at height y above the floor in front (ao and moss toward the foot) */
  const stoneShade = (x: number, y: number, z: number, foot: number, out: THREE.Color): THREE.Color => {
    const h = y - foot;
    const vary = 0.84 + 0.22 * valueNoise(x * 0.23 + z * 0.11, z * 0.23 - x * 0.07);
    out.copy(wallBase).multiplyScalar(vary);
    const low = Math.max(0, 1 - h / 2.6);
    const m = low * (0.25 + 0.35 * valueNoise(x * 0.5, z * 0.5));
    out.lerp(h < 0 ? verd : moss, Math.min(0.55, m));
    const ao = 0.62 + 0.38 * Math.min(1, Math.max(0, h) / 1.6);
    return out.multiplyScalar(ao);
  };

  /** vertical face across a cell edge; (x0,z0)-(x1,z1) is the edge, (nx, nz) the outward normal */
  const vface = (M: Mesher, x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, y0: number, y1: number, foot: number): void => {
    if (!(y1 - y0 > 0.005)) return;
    // left/right as seen from outside: right = up × n = (nz, 0, -nx)
    const rx = nz;
    const rz = -nx;
    if ((x1 - x0) * rx + (z1 - z0) * rz < 0) {
      [x0, x1] = [x1, x0];
      [z0, z1] = [z1, z0];
    }
    // horizontal bands so ambient occlusion, moss and baked light have vertices to live on
    const cuts = [y0];
    for (const y of [foot + 0.6, foot + 2.2, foot + 5, y1 - 1.2]) if (y > cuts[cuts.length - 1] + 0.2 && y < y1 - 0.2) cuts.push(y);
    cuts.push(y1);
    const along = (x: number, z: number): number => (Math.abs(nx) > 0.5 ? z : x) / 4;
    for (let k = 0; k < cuts.length - 1; k++) {
      const ya = cuts[k];
      const yb = cuts[k + 1];
      for (const [x, y, z] of [[x0, ya, z0], [x1, ya, z1], [x1, yb, z1], [x0, yb, z0]] as const) {
        stoneShade(x, y, z, foot, C);
        bakeAt(x, y, z, nx, 0, nz, B);
        M.vert(x, y, z, nx, 0, nz, along(x, z) * (nx + nz > 0 ? 1 : -1), y / 4, C, B);
      }
      M.tri4();
    }
  };
  /** horizontal quad over [x0,x1]×[z0,z1] at y, facing up */
  const hface = (M: Mesher, x0: number, z0: number, x1: number, z1: number, y: number, shade: (x: number, z: number, out: THREE.Color) => THREE.Color): void => {
    for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x1, z0]] as const) {
      shade(x, z, C);
      bakeAt(x, y, z, 0, 1, 0, B);
      M.vert(x, y, z, 0, 1, 0, x / 4, z / 4, C, B);
    }
    M.tri4();
  };

  // floors and stairs
  let floorCells = 0;
  const isOpenFloor = (c: number, r: number, h: number): boolean => !Number.isNaN(floorLvl(c, r, h));
  const floorShade = (c: number, r: number) => (x: number, z: number, out: THREE.Color): THREE.Color => {
    const tint = (0.86 + 0.22 * valueNoise(x * 0.13, z * 0.13)) * (0.95 + 0.08 * hash2(c, r));
    // contact darkening where a corner meets a wall, ledge or drop
    const cc = Math.round((x - ox) / cs);
    const rr = Math.round((z - oz) / cs);
    const h = el(c, r);
    let open = 0;
    for (const [dx, dz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if (isOpenFloor(cc + dx, rr + dz, h)) open++;
    const ao = 0.55 + 0.45 * (open / 4);
    out.copy(floorBase).multiplyScalar(tint * ao);
    // moss creeping in from the edges of courts
    if (open < 4) out.lerp(moss, 0.12 * (4 - open) * valueNoise(x * 0.7, z * 0.7));
    return out;
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (tile(c, r) !== 1) continue;
    floorCells++;
    const i = r * cols + c;
    const rp0 = ramps.get(i);
    // stairs keep the plain paving so every flight reads the same; flat floor takes its wing's paving
    const M = floorM[rp0 ? 0 : paving[i]][chunkOf(c, r)];
    const S = stoneM[chunkOf(c, r)];
    const x0 = ox + c * cs;
    const z0 = oz + r * cs;
    const x1 = x0 + cs;
    const z1 = z0 + cs;
    const shade = floorShade(c, r);
    const rp = ramps.get(i);
    if (!rp) {
      hface(M, x0, z0, x1, z1, el(c, r), shade);
    } else {
      const dh = (rp.hi - rp.lo) / rp.n;
      for (let k = 0; k < rp.n; k++) {
        const u0 = k / rp.n;
        const u1 = (k + 1) / rp.n;
        const a0 = rp.dir > 0 ? u0 : 1 - u1;
        const a1 = rp.dir > 0 ? u1 : 1 - u0;
        const h = rp.lo + (k + 1) * dh;
        // tread, with a lit nosing so each step reads from the third-person camera
        const nose = (xx: number, zz: number, out: THREE.Color): THREE.Color => {
          shade(xx, zz, out);
          const uu = rp.axis === 0 ? (xx - x0) / cs : (zz - z0) / cs;
          const at = rp.dir > 0 ? uu : 1 - uu;
          return out.multiplyScalar(Math.abs(at - u0) < 1e-4 ? 1.12 : 0.9);
        };
        if (rp.axis === 0) hface(M, x0 + a0 * cs, z0, x0 + a1 * cs, z1, h, nose);
        else hface(M, x0, z0 + a0 * cs, x1, z0 + a1 * cs, h, nose);
        if (k > 0) {
          // riser at the start of the tread, facing down the stair
          const ux = rp.dir > 0 ? a0 : a1;
          if (rp.axis === 0) vface(S, x0 + ux * cs, z0, x0 + ux * cs, z1, -rp.dir, 0, h - dh, h, h - dh - 0.4);
          else vface(S, x0, z0 + ux * cs, x1, z0 + ux * cs, 0, -rp.dir, h - dh, h, h - dh - 0.4);
        }
      }
    }
    // edges: faces down to a lower neighbour floor, or deep into the night at the void
    for (const [dc, dr] of DIRS) {
      const t = tile(c + dc, r + dr);
      if (t === 2 || t === 3) continue;
      // edge line and tangent sampling
      const ex0 = dc === 1 ? x1 : x0;
      const ez0 = dr === 1 ? z1 : z0;
      const ex1 = dc === 0 ? x1 : ex0;
      const ez1 = dr === 0 ? z1 : ez0;
      const fixed = dc !== 0 ? (dc > 0 ? 1 : 0) : dr > 0 ? 1 : 0;
      const nbFixed = 1 - fixed;
      const breaks = new Set<number>([0, 1]);
      const myRp = rp && rp.axis === (dc !== 0 ? 1 : 0) ? rp : null;
      if (myRp) for (let k = 1; k < myRp.n; k++) breaks.add(k / myRp.n);
      const nbRp = t === 1 ? ramps.get((r + dr) * cols + c + dc) : undefined;
      if (nbRp && nbRp.axis === (dc !== 0 ? 1 : 0)) for (let k = 1; k < nbRp.n; k++) breaks.add(k / nbRp.n);
      const ts = [...breaks].sort((a, b) => a - b);
      for (let k = 0; k < ts.length - 1; k++) {
        const ta = ts[k];
        const tb = ts[k + 1];
        const tm = (ta + tb) / 2;
        const mine = dc !== 0 ? surf(c, r, fixed, tm) : surf(c, r, tm, fixed);
        let low: number;
        if (t === 1) {
          low = dc !== 0 ? surf(c + dc, r + dr, nbFixed, tm) : surf(c + dc, r + dr, tm, nbFixed);
          if (mine - low < 0.01) continue;
        } else {
          low = DEEP;
        }
        const xa = ex0 + (ex1 - ex0) * ta;
        const za = ez0 + (ez1 - ez0) * ta;
        const xb = ex0 + (ex1 - ex0) * tb;
        const zb = ez0 + (ez1 - ez0) * tb;
        vface(S, xa, za, xb, zb, dc, dr, low, mine, t === 1 ? low : mine - 30);
      }
    }
  }

  // ledge blocks (retaining wall + coping) and wall blocks
  const stoneTop = (x: number, z: number, out: THREE.Color): THREE.Color => out.copy(wallBase).multiplyScalar(0.9 + 0.15 * valueNoise(x * 0.3, z * 0.3));
  const blockFaces = (c: number, r: number, isWall: boolean): void => {
    const i = r * cols + c;
    const S = stoneM[chunkOf(c, r)];
    const x0 = ox + c * cs;
    const z0 = oz + r * cs;
    const x1 = x0 + cs;
    const z1 = z0 + cs;
    const tp = top[i];
    const bs = base[i];
    if (isWall) hface(S, x0, z0, x1, z1, tp, stoneTop);
    else hface(floorM[0][chunkOf(c, r)], x0, z0, x1, z1, tp, (x, z, out) => out.copy(floorBase).multiplyScalar(0.92 + 0.12 * valueNoise(x * 0.4, z * 0.4)));
    for (const [dc, dr] of DIRS) {
      const cc = c + dc;
      const rr = r + dr;
      const t = tile(cc, rr);
      const j = rr * cols + cc;
      const ex0 = dc === 1 ? x1 : x0;
      const ez0 = dr === 1 ? z1 : z0;
      const ex1 = dc === 0 ? x1 : ex0;
      const ez1 = dr === 0 ? z1 : ez0;
      let y0 = bs;
      let foot = bs;
      if (t === 2) {
        if (dist[j] < 0) continue;
        if (top[j] >= tp - 0.01) {
          if (base[j] > bs + 0.01) vface(S, ex0, ez0, ex1, ez1, dc, dr, bs, Math.min(base[j], tp), bs);
          continue;
        }
        y0 = Math.max(bs, top[j]);
        foot = y0;
      } else if (t === 3) {
        if (isWall) {
          y0 = Math.max(bs, top[j]);
          foot = y0;
        } else {
          if (top[j] >= tp - 0.01) continue;
          y0 = top[j];
          foot = y0;
        }
      } else if (t === 1) {
        const lo = Math.min(surf(cc, rr, 0.5, 0.5), dc !== 0 ? surf(cc, rr, dc > 0 ? 0 : 1, 0.5) : surf(cc, rr, 0.5, dr > 0 ? 0 : 1));
        if (!isWall && lo >= tp - 0.01) continue;
        y0 = isWall ? Math.min(bs, lo) : lo;
        foot = lo;
      } else {
        y0 = DEEP;
        foot = tp - 30;
      }
      vface(S, ex0, ez0, ex1, ez1, dc, dr, y0, tp, foot);
    }
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const t = tile(c, r);
    if (t === 3) blockFaces(c, r, false);
    else if (t === 2 && dist[r * cols + c] >= 0) blockFaces(c, r, true);
  }

  // build chunk meshes
  const ashlar = d.add(canvasTexture(512, drawAshlar, anisotropy));
  const stoneMat = d.add(bakedMaterial({ map: ashlar, vertexColors: true, roughness: 0.9, metalness: 0.0 }));
  const floorMats: (THREE.Material | null)[] = FLOOR_STYLES.map((st, s) => {
    if (!floorM[s].some((M) => M.count > 0)) return null;
    const map = d.add(canvasTexture(512, st.draw, anisotropy));
    const roughnessMap_ = d.add(roughnessMap(map.image as HTMLCanvasElement, st.gloss, anisotropy));
    return d.add(bakedMaterial({ map, roughnessMap: roughnessMap_, vertexColors: true, roughness: 1, metalness: 0.0 }, look.wetness * st.gloss.wet));
  });
  let chunks = 0;
  for (let k = 0; k < stoneM.length; k++) {
    const pairs: [Mesher, THREE.Material][] = [[stoneM[k], stoneMat]];
    floorM.forEach((list, s) => {
      const mat = floorMats[s];
      if (mat) pairs.push([list[k], mat]);
    });
    for (const [M, mat] of pairs) {
      const g = M.build();
      if (!g) continue;
      d.add(g);
      const mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = mat === stoneMat;
      mesh.receiveShadow = true;
      root.add(mesh);
      chunks++;
    }
  }

  // ── instanced trim: plinth, string course and cornice on wall faces; merlons; pilasters; outer buttresses ──
  type Box = { x: number; y: number; z: number; sx: number; sy: number; sz: number; yaw: number; col: number; pitch?: number };
  const trim: Box[] = [];
  /** flat bands (plinths, string courses, copper fillets): too shallow to cast a visible shadow, so they skip the shadow pass */
  const bands: Box[] = [];
  const merlons: Box[] = [];
  const buttress: Box[] = [];
  /** blind arcading on tall court faces and arrow loops on the outer curtain: placements (x, y = foot, z, yaw) */
  const blind: [number, number, number, number][] = [];
  const loops: [number, number, number, number][] = [];
  /** a straight run of wall face: cells k = -n..n along the face are walls with the same open side */
  const straightRun = (c: number, r: number, dc: number, dr: number, n: number, open: (t: number) => boolean): boolean => {
    for (let k = -n; k <= n; k++) {
      const cc = c + (dc !== 0 ? 0 : k);
      const rr = r + (dc !== 0 ? k : 0);
      if (tile(cc, rr) !== 2 || !open(tile(cc + dc, rr + dr))) return false;
    }
    return true;
  };
  const pale = mixHex(theme.wall, 0xffffff, 0.12);
  const copper = mixHex(theme.trim, VERDIGRIS, 0.35);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (tile(c, r) !== 2) continue;
    const i = r * cols + c;
    if (dist[i] !== 0) continue;
    const cx = ox + (c + 0.5) * cs;
    const cz = oz + (r + 0.5) * cs;
    const tp = top[i];
    let openTop = false;
    for (const [dc, dr] of DIRS) {
      const t = tile(c + dc, r + dr);
      const yaw = Math.atan2(dc, dr);
      if (t === 1) {
        const foot = el(c + dc, r + dr);
        const fx = cx + dc * cs * 0.5;
        const fz = cz + dr * cs * 0.5;
        const hgt = tp - foot;
        bands.push({ x: fx + dc * 0.06, y: foot + 0.3, z: fz + dr * 0.06, sx: cs + 0.02, sy: 0.6, sz: 0.12, yaw, col: scaleHex(pale, 0.8) });
        bands.push({ x: fx + dc * 0.09, y: foot + 0.63, z: fz + dr * 0.09, sx: cs + 0.02, sy: 0.08, sz: 0.18, yaw, col: scaleHex(pale, 0.9) });
        if (hgt > 6.5) bands.push({ x: fx + dc * 0.05, y: foot + 4.2, z: fz + dr * 0.05, sx: cs + 0.02, sy: 0.2, sz: 0.1, yaw, col: pale });
        trim.push({ x: fx + dc * 0.12, y: tp - 0.28, z: fz + dr * 0.12, sx: cs + 0.06, sy: 0.32, sz: 0.24, yaw, col: pale });
        bands.push({ x: fx + dc * 0.05, y: tp - 0.55, z: fz + dr * 0.05, sx: cs + 0.02, sy: 0.12, sz: 0.1, yaw, col: copper });
        if (!hall[(r + dr) * cols + c + dc]) openTop = true;
        // pilasters at a steady rhythm along straight runs
        const along = dc !== 0 ? r : c;
        const sideA = dc !== 0 ? tile(c, r - 1) : tile(c - 1, r);
        const sideB = dc !== 0 ? tile(c, r + 1) : tile(c + 1, r);
        if (along % 6 === 3 && sideA === 2 && sideB === 2 && hgt > 4) {
          trim.push({ x: fx + dc * 0.14, y: foot + (hgt - 0.6) / 2, z: fz + dr * 0.14, sx: 0.78, sy: hgt - 0.6, sz: 0.28, yaw, col: scaleHex(pale, 0.95) });
        }
        // blind arcading between the pilasters on tall faces, so a big court wall is never a flat sheet
        if (along % 6 === 0 && hgt > 7.6 && !hall[(r + dr) * cols + c + dc] && straightRun(c, r, dc, dr, 2, (t) => t === 1)) blind.push([fx + dc * 0.02, foot, fz + dr * 0.02, yaw]);
      } else if (t === 0 || !inG(c + dc, r + dr)) {
        const along = dc !== 0 ? r : c;
        const sideA = dc !== 0 ? tile(c, r - 1) : tile(c - 1, r);
        const sideB = dc !== 0 ? tile(c, r + 1) : tile(c + 1, r);
        if (along % 7 === 2 && sideA === 2 && sideB === 2) {
          const h = tp - 2 - DEEP;
          buttress.push({ x: cx + dc * (cs * 0.5 + 0.55), y: DEEP + h / 2, z: cz + dr * (cs * 0.5 + 0.55), sx: 1.2, sy: h, sz: 1.1, yaw, col: scaleHex(pale, 0.85) });
        }
        // arrow loops between the buttresses, high on the outer face
        const isVoid = (t: number): boolean => t === 0;
        if (along % 7 === 5 && straightRun(c, r, dc, dr, 1, isVoid)) loops.push([cx + dc * (cs * 0.5 + 0.02), tp - 4.2, cz + dr * (cs * 0.5 + 0.02), yaw]);
        // an outer string course and a plinth band where the curtain meets its rock-cut base
        bands.push({ x: cx + dc * (cs * 0.5 + 0.06), y: tp - 1.6, z: cz + dr * (cs * 0.5 + 0.06), sx: cs + 0.02, sy: 0.22, sz: 0.12, yaw, col: scaleHex(pale, 0.9) });
      }
    }
    if (openTop && (c + r) % 2 === 0) merlons.push({ x: cx, y: tp + 0.45, z: cz, sx: 0.72, sy: 0.9, sz: 0.72, yaw: 0, col: scaleHex(pale, 0.92) });
  }

  // balustrade on every ledge that borders a floor: a graph of posts and rails, sloped where the ledge follows a stair
  const parapet: Box[] = [];
  /** a balustrade runs along ledge cells that border a floor at their own height (the upper side of a drop) */
  const isRail = (c: number, r: number): boolean => {
    if (tile(c, r) !== 3) return false;
    const tp = top[r * cols + c];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (tile(c + dc, r + dr) === 1 && Math.abs(el(c + dc, r + dr) - tp) <= LEVEL_GAP) return true;
    return false;
  };
  const railCol = scaleHex(pale, 0.97);
  const balusters = q.ambientCount >= 300;
  // a ledge guarding a rough battlement walk is a crenellated parapet (solid breastwork, merlons on every other cell),
  // so the rampart line reads as fortification from the court below; every other ledge is a balustrade
  const isBattle = (c: number, r: number): boolean => {
    for (const [dc, dr] of DIRS) {
      const cc = c + dc;
      const rr = r + dr;
      if (tile(cc, rr) === 1 && paving[rr * cols + cc] === ROUGH) return true;
    }
    return false;
  };
  const seg = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, battle = false): void => {
    const len = Math.hypot(bx - ax, bz - az);
    const yaw = Math.atan2(bx - ax, bz - az);
    const pitch = Math.atan2(by - ay, len);
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const mz = (az + bz) / 2;
    const L3 = Math.hypot(len, by - ay);
    if (battle) {
      parapet.push({ x: mx, y: my + ledgeH / 2, z: mz, sx: 0.6, sy: ledgeH, sz: L3 + 0.02, yaw, col: scaleHex(railCol, 0.88), pitch });
      parapet.push({ x: mx, y: my + ledgeH + 0.06, z: mz, sx: 0.7, sy: 0.12, sz: L3 + 0.06, yaw, col: railCol, pitch });
      return;
    }
    // plinth and hand-rail follow the slope; balusters (or a solid panel on the low tier) stand upright
    parapet.push({ x: mx, y: my + 0.11, z: mz, sx: 0.46, sy: 0.22, sz: L3 + 0.02, yaw, col: scaleHex(railCol, 0.85), pitch });
    parapet.push({ x: mx, y: my + ledgeH - 0.07, z: mz, sx: 0.5, sy: 0.14, sz: L3 + 0.06, yaw, col: railCol, pitch });
    if (balusters) {
      for (const f of [0.25, 0.75]) {
        const px = ax + (bx - ax) * f;
        const py = ay + (by - ay) * f;
        const pz = az + (bz - az) * f;
        parapet.push({ x: px, y: py + 0.22 + (ledgeH - 0.36) / 2, z: pz, sx: 0.16, sy: ledgeH - 0.36, sz: 0.16, yaw: yaw + Math.PI / 4, col: scaleHex(railCol, 0.92) });
      }
    } else {
      parapet.push({ x: mx, y: my + 0.22 + (ledgeH - 0.36) / 2, z: mz, sx: 0.26, sy: ledgeH - 0.36, sz: L3, yaw, col: scaleHex(railCol, 0.9), pitch });
    }
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!isRail(c, r)) continue;
    const i = r * cols + c;
    const cx = ox + (c + 0.5) * cs;
    const cz = oz + (r + 0.5) * cs;
    const y = top[i];
    const battle = isBattle(c, r);
    let degree = 0;
    let straight = 0;
    for (const [dc, dr] of DIRS) if (isRail(c + dc, r + dr) || tile(c + dc, r + dr) === 2) degree++;
    if ((isRail(c + 1, r) && isRail(c - 1, r)) || (isRail(c, r + 1) && isRail(c, r - 1))) straight = 1;
    for (const [dc, dr] of [[1, 0], [0, 1]] as const) {
      if (!isRail(c + dc, r + dr)) continue;
      const j = (r + dr) * cols + c + dc;
      // only stair-like slopes are railed through; a bigger jump is a corner of two levels, closed by a post
      if (Math.abs(top[j] - y) > 1.2) continue;
      seg(cx, y, cz, cx + dc * cs, top[j], cz + dr * cs, battle);
    }
    // half-rails into an adjoining wall so the balustrade dies into the masonry
    for (const [dc, dr] of DIRS) if (tile(c + dc, r + dr) === 2) seg(cx, y, cz, cx + dc * cs * 0.5, y, cz + dr * cs * 0.5, battle);
    if (battle) {
      if ((c + r) % 2 === 0) merlons.push({ x: cx, y: y + ledgeH + 0.5, z: cz, sx: 0.62, sy: 0.8, sz: 0.62, yaw: 0, col: scaleHex(pale, 0.9) });
      continue;
    }
    if (!straight || degree !== 2 || (c + r) % 4 === 0) parapet.push({ x: cx, y: y + (ledgeH + 0.08) / 2, z: cz, sx: 0.5, sy: ledgeH + 0.08, sz: 0.5, yaw: 0, col: scaleHex(railCol, 0.9) });
  }

  const unit = d.add(new THREE.BoxGeometry(1, 1, 1));
  // trim is small and stretched per instance, so it gets a grain-only texture (no block pattern to distort)
  const grain = d.add(canvasTexture(128, drawGrain, anisotropy));
  const trimMat = d.add(new THREE.MeshStandardMaterial({ map: grain, roughness: 0.85, metalness: 0.05 }));
  const placeAll = (list: Box[], geo: THREE.BufferGeometry, mat: THREE.Material, shadows: boolean): void => {
    if (list.length === 0) return;
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    const mm = new THREE.Matrix4();
    const qq = new THREE.Quaternion();
    const ee = new THREE.Euler();
    const pp = new THREE.Vector3();
    const ss = new THREE.Vector3();
    const cc = new THREE.Color();
    list.forEach((b, k) => {
      ee.set(-(b.pitch ?? 0), b.yaw, 0, 'YXZ');
      mm.compose(pp.set(b.x, b.y, b.z), qq.setFromEuler(ee), ss.set(b.sx, b.sy, b.sz));
      m.setMatrixAt(k, mm);
      m.setColorAt(k, cc.setHex(b.col));
    });
    m.castShadow = shadows;
    m.receiveShadow = true;
    m.computeBoundingSphere();
    root.add(m);
  };
  placeAll(trim, unit, trimMat, true);
  placeAll(bands, unit, trimMat, false);
  placeAll(merlons, unit, trimMat, true);
  placeAll(parapet, unit, trimMat, true);
  // buttresses lean: the top face slopes back toward the wall
  const bGeo = d.add(new THREE.BoxGeometry(1, 1, 1));
  const bp = bGeo.getAttribute('position');
  for (let k = 0; k < bp.count; k++) if (bp.getY(k) > 0 && bp.getZ(k) > 0) bp.setZ(k, -0.1);
  bGeo.computeVertexNormals();
  placeAll(buttress, bGeo, trimMat, false);

  // blind arcading and arrow loops: one small vertex-coloured unit each, instanced along the faces
  const detailMat = d.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.04, flatShading: true }));
  const placeUnits = (list: [number, number, number, number][], geo: THREE.BufferGeometry | null): void => {
    if (!geo || list.length === 0) return;
    d.add(geo);
    const m = new THREE.InstancedMesh(geo, detailMat, list.length);
    const mm = new THREE.Matrix4();
    const qq = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);
    const pp = new THREE.Vector3();
    list.forEach(([x, y, z, yaw], k) => m.setMatrixAt(k, mm.compose(pp.set(x, y, z), qq.setFromAxisAngle(UP, yaw), one)));
    m.castShadow = false;
    m.receiveShadow = true;
    m.computeBoundingSphere();
    root.add(m);
  };
  {
    const ps = new PartSet();
    const span = 3.2;
    const spring = 4.4;
    for (const sx of [-1, 1]) {
      ps.add(new THREE.BoxGeometry(0.5, 0.3, 0.3), scaleHex(pale, 0.9), [sx * (span / 2 + 0.12), 0.85, 0.1]);
      ps.add(new THREE.BoxGeometry(0.24, spring - 1.2, 0.24), pale, [sx * (span / 2 + 0.12), 0.95 + (spring - 1.2) / 2, 0.12], [0, Math.PI / 4, 0]);
      ps.add(new THREE.BoxGeometry(0.42, 0.22, 0.32), pale, [sx * (span / 2 + 0.12), spring - 0.12, 0.1]);
    }
    addPointedArch(ps, span + 0.24, spring, 0.24, 0.24, pale, 4);
    // a recessed panel inside each arch reads as depth from across the court
    ps.add(new THREE.BoxGeometry(span, spring - 1.0, 0.04), scaleHex(wallBase.getHex(), 0.5), [0, 1.0 + (spring - 1.0) / 2, 0.02]);
    for (const [y0, y1, w] of [[0, 0.9, 3.2], [0.9, 1.7, 2.4], [1.7, 2.3, 1.4]]) ps.add(new THREE.BoxGeometry(w, y1 - y0, 0.04), scaleHex(wallBase.getHex(), 0.5), [0, spring + (y0 + y1) / 2, 0.02]);
    placeUnits(blind, ps.build().body);
  }
  {
    const ps = new PartSet();
    ps.add(new THREE.BoxGeometry(0.8, 2.5, 0.08), scaleHex(pale, 0.92), [0, 0, 0.04]);
    ps.add(new THREE.BoxGeometry(0.16, 2.0, 0.1), 0x15181c, [0, 0, 0.07]);
    ps.add(new THREE.BoxGeometry(0.64, 0.14, 0.1), 0x15181c, [0, 0.25, 0.07]);
    ps.add(new THREE.BoxGeometry(0.95, 0.16, 0.16), pale, [0, 1.3, 0.06]);
    placeUnits(loops, ps.build().body);
  }

  buildLandmarks(L, root, d, { owner, tile, el, top, DEEP, pale });

  const wallTop = (x: number, z: number): number => {
    const c = Math.floor((x - ox) / cs);
    const r = Math.floor((z - oz) / cs);
    return inG(c, r) && tile(c, r) === 2 ? top[r * cols + c] : NaN;
  };
  return { stats: { floorCells, wallCells, ledgeCells, stairCells: ramps.size, chunks, trim: trim.length + bands.length + merlons.length + buttress.length + blind.length + loops.length, parapet: parapet.length, bakedLights: lights.length }, wallTop };
}
