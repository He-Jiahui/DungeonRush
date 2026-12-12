import {gateLeaf} from './scenes/gates';
import { prewarmOnEntry } from './scenes/assets';
import {wardWeight,lightAtMonument} from './scenes/solstice';
import type {GlyphLayer} from './billboards';
import type {ClarityGovernor} from './clarity';
import {beatMarkers} from './beatMarkers';
import {installFixtures} from './fixtures';
import { getBlueprint } from '../run/dungeons';
import { roadOverlays } from './roadOverlays';
import type { RunState } from '../core/types';
import { sealedScenery, sealedSurface } from './scenes/sealed';
import { wearMasonry } from './scenes/masonry-floor';
import { clearMasonryPath, illuminateMasonryFloor } from './scenes/masonry-bounce';
import { shrineFittings } from './scenes/shrine';
import { CITADEL_LAMP_Y, lanternTown } from './scenes/lantern';
import { dressRoad } from './roadScenery';
import { isDroveWagon } from './scenes/drove-camp';
import { roadTerrain } from './roadTerrain';
import * as THREE from 'three';
import type { DoorDef, DungeonLayout, LightDef, PropDef, RoomDef, Vec2 } from '../core/types';
import type { QualityProfile } from './quality';
import { PartSet, makeGlowMaterial } from './parts';
import { addPointedArch, buildProp, type PropFit } from './props';
import { buildCitadel, type CitadelStats } from './citadel';
import { groundOf, type GroundFn } from './ground';
import { roomAround, roomCells } from './rooms';
import { SkyView } from './sky';
import { VegetationView } from './vegetation';
import {Attention,AMBIENT_COUNTS} from './clarity';
import { DANGER_FILL } from './palette';
import { lightLook, type LightLook } from './lightrig';
import { buildCones, buildGlare, buildShafts, buildSpill, shaftColour, type ConeDef, type GlareDef, type ShaftDef, type SpillDef } from './lampfx';
import { Disposer, clamp01, damp, hash2, mixHex, scaleHex, valueNoise } from './util';

const _c = new THREE.Color();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

const smoothSwing = (t: number): number => t * t * (3 - 2 * t);

/**
 * Candela of a citadel light spot. The spots fall off as 1/d^SPOT_DECAY (softer than inverse square, so the pool is
 * wide), and the candela is scaled by height^SPOT_DECAY so the pool straight below has the same brightness whatever
 * radius or height the layout gave the light (a 24 m landmark light 4 m from a statue must not blow it out).
 * Lanterns (flickering) are the warm accents that must pop against the navy night; cool lights are a faint fill.
 */
const SPOT_DECAY = 1.5;
/** a lit window's spill: moon-silver teal, so it never reads as a hostile telegraph on the floor */
const WINDOW_SPILL = 0x9fe0e6;
function citadelCandela(l: LightDef, look: LightLook): number {
  const h = Math.max(2, l.height);
  return Math.max(0, Math.min(4, l.intensity)) * (l.flicker ? 0.95 * look.lampScale : 0.5 * look.fillScale) * Math.pow(h, SPOT_DECAY);
}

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
  /** how the leaf opens: sink into the floor (dungeon), rise into the arch (portcullis), swing (double leaves) */
  mode: 'sink' | 'rise' | 'swing';
  /** swinging leaves (hinged at their outer edge) */
  wings: THREE.Object3D[];
  /** the boss door's seal glow: bright while sealed, dimming as the leaves open */
  seal?: THREE.MeshBasicMaterial;
}
interface LightSlot {
  /** a point light in the enclosed dungeons; a downward spot over the citadel's open courts */
  light: THREE.PointLight | THREE.SpotLight;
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
  embers: { vel: [0.1, 0.75, 0.05], sway: 0.45, size: 0.055, color: 0xff7a2a, intensity: 1.25, stretch: 0 },
  drips: { vel: [0, -5.5, 0], sway: 0, size: 0.03, color: 0x9ad8ff, intensity: 1.3, stretch: 1 },
  chaff: { vel: [-0.95, -0.11, 0.18], sway: 0.5, size: 0.042, color: 0xad9e71, intensity: 0.65, stretch: 0.4 },
  drizzle: { vel: [-0.3, -3.8, 0.1], sway: 0.05, size: 0.025, color: 0x999d9a, intensity: 0.55, stretch: 2.2 },
  motes: { vel: [0.06, 0.09, 0.04], sway: 0.6, size: 0.07, color: 0xd8e6ff, intensity: 1.4, stretch: 0 },
  snow: { vel: [0.05, -0.7, 0.02], sway: 0.5, size: 0.05, color: 0xffffff, intensity: 1.0, stretch: 0 },
  spores: { vel: [0.02, 0.22, 0.03], sway: 0.8, size: 0.06, color: 0x9dff7a, intensity: 1.5, stretch: 0 },
  fireflies: { vel: [0.04, 0.06, 0.03], sway: 1.3, size: 0.05, color: 0xb8ffd8, intensity: 2.6, stretch: 0 },
  petals: { vel: [0.35, -0.32, 0.12], sway: 1.1, size: 0.075, color: 0xf0dcef, intensity: 0.75, stretch: 0 },
};

// Solid, untextured trim can span adjoining wall cells. Input is in row-major order.
function wallTrimRects(cells: readonly number[], cols: number) {
  type Rect = { col: number; row: number; width: number; depth: number };
  const rects: Rect[] = [];
  const lastAtColumn = new Map<number, Rect>();
  for (let i = 0; i < cells.length;) {
    const start = cells[i++];
    const col = start % cols, row = Math.floor(start / cols);
    let width = 1;
    while (col + width < cols && cells[i] === start + width) {
      width++;
      i++;
    }
    const previous = lastAtColumn.get(col);
    if (previous && previous.row + previous.depth === row && previous.width === width) {
      previous.depth++;
    } else {
      const rect = { col, row, width, depth: 1 };
      lastAtColumn.set(col, rect);
      rects.push(rect);
    }
  }
  return rects;
}

/** everything static (or door-animated) about a dungeon layout, plus its light pool and ambience */
export class DungeonView {
  private wardSky?:THREE.Mesh<THREE.BufferGeometry,THREE.ShaderMaterial>;
  private animateRoad?: (dt:number, eye:THREE.Vector3)=>void;
  private updatePiers?: (fallen: readonly number[], outward?: number) => void;
  private updateBeats: ReturnType<typeof beatMarkers>;
  private readonly updateFixtures: ReturnType<typeof installFixtures>;
  private updateOverlays?: (run: RunState, gain: number) => void;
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
  attention = new Attention();
  ambientBudget = 0.04;
  private ambientMax = 0;
  private readonly nativeLighting: boolean;
  setQuality(q: QualityProfile): void {
    const counts = AMBIENT_COUNTS[this.layout.theme.particles ?? ''] ?? [160, 340, 520];
    this.ambientMax = counts[q.ambientCount <= 160 ? 0 : q.ambientCount <= 340 ? 1 : 2];
    this.torches.forEach((slot, i) => { slot.light.visible = i < q.torchLights; });
    this.impacts.forEach((slot, i) => { slot.light.visible = this.nativeLighting || i < q.impactLights; });
    const reflection = this.root.getObjectByName('Courtyard paving reflection');
    if (reflection) {
      reflection.visible = q.composer;
      reflection.userData.refreshMs = q.pixelRatioCap >= 2 ? 110 : 220;
    }
  }
  private cards: THREE.Mesh[] = [];
  private airCardCount = 0;
  private propGlow?: THREE.ShaderMaterial;
  private flickerT = 0;
  private readonly ambient: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial> | null;
  /** floor height under a point (flat 0 for layouts without elevation) */
  readonly ground: GroundFn;
  readonly citadel: boolean;
  readonly sky: SkyView | null;
  /** grass, ground plants and creepers (open-air themes only) */
  readonly vegetation: VegetationView | null;
  stats: CitadelStats | null = null;
  private wallTop: ((x: number, z: number) => number) | null = null;
  /** the theme's light look (lamp / fill strengths for the torch pool and the light fx) */
  private readonly lit: LightLook;
  private readonly updateRoof?:ReturnType<typeof sealedScenery>;

