import type { PerspectiveCamera, Texture } from 'three';
import type { NativeFrame } from './frame';
import { contactGain, ContactHistory } from './contactLighting';

// Neutral midtones, separate shadow and highlight illuminants. The last
// components are the exposure bias and the fraction of edge falloff.
export function printStock(id:string) {
  if (/steppe|crags|outpost|courtyard/.test(id)) return [.78,.95,1.14,1.14,1.09,1.04,.89,.15];
  if (/moonwake|ferry|reliquary/.test(id)) return [.69,.94,1.18,.94,1.04,1.08,1.09,.20];
  if (/mine|yanluo/.test(id)) return [.75,.89,1.15,1.17,1.17,.99,.84,.22];
  return [.54,.86,1.24,1.04,1.18,1.01,.79,.22];
}

const filmCode=`
struct Settings { depth:vec2f, size:vec2f, toe:vec4f, shoulder:vec4f, lens:vec4f, time:vec4f, shift:vec4f }
struct Histogram { bins:array<atomic<u32>,64> }
@group(0) @binding(0) var image:texture_2d<f32>;
@group(0) @binding(1) var<storage,read_write> counts:Histogram;
@group(0) @binding(2) var<storage,read_write> exposure:f32;
@group(0) @binding(3) var<uniform> settings:Settings;
@group(0) @binding(4) var depth:texture_depth_2d;
@group(0) @binding(5) var motion:texture_2d<f32>;
@group(0) @binding(6) var history:texture_2d<f32>;
@group(0) @binding(7) var bilinear:sampler;
@group(0) @binding(8) var<storage,read> ev:f32;
@group(0) @binding(9) var material:texture_2d<f32>;
fn luma(c:vec3f)->f32{return dot(c,vec3f(.2126,.7152,.0722));}
@compute @workgroup_size(8,8)
fn meter(@builtin(global_invocation_id) id:vec3u){
  let p=id.xy*8u+4u;
  if(any(p>=textureDimensions(image))){return;}
  let y=luma(textureLoad(image,p,0).rgb);
  if(y>.001){atomicAdd(&counts.bins[u32(clamp((log2(y)+10.)*4.,0.,63.))],1u);}
}
@compute @workgroup_size(1)
fn adapt(){
  var total=0u;
  for(var i=0;i<64;i++){total+=atomicLoad(&counts.bins[i]);}
  var n=0u;var sum=0.;var weight=0.;
  for(var i=0;i<64;i++){
    let end=n+atomicLoad(&counts.bins[i]);
    let w=max(0.,min(f32(end),.9*f32(total))-max(f32(n),.25*f32(total)));
    sum+=w*((f32(i)+.5)*.25-10.);weight+=w;n=end;
  }
  let goal=clamp(.155/exp2(sum/max(1.,weight)),.8,1.32)*settings.toe.w;
  exposure=select(mix(exposure,goal,settings.time.x),goal,exposure==0.);
}
@vertex fn triangle(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
  return vec4f(vec2f(f32(i&1u),f32(i>>1u))*4.-1.,0.,1.);
}
fn pixel(p:vec2i)->vec3f{return textureLoad(image,clamp(p,vec2i(0),vec2i(settings.size)-1),0).rgb;}
fn tap(uv:vec2f)->vec3f{return textureSampleLevel(image,bilinear,uv,0.).rgb;}
@fragment fn develop(@builtin(position) frag:vec4f)->@location(0) vec4f{
  let p=vec2i(frag.xy);let uv=frag.xy/settings.size;
  let z=settings.depth.x/(textureLoad(depth,p,0)+settings.depth.y);
  let c=tap(uv+settings.shift.xy/settings.size);let a=pixel(p+vec2i(-1,0));let b=pixel(p+vec2i(1,0));
  let d=pixel(p+vec2i(0,1));let e=pixel(p+vec2i(0,-1));
  let lo=min(c,min(min(a,b),min(d,e)));let hi=max(c,max(max(a,b),max(d,e)));
  // Histories are stored on the display lattice, not on the jittered grid.
  let v=textureLoad(motion,p,0).xy*vec2f(-.5,.5)+(settings.shift.xy-settings.shift.zw)/settings.size;
  let old=textureSampleLevel(history,bilinear,uv+v,0.);
  let speed=length(v*settings.size);
  let accept=all(abs(uv+v-.5)<vec2f(.5)) && abs(old.w-z)<.035+.018*z && speed<42.;
  let bounded=clamp(old.rgb,lo,hi);
  let reject=smoothstep(.14,.55,abs(luma(bounded)-luma(c))/(.22+luma(c)));
  let aa=select(0.,settings.lens.x*(1.-reject),accept);
  let horizontal=abs(luma(a+b-2.*c));let vertical=abs(luma(d+e-2.*c));
  let edge=select(a+b,d+e,horizontal>vertical);
  let filtered=mix(c,edge*.5,settings.time.z*.18*smoothstep(.05,.25,luma(hi-lo)));
  var color=mix(filtered,bounded,aa);
  // Motion and defocus are limited to opaque fixtures in the background.
  let coc=settings.lens.y*smoothstep(11.,25.,z);
  if(coc>.01){
    var ring=vec3f(0.);var weight=0.;var axis=vec2f(1.,0.);
    for(var i=0;i<6;i++){
      let s=tap(uv+axis*3.5*coc/settings.size);
      let w=1.+min(luma(s),3.);ring+=s*w;weight+=w;
      axis=mat2x2f(.5,.8660254,-.8660254,.5)*axis;
    }
    color=mix(color,ring/weight,.65*coc);
  } else if(speed>3. && speed<32. && z>4. && settings.lens.z>.8 && settings.time.w>0.){
    color=mix(color,clamp((tap(uv+v*.09)+tap(uv-v*.09))*.5,lo,hi),.32);
  }
  // Store unexposed scene light; never integrate the emulsion or sharpening.
  return vec4f(color,min(z,65000.));
}
@fragment fn finish(@builtin(position) frag:vec4f)->@location(0) vec4f{
  let uv=frag.xy/settings.size;let p=vec2i(frag.xy);
  let xy=uv*2.-1.;let r2=dot(xy,xy);let c=pixel(p);
  let mean=(pixel(p+vec2i(-1,0))+pixel(p+vec2i(1,0))+pixel(p+vec2i(0,1))+pixel(p+vec2i(0,-1)))*.25;
  var light=c+clamp((c-mean)*settings.lens.w,-.18*c,.18*c);
  let strength=settings.lens.z;
  if(r2>.65){
    let offset=xy*smoothstep(.65,1.7,r2)*.55*strength/settings.size;
    light.r+=tap(uv+offset).r-c.r;light.b+=tap(uv-offset).b-c.b;
  }
  let y=max(0.,luma(light));
  // The actor shader already supplies its own sky and ground illuminants.
  let painted=textureLoad(material,p,0).a<0.;
  let balance=select(mix(settings.toe.rgb,settings.shoulder.rgb,smoothstep(.02,.44,y)),vec3f(1.),painted);
  let vignette=1.-settings.shoulder.w*smoothstep(.28,1.82,r2);
  let noise=fract(52.982*fract(dot(frag.xy+settings.time.y,vec2f(.06711,.005837))))-.5;
  let graded=max(vec3f(0.),mix(vec3f(y),light,1.075)*balance*ev*vignette);
  // Reserve part of the highlight for the downstream bloom pyramid. A
  // short horizontal aperture streak only collects super-white emitters.
  var streak=vec3f(0.);
  if(y>.45){
    for(var i=1;i<4;i++){
      let dx=vec2f(f32(i*i)*.0015,0.);
      streak+=max(vec3f(0.),tap(uv+dx)+tap(uv-dx)-2.)*.006;
    }
  }
  let direct=graded*(1.-smoothstep(1.,3.,luma(graded))*.16);
  return vec4f(mix(light,(direct+min(streak,vec3f(.08)))*(1.+noise*.012),strength),1.);
}`;

