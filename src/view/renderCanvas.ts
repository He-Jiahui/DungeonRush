import type { NativeFrame } from './webgpu/frame';

export type RenderBackend = 'webgpu' | 'webgl2';

export type CanvasUse = 'game' | 'tool';

/** Only the editor and rendering probes can explicitly request WebGL. */
export function launchBackend(search: string, use: CanvasUse = 'game'): RenderBackend {
  if (use === 'game') return 'webgpu';
  const backend = new URLSearchParams(search).get('backend');
  return backend === 'webgl' || backend === 'webgl2' ? 'webgl2' : 'webgpu';
}

export class WebGPUStartupError extends Error {
  constructor(readonly reason: 'insecure' | 'unavailable' | 'initialization', cause?: unknown) {
    super('WebGPU ' + reason, {cause});
  }
}

export async function openRenderCanvas(canvas: HTMLCanvasElement, use: CanvasUse = 'game'): Promise<{ canvas: HTMLCanvasElement; native?: NativeFrame }> {
  if (launchBackend(location.search, use) === 'webgl2') return {canvas};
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
    // Three configures the swap chain lazily. Check it before entering the hub.
    native.renderer.clear();
    return { canvas, native };
  } catch (error) {
    try { native?.dispose(); } catch (cleanupError) { console.warn('WebGPU cleanup failed', cleanupError); }
    delete canvas.dataset.renderer;
    throw new WebGPUStartupError('initialization', error);
  }
}
