import type { NativeFrame } from './webgpu/frame';

export async function openRenderCanvas(canvas: HTMLCanvasElement): Promise<{ canvas: HTMLCanvasElement; native?: NativeFrame }> {
  const backend = new URLSearchParams(location.search).get('backend');
  if (backend === 'webgl' || backend === 'webgl2' || !navigator.gpu) return { canvas };
  let claimed = false;
  try {
    // Authored node materials and the frame must use the same Three node library.
    const { openNativeFrame }: typeof import('./webgpu/frame') =
      await import(new URL('hd/fx-native/frame.mjs', document.baseURI).href);
    const native = await openNativeFrame(canvas, () => { claimed = true; });
    return { canvas, native };
  } catch (error) {
    console.warn('WebGPU initialization failed, selecting WebGL2', error);
    if (claimed) {
      // A canvas keeps its context type even after its GPU device has been destroyed.
      const replacement = canvas.cloneNode(true) as HTMLCanvasElement;
      canvas.replaceWith(replacement);
      return { canvas: replacement };
    }
    return { canvas };
  }
}
