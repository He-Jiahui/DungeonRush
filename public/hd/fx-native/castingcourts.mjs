import{a as tt}from"./shared-kh7256fu.mjs";import{c as Qe,d as et}from"./shared-bxy3royx.mjs";import{a as rt}from"./shared-m4h6d2cm.mjs";import{a as Je}from"./shared-eqofd4ra.mjs";import{b as Xe}from"./shared-7vsprwoc.mjs";import{A as Y,C as Oe,Ga as je,Hb as Ke,J as be,N as Ve,Na as qe,P as He,Ua as Ue,d as Ee,e as X,eb as $e,jb as Se,ka as Ne,na as xe,rb as f,tb as Ze,xb as D,yb as S,zb as J}from"./shared-zutl2jpd.mjs";import{h as K,i as Ae,t as Me}from"./shared-cjayzlut.mjs";import{a as Ye}from"./shared-22gtlafh.mjs";import"./shared-tes7yp3q.mjs";import{Ca as Be,Dd as w,Gd as F,Id as E,Jd as O,Nd as C,Yd as V,cc as A,da as Pe,eg as Ie,fe as H,gg as $,hf as j,ig as We,ld as M,ma as W,mg as z,nd as p,ng as Z,pa as ge,r as I,ve as N,vf as q,xa as ye,xf as U}from"./shared-4hymw6e2.mjs";function ot(o,e){return Ee(()=>{let t=Ze(),r=t.sub(.5),n=be(r,r),i=S(0).toVar();X(e.uAberration.greaterThan(.001),()=>{let d=r.mul(n).mul(e.uAberration).mul(.02),h=o.sample(Y(t.add(d),D(0),D(1))).r,g=o.sample(t).g,L=o.sample(Y(t.sub(d),D(0),D(1))).b;i.assign(S(h,g,L))}).Else(()=>{i.assign(o.sample(t).rgb)}),i.assign(i.sub(.5).mul(e.uContrast).add(.5)),i.assign(i.mul(e.uGain).add(e.uLift));let s=be(i,S(.2126,.7152,.0722));i.assign(xe(S(s),i,e.uSaturation));let u=e.uTemperature.mul(.12);i.assign(S(i.r.add(u),i.g,i.b.sub(u)));let m=Ve(1).sub(e.uVignette.mul($e(.15,.72,n.mul(1.9))));return i.mulAssign(m),X(e.uFlashStrength.greaterThan(.001),()=>{i.assign(xe(i,e.uFlashColor,Y(e.uFlashStrength,0,1).mul(.75)))}),X(e.uGrain.greaterThan(5e-4),()=>{let d=Xe(t.mul(D(1920,1080)).add(He(e.uTime).mul(137))).sub(.5);i.addAssign(d.mul(e.uGrain))}),J(Ne(i,S(0)),1)})()}var l={mode:"casting",global:{timeScale:1,speed:1,lifetime:1,glow:1,shaderIntensity:1,noiseStrength:1,noiseFrequency:1,noiseSpeed:1,turbulence:1,randomness:1,particleCount:1,particleLifetime:1,particleSpeed:1,particleSize:1,emissionRate:1,lightIntensity:1,lightRadius:1,distortion:1,fresnel:1,opacity:1,animationSpeed:1,cameraShake:1,explosionIntensity:1},trail:{width:.55,length:1,opacity:.85,glow:1.4,colorInner:"#eafcff",colorOuter:"#4fb9ff",flowSpeed:1.6,noiseStrength:.55,noiseFrequency:2.6,dissolveSpeed:1.5,taper:.65,softness:.65,height:.07,sparkle:.6},input:{minPointDistance:.22,minPathLength:1.6,maxPoints:220,smoothing:.35,curveTension:.5,samplesPerUnit:3},character:{pose:"idle",blendTime:.9,breathing:1,breathRate:.2,legSpread:1,torsoLean:0,seatClearance:.004,handsOnKnees:!0,handHeight:.095},walk:{jumpSpeed:7,jumpHeight:1.75,jumpMin:.45,jumpMax:1.15,tuck:.62,poseBlend:.45,speed:5,accel:.45,brake:.6,dismountTime:.55,returnHome:!1,hover:.06,seatSink:.34,bob:.035,bobRate:2.3,lean:26,leanRate:2,leanDamping:.004,turnDamping:1e-4,radius:.46,squash:.11,spin:1.6,bands:7,twist:2.4,filamentSharp:.62,turbulence:.5,haze:.5,wobble:.08,fresnel:1.5,opacity:1,glow:1.35,colorInner:"#f2fdff",colorOuter:"#5cc8ee",dustRate:240,dustSize:.18,dustLifetime:.85,lightIntensity:6,lightRadius:7,lightColor:"#bfe8ff",landShake:.35},camera:{distance:11.5,minDistance:3.5,maxDistance:30,zoomSpeed:1,zoomDamping:.002,minPolar:.35,maxPolar:1.32,fov:46,targetHeight:1.35,damping:.06,autoFrame:.35},environment:{sunIntensity:3,sunColor:"#fff2dd",sunAzimuth:2.95,sunElevation:.6,ambientIntensity:.12,ambientColor:"#8ea8d8",hemiIntensity:.34,hemiSkyColor:"#bdd7ff",hemiGroundColor:"#3a4552",rimIntensity:.9,rimColor:"#9ec2ff",rimAzimuth:5.45,rimElevation:.35,envIntensity:.3,backgroundColor:"#14181d",fogColor:"#14181d",fogNear:10,fogFar:38,shadowBias:-8e-4,shadowRadius:2.2,floorColor:"#1a1f26",floorTint:"#242a33",floorRoughness:.88,floorSheen:.3,floorPool:.8,dustAmount:.85,contactShadow:.55},post:{enabled:!0,exposure:1.05,bloomStrength:.7,bloomRadius:.72,bloomThreshold:.72,vignette:.52,chromaticAberration:.4,contrast:1.12,saturation:1.08,temperature:.02,lift:-.008,gain:1,grain:.045,flashStrength:1},fire:{speed:11.5,lifetime:2.6,flightHeight:1,flightArc:.29,flameWidth:.22,headSize:1.89,flameHeight:1.84,wakeSpread:.19,bulge:.18,bulgeScale:.34,vortex:.16,ringFrequency:0,ringSpeed:4.7,flameCurl:.45,flameTurbulence:3.2,flameWarp:.2,tongueStretch:1.38,streamStretch:1.31,lick:3.1,wisps:.81,shred:1.57,detailOctaves:5,flameSpeed:4.06,buoyancy:3.09,detachment:.9,wakeRise:0,volumeDensity:2.09,soot:1.42,coreClarity:.54,volumeSteps:35,streamLength:10,flicker:.96,glow:3.06,opacity:.96,fresnel:1.1,noiseStrength:1.55,noiseFrequency:4.16,noiseSpeed:1.5,softness:.42,tempCore:1980,tempEdge:1590,emissionCurve:4.5,heatFocus:.57,heatFalloff:1.86,heatFollow:.23,tailHeat:.28,paletteBlend:0,scatter:1.61,scatterFalloff:3.4,colorCore:"#fff6d8",colorMid:"#ffb02e",colorEdge:"#ff3d10",colorSmoke:"#181616",emberCount:1.24,emberRate:210,emberSize:.075,emberSpeed:4.55,emberLifetime:2.75,smokeDensity:1.05,smokeSpeed:1.28,smokeSize:.76,smokeLifetime:4.75,sparkRate:200,sparkSpeed:7,heatDistortion:0,distortionRadius:1.6,lightIntensity:13,lightRadius:12,lightColor:"#ff7a26",explosionSize:3,explosionBrightness:2.2,explosionShake:1,explosionFlash:.55},water:{speed:7.5,lifetime:3,height:1,surge:.2,surgeLength:1.82,surgeSpeed:4.17,wakeSag:.35,radius:.1,headSize:1.9,crest:1.5,streamLength:12,waveAmplitude:.26,waveFrequency:1.8,chop:.6,flowSpeed:1.9,noiseFrequency:3.2,swirl:.9,detail:.35,streamStretch:3.4,crestSharpness:.1,volumeSteps:32,transparency:.68,depthDensity:.2,fresnel:2.65,envIntensity:1,skyReflection:3,specular:1.6,translucency:2.5,foam:2.5,foamSharpness:2.5,shred:.8,shredDepth:.02,refraction:.1,glow:.8,opacity:1,colorDeep:"#052a45",colorShallow:"#2ec4d6",colorFoam:"#eaf9ff",dropletRate:320,dropletSize:.075,dropletSpeed:3.1,dropletLifetime:1.5,sprayRate:190,spraySpeed:5.4,foamRate:75,foamSize:.16,foamLifetime:1.3,mistDensity:.2,mistSize:.9,mistLifetime:1.8,wakeRate:2,lightIntensity:14,lightRadius:10,lightColor:"#3aa8ff",splashSize:2.2,splashIntensity:.6,crownJets:18,rippleSize:6,rippleSpeed:1,foamSpread:5,foamLingering:3.4,explosionShake:.6,explosionFlash:.12},earth:{speed:6,lifetime:3.2,crustWidth:.5,crustDensity:1.12,plateSize:1.38,plateThickness:.49,paintTime:.03,crackDelay:.84,crackSharpness:.61,plateTilt:.97,plateLift:.44,plateSpread:.19,rockCount:1.15,rockSpacing:1.74,rockSize:.45,rockRandomness:.74,riseHeight:1.68,riseSpeed:4.95,sinkDelay:.48,tumble:1,colorRock:"#6b5744",colorRockDark:"#3a2e24",colorMoss:"#4f6b33",crackWidth:.78,crackDepth:.85,groundDisplacement:.31,dustAmount:.49,dustLifetime:1.3,dustSize:1.58,debrisRate:111,debrisVelocity:9,debrisSize:.03,debrisLifetime:1.6,pebbleRate:40,lightIntensity:8,lightRadius:7,lightColor:"#ffa855",glow:1.38,towerHeight:6.2,towerWidth:.73,towerRiseTime:1.21,towerHold:2.4,towerRocks:16,towerRockRadius:2,shakeIntensity:1.5,shakeDuration:1.38,explosionFlash:.15},wind:{speed:14,lifetime:2.4,ribbonCount:3,ribbonWidth:2.1,ribbonOpacity:.91,ribbonLength:24,spiralRadius:1.05,sheetTwist:1.5,rotationSpeed:5.5,vortexStrength:1.6,swirlSpeed:2.2,filamentCount:28,filamentSharpness:.56,turbulence:.8,haze:.22,noiseStrength:.71,noiseFrequency:.9,distortion:.08,fresnel:1.36,opacity:.6,glow:.95,colorInner:"#f4fcff",colorOuter:"#b6d8ea",leafCount:52,leafSize:.07,leafSpin:4.7,leafLifetime:2.5,dustAmount:2.14,dustSize:.06,dustRate:190,lightIntensity:6,lightRadius:8,lightColor:"#bfe8ff",tornadoHeight:8.3,tornadoRadius:2.2,tornadoDuration:1.6,tornadoNeck:.2,tornadoShells:3,tornadoRoughness:.17,tornadoLean:.55,burstIntensity:1.5,explosionShake:.42,explosionFlash:.2}};var yt=structuredClone(l);var nt=new Map;function _(o){let e=nt.get(o);return e||(e=new F(o),nt.set(o,e)),e}var Q=`
#ifndef NOISE_LIB_INCLUDED
#define NOISE_LIB_INCLUDED

vec3 mod289v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute289(vec4 x) { return mod289v4(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

vec2 hash21(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

vec3 hash31(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

/* ---- Ashima / Stefan Gustavson simplex noise ---- */
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289v3(i);
  vec4 p = permute289(permute289(permute289(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

/** snoise remapped to 0..1 */
float snoise01(vec3 p) { return snoise(p) * 0.5 + 0.5; }

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * snoise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

float fbm4(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * snoise(p);
    p = p * 2.03 + vec3(17.3, 5.1, 9.7);
    a *= 0.5;
  }
  return v;
}

/** Ridged multifractal \u2014 sharp filaments, ideal for flames and cracks. */
float ridged(vec3 p, int unusedOctaves) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * (1.0 - abs(snoise(p)));
    p *= 2.06;
    a *= 0.5;
  }
  return v;
}

/** Divergence-free curl noise \u2014 used to swirl particles and flames. */
vec3 curlNoise(vec3 p) {
  const float e = 0.12;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);

  float x0 = snoise(p - dx), x1 = snoise(p + dx);
  float y0 = snoise(p - dy), y1 = snoise(p + dy);
  float z0 = snoise(p - dz), z1 = snoise(p + dz);

  vec3 pb = p + vec3(31.416, 47.853, 12.793);
  float bx0 = snoise(pb - dx), bx1 = snoise(pb + dx);
  float by0 = snoise(pb - dy), by1 = snoise(pb + dy);
  float bz0 = snoise(pb - dz), bz1 = snoise(pb + dz);

  float inv = 1.0 / (2.0 * e);
  vec3 grad1 = vec3(x1 - x0, y1 - y0, z1 - z0) * inv;
  vec3 grad2 = vec3(bx1 - bx0, by1 - by0, bz1 - bz0) * inv;
  return normalize(cross(grad1, grad2) + 1e-5);
}

/** Cheap 2D voronoi. Returns x = distance to closest cell, y = cell id hash. */
vec2 voronoi2(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float minDist = 8.0;
  float id = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash21(dot(n + g, vec2(7.13, 113.17)));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < minDist) { minDist = d; id = hash11(dot(n + g, vec2(31.7, 57.1))); }
    }
  }
  return vec2(sqrt(minDist), id);
}

mat2 rot2(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

#endif
`;var ee=Object.freeze({WORLD:0,VFX:1,DISTORTION:2,CONTACT:3});var te=class{constructor(e){this.environment=e,this.material=new U({color:16777215,roughness:l.environment.floorRoughness,metalness:0,dithering:!0}),this.uniforms={uFloorColor:{value:_(l.environment.floorColor).clone()},uFloorTint:{value:_(l.environment.floorTint).clone()},uSheen:{value:l.environment.floorSheen},uPool:{value:l.environment.floorPool},uTime:{value:0}},e.registerShadowCasterWithPatch(this.material,t=>{t.uniforms.uFloorColor=this.uniforms.uFloorColor,t.uniforms.uFloorTint=this.uniforms.uFloorTint,t.uniforms.uSheen=this.uniforms.uSheen,t.uniforms.uPool=this.uniforms.uPool,t.uniforms.uTime=this.uniforms.uTime,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGroundWorld;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGroundWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
           varying vec3 vGroundWorld;
           uniform vec3 uFloorColor;
           uniform vec3 uFloorTint;
           uniform float uSheen;
           uniform float uPool;
           uniform float uTime;
           ${Q}`).replace("#include <map_fragment>",`#include <map_fragment>
           {
             vec3 wp = vGroundWorld;

             // Broad, deliberately smooth variation \u2014 dark stone with a warmer
             // wash drifting through it. Anything higher frequency than this
             // reads as gravel and fights the clean stage look.
             float macro = fbm3(wp * 0.018);
             float tintMask = smoothstep(-0.5, 0.6, macro);
             vec3 base = mix(uFloorColor, uFloorTint, tintMask * 0.5);

             // Faint patina. Both terms are multiplicative and low frequency on
             // purpose: an additive or fine-grained term is a small number in
             // absolute terms but a *large* fraction of a floor this dark, and
             // it immediately reads as gravel.
             base *= 1.0 + fbm3(wp * 0.09 + 11.0) * 0.05;
             base *= 1.0 + (snoise01(wp * 0.7) - 0.5) * 0.06;

             // Radial light pool: the stage centre stays readable and the floor
             // sinks toward the backdrop long before the plane's edge.
             float dist = length(wp.xz);
             float pool = mix(1.0, smoothstep(40.0, 5.0, dist), clamp(uPool, 0.0, 1.0));
             base *= mix(0.18, 1.0, pool);

             diffuseColor.rgb *= base;
           }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
           {
             // Break the sheen up: broad patches of smoother stone catch the key
             // light and the elemental glows, the rest stays matte.
             float polish = smoothstep(0.3, 0.85, fbm3(vGroundWorld * 0.06 + 3.0) * 0.5 + 0.5);
             roughnessFactor *= mix(1.0, 0.45, polish * clamp(uSheen, 0.0, 1.0));
           }`)}),this.mesh=new H(new j(400,400,1,1),this.material),this.mesh.rotation.x=-Math.PI/2,this.mesh.receiveShadow=!0,this.mesh.castShadow=!1,this.mesh.name="Ground",this.mesh.layers.set(ee.WORLD),this.mesh.matrixAutoUpdate=!1,this.mesh.updateMatrix(),this.group=this.mesh}update(e){let t=l.environment;this.uniforms.uTime.value=e,this.uniforms.uFloorColor.value.copy(_(t.floorColor)),this.uniforms.uFloorTint.value.copy(_(t.floorTint)),this.uniforms.uSheen.value=t.floorSheen,this.uniforms.uPool.value=t.floorPool,this.material.roughness=t.floorRoughness}dispose(){this.mesh.geometry.dispose(),this.material.dispose()}};function at(o,e){let t=o.onBeforeCompile;return o.onBeforeCompile=function(r,n){t&&t.call(this,r,n),e.call(this,r,n)},o}var it=new p,re=26,oe=class{constructor(e,t){this.renderer=e,this.camera=t,this.scene=new O,this._bgColor=_(l.environment.backgroundColor).clone(),this.scene.background=this._bgColor,this.scene.fog=new E(_(l.environment.fogColor).clone(),l.environment.fogNear,l.environment.fogFar),this.ambient=new Z(_(l.environment.ambientColor).clone(),l.environment.ambientIntensity),this.hemi=new $(_(l.environment.hemiSkyColor).clone(),_(l.environment.hemiGroundColor).clone(),l.environment.hemiIntensity),this.sun=new z(_(l.environment.sunColor).clone(),l.environment.sunIntensity),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(4096,4096),this.sun.shadow.bias=l.environment.shadowBias,this.sun.shadow.normalBias=.035,this.sun.shadow.radius=l.environment.shadowRadius;let r=this.sun.shadow.camera;r.left=-re,r.right=re,r.top=re,r.bottom=-re,r.near=.5,r.far=140,r.updateProjectionMatrix(),this.sunTarget=new w,this.rim=new z(_(l.environment.rimColor).clone(),l.environment.rimIntensity),this.rimTarget=new w,this.rim.target=this.rimTarget,this.scene.add(this.ambient,this.hemi,this.sun,this.sunTarget,this.rim,this.rimTarget),this.sun.target=this.sunTarget,this.focus=new p,this._envMap=null,this._pmrem=null,this._rimDir=new p}async loadEnvironment(e){this._pmrem=new K(this.renderer.gl),await this._pmrem.compileEquirectangularShader(),e.mapping=W;let t=this._pmrem.fromEquirectangular(e);this._envTarget=t,this._envMap=t.texture,this.scene.environment=this._envMap,this.scene.environmentIntensity=l.environment.envIntensity,this.equirect=e,this._pmrem.dispose(),this._pmrem=null}registerShadowCaster(e){return e}registerShadowCasterWithPatch(e,t){return at(e,t),e}setFocus(e,t){this.focus.set(e,0,t)}_computeLightDirection(e,t,r){let n=Math.cos(r);return e.set(-Math.cos(t)*n,-Math.sin(r),-Math.sin(t)*n),e.normalize()}update(){let e=l.environment;this._computeLightDirection(it,e.sunAzimuth,e.sunElevation),this.sunTarget.position.copy(this.focus),this.sun.position.copy(this.focus).addScaledVector(it,-70),this.sun.intensity=e.sunIntensity,this.sun.color.copy(_(e.sunColor)),this.sun.shadow.radius=e.shadowRadius,this.sun.shadow.bias=e.shadowBias,this._computeLightDirection(this._rimDir,e.rimAzimuth,e.rimElevation),this.rimTarget.position.copy(this.focus),this.rim.position.copy(this.focus).addScaledVector(this._rimDir,-40),this.rim.intensity=e.rimIntensity,this.rim.color.copy(_(e.rimColor)),this.ambient.intensity=e.ambientIntensity,this.ambient.color.copy(_(e.ambientColor)),this.hemi.intensity=e.hemiIntensity,this.hemi.color.copy(_(e.hemiSkyColor)),this.hemi.groundColor.copy(_(e.hemiGroundColor)),this.scene.environmentIntensity=e.envIntensity,this._bgColor.copy(_(e.backgroundColor));let t=this.scene.fog;t.color.copy(_(e.fogColor)),t.near=e.fogNear,t.far=e.fogFar}dispose(){this._envTarget?.dispose(),this.equirect?.dispose(),this.sun.shadow.dispose()}};var we=2600,ne=new p(46,14,46),ae=class{constructor(){let e=new V,t=new Float32Array(we*3),r=new Float32Array(we);for(let n=0;n<we;n++)t[n*3+0]=(Math.random()-.5)*ne.x,t[n*3+1]=Math.random()*ne.y,t[n*3+2]=(Math.random()-.5)*ne.z,r[n]=Math.random();e.setAttribute("position",new C(t,3)),e.setAttribute("aSeed",new C(r,1)),e.boundingSphere=null,this.material=new q({transparent:!0,depthWrite:!1,blending:I,fog:!1,uniforms:{uTime:{value:0},uAmount:{value:1},uSize:{value:20},uPixelRatio:{value:1},uVolume:{value:ne.clone()}},vertexShader:`
        uniform float uTime;
        uniform float uSize;
        uniform float uPixelRatio;
        uniform vec3 uVolume;
        attribute float aSeed;
        varying float vAlpha;
        varying float vSeed;
        ${Q}

        void main() {
          vSeed = aSeed;
          vec3 p = position;

          // Slow buoyant drift with a curl-noise wobble.
          float t = uTime * (0.05 + aSeed * 0.06);
          p.y += mod(uTime * (0.12 + aSeed * 0.25), uVolume.y);
          p.y = mod(p.y, uVolume.y);
          p += curlNoise(p * 0.06 + vec3(0.0, t, 0.0)) * 1.35;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float dist = -mv.z;

          // Twinkle + distance falloff.
          float twinkle = 0.55 + 0.45 * sin(uTime * (1.1 + aSeed * 2.6) + aSeed * 40.0);
          vAlpha = twinkle * smoothstep(90.0, 12.0, dist) * smoothstep(0.5, 4.0, dist);

          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uPixelRatio * (0.35 + aSeed * 0.9) / max(dist, 1.0);
        }
      `,fragmentShader:`
        uniform float uAmount;
        varying float vAlpha;
        varying float vSeed;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float mask = smoothstep(0.5, 0.02, d);
          vec3 tint = mix(vec3(1.0, 0.93, 0.78), vec3(0.78, 0.9, 1.0), vSeed);
          float a = mask * vAlpha * uAmount * 0.3;
          if (a < 0.002) discard;
          gl_FragColor = vec4(tint, a);
        }
      `}),this.points=new N(e,this.material),this.points.frustumCulled=!1,this.points.layers.set(ee.VFX),this.points.renderOrder=-1,this.points.name="DustMotes"}setPixelRatio(e){this.material.uniforms.uPixelRatio.value=e}update(e,t){this.material.uniforms.uTime.value=e,this.material.uniforms.uAmount.value=l.environment.dustAmount,t&&this.points.position.set(t.x,0,t.z)}dispose(){this.points.geometry.dispose(),this.material.dispose()}};var a={global:{timeScale:1,speed:1,lifetime:1,glow:1,shaderIntensity:1,noiseStrength:1,noiseFrequency:1,noiseSpeed:1,turbulence:1,randomness:1,particleCount:1,particleLifetime:1,particleSpeed:1,particleSize:1,emissionRate:1,lightIntensity:1,lightRadius:1,distortion:1,fresnel:1,opacity:1,animationSpeed:1,cameraShake:1,explosionIntensity:1},aim:{shaftWidth:.42,headLength:2.6,headWidth:1.35,round:.12,startOffset:.9,edge:.09,edgeGlow:2.6,softness:.06,fill:.3,fillFalloff:1.1,opacity:1,stripes:.55,stripeSharp:.62,stripeDepth:.55,scrollSpeed:2.4,pulse:.28,pulseSpeed:2.2,noise:.45,noiseScale:1.6,noiseSpeed:.35,crystals:.55,crystalScale:2.4,baseRing:.62,baseRingWidth:.06,tipGlyph:.9,tipGlyphSize:1.15,tipSpin:.45,rangeArc:.55,reveal:.055,colorCore:"#ecfbff",colorEdge:"#3fb4ff",colorInvalid:"#ff6a5c",height:.035},zone:{boundary:.34,boundaryGlow:1.8,boundaryBias:.35,liner:.05,softness:.05,fill:.22,fillFalloff:1.5,rings:2,ringWidth:.05,ringSpeed:.35,crawl:.75,crawlScale:1.3,crawlSpeed:.45,noise:.4,noiseScale:1.2,ticks:24,tickLength:.42,tickWidth:.2,tickSpin:.06,sweep:.55,sweepSpeed:.4,core:.85,coreSize:.4,crosshair:.5,crosshairLength:1.1,pulse:.22,pulseSpeed:2,reach:.7,reachWidth:.05,reachDashes:64,reachDashGap:.42,reachSpin:.03,reachLead:.9,reachSegments:192,opacity:1,reveal:.07,snap:1.18,height:.035,colorCore:"#eaf7ff",colorEdge:"#7c6bff",colorInvalid:"#ff6a5c"},character:{castBlendIn:.12,castBlendOut:.3,turnToAim:!0,turnRate:2e-4,castLean:.34,castRecoil:.16,castSettle:2.6},dummies:{enabled:!0,count:6,radius:13,minRadius:5,separation:2.4,height:1.78,bodyRadius:.42,watch:!0,turnRate:.02,corpseTime:4.5,dissolveTime:1.3,respawnDelay:2,hit:{enabled:!0,radius:1.5,zoneScale:1,impulse:6,lift:3.4,spin:1.4},look:{color:"#1b2029",roughness:.78,metalness:.15,rimColor:"#6fd2ff",rimPower:2.6,rimEmissive:1.5,edgeColor:"#8fe6ff",edgeEmissive:6,edgeWidth:.12,dissolveDetail:9},ragdoll:{gravity:-19,damping:.06,iterations:7,brace:.45,radius:.075,friction:.75,bounce:.06,sleep:.03}},slice:{enabled:!0,height:.6,tilt:16,separation:.09,split:1.8,upper:{impulse:.78,lift:.72,spin:.55},lower:{impulse:.22,lift:.1,spin:.2},collide:{enabled:!0,radius:.09,bounce:.2,friction:.45,maxPush:.05},interiorColor:"#2a1a14",interiorEmissive:.35,edgeColor:"#b9ff72",edgeEmissive:4,edgeWidth:.014},flux:{range:28,minRange:3.5,speed:24,burstTime:.8,fadeTime:1.1,cooldown:1.4,castAnim:"cast3",weave:.7,weaveWaves:.5,weaveWaves2:1.15,weaveRise:.7,launchHeight:1.35,flightHeight:1.9,riseDistance:4.5,trailSpan:11,coneLength:5.6,coneRadius:1.7,coneTip:.12,coneFlare:.7,coneRings:13,coneRibs:15,coneSpiralArms:2,coneSpiralTurns:1.4,coneSpiralSpin:.45,coneFlow:1.4,coneWire:1,coneSpiralWire:1.3,coneMesh:.5,coneSpiral:.62,coneFill:.4,coneFresnel:.85,coneFresnelPower:2.6,coneErode:.35,coneErodeScale:1.7,coneErodeSpeed:1.1,coneWobble:.15,coneWobbleScale:1.6,coneWobbleSpeed:1,coneHead:.03,coneNoseFade:.12,coneTailFade:.96,conePulse:1,conePulseFreq:2,conePulseSpeed:1.2,coneBurstFlare:.9,coneIntensity:1.5,coneOpacity:.85,coneSoftFade:.4,colorConeCore:"#ffbccd",colorCone:"#ff2d55",colorConeTail:"#4a0c22",ligaments:14,bloodRate:3.2,bloodLife:.7,bloodThrow:3.6,bloodBack:1.15,bloodForward:.9,bloodBurstThrow:1.6,bloodSpread:1,bloodCarry:.32,bloodRootSpread:5,bloodGravity:7.5,bloodNeck:.72,bloodCurl:1.9,bloodWidth:.2,bloodTaper:1.5,bloodBeads:.7,bloodBeadFreq:2.2,bloodNeckDepth:.65,bloodGloss:28,bloodSheen:.9,bloodRim:.55,bloodOpacity:1,bloodSoftFade:.25,colorBloodDeep:"#26010a",colorBlood:"#6e0512",colorBloodSheen:"#ffb9bf",colorBloodRim:"#c01526",dropRate:90,dropRadius:.14,dropSize:.12,dropLifetime:1.1,dropGravity:9.5,dropStretch:.5,dropOpacity:1,dropGlow:1,burstDrops:160,colorDropA:"#d8455a",colorDropB:"#8e0a19",colorDropC:"#5e0611",colorDropD:"#1e0206",ribbons:9,ribbonSpan:13,ribbonLead:0,ribbonRadius:.95,ribbonCoil:.7,ribbonSpin:.3,ribbonSwell:.55,ribbonChaos:1.7,ribbonChaosScale:1.05,ribbonChaosSpeed:.45,ribbonStraight:.16,ribbonStraightRadius:.22,ribbonStraightChaos:.12,ribbonStraightWidth:.6,ribbonWidth:.3,ribbonWidthTip:.16,ribbonTwist:.9,ribbonTwistTurns:2,ribbonTwistSpeed:.35,ribbonTwistFace:.15,ribbonSharp:2,ribbonCore:40,ribbonPulse:1.1,ribbonPulseFreq:2,ribbonPulseSpeed:1.2,ribbonFlicker:.35,ribbonFlickerScale:6,ribbonFlickerSpeed:2.4,ribbonTailFade:.82,ribbonIntensity:1.05,ribbonOpacity:.72,ribbonSoftFade:.35,colorRibbonCore:"#ffa9c0",colorRibbon:"#ff2447",colorRibbonAlt:"#ff3d6e",colorRibbonTail:"#54061e",glintRate:300,glintRadius:2.2,glintSize:.17,glintLifetime:1.5,glintSpeed:1.2,glintRise:.15,glintDrift:.5,glintSpin:1.2,glintTurbulence:.35,glintGlow:2.6,castGlints:40,burstGlints:220,colorGlintA:"#ffffff",colorGlintB:"#ffd0d8",colorGlintC:"#ff3a5c",colorGlintD:"#5e0c22",warpSize:3.6,warpLens:.75,warpLensPower:1.7,warpChurn:.5,warpScale:1.6,warpSpeed:1.3,warpWave:.65,warpWaveRate:1.5,warpWaveWidth:.15,warpRipples:9,warpBurst:1.5,warpBurstLife:.7,warpBurstSpeed:16,warpBurstSize:1.6,warpBurstWidth:.2,warpStrength:1,moteRate:260,moteRadius:1.6,moteSize:.16,moteLifetime:3,moteSpeed:.8,moteRise:.22,moteDrift:.7,moteTurbulence:.75,moteOpacity:.1,moteGlow:1,castMotes:25,burstMotes:140,colorMoteA:"#ff7f92",colorMoteB:"#e01e3c",colorMoteC:"#6d0c1f",colorMoteD:"#2a0510",impactShake:.3,shakeDuration:.45,rumble:.028,burnShake:.045,lightColor:"#ff3a54",lightIntensity:36,lightRadius:11,lightFlicker:.4,lightFlickerSpeed:7},voidslash:{range:30,minRange:4,speed:30,burstTime:.55,fadeTime:2.4,cooldown:1.2,castAnim:"cast1",drift:.2,driftWaves:.18,driftRise:.4,launchHeight:1.3,flightHeight:1.7,riseDistance:5,lanceRows:14,lanceAround:8,lanceLength:4.5,lanceLead:0,lanceRadius:.5,lanceFlare:1.35,lanceScale:.17,lanceTipScale:.35,lanceLong:2.4,lanceTilt:.12,lanceJitter:.35,lanceFrayStart:.55,lanceLift:.55,lanceFraySpread:.35,lanceFlutter:.12,lanceFlutterSpeed:3,lanceVein:1.2,lanceVeinWidth:.16,lanceVeinFlow:3,lanceVeinSpeed:2.2,lanceTipGlow:1.4,lanceTipPow:3.5,lanceBurstSpeed:9,lanceBurstSpin:2.5,lanceBurstDrag:2.2,lanceBurstHeat:1,lanceIntensity:1.1,lanceRolloff:.5,lanceOpacity:1,lanceSoftFade:.2,colorLanceGlow:"#8a46ff",colorLanceHot:"#efe4ff",obsidianBands:3,obsidianPosterize:.85,obsidianScreenKey:.85,obsidianAmbient:.15,obsidianRim:.9,obsidianRimPower:2.6,obsidianEdge:.7,obsidianEdgeWidth:1.2,obsidianSpecular:.5,obsidianGloss:40,colorObsidianDeep:"#07040f",colorObsidian:"#180d2e",colorObsidianLit:"#3b2566",colorObsidianEdge:"#a16bff",beamStrands:4,beamSpan:12,beamLead:0,beamRadius:.16,beamCoil:3.5,beamSpin:1.2,beamWidth:.26,beamSatellite:.35,beamBow:.5,beamTailThin:.35,beamWander:.05,beamWanderScale:3,beamWanderSpeed:1.5,beamSoft:1.6,beamCore:14,beamCoreWeight:.8,beamFiber:.45,beamFiberScale:6,beamFiberSpeed:2.5,beamPulse:1,beamPulseFreq:2.2,beamPulseSpeed:2,beamHeadGlow:1.2,beamFlare:2,beamIntensity:2.4,beamOpacity:.9,beamSoftFade:.3,colorBeamCore:"#f4ecff",colorBeam:"#9b5cff",colorBeamTail:"#3a1680",debrisCount:70,debrisSlivers:.5,debrisLife:1.5,debrisLead:-3,debrisRadius:.5,debrisThrow:2.6,debrisForward:.25,debrisSpread:.9,debrisCarry:.7,debrisDrag:1.2,debrisGravity:1,debrisSize:.12,debrisSizeVariance:.6,debrisLong:1.6,debrisSpin:.7,debrisGrowIn:.08,debrisShrinkOut:.6,debrisHot:.3,debrisHotGlow:1.2,debrisHotPulse:2.5,debrisFlash:.9,debrisFlashLife:.14,debrisIntensity:1.1,debrisRolloff:.5,debrisSoftFade:.2,colorDebrisGlow:"#8f4dff",colorDebrisFlash:"#ece0ff",ribbons:4,ribbonSpan:14,ribbonLead:-1.5,ribbonRadius:1.4,ribbonHeadRadius:.2,ribbonFlatten:.8,ribbonCoil:1.3,ribbonSpin:.2,ribbonBow:.45,ribbonWander:.25,ribbonWanderScale:1.8,ribbonWanderSpeed:.6,ribbonWidth:.36,ribbonWidthBow:.5,ribbonTwist:.85,ribbonTwistTurns:1.2,ribbonTwistSpeed:.2,ribbonTwistFace:.15,ribbonSoft:1.2,ribbonFiber:.7,ribbonFiberScale:4,ribbonFiberSpeed:1.2,ribbonHem:.12,ribbonHemGlow:1.6,ribbonHeadGlow:.8,ribbonPulse:.5,ribbonPulseFreq:1.4,ribbonPulseSpeed:1.2,ribbonInner:.8,ribbonOpacity:.75,ribbonSoftFade:.4,colorRibbonShadow:"#12071f",colorRibbon:"#3b1a7a",colorRibbonHem:"#a56dff",sparkCount:90,sparkLife:.7,sparkLead:-.6,sparkRadius:.5,sparkThrow:2.8,sparkCarry:.8,sparkDrag:1.5,sparkGravity:.6,sparkSize:.09,sparkSizeVariance:.6,sparkRayLength:.7,sparkLongRays:.25,sparkCoreTight:9,sparkRays:.9,sparkRaySharp:14,sparkTwinkle:.7,sparkTwinkleSpeed:6,sparkIntensity:2.2,sparkSoftFade:.15,glareSize:.9,glareRays:1.4,glareIntensity:2.6,glareFlare:2.5,sparkBurst:70,sparkBurstLife:.8,sparkBurstThrow:12,sparkBurstDrag:2.5,sparkBurstSize:.12,colorSparkCore:"#ffffff",colorSpark:"#c9a6ff",moteCount:90,moteBright:.3,moteLife:2.6,moteLead:-4.5,moteRadius:1.2,moteCarry:.06,moteRise:.35,moteDrift:.6,moteDrag:1.5,moteSize:.55,moteGrow:1.2,moteSizeVariance:.5,moteSpin:.08,moteErode:.5,moteNoiseScale:1.8,moteNoiseSpeed:.35,moteInnerGlow:.8,moteOpacity:.6,moteBrightSize:.07,moteBrightIntensity:2,moteTwinkleSpeed:3,moteSoftFade:.6,colorMoteShadow:"#0d0618",colorMote:"#33176a",colorMoteGlow:"#7d45e6",colorMoteBright:"#d9c4ff",impactShake:.3,shakeDuration:.4,rumble:.02,burnShake:.03,lightColor:"#8f52ff",lightIntensity:30,lightRadius:10,lightFlicker:.3,lightFlickerSpeed:10,wakeLightColor:"#5a2ccc",wakeLightIntensity:18,wakeLightRadius:12,wakeLightBack:5,wakeBreath:.3,wakeBreathSpeed:2.5},glacial:{range:30,minRange:4,speed:26,growTime:.18,burstTime:.6,fadeTime:2.6,cooldown:1.2,castAnim:"cast3",drift:.15,driftWaves:.16,driftRise:.35,launchHeight:1.3,flightHeight:1.6,riseDistance:5,coreLength:2.6,coreRadius:.55,coreLead:.4,coreRoll:.12,coreWobble:.04,coreWobbleSpeed:2.2,coreOpacity:.55,coreInnerLevel:.8,coreInnerEdge:.35,coreGlow:.5,coreNoseGlow:1.6,coreNosePow:4,coreScatter:.7,coreScatterPower:3,coreScatterDistort:.4,coreFractures:.5,coreFractureScale:3,coreFractureDepth:.25,coreFractureWidth:.06,coreHaze:.35,coreHazeScale:2.5,coreFrostEtch:.7,coreFrostStart:.45,coreFrostScale:2.5,corePulse:.15,corePulseSpeed:2.5,coreBurstSpeed:8,coreBurstSpin:2,coreBurstDrag:2,coreBurstGravity:6,coreBurstHeat:1,coreIntensity:1,coreRolloff:.5,coreSoftFade:.25,colorDeep:"#0f3d6e",colorIce:"#5fb0e8",colorFrost:"#eef8ff",colorGlow:"#a8ecff",iceEnv:1,iceSunSpec:1.2,iceGloss:90,iceScreenKey:.75,iceRim:.6,iceRimPower:3,iceDispersion:.6,iceEdge:.6,iceEdgeWidth:1.1,vaporCount:309,vaporBurst:90,vaporLife:2.38,vaporLead:-1.6,vaporRadius:.38,vaporCarry:.1,vaporSheath:.39,vaporSheathCarry:.44,vaporSheathBack:1.6,vaporSheathRadius:.71,vaporRise:0,vaporSpread:1.11,vaporDrag:1.25,vaporCurl:0,vaporCurlScale:1.19,vaporCurlSpeed:.3,vaporSize:.32,vaporGrow:2.2,vaporSizeVariance:.2,vaporStretch:.12,vaporStretchMax:3.5,vaporSpin:.1,vaporErode:.53,vaporErodeOut:.35,vaporNoiseScale:1.6,vaporNoiseSpeed:.4,vaporFlow:.6,vaporLit:2.05,vaporInnerGlow:.5,vaporSheathGlow:.83,vaporOpacity:.29,vaporSoftFade:.6,vaporBurstLife:1.6,vaporBurstThrow:7,vaporBurstDrag:2.2,vaporBurstSize:.5,colorVaporShade:"#5c8cc7",colorVaporLit:"#e6f4ff",colorVaporGlow:"#9ae6ff",silks:8,silkSpan:16.5,silkLead:-1.2,silkRadius:1.3,silkHeadRadius:.3,silkFlatten:.8,silkCoil:.7,silkSpin:.1,silkBow:.5,silkWander:.3,silkWanderScale:4.3,silkWanderSpeed:.4,silkWidth:.385,silkWidthBow:.4,silkSoft:1.7,silkErode:.45,silkTailErode:.35,silkFiberScale:5,silkFlow:.5,silkLit:2,silkHeadGlow:.6,silkOpacity:.55,silkSoftFade:1.34,latticeCount:90,latticeBurst:50,latticeLife:2.4,latticeLead:-1.5,latticeRadius:.8,latticeCarry:.08,latticeFall:.2,latticeSpread:.5,latticeDrag:1.2,latticeSize:.16,latticeSizeVariance:.4,latticeBig:.18,latticeBigScale:3,latticeSpin:.15,latticeTumble:.2,latticeFill:.35,latticeEdgeGlow:1.2,latticeSoft:.03,latticeTwinkle:.5,latticeTwinkleSpeed:3,latticeSoftFade:.3,latticeBurstLife:1.6,latticeBurstThrow:6,latticeBurstDrag:2,colorLattice:"#b3dbff",colorLatticeEdge:"#dcf4ff",shardCount:110,shardSplinters:.6,shardBurst:120,shardLife:1.8,shardLead:-1.4,shardRadius:.5,shardThrow:2,shardForward:.2,shardSpread:.9,shardCarry:.35,shardDrag:1,shardGravity:1.5,shardSize:.11,shardSizeVariance:.6,shardLong:2.2,shardSpin:.8,shardGrowIn:.06,shardShrinkOut:.65,shardBands:3,shardPosterize:.7,shardTip:.6,shardTipStart:.5,shardBack:.5,shardBackPower:2,shardTwinkle:.7,shardTwinkleSpeed:1.5,shardFlash:.8,shardFlashLife:.12,shardIntensity:1,shardRolloff:.5,shardSoftFade:.2,shardBurstLife:1.4,shardBurstThrow:11,shardBurstDrag:2,shardBurstSize:.14,glintSize:4,glintChance:.3,glintSpeed:2,glintCoreTight:12,glintRays:1,glintRaySharp:16,glintIntensity:2.2,glintSoftFade:.15,colorGlintCore:"#ffffff",colorGlint:"#bfeaff",warpSize:4.5,warpLens:.7,warpLensSize:.45,warpLensPower:1.4,warpBow:.5,warpBowRadius:.55,warpBowWidth:.08,warpRing:.35,warpRingRate:1.4,warpRingWidth:.1,warpBurst:1,warpBurstLife:.5,warpBurstSpeed:14,warpBurstSize:1.2,warpBurstWidth:.2,warpStrength:1,impactShake:.28,shakeDuration:.4,rumble:.015,burnShake:.025,lightColor:"#9fdcff",lightIntensity:26,lightRadius:11,lightShimmer:.2,lightShimmerSpeed:6,wakeLightColor:"#5aa8e6",wakeLightIntensity:14,wakeLightRadius:12,wakeLightBack:5,wakeBreath:.25,wakeBreathSpeed:2},drone:{range:7,minRange:0,speed:1,cooldown:2.5,castAnim:"cast2",size:2.1,altitude:3.6,bladeSpeed:18,bladeSpinUp:1.2,bladeBlur:.75,counterRotate:!0,hoverAmplitude:.11,hoverFrequency:.55,sway:.03,swaySpeed:.8,bank:.3,bankRate:.03,aimPitch:.35,maxSpeed:7,acceleration:.04,leash:12,turnRate:.03,stickDeadZone:.08,stickExpo:1.5,handDeadZone:.22,handFullRange:.75,watch:!0,deployTime:1.5,recallTime:1,launchHeight:1.9,downwash:26,downwashSize:.8,deployShake:.12,revealColor:"#7fe0ff",revealWidth:.1,revealGlow:7,rimColor:"#6fd2ff",rimStrength:.5,rimPower:2.8,navLights:1.2,navSize:.11,strobeRate:1.4,navColorFront:"#ff3b2f",navColorBack:"#3bff7a",ringWidth:.22,ringGlow:1.6,ringSoftness:.06,ringFill:.1,ringTicks:36,ringTickLength:.35,ringTickWidth:.22,ringTickSpin:.04,ringSweep:.55,ringSweepSpeed:.3,ringPulse:.9,ringOpacity:1,colorRing:"#5fd0ff",colorRingHot:"#ff3b2f",beamAngle:9,beamIntensity:.32,beamEdge:1.6,beamFalloff:.55,beamNoise:.35,beamNoiseScale:2,beamSwing:.002,spotIntensity:.55,colorBeam:"#bfe9ff",colorBeamHot:"#ff5a3c",aimTurnRate:.0015,lockTime:.4,lockCone:.18,aimHeight:.62,retarget:.3,reticleSize:1.4,reticleGlow:1.6,colorReticle:"#ffc46a",colorLocked:"#ff3b2f",rounds:6,burstTime:.32,tracerSpeed:60,tracerSize:.09,tracerLength:1.4,spread:.035,casings:!0,fireShake:.1,fireFlash:.05,muzzleSize:.55,colorTracer:"#fff1c4",colorTracerTail:"#ff8a3c",colorFlash:"#ffd9a8",impactSparks:22,colorSpark:"#ffd27a",scorch:!0,hit:{impulse:7.5,lift:3.2,spin:1.3},lightIntensity:9,lightRadius:7,lightColor:"#9fdcff",muzzleLight:40,spotLight:6,spotLightRadius:6},monowheel:{range:7,minRange:0,speed:1,cooldown:2.5,castAnim:"cast2",size:1.7,deployDistance:2.4,lean:.2,leanRate:.03,bankIntoTurns:.16,recoil:.05,wobble:.012,wobbleSpeed:1.8,maxSpeed:6.5,acceleration:.03,leash:12,turnRate:.004,stickDeadZone:.08,stickExpo:1.5,handDeadZone:.22,handFullRange:.75,watch:!0,treadDust:44,treadDustSize:.55,deployTime:1.4,recallTime:.9,deployShake:.1,revealColor:"#ffc46a",revealWidth:.1,revealGlow:7,rimColor:"#d9c08a",rimStrength:.45,rimPower:2.8,ringWidth:.22,ringGlow:1.6,ringSoftness:.06,ringFill:.1,ringTicks:36,ringTickLength:.35,ringTickWidth:.22,ringTickSpin:.04,ringSweep:.55,ringSweepSpeed:.3,ringPulse:.9,ringOpacity:1,colorRing:"#e0c46a",colorRingHot:"#ff3b2f",beamAngle:7,beamIntensity:.26,beamEdge:1.6,beamFalloff:.55,beamNoise:.35,beamNoiseScale:2,beamSwing:.002,headlightReach:5,spotIntensity:.5,colorBeam:"#ffe9bf",colorBeamHot:"#ff5a3c",aimTurnRate:.0015,lockTime:.4,lockCone:.18,aimHeight:.62,retarget:.3,reticleSize:1.4,reticleGlow:1.6,colorReticle:"#ffc46a",colorLocked:"#ff3b2f",rounds:8,burstTime:.4,tracerSpeed:60,tracerSize:.09,tracerLength:1.4,spread:.03,casings:!0,fireShake:.1,fireFlash:.05,muzzleSize:.6,muzzleLength:.9,muzzleStreaks:6,colorTracer:"#fff1c4",colorTracerTail:"#ff8a3c",colorFlash:"#ffd9a8",impactSparks:22,colorSpark:"#ffd27a",scorch:!0,hit:{impulse:7.5,lift:3.2,spin:1.3},lightIntensity:7,lightRadius:6,lightColor:"#ffd9a8",muzzleLight:40,spotLight:5,spotLightRadius:5},phoenix:{range:22,minRange:0,speed:30,cooldown:5,castAnim:"cast3",zoneRadius:5,lifetime:11,fadeTime:1.7,seedHeight:1.4,seedArc:2.2,seedTrail:140,seedSize:.4,eruptionEmbers:160,eruptionLight:90,eruptionShake:.45,eruptionFlash:.14,spreadTime:.55,wingspan:4.6,altitude:2.7,riseTime:1.3,riseFrom:-.7,hoverAmplitude:.16,hoverFrequency:.45,sway:.035,swaySpeed:.9,flapSpeed:1,turnRate:.004,bank:.35,bankRate:.03,aimPitch:.3,divePitch:.75,burnClimb:1.4,flareStrength:.7,tempCore:3600,tempEdge:1450,emissionCurve:2.4,palette:.3,colorCore:"#fff3d0",colorMid:"#ff9a22",colorEdge:"#ff3a08",colorEmber:"#3a0a02",bodyHeat:.55,rimPower:2.2,rimStrength:1.5,flameScale:1.5,flameRise:1.9,flameStrength:.6,lick:1.4,paintShow:.3,emission:2.4,featherBurn:.35,auraSize:.05,auraStrength:1.3,auraThreshold:.48,revealWidth:.2,revealGlow:7,fireRange:9,retarget:.35,aimTime:.28,lockCone:.2,aimHeight:.62,spread:.03,volleyRounds:3,volleyInterval:.15,fireballSpeed:19,fireballSize:.36,fireballTail:3,fireballArc:.35,fireballHoming:.02,fireballIntensity:3.5,fireballWakeWidth:.5,fireballWakeSpread:.6,fireballPlume:1.5,fireballBulge:.28,fireballShred:1.3,fireballNoiseScale:3,fireballFlow:1,fireballBuoyancy:2.2,fireballVortex:.8,fireballDetach:.8,fireballSoftness:.6,fireballTailHeat:.45,fireballDensity:1.1,fireballSoot:1.3,fireballSteps:26,fireballHalo:.8,trailRate:40,spitFlash:.7,spitLight:30,spitShake:.05,impactRadius:1,impactSparks:26,impactScorch:!0,hitShake:.14,hitFlash:.04,fireballLight:38,hit:{impulse:9.5,lift:4.2,spin:1.6},kickRange:3.4,kickTime:.95,kickHeight:.15,kickBurst:1.6,kickShake:.3,kickHit:{impulse:13,lift:6.5,spin:2.6},serpents:3,serpentGrowTime:1.4,serpentRadius:.72,serpentWeave:.32,serpentWaves:3,serpentHeight:.45,serpentLift:.3,serpentLength:.42,serpentSpeed:.26,serpentWidth:.5,serpentFloorWidth:1.3,serpentNoiseScale:1.3,serpentFlow:1.2,serpentRise:.9,serpentShred:1.3,serpentHeadGlow:1.4,serpentIntensity:1.5,serpentFloorGlow:.5,serpentEmbers:18,skirtRadius:.52,skirtHeight:1.9,skirtRiseTime:.7,skirtFlare:.3,skirtBreathe:.07,skirtNoiseScale:1.8,skirtRise:1.5,skirtShred:1.4,skirtWisp:.7,skirtWaveSpeed:.8,skirtWaveDepth:.45,skirtHeat:1,skirtIntensity:1.3,skirtOpacity:.7,smokeRate:10,smokeOpacity:.3,scorchRadius:1,scorchDark:.92,colorScorch:"#0a0503",crackScale:1.3,crackWidth:.05,crackGlow:2,crackReach:.8,groundEmbers:.9,emberRate:110,bodyEmbers:45,emberSize:.075,emberLife:2.8,emberRise:1.4,emberGlow:2.6,glowRadius:.85,glowIntensity:.5,glowPulse:.4,glowPulseSpeed:1.5,colorGlow:"#ff5a10",lightIntensity:28,lightRadius:14,lightColor:"#ff8a2a",lightGutter:.25,lightGutterSpeed:11,fieldLight:22,fieldLightRadius:12},shard:{range:22,minRange:0,zoneRadius:3.6,speed:64,cooldown:3,castAnim:"cast1",lifetime:7,fadeTime:1.7,runeTime:.4,splashRise:.2,splashHold:.08,splashFall:.6,crystalDelay:.08,crystalTime:.5,crystalStagger:.55,crystalOvershoot:.12,crystalSettle:.28,flareDelay:.42,flareTime:.3,mistDelay:.15,fireDelay:.35,handHeight:1.25,handForward:.62,handSide:-.14,pulseRate:1.7,pulseDepth:.45,runeRailWidth:.03,runeRailOuter:1,runeRailTwin:.955,runeRailInner:.84,runeRailMid:.6,runeRailHub:.15,runeRailGlow:1.8,runeSpin:.018,runeGlyphs:42,runeGlyphBand:.27,runeGlyphSeat:.905,runeGlyphWeight:.055,runeGlyphStrokes:.55,runeGlyphSweep:1.6,runeGlyphSweepSpeed:.17,runeGlyphSweepWidth:.1,runeGlyphFlicker:.28,runeGlyphGlow:2.4,runeStar:1.1,runeStarWidth:.028,runeStarSpin:-.011,runeHex:.7,runeOrbits:.9,runeOrbitRadius:.1,runeSpokes:6,runeSpokeWidth:.018,runeSpokeGlow:.65,runeTicks:.8,runeTickCount:60,runeTickWidth:.3,runeTickLength:.05,runeWash:.34,runeWashFalloff:2,runeGrain:.5,runeGrainScale:2.4,runeOpacity:1,runeGlow:1.2,runeHeight:.03,crystals:12,spireHeight:3.7,bladeHeight:2.3,shardHeight:1,crystalHeightJitter:.35,crystalRadius:.36,crystalRadiusJitter:.3,bladeSeat:.36,shardSeat:.62,crystalSeatJitter:.25,bladeLean:.42,shardLean:.6,crystalLeanJitter:.35,crystalTwist:1,crystalFacets:6,crystalTaper:.11,crystalRough:.32,crystalBend:.16,crystalSinkTime:.9,shatterChips:90,gemDepthTint:1.3,gemFresnel:2,gemFresnelPower:2.6,gemDispersion:.6,gemFacetSharp:.75,gemScreenKey:.7,gemCleave:.7,gemCleaveScale:7,gemVein:1.1,gemVeinScale:3.2,gemVeinFlow:.4,gemVeinBase:.3,gemVeinSharp:5,gemBaseDark:.28,gemTipFrost:.55,gemTipStart:.62,gemGlint:.7,gemGlintScale:28,gemGlintSpeed:.6,gemGlow:.75,gemEdgeGlow:.6,gemBodyGlow:.45,gemBirthGlow:.6,gemBirthFade:.45,gemChargeGlow:2,gemCoreBleed:.55,gemCoreBleedRadius:3.6,gemOpacity:.96,gemRoughness:.14,gemEnv:1,splashRadius:.5,splashHeight:2.1,splashFingers:24,splashFingerDepth:.9,splashFlare:.3,splashLean:1.1,splashCurl:.18,splashWobble:.08,splashWobbleScale:2.2,splashTear:.55,splashFresnel:1.3,splashOpacity:1,splashGlow:1,splashRipple:1.25,splashDrops:160,splashDropSpeed:6,splashDropSize:.14,splashDropLife:1.3,mistRate:40,mistSize:.9,mistLifetime:2.8,mistSpeed:.8,mistRise:.6,mistSwirl:1.6,mistSwirlExpand:.5,mistOpacity:.75,mistTurbulence:.85,mistBurst:60,flareHeight:1.45,flareSize:1.45,flareCore:1,flareCoreSize:.13,flareRays:1,flareRayLength:1,flareRaySharp:3.2,flareDiagonals:.42,flareStreak:.75,flareStreakLength:1,flareHalo:.55,flareHaloFalloff:2.4,flareRing:.12,flareRingRadius:.5,flareSpin:.03,flareFlicker:.14,flareChargeGain:1.6,flareIgnite:2.6,flareIntensity:2.2,flareOpacity:1,beadRate:24,beadSize:.1,beadLifetime:2.6,beadSpeed:.7,beadRise:.12,beadSwirl:.8,beadBurst:80,glintRate:14,glintSize:.07,glintLifetime:1.4,laserEnabled:!0,laserRange:12,laserInterval:.55,laserWarmup:.3,laserVolley:1,laserLife:.4,laserWidth:1,laserAim:.58,laserShake:.16,laserFlash:.16,laserHit:{impulse:5.5,lift:3.4,spin:2},burn:{enabled:!0,stain:2.6,onset:.3,rate:1.1,look:{color:"#170a2a",rimColor:"#e070ff",rimEmissive:2.2,edgeColor:"#fff2ff",edgeEmissive:4.4,edgeWidth:.05}},impactBeads:46,impactGlints:28,impactScorch:.7,beamRadius:.06,beamMuzzleRadius:.13,beamRadiusCurve:.7,beamFlare:.6,beamFlareWidth:.12,beamRipple:.08,beamRippleBands:7,beamRippleSpeed:6,beamStrike:.1,beamHold:.5,beamCoreFill:2.2,beamEdgePower:2.4,beamSheath:.8,beamPulse:1.2,beamPulseBands:6,beamPulseSpeed:9,beamPulseSharp:7,beamHeadGlow:2.6,beamHeadWidth:.07,beamMuzzleGlow:1.7,beamMuzzleWidth:.08,beamIntensity:2.6,beamOpacity:1,beamSoftFade:.3,muzzleSize:.5,muzzleIntensity:1.3,castFlash:.1,seedBeads:22,creepRate:30,igniteFlash:.3,igniteShake:.34,shakeDuration:.5,holdShake:.03,rumble:.03,stainLife:6,stainIntensity:.55,lightIntensity:16,lightRadius:13,lightHeight:.85,lightPulse:.4,colorRune:"#c65cff",colorRuneCore:"#f4dcff",colorGlyph:"#e28cff",colorRuneWash:"#4d1a80",colorRuneFront:"#ffd8ff",colorGem:"#8347e6",colorGemDeep:"#341466",colorGemRim:"#c48cff",colorVein:"#ff2e8e",colorGemTip:"#f4e6ff",colorGemBase:"#110a1c",colorWater:"#1b1745",colorWaterDeep:"#09071f",colorWaterRim:"#a89cff",colorWaterCrest:"#ece8ff",colorDropA:"#c9c2ff",colorDropB:"#5b4fd6",colorDropC:"#221a5e",colorDropD:"#0b0826",colorMistA:"#4a2470",colorMistB:"#2a1146",colorMistC:"#150826",colorMistD:"#06020e",colorFlareCore:"#ffffff",colorFlareGlow:"#f1cbff",colorFlareHalo:"#a35cff",colorFlareStreak:"#dba8ff",colorBeadA:"#d05cf0",colorBeadB:"#7a2ad0",colorBeadC:"#2a0f55",colorBeadD:"#0e0420",colorGlintA:"#ffffff",colorGlintB:"#ff9cf0",colorGlintC:"#c050ff",colorGlintD:"#2a0a4a",colorBeamCore:"#ffffff",colorBeamInner:"#f2b0ff",colorBeamOuter:"#8a2ee6",colorBeamPulse:"#ff5ad8",colorBurstA:"#f2e0ff",colorBurstB:"#a45cff",colorBurstC:"#2c0f5c",colorScorch:"#1a0f2a",colorScorchEdge:"#8a3cd8",colorCastFlash:"#d8b0ff",colorFlash:"#f0d8ff",lightColor:"#b46cff"},camera:{distance:30,minDistance:3.5,maxDistance:30,zoomSpeed:1,zoomDamping:.002,minPolar:.35,maxPolar:1.32,fov:46,targetHeight:1.35,damping:.06,autoFrame:.35,panDeadZone:.7,panSpeed:5,panRange:10,panRecenter:.35},environment:{sunIntensity:2.6,sunColor:"#e8f3ff",sunAzimuth:2.95,sunElevation:.6,ambientIntensity:.14,ambientColor:"#8ea8d8",hemiIntensity:.36,hemiSkyColor:"#bdd7ff",hemiGroundColor:"#3a4552",rimIntensity:1.1,rimColor:"#9ec2ff",rimAzimuth:5.45,rimElevation:.35,envIntensity:.32,backgroundColor:"#121820",fogEnabled:!0,fogColor:"#121820",fogNear:26,fogFar:135,shadowBias:-8e-4,shadowRadius:2.2,floorColor:"#191f27",floorTint:"#232b35",floorRoughness:.88,floorSheen:.34,floorPool:.8,floorTexture:!1,floorTextureScale:12,floorNormalScale:.85,floorTexTint:.4,dustAmount:.85,contactShadow:.55},post:{enabled:!0,exposure:1.05,bloomStrength:.03,bloomRadius:.6,bloomThreshold:.88,vignette:.52,chromaticAberration:.4,contrast:1.12,saturation:1.08,temperature:-.03,lift:-.008,gain:1,grain:.045,distortion:.045,flashStrength:1},frost:{range:20,minRange:3,cooldown:7,castAnim:"cast2",zoneRadius:3.2,lifetime:4.8,fadeTime:1.7,landShake:.28,landLight:60,landGlints:220,landMotes:160,wallDelay:.12,wallRiseTime:.97,wallHeight:6.9,wallOpacity:.71,wallBody:.33,wallTopFade:.1,wallRimPower:3.2,wallRimGlow:.61,wallFrostScale:1.93,wallFrost:.9,wallStriaScale:1.7,wallFlow:.33,wallCaustic:.8,wallFootGlow:1.3,wallCracks:.74,wallRefraction:0,glintRate:70,glintSize:.09,glintLife:2.6,glintRise:.35,glintGlow:2,moteRate:45,moteSize:.06,moteLife:3.2,moteFall:-.35,floorReach:1.35,floorFreezeTime:.4,floorOpacity:.86,floorFrost:.75,floorFrostScale:1.6,crackScale:1.1,crackWidth:.035,crackGlow:1.6,crackDepth:.12,spokes:9,footGlow:1.2,floorSparkle:1,floorPulse:.25,mistRate:44,mistDelay:.05,mistSize:1.9,mistLifetime:3.2,mistSpeed:.65,mistRise:-.35,mistSwirl:-1.4,mistSwirlExpand:0,mistOpacity:.17,mistTurbulence:0,mistBurst:87,shardCount:48,shardDelay:.3,shardSize:.16,shardRise:.5,shardLife:3.4,shardSpin:.9,crownCount:30,crownDelay:.1,crownGrowTime:.5,crownHeight:.85,crownBase:.17,crownRadius:.97,crownLean:.3,crystalOpacity:.92,crystalScreenKey:.55,crystalInclusions:5,crystalRim:.8,glowRadius:1.3,glowHeight:.9,glowIntensity:.4,glowPulse:.2,glowPulseSpeed:1.8,freezeReach:1,freezeDelay:.1,freezeStagger:.2,freezeTime:.55,holdTime:1.1,crackTime:.45,bodyCrackWidth:.02,crackGlowBody:3,shatterChunks:30,shatterGap:.012,shatterSpeed:3,shatterLift:3.2,shatterOut:1.2,shatterSpin:8,shatterGravity:-14,shatterBounce:.25,shatterFriction:.55,shatterChips:160,chipSize:.07,shatterLight:50,shatterShake:.16,meltDelay:1.5,meltTime:1.3,meltVapour:12,bodyFrostScale:9,iceRough:.08,frostRough:.55,iceGlow:.5,iceRim:1,iceClearcoat:.7,iceEnv:1.3,colorDeep:"#0d3b5e",colorIce:"#7cc6ee",colorFrost:"#eaf7ff",colorGlow:"#8fe3ff",colorMistA:"#f4faff",colorMistB:"#c9dff2",colorMistC:"#8fb6d9",colorMistD:"#3d6690",envStrength:1,sunSpec:1.2,lightColor:"#8fdcff",lightIntensity:40,lightRadius:16},toxic:{range:20,minRange:3,cooldown:8,castAnim:"cast3",zoneRadius:3.4,lifetime:5.5,fadeTime:1.6,landShake:.32,landLight:70,landSpores:180,domeDelay:.05,domeRiseTime:.6,domeSink:.45,domeSpin:.05,domeOpacity:.9,domeBody:.1,domeRimPower:2.6,domeRimGlow:.55,sparCount:24,sparWidth:.011,sparSpeed:2.5,sparGlow:1.7,sparMinArc:.5,sparMaxArc:3.1,cellScale:3.2,cellWidth:.03,cellGlow:.2,domeSwirl:.28,domeSwirlScale:2.2,domeSwirlSpeed:.12,domeFootGlow:.5,domeRefraction:0,gasRate:44,gasDelay:.05,gasRadius:.9,gasSize:1.9,gasLifetime:3.2,gasSpeed:.65,gasRise:-.35,gasSwirl:-1.4,gasSwirlExpand:0,gasOpacity:.17,gasTurbulence:0,gasBurst:87,sporeRate:45,sporeSize:.07,sporeLife:2.8,sporeRise:.3,sporeGlow:2.2,plateReach:1,plateCells:48,plateDepth:.12,plateRagged:.24,plateBias:.5,plateBreakTime:.32,plateGap:.06,plateHeave:.075,plateTilt:.24,plateRumble:.01,plateWallDark:.6,colorStain:"#0a1a0e",colorEmber:"#ff7a1a",seamGlow:3.2,crustCrackScale:2.2,crustCrackWidth:.05,crustCrackGlow:2.2,crustCrackReach:.9,crustStain:.65,crustEmber:1,crustEmberScale:9,crustPulse:.3,crustPulseSpeed:2,emberRate:26,emberSize:.06,emberLife:1.6,emberRise:1.4,texScale:2.6,texAmount:1,normalScale:1.3,stoneRough:1,stoneRoughFloor:.34,stoneAO:1,dustCoatSharp:1.5,dustCoatScale:1.2,stoneDesat:.3,stoneGrade:.7,colorStoneGrade:"#4f5350",colorStone:"#565a55",colorStoneDeep:"#1e211f",colorDustCoat:"#cfc6b3",ringReach:1.9,ringTime:.9,ringWidth:.028,ringSpikes:28,ringSpikeReach:12,ringIntensity:1.4,pulsePeriod:1.4,pulseReach:1.5,pulseIntensity:.55,convertReach:.85,convertDelay:.15,convertStagger:.25,convertTime:.75,convertCellWise:.65,convertLead:.35,holdTime:1.2,crackTime:.45,bodyCrackWidth:.02,crackGlowBody:3,bodySeamWidth:.012,bodySeamGlow:2.6,bodySeamSet:.3,bodySwirl:.35,bodySwirlScale:4,glassGlow:.55,glassRim:1,glassClearcoat:.85,glassRough:.08,glassEnv:1.4,shatterChunks:32,shatterGap:.012,shatterSpeed:3.2,shatterLift:3.4,shatterOut:1.1,shatterSpin:8,shatterGravity:-14,shatterBounce:.28,shatterFriction:.55,shatterChips:170,chipSize:.07,shatterLight:55,shatterShake:.18,dissolveDelay:1.4,dissolveTime:1.2,dissolveVapour:12,breakChips:90,colorDeep:"#05281a",colorGlass:"#2ebf73",colorGlow:"#73ffb8",colorLattice:"#c7ffea",colorVenom:"#7a3db3",colorGasA:"#a8e89a",colorGasB:"#4fa85e",colorGasC:"#5a3a8e",colorGasD:"#1a0e30",envStrength:1,sunSpec:1.2,lightColor:"#5cff9e",lightIntensity:45,lightRadius:17}},R=Object.freeze({LINE:"line",ZONE:"zone",SUMMON:"summon"});var Nt={flux:{label:"Shimmering Flux",accent:"#ff2b4e",key:"Q",hint:"Shimmering Flux of Chaos"},voidslash:{label:"Void Slash",accent:"#a45cff",key:"E",hint:"Linear Void Slash \u2014 an obsidian lance with a wake of shadow"},glacial:{label:"Glacial Shard Storm",accent:"#9fdcff",key:"R",hint:"Glacial Shard Storm \u2014 a crystal of ice with a wake of frost"},shard:{label:"Corrupted Shard",accent:"#c65cff",key:"X",hint:"Corrupted Shard Spawn \u2014 a light that fires back",cast:R.ZONE},frost:{label:"Glacial Prison",accent:"#8fdcff",key:"B",hint:"Glacial Prison \u2014 freezes what stands in it, then shatters it",cast:R.ZONE},toxic:{label:"Toxic Shield",accent:"#73ffb8",key:"Z",hint:"Toxic Shield of Conquest \u2014 turns what stands in it to glass, then shatters it",cast:R.ZONE},phoenix:{label:"Serpent Tide Field",accent:"#ff8a22",key:"F",hint:"Serpent Tide Field \u2014 a phoenix that hunts",cast:R.ZONE},monowheel:{label:"Monowheel Bot",accent:"#e0c46a",key:"V",hint:"Monowheel Army Bot \u2014 toggle to deploy",cast:R.SUMMON,deck:"BOT"},drone:{label:"Sentinel Drone",accent:"#ff5a3c",key:"Y",hint:"Sentinel Drone \u2014 toggle to deploy",cast:R.SUMMON,deck:"DRONE"}};var jt=structuredClone(a);var lt=new Map;function c(o){let e=lt.get(o);return e||(e=new F(o),lt.set(o,e)),e}var ie=`
#ifndef NOISE_LIB_INCLUDED
#define NOISE_LIB_INCLUDED

vec3 mod289v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute289(vec4 x) { return mod289v4(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

vec2 hash21(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

vec3 hash31(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

/* ---- Ashima / Stefan Gustavson simplex noise ---- */
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289v3(i);
  vec4 p = permute289(permute289(permute289(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

/** snoise remapped to 0..1 */
float snoise01(vec3 p) { return snoise(p) * 0.5 + 0.5; }

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * snoise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

float fbm4(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * snoise(p);
    p = p * 2.03 + vec3(17.3, 5.1, 9.7);
    a *= 0.5;
  }
  return v;
}

/** Ridged multifractal \u2014 sharp filaments, ideal for flames and cracks. */
float ridged(vec3 p, int unusedOctaves) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * (1.0 - abs(snoise(p)));
    p *= 2.06;
    a *= 0.5;
  }
  return v;
}

/** Divergence-free curl noise \u2014 used to swirl particles and flames. */
vec3 curlNoise(vec3 p) {
  const float e = 0.12;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);

  float x0 = snoise(p - dx), x1 = snoise(p + dx);
  float y0 = snoise(p - dy), y1 = snoise(p + dy);
  float z0 = snoise(p - dz), z1 = snoise(p + dz);

  vec3 pb = p + vec3(31.416, 47.853, 12.793);
  float bx0 = snoise(pb - dx), bx1 = snoise(pb + dx);
  float by0 = snoise(pb - dy), by1 = snoise(pb + dy);
  float bz0 = snoise(pb - dz), bz1 = snoise(pb + dz);

  float inv = 1.0 / (2.0 * e);
  vec3 grad1 = vec3(x1 - x0, y1 - y0, z1 - z0) * inv;
  vec3 grad2 = vec3(bx1 - bx0, by1 - by0, bz1 - bz0) * inv;
  return normalize(cross(grad1, grad2) + 1e-5);
}

/** Cheap 2D voronoi. Returns x = distance to closest cell, y = cell id hash. */
vec2 voronoi2(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float minDist = 8.0;
  float id = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash21(dot(n + g, vec2(7.13, 113.17)));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < minDist) { minDist = d; id = hash11(dot(n + g, vec2(31.7, 57.1))); }
    }
  }
  return vec2(sqrt(minDist), id);
}

mat2 rot2(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

#endif
`;var k=Object.freeze({WORLD:0,VFX:1,DISTORTION:2,CONTACT:3,SHAPED:4});var Fe=400,st={map:"./textures/cathedral/color.jpg",normalMap:"./textures/cathedral/normal.jpg",roughnessMap:"./textures/cathedral/roughness.jpg",aoMap:"./textures/cathedral/ao.jpg"},le=class{constructor(e){this.environment=e,this.material=new U({color:16777215,roughness:a.environment.floorRoughness,metalness:0,dithering:!0}),this.material.normalScale=new M(a.environment.floorNormalScale,a.environment.floorNormalScale),this.textures=null,this._textured=!1,this.uniforms={uFloorColor:{value:c(a.environment.floorColor).clone()},uFloorTint:{value:c(a.environment.floorTint).clone()},uTexTint:{value:a.environment.floorTexTint},uSheen:{value:a.environment.floorSheen},uPool:{value:a.environment.floorPool},uTime:{value:0}},e.registerShadowCasterWithPatch(this.material,t=>{t.uniforms.uFloorColor=this.uniforms.uFloorColor,t.uniforms.uFloorTint=this.uniforms.uFloorTint,t.uniforms.uTexTint=this.uniforms.uTexTint,t.uniforms.uSheen=this.uniforms.uSheen,t.uniforms.uPool=this.uniforms.uPool,t.uniforms.uTime=this.uniforms.uTime,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGroundWorld;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGroundWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
           varying vec3 vGroundWorld;
           uniform vec3 uFloorColor;
           uniform vec3 uFloorTint;
           uniform float uTexTint;
           uniform float uSheen;
           uniform float uPool;
           uniform float uTime;
           ${ie}`).replace("#include <map_fragment>",`#include <map_fragment>
           {
             vec3 wp = vGroundWorld;

             #ifdef USE_MAP
               // The stone albedo is already in diffuseColor. Grade it toward the
               // stage's cool floor tint without dragging its brightness down:
               // normalising the tint to unit luminance shifts the hue and leaves
               // the value to the light pool below.
               vec3 tint = uFloorTint;
               float tl = max(1e-4, dot(tint, vec3(0.299, 0.587, 0.114)));
               vec3 graded = diffuseColor.rgb * (tint / tl);
               diffuseColor.rgb = mix(diffuseColor.rgb, graded, clamp(uTexTint, 0.0, 1.0));
             #else
               // No texture: the original procedural dark stone. Broad, smooth
               // variation with a warmer wash drifting through it \u2014 anything
               // higher frequency reads as gravel and fights the clean look.
               float macro = fbm3(wp * 0.018);
               float tintMask = smoothstep(-0.5, 0.6, macro);
               vec3 base = mix(uFloorColor, uFloorTint, tintMask * 0.5);
               base *= 1.0 + fbm3(wp * 0.09 + 11.0) * 0.05;
               base *= 1.0 + (snoise01(wp * 0.7) - 0.5) * 0.06;
               diffuseColor.rgb *= base;
             #endif

             // Radial light pool: the stage centre stays readable and the floor
             // sinks toward the backdrop long before the plane's edge. Shared by
             // both paths, because it is what welds the floor into the scene.
             float dist = length(wp.xz);
             float pool = mix(1.0, smoothstep(40.0, 5.0, dist), clamp(uPool, 0.0, 1.0));
             diffuseColor.rgb *= mix(0.18, 1.0, pool);
           }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
           {
             // Break the sheen up: broad patches of smoother stone catch the key
             // light and the elemental glows, the rest stays matte. Rides on top
             // of the roughness map when one is present.
             float polish = smoothstep(0.3, 0.85, fbm3(vGroundWorld * 0.06 + 3.0) * 0.5 + 0.5);
             roughnessFactor *= mix(1.0, 0.45, polish * clamp(uSheen, 0.0, 1.0));
           }`)}),this.mesh=new H(new j(Fe,Fe,1,1),this.material),this.mesh.rotation.x=-Math.PI/2,this.mesh.receiveShadow=!0,this.mesh.castShadow=!1,this.mesh.name="Ground",this.mesh.layers.set(k.WORLD),this.mesh.matrixAutoUpdate=!1,this.mesh.updateMatrix(),this.group=this.mesh}async loadTextures(e){let t=await Promise.all(Object.entries(st).map(async([i,s])=>[i,await e.loadTexture(s)])),r=this.environment.renderer.gl.getMaxAnisotropy()??1,n={};for(let[i,s]of t)s.wrapS=ge,s.wrapT=ge,s.anisotropy=r,i==="map"&&(s.colorSpace=A),n[i]=s;this.textures=n,this._applyTiling(),this._setTextured(a.environment.floorTexture)}_applyTiling(){if(!this.textures)return;let e=Fe/Math.max(.1,a.environment.floorTextureScale);if(e!==this._repeat){this._repeat=e;for(let t of Object.values(this.textures))t.repeat.set(e,e)}}_setTextured(e){if(!(!this.textures||e===this._textured)){for(let t of Object.keys(st))this.material[t]=e?this.textures[t]:null;this.material.needsUpdate=!0,this._textured=e}}update(e){let t=a.environment;this.uniforms.uTime.value=e,this.uniforms.uFloorColor.value.copy(c(t.floorColor)),this.uniforms.uFloorTint.value.copy(c(t.floorTint)),this.uniforms.uTexTint.value=t.floorTexTint,this.uniforms.uSheen.value=t.floorSheen,this.uniforms.uPool.value=t.floorPool,this.material.roughness=t.floorRoughness,this.material.normalScale.set(t.floorNormalScale,t.floorNormalScale),this.textures&&(this._applyTiling(),this._setTextured(t.floorTexture))}dispose(){if(this.mesh.geometry.dispose(),this.material.dispose(),this.textures)for(let e of Object.values(this.textures))e.dispose()}};var _t={uTime:{value:0},uDelta:{value:0},uResolution:{value:new M(1,1)},uSceneDepth:{value:null},uCameraNear:{value:.1},uCameraFar:{value:400},uEnvMap:{value:null},uLightDir:{value:new p(.45,.78,.44).normalize()},uShaderIntensity:{value:1},uGlobalGlow:{value:1}};function ct(o,e,t=null){let r=o.onBeforeCompile;o.onBeforeCompile=function(i,s){r&&r.call(this,i,s),e.call(this,i,s)};let n=o.customProgramCacheKey.bind(o);return o.customProgramCacheKey=function(){return`${n()}|${t??e.toString()}`},o}var Ce=new p,se=26,_e=class{constructor(e,t){this.renderer=e,this.camera=t,this.scene=new O,this._bgColor=c(a.environment.backgroundColor).clone(),this.scene.background=this._bgColor,this._fog=new E(c(a.environment.fogColor).clone(),a.environment.fogNear,a.environment.fogFar),this.scene.fog=a.environment.fogEnabled?this._fog:null,this.ambient=new Z(c(a.environment.ambientColor).clone(),a.environment.ambientIntensity),this.hemi=new $(c(a.environment.hemiSkyColor).clone(),c(a.environment.hemiGroundColor).clone(),a.environment.hemiIntensity),this.sun=new z(c(a.environment.sunColor).clone(),a.environment.sunIntensity),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(4096,4096),this.sun.shadow.bias=a.environment.shadowBias,this.sun.shadow.normalBias=.035,this.sun.shadow.radius=a.environment.shadowRadius,this.sun.shadow.camera.layers.enable(k.SHAPED);let r=this.sun.shadow.camera;r.left=-se,r.right=se,r.top=se,r.bottom=-se,r.near=.5,r.far=140,r.updateProjectionMatrix(),this.sunTarget=new w,this.rim=new z(c(a.environment.rimColor).clone(),a.environment.rimIntensity),this.rimTarget=new w,this.rim.target=this.rimTarget,this.scene.add(this.ambient,this.hemi,this.sun,this.sunTarget,this.rim,this.rimTarget),this.sun.target=this.sunTarget,this.focus=new p,this._envMap=null,this._pmrem=null,this._rimDir=new p}async loadEnvironment(e){this._pmrem=new K(this.renderer.gl),await this._pmrem.compileEquirectangularShader(),e.mapping=W;let t=this._pmrem.fromEquirectangular(e);this._envTarget=t,this._envMap=t.texture,this.scene.environment=this._envMap,this.scene.environmentIntensity=a.environment.envIntensity,this.equirect=e,this._pmrem.dispose(),this._pmrem=null}registerShadowCaster(e){return e}registerShadowCasterWithPatch(e,t,r=null){return ct(e,t,r),e}setFocus(e,t){this.focus.set(e,0,t)}_computeLightDirection(e,t,r){let n=Math.cos(r);return e.set(-Math.cos(t)*n,-Math.sin(r),-Math.sin(t)*n),e.normalize()}update(){let e=a.environment;this._computeLightDirection(Ce,e.sunAzimuth,e.sunElevation),this.sunTarget.position.copy(this.focus),this.sun.position.copy(this.focus).addScaledVector(Ce,-70),_t.uLightDir.value.copy(Ce).negate(),this.sun.intensity=e.sunIntensity,this.sun.color.copy(c(e.sunColor)),this.sun.shadow.radius=e.shadowRadius,this.sun.shadow.bias=e.shadowBias,this._computeLightDirection(this._rimDir,e.rimAzimuth,e.rimElevation),this.rimTarget.position.copy(this.focus),this.rim.position.copy(this.focus).addScaledVector(this._rimDir,-40),this.rim.intensity=e.rimIntensity,this.rim.color.copy(c(e.rimColor)),this.ambient.intensity=e.ambientIntensity,this.ambient.color.copy(c(e.ambientColor)),this.hemi.intensity=e.hemiIntensity,this.hemi.color.copy(c(e.hemiSkyColor)),this.hemi.groundColor.copy(c(e.hemiGroundColor)),this.scene.environmentIntensity=e.envIntensity,this._bgColor.copy(c(e.backgroundColor)),this.scene.fog=e.fogEnabled?this._fog:null,this._fog.color.copy(c(e.fogColor)),this._fog.near=e.fogNear,this._fog.far=e.fogFar}dispose(){this._envTarget?.dispose(),this.equirect?.dispose(),this.sun.shadow.dispose()}};var ze=2600,ce=new p(46,14,46),fe=class{constructor(){let e=new V,t=new Float32Array(ze*3),r=new Float32Array(ze);for(let n=0;n<ze;n++)t[n*3+0]=(Math.random()-.5)*ce.x,t[n*3+1]=Math.random()*ce.y,t[n*3+2]=(Math.random()-.5)*ce.z,r[n]=Math.random();e.setAttribute("position",new C(t,3)),e.setAttribute("aSeed",new C(r,1)),e.boundingSphere=null,this.material=new q({transparent:!0,depthWrite:!1,blending:I,fog:!1,uniforms:{uTime:{value:0},uAmount:{value:1},uSize:{value:20},uPixelRatio:{value:1},uVolume:{value:ce.clone()}},vertexShader:`
        uniform float uTime;
        uniform float uSize;
        uniform float uPixelRatio;
        uniform vec3 uVolume;
        attribute float aSeed;
        varying float vAlpha;
        varying float vSeed;
        ${ie}

        void main() {
          vSeed = aSeed;
          vec3 p = position;

          // Slow buoyant drift with a curl-noise wobble.
          float t = uTime * (0.05 + aSeed * 0.06);
          p.y += mod(uTime * (0.12 + aSeed * 0.25), uVolume.y);
          p.y = mod(p.y, uVolume.y);
          p += curlNoise(p * 0.06 + vec3(0.0, t, 0.0)) * 1.35;

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float dist = -mv.z;

          // Twinkle + distance falloff.
          float twinkle = 0.55 + 0.45 * sin(uTime * (1.1 + aSeed * 2.6) + aSeed * 40.0);
          vAlpha = twinkle * smoothstep(90.0, 12.0, dist) * smoothstep(0.5, 4.0, dist);

          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uPixelRatio * (0.35 + aSeed * 0.9) / max(dist, 1.0);
        }
      `,fragmentShader:`
        uniform float uAmount;
        varying float vAlpha;
        varying float vSeed;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float mask = smoothstep(0.5, 0.02, d);
          vec3 tint = mix(vec3(1.0, 0.93, 0.78), vec3(0.78, 0.9, 1.0), vSeed);
          float a = mask * vAlpha * uAmount * 0.3;
          if (a < 0.002) discard;
          gl_FragColor = vec4(tint, a);
        }
      `}),this.points=new N(e,this.material),this.points.frustumCulled=!1,this.points.layers.set(k.VFX),this.points.renderOrder=-1,this.points.name="DustMotes"}setPixelRatio(e){this.material.uniforms.uPixelRatio.value=e}update(e,t){let r=a.environment.dustAmount;this.points.visible=r>.001,this.points.visible&&(this.material.uniforms.uTime.value=e,this.material.uniforms.uAmount.value=r,t&&this.points.position.set(t.x,0,t.z))}dispose(){this.points.geometry.dispose(),this.material.dispose()}};var T={courts:{bending:{floor:0,dustVertex:1,dustFragment:2},rune:{floor:3,dustVertex:1,dustFragment:2,mappedFloor:4}},stages:[{uniforms:[{name:"uFloorColor",type:"vec3"},{name:"uFloorTint",type:"vec3"},{name:"uSheen",type:"float"},{name:"uPool",type:"float"},{name:"drFloorColor",type:"vec3"},{name:"drRoughness",type:"float"}],textures:[],inputs:[{name:"vGroundWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_courtFloor_frag(arg_uFloorColor: vec3f, arg_uFloorTint: vec3f, arg_uSheen: f32, arg_uPool: f32, arg_drFloorColor: vec3f, arg_drRoughness: f32, in_vGroundWorld: vec3f) -> vec4f {
dr_courtFloor_frag_global = dr_courtFloor_frag_DrInputs(arg_uFloorColor, arg_uFloorTint, arg_uSheen, arg_uPool, arg_drFloorColor, arg_drRoughness);
let drResult = dr_courtFloor_frag_main(in_vGroundWorld);
return drResult.dr_courtFloor_frag_drColor;
}
struct dr_courtFloor_frag_DrInputs {
    uFloorColor: vec3<f32>,
    uFloorTint: vec3<f32>,
    uSheen: f32,
    uPool: f32,
    drFloorColor: vec3<f32>,
    drRoughness: f32,
}

struct dr_courtFloor_frag_FragmentOutput {
    dr_courtFloor_frag_drColor: vec4<f32>,
}

var<private> dr_courtFloor_frag_vGroundWorld_1: vec3<f32>;
var<private> dr_courtFloor_frag_drColor: vec4<f32>;
var<private> dr_courtFloor_frag_global: dr_courtFloor_frag_DrInputs;

fn dr_courtFloor_frag_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e16 = x_1;
    let _e17 = x_1;
    return (_e16 - (floor((_e17 * 0.0034602077f)) * 289f));
}

fn dr_courtFloor_frag_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e16 = x_3;
    let _e17 = x_3;
    return (_e16 - (floor((_e17 * 0.0034602077f)) * 289f));
}

fn dr_courtFloor_frag_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e16 = x_5;
    let _e22 = x_5;
    let _e24 = dr_courtFloor_frag_mod289v4_((((_e16 * 34f) + vec4(1f)) * _e22));
    return _e24;
}

fn dr_courtFloor_frag_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e18 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e18));
}

