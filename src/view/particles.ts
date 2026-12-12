import * as THREE from 'three';

export interface EmitSpec {
  life: number;
  size: number;
  /** m/s² downward (negative rises) */
  gravity: number;
  /** exponential velocity drag per second */
  drag: number;
  /** size multiplier reached at end of life */
  growth: number;
  /** screen-space velocity stretch (0 = round) */
  stretch: number;
  /** 0 soft dot, 1 hard spark */
  shape: number;
  /** intensity / opacity multiplier */
  alpha: number;
}

export const SPARK: EmitSpec = { life: 0.32, size: 0.07, gravity: 9, drag: 2.5, growth: 0.4, stretch: 0.06, shape: 1, alpha: 2.2 };
export const MOTE: EmitSpec = { life: 0.9, size: 0.12, gravity: -1.2, drag: 1.2, growth: 0.5, stretch: 0, shape: 0, alpha: 1.4 };
export const GLOW: EmitSpec = { life: 0.18, size: 1.1, gravity: 0, drag: 0, growth: 1.6, stretch: 0, shape: 0, alpha: 1.6 };
export const EMBER: EmitSpec = { life: 0.8, size: 0.06, gravity: -2.2, drag: 1.5, growth: 0.3, stretch: 0.03, shape: 1, alpha: 2 };
export const DUST: EmitSpec = { life: 0.9, size: 0.45, gravity: -0.3, drag: 2.6, growth: 3, stretch: 0, shape: 0, alpha: 0.42 };
export const SHARD: EmitSpec = { life: 0.7, size: 0.12, gravity: 12, drag: 1.2, growth: 0.6, stretch: 0.02, shape: 1, alpha: 0.9 };

