// Serialized by Playwright. Only instrument the harness page, never the game bundle.
export async function measureViewFrames() {
  const h = window.__viewHarness;
  const device = h.view.native?.renderer.backend.device;
  const gl = device ? null : h.canvas.getContext('webgl2');
  const cpu = [], gpu = [], wall = [];
  let querySet, resolve, read, count;
  const restore = [];
  try {
    if (device?.features.has('timestamp-query')) {
      const capacity = 1024;
      querySet = device.createQuerySet({ type:'timestamp', count:capacity });
      resolve = device.createBuffer({ size:capacity*8, usage:GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC });
      read = device.createBuffer({ size:capacity*8, usage:GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
      for (const key of ['beginRenderPass', 'beginComputePass']) {
        const proto = GPUCommandEncoder.prototype, original = proto[key];
        restore.push(() => { proto[key] = original; });
        proto[key] = function(desc) {
          if (count == null || desc?.timestampWrites) return original.call(this, desc);
          if (count === capacity) throw new Error('Timestamp capacity exceeded');
          const timestampWrites = { querySet, beginningOfPassWriteIndex:count++, endOfPassWriteIndex:count++ };
          return original.call(this, { ...desc, timestampWrites });
        };
      }
    }
    for (let i=-6; i<32; i++) {
      await new Promise(requestAnimationFrame);
      count = 0;
      const start = performance.now();
      h.frames(1);
      const submitted = performance.now();
      const used = count;
      count = undefined;
      if (device) await device.queue.onSubmittedWorkDone();
      else gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      if (i < 0) continue;
      wall.push(performance.now() - start);
      cpu.push(submitted - start);
      if (used) {
        const encoder = device.createCommandEncoder();
        encoder.resolveQuerySet(querySet, 0, used, resolve, 0);
        encoder.copyBufferToBuffer(resolve, 0, read, 0, used*8);
        device.queue.submit([encoder.finish()]);
        await read.mapAsync(GPUMapMode.READ);
        // Use the outer span. Adding pass durations double counts overlapping GPU work.
        const times = new BigUint64Array(read.getMappedRange(), 0, used);
        let first = times[0], last = times[1];
        for (let j=2; j<used; j+=2) {
          if (times[j] < first) first = times[j];
          if (times[j+1] > last) last = times[j+1];
        }
        gpu.push(Number(last - first) / 1e6);
        read.unmap();
      }
    }
    const summary = values => {
      values.sort((a,b) => a-b);
      const samples = values.length;
      return { samples, medianMs:values[samples >> 1], p95Ms:values[Math.ceil(.95*samples)-1] };
    };
    return { ...summary(wall), cpuSubmit:summary(cpu), gpuSpan:gpu.length ? summary(gpu) : null,
      width:h.canvas.width, height:h.canvas.height };
  } finally {
    for (const reset of restore) reset();
    querySet?.destroy(); resolve?.destroy(); read?.destroy();
  }
}
