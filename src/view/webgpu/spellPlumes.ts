import { Color, Matrix4, type DirectionalLight, type Object3D, type PerspectiveCamera, type Texture, type Vector3 } from 'three';
import type { NativeFrame } from './frame';
import { contactGain } from './contactLighting';

const lifespan=.58, slots=8, burstSize=64;
type Launch={time:number;id:number;x:number;y:number;z:number;color:Color;yaw:number;size:number;lift:number};

// Stable indices matter: an expired cast must not move the GPU state of
// another cast. On overflow only the oldest slot is replaced.
export class ReleasePool {
  readonly launches:Array<Launch|undefined>=Array(slots);
  private serial=0;
  clear(){this.launches.fill(undefined);}
  push(time:number,p:Vector3,yaw:number,color:number,size:number,lift:number){
    const id=this.serial=this.serial%65536+1;
    this.launches[(id-1)%slots]={time,id,x:p.x,y:p.y,z:p.z,color:new Color(color),yaw,size,lift};
  }
  pack(data:Float32Array,time:number,offset:Vector3){
    let count=0;
    for(let i=0;i<slots;i++){
      const l=this.launches[i],at=56+i*12;
      if(!l || time<l.time || time-l.time>=lifespan){this.launches[i]=undefined;data[at+7]=0;continue;}
      data.set([l.x+offset.x,l.y+offset.y,l.z+offset.z,time-l.time,
        l.color.r,l.color.g,l.color.b,l.id,Math.sin(l.yaw),Math.cos(l.yaw),l.size,l.lift],at);
      count++;
    }
    return count;
  }
}

// A small looping, expanding plume atlas. Frame interpolation is independent
// of simulation ticks; no network requests or per-spell pipelines.
function cloudSheet(d:GPUDevice){
  const tex=d.createTexture({label:'Release atlas',size:[256,32],format:'r8unorm',usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING});
  const pixels=new Uint8Array(256*32);
  for(let i=0;i<pixels.length;i++){
    const x=(i%32-15.5)/16,y=((i>>8)-15.5)/16,t=((i>>5)&7)/7;
    const r=Math.hypot(x,y),angle=Math.atan2(y,x);
    const density=.72+.17*Math.sin(angle*5+r*10-t*4)+.11*Math.sin(angle*9-r*19+t*6);
    pixels[i]=Math.round(255*density*Math.max(0,1-r*r)**2);
  }
  d.queue.writeTexture({texture:tex},pixels,{bytesPerRow:256},[256,32]);return tex;
}

