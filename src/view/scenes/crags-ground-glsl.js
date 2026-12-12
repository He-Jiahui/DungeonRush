// Used in WebGL and translated at build time for WebGPU by scripts/scene-bake/crags-ground.mjs.
// Each layer has a 1/32 wrap gutter. Gradients are taken before fract(), including at repeat seams.
export const cragsSurfaceGLSL = /* glsl */ `
uniform sampler2D siteAtlas,siteRelief,siteCliff,siteLight;
uniform vec2 siteExtent;
varying vec3 siteP,siteN; varying vec4 siteMask;
const vec2 cellScale=vec2(.9375/3.,.9375/2.);
vec2 siteCell(float layer,vec2 p){
  return (vec2(mod(layer,3.),1.-floor(layer/3.))+.03125+fract(p)*.9375)/vec2(3.,2.);
}
vec4 pigment(float layer,vec2 p){
  return textureGrad(siteAtlas,siteCell(layer,p),dFdx(p)*cellScale,dFdy(p)*cellScale);
}
vec3 relief(float layer,vec2 p){
  return textureGrad(siteRelief,siteCell(layer,p),dFdx(p)*cellScale,dFdy(p)*cellScale).rgb;
}
vec4 factors(vec3 n){
  float damp=smoothstep(.04,.94,siteMask.w+(siteMask.z-.5)*.65*siteMask.w*(1.-siteMask.w));
  float cliff=1.-smoothstep(.48,.87,n.y);
  float moss=damp*(1.-siteMask.y)*smoothstep(.10,.76,n.y)*(.25+.56*siteMask.z);
  return vec4(cliff,damp,moss,clamp(siteMask.x+(siteMask.z-.5)*.95*siteMask.x*(1.-siteMask.x),0.,1.));
}
vec2 fieldUv(){
  // The metre grid interpolates a continuous offset through each patch, breaking up repetition
  // without a texture page boundary or a jump at the edge of a terrain tile.
  return siteP.xz+vec2(.75,-.49)*(siteMask.z-.5);
}
vec2 cliffAxes(vec3 n){vec2 w=pow(abs(n.xz),vec2(4.));return w/max(w.x+w.y,.0001);}
vec4 cragPaint(){
  vec3 n=normalize(siteN);vec2 at=fieldUv(),w=cliffAxes(n);vec4 f=factors(n);
  vec4 sod=pigment(0.,at/1.50),gravel=pigment(1.,at/2.20+vec2(.24,.08));
  sod.rgb*=mix(vec3(.73,.84,.70),vec3(1.06,1.13,.93),siteMask.z);
  vec4 land=mix(sod,gravel,f.w);
  vec4 rock=pigment(4.,siteP.zy/2.70)*w.x+pigment(4.,siteP.xy/2.70)*w.y;
  vec3 strata=texture2D(siteCliff,siteP.zy*.029).rgb*w.x+texture2D(siteCliff,siteP.xy*.029).rgb*w.y;
  rock.rgb*=mix(vec3(.57,.64,.68),vec3(1.38,1.30,1.15),clamp(strata*2.15,0.,1.));
  land=mix(land,rock,f.x);
  float mud=f.y*(1.-f.x)*(.46+.41*f.w);
  land=mix(land,pigment(2.,at/1.30),mud);
  land=mix(land,pigment(3.,at/.95+vec2(.17,-.24)),f.z);
  land=mix(land,pigment(5.,siteP.xz/1.95),siteMask.y*(1.-f.x));
  land.rgb*=mix(vec3(1.),vec3(.64,.72,.73),f.y);land.a=mix(land.a,max(.29,land.a*.69),f.y);
  vec2 original=vec2((18.-siteP.z)/.3-512.,(siteP.x-50.)/.3-70.);
  float core=1.-smoothstep(920.,1008.,max(abs(original.x),abs(original.y)));
  float ambient=texture2D(siteLight,original/2048.+.5).r;vec2 outside=max(-siteP.xz,siteP.xz-siteExtent);
  land.rgb*=mix(1.,.57+.43*ambient,core*smoothstep(0.,20.,max(outside.x,outside.y)));
  return land;
}
// Packed XY is tangent normal, B is cavity. Combine axes in world space so a slope cannot
// acquire the normal of a flat path or a discontinuity at the rock/soil boundary.
vec4 topRelief(float layer,vec2 uv,float strength){
  vec3 t=relief(layer,uv);return vec4((vec3(t.r,0.,t.g)-vec3(.5,0.,.5))*2.*strength,t.b);
}
vec4 cragDetail(){
  vec3 n=normalize(siteN);vec2 at=fieldUv(),w=cliffAxes(n);vec4 f=factors(n);
  vec4 detail=mix(topRelief(0.,at/1.50,.65),topRelief(1.,at/2.20+vec2(.24,.08),.82),f.w);
  vec3 rx=relief(4.,siteP.zy/2.70),rz=relief(4.,siteP.xy/2.70);
  vec3 tilt=vec3(0.,rx.g-.5,rx.r-.5)*w.x+vec3(rz.r-.5,rz.g-.5,0.)*w.y;
  detail=mix(detail,vec4(2.*tilt,rx.b*w.x+rz.b*w.y),f.x);
  detail=mix(detail,topRelief(2.,at/1.30,.85),f.y*(1.-f.x)*(.46+.41*f.w));
  detail=mix(detail,topRelief(3.,at/.95+vec2(.17,-.24),.65),f.z);
  detail=mix(detail,topRelief(5.,siteP.xz/1.95,.90),siteMask.y*(1.-f.x));
  detail.a=mix(.45,1.,detail.a);return detail;
}`;
