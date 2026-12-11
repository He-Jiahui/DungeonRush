import * as THREE from 'three';
import type { LightLook } from './lightrig';
import type { Disposer } from './util';

/**
 * Light you can see in the air: per-fitting glare (a tight hot core, a wide soft halo and a faint horizontal streak),
 * a dusty cone of lamplight under each lantern (the lamp lighting the mist), large soft moon shafts slanting through
 * arches and tall windows, and the warm or cool spill a lit window throws on the wall and floor below it.
 *
 * Everything is additive, depth-tested and never writes depth, one instanced draw call per kind. Each kind fades with
 * the angle it is seen from (a card seen edge-on or a cone seen from straight above vanishes instead of showing its
 * shape) and with distance (nothing flares in the lens when the camera brushes past). Strengths stay under the bloom
 * threshold except the glare cores, so bloom adds a little sparkle without blowing out the courts.
 */

export interface GlareDef { x: number; y: number; z: number; color: number; /** world size of the halo (m) */ size: number; strength: number; flicker: boolean }
export interface ConeDef { x: number; y: number; z: number; /** apex to floor (m) */ height: number; radius: number; color: number; strength: number }
export interface ShaftDef { x: number; y: number; z: number; /** unit direction the light travels */ dx: number; dy: number; dz: number; length: number; width: number; color: number; strength: number }
/** a flat glow card: centre, half-extent vectors u (across) and v (away from the source; v = -1 is the bright edge) */
export interface SpillDef { x: number; y: number; z: number; ux: number; uy: number; uz: number; vx: number; vy: number; vz: number; color: number; strength: number; /** brightness at the v = -1 and v = +1 edges */ a0: number; a1: number }

const _c = new THREE.Color();

function instanced(quad: THREE.BufferGeometry, d: Disposer, count: number): THREE.InstancedBufferGeometry {
  const geo = d.add(new THREE.InstancedBufferGeometry());
  geo.setIndex(quad.getIndex());
  for (const k of Object.keys(quad.attributes)) geo.setAttribute(k, quad.getAttribute(k));
  quad.dispose();
  geo.instanceCount = count;
  return geo;
}

function colours<T extends { color: number; strength: number }>(list: T[]): Float32Array {
  const C = new Float32Array(list.length * 3);
  list.forEach((g, i) => {
    _c.setHex(g.color).multiplyScalar(g.strength);
    C.set([_c.r, _c.g, _c.b], i * 3);
  });
  return C;
}

const OUT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

function additive(mat: THREE.ShaderMaterial): THREE.ShaderMaterial {
  mat.uniforms.uAttention = { value: 1 };
  mat.uniforms.uMotion = { value: 1 };
  mat.fragmentShader =
    'uniform float uAttention;\n' +
    mat.fragmentShader.replace('gl_FragColor = vec4(vCol *', 'gl_FragColor = vec4(vCol * uAttention *');
  mat.vertexShader = 'uniform float uMotion;\n' + mat.vertexShader;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.blending = THREE.AdditiveBlending;
  return mat;
}

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, order: number): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  if (order !== 3 && mat instanceof THREE.ShaderMaterial) {
    // Bound each air card in normalized screen area. Glare is centred on its lamp, cones at the
    // luminous upper section, shafts at the midpoint. Floor spill is below decals and exempt.
    const center = order === 16 ? 'mid' : order === 17 ? 'iPos.xyz-vec3(0.,iH*.22,0.)' : 'c';
    mat.uniforms.uViewport = { value: new THREE.Vector4() };
    mat.uniforms.uCardShare = { value: 1 };
    mat.vertexShader =
      'varying vec2 vBudgetCenter;\n' +
      mat.vertexShader.replace(
        'gl_Position = projectionMatrix',
        `vec4 clipCenter=projectionMatrix*viewMatrix*vec4(${center},1.);vBudgetCenter=clipCenter.xy/max(.001,clipCenter.w)*.5+.5;\n        gl_Position = projectionMatrix`,
      );
    mat.fragmentShader =
      'uniform vec4 uViewport;uniform float uCardShare;varying vec2 vBudgetCenter;\n' +
      mat.fragmentShader
        .replace(
          'void main() {',
          `void main() {
      vec2 uv=(gl_FragCoord.xy-uViewport.xy)/uViewport.zw;vec2 delta=(uv-vBudgetCenter)*vec2(uViewport.z/uViewport.w,1.);
      if(uv.y<=.6&&uCardShare<=0.)discard;float radius=sqrt(.6*uCardShare*uViewport.z/(3.14159*uViewport.w));float falloff=uv.y>.6?1.:1.-smoothstep(.65*radius,radius,max(.00001,length(delta)));
      if(falloff<=0.)discard;`,
        )
        .replace('vCol * uAttention *', 'vCol * falloff * uAttention *');
    m.onBeforeRender = (renderer) => {
      const viewport=mat.uniforms.uViewport.value;
      if(typeof renderer.getCurrentViewport === 'function')renderer.getCurrentViewport(viewport);
      else if(renderer.getRenderTarget())viewport.copy(renderer.getRenderTarget()!.viewport);
      else renderer.getViewport(viewport).multiplyScalar(renderer.getPixelRatio());
    };
  }
  m.frustumCulled = false;
  m.renderOrder = order;
  return m;
}

