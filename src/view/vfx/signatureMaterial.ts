import { GLSL_NOISE } from '../util';
import { RISK_GLSL } from './hazardMask';
import { RIBBON_GLSL } from './vendor/castingSurfaces';

// fxSkin = (distance along surface, side across surface, surface kind, seed).
export const signatureVertex = /* glsl */ `
attribute vec3 strokeCenter;
attribute vec4 fxSkin;
attribute float ink;
uniform vec3 uWidth;
uniform vec4 uViewport;
uniform float uSilhouette, uClock, uMotes, uPhase;
varying vec4 vSkin;
varying vec3 vLocal, vWorld;
varying float vInk, vFacing;
void main() {
  vSkin=fxSkin; vInk=ink; vFacing=1.; vLocal=position;
  vec3 local=position;
  if(fxSkin.z>1.5 && fxSkin.z<2.5) local.y+=.13*sin(fxSkin.x*4.-uPhase*3.14)*sin(fxSkin.x*3.14159);
  if(fxSkin.z>5.5) local.y+=.07*sin(uClock*2.2+fxSkin.w*19.+fxSkin.x*4.)*fxSkin.x;
  if(fxSkin.z<.5) local=strokeCenter+(position-strokeCenter)*uWidth*.62;
  vec4 world=modelMatrix*vec4(local,1.);
  if(fxSkin.z>4.5 && fxSkin.z<5.5) {
    float life=fract(uClock*.54+fxSkin.w);
    world.y+=.57*life;
    world.xz+=.07*vec2(sin(6.283*life+fxSkin.w),cos(6.283*life+fxSkin.w));
  }
  vWorld=world.xyz;
  vec4 mv=viewMatrix*world;
  if(fxSkin.z>4.5 && fxSkin.z<5.5) {
    float size=(.082+.071*fxSkin.w)*step(fxSkin.w,uMotes);
    mv.xy+=vec2(fxSkin.x*2.-1.,fxSkin.y)*size*vec2(1.,1.45);
  }
  vec4 pos=projectionMatrix*mv;
  if(fxSkin.z<.5) {
    vec4 center=projectionMatrix*modelViewMatrix*vec4(strokeCenter,1.);
    vec2 offset=(pos.xy/max(.001,pos.w)-center.xy/max(.001,center.w))*uViewport.zw*.5;
    float px=length(offset);
    if(uSilhouette>.5 && px>.01 && px<1.) pos.xy+=(1.-px)*normalize(offset)*2.*pos.w/uViewport.zw;
    vFacing=abs(dot(normalize(normalMatrix*normalize(position-strokeCenter)),normalize(-mv.xyz)));
  }
  gl_Position=pos;
}`;

