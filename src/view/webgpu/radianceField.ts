import { Vector3, type DirectionalLight, type HemisphereLight, type Object3D, type PerspectiveCamera, type PointLight, type SpotLight } from 'three';

type Lamp=PointLight|SpotLight;
export type StageSource={scene:Object3D;camera:PerspectiveCamera};
const slots=8;

// Integer metre cells follow the camera in whole steps. Retain the previous
// origin separately: screen-space reprojection alone cannot move a volume.
export class FieldSources {
  private root?:Object3D;
  private readonly lamps:Lamp[]=[];
  private stage?:Object3D;
  private stageStart=0;
  private sky?:HemisphereLight;
  private sun?:DirectionalLight;
  private readonly direction=new Vector3();

  update(values:Float32Array,camera:PerspectiveCamera,root:Object3D,launches?:Float32Array,stage?:StageSource){
    if(this.root!==root || this.stage!==stage?.scene){
      this.root=root;
      this.stage=stage?.scene;
      this.sky=undefined;
      this.sun=root.getObjectByName('sun') as DirectionalLight|undefined;
      this.lamps.length=0;
      const collect=(o:Object3D)=>{
        if((o as HemisphereLight).isHemisphereLight && o.visible)this.sky=o as HemisphereLight;
        if((o as PointLight).isPointLight || (o as SpotLight).isSpotLight)this.lamps.push(o as Lamp);
      };
      root.traverse(collect);
      this.stageStart=this.lamps.length;
      this.stage?.traverse(collect);
    }
    const m=camera.matrixWorld.elements;
    // Zero denotes a host world. Stages carry their authored sky irradiance
    // plus one, including when their hemisphere is currently extinguished.
    values[35]=stage ? 1+(this.sky?.intensity??0) : 0;
    values.set(m,36);
    values.copyWithin(56,52,56);
    values.set([Math.floor(m[12]-m[8]*7)-16,Math.floor(m[13])-8,Math.floor(m[14]-m[10]*7)-16],52);
    let count=0;
    // Reserve at most two lamp slots for short-lived radiance at cast sockets.
    if(launches)for(let i=56;i<launches.length && count<2;i+=12){
      if(!launches[i+7] || launches[i+3]>=.35)continue;
      const power=(1-launches[i+3]/.35)*launches[i+10]*launches[52]*5;
      values.set([launches[i],launches[i+1],launches[i+2],2.1,
        launches[i+4]*power,launches[i+5]*power,launches[i+6]*power,0],60+8*count++);
    }
    // Stage cameras track the same orientation with a translated origin.
    // Golden Line can change that translation while the scene is still live.
    for(let i=0;i<this.lamps.length;i++){
      const l=this.lamps[i];
      if(!l.visible || !(l.intensity>.001) || !l.parent)continue;
      const p=l.matrixWorld.elements, c=l.color, power=Math.min(90,l.intensity);
      const offset=60+count*8;
      const eye=i>=this.stageStart && stage ? stage.camera.matrixWorld.elements : m;
      values.set([p[12]+m[12]-eye[12],p[13]+m[13]-eye[13],p[14]+m[14]-eye[14],Math.min(14,l.distance||10),c.r*power,c.g*power,c.b*power,0],offset);
      if(++count===slots)break;
    }
    values[55]=count;
    const sun=this.sun;
    values[127]=sun?.isDirectionalLight && sun.castShadow && sun.visible && sun.intensity>0 ? 1 : 0;
    if(sun && values[127])this.direction.subVectors(sun.position,sun.target.position)
      .transformDirection(camera.matrixWorldInverse).toArray(values,124);
    if(sun && values[127] && sun.shadow.map?.depthTexture){
      values.set(sun.shadow.matrix.elements,128);
      const c=sun.color;
      values.set([c.r,c.g,c.b,Math.min(1.5,sun.intensity)],144);
    }else values[147]=0;
  }
}