fn dr_courtFloor_frag_snoise(v: vec3<f32>) -> f32 {
    var v_1: vec3<f32>;
    var C: vec2<f32> = vec2<f32>(0.16666667f, 0.33333334f);
    var D: vec4<f32> = vec4<f32>(0f, 0.5f, 1f, 2f);
    var i: vec3<f32>;
    var x0_: vec3<f32>;
    var g: vec3<f32>;
    var l: vec3<f32>;
    var i1_: vec3<f32>;
    var i2_: vec3<f32>;
    var x1_: vec3<f32>;
    var x2_: vec3<f32>;
    var x3_: vec3<f32>;
    var p: vec4<f32>;
    var n: f32 = 0.14285715f;
    var ns: vec3<f32>;
    var j: vec4<f32>;
    var x_6: vec4<f32>;
    var y: vec4<f32>;
    var x_7: vec4<f32>;
    var y_1: vec4<f32>;
    var h: vec4<f32>;
    var b0_: vec4<f32>;
    var b1_: vec4<f32>;
    var s0_: vec4<f32>;
    var s1_: vec4<f32>;
    var sh: vec4<f32>;
    var a0_: vec4<f32>;
    var a1_: vec4<f32>;
    var p0_: vec3<f32>;
    var p1_: vec3<f32>;
    var p2_: vec3<f32>;
    var p3_: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e30 = v_1;
    let _e31 = v_1;
    let _e32 = C;
    i = floor((_e30 + vec3(dot(_e31, _e32.yyy))));
    let _e39 = v_1;
    let _e40 = i;
    let _e42 = i;
    let _e43 = C;
    x0_ = ((_e39 - _e40) + vec3(dot(_e42, _e43.xxx)));
    let _e49 = x0_;
    let _e51 = x0_;
    g = step(_e49.yzx, _e51.xyz);
    let _e56 = g;
    l = (vec3(1f) - _e56);
    let _e60 = g;
    let _e62 = l;
    i1_ = min(_e60.xyz, _e62.zxy);
    let _e66 = g;
    let _e68 = l;
    i2_ = max(_e66.xyz, _e68.zxy);
    let _e72 = x0_;
    let _e73 = i1_;
    let _e75 = C;
    x1_ = ((_e72 - _e73) + _e75.xxx);
    let _e79 = x0_;
    let _e80 = i2_;
    let _e82 = C;
    x2_ = ((_e79 - _e80) + _e82.yyy);
    let _e86 = x0_;
    let _e87 = D;
    x3_ = (_e86 - _e87.yyy);
    let _e91 = i;
    let _e92 = dr_courtFloor_frag_mod289v3_(_e91);
    i = _e92;
    let _e93 = i;
    let _e96 = i1_;
    let _e98 = i2_;
    let _e104 = dr_courtFloor_frag_permute289_((vec4(_e93.z) + vec4<f32>(0f, _e96.z, _e98.z, 1f)));
    let _e105 = i;
    let _e110 = i1_;
    let _e112 = i2_;
    let _e117 = dr_courtFloor_frag_permute289_(((_e104 + vec4(_e105.y)) + vec4<f32>(0f, _e110.y, _e112.y, 1f)));
    let _e118 = i;
    let _e123 = i1_;
    let _e125 = i2_;
    let _e130 = dr_courtFloor_frag_permute289_(((_e117 + vec4(_e118.x)) + vec4<f32>(0f, _e123.x, _e125.x, 1f)));
    p = _e130;
    let _e134 = n;
    let _e135 = D;
    let _e138 = D;
    ns = ((_e134 * _e135.wyz) - _e138.xzx);
    let _e142 = p;
    let _e144 = p;
    let _e145 = ns;
    let _e148 = ns;
    j = (_e142 - (49f * floor(((_e144 * _e145.z) * _e148.z))));
    let _e155 = j;
    let _e156 = ns;
    x_6 = floor((_e155 * _e156.z));
    let _e161 = j;
    let _e163 = x_6;
    y = floor((_e161 - (7f * _e163)));
    let _e168 = x_6;
    let _e169 = ns;
    let _e172 = ns;
    x_7 = ((_e168 * _e169.x) + _e172.yyyy);
    let _e176 = y;
    let _e177 = ns;
    let _e180 = ns;
    y_1 = ((_e176 * _e177.x) + _e180.yyyy);
    let _e185 = x_7;
    let _e189 = y_1;
    h = ((vec4(1f) - abs(_e185)) - abs(_e189));
    let _e193 = x_7;
    let _e194 = _e193.xy;
    let _e195 = y_1;
    let _e196 = _e195.xy;
    b0_ = vec4<f32>(_e194.x, _e194.y, _e196.x, _e196.y);
    let _e203 = x_7;
    let _e204 = _e203.zw;
    let _e205 = y_1;
    let _e206 = _e205.zw;
    b1_ = vec4<f32>(_e204.x, _e204.y, _e206.x, _e206.y);
    let _e213 = b0_;
    s0_ = ((floor(_e213) * 2f) + vec4(1f));
    let _e221 = b1_;
    s1_ = ((floor(_e221) * 2f) + vec4(1f));
    let _e229 = h;
    sh = -(step(_e229, vec4(0f)));
    let _e235 = b0_;
    let _e237 = s0_;
    let _e239 = sh;
    a0_ = (_e235.xzyw + (_e237.xzyw * _e239.xxyy));
    let _e244 = b1_;
    let _e246 = s1_;
    let _e248 = sh;
    a1_ = (_e244.xzyw + (_e246.xzyw * _e248.zzww));
    let _e253 = a0_;
    let _e254 = _e253.xy;
    let _e255 = h;
    p0_ = vec3<f32>(_e254.x, _e254.y, _e255.x);
    let _e261 = a0_;
    let _e262 = _e261.zw;
    let _e263 = h;
    p1_ = vec3<f32>(_e262.x, _e262.y, _e263.y);
    let _e269 = a1_;
    let _e270 = _e269.xy;
    let _e271 = h;
    p2_ = vec3<f32>(_e270.x, _e270.y, _e271.z);
    let _e277 = a1_;
    let _e278 = _e277.zw;
    let _e279 = h;
    p3_ = vec3<f32>(_e278.x, _e278.y, _e279.w);
    let _e285 = p0_;
    let _e286 = p0_;
    let _e288 = p1_;
    let _e289 = p1_;
    let _e291 = p2_;
    let _e292 = p2_;
    let _e294 = p3_;
    let _e295 = p3_;
    let _e298 = dr_courtFloor_frag_taylorInvSqrt4_(vec4<f32>(dot(_e285, _e286), dot(_e288, _e289), dot(_e291, _e292), dot(_e294, _e295)));
    norm = _e298;
    let _e300 = p0_;
    let _e301 = norm;
    p0_ = (_e300 * _e301.x);
    let _e304 = p1_;
    let _e305 = norm;
    p1_ = (_e304 * _e305.y);
    let _e308 = p2_;
    let _e309 = norm;
    p2_ = (_e308 * _e309.z);
    let _e312 = p3_;
    let _e313 = norm;
    p3_ = (_e312 * _e313.w);
    let _e317 = x0_;
    let _e318 = x0_;
    let _e320 = x1_;
    let _e321 = x1_;
    let _e323 = x2_;
    let _e324 = x2_;
    let _e326 = x3_;
    let _e327 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e317, _e318), dot(_e320, _e321), dot(_e323, _e324), dot(_e326, _e327))), vec4(0f));
    let _e336 = m;
    let _e337 = m;
    m = (_e336 * _e337);
    let _e340 = m;
    let _e341 = m;
    let _e343 = p0_;
    let _e344 = x0_;
    let _e346 = p1_;
    let _e347 = x1_;
    let _e349 = p2_;
    let _e350 = x2_;
    let _e352 = p3_;
    let _e353 = x3_;
    return (42f * dot((_e340 * _e341), vec4<f32>(dot(_e343, _e344), dot(_e346, _e347), dot(_e349, _e350), dot(_e352, _e353))));
}