export const signatureFragment = /* glsl */ `
uniform vec3 uBody, uTint, uTrim;
uniform float uAlpha, uFire, uEdge, uSilhouette, uClock, uGroundMask;
varying vec4 vSkin;
varying vec3 vLocal, vWorld;
varying float vInk, vFacing;
${GLSL_NOISE}
${RIBBON_GLSL}
${RISK_GLSL}
void main() {
  float u=vSkin.x,v=vSkin.y,kind=vSkin.z,seed=vSkin.w;
  vec3 c=uTint; float a=1.;
  float light=.5;
  if(kind>.5 && kind<4.5) {
    vec3 n=cross(dFdx(vWorld),dFdy(vWorld));
    light=abs(dot(n*inversesqrt(max(dot(n,n),1.e-12)),vec3(.37,.84,.39)));
  }
  if(kind<.5) {
    c=mix(mix(uBody,uTint,.50),uTrim,vInk);
    a=mix(.30,.79,vInk);
    c*=mix(1.,.56,uEdge*(1.-smoothstep(.1,.35,vFacing)));
  } else if(kind<1.5 || (kind>2.5 && kind<3.5)) {
    vec3 ribbon=ribbonProfile(u,v,seed,uClock);
    float thread=smoothstep(.44,.75,vnoise(vec2(u*11.-uClock*.7,v*4.+seed*8.)));
    float head=smoothstep(.21,.80,u)*(1.-abs(v));
    c=mix(uBody*.32,uTint,.32+.53*ribbon.x+.15*thread);
    c=mix(c,uTrim,.54*ribbon.y+.18*head);
    a=ribbon.z*(.64+.26*thread+.10*light);
    if(kind>2.5) {c=mix(uBody*.25,uTint,smoothstep(-.65,.77,v));a*=.67+.33*thread;}
  } else if(kind<2.5) {
    float silk=vnoise(vec2(u*5.8-uClock*.33,v*2.7+seed*6.));
    float warp=(vnoise(vec2(u*2.7,v*2.4+seed))-.5)*.22;
    float vein=petalVeins(u,v+warp), edge=pow(abs(v),2.5);
    float deep=smoothstep(.18,.76,silk)*(.35+.65*light);
    float glint=pow(max(0.,1.-abs(v+.28*sin(u*4.+seed))),4.);
    c=mix(uTint*vec3(.12,.31,.28),uTint,clamp(deep*.65+vein*.37+glint*.29,0.,1.));
    vec3 pearl=vec3(dot(uTint,vec3(.2126,.7152,.0722)));
    c=mix(c,pearl,clamp(.53*vein+.22*glint,0.,.72));
    a=(.20+.39*deep+.18*glint+.29*vein)*(1.-.59*edge);
  } else if(kind<4.5) {
    float face=.16+.76*light, rim=pow(abs(v),3.);
    c=mix(uBody*.22,uTint,face); c=mix(c,uTrim,.46*rim);
    a=.23+.45*face+.20*rim;
  } else if(kind<5.5) {
    vec2 q=vec2(2.*u-1.,v);
    float r=dot(q,q);
    a=(1.-smoothstep(.03,1.,r))*sin(3.14159*fract(uClock*.54+seed));
    vec3 pearl=vec3(dot(uTint,vec3(.2126,.7152,.0722)));
    c=mix(uTint,pearl,.77*exp(-r*9.));
  } else {
    float plume=vnoise(vec2(u*4.2-uClock*.78, v*2.8+seed*11.));
    float ember=smoothstep(.25,.85,plume+.22*(1.-abs(v)));
    float flame=(1.-smoothstep(.02,.92,abs(v+.17*sin(u*9.-uClock*1.7))))*ember;
    float ray=smoothstep(.42,.91,flame)*(1.-.54*u);
    vec3 pearl=vec3(dot(uTint,vec3(.2126,.7152,.0722)));
    c=mix(uTint*.16,uTint,flame);c=mix(c,pearl,ray*.70);
    a=smoothstep(0.,.09,u)*(1.-smoothstep(.6,1.,u))*(.18+.78*flame);

  }
  if(uFire>.5 && kind>.5 && kind<4.5 && uSilhouette<.5) {
    float heat=smoothstep(.46,.95,max(light*.78,1.-abs(v)));
    float l=dot(uTint,vec3(.2126,.7152,.0722));
    c=mix(uTint*.14,mix(uTint,vec3(l),heat*.7),.36+.64*heat);
  }
  if(uSilhouette>.5 && kind>.5) {
    // Distance and reduced flashes already cap the ink. Keep a legible material body
    // without the full-detail veil's extra translucency, especially on sunlit earth.
    c=uTint*(.49+.51*light);
    if(kind>1.5 && kind<2.5) {
      float rib=petalVeins(u,v);
      c=uTint*(.42+.33*light+.25*clamp(rib,0.,1.));
      a=max(a,.71+.23*clamp(rib,0.,1.)-.22*pow(abs(v),3.));
    } else if(kind>5.5) {
      float warm=pow(max(0.,1.-abs(v)),.65);
      c=uTint*(.20+.80*warm);
      a=max(a,(.41+.46*warm)*smoothstep(0.,.08,u)*(1.-smoothstep(.70,1.,u)));
    } else if(kind<4.5) {
      a=max(a,(.45+.30*light)*(1.-.32*pow(abs(v),3.)));
    }
  }
  if(uGroundMask>.5) {
    float risk=riskAt(vWorld.xz,1.);
    // At C0 keep only the outer body of the signature. The precise conformed zone rim also survives.
    float border=smoothstep(.84,.95,length(vLocal.xz));
    a*=risk<.5 ? border*.60 : (risk<1.5 ? mix(.5,1.,border) : 1.);
  }
  gl_FragColor=vec4(c,clamp(a,0.,1.)*uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
