import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import type { AimState, Entity, IGameSession, IView, Settings, SimEvent, Vec2 } from '../core/types';
import { ActorManager } from './actors';
import { GlyphLayer, HealthBars } from './billboards';
import { CameraRig } from './camera';
import { DecalPool } from './decals';
import { DungeonView } from './dungeon';
import { FxSystem } from './fx';
import { LookCache } from './looks';
import { FloatingText } from './numbers';
import { ROLE_COLOR } from './palette';
import { ParticleSystem } from './particles';
import { qualityProfile, type QualityProfile } from './quality';
import { RigLibrary } from './rig';
import { ScreenOverlay } from './screen';
import { finiteOr, mixHex, scaleHex } from './util';

const KEY_DIR = new THREE.Vector3(0.42, 1, 0.3).normalize();
const SHADOW_HALF = 22;
const _v = new THREE.Vector3();
const _ghost = new THREE.Color();

/** before bloom: clamp HDR and drop non-finite pixels, so no single hot or broken pixel can flood the bloom chain */
const ClampShader = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, uMax: { value: 4.0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uMax; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
      gl_FragColor = vec4(min(c.rgb, vec3(uMax)), c.a);
    }`,
};

/** final pass after OutputPass: tiny contrast curve plus dither so dark fog gradients do not band */
const GradeShader = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, uSeed: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uSeed; varying vec2 vUv;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 s = c.rgb * c.rgb * (3.0 - 2.0 * c.rgb);
      c.rgb = mix(c.rgb, s, 0.12);
      c.rgb += (h(gl_FragCoord.xy) - 0.5) / 255.0;
      gl_FragColor = c;
    }`,
};

