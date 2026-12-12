import { Matrix4, type DirectionalLight, type Object3D, type PerspectiveCamera, type Texture } from 'three';
import { FieldSources, fieldCode, type StageSource } from './radianceField';
import type { NativeFrame } from './frame';
import type { ShaftFrame } from '../lighting-t840u/shaftBudget';

export function contactGain(state: ShaftFrame) {
  if (state.quality !== 'high' || state.reduceFlash || state.warningActive || state.attention === 'hush') return 0;
  return state.attention === 'engaged' ? .45 : 1;
}

export function contactSize(width: number, height: number, pixels: number, hasMaterials=true) {
  // Borrowed targets still pay for their own resolve and post-processing.
  const budget=hasMaterials?pixels:Math.min(pixels,640*360);
  const scale = Math.min(.5, Math.sqrt(budget / (width * height)));
  return [Math.max(1, Math.floor(width * scale)), Math.max(1, Math.floor(height * scale))];
}

/** Map current view positions into the preceding view without large world coordinates in WGSL. */
export class ContactHistory {
  private camera?: PerspectiveCamera;
  private readonly view = new Matrix4();
  private readonly relative = new Matrix4();
  private gain = 0;

  reset() { this.camera = undefined; }

  update(camera: PerspectiveCamera, gain: number, lens: Float32Array) {
    const m = camera.projectionMatrix.elements;
    const transform = this.relative.multiplyMatrices(this.view,camera.matrixWorld).elements;
    const valid = this.camera === camera && this.gain === gain && transform[10] > .94 &&
      Math.hypot(transform[12],transform[13],transform[14]) < 1.25;
    lens.copyWithin(12,0,4);
    lens.set(transform,16);
    lens.set([1/m[0],1/m[5],m[8]/m[0],m[9]/m[5],m[14],m[10]]);
    lens[10] = gain;
    lens[11] = valid ? .74 : 0;
    this.view.copy(camera.matrixWorldInverse);
    this.camera = camera;
    this.gain = gain;
  }
}