fn dr_courtFloor_frag_snoise01_(p_1: vec3<f32>) -> f32 {
    var p_2: vec3<f32>;

    p_2 = p_1;
    let _e16 = p_2;
    let _e17 = dr_courtFloor_frag_snoise(_e16);
    return ((_e17 * 0.5f) + 0.5f);
}

fn dr_courtFloor_frag_fbm3_(p_3: vec3<f32>) -> f32 {
    var p_4: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_4 = p_3;
    loop {
        let _e22 = i_1;
        if !((_e22 < 3i)) {
            break;
        }
        {
            let _e29 = v_2;
            let _e30 = a;
            let _e31 = p_4;
            let _e32 = dr_courtFloor_frag_snoise(_e31);
            v_2 = (_e29 + (_e30 * _e32));
            let _e35 = p_4;
            p_4 = (_e35 * 2.02f);
            let _e38 = a;
            a = (_e38 * 0.5f);
        }
        continuing {
            let _e26 = i_1;
            i_1 = (_e26 + 1i);
        }
    }
    let _e41 = v_2;
    return _e41;
}

fn dr_courtFloor_frag_main_1() {
    var diffuseColor: vec4<f32>;
    var roughnessFactor: f32;
    var wp: vec3<f32>;
    var macro_: f32;
    var tintMask: f32;
    var base: vec3<f32>;
    var dist: f32;
    var pool: f32;
    var polish: f32;

    let _e14 = dr_courtFloor_frag_global.drFloorColor;
    diffuseColor = vec4<f32>(_e14.x, _e14.y, _e14.z, 1f);
    let _e21 = dr_courtFloor_frag_global.drRoughness;
    roughnessFactor = _e21;
    {
        let _e23 = dr_courtFloor_frag_vGroundWorld_1;
        wp = _e23;
        let _e25 = wp;
        let _e28 = dr_courtFloor_frag_fbm3_((_e25 * 0.018f));
        macro_ = _e28;
        let _e33 = macro_;
        tintMask = smoothstep(-0.5f, 0.6f, _e33);
        let _e36 = dr_courtFloor_frag_global.uFloorColor;
        let _e37 = dr_courtFloor_frag_global.uFloorTint;
        let _e38 = tintMask;
        base = mix(_e36, _e37, vec3((_e38 * 0.5f)));
        let _e44 = base;
        let _e46 = wp;
        let _e52 = dr_courtFloor_frag_fbm3_(((_e46 * 0.09f) + vec3(11f)));
        base = (_e44 * (1f + (_e52 * 0.05f)));
        let _e57 = base;
        let _e59 = wp;
        let _e62 = dr_courtFloor_frag_snoise01_((_e59 * 0.7f));
        base = (_e57 * (1f + ((_e62 - 0.5f) * 0.06f)));
        let _e69 = wp;
        dist = length(_e69.xz);
        let _e76 = dist;
        let _e78 = dr_courtFloor_frag_global.uPool;
        pool = mix(1f, smoothstep(40f, 5f, _e76), clamp(_e78, 0f, 1f));
        let _e84 = base;
        let _e87 = pool;
        base = (_e84 * mix(0.18f, 1f, _e87));
        let _e90 = diffuseColor;
        let _e92 = diffuseColor;
        let _e94 = base;
        let _e95 = (_e92.xyz * _e94);
        diffuseColor.x = _e95.x;
        diffuseColor.y = _e95.y;
        diffuseColor.z = _e95.z;
    }
    {
        let _e104 = dr_courtFloor_frag_vGroundWorld_1;
        let _e110 = dr_courtFloor_frag_fbm3_(((_e104 * 0.06f) + vec3(3f)));
        polish = smoothstep(0.3f, 0.85f, ((_e110 * 0.5f) + 0.5f));
        let _e117 = roughnessFactor;
        let _e120 = polish;
        let _e121 = dr_courtFloor_frag_global.uSheen;
        roughnessFactor = (_e117 * mix(1f, 0.45f, (_e120 * clamp(_e121, 0f, 1f))));
    }
    let _e128 = diffuseColor;
    let _e129 = _e128.xyz;
    let _e130 = roughnessFactor;
    dr_courtFloor_frag_drColor = vec4<f32>(_e129.x, _e129.y, _e129.z, _e130);
    return;
}

