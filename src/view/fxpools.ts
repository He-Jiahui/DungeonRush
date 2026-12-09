import * as THREE from 'three';
import { createCrystalGeometry } from './vfx/vendor/crystal';
import { PartSet } from './parts';
import { GLSL_NOISE } from './util';
import { PROJECTILE_PRESETS, type ProjectilePreset } from './presets';

export { PROJECTILE_PRESETS, type ProjectilePreset };

/** immediate-mode pool of meshes sharing one geometry; each mesh owns a material clone */
export class MeshPool {
  readonly meshes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];
  private used = 0;
  private attached = 0;
  constructor(private readonly parent: THREE.Object3D, n: number, private readonly geo: THREE.BufferGeometry, private readonly base: THREE.ShaderMaterial, time: THREE.IUniform, renderOrder: number) {
    for (let i = 0; i < n; i++) {
      const mat = base.clone();
      if (mat.uniforms.uTime) mat.uniforms.uTime = time;
      const m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = renderOrder;
      this.meshes.push(m);
    }
  }
  begin(): void {
    this.used = 0;
  }
  next(): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null {
    if (this.used >= this.meshes.length) return null;
    const m = this.meshes[this.used++];
    if (this.used > this.attached) {
      this.parent.add(m);
      this.attached = this.used;
    }
    m.visible = true;
    return m;
  }
  end(): void {
    while (this.attached > this.used) {
      const mesh = this.meshes[--this.attached];
      mesh.visible = false;
      mesh.removeFromParent();
    }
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
    blending: THREE.NormalBlending,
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
    blending: THREE.NormalBlending,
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
    blending: THREE.NormalBlending,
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
    blending: THREE.NormalBlending,
  });
  return new MeshPool(parent, n, geo, mat, time, 29);
}

/**
 * thin flat ring in the local XZ plane (radius 1 at scale 1): halos, muzzle rings at a casting hand, rising hallow rings.
 * uTicks > 0 cuts it into that many plates (bulwark); the band is drawn just inside radius 1.
 */
