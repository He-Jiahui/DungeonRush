import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import { moonDirection } from './atmosphere';
import { Disposer, hash2, valueNoise } from './util';

/**
 * Open-air backdrop for themes with a sky. Four pieces, all of which ignore scene fog and carry their own aerial
 * perspective, so far silhouettes stay readable against the sky instead of fading to a flat colour:
 *
 *  - the dome: a gradient sky with a moonlit cloud deck painted from value noise (four octaves of broad cumulus plus
 *    one stretched octave of cirrus, about five noise lookups per pixel), silver edges toward the moon, darker bellies,
 *    a rose-violet dusk remnant on the low wisps, stars masked by the clouds and a soft-limbed moon with a tight
 *    corona, a wide halo and a ring of lit cloud around it;
 *  - a sea of clouds below the mountain: one opaque polar-grid sheet a good way under the lowest court, its billows
 *    displaced in the vertex shader and shaded from the moon with a cheap lee-side self-shadow, fading into the very
 *    horizon colour the dome shows behind it (one shared GLSL function), so there is no hard edge;
 *  - five ridge layers rising out of that sea, each paler and hazier than the one in front, with mist pooled at their
 *    feet, and distant towers with warm lit windows at several depths.
 */

/** height (m) from the cloud-sea troughs to its highest billow tops */
export const CLOUD_AMP = 10;

/** the sky colour right at the horizon in direction d: the dome, the cloud sea and the ridges all haze toward this */
const HORIZON_GLSL = /* glsl */ `
  vec3 skyHorizon( vec3 d, vec3 hor, vec3 rose, vec3 moon, vec3 md ) {
    vec2 hz = normalize( d.xz + vec2( 1e-5 ) );
    vec2 mz = normalize( md.xz + vec2( 1e-5 ) );
    float side = dot( hz, mz ) * 0.5 + 0.5;
    // brighter toward the moon, a rose-violet remnant of dusk on the far side
    return hor * 1.3 + mix( rose * 0.08, moon * 0.12, side * side * side );
  }`;

/** 2D value noise (shared by the dome and the cloud sea) */
const NOISE_GLSL = /* glsl */ `
  float skyHash( vec2 p ) { p = fract( p * vec2( 233.34, 851.73 ) ); p += dot( p, p + 23.45 ); return fract( p.x * p.y ); }
  float skyNoise( vec2 p ) {
    vec2 i = floor( p ); vec2 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
    return mix( mix( skyHash( i ), skyHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( skyHash( i + vec2( 0.0, 1.0 ) ), skyHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
  }`;

export class SkyView {
  readonly root = new THREE.Group();
  /** unit vector toward the moon */
  readonly moonDir: THREE.Vector3;
  /** world height of the cloud-sea troughs (the billow tops reach about seaY + CLOUD_AMP) */
  readonly seaY: number;
  private readonly dome: THREE.Mesh;
  private readonly d = new Disposer();