fn dr_courtFloor_frag_main(vGroundWorld: vec3<f32>) -> dr_courtFloor_frag_FragmentOutput {
    dr_courtFloor_frag_vGroundWorld_1 = vGroundWorld;
    dr_courtFloor_frag_main_1();
    let _e19 = dr_courtFloor_frag_drColor;
    return dr_courtFloor_frag_FragmentOutput(_e19);
}
`},{uniforms:[{name:"uTime",type:"float"},{name:"uSize",type:"float"},{name:"uPixelRatio",type:"float"},{name:"uVolume",type:"vec3"},{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"drViewportSize",type:"vec2"}],textures:[],inputs:[{name:"drPointPosition",type:"vec3"},{name:"drPointCorner",type:"vec2"},{name:"aSeed",type:"float"}],outputs:[{name:"drSpriteUV",type:"vec2",read:"dr_courtDust_vertResult.dr_courtDust_vert_drSpriteUV"},{name:"vAlpha",type:"float",read:"dr_courtDust_vertResult.dr_courtDust_vert_vAlpha"},{name:"vSeed",type:"float",read:"dr_courtDust_vertResult.dr_courtDust_vert_vSeed"}],wgsl:`fn dr_courtDust_vert(arg_uTime: f32, arg_uSize: f32, arg_uPixelRatio: f32, arg_uVolume: vec3f, arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_drViewportSize: vec2f, in_drPointPosition: vec3f, in_drPointCorner: vec2f, in_aSeed: f32) -> vec4f {
dr_courtDust_vert_global = dr_courtDust_vert_DrInputs(arg_uTime, arg_uSize, arg_uPixelRatio, arg_uVolume, arg_modelViewMatrix, arg_projectionMatrix, arg_drViewportSize);
dr_courtDust_vertResult = dr_courtDust_vert_main(in_drPointPosition, in_drPointCorner, in_aSeed);
return dr_courtDust_vertResult.dr_courtDust_vert_gl_Position;
}
var<private> dr_courtDust_vertResult: dr_courtDust_vert_VertexOutput;
struct dr_courtDust_vert_DrInputs {
    uTime: f32,
    uSize: f32,
    uPixelRatio: f32,
    uVolume: vec3<f32>,
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    drViewportSize: vec2<f32>,
}