  constructor(
    layout: DungeonLayout,
    q: QualityProfile,
    time: THREE.IUniform,
    anisotropy: number,
    keyDir?: THREE.Vector3,
    nativeLighting = false,
  ) {
    this.layout = layout;
    this.nativeLighting = nativeLighting;
    this.lit = lightLook(layout.theme);
    const t = layout.theme;
    this.ground = groundOf(layout);
    this.updateFixtures=installFixtures(layout.dungeonId,this.root,this.ground,this.d);
    this.updateBeats=beatMarkers(this.root,this.d,this.ground);
    this.citadel = t.style === 'citadel';
    if (layout.dungeonId.startsWith('gw.') || layout.dungeonId.startsWith('scene.')) {
      // The donor builder supplies the visible terrain and architecture.
    } else if (this.citadel) {
      const built = buildCitadel(layout, q, this.root, this.d, anisotropy, this.ground);
      this.stats = built.stats;
      this.wallTop = built.wallTop;
      this.buildHallRibs(layout);
      this.trackCard(lanternTown(layout,this.root,this.d,time));
    } else if (t.sky && t.style && t.style !== 'dungeon') {
      roadTerrain(layout,this.root,this.d,q);
      const road=dressRoad(layout,this.root,this.d,time,keyDir ?? new THREE.Vector3(.6,.11,.79),q,nativeLighting);
      this.trackCard(road.halos);
      this.updatePiers=road.piers;this.animateRoad=road.animate;
      this.wardSky=this.root.getObjectByName("Solstice sky") as typeof this.wardSky;
      this.updateOverlays=roadOverlays(layout,this.root,this.d,getBlueprint(layout.dungeonId).overlays??[]);
    } else {
      this.buildFloor(layout, anisotropy);
      this.buildWalls(layout, anisotropy);
      this.updateRoof=sealedScenery(layout,this.root,this.d);
    }
    this.sky = t.sky && t.style === 'citadel' ? new SkyView(layout, time, keyDir ?? new THREE.Vector3(0.42, 1, 0.3).normalize(), q.ambientCount >= 300 ? 1 : 0) : null;
    if (this.sky) this.root.add(this.sky.root);
    const kd = keyDir ?? new THREE.Vector3(0.42, 1, 0.3).normalize();
    this.vegetation = this.citadel ? new VegetationView(layout, q, time, kd) : null;
    if (this.vegetation) this.root.add(this.vegetation.root);
    for (const door of layout.doors) this.buildDoor(door, time);
    const replaced = t.style==='steppe' ? ['stalagmite'] : t.style==='crag' ? ['pillar','column','statue','colossus','altar','fountain'] : t.style==='town' ? ['column','pillar','fountain','statue'] : t.style==='citadel'?['colossus','lamp']: layout.dungeonId==='dg.reliquary'?['pillar','altar']: [];
    shrineFittings(layout,this.root,this.d,this.ground);
    this.buildProps(layout.props.filter(p=>!replaced.includes(p.kind) && !(layout.dungeonId==='dg.reliquary' && p.kind==='lamp') && !(layout.dungeonId==='dg.moonwake' && p.kind==='statue') && !(t.style==='steppe' && isDroveWagon(p))), time);
    this.buildPortals(layout.rooms);
    // drawn straight to the canvas (no composer) the additive fx add in display space and read much stronger
    this.buildHalos(layout.lights, time, kd, q.composer ? 1 : 0.5);
    // The borrowed rig draws flickering braziers. The Reliquary uses steady glass lamps
    // and tide crystals instead; two fixed slots light the actors, pillars and vault nearby.
    // Even zero-intensity slots add a light to every lit shader. Arena maps
    // with no fixtures only need the separate impact lights below.
    const localSlots=nativeLighting ? (layout.dungeonId==='dg.reliquary'?2:0) : Math.min(8,layout.lights.length);
    for (let i = 0; i < localSlots; i++) {
      // over the open citadel a lantern is shaded from above: a downward spot pools its light on the paving and the
      // foot of the walls instead of washing whole facades orange (the baked lamp light follows the same cone)
      // (wide, fully soft-edged cone and a softer-than-inverse-square decay: a broad pool, not a stage spot)
      const light = this.citadel
        ? new THREE.SpotLight(0xffffff, 0, 10, 1.3, 1, SPOT_DECAY)
        : new THREE.PointLight(0xffffff, 0, 10, 2);
      this.root.add(light);
      if ((light as THREE.SpotLight).isSpotLight) this.root.add((light as THREE.SpotLight).target);
      this.torches.push({ light, index: -1, fade: 0 });
    }
    for (let i = 0; i < (nativeLighting ? 1 : 2); i++) {
      const light = new THREE.PointLight(0xffffff, 0, 9, 2);
      this.root.add(light);
      this.impacts.push({ light, energy: 0 });
    }
    const counts = AMBIENT_COUNTS[t.particles ?? ''] ?? [160, 340, 520];
    this.ambient = this.buildAmbient(t.particles, Math.max(...counts), time, t.wallHeight);
    this.setQuality(q);

    this.beaconMat = this.d.add(
      new THREE.ShaderMaterial({
        uniforms: { uTime: time, uAlpha: { value: 0 }, uColor: { value: new THREE.Color(0xffcf6a) } },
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
      }),
    );
    this.beacon = new THREE.Mesh(
      this.d.add(new THREE.CylinderGeometry(0.55, 0.55, 14, 20, 1, true).translate(0, 7, 0)),
      this.beaconMat,
    );
    this.beacon.visible = false;
    this.beacon.renderOrder = 22;
    this.root.add(this.beacon);
  }

