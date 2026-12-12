// The two rows of the atlas are grass/gravel and silt/chalk. Take derivatives before wrapping
// the coordinates so mip selection stays continuous across both repeat and terrain tile edges.
export const wardAtlasGLSL = /* glsl */ `
uniform sampler2D wardSurface, wardRelief;
uniform float wardReady;
vec2 wardUv(vec2 cell, vec2 p) {
  return (cell + .03125 + fract(p) * .9375) * .5;
}
vec4 wardPaint(vec2 cell, vec2 p) {
  return textureGrad(wardSurface, wardUv(cell,p), dFdx(p)*.46875, dFdy(p)*.46875);
}
vec3 wardDetail(vec2 cell, vec2 p) {
  vec3 t=textureGrad(wardRelief, wardUv(cell,p), dFdx(p)*.46875, dFdy(p)*.46875).rgb;
  return vec3((t.rg*255.-128.)/120., .4+.6*t.b);
}`;

export const wardStoneGLSL = wardAtlasGLSL + /* glsl */ `
varying vec3 vWPos, vWNrm;
vec3 stoneAxes(){
  vec3 a=pow(abs(vWNrm),vec3(4.));
  return a/max(.0001,a.x+a.y+a.z);
}
vec4 stonePaint(){
  if(wardReady<.5)return vec4(1.);
  vec3 p=vWPos*.46, a=stoneAxes();
  vec2 cell=vec2(1.,0.);
  vec4 t=wardPaint(cell,p.zy)*a.x+wardPaint(cell,p.xz)*a.y+wardPaint(cell,p.xy)*a.z;
  return vec4(clamp(.46+2.85*t.rgb,vec3(.52),vec3(1.58)),t.a);
}
vec4 stoneDetail(){
  if(wardReady<.5)return vec4(0.,0.,0.,1.);
  vec3 p=vWPos*.46, a=stoneAxes();
  vec2 cell=vec2(1.,0.);
  vec3 x=wardDetail(cell,p.zy), y=wardDetail(cell,p.xz), z=wardDetail(cell,p.xy);
  vec3 grain=vec3(0.,x.yx)*a.x+vec3(y.x,0.,y.y)*a.y+vec3(z.xy,0.)*a.z;
  return vec4(grain*.74,dot(vec3(x.b,y.b,z.b),a));
}`;