// Positive linear distance, top-left texture coordinates. Keep projection offsets for jittered scenes.
function shader(msaa: boolean, physical:boolean, packed:boolean) {
  return `
struct Lamp { pos:vec4f, flux:vec4f }
struct Lens {
  ray: vec4f, depth: vec2f, size: vec2f, grid: vec2f, gain: f32, reuse: f32,
  oldRay: vec4f, toOldView: mat4x4f, up: vec4f,
  camera:mat4x4f, origin:vec4f, lastOrigin:vec4f, lamps:array<Lamp,8>, sun:vec4f,
  toShadow:mat4x4f, tint:vec4f,
}
@group(0) @binding(0) var<uniform> lens: Lens;
@group(0) @binding(1) var surface: ${msaa ? 'texture_depth_multisampled_2d' : 'texture_depth_2d'};
@group(0) @binding(2) var scene: texture_2d<f32>;
@group(0) @binding(3) var light: texture_2d<f32>;
@group(0) @binding(4) var geometry: texture_2d<f32>;
@group(0) @binding(5) var oldLight: texture_2d<f32>;
@group(0) @binding(6) var oldGeometry: texture_2d<f32>;
@group(0) @binding(7) var material: texture_2d<f32>;
@group(0) @binding(8) var radiance: texture_2d<f32>;
@group(0) @binding(9) var velocity: texture_2d<f32>;

@vertex fn triangle(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  return vec4f(vec2f(f32(i & 1u), f32(i >> 1u))*4.-1., 0., 1.);
}
fn positionAt(pixel: vec2i, z: f32) -> vec3f {
  let ndc = (vec2f(pixel)+.5) / lens.size * vec2f(2.,-2.) + vec2f(-1.,1.);
  return vec3f(ndc*lens.ray.xy + lens.ray.zw, -1.) * z;
}
fn position(pixel: vec2i) -> vec3f {
  let d = textureLoad(surface, pixel, 0);
  return positionAt(pixel, lens.depth.x / (d + lens.depth.y));
}
fn tangentAt(p: vec2i, center: vec3f, step: vec2i) -> vec3f {
  let a = center - position(p-step);
  let b = position(p+step) - center;
  return select(a, b, abs(b.z)<abs(a.z));
}
fn pixelAt(cell: vec2i) -> vec2i {
  return vec2i((vec2f(cell)+.5)*lens.size/lens.grid);
}
fn emissionAt(p:vec2i)->vec4f {
  let value=textureLoad(radiance,p,0);
  ${packed?`let high=floor(value.xy/32.);
  let low=value.xy-32.*high;
  let rgb=vec3f(low.x,high.x,low.y)/vec3f(31.,63.,31.);
  return vec4f(rgb*rgb*8.,high.y/63.);`:'return value;'}
}
${fieldCode(physical,msaa)}

// Only filter indirect light. Never feed previous beauty, spells or UI into this frame.
fn reproject(cell: vec2i, p: vec2i, center: vec3f, n: vec3f, current: vec4f) -> vec4f {
  if (lens.reuse == 0.) { return current; }
  let old = (lens.toOldView * vec4f(center,1.)).xyz;
  if (old.z >= -.01) { return current; }
  let ndc = (old.xy / -old.z - lens.oldRay.zw) / lens.oldRay.xy;
  if (any(abs(ndc) >= vec2f(1.))) { return current; }
  let normal = (lens.toOldView * vec4f(n,0.)).xyz;
  var motion = (ndc * vec2f(.5,-.5) + .5) * lens.size - (vec2f(p) + .5);
  ${physical?`let measured = textureLoad(velocity,p,0).xy * vec2f(-.5,.5)*lens.size;
  // Reject newly visible objects and rapidly moving sources rather than dragging light behind them.
  if (distance(measured,motion)>12.) {return current;}
  motion = measured;`:''}
  let at = vec2f(cell) + motion * lens.grid / lens.size;
  let f = fract(at);
  var history = vec4f(0.);
  var total = 0.;
  for (var i=0; i<4; i++) {
    let offset = vec2i(i&1,i>>1);
    let tap = vec2i(floor(at)) + offset;
    if (any(tap < vec2i(0)) || any(tap >= vec2i(lens.grid))) { continue; }
    let g = textureLoad(oldGeometry,tap,0);
    let w = select(1.-f,f,offset==vec2i(1));
    let weight = w.x*w.y*smoothstep(.8,.98,dot(g.xyz,normal)) *
      (1.-smoothstep(.018,.055+.005*g.w,abs(g.w+old.z)));
    history += textureLoad(oldLight,tap,0)*weight;
    total += weight;
  }
  // Depth alone cannot detect moving illumination or animation along a plane. Limit carry-over.
  let delta = history / max(.001,total) - current;
  let limit = vec4f(.024,.024,.024,.065) * lens.gain;
  return current + clamp(delta,-limit,limit) * (total*lens.reuse);
}
struct Sample { @location(0) light: vec4f, @location(1) geometry: vec4f }
@fragment fn gather(@builtin(position) frag: vec4f) -> Sample {
  let cell = vec2i(frag.xy);
  let p = pixelAt(cell);
  let center = position(p);
  let z = -center.z;
  if (z >= 36. || any(p < vec2i(1)) || any(p >= vec2i(lens.size)-1)) {
    return Sample(vec4f(0.),vec4f(0.));
  }
  let n = normalize(cross(tangentAt(p,center,vec2i(0,1)),tangentAt(p,center,vec2i(1,0))));
  // One horizon per sector. Attenuate by actual separation, not just screen distance:
  // a foreground bar must not darken a distant wall. Use fixed rotations, no frame noise.
  let radius = clamp(.85*lens.size.y/(2.*lens.ray.y*z), 4., 90.);
  let rotation = f32((cell.x & 1) + 2*(cell.y & 1)) * .2617994;
  var dir = vec2f(cos(rotation),sin(rotation));
  var occlusion = 0.;
  var incoming = vec3f(0.);
  for (var i=0; i<6; i++) {
    var horizon = 0.;
    var source = vec3f(0.);
    for (var j=1; j<=3; j++) {
      let q = p + vec2i(round(dir*(1.+radius*f32(j*j)/9.)));
      if (any(q<vec2i(0)) || any(q>=vec2i(lens.size))) {continue;}
      let delta = position(q)-center;
      let d2 = max(.00001,dot(delta,delta));
      let angle = max(0.,dot(n,delta)*inverseSqrt(d2)-.075);
      let cover = angle * max(0.,1.-d2/1.21);
      if (cover > horizon) {
        horizon = cover;
        source = clamp(textureLoad(scene,q,0).rgb,vec3f(0.),vec3f(3.));
      }
    }
    occlusion += horizon;
    incoming += source*horizon;
    dir = mat2x2f(.5,.8660254,-.8660254,.5)*dir;
  }
  let base = max(textureLoad(scene,p,0).rgb,vec3f(0.));
  let peak = max(base.r,max(base.g,base.b));
  let strength = lens.gain*(1.-smoothstep(22.,36.,z))*(1.-smoothstep(.7,2.,peak));
  var shadow = min(.33,occlusion*.135);
  // Use the directly lit receiver as a conservative reflectance proxy. A
  // square root disproportionately lights dark grout and weak dye channels.
  var bounce = incoming * .021 * min(base,vec3f(1.));
  ${physical?`let s = textureLoad(material,p,0);
  let e = emissionAt(p);
  if (dot(s.xyz,s.xyz)>.8) {
    let eye = normalize(-center);
    let facing = clamp(dot(s.xyz,eye),0.,1.);
    let sky = clamp(dot(s.xyz,lens.up.xyz)*.5+.5,0.,1.);
    let grazing = pow(1.-facing,3.);
    let actor = s.a<0.;
    let rough = abs(s.a);
    let gloss = 1.-rough;
    let exposed = smoothstep(-.25,.6,dot(reflect(-eye,s.xyz),lens.up.xyz));
    let cavity = 1.-(1.-min(.58,occlusion*.32))*(1.-sunContact(center,n)*.55);
    // Replace a fraction of the uniform fill with hemispheric diffuse and a
    // broad reflected sky lobe. Avoid tinting emitters or adding to black chrome.
    let mask = 1.-smoothstep(.04,.6,max(e.x,max(e.y,e.z)));
    let stage=lens.up.w>0.;
    let daylight=smoothstep(2.,2.7,lens.up.w);
    let loss = select(.17+.27*(1.-sky),.02*(1.-sky)+daylight*(.18+.22*(1.-sky)),stage) * (1.-e.a);
    shadow = mask*(loss+(1.-loss)*cavity);
    let f = mix(vec3f(.04),base,e.a);
    let fresnel = f+(1.-f)*grazing;
    let tint = vec3f(.51,.72,1.);
    let dir=reflect(-eye,s.xyz);
    let ray=glossyRay(center,n,dir,rough);
    let local=field(center+n*.66);
    let reflected=field(center+dir*2.+n*.25);
    let environment=tint*(.035+.27*gloss*gloss)*exposed;
    let glossy=mix(environment+reflected,ray.rgb,ray.a);
    let visibility=smoothstep(.012,.095,peak);
    let sheen=fresnel*glossy*(.025+gloss*gloss*gloss)*visibility*select(1.,e.a,actor);
    // Bound the broad lobe close to the flame. The forward shader has
    // already integrated the direct light (including the actor's wrap).
    let irradiance=local/(1.+local)+min(incoming,vec3f(2.))*.083;
    let energy=mix(.92,.10,sky);
    let diffuse=min(base,vec3f(1.))*irradiance*(1.-e.a)*select(energy,.28,actor);
    bounce = mask*(bounce + (1.-cavity)*(sheen + diffuse + base*sky*sky*.045));
    if(stage && !actor){
      // The outdoor passes have no host ambient probe. Preserve directional
      // skylight on their paving without putting a constant under the blacks.
      let open=sky*sky*(1.-cavity)*(1.-e.a)*mask*(1.-daylight);
      let fill=vec3f(.10,.128,.164)*open*smoothstep(.0001,.002,peak)/(.07+peak*1.9);
      bounce+=base*fill*(1.-smoothstep(.026,.16,peak));
    }
  }
  // Do not put a second layer of unshadowed air over dark architecture.
  let fog=mist(center,cell)*smoothstep(.01,.08,peak);
  shadow+=fog.a*(1.-shadow);
  bounce=bounce*(1.-fog.a)+fog.rgb;`:`
  // Standalone worlds own their MRTs and atmosphere. Use the measured tangent
  // plane and a broad dielectric lobe, not invented metal or emission masks.
  let eye=normalize(-center);
  let facing=clamp(dot(n,eye),0.,1.);
  let level=smoothstep(.60,.95,dot(n,lens.up.xyz));
  let grazing=pow(1.-facing,3.);
  let reflected=reflect(-eye,n);
  let local=field(center+n*.62);
  let remote=field(center+n*.25+reflected*2.);
  var indirect=remote;
  if(level>.2 && facing<.85){
    let hit=glossyRay(center,n,reflected,.63);
    indirect=mix(remote,hit.rgb,hit.a*level);
  }
  let cavity=min(.54,occlusion*.31);
  // A low sky lobe keeps the relief of very dim paving readable. Attenuate
  // with brightness and cavity visibility, leaving black and emitters alone.
  let sky=vec3f(.13,.18,.23)*(.22+.78*level)*(1.-smoothstep(.008,.16,peak));
  let diffuse=sqrt(min(base,vec3f(1.)))*(sky+local*.66+min(incoming,vec3f(2.))*.12);
  let sheen=indirect*(.035+.62*grazing)*(.24+.76*level);
  shadow=cavity+(1.-cavity)*.065*(1.-level);
  bounce+=(1.-cavity)*(diffuse+sheen);`}
  let filtered = reproject(cell,p,center,n,vec4f(bounce,shadow)*strength);
  return Sample(filtered,vec4f(n,z));
}

// Bilateral reconstruction against the tangent planes keeps thin silhouettes separate.
@fragment fn resolve(@builtin(position) frag: vec4f) -> @location(0) vec4f {
  let center = position(vec2i(frag.xy));
  if (-center.z >= 36.) {return vec4f(0.);}
  let uv = frag.xy*lens.grid/lens.size-.5;
  let origin = vec2i(floor(uv));
  let t = fract(uv);
  var sum = vec4f(0.);
  var total = 0.;
  for (var i=0; i<4; i++) {
    let offset = vec2i(i&1,i>>1);
    let cell = clamp(origin+offset,vec2i(0),vec2i(lens.grid)-1);
    let g = textureLoad(geometry,cell,0);
    let diff = center-positionAt(pixelAt(cell),g.w);
    let error = abs(dot(diff,g.xyz));
    let w = select(1.-t,t,offset==vec2i(1));
    let weight = w.x*w.y*(1.-smoothstep(.01,.045+.003*g.w,error))
      * (1.-smoothstep(.12,.22+.015*g.w,abs(diff.z)));
    sum += textureLoad(light,cell,0)*weight;
    total += weight;
  }
  return sum / max(.25,total);
}`;
}

