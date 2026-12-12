import {attribute,cameraPosition,modelWorldMatrix,normalWorldGeometry,positionGeometry,positionWorld,vec3,vec4,wgslFn} from 'three/tsl';

// Only the new interior samples move. Ease back to the source triangle
// well before the 24 m topology switch; leave the 25 mm cue clearance intact.
const height=wgslFn(`fn clod(p:vec3f, eye:vec3f, amplitude:f32)->f32 {
  let coarse=sin(dot(p.xz,vec2f(4.2,1.8)))*sin(dot(p.xz,vec2f(-2.4,5.6)));
  return (.004+.016*coarse)*amplitude*(1.-smoothstep(9.,19.,distance(eye,p)));
}`);
const layer=wgslFn(`fn sediment(p:vec3f,n:vec3f,eye:vec3f,moisture:f32,plants:f32,base:vec4f)->vec4f{
  let slope=1.-abs(n.y);let range=distance(eye,p);
  let weight=pow(abs(n),vec3f(5.));let tri=weight/max(.001,dot(weight,vec3f(1.)));
  var rock=0.;var veins=0.;
  for(var i=0;i<3;i++){
    if(tri[i]<.012){continue;}
    var q=select(p.xz,select(p.zy,p.xy,i==2),i!=1);
    q+=.095*sin(q.yx*2.31)+.27*sin(q*.73);
    let bed=sin(q.x*2.7+sin(q.y*1.9))*sin(q.y*2.05+p.y*1.7);
    let scale=4.75;let cell=floor(q*scale);let f=fract(q*scale)-.5;
    let seed=fract(sin(dot(cell,vec2f(13.517,61.127)))*1654.33);
    let dist=length(f+vec2f(seed-.5,fract(seed*19.)-.5)*.28);
    let pebble=1.-smoothstep(.19,.38,dist);
    let detail=1.-smoothstep(7.,21.,range);
    veins+=tri[i]*(bed*.55+detail*((pebble-.3)*.68+(seed-.5)*.37));
    rock+=tri[i]*(.5+.5*bed);
  }
  let stone=smoothstep(.1,.52,slope+rock*.18);
  let grass=smoothstep(.15,.93,plants+veins*.22)*(1.-stone);
  let wet=smoothstep(.12,.76,moisture+.2*veins)*(1.-stone);
  let soil=mix(vec3f(1.07,.92,.82),vec3f(.73,1.09,.76),grass);
  let dry=base.rgb*mix(soil,vec3f(.83,.91,1.04),stone);
  let tint=mix(dry,dry*vec3f(.39,.51,.62),wet);
  return vec4f(tint*clamp(1.+veins*.63,.48,1.52),mix(clamp(base.a+veins*.18,.48,1.),.16,wet));
}`);
export function earthFinish(mat,moisture,plants){
  const world=modelWorldMatrix.mul(vec4(positionGeometry,1)).xyz;
  const h=height({p:world,eye:cameraPosition,amplitude:attribute('earthRelief','float')});
  mat.positionNode=positionGeometry.add(vec3(0,h,0));
  const earth=layer({p:positionWorld,n:normalWorldGeometry,eye:cameraPosition,moisture,plants,
    base:vec4(mat.colorNode,mat.roughnessNode)}).toVar('earth');
  mat.colorNode=earth.rgb;mat.roughnessNode=earth.a;
}
