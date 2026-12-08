import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

/** accumulates vertex-coloured primitives into one static geometry (plus an optional glow geometry) */
export class PartSet {
  private readonly body: THREE.BufferGeometry[] = [];
  private readonly glow: THREE.BufferGeometry[] = [];

  /** flick marks glow vertices that sway like a flame (read by the prop glow shader) */
  add(geo: THREE.BufferGeometry, hex: number, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0], scale: [number, number, number] = [1, 1, 1], glow = 0, flick = 0): this {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.deleteAttribute('uv');
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    _m.compose(_p.set(pos[0], pos[1], pos[2]), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])), _s.set(scale[0], scale[1], scale[2]));
    g.applyMatrix4(_m);
    const n = g.getAttribute('position').count;
    const col = new Float32Array(n * 3);
    _c.setHex(hex);
    const k = glow > 0 ? glow : 1;
    for (let i = 0; i < n; i++) {
      col[i * 3] = _c.r * k;
      col[i * 3 + 1] = _c.g * k;
      col[i * 3 + 2] = _c.b * k;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (glow > 0) {
      g.setAttribute('aFlick', new THREE.BufferAttribute(new Float32Array(n).fill(flick), 1));
      this.glow.push(g);
    } else {
      this.body.push(g);
    }
    return this;
  }

  build(): { body: THREE.BufferGeometry | null; glow: THREE.BufferGeometry | null } {
    const body = this.body.length ? mergeGeometries(this.body, false) : null;
    const glow = this.glow.length ? mergeGeometries(this.glow, false) : null;
    for (const g of this.body) g.dispose();
    for (const g of this.glow) g.dispose();
    this.body.length = 0;
    this.glow.length = 0;
    return { body, glow };
  }
}

/** additive-ish emissive material for glow parts; flames (aFlick = 1) sway and flicker per instance */
export function makeGlowMaterial(time: THREE.IUniform): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: time, uMotion: { value: 1 }, uGain: { value: 1 }, uFocus: { value: new THREE.Vector2() } },
    vertexColors: true,
    vertexShader: /* glsl */ `
      attribute float aFlick;
      uniform float uTime,uMotion,uGain;uniform vec2 uFocus;
      varying vec3 vCol;
      void main() {
        vec3 p = position;
        float seed = 0.0;
        #ifdef USE_INSTANCING
          vec4 ip = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          seed = ip.x * 1.7 + ip.z * 3.1;
        #endif
        float f = aFlick*uMotion;
        float h = max(p.y - 0.8, 0.0);
        p.x += f * sin(uTime * 9.0 + seed + p.y * 6.0) * 0.08 * h;
        p.z += f * cos(uTime * 7.3 + seed + p.y * 5.0) * 0.08 * h;
        p.y += f * 0.06 * sin(uTime * 13.0 + seed) * h;
        vCol = color * (1.0 + f * 0.3 * sin(uTime * 11.0 + seed * 2.0));
        vec4 wp = vec4(p, 1.0);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        float dist=length((modelMatrix*wp).xz-uFocus);vCol=min(vCol,vec3(2.))*mix(uGain,1.,smoothstep(19.,21.,dist));
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCol;
      void main() {
        gl_FragColor = vec4(vCol, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