  private buildFloor(L: DungeonLayout, anisotropy: number): void {
    const cs = L.cell;
    const isFloor = (c: number, r: number): boolean =>
      c >= 0 && r >= 0 && c < L.cols && r < L.rows && L.tiles[r * L.cols + c] === 1;
    const doorCells = new Set<number>();
    for (const d of L.doors) for (const i of d.cells) doorCells.add(i);
    const cells: number[] = [];
    for (let r = 0; r < L.rows; r++)
      for (let c = 0; c < L.cols; c++) if (isFloor(c, r) || doorCells.has(r * L.cols + c)) cells.push(r * L.cols + c);
    const n = cells.length;
    const pos = new Float32Array(n * 12);
    const nor = new Float32Array(n * 12);
    const uv = new Float32Array(n * 8);
    const col = new Float32Array(n * 12);
    const idx = new Uint32Array(n * 6);
    const base = new THREE.Color(L.theme.floor);
    const corners = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    cells.forEach((i, k) => {
      const c = i % L.cols;
      const r = Math.floor(i / L.cols);
      const tint = (0.82 + 0.28 * valueNoise(c * 0.13, r * 0.13)) * (0.94 + 0.1 * hash2(c, r));
      for (let j = 0; j < 4; j++) {
        const [dx, dz] = corners[j];
        const x = L.origin.x + (c + dx) * cs;
        const z = L.origin.z + (r + dz) * cs;
        const o = k * 12 + j * 3;
        pos[o] = x;
        pos[o + 1] = 0;
        pos[o + 2] = z;
        nor[o + 1] = 1;
        uv[k * 8 + j * 2] = x / 4;
        uv[k * 8 + j * 2 + 1] = z / 4;
        // contact darkening where the corner touches a wall / void cell
        const cc = c + dx;
        const rr = r + dz;
        let open = 0;
        for (const [ox, oz] of [
          [-1, -1],
          [0, -1],
          [-1, 0],
          [0, 0],
        ])
          if (isFloor(cc + ox, rr + oz) || doorCells.has((rr + oz) * L.cols + cc + ox)) open++;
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
    const source = sealedSurface(L,this.d,false);
    if(source){wearMasonry(L,geo,source);illuminateMasonryFloor(L,geo,source,this.d);}
    const tex = source ? null : this.d.add(canvasTexture(512, drawFlagstones, anisotropy));
    // wet themes (lightLook.wetness) get a glossier floor that holds the environment's cold sheen and the torch glints
    const mat = source ?? this.d.add(new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.88 - 0.5 * this.lit.wetness, metalness: 0.02 }));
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
            if (cc >= 0 && rr >= 0 && cc < L.cols && rr < L.rows && L.tiles[rr * L.cols + cc] === 1) {
              border = true;
              break;
            }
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
    const source = sealedSurface(L,this.d,true);
    const tex = source ? null : this.d.add(canvasTexture(256, drawBricks, anisotropy));
    const mat = source ?? this.d.add(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.0 }));
    const walls = new THREE.InstancedMesh(geo, mat, list.length);
    const rects = wallTrimRects(list, L.cols);
    const capGeo = this.d.add(new THREE.BoxGeometry(1, 0.18, 1).translate(0, H + 0.09, 0));
    const capMat = this.d.add(new THREE.MeshStandardMaterial({ color: L.theme.trim, roughness: 0.7, metalness: 0.25 }));
    const caps = new THREE.InstancedMesh(capGeo, capMat, rects.length);
    const baseGeo = this.d.add(new THREE.BoxGeometry(1, 0.32, 1).translate(0, 0.16, 0));
    const baseMat = this.d.add(
      new THREE.MeshStandardMaterial({ color: scaleHex(L.theme.trim, 0.7), roughness: 0.8, metalness: 0.2 }),
    );
    const bases = new THREE.InstancedMesh(baseGeo, baseMat, rects.length);
    const wall = new THREE.Color(L.theme.wall);
    list.forEach((i, k) => {
      const c = i % L.cols;
      const r = Math.floor(i / L.cols);
      _m.makeTranslation(L.origin.x + (c + 0.5) * cs, 0, L.origin.z + (r + 0.5) * cs);
      walls.setMatrixAt(k, _m);
      const v = 0.78 + 0.3 * valueNoise(c * 0.21, r * 0.21) + 0.08 * hash2(c, r);
      walls.setColorAt(k, source ? _c.setScalar(v) : _c.copy(wall).multiplyScalar(v));
    });
    rects.forEach(({col, row, width, depth}, k) => {
      const x = L.origin.x + (col + width / 2) * cs;
      const z = L.origin.z + (row + depth / 2) * cs;
      caps.setMatrixAt(k, _m.makeScale((width + .08) * cs, 1, (depth + .08) * cs).setPosition(x, 0, z));
      bases.setMatrixAt(k, _m.makeScale((width + .04) * cs, 1, (depth + .04) * cs).setPosition(x, 0, z));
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
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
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
    if (def.skin) {
      const group = new THREE.Group(), leaf = new THREE.Group();
      group.position.set(cx,this.ground(cx,cz),cz); group.rotation.y=yaw; group.add(leaf);
      const h=gateLeaf(L.theme.style,width,leaf,this.d);
      this.root.add(group);
      const door:DoorView={def,group,leaf,barrier:null,open:def.open?1:0,height:h,mode:'sink',wings:[]};
      this.doors.set(def.id,door);this.applyDoor(door);return;
    }
    if (this.citadel) {
      this.buildGate(def, time, cx, cz, width, depth, yaw);
      return;
    }
    const group = new THREE.Group();
    group.position.set(cx, this.ground(cx, cz), cz);
    group.rotation.y = yaw;
    const trim = L.theme.trim;
    const ps = new PartSet();
    for (const sx of [-1, 1])
      ps.add(new THREE.BoxGeometry(0.55, H * 1.04, Math.max(0.7, depth * 0.9)), trim, [
        sx * (width / 2 + 0.1),
        H * 0.52,
        0,
      ]);
    ps.add(new THREE.BoxGeometry(width + 0.8, 0.45, Math.max(0.7, depth * 0.9)), trim, [0, H * 1.02, 0]);
    const posts = ps.build().body;
    if (posts) {
      const mesh = new THREE.Mesh(
        this.d.add(posts),
        this.d.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.3 })),
      );
      mesh.castShadow = true;
      group.add(mesh);
    }
    const leaf = new THREE.Group();
    group.add(leaf);
    let barrier: THREE.ShaderMaterial | null = null;
    const h = H * 0.92;
    if (def.kind === 'arena') {
      barrier = this.d.add(
        new THREE.ShaderMaterial({
          uniforms: { uTime: time, uAlpha: { value: 1 }, uColor: { value: new THREE.Color(0x6c7182) } },
          vertexShader:
            'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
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
        }),
      );
      const plane = new THREE.Mesh(this.d.add(new THREE.PlaneGeometry(width, h).translate(0, h / 2, 0)), barrier);
      plane.renderOrder = 25;
      leaf.add(plane);
    } else {
      const lp = new PartSet();
      if (def.kind === 'boss') {
        lp.add(new THREE.BoxGeometry(width, h, 0.4), scaleHex(L.theme.wall, 0.8), [0, h / 2, 0]);
        lp.add(new THREE.BoxGeometry(width * 0.9, 0.12, 0.44), trim, [0, h * 0.2, 0]);
        lp.add(new THREE.BoxGeometry(width * 0.9, 0.12, 0.44), trim, [0, h * 0.8, 0]);
        lp.add(
          new THREE.TorusGeometry(Math.min(width, h) * 0.22, 0.06, 4, 24),
          L.theme.glow,
          [0, h * 0.5, 0.23],
          [0, 0, 0],
          [1, 1, 1],
          2.6,
        );
        lp.add(
          new THREE.TorusGeometry(Math.min(width, h) * 0.22, 0.06, 4, 24),
          L.theme.glow,
          [0, h * 0.5, -0.23],
          [0, 0, 0],
          [1, 1, 1],
          2.6,
        );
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
        lp.add(
          new THREE.BoxGeometry(width * 0.8, 0.05, 0.12),
          L.theme.glow,
          [0, h * 0.6, 0],
          [0, 0, 0],
          [1, 1, 1],
          1.8,
        );
      }
      const built = lp.build();
      if (built.body) {
        const mesh = new THREE.Mesh(
          this.d.add(built.body),
          this.d.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.55 })),
        );
        mesh.castShadow = true;
        leaf.add(mesh);
      }
      if (built.glow)
        leaf.add(
          new THREE.Mesh(this.d.add(built.glow), this.d.add(new THREE.MeshBasicMaterial({ vertexColors: true }))),
        );
    }
    const open = def.open ? 1 : 0;
    this.doors.set(def.id, { def, group, leaf, barrier, open, height: h, mode: 'sink', wings: [] });
    this.applyDoor(this.doors.get(def.id) as DoorView);
    this.root.add(group);
  }

  /** barrier shader shared by arena doors (a sealed arena reads as a wall of danger light) */
  private barrierMaterial(time: THREE.IUniform): THREE.ShaderMaterial {
    return this.d.add(
      new THREE.ShaderMaterial({
        uniforms: { uTime: time, uAlpha: { value: 1 }, uColor: { value: new THREE.Color(0x6c7182) } },
        vertexShader:
          'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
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
      }),
    );
  }

  /**
   * Citadel doorway: a gatehouse arch the full height of the wall (piers proud of both faces, a pointed arch ring, the
   * masonry above it, a cornice and merlons). Gates and arenas close with a portcullis that rises into the arch or a
   * danger barrier; the boss door is a pair of heavy leaves with a glowing seal that swing open, under a rose and
   * pinnacles so it reads as the special door from across a court.
   */
  private buildGate(
    def: DoorDef,
    time: THREE.IUniform,
    cx: number,
    cz: number,
    width: number,
    depth: number,
    yaw: number,
  ): void {
    const L = this.layout;
    const t = L.theme;
    const gy = this.ground(cx, cz);
    let top = NaN;
    for (const i of def.cells) {
      const c = i % L.cols;
      const r = Math.floor(i / L.cols);
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const v = this.wallTop
          ? this.wallTop(L.origin.x + (c + dc + 0.5) * L.cell, L.origin.z + (r + dr + 0.5) * L.cell)
          : NaN;
        if (Number.isFinite(v)) top = Number.isFinite(top) ? Math.max(top, v) : v;
      }
    }
    const Hw = Math.max(6, (Number.isFinite(top) ? top : gy + t.wallHeight) - gy);
    const w = Math.max(2, width);
    const dpt = Math.max(1, depth);
    const boss = def.kind === 'boss';
    const crownRise = 0.742 * w;
    const spring = Math.max(2.6, Math.min(Hw - crownRise - 1.8, 3.0 + w * 0.3));
    const oh = spring + crownRise * 0.92;
    const pale = mixHex(t.wall, 0xffffff, 0.12);
    const copper = mixHex(t.trim, 0x5f9a8a, 0.4);
    const group = new THREE.Group();
    group.position.set(cx, gy, cz);
    group.rotation.y = yaw;
    const ps = new PartSet();
    const pierW = boss ? 1.5 : 1.1;
    for (const sx of [-1, 1]) {
      const x = sx * (w / 2 + pierW / 2);
      ps.add(new THREE.BoxGeometry(pierW + 0.3, 0.6, dpt + 1.0), scaleHex(pale, 0.8), [x, 0.3, 0]);
      ps.add(new THREE.BoxGeometry(pierW, Hw + 0.4, dpt + 0.7), pale, [x, (Hw + 0.4) / 2, 0]);
      ps.add(new THREE.BoxGeometry(pierW + 0.2, 0.3, dpt + 0.9), copper, [x, spring - 0.15, 0]);
      if (boss) {
        ps.add(new THREE.BoxGeometry(pierW * 0.8, 1.4, pierW * 0.8), pale, [x, Hw + 1.1, 0]);
        ps.add(new THREE.ConeGeometry(pierW * 0.55, 3.2, 4), pale, [x, Hw + 3.4, 0], [0, Math.PI / 4, 0]);
        ps.add(
          new THREE.OctahedronGeometry(0.22, 0),
          mixHex(t.glow, 0xe8f2ff, 0.4),
          [x, Hw + 5.2, 0],
          [0, 0, 0],
          [1, 1.6, 1],
          1.6,
        );
      }
    }
    addPointedArch(ps, w, spring, boss ? 0.75 : 0.55, dpt + 0.5, pale, 8);
    // a hood mould over the arch ring and a copper keystone give every gate a carved, deliberate frame
    const hoodCrown = addPointedArch(ps, w + (boss ? 1.9 : 1.4), spring - 0.1, 0.22, dpt + 0.9, scaleHex(pale, 0.9), 8);
    ps.add(new THREE.BoxGeometry(0.7, 1.1, dpt + 1.0), copper, [0, hoodCrown - 0.75, 0]);
    const headY = spring + crownRise * 0.55;
    if (Hw > headY)
      ps.add(new THREE.BoxGeometry(w + 0.1, Hw - headY, dpt), scaleHex(t.wall, 0.95), [0, (Hw + headY) / 2, 0]);
    for (const sx of [-1, 1]) {
      const y0 = spring + crownRise * 0.2;
      if (headY > y0)
        ps.add(new THREE.BoxGeometry(w * 0.16, headY - y0, dpt), scaleHex(t.wall, 0.95), [
          sx * (w / 2 - w * 0.08),
          (y0 + headY) / 2,
          0,
        ]);
    }
    ps.add(new THREE.BoxGeometry(w + pierW * 2 + 0.6, 0.4, dpt + 0.9), pale, [0, Hw - 0.2, 0]);
    const merl = Math.max(2, Math.round((w + pierW * 2) / 1.6));
    for (let k = 0; k < merl; k++)
      ps.add(new THREE.BoxGeometry(0.8, 1.0, dpt + 0.6), pale, [
        -(w / 2 + pierW) + ((w + pierW * 2) / merl) * (k + 0.5),
        Hw + 0.5,
        0,
      ]);
    if (boss) {
      // a great rose over the doors on both faces: the landmark that marks the sanctum from the courts below
      const rr = Math.max(1.6, Math.min(2.6, (Hw - (spring + crownRise) - 1.2) / 2));
      const ry = Math.min(Hw - rr - 0.6, spring + crownRise + rr + 0.9);
      for (const sz of [-1, 1]) {
        const zf = sz * (dpt / 2 + 0.05);
        ps.add(new THREE.TorusGeometry(rr, 0.22, 5, 32), pale, [0, ry, zf]);
        ps.add(new THREE.TorusGeometry(rr * 0.42, 0.12, 4, 20), pale, [0, ry, zf]);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ps.add(
            new THREE.BoxGeometry(0.11, rr * 0.6, 0.14),
            pale,
            [Math.sin(a) * rr * 0.71, ry + Math.cos(a) * rr * 0.71, zf],
            [0, 0, -a],
          );
          ps.add(new THREE.TorusGeometry(rr * 0.2, 0.06, 4, 10), scaleHex(pale, 0.95), [
            Math.sin(a + Math.PI / 8) * rr * 0.7,
            ry + Math.cos(a + Math.PI / 8) * rr * 0.7,
            zf,
          ]);
        }
        ps.add(
          new THREE.CylinderGeometry(rr - 0.1, rr - 0.1, 0.05, 32),
          mixHex(t.glow, 0xdfeaff, 0.45),
          [0, ry, sz * (dpt / 2 + 0.0)],
          [Math.PI / 2, 0, 0],
          [1, 1, 1],
          1.15,
        );
        ps.add(new THREE.BoxGeometry(w + 0.6, 0.14, 0.12), copper, [
          0,
          spring + crownRise + 0.35,
          sz * (dpt / 2 + 0.06),
        ]);
      }
    }
    const frame = ps.build();
    if (frame.body) {
      const mesh = new THREE.Mesh(
        this.d.add(frame.body),
        this.d.add(
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.06, flatShading: true }),
        ),
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    if (frame.glow)
      group.add(
        new THREE.Mesh(this.d.add(frame.glow), this.d.add(new THREE.MeshBasicMaterial({ vertexColors: true }))),
      );

    const leaf = new THREE.Group();
    group.add(leaf);
    const wings: THREE.Object3D[] = [];
    let barrier: THREE.ShaderMaterial | null = null;
    let mode: DoorView['mode'] = 'rise';
    const metal = this.d.add(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.6, flatShading: true }),
    );
    const glowMat = this.d.add(new THREE.MeshBasicMaterial({ vertexColors: true }));
    let seal: THREE.MeshBasicMaterial | undefined;
    if (def.kind === 'arena') {
      barrier = this.barrierMaterial(time);
      const plane = new THREE.Mesh(this.d.add(new THREE.PlaneGeometry(w, oh).translate(0, oh / 2, 0)), barrier);
      plane.renderOrder = 25;
      leaf.add(plane);
      mode = 'sink';
    } else if (boss) {
      mode = 'swing';
      for (const sx of [-1, 1]) {
        const hinge = new THREE.Group();
        hinge.position.set(sx * (w / 2), 0, 0);
        const lp = new PartSet();
        const lw = w / 2 - 0.02;
        lp.add(new THREE.BoxGeometry(lw, oh, 0.4), mixHex(t.trim, 0x3a3026, 0.55), [(-sx * lw) / 2, oh / 2, 0]);
        for (const y of [0.15, 0.45, 0.75])
          lp.add(new THREE.BoxGeometry(lw, 0.16, 0.46), 0x2e3134, [(-sx * lw) / 2, oh * y, 0]);
        lp.add(
          new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8),
          copper,
          [-sx * (lw - 0.35), oh * 0.42, 0.25],
          [Math.PI / 2, 0, 0],
        );
        // moon-silver inlay: a border, a tall lancet line and a crescent on each face of each leaf
        const silver = 0xc9d5e6;
        for (const fz of [-0.21, 0.21]) {
          lp.add(new THREE.BoxGeometry(0.1, oh * 0.9, 0.04), silver, [-sx * 0.25, oh * 0.5, fz]);
          lp.add(new THREE.BoxGeometry(0.1, oh * 0.9, 0.04), silver, [-sx * (lw - 0.25), oh * 0.5, fz]);
          lp.add(new THREE.BoxGeometry(0.08, oh * 0.62, 0.04), silver, [-sx * lw * 0.5, oh * 0.36, fz]);
          lp.add(
            new THREE.TorusGeometry(lw * 0.26, 0.06, 4, 16, Math.PI * 1.2),
            silver,
            [-sx * lw * 0.5, oh * 0.8, fz],
            [0, 0, sx > 0 ? 0.6 : Math.PI - 0.6],
          );
        }
        // each leaf carries half of the seal
        lp.add(
          new THREE.TorusGeometry(Math.min(w, oh) * 0.2, 0.07, 4, 24, Math.PI),
          t.glow,
          [0, oh * 0.55, 0.23],
          [0, 0, sx > 0 ? Math.PI / 2 : -Math.PI / 2],
          [1, 1, 1],
          2.6,
        );
        lp.add(
          new THREE.TorusGeometry(Math.min(w, oh) * 0.2, 0.07, 4, 24, Math.PI),
          t.glow,
          [0, oh * 0.55, -0.23],
          [0, 0, sx > 0 ? Math.PI / 2 : -Math.PI / 2],
          [1, 1, 1],
          2.6,
        );
        // a line of light down the meeting edge of the leaves while the seal holds
        for (const fz of [-0.22, 0.22])
          lp.add(
            new THREE.BoxGeometry(0.06, oh * 0.92, 0.05),
            mixHex(t.glow, 0xe8f2ff, 0.5),
            [-sx * 0.04, oh * 0.48, fz],
            [0, 0, 0],
            [1, 1, 1],
            1.6,
          );
        const built = lp.build();
        if (built.body) {
          const m = new THREE.Mesh(this.d.add(built.body), metal);
          m.castShadow = true;
          hinge.add(m);
        }
        seal ??= this.d.add(new THREE.MeshBasicMaterial({ vertexColors: true }));
        if (built.glow) hinge.add(new THREE.Mesh(this.d.add(built.glow), seal));
        leaf.add(hinge);
        wings.push(hinge);
      }
    } else {
      // portcullis: an iron grid with spiked feet that rises into the arch
      const lp = new PartSet();
      const iron = scaleHex(mixHex(t.trim, 0x40444a, 0.6), 0.8);
      const bars = Math.max(4, Math.round(w / 0.38));
      for (let k = 0; k < bars; k++) {
        const x = -w / 2 + (w / bars) * (k + 0.5);
        lp.add(new THREE.BoxGeometry(0.09, oh, 0.09), iron, [x, oh / 2, 0]);
        lp.add(new THREE.ConeGeometry(0.1, 0.3, 4), iron, [x, 0.0, 0], [Math.PI, 0, 0]);
      }
      for (let y = 0.6; y < oh; y += 0.75) lp.add(new THREE.BoxGeometry(w, 0.08, 0.12), iron, [0, y, 0]);
      lp.add(
        new THREE.BoxGeometry(w * 0.7, 0.05, 0.14),
        t.glow,
        [0, Math.min(oh - 0.5, 2.4), 0],
        [0, 0, 0],
        [1, 1, 1],
        1.6,
      );
      const built = lp.build();
      if (built.body) {
        const m = new THREE.Mesh(this.d.add(built.body), metal);
        m.castShadow = true;
        leaf.add(m);
      }
      if (built.glow) leaf.add(new THREE.Mesh(this.d.add(built.glow), glowMat));
    }
    const dv: DoorView = { def, group, leaf, barrier, open: def.open ? 1 : 0, height: oh, mode, wings, seal };
    this.doors.set(def.id, dv);
    this.applyDoor(dv);
    this.root.add(group);
  }

  private applyDoor(dv: DoorView): void {
    if (dv.barrier) {
      dv.barrier.uniforms.uAlpha.value = 1 - dv.open;
      dv.leaf.scale.y = Math.max(0.001, 1 - dv.open * 0.6);
    } else if (dv.mode === 'rise') {
      // a raised portcullis stays hanging in the arch
      dv.leaf.position.y = dv.open * dv.height * 0.86;
      dv.leaf.visible = true;
      return;
    } else if (dv.mode === 'swing') {
      const a = smoothSwing(dv.open) * 1.75;
      if (dv.wings[0]) dv.wings[0].rotation.y = -a;
      if (dv.wings[1]) dv.wings[1].rotation.y = a;
      // the seal is spent once the doors part
      dv.seal?.color.setScalar(Math.max(0.12, 1 - dv.open * 1.6));
      dv.leaf.visible = true;
      return;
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
    const bodyMat = this.d.add(
      new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8, metalness: 0.12 }),
    );
    const glowMat = (this.propGlow = this.d.add(makeGlowMaterial(time)));
    if (this.citadel) {
      this.buildCitadelProps(byKind, bodyMat, glowMat);
      return;
    }
    for (const [kind, list] of byKind) {
      const { body, glow } = buildProp(kind, this.layout.theme);
      const meshes: THREE.InstancedMesh[] = [];
      if (body) {
        const m = new THREE.InstancedMesh(this.d.add(body), bodyMat, list.length);
        m.castShadow = true;
        m.receiveShadow = true;
        if (kind === 'rubble') prewarmOnEntry(m);
        meshes.push(m);
      }
      if (glow) meshes.push(new THREE.InstancedMesh(this.d.add(glow), glowMat, list.length));
      list.forEach((p, k) => {
        const s = Number.isFinite(p.scale) && p.scale > 0 ? p.scale : 1;
        _m.compose(
          _p.set(p.pos.x, this.ground(p.pos.x, p.pos.z), p.pos.z),
          _q.setFromAxisAngle(_up, p.yaw || 0),
          _s.set(s, kind === 'pillar' || kind === 'chain' ? 1 : s, s),
        );
        for (const m of meshes) m.setMatrixAt(k, _m);
      });
      for (const m of meshes) {
        m.computeBoundingSphere();
        this.root.add(m);
      }
    }
  }

  /** wall height of the room a point stands in (theme height outside every room) */
  private roomHeight(p: Vec2): number {
    const L = this.layout;
    this.owner ??= roomCells(L);
    const k = roomAround(
      L,
      this.owner,
      Math.floor((p.x - L.origin.x) / L.cell),
      Math.floor((p.z - L.origin.z) / L.cell),
      3,
    );
    return k >= 0 ? (L.rooms[k].wallHeight ?? L.theme.wallHeight) : L.theme.wallHeight;
  }
  private owner: Int16Array | null = null;

  /** for props that hang on a wall: the nearest wall direction within 2 cells (unit grid step), or null */
  private wallSide(p: Vec2): [number, number] | null {
    const L = this.layout;
    const c = Math.floor((p.x - L.origin.x) / L.cell);
    const r = Math.floor((p.z - L.origin.z) / L.cell);
    for (let k = 0; k <= 2; k++) {
      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const cc = c + dc * k;
        const rr = r + dr * k;
        if (cc >= 0 && rr >= 0 && cc < L.cols && rr < L.rows && L.tiles[rr * L.cols + cc] === 2) return [dc, dr];
      }
    }
    return null;
  }

  /**
   * Citadel props sit on the floor under them; columns, arches and drapes are fitted to their room's wall height and
   * an arch to its span (one geometry per distinct fit), windows and drapes turn their face away from the wall they
   * hang on and are pushed back against it.
   */
  private buildCitadelProps(
    byKind: Map<PropDef['kind'], PropDef[]>,
    bodyMat: THREE.Material,
    glowMat: THREE.Material,
  ): void {
    const L = this.layout;
    const groups = new Map<
      string,
      { kind: PropDef['kind']; fit: PropFit; items: { p: PropDef; m: THREE.Matrix4 }[] }
    >();
    for (const [kind, list] of byKind) {
      for (const p of list) {
        const s = Number.isFinite(p.scale) && p.scale > 0 ? p.scale : 1;
        const fit: PropFit = {};
        let x = p.pos.x;
        let z = p.pos.z;
        let yaw = p.yaw || 0;
        const y = this.ground(x, z);
        let sc: [number, number, number] = [s, s, s];
        if (kind === 'column' || kind === 'arch' || kind === 'drape') {
          fit.height = Math.round((this.roomHeight(p.pos) - (kind === 'column' ? 0.4 : 0)) * 2) / 2;
          sc = [s, 1, s];
        }
        if (kind === 'arch') {
          fit.span = Math.round(Math.max(2, p.span ?? 6) * 2) / 2;
          sc = [1, 1, s];
        }
        if (kind === 'window' || kind === 'drape') ({ x, z, yaw } = this.windowFrame(p));
        const key = kind + '|' + (fit.height ?? '') + '|' + (fit.span ?? '');
        let g = groups.get(key);
        if (!g) {
          g = { kind, fit, items: [] };
          groups.set(key, g);
        }
        const m = new THREE.Matrix4().compose(
          _p.set(x, y, z),
          _q.setFromAxisAngle(_up, yaw),
          _s.set(sc[0], sc[1], sc[2]),
        );
        g.items.push({ p, m });
      }
    }
    for (const g of groups.values()) {
      const { body, glow } = buildProp(g.kind, L.theme, g.fit);
      const meshes: THREE.InstancedMesh[] = [];
      if (body) {
        const m = new THREE.InstancedMesh(this.d.add(body), bodyMat, g.items.length);
        m.castShadow = true;
        m.receiveShadow = true;
        meshes.push(m);
      }
      if (glow) meshes.push(new THREE.InstancedMesh(this.d.add(glow), glowMat, g.items.length));
      g.items.forEach((it, k) => {
        for (const m of meshes) m.setMatrixAt(k, it.m);
      });
      for (const m of meshes) {
        m.computeBoundingSphere();
        this.root.add(m);
      }
    }
  }

  /** transverse ribs across rooms marked as halls: pointed arches springing from the wall tops, a roof in outline only */
  private buildHallRibs(L: DungeonLayout): void {
    const pale = mixHex(L.theme.wall, 0xffffff, 0.1);
    const mat = this.d.add(
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.05, flatShading: true }),
    );
    for (const room of L.rooms) {
      if (room.ceiling !== 'hall') continue;
      const wx = room.maxX - room.minX;
      const wz = room.maxZ - room.minZ;
      const alongX = wx >= wz;
      const span = alongX ? wz : wx;
      const length = alongX ? wx : wz;
      if (span < 4 || span > 40 || length < 6) continue;
      const g = this.ground(room.center.x, room.center.z);
      const H = room.wallHeight ?? L.theme.wallHeight;
      const ps = new PartSet();
      addPointedArch(ps, span + 0.6, 0, 0.55, 0.8, pale, 9);
      const geo = ps.build().body;
      if (!geo) continue;
      const rise = 0.742 * (span + 0.6);
      // flatten tall ribs so the crown stays a few metres over the wall tops
      const k = Math.min(1, 5 / rise);
      const n = Math.max(1, Math.floor((length - 2) / 6));
      const mesh = new THREE.InstancedMesh(this.d.add(geo), mat, n);
      for (let i = 0; i < n; i++) {
        const f = room[alongX ? 'minX' : 'minZ'] + (length / n) * (i + 0.5);
        const x = alongX ? f : room.center.x;
        const z = alongX ? room.center.z : f;
        _m.compose(_p.set(x, g + H - 0.6, z), _q.setFromAxisAngle(_up, alongX ? Math.PI / 2 : 0), _s.set(1, k, 1));
        mesh.setMatrixAt(i, _m);
      }
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      this.root.add(mesh);
    }
  }

  private buildPortals(rooms: RoomDef[]): void {
    const geo = this.d.add(new THREE.TorusGeometry(1.15, 0.07, 6, 36).translate(0, 1.4, 0));
    for (const room of rooms) {
      for (const pos of room.portals) {
        if (!Number.isFinite(pos.x + pos.z)) continue;
        const mat = this.d.add(
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(0xff8a2a),
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        const ring = new THREE.Mesh(geo, mat);
        ring.position.set(pos.x, this.ground(pos.x, pos.z), pos.z);
        ring.rotation.y = Math.atan2(room.center.x - pos.x, room.center.z - pos.z);
        ring.visible = false;
        ring.renderOrder = 21;
        this.root.add(ring);
        this.portals.push({ room, pos, ring, mat, flare: 0 });
      }
    }
  }

  /**
   * Visible light: glare at every fitting, a dusty cone under each lantern, moon shafts through the big arches and the
   * tall windows, and the spill a lit window throws below it (see lampfx.ts). In the open citadel only lanterns are
   * visible emitters: the cool moonlight fills have no source to draw (a glare floating in mid-air in front of a statue
   * reads as a blown-out highlight).
   */
  private fixtureColor(light:LightDef):number {
    // Vale's scene lantern irradiance is (1, .6, .27) in linear light; leave crystals on their authored channels.
    if(this.layout.dungeonId==='dg.emberfall' && light.height===3.2)return 0xffbc73;
    if(this.layout.dungeonId==='dg.reliquary' && light.height===3.4)return 0xffcba0;
    return this.citadel&&light.flicker ? mixHex(light.color,this.lit.lampColor,.35) : light.color;
  }
  private buildHalos(lights: LightDef[], time: THREE.IUniform, keyDir: THREE.Vector3, direct = 1): void {
    const L = this.layout;
    const look = { ...this.lit, shaftStrength: this.lit.shaftStrength * direct };
    // The daylight field uses its modeled lantern glass and embers; fill lights have no visible fixture.
    const valid = lights.filter((l) => Number.isFinite(l.pos.x + l.pos.z + l.height) && L.theme.style !== 'steppe' && (!this.citadel || !!l.flicker));
    // a lantern's glare sits on its glass, not at the light's nominal height
    const lamps = L.props.filter((p) => p.kind === 'lamp' && Number.isFinite(p.pos.x + p.pos.z));
    const glare: GlareDef[] = [];
    const cones: ConeDef[] = [];
    for (const l of valid) {
      const g = this.ground(l.pos.x, l.pos.z);
      const post = lamps.find((p) => Math.abs(p.pos.x - l.pos.x) < 0.4 && Math.abs(p.pos.z - l.pos.z) < 0.4);
      const s = post && Number.isFinite(post.scale) && post.scale > 0 ? post.scale : 1;
      const y = post ? g + CITADEL_LAMP_Y * s : g + l.height;
      const col = this.fixtureColor(l);
      // Moonwake's two baked gas mantles already emit glare; retain the light pool and cone below them.
      if (!this.citadel) glare.push({ x: l.pos.x, y, z: l.pos.z, color: col, size: 1.6, strength: 0.55 * (0.5 + 0.5 * direct), flicker: !!l.flicker });
      if (this.citadel && look.shaftStrength > 0 && post) {
        const h = y - g - 0.15;
        cones.push({
          x: l.pos.x,
          y: y - 0.12,
          z: l.pos.z,
          height: h,
          radius: Math.min(3.2, h * 0.62),
          color: col,
          strength: 0.16 * look.shaftStrength,
        });
      }
    }
    const shafts: ShaftDef[] = [];
    const spill: SpillDef[] = [];
    if (this.citadel && look.shaftStrength > 0) {
      const moon = shaftColour(look);
      // light travels away from the key: down, and across the court
      const dir = keyDir.clone().normalize().negate();
      for (const p of L.props) {
        if (!Number.isFinite(p.pos.x + p.pos.z)) continue;
        if (p.kind === 'arch') {
          // a soft column of moonlight slanting down through the arch's opening
          const span = Math.max(2, p.span ?? 6);
          const g = this.ground(p.pos.x, p.pos.z);
          const top = Math.max(5, this.roomHeight(p.pos)) * 0.82;
          const len = top / Math.max(0.3, -dir.y);
          shafts.push({
            x: p.pos.x,
            y: g + top,
            z: p.pos.z,
            dx: dir.x,
            dy: dir.y,
            dz: dir.z,
            length: len * 1.05,
            width: span * 0.42,
            color: moon,
            strength: 0.17 * look.shaftStrength,
          });
        } else if (p.kind === 'window') {
          const w = this.windowFrame(p);
          const s = Number.isFinite(p.scale) && p.scale > 0 ? p.scale : 1;
          // the prop stands on the floor under its layout position (buildCitadelProps), not under the pushed frame
          const g = this.ground(p.pos.x, p.pos.z);
          const nx = Math.sin(w.yaw);
          const nz = Math.cos(w.yaw);
          // three lancet beams falling steeply into the room
          const ax = nx * 0.62;
          const az = nz * 0.62;
          const ay = -0.78;
          const al = Math.hypot(ax, ay, az);
          const cy = g + (1.4 + 3.4) * s;
          for (const k of [-1, 0, 1]) {
            const ox = Math.cos(w.yaw) * k * 1.0 * s;
            const oz = -Math.sin(w.yaw) * k * 1.0 * s;
            shafts.push({
              x: w.x + ox + nx * 0.3,
              y: cy,
              z: w.z + oz + nz * 0.3,
              dx: ax / al,
              dy: ay / al,
              dz: az / al,
              length: ((cy - g) / (-ay / al)) * 1.08,
              width: 0.75 * s,
              color: WINDOW_SPILL,
              strength: 0.35 * look.shaftStrength,
            });
          }
          // the window's glow on the wall below the sill, and on the floor in front of it as strips that follow the
          // floor (a window over a stepped dais lights each step)
          const W = 3.0 * s;
          const ux = Math.cos(w.yaw);
          const uz = -Math.sin(w.yaw);
          spill.push({
            x: w.x + nx * 0.12,
            y: g + 0.7 * s,
            z: w.z + nz * 0.12,
            ux: ux * W * 1.3,
            uy: 0,
            uz: uz * W * 1.3,
            vx: 0,
            vy: -1.4 * s,
            vz: 0,
            color: WINDOW_SPILL,
            strength: 0.45 * direct,
            a0: 1,
            a1: 0,
          });
          const reach = 8 * s;
          const step = 1.2;
          for (let dd = 0.4; dd < reach; dd += step) {
            const cx = w.x + nx * (dd + step / 2);
            const cz = w.z + nz * (dd + step / 2);
            const gy = this.ground(cx, cz);
            if (!Number.isFinite(gy)) continue;
            const f0 = Math.pow(1 - dd / reach, 1.6);
            const f1 = Math.pow(Math.max(0, 1 - (dd + step) / reach), 1.6);
            spill.push({
              x: cx,
              y: gy + 0.04,
              z: cz,
              ux: ux * W * (1.3 + (0.5 * dd) / reach),
              uy: 0,
              uz: uz * W * (1.3 + (0.5 * dd) / reach),
              vx: nx * step,
              vy: 0,
              vz: nz * step,
              color: WINDOW_SPILL,
              strength: 0.4 * direct,
              a0: f0,
              a1: f1,
            });
          }
          glare.push({
            x: w.x + nx * 0.6,
            y: cy + 1.2 * s,
            z: w.z + nz * 0.6,
            color: WINDOW_SPILL,
            size: 7 * s,
            strength: 0.18,
            flicker: false,
          });
        }
      }
    }
    for (const m of [
      buildGlare(glare, time, this.d),
      buildCones(cones, this.d),
      buildShafts(shafts, time, this.d),
      buildSpill(spill, this.d),
    ])
      if (m) {
        this.root.add(m);
        this.trackCard(m);
      }
  }

  private trackCard(m?: THREE.Mesh | null): void {
    if (!m) return;
    this.cards.push(m);
    if (m.renderOrder !== 3) this.airCardCount += (m.geometry as THREE.InstancedBufferGeometry).instanceCount;
  }

  /** where a window or drape ends up: turned away from its wall and pushed back against it */
  private windowFrame(p: PropDef): { x: number; z: number; yaw: number } {
    const L = this.layout;
    let x = p.pos.x;
    let z = p.pos.z;
    let yaw = p.yaw || 0;
    const side = this.wallSide(p.pos);
    if (side) {
      yaw = Math.atan2(-side[0], -side[1]);
      const cell = L.cell;
      if (side[0] !== 0)
        x = L.origin.x + (Math.floor((x - L.origin.x) / cell) + (side[0] > 0 ? 1 : 0)) * cell - side[0] * 0.36;
      if (side[1] !== 0)
        z = L.origin.z + (Math.floor((z - L.origin.z) / cell) + (side[1] > 0 ? 1 : 0)) * cell - side[1] * 0.36;
      // look one more cell out: the face may be one cell further than the prop's own cell
      const c2 = Math.floor((x + side[0] * 0.5 - L.origin.x) / cell);
      const r2 = Math.floor((z + side[1] * 0.5 - L.origin.z) / cell);
      if (L.tiles[r2 * L.cols + c2] !== 2) {
        x += side[0] * cell;
        z += side[1] * cell;
      }
    }
    return { x, z, yaw };
  }

  private buildAmbient(
    kind: string | undefined,
    count: number,
    time: THREE.IUniform,
    wallHeight: number,
  ): THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial> | null {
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
    const mat = this.d.add(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: time,
          uFocus: { value: new THREE.Vector3() },
          uBox: { value: new THREE.Vector3(36, wallHeight + 1.5, 36) },
          uAttn: { value: new THREE.Vector4(1, 1, 1, 0) },
          uShare: { value: 1 },
          uVel: { value: new THREE.Vector3(...T.vel) },
          uSway: { value: T.sway },
          uSize: { value: T.size },
          uStretch: { value: T.stretch },
          uColor: { value: new THREE.Color(T.color).multiplyScalar(T.intensity) },
        },
        vertexShader: /* glsl */ `
        attribute vec4 aSeed;uniform vec4 uAttn;uniform float uShare;
        uniform float uTime; uniform vec3 uFocus; uniform vec3 uBox; uniform vec3 uVel; uniform float uSway; uniform float uSize; uniform float uStretch;
        varying vec2 vUv; varying float vA;
        void main() {
          vec3 p = aSeed.xyz * uBox + uVel * uTime * (0.6 + 0.8 * aSeed.w);
          p.x += sin(uTime * 0.7 + aSeed.w * 40.0) * uSway;
          p.z += cos(uTime * 0.6 + aSeed.w * 30.0) * uSway;
          vec3 rel = mod(p - uFocus + uBox * 0.5, uBox) - uBox * 0.5;
          vec3 wp = vec3(uFocus.x + rel.x, uFocus.y + mod(p.y, uBox.y), uFocus.z + rel.z);
          float edge = 1.0 - smoothstep(0.32, 0.5, max(abs(rel.x) / uBox.x, abs(rel.z) / uBox.z));
          vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          float nearFloor=uAttn.w*(1.-step(14.,length(rel.xz)));
          float sy = mix(1. + uStretch*6.,min(3.,1.+uStretch*6.),nearFloor);
          float size=mix(uSize,min(.055,uSize),nearFloor)*(.6+aSeed.w*.8);
          float depth=max(0.,-(viewMatrix*vec4(wp,1.)).z);
          size=min(size,depth*sqrt(max(0.,2.4*uShare/(sy*projectionMatrix[0][0]*projectionMatrix[1][1]))));
          vec3 pos = wp + (r * position.x + u * position.y * sy) * size;
          vUv = position.xy * 2.0;
          vA = edge * (0.55 + 0.45 * sin(uTime * 2.7 + aSeed.w * 20.0)) * smoothstep(0.0, 0.6, wp.y - uFocus.y);
          if(nearFloor>.5)vA*=step(1.2,wp.y-uFocus.y)*smoothstep(.6,1.8,wp.y-uFocus.y);
          vA=mix(vA,min(.35,vA),nearFloor)*uAttn.x;
          gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
        }`,
        fragmentShader: /* glsl */ `
        uniform vec3 uColor;uniform vec4 uAttn; varying vec2 vUv; varying float vA;
        void main() {
          float a = max(0.0, 1.0 - dot(vUv, vUv)) * vA;float L=dot(uColor,vec3(.2126,.7152,.0722));
          gl_FragColor=vec4(mix(vec3(L),uColor,uAttn.z)*min(1.,.60/max(.001,L)),a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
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
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    if (best) best.flare = 1;
    return best;
  }

  punchLight(x: number, y: number, z: number, hex: number, energy: number): void {
    if (this.impacts.length === 0 || !Number.isFinite(x + y + z)) return;
    let slot = this.impacts[0];
    for (const s of this.impacts) if (s.light.visible && s.energy < slot.energy) slot = s;
    slot.energy = Math.max(slot.energy, energy);
    slot.light.position.set(x, y, z);
    slot.light.color.setHex(hex);
  }

  update(realDt: number, simDt: number, focus: Vec2, objective: Vec2 | null, camera: THREE.Vector3, run?: RunState,glyphs?:GlyphLayer,governor?:ClarityGovernor): void {
    if(run){
      this.updateFixtures(run);
      this.updateOverlays?.(run,this.attention.gain);
      if(glyphs&&governor)this.updateBeats(run,focus,glyphs,governor);
    }
    if(run&&(run.fallenPiers||run.fallenWorks))this.updatePiers?.([...(run.fallenPiers??[]),...(run.fallenWorks??[])],run.outwardPier);
    this.animateRoad?.(realDt,camera);
    this.updateRoof?.(camera,focus);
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
        if(L.dungeonId==='dg.reliquary' && (d>(l.radius*1.5)**2 || !clearMasonryPath(L,(focus.x-L.origin.x)/L.cell,
          (focus.z-L.origin.z)/L.cell,(l.pos.x-L.origin.x)/L.cell,(l.pos.z-L.origin.z)/L.cell)))return;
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
            t.light.position.set(l.pos.x, l.height + this.ground(l.pos.x, l.pos.z), l.pos.z);
            if ((t.light as THREE.SpotLight).isSpotLight) {
              const tg = (t.light as THREE.SpotLight).target;
              tg.position.set(l.pos.x, t.light.position.y - 4, l.pos.z);
              tg.updateMatrixWorld();
            }
            t.light.color.setHex(this.fixtureColor(l));
            t.light.distance = Math.max(2, l.radius) * (this.citadel && l.flicker ? 2 : 1.5);
          }
        }
      } else {
        t.fade = Math.min(1, t.fade + realDt * 3);
      }
      if (t.index >= 0) {
        const l = L.lights[t.index];
        const base = this.citadel
          ? citadelCandela(l, this.lit)
          : Math.max(0, Math.min(4, l.intensity)) * 0.55 * this.lit.lampScale * Math.max(2, l.radius) ** 2;
        let fl = 1;
        if (l.flicker) {
          const ph = t.index * 2.39996;
          fl =
            1 +
            this.attention.motion *
              0.12 *
              (0.45 * Math.sin(this.flickerT * 5.1 + ph) +
                0.35 * Math.sin(this.flickerT * 11.3 + ph * 2) +
                0.2 * Math.sin(this.flickerT * 23.7 + ph * 3));
        }
        t.light.intensity = base * fl * t.fade * (L.dungeonId==='dg.reliquary' && l.height===3.4 ? .70 : 1);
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
      p.flare = Math.max(0, p.flare - realDt * 2);
      p.ring.visible = p.flare > 0.01;
      if (p.ring.visible) {
        p.mat.opacity = clamp01(p.flare * 1.4);
        const s = 0.6 + 0.4 * Math.min(1, (1 - p.flare) * 6 + 0.2);
        p.ring.scale.setScalar(s);
      }
    }
    // beacon cross-fades when the objective moves
    const has = !!objective && Number.isFinite(objective.x + objective.z);
    const moved =
      has &&
      (!this.beaconHas ||
        Math.hypot((objective as Vec2).x - this.beaconPos.x, (objective as Vec2).z - this.beaconPos.y) > 1.5);
    if (!has || moved) {
      this.beaconAlpha = Math.max(0, this.beaconAlpha - realDt * 3);
      if (this.beaconAlpha === 0) {
        this.beaconHas = has;
        if (has) this.beaconPos.set((objective as Vec2).x, (objective as Vec2).z);
      }
    } else {
      this.beaconAlpha = Math.min(1, this.beaconAlpha + realDt * 1.5);
      if (has)
        this.beaconPos.set(
          this.beaconPos.x + ((objective as Vec2).x - this.beaconPos.x) * damp(3, realDt),
          this.beaconPos.y + ((objective as Vec2).z - this.beaconPos.y) * damp(3, realDt),
        );
    }
    // fade the pillar when the player stands on it so it never blinds the view
    const near = Math.hypot(focus.x - this.beaconPos.x, focus.z - this.beaconPos.y);
    this.beacon.visible = this.beaconHas && this.beaconAlpha > 0.01;
    this.beacon.position.set(this.beaconPos.x, this.ground(this.beaconPos.x, this.beaconPos.y), this.beaconPos.y);
    const camNear = Math.hypot(camera.x - this.beaconPos.x, camera.z - this.beaconPos.y);
    this.beaconMat.uniforms.uAlpha.value = this.beaconAlpha * clamp01((near - 1.5) / 4) * clamp01((camNear - 2) / 5);
    if (this.ambient) {
      const a = this.attention,
        n = Math.floor(this.ambientMax * a.density);
      this.ambient.geometry.instanceCount = n;
      this.ambient.material.uniforms.uShare.value =
        (this.ambientBudget * (this.airCardCount ? 0.6 : 1)) / Math.max(1, n);
      this.ambient.material.uniforms.uAttn.value.set(a.gain, a.motion, a.gain, a.state === 'calm' ? 0 : 1);
    }
    for (const m of this.cards) {
      const u = (m.material as THREE.ShaderMaterial).uniforms;
      u.uAttention.value = m.renderOrder === 3 ? this.attention.gain ** 2 : this.attention.gain;
      u.uMotion.value = this.attention.motion;
      if (u.uCardShare) u.uCardShare.value = (0.4 * this.ambientBudget) / Math.max(1, this.airCardCount);
    }
    if (this.propGlow) {
      const u = this.propGlow.uniforms;
      u.uMotion.value = this.attention.motion;
      u.uGain.value = 0.5 + 0.5 * this.attention.gain;
      u.uFocus.value.set(focus.x, focus.z);
    }
    if (this.ambient)
      (this.ambient.material.uniforms.uFocus.value as THREE.Vector3).set(
        focus.x,
        this.ground(focus.x, focus.z),
        focus.z,
      );
    if(this.wardSky){
      const w=wardWeight(focus.x,focus.z);
      this.wardSky.visible=w>.001;
      this.wardSky.material.uniforms.wardMix.value=w;
      lightAtMonument(focus.x,focus.z,this.wardSky.material.uniforms.uSunDir.value);
    }
    this.sky?.update(camera);
    if (this.vegetation) this.vegetation.windAttention.value.set(focus.x, focus.z, this.attention.motion);
    this.vegetation?.update(realDt, focus, camera);
  }

  /** current beacon placement for the ground marker (null when hidden) */
  beaconMarker(): { x: number; z: number; alpha: number } | null {
    return this.beacon.visible ? { x: this.beaconPos.x, z: this.beaconPos.y, alpha: this.beaconAlpha } : null;
  }

  dispose(): void {
    this.root.removeFromParent();
    this.root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      if ((o as THREE.PointLight).isPointLight || (o as THREE.SpotLight).isSpotLight) (o as THREE.PointLight).dispose();
    });
    // the sky keeps its dome, scenery and materials in its own disposer
    this.sky?.dispose();
    this.vegetation?.dispose();
    this.d.dispose();
  }
}
