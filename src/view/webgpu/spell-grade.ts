// The source image is the HDR scene before the spell. The destination already
// contains the spell, so fixed-function blending can interpolate them in place.
const shader = `
@vertex fn vertexMain(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let corner=vec2f(f32(i & 1u),f32(i >> 1u));
  return vec4f(corner*4.-1.,0.,1.);
}
@group(0) @binding(0) var base:texture_2d<f32>;
@fragment fn fragmentMain(@builtin(position) p:vec4f) -> @location(0) vec4f {
  return textureLoad(base,vec2i(p.xy),0);
}`;

export class SpellGrade {
  private readonly bindings = new WeakMap<GPUTexture, GPUBindGroup>();
  private readonly views = new WeakMap<GPUTexture, GPUTextureView>();

  private constructor(private device: GPUDevice, private pipeline: GPURenderPipeline) {}

  static async prepare(device: GPUDevice) {
    const module = device.createShaderModule({label:'Spell grade', code:shader});
    const pipeline = await device.createRenderPipelineAsync({
      label:'Spell grade', layout:'auto',
      vertex:{module, entryPoint:'vertexMain'},
      fragment:{module, entryPoint:'fragmentMain', targets:[{format:'rgba16float',blend:{
        color:{srcFactor:'one-minus-constant',dstFactor:'constant',operation:'add'},
        alpha:{srcFactor:'one',dstFactor:'zero',operation:'add'},
      }}]},
    });
    return new SpellGrade(device,pipeline);
  }

  draw(base: GPUTexture, target: GPUTexture, tint: {r:number;g:number;b:number}) {
    let binding = this.bindings.get(base);
    if (!binding) {
      binding = this.device.createBindGroup({layout:this.pipeline.getBindGroupLayout(0),
        entries:[{binding:0, resource:base.createView()}]});
      this.bindings.set(base,binding);
    }
    let view = this.views.get(target);
    if (!view) { view=target.createView(); this.views.set(target,view); }
    const encoder=this.device.createCommandEncoder({label:'Spell grade'});
    const pass=encoder.beginRenderPass({colorAttachments:[{view,loadOp:'load',storeOp:'store'}]});
    pass.setPipeline(this.pipeline);
    pass.setBlendConstant({r:tint.r,g:tint.g,b:tint.b,a:1});
    pass.setBindGroup(0,binding);
    pass.draw(3);
    pass.end();
    this.device.queue.submit([encoder.finish()]);
  }
}
