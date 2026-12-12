import type { NativeFrame } from './webgpu/frame';

export type RenderBackend = 'webgpu' | 'webgl2';

/** The compatibility override belongs to this launch URL, never to a player profile. */
export function launchBackend(search: string): RenderBackend {
  const backend = new URLSearchParams(search).get('backend');
  return backend === 'webgl' || backend === 'webgl2' ? 'webgl2' : 'webgpu';
}

export function launchUrl(href: string, backend: RenderBackend) {
  const url = new URL(href);
  url.searchParams.set('backend', backend);
  return url.href;
}

export async function openRenderCanvas(canvas: HTMLCanvasElement): Promise<{ canvas: HTMLCanvasElement; native?: NativeFrame }> {
  if (launchBackend(location.search) === 'webgl2' || !navigator.gpu) return { canvas };
  let claimed = false;
  let native: NativeFrame | undefined;
  try {
    // Authored node materials and the frame must use the same Three node library.
    const { openNativeFrame }: typeof import('./webgpu/frame') =
      await import(new URL('hd/fx-native/frame.mjs', document.baseURI).href);
    native = await openNativeFrame(canvas, () => { claimed = true; });
    // Three configures the swap chain lazily. Exercise it while we can still replace the canvas.
    native.renderer.clear();
    return { canvas, native };
  } catch (error) {
    console.warn('WebGPU initialization failed, selecting WebGL2', error);
    try { native?.dispose(); } catch (cleanupError) { console.warn('WebGPU cleanup failed', cleanupError); }
    if (claimed) {
      // A canvas keeps its context type even after its GPU device has been destroyed.
      const replacement = canvas.cloneNode(true) as HTMLCanvasElement;
      delete replacement.dataset.renderer;
      canvas.replaceWith(replacement);
      return { canvas: replacement };
    }
    return { canvas };
  }
}
