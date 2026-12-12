// adapted from MeltTheManual/stonehenge-solstice/index.html at fa8720e58d437c9aee07043b21b7658d536e669e
import { withAtmosphere } from '../atmosphere';
import { wardAtlas } from './ward-atlas';
import { wardStoneGLSL } from './steppe-surface.js';
import * as THREE from 'three';
const DEG = Math.PI / 180,
  TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const gauss = (d, s) => Math.exp(-(d * d) / (2 * s * s));
const angDiff = (a, b) => ((a - b + 540) % 360) - 180;
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PERM = new Uint8Array(512);
{
  const r = mulberry32(20240621),
    p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
function grad(h, x, y, z) {
  h &= 15;
  const u = h < 8 ? x : y,
    v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return (h & 1 ? -u : u) + (h & 2 ? -v : v);
}
function noise3(x, y, z) {
  let X = Math.floor(x),
    Y = Math.floor(y),
    Z = Math.floor(z);
  x -= X;
  y -= Y;
  z -= Z;
  X &= 255;
  Y &= 255;
  Z &= 255;
  const u = fade(x),
    v = fade(y),
    w = fade(z);
  const A = PERM[X] + Y,
    AA = PERM[A] + Z,
    AB = PERM[A + 1] + Z,
    B = PERM[X + 1] + Y,
    BA = PERM[B] + Z,
    BB = PERM[B + 1] + Z;
  return lerp(
    lerp(
      lerp(grad(PERM[AA], x, y, z), grad(PERM[BA], x - 1, y, z), u),
      lerp(grad(PERM[AB], x, y - 1, z), grad(PERM[BB], x - 1, y - 1, z), u),
      v,
    ),
    lerp(
      lerp(grad(PERM[AA + 1], x, y, z - 1), grad(PERM[BA + 1], x - 1, y, z - 1), u),
      lerp(grad(PERM[AB + 1], x, y - 1, z - 1), grad(PERM[BB + 1], x - 1, y - 1, z - 1), u),
      v,
    ),
    w,
  );
}
function fbm(x, y, oct) {
  let s = 0,
    a = 1,
    n = 0,
    f = 1;
  for (let i = 0; i < oct; i++) {
    s += a * noise3(x * f, y * f, i * 7.31 + 0.5);
    n += a;
    a *= 0.5;
    f *= 2.03;
  }
  return s / n;
}
const G8 = [1, 0, 0.7071, 0.7071, 0, 1, -0.7071, 0.7071, -1, 0, -0.7071, -0.7071, 0, -1, 0.7071, -0.7071];
function pnoise2(x, y, per, seed) {
  // tileable 2D gradient noise with integer period
  const X = Math.floor(x),
    Y = Math.floor(y),
    fx = x - X,
    fy = y - Y;
  const x0 = ((X % per) + per) % per,
    x1 = (x0 + 1) % per,
    y0 = ((Y % per) + per) % per,
    y1 = (y0 + 1) % per;
  const g = (ix, iy, dx, dy) => {
    const h = (PERM[(PERM[(ix + seed * 37) & 255] + iy + seed * 11) & 255] & 7) * 2;
    return G8[h] * dx + G8[h + 1] * dy;
  };
  const u = fade(fx),
    v = fade(fy);
  return lerp(
    lerp(g(x0, y0, fx, fy), g(x1, y0, fx - 1, fy), u),
    lerp(g(x0, y1, fx, fy - 1), g(x1, y1, fx - 1, fy - 1), u),
    v,
  );
}

export function bakeNoise() {
  const N = 128,
    ch = [0, 1, 2, 3].map(() => new Float32Array(N * N));
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = x / N,
        v = y / N,
        i = y * N + x;
      let s, a, p;
      s = 0;
      a = 1;
      p = 4;
      for (let o = 0; o < 5; o++) {
        s += a * pnoise2(u * p, v * p, p, o);
        a *= 0.5;
        p *= 2;
      }
      ch[0][i] = s;
      s = 0;
      a = 1;
      p = 16;
      for (let o = 0; o < 4; o++) {
        s += a * pnoise2(u * p, v * p, p, o + 7);
        a *= 0.55;
        p *= 2;
      }
      ch[1][i] = s;
      s = 0;
      a = 1;
      p = 3;
      for (let o = 0; o < 3; o++) {
        s += a * pnoise2(u * p, v * p, p, o + 13);
        a *= 0.45;
        p *= 2;
      }
      ch[2][i] = s;
      s = 0;
      a = 1;
      p = 6;
      for (let o = 0; o < 4; o++) {
        s += a * (1 - Math.abs(pnoise2(u * p, v * p, p, o + 19)) * 2.2);
        a *= 0.5;
        p *= 2;
      }
      ch[3][i] = s;
    }
  const d = new Uint8Array(N * N * 4),
    nd = new Uint8Array(N * N * 4),
    H = new Float32Array(N * N);
  for (let c = 0; c < 4; c++) {
    let mn = 1e9,
      mx = -1e9;
    for (const v of ch[c]) {
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
    for (let i = 0; i < N * N; i++) {
      const v = (ch[c][i] - mn) / (mx - mn);
      ch[c][i] = v;
      d[i * 4 + c] = Math.round(v * 255);
    }
  }
  for (let i = 0; i < N * N; i++) H[i] = 0.5 * ch[0][i] + 0.3 * ch[1][i] + 0.45 * ch[3][i];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x,
        xl = (x + N - 1) % N,
        xr = (x + 1) % N,
        yu = (y + N - 1) % N,
        yd = (y + 1) % N;
      let nx = -(H[y * N + xr] - H[y * N + xl]) * 9,
        ny = -(H[yd * N + x] - H[yu * N + x]) * 9,
        nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nd[i * 4] = ((nx / l) * 0.5 + 0.5) * 255;
      nd[i * 4 + 1] = ((ny / l) * 0.5 + 0.5) * 255;
      nd[i * 4 + 2] = ((nz / l) * 0.5 + 0.5) * 255;
      nd[i * 4 + 3] = 255;
    }
  const mk = (data) => {
    const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = 4;
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return [mk(d), mk(nd)];
}
const latticeCache = new Map();
function boxLattice(nx, ny, nz) {
  const key = nx + '_' + ny + '_' + nz;
  if (latticeCache.has(key)) return latticeCache.get(key);
  const map = new Map(),
    P = [],
    I = [];
  const v = (i, j, k) => {
    const kk = i + (nx + 1) * (j + (ny + 1) * k);
    let id = map.get(kk);
    if (id === undefined) {
      id = P.length / 3;
      map.set(kk, id);
      P.push((i / nx) * 2 - 1, (j / ny) * 2 - 1, (k / nz) * 2 - 1);
    }
    return id;
  };
  const quad = (a, b, c, d) => I.push(a, b, c, a, c, d);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      quad(v(i, j, nz), v(i + 1, j, nz), v(i + 1, j + 1, nz), v(i, j + 1, nz));
      quad(v(i + 1, j, 0), v(i, j, 0), v(i, j + 1, 0), v(i + 1, j + 1, 0));
    }
  for (let j = 0; j < ny; j++)
    for (let k = 0; k < nz; k++) {
      quad(v(nx, j, k + 1), v(nx, j, k), v(nx, j + 1, k), v(nx, j + 1, k + 1));
      quad(v(0, j, k), v(0, j, k + 1), v(0, j + 1, k + 1), v(0, j + 1, k));
    }
  for (let i = 0; i < nx; i++)
    for (let k = 0; k < nz; k++) {
      quad(v(i, ny, k + 1), v(i + 1, ny, k + 1), v(i + 1, ny, k), v(i, ny, k));
      quad(v(i, 0, k), v(i + 1, 0, k), v(i + 1, 0, k + 1), v(i, 0, k + 1));
    }
  const L = { P: new Float32Array(P), I: new Uint32Array(I) };
  latticeCache.set(key, L);
  return L;
}
// A weathered monolith: rounded box → taper/skew → layered noise displacement. Local frame: x width, y up (base at 0), z thickness.
function makeStone(w, h, d, o) {
  const seg = 0.155;
  const nx = clamp(Math.round(w / seg), 3, 20),
    ny = clamp(Math.round(h / seg), 3, 48),
    nz = clamp(Math.round(d / seg), 3, 14);
  const L = boxLattice(nx, ny, nz),
    n = L.P.length / 3,
    pos = new Float32Array(n * 3),
    cav = new Float32Array(n);
  const hx = w / 2,
    hy = h / 2,
    hz = d / 2,
    rad = Math.min(o.round ?? 0.3, 0.48 * Math.min(hx, hy, hz));
  const sx = o.seed * 17.13 + 1.7,
    sy = o.seed * 7.77 + 3.1,
    sz = o.seed * 29.31 + 11.9,
    amp = o.amp ?? 0.12,
    pit = o.pit ?? 0.05,
    taper = o.taper ?? 0.08;
  for (let i = 0; i < n; i++) {
    let px = L.P[i * 3] * hx,
      py = L.P[i * 3 + 1] * hy,
      pz = L.P[i * 3 + 2] * hz;
    const ix = clamp(px, -(hx - rad), hx - rad),
      iy = clamp(py, -(hy - rad), hy - rad),
      iz = clamp(pz, -(hz - rad), hz - rad);
    let dx = px - ix,
      dy = py - iy,
      dz = pz - iz;
    const l = Math.hypot(dx, dy, dz) || 1;
    dx /= l;
    dy /= l;
    dz /= l;
    px = ix + dx * rad;
    py = iy + dy * rad;
    pz = iz + dz * rad;
    const qx = px * 0.5 + sx,
      qy = py * 0.5 + sy,
      qz = pz * 0.5 + sz;
    let dsp =
      amp *
      (0.62 * noise3(qx, qy * 0.7, qz) +
        0.3 * noise3(qx * 2.3, qy * 2.3, qz * 2.3) +
        0.13 * noise3(qx * 5.6, qy * 5.6, qz * 5.6));
    const rg = 1 - Math.abs(noise3(px * 1.15 + sz, py * 0.3 + sx, pz * 1.15 + sy));
    dsp -= pit * rg * rg * rg * rg * rg;
    px += dx * dsp;
    py += dy * dsp * 0.6;
    pz += dz * dsp;
    const t = clamp((py + hy) / h, 0, 1),
      tp = 1 - taper * Math.pow(t, 1.3);
    px *= tp * (1 + (o.bulge ?? 0) * Math.sin(Math.PI * t));
    pz *= 1 - taper * 0.5 * t;
    const wob = o.wob ?? 0.075;
    px *= 1 + wob * noise3(t * 2.3 + sx, sy, 0.3);
    pz *= 1 + wob * noise3(t * 2.1 + sz, sx, 0.7);
    px += wob * hx * 1.1 * noise3(t * 1.6 + sy, 2.2, sz);
    pz += wob * hz * 0.9 * noise3(t * 1.4 + sx, 6.1, sy);
    py += (o.top ?? 0.1) * noise3(px * 0.9 + sx, pz * 0.9 + sz, 4.4) * smooth(0.72, 1, t);
    px += (o.skew ?? 0) * hx * t * t;
    pz += (o.bow ?? 0) * Math.sin(Math.PI * t) * hz;
    py += (o.slant ?? 0) * px * t * t * 0.5;
    pos[i * 3] = px;
    pos[i * 3 + 1] = py + hy;
    pos[i * 3 + 2] = pz;
    cav[i] = clamp(dsp / amp, -1, 1);
  }
  return { pos, idx: L.I, cav };
}

