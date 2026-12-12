// Runs in the isolated Playwright page after the measured frame. Replay the
// two test meshes against the actual opaque depth, without touching beauty.
export async function nativeDecalMask() {
  const v = window.__viewHarness.view;
  const f = v.native, device = f.device;
  if (!f.shaftFrame.warningActive) throw Error('Missing hostile warning');
  const depth = f.renderer.backend.get(f.world.depthTexture).texture;
  const camera = v.referenceScene.gfx.camera;
  const vp = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
  const vertices = [];
  for (const { mesh } of v.decals.slots) {
    const u = mesh.material.uniforms;
    if (!mesh.visible || !u.uHostile.value || u.uShape.value.x !== 1.3) continue;
    const { attributes: { position, uv }, index, drawRange } = mesh.geometry;
    const end = Math.min(drawRange.start + drawRange.count, index?.count ?? position.count);
    const point = mesh.position.clone();
    for (let j = drawRange.start; j < end; j++) {
      const i = index ? index.getX(j) : j;
      // Match the two vertex layouts in decals.ts, including the floor lift.
      if (u.uConform.value > .5) {
        point.fromBufferAttribute(position, i);
        point.y += u.uLift.value;
      } else {
        const a = u.uMin.value, b = u.uMax.value;
        point.set(a.x + (b.x - a.x) * uv.getX(i), 0, a.y + (b.y - a.y) * uv.getY(i));
        point.applyMatrix4(mesh.matrixWorld);
      }
      point.applyMatrix4(vp);
      vertices.push(point.x, point.y, point.z);
    }
  }
  if (!vertices.length) throw Error('No warning geometry');
  const module = device.createShaderModule({ code: `
    @vertex fn vert(@location(0) p:vec3f)->@builtin(position) vec4f {return vec4f(p,1.);}
    @fragment fn frag()->@location(0) vec4f {return vec4f(0.,1.,0.,1.);}` });
  const canvas = document.createElement('canvas');
  canvas.width = depth.width;
  canvas.height = depth.height;
  const ctx = canvas.getContext('webgpu'), format = 'bgra8unorm';
  ctx.configure({ device, format });
  const count = depth.sampleCount, dest = ctx.getCurrentTexture().createView();
  const multi = count > 1 && device.createTexture({
    format, size: [depth.width, depth.height], sampleCount: count, usage: GPUTextureUsage.RENDER_ATTACHMENT,
  });
  const pipeline = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module, entryPoint: 'vert', buffers: [
      { arrayStride: 12, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }] },
    ] },
    fragment: { module, entryPoint: 'frag', targets: [{ format }] },
    multisample: { count },
    depthStencil: { format: depth.format, depthWriteEnabled: false, depthCompare: 'less-equal' },
  });
  const vb = device.createBuffer({ size: vertices.length * 4, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
  try {
    device.queue.writeBuffer(vb, 0, new Float32Array(vertices));
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: multi ? multi.createView() : dest, resolveTarget: multi ? dest : undefined,
        loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1],
      }],
      depthStencilAttachment: { view: depth.createView(), depthReadOnly: true },
    });
    pass.setPipeline(pipeline);
    pass.setVertexBuffer(0, vb);
    pass.draw(vertices.length / 3);
    pass.end();
    device.queue.submit([encoder.finish()]);
    return canvas.toDataURL().split(',')[1];
  } finally {
    vb.destroy();
    if (multi) multi.destroy();
  }
}