export const fieldCode=(hasEmission:boolean,msaa=false)=>`
@group(0) @binding(10) var probes: texture_3d<f32>;
@group(0) @binding(11) var linearSampler: sampler;
@group(0) @binding(12) var previous: texture_3d<f32>;
@group(0) @binding(13) var nextField: texture_storage_3d<rgba16float,write>;
@group(0) @binding(14) var sunlight: ${msaa?'texture_depth_multisampled_2d':'texture_depth_2d'};
const extent = vec3f(32.,16.,32.);
fn project(v:vec3f)->vec2f {
  return ((v.xy/max(.01,-v.z)-lens.ray.zw)/lens.ray.xy)*vec2f(.5,-.5)+.5;
}
fn inside(uv:vec2f)->bool {return all(uv>vec2f(0.)) && all(uv<vec2f(1.));}
fn sunContact(center:vec3f,normal:vec3f)->f32 {
  let lit=dot(normal,lens.sun.xyz);
  if(lens.sun.w==0. || lit<.015 || center.z < -18.) {return 0.;}
  var cover=0.;
  for(var j=1;j<=7;j++){
    let t=.024*f32(j*j);
    let at=center+normal*.012+lens.sun.xyz*t;
    let uv=project(at);
    if(!inside(uv) || at.z>-.1){break;}
    let diff=position(vec2i(uv*lens.size)).z-at.z;
    let sample=smoothstep(.015,.043,diff)*(1.-smoothstep(.12,.29,diff));
    cover=max(cover,sample*(1.-.65*t));
  }
  return cover*smoothstep(.015,.19,lit)*(1.-smoothstep(13.,18.,-center.z));
}

// Reproject directly lit surfaces into a scrolling grid. Diffuse exchange is
// bounded and uses the other volume, never a neighbour being written this frame.
@compute @workgroup_size(4,4,4)
fn inject(@builtin(global_invocation_id) id:vec3u){
  let world = lens.origin.xyz+vec3f(id)+.5;
  let delta = world-lens.camera[3].xyz;
  let v = (vec4f(delta,0.)*lens.camera).xyz;
  let uv = project(v);
  let old = world-lens.lastOrigin.xyz;
  var retained=vec4f(0.);
  var spread=vec3f(0.);
  if(lens.reuse>0. && all(old>vec3f(0.)) && all(old<extent)){
    retained=textureLoad(previous,vec3i(old),0);
    for(var j=0;j<3;j++){
      var d=vec3f(0.);d[j]=1.;
      spread+=textureSampleLevel(previous,linearSampler,(old+d)/extent,0.).rgb;
      spread+=textureSampleLevel(previous,linearSampler,(old-d)/extent,0.).rgb;
    }
  }
  var light=vec3f(0.);
  for(var i=0;i<i32(lens.origin.w);i++){
    let source=lens.lamps[i];
    let dist=distance(source.pos.xyz,world);
    let cutoff=1.-smoothstep(source.pos.w*.4,source.pos.w+2.,dist);
    light+=source.flux.rgb*(.24*cutoff/(2.+dist*dist));
  }
  var valid=0.;
  var surfaceLight=vec3f(0.);
  if(v.z < -.2 && inside(uv)){
    let p=vec2i(uv*lens.size);
    let gap=abs(position(p).z-v.z);
    valid=1.-smoothstep(.32,1.05,gap);
    let lit=textureLoad(scene,p,0).rgb;
    let emitted=${hasEmission?'emissionAt(p).rgb':'max(lit-1.,vec3f(0.))*.35'};
    surfaceLight=clamp(lit*.43+emitted,vec3f(0.),vec3f(3.));
  }
  // Retain off-camera hits briefly. Newly exposed cells start from live lights.
  let captured=mix(retained.rgb*.94,surfaceLight,valid);
  let bounced=spread*(.31/6.)*(1.-.62*valid);
  let estimate=light+bounced+max(captured-light-bounced,vec3f(0.));
  let result=mix(estimate,retained.rgb,.69*retained.a);
  textureStore(nextField,vec3i(id),vec4f(min(result,vec3f(4.)),1.));
}

fn field(at:vec3f)->vec3f {
  let cell=(lens.camera*vec4f(at,1.)).xyz-lens.origin.xyz;
  let border=min(cell,extent-cell);
  let fade=smoothstep(0.,2.,min(border.x,min(border.y,border.z)));
  return textureSampleLevel(probes,linearSampler,cell/extent,0.).rgb*fade;
}
// Integrate particulate scattering along the visible segment. Use the full
// fitted shadow for continuity beyond the near cascade and the live grid for lamps.
fn mist(point:vec3f,cell:vec2i)->vec4f {
  let segment=min(length(point),20.)-2.;
  if(segment<=0.){return vec4f(0.);}
  let ray=normalize(point);
  let phase=.18+.82*pow(max(0.,dot(ray,lens.sun.xyz)),4.);
  let jitter=fract(52.982*fract(dot(vec2f(cell),vec2f(.06711,.005837))));
  var air=vec3f(0.);
  for(var i=0;i<6;i++){
    let v=ray*(2.+segment*(f32(i)+jitter)/6.);
    let at=(lens.toShadow*lens.camera*vec4f(v,1.)).xyz;
    if(lens.tint.w>0. && all(at>vec3f(0.)) && all(at<vec3f(1.))){
      let uv=vec2f(at.x,1.-at.y);
      let d=textureLoad(sunlight,vec2i(uv*vec2f(textureDimensions(sunlight))),0);
      air+=lens.tint.rgb*select(0.,phase*lens.tint.w,d>at.z+.0005);
    }
    // Only strongly lit cells scatter appreciably. Low-frequency probe fill
    // and a constant sky term both leak through walls in an enclosed room.
    air+=max(min(field(v),vec3f(1.5))-.5,vec3f(0.))*.11;
  }
  let density=(1.-exp(-segment*.0038))*smoothstep(0.,9.,segment);
  return vec4f(air/6.,1.)*density;
}
fn glossyRay(center:vec3f,normal:vec3f,dir:vec3f,rough:f32)->vec4f {
  if(rough>.84 || center.z < -22.) {return vec4f(0.);}
  let start=center+normal*.065;
  var front=false;
  for(var i=1;i<=12;i++){
    let t=f32(i)*(.06+.046*f32(i));
    let test=start+dir*t;
    let uv=project(test);
    if(test.z>-.1 || !inside(uv)) {break;}
    let q=vec2i(uv*lens.size);
    let depthError=position(q).z-test.z;
    let thickness=.085+.075*t;
    if(front && depthError>=0. && depthError<thickness){
      let edge=min(uv,1.-uv);
      let w=smoothstep(0.,.09,min(edge.x,edge.y))*(1.-depthError/thickness)*(1.-smoothstep(.46,.84,rough));
      let radius=vec2i(i32(1.+rough*rough*t*4.),0);
      let hit=textureLoad(scene,q,0).rgb*.5+(textureLoad(scene,q-radius,0).rgb+textureLoad(scene,q+radius,0).rgb)*.25;
      return vec4f(clamp(hit,vec3f(0.),vec3f(2.)),w);
    }
    front=depthError<0.;
  }
  return vec4f(0.);
}`;