/** glare at every visible light fitting */
export function buildGlare(list: GlareDef[], time: THREE.IUniform, d: Disposer, lantern = false): THREE.Mesh | null {
  if (list.length === 0) return null;
  // a 2:1 card: the round halo fills the middle square, the horizontal streak runs the full width
  const geo = instanced(new THREE.PlaneGeometry(2, 1), d, list.length);
  const P = new Float32Array(list.length * 4);
  const S = new Float32Array(list.length * 2);
  list.forEach((g, i) => {
    P.set([g.x, g.y, g.z, g.flicker ? 1 : 0], i * 4);
    S.set([g.size, i * 1.618], i * 2);
  });
  geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4));
  geo.setAttribute('iSize', new THREE.InstancedBufferAttribute(S, 2));
  geo.setAttribute('iCol', new THREE.InstancedBufferAttribute(colours(list), 3));
  const mat = d.add(additive(new THREE.ShaderMaterial({
    uniforms: { uTime: time },
    vertexShader: /* glsl */ `
      attribute vec4 iPos; attribute vec2 iSize; attribute vec3 iCol; uniform float uTime;
      varying vec2 vUv; varying vec3 vCol;
      void main() {
        float fl = iPos.w > 0.5 ? 0.9 + 0.1 * uMotion * sin(uTime * 8.3 + iSize.y * 5.0) * sin(uTime * 3.1 + iSize.y) : 1.0;
        vec3 toCam = cameraPosition - iPos.xyz;
        float dist = length(toCam);
        // pulled a little toward the camera so the lantern's own glass never clips the core
        vec3 c = iPos.xyz + toCam / max(dist, 1e-3) * min(0.45, dist * 0.3);
        vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 p = c + (r * position.x + u * position.y) * iSize.x;
        vUv = position.xy * 2.0;
        // fade out as the lens closes in, so a lamp the camera brushes past never floods the frame
        vCol = iCol * fl * smoothstep(1.2, 4.0, dist);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vCol;
      void main() {
        float r2 = dot(vUv, vUv);
        float core = exp(-r2 * 70.0) * 2.4;
        float halo = exp(-r2 * 7.0) * 0.32 + 0.1 / (1.0 + r2 * 30.0) * (1.0 - smoothstep(0.5, 1.0, r2));
        float streak = exp(-vUv.y * vUv.y * 600.0) * exp(-vUv.x * vUv.x * 1.4) * 0.22;
        // adapted from zalo/LanternTown/web/engine/lite.js at 35caee91a7f8f2bbebe07b7da8265c80dc333ca6
        float a = ${lantern ? 'max(0.,exp(-r2*5.)-.0067)*.18 + exp(-r2*98.)*3.2' : 'core + halo + streak'};
        gl_FragColor = vec4(vCol * a, 1.0);
        ${OUT}
      }`,
  })));
  return mesh(geo, mat, 19);
}