export const steppeSurfaceGLSL = wardAtlasGLSL + /* glsl */ `
uniform sampler2D soilNoise, soilRelief, roadPigment;
uniform float roadReady;
varying vec3 soilP, soilN, fieldTint;
varying vec4 cover, habitat;
const vec2 sod=vec2(0.,1.), gravel=vec2(1.), silt=vec2(0.), chalk=vec2(1.,0.);

// x: tread, y: pressed wheel tracks, z: moisture, w: exposed bank.
vec4 soilWeights(vec4 patchNoise, vec4 grains) {
  float shoulder=cover.x+(patchNoise.g-.5)*.92+(grains.r-.5)*.45;
  float tread=1.-smoothstep(.91,2.54,shoulder);
  float wheel=1.-smoothstep(.075,.27,abs(cover.x-.72+(grains.g-.5)*.12));
  wheel*=tread*(.51+.49*patchNoise.r)*(1.-habitat.y*.74);
  float wet=smoothstep(.09,.94,habitat.x*(.55+.79*patchNoise.r+.27*grains.b+.22*wheel));
  float bluff=1.-smoothstep(.49,.88,normalize(soilN).y+(grains.g-.5)*.08);
  return vec4(tread,wheel,wet,bluff);
}
vec2 soilUv(){ return soilP.xz+(habitat.zw-.5)*1.15; }
float faceX(){
  vec2 a=pow(abs(soilN.xz),vec2(4.));
  return a.x/max(.0001,a.x+a.y);
}
vec4 ashwindPaint(){
  vec2 p=soilP.xz, at=soilUv();
  vec4 patchNoise=texture2D(soilNoise,p/8.), grains=texture2D(soilNoise,p*.68), broad=texture2D(soilNoise,p/32.);
  vec4 f=soilWeights(patchNoise,grains);
  float camp=1.-smoothstep(-1.3,2.6,cover.y+(patchNoise.r-.5)*1.2);
  float upland=smoothstep(3.,8.,soilP.y);
  float crop=cover.z*(1.-habitat.y);
  float drill=p.x-.25*p.y+.22*(patchNoise.g-.5)+.55*(broad.r-.5);
  float straw=smoothstep(-.55,.7,cos(drill*6.283)+1.5*(grains.a-.5))*(1.-smoothstep(.16,.46,fwidth(drill)));
  vec3 field=fieldTint*(.76+.44*broad.g)*(.84+.29*patchNoise.r)*mix(.84,1.14,straw*crop);
  field*=1.-.26*smoothstep(.95,.99,abs(cos(drill*.19635)))*crop;
  vec4 grass=vec4(mix(vec3(.045,.066,.019),vec3(.154,.142,.052),broad.g),.91);
  vec4 path=vec4(mix(vec3(.096,.072,.046),vec3(.22,.17,.105),patchNoise.g),.84);
  vec4 mud=vec4(.065,.054,.038,.51), rock=vec4(.22,.203,.155,.82);
  if(wardReady>.5){
    grass=wardPaint(sod,at/1.55);
    path=wardPaint(gravel,at/2.38);
    path.rgb*=vec3(1.55,1.66,1.82);
    mud=wardPaint(silt,at/1.72);
    rock=mix(wardPaint(chalk,soilP.xy/2.74),wardPaint(chalk,soilP.zy/2.74),faceX());
  }
  grass.rgb*=mix(vec3(.69,.87,.54),vec3(1.17,1.06,.78),clamp(.75*broad.g+.27*upland,0.,1.));
  vec4 earth=mix(grass,vec4(field,.94),(.22+.78*crop)*(1.-max(habitat.y,camp)));
  // Distant crop rows replace geometry. Up close, dark soil is visible between the stems.
  float root=(1.-smoothstep(34.,96.,distance(cameraPosition,soilP)))*smoothstep(.35,.87,crop);
  earth=mix(earth,vec4(path.rgb*vec3(.42,.44,.37),.96),.92*root);
  float lane=smoothstep(12.,18.,p.y)*(1.-smoothstep(64.,70.,p.y))*(1.-smoothstep(2.,5.,abs(p.x-44.)));
  float imprint=dot(texture2D(roadPigment,p*.23).rgb,vec3(.2126,.7152,.0722));
  path.rgb*=1.+roadReady*lane*(clamp(imprint*1.8,0.,1.)-.45)*.30;
  path.rgb*=mix(vec3(1.),vec3(1.23,1.32,1.45),max(habitat.y,upland));
  path.rgb*=1.-.39*f.y;
  path.a=max(.53,path.a-.16*f.y);
  earth=mix(earth,path,f.x);
  mud.rgb*=mix(vec3(.88,.86,.80),vec3(.55,.54,.52),f.z);
  mud.a=clamp(mud.a-.14*f.y,.31,.76);
  earth=mix(earth,mud,f.z);
  rock.rgb*=vec3(1.29,1.21,1.05)*(.81+.37*broad.r);
  earth=mix(earth,rock,f.w);
  float ash=1.-smoothstep(.67,1.65,length(p-vec2(44.,24.))+(grains.r-.5)*.5);
  earth=mix(earth,vec4(vec3(.038,.033,.028)*(.6+grains.b),.94),ash);
  earth.rgb*=(.76+.31*patchNoise.g+.16*grains.b)*mix(vec3(1.),vec3(.54,.61,.69),cover.w);
  return earth;
}
vec4 ashwindDetail(){
  vec2 p=soilP.xz, at=soilUv();
  vec2 tilt=texture2D(soilRelief,p/6.).rg-.5;
  vec4 detail=vec4(tilt.x*.24,0.,tilt.y*.24,1.);
  if(wardReady>.5){
    vec4 f=soilWeights(texture2D(soilNoise,p/8.),texture2D(soilNoise,p*.68));
    vec3 t=mix(wardDetail(sod,at/1.55),wardDetail(gravel,at/2.38),f.x);
    t=mix(t,wardDetail(silt,at/1.72),f.z);
    vec3 x=wardDetail(chalk,soilP.zy/2.74), z=wardDetail(chalk,soilP.xy/2.74);
    vec4 face=mix(vec4(z.xy,0.,z.b),vec4(0.,x.yx,x.b),faceX());
    detail=mix(vec4(t.x,0.,t.y,t.b),face,f.w);
    detail.xyz*=.78-.23*f.y;
  }
  detail.a*=1.-.52*cover.w;
  return detail;
}`;