type Access={device:GPUDevice;get(t:Texture):{texture?:GPUTexture}};
async function compile(d:GPUDevice){
  const module=d.createShaderModule({label:'Film',code:filmCode});
  const compute=(entryPoint:string)=>d.createComputePipelineAsync({label:entryPoint,layout:'auto',compute:{module,entryPoint}});
  const render=(entryPoint:string)=>d.createRenderPipelineAsync({label:entryPoint,layout:'auto',vertex:{module,entryPoint:'triangle'},
    fragment:{module,entryPoint,targets:[{format:'rgba16float'}]}});
  return Promise.all([compute('meter'),compute('adapt'),render('develop'),render('finish')] as const);
}

function resources(d:GPUDevice, pipelines:Awaited<ReturnType<typeof compile>>,color:GPUTexture,depth:GPUTexture,velocity:GPUTexture,material:GPUTexture){
  const {width,height}=color;
  const history=[0,1].map(()=>d.createTexture({label:'Linear history',size:[width,height],format:'rgba16float',
    usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}));
  const counts=d.createBuffer({size:256,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
  const exposure=d.createBuffer({size:4,usage:GPUBufferUsage.STORAGE});
  const uniforms=d.createBuffer({size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
  const [meter,adapt,develop,finish]=pipelines;
  const output=color.createView(),sampler=d.createSampler({magFilter:'linear',minFilter:'linear'});
  const table:GPUBindingResource[]=[output,{buffer:counts},{buffer:exposure},{buffer:uniforms},depth.createView(),velocity.createView(),
    output,sampler,{buffer:exposure},material.createView()];
  const group=(pipeline:GPUComputePipeline|GPURenderPipeline,...keys:number[])=>d.createBindGroup({layout:pipeline.getBindGroupLayout(0),
    entries:keys.map(binding=>({binding,resource:table[binding]}))});
  const bins=group(meter,0,1),adjust=group(adapt,1,2,3);
  const sides=history.map((h,i)=>{
    table[0]=output;table[6]=history[1-i].createView();
    const accumulate=group(develop,0,3,4,5,6,7);
    const view=table[0]=h.createView();
    return {view,accumulate,grade:group(finish,0,3,7,8,9)};
  });
  let next=0;
  return {color,depth,velocity,material,draw(data:Float32Array<ArrayBuffer>){
    d.queue.writeBuffer(uniforms,0,data);
    const encoder=d.createCommandEncoder();encoder.clearBuffer(counts);
    const compute=encoder.beginComputePass({label:'Trimmed luminance'});
    compute.setPipeline(meter);compute.setBindGroup(0,bins);compute.dispatchWorkgroups(Math.ceil(width/64),Math.ceil(height/64));
    compute.setPipeline(adapt);compute.setBindGroup(0,adjust);compute.dispatchWorkgroups(1);compute.end();
    const {view,accumulate,grade}=sides[next];next=1-next;
    function draw(label:string,view:GPUTextureView,pipe:GPURenderPipeline,group:GPUBindGroup){
      const pass=encoder.beginRenderPass({label,colorAttachments:[{view,loadOp:'clear',storeOp:'store'}]});
      pass.setPipeline(pipe);pass.setBindGroup(0,group);pass.draw(3);pass.end();
    }
    draw('Reproject scene',view,develop,accumulate);draw('Print scene',output,finish,grade);
    d.queue.submit([encoder.finish()]);
  },dispose(){counts.destroy();exposure.destroy();uniforms.destroy();for(const t of history)t.destroy();}};
}

export class Film {
  motion=true;
  private readonly access:Access;
  private readonly history=new ContactHistory();
  private readonly lens=new Float32Array(32);
  private readonly data=new Float32Array(24);
  private pipelines?:Awaited<ReturnType<typeof compile>>;
  private active?:ReturnType<typeof resources>;
  private index=0;
  private last=0;
  readonly ready:Promise<void>;
  constructor(frame:NativeFrame, id:string){
    this.access=frame.renderer.backend as unknown as Access;
    this.data.set(printStock(id),4);
    this.ready=compile(this.access.device).then(p=>{this.pipelines=p;},error=>{console.warn('Film unavailable',error);});
  }
  jitter(frame:NativeFrame,camera:PerspectiveCamera){
    this.data.copyWithin(22,20,22);this.data.fill(0,20,22);
    if(!this.motion || !this.pipelines || frame.graphics.edgeAA!=='auto' || !contactGain(frame.shaftFrame))return;
    const i=this.index++%4, m=camera.projectionMatrix.elements;
    // Only undersampled worlds need projection jitter. At native resolution
    // even a small shift of alpha-tested vegetation is visible in a slow pan.
    const radius=(1-frame.internalScale)*.65;
    this.data[20]=[-.33,1,-1,.33][i]*radius;
    this.data[21]=[-1,-.33,.33,1][i]*radius;
    if(!radius)return;
    m[8]-=2*this.data[20]/frame.world.width;
    m[9]+=2*this.data[21]/frame.world.height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  draw(frame:NativeFrame,camera:PerspectiveCamera,cast:number){
    const gain=contactGain(frame.shaftFrame),world=frame.world, motion=frame.surfaceTextures?.[2];
    if(!gain || !this.pipelines || !world.depthTexture || !motion || camera.reversedDepth)return this.history.reset();
    const gpu=(t:Texture)=>this.access.get(t).texture;
    const color=gpu(world.texture),velocity=gpu(motion),depth=gpu(world.depthTexture),material=gpu(frame.surfaceTextures![0]);
    if(!color || !depth || !velocity || !material || color.sampleCount!==1)return this.history.reset();
    if(this.active?.color!==color || this.active.velocity!==velocity || this.active.depth!==depth || this.active.material!==material){
      this.dispose();this.active=resources(this.access.device,this.pipelines,color,depth,velocity,material);
    }
    this.history.update(camera,gain,this.lens);
    const now=performance.now();
    this.data.set([this.lens[4],this.lens[5],color.width,color.height]);
    this.data.set([frame.graphics.edgeAA==='auto'?this.lens[11]:0,this.motion?cast*gain:0,gain,.35+.36*(1-frame.internalScale),
      1-Math.exp(-Math.min(now-this.last,80)*.0017),this.index%16,Number(frame.graphics.edgeAA==='auto'),Number(this.motion)],12);
    this.last=now;
    this.active.draw(this.data);
  }
  dispose(){this.history.reset();this.active?.dispose();this.active=undefined;}
}