/** a soft dusty cone of lamplight under each lantern */
export function buildCones(list: ConeDef[], d: Disposer): THREE.Mesh | null {
  if (list.length === 0) return null;
  // unit cone: apex ring at y = 0, base at y = -1 (open, no caps)
  const base = new THREE.CylinderGeometry(0.08, 1, 1, 18, 1, true).translate(0, -0.5, 0);
  const geo = instanced(base, d, list.length);
  const P = new Float32Array(list.length * 4);
  const H = new Float32Array(list.length);
  list.forEach((c, i) => {
    P.set([c.x, c.y, c.z, c.radius], i * 4);
    H[i] = c.height;
  });
  geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4));
  geo.setAttribute('iH', new THREE.InstancedBufferAttribute(H, 1));
  geo.setAttribute('iCol', new THREE.InstancedBufferAttribute(colours(list), 3));
  const mat = d.add(additive(new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute vec4 iPos; attribute float iH; attribute vec3 iCol;
      varying vec3 vCol; varying float vT; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 p = iPos.xyz + vec3(position.x * iPos.w, position.y * iH, position.z * iPos.w);
        vT = -position.y;
        vN = normalize(vec3(normal.x, normal.y * iPos.w / max(iH, 0.1), normal.z));
        vec3 toCam = cameraPosition - p;
        float dist = length(toCam);
        vV = toCam / max(dist, 1e-3);
        // fades: close to the lens, far away, and from high above (the cone's shape would show)
        vec3 axisV = normalize(cameraPosition - iPos.xyz);
        float above = 1.0 - smoothstep(0.55, 0.92, axisV.y);
        vCol = iCol * smoothstep(2.0, 6.0, dist) * (1.0 - smoothstep(45.0, 80.0, dist)) * above;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vT; varying vec3 vN; varying vec3 vV;
      void main() {
        // face-on parts of the cone (its middle as seen) are dense, the silhouette edges thin out to nothing
        float facing = abs(dot(normalize(vN), normalize(vV)));
        float a = pow(clamp(facing, 0.0, 1.0), 1.6) * pow(clamp(1.0 - vT, 0.0, 1.0), 1.2) * smoothstep(0.0, 0.12, vT) * (1.0 - smoothstep(0.7, 0.98, vT));
        gl_FragColor = vec4(vCol * a, 1.0);
        ${OUT}
      }`,
    side: THREE.DoubleSide,
  })));
  return mesh(geo, mat, 17);
}

/** large soft shafts of moonlight: cylindrical billboards around the direction the light travels */
export function buildShafts(list: ShaftDef[], time: THREE.IUniform, d: Disposer): THREE.Mesh | null {
  if (list.length === 0) return null;
  const geo = instanced(new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, 0.5, 0), d, list.length);
  const O = new Float32Array(list.length * 4);
  const A = new Float32Array(list.length * 4);
  list.forEach((s, i) => {
    O.set([s.x, s.y, s.z, s.width], i * 4);
    A.set([s.dx, s.dy, s.dz, s.length], i * 4);
  });
  geo.setAttribute('iO', new THREE.InstancedBufferAttribute(O, 4));
  geo.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4));
  geo.setAttribute('iCol', new THREE.InstancedBufferAttribute(colours(list), 3));
  const mat = d.add(additive(new THREE.ShaderMaterial({
    uniforms: { uTime: time },
    vertexShader: /* glsl */ `
      attribute vec4 iO; attribute vec4 iA; attribute vec3 iCol;
      varying vec2 vUv; varying vec3 vCol; varying float vSeed;
      void main() {
        vec3 axis = normalize(iA.xyz);
        vec3 mid = iO.xyz + axis * iA.w * 0.5;
        vec3 toCam = normalize(cameraPosition - mid);
        vec3 side = cross(axis, toCam);
        float sl = length(side);
        side = sl > 1e-4 ? side / sl : vec3(1.0, 0.0, 0.0);
        // widen toward the floor a little: the opening's light spreads
        float w = iO.w * (1.0 + 0.35 * position.y);
        vec3 p = iO.xyz + axis * iA.w * position.y + side * w * position.x;
        vUv = vec2(position.x * 2.0, position.y);
        float dist = length(cameraPosition - p);
        // edge-on (looking along the shaft) and near-lens fades
        float edge = smoothstep(0.15, 0.55, sl);
        vCol = iCol * edge * smoothstep(6.0, 20.0, dist) * (1.0 - smoothstep(90.0, 160.0, dist));
        vSeed = iO.x * 0.37 + iO.z * 0.71;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv; varying vec3 vCol; varying float vSeed;
      void main() {
        float across = 1.0 - smoothstep(0.25, 1.0, abs(vUv.x));
        // a few soft streaks along the shaft that drift slowly, like dust turning in the light
        float st = 0.7 + 0.18 * sin(vUv.x * 7.0 + vSeed + uTime * 0.13) + 0.12 * sin(vUv.x * 17.0 - vSeed * 2.0 - uTime * 0.21);
        float along = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y)) * (1.0 - 0.45 * vUv.y);
        gl_FragColor = vec4(vCol * across * along * st, 1.0);
        ${OUT}
      }`,
    side: THREE.DoubleSide,
  })));
  return mesh(geo, mat, 16);
}

/** flat glow cards: a lit window's spill on the wall below it and the floor in front of it */
export function buildSpill(list: SpillDef[], d: Disposer): THREE.Mesh | null {
  if (list.length === 0) return null;
  const geo = instanced(new THREE.PlaneGeometry(2, 2), d, list.length);
  const Cn = new Float32Array(list.length * 3);
  const U = new Float32Array(list.length * 3);
  const V = new Float32Array(list.length * 3);
  const F = new Float32Array(list.length * 2);
  list.forEach((s, i) => {
    Cn.set([s.x, s.y, s.z], i * 3);
    U.set([s.ux, s.uy, s.uz], i * 3);
    V.set([s.vx, s.vy, s.vz], i * 3);
    F.set([s.a0, s.a1], i * 2);
  });
  geo.setAttribute('iF', new THREE.InstancedBufferAttribute(F, 2));
  geo.setAttribute('iC', new THREE.InstancedBufferAttribute(Cn, 3));
  geo.setAttribute('iU', new THREE.InstancedBufferAttribute(U, 3));
  geo.setAttribute('iV', new THREE.InstancedBufferAttribute(V, 3));
  geo.setAttribute('iCol', new THREE.InstancedBufferAttribute(colours(list), 3));
  const mat = d.add(additive(new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute vec3 iC; attribute vec3 iU; attribute vec3 iV; attribute vec3 iCol; attribute vec2 iF;
      varying vec2 vUv; varying vec3 vCol; varying vec2 vF;
      void main() {
        vec3 p = iC + iU * position.x * 0.5 + iV * position.y * 0.5;
        vUv = position.xy;
        vCol = iCol;
        vF = iF;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vCol; varying vec2 vF;
      void main() {
        // v runs 0 at the source edge (brightness a0) to 1 at the far edge (a1)
        float u = abs(vUv.x);
        float v = vUv.y * 0.5 + 0.5;
        float a = (1.0 - smoothstep(0.3, 1.0, u)) * mix(vF.x, vF.y, clamp(v, 0.0, 1.0));
        gl_FragColor = vec4(vCol * a, 1.0);
        ${OUT}
      }`,
    // cards face either way (a floor card is wound facing down)
    side: THREE.DoubleSide,
  })));
  return mesh(geo, mat, 3);
}

/** the shaft colour for a theme: the moon key, paled toward white, at the look's shaft strength */
export function shaftColour(look: LightLook): number {
  _c.setHex(look.keyColor).lerp(new THREE.Color(0xffffff), 0.3);
  return _c.getHex();
}