class View implements IView {
  private renderer: THREE.WebGLRenderer | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private settings: Settings | null = null;
  private q: QualityProfile = qualityProfile('medium');
  /** quality tier currently built (settings objects are mutated in place by the app, so compare against this) */
  private appliedQuality: Settings['quality'] = 'medium';
  private readonly scene = new THREE.Scene();
  private rig: CameraRig | null = null;
  private composer: EffectComposer | null = null;
  private bloom: UnrealBloomPass | null = null;
  private grade: ShaderPass | null = null;
  private readonly hemi = new THREE.HemisphereLight(0xffffff, 0x202020, 1);
  private readonly key = new THREE.DirectionalLight(0xffffff, 1.8);
  private readonly lightRot = new THREE.Matrix4();
  private readonly lightInv = new THREE.Matrix4();
  private readonly time: THREE.IUniform = { value: 0 };
  private readonly fxRoot = new THREE.Group();
  private lib: RigLibrary | null = null;
  private looks = new LookCache();
  private actors: ActorManager | null = null;
  private decals: DecalPool | null = null;
  private add: ParticleSystem | null = null;
  private norm: ParticleSystem | null = null;
  private glyphs: GlyphLayer | null = null;
  private bars: HealthBars | null = null;
  private numbers: FloatingText | null = null;
  private overlay: ScreenOverlay | null = null;
  private fx: FxSystem | null = null;
  private dungeon: DungeonView | null = null;
  /** half extent of the key light's shadow box (wider over open-air instances) */
  private shadowHalf = SHADOW_HALF;
  private session: IGameSession | null = null;
  private width = 1;
  private height = 1;
  private fps = 60;
  /** seconds left during which a manual look suppresses the autoplay camera */
  private manualLook = 0;
  private lost = false;
  private readonly onLost = (): void => {
    this.lost = true;
  };
  private readonly onRestored = (): void => {
    this.lost = false;
    if (this.renderer) this.renderer.shadowMap.needsUpdate = true;
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (Array.isArray(m)) for (const x of m) x.needsUpdate = true;
      else if (m) m.needsUpdate = true;
    });
  };

  init(canvas: HTMLCanvasElement, settings: Settings): void {    if (this.renderer) this.dispose();
    this.canvas = canvas;
    this.settings = settings;
    this.q = qualityProfile(settings.quality);
    this.appliedQuality = settings.quality;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.1;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.info.autoReset = false;
    r.setClearColor(0x050507, 1);
    this.renderer = r;
    canvas.addEventListener('webglcontextlost', this.onLost);
    canvas.addEventListener('webglcontextrestored', this.onRestored);

    this.rig = new CameraRig(settings);
    this.scene.add(this.hemi, this.key, this.key.target, this.fxRoot);
    this.lightRot.lookAt(KEY_DIR, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
    this.lightInv.copy(this.lightRot).transpose();
    const sc = this.key.shadow.camera;
    sc.left = -SHADOW_HALF;
    sc.right = SHADOW_HALF;
    sc.top = SHADOW_HALF;
    sc.bottom = -SHADOW_HALF;
    sc.near = 1;
    sc.far = 90;
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.035;

    this.lib = new RigLibrary();
    this.actors = new ActorManager(this.scene, this.lib, this.looks);
    this.decals = new DecalPool(this.fxRoot, 180, this.time);
    this.add = new ParticleSystem(6144, true, this.time);
    this.norm = new ParticleSystem(2048, false, this.time);
    this.fxRoot.add(this.add.mesh, this.norm.mesh);
    this.glyphs = new GlyphLayer(160);
    this.bars = new HealthBars(64);
    this.fxRoot.add(this.glyphs.mesh, this.bars.mesh);
    this.numbers = new FloatingText(this.fxRoot, 40);
    this.overlay = new ScreenOverlay();
    this.scene.add(this.overlay.mesh);
    this.fx = new FxSystem({
      parent: this.fxRoot,
      time: this.time,
      add: this.add,
      norm: this.norm,
      decals: this.decals,
      glyphs: this.glyphs,
      numbers: this.numbers,
      actors: this.actors,
      looks: this.looks,
      camera: this.rig,
      overlay: this.overlay,
      settings: () => this.settings as Settings,
    });
    this.applyQuality();
    this.applySettings(settings);
    this.resize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight);
  }

  private applyQuality(): void {
    const r = this.renderer;
    if (!r) return;
    const q = this.q;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pixelRatioCap));
    r.shadowMap.enabled = q.shadows;
    this.key.castShadow = q.shadows;
    if (this.key.shadow.mapSize.x !== q.shadowMapSize) {
      this.key.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
      this.key.shadow.map?.dispose();
      this.key.shadow.map = null;
    }
    if (this.add) this.add.scale = q.particleScale;
    if (this.norm) this.norm.scale = q.particleScale;
    this.composer?.dispose();
    this.bloom?.dispose();
    this.grade?.dispose();
    this.composer = null;
    this.bloom = null;
    this.grade = null;
    if (q.composer && this.rig) {
      const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: q.msaaSamples });
      const composer = new EffectComposer(r, target);
      composer.addPass(new RenderPass(this.scene, this.rig.camera));
      composer.addPass(new ShaderPass(ClampShader));
      // only genuinely hot signals (emissive glows, hostile telegraph rims) cross the threshold
      this.bloom = new UnrealBloomPass(new THREE.Vector2(this.width, this.height), q.bloomStrength, 0.32, 1.15);
      composer.addPass(this.bloom);
      composer.addPass(new OutputPass());
      this.grade = new ShaderPass(GradeShader);
      composer.addPass(this.grade);
      this.composer = composer;
    }
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (Array.isArray(m)) for (const x of m) x.needsUpdate = true;
      else if (m) m.needsUpdate = true;
    });
    this.resize(this.width, this.height);
  }

  setSession(session: IGameSession | null): void {
    this.teardownSession();
    this.session = session;
    if (!session || !this.renderer || !this.rig) return;
    const L = session.world.layout;
    const t = L.theme;
    this.scene.fog = new THREE.FogExp2(t.fog, Math.max(0, Math.min(0.2, finiteOr(t.fogDensity, 0.02))));
    this.scene.background = new THREE.Color(t.sky ? t.sky.horizon : t.fog);
    this.hemi.color.setHex(t.ambient);
    this.hemi.groundColor.setHex(scaleHex(t.floor, 0.5));
    this.hemi.intensity = 2.1;
    this.key.color.setHex(t.key);
    this.key.intensity = 1.9;
    const open = !!t.sky;
    if (open) {
      // moonlit open air: a stronger cool key carries the shapes, a softer sky fill keeps faces out of black
      // the sky fill is a pale moonlit blue (not the theme's deep ambient), so stone in moon shadow stays a readable
      // grey-blue instead of sinking to brown-black; the ground bounce is a neutral cool grey
      this.hemi.color.setHex(mixHex(t.ambient, 0xb2bdd2, 0.58));
      this.hemi.intensity = 2.5;
      this.hemi.groundColor.setHex(mixHex(scaleHex(t.floor, 0.32), 0x2c3240, 0.5));
      this.key.intensity = 2.6;
    }
    this.setShadowHalf(open ? 30 : SHADOW_HALF);
    this.rig.camera.far = open ? 900 : 220;
    this.rig.camera.updateProjectionMatrix();
    this.dungeon = new DungeonView(L, this.q, this.time, this.renderer.capabilities.getMaxAnisotropy() >= 4 ? 4 : 1, KEY_DIR);
    this.scene.add(this.dungeon.root);
    this.rig.setLayout(L);
    if (this.actors) this.actors.ground = this.dungeon.ground;
    if (this.decals) this.decals.ground = this.dungeon.ground;
    this.fx?.bind(session.world, session.playerId, this.dungeon, this.dungeon.ground);
    const p = session.player;
    this.rig.reset(p.yaw, p.pos);
    this.warm(session);
  }

  /** compile every program the session can show before play begins, so the first hit never hitches */
  private warm(session: IGameSession): void {
    if (!this.renderer || !this.rig || !this.actors || !this.bars || !this.decals || !this.fx) return;
    this.bars.begin();
    this.actors.sync(session.world, 1, 0, 0, this.bars, () => _ghost.setRGB(1, 1, 1));
    this.bars.end();
    this.rig.update(0, session.player.pos, session.world.layout, false);
    this.updateKeyLight(session.player.pos);
    this.decals.warm();
    this.fx.warm();
    try {
      this.renderer.compile(this.scene, this.rig.camera);
      this.draw();
    } finally {
      this.decals.begin();
      this.decals.end();
      this.fx.unwarm();
    }
  }

  private teardownSession(): void {
    this.dungeon?.dispose();
    this.dungeon = null;
    this.rig?.setLayout(null);
    if (this.actors) this.actors.ground = () => 0;
    if (this.decals) this.decals.ground = () => 0;
    this.actors?.reset();
    this.fx?.reset();
    this.fx?.bind(null, -1, null);
    this.numbers?.clear();
    this.overlay?.clear();
    this.looks.clear();
    this.scene.fog = null;
    this.scene.background = null;
    this.session = null;
  }

  handleEvents(events: SimEvent[]): void {
    if (!this.session || !this.fx) return;
    for (const ev of events) {
      try {
        this.fx.handle(ev);
      } catch (err) {
        console.error('[view] event', ev.type, err);
      }
    }
  }

  look(dx: number, dy: number, zoom: number): void {
    if (Math.abs(finiteOr(dx, 0)) + Math.abs(finiteOr(dy, 0)) > 0.5) this.manualLook = 2.5;
    this.rig?.look(dx, dy, zoom);
  }

  getAim(): AimState {
    const p = this.session?.player.pos ?? { x: 0, z: 0 };
    if (!this.rig) return { yaw: 0, point: { x: p.x, z: p.z } };
    return this.rig.getAim(p);
  }

  private setShadowHalf(half: number): void {
    this.shadowHalf = half;
    const sc = this.key.shadow.camera;
    sc.left = -half;
    sc.right = half;
    sc.top = half;
    sc.bottom = -half;
    sc.far = half > SHADOW_HALF ? 140 : 90;
    sc.updateProjectionMatrix();
  }

  private updateKeyLight(focus: Vec2): void {
    const half = this.shadowHalf;
    const texel = (half * 2) / Math.max(256, this.q.shadowMapSize);
    _v.set(focus.x, this.dungeon ? this.dungeon.ground(focus.x, focus.z) : 0, focus.z).applyMatrix4(this.lightInv);
    _v.x = Math.round(_v.x / texel) * texel;
    _v.y = Math.round(_v.y / texel) * texel;
    _v.applyMatrix4(this.lightRot);
    this.key.target.position.copy(_v);
    this.key.position.copy(_v).addScaledVector(KEY_DIR, half > SHADOW_HALF ? 60 : 40);
    this.key.target.updateMatrixWorld();
  }

  private ghostColor = (e: Entity): THREE.Color => _ghost.setHex(e.role ? ROLE_COLOR[e.role] : (e.visual.glow ?? e.visual.secondary ?? 0xffffff)).multiplyScalar(0.8);

  render(realDt: number, simDt: number, alpha: number): void {
    const rdt = Math.min(0.25, Math.max(0, finiteOr(realDt, 0)));
    const sdt = Math.min(0.25, Math.max(0, finiteOr(simDt, 0)));
    if (rdt > 0) this.fps += (1 / Math.max(rdt, 1e-3) - this.fps) * Math.min(1, rdt * 2);
    const r = this.renderer;
    if (!r || this.lost) return;
    r.info.reset();
    const session = this.session;
    const rig = this.rig;
    if (!session || !rig || !this.actors || !this.bars || !this.decals || !this.glyphs || !this.fx || !this.add || !this.norm || !this.numbers || !this.overlay) {
      r.setRenderTarget(null);
      r.clear();
      return;
    }
    this.time.value = (this.time.value as number) + sdt;
    const world = session.world;
    this.bars.begin();
    this.actors.sync(world, alpha, sdt, rdt, this.bars, this.ghostColor);
    this.bars.end();

    const pv = this.actors.get(session.playerId);
    const focus = pv ? { x: pv.x, z: pv.z } : session.player.pos;
    let boss = false;
    for (const e of world.entities) {
      if (e.alive && (e.tier === 'boss' || e.tier === 'miniboss') && e.inCombat && Math.hypot(e.pos.x - focus.x, e.pos.z - focus.z) < 32) {
        boss = true;
        break;
      }
    }
    if (session.options.autoplay) {
      // attract / autoplay: nobody steers the camera, so ease it in behind where the player is heading
      this.manualLook = Math.max(0, this.manualLook - rdt);
      const p = session.player;
      if (this.manualLook <= 0 && p.alive) {
        const speed = Math.hypot(p.vel.x, p.vel.z);
        const heading = speed > 1.5 && !p.action ? Math.atan2(p.vel.x, p.vel.z) : p.yaw;
        rig.autoAlign(heading, rdt, p.action ? 1.2 : 2.0);
      }
    }
    rig.update(rdt, focus, world.layout, boss);
    const cam = rig.finalPos;
    for (const v of this.actors.views.values()) {
      const d = Math.hypot(v.x - cam.x, v.chestY() - cam.y, v.z - cam.z);
      // fade bodies (and, through cameraFade, their shells and ghosts) well before they reach the lens
      const near = 1.1 + 0.6 * v.scale;
      const target = d < near * 2.2 ? Math.max(0.1, Math.min(1, (d - near) / (near * 1.2))) : 1;
      v.cameraFade += (target - v.cameraFade) * Math.min(1, rdt * 14);
    }
    this.updateKeyLight(focus);
    this.dungeon?.update(rdt, sdt, focus, boss ? null : session.run.objectivePos, rig.finalPos);

    this.decals.begin();
    this.glyphs.begin();
    this.fx.begin();
    this.fx.update(world, sdt, rdt, alpha);
    this.fx.end();
    this.glyphs.end();
    this.decals.end();
    this.add.flush();
    this.norm.flush();
    this.numbers.update(rdt, rig.camera);
    this.overlay.update(rdt);
    if (this.grade) this.grade.uniforms.uSeed.value = (this.grade.uniforms.uSeed.value + 0.618) % 7;
    this.draw();
  }

  private draw(): void {
    const r = this.renderer;
    const rig = this.rig;
    if (!r || !rig) return;
    if (this.composer) this.composer.render();
    else r.render(this.scene, rig.camera);
  }

  resize(width: number, height: number): void {
    this.width = Math.max(1, Math.floor(finiteOr(width, 1)));
    this.height = Math.max(1, Math.floor(finiteOr(height, 1)));
    if (!this.renderer) return;
    this.renderer.setSize(this.width, this.height);
    this.rig?.setSize(this.width, this.height);
    if (this.composer) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(this.width, this.height);
    }
  }

  applySettings(settings: Settings): void {
    const qualityChanged = !!this.renderer && settings.quality !== this.appliedQuality;
    this.settings = settings;
    this.rig?.applySettings(settings);
    if (this.overlay) this.overlay.reduceFlash = !!settings.reduceFlash;
    if (qualityChanged) {
      this.appliedQuality = settings.quality;
      this.q = qualityProfile(settings.quality);
      this.applyQuality();
      const s = this.session;
      if (s) this.setSession(s);
    }
    if (this.bloom) this.bloom.strength = this.q.bloomStrength * (settings.reduceFlash ? 0.7 : 1);
  }

  project(pos: Vec2, height: number): { x: number; y: number } | null {
    return this.rig ? this.rig.project(pos, height) : null;
  }

  stats(): { drawCalls: number; triangles: number; fps: number } {
    const info = this.renderer?.info.render;
    return { drawCalls: info?.calls ?? 0, triangles: info?.triangles ?? 0, fps: Math.round(this.fps * 10) / 10 };
  }

  /** dev harness: renderer counters and what the architecture builder produced */
  debugInfo(): Record<string, unknown> {
    const r = this.renderer;
    return {
      calls: r?.info.render.calls ?? 0,
      triangles: r?.info.render.triangles ?? 0,
      geometries: r?.info.memory.geometries ?? 0,
      textures: r?.info.memory.textures ?? 0,
      programs: r?.info.programs?.length ?? 0,
      architecture: this.dungeon?.stats ?? null,
    };
  }

  /** dev harness: hard-set the camera orbit (yaw, pitch in radians; distance in metres) */
  debugPose(yaw: number, pitch: number, distance: number): void {
    this.rig?.setPose(yaw, pitch, distance);
    this.manualLook = 1e9;
  }

  debugState(): { camera: { x: number; y: number; z: number }; trauma: number } {
    const p = this.rig?.finalPos;
    return { camera: { x: p?.x ?? 0, y: p?.y ?? 0, z: p?.z ?? 0 }, trauma: this.rig?.trauma ?? 0 };
  }

  dispose(): void {
    this.teardownSession();
    this.fx?.dispose();
    this.actors?.dispose();
    this.decals?.dispose();
    this.add?.dispose();
    this.norm?.dispose();
    this.glyphs?.dispose();
    this.bars?.dispose();
    this.numbers?.dispose();
    this.overlay?.dispose();
    this.lib?.dispose();
    this.composer?.dispose();
    this.bloom?.dispose();
    this.grade?.dispose();
    this.key.shadow.map?.dispose();
    this.key.shadow.map = null;
    this.scene.remove(this.hemi, this.key, this.key.target, this.fxRoot);
    this.fx = this.actors = this.decals = this.add = this.norm = this.glyphs = this.bars = this.numbers = this.overlay = this.lib = null;
    this.composer = this.bloom = this.grade = null;
    if (this.canvas) {
      this.canvas.removeEventListener('webglcontextlost', this.onLost);
      this.canvas.removeEventListener('webglcontextrestored', this.onRestored);
    }
    this.renderer?.dispose();
    this.renderer = null;
    this.rig = null;
    this.canvas = null;
  }
}

export function createView(): IView {
  return new View();
}
