import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import { Disposer, hash2, scaleHex, valueNoise } from './util';

/**
 * Open-air backdrop for themes with a sky: a gradient dome with stars and a moon (HDR disc + soft halo, so the bloom
 * picks it up without a flat sticker look), a far ridge of mountains, a few distant towers and a dark valley floor far
 * below the instance. Everything here ignores scene fog and carries its own aerial perspective, so far silhouettes stay
 * readable against the sky instead of fading to a flat colour.
 */
export class SkyView {
  readonly root = new THREE.Group();
  /** unit vector toward the moon */
  readonly moonDir: THREE.Vector3;
  private readonly dome: THREE.Mesh;
  private readonly d = new Disposer();

  constructor(layout: DungeonLayout, time: THREE.IUniform, keyDir: THREE.Vector3, detail: number) {
    const sky = layout.theme.sky ?? { zenith: 0x0a1020, horizon: 0x2a3550 };
    const zen = new THREE.Color(sky.zenith);
    const hor = new THREE.Color(sky.horizon);
    // the moon hangs lower than the shadow-casting key so it is actually on screen from a third-person camera
    const flat = new THREE.Vector2(keyDir.x, keyDir.z).normalize();
    const el = 0.42;
    this.moonDir = new THREE.Vector3(flat.x * Math.cos(el), Math.sin(el), flat.y * Math.cos(el)).normalize();
    const orb = sky.orb !== undefined ? new THREE.Color(sky.orb) : null;
    const mat = this.d.add(new THREE.ShaderMaterial({
      uniforms: {
        uZen: { value: zen },
        uHor: { value: hor },
        uLow: { value: new THREE.Color(scaleHex(sky.horizon, 0.35)) },
        uMoonDir: { value: this.moonDir },
        uMoon: { value: orb ?? new THREE.Color(0, 0, 0) },
        uHasMoon: { value: orb ? 1 : 0 },
        uStars: { value: sky.stars === false ? 0 : 1 },
        uTime: time,
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_Position = p.xyww;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uLow; uniform vec3 uMoonDir; uniform vec3 uMoon;
        uniform float uHasMoon; uniform float uStars; uniform float uTime;
        varying vec3 vDir;
        float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        void main() {
          vec3 d = normalize(vDir);
          float up = d.y;
          vec3 col = mix(uHor, uZen, pow(clamp(up, 0.0, 1.0), 0.55));
          col = mix(col, uLow, smoothstep(0.0, -0.25, up));
          // a faint band of brighter haze right on the horizon
          col += uHor * 0.35 * exp(-abs(up) * 18.0);
          if (uHasMoon > 0.5) {
            float c = dot(d, normalize(uMoonDir));
            float disc = smoothstep(0.9983, 0.9987, c);
            float halo = pow(max(c, 0.0), 160.0) * 0.6 + pow(max(c, 0.0), 14.0) * 0.14;
            // a few darker maria so the disc reads as a body, not a lamp
            vec3 m = d - uMoonDir * c;
            float mar = 0.8 + 0.2 * sin(m.x * 420.0 + 1.3) * sin(m.y * 330.0 + m.z * 300.0);
            col += uMoon * (disc * 3.2 * mar + halo);
          }
          if (uStars > 0.5 && up > 0.02) {
            vec3 g = floor(d * 260.0);
            float s = h3(g);
            float star = step(0.9965, s) * smoothstep(0.02, 0.25, up);
            float tw = 0.65 + 0.35 * sin(uTime * (1.5 + 3.0 * fract(s * 91.0)) + s * 40.0);
            vec3 f = fract(d * 260.0) - 0.5;
            float pt = smoothstep(0.38, 0.0, length(f));
            col += vec3(0.85, 0.9, 1.0) * star * pt * tw * (0.6 + 1.4 * fract(s * 13.0));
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
    this.dome.renderOrder = -10;
    this.dome.frustumCulled = false;
    this.root.add(this.dome);
    this.buildFar(layout, hor, zen, detail);
  }

  /** mountains, distant towers and the valley floor, built once around the map centre */
  private buildFar(L: DungeonLayout, hor: THREE.Color, zen: THREE.Color, detail: number): void {
    const cx = L.origin.x + (L.cols * L.cell) / 2;
    const cz = L.origin.z + (L.rows * L.cell) / 2;
    let minE = 0;
    if (L.elevation) for (const v of L.elevation) if (Number.isFinite(v)) minE = Math.min(minE, v);
    const base = minE - 70;
    const pos: number[] = [];
    const col: number[] = [];
    const c = new THREE.Color();
    const push = (x: number, y: number, z: number, hex: THREE.Color): void => {
      pos.push(x, y, z);
      col.push(hex.r, hex.g, hex.b);
    };
    const quad = (a: number[], b: number[], cc: number[], d: number[], ca: THREE.Color, cb: THREE.Color): void => {
      push(a[0], a[1], a[2], ca); push(b[0], b[1], b[2], ca); push(cc[0], cc[1], cc[2], cb);
      push(a[0], a[1], a[2], ca); push(cc[0], cc[1], cc[2], cb); push(d[0], d[1], d[2], cb);
    };
    // two ridge lines: the nearer one darker, the farther one closer to the sky colour (aerial perspective)
    const ridges = [
      { r: 560, h: 95, k: 0.55, tint: 0.5, seed: 3 },
      { r: 470, h: 70, k: 0.8, tint: 0.28, seed: 11 },
    ];
    const segs = 96 + 64 * detail;
    for (const R of ridges) {
      const foot = new THREE.Color().copy(hor).multiplyScalar(0.2);
      const crest = new THREE.Color().copy(hor).lerp(zen, 0.3).multiplyScalar(R.tint + 0.15);
      foot.lerp(hor, R.tint * 0.5);
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const h = (a: number): number => {
          const u = a * 6 + R.seed;
          return R.h * (0.35 + 0.65 * Math.pow(valueNoise(u, R.seed) * 0.7 + valueNoise(u * 3.1, R.seed + 5) * 0.3, 1.4)) + 20;
        };
        const p0 = [cx + Math.sin(a0) * R.r, base, cz + Math.cos(a0) * R.r];
        const p1 = [cx + Math.sin(a1) * R.r, base, cz + Math.cos(a1) * R.r];
        const t0 = [p0[0], base + 70 + h(a0), p0[2]];
        const t1 = [p1[0], base + 70 + h(a1), p1[2]];
        quad(p0, p1, t1, t0, foot, crest);
      }
    }
    // distant towers on outcrops: plain prisms with a spire, a warm lit window or two
    const towers = 11;
    const stone = new THREE.Color().copy(hor).multiplyScalar(0.55);
    const top = new THREE.Color().copy(hor).lerp(zen, 0.4).multiplyScalar(0.7);
    const warm = new THREE.Color(0xffb060).multiplyScalar(1.6);
    for (let k = 0; k < towers; k++) {
      const a = (k / towers) * Math.PI * 2 + hash2(k, 4) * 0.5;
      const r = 340 + hash2(k, 5) * 100;
      const x = cx + Math.sin(a) * r;
      const z = cz + Math.cos(a) * r;
      const w = 3.5 + hash2(k, 6) * 4;
      const hgt = 25 + hash2(k, 7) * 35;
      const y0 = base + 45 + hash2(k, 8) * 30;
      const y1 = y0 + hgt;
      const sides = 6;
      for (let s = 0; s < sides; s++) {
        const b0 = (s / sides) * Math.PI * 2;
        const b1 = ((s + 1) / sides) * Math.PI * 2;
        const q0 = [x + Math.sin(b0) * w, y0, z + Math.cos(b0) * w];
        const q1 = [x + Math.sin(b1) * w, y0, z + Math.cos(b1) * w];
        quad(q0, q1, [q1[0], y1, q1[2]], [q0[0], y1, q0[2]], stone, top);
        // spire
        push(q0[0], y1, q0[2], top); push(q1[0], y1, q1[2], top); push(x, y1 + hgt * 0.45, z, c.copy(top).multiplyScalar(1.2));
      }
      // one lit window facing the map centre
      const fx = Math.sin(a + Math.PI);
      const fz = Math.cos(a + Math.PI);
      const wx = x + fx * (w * 0.92);
      const wz = z + fz * (w * 0.92);
      const ry = y0 + hgt * (0.55 + hash2(k, 9) * 0.3);
      const sx = -fz * 1.6;
      const sz = fx * 1.6;
      quad([wx - sx, ry, wz - sz], [wx + sx, ry, wz + sz], [wx + sx, ry + 4, wz + sz], [wx - sx, ry + 4, wz - sz], warm, warm);
    }
    // valley floor far below: a broad dark disc so a look over the parapet finds land, not an empty void
    const floorC = new THREE.Color().copy(hor).multiplyScalar(0.16);
    const rimC = new THREE.Color().copy(hor).multiplyScalar(0.35);
    const fs = 48;
    for (let i = 0; i < fs; i++) {
      const a0 = (i / fs) * Math.PI * 2;
      const a1 = ((i + 1) / fs) * Math.PI * 2;
      push(cx, base + 10, cz, floorC);
      push(cx + Math.sin(a1) * 600, base, cz + Math.cos(a1) * 600, rimC);
      push(cx + Math.sin(a0) * 600, base, cz + Math.cos(a0) * 600, rimC);
    }
    const geo = this.d.add(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const far = new THREE.Mesh(geo, this.d.add(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })));
    far.frustumCulled = false;
    far.renderOrder = -9;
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
