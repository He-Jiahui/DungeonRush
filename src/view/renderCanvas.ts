import type { NativeFrame } from './webgpu/frame';
import { prepareShadowTargets } from './shaderWarmup';

export type RenderBackend = 'webgpu' | 'webgl2';

export type CanvasUse = 'game' | 'editor' | 'tool';

// Three r185 looks up MRT outputs by texture name on the *current* target.
// An async world compile can yield to a height, shadow or spell pass. Those
// targets have no matching outputs, which would generate an empty WGSL struct.
// Keep the world graph installed for the compiler, but scope it to its attachments.
export function scopeSurfaceOutputs(renderer: Pick<NativeFrame['renderer'], 'getMRT' | 'getRenderTarget'>) {
  const getMRT = renderer.getMRT.bind(renderer);
  renderer.getMRT = () => {
    const outputs = getMRT();
    if (outputs?.has('surface') && !renderer.getRenderTarget()?.textures.some(t => t.name === 'surface')) return null;
    return outputs;
  };
}

/** Only standalone rendering probes can explicitly request WebGL. */
export function launchBackend(search: string, use: CanvasUse = 'game'): RenderBackend {
  if (use !== 'tool') return 'webgpu';
  const backend = new URLSearchParams(search).get('backend');
  return backend === 'webgl' || backend === 'webgl2' ? 'webgl2' : 'webgpu';
}

export class WebGPUStartupError extends Error {
  constructor(readonly reason: 'insecure' | 'unavailable' | 'initialization', cause?: unknown) {
    super('WebGPU ' + reason, {cause});
  }
}

export async function openRenderCanvas(canvas: HTMLCanvasElement, use: CanvasUse = 'game'): Promise<{ canvas: HTMLCanvasElement; native?: NativeFrame }> {
  if (launchBackend(location.search, use) === 'webgl2') {
    console.warn('[DungeonRush] WebGL 2 diagnostics may stutter or drop frames.');
    return {canvas};
  }
  return {canvas, native:await openWebGPUFrame(canvas)};
}

export async function openWebGPUFrame(canvas: HTMLCanvasElement): Promise<NativeFrame> {
  if (!window.isSecureContext) throw new WebGPUStartupError('insecure');
  if (!navigator.gpu) throw new WebGPUStartupError('unavailable');
  let native: NativeFrame | undefined;
  try {
    // Authored node materials and the frame must use the same Three node library.
    const { openNativeFrame }: typeof import('./webgpu/frame') =
      await import(new URL('hd/fx-native/frame.mjs', document.baseURI).href);
    native = await openNativeFrame(canvas);
    const backend = native.renderer.backend;
    if (!('isWebGPUBackend' in backend) || !backend.isWebGPUBackend) throw new Error('Expected native WebGPU');
    prepareShadowTargets(native.renderer);
    scopeSurfaceOutputs(native.renderer);
    // Three configures the swap chain lazily. Check it before entering the hub.
    native.renderer.clear();
    return native;
  } catch (error) {
    try { native?.dispose(); } catch (cleanupError) { console.warn('WebGPU cleanup failed', cleanupError); }
    delete canvas.dataset.renderer;
    throw new WebGPUStartupError('initialization', error);
  }
}