const shader=`
struct Launch { point:vec4f, color:vec4f, shape:vec4f }
struct Params { vp:mat4x4f, camera:mat4x4f, sun:mat4x4f, lens:vec4f, control:vec4f, shots:array<Launch,8> }
struct Particle { now:vec4f, velocity:vec4f, tail:vec4f }
@group(0) @binding(0) var<uniform> u:Params;
@group(0) @binding(1) var<storage,read_write> particles:array<Particle>;
@group(0) @binding(2) var surface:texture_depth_2d;
@group(0) @binding(3) var<storage,read> draws:array<Particle>;
@group(0) @binding(4) var sunMap:texture_depth_2d;
@group(0) @binding(5) var atlas:texture_2d<f32>;
@group(0) @binding(6) var linearFilter:sampler;
@group(0) @binding(7) var behind:texture_2d<f32>;
fn rand(seed:f32)->f32{return fract(sin(seed*37.741)*1523.4375);}
fn z(p:vec2i)->f32{return u.lens.x/(textureLoad(surface,p,0)+u.lens.y);}
@compute @workgroup_size(64)
fn simulate(@builtin(global_invocation_id) index:vec3u){
  let i=index.x;let shot=u.shots[i/64u];let serial=shot.color.w;
  if(serial==0.){return;}
  let t=shot.point.w;var particle=particles[i];
  if(particle.velocity.w!=serial){
    let j=f32(i)+serial*7.;let a=rand(j)*6.2831853;
    let side=vec2f(cos(a),sin(a));let speed=shot.shape.z*(1.6+rand(j+13.)*4.);
    let lateral=(side+shot.shape.xy*.55)*speed;
    particle.now=vec4f(shot.point.xyz+vec3f(side.x,0.,side.y)*.09,0.);
    particle.velocity=vec4f(lateral.x,rand(j+7.)*4.2-1.+shot.shape.w,lateral.y,serial);
    particle.tail=particle.now;
  }
  let dt=max(0.,t-particle.now.w);
  if(dt>0.){
    let p=particle.now.xyz;
    var v=particle.velocity.xyz;
    v.y-=(8.-shot.shape.w)*dt;
    v+=vec3f(-v.z,0.,v.x)*dt*1.4;
    let next=p+v*dt;let clip=u.vp*vec4f(next,1.);
    let uv=clip.xy/clip.w*vec2f(.5,-.5)+.5;
    var hit=false;
    if(clip.w>.1 && all(uv>vec2f(0.)) && all(uv<vec2f(1.))){
      let q=vec2i(uv*u.lens.zw);let gap=clip.w-z(q);
      hit=gap>0. && gap<min(.25,.035+length(v)*dt);
    }
    particle.tail=vec4f(mix(p,particle.tail.xyz,exp(-21.*dt)),t);
    particle.now=vec4f(select(next,p,hit),t);
    particle.velocity=vec4f(select(v,-v*.39,hit)*exp(-2.2*dt),serial);
    particles[i]=particle;
  }else if(t==0.){particles[i]=particle;}
}
struct Vertex {
  @builtin(position) clip:vec4f, @location(0) uv:vec2f, @location(1) tint:vec4f,
  @location(2) data:vec4f,
}
@vertex fn expand(@builtin(vertex_index) vertex:u32,@builtin(instance_index) i:u32)->Vertex{
  let shot=u.shots[i/64u];let p=draws[i];let lane=i%64u;
  let corner=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(-1.,-1.),vec2f(1.,1.),vec2f(-1.,1.))[vertex%6u];
  let age=shot.point.w/.58;
  let size=shot.shape.z;let center=lane==0u;let ribbon=lane>12u && lane%3u==0u;
  let pos=select(p.now.xyz,shot.point.xyz,center);
  let radius=select(select(.039,.18, lane<=12u),(.39+.85*age),center)*size;
  var world=pos+(u.camera[0].xyz*corner.x+u.camera[1].xyz*corner.y)*radius;
  let chip=lane>=56u;
  var facet=1.;
  if(chip){
    let index=array<u32,12>(0u,1u,2u,0u,2u,3u,0u,3u,1u,1u,3u,2u)[vertex];
    let point=array<vec3f,4>(vec3f(0.,2.,0.),vec3f(0.,-.8,1.),vec3f(.8,-.8,-.6),vec3f(-.8,-.8,-.6))[index];
    let a=f32(i)*1.71+age*9.;let spin=mat2x2f(cos(a),sin(a),-sin(a),cos(a));
    let xy=spin*point.xy;
    world=pos+vec3f(xy.x,spin*vec2f(xy.y,point.z))*.043*size;
    facet=.4+.6*abs(cos(a+f32(vertex/3u)));
  }else if(ribbon){
    let across=cross(p.now.xyz-p.tail.xyz,u.camera[2].xyz);
    world=mix(p.tail.xyz,p.now.xyz,corner.y*.5+.5)+across/max(.01,length(across))*corner.x*.022*size;
  }
  var clip=u.vp*vec4f(world,1.);
  if(shot.color.w==0. || clip.w<1.1 || (!chip && vertex>=6u)){clip=vec4f(2.,2.,2.,1.);}
  let sun=(u.sun*vec4f(pos,1.)).xyz;var lit=1.;
  if(u.control.y>0. && all(sun>vec3f(0.)) && all(sun<vec3f(1.))){
    let at=vec2i(vec2f(sun.x,1.-sun.y)*vec2f(textureDimensions(sunMap)));
    lit=select(.55,1.,textureLoad(sunMap,at,0)>=sun.z-.0004);
  }
  let fade=(1.-smoothstep(.14,1.,age))*smoothstep(1.1,3.2,clip.w)*u.control.x;
  return Vertex(clip,corner,vec4f(shot.color.rgb*lit*facet,fade),vec4f(clip.w,age,f32(lane),select(0.,1.,ribbon)));
}
fn cloud(uv:vec2f,frame:f32)->f32{
  return textureSampleLevel(atlas,linearFilter,(uv*15.+vec2f(16.+32.*frame,16.))/vec2f(256.,32.),0.).r;
}
@fragment fn paint(v:Vertex)->@location(0) vec4f{
  let q=vec2i(v.clip.xy);let t=v.data.y;let lane=v.data.z;
  let softness=smoothstep(0.,select(.17,.035,lane>12.),z(q)-v.data.x);
  let gain=v.tint.a*softness;
  if(gain<.002){discard;}
  let r=length(v.uv);let glow=v.tint.rgb+.08;
  var light=glow*max(0.,1.-abs(v.uv.x)-abs(v.uv.y)) * 3.;
  if(lane==0.){
    if(r>1.){discard;}
    let radius=.2+.73*smoothstep(0.,.79,t);
    let wave=1.-smoothstep(.01,.15,abs(r-radius));
    var mist=0.;
    for(var k=0;k<6;k++){
      let point=vec3f(v.uv,(f32(k)-2.5)/3.);
      let noise=sin(point.x*9.+t*5.)*sin(point.y*8.-point.z*4.)*sin(point.z*8.+point.x*3.);
      mist+=max(0.,.9-length(point)+.23*noise);
    }
    let dir=vec2i(round(v.uv*wave*u.lens.w*.007));
    let other=clamp(q+dir,vec2i(0),vec2i(u.lens.zw)-1);
    let heat=textureLoad(behind,other,0).rgb-textureLoad(behind,q,0).rgb;
    light=glow*(.29*mist+.58*wave)*(1.-t)+heat*wave*.46;
  }else if(lane<=12.){
    let f=t*7.;light=glow*mix(cloud(v.uv,floor(f)),cloud(v.uv,min(7.,floor(f)+1.)),fract(f))*.72;
  }else if(lane>=56.){
    light=glow*.93;
  }else if(v.data.w>0.){
    light=glow*(1.-abs(v.uv.x))*(v.uv.y+1.)*1.25;
  }
  return vec4f(light*gain,0.);
}`;