export function ringPool(parent: THREE.Object3D, n: number, time: THREE.IUniform): MeshPool {
  const geo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color() }, uAlpha: { value: 1 }, uWidth: { value: 0.12 }, uTicks: { value: 0 }, uSpin: { value: 0 }, uTime: time },
    vertexShader: /* glsl */ `
      varying vec2 vL; varying vec3 vW;
      void main() {
        vL = position.xz;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAlpha; uniform float uWidth; uniform float uTicks; uniform float uSpin; uniform float uTime;
      varying vec2 vL; varying vec3 vW;
      void main() {
        float vNear = smoothstep(1.2, 4.0, distance(cameraPosition, vW));
        float d = length(vL);
        float c = 1.0 - uWidth;
        float aa = max(fwidth(d), 1e-4);
        float band = 1.0 - smoothstep(uWidth - aa, uWidth + aa, abs(d - c));
        float halo = exp(-pow((d - c) / (uWidth * 2.5), 2.0)) * 0.35;
        float plates = 1.0;
        if (uTicks > 0.5) {
          float ang = atan(vL.x, vL.y) / 6.2831853 + uTime * uSpin;
          plates = step(0.22, fract(ang * uTicks)) ;
        }
        float a = (band * plates + halo * plates) * uAlpha * vNear * step(d, 1.0);
        if (a < 0.002) discard;
        gl_FragColor = vec4(uColor * (1.0 + 0.6 * band), clamp(a, 0.0, 1.0));
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
  return new MeshPool(parent, n, geo, mat, time, 33);
}

/**
 * jagged lightning ribbon from uA to uB: a camera-facing strip whose rows are kicked sideways by uOff (one offset per
 * row, written by the caller so branches can start exactly on the bolt; the end rows stay pinned). One draw per bolt.
 */
export const BOLT_SEG = 12;
export function boltPool(parent: THREE.Object3D, n: number, time: THREE.IUniform): MeshPool {
  const geo = new THREE.PlaneGeometry(1, 1, 1, BOLT_SEG);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3(0, 1, 0) }, uWidth: { value: 0.1 },
      uOff: { value: Array.from({ length: BOLT_SEG + 1 }, () => new THREE.Vector3()) },
      uColor: { value: new THREE.Color() }, uAlpha: { value: 1 }, uTime: time,
    },
    vertexShader: /* glsl */ `
      #define SEG ${BOLT_SEG}.0
      uniform vec3 uA; uniform vec3 uB; uniform float uWidth; uniform vec3 uOff[${BOLT_SEG + 1}];
      varying float vX; varying vec3 vW;
      void main() {
        float t = position.y + 0.5;
        float i = floor(t * SEG + 0.5);
        vec3 dir = uB - uA;
        float L = max(length(dir), 1e-4);
        vec3 fwd = dir / L;
        vec3 c = uA + dir * t + uOff[int(i)];
        vec3 side = normalize(cross(fwd, normalize(cameraPosition - c)) + vec3(1e-5));
        float taper = 0.45 + 0.55 * sqrt(sin(3.14159 * clamp(t, 0.0, 1.0)));
        vec3 wp = c + side * position.x * uWidth * taper;
        vX = position.x * 2.0;
        vW = wp;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAlpha;
      varying float vX; varying vec3 vW;
      void main() {
        float vNear = smoothstep(1.2, 4.0, distance(cameraPosition, vW));
        float x = min(abs(vX), 1.0);
        float core = 1.0 - smoothstep(0.0, 0.32, x);
        float halo = pow(1.0 - x, 2.2);
        vec3 col = uColor * (0.6 + 0.8 * halo) + vec3(1.0) * core * 0.8;
        float a = clamp((halo * 0.5 + core) * uAlpha * vNear, 0.0, 1.0);
        if (a < 0.002) discard;
        gl_FragColor = vec4(col, a);
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
  return new MeshPool(parent, n, geo, mat, time, 34);
}

/** shared geometries for projectile presets; glow presets use an HDR basic material, solid ones a lit material */
export class ProjectileShapes {
  readonly geo: Record<ProjectilePreset, THREE.BufferGeometry>;
  readonly solid: Record<ProjectilePreset, boolean> = {
    bolt: false, orb: false, arrow: true, wave: false, shard: false, bomb: true, axe: true,
    arcane_bolt: false, frost_shard: false, fire_lance: false, holy_bolt: false, hammer: true, dagger: true,
    ember_flick: false, brimstone: false, hunt_arrow: true, barbed_arrow: false, gale_spark: false,
  };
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
    // a thrown warhammer (spun end over end about X) and a thrown knife
    const hammer = new PartSet()
      .add(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 5), 0x4a3424, [0, -0.06, 0])
      .add(new THREE.BoxGeometry(0.34, 0.2, 0.2), 0xd8c07a, [0, 0.26, 0])
      .add(new THREE.BoxGeometry(0.36, 0.06, 0.06), 0xfff0b8, [0, 0.26, 0])
      .add(new THREE.ConeGeometry(0.05, 0.14, 4), 0xd8c07a, [0, 0.43, 0])
      .build().body as THREE.BufferGeometry;
    const dagger = new PartSet()
      .add(new THREE.BoxGeometry(0.05, 0.02, 0.36), 0xd0d8d0, [0, 0, 0.12])
      .add(new THREE.BoxGeometry(0.14, 0.025, 0.03), 0x3a4030, [0, 0, -0.07])
      .add(new THREE.BoxGeometry(0.03, 0.03, 0.12), 0x2a2620, [0, 0, -0.14])
      .build().body as THREE.BufferGeometry;
    // the ranged classes: a cinder teardrop, a lumpy brimstone ball, a fletched hunting arrow, a long barbed shaft of light,
    // a crackling three-axis spark
    const brimstone = new PartSet()
      .add(new THREE.IcosahedronGeometry(1, 1), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 0.92, 1.1])
      .add(new THREE.IcosahedronGeometry(0.55, 0), 0xffffff, [0.55, 0.32, -0.35])
      .add(new THREE.IcosahedronGeometry(0.5, 0), 0xffffff, [-0.5, -0.3, -0.42])
      .add(new THREE.IcosahedronGeometry(0.42, 0), 0xffffff, [0.1, -0.55, 0.45])
      .build().body as THREE.BufferGeometry;
    const huntArrow = new PartSet()
      .add(new THREE.CylinderGeometry(0.018, 0.018, 0.86, 5), 0x5a4028, [0, 0, 0], [Math.PI / 2, 0, 0])
      .add(new THREE.ConeGeometry(0.055, 0.2, 4), 0xd0d4d8, [0, 0, 0.52], [Math.PI / 2, 0, 0], [1, 1, 0.5])
      .add(new THREE.BoxGeometry(0.13, 0.006, 0.17), 0xa8d878, [0, 0, -0.34], [0, 0, 0])
      .add(new THREE.BoxGeometry(0.13, 0.006, 0.17), 0xa8d878, [0, 0, -0.34], [0, 0, Math.PI / 3])
      .add(new THREE.BoxGeometry(0.13, 0.006, 0.17), 0xe8f0d0, [0, 0, -0.34], [0, 0, -Math.PI / 3])
      .build().body as THREE.BufferGeometry;
    const barbed = new PartSet()
      .add(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 5), 0xffffff, [0, 0, 0], [Math.PI / 2, 0, 0])
      .add(new THREE.ConeGeometry(0.1, 0.38, 4), 0xffffff, [0, 0, 0.92], [Math.PI / 2, 0, 0], [1, 1, 0.45])
      .add(new THREE.ConeGeometry(0.035, 0.2, 3), 0xffffff, [0.08, 0, 0.72], [-Math.PI / 2, 0, -0.5])
      .add(new THREE.ConeGeometry(0.035, 0.2, 3), 0xffffff, [-0.08, 0, 0.72], [-Math.PI / 2, 0, 0.5])
      .add(new THREE.BoxGeometry(0.24, 0.01, 0.3), 0xffffff, [0, 0, -0.62])
      .add(new THREE.BoxGeometry(0.01, 0.24, 0.3), 0xffffff, [0, 0, -0.62])
      .build().body as THREE.BufferGeometry;
    const spark = new PartSet()
      .add(new THREE.OctahedronGeometry(1, 0), 0xffffff, [0, 0, 0], [0, 0, 0], [0.22, 0.22, 1.7])
      .add(new THREE.OctahedronGeometry(1, 0), 0xffffff, [0, 0, 0], [0.4, 0, 0], [0.2, 1.3, 0.2])
      .add(new THREE.OctahedronGeometry(1, 0), 0xffffff, [0, 0, 0], [0, 0.5, 0.3], [1.2, 0.18, 0.18])
      .add(new THREE.OctahedronGeometry(0.42, 0), 0xffffff, [0, 0, 0])
      .build().body as THREE.BufferGeometry;
    this.geo = {
      bolt: new THREE.SphereGeometry(1, 10, 8).scale(0.55, 0.55, 2.0),
      orb: new THREE.IcosahedronGeometry(1, 2),
      arrow,
      wave: new THREE.TorusGeometry(1, 0.1, 4, 18, Math.PI * 0.8).rotateZ(Math.PI * 0.1).rotateX(Math.PI / 2),
      shard: createCrystalGeometry({ seed: 3 }).translate(0, -0.5, 0).scale(1.1, 3.6, 1.1).rotateX(Math.PI / 2),
      bomb,
      axe,
      // the later classes: a faceted arcane quill-bolt, a long ice splinter, a flame lance (tip forward), a holy gem
      arcane_bolt: new THREE.OctahedronGeometry(1, 0).scale(0.45, 0.45, 1.6),
      frost_shard: createCrystalGeometry({ seed: 7 }).translate(0, -0.5, 0).scale(0.62, 3.6, 0.62).rotateX(Math.PI / 2),
      fire_lance: new THREE.ConeGeometry(0.42, 2.6, 7).rotateX(Math.PI / 2),
      holy_bolt: new THREE.OctahedronGeometry(1, 0).scale(0.5, 0.5, 0.9),
      hammer,
      dagger,
      ember_flick: new THREE.IcosahedronGeometry(1, 1).scale(0.55, 0.55, 1.35),
      brimstone,
      hunt_arrow: huntArrow,
      barbed_arrow: barbed,
      gale_spark: spark,
    };
  }
  dispose(): void {
    for (const k of PROJECTILE_PRESETS) this.geo[k].dispose();
  }
}