struct dr_courtDust_vert_VertexOutput {
    dr_courtDust_vert_drSpriteUV: vec2<f32>,
    dr_courtDust_vert_vAlpha: f32,
    dr_courtDust_vert_vSeed: f32,
    dr_courtDust_vert_gl_Position: vec4<f32>,
}

var<private> dr_courtDust_vert_drPointPosition_1: vec3<f32>;
var<private> dr_courtDust_vert_drPointCorner_1: vec2<f32>;
var<private> dr_courtDust_vert_aSeed_1: f32;
var<private> dr_courtDust_vert_drSpriteUV: vec2<f32>;
var<private> dr_courtDust_vert_vAlpha: f32;
var<private> dr_courtDust_vert_vSeed: f32;
var<private> dr_courtDust_vert_global: dr_courtDust_vert_DrInputs;
var<private> dr_courtDust_vert_drDiameter: f32;
var<private> dr_courtDust_vert_gl_Position: vec4<f32>;

fn dr_courtDust_vert_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e23 = x_1;
    let _e24 = x_1;
    return (_e23 - (floor((_e24 * 0.0034602077f)) * 289f));
}

fn dr_courtDust_vert_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e23 = x_3;
    let _e24 = x_3;
    return (_e23 - (floor((_e24 * 0.0034602077f)) * 289f));
}

