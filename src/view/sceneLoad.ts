import type { SceneProgress } from '../core/types';

/** Count completed resource jobs, never elapsed time. Leave the last portion
 * for pipeline preparation, the first draw and WebGPU queue completion. */
export async function loadSceneAssets(jobs: readonly Promise<unknown>[], report: SceneProgress) {
  const total = jobs.length;
  let done = 0;
  report('assets', 10, done, total);
  await Promise.all(jobs.map(async job => {
    await job;
    report('assets', 10 + Math.floor(62 * ++done / total), done, total);
  }));
}

/** Give the browser a paint between expensive synchronous phases. */
export function paintProgress() {
  return new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

// Queue completion alone also resolves for rejected submissions. Limit the
// scope to the synchronous draw so unrelated background work isn't captured.
export async function drawEntryFrame(device: GPUDevice | undefined, draw: () => void) {
  if (!device) return draw();
  device.pushErrorScope('validation');
  try {
    draw();
  } finally {
    const error = await device.popErrorScope();
    if (error) throw new Error(error.message);
  }
}
