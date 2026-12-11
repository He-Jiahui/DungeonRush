import * as THREE from 'three';
import { AxisEffects } from '../view/vfx/axisEffects';
import { ReferenceCasts } from '../view/vfx/referenceCasts';
import { loadSourceSpell } from '../view/vfx/sourceSpellRuntime.js';
import { ClarityGovernor } from '../view/clarity';
import { defaultSettings } from '../meta/profile';
import { expandFx } from './render';
import { fxObject, sourceDuration, type FxObject } from './catalog';
import { spells } from '../timeline/assets';
import type { AxisClip } from '../timeline/axis';
import type { FxDeps } from '../view/fx';
import type { WorldView } from '../core/types';
import { encodeWebP } from './webp';
import { openRenderCanvas } from '../view/renderCanvas';
import type { NativeFrame } from '../view/webgpu/frame';
import { viewportControls } from '../timeline/viewportControls';

/** A single reusable capture context, with the same authored layers and shaders as combat. */
export class EffectStage {
  private orbit?:ReturnType<typeof viewportControls>;
  cameraPose(){return {position:this.camera.position.clone(),target:this.orbit?.target.clone()??new THREE.Vector3(0,.45,0)};}
  restoreCamera(pose:ReturnType<EffectStage['cameraPose']>){this.camera.position.copy(pose.position);if(this.orbit){this.orbit.target.copy(pose.target);this.orbit.update();}else this.camera.lookAt(pose.target);}
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1.5, 0.05, 200);
  private renderer: THREE.WebGLRenderer | NativeFrame['renderer'];
  private time = { value: 0 };
  private settings = defaultSettings();
  private source: ReferenceCasts;
  private layers: AxisEffects;
  private world = {
    getEntity: () => ({ id: 1, team: 'party', pos: { x: 0, z: 0 }, yaw: 0 }),
    projectiles: [],
    tick: 0,
  } as unknown as WorldView;
  constructor(readonly canvas: HTMLCanvasElement, private native?: NativeFrame, interactive = false) {
    this.renderer = native?.renderer ?? new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
    this.renderer.setSize(240, 160, false);
    native?.bind(0);
    this.scene.background = new THREE.Color(0x141c20);
    this.camera.position.set(4, 3, 5);
    this.camera.lookAt(0, 0.45, 0);
    if (interactive) {
      const controls = viewportControls(this.camera, canvas, () => this.draw());
      this.orbit=controls;
      controls.target.set(0, .45, 0);
      // The effects renderer is initialized below. Defer its first interactive redraw.
      queueMicrotask(() => controls.update());
    }
    const grid = new THREE.GridHelper(14, 28, 0x404c50, 0x293335);
    grid.position.y = -0.02;
    this.scene.add(grid);
    this.source = new ReferenceCasts(this.scene, () => 0, new ClarityGovernor(), this.camera);
    if (native) this.source.prepareLoadout([], undefined, native);
    this.layers = new AxisEffects(
      {
        parent: this.scene,
        time: this.time,
        actors: { get: () => undefined },
        looks: { ability: () => ({ color: 0xffcd93 }) },
        settings: () => this.settings,
      } as unknown as FxDeps,
      this.source,
      () => 0,
    );
  }
  resize(w: number, h: number) {
    if (w < 1 || h < 1) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  private resetClip?: () => void;
  private revision = 0;
  async load(asset: string, draft?: FxObject) {
    const revision = ++this.revision;
    const resolve = (id: string) => draft?.id === id ? draft : fxObject(id);
    const fx = resolve(asset), duration = (fx?.duration ?? sourceDuration(asset)) + (fx?.tail ?? 0);
    const clip: AxisClip = {
      key: 'preview',
      kind: 'fx',
      asset,
      at: 0,
      duration,
      trim: 0,
      speed: 1,
      scale: 1,
      yaw: 0,
      anchor: 'ground',
      offset: [0, 0.12, 0],
      blend: 0,
      trigger: 'release',
    };
    await Promise.all(
      expandFx(clip, resolve).map(async (l) => {
        const s = spells.get(l.clip.asset);
        if (!s) return;
        const lib = await loadSourceSpell(s.family, s.key);
        if (this.native && !lib.nodeRenderer) await this.native.loadSourcePrograms(s.family);
      }),
    );
    if (revision !== this.revision) return duration;
    this.resetClip = () => {
      this.layers.reset();
      this.source.reset(true);
      this.time.value = 0;
      this.layers.handle(
        {
          type: 'abilityRelease',
          id: 1,
          abilityId: 'tank.slam',
          castId: 152,
          yaw: 0,
          pos: { x: 0, z: 0 },
          aimPoint: { x: 0, z: 0 },
          feel: 'small',
        },
        this.world,
        0,
        undefined,
        [clip],
        resolve,
      );
    };
    this.resetClip();
    return duration;
  }
  seek(t: number) {
    if (t < this.time.value) this.resetClip?.();
    while (t - this.time.value > 1e-7) {
      const dt = Math.min(t - this.time.value, 1 / 60);
      this.layers.update(dt, this.world, 1);
      this.source.update(dt, this.world, this.settings, 1);
      this.time.value += dt;
    }
    this.draw();
  }
  private draw() {
    const native = this.native;
    if (native) native.draw(this.scene, this.camera, () => this.source.drawNative(native, this.camera));
    else this.renderer.render(this.scene, this.camera);
  }
  async capture(asset: string) {
    const duration = await this.load(asset);
    const frames: Uint8Array[] = [],
      n = Math.max(2, Math.min(80, Math.ceil(duration * 12))),
      step = duration / n;
    for (let i = 0; i < n; i++) {
      if (i === 0) await Promise.resolve();
      this.seek((i + .5) * step);
      const blob = await new Promise<Blob>((ok, fail) =>
        this.canvas.toBlob((b) => (b ? ok(b) : fail(Error('缩略图编码失败'))), 'image/webp', 0.7),
      );
      frames.push(new Uint8Array(await blob.arrayBuffer()));
    }
    return encodeWebP(frames, 240, 160, Math.max(10, Math.round(step * 1000)));
  }
}
let stage: EffectStage | undefined;
let queue = Promise.resolve();
export function animatedThumb(id: string) {
  const next = queue.then(async () => {
    if (!stage) {
      const {canvas, native} = await openRenderCanvas(document.createElement('canvas'));
      stage = new EffectStage(canvas, native);
    }
    return stage.capture(id);
  });
  queue = next.then(
    () => {},
    () => {},
  );
  return next;
}