fn dr_courtDust_vert_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e23 = x_5;
    let _e29 = x_5;
    let _e31 = dr_courtDust_vert_mod289v4_((((_e23 * 34f) + vec4(1f)) * _e29));
    return _e31;
}

fn dr_courtDust_vert_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e25 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e25));
}

fn dr_courtDust_vert_snoise(v: vec3<f32>) -> f32 {
    var v_1: vec3<f32>;
    var C: vec2<f32> = vec2<f32>(0.16666667f, 0.33333334f);
    var D: vec4<f32> = vec4<f32>(0f, 0.5f, 1f, 2f);
    var i: vec3<f32>;
    var x0_: vec3<f32>;
    var g: vec3<f32>;
    var l: vec3<f32>;
    var i1_: vec3<f32>;
    var i2_: vec3<f32>;
    var x1_: vec3<f32>;
    var x2_: vec3<f32>;
    var x3_: vec3<f32>;
    var p: vec4<f32>;
    var n: f32 = 0.14285715f;
    var ns: vec3<f32>;
    var j: vec4<f32>;
    var x_6: vec4<f32>;
    var y: vec4<f32>;
    var x_7: vec4<f32>;
    var y_1: vec4<f32>;
    var h: vec4<f32>;
    var b0_: vec4<f32>;
    var b1_: vec4<f32>;
    var s0_: vec4<f32>;
    var s1_: vec4<f32>;
    var sh: vec4<f32>;
    var a0_: vec4<f32>;
    var a1_: vec4<f32>;
    var p0_: vec3<f32>;
    var p1_: vec3<f32>;
    var p2_: vec3<f32>;
    var p3_: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e37 = v_1;
    let _e38 = v_1;
    let _e39 = C;
    i = floor((_e37 + vec3(dot(_e38, _e39.yyy))));
    let _e46 = v_1;
    let _e47 = i;
    let _e49 = i;
    let _e50 = C;
    x0_ = ((_e46 - _e47) + vec3(dot(_e49, _e50.xxx)));
    let _e56 = x0_;
    let _e58 = x0_;
    g = step(_e56.yzx, _e58.xyz);
    let _e63 = g;
    l = (vec3(1f) - _e63);
    let _e67 = g;
    let _e69 = l;
    i1_ = min(_e67.xyz, _e69.zxy);
    let _e73 = g;
    let _e75 = l;
    i2_ = max(_e73.xyz, _e75.zxy);
    let _e79 = x0_;
    let _e80 = i1_;
    let _e82 = C;
    x1_ = ((_e79 - _e80) + _e82.xxx);
    let _e86 = x0_;
    let _e87 = i2_;
    let _e89 = C;
    x2_ = ((_e86 - _e87) + _e89.yyy);
    let _e93 = x0_;
    let _e94 = D;
    x3_ = (_e93 - _e94.yyy);
    let _e98 = i;
    let _e99 = dr_courtDust_vert_mod289v3_(_e98);
    i = _e99;
    let _e100 = i;
    let _e103 = i1_;
    let _e105 = i2_;
    let _e111 = dr_courtDust_vert_permute289_((vec4(_e100.z) + vec4<f32>(0f, _e103.z, _e105.z, 1f)));
    let _e112 = i;
    let _e117 = i1_;
    let _e119 = i2_;
    let _e124 = dr_courtDust_vert_permute289_(((_e111 + vec4(_e112.y)) + vec4<f32>(0f, _e117.y, _e119.y, 1f)));
    let _e125 = i;
    let _e130 = i1_;
    let _e132 = i2_;
    let _e137 = dr_courtDust_vert_permute289_(((_e124 + vec4(_e125.x)) + vec4<f32>(0f, _e130.x, _e132.x, 1f)));
    p = _e137;
    let _e141 = n;
    let _e142 = D;
    let _e145 = D;
    ns = ((_e141 * _e142.wyz) - _e145.xzx);
    let _e149 = p;
    let _e151 = p;
    let _e152 = ns;
    let _e155 = ns;
    j = (_e149 - (49f * floor(((_e151 * _e152.z) * _e155.z))));
    let _e162 = j;
    let _e163 = ns;
    x_6 = floor((_e162 * _e163.z));
    let _e168 = j;
    let _e170 = x_6;
    y = floor((_e168 - (7f * _e170)));
    let _e175 = x_6;
    let _e176 = ns;
    let _e179 = ns;
    x_7 = ((_e175 * _e176.x) + _e179.yyyy);
    let _e183 = y;
    let _e184 = ns;
    let _e187 = ns;
    y_1 = ((_e183 * _e184.x) + _e187.yyyy);
    let _e192 = x_7;
    let _e196 = y_1;
    h = ((vec4(1f) - abs(_e192)) - abs(_e196));
    let _e200 = x_7;
    let _e201 = _e200.xy;
    let _e202 = y_1;
    let _e203 = _e202.xy;
    b0_ = vec4<f32>(_e201.x, _e201.y, _e203.x, _e203.y);
    let _e210 = x_7;
    let _e211 = _e210.zw;
    let _e212 = y_1;
    let _e213 = _e212.zw;
    b1_ = vec4<f32>(_e211.x, _e211.y, _e213.x, _e213.y);
    let _e220 = b0_;
    s0_ = ((floor(_e220) * 2f) + vec4(1f));
    let _e228 = b1_;
    s1_ = ((floor(_e228) * 2f) + vec4(1f));
    let _e236 = h;
    sh = -(step(_e236, vec4(0f)));
    let _e242 = b0_;
    let _e244 = s0_;
    let _e246 = sh;
    a0_ = (_e242.xzyw + (_e244.xzyw * _e246.xxyy));
    let _e251 = b1_;
    let _e253 = s1_;
    let _e255 = sh;
    a1_ = (_e251.xzyw + (_e253.xzyw * _e255.zzww));
    let _e260 = a0_;
    let _e261 = _e260.xy;
    let _e262 = h;
    p0_ = vec3<f32>(_e261.x, _e261.y, _e262.x);
    let _e268 = a0_;
    let _e269 = _e268.zw;
    let _e270 = h;
    p1_ = vec3<f32>(_e269.x, _e269.y, _e270.y);
    let _e276 = a1_;
    let _e277 = _e276.xy;
    let _e278 = h;
    p2_ = vec3<f32>(_e277.x, _e277.y, _e278.z);
    let _e284 = a1_;
    let _e285 = _e284.zw;
    let _e286 = h;
    p3_ = vec3<f32>(_e285.x, _e285.y, _e286.w);
    let _e292 = p0_;
    let _e293 = p0_;
    let _e295 = p1_;
    let _e296 = p1_;
    let _e298 = p2_;
    let _e299 = p2_;
    let _e301 = p3_;
    let _e302 = p3_;
    let _e305 = dr_courtDust_vert_taylorInvSqrt4_(vec4<f32>(dot(_e292, _e293), dot(_e295, _e296), dot(_e298, _e299), dot(_e301, _e302)));
    norm = _e305;
    let _e307 = p0_;
    let _e308 = norm;
    p0_ = (_e307 * _e308.x);
    let _e311 = p1_;
    let _e312 = norm;
    p1_ = (_e311 * _e312.y);
    let _e315 = p2_;
    let _e316 = norm;
    p2_ = (_e315 * _e316.z);
    let _e319 = p3_;
    let _e320 = norm;
    p3_ = (_e319 * _e320.w);
    let _e324 = x0_;
    let _e325 = x0_;
    let _e327 = x1_;
    let _e328 = x1_;
    let _e330 = x2_;
    let _e331 = x2_;
    let _e333 = x3_;
    let _e334 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e324, _e325), dot(_e327, _e328), dot(_e330, _e331), dot(_e333, _e334))), vec4(0f));
    let _e343 = m;
    let _e344 = m;
    m = (_e343 * _e344);
    let _e347 = m;
    let _e348 = m;
    let _e350 = p0_;
    let _e351 = x0_;
    let _e353 = p1_;
    let _e354 = x1_;
    let _e356 = p2_;
    let _e357 = x2_;
    let _e359 = p3_;
    let _e360 = x3_;
    return (42f * dot((_e347 * _e348), vec4<f32>(dot(_e350, _e351), dot(_e353, _e354), dot(_e356, _e357), dot(_e359, _e360))));
}

fn dr_courtDust_vert_curlNoise(p_1: vec3<f32>) -> vec3<f32> {
    var p_2: vec3<f32>;
    var e: f32 = 0.12f;
    var dx: vec3<f32>;
    var dy: vec3<f32>;
    var dz: vec3<f32>;
    var x0_1: f32;
    var x1_1: f32;
    var y0_: f32;
    var y1_: f32;
    var z0_: f32;
    var z1_: f32;
    var pb: vec3<f32>;
    var bx0_: f32;
    var bx1_: f32;
    var by0_: f32;
    var by1_: f32;
    var bz0_: f32;
    var bz1_: f32;
    var inv: f32;
    var grad1_: vec3<f32>;
    var grad2_: vec3<f32>;

    p_2 = p_1;
    let _e25 = e;
    dx = vec3<f32>(_e25, 0f, 0f);
    let _e31 = e;
    dy = vec3<f32>(0f, _e31, 0f);
    let _e37 = e;
    dz = vec3<f32>(0f, 0f, _e37);
    let _e40 = p_2;
    let _e41 = dx;
    let _e43 = dr_courtDust_vert_snoise((_e40 - _e41));
    x0_1 = _e43;
    let _e45 = p_2;
    let _e46 = dx;
    let _e48 = dr_courtDust_vert_snoise((_e45 + _e46));
    x1_1 = _e48;
    let _e50 = p_2;
    let _e51 = dy;
    let _e53 = dr_courtDust_vert_snoise((_e50 - _e51));
    y0_ = _e53;
    let _e55 = p_2;
    let _e56 = dy;
    let _e58 = dr_courtDust_vert_snoise((_e55 + _e56));
    y1_ = _e58;
    let _e60 = p_2;
    let _e61 = dz;
    let _e63 = dr_courtDust_vert_snoise((_e60 - _e61));
    z0_ = _e63;
    let _e65 = p_2;
    let _e66 = dz;
    let _e68 = dr_courtDust_vert_snoise((_e65 + _e66));
    z1_ = _e68;
    let _e70 = p_2;
    pb = (_e70 + vec3<f32>(31.416f, 47.853f, 12.793f));
    let _e77 = pb;
    let _e78 = dx;
    let _e80 = dr_courtDust_vert_snoise((_e77 - _e78));
    bx0_ = _e80;
    let _e82 = pb;
    let _e83 = dx;
    let _e85 = dr_courtDust_vert_snoise((_e82 + _e83));
    bx1_ = _e85;
    let _e87 = pb;
    let _e88 = dy;
    let _e90 = dr_courtDust_vert_snoise((_e87 - _e88));
    by0_ = _e90;
    let _e92 = pb;
    let _e93 = dy;
    let _e95 = dr_courtDust_vert_snoise((_e92 + _e93));
    by1_ = _e95;
    let _e97 = pb;
    let _e98 = dz;
    let _e100 = dr_courtDust_vert_snoise((_e97 - _e98));
    bz0_ = _e100;
    let _e102 = pb;
    let _e103 = dz;
    let _e105 = dr_courtDust_vert_snoise((_e102 + _e103));
    bz1_ = _e105;
    let _e109 = e;
    inv = (1f / (2f * _e109));
    let _e113 = x1_1;
    let _e114 = x0_1;
    let _e116 = y1_;
    let _e117 = y0_;
    let _e119 = z1_;
    let _e120 = z0_;
    let _e123 = inv;
    grad1_ = (vec3<f32>((_e113 - _e114), (_e116 - _e117), (_e119 - _e120)) * _e123);
    let _e126 = bx1_;
    let _e127 = bx0_;
    let _e129 = by1_;
    let _e130 = by0_;
    let _e132 = bz1_;
    let _e133 = bz0_;
    let _e136 = inv;
    grad2_ = (vec3<f32>((_e126 - _e127), (_e129 - _e130), (_e132 - _e133)) * _e136);
    let _e139 = grad1_;
    let _e140 = grad2_;
    return normalize((cross(_e139, _e140) + vec3(0.00001f)));
}

fn dr_courtDust_vert_drPointCenter() {
    var p_3: vec3<f32>;
    var t: f32;
    var mv: vec4<f32>;
    var dist: f32;
    var twinkle: f32;

    let _e21 = dr_courtDust_vert_aSeed_1;
    dr_courtDust_vert_vSeed = _e21;
    let _e22 = dr_courtDust_vert_drPointPosition_1;
    p_3 = _e22;
    let _e24 = dr_courtDust_vert_global.uTime;
    let _e26 = dr_courtDust_vert_aSeed_1;
    t = (_e24 * (0.05f + (_e26 * 0.06f)));
    let _e33 = p_3;
    let _e35 = dr_courtDust_vert_global.uTime;
    let _e37 = dr_courtDust_vert_aSeed_1;
    let _e41 = (_e35 * (0.12f + (_e37 * 0.25f)));
    let _e42 = dr_courtDust_vert_global.uVolume;
    p_3.y = (_e33.y + (_e41 - (floor((_e41 / _e42.y)) * _e42.y)));
    let _e50 = p_3;
    let _e52 = dr_courtDust_vert_global.uVolume;
    p_3.y = (_e50.y - (floor((_e50.y / _e52.y)) * _e52.y));
    let _e58 = p_3;
    let _e59 = p_3;
    let _e63 = t;
    let _e67 = dr_courtDust_vert_curlNoise(((_e59 * 0.06f) + vec3<f32>(0f, _e63, 0f)));
    p_3 = (_e58 + (_e67 * 1.35f));
    let _e71 = dr_courtDust_vert_global.modelViewMatrix;
    let _e72 = p_3;
    mv = (_e71 * vec4<f32>(_e72.x, _e72.y, _e72.z, 1f));
    let _e80 = mv;
    dist = -(_e80.z);
    let _e86 = dr_courtDust_vert_global.uTime;
    let _e88 = dr_courtDust_vert_aSeed_1;
    let _e93 = dr_courtDust_vert_aSeed_1;
    twinkle = (0.55f + (0.45f * sin(((_e86 * (1.1f + (_e88 * 2.6f))) + (_e93 * 40f)))));
    let _e101 = twinkle;
    let _e104 = dist;
    let _e109 = dist;
    dr_courtDust_vert_vAlpha = ((_e101 * smoothstep(90f, 12f, _e104)) * smoothstep(0.5f, 4f, _e109));
    let _e113 = dr_courtDust_vert_global.projectionMatrix;
    let _e114 = mv;
    dr_courtDust_vert_gl_Position = (_e113 * _e114);
    let _e116 = dr_courtDust_vert_global.uSize;
    let _e117 = dr_courtDust_vert_global.uPixelRatio;
    let _e120 = dr_courtDust_vert_aSeed_1;
    let _e125 = dist;
    dr_courtDust_vert_drDiameter = (((_e116 * _e117) * (0.35f + (_e120 * 0.9f))) / max(_e125, 1f));
    return;
}