type Backend = { device: GPUDevice; get(texture: Texture): {texture?: GPUTexture; msaaTexture?: GPUTexture} };

function targets(device: GPUDevice, pipelines: GPURenderPipeline[], inject:GPUComputePipeline, color: GPUTexture, depth: GPUTexture,
  multisample: GPUTexture | undefined, budget: number, surfaces:GPUTexture[], sunDepth?:GPUTexture) {
  const physical=surfaces.length>0;
  const [width,height] = contactSize(color.width,color.height,budget,physical);
  const params = new Float32Array(148);
  const buffer = device.createBuffer({ label:'Contact lens', size:params.byteLength, usage:GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const make = (label: string) => device.createTexture({ label, size:{width,height}, format:'rgba16float',
    usage:GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
  const shared = [{binding:0,resource:{buffer}}, {binding:1,resource:depth.createView()}];
  const colorView = color.createView();
  const [gather,resolve] = pipelines;
  const fields=[0,1].map(()=>device.createTexture({label:'World radiance',size:[32,16,32],dimension:'3d',
    format:'rgba16float',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.STORAGE_BINDING}));
  const sampler=device.createSampler({minFilter:'linear',magFilter:'linear'});
  const frames = [0,1].map(index => {
    const light = make('Contact radiance'), geometry = make('View normal and distance');
    const lightView = light.createView(), geometryView = geometry.createView();
    const field=fields[index].createView();
    const update=device.createBindGroup({layout:inject.getBindGroupLayout(0),entries:[...shared,
      {binding:2,resource:colorView},...(physical?[{binding:8,resource:surfaces[1].createView()}]:[]),
      {binding:11,resource:sampler},{binding:12,resource:fields[1-index].createView()},{binding:13,resource:field}]});
    // The history bind group is read by the opposite frame, after its injection.
    const history = device.createBindGroup({layout:gather.getBindGroupLayout(0),entries:[...shared,
      {binding:2,resource:colorView},{binding:5,resource:lightView},{binding:6,resource:geometryView},
      {binding:10,resource:fields[1-index].createView()},{binding:11,resource:sampler},
      ...(physical?[{binding:14,resource:(sunDepth??depth).createView()}]:[]),
      ...surfaces.map((texture,i)=>({binding:7+i,resource:texture.createView()}))]});
    const samples = device.createBindGroup({layout:resolve.getBindGroupLayout(0),entries:[...shared,
      {binding:3,resource:lightView},{binding:4,resource:geometryView}]});
    const colorAttachments: GPURenderPassColorAttachment[] = [lightView,geometryView].map(view=>({
      view,loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0],
    }));
    return {history,samples,update,colorAttachments,dispose() { light.destroy(); geometry.destroy(); fields[index].destroy(); }};
  });
  const history = new ContactHistory();
  const sources=new FieldSources();
  let next = 0;
  const output = multisample?.createView() ?? colorView;
  params.set([color.width,color.height,width,height],6);
  return {
    color, depth, multisample, history, surfaces,sunDepth,
    draw(camera: PerspectiveCamera, gain: number, scene:Object3D, launches?:Float32Array,stage?:StageSource) {
      history.update(camera,gain,params);
      const m=camera.matrixWorldInverse.elements;
      params.set([m[4],m[5],m[6]],32);
      sources.update(params,camera,scene,launches,stage);
      if(!sunDepth)params[147]=0;
      const {colorAttachments,samples,update} = frames[next];
      const inputs = frames[1-next].history;
      device.queue.writeBuffer(buffer,0,params);
      const encoder = device.createCommandEncoder({label:'Contact lighting'});
      const volume=encoder.beginComputePass({label:'World radiance'});
      volume.setPipeline(inject);volume.setBindGroup(0,update);volume.dispatchWorkgroups(8,4,8);volume.end();
      const pass = encoder.beginRenderPass({label:'Surface horizons',colorAttachments});
      pass.setPipeline(gather); pass.setBindGroup(0,inputs); pass.draw(3); pass.end();
      // Continue the original MSAA attachment too, otherwise the next spell resolve erases the lighting.
      const finish = encoder.beginRenderPass({label:'Contact resolve',colorAttachments:[{
        view:output, resolveTarget:multisample ? colorView : undefined, loadOp:'load', storeOp:'store',
      }]});
      finish.setPipeline(resolve); finish.setBindGroup(0,samples); finish.draw(3); finish.end();
      device.queue.submit([encoder.finish()]);
      next = 1-next;
    },
    dispose() { buffer.destroy(); for (const frame of frames) frame.dispose(); },
  };
}

/** Borrows the already-rendered HDR attachments; never crosses Three node library versions. */
export class ContactLighting {
  private active?: ReturnType<typeof targets>;
  private pipelines?: GPURenderPipeline[];
  private inject?:GPUComputePipeline;
  readonly ready: Promise<void>;
  private readonly backend: Backend;

  constructor(frame: NativeFrame, private readonly samples: number, private readonly budget: number, packed=false) {
    this.backend = frame.renderer.backend as unknown as Backend;
    const device = this.backend.device;
    const module = device.createShaderModule({label:'Contact lighting',code:shader(samples>1,!!frame.surfaceTextures,packed)});
    const vertex = {module,entryPoint:'triangle'};
    const format = 'rgba16float';
    this.ready = Promise.all([
      device.createRenderPipelineAsync({label:'Surface horizons',layout:'auto',vertex,
        fragment:{module,entryPoint:'gather',targets:[{format},{format}]}}),
      device.createRenderPipelineAsync({label:'Contact resolve',layout:'auto',vertex,multisample:{count:samples},
        fragment:{module,entryPoint:'resolve',targets:[{format,blend:{
          color:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'zero',dstFactor:'one'},
        }}]}}),
      device.createComputePipelineAsync({label:'World radiance',layout:'auto',compute:{module,entryPoint:'inject'}}),
    ] as const).then(([gather,resolve,inject])=>{this.pipelines=[gather,resolve];this.inject=inject;}, error=>{console.warn('Contact lighting unavailable',error);});
  }

  draw(frame: NativeFrame, camera: PerspectiveCamera, scene:Object3D, launches?:Float32Array) {
    const gain = contactGain(frame.shaftFrame);
    if (!gain || !this.pipelines || !this.inject || camera.reversedDepth) return this.active?.history.reset();
    const world = frame.world;
    const {viewport,width,height} = world;
    if (!world.depthTexture || world.scissorTest || frame.renderer.getScissorTest() || width<8 || height<8 ||
        viewport.x!==0 || viewport.y!==0 || viewport.z!==width || viewport.w!==height) return this.active?.history.reset();
    const {texture:color,msaaTexture} = this.backend.get(world.texture);
    const depth = this.backend.get(world.depthTexture).texture;
    if (!color || !depth || color.format!=='rgba16float' || color.depthOrArrayLayers!==1 || color.mipLevelCount!==1 ||
        color.width!==width || color.height!==height || depth.sampleCount!==this.samples ||
        (msaaTexture?.sampleCount ?? 1)!==this.samples || color.width!==depth.width || color.height!==depth.height)
      return this.active?.history.reset();
    const surfaces:GPUTexture[]=[];
    for(const attachment of frame.surfaceTextures??[]){
      const t=this.backend.get(attachment).texture;
      if(!t || t.width!==width || t.height!==height)return this.active?.history.reset();
      surfaces.push(t);
    }
    if(surfaces.length!==3)return this.active?.history.reset();
    const sun=frame.surfaceTextures && !frame.stageSource && scene.getObjectByName('sun') as DirectionalLight|undefined;
    const map=sun?.castShadow && sun.shadow.map?.depthTexture;
    const sunDepth=map?this.backend.get(map).texture:undefined;
    if (this.active?.color!==color || this.active.depth!==depth || this.active.multisample!==msaaTexture || this.active.sunDepth!==sunDepth ||
        surfaces.some((t,i)=>this.active?.surfaces[i]!==t)) {
      this.dispose();
      this.active = targets(this.backend.device,this.pipelines,this.inject,color,depth,msaaTexture,this.budget,surfaces,sunDepth);
    }
    this.active.draw(camera,gain,scene,launches,frame.stageSource);
  }

  dispose() { this.active?.dispose(); this.active=undefined; }
}
