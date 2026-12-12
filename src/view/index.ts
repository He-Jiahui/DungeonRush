import {SkillLens} from './skillLens';
import {wardWeight,lightAtMonument} from './scenes/solstice';
import {GreyWolfScene} from './scenes/greywolf';
import {createStandaloneScene, type StandaloneScene} from './scenes/standalone';
import {nativeLanternTown} from './scenes/lantern-town';
import {nativeGoldenLine} from './scenes/golden-line';
import {nativeUnsungVale} from './scenes/unsung-vale';
import {nativeCastingArena} from './scenes/casting-arena';
import {LootBeams} from './loot';
import * as THREE from 'three';
import type { AimState, CursorPosition, ReplicatedEntity, ISessionView, IView, LookStatus, Settings, SimEvent, Vec2 } from '../core/types';
import { ActorManager } from './actors';
import { CombatMarks } from './combatMarks';
import { Atmosphere, installAtmosphere } from './atmosphere';
import { GlyphLayer, HealthBars } from './billboards';
import { CameraRig } from './camera';
import { partySightOpacity } from './partyOcclusion';
import { DecalPool, DS } from './decals';
import { groundFootprint } from '../core/groundCast';
import { DungeonView } from './dungeon';
import { EntryScene } from './entryScene';
import { playerObjectivePos } from '../run/beats/interact';
import { FxSystem } from './fx';
import { prefetchSpellPrograms } from './vfx/referenceCasts';
import {trackHostRaster} from './vfx/hostRasterState';
import { LightRig, SHADOW_HALF } from './lightrig';
import { LookCache } from './looks';
import { FloatingText } from './numbers';
import { ROLE_COLOR } from './palette';
import { ParticleSystem } from './particles';
import { QuarksLayer } from './quarksLayer';
import { qualityProfile, type QualityProfile } from './quality';
import { RigLibrary } from './rig';
import { ScreenOverlay } from './screen';
import { linkNativeBatch, NativeShaderCache, PostShaderCache, warmShaderPasses } from './shaderWarmup';
import type { NativeFrame } from './webgpu/frame';
import { ContactLighting } from './webgpu/contactLighting';
import { Film } from './webgpu/film';
import { loadStoneGrain } from './webgpu/stoneGrain';
import { SpellPlumes } from './webgpu/spellPlumes';
import { openRenderCanvas, type CanvasUse } from './renderCanvas';
import { isMobileDevice, readAndroidModel, recommendGraphics } from './frameBudget';
import { finiteOr } from './util';

const KEY_DIR = new THREE.Vector3(0.42, 1, 0.3).normalize();
const _v = new THREE.Vector3();
const _ghost = new THREE.Color();
const spellSamplesFor = (dungeonId?: string) =>
  dungeonId === 'scene.golden-line' || dungeonId === 'scene.ritual-circle' || dungeonId === 'scene.stonehenge-solstice' ? 4 : 0;