fn dr_courtDust_vert_main_1() {
    dr_courtDust_vert_drPointCenter();
    let _e23 = dr_courtDust_vert_drPointCorner_1;
    let _e27 = dr_courtDust_vert_drPointCorner_1;
    dr_courtDust_vert_drSpriteUV = vec2<f32>((0.5f + _e23.x), (0.5f - _e27.y));
    let _e31 = dr_courtDust_vert_gl_Position;
    let _e34 = dr_courtDust_vert_gl_Position;
    let _e37 = dr_courtDust_vert_gl_Position;
    let _e40 = dr_courtDust_vert_gl_Position;
    if ((abs(_e31.x) <= _e34.w) && (abs(_e37.y) <= _e40.w)) {
        let _e44 = dr_courtDust_vert_gl_Position;
        let _e46 = dr_courtDust_vert_gl_Position;
        let _e49 = dr_courtDust_vert_drPointCorner_1;
        let _e52 = dr_courtDust_vert_drDiameter;
        let _e55 = dr_courtDust_vert_global.drViewportSize;
        let _e57 = dr_courtDust_vert_gl_Position;
        let _e60 = (_e46.xy + ((((2f * _e49) * max(1f, _e52)) / _e55) * _e57.w));
        dr_courtDust_vert_gl_Position.x = _e60.x;
        dr_courtDust_vert_gl_Position.y = _e60.y;
        return;
    } else {
        dr_courtDust_vert_gl_Position = vec4<f32>(2f, 2f, 2f, 1f);
        return;
    }
}

fn dr_courtDust_vert_main(drPointPosition: vec3<f32>, drPointCorner: vec2<f32>, aSeed: f32) -> dr_courtDust_vert_VertexOutput {
    dr_courtDust_vert_drPointPosition_1 = drPointPosition;
    dr_courtDust_vert_drPointCorner_1 = drPointCorner;
    dr_courtDust_vert_aSeed_1 = aSeed;
    dr_courtDust_vert_main_1();
    let _e35 = dr_courtDust_vert_drSpriteUV;
    let _e37 = dr_courtDust_vert_vAlpha;
    let _e39 = dr_courtDust_vert_vSeed;
    let _e41 = dr_courtDust_vert_gl_Position;
    return dr_courtDust_vert_VertexOutput(_e35, _e37, _e39, _e41);
}
`},{uniforms:[{name:"uAmount",type:"float"}],textures:[],inputs:[{name:"drSpriteUV",type:"vec2"},{name:"vAlpha",type:"float"},{name:"vSeed",type:"float"}],outputs:[],wgsl:`fn dr_courtDust_frag(arg_uAmount: f32, in_drSpriteUV: vec2f, in_vAlpha: f32, in_vSeed: f32) -> vec4f {
dr_courtDust_frag_global = dr_courtDust_frag_DrInputs(arg_uAmount);
let drResult = dr_courtDust_frag_main(in_drSpriteUV, in_vAlpha, in_vSeed);
return drResult.dr_courtDust_frag_drColor;
}
struct dr_courtDust_frag_DrInputs {
    uAmount: f32,
}

struct dr_courtDust_frag_FragmentOutput {
    dr_courtDust_frag_drColor: vec4<f32>,
}

var<private> dr_courtDust_frag_drSpriteUV_1: vec2<f32>;
var<private> dr_courtDust_frag_vAlpha_1: f32;
var<private> dr_courtDust_frag_vSeed_1: f32;
var<private> dr_courtDust_frag_drColor: vec4<f32>;
var<private> dr_courtDust_frag_global: dr_courtDust_frag_DrInputs;

fn dr_courtDust_frag_main_1() {
    var uv: vec2<f32>;
    var d: f32;
    var mask: f32;
    var tint: vec3<f32>;
    var a: f32;

    let _e6 = dr_courtDust_frag_drSpriteUV_1;
    uv = (_e6 - vec2(0.5f));
    let _e11 = uv;
    d = length(_e11);
    let _e14 = d;
    if (_e14 > 0.5f) {
        discard;
    }
    let _e19 = d;
    mask = smoothstep(0.5f, 0.02f, _e19);
    let _e30 = dr_courtDust_frag_vSeed_1;
    tint = mix(vec3<f32>(1f, 0.93f, 0.78f), vec3<f32>(0.78f, 0.9f, 1f), vec3(_e30));
    let _e34 = mask;
    let _e35 = dr_courtDust_frag_vAlpha_1;
    let _e37 = dr_courtDust_frag_global.uAmount;
    a = (((_e34 * _e35) * _e37) * 0.3f);
    let _e42 = a;
    if (_e42 < 0.002f) {
        discard;
    }
    let _e45 = tint;
    let _e46 = a;
    dr_courtDust_frag_drColor = vec4<f32>(_e45.x, _e45.y, _e45.z, _e46);
    return;
}

fn dr_courtDust_frag_main(drSpriteUV: vec2<f32>, vAlpha: f32, vSeed: f32) -> dr_courtDust_frag_FragmentOutput {
    dr_courtDust_frag_drSpriteUV_1 = drSpriteUV;
    dr_courtDust_frag_vAlpha_1 = vAlpha;
    dr_courtDust_frag_vSeed_1 = vSeed;
    dr_courtDust_frag_main_1();
    let _e17 = dr_courtDust_frag_drColor;
    return dr_courtDust_frag_FragmentOutput(_e17);
}
`},{uniforms:[{name:"uFloorColor",type:"vec3"},{name:"uFloorTint",type:"vec3"},{name:"uSheen",type:"float"},{name:"uPool",type:"float"},{name:"drFloorColor",type:"vec3"},{name:"drRoughness",type:"float"}],textures:[],inputs:[{name:"vGroundWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_courtFloor_frag(arg_uFloorColor: vec3f, arg_uFloorTint: vec3f, arg_uSheen: f32, arg_uPool: f32, arg_drFloorColor: vec3f, arg_drRoughness: f32, in_vGroundWorld: vec3f) -> vec4f {
dr_courtFloor_frag_global = dr_courtFloor_frag_DrInputs(arg_uFloorColor, arg_uFloorTint, arg_uSheen, arg_uPool, arg_drFloorColor, arg_drRoughness);
let drResult = dr_courtFloor_frag_main(in_vGroundWorld);
return drResult.dr_courtFloor_frag_drColor;
}
struct dr_courtFloor_frag_DrInputs {
    uFloorColor: vec3<f32>,
    uFloorTint: vec3<f32>,
    uSheen: f32,
    uPool: f32,
    drFloorColor: vec3<f32>,
    drRoughness: f32,
}

struct dr_courtFloor_frag_FragmentOutput {
    dr_courtFloor_frag_drColor: vec4<f32>,
}

var<private> dr_courtFloor_frag_vGroundWorld_1: vec3<f32>;
var<private> dr_courtFloor_frag_drColor: vec4<f32>;
var<private> dr_courtFloor_frag_global: dr_courtFloor_frag_DrInputs;

fn dr_courtFloor_frag_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e16 = x_1;
    let _e17 = x_1;
    return (_e16 - (floor((_e17 * 0.0034602077f)) * 289f));
}

fn dr_courtFloor_frag_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e16 = x_3;
    let _e17 = x_3;
    return (_e16 - (floor((_e17 * 0.0034602077f)) * 289f));
}

fn dr_courtFloor_frag_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e16 = x_5;
    let _e22 = x_5;
    let _e24 = dr_courtFloor_frag_mod289v4_((((_e16 * 34f) + vec4(1f)) * _e22));
    return _e24;
}

fn dr_courtFloor_frag_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e18 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e18));
}

fn dr_courtFloor_frag_snoise(v: vec3<f32>) -> f32 {
    var v_1: vec3<f32>;
    var C: vec2<f32> = vec2<f32>(0.16666667f, 0.33333334f);
    var D: vec4<f32> = vec4<f32>(0f, 0.5f, 1f, 2f);
    var i: vec3<f32>;
    var x0_: vec3<f32>;
    var g: vec3<f32>;
    var l: vec3<f32>;
    var i1_: vec3<f32>;
    var i2_: vec3<f32>;
    var x1_: vec3<f32>;
    var x2_: vec3<f32>;
    var x3_: vec3<f32>;
    var p: vec4<f32>;
    var n: f32 = 0.14285715f;
    var ns: vec3<f32>;
    var j: vec4<f32>;
    var x_6: vec4<f32>;
    var y: vec4<f32>;
    var x_7: vec4<f32>;
    var y_1: vec4<f32>;
    var h: vec4<f32>;
    var b0_: vec4<f32>;
    var b1_: vec4<f32>;
    var s0_: vec4<f32>;
    var s1_: vec4<f32>;
    var sh: vec4<f32>;
    var a0_: vec4<f32>;
    var a1_: vec4<f32>;
    var p0_: vec3<f32>;
    var p1_: vec3<f32>;
    var p2_: vec3<f32>;
    var p3_: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e30 = v_1;
    let _e31 = v_1;
    let _e32 = C;
    i = floor((_e30 + vec3(dot(_e31, _e32.yyy))));
    let _e39 = v_1;
    let _e40 = i;
    let _e42 = i;
    let _e43 = C;
    x0_ = ((_e39 - _e40) + vec3(dot(_e42, _e43.xxx)));
    let _e49 = x0_;
    let _e51 = x0_;
    g = step(_e49.yzx, _e51.xyz);
    let _e56 = g;
    l = (vec3(1f) - _e56);
    let _e60 = g;
    let _e62 = l;
    i1_ = min(_e60.xyz, _e62.zxy);
    let _e66 = g;
    let _e68 = l;
    i2_ = max(_e66.xyz, _e68.zxy);
    let _e72 = x0_;
    let _e73 = i1_;
    let _e75 = C;
    x1_ = ((_e72 - _e73) + _e75.xxx);
    let _e79 = x0_;
    let _e80 = i2_;
    let _e82 = C;
    x2_ = ((_e79 - _e80) + _e82.yyy);
    let _e86 = x0_;
    let _e87 = D;
    x3_ = (_e86 - _e87.yyy);
    let _e91 = i;
    let _e92 = dr_courtFloor_frag_mod289v3_(_e91);
    i = _e92;
    let _e93 = i;
    let _e96 = i1_;
    let _e98 = i2_;
    let _e104 = dr_courtFloor_frag_permute289_((vec4(_e93.z) + vec4<f32>(0f, _e96.z, _e98.z, 1f)));
    let _e105 = i;
    let _e110 = i1_;
    let _e112 = i2_;
    let _e117 = dr_courtFloor_frag_permute289_(((_e104 + vec4(_e105.y)) + vec4<f32>(0f, _e110.y, _e112.y, 1f)));
    let _e118 = i;
    let _e123 = i1_;
    let _e125 = i2_;
    let _e130 = dr_courtFloor_frag_permute289_(((_e117 + vec4(_e118.x)) + vec4<f32>(0f, _e123.x, _e125.x, 1f)));
    p = _e130;
    let _e134 = n;
    let _e135 = D;
    let _e138 = D;
    ns = ((_e134 * _e135.wyz) - _e138.xzx);
    let _e142 = p;
    let _e144 = p;
    let _e145 = ns;
    let _e148 = ns;
    j = (_e142 - (49f * floor(((_e144 * _e145.z) * _e148.z))));
    let _e155 = j;
    let _e156 = ns;
    x_6 = floor((_e155 * _e156.z));
    let _e161 = j;
    let _e163 = x_6;
    y = floor((_e161 - (7f * _e163)));
    let _e168 = x_6;
    let _e169 = ns;
    let _e172 = ns;
    x_7 = ((_e168 * _e169.x) + _e172.yyyy);
    let _e176 = y;
    let _e177 = ns;
    let _e180 = ns;
    y_1 = ((_e176 * _e177.x) + _e180.yyyy);
    let _e185 = x_7;
    let _e189 = y_1;
    h = ((vec4(1f) - abs(_e185)) - abs(_e189));
    let _e193 = x_7;
    let _e194 = _e193.xy;
    let _e195 = y_1;
    let _e196 = _e195.xy;
    b0_ = vec4<f32>(_e194.x, _e194.y, _e196.x, _e196.y);
    let _e203 = x_7;
    let _e204 = _e203.zw;
    let _e205 = y_1;
    let _e206 = _e205.zw;
    b1_ = vec4<f32>(_e204.x, _e204.y, _e206.x, _e206.y);
    let _e213 = b0_;
    s0_ = ((floor(_e213) * 2f) + vec4(1f));
    let _e221 = b1_;
    s1_ = ((floor(_e221) * 2f) + vec4(1f));
    let _e229 = h;
    sh = -(step(_e229, vec4(0f)));
    let _e235 = b0_;
    let _e237 = s0_;
    let _e239 = sh;
    a0_ = (_e235.xzyw + (_e237.xzyw * _e239.xxyy));
    let _e244 = b1_;
    let _e246 = s1_;
    let _e248 = sh;
    a1_ = (_e244.xzyw + (_e246.xzyw * _e248.zzww));
    let _e253 = a0_;
    let _e254 = _e253.xy;
    let _e255 = h;
    p0_ = vec3<f32>(_e254.x, _e254.y, _e255.x);
    let _e261 = a0_;
    let _e262 = _e261.zw;
    let _e263 = h;
    p1_ = vec3<f32>(_e262.x, _e262.y, _e263.y);
    let _e269 = a1_;
    let _e270 = _e269.xy;
    let _e271 = h;
    p2_ = vec3<f32>(_e270.x, _e270.y, _e271.z);
    let _e277 = a1_;
    let _e278 = _e277.zw;
    let _e279 = h;
    p3_ = vec3<f32>(_e278.x, _e278.y, _e279.w);
    let _e285 = p0_;
    let _e286 = p0_;
    let _e288 = p1_;
    let _e289 = p1_;
    let _e291 = p2_;
    let _e292 = p2_;
    let _e294 = p3_;
    let _e295 = p3_;
    let _e298 = dr_courtFloor_frag_taylorInvSqrt4_(vec4<f32>(dot(_e285, _e286), dot(_e288, _e289), dot(_e291, _e292), dot(_e294, _e295)));
    norm = _e298;
    let _e300 = p0_;
    let _e301 = norm;
    p0_ = (_e300 * _e301.x);
    let _e304 = p1_;
    let _e305 = norm;
    p1_ = (_e304 * _e305.y);
    let _e308 = p2_;
    let _e309 = norm;
    p2_ = (_e308 * _e309.z);
    let _e312 = p3_;
    let _e313 = norm;
    p3_ = (_e312 * _e313.w);
    let _e317 = x0_;
    let _e318 = x0_;
    let _e320 = x1_;
    let _e321 = x1_;
    let _e323 = x2_;
    let _e324 = x2_;
    let _e326 = x3_;
    let _e327 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e317, _e318), dot(_e320, _e321), dot(_e323, _e324), dot(_e326, _e327))), vec4(0f));
    let _e336 = m;
    let _e337 = m;
    m = (_e336 * _e337);
    let _e340 = m;
    let _e341 = m;
    let _e343 = p0_;
    let _e344 = x0_;
    let _e346 = p1_;
    let _e347 = x1_;
    let _e349 = p2_;
    let _e350 = x2_;
    let _e352 = p3_;
    let _e353 = x3_;
    return (42f * dot((_e340 * _e341), vec4<f32>(dot(_e343, _e344), dot(_e346, _e347), dot(_e349, _e350), dot(_e352, _e353))));
}

fn dr_courtFloor_frag_snoise01_(p_1: vec3<f32>) -> f32 {
    var p_2: vec3<f32>;

    p_2 = p_1;
    let _e16 = p_2;
    let _e17 = dr_courtFloor_frag_snoise(_e16);
    return ((_e17 * 0.5f) + 0.5f);
}

fn dr_courtFloor_frag_fbm3_(p_3: vec3<f32>) -> f32 {
    var p_4: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_4 = p_3;
    loop {
        let _e22 = i_1;
        if !((_e22 < 3i)) {
            break;
        }
        {
            let _e29 = v_2;
            let _e30 = a;
            let _e31 = p_4;
            let _e32 = dr_courtFloor_frag_snoise(_e31);
            v_2 = (_e29 + (_e30 * _e32));
            let _e35 = p_4;
            p_4 = (_e35 * 2.02f);
            let _e38 = a;
            a = (_e38 * 0.5f);
        }
        continuing {
            let _e26 = i_1;
            i_1 = (_e26 + 1i);
        }
    }
    let _e41 = v_2;
    return _e41;
}

fn dr_courtFloor_frag_main_1() {
    var diffuseColor: vec4<f32>;
    var roughnessFactor: f32;
    var wp: vec3<f32>;
    var macro_: f32;
    var tintMask: f32;
    var base: vec3<f32>;
    var dist: f32;
    var pool: f32;
    var polish: f32;

    let _e14 = dr_courtFloor_frag_global.drFloorColor;
    diffuseColor = vec4<f32>(_e14.x, _e14.y, _e14.z, 1f);
    let _e21 = dr_courtFloor_frag_global.drRoughness;
    roughnessFactor = _e21;
    {
        let _e23 = dr_courtFloor_frag_vGroundWorld_1;
        wp = _e23;
        let _e25 = wp;
        let _e28 = dr_courtFloor_frag_fbm3_((_e25 * 0.018f));
        macro_ = _e28;
        let _e33 = macro_;
        tintMask = smoothstep(-0.5f, 0.6f, _e33);
        let _e36 = dr_courtFloor_frag_global.uFloorColor;
        let _e37 = dr_courtFloor_frag_global.uFloorTint;
        let _e38 = tintMask;
        base = mix(_e36, _e37, vec3((_e38 * 0.5f)));
        let _e44 = base;
        let _e46 = wp;
        let _e52 = dr_courtFloor_frag_fbm3_(((_e46 * 0.09f) + vec3(11f)));
        base = (_e44 * (1f + (_e52 * 0.05f)));
        let _e57 = base;
        let _e59 = wp;
        let _e62 = dr_courtFloor_frag_snoise01_((_e59 * 0.7f));
        base = (_e57 * (1f + ((_e62 - 0.5f) * 0.06f)));
        let _e69 = diffuseColor;
        let _e71 = diffuseColor;
        let _e73 = base;
        let _e74 = (_e71.xyz * _e73);
        diffuseColor.x = _e74.x;
        diffuseColor.y = _e74.y;
        diffuseColor.z = _e74.z;
        let _e81 = wp;
        dist = length(_e81.xz);
        let _e88 = dist;
        let _e90 = dr_courtFloor_frag_global.uPool;
        pool = mix(1f, smoothstep(40f, 5f, _e88), clamp(_e90, 0f, 1f));
        let _e96 = diffuseColor;
        let _e98 = diffuseColor;
        let _e102 = pool;
        let _e104 = (_e98.xyz * mix(0.18f, 1f, _e102));
        diffuseColor.x = _e104.x;
        diffuseColor.y = _e104.y;
        diffuseColor.z = _e104.z;
    }
    {
        let _e113 = dr_courtFloor_frag_vGroundWorld_1;
        let _e119 = dr_courtFloor_frag_fbm3_(((_e113 * 0.06f) + vec3(3f)));
        polish = smoothstep(0.3f, 0.85f, ((_e119 * 0.5f) + 0.5f));
        let _e126 = roughnessFactor;
        let _e129 = polish;
        let _e130 = dr_courtFloor_frag_global.uSheen;
        roughnessFactor = (_e126 * mix(1f, 0.45f, (_e129 * clamp(_e130, 0f, 1f))));
    }
    let _e137 = diffuseColor;
    let _e138 = _e137.xyz;
    let _e139 = roughnessFactor;
    dr_courtFloor_frag_drColor = vec4<f32>(_e138.x, _e138.y, _e138.z, _e139);
    return;
}

fn dr_courtFloor_frag_main(vGroundWorld: vec3<f32>) -> dr_courtFloor_frag_FragmentOutput {
    dr_courtFloor_frag_vGroundWorld_1 = vGroundWorld;
    dr_courtFloor_frag_main_1();
    let _e19 = dr_courtFloor_frag_drColor;
    return dr_courtFloor_frag_FragmentOutput(_e19);
}
`},{uniforms:[{name:"uFloorTint",type:"vec3"},{name:"uTexTint",type:"float"},{name:"uSheen",type:"float"},{name:"uPool",type:"float"},{name:"drFloorColor",type:"vec3"},{name:"drRoughness",type:"float"}],textures:[],inputs:[{name:"vGroundWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_courtFloor_frag(arg_uFloorTint: vec3f, arg_uTexTint: f32, arg_uSheen: f32, arg_uPool: f32, arg_drFloorColor: vec3f, arg_drRoughness: f32, in_vGroundWorld: vec3f) -> vec4f {
dr_courtFloor_frag_global = dr_courtFloor_frag_DrInputs(arg_uFloorTint, arg_uTexTint, arg_uSheen, arg_uPool, arg_drFloorColor, arg_drRoughness);
let drResult = dr_courtFloor_frag_main(in_vGroundWorld);
return drResult.dr_courtFloor_frag_drColor;
}
struct dr_courtFloor_frag_DrInputs {
    uFloorTint: vec3<f32>,
    uTexTint: f32,
    uSheen: f32,
    uPool: f32,
    drFloorColor: vec3<f32>,
    drRoughness: f32,
}

struct dr_courtFloor_frag_FragmentOutput {
    dr_courtFloor_frag_drColor: vec4<f32>,
}

var<private> dr_courtFloor_frag_vGroundWorld_1: vec3<f32>;
var<private> dr_courtFloor_frag_drColor: vec4<f32>;
var<private> dr_courtFloor_frag_global: dr_courtFloor_frag_DrInputs;

fn dr_courtFloor_frag_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e16 = x_1;
    let _e17 = x_1;
    return (_e16 - (floor((_e17 * 0.0034602077f)) * 289f));
}

fn dr_courtFloor_frag_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e16 = x_3;
    let _e17 = x_3;
    return (_e16 - (floor((_e17 * 0.0034602077f)) * 289f));
}

