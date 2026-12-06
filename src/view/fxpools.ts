import * as THREE from 'three';
import { PartSet } from './parts';
import { GLSL_NOISE } from './util';

/** immediate-mode pool of meshes sharing one geometry; each mesh owns a material clone */
export class MeshPool {
  readonly meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];
  private used = 0;
  constructor(parent: THREE.Object3D, n: number, private readonly geo: THREE.BufferGeometry, private readonly base: THREE.ShaderMaterial, time: THREE.IUniform, renderOrder: number) {
    for (let i = 0; i < n; i++) {
      const mat = base.clone();
      if (mat.uniforms.uTime) mat.uniforms.uTime = time;
      const m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = renderOrder;
      parent.add(m);
      this.meshes.push(m);
    }
  }
  begin(): void {
    this.used = 0;
  }
  next(): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null {
    if (this.used >= this.meshes.length) return null;
    const m = this.meshes[this.used++];
    m.visible = true;
    return m;
  }
  end(): void {
    for (let i = this.used; i < this.meshes.length; i++) this.meshes[i].visible = false;
  }
  dispose(): void {
    for (const m of this.meshes) {
      m.removeFromParent();
      m.material.dispose();
    }
    this.geo.dispose();
    this.base.dispose();
  }
}

const OUT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

/** swept crescent for slashes / spins: u runs along the arc, v from inner to outer radius */
export function arcPool(parent: THREE.Object3D, n: number, time: THREE.IUniform): MeshPool {
  const geo = new THREE.PlaneGeometry(1, 1, 28, 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uHalf: { value: 1 }, uR0: { value: 0.5 }, uR1: { value: 2 }, uHead: { value: 0 }, uFade: { value: 1 }, uColor: { value: new THREE.Color() }, uTime: time },
    vertexShader: /* glsl */ `
      uniform float uHalf; uniform float uR0; uniform float uR1;
      varying vec2 vUv; varying vec3 vW;
      void main() {
        vUv = uv;
        float ang = mix(-uHalf, uHalf, uv.x);
        float r = mix(uR0, uR1, uv.y);
        vec4 wp = modelMatrix * vec4(sin(ang) * r, 0.0, cos(ang) * r, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uHead; uniform float uFade; uniform vec3 uColor;
      varying vec2 vUv; varying vec3 vW;
      void main() {
        float vNear = smoothstep(1.5, 5.0, distance(cameraPosition, vW));
        float behind = uHead - vUv.x;
        float edge = pow(clamp(vUv.y, 0.0, 1.0), 2.2);
        float body = step(0.0, behind) * (1.0 - smoothstep(0.0, 0.6, behind));
        float hb = behind / 0.07;
        float head = exp(-hb * hb) * step(-0.03, behind);
        float a = body * (0.12 + 0.5 * edge) + head * edge * 0.85;
        vec3 col = uColor * (0.8 + 1.1 * edge * head);
        gl_FragColor = vec4(col, clamp(a, 0.0, 1.0) * uFade * vNear);
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  return new MeshPool(parent, n, geo, mat, time, 30);
}

/** tube along +Z (0..1) with a hot core; placed by position + lookAt + scale (w, w, length) */
export function beamPool(parent: THREE.Object3D, n: number, time: THREE.IUniform): MeshPool {
  const geo = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color() }, uAlpha: { value: 1 }, uTime: time },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec3 vW;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAlpha; uniform float uTime;
      varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec3 vW;
      ${GLSL_NOISE}
      void main() {
        float vNear = smoothstep(2.0, 8.0, distance(cameraPosition, vW));
        float f = abs(dot(normalize(vN), normalize(vV)));
        f = min(f, 1.0);
        float core = pow(f, 6.0);
        float halo = pow(f, 1.4);
        float streak = 0.75 + 0.25 * vnoise(vec2(vUv.y * 14.0 - uTime * 7.0, vUv.x * 6.0));
        float ends = smoothstep(0.0, 0.04, vUv.y) * (1.0 - smoothstep(0.96, 1.0, vUv.y));
        vec3 col = uColor * (0.4 + 0.5 * halo) + mix(uColor, vec3(1.0), 0.25) * core * 0.4;
        gl_FragColor = vec4(col, clamp((halo * 0.3 + core * 0.7) * streak * ends * uAlpha * vNear, 0.0, 1.0));
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  return new MeshPool(parent, n, geo, mat, time, 31);
}

/** fresnel sphere shell: novas, shield/ward bubbles, interrupt flashes */
export function shellPool(parent: THREE.Object3D, n: number, time: THREE.IUniform): MeshPool {
  const geo = new THREE.IcosahedronGeometry(1, 3);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color() }, uAlpha: { value: 1 }, uPower: { value: 2.2 }, uHex: { value: 0 }, uTime: time },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vW;
      void main() {
        vP = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAlpha; uniform float uPower; uniform float uHex; uniform float uTime;
      varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vW;
      void main() {
        float vNear = smoothstep(1.5, 5.0, distance(cameraPosition, vW));
        float f = pow(clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), uPower);
        float bands = uHex > 0.5 ? 0.6 + 0.4 * step(0.5, fract(vP.y * 6.0 + uTime * 0.8)) : 1.0;
        gl_FragColor = vec4(uColor * (1.0 + f), clamp(f * bands, 0.0, 1.0) * uAlpha * vNear);
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new MeshPool(parent, n, geo, mat, time, 32);
}

/** vertical light column fading upward: spawn-ins, revives, heals, combo pillars */
export function pillarPool(parent: THREE.Object3D, n: number, time: THREE.IUniform): MeshPool {
  const geo = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, 0.5, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color() }, uAlpha: { value: 1 }, uTime: time },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAlpha; uniform float uTime;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        float vNear = smoothstep(1.5, 5.0, distance(cameraPosition, vW));
        float f = abs(dot(normalize(vN), normalize(vV)));
        float h = vUv.y;
        float a = pow(min(f, 1.0), 1.5) * pow(clamp(1.0 - h, 0.0, 1.0), 1.8) * (0.8 + 0.2 * sin(h * 30.0 - uTime * 8.0));
        gl_FragColor = vec4(uColor * (0.7 + 0.7 * (1.0 - h)), a * uAlpha * 0.75 * vNear);
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  return new MeshPool(parent, n, geo, mat, time, 29);
}

export const PROJECTILE_PRESETS = ['bolt', 'orb', 'arrow', 'wave', 'shard', 'bomb', 'axe'] as const;
export type ProjectilePreset = (typeof PROJECTILE_PRESETS)[number];

/** shared geometries for projectile presets; glow presets use an HDR basic material, solid ones a lit material */
export class ProjectileShapes {
  readonly geo: Record<ProjectilePreset, THREE.BufferGeometry>;
  readonly solid: Record<ProjectilePreset, boolean> = { bolt: false, orb: false, arrow: true, wave: false, shard: false, bomb: true, axe: true };
  constructor() {
    const arrow = new PartSet()
      .add(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 5), 0x6a4a2a, [0, 0, 0], [Math.PI / 2, 0, 0])
      .add(new THREE.ConeGeometry(0.05, 0.16, 5), 0xc8ccd0, [0, 0, 0.46], [Math.PI / 2, 0, 0])
      .add(new THREE.BoxGeometry(0.12, 0.005, 0.14), 0xe8e0d0, [0, 0, -0.34])
      .add(new THREE.BoxGeometry(0.005, 0.12, 0.14), 0xe8e0d0, [0, 0, -0.34])
      .build().body as THREE.BufferGeometry;
    const axe = new PartSet()
      .add(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5), 0x4a3424, [0, 0, 0])
      .add(new THREE.BoxGeometry(0.05, 0.3, 0.32), 0xb8bcc4, [0, 0.24, 0.14])
      .build().body as THREE.BufferGeometry;
    const bomb = new PartSet()
      .add(new THREE.SphereGeometry(0.22, 10, 8), 0x2a2622, [0, 0, 0])
      .add(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 6), 0x5a5048, [0, 0.22, 0])
      .build().body as THREE.BufferGeometry;
    this.geo = {
      bolt: new THREE.SphereGeometry(1, 10, 8).scale(0.55, 0.55, 2.0),
      orb: new THREE.IcosahedronGeometry(1, 2),
      arrow,
      wave: new THREE.TorusGeometry(1, 0.1, 4, 18, Math.PI * 0.8).rotateZ(Math.PI * 0.1).rotateX(Math.PI / 2),
      shard: new THREE.OctahedronGeometry(1, 0).scale(0.55, 0.55, 1.8),
      bomb,
      axe,
    };
  }
  dispose(): void {
    for (const k of PROJECTILE_PRESETS) this.geo[k].dispose();
  }
}
