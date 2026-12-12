// Also imported by the game's fallback path. A server can transparently inflate .gz files.
export async function decodeWarmup(task, gunzip, signal) {
  const {blob} = task;
  const header = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  let buffer;
  if (header[0] !== 0x1f || header[1] !== 0x8b) buffer = await blob.arrayBuffer();
  else if (typeof DecompressionStream === 'function') {
    buffer = await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  } else buffer = gunzip(new Uint8Array(await blob.arrayBuffer()));

  if (task.kind === 'wgsl') return JSON.parse(new TextDecoder().decode(buffer));
  const {size, key} = task;
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const stride = size * 4;
  if (bytes.length !== 2 * size * stride) throw Error(`Incomplete material ${key}`);
  let slice = performance.now();
  for (let row = 0; row < 2 * size; row++) {
    const end = (row + 1) * stride;
    for (let i = end - stride + 4; i < end; i++) bytes[i] += bytes[i - 4];
    // Only the main-thread fallback needs to give time back to the frame loop.
    if (signal && row % 64 === 0 && performance.now() - slice > 5) {
      await new Promise(resolve => setTimeout(resolve, 0));
      signal.throwIfAborted();
      slice = performance.now();
    }
  }
  return bytes;
}

if (typeof DedicatedWorkerGlobalScope !== 'undefined' && self instanceof DedicatedWorkerGlobalScope) {
  self.onmessage = async ({data}) => {
    try {
      const result = await decodeWarmup(data);
      self.postMessage({result}, result instanceof Uint8Array ? [result.buffer] : []);
    } catch (error) {
      self.postMessage({error: String(error)});
    }
  };
}