type Backend={device:GPUDevice;get(texture:Texture):{texture?:GPUTexture}};

export class SpellPlumes {
  private readonly gpu:Backend;
  private readonly data=new Float32Array(56+slots*12);
  private readonly vp=new Matrix4();
  private readonly uniform:GPUBuffer;
  private readonly storage:GPUBuffer;
  private readonly sheet:GPUTexture;
  private readonly filter:GPUSampler;
  private drawPass?:GPURenderPipeline;
  private step?:GPUComputePipeline;
  private behind?:GPUTexture;
  private count=0;
  readonly pool=new ReleasePool();
  readonly ready:Promise<void>;
  constructor(frame:NativeFrame){
    this.gpu=frame.renderer.backend as unknown as Backend;
    const d=this.gpu.device;
    this.sheet=cloudSheet(d);this.filter=d.createSampler({minFilter:'linear',magFilter:'linear'});
    this.uniform=d.createBuffer({size:this.data.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
    this.storage=d.createBuffer({size:slots*burstSize*48,usage:GPUBufferUsage.STORAGE});
    const module=d.createShaderModule({label:'Release plumes',code:shader});
    this.ready=Promise.all([
      d.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'simulate'}}),
      d.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'expand'},
        fragment:{module,entryPoint:'paint',targets:[{format:'rgba16float',blend:{
          color:{srcFactor:'one',dstFactor:'one'},alpha:{srcFactor:'zero',dstFactor:'one'},
        }}]}}),
    ]).then(([step,paint])=>{this.step=step;this.drawPass=paint;},error=>{console.warn('Release plumes unavailable',error);});
  }
  // Expose exactly the same time and coordinates to indirect lighting and particles.
  advance(frame:NativeFrame,time:number,offset:Vector3){
    const gain=contactGain(frame.shaftFrame);
    if(!gain)this.pool.clear();
    this.count=this.pool.pack(this.data,time,offset);
    if(!this.count || !this.drawPass)return;
    this.data[52]=gain/Math.sqrt(Math.max(1,this.count*.5));
    return this.data;
  }
  draw(frame:NativeFrame,camera:PerspectiveCamera,root:Object3D){
    // The entry draw already owns the final HDR target. Reserve refraction
    // scratch there, but never copy or dispatch for an empty pool.
    if(!this.count && (this.behind || frame.shaftFrame.quality!=='high' || !contactGain(frame.shaftFrame)))return;
    if(!this.step || !this.drawPass || !frame.world.depthTexture)return;
    const d=this.gpu.device,values=this.data;
    const depth=this.gpu.get(frame.world.depthTexture).texture,color=this.gpu.get(frame.world.texture).texture;
    if(!color || !depth || depth.sampleCount!==1 || !(color.usage&GPUTextureUsage.COPY_SRC))return;
    const {width,height}=color;
    if(!this.behind || this.behind.width!==width || this.behind.height!==height){
      this.behind?.destroy();
      this.behind=d.createTexture({label:'Release refraction',size:[width,height],format:'rgba16float',
        usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING});
    }
    if(!this.count)return;
    const sun=root.getObjectByName('sun') as DirectionalLight|undefined;
    const map=sun?.castShadow && sun.shadow.map?.depthTexture;
    const shadow=map?this.gpu.get(map).texture:undefined;
    const m=camera.projectionMatrix;
    values.set(this.vp.multiplyMatrices(m,camera.matrixWorldInverse).elements);
    values.set(camera.matrixWorld.elements,16);
    if(shadow && sun)values.set(sun.shadow.matrix.elements,32);
    values.set([m.elements[14],m.elements[10],width,height],48);values[53]=Number(!!shadow);
    d.queue.writeBuffer(this.uniform,0,values);
    const shared=[{binding:0,resource:{buffer:this.uniform}},{binding:2,resource:depth.createView()}];
    const encoder=d.createCommandEncoder();
    encoder.copyTextureToTexture({texture:color},{texture:this.behind},[width,height]);
    const compute=encoder.beginComputePass({label:'Release dynamics'});
    compute.setPipeline(this.step);
    compute.setBindGroup(0,d.createBindGroup({layout:this.step.getBindGroupLayout(0),entries:[...shared,
      {binding:1,resource:{buffer:this.storage}}]}));
    compute.dispatchWorkgroups(slots);compute.end();
    const pass=encoder.beginRenderPass({label:'Release ribbons',colorAttachments:[{view:color.createView(),loadOp:'load',storeOp:'store'}]});
    pass.setPipeline(this.drawPass);
    pass.setBindGroup(0,d.createBindGroup({layout:this.drawPass.getBindGroupLayout(0),entries:[...shared,
      {binding:3,resource:{buffer:this.storage}},{binding:4,resource:(shadow??depth).createView()},
      {binding:5,resource:this.sheet.createView()},{binding:6,resource:this.filter},{binding:7,resource:this.behind.createView()}]}));
    pass.draw(12,slots*burstSize);pass.end();d.queue.submit([encoder.finish()]);
  }
  dispose(){this.uniform.destroy();this.storage.destroy();this.sheet.destroy();this.behind?.destroy();}
}
