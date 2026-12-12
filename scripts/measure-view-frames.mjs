// Compare matched pixels after integral shifts, not whole frames at different camera angles.
// A drop in edge energy alongside the residual could indicate blur rather than stability.
export async function measureContactPan(page, prefix) {
  await page.evaluate(() => {
    const h = window.__viewHarness, camera = h.view.referenceScene?.gfx.camera;
    if (!h.frozen || !camera || camera.view?.enabled || !h.view.contacts?.active?.history.camera)
      throw new Error('Contact pan requires a frozen high WebGPU fidelity pose with active contact lighting');
    window.contactPan = { camera, aspect:camera.aspect };
  });
  const result = {};
  try {
    for (const mode of ['raw','filtered']) {
      const rows = [];
      for (let shift=0; shift<10; shift++) {
        await page.evaluate(async ({mode,shift}) => {
          const h = window.__viewHarness;
          if (mode === 'raw' || !shift) h.view.contacts.active.history.reset();
          window.contactPan.camera.setViewOffset(h.canvas.width,h.canvas.height,shift,0,h.canvas.width,h.canvas.height);
          h.frames(1,0);
          await h.view.native.waitForSubmittedWork();
          if (!h.view.contacts.active.history.camera) throw new Error('Lighting bypassed during contact pan');
        }, {mode,shift});
        const png = await page.screenshot({ path:`${prefix}-${mode}-${shift}.png` });
        const row = await page.evaluate(async encoded => {
          const image = new Image();
          image.src = 'data:image/png;base64,' + encoded;
          await image.decode();
          const {width,height} = image, state = window.contactPan;
          const ctx = new OffscreenCanvas(width,height).getContext('2d');
          ctx.drawImage(image,0,0);
          const pixels = ctx.getImageData(0,0,width,height).data, last = state.last;
          state.last = pixels;
          if (!last) return;
          let samples=0, residual=0, edges=0, large=0;
          for (let y=24; y<height-24; y++) for (let x=25; x<width-25; x++) {
            const index = (y*width+x)*4+1;
            const delta = Math.abs(pixels[index]-last[index+4]);
            residual += delta;
            edges += Math.abs(pixels[index]-pixels[index+4]);
            if (delta>4) large++;
            samples++;
          }
          if (!samples || !edges) throw new Error('Insufficient pan image detail');
          return {meanAbsGreen:residual/samples,large,edgeEnergy:edges/samples};
        }, png.toString('base64'));
        if (shift) rows.push(row);
      }
      result[mode] = rows;
    }
    return result;
  } finally {
    await page.evaluate(() => {
      const {camera,aspect} = window.contactPan;
      camera.aspect = aspect;
      camera.clearViewOffset();
      window.__viewHarness.view.contacts?.active?.history.reset();
      delete window.contactPan;
    });
  }
}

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