  constructor(layout: DungeonLayout, time: THREE.IUniform, keyDir: THREE.Vector3, detail: number) {
    const sky = layout.theme.sky ?? { zenith: 0x0a1020, horizon: 0x2a3550 };
    const zen = new THREE.Color(sky.zenith);
    const hor = new THREE.Color(sky.horizon);
    this.moonDir = moonDirection(keyDir);
    const orb = sky.orb !== undefined ? new THREE.Color(sky.orb) : null;
    const moon = orb ?? new THREE.Color(0, 0, 0);
    const rose = new THREE.Color(0x6c4a78);
    let minE = 0;
    if (layout.elevation) for (const v of layout.elevation) if (Number.isFinite(v)) minE = Math.min(minE, v);
    // the retaining faces under the terraces end 16 m below the lowest floor: the troughs sit just above that, so every
    // foot is swallowed by cloud, and the billow tops stay a good 5 m under the lowest walkable court
    this.seaY = minE - 15.5;
    const shared = {
      uHor: { value: hor },
      uRose: { value: rose },
      uMoon: { value: moon },
      uMoonDir: { value: this.moonDir },
      uTime: time,
    };
    const mat = this.d.add(new THREE.ShaderMaterial({
      uniforms: {
        ...shared,
        uZen: { value: zen },
        uLow: { value: hor.clone().multiplyScalar(0.55) },
        uCloudLit: { value: new THREE.Color(0x4a5474) },
        uCloudDark: { value: new THREE.Color(0x121830) },
        uHasMoon: { value: orb ? 1 : 0 },
        uStars: { value: sky.stars === false || ['steppe','town','crag'].includes(layout.theme.style ?? '') ? 0 : 1 },
        uClouds: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_Position = p.xyww;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uLow; uniform vec3 uMoonDir; uniform vec3 uMoon; uniform vec3 uRose;
        uniform vec3 uCloudLit; uniform vec3 uCloudDark;
        uniform float uHasMoon; uniform float uStars; uniform float uTime; uniform float uClouds;
        varying vec3 vDir;
        float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        ${NOISE_GLSL}
        ${HORIZON_GLSL}
        void main() {
          vec3 d = normalize(vDir);
          float up = d.y;
          vec3 md = normalize(uMoonDir);
          float c = dot(d, md);
          float cp = max(c, 0.0);
          vec3 hz = skyHorizon(d, uHor, uRose, uMoon, md);
          vec3 col = mix(uHor, uZen, pow(clamp(up, 0.0, 1.0), 0.5));
          // the haze band: exactly skyHorizon() on the horizon line, thinning upward; below it the same haze sinks darker
          col += (hz - uHor) * exp(-max(up, 0.0) * 12.0);
          if (up < 0.0) col = mix(hz, uLow, smoothstep(0.0, -0.45, up));
          if (uHasMoon > 0.5) {
            // wide soft glow of the moon in the sky itself
            col += uMoon * (pow(cp, 6.0) * 0.03 + pow(cp, 60.0) * 0.06);
          }
          if (uStars > 0.5 && up > 0.02) {
            vec3 g = floor(d * 260.0);
            float s = h3(g);
            float star = step(0.9965, s) * smoothstep(0.02, 0.3, up);
            float tw = 0.65 + 0.35 * sin(uTime * (1.5 + 3.0 * fract(s * 91.0)) + s * 40.0);
            vec3 f = fract(d * 260.0) - 0.5;
            float pt = smoothstep(0.38, 0.0, length(f));
            col += vec3(0.85, 0.9, 1.0) * star * pt * tw * (0.6 + 1.4 * fract(s * 13.0)) * (1.0 - pow(cp, 30.0));
          }
          if (uHasMoon > 0.5) {
            // the disc: soft limb, a little limb darkening and faint maria; then a tight corona
            float R = 0.026;
            float ang = acos(clamp(c, -1.0, 1.0));
            float r = ang / R;
            if (r < 1.6) {
              vec3 t = normalize(cross(md, vec3(0.0, 1.0, 0.0)));
              vec3 b = cross(t, md);
              vec2 mp = vec2(dot(d, t), dot(d, b)) / R;
              float disc = 1.0 - smoothstep(0.9, 1.02, r);
              float limb = 0.62 + 0.38 * sqrt(max(0.0, 1.0 - r * r));
              float mar = 0.78 + 0.22 * skyNoise(mp * 2.4 + 3.7);
              col += uMoon * disc * limb * mar * 3.4;
            }
            col += uMoon * (exp(-max(ang - R, 0.0) / (R * 0.55)) * 0.45 + exp(-ang * 7.0) * 0.07);
          }
          if (uClouds > 0.0 && up > -0.03) {
            // the deck: a plane projection of the view ray, so clouds shrink and crowd toward the horizon
            vec2 p = d.xz / (up + 0.16) * 0.85;
            vec2 w = vec2(uTime * 0.006, uTime * 0.0022);
            vec2 q = p + w;
            float n = skyNoise(q) * 0.5;
            q = mat2(0.8, 0.6, -0.6, 0.8) * q * 2.03 + 1.7; n += skyNoise(q) * 0.25;
            q = mat2(0.8, 0.6, -0.6, 0.8) * q * 2.01 + 3.1; n += skyNoise(q) * 0.125;
            q = mat2(0.8, 0.6, -0.6, 0.8) * q * 2.02 + 5.3; n += skyNoise(q) * 0.0625;
            n /= 0.9375;
            float cum = smoothstep(0.43, 0.74, n);
            float dens = smoothstep(0.58, 0.9, n);
            // cirrus: one octave stretched along the wind into long streaks
            vec2 sp = vec2(dot(p, vec2(0.94, 0.34)) * 0.2, dot(p, vec2(-0.34, 0.94)) * 2.4) + w * 1.7;
            float cir = smoothstep(0.52, 0.92, skyNoise(sp)) * (1.0 - cum);
            // thin parts (edges) catch the moon; thick bellies stay dark navy
            float edge = clamp(cum * (1.0 - dens) * 2.2, 0.0, 1.0);
            float near = pow(cp, 70.0) * 0.7 + pow(cp, 10.0) * 0.1;
            vec3 cc = mix(uCloudLit, uCloudDark, dens);
            cc += uMoon * edge * (0.025 + near * 0.4);
            cc += uMoon * near * 0.1 * (1.0 - dens);
            // a dusk remnant: low wisps go rose-violet, most on the side away from the moon
            vec2 hzd = normalize(d.xz + vec2(1e-5));
            float away = 1.0 - (dot(hzd, normalize(md.xz + vec2(1e-5))) * 0.5 + 0.5);
            float low = 1.0 - smoothstep(0.02, 0.34, up);
            cc = mix(cc, uRose * (0.4 + 0.5 * edge), low * (0.1 + 0.32 * away));
            vec3 ci = mix(uCloudLit * 1.1, uRose * 0.8, low * 0.5) + uMoon * near * 0.25;
            float fade = smoothstep(-0.02, 0.09, up) * uClouds;
            // near the horizon the deck sinks into the haze band instead of ending on a line
            vec3 sink = mix(hz, col, smoothstep(0.0, 0.12, up));
            cc = mix(sink, cc, smoothstep(0.0, 0.1, up));
            col = mix(col, ci, cir * 0.5 * fade);
            col = mix(col, cc, cum * 0.94 * fade);
          }
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }));
    this.dome = new THREE.Mesh(this.d.add(new THREE.SphereGeometry(10, 48, 24)), mat);
    // the sky draws after the opaque scene (dome last): depth testing then skips every sky pixel a wall or floor covers
    this.dome.renderOrder = 10;
    this.dome.frustumCulled = false;
    this.dome.visible = layout.dungeonId !== 'dg.moonwake'; // the town panorama supplies its visible sky
    this.root.add(this.dome);
    this.buildSea(layout, shared, detail);
    this.buildFar(layout, shared, detail);
  }

  /** the sea of clouds: one opaque sheet a polar grid wide, denser near the citadel where it is seen up close */
  private buildSea(L: DungeonLayout, shared: Record<string, THREE.IUniform>, detail: number): void {
    const cx = L.origin.x + (L.cols * L.cell) / 2;
    const cz = L.origin.z + (L.rows * L.cell) / 2;
    const rings = detail > 0 ? 60 : 40;
    const segs = detail > 0 ? 176 : 112;
    const r0 = 12;
    const r1 = 820;
    const pos = new Float32Array((rings * segs) * 3);
    let k = 0;
    for (let i = 0; i < rings; i++) {
      const r = r0 * Math.pow(r1 / r0, i / (rings - 1));
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        pos[k++] = cx + Math.sin(a) * r;
        pos[k++] = 0;
        pos[k++] = cz + Math.cos(a) * r;
      }
    }
    const idx: number[] = [];
    for (let i = 0; i < rings - 1; i++) {
      for (let j = 0; j < segs; j++) {
        const a = i * segs + j;
        const b = i * segs + ((j + 1) % segs);
        const c = a + segs;
        const d = b + segs;
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = this.d.add(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, this.seaY, cz), r1 + 20);
    const mat = this.d.add(new THREE.ShaderMaterial({
      uniforms: {
        ...shared,
        uSeaY: { value: this.seaY },
        uAmp: { value: CLOUD_AMP },
        uTop: { value: new THREE.Color(0x76809e) },
        uTrough: { value: new THREE.Color(0x101334) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uSeaY; uniform float uAmp;
        varying vec3 vW; varying vec3 vN; varying float vH;
        ${NOISE_GLSL}
        float field(vec2 p, float far) {
          vec2 q = p * 0.016 + vec2(uTime * 0.0032, uTime * 0.0011);
          float n = skyNoise(q) * 0.6 + skyNoise(q * 2.13 + 7.1) * 0.28;
          // a third octave only close in, where the grid is fine enough to carry it
          n += (skyNoise(q * 3.1 + 13.7) - 0.5) * 0.26 * far;
          // rounded billow tops, flat-ish troughs
          n = clamp(n, 0.0, 1.0);
          return 1.0 - (1.0 - n) * (1.0 - n);
        }
        void main() {
          vec3 w = (modelMatrix * vec4(position, 1.0)).xyz;
          float far = 1.0 - smoothstep(150.0, 400.0, length(w.xz - cameraPosition.xz));
          float h = field(w.xz, far);
          float e = 3.0;
          float hx = field(w.xz + vec2(e, 0.0), far);
          float hz = field(w.xz + vec2(0.0, e), far);
          w.y = uSeaY + uAmp * h;
          vN = normalize(vec3(-(hx - h) * uAmp / e, 1.0, -(hz - h) * uAmp / e));
          vH = h;
          vW = w;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uHor; uniform vec3 uRose; uniform vec3 uMoon; uniform vec3 uMoonDir; uniform vec3 uTop; uniform vec3 uTrough;
        uniform float uTime;
        varying vec3 vW; varying vec3 vN; varying float vH;
        ${NOISE_GLSL}
        ${HORIZON_GLSL}
        void main() {
          vec3 md = normalize(uMoonDir);
          vec3 nrm = normalize(vN);
          vec3 ray = vW - cameraPosition;
          float dist = length(ray);
          vec3 v = ray / max(dist, 1e-3);
          // small puffs on the billows, and the same puffs a step toward the moon: higher there means we are in their lee
          vec2 q = vW.xz * 0.06 + vec2(uTime * 0.012, uTime * 0.005);
          // cauliflower puffs: folded noise gives rounded cells with tight creases between them
          float dn = abs(skyNoise(q) * 2.0 - 1.0);
          dn = sqrt(dn);
          dn = dn * 0.65 + skyNoise(q * 2.3 + 3.1) * 0.35;
          float dl = skyNoise(q + normalize(md.xz + vec2(1e-5)) * 0.45);
          float shade = clamp((dl - dn) * 2.2, 0.0, 1.0);
          float detail = 1.0 - smoothstep(120.0, 380.0, dist);
          // slopes exaggerated for shading: the raking moon picks out every billow
          vec3 sn = normalize(vec3(nrm.x * 2.0, nrm.y, nrm.z * 2.0));
          float lam = clamp(dot(sn, md) * 0.8 + 0.3, 0.0, 1.0);
          float lit = lam * (1.0 - 0.55 * shade * detail) * mix(1.0, 0.72 + 0.4 * dn, detail);
          float height = clamp(vH * 0.9 + (dn - 0.5) * 0.35 * detail, 0.0, 1.0);
          vec3 col = mix(uTrough, uTop, smoothstep(0.1, 1.0, height * 0.5 + lit * 0.65));
          col *= 0.5 + 0.75 * lit;
          // a little rose-violet in the shadowed troughs, a moonlit sheen on the tops looking toward the moon
          col = mix(col, uRose * 0.5, (1.0 - lit) * (1.0 - height) * 0.18);
          vec2 vz = normalize(v.xz + vec2(1e-5));
          float fwd = pow(max(dot(vz, normalize(md.xz + vec2(1e-5))), 0.0), 5.0);
          col += uMoon * fwd * lit * height * 0.12 * smoothstep(40.0, 260.0, dist);
          // aerial perspective into exactly the horizon colour the dome shows behind it
          vec3 hz = skyHorizon(v, uHor, uRose, uMoon, md);
          float fade = 1.0 - exp(-max(dist - 60.0, 0.0) / 420.0);
          fade = max(fade, smoothstep(520.0, 820.0, dist));
          col = mix(col, hz, fade);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      fog: false,
    }));
    const sea = new THREE.Mesh(geo, mat);
    sea.renderOrder = 8;
    this.root.add(sea);
  }

  /** ridge layers and distant towers, built once around the map centre */
  private buildFar(L: DungeonLayout, shared: Record<string, THREE.IUniform>, detail: number): void {
    const cx = L.origin.x + (L.cols * L.cell) / 2;
    const cz = L.origin.z + (L.rows * L.cell) / 2;
    const seaTop = this.seaY + CLOUD_AMP * 0.7;
    const foot = this.seaY - 6;
    const pos: number[] = [];
    const col: number[] = [];
    const haze: number[] = [];
    const mist: number[] = [];
    const push = (x: number, y: number, z: number, c: THREE.Color, h: number, m: number): void => {
      pos.push(x, y, z);
      col.push(c.r, c.g, c.b);
      haze.push(h);
      mist.push(m);
    };
    const quad = (a: number[], b: number[], cc: number[], d: number[], ca: THREE.Color, cb: THREE.Color, h: number, m: number): void => {
      push(a[0], a[1], a[2], ca, h, m); push(b[0], b[1], b[2], ca, h, m); push(cc[0], cc[1], cc[2], cb, h, m);
      push(a[0], a[1], a[2], ca, h, m); push(cc[0], cc[1], cc[2], cb, h, m); push(d[0], d[1], d[2], cb, h, m);
    };
    const moonFlat = new THREE.Vector2(this.moonDir.x, this.moonDir.z).normalize();
    // nearest first: each farther layer is taller, paler and hazier (aerial perspective), all rising out of the sea
    const layers = [
      { r: 300, lo: -4, hi: 20, haze: 0.16, seed: 3, f: 5.5 },
      { r: 400, lo: 2, hi: 40, haze: 0.34, seed: 11, f: 4.6 },
      { r: 510, lo: 8, hi: 64, haze: 0.5, seed: 19, f: 3.9 },
      { r: 630, lo: 16, hi: 92, haze: 0.64, seed: 27, f: 3.2 },
      { r: 760, lo: 28, hi: 128, haze: 0.76, seed: 35, f: 2.6 },
    ];
    const segs = 120 + 80 * detail;
    const dark = new THREE.Color(0x0b1124);
    const c0 = new THREE.Color();
    const c1 = new THREE.Color();
    const crestOf: ((a: number) => number)[] = [];
    for (const R of layers) {
      const crest = (a: number): number => {
        const x = Math.cos(a) * R.f;
        const z = Math.sin(a) * R.f;
        const ridged = 1 - Math.abs(valueNoise(x + R.seed, z - R.seed) * 2 - 1);
        const roll = valueNoise(x * 2.3 + 40 + R.seed, z * 2.3 - 17);
        const fine = valueNoise(x * 7.1 + 9, z * 7.1 + R.seed);
        const h = Math.pow(ridged, 1.8) * 0.62 + roll * 0.3 + fine * 0.08;
        return seaTop + R.lo + (R.hi - R.lo) * h;
      };
      crestOf.push(crest);
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const y0 = crest(a0);
        const y1 = crest(a1);
        // faces turned away from the moon are front-lit and a shade lighter; slopes catch it a little more
        const out = Math.sin((a0 + a1) / 2) * moonFlat.x + Math.cos((a0 + a1) / 2) * moonFlat.y;
        const lit = Math.max(0, -out) * 0.55 + Math.max(0, (y1 - y0) / (R.r * (a1 - a0))) * 0.5;
        c0.copy(dark).multiplyScalar(0.8);
        c1.copy(dark).multiplyScalar(1 + lit * 1.4);
        const p0 = [cx + Math.sin(a0) * R.r, foot, cz + Math.cos(a0) * R.r];
        const p1 = [cx + Math.sin(a1) * R.r, foot, cz + Math.cos(a1) * R.r];
        quad(p0, p1, [p1[0], y1, p1[2]], [p0[0], y0, p0[2]], c0, c1, R.haze, 1);
      }
    }
    // distant towers on the nearer ridges (a few deeper too), each with a warm lit window or two facing the citadel
    const towers = 16;
    const stone = new THREE.Color(0x141a2e);
    const top = new THREE.Color(0x232c48);
    const warm = new THREE.Color(0xffb060).multiplyScalar(2.2);
    for (let k = 0; k < towers; k++) {
      const li = k % 3 === 2 ? 2 : k % 2;
      const R = layers[li];
      const a = (k / towers) * Math.PI * 2 + (hash2(k, 4) - 0.5) * 0.3;
      const r = R.r - 14;
      const x = cx + Math.sin(a) * r;
      const z = cz + Math.cos(a) * r;
      const w = 3 + hash2(k, 6) * 3.5 + li;
      const y0 = foot;
      const y1 = crestOf[li](a) + 10 + hash2(k, 7) * 28 + li * 6;
      const hgt = y1 - y0;
      const sides = 6;
      for (let s = 0; s < sides; s++) {
        const b0 = (s / sides) * Math.PI * 2;
        const b1 = ((s + 1) / sides) * Math.PI * 2;
        const q0 = [x + Math.sin(b0) * w, y0, z + Math.cos(b0) * w];
        const q1 = [x + Math.sin(b1) * w, y0, z + Math.cos(b1) * w];
        quad(q0, q1, [q1[0], y1, q1[2]], [q0[0], y1, q0[2]], stone, top, R.haze, 1);
        // spire
        const sp = y1 + Math.min(30, hgt * 0.35) * (0.6 + hash2(k, 10) * 0.6);
        push(q0[0], y1, q0[2], top, R.haze, 0); push(q1[0], y1, q1[2], top, R.haze, 0); push(x, sp, z, top, R.haze, 0);
      }
      // lit windows facing the map centre
      const fx = Math.sin(a + Math.PI);
      const fz = Math.cos(a + Math.PI);
      const wins = 1 + (hash2(k, 11) > 0.45 ? 1 : 0);
      for (let n = 0; n < wins; n++) {
        const wx = x + fx * (w * 0.95);
        const wz = z + fz * (w * 0.95);
        const ry = y1 - 6 - n * 9 - hash2(k, 9 + n) * 4;
        const ww = 0.9 + li * 0.35;
        const sx = -fz * ww;
        const sz = fx * ww;
        quad([wx - sx, ry, wz - sz], [wx + sx, ry, wz + sz], [wx + sx, ry + 2.6 + li, wz + sz], [wx - sx, ry + 2.6 + li, wz - sz], warm, warm, R.haze * 0.45, 0);
      }
    }
    const geo = this.d.add(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aHaze', new THREE.Float32BufferAttribute(haze, 1));
    geo.setAttribute('aMist', new THREE.Float32BufferAttribute(mist, 1));
    const mat = this.d.add(new THREE.ShaderMaterial({
      uniforms: {
        ...shared,
        uSeaTop: { value: seaTop },
        uMistLit: { value: new THREE.Color(0x3e4664) },
      },
      vertexShader: /* glsl */ `
        attribute float aHaze; attribute float aMist;
        varying vec3 vCol; varying vec3 vW; varying float vHaze; varying float vMist;
        void main() {
          vCol = color; vHaze = aHaze; vMist = aMist;
          vec4 w = modelMatrix * vec4(position, 1.0);
          vW = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uHor; uniform vec3 uRose; uniform vec3 uMoon; uniform vec3 uMoonDir; uniform vec3 uMistLit; uniform float uSeaTop;
        varying vec3 vCol; varying vec3 vW; varying float vHaze; varying float vMist;
        ${HORIZON_GLSL}
        void main() {
          vec3 v = normalize(vW - cameraPosition);
          vec3 hz = skyHorizon(v, uHor, uRose, uMoon, normalize(uMoonDir));
          vec3 col = mix(vCol, hz, vHaze);
          // mist pooled at the feet: the cloud sea's own moonlit haze climbing the lower slopes
          float m = smoothstep(uSeaTop + 26.0, uSeaTop - 2.0, vW.y) * vMist;
          col = mix(col, mix(hz, uMistLit, 0.55), m * 0.92);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      vertexColors: true,
      side: THREE.DoubleSide,
      fog: false,
    }));
    const far = new THREE.Mesh(geo, mat);
    far.frustumCulled = false;
    far.renderOrder = 9;
    this.root.add(far);
  }

  /** keep the dome centred on the camera (it is drawn at infinite depth) */
  update(camera: THREE.Vector3): void {
    this.dome.position.copy(camera);
  }

  dispose(): void {
    this.root.removeFromParent();
    this.d.dispose();
  }
}