const VERT = /* glsl */ `
attribute float aVisible;
attribute vec4 aA;
attribute vec4 aB;
attribute vec4 aC;
attribute vec4 aD;
attribute vec2 aE;
uniform float uTime;
varying vec4 vCol;
varying vec2 vUv;
varying float vShape;
void main() {
  float age = uTime - aA.w;
  float life = aB.w;
  if (aVisible < .5 || age < 0.0 || age > life || life <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vCol = vec4(0.0); return; }
  float t = age / life;
  float k = aD.z;
  float dragF = k > 1e-4 ? (1.0 - exp(-k * age)) / k : age;
  vec3 pos = aA.xyz + aB.xyz * dragF;
  pos.y -= 0.5 * aD.y * age * age;
  vec3 vel = aB.xyz * exp(-k * age);
  vel.y -= aD.y * age;
  float size = aD.x * mix(1.0, aD.w, t);
  vec4 mv = viewMatrix * vec4(pos, 1.0);
  vec2 corner = position.xy;
  vec2 off = corner * size;
  if (aE.x > 0.0) {
    vec2 dir = (viewMatrix * vec4(vel, 0.0)).xy;
    float sp = length(dir);
    if (sp > 1e-3) {
      dir /= sp;
      vec2 nrm = vec2(-dir.y, dir.x);
      float stretch = 1.0 + min(aE.x * sp * 10.0, 7.0);
      off = dir * corner.y * size * stretch + nrm * corner.x * size;
    }
  }
  mv.xy += off;
  gl_Position = projectionMatrix * mv;
  // fade anything right in front of the lens; cap HDR so no single particle drives bloom to white
  float near = smoothstep(1.0, 4.0, -mv.z);
  vCol = vec4(min(aC.rgb, vec3(2.5)), aC.a * (1.0 - smoothstep(0.55, 1.0, t)) * near);
  vUv = corner * 2.0;
  vShape = aE.y;
}
`;
const FRAG = /* glsl */ `
varying vec4 vCol;
varying vec2 vUv;
varying float vShape;
void main() {
  float r = length(vUv);
  float soft = pow(max(0.0, 1.0 - r), 2.0);
  float spark = step(0.5, vShape);
  float facet = mix(r, abs(vUv.x) + abs(vUv.y), 0.72);
  float hard = 1.0 - smoothstep(0.25, 1.0, facet);
  float a = mix(soft, hard, spark) * vCol.a;
  if (a < 0.002) discard;
  float core = (1.0 - smoothstep(0.06, 0.38, facet)) * spark;
  float peak = max(max(vCol.r, vCol.g), vCol.b);
  gl_FragColor = vec4(mix(vCol.rgb, vec3(peak), 0.18 * core), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** ring buffer of particles; overflow overwrites the oldest. Positions are solved in the vertex shader. */
export class ParticleSystem {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private readonly cap: number;
  private readonly visible: THREE.InstancedBufferAttribute;
  private alive = new Set<number>();
  private classes: Uint8Array;
  priority = 6;
  private readonly point = new THREE.Vector3();
  private head = 0;
  private dirtyFrom = -1;
  private dirtyCount = 0;
  private readonly a: THREE.InstancedBufferAttribute;
  private readonly b: THREE.InstancedBufferAttribute;
  private readonly c: THREE.InstancedBufferAttribute;
  private readonly d: THREE.InstancedBufferAttribute;
  private readonly e: THREE.InstancedBufferAttribute;
  private readonly time: THREE.IUniform;
  /** emission scale from quality */
  scale = 1;

  constructor(capacity: number, additive: boolean, time: THREE.IUniform) {
    this.cap = capacity;
    this.classes = new Uint8Array(capacity);
    this.time = time;
    const quad = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.setIndex(quad.getIndex());
    geo.setAttribute('position', quad.getAttribute('position'));
    const mk = (size: number): THREE.InstancedBufferAttribute => {
      const attr = new THREE.InstancedBufferAttribute(new Float32Array(capacity * size), size);
      // flush() and limitCoverage() mark the changed attributes. r185 uploads
      // DynamicDrawUsage buffers again even when their version has not changed.
      attr.setUsage(THREE.StreamDrawUsage);
      return attr;
    };
    this.visible = mk(1);
    this.visible.array.fill(1);
    geo.setAttribute('aVisible', this.visible);
    this.a = mk(4);
    this.b = mk(4);
    this.c = mk(4);
    this.d = mk(4);
    this.e = mk(2);
    geo.setAttribute('aA', this.a);
    geo.setAttribute('aB', this.b);
    geo.setAttribute('aC', this.c);
    geo.setAttribute('aD', this.d);
    geo.setAttribute('aE', this.e);
    geo.instanceCount = 0;
    quad.dispose();
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: { uTime: time },
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = additive ? 20 : 12;
  }

  emit(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    col: THREE.Color,
    s: EmitSpec,
    lifeMul = 1,
    sizeMul = 1,
  ): void {
    if (!Number.isFinite(x + y + z + vx + vy + vz)) return;
    const i = this.head;
    this.mesh.geometry.instanceCount = Math.max(this.mesh.geometry.instanceCount, i + 1);
    this.alive.add(i);
    this.classes[i] = this.priority;
    this.head = (this.head + 1) % this.cap;
    const now = this.time.value as number;
    const A = this.a.array as Float32Array;
    const B = this.b.array as Float32Array;
    const C = this.c.array as Float32Array;
    const D = this.d.array as Float32Array;
    const E = this.e.array as Float32Array;
    A[i * 4] = x;
    A[i * 4 + 1] = y;
    A[i * 4 + 2] = z;
    A[i * 4 + 3] = now;
    B[i * 4] = vx;
    B[i * 4 + 1] = vy;
    B[i * 4 + 2] = vz;
    B[i * 4 + 3] = s.life * lifeMul;
    C[i * 4] = col.r;
    C[i * 4 + 1] = col.g;
    C[i * 4 + 2] = col.b;
    C[i * 4 + 3] = s.alpha;
    D[i * 4] = s.size * sizeMul;
    D[i * 4 + 1] = s.gravity;
    D[i * 4 + 2] = s.drag;
    D[i * 4 + 3] = s.growth;
    E[i * 2] = s.stretch;
    E[i * 2 + 1] = s.shape;
    if (this.dirtyFrom < 0) {
      this.dirtyFrom = i;
      this.dirtyCount = 1;
    } else {
      this.dirtyCount = Math.min(this.cap, this.dirtyCount + 1);
    }
  }

  /**
   * Random burst. dir (dx, dz) with bias 0..1 pushes velocities toward a direction; up adds vertical speed;
   * radius scatters spawn positions on a disc.
   */
  burst(
    x: number,
    y: number,
    z: number,
    col: THREE.Color,
    count: number,
    speed: number,
    s: EmitSpec,
    o: { up?: number; dx?: number; dz?: number; bias?: number; radius?: number; flat?: boolean } = {},
  ): void {
    const n = Math.max(0, Math.round(count * this.scale));
    const up = o.up ?? 0.4;
    const bias = o.bias ?? 0;
    for (let k = 0; k < n; k++) {
      const th = Math.random() * Math.PI * 2;
      const ph = o.flat ? 0 : Math.acos(Math.random() * 2 - 1) - Math.PI / 2;
      let vx = Math.cos(th) * Math.cos(ph);
      let vz = Math.sin(th) * Math.cos(ph);
      let vy = Math.sin(ph) * 0.6 + up;
      if (bias > 0) {
        vx = vx * (1 - bias) + (o.dx ?? 0) * bias * 1.6;
        vz = vz * (1 - bias) + (o.dz ?? 0) * bias * 1.6;
      }
      const sp = speed * (0.35 + Math.random() * 0.65);
      const r = o.radius ? Math.sqrt(Math.random()) * o.radius : 0;
      const rt = Math.random() * Math.PI * 2;
      this.emit(
        x + Math.cos(rt) * r,
        y,
        z + Math.sin(rt) * r,
        vx * sp,
        vy * sp,
        vz * sp,
        col,
        s,
        Math.min(.16 / Math.max(.01, s.life), .28 + Math.random() * .18),
        .46 + Math.random() * .42,
      );
    }
  }

  /** Test the camera-facing quad before spending screen coverage. Partially visible quads
   * keep their full area in the budget so overlap cannot underestimate the bright area. */
  limitCoverage(camera: THREE.PerspectiveCamera, g: { admitCoverage(share: number): boolean }) {
    const A = this.a.array,
      B = this.b.array,
      D = this.d.array,
      E = this.e.array,
      now = Math.fround(this.time.value);
    const projection = camera.projectionMatrix.elements;
    const scale = projection[0] * projection[5] / 2.4;
    let dirty = false;
    let anyVisible = false;
    // Confirmations precede decoration. Urgent hits bypass the brightness cap,
    // including after reusing a ring slot that previously failed admission.
    for (const decoration of [false, true])
      for (const i of this.alive) {
        const rank = this.classes[i];
        if ((rank >= 6) !== decoration) continue;
        const k = i * 4,
          age = Math.fround(now - A[k + 3]),
          life = B[k + 3];
        if (age > life || !life) {
          this.alive.delete(i);
          continue;
        }
        const drag = D[k + 2],
          f = drag > 0.0001 ? (1 - Math.exp(-drag * age)) / drag : age;
        const depth = -this.point
          .set(A[k] + B[k] * f, A[k + 1] + B[k + 1] * f - 0.5 * D[k + 1] * age * age, A[k + 2] + B[k + 2] * f)
          .applyMatrix4(camera.matrixWorldInverse).z;
        const size = D[k] * (1 + ((D[k + 3] - 1) * age) / life);
        const stretch = E[i * 2] > 0 ? 8 : 1;
        // Half-diagonal bounds either orientation of the stretched quad in eye space.
        const radius = Math.abs(size) * (stretch === 1 ? Math.SQRT1_2 : Math.sqrt(65) / 2);
        const inView = age >= 0 && depth >= camera.near && depth <= camera.far
          && Math.abs(projection[0] * this.point.x - projection[8] * depth) <= depth + projection[0] * radius
          && Math.abs(projection[5] * this.point.y - projection[9] * depth) <= depth + projection[5] * radius;
        const vis = inView && (rank < 5 || g.admitCoverage(size * size * stretch * scale / (depth * depth))) ? 1 : 0;
        if (vis) anyVisible = true;
        if (this.visible.array[i] !== vis) {
          this.visible.setX(i, vis);
          dirty = true;
        }
      }
    this.mesh.visible = anyVisible;
    if (dirty) this.visible.needsUpdate = true;
  }
  /** Update the draw range and upload the slots written since the last flush. */
  flush(): void {
    // Trim only the tail so alpha-blended particles keep their original ring order.
    // Match the shader's float precision at the final visible frame.
    const geometry = this.mesh.geometry;
    const now = Math.fround(this.time.value);
    while (geometry.instanceCount > 0) {
      const w = (geometry.instanceCount - 1) * 4 + 3;
      const life = this.b.array[w];
      if (life > 0 && Math.fround(now - this.a.array[w]) <= life) break;
      geometry.instanceCount--;
    }
    if (this.dirtyFrom < 0) return;
    const start = this.dirtyFrom;
    const count = this.dirtyCount;
    const attrs: [THREE.InstancedBufferAttribute, number][] = [
      [this.a, 4],
      [this.b, 4],
      [this.c, 4],
      [this.d, 4],
      [this.e, 2],
    ];
    for (const [attr, size] of attrs) {
      // A skipped draw leaves the previous flush queued on the attribute.
      const pendingUpload = attr.updateRanges.length > 0;
      attr.clearUpdateRanges();
      if (pendingUpload) {
        attr.addUpdateRange(0, attr.array.length);
      } else if (start + count <= this.cap) {
        attr.addUpdateRange(start * size, count * size);
      } else {
        attr.addUpdateRange(start * size, (this.cap - start) * size);
        attr.addUpdateRange(0, (start + count - this.cap) * size);
      }
      attr.needsUpdate = true;
    }
    this.dirtyFrom = -1;
    this.dirtyCount = 0;
  }

  /** forget all live particles (session change) */
  clear(): void {
    this.mesh.geometry.instanceCount = 0;
    (this.b.array as Float32Array).fill(0);
    this.b.clearUpdateRanges();
    this.b.addUpdateRange(0, this.b.array.length);
    this.b.needsUpdate = true;
    this.alive.clear();
    this.head = 0;
    this.dirtyFrom = -1;
    this.dirtyCount = 0;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
