import * as THREE from 'three';
import { buildMonument } from '../../../assets/stonehenge/scene.js';
import {assets_stonehenge_navigation as site} from '../../objects/gameplayResources';
import type { DungeonLayout, Settings } from '../../core/types';
import { createLanternTownScene } from './lantern-town';
import { createUnsungValeScene } from './unsung-vale';
import { combatStage } from './combat-stage';
import { createGoldenLineScene } from './golden-line';
import {loadSolsticeSurfaces} from './solstice-surfaces';
import { CanvasFxaa } from './canvas-fxaa';

export interface StandaloneGraphics {
  quality: Settings['quality'];
  shadows: boolean;
  postEffects: boolean;
  edgeAA: NonNullable<Settings['edgeAA']>;
}

export interface StandaloneScene {
  ready: Promise<unknown>;
  /** WebGL combat stages composite this scene over their own canvas. */
  readonly foreground?: THREE.Scene;
  readonly entryTarget?:THREE.RenderTarget;
  stats?():{calls:number;triangles:number}|undefined;
  setGraphics?(options: StandaloneGraphics):void;
  draw(camera: THREE.PerspectiveCamera, dt: number, worldTime?: number, player?: {x:number;y?:number;z:number}): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

export function createStandaloneScene(layout: DungeonLayout, content: THREE.Scene, renderer: THREE.WebGLRenderer): StandaloneScene | null {
  if (layout.dungeonId === 'scene.golden-line') return createGoldenLineScene(layout, content, renderer);
  if (layout.dungeonId === 'scene.lanterntown') return createLanternTownScene(content, renderer);
  if (layout.dungeonId === 'scene.unsung-vale') return createUnsungValeScene(content, renderer);
  if (layout.dungeonId !== 'scene.stonehenge-solstice') return combatStage(layout.dungeonId.slice(6),content,renderer);
  const canvas = renderer.domElement;
  let nativeRenderer: THREE.WebGLRenderer | undefined, scene: ReturnType<typeof buildMonument> | undefined;
  let disposed = false, error: unknown;
  const skyLight = new THREE.HemisphereLight(), sunlight = new THREE.DirectionalLight();
  const viewport = new THREE.Vector2();
  const offset = new THREE.Vector3(site.origin[0], 0, site.origin[1]);
  const originalProjection = new THREE.Matrix4();
  const abort=new AbortController();
  let fxaa:CanvasFxaa|undefined;

  const url = new URL('scenes/solstice-r160.mjs', document.baseURI);
  const ready = Promise.all([import(url.href),loadSolsticeSurfaces(abort.signal).catch(error=>{
    if(!abort.signal.aborted)console.warn('Rebaking Stonehenge materials',error);
    return undefined;
  })]).then(([native,baked]) => {
    if (disposed) return;
    nativeRenderer = new native.WebGLRenderer({canvas, context: renderer.getContext()}) as THREE.WebGLRenderer;
    scene = buildMonument(native, nativeRenderer,baked);
    skyLight.copy(scene.hemi);
    sunlight.copy(scene.sunLight);
    sunlight.castShadow = false;
    sunlight.position.sub(offset);
    sunlight.target.position.sub(offset);
    content.add(skyLight, sunlight, sunlight.target);
    nativeRenderer.setSize(canvas.width, canvas.height, false);
  }).catch(reason => {error = reason;});

  return {
    ready,
    setGraphics({edgeAA}) {
      if (edgeAA==='fxaa') fxaa??=new CanvasFxaa();
      else { fxaa?.dispose(); fxaa=undefined; }
    },
    draw(camera, dt) {
      if (error) throw error;
      if (!scene || !nativeRenderer) return;
      const lens = scene.camera;
      lens.position.copy(camera.position).add(offset);
      lens.quaternion.copy(camera.quaternion);
      lens.fov = camera.fov;
      lens.aspect = camera.aspect;
      lens.updateProjectionMatrix();
      renderer.getDrawingBufferSize(viewport);
      nativeRenderer.setViewport(0, 0, viewport.x, viewport.y);
      nativeRenderer.resetState();
      nativeRenderer.shadowMap.enabled=renderer.shadowMap.enabled;
      scene.draw(dt);

      // Both renderers share the default framebuffer. Keep the original stone and terrain depth.
      renderer.resetState();
      const clear = renderer.autoClear, background = content.background;
      renderer.autoClear = false;
      content.background = null;
      originalProjection.copy(camera.projectionMatrix);
      camera.projectionMatrix.copy(lens.projectionMatrix);
      camera.projectionMatrixInverse.copy(lens.projectionMatrixInverse);
      try { renderer.render(content, camera); fxaa?.draw(renderer); }
      finally {
        renderer.autoClear = clear;
        content.background = background;
        camera.projectionMatrix.copy(originalProjection);
        camera.projectionMatrixInverse.copy(originalProjection).invert();
      }
    },
    resize() { nativeRenderer?.setSize(canvas.width, canvas.height, false); },
    dispose() {
      disposed = true;
      abort.abort();
      fxaa?.dispose();
      content.remove(skyLight, sunlight, sunlight.target);
      scene?.dispose();
      nativeRenderer?.dispose();
      renderer.resetState();
    },
  };
}