fn dr_courtFloor_frag_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e16 = x_5;
    let _e22 = x_5;
    let _e24 = dr_courtFloor_frag_mod289v4_((((_e16 * 34f) + vec4(1f)) * _e22));
    return _e24;
}

fn dr_courtFloor_frag_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e18 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e18));
}

fn dr_courtFloor_frag_snoise(v: vec3<f32>) -> f32 {
    var v_1: vec3<f32>;
    var C: vec2<f32> = vec2<f32>(0.16666667f, 0.33333334f);
    var D: vec4<f32> = vec4<f32>(0f, 0.5f, 1f, 2f);
    var i: vec3<f32>;
    var x0_: vec3<f32>;
    var g: vec3<f32>;
    var l: vec3<f32>;
    var i1_: vec3<f32>;
    var i2_: vec3<f32>;
    var x1_: vec3<f32>;
    var x2_: vec3<f32>;
    var x3_: vec3<f32>;
    var p: vec4<f32>;
    var n: f32 = 0.14285715f;
    var ns: vec3<f32>;
    var j: vec4<f32>;
    var x_6: vec4<f32>;
    var y: vec4<f32>;
    var x_7: vec4<f32>;
    var y_1: vec4<f32>;
    var h: vec4<f32>;
    var b0_: vec4<f32>;
    var b1_: vec4<f32>;
    var s0_: vec4<f32>;
    var s1_: vec4<f32>;
    var sh: vec4<f32>;
    var a0_: vec4<f32>;
    var a1_: vec4<f32>;
    var p0_: vec3<f32>;
    var p1_: vec3<f32>;
    var p2_: vec3<f32>;
    var p3_: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e30 = v_1;
    let _e31 = v_1;
    let _e32 = C;
    i = floor((_e30 + vec3(dot(_e31, _e32.yyy))));
    let _e39 = v_1;
    let _e40 = i;
    let _e42 = i;
    let _e43 = C;
    x0_ = ((_e39 - _e40) + vec3(dot(_e42, _e43.xxx)));
    let _e49 = x0_;
    let _e51 = x0_;
    g = step(_e49.yzx, _e51.xyz);
    let _e56 = g;
    l = (vec3(1f) - _e56);
    let _e60 = g;
    let _e62 = l;
    i1_ = min(_e60.xyz, _e62.zxy);
    let _e66 = g;
    let _e68 = l;
    i2_ = max(_e66.xyz, _e68.zxy);
    let _e72 = x0_;
    let _e73 = i1_;
    let _e75 = C;
    x1_ = ((_e72 - _e73) + _e75.xxx);
    let _e79 = x0_;
    let _e80 = i2_;
    let _e82 = C;
    x2_ = ((_e79 - _e80) + _e82.yyy);
    let _e86 = x0_;
    let _e87 = D;
    x3_ = (_e86 - _e87.yyy);
    let _e91 = i;
    let _e92 = dr_courtFloor_frag_mod289v3_(_e91);
    i = _e92;
    let _e93 = i;
    let _e96 = i1_;
    let _e98 = i2_;
    let _e104 = dr_courtFloor_frag_permute289_((vec4(_e93.z) + vec4<f32>(0f, _e96.z, _e98.z, 1f)));
    let _e105 = i;
    let _e110 = i1_;
    let _e112 = i2_;
    let _e117 = dr_courtFloor_frag_permute289_(((_e104 + vec4(_e105.y)) + vec4<f32>(0f, _e110.y, _e112.y, 1f)));
    let _e118 = i;
    let _e123 = i1_;
    let _e125 = i2_;
    let _e130 = dr_courtFloor_frag_permute289_(((_e117 + vec4(_e118.x)) + vec4<f32>(0f, _e123.x, _e125.x, 1f)));
    p = _e130;
    let _e134 = n;
    let _e135 = D;
    let _e138 = D;
    ns = ((_e134 * _e135.wyz) - _e138.xzx);
    let _e142 = p;
    let _e144 = p;
    let _e145 = ns;
    let _e148 = ns;
    j = (_e142 - (49f * floor(((_e144 * _e145.z) * _e148.z))));
    let _e155 = j;
    let _e156 = ns;
    x_6 = floor((_e155 * _e156.z));
    let _e161 = j;
    let _e163 = x_6;
    y = floor((_e161 - (7f * _e163)));
    let _e168 = x_6;
    let _e169 = ns;
    let _e172 = ns;
    x_7 = ((_e168 * _e169.x) + _e172.yyyy);
    let _e176 = y;
    let _e177 = ns;
    let _e180 = ns;
    y_1 = ((_e176 * _e177.x) + _e180.yyyy);
    let _e185 = x_7;
    let _e189 = y_1;
    h = ((vec4(1f) - abs(_e185)) - abs(_e189));
    let _e193 = x_7;
    let _e194 = _e193.xy;
    let _e195 = y_1;
    let _e196 = _e195.xy;
    b0_ = vec4<f32>(_e194.x, _e194.y, _e196.x, _e196.y);
    let _e203 = x_7;
    let _e204 = _e203.zw;
    let _e205 = y_1;
    let _e206 = _e205.zw;
    b1_ = vec4<f32>(_e204.x, _e204.y, _e206.x, _e206.y);
    let _e213 = b0_;
    s0_ = ((floor(_e213) * 2f) + vec4(1f));
    let _e221 = b1_;
    s1_ = ((floor(_e221) * 2f) + vec4(1f));
    let _e229 = h;
    sh = -(step(_e229, vec4(0f)));
    let _e235 = b0_;
    let _e237 = s0_;
    let _e239 = sh;
    a0_ = (_e235.xzyw + (_e237.xzyw * _e239.xxyy));
    let _e244 = b1_;
    let _e246 = s1_;
    let _e248 = sh;
    a1_ = (_e244.xzyw + (_e246.xzyw * _e248.zzww));
    let _e253 = a0_;
    let _e254 = _e253.xy;
    let _e255 = h;
    p0_ = vec3<f32>(_e254.x, _e254.y, _e255.x);
    let _e261 = a0_;
    let _e262 = _e261.zw;
    let _e263 = h;
    p1_ = vec3<f32>(_e262.x, _e262.y, _e263.y);
    let _e269 = a1_;
    let _e270 = _e269.xy;
    let _e271 = h;
    p2_ = vec3<f32>(_e270.x, _e270.y, _e271.z);
    let _e277 = a1_;
    let _e278 = _e277.zw;
    let _e279 = h;
    p3_ = vec3<f32>(_e278.x, _e278.y, _e279.w);
    let _e285 = p0_;
    let _e286 = p0_;
    let _e288 = p1_;
    let _e289 = p1_;
    let _e291 = p2_;
    let _e292 = p2_;
    let _e294 = p3_;
    let _e295 = p3_;
    let _e298 = dr_courtFloor_frag_taylorInvSqrt4_(vec4<f32>(dot(_e285, _e286), dot(_e288, _e289), dot(_e291, _e292), dot(_e294, _e295)));
    norm = _e298;
    let _e300 = p0_;
    let _e301 = norm;
    p0_ = (_e300 * _e301.x);
    let _e304 = p1_;
    let _e305 = norm;
    p1_ = (_e304 * _e305.y);
    let _e308 = p2_;
    let _e309 = norm;
    p2_ = (_e308 * _e309.z);
    let _e312 = p3_;
    let _e313 = norm;
    p3_ = (_e312 * _e313.w);
    let _e317 = x0_;
    let _e318 = x0_;
    let _e320 = x1_;
    let _e321 = x1_;
    let _e323 = x2_;
    let _e324 = x2_;
    let _e326 = x3_;
    let _e327 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e317, _e318), dot(_e320, _e321), dot(_e323, _e324), dot(_e326, _e327))), vec4(0f));
    let _e336 = m;
    let _e337 = m;
    m = (_e336 * _e337);
    let _e340 = m;
    let _e341 = m;
    let _e343 = p0_;
    let _e344 = x0_;
    let _e346 = p1_;
    let _e347 = x1_;
    let _e349 = p2_;
    let _e350 = x2_;
    let _e352 = p3_;
    let _e353 = x3_;
    return (42f * dot((_e340 * _e341), vec4<f32>(dot(_e343, _e344), dot(_e346, _e347), dot(_e349, _e350), dot(_e352, _e353))));
}

fn dr_courtFloor_frag_fbm3_(p_1: vec3<f32>) -> f32 {
    var p_2: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_2 = p_1;
    loop {
        let _e22 = i_1;
        if !((_e22 < 3i)) {
            break;
        }
        {
            let _e29 = v_2;
            let _e30 = a;
            let _e31 = p_2;
            let _e32 = dr_courtFloor_frag_snoise(_e31);
            v_2 = (_e29 + (_e30 * _e32));
            let _e35 = p_2;
            p_2 = (_e35 * 2.02f);
            let _e38 = a;
            a = (_e38 * 0.5f);
        }
        continuing {
            let _e26 = i_1;
            i_1 = (_e26 + 1i);
        }
    }
    let _e41 = v_2;
    return _e41;
}

fn dr_courtFloor_frag_main_1() {
    var diffuseColor: vec4<f32>;
    var roughnessFactor: f32;
    var wp: vec3<f32>;
    var tint: vec3<f32>;
    var tl: f32;
    var graded: vec3<f32>;
    var dist: f32;
    var pool: f32;
    var polish: f32;

    let _e14 = dr_courtFloor_frag_global.drFloorColor;
    diffuseColor = vec4<f32>(_e14.x, _e14.y, _e14.z, 1f);
    let _e21 = dr_courtFloor_frag_global.drRoughness;
    roughnessFactor = _e21;
    {
        let _e23 = dr_courtFloor_frag_vGroundWorld_1;
        wp = _e23;
        let _e25 = dr_courtFloor_frag_global.uFloorTint;
        tint = _e25;
        let _e28 = tint;
        tl = max(0.0001f, dot(_e28, vec3<f32>(0.299f, 0.587f, 0.114f)));
        let _e36 = diffuseColor;
        let _e38 = tint;
        let _e39 = tl;
        graded = (_e36.xyz * (_e38 / vec3(_e39)));
        let _e44 = diffuseColor;
        let _e46 = diffuseColor;
        let _e48 = graded;
        let _e49 = dr_courtFloor_frag_global.uTexTint;
        let _e54 = mix(_e46.xyz, _e48, vec3(clamp(_e49, 0f, 1f)));
        diffuseColor.x = _e54.x;
        diffuseColor.y = _e54.y;
        diffuseColor.z = _e54.z;
        let _e61 = wp;
        dist = length(_e61.xz);
        let _e68 = dist;
        let _e70 = dr_courtFloor_frag_global.uPool;
        pool = mix(1f, smoothstep(40f, 5f, _e68), clamp(_e70, 0f, 1f));
        let _e76 = diffuseColor;
        let _e78 = diffuseColor;
        let _e82 = pool;
        let _e84 = (_e78.xyz * mix(0.18f, 1f, _e82));
        diffuseColor.x = _e84.x;
        diffuseColor.y = _e84.y;
        diffuseColor.z = _e84.z;
    }
    {
        let _e93 = dr_courtFloor_frag_vGroundWorld_1;
        let _e99 = dr_courtFloor_frag_fbm3_(((_e93 * 0.06f) + vec3(3f)));
        polish = smoothstep(0.3f, 0.85f, ((_e99 * 0.5f) + 0.5f));
        let _e106 = roughnessFactor;
        let _e109 = polish;
        let _e110 = dr_courtFloor_frag_global.uSheen;
        roughnessFactor = (_e106 * mix(1f, 0.45f, (_e109 * clamp(_e110, 0f, 1f))));
    }
    let _e117 = diffuseColor;
    let _e118 = _e117.xyz;
    let _e119 = roughnessFactor;
    dr_courtFloor_frag_drColor = vec4<f32>(_e118.x, _e118.y, _e118.z, _e119);
    return;
}

fn dr_courtFloor_frag_main(vGroundWorld: vec3<f32>) -> dr_courtFloor_frag_FragmentOutput {
    dr_courtFloor_frag_vGroundWorld_1 = vGroundWorld;
    dr_courtFloor_frag_main_1();
    let _e19 = dr_courtFloor_frag_drColor;
    return dr_courtFloor_frag_FragmentOutput(_e19);
}
`}]};var pt={"bending-yard":{Ground:te,Environment:oe,Dust:ae,settings:l,programs:T.courts.bending},"rune-court":{Ground:le,Environment:_e,Dust:fe,settings:a,programs:T.courts.rune}},De=new WeakMap;function mt(o,e){let t=o.material,r=new Ae;r.metalness=t.metalness,r.normalMap=t.normalMap,r.normalScale.copy(t.normalScale),r.aoMap=t.aoMap;let n=f(t.color,"color"),i=f(t.roughness),s=T.stages[t.map?e.mappedFloor:e.floor],u={in_vGroundWorld:qe,arg_drFloorColor:t.map?Se(t.map).rgb.mul(n):n,arg_drRoughness:t.roughnessMap?Se(t.roughnessMap).g.mul(i):i};for(let d of s.uniforms){if(u["arg_"+d.name])continue;let h=o.uniforms[d.name];u["arg_"+d.name]=f(h.value,h.value?.isColor?"color":d.type).onRenderUpdate(()=>h.value)}De.has(s)||De.set(s,Ke(s.wgsl));let m=De.get(s)(u).toVar("courtStone");return r.colorNode=m.rgb,r.roughnessNode=m.a,r.name="Court stone",o.mesh.material=r,r}async function Wr(o,e,t,r){e.throwIfAborted();let n=pt[r],i=n.settings,s={gl:o},u=new We(62,1,.1,400);u.coordinateSystem=o.coordinateSystem,u.layers.enable(1);let m=new n.Environment(s,u),d=m.scene,h=new n.Ground(m),g=new n.Dust,L=x=>{let G=x.replace(/^\.\//,""),B=rt[r].assets[G];if(!B)throw Error(`Missing ${r} asset ${G}`);return new URL(`scenes/combat-apps/data/${B.slice(0,20)}.${G.split(".").pop()}`,document.baseURI).href},ue=n.programs,de=Qe({name:"Court dust",vertex:T.stages[ue.dustVertex],fragment:T.stages[ue.dustFragment]},g.material);et(de,g.material);let P=tt(g.points,de);d.add(h.mesh,P);let y=je(d,u,{samples:0}),Re=y.getTextureNode("output"),ft=y.updateBefore.bind(y);y.updateBefore=x=>{ft(x),t(y.renderTarget,u)};let v=i.post,ke=Je(Re,v.enabled?3*v.bloomStrength:0,v.bloomRadius,v.bloomThreshold),pe=Oe(Ue(J(Re.rgb.add(ke.rgb),1),Pe,A),null,null,{type:Be,depthBuffer:!1,minFilter:ye,magFilter:ye}),Te={uTime:f(0),uAberration:f(v.chromaticAberration),uVignette:f(v.vignette),uContrast:f(v.contrast),uSaturation:f(v.saturation),uTemperature:f(v.temperature),uLift:f(v.lift),uGain:f(v.gain),uGrain:f(v.grain),uFlashStrength:f(0),uFlashColor:f(new F(1,1,1))},me=new Me(o,ot(pe,Te));me.outputColorTransform=!1;let Ge;function Le(){me.dispose(),ke.dispose(),pe.renderTarget?.dispose(),pe.dispose(),y.dispose(),Ge?.dispose(),g.dispose(),de.dispose(),h.dispose(),m.dispose(),d.clear()}try{let x=new Ie,G=await Promise.allSettled([new Ye().loadAsync(L("hdri/spruit_sunrise.hdr")).then(async b=>{if(e.aborted){b.dispose();return}await m.loadEnvironment(b)}),h.loadTextures?.({loadTexture:b=>x.loadAsync(L(b))})]);for(let b of G)if(b.status==="rejected")throw b.reason;e.throwIfAborted(),Ge=mt(h,ue),m.update();let B=o.getRenderTarget();try{o.setRenderTarget(y.renderTarget),await o.compileAsync(d,u)}finally{o.setRenderTarget(B)}return e.throwIfAborted(),{camera:u,env:m,target:y.renderTarget,dispose:Le,render(b,ve,he){let ut=o.toneMappingExposure;try{o.toneMappingExposure=v.exposure,Te.uTime.value=ve,m.setFocus(he.x,he.z),m.update(),h.update(ve),g.setPixelRatio(o.getPixelRatio()),g.update(ve,he),P.visible=g.points.visible,P.position.copy(g.points.position),P.updateMatrix(),me.render()}finally{o.toneMappingExposure=ut}}}}catch(x){throw Le(),x}}export{Wr as openCastingCourt};