class View implements IView {
  constructor(private native?: NativeFrame) {}
  private lens=new SkillLens();
  private readonly cursorNdc = new THREE.Vector2();
  private readonly cursorRay=new THREE.Raycaster();
  private referenceScene: GreyWolfScene | null = null;
  private standaloneScene: StandaloneScene | null = null;
  private contacts?: ContactLighting;
  private film?: Film;
  private plumes?: SpellPlumes;
  private renderer: THREE.WebGLRenderer | null = null;
  private releaseRaster?:()=>void;
  private canvas: HTMLCanvasElement | null = null;
  private settings: Settings | null = null;
  private q: QualityProfile = qualityProfile('medium');
  /** quality tier currently built (settings objects are mutated in place by the app, so compare against this) */
  private appliedQuality: Settings['quality'] = 'medium';
  private readonly loot=new LootBeams();
  private readonly scene = new THREE.Scene();
  private rig: CameraRig | null = null;
  private readonly atmo = new Atmosphere();
  private readonly hemi = new THREE.HemisphereLight(0xffffff, 0x202020, 1);
  private readonly key = new THREE.DirectionalLight(0xffffff, 1.8);
  private readonly lights = new LightRig(this.hemi, this.key);
  private readonly postShaders = new PostShaderCache();
  private readonly nativeShaders = new NativeShaderCache();
  private readonly keyDir = KEY_DIR.clone();
  private readonly lightRot = new THREE.Matrix4();
  private readonly lightInv = new THREE.Matrix4();
  private readonly time: THREE.IUniform = { value: 0 };
  private readonly fxRoot = new THREE.Group();
  private readonly textRoot = new THREE.Group();
  private lib: RigLibrary | null = null;
  private looks = new LookCache();
  private actors: ActorManager | null = null;
  private combatMarks?: CombatMarks;
  private decals: DecalPool | null = null;
  private add: ParticleSystem | null = null;
  private norm: ParticleSystem | null = null;
  private quarks: QuarksLayer | null = null;
  private glyphs: GlyphLayer | null = null;
  private bars: HealthBars | null = null;
  private numbers: FloatingText | null = null;
  private overlay: ScreenOverlay | null = null;
  private fx: FxSystem | null = null;
  private dungeon: DungeonView | null = null;
  private activeLayout?: ISessionView['world']['layout'];
  private entry?: EntryScene;
  private entryTimer?: ReturnType<typeof setTimeout>;
  private firstFrame?: Promise<void>;
  /** half extent of the key light's shadow box (wider over open-air instances) */
  private shadowHalf = SHADOW_HALF;
  private shadowAge = Infinity;
  private readonly shadowCenter = new THREE.Vector2(Infinity,Infinity);
  private session: ISessionView | null = null;
  private loadoutReady?: Promise<unknown>;
  private hubWarmTimer?: ReturnType<typeof setTimeout>;
  private hubLoadout = '';
  private editorScene = false;
  private width = 1;
  private height = 1;
  private fps = 60;
  private resolutionScale = 1;
  private hardware?: ReturnType<typeof recommendGraphics>;
  deviceModel = '';
  graphicsRecommendation() {
    if (!this.hardware) {
      const gpu = (this.native?.renderer.backend as {device?: GPUDevice} | undefined)?.device?.adapterInfo;
      let name = gpu?.description || [gpu?.vendor,gpu?.architecture].filter(Boolean).join(' ');
      if (!name && this.renderer) {
        const gl = this.renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
        name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      }
      this.hardware = recommendGraphics(name,navigator.userAgent,navigator.hardwareConcurrency,
        (navigator as Navigator & {deviceMemory?: number}).deviceMemory,this.deviceModel,navigator.maxTouchPoints);
    }
    return this.hardware;
  }
  get adaptiveLighting(){return !!this.contacts;}
  setResolutionScale(scale: number) {
    if (scale === this.resolutionScale) return;
    this.resolutionScale = scale;
    this.resize(this.width,this.height);
  }
  /** seconds left during which a manual look suppresses the autoplay camera */
  private manualLook = 0;
  private lost = false;
  private readonly onLost = (): void => {
    this.lost = true;
    this.postShaders.clear();
    this.fx?.clearPreviewWarmup();
  };
  private readonly onRestored = (): void => {
    this.lost = false;
    if (this.renderer) {
      this.renderer.shadowMap.needsUpdate = true;
      if (!this.referenceScene) this.lights.restore(this.scene, this.renderer);
    }
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      if (Array.isArray(m)) for (const x of m) x.needsUpdate = true;
      else if (m) m.needsUpdate = true;
    });
    // The donor restores its lights and render targets in its own canvas listener.
    queueMicrotask(() => { this.referenceScene?.prepare(undefined,this.editorScene); });
  };

  init(canvas: HTMLCanvasElement, settings: Settings): void {    if (this.renderer) this.dispose();
    this.canvas = canvas;
    // applyQuality resizes during initialization. Start it at the layout size before
    // the renderer can write its temporary 1px dimensions into the canvas style.
    this.width = canvas.clientWidth || canvas.width || 1;
    this.height = canvas.clientHeight || canvas.height || 1;
    this.settings = settings;
    this.resolutionScale = settings.resolutionScale ?? 1;
    this.q = qualityProfile(settings.quality);
    this.appliedQuality = settings.quality;
    // the shared fog model must be in place before the first material compiles
    installAtmosphere();
    const r = this.native?.renderer ?? new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    if (r instanceof THREE.WebGLRenderer) {
      canvas.dataset.renderer = 'webgl2';
      this.renderer = r;
      this.releaseRaster=trackHostRaster(r.getContext() as WebGL2RenderingContext,canvas);
      canvas.addEventListener('webglcontextlost', this.onLost);
      canvas.addEventListener('webglcontextrestored', this.onRestored);
    }
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.1;
    r.shadowMap.type = THREE.PCFShadowMap;
    if (this.renderer) this.renderer.shadowMap.autoUpdate = false;
    r.info.autoReset = false;
    r.setClearColor(0x050507, 1);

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
    this.combatMarks = new CombatMarks(this.fxRoot);
    this.actors.low=settings.quality==='low';
    this.decals = new DecalPool(this.fxRoot, 180, this.time);
    this.add = new ParticleSystem(6144, true, this.time);
    this.norm = new ParticleSystem(2048, false, this.time);
    this.native?.bindParticles(this.add.mesh.material);
    this.native?.bindParticles(this.norm.mesh.material);
    this.fxRoot.add(this.add.mesh, this.norm.mesh);
    this.quarks = new QuarksLayer(this.fxRoot, 8);
    this.glyphs = new GlyphLayer(160);
    this.bars = new HealthBars(64);
    this.fxRoot.add(this.glyphs.mesh, this.bars.mesh);
    this.fxRoot.add(this.textRoot);
    this.numbers = new FloatingText(this.textRoot, 40);
    this.overlay = new ScreenOverlay();
    this.scene.add(this.overlay.mesh);
    this.fx = new FxSystem({
      renderer:this.renderer ?? undefined,
      native:this.native,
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
      quarks: this.quarks,
    });
    if(this.native)this.native.hasVisibleSpells=()=>this.fx?.hasVisibleSourceSpells??false;
    this.applyQuality();
    this.applySettings(settings);
    this.resize(this.width, this.height);
  }

  private applyQuality(): void {
    const r = this.renderer ?? this.native?.renderer;
    if (!r) return;
    const q = this.q;
    if (this.referenceScene) this.referenceScene.setQuality(this.appliedQuality);
    else {
      r.shadowMap.enabled = q.shadows;
    }
    this.key.castShadow = q.shadows;
    if (this.key.shadow.mapSize.x !== q.shadowMapSize) {
      this.key.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
      this.key.shadow.map?.dispose();
      this.key.shadow.map = null;
    }
    if (this.add) this.add.scale = q.particleScale;
    if (this.norm) this.norm.scale = q.particleScale;
    this.native?.setBloom(q.bloomStrength);
    // The donor updates its render targets and shadow variants in setQuality.
    if (!this.referenceScene) this.resize(this.width, this.height);
  }

  private applyRenderOptions() {
    const mode=this.settings?.dynamicShadows;
    const enabled=mode==='on' || (mode!=='off' && this.q.shadows);
    const renderer=this.native?.renderer??this.renderer;
    if(!renderer)return;
    const post=this.settings?.postEffects;
    const postEffects=post==='on'||(post!=='off'&&this.q.composer);
    const edgeAA=this.settings?.edgeAA??'auto';
    this.standaloneScene?.setGraphics?.({quality:this.appliedQuality,shadows:enabled,postEffects,edgeAA});
    if(this.native){
      if(this.actors)this.actors.detailedMotion=this.appliedQuality==='high' && !this.settings?.reduceMotion &&
        !this.editorScene && !isMobileDevice(navigator.userAgent,navigator.maxTouchPoints);
      Object.assign(this.native.graphics,{shadows:enabled,postEffects,edgeAA});
      // Explicit post effects opts medium/high into the shadow march. Auto retains its device budget.
      Object.assign(this.native.shaftFrame,{quality:this.appliedQuality,postEffects:post==='on' && postEffects,
        reduceFlash:!!this.settings?.reduceFlash});
      const detailed=!!(this.session && !this.editorScene && this.q.contactPixels && postEffects && !this.settings?.reduceFlash &&
        this.settings?.fxDensity !== 'essential' && !isMobileDevice(navigator.userAgent,navigator.maxTouchPoints));
      // Vale shades its custom fragments and water before its own temporal AO.
      const shared=detailed && !!(this.referenceScene || this.standaloneScene) && this.activeLayout?.dungeonId!=='scene.unsung-vale';
      this.native.setSurfaces(shared,detailed);
      if (shared) {
        this.contacts ??= new ContactLighting(this.native, this.native.spellSamples || 1, this.q.contactPixels,
          this.activeLayout?.dungeonId==='scene.lanterntown');
      } else {
        this.contacts?.dispose();
        this.contacts = undefined;
      }
      if(this.native.surfaceTextures && this.activeLayout && this.referenceScene){
        this.film??=new Film(this.native,this.activeLayout.dungeonId);
        this.film.motion=!this.settings?.reduceMotion;
        this.native.jitter=(frame,camera)=>this.film?.jitter(frame,camera);
      }else{
        this.film?.dispose();this.film=undefined;this.native.jitter=undefined;
      }
      this.native.internalScale=this.film?this.resolutionScale:1;
      if(this.film && !this.settings?.reduceMotion)this.plumes??=new SpellPlumes(this.native);
      else {this.plumes?.dispose();this.plumes=undefined;}
      this.native.setGrain(this.film && this.settings?.textureDetail!=='compact' ? loadStoneGrain : undefined);
      this.referenceScene?.gfx.resize(this.film?1:this.resolutionScale);
    }
    this.referenceScene?.gfx.setPostEffects(postEffects,edgeAA!=='off');
    this.referenceScene?.gfx.setShadows(enabled);
    renderer.shadowMap.enabled=enabled;
    this.key.castShadow=enabled;
  }

  showLoot(items:readonly import('../core/types').Item[]){
    const ground = this.entry?.ground ?? this.dungeon?.ground;
    if (!this.session || !ground) return;
    (this.entry?.scene ?? this.scene).add(this.loot);
    this.loot.display(items,this.session.player.pos,ground);
  }

  setSession(session: ISessionView | null, preview = false, progressive = false): void {
    clearTimeout(this.hubWarmTimer);
    this.hubLoadout = '';
    this.lens.clear();
    this.setGroundPreview(null);
    this.teardownSession();
    this.editorScene = preview;
    this.session = session;
    if (!session || !(this.renderer || this.native) || !this.rig) return;
    const L = this.activeLayout=session.world.layout;
    this.rig.setLayout(L);
    this.rig.reset(session.player.yaw,session.player.pos);
    if (progressive && !preview) {
      const compact = this.appliedQuality === 'low';
      const entry = this.entry = new EntryScene(session, compact);
      if (compact && this.bars && this.actors) entry.scene.add(this.textRoot,this.bars.mesh,this.actors.blobs);
      if (this.canvas) this.canvas.dataset.detail = compact ? 'compact' : 'streaming';
      if (this.actors) this.actors.ground = entry.ground;
      this.render(0,0,1);
      this.firstFrame = Promise.resolve(this.native?.waitForSubmittedWork()).then(() => {
        if (entry !== this.entry) return;
        if (compact) {
          entry.startDetails();
          return;
        }
        if (this.native) prefetchSpellPrograms(this.native, session.world);
        // Give the player time to dismiss the intro and act before synchronous
        // world construction, especially on WebGL where the first draw can stall.
        this.entryTimer = setTimeout(() => {
          if (entry !== this.entry) return;
          void this.loadDetail(session, entry).catch(error => {
            if (this.entry === entry) {
              if (this.canvas) this.canvas.dataset.detail = 'failed';
              console.warn('[DungeonRush] detail loading failed',error);
            }
          });
        }, 2500);
      });
      return;
    }
    this.buildScene(session);
  }

  private async loadDetail(session: ISessionView, entry: EntryScene) {
    this.buildScene(session);
    await this.prepareScene(entry);
    if (entry !== this.entry || this.lost) return;
    this.entry = undefined;
    if (this.loot.parent === entry.scene) this.scene.add(this.loot);
    if (this.canvas) this.canvas.dataset.detail = 'ready';
    entry.dispose();
  }

  private buildScene(session: ISessionView) {
    if (!this.rig) return;
    const L = session.world.layout;
    const t = L.theme;
    this.keyDir.copy(KEY_DIR);
    if(t.style==='steppe')this.keyDir.set(.612,.108,.783).normalize(); // golden-line: azimuth 38掳, elevation 6.2掳
    if(t.style==='crag')this.keyDir.set(.53274,.20791,-.82034).normalize(); // Vale: WORLD.sun, azimuth 33掳, elevation 12掳
    this.lightRot.lookAt(this.keyDir,new THREE.Vector3(),new THREE.Vector3(0,1,0));
    this.lightInv.copy(this.lightRot).transpose();
    this.atmo.apply(this.scene, L, this.keyDir);
    const nativeLighting = !L.dungeonId.startsWith('scene.');
    const lit = this.lights.apply(this.scene, this.renderer, t, this.keyDir, nativeLighting);
    this.overlay?.setVignette(0); // The selected scene owns its final grade.
    this.setShadowHalf(lit.shadowHalf);
    this.rig.camera.far = lit.cameraFar;
    this.rig.camera.updateProjectionMatrix();
    const anisotropy = this.native?.renderer.getMaxAnisotropy() ?? this.renderer!.capabilities.getMaxAnisotropy();
    this.dungeon = new DungeonView(L, this.q, this.time, anisotropy >= 4 ? 4 : 1, this.keyDir, nativeLighting);
    this.scene.add(this.dungeon.root);
    if (this.actors) this.actors.ground = this.dungeon.ground;
    if (this.decals) this.decals.ground = this.dungeon.ground;
    if(this.native)this.native.spellSamples=spellSamplesFor(L.dungeonId);
    this.loadoutReady = this.fx?.bind(session.world, session.playerId, this.dungeon, this.dungeon.ground, this.editorScene);
    if (this.native) {
      const frame=this.native;
      const effects=(camera:THREE.PerspectiveCamera)=>this.drawNativeLayers(frame,camera);
      if(L.dungeonId==='scene.lanterntown'){
        this.standaloneScene=nativeLanternTown(this.scene,frame,this.appliedQuality,effects);
      }else if(L.dungeonId==='scene.golden-line'){
        this.standaloneScene=nativeGoldenLine(L,this.scene,frame,effects);
      }else if(L.dungeonId==='scene.unsung-vale'){
        this.standaloneScene=nativeUnsungVale(this.scene,frame,this.appliedQuality,effects);
      }else if(L.dungeonId==='scene.stonehenge-solstice'||L.dungeonId==='scene.night-watch'){
        this.standaloneScene=nativeCastingArena(L.dungeonId==='scene.night-watch'?'night-watch':'stonehenge-solstice',this.scene,frame,effects);
      }else if(L.dungeonId==='scene.ritual-circle'||L.dungeonId==='scene.bending-yard'||L.dungeonId==='scene.rune-court'){
        const arena=L.dungeonId==='scene.bending-yard'?'bending-yard':L.dungeonId==='scene.rune-court'?'rune-court':'ritual-circle';
        this.standaloneScene=nativeCastingArena(arena,this.scene,frame,effects);
      }else frame.bind(this.q.bloomStrength);
      if (!this.standaloneScene && L.dungeonId.startsWith('scene.')) {
        this.shadowAge=Infinity;
        return;
      }
    }
    if (this.renderer)this.standaloneScene=createStandaloneScene(L,this.scene,this.renderer);
    if (this.standaloneScene) this.applyRenderOptions();
    this.key.visible = this.hemi.visible = false;
    if(!this.standaloneScene){
      const native=this.native;
      this.referenceScene = new GreyWolfScene(this.scene, native?.renderer ?? this.renderer!, L, this.appliedQuality,
        this.postShaders, this.fx?.shaderSamples() ?? [],native,
        native ? camera=>this.drawNativeLayers(native,camera) : undefined,this.settings?.textureDetail);
      if(native && (L.dungeonId==='dg.crags' || L.dungeonId==='dg.reliquary' || L.dungeonId==='dg.steppe')){
        const sun=this.referenceScene.gfx.scene.getObjectByName('sun') as THREE.DirectionalLight | undefined;
        if(sun?.isDirectionalLight)native.shaftSun=sun;
      }
      this.referenceScene.setReducedFlash(!!this.settings?.reduceFlash);
      this.applyRenderOptions();
      if(!native)this.referenceScene.gfx.resize(this.resolutionScale);
      if (this.actors && this.bars) {
        this.bars.begin();
        this.actors.sync(session.world, 1, 0, 0, this.bars, this.ghostColor, session.player,!!this.settings?.reduceFlash);
        this.referenceScene.updateActors(this.actors, session.world.entities, 0);
        this.bars.end();
      }
      this.referenceScene.prepare(this.loadoutReady,this.editorScene);
    }
    this.shadowAge = Infinity;
    if(this.renderer)this.renderer.shadowMap.needsUpdate = true;
  }

  entryReady() {
    return this.firstFrame ?? this.prepareScene();
  }

  private async prepareScene(entry?: EntryScene) {
    const session = this.session;
    const previewScene = this.editorScene && this.referenceScene;
    const current = () => !!this.session && !this.lost && this.entry === entry &&
      (this.session === session || (!!previewScene && this.referenceScene === previewScene));
    const ready = () => this.referenceScene?.entryReady() ?? this.standaloneScene?.ready;
    const stage = this.standaloneScene, renderer = this.renderer, camera = this.rig?.camera;
    // The embedded stage and the host use separate GL contexts. Once the
    // stage installs its lights, link the host's actors and detached FX too.
    const foreground = stage?.foreground;
    const actorsReady = foreground && renderer && camera && stage.ready.then(() => {
      const cancelled = () => !current() || stage !== this.standaloneScene;
      if (cancelled()) return;
      return warmShaderPasses(renderer, [{
        scene: foreground, root: foreground, camera, target: () => null, detached: this.fx?.shaderSamples(),
      }], cancelled);
    });
    let sceneReady;
    do {
      sceneReady = ready();
      await Promise.all([sceneReady, actorsReady, this.loadoutReady, this.contacts?.ready, this.film?.ready, this.plumes?.ready]);
      if (!current()) return;
    } while (sceneReady !== ready());
    // Shadows, height baking and native compositors select additional programs during a draw.
    // Compile against the current camera without advancing simulation.
    this.referenceScene?.gfx.refreshHeightMap();
    if (this.native && !this.referenceScene && this.rig) {
      const frame = this.native, camera = this.rig.camera;
      const prepare = () => frame.prepare(this.scene, camera, this.fx?.shaderSamples(), this.standaloneScene?.entryTarget);
      if (this.editorScene) await prepare();
      else await frame.enqueueWarm(async () => {
        if (current()) await linkNativeBatch(frame.renderer, prepare);
      });
    }
    if (!current()) return;
    // Populate the live effect buffers (including instance counts) before the
    // first detailed draw. Keep the entry pass available while the GPU finishes.
    this.render(0, 0, 1, true, true);
    await this.native?.waitForSubmittedWork();
    if (current() && this.native && !this.editorScene)
      this.nativeShaders.remember(this.native.renderer);
  }

  prewarmLoadout(ids: readonly string[], dungeonId?: string, companionIds: readonly string[] = []) {
    if (this.appliedQuality === 'low') return;
    const samples = this.native ? spellSamplesFor(dungeonId) : 0;
    const key = [samples, ...new Set(ids.slice().sort()), '/', ...new Set(companionIds.slice().sort())].join('|');
    if (this.session || key === this.hubLoadout || !(this.renderer || this.native)) return;
    this.hubLoadout = key;
    clearTimeout(this.hubWarmTimer);
    // Give quick launches priority over compiling the entire selected loadout.
    // setSession cancels this timer and the detail pass requests the same work.
    this.hubWarmTimer = setTimeout(() => {
      if (!this.session && !this.lost) {
        if (this.native) this.native.spellSamples = samples;
        this.fx?.prewarmLoadout(ids, companionIds);
      }
    }, 1600);
  }

  private teardownSession(): void {
    this.contacts?.dispose();
    this.contacts = undefined;
    this.film?.dispose();this.film=undefined;
    this.plumes?.dispose();this.plumes=undefined;
    if(this.native){this.native.jitter=undefined;this.native.internalScale=1;}
    clearTimeout(this.entryTimer);
    if (this.canvas) delete this.canvas.dataset.detail;
    this.firstFrame = undefined;
    if (this.entry?.compact && this.bars && this.actors) {
      this.fxRoot.add(this.textRoot,this.bars.mesh);
      this.scene.add(this.actors.blobs);
    }
    this.entry?.dispose();
    this.entry = undefined;
    this.native?.unbind();
    this.loadoutReady = undefined;
    this.standaloneScene?.dispose();
    this.standaloneScene=null;
    this.referenceScene?.dispose();
    this.referenceScene = null;
    this.key.visible = this.hemi.visible = true;
    this.loot.clearRewards();this.loot.removeFromParent();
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
    this.atmo.clear(this.scene);
    this.lights.clear(this.scene);
    this.session = null;
  }

  prewarmPreview(ids: readonly string[]) { return this.fx?.prewarmPreview(ids); }

  rewindPreview(session: ISessionView, changedTake = false): void {
    this.session = session;
    this.lens.clear();
    this.setGroundPreview(null);
    this.fx?.rewindPreview(session.world, session.playerId);
    this.quarks?.clear();
    if (changedTake) this.looks.clear();
    this.actors?.rewindPreview(session.world, changedTake);
    this.overlay?.clear();
    this.numbers?.clear();
    this.time.value = 0;
  }

  handleEvents(events: SimEvent[]): void {
    if (!this.session || !this.fx) return;
    for (const ev of events) {
      if (this.entry) {
        this.entry.event(ev);
        if (this.entry.compact && (ev.type === 'damage' || ev.type === 'heal')) {
          const {world,playerId} = this.session;
          const target = world.getEntity(ev.targetId);
          if (target) this.fx.number(ev,target,world,playerId);
        }
        continue;
      }
      if(ev.type==='skillCamera'&&ev.id===this.session?.playerId&&!this.settings?.reduceMotion)this.lens.start(ev.cue,ev.point,ev.castId);
      if(ev.type==='interrupted'&&ev.id===this.session?.playerId)this.lens.stop(ev.castId);
      if(ev.type==='wipe')this.lens.clear();
      try {
        this.fx.handle(ev);
        if(this.plumes && ev.type==='abilityRelease' && ev.feel!=='none' &&
          (this.settings?.fxDensity!=='focus' || ev.id===this.session.playerId) && this.session.world.getEntity(ev.id)?.team==='party'){
          const actor=this.actors?.get(ev.id),look=this.looks.ability(ev.abilityId);
          if(actor && look.timeline.stages.release!=='silent'){
            const origin=actor.castPoint(_v);
            this.plumes.pool.push(this.session.world.time,origin,ev.yaw,look.color,
              ev.feel==='large'?1.35:ev.feel==='medium'?1:.75,look.heal?1.6:.3);
          }
        }
        if(ev.type==='wipe')this.plumes?.pool.clear();
      } catch (err) {
        console.error('[view] event', ev.type, err);
      }
    }
  }

  followYaw(heading: number, dt: number): void {
    this.rig?.autoAlign(heading, Math.min(dt, .1), 5, Math.PI);
  }

  look(dx: number, dy: number, zoom: number, stick = false): void {
    if (!dx && !dy && !zoom) return;
    if (Math.abs(finiteOr(dx, 0)) + Math.abs(finiteOr(dy, 0)) > 0.5) this.manualLook = 2.5;
    if(this.referenceScene?.camera && this.settings && this.rig)this.referenceScene.camera.look(dx,dy,zoom,this.settings,this.rig,stick);
    else this.rig?.look(dx, dy, zoom, stick);
  }

  private preview: import('../core/types').ResolvedShape | null = null;
  private readonly previewColor = new THREE.Color(0x48c6b0);
  private previewEye?: THREE.Vector3;
  private previewFocus = new THREE.Vector3();
  setPreviewCamera(position: {x:number;y:number;z:number}, target: {x:number;y:number;z:number}) {
    (this.previewEye ??= new THREE.Vector3()).copy(position);
    this.previewFocus.copy(target);
  }
  private readonly previewRim = new THREE.Color(0xdbfff0);
  setGroundPreview(shape: import('../core/types').ResolvedShape | null) {
    if (this.canvas && !!shape !== !!this.preview) this.canvas.style.cursor = shape ? 'crosshair' : '';
    this.preview = shape;
  }

  getAim(cursor?: CursorPosition): AimState {
    const p = this.session?.player.pos ?? { x: 0, z: 0 };
    if (!this.rig) return { yaw: 0, point: { ...p } };
    const aim=this.referenceScene?.camera?.aim(p)??this.rig.getAim(p);
    const ground = this.dungeon?.ground ?? this.entry?.ground;
    if (!cursor || !this.canvas || !ground) return aim;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return aim;
    this.cursorNdc.set(2 * (cursor.x - rect.left) / rect.width - 1, 1 - 2 * (cursor.y - rect.top) / rect.height);
    this.cursorRay.setFromCamera(this.cursorNdc, this.rig.camera);
    const ray = this.cursorRay.ray;
    // Intersect the rendered floor, never blades or characters. Refine the
    // first crossing so the cursor doesn't jump between steps on a slope.
    for (let t = .3; t < 120; t += .3) {
      ray.at(t, _v);
      if (_v.y > ground(_v.x, _v.z)) continue;
      let lo = t - .3, hi = t;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        ray.at(mid, _v);
        if (_v.y > ground(_v.x, _v.z)) lo = mid;
        else hi = mid;
      }
      break;
    }
    // Above the horizon, preserve the cursor bearing and let skill range clamp it.
    return {...aim, cursorPoint: {x:_v.x, z:_v.z}};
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
    this.key.position.copy(_v).addScaledVector(this.keyDir, half > SHADOW_HALF ? 60 : 40);
    this.key.target.updateMatrixWorld();
  }

  private ghostColor = (e: ReplicatedEntity): THREE.Color => _ghost.setHex(e.role ? ROLE_COLOR[e.role] : (e.visual.glow ?? e.visual.secondary ?? 0xffffff)).multiplyScalar(0.8);

  render(realDt: number, simDt: number, alpha: number, present = true, preparingDetail = false): void {
    const rdt = Math.min(0.25, Math.max(0, finiteOr(realDt, 0)));
    const sdt = Math.min(0.25, Math.max(0, finiteOr(simDt, 0)));
    if (rdt > 0) this.fps += (1 / Math.max(rdt, 1e-3) - this.fps) * Math.min(1, rdt * 2);
    const r = this.renderer ?? this.native?.renderer;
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
    if(this.activeLayout!==world.layout){this.setSession(session,this.editorScene,!!this.firstFrame);return;}
    this.bars.begin();
    this.actors.sync(world, alpha, sdt, rdt, this.bars, this.ghostColor,session.player,!!this.settings?.reduceFlash);
    this.referenceScene?.updateActors(this.actors,world.entities,sdt);
    this.bars.end();

    const pv = this.actors.get(session.playerId);
    const focus = pv ? { x: pv.x, z: pv.z } : session.player.pos;
    let boss = false, nearest = 32;
    let opponent: ReturnType<ActorManager['get']>;
    for (const e of world.entities) {
      if (!e.alive || !e.inCombat || (e.tier !== 'boss' && e.tier !== 'miniboss')) continue;
      const distance = Math.hypot(e.pos.x - focus.x, e.pos.z - focus.z);
      if (distance >= nearest) continue;
      nearest = distance;
      boss = true;
      opponent = this.actors.get(e.id);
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
    if (this.previewEye) {
      rig.camera.position.copy(this.previewEye);
      rig.camera.lookAt(this.previewFocus);
      rig.camera.updateMatrixWorld();
      rig.finalPos.copy(this.previewEye);
      rig.basePos.copy(this.previewEye);
      this.referenceScene?.camera.useEditorPose(rig.camera);
      if (pv) pv.group.visible = true;
    } else if(this.referenceScene?.camera) {
      const height=pv ? pv.gy+pv.tilt.position.y*pv.scale : this.dungeon!.ground(focus.x,focus.z);
      this.referenceScene.camera.update(rdt,focus,height,pv?.speed??0,(pv?.gait??0)/Math.PI,rig,this.settings!,opponent);
      if(pv)pv.group.visible=!this.referenceScene.camera.bodyHidden;
    } else rig.update(rdt, focus, world.layout, boss, opponent);
    if (this.entry && !preparingDetail) {
      if (this.entry.compact) {
        this.numbers.reduceMotion = !!this.settings?.reduceMotion;
        this.numbers.update(rdt,rig.camera);
      }
      if (present) {
        const gl=this.renderer, native=this.native;
        const glTarget=gl?.getRenderTarget(), nativeTarget=native?.renderer.getRenderTarget(), clear=r.autoClear;
        try {
          r.setRenderTarget(null);
          r.autoClear = true;
          this.entry.update(this.actors.views,rig.camera,this.preview);
          if (native) native.drawSource(this.entry.scene,rig.camera);
          else gl?.render(this.entry.scene,rig.camera);
        } finally {
          if (native) native.renderer.setRenderTarget(nativeTarget ?? null);
          else gl?.setRenderTarget(glTarget ?? null);
          r.autoClear = clear;
        }
      }
      return;
    }
    const cam = rig.finalPos;
    const heroChest=pv && !this.referenceScene?.camera?.bodyHidden
      ? {x:pv.x,y:pv.chestY(),z:pv.z} : null;
    for (const v of this.actors.views.values()) {
      const d = Math.hypot(v.x - cam.x, v.chestY() - cam.y, v.z - cam.z);
      // fade bodies (and, through cameraFade, their shells and ghosts) well before they reach the lens
      const near = 1.1 + 0.6 * v.scale;
      let target = d < near * 2.2 ? Math.max(0.1, Math.min(1, (d - near) / (near * 1.2))) : 1;
      if(heroChest && v.id!==session.playerId && world.getEntity(v.id)?.team==='party')
        target=Math.min(target,partySightOpacity(cam,heroChest,v.x,v.chestY(),v.z,.78*v.scale));
      v.cameraFade += (target - v.cameraFade) * Math.min(1, rdt * 14);
    }
    this.actors.updateContours(world,session.player,rig.camera,this.settings!,this.resolutionScale);
    this.combatMarks?.update(this.actors,world,session.player,rig.camera,this.settings!);
    if(world.layout.theme.style==='steppe'){
      const w=wardWeight(focus.x,focus.z),rig=this.lights.look!;
      this.keyDir.set(.612,.108,.783).lerp(lightAtMonument(focus.x,focus.z,_monumentSun),w).normalize();
      this.lightRot.lookAt(this.keyDir,_v.set(0,0,0),_upAxis);this.lightInv.copy(this.lightRot).transpose();
      this.key.color.setHex(rig.keyColor).lerp(_wardSunColor,w);this.key.intensity=5+w*(2.9*Math.PI*.72-5);
      this.hemi.color.setHex(rig.hemiSky).lerp(_wardFill,w);this.hemi.intensity=.92+w*(.56*Math.PI*1.25-.92);
      this.atmo.setFieldLight(this.keyDir,1-w);if(this.scene.fog instanceof THREE.FogExp2)this.scene.fog.density=THREE.MathUtils.lerp(.0021,.00115,w);
      this.scene.environmentIntensity=(this.scene.background instanceof THREE.Texture?4.4:rig.envIntensity)*(1-w);
    }
    // Keep shadow projection and map on the same clock. Transitions and large
    // camera moves refresh immediately; nearby character shadows run at 30 Hz.
    this.shadowAge += rdt;
    if (this.shadowAge >= 1/30 - .0001 || Math.hypot(focus.x-this.shadowCenter.x,focus.z-this.shadowCenter.y)>1) {
      this.updateKeyLight(focus);
      if (this.renderer) this.renderer.shadowMap.needsUpdate = true;
      this.shadowCenter.set(focus.x,focus.z);
      this.shadowAge = 0;
    }


    this.decals.begin();
    this.glyphs.begin();
    this.fx.begin();
    this.fx.update(world, sdt, rdt, alpha,session.options.depth);
    this.fx.end();
    const gov = this.fx.clarity,
      att = gov.attention;
    if(this.native){this.native.shaftFrame.attention=att.state;this.native.shaftFrame.warningActive=gov.hazards.length>0;}
    this.add.limitCoverage(rig.camera, gov);
    if (this.dungeon) {
      this.dungeon.attention = att;
      const reserve = att.state === 'calm' ? 0.06 : att.state === 'engaged' ? 0.04 : 0.03;
      this.dungeon.ambientBudget = gov.reserveAmbient(reserve);
    }
    this.dungeon?.update(rdt, sdt, focus, boss ? null : playerObjectivePos(session), rig.finalPos, session.run,this.glyphs,gov);
    this.quarks?.update(rdt);
    this.glyphs.end();
    const action = session.player.action;
    let placement = this.preview;
    if (!placement && action?.phase === 'windup') {
      placement = action.telegraph;
      if (!placement) {
        const def = session.player.abilities.find(state => state.def.id === action.abilityId)?.def;
        if (def?.targeting === 'ground') placement = groundFootprint(def, session.player.pos, action.aimPoint);
      }
    }
    if (placement && session.player.alive) {
      const progress = this.preview || !action ? 0 : Math.min(1, action.t / Math.max(.001, action.duration));
      this.decals.next()?.look(DS.placement, this.previewColor, this.previewRim, progress, .95, {
        layer: 2, fill: this.preview ? 0 : 1,
      }).resolved(placement);
    }
    this.decals.end();
    this.add.flush();
    this.norm.flush();
    this.numbers.update(rdt, rig.camera);
    this.overlay.update(rdt);
    this.lens.render(rig.camera,sdt,()=>{ if (present) this.draw(sdt); });
  }

  private drawNativeLayers(frame:NativeFrame,camera:THREE.PerspectiveCamera) {
    const scene=this.referenceScene?.gfx.scene??this.scene;
    const launches=this.plumes?.advance(frame,this.session?.world.time??0,this.scene.position);
    this.contacts?.draw(frame,camera,scene,launches);
    const action=this.session?.player.action;
    this.film?.draw(frame,camera,action?.phase==='windup' && action.duration>.6 ? Math.sin(Math.PI*Math.min(1,action.t/action.duration)):0);
    this.plumes?.draw(frame,camera,scene);
    this.fx?.drawNativeSpells(frame,camera);
  }

  private draw(dt=0): void {
    if(this.referenceScene && this.rig){this.referenceScene.draw(this.rig.camera,dt,this.session?.run);return;}
    if(this.standaloneScene && this.rig){
      const stage=this.standaloneScene,camera=this.rig.camera;
      if(this.native && this.contacts)this.native.drawStage(stage.entryTarget,()=>stage.draw(camera,dt,this.session?.world.time,this.session?.player.pos));
      else stage.draw(camera,dt,this.session?.world.time,this.session?.player.pos);
      return;
    }
    if(this.native && this.rig){
      const frame=this.native, camera=this.rig.camera;
      frame.draw(this.scene,camera,()=>this.drawNativeLayers(frame,camera));
      return;
    }
    const r = this.renderer;
    const rig = this.rig;
    if (!r || !rig) return;
    r.setRenderTarget(null);
    r.clear();
  }

  resize(width: number, height: number): void {
    // Both browser zoom and resolution scaling affect the backing store.
    const ratio = Math.min(window.devicePixelRatio || 1, this.q.pixelRatioCap) * this.resolutionScale;
    const minSize = Math.max(1, Math.ceil(1 / ratio));
    this.width = Math.max(minSize, Math.floor(finiteOr(width, minSize)));
    this.height = Math.max(minSize, Math.floor(finiteOr(height, minSize)));
    const renderer = this.renderer ?? this.native?.renderer;
    if (!renderer) return;
    if (!this.referenceScene) renderer.setPixelRatio(ratio);
    renderer.setSize(this.width, this.height, false);
    this.rig?.setSize(this.width, this.height);
    if(this.native)this.native.internalScale=this.film?this.resolutionScale:1;
    this.referenceScene?.gfx.resize(this.film?1:this.resolutionScale);
    this.standaloneScene?.resize(this.width,this.height);
  }

  applySettings(settings: Settings): void {
    const qualityChanged = !!(this.renderer || this.native) && settings.quality !== this.appliedQuality;
    this.settings = settings;
    this.rig?.applySettings(settings);
    this.actors?.setContour(settings.actorContour);
    this.referenceScene?.setTextureDetail(settings.textureDetail,settings.quality);
    if (this.overlay) this.overlay.reduceFlash = !!settings.reduceFlash;
    this.referenceScene?.setReducedFlash(!!settings.reduceFlash);
    if (this.actors) this.actors.low=settings.quality==='low';
    if (qualityChanged) {
      const switchScene = this.firstFrame && this.session &&
        (this.appliedQuality === 'low') !== (settings.quality === 'low');
      this.appliedQuality = settings.quality;
      this.q = qualityProfile(settings.quality);
      if (settings.quality === 'low') {
        clearTimeout(this.hubWarmTimer);
        this.hubLoadout = '';
      }
      // Changing the renderer keeps the live game, party and clock intact.
      if (switchScene && this.session) this.setSession(this.session,false,true);
      this.applyQuality();
      this.dungeon?.setQuality(this.q);
      this.referenceScene?.prepare(this.loadoutReady,this.editorScene);
    }
    this.applyRenderOptions();
  }

  project(pos: Vec2, height: number): { x: number; y: number } | null {
    return this.rig ? this.rig.project(pos, height) : null;
  }

  stats(): { drawCalls: number; triangles: number; fps: number } {
    if (this.native) {
      const info=this.native.renderer.info.render;
      return {drawCalls:info.drawCalls,triangles:info.triangles,fps:Math.round(this.fps*10)/10};
    }
    const info = this.standaloneScene?.stats?.() ?? this.renderer?.info.render;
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
      vfx: this.fx
        ? {
            brightPixelShare: this.fx.clarity.brightPixelShare,
            burstDecorative: this.fx.clarity.burstDecorative,
            ambientAttention: this.fx.clarity.attention.gain,
            attentionState: this.fx.clarity.attention.state,
            numbersVisible: this.numbers?.budget.entries.length,
            numbersSpawnPer250ms: this.numbers?.budget.recent,
            signatureMeshes: this.fx.signatures.count,
          }
        : null,
      architecture: this.dungeon?.stats ?? null,
      look: this.debugLook(),
    };
  }

  debugLook(): LookStatus | null {
    const s = this.session;
    const r = this.renderer;
    const d = this.dungeon;
    if (!s || !r || !d) return null;
    const L = s.world.layout;
    const a = this.atmo.look;
    let v:{blades:number;plants:number}|undefined=d.vegetation?.stats;
    let bakedLamps=0;
    if(L.theme.style==='steppe'||L.theme.style==='crag'||L.theme.style==='town'){
      let blades=0,plants=0;d.root.traverse(o=>{const n=(o as THREE.InstancedMesh).count??0;
        if(o.name==='Golden clumps'||o.name==='Solstice blades'||o.name==='Vale blades')blades+=n;
        if(o.name==='Golden trees'||o.name==='Vale trees')plants+=n;
        if(o.name==='Baked gas lamps')bakedLamps+=n;
      });if(blades||plants)v={blades,plants};
    }
    return {
      theme: L.theme.id,
      openAir: !!L.theme.sky,
      composer: !!this.referenceScene || !!this.standaloneScene,
      fog: !!this.scene.fog,
      heightFog: a?.heightDensity ?? 0,
      farHaze: a?.farDistance ?? 0,
      environment: !!this.scene.environment,
      sky: !!d.sky || (!!L.theme.sky && this.scene.background instanceof THREE.Texture),
      toneMapping: r.toneMapping,
      exposure: r.toneMappingExposure,
      shaderFailures: (r.info.programs ?? []).filter((p) => (p as unknown as { diagnostics?: { runnable: boolean } }).diagnostics?.runnable === false).length,
      lights: L.lights.length,
      lamps: bakedLamps+L.lights.filter((l) => !!l.flicker).length,
      vegetation: v ? { blades: v.blades, plants: v.plants } : null,
    };
  }

  /** dev harness: hard-set the camera orbit (yaw, pitch in radians; distance in metres) */
  debugPose(yaw: number, pitch: number, distance: number): void {
    this.rig?.setPose(yaw, pitch, distance);
    this.referenceScene?.camera?.setPose(yaw,pitch,distance);
    this.manualLook = 1e9;
  }

  debugState(): { camera: { x: number; y: number; z: number }; trauma: number } {
    const p = this.rig?.finalPos;
    return { camera: { x: p?.x ?? 0, y: p?.y ?? 0, z: p?.z ?? 0 }, trauma: this.rig?.trauma ?? 0 };
  }

  dispose(): void {
    clearTimeout(this.hubWarmTimer);
    this.hubLoadout = '';
    this.teardownSession();
    this.postShaders.clear();
    this.nativeShaders.clear();
    this.fx?.dispose();
    this.quarks?.dispose();
    this.quarks = null;
    this.actors?.dispose();
    this.combatMarks?.dispose();
    this.combatMarks = undefined;
    this.decals?.dispose();
    this.add?.dispose();
    this.norm?.dispose();
    this.glyphs?.dispose();
    this.bars?.dispose();
    this.numbers?.dispose();
    this.overlay?.dispose();
    this.lib?.dispose();
    this.lights.dispose();
    this.key.shadow.map?.dispose();
    this.key.shadow.map = null;
    this.scene.remove(this.hemi, this.key, this.key.target, this.fxRoot);
    this.fx = this.actors = this.decals = this.add = this.norm = this.quarks = this.glyphs = this.bars = this.numbers = this.overlay = this.lib = null;
    if (this.canvas) {
      this.canvas.removeEventListener('webglcontextlost', this.onLost);
      this.canvas.removeEventListener('webglcontextrestored', this.onRestored);
    }
    this.renderer?.dispose();
    this.native?.dispose();
    this.native = undefined;
    this.releaseRaster?.();
    this.releaseRaster=undefined;
    this.renderer = null;
    this.rig = null;
    this.canvas = null;
  }
}

export async function createCanvasView(input: HTMLCanvasElement, use: CanvasUse = 'game'): Promise<{ canvas: HTMLCanvasElement; view: IView }> {
  const [surface, model] = await Promise.all([openRenderCanvas(input,use),readAndroidModel(navigator)]);
  const view=new View(surface.native);
  view.deviceModel=model;
  return {canvas:surface.canvas, view};
}

const _upAxis=new THREE.Vector3(0,1,0),_monumentSun=new THREE.Vector3(),_wardSunColor=new THREE.Color(1,.83,.64),_wardFill=new THREE.Color(.46,.55,.82);
