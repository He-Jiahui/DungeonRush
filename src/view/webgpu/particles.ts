import { type ShaderMaterial } from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { attribute, cameraProjectionMatrix, cameraViewMatrix, positionGeometry, uniform, varying, vec2, vec4, wgslFn } from 'three/tsl';

// These expressions consume the existing ParticleSystem instance buffers.
// Camera-facing expansion and depth testing therefore use the dungeon's camera and depth target.
const project = wgslFn(`
fn particlePosition(corner: vec2f, a: vec4f, b: vec4f, d: vec4f, e: vec2f,
  visible: f32, clock: f32, view: mat4x4f, projection: mat4x4f) -> vec4f {
  let age = clock - a.w;
  if (visible < 0.5 || age < 0.0 || age > b.w || b.w <= 0.0) { return vec4f(2.,2.,2.,1.); }
  let drag = exp(-d.z * age);
  let travel = select(age,(1.0-drag)/max(d.z,0.0001),d.z>0.0001);
  let pos = a.xyz + b.xyz*travel - vec3f(0.,0.5*d.y*age*age,0.);
  let vel = (view * vec4f(b.xyz*drag-vec3f(0.,d.y*age,0.),0.)).xy;
  let size = d.x * mix(1.0,d.w,age/b.w);
  var offset = corner*size;
  let speed = length(vel);
  if(e.x>0.0 && speed>0.001){
    let dir=vel/speed;
    offset=(dir*corner.y*(1.+min(e.x*speed*10.,7.))+vec2f(-dir.y,dir.x)*corner.x)*size;
  }
  return projection*(view*vec4f(pos,1.)+vec4f(offset,0.,0.));
}`);
const tint = wgslFn(`
fn particleTint(a:vec4f,b:vec4f,c:vec4f,d:vec4f,clock:f32,view:mat4x4f)->vec4f {
  let age=clock-a.w;
  let travel=select(age,(1.-exp(-d.z*age))/max(d.z,0.0001),d.z>0.0001);
  let pos=a.xyz+b.xyz*travel-vec3f(0.,0.5*d.y*age*age,0.);
  let near=smoothstep(1.,4.,-(view*vec4f(pos,1.)).z);
  return vec4f(min(c.rgb,vec3f(2.5)),c.a*(1.-smoothstep(0.55,1.,age/max(b.w,0.0001)))*near);
}`);
const shade = wgslFn(`
fn shadeParticle(corner:vec2f, shape:f32, color:vec4f)->vec4f {
  let radius=length(corner);
  let spark=step(0.5,shape);
  let facet=mix(radius,abs(corner.x)+abs(corner.y),0.72);
  let alpha=mix(pow(max(0.,1.-radius),2.),1.-smoothstep(0.25,1.,facet),spark)*color.a;
  if(alpha<0.002){discard;}
  let core=(1.-smoothstep(0.06,0.38,facet))*spark;
  let peak=max(max(color.r,color.g),color.b);
  return vec4f(mix(color.rgb,vec3f(peak),0.18*core),alpha);
}`);

export function particleMaterial(source: ShaderMaterial) {
  const m = new MeshBasicNodeMaterial({name:'Dungeon particles',transparent:true,depthWrite:false,blending:source.blending});
  const a=attribute('aA','vec4'), b=attribute('aB','vec4'), d=attribute('aD','vec4'), e=attribute('aE','vec2');
  const clock=uniform(0).onRenderUpdate(()=>source.uniforms.uTime.value);
  const corner=vec2(positionGeometry.xy);
  m.vertexNode = project({corner,a,b,d,e,visible:attribute('aVisible','float'),clock,view:cameraViewMatrix,projection:cameraProjectionMatrix});
  const color=varying(vec4(tint({a,b,c:attribute('aC','vec4'),d,clock,view:cameraViewMatrix})));
  m.fragmentNode=shade({corner:varying(corner.mul(2)),shape:varying(e.y),color});
  return m;
}
