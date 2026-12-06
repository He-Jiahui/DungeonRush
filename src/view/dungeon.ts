import * as THREE from 'three';
import type { DoorDef, DungeonLayout, LightDef, PropDef, RoomDef, Vec2 } from '../core/types';
import type { QualityProfile } from './quality';
import { PartSet, makeGlowMaterial } from './parts';
import { buildProp } from './props';
import { DANGER_FILL } from './palette';
import { Disposer, clamp01, damp, hash2, mixHex, scaleHex, valueNoise } from './util';

const _c = new THREE.Color();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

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

/** greyscale flagstones: irregular slabs, mortar joints, speckle and cracks (spans 4 m) */
function drawFlagstones(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#5a5a5a';
  ctx.fillRect(0, 0, s, s);
  const rows = 6;
  const rh = s / rows;
  for (let r = 0; r < rows; r++) {
    let x = -hash2(r, 1) * rh;
    while (x < s) {
      const w = rh * (0.8 + hash2(Math.floor(x), r) * 1.1);
      const g = 168 + Math.floor(hash2(r * 31, Math.floor(x)) * 60);
      ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
      const gap = 4;
      for (const ox of [0, s, -s]) ctx.fillRect(x + gap + ox, r * rh + gap, w - gap * 2, rh - gap * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(x + gap, r * rh + gap, w - gap * 2, 3);
      x += w;
    }
  }
  for (let k = 0; k < 2600; k++) {
    const v = Math.floor(hash2(k, 5) * 90);
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.18)';
    ctx.fillRect(hash2(k, 6) * s, hash2(k, 7) * s, 2, 2);
  }
  ctx.strokeStyle = 'rgba(30,30,30,0.5)';
  ctx.lineWidth = 1.5;
  for (let k = 0; k < 9; k++) {
    let x = hash2(k, 11) * s;
    let y = hash2(k, 12) * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 5; j++) {
      x += (hash2(k, j + 20) - 0.5) * 40;
      y += (hash2(k, j + 40) - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/** greyscale masonry courses; one texture width = one cell so instanced walls tile seamlessly */
function drawBricks(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.fillStyle = '#3c3c3c';
  ctx.fillRect(0, 0, s, s);
  const courses = 8;
  const ch = s / courses;
  for (let r = 0; r < courses; r++) {
    const per = 2;
    const bw = s / per;
    const off = r % 2 ? bw / 2 : 0;
    for (let k = -1; k <= per; k++) {
      const g = 150 + Math.floor(hash2(r, k + 9) * 70);
      ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
      ctx.fillRect(k * bw + off + 3, r * ch + 3, bw - 6, ch - 6);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(k * bw + off + 3, r * ch + ch - 7, bw - 6, 4);
    }
  }
  for (let k = 0; k < 1500; k++) {
    const v = Math.floor(hash2(k, 15) * 80);
    ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.2)';
    ctx.fillRect(hash2(k, 16) * s, hash2(k, 17) * s, 2, 2);
  }
  // seep streaks run downward
  for (let k = 0; k < 6; k++) {
    const x = hash2(k, 30) * s;
    const grd = ctx.createLinearGradient(0, 0, 0, s);
    grd.addColorStop(0, 'rgba(0,0,0,0.0)');
    grd.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = grd;
    ctx.fillRect(x, 0, 6 + hash2(k, 31) * 10, s);
  }
}

interface DoorView {
  def: DoorDef;
  group: THREE.Group;
  leaf: THREE.Object3D;
  barrier: THREE.ShaderMaterial | null;
  open: number;
  height: number;
}
interface LightSlot {
  light: THREE.PointLight;
  index: number;
  fade: number;
}
interface ImpactLight {
  light: THREE.PointLight;
  energy: number;
}
export interface PortalView {
  room: RoomDef;
  pos: Vec2;
  ring: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  flare: number;
}

const AMBIENT_TYPES: Record<string, { vel: [number, number, number]; sway: number; size: number; color: number; intensity: number; stretch: number }> = {
  embers: { vel: [0.1, 0.75, 0.05], sway: 0.45, size: 0.055, color: 0xff7a2a, intensity: 3.2, stretch: 0 },
  drips: { vel: [0, -5.5, 0], sway: 0, size: 0.03, color: 0x9ad8ff, intensity: 1.3, stretch: 1 },
  motes: { vel: [0.06, 0.09, 0.04], sway: 0.6, size: 0.07, color: 0xd8e6ff, intensity: 1.4, stretch: 0 },
  snow: { vel: [0.05, -0.7, 0.02], sway: 0.5, size: 0.05, color: 0xffffff, intensity: 1.0, stretch: 0 },
  spores: { vel: [0.02, 0.22, 0.03], sway: 0.8, size: 0.06, color: 0x9dff7a, intensity: 1.5, stretch: 0 },
};

/** everything static (or door-animated) about a dungeon layout, plus its light pool and ambience */
export class DungeonView {
  readonly root = new THREE.Group();
  readonly portals: PortalView[] = [];
  readonly doors = new Map<string, DoorView>();
  private readonly d = new Disposer();
  private readonly torches: LightSlot[] = [];
  private readonly impacts: ImpactLight[] = [];
  private readonly beacon: THREE.Mesh;
  private readonly beaconMat: THREE.ShaderMaterial;
  private beaconAlpha = 0;
  private readonly beaconPos = new THREE.Vector2();
  private beaconHas = false;
  private assignTimer = 0;
  private readonly desired: number[] = [];
  private readonly layout: DungeonLayout;
  private flickerT = 0;
  private readonly ambient: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial> | null;

  constructor(layout: DungeonLayout, q: QualityProfile, time: THREE.IUniform, anisotropy: number) {
    this.layout = layout;
    const t = layout.theme;
    this.buildFloor(layout, anisotropy);
    this.buildWalls(layout, anisotropy);
    for (const door of layout.doors) this.buildDoor(door, time);
    this.buildProps(layout.props, time);
    this.buildPortals(layout.rooms);
    this.buildHalos(layout.lights, time);
    for (let i = 0; i < q.torchLights; i++) {
      const light = new THREE.PointLight(0xffffff, 0, 10, 2);
      this.root.add(light);
      this.torches.push({ light, index: -1, fade: 0 });
    }
    for (let i = 0; i < q.impactLights; i++) {
      const light = new THREE.PointLight(0xffffff, 0, 9, 2);
      this.root.add(light);
      this.impacts.push({ light, energy: 0 });
    }
    this.ambient = this.buildAmbient(t.particles, q.ambientCount, time, t.wallHeight);

    this.beaconMat = this.d.add(new THREE.ShaderMaterial({
      uniforms: { uTime: time, uAlpha: { value: 0 }, uColor: { value: new THREE.Color(mixHex(t.glow, 0xffffff, 0.25)).multiplyScalar(1.3) } },
      vertexShader: /* glsl */ `
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uAlpha; uniform vec3 uColor;
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main() {
          float facing = abs(dot(normalize(vN), normalize(vV)));
          float core = facing * facing;
          float h = vUv.y;
          float fade = pow(clamp(1.0 - h, 0.0, 1.0), 1.6) * smoothstep(0.0, 0.04, h);
          float bands = 0.75 + 0.25 * sin(h * 40.0 - uTime * 3.0);
          float a = core * fade * bands * uAlpha * 0.3;
          gl_FragColor = vec4(uColor, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }));
    this.beacon = new THREE.Mesh(this.d.add(new THREE.CylinderGeometry(0.55, 0.55, 14, 20, 1, true).translate(0, 7, 0)), this.beaconMat);
    this.beacon.visible = false;
    this.beacon.renderOrder = 22;
    this.root.add(this.beacon);
  }

  private buildFloor(L: DungeonLayout, anisotropy: number): void {
    const cs = L.cell;
    const isFloor = (c: number, r: number): boolean => c >= 0 && r >= 0 && c < L.cols && r < L.rows && L.tiles[r * L.cols + c] === 1;
    const doorCells = new Set<number>();
    for (const d of L.doors) for (const i of d.cells) doorCells.add(i);
    const cells: number[] = [];
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) if (isFloor(c, r) || doorCells.has(r * L.cols + c)) cells.push(r * L.cols + c);
    const n = cells.length;
    const pos = new Float32Array(n * 12);
    const nor = new Float32Array(n * 12);
    const uv = new Float32Array(n * 8);
    const col = new Float32Array(n * 12);
    const idx = new Uint32Array(n * 6);
    const base = new THREE.Color(L.theme.floor);
    const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
    cells.forEach((i, k) => {
      const c = i % L.cols;
      const r = Math.floor(i / L.cols);
      const tint = (0.82 + 0.28 * valueNoise(c * 0.13, r * 0.13)) * (0.94 + 0.1 * hash2(c, r));
      for (let j = 0; j < 4; j++) {
        const [dx, dz] = corners[j];
        const x = L.origin.x + (c + dx) * cs;
        const z = L.origin.z + (r + dz) * cs;
        const o = k * 12 + j * 3;
        pos[o] = x; pos[o + 1] = 0; pos[o + 2] = z;
        nor[o + 1] = 1;
        uv[k * 8 + j * 2] = x / 4;
        uv[k * 8 + j * 2 + 1] = z / 4;
        // contact darkening where the corner touches a wall / void cell
        const cc = c + dx;
        const rr = r + dz;
        let open = 0;
        for (const [ox, oz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if (isFloor(cc + ox, rr + oz) || doorCells.has((rr + oz) * L.cols + cc + ox)) open++;
        const ao = 0.5 + 0.5 * (open / 4);
        col[o] = base.r * tint * ao;
        col[o + 1] = base.g * tint * ao;
        col[o + 2] = base.b * tint * ao;
      }
      const v = k * 4;
      idx.set([v, v + 2, v + 1, v, v + 3, v + 2], k * 6);
    });
    const geo = this.d.add(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    const tex = this.d.add(canvasTexture(512, drawFlagstones, anisotropy));
    const mat = this.d.add(new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.88, metalness: 0.02 }));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    this.root.add(mesh);
  }

  private buildWalls(L: DungeonLayout, anisotropy: number): void {
    const cs = L.cell;
    const H = L.theme.wallHeight;
    const list: number[] = [];
    for (let r = 0; r < L.rows; r++) {
      for (let c = 0; c < L.cols; c++) {
        if (L.tiles[r * L.cols + c] !== 2) continue;
        let border = false;
        for (let dr = -1; dr <= 1 && !border; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const cc = c + dc;
            const rr = r + dr;
            if (cc >= 0 && rr >= 0 && cc < L.cols && rr < L.rows && L.tiles[rr * L.cols + cc] === 1) { border = true; break; }
          }
        }
        if (border) list.push(r * L.cols + c);
      }
    }
    if (list.length === 0) return;
    const geo = this.d.add(new THREE.BoxGeometry(cs, H, cs));
    const p = geo.getAttribute('position');
    const nrm = geo.getAttribute('normal');
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / cs + 0.5;
      const y = (p.getY(i) + H / 2) / 2;
      const z = p.getZ(i) / cs + 0.5;
      if (Math.abs(nrm.getX(i)) > 0.5) uv.setXY(i, z, y);
      else if (Math.abs(nrm.getZ(i)) > 0.5) uv.setXY(i, x, y);
      else uv.setXY(i, x, z);
    }
    geo.translate(0, H / 2, 0);
    const tex = this.d.add(canvasTexture(256, drawBricks, anisotropy));
    const mat = this.d.add(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.0 }));
    const walls = new THREE.InstancedMesh(geo, mat, list.length);
    const capGeo = this.d.add(new THREE.BoxGeometry(cs * 1.08, 0.18, cs * 1.08).translate(0, H + 0.09, 0));
    const capMat = this.d.add(new THREE.MeshStandardMaterial({ color: L.theme.trim, roughness: 0.7, metalness: 0.25 }));
    const caps = new THREE.InstancedMesh(capGeo, capMat, list.length);
    const baseGeo = this.d.add(new THREE.BoxGeometry(cs * 1.04, 0.32, cs * 1.04).translate(0, 0.16, 0));
    const baseMat = this.d.add(new THREE.MeshStandardMaterial({ color: scaleHex(L.theme.trim, 0.7), roughness: 0.8, metalness: 0.2 }));
    const bases = new THREE.InstancedMesh(baseGeo, baseMat, list.length);
    const wall = new THREE.Color(L.theme.wall);
    list.forEach((i, k) => {
      const c = i % L.cols;
      const r = Math.floor(i / L.cols);
      _m.makeTranslation(L.origin.x + (c + 0.5) * cs, 0, L.origin.z + (r + 0.5) * cs);
      walls.setMatrixAt(k, _m);
      caps.setMatrixAt(k, _m);
      bases.setMatrixAt(k, _m);
      const v = 0.78 + 0.3 * valueNoise(c * 0.21, r * 0.21) + 0.08 * hash2(c, r);
      walls.setColorAt(k, _c.copy(wall).multiplyScalar(v));
    });
    for (const m of [walls, caps, bases]) {
      m.castShadow = true;
      m.receiveShadow = true;
      m.computeBoundingSphere();
      this.root.add(m);
    }
  }

  private buildDoor(def: DoorDef, time: THREE.IUniform): void {
    const L = this.layout;
    const H = L.theme.wallHeight;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const i of def.cells) {
      const c = i % L.cols;
      const r = Math.floor(i / L.cols);
      minX = Math.min(minX, L.origin.x + c * L.cell);
      maxX = Math.max(maxX, L.origin.x + (c + 1) * L.cell);
      minZ = Math.min(minZ, L.origin.z + r * L.cell);
      maxZ = Math.max(maxZ, L.origin.z + (r + 1) * L.cell);
    }
    let cx = def.pos.x;
    let cz = def.pos.z;
    let width = def.width;
    let yaw = def.yaw + Math.PI / 2;
    let depth = 0.6;
    if (Number.isFinite(minX)) {
      cx = (minX + maxX) / 2;
      cz = (minZ + maxZ) / 2;
      const wx = maxX - minX;
      const wz = maxZ - minZ;
      if (wx !== wz) {
        yaw = wx > wz ? 0 : Math.PI / 2;
        width = Math.max(wx, wz);
        depth = Math.min(wx, wz);
      }
    }
    const group = new THREE.Group();
    group.position.set(cx, 0, cz);
    group.rotation.y = yaw;
    const trim = L.theme.trim;
    const ps = new PartSet();
    for (const sx of [-1, 1]) ps.add(new THREE.BoxGeometry(0.55, H * 1.04, Math.max(0.7, depth * 0.9)), trim, [sx * (width / 2 + 0.1), H * 0.52, 0]);
    ps.add(new THREE.BoxGeometry(width + 0.8, 0.45, Math.max(0.7, depth * 0.9)), trim, [0, H * 1.02, 0]);
    const posts = ps.build().body;
    if (posts) {
      const mesh = new THREE.Mesh(this.d.add(posts), this.d.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.3 })));
      mesh.castShadow = true;
      group.add(mesh);
    }
    const leaf = new THREE.Group();
    group.add(leaf);
    let barrier: THREE.ShaderMaterial | null = null;
    const h = H * 0.92;
    if (def.kind === 'arena') {
      barrier = this.d.add(new THREE.ShaderMaterial({
        uniforms: { uTime: time, uAlpha: { value: 1 }, uColor: { value: new THREE.Color(DANGER_FILL).multiplyScalar(0.9) } },
        vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uAlpha; uniform vec3 uColor; varying vec2 vUv; varying vec3 vW;
          void main() {
            float runs = pow(max(0.5 + 0.5 * sin(vUv.x * 60.0 + sin(vUv.y * 8.0 + uTime) * 2.0), 0.0), 6.0);
            float climb = pow(max(0.5 + 0.5 * cos(vUv.y * 18.0 - uTime * 3.0), 0.0), 8.0);
            float edge = smoothstep(0.0, 0.035, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
            float a = (0.12 + runs * 0.2 + climb * 0.22) * edge * uAlpha * smoothstep(1.5, 5.0, distance(cameraPosition, vW));
            gl_FragColor = vec4(uColor * (1.0 + climb), a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }));
      const plane = new THREE.Mesh(this.d.add(new THREE.PlaneGeometry(width, h).translate(0, h / 2, 0)), barrier);
      plane.renderOrder = 25;
      leaf.add(plane);
    } else {
      const lp = new PartSet();
      if (def.kind === 'boss') {
        lp.add(new THREE.BoxGeometry(width, h, 0.4), scaleHex(L.theme.wall, 0.8), [0, h / 2, 0]);
        lp.add(new THREE.BoxGeometry(width * 0.9, 0.12, 0.44), trim, [0, h * 0.2, 0]);
        lp.add(new THREE.BoxGeometry(width * 0.9, 0.12, 0.44), trim, [0, h * 0.8, 0]);
        lp.add(new THREE.TorusGeometry(Math.min(width, h) * 0.22, 0.06, 4, 24), L.theme.glow, [0, h * 0.5, 0.23], [0, 0, 0], [1, 1, 1], 2.6);
        lp.add(new THREE.TorusGeometry(Math.min(width, h) * 0.22, 0.06, 4, 24), L.theme.glow, [0, h * 0.5, -0.23], [0, 0, 0], [1, 1, 1], 2.6);
        lp.add(new THREE.OctahedronGeometry(0.3, 0), L.theme.glow, [0, h * 0.5, 0], [0, 0, 0], [1, 1.5, 1.8], 3);
      } else {
        const iron = scaleHex(mixHex(trim, 0x40444a, 0.6), 0.8);
        const bars = Math.max(3, Math.round(width / 0.42));
        for (let k = 0; k < bars; k++) {
          const x = -width / 2 + (width / bars) * (k + 0.5);
          lp.add(new THREE.CylinderGeometry(0.055, 0.055, h, 6), iron, [x, h / 2, 0]);
          lp.add(new THREE.ConeGeometry(0.09, 0.25, 6), iron, [x, 0.05, 0], [Math.PI, 0, 0]);
        }
        for (const y of [0.25, 0.6, 0.92]) lp.add(new THREE.BoxGeometry(width, 0.1, 0.1), iron, [0, h * y, 0]);
        lp.add(new THREE.BoxGeometry(width * 0.8, 0.05, 0.12), L.theme.glow, [0, h * 0.6, 0], [0, 0, 0], [1, 1, 1], 1.8);
      }
      const built = lp.build();
      if (built.body) {
        const mesh = new THREE.Mesh(this.d.add(built.body), this.d.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.55 })));
        mesh.castShadow = true;
        leaf.add(mesh);
      }
      if (built.glow) leaf.add(new THREE.Mesh(this.d.add(built.glow), this.d.add(new THREE.MeshBasicMaterial({ vertexColors: true }))));
    }
    const open = def.open ? 1 : 0;
    this.doors.set(def.id, { def, group, leaf, barrier, open, height: h });
    this.applyDoor(this.doors.get(def.id) as DoorView);
    this.root.add(group);
  }

  private applyDoor(dv: DoorView): void {
    if (dv.barrier) {
      dv.barrier.uniforms.uAlpha.value = 1 - dv.open;
      dv.leaf.scale.y = Math.max(0.001, 1 - dv.open * 0.6);
    } else {
      dv.leaf.position.y = -dv.open * dv.height * 1.02;
    }
    dv.leaf.visible = dv.open < 0.999;
  }

  private buildProps(props: PropDef[], time: THREE.IUniform): void {
    const byKind = new Map<PropDef['kind'], PropDef[]>();
    for (const p of props) {
      if (!Number.isFinite(p.pos.x + p.pos.z)) continue;
      const list = byKind.get(p.kind) ?? [];
      list.push(p);
      byKind.set(p.kind, list);
    }
    const bodyMat = this.d.add(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8, metalness: 0.12 }));
    const glowMat = this.d.add(makeGlowMaterial(time));
    for (const [kind, list] of byKind) {
      const { body, glow } = buildProp(kind, this.layout.theme);
      const meshes: THREE.InstancedMesh[] = [];
      if (body) {
        const m = new THREE.InstancedMesh(this.d.add(body), bodyMat, list.length);
        m.castShadow = true;
        m.receiveShadow = true;
        meshes.push(m);
      }
      if (glow) meshes.push(new THREE.InstancedMesh(this.d.add(glow), glowMat, list.length));
      list.forEach((p, k) => {
        const s = Number.isFinite(p.scale) && p.scale > 0 ? p.scale : 1;
        _m.compose(_p.set(p.pos.x, 0, p.pos.z), _q.setFromAxisAngle(_up, p.yaw || 0), _s.set(s, kind === 'pillar' || kind === 'chain' ? 1 : s, s));
        for (const m of meshes) m.setMatrixAt(k, _m);
      });
      for (const m of meshes) {
        m.computeBoundingSphere();
        this.root.add(m);
      }
    }
  }

  private buildPortals(rooms: RoomDef[]): void {
    const geo = this.d.add(new THREE.TorusGeometry(1.15, 0.07, 6, 36).translate(0, 1.4, 0));
    for (const room of rooms) {
      for (const pos of room.portals) {
        if (!Number.isFinite(pos.x + pos.z)) continue;
        const mat = this.d.add(new THREE.MeshBasicMaterial({ color: new THREE.Color(this.layout.theme.glow).multiplyScalar(2.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
        const ring = new THREE.Mesh(geo, mat);
        ring.position.set(pos.x, 0, pos.z);
        ring.rotation.y = Math.atan2(room.center.x - pos.x, room.center.z - pos.z);
        ring.visible = false;
        ring.renderOrder = 21;
        this.root.add(ring);
        this.portals.push({ room, pos, ring, mat, flare: 0 });
      }
    }
  }

  /** soft additive halo at every light source so each light has a visible emitter */
  private buildHalos(lights: LightDef[], time: THREE.IUniform): void {
    const valid = lights.filter((l) => Number.isFinite(l.pos.x + l.pos.z + l.height));
    if (valid.length === 0) return;
    const quad = new THREE.PlaneGeometry(1, 1);
    const geo = this.d.add(new THREE.InstancedBufferGeometry());
    geo.setIndex(quad.getIndex());
    geo.setAttribute('position', quad.getAttribute('position'));
    quad.dispose();
    const P = new Float32Array(valid.length * 4);
    const C = new Float32Array(valid.length * 3);
    valid.forEach((l, i) => {
      P.set([l.pos.x, l.height, l.pos.z, l.flicker ? 1 : 0], i * 4);
      _c.setHex(l.color);
      C.set([_c.r, _c.g, _c.b], i * 3);
    });
    geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4));
    geo.setAttribute('iCol', new THREE.InstancedBufferAttribute(C, 3));
    geo.instanceCount = valid.length;
    const mat = this.d.add(new THREE.ShaderMaterial({
      uniforms: { uTime: time },
      vertexShader: /* glsl */ `
        attribute vec4 iPos; attribute vec3 iCol; uniform float uTime;
        varying vec2 vUv; varying vec3 vCol;
        void main() {
          float fl = iPos.w > 0.5 ? 0.85 + 0.15 * sin(uTime * 9.3 + iPos.x) * sin(uTime * 3.7 + iPos.z) : 1.0;
          vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec3 p = iPos.xyz + (r * position.x + u * position.y) * 1.5 * fl;
          vUv = position.xy * 2.0; vCol = iCol * fl;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv; varying vec3 vCol;
        void main() {
          float r2 = dot(vUv, vUv);
          float a = exp(-5.0 * r2) * 0.55 + exp(-60.0 * r2) * 1.2;
          gl_FragColor = vec4(vCol * 1.6, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 19;
    this.root.add(mesh);
  }

  private buildAmbient(kind: string | undefined, count: number, time: THREE.IUniform, wallHeight: number): THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial> | null {
    const T = kind ? AMBIENT_TYPES[kind] : undefined;
    if (!T || count <= 0) return null;
    const quad = new THREE.PlaneGeometry(1, 1);
    const geo = this.d.add(new THREE.InstancedBufferGeometry());
    geo.setIndex(quad.getIndex());
    geo.setAttribute('position', quad.getAttribute('position'));
    quad.dispose();
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count * 4; i++) seeds[i] = hash2(i, 77);
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
    geo.instanceCount = count;
    const mat = this.d.add(new THREE.ShaderMaterial({
      uniforms: {
        uTime: time,
        uFocus: { value: new THREE.Vector3() },
        uBox: { value: new THREE.Vector3(36, wallHeight + 1.5, 36) },
        uVel: { value: new THREE.Vector3(...T.vel) },
        uSway: { value: T.sway },
        uSize: { value: T.size },
        uStretch: { value: T.stretch },
        uColor: { value: new THREE.Color(T.color).multiplyScalar(T.intensity) },
      },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime; uniform vec3 uFocus; uniform vec3 uBox; uniform vec3 uVel; uniform float uSway; uniform float uSize; uniform float uStretch;
        varying vec2 vUv; varying float vA;
        void main() {
          vec3 p = aSeed.xyz * uBox + uVel * uTime * (0.6 + 0.8 * aSeed.w);
          p.x += sin(uTime * 0.7 + aSeed.w * 40.0) * uSway;
          p.z += cos(uTime * 0.6 + aSeed.w * 30.0) * uSway;
          vec3 rel = mod(p - uFocus + uBox * 0.5, uBox) - uBox * 0.5;
          vec3 wp = vec3(uFocus.x + rel.x, mod(p.y, uBox.y), uFocus.z + rel.z);
          float edge = 1.0 - smoothstep(0.32, 0.5, max(abs(rel.x) / uBox.x, abs(rel.z) / uBox.z));
          vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          float sy = 1.0 + uStretch * 6.0;
          vec3 pos = wp + (r * position.x + u * position.y * sy) * uSize * (0.6 + aSeed.w * 0.8);
          vUv = position.xy * 2.0;
          vA = edge * (0.55 + 0.45 * sin(uTime * 2.7 + aSeed.w * 20.0)) * smoothstep(0.0, 0.6, wp.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; varying vec2 vUv; varying float vA;
        void main() {
          float a = max(0.0, 1.0 - dot(vUv, vUv)) * vA;
          gl_FragColor = vec4(uColor, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 18;
    this.root.add(mesh);
    return mesh;
  }

  /** brighten portals of a room (wave start) */
  flareRoom(roomId: string): void {
    for (const p of this.portals) if (p.room.id === roomId) p.flare = 1;
  }
  /** brighten the portal closest to pos (within 3 m); returns it */
  flareNear(pos: Vec2): PortalView | null {
    let best: PortalView | null = null;
    let bd = 9;
    for (const p of this.portals) {
      const d = (p.pos.x - pos.x) ** 2 + (p.pos.z - pos.z) ** 2;
      if (d < bd) { bd = d; best = p; }
    }
    if (best) best.flare = 1;
    return best;
  }

  punchLight(x: number, y: number, z: number, hex: number, energy: number): void {
    if (this.impacts.length === 0 || !Number.isFinite(x + y + z)) return;
    let slot = this.impacts[0];
    for (const s of this.impacts) if (s.energy < slot.energy) slot = s;
    slot.energy = Math.max(slot.energy, energy);
    slot.light.position.set(x, y, z);
    slot.light.color.setHex(hex);
  }

  update(realDt: number, simDt: number, focus: Vec2, objective: Vec2 | null, camera: THREE.Vector3): void {
    const L = this.layout;
    this.flickerT += simDt;
    // doors
    for (const dv of this.doors.values()) {
      const target = dv.def.open ? 1 : 0;
      if (dv.open !== target) {
        dv.open = target > dv.open ? Math.min(1, dv.open + realDt / 0.6) : Math.max(0, dv.open - realDt / 0.45);
        this.applyDoor(dv);
      }
    }
    // torch pool: nearest lights to the focus, re-pointed with hysteresis and cross-fades
    this.assignTimer -= realDt;
    if (this.assignTimer <= 0 && this.torches.length) {
      this.assignTimer = 0.25;
      this.desired.length = 0;
      const ranked: [number, number][] = [];
      L.lights.forEach((l, i) => {
        if (!Number.isFinite(l.pos.x + l.pos.z)) return;
        let d = (l.pos.x - focus.x) ** 2 + (l.pos.z - focus.z) ** 2;
        if (this.torches.some((t) => t.index === i)) d -= 6;
        ranked.push([d, i]);
      });
      ranked.sort((a, b) => a[0] - b[0]);
      for (let k = 0; k < Math.min(this.torches.length, ranked.length); k++) this.desired.push(ranked[k][1]);
    }
    for (const t of this.torches) {
      const wanted = t.index >= 0 && this.desired.includes(t.index);
      if (!wanted) {
        t.fade = Math.max(0, t.fade - realDt * 4);
        if (t.fade === 0) {
          const free = this.desired.find((i) => !this.torches.some((o) => o.index === i));
          t.index = free ?? -1;
          if (t.index >= 0) {
            const l = L.lights[t.index];
            t.light.position.set(l.pos.x, l.height, l.pos.z);
            t.light.color.setHex(l.color);
            t.light.distance = Math.max(2, l.radius) * 1.5;
          }
        }
      } else {
        t.fade = Math.min(1, t.fade + realDt * 3);
      }
      if (t.index >= 0) {
        const l = L.lights[t.index];
        const base = Math.max(0, Math.min(4, l.intensity)) * 0.55 * Math.max(2, l.radius) ** 2;
        let fl = 1;
        if (l.flicker) {
          const ph = t.index * 2.39996;
          fl = 1 + 0.12 * (0.45 * Math.sin(this.flickerT * 5.1 + ph) + 0.35 * Math.sin(this.flickerT * 11.3 + ph * 2) + 0.2 * Math.sin(this.flickerT * 23.7 + ph * 3));
        }
        t.light.intensity = base * fl * t.fade;
      } else {
        t.light.intensity = 0;
      }
    }
    for (const s of this.impacts) {
      s.energy *= Math.exp(-6 * realDt);
      if (s.energy < 0.01) s.energy = 0;
      s.light.intensity = s.energy * 12;
    }
    // portals
    for (const p of this.portals) {
      p.flare = Math.max(0, p.flare - realDt * 0.45);
      p.ring.visible = p.flare > 0.01;
      if (p.ring.visible) {
        p.mat.opacity = clamp01(p.flare * 1.4);
        const s = 0.6 + 0.4 * Math.min(1, (1 - p.flare) * 6 + 0.2);
        p.ring.scale.setScalar(s);
      }
    }
    // beacon cross-fades when the objective moves
    const has = !!objective && Number.isFinite(objective.x + objective.z);
    const moved = has && (!this.beaconHas || Math.hypot((objective as Vec2).x - this.beaconPos.x, (objective as Vec2).z - this.beaconPos.y) > 1.5);
    if (!has || moved) {
      this.beaconAlpha = Math.max(0, this.beaconAlpha - realDt * 3);
      if (this.beaconAlpha === 0) {
        this.beaconHas = has;
        if (has) this.beaconPos.set((objective as Vec2).x, (objective as Vec2).z);
      }
    } else {
      this.beaconAlpha = Math.min(1, this.beaconAlpha + realDt * 1.5);
      if (has) this.beaconPos.set(this.beaconPos.x + ((objective as Vec2).x - this.beaconPos.x) * damp(3, realDt), this.beaconPos.y + ((objective as Vec2).z - this.beaconPos.y) * damp(3, realDt));
    }
    // fade the pillar when the player stands on it so it never blinds the view
    const near = Math.hypot(focus.x - this.beaconPos.x, focus.z - this.beaconPos.y);
    this.beacon.visible = this.beaconHas && this.beaconAlpha > 0.01;
    this.beacon.position.set(this.beaconPos.x, 0, this.beaconPos.y);
    const camNear = Math.hypot(camera.x - this.beaconPos.x, camera.z - this.beaconPos.y);
    this.beaconMat.uniforms.uAlpha.value = this.beaconAlpha * clamp01((near - 1.5) / 4) * clamp01((camNear - 2) / 5);
    if (this.ambient) (this.ambient.material.uniforms.uFocus.value as THREE.Vector3).set(focus.x, 0, focus.z);
  }

  /** current beacon placement for the ground marker (null when hidden) */
  beaconMarker(): { x: number; z: number; alpha: number } | null {
    return this.beacon.visible ? { x: this.beaconPos.x, z: this.beaconPos.y, alpha: this.beaconAlpha } : null;
  }

  dispose(): void {
    this.root.removeFromParent();
    this.root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      if ((o as THREE.PointLight).isPointLight) (o as THREE.PointLight).dispose();
    });
    this.d.dispose();
  }
}
