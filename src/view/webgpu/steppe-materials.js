// The Steppe meshes use the same metre coordinates, atlas cells and signed floor pigment on both backends.
import { MeshLambertNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu';
import { authoredBindings } from './combat-materials';
import { Fn, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, diffuseColor, float,
  modelWorldMatrix, normalGeometry, positionGeometry, positionLocal, positionWorld, texture,
  transformNormalToView, uniform, uv, varying, varyingProperty, vec3, vec4, wgslFn } from 'three/tsl';

const fieldSoil=wgslFn(`fn fieldSoil(p:vec3f, slope:f32, mask:vec4f, field:vec3f, eye:vec3f,
    n2:vec4f, n8:vec4f, broad:vec4f, grain:vec4f, face:vec4f, chalk:f32)->vec3f {
  let at=p.xz;
  let ward=1.-smoothstep(22.,34.,min(min(length(at-vec2f(128,74)),length(at-vec2f(44,162))),length(at-vec2f(128,31))));
  let drill=at.x-.25*at.y+.22*(n8.g-.5)+.55*(broad.r-.5);
  let visible=1.-smoothstep(.16,.46,fwidth(drill));
  let straw=smoothstep(-.55,.7,cos(drill*6.283)+1.5*(n2.a-.5));
  var earth=field*(.76+.44*broad.g)*(.84+.29*n8.r)*mix(.84,1.14,straw*visible*mask.z);
  let near=(1.-smoothstep(34.,96.,distance(eye,p)))*smoothstep(.45,.9,mask.z);
  earth=mix(earth,vec3f(.070,.054,.031)*(.63+n2.b),near*.87);
  let turf=mix(vec3f(.052,.074,.024),vec3f(.168,.153,.060),broad.g)*(.77+.39*n8.g)*(.82+.36*grain.r);
  earth=mix(earth,turf,1.-smoothstep(-1.3,2.6,mask.y+(n8.r-.5)*1.2));
  let tread=1.-smoothstep(1.1,2.65,mask.x+(n8.g-.5)*.48);
  let rut=(1.-smoothstep(.09,.28,abs(mask.x-.72+(n2.g-.5)*.10)))*(.45+.55*n8.r);
  let grit=smoothstep(.59,.76,grain.r*.52+grain.b*.48);
  let lane=mix(vec3f(.095,.071,.047),vec3f(.23,.174,.105),n8.g)*(.72+.49*grain.g)+vec3f(.047,.041,.032)*grit;
  earth=mix(earth,lane*(1.-.34*rut)*(1.+chalk*.26),tread*(1.-ward));
  let rock=mix(vec3f(.14,.132,.10),vec3f(.275,.258,.20),smoothstep(.22,.83,face.g+.09*face.a));
  earth=mix(earth,rock*(.9+.18*broad.r),1.-smoothstep(.4,.88,slope));
  earth=mix(earth,vec3f(.043,.035,.03)*(.65+n2.b),1.-smoothstep(.67,1.65,length(at-vec2f(44,24))+(n2.r-.5)*.5));
  let mown=mix(turf,vec3f(.27,.25,.19),.65*smoothstep(.65,.82,n8.r*.48+n2.g*.52));
  let scuff=mix(vec3f(.10,.081,.049),vec3f(.24,.201,.14),n8.r)*(.79+.4*grain.g);
  return mix(earth,mix(mown,scuff,.78*tread),ward)*mix(vec3f(1),vec3f(.57,.61,.66),mask.w);
}`);

const cropWind=wgslFn(`fn cropWind(r:vec2f,t:f32)->f32 {return sin(dot(r,vec2f(.16,.095))-t*1.42+1.5*sin(r.y*.085-t*.63));}`);
const poseCrop=wgslFn(`fn poseCrop(matrix:mat4x4f,p:vec3f,tan:vec3f,blade:vec4f,eye:vec3f,clock:f32,range:vec3f,wave:f32)->vec3f {
  let ctr=matrix[3].xyz;
  let delta=eye-ctr; let dist=max(length(delta),.01); let H=length(matrix[1].xyz);
  let rot=mat3x3f(normalize(matrix[0].xyz),vec3f(0,1,0),normalize(matrix[2].xyz));
  let side=cross(normalize(rot*tan+vec3f(0,.0001,0)),delta/dist);
  let px=min(.031,dist*.00064);
  let width=select(max(abs(blade.x)*.82,px),abs(blade.x)*.76*clamp(px/.016,1.,1.65),blade.z>.5);
  let bend=(.085+.073*wave+.014*sin(clock*4.4+blade.w*31.))*blade.y*blade.y*H;
  let offset=side/max(length(side),.05)*sign(blade.x)*width+vec3f(bend*.86,-bend*bend*.55/max(H,.12),bend*.51);
  let radius=length(delta.xz); let rnd=fract(sin(dot(ctr.xz,vec2f(.742,1.137)))*437.51);
  let keep=select(smoothstep(range.x,range.x+range.z,radius),1.,range.x==0.)*(1.-smoothstep(range.y-range.z,range.y,radius));
  return select(ctr,(matrix*vec4f(p,1)).xyz+offset,rnd<=keep);
}`);

const shadeCrop=wgslFn(`fn shadeCrop(b:vec4f,tex:vec4f,soil:vec3f,ctr:vec3f,eye:vec3f,wheat:f32)->vec4f {
  let h=clamp(b.y,0.,1.); let swath=.5+.5*sin(ctr.x*.27+sin(ctr.z*.18));
  let tip=mix(vec3f(.126,.205,.047),vec3f(.25,.23,.072),swath*.7+b.w*.3);
  var c=mix(vec3f(.033,.053,.018),tip,smoothstep(.02,.92,h));
  if(wheat>.5){c=mix(vec3f(.054,.041,.016),vec3f(.31,.205,.063),smoothstep(.03,.88,h));
    c=mix(c,vec3f(.49,.325,.10)*(.78+.22*swath),step(.5,b.z));}
  c*= (.73+.37*b.w)*(.55+.78*tex.r);
  let melt=smoothstep(36.,100.,length(eye-ctr))*.79;
  return vec4f(mix(c,abs(soil)*(.72+.3*h),melt),tex.a);
}`);

const turfPose=wgslFn(`fn turfPose(m:mat4x4f,p:vec3f,t:f32)->vec3f {
  let root=m[3].xz; let g=.5+.5*sin(dot(root,vec2f(.76,.65))*.045-t*.6+sin(dot(root,vec2f(.65,.76))*.07+t*.13)*1.7);
  let ripple=sin(dot(root,vec2f(.76,.65))*.9-t*2.6); let k=p.y*p.y;
  return (m*vec4f(p,1)).xyz+vec3f(.83,-.075,.55)*length(m[1].xyz)*k*(.06+.24*g+.045*ripple);
}`);

const crownColor=wgslFn(`fn crownColor(tex:vec4f,data:vec4f,bark:vec3f,at:vec3f)->vec4f {
  let shift=.5+.5*sin(at.x*.075+at.z*.083);
  let leaf=mix(vec3f(.028,.065,.023),mix(vec3f(.135,.205,.049),vec3f(.21,.212,.064),shift),tex.g)*(.30+1.47*tex.r);
  let twigs=mix(leaf,vec3f(.077,.057,.037)*(.28+1.32*tex.r),step(.5,tex.b));
  return vec4f(mix(twigs,bark*(.43+.99*tex.r),data.w)*mix(.51,1.,data.x),tex.a);
}`);
const treeView=wgslFn(`fn treeView(m:mat4x4f,w:mat4x4f,eye:vec3f)->vec3f {
  let dir=normalize(eye.xz-(w*m[3]).xz+vec2f(.00001,0)); let r=normalize(m[2].zx);
  let local=vec2f(dir.x*r.x-dir.y*r.y,dir.x*r.y+dir.y*r.x);
  let frame=floor(atan2(local.x,local.y)*1.2732395+.5);
  return vec3f(local,frame-8.*floor(frame/8.));
}`);

const rockColor=wgslFn(`fn rockColor(p:vec3f,n:vec3f,a:vec4f,b:vec4f,g:vec4f)->vec3f {
  let exposed=smoothstep(.27,.77,a.r*.55+b.g*.45);
  let streak=.5+.5*sin(p.y*4.3+b.r*4.+a.b*2.);
  var rock=mix(vec3f(.15,.148,.135),vec3f(.36,.337,.292),exposed)*(.84+.24*streak)*(.77+.44*g.g);
  let foot=(1.-smoothstep(0.,1.45,p.y))*.63+max(-n.z,0.)*.21;
  let moss=smoothstep(.40,.74,foot*.75+a.g*.38+b.a*.20);
  let lichen=smoothstep(.57,.76,b.b*.48+a.r*.34+g.r*.18+max(n.y,0.)*.10);
  rock=mix(rock,vec3f(.24,.255,.16)*(.72+.52*g.r),lichen*.54);
  return mix(rock,vec3f(.062,.084,.034)*(.74+.48*g.b),moss*.72);
}`);

const clock=box=>uniform(box.value).onRenderUpdate(()=>box.value);
const matrixStage={uniforms:[{name:'instanceMatrix',type:'mat4'}],textures:[]};
const instanceTransform=()=>authoredBindings(matrixStage,{}).arg_instanceMatrix;
const foliageDepth=wgslFn(`fn steppeDepth(p:vec3f,root:f32,flat:f32,eye:vec3f,view:mat4x4f,proj:mat4x4f)->f32 {
  var at=p;
  if(flat>.5 && eye.y>p.y+.02){let y=root+.004+clamp(p.y-root,0.,1.)*.03;at=eye+(p-eye)*((eye.y-y)/(eye.y-p.y));}
  let clip=proj*view*vec4f(at,1);return clamp(clip.z/clip.w,0.,1.);
}`);

// The default material multiplies instanceColor into its albedo. Here the signed pigment encodes
// both the soil at the blade root and whether attack warnings should draw above it.
class CropMaterial extends MeshLambertNodeMaterial {
  setupDiffuseColor(){diffuseColor.assign(this.colorNode);diffuseColor.a.lessThan(.4).discard();}
}

export function steppeMaterial(source) {
  const s=source.userData.steppe, p=positionGeometry;
  const mat=s.kind==='crop' ? new CropMaterial() : ['turf','crown','treeline'].includes(s.kind)
    ? new MeshLambertNodeMaterial() : new MeshStandardNodeMaterial();
  mat.name='Ashwind '+s.kind; mat.side=source.side; mat.roughness=source.roughness??1; mat.alphaTest=source.alphaTest;
  const onFloor=(height,flat)=>foliageDepth({p:positionWorld,root:height,flat,eye:cameraPosition,view:cameraViewMatrix,proj:cameraProjectionMatrix});
  if(s.kind==='earth') {
    const at=positionWorld.xz, mask=attribute('fieldCover','vec4');
    const grain=texture(s.noise,at.mul(1.4)), ready=clock(s.road.ready);
    const detail=texture(s.road.texture,at.mul(.23)).rgb.dot(vec3(.2126,.7152,.0722)).mul(1.8).clamp().sub(.45).mul(ready);
    mat.colorNode=fieldSoil({p:positionWorld,slope:normalGeometry.y,mask,field:attribute('color','vec3'),eye:cameraPosition,
      n2:texture(s.noise,at.mul(.5)),n8:texture(s.noise,at.mul(.125)),broad:texture(s.noise,at.mul(.03125)),grain,
      face:texture(s.noise,vec3(at.x.add(at.y.mul(.4)).mul(.113),positionWorld.y.mul(.28),0).xy),chalk:detail});
    const bump=texture(s.relief,at.mul(.19)).rg.sub(.5).mul(.34);
    mat.normalNode=transformNormalToView(normalGeometry.add(vec3(bump.x,0,bump.y)).normalize());
  } else if(s.kind==='crop'||s.kind==='turf') {
    const matrix=instanceTransform(),root=varying(matrix.element(3).xyz);
    if(s.kind==='crop') {
      const blade=attribute('aBlade','vec4');
      // The standard vertex prelude already bound instanceColor to this varying.
      const soil=varyingProperty('vec3','vInstanceColor');
      const time=clock(s.time),wave=cropWind({r:matrix.element(3).xz,t:time}).toVar('earWind');
      mat.positionNode=poseCrop({matrix,p,tan:attribute('aTan','vec3'),blade,eye:cameraPosition,clock:time,range:uniform(s.range),wave});
      mat.colorNode=shadeCrop({b:blade,tex:texture(source.map,uv()),soil,ctr:root,eye:cameraPosition,wheat:float(+s.wheat)});
      mat.depthNode=onFloor(root.y,soil.r.greaterThanEqual(0).select(1,0));
      // Tilt the diffuse normal with the same gust that bends the head. Real scene shadows still occlude it.
      const lean=blade.y.clamp().mul(wave).mul(.34).add(.23);
      mat.normalNode=transformNormalToView(varying(vec3(lean.mul(.86),.93,lean.mul(.51)).normalize()));
    } else {
      mat.positionNode=turfPose({m:matrix,p,t:clock(s.time)});
      mat.colorNode=uniform(source.color).mul(p.y.mix(vec3(.47,.63,.60),vec3(1.35,1.22,.96)));
      mat.normalNode=transformNormalToView(vec3(.22,.96,.17).normalize());
      mat.depthNode=onFloor(root.y,float(1));
    }
  } else if(s.kind==='crown') {
    const data=attribute('aData','vec4'),t=clock(s.time);
    mat.positionNode=Fn(()=>{const wind=positionLocal.z.mul(.19).add(positionLocal.x.mul(.12)).sub(t.mul(1.32)).sin();
      return positionLocal.add(vec3(.078,0,.044).mul(wind).mul(data.y));})();
    mat.colorNode=crownColor({tex:texture(source.map,uv()),data,bark:attribute('aColor','vec3'),at:positionWorld});
  } else if(s.kind==='treeline') {
    const m=instanceTransform(),view=treeView({m,w:modelWorldMatrix,eye:cameraPosition});
    mat.positionNode=m.mul(vec4(view.y.mul(p.x),p.y,view.x.negate().mul(p.x),1)).xyz;
    const coord=varying(vec3(view.z.add(uv().x.clamp(.006,.994)).div(8),uv().y.oneMinus().clamp(.004,.996).add(s.row).div(4),0)).xy;
    mat.colorNode=crownColor({tex:texture(source.map,coord),data:vec4(1,0,0,0),bark:vec3(.09,.07,.05),at:positionWorld});
    const tn=texture(s.normals,coord).rgb.mul(2).sub(1), r=varying(m.element(2).zx.normalize());
    mat.normalNode=transformNormalToView(vec3(tn.x.mul(r.x).add(tn.z.mul(r.y)),tn.y,tn.z.mul(r.x).sub(tn.x.mul(r.y))).normalize());
  } else if(s.kind==='stone') {
    // Project into the stone's face plane. Long seams run through its sides and weather on the top.
    const n=normalGeometry, proj=n.x.abs().greaterThan(n.z.abs()).select(p.zy,p.xy);
    const plane=n.y.abs().greaterThan(.72).select(p.xz,proj);
    mat.colorNode=rockColor({p,n,a:texture(s.noise,plane.mul(.13)),b:texture(s.noise,plane.mul(.61).add(.31)),g:texture(s.noise,plane.mul(3.2).add(.67))});
    mat.vertexColors=source.vertexColors;
    // The geology has no UVs. Use projected high-frequency relief, oriented onto the local face.
    const rib=texture(s.relief,plane.mul(1.37)).rg.sub(.5).mul(.34);
    const tangent=n.y.abs().greaterThan(.72).select(vec3(1,0,0),vec3(0,1,0).cross(n).normalize());
    mat.normalNode=transformNormalToView(n.add(tangent.mul(rib.x)).add(n.cross(tangent).mul(rib.y)).normalize());
  } else if(s.kind==='wagon') {
    const surf=attribute('campSurface','vec4'), u=uv(), layer=surf.x;
    const cell=vec3(layer.mod(4),layer.div(4).floor(),0).xy;
    const texel=texture(source.map,cell.add(u.fract().clamp(.003,.997)).mul(.25)).grad(u.dFdx().mul(.25),u.dFdy().mul(.25));
    mat.colorNode=texel.rgb; mat.vertexColors=true;mat.roughnessNode=surf.y.div(255).max(.14);mat.metalnessNode=surf.z.div(255);
    mat.emissiveNode=texel.rgb.mul(attribute('color','vec3')).mul(surf.w.div(16));
  }
  return mat;
}