export function sarsen(w, h, d, seed, cap = false) {
  const { pos, idx, cav } = makeStone(w, h, d, {
    seed,
    amp: cap ? 0.075 : 0.16,
    pit: cap ? 0.03 : 0.08,
    taper: cap ? 0 : 0.06,
    round: cap ? 0.13 : 0.27,
    top: cap ? 0.03 : 0.1,
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tint = new Float32Array(pos.length);
  for (let i = 0; i < cav.length; i++) {
    const light = .76 + .24 * smooth(-.76, .24, cav[i]);
    const foot = cap ? 0 : 1 - smooth(.02, .93, pos[i*3+1]);
    tint[i*3] = light * (1 - .34 * foot);
    tint[i*3+1] = light * (1 - .28 * foot);
    tint[i*3+2] = light * (1 - .23 * foot);
  }
  g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals();
  return g;
}
export function stoneMaterial(d, sunDir, noise, detailed) {
  const [a, b] = noise;
  const uniforms = wardAtlas(d, detailed, a, b);
  function patch(mat, o) {
    mat.userData.steppe = {kind:'stone', noise:a, relief:b, uniforms};
    mat.onBeforeCompile = (sh) => {
      withAtmosphere(sh);
      Object.assign(sh.uniforms, uniforms, {
        uNoise: { value: a },
        uNoiseN: { value: b },
        uLichen: { value: 1 },
        uSunDir: { value: sunDir },
      });
      const vary = 'varying vec3 vWPos; varying vec3 vWNrm;';
      sh.vertexShader =
        vary +
        '\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvWPos=position; vWNrm=objectNormal;',
        );
      sh.fragmentShader =
        wardStoneGLSL +
        '\nuniform vec3 uSunDir; uniform mat3 normalMatrix;\n' +
        sh.fragmentShader
          .replace('#include <common>', '#include <common>\n' + o.fpars)
          .replace('#include <map_fragment>', o.fmap)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.frough)
          .replace('#include <normal_fragment_maps>', o.fnormal)
          .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=stoneGrain.a;');
    };
    return d.add(mat);
  }
  return patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }), {
    fpars: /* glsl */ `
uniform sampler2D uNoise; uniform sampler2D uNoiseN; uniform float uLichen;
vec3 sN; vec3 sB; float sRough;
vec4 tri(sampler2D t, vec3 p, vec3 b){ return texture2D(t, p.zy)*b.x + texture2D(t, p.xz)*b.y + texture2D(t, p.xy)*b.z; }
vec3 triN(sampler2D t, vec3 p, vec3 n, vec3 b, float k){
  vec3 tx = texture2D(t, p.zy).xyz*2.0 - 1.0, ty = texture2D(t, p.xz).xyz*2.0 - 1.0, tz = texture2D(t, p.xy).xyz*2.0 - 1.0;
  tx.xy *= k; ty.xy *= k; tz.xy *= k;
  tx = vec3(tx.xy + n.zy, abs(tx.z)*n.x); ty = vec3(ty.xy + n.xz, abs(ty.z)*n.y); tz = vec3(tz.xy + n.xy, abs(tz.z)*n.z);
  return normalize(tx.zyx*b.x + ty.xzy*b.y + tz.xyz*b.z);
}`,
    fmap: /* glsl */ `
  sN = normalize(vWNrm); sB = pow(abs(sN), vec3(4.0)); sB /= (sB.x + sB.y + sB.z);
  vec3 sP = vWPos;
  vec4 nL = tri(uNoise, sP*0.09, sB);
  vec4 nM = tri(uNoise, sP*0.47 + 0.31, sB);
  vec4 nS = tri(uNoise, sP*2.3 + 0.67, sB);
  vec3 rock = mix(vec3(0.225, 0.213, 0.195), vec3(0.41, 0.385, 0.34), smoothstep(0.25, 0.75, nL.r*0.55 + nM.r*0.45));
  vec4 nT = tri(uNoise, sP*8.5 + 0.13, sB);
  rock *= (0.76 + 0.5*nS.g) * (0.86 + 0.28*nT.g) * (1.0 - 0.28*smoothstep(0.66, 0.9, nT.a));
  rock *= 1.0 - 0.2*smoothstep(0.60, 0.92, nM.a);
  rock *= 1.0 - 0.3*smoothstep(0.68, 0.95, nS.a);
  float streak = texture2D(uNoise, vec2((sP.x + sP.z)*0.55, sP.y*0.045)).g;
  rock *= 0.84 + 0.32*streak;
  rock = mix(rock, rock*vec3(1.16, 0.97, 0.80), smoothstep(0.45, 0.8, nL.g)*0.8);
  float up = sN.y*0.5 + 0.5;
  float lg = smoothstep(0.50, 0.66, nL.b*0.5 + nM.b*0.5 + up*0.10) * (0.5 + 0.5*smoothstep(0.32, 0.6, nS.r));
  rock = mix(rock, vec3(0.40, 0.445, 0.35)*(0.78 + 0.45*nS.g), lg*0.6*uLichen);
  float ly = smoothstep(0.66, 0.76, nM.g*0.6 + nL.a*0.22 + nS.b*0.26) * smoothstep(0.3, 2.2, sP.y);
  rock = mix(rock, vec3(0.56, 0.43, 0.10), ly*0.36*uLichen);
  float damp = (1.0 - smoothstep(0.0, 1.6, sP.y))*0.75 + max(-sN.z, 0.0)*0.3 + smoothstep(0.55, 1.0, sN.y)*0.3;
  float mo = smoothstep(0.52, 0.8, damp*0.75 + nM.r*0.5 + nL.a*0.2 - 0.1);
  rock = mix(rock, vec3(0.085, 0.115, 0.04)*(0.7 + 0.6*nS.g), mo*0.68*uLichen);
  sRough = clamp(0.93 - 0.10*lg + 0.05*mo - 0.07*nS.a, 0.6, 1.0);
  vec4 stoneSurface=stonePaint();
  sRough*=.52+.48*stoneSurface.a;
  diffuseColor.rgb = rock*stoneSurface.rgb;`,
    frough: `roughnessFactor = sRough;`,
    specK: '0.55',
    fnormal: /* glsl */ `
  float sLit = mix(0.2, 1.0, smoothstep(-0.08, 0.3, dot(sN, uSunDir)));
  vec3 sN2 = triN(uNoiseN, vWPos*0.55, sN, sB, sLit);
  sN2 = triN(uNoiseN, vWPos*2.6 + 0.4, sN2, sB, 0.55*sLit);
  sN2 = triN(uNoiseN, vWPos*9.0 + 0.7, sN2, sB, 0.4*sLit);
  vec4 stoneGrain=stoneDetail();
  sN2=normalize(sN2+stoneGrain.xyz);
  normal = normalize(normalMatrix*sN2);`,
  });
}

export function bladeGeo(tuft) {
  const p = [],
    ix = [];
  const blade = (cx, hw, ht, lean) => {
    const b = p.length / 3,
      prof = [1, 0.82, 0.5];
    for (let s = 0; s < 3; s++) p.push(cx - hw * prof[s], (ht * s) / 3, lean, cx + hw * prof[s], (ht * s) / 3, lean);
    p.push(cx, ht, lean);
    ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4, b + 3, b + 5, b + 4, b + 4, b + 5, b + 6);
  };
  if (tuft) {
    blade(-0.24, 0.26, 1, -0.5);
    blade(0.26, 0.22, 0.7, 0.6);
  } else blade(0, 0.5, 1, 0);
  return { p: new Float32Array(p), ix };
}
