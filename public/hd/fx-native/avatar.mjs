import"./shared-tes7yp3q.mjs";import{Ad as Mt,Bd as Tt,C as ot,Dd as Rt,Ed as ge,G as it,Gd as b,Ic as fe,Le as Ft,Nd as W,Wd as st,Xd as Ge,Yd as Le,ef as Ne,fe as O,hf as zt,kd as at,ke as At,kg as _t,ld as Ct,le as rt,md as _e,nd as w,o as K,q as ve,r as de,tg as Lt,u as xt,vf as q,w as kt,xf as Dt}from"./shared-4hymw6e2.mjs";var c={mode:"casting",global:{timeScale:1,speed:1,lifetime:1,glow:1,shaderIntensity:1,noiseStrength:1,noiseFrequency:1,noiseSpeed:1,turbulence:1,randomness:1,particleCount:1,particleLifetime:1,particleSpeed:1,particleSize:1,emissionRate:1,lightIntensity:1,lightRadius:1,distortion:1,fresnel:1,opacity:1,animationSpeed:1,cameraShake:1,explosionIntensity:1},trail:{width:.55,length:1,opacity:.85,glow:1.4,colorInner:"#eafcff",colorOuter:"#4fb9ff",flowSpeed:1.6,noiseStrength:.55,noiseFrequency:2.6,dissolveSpeed:1.5,taper:.65,softness:.65,height:.07,sparkle:.6},input:{minPointDistance:.22,minPathLength:1.6,maxPoints:220,smoothing:.35,curveTension:.5,samplesPerUnit:3},character:{pose:"idle",blendTime:.9,breathing:1,breathRate:.2,legSpread:1,torsoLean:0,seatClearance:.004,handsOnKnees:!0,handHeight:.095},walk:{jumpSpeed:7,jumpHeight:1.75,jumpMin:.45,jumpMax:1.15,tuck:.62,poseBlend:.45,speed:5,accel:.45,brake:.6,dismountTime:.55,returnHome:!1,hover:.06,seatSink:.34,bob:.035,bobRate:2.3,lean:26,leanRate:2,leanDamping:.004,turnDamping:1e-4,radius:.46,squash:.11,spin:1.6,bands:7,twist:2.4,filamentSharp:.62,turbulence:.5,haze:.5,wobble:.08,fresnel:1.5,opacity:1,glow:1.35,colorInner:"#f2fdff",colorOuter:"#5cc8ee",dustRate:240,dustSize:.18,dustLifetime:.85,lightIntensity:6,lightRadius:7,lightColor:"#bfe8ff",landShake:.35},camera:{distance:11.5,minDistance:3.5,maxDistance:30,zoomSpeed:1,zoomDamping:.002,minPolar:.35,maxPolar:1.32,fov:46,targetHeight:1.35,damping:.06,autoFrame:.35},environment:{sunIntensity:3,sunColor:"#fff2dd",sunAzimuth:2.95,sunElevation:.6,ambientIntensity:.12,ambientColor:"#8ea8d8",hemiIntensity:.34,hemiSkyColor:"#bdd7ff",hemiGroundColor:"#3a4552",rimIntensity:.9,rimColor:"#9ec2ff",rimAzimuth:5.45,rimElevation:.35,envIntensity:.3,backgroundColor:"#14181d",fogColor:"#14181d",fogNear:10,fogFar:38,shadowBias:-8e-4,shadowRadius:2.2,floorColor:"#1a1f26",floorTint:"#242a33",floorRoughness:.88,floorSheen:.3,floorPool:.8,dustAmount:.85,contactShadow:.55},post:{enabled:!0,exposure:1.05,bloomStrength:.7,bloomRadius:.72,bloomThreshold:.72,vignette:.52,chromaticAberration:.4,contrast:1.12,saturation:1.08,temperature:.02,lift:-.008,gain:1,grain:.045,flashStrength:1},fire:{speed:11.5,lifetime:2.6,flightHeight:1,flightArc:.29,flameWidth:.22,headSize:1.89,flameHeight:1.84,wakeSpread:.19,bulge:.18,bulgeScale:.34,vortex:.16,ringFrequency:0,ringSpeed:4.7,flameCurl:.45,flameTurbulence:3.2,flameWarp:.2,tongueStretch:1.38,streamStretch:1.31,lick:3.1,wisps:.81,shred:1.57,detailOctaves:5,flameSpeed:4.06,buoyancy:3.09,detachment:.9,wakeRise:0,volumeDensity:2.09,soot:1.42,coreClarity:.54,volumeSteps:35,streamLength:10,flicker:.96,glow:3.06,opacity:.96,fresnel:1.1,noiseStrength:1.55,noiseFrequency:4.16,noiseSpeed:1.5,softness:.42,tempCore:1980,tempEdge:1590,emissionCurve:4.5,heatFocus:.57,heatFalloff:1.86,heatFollow:.23,tailHeat:.28,paletteBlend:0,scatter:1.61,scatterFalloff:3.4,colorCore:"#fff6d8",colorMid:"#ffb02e",colorEdge:"#ff3d10",colorSmoke:"#181616",emberCount:1.24,emberRate:210,emberSize:.075,emberSpeed:4.55,emberLifetime:2.75,smokeDensity:1.05,smokeSpeed:1.28,smokeSize:.76,smokeLifetime:4.75,sparkRate:200,sparkSpeed:7,heatDistortion:0,distortionRadius:1.6,lightIntensity:13,lightRadius:12,lightColor:"#ff7a26",explosionSize:3,explosionBrightness:2.2,explosionShake:1,explosionFlash:.55},water:{speed:7.5,lifetime:3,height:1,surge:.2,surgeLength:1.82,surgeSpeed:4.17,wakeSag:.35,radius:.1,headSize:1.9,crest:1.5,streamLength:12,waveAmplitude:.26,waveFrequency:1.8,chop:.6,flowSpeed:1.9,noiseFrequency:3.2,swirl:.9,detail:.35,streamStretch:3.4,crestSharpness:.1,volumeSteps:32,transparency:.68,depthDensity:.2,fresnel:2.65,envIntensity:1,skyReflection:3,specular:1.6,translucency:2.5,foam:2.5,foamSharpness:2.5,shred:.8,shredDepth:.02,refraction:.1,glow:.8,opacity:1,colorDeep:"#052a45",colorShallow:"#2ec4d6",colorFoam:"#eaf9ff",dropletRate:320,dropletSize:.075,dropletSpeed:3.1,dropletLifetime:1.5,sprayRate:190,spraySpeed:5.4,foamRate:75,foamSize:.16,foamLifetime:1.3,mistDensity:.2,mistSize:.9,mistLifetime:1.8,wakeRate:2,lightIntensity:14,lightRadius:10,lightColor:"#3aa8ff",splashSize:2.2,splashIntensity:.6,crownJets:18,rippleSize:6,rippleSpeed:1,foamSpread:5,foamLingering:3.4,explosionShake:.6,explosionFlash:.12},earth:{speed:6,lifetime:3.2,crustWidth:.5,crustDensity:1.12,plateSize:1.38,plateThickness:.49,paintTime:.03,crackDelay:.84,crackSharpness:.61,plateTilt:.97,plateLift:.44,plateSpread:.19,rockCount:1.15,rockSpacing:1.74,rockSize:.45,rockRandomness:.74,riseHeight:1.68,riseSpeed:4.95,sinkDelay:.48,tumble:1,colorRock:"#6b5744",colorRockDark:"#3a2e24",colorMoss:"#4f6b33",crackWidth:.78,crackDepth:.85,groundDisplacement:.31,dustAmount:.49,dustLifetime:1.3,dustSize:1.58,debrisRate:111,debrisVelocity:9,debrisSize:.03,debrisLifetime:1.6,pebbleRate:40,lightIntensity:8,lightRadius:7,lightColor:"#ffa855",glow:1.38,towerHeight:6.2,towerWidth:.73,towerRiseTime:1.21,towerHold:2.4,towerRocks:16,towerRockRadius:2,shakeIntensity:1.5,shakeDuration:1.38,explosionFlash:.15},wind:{speed:14,lifetime:2.4,ribbonCount:3,ribbonWidth:2.1,ribbonOpacity:.91,ribbonLength:24,spiralRadius:1.05,sheetTwist:1.5,rotationSpeed:5.5,vortexStrength:1.6,swirlSpeed:2.2,filamentCount:28,filamentSharpness:.56,turbulence:.8,haze:.22,noiseStrength:.71,noiseFrequency:.9,distortion:.08,fresnel:1.36,opacity:.6,glow:.95,colorInner:"#f4fcff",colorOuter:"#b6d8ea",leafCount:52,leafSize:.07,leafSpin:4.7,leafLifetime:2.5,dustAmount:2.14,dustSize:.06,dustRate:190,lightIntensity:6,lightRadius:8,lightColor:"#bfe8ff",tornadoHeight:8.3,tornadoRadius:2.2,tornadoDuration:1.6,tornadoNeck:.2,tornadoShells:3,tornadoRoughness:.17,tornadoLean:.55,burstIntensity:1.5,explosionShake:.42,explosionFlash:.2}},Et=["fire","water","earth","wind"];var To=structuredClone(c);var Qt=(n,e,t)=>n<e?e:n>t?t:n,T=n=>Qt(n,0,1),oe=(n,e,t)=>n+(e-n)*t;var me=(n,e,t)=>{let o=T((t-n)/(e-n||1e-6));return o*o*(3-2*o)},nt=(n,e,t,o)=>oe(e,n,Math.pow(t,o)),C=(n,e)=>n+Math.random()*(e-n),It=()=>Math.random()<.5?-1:1;function Ee(n){let e=Math.sin(n*127.1)*43758.5453123;return e-Math.floor(e)}var N={linear:n=>n,inQuad:n=>n*n,outQuad:n=>n*(2-n),inOutQuad:n=>n<.5?2*n*n:-1+(4-2*n)*n,inCubic:n=>n*n*n,outCubic:n=>1-Math.pow(1-n,3),inOutCubic:n=>n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2,outQuint:n=>1-Math.pow(1-n,5),outExpo:n=>n>=1?1:1-Math.pow(2,-10*n),outBack:n=>1+2.70158*Math.pow(n-1,3)+1.70158*Math.pow(n-1,2),outElastic:n=>{if(n===0||n===1)return n;let e=2*Math.PI/3;return Math.pow(2,-10*n)*Math.sin((n*10-.75)*e)+1},pop:n=>Math.sin(Math.min(1,n)*Math.PI)**.6};var Vt=new Map;function g(n){let e=Vt.get(n);return e||(e=new b(n),Vt.set(n,e)),e}var _=Object.freeze({WORLD:0,VFX:1,DISTORTION:2,CONTACT:3});var $=Object.freeze({IDLE:"idle",TRAVEL:"travel",IMPACT:"impact",FADE:"fade",DONE:"done"}),Pt=new Mt,eo=new w(0,1,0),to=new w(0,0,0),Ot=new _e,re=class{constructor(e,t){this.element=e,this.ctx=t,this.group=new ge,this.group.name=`Ability:${e}`,this.group.layers.set(_.VFX),this.group.matrixAutoUpdate=!1,this.phase=$.IDLE,this.curve=null,this.curveLength=0,this.distance=0,this.u=0,this.age=0,this.impactTime=0,this.fadeTime=0,this.position=new w,this.previousPosition=new w,this.tangent=new w(0,0,1),this.velocity=new w,this.orientation=new _e,this.trailPoints=[];for(let o=0;o<64;o++)this.trailPoints.push(new w);this.trailCount=0,this.light=null,this.lightColor=new b,this.lightBoost=0,this.createShaders(),this.createParticles()}get config(){return c[this.element]}get isActive(){return this.phase!==$.IDLE&&this.phase!==$.DONE}get isFinished(){return this.phase===$.DONE}createShaders(){}createParticles(){}onSpawn(){}onTravel(e){}onImpact(){}onFade(e,t){}onDestroy(){}get impactDuration(){return 1.1}get fadeDuration(){return 1.2}spawn(e){this.curve=e,this.curveLength=Math.max(.001,e.getLength()),this.distance=0,this.u=0,this.age=0,this.impactTime=0,this.fadeTime=0,this.trailCount=0,this.phase=$.TRAVEL,this._samplePath(0,this.position),e.getTangentAt(0,this.tangent),this._tiltTangent(0),this.previousPosition.copy(this.position),this.velocity.set(0,0,0),this._updateOrientation(1),this.light=this.ctx.lights.acquire(),this.group.visible=!0,this.onSpawn()}followPath(e){let t=this.config.speed*c.global.speed,o=me(0,.16,this.age),i=1-.35*me(.82,1,this.u),a=this.speedProfile(this.u);this.distance+=t*o*i*a*e;let s=this.u;return this.u=T(this.distance/this.curveLength),this.previousPosition.copy(this.position),this._samplePath(this.u,this.position),this.curve.getTangentAt(this.u,this.tangent),this._tiltTangent(this.u),e>1e-5&&this.velocity.copy(this.position).sub(this.previousPosition).multiplyScalar(1/e),this._updateOrientation(1-Math.pow(.0015,e)),this._updateTrailWindow(),this.u>=1&&s<1}speedProfile(e){return 1}pathHeight(e){return 0}_samplePath(e,t){let o=T(e);this.curve.getPointAt(o,t);let i=this.pathHeight(o);return i!==0&&(t.y+=i),t}_tiltTangent(e){let o=(this.pathHeight(T(e+.01))-this.pathHeight(T(e-.01)))/(.02*this.curveLength);o!==0&&(this.tangent.y+=o,this.tangent.normalize())}_updateOrientation(e){Pt.lookAt(this.tangent,to,eo),Ot.setFromRotationMatrix(Pt),this.orientation.slerp(Ot,T(e))}_updateTrailWindow(e){let t=e??this.trailLength,o=Math.min(1,t/this.curveLength),i=Math.max(0,this.u-o),a=this.trailPoints.length;for(let s=0;s<a;s++){let r=i+(this.u-i)*(s/(a-1));this._samplePath(r,this.trailPoints[s])}this.trailCount=this.u>.001?a:0}get trailLength(){return 6}update(e){if(this.isActive)switch(this.age+=e,this.phase){case $.TRAVEL:{let t=this.followPath(e);this.onTravel(e),this._updateLight(e,1),t&&(this.phase=$.IMPACT,this.impactTime=0,this.onImpact()),this.age>this.config.lifetime*c.global.lifetime*4&&(this.phase=$.IMPACT,this.onImpact());break}case $.IMPACT:{this.impactTime+=e;let t=T(this.impactTime/this.impactDuration);this.onFade(e,t),this._updateLight(e,1-N.inQuad(t)*.35),t>=1&&(this.phase=$.FADE,this.fadeTime=0);break}case $.FADE:{this.fadeTime+=e;let t=T(this.fadeTime/this.fadeDuration);this.onFade(e,1+t),this._updateLight(e,(1-t)*.4),t>=1&&(this.phase=$.DONE);break}default:break}}_updateLight(e,t){if(!this.light)return;let o=this.config;this.lightColor.copy(g(o.lightColor));let i=.85+.15*Math.sin(this.age*34)*Math.sin(this.age*11.3);this.ctx.lights.set(this.light,this.position,this.lightColor,o.lightIntensity*t*i+this.lightBoost,o.lightRadius*(1+this.lightBoost*.02),e),this.lightBoost=Math.max(0,this.lightBoost-this.lightBoost*4.5*e-.5*e)}destroy(){this.onDestroy(),this.ctx.lights.release(this.light),this.light=null,this.group.visible=!1,this.phase=$.IDLE,this.curve=null}dispose(){this.group.parent?.remove(this.group)}};var J=new w,ie=new w,Gt=new w,lt=new w(0,1,0),ye=new w,Be=new w,ne=Object.freeze({FLAT:"flat",BILLBOARD:"billboard",ORIENTED:"oriented",UPRIGHT:"upright"}),we=class{constructor(e=128,{frame:t=!1}={}){this.maxSegments=e,this.hasFrame=t;let o=(e+1)*2;this.geometry=new Le,this.positions=new Float32Array(o*3),this.normals=new Float32Array(o*3),this.uvs=new Float32Array(o*2),this.dists=new Float32Array(o),this.sides=new Float32Array(o),this.randoms=new Float32Array(o),this.centers=t?new Float32Array(o*3):null,this.tangents=t?new Float32Array(o*3):null;for(let a=0;a<o;a++)this.sides[a]=a%2===0?-1:1,this.randoms[a]=Math.random();let i=new Uint16Array(e*6);for(let a=0;a<e;a++){let s=a*2;i.set([s,s+1,s+2,s+2,s+1,s+3],a*6)}this.geometry.setAttribute("position",new W(this.positions,3).setUsage(fe)),this.geometry.setAttribute("aNormal",new W(this.normals,3).setUsage(fe)),this.geometry.setAttribute("uv",new W(this.uvs,2).setUsage(fe)),this.geometry.setAttribute("aDist",new W(this.dists,1).setUsage(fe)),this.geometry.setAttribute("aSide",new W(this.sides,1)),this.geometry.setAttribute("aRandom",new W(this.randoms,1)),t&&(this.geometry.setAttribute("aCenter",new W(this.centers,3).setUsage(fe)),this.geometry.setAttribute("aTangent",new W(this.tangents,3).setUsage(fe))),this.geometry.setIndex(new W(i,1)),this.geometry.setDrawRange(0,0),this.geometry.boundingSphere=new Ge(new w,1e3),this.segmentCount=0}build(e,t){let o=Math.min(t.count??e.length,this.maxSegments+1);if(o<2)return this.segmentCount=0,this.geometry.setDrawRange(0,0),this;let{width:i=.5,mode:a=ne.BILLBOARD,cameraPosition:s=null,normal:r=null,widthProfile:h=null,twist:v=0,twistPhase:m=0}=t,y=0;for(let F=1;F<o;F++)y+=e[F].distanceTo(e[F-1]);let p=y>1e-5?1/y:0,S=0;for(let F=0;F<o;F++){let Y=e[F];F>0&&(S+=Y.distanceTo(e[F-1]));let ce=S*p;F===0?J.copy(e[1]).sub(e[0]):F===o-1?J.copy(e[o-1]).sub(e[o-2]):J.copy(e[F+1]).sub(e[F-1]),J.lengthSq()<1e-10&&J.set(0,0,1),J.normalize();let xe=a===ne.UPRIGHT;xe?ie.copy(lt):a===ne.FLAT?ie.crossVectors(J,lt):a===ne.ORIENTED&&r?ie.crossVectors(J,r):(Gt.copy(s??lt).sub(Y),ie.crossVectors(J,Gt)),ie.lengthSq()<1e-10&&ie.set(1,0,0),ie.normalize(),v!==0&&ie.applyAxisAngle(J,v*ce+m),Be.crossVectors(J,ie).normalize();let ze=i*(h?h(ce,F):1),De=xe?0:-ze*.5,Oe=xe?ze:ze*.5,V=F*2;ye.copy(Y).addScaledVector(ie,De),this.positions[V*3+0]=ye.x,this.positions[V*3+1]=ye.y,this.positions[V*3+2]=ye.z,ye.copy(Y).addScaledVector(ie,Oe),this.positions[(V+1)*3+0]=ye.x,this.positions[(V+1)*3+1]=ye.y,this.positions[(V+1)*3+2]=ye.z;for(let te=0;te<2;te++)this.normals[(V+te)*3+0]=Be.x,this.normals[(V+te)*3+1]=Be.y,this.normals[(V+te)*3+2]=Be.z;if(this.hasFrame)for(let te=0;te<2;te++){let ke=(V+te)*3;this.centers[ke+0]=Y.x,this.centers[ke+1]=Y.y,this.centers[ke+2]=Y.z,this.tangents[ke+0]=J.x,this.tangents[ke+1]=J.y,this.tangents[ke+2]=J.z}this.uvs[V*2+0]=ce,this.uvs[V*2+1]=0,this.uvs[(V+1)*2+0]=ce,this.uvs[(V+1)*2+1]=1,this.dists[V]=ce,this.dists[V+1]=ce}this.segmentCount=o-1;let k=o*2,{position:x,uv:R,aDist:M,aNormal:A,aCenter:ee,aTangent:E}=this.geometry.attributes,D=[[x,3],[A,3],[R,2],[M,1]];this.hasFrame&&D.push([ee,3],[E,3]);for(let[F,Y]of D)F.needsUpdate=!0,F.clearUpdateRanges?.(),F.addUpdateRange?.(0,k*Y);return this.geometry.setDrawRange(0,this.segmentCount*6),this}clear(){this.segmentCount=0,this.geometry.setDrawRange(0,0)}dispose(){this.geometry.dispose()}};var I=`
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
`;var X=`
#ifndef COMMON_LIB_INCLUDED
#define COMMON_LIB_INCLUDED

#include <packing>

/**
 * Depth-based soft particle fade.
 * sceneDepth is a packed-RGBA depth prepass of the opaque scene.
 * Returns 0 where the fragment intersects geometry, 1 when well in front of it.
 */
float softFade(sampler2D sceneDepth, vec2 screenUV, float fragViewZ, float near, float far, float fadeDist) {
  float packed = unpackRGBAToDepth(texture2D(sceneDepth, screenUV));
  float sceneViewZ = perspectiveDepthToViewZ(packed, near, far);
  return clamp((fragViewZ - sceneViewZ) / max(fadeDist, 1e-4), 0.0, 1.0);
}

/** Standard Schlick-ish rim term. */
float fresnelTerm(vec3 viewDir, vec3 normal, float power, float scale) {
  return clamp(scale * pow(1.0 - abs(dot(normalize(viewDir), normalize(normal))), power), 0.0, 4.0);
}

/** Threshold dissolve with an emissive burn edge. Returns vec2(alphaMask, edge). */
vec2 dissolveMask(float noiseValue, float threshold, float edgeWidth) {
  float mask = step(threshold, noiseValue);
  float edge = smoothstep(threshold, threshold + edgeWidth, noiseValue) - mask;
  return vec2(mask, clamp(edge, 0.0, 1.0));
}

/** 4-stop gradient sampled by t in 0..1 (core \u2192 mid \u2192 edge \u2192 tail). */
vec3 gradient4(vec3 c0, vec3 c1, vec3 c2, vec3 c3, float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 a = mix(c0, c1, smoothstep(0.0, 0.34, t));
  vec3 b = mix(a, c2, smoothstep(0.30, 0.68, t));
  return mix(b, c3, smoothstep(0.64, 1.0, t));
}

/** Screen-space UV of the current fragment (needs the clip position). */
vec2 screenUVFromClip(vec4 clipPos) {
  return (clipPos.xy / clipPos.w) * 0.5 + 0.5;
}

/** Anti-aliased step using screen-space derivatives where available. */
float aastep(float threshold, float value) {
  float afwidth = fwidth(value) * 0.7;
  return smoothstep(threshold - afwidth, threshold + afwidth, value);
}

#endif
`;var z={uTime:{value:0},uDelta:{value:0},uResolution:{value:new Ct(1,1)},uSceneDepth:{value:null},uCameraNear:{value:.1},uCameraFar:{value:400},uEnvMap:{value:null},uShaderIntensity:{value:1},uGlobalGlow:{value:1}};function H(n={}){return{uTime:z.uTime,uResolution:z.uResolution,uSceneDepth:z.uSceneDepth,uCameraNear:z.uCameraNear,uCameraFar:z.uCameraFar,uShaderIntensity:z.uShaderIntensity,uGlobalGlow:z.uGlobalGlow,...n}}var oo=1.55;function Bt(){return oo*(1+c.fire.bulge)*1.3}var Nt=`
  uniform float uWakeSpread;
  float flameProfile(float u) {
    return (0.34 + 0.66 * pow(u, 0.55)) * (1.0 + uWakeSpread * pow(1.0 - u, 1.8));
  }
`,We=class extends q{constructor(){super({transparent:!0,depthWrite:!1,depthTest:!1,blending:xt,blendEquation:kt,blendSrc:ot,blendDst:it,blendSrcAlpha:ot,blendDstAlpha:it,side:K,toneMapped:!1,uniforms:H({uRadius:{value:.95},uHeadSize:{value:2.1},uPlume:{value:1.8},uWakeSpread:{value:1.1},uStreamLength:{value:6},uArcLength:{value:7},uTailPad:{value:.3},uDetachment:{value:.5},uSoftness:{value:.45},uShred:{value:1.35},uBulge:{value:.28},uBulgeScale:{value:.5},uFlow:{value:2.4},uBuoyancy:{value:2.6},uSwirl:{value:.45},uSwirlSpeed:{value:.9},uVortex:{value:1.15},uRingFreq:{value:.55},uRingSpeed:{value:1.6},uNoiseFrequency:{value:3.2},uNoiseStrength:{value:.9},uWarp:{value:.2},uTongue:{value:.5},uStreamStretch:{value:.3},uWisp:{value:0},uFlicker:{value:.45},uLick:{value:3.2},uOctaves:{value:5},uTempCore:{value:3500},uTempEdge:{value:1550},uEmissionCurve:{value:2.6},uHeatFocus:{value:1},uHeatFalloff:{value:1.15},uHeatFollow:{value:.2},uTailHeat:{value:.5},uPalette:{value:0},uScatter:{value:.9},uScatterFalloff:{value:2.2},uDensity:{value:1.35},uSoot:{value:1.5},uCoreClarity:{value:.62},uEmission:{value:6.5},uOpacity:{value:1},uSteps:{value:44},uSeed:{value:Math.random()*20},uHeadFade:{value:0},uTailFade:{value:.1},uColorCore:{value:new b(1,.96,.82)},uColorMid:{value:new b(1,.69,.18)},uColorEdge:{value:new b(1,.24,.06)},uColorSmoke:{value:new b(.14,.1,.09)}}),vertexShader:`
        uniform float uArcLength;
        uniform float uTailPad;
        uniform float uStreamLength;
        uniform float uRadius;
        uniform float uHeadSize;

        attribute float aDist;
        attribute float aRandom;
        attribute vec3  aCenter;
        attribute vec3  aTangent;

        varying vec3  vCenter;
        varying vec3  vTangent;
        varying float vS;
        varying float vRadius;
        varying vec3  vWorld;
        varying float vRandom;

        ${Nt}

        void main() {
          vCenter = aCenter;
          vTangent = normalize(aTangent);
          // Metres from the tail of the *stream* (the hull is padded at both
          // ends so its end caps are covered).
          vS = aDist * uArcLength - uTailPad;
          vRandom = aRandom;

          // Local tube radius, so the fragment can size its march window to the
          // flame in front of it instead of to the fattest part of the stream \u2014
          // the thin tail gets fine steps rather than mostly empty ones.
          float u = clamp(vS / max(uStreamLength, 0.01), 0.0, 1.0);
          vRadius = uRadius * flameProfile(u)
                  * (1.0 + (uHeadSize - 1.0) * smoothstep(0.62, 1.0, u));

          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uRadius;
        uniform float uHeadSize;
        uniform float uPlume;
        uniform float uStreamLength;
        uniform float uDetachment;
        uniform float uSoftness;
        uniform float uShred;
        uniform float uBulge;
        uniform float uBulgeScale;
        uniform float uFlow;
        uniform float uBuoyancy;
        uniform float uSwirl;
        uniform float uSwirlSpeed;
        uniform float uVortex;
        uniform float uRingFreq;
        uniform float uRingSpeed;
        uniform float uNoiseFrequency;
        uniform float uNoiseStrength;
        uniform float uWarp;
        uniform float uTongue;
        uniform float uStreamStretch;
        uniform float uWisp;
        uniform float uFlicker;
        uniform float uLick;
        uniform float uOctaves;
        uniform float uTempCore;
        uniform float uTempEdge;
        uniform float uEmissionCurve;
        uniform float uHeatFocus;
        uniform float uHeatFalloff;
        uniform float uHeatFollow;
        uniform float uTailHeat;
        uniform float uPalette;
        uniform float uScatter;
        uniform float uScatterFalloff;
        uniform float uDensity;
        uniform float uSoot;
        uniform float uCoreClarity;
        uniform float uEmission;
        uniform float uOpacity;
        uniform float uSteps;
        uniform float uSeed;
        uniform float uHeadFade;
        uniform float uTailFade;
        uniform vec3  uColorCore;
        uniform vec3  uColorMid;
        uniform vec3  uColorEdge;
        uniform vec3  uColorSmoke;
        uniform float uShaderIntensity;
        uniform float uGlobalGlow;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec3  vCenter;
        varying vec3  vTangent;
        varying float vS;
        varying float vRadius;
        varying vec3  vWorld;
        varying float vRandom;

        ${I}
        ${X}
        ${Nt}

        /* Where the fringe shred starts and stops. REACH_HI bounds how far
           outside the nominal tube the noise can push density, and therefore how
           wide the proxy hull has to be \u2014 it is mirrored by FIRE_SHRED_REACH on
           the JS side. */
        const float REACH_LO = 1.15;
        const float REACH_HI = 1.55;

        /* A volume march needs a *cheap* field: this is trilinear value noise on
           a hashed lattice, roughly a third of the cost of the simplex noise the
           surface shaders use, and indistinguishable once five octaves of it are
           being advected, warped and rolled. */
        float vnoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);

          float a = hash13(i);
          float b = hash13(i + vec3(1.0, 0.0, 0.0));
          float c = hash13(i + vec3(0.0, 1.0, 0.0));
          float d = hash13(i + vec3(1.0, 1.0, 0.0));
          float e = hash13(i + vec3(0.0, 0.0, 1.0));
          float g = hash13(i + vec3(1.0, 0.0, 1.0));
          float h = hash13(i + vec3(0.0, 1.0, 1.0));
          float k = hash13(i + vec3(1.0, 1.0, 1.0));

          return mix(
            mix(mix(a, b, f.x), mix(c, d, f.x), f.y),
            mix(mix(e, g, f.x), mix(h, k, f.x), f.y),
            f.z
          );
        }

        /* Unit-determinant rotation applied between octaves. Value noise is
           built on an axis-aligned lattice, so stacking octaves along the same
           axes lines their features up into a visible grid; rotating the domain
           between them scatters that structure. */
        const mat3 OCTAVE_ROT = mat3(
           0.00,  0.80,  0.60,
          -0.80,  0.36, -0.48,
          -0.60, -0.48,  0.64
        );

        /**
         * Turbulent flame field, normalised to 0..1.
         *
         * Three things separate this from a plain fbm, and two of them are free \u2014
         * they reuse octave values that have already been paid for:
         *
         *  - *progressive domain warping*: each octave is displaced by the one
         *    before it, which folds the field over itself. Straight fbm gives
         *    round, cloud-like blobs; warped fbm gives the curling, billowing
         *    sheets fire actually makes.
         *  - *buoyant shear*: every octave also drifts upward faster than the
         *    last, so fine detail outruns the coarse shapes it sits on and the
         *    structures tear into upward-licking tongues.
         *  - *inter-octave rotation*: see OCTAVE_ROT.
         *
         * @param ridge out \u2014 sharp ridged filaments from the two finest octaves,
         *              0..1, used to shred the fringe into strands.
         * @param coarse out \u2014 the field truncated to its two largest scales,
         *              0..1. Temperature is read off *this* rather than off the
         *              full field; see the note where it is used.
         */
        float flameFbm(vec3 p, float rise, out float ridge, out float coarse) {
          float v = 0.0;
          float a = 0.5;
          float norm = 0.0;
          float scale = 1.0;
          ridge = 0.0;
          coarse = 0.5;

          for (int i = 0; i < 5; i++) {
            if (float(i) >= uOctaves) break;

            float n = vnoise(p);
            v += a * n;
            norm += a;
            if (i == 1) coarse = v / norm;
            // Ridges come from the finest octaves alone. Averaging the coarse
            // octaves in as well produces broad, smooth ridges that trace the
            // iso-lines of the field, and those read as contour lines drawn on
            // the flame rather than as strands in it.
            if (i >= 3) ridge = max(ridge, 1.0 - abs(n * 2.0 - 1.0));

            p = OCTAVE_ROT * p * 2.17 + (n - 0.5) * uWarp * vec3(1.7, 0.9, 1.3);
            scale *= 2.17;
            p.y -= rise * scale * (1.0 + 0.6 * float(i));
            a *= 0.55;
          }

          return v / max(norm, 1e-4);
        }

        /**
         * Planckian radiator, converted to the linear working space.
         *
         * Fire is not a palette, it is a temperature. The reason a real flame
         * runs deep red at its fringe, orange through its body and white in its
         * core is that those are the colours a grey body emits between roughly
         * 1200 K and 3300 K \u2014 and the reason the core blows out while the fringe
         * stays dim is that the power emitted scales as T^4. Both fall out of the
         * physics here instead of having to be dialled in by hand, which is why
         * the result holds together at any exposure.
         *
         * Fit: Tanner Helland's piecewise approximation, valid 1000-40000 K.
         */
        vec3 blackbody(float kelvin) {
          float t = clamp(kelvin, 1000.0, 12000.0) * 0.01;
          vec3 c;
          if (t <= 66.0) {
            c.r = 1.0;
            c.g = 0.3900816 * log(t) - 0.6318414;
            c.b = t <= 19.0 ? 0.0 : 0.5432068 * log(t - 10.0) - 1.1962540;
          } else {
            c.r = 1.2929362 * pow(t - 60.0, -0.1332047);
            c.g = 1.1298909 * pow(t - 60.0, -0.0755148);
            c.b = 1.0;
          }
          c = clamp(c, 0.0, 1.0);
          return c * c * (0.6 + 0.4 * c); // cheap, accurate-enough sRGB -> linear
        }

        /**
         * Density of the flame at a world point.
         *
         * @param heat out \u2014 normalised temperature, 0 at the perturbed surface,
         *             1 in the burning core.
         * @param bath out \u2014 how strongly this point is lit by the flame around
         *             it, for the single-scatter term.
         */
        float flameSample(vec3 p, out float heat, out float bath) {
          heat = 0.0;
          bath = 0.0;

          vec3 rel = p - vCenter;
          float ax = dot(rel, vTangent);
          vec3 perp = rel - vTangent * ax;

          float s = vS + ax;                                  // metres from the tail
          float u = clamp(s / max(uStreamLength, 0.01), 0.0, 1.0);
          float age = 1.0 - u;

          // Billowing wake behind a fireball at the nose.
          float radius = uRadius * flameProfile(u)
                       * (1.0 + (uHeadSize - 1.0) * smoothstep(0.62, 1.0, u));

          // A local frame whose "up" is world up (projected off the tangent), so
          // buoyancy, the teardrop stretch and the vertical elongation of the
          // noise all pull in the direction gravity actually cares about.
          vec3 upAxis = vec3(0.0, 1.0, 0.0) - vTangent * vTangent.y;
          float upLen = length(upAxis);
          upAxis = upLen > 1e-3 ? upAxis / upLen : vec3(1.0, 0.0, 0.0);
          vec3 sideAxis = cross(vTangent, upAxis);

          float py = dot(perp, upAxis);
          float px = dot(perp, sideAxis);

          // Buoyant stretch: mostly upward, so the cross-section is a teardrop
          // rather than a symmetric tube. The underside gets a quarter of it \u2014
          // enough that the flame drapes instead of ending on a flat horizontal
          // cut, which is what an unstretched underside reads as.
          float plume = max(uPlume, 0.05);
          float shapedY = py > 0.0 ? py / plume : py / (1.0 + (plume - 1.0) * 0.25);
          float rad = length(vec2(px, shapedY));

          // Fold the axial overshoot past either end into the radius: a capsule,
          // so the stream ends in round caps instead of being sliced flat.
          float over = s - clamp(s, 0.0, uStreamLength);
          rad = sqrt(rad * rad + over * over);

          // Conservative reject *before* paying for any noise: even with the
          // bulge pushed fully outward the field cannot reach past this. Most
          // samples along most rays land here, so this test is what pays for the
          // headroom the hull needs.
          float qNominal = rad / max(radius, 1e-3);
          if (qNominal > REACH_HI * (1.0 + uBulge)) return 0.0;

          float sFlow = s - uTime * uFlow;                    // streams backwards

          // ---- 1. silhouette: metre-scale lobes -------------------------
          // One octave, wavelength of order the flame's own width. A fireball's
          // outline is dominated by lobes this size; turbulence at flame-detail
          // frequency can only nibble the edge of a capsule and the result still
          // reads as a shaded tube.
          float lobe = vnoise(vec3(px, py * 0.8, sFlow * 0.7) * uBulgeScale
                              + vec3(uSeed, uTime * 0.25, 0.0)) * 2.0 - 1.0;
          radius *= 1.0 + uBulge * lobe;

          float q = rad / max(radius, 1e-3);
          float edge = 1.0 - q;
          if (edge < -1.2) return 0.0;

          // ---- 2. vortex roll-up ----------------------------------------
          // Noise domain attached to the stream (a local frame around the axis)
          // so the fire is carried along instead of swimming through the world.
          vec2 rp = rot2(s * uSwirl * 0.3 + uTime * uSwirlSpeed + uSeed) * vec2(px, py);

          // Hot gas sheds ring vortices that travel back down the wake and grow
          // as they age. Rotating the domain in the (streamwise, vertical) plane
          // by that travelling wave folds the field over on itself \u2014 this is what
          // produces curling, mushrooming billows. Plain fbm, at any octave
          // count, makes clouds; it never makes curls. The rotation is strongest
          // on the axis and dies off outside the tube, so the fringe is sheared
          // past the core rather than rotating rigidly with it.
          float phase = s * uRingFreq - uTime * uRingSpeed + uSeed;
          float roll = uVortex * sin(phase * 6.2831853)
                     * smoothstep(0.0, 0.32, age) * exp(-q * q * 0.7);
          vec2 rolled = rot2(roll) * vec2(sFlow * uStreamStretch, rp.y * uTongue);

          // ---- 3. turbulence --------------------------------------------
          // Anisotropic on purpose: a lower frequency vertically and along the
          // flow draws every structure out into a tall, streamwise tongue.
          vec3 np = vec3(rp.x, rolled.y, rolled.x) * uNoiseFrequency;
          np.y -= uTime * uBuoyancy;                          // hot gas climbs

          // Radial shear. Gas at the fringe is unconfined and has been climbing
          // and falling behind for longer than gas on the axis, so the domain is
          // dragged upward and backward in proportion to how far out it sits.
          // This is what turns rounded blobs into the tongues that lick up off a
          // flame's edge: without a shear the structures are the same shape
          // everywhere and only their size changes.
          np.y -= uLick * q * q;
          np.z += uLick * 0.45 * q * q;

          float ridge, coarse;
          float n = flameFbm(np, uTime * uBuoyancy * 0.06, ridge, coarse) * 2.0 - 1.0;
          coarse = coarse * 2.0 - 1.0;

          // Filaments belong to the fringe. In the body they only mottle a core
          // that should read as one continuous sheet of burning gas.
          //
          // Note the sign: the ridge peaks *on* an iso-line of the noise, so
          // adding it thickens the iso-lines and the flame ends up drawn in
          // bright closed loops, like a contour map. Subtracting it instead
          // deepens the gaps between lobes, which is what actually separates the
          // fringe into strands.
          float fringe = smoothstep(0.3, 1.05, q);
          float turbulent = n * 0.75 + (0.5 - ridge) * uWisp * fringe;

          // ---- 4. shred --------------------------------------------------
          // The heart of the flame is barely touched by the noise while the
          // fringe is torn apart by it. That contrast \u2014 solid burning core, an
          // edge dissolving into wisps \u2014 is most of what reads as "fire".
          //
          // The falloff past REACH_LO is not cosmetic: it is what bounds how far
          // outside the nominal tube the noise can push density. Without it the
          // volume reaches well past the proxy hull and the flame is sliced off
          // along a visibly straight edge.
          // The coherent burning core belongs to the head. By the far end of the
          // wake the gas has been churning for the whole flight and there is no
          // quiet axis left, so the erosion floor climbs with age.
          float shred = mix(mix(0.26, 1.0, age), 1.8 * uShred, smoothstep(0.06, 1.05, q))
                      * (1.0 - smoothstep(REACH_LO, REACH_HI, q));
          // Turbulence is *fully developed* in the wake and still growing at the
          // head: the gas at the far end has had the whole flight to break up.
          // Without this the tail is the smoothest part of the volume, and a
          // smooth field marched with a hard density threshold renders its own
          // iso-surfaces as concentric shells \u2014 the flame ends up wearing
          // contour rings exactly where it should look most chaotic.
          float erosion = uNoiseStrength * shred * (1.0 + 1.3 * age);
          float field = edge + turbulent * erosion;
          field -= uDetachment * age * 0.55;                  // the tail tears into puffs

          // Temperature gets its own, deliberately blunter field, and the reason
          // is the single least obvious thing in this shader.
          //
          // Radiated power goes as a high power of temperature, so whatever
          // drives the temperature gets its contrast multiplied several-fold on
          // screen. Drive it from the full density field and that amplification
          // lands on the level sets of turbulent noise \u2014 which are nested closed
          // loops \u2014 and the flame comes out looking like polished agate: dense
          // parallel contour lines wrapping every blob. It is unmistakable once
          // seen and impossible to tune away from the colour end.
          //
          // So the contrast is carried by the capsule falloff, i.e. geometry: hot on the
          // axis, cooling outward, no level sets of its own. The noise only
          // *displaces* that profile \u2014 enough that a tongue stays hot along its
          // spine, not enough to draw itself. And it is the two coarsest octaves
          // that do the displacing, since a reaction zone is thick compared with
          // the smallest turbulent scales.
          // Deliberately not the age-amplified erosion the density uses: letting
          // the wake's extra churn into the temperature brings the agate straight
          // back, and only in the tail, which is the last place it is wanted.
          float heatField = edge + coarse * uHeatFollow * uNoiseStrength * shred
                          - uDetachment * age * 0.55;

          float d = smoothstep(0.0, clamp(uSoftness, 0.05, 1.0), field);
          if (d <= 0.0) return 0.0;

          d *= smoothstep(0.0, max(uTailFade, 0.01), u);
          d *= 1.0 - smoothstep(1.0 - uHeadFade, 1.0, u) * step(0.001, uHeadFade);

          // ---- temperature ------------------------------------------------
          // Follows the *perturbed* shape rather than the distance to the axis, so
          // a tongue the large eddies pushed outward stays hot along its own spine
          // and cools toward its own tip \u2014 the difference between filaments that
          // are burning and filaments that have been painted orange onto a
          // cylinder. Reading it off the density instead would clamp to 1 across
          // the whole core and flatten the flame into a single white blob.
          float interior = clamp(heatField * uHeatFocus, 0.0, 1.0);
          // Spent gas has mixed. It no longer has a hot axis and a cool skin \u2014
          // it is all roughly one temperature, simply dimming. Flattening the
          // radial profile with age is also what keeps the thin tail from
          // rendering as a stack of nested rings: that is where the radial
          // gradient is steepest, so that is where equal steps of temperature
          // are packed closest together and the high radiance exponent turns
          // them into visible bands.
          interior = mix(interior, 0.55, age * age * 0.65);
          // ...and behind the head it has also had time to radiate away.
          float cool = mix(uTailHeat, 1.0, pow(u, 0.55));
          heat = clamp(pow(interior, max(uHeatFalloff, 0.05)) * cool, 0.0, 1.0);

          // Cool gas close to the burning core is bathed in its light.
          bath = exp(-max(q - 0.5, 0.0) * uScatterFalloff) * (1.0 - heat);

          return d * uDensity;
        }

        void main() {
          vec3 ro = cameraPosition;
          vec3 rd = normalize(vWorld - ro);

          // The hull is a camera-facing strip through the axis, so every pixel
          // gets exactly one fragment and that fragment has to march the whole
          // volume along its ray. Bounding it with a sphere is what the obvious
          // implementation does, and it is ruinous here: the flame is stretched
          // two-and-a-half times taller than it is wide, so a sphere big enough
          // to hold it is two-and-a-half times too long in the direction almost
          // every ray actually travels \u2014 the fixed step budget gets spread over
          // a slab that is mostly empty and the volume samples at a fraction of
          // the resolution it should.
          //
          // Bounding with the *ellipsoid* the volume actually occupies instead
          // costs one extra dot product and buys back that factor directly as
          // step density. Solve it as a unit sphere in the squashed frame.
          float reach = REACH_HI * (1.0 + uBulge);
          vec3 up = vec3(0.0, 1.0, 0.0) - vTangent * vTangent.y;
          float upLen = length(up);
          up = upLen > 1e-3 ? up / upLen : vec3(1.0, 0.0, 0.0);
          vec3 side = cross(vTangent, up);

          float rPerp = max(vRadius * reach, uRadius * 0.2);
          float rUp   = rPerp * max(uPlume, 1.0);
          float rDown = rPerp * (1.0 + (max(uPlume, 1.0) - 1.0) * 0.25);
          // The plume only stretches upward, so the bound is an ellipsoid lifted
          // off the axis rather than centred on it.
          float rVert = (rUp + rDown) * 0.5;
          vec3 origin = vCenter + up * (rUp - rDown) * 0.5;
          // Looking down the barrel of the stream, a ray stays inside the volume
          // for its whole length; broadside, it is through in one diameter.
          float axial = abs(dot(rd, vTangent));
          float rLong = mix(rPerp, max(uStreamLength * 0.6, rPerp), axial * axial);

          vec3 o = ro - origin;
          vec3 eo = vec3(dot(o, side) / rPerp, dot(o, up) / rVert, dot(o, vTangent) / rLong);
          vec3 ed = vec3(dot(rd, side) / rPerp, dot(rd, up) / rVert, dot(rd, vTangent) / rLong);
          float ea = dot(ed, ed);
          float eb = dot(eo, ed);
          float ec = dot(eo, eo) - 1.0;
          float disc = eb * eb - ea * ec;
          if (disc <= 0.0) discard;
          float esq = sqrt(disc);
          float maxRadius = rPerp;
          float t0 = max((-eb - esq) / ea, 0.02);
          float t1 = (-eb + esq) / ea;

          // Clip the march on the opaque scene: correct occlusion by the ground
          // and the character, for free.
          float dzdt = (viewMatrix * vec4(rd, 0.0)).z;
          float packed = unpackRGBAToDepth(texture2D(uSceneDepth, gl_FragCoord.xy / uResolution));
          float sceneViewZ = perspectiveDepthToViewZ(packed, uCameraNear, uCameraFar);
          float tScene = dzdt < -1e-5 ? sceneViewZ / dzdt : 1e6;
          t1 = min(t1, tScene);
          if (t1 <= t0) discard;

          float steps = clamp(uSteps, 6.0, 72.0);
          float baseStep = (t1 - t0) / steps;
          // Dither the entry point: a fixed start turns the slices into visible
          // onion rings, a per-pixel offset turns them into grain the bloom eats.
          float t = t0 + baseStep * hash13(vec3(gl_FragCoord.xy, fract(uTime) * 64.0));

          // One flicker value for the whole ray \u2014 the flame brightens and dims
          // as a body, not per sample. Two rates: a slow roll from the bulk of
          // the gas, a fast tremor from the burn itself.
          // Amplitude deliberately modest and clamped. This multiplies the whole
          // ray, so a swing wide enough to look dramatic on paper reads on screen
          // as the fireball guttering out for a frame at a time.
          float flickN = vnoise(vec3(uTime * 5.3, uSeed, 0.0)) * 0.7
                       + vnoise(vec3(uTime * 13.1, uSeed * 2.0, 5.0)) * 0.3;
          float flick = clamp(1.0 + uFlicker * 0.6 * (flickN * 2.0 - 1.0), 0.4, 1.7);

          vec3 acc = vec3(0.0);
          float transmittance = 1.0;
          // The hull has to be wide enough for the noise to push the volume out
          // to its full reach, which leaves most rays crossing a lot of empty
          // space. Coasting through it at a coarser stride \u2014 and dropping back
          // to the fine one the moment anything is hit \u2014 buys back the cost of
          // that headroom without thinning the samples where they matter.
          float stride = 1.0;

          for (int i = 0; i < 72; i++) {
            if (t >= t1 || transmittance < 0.012) break;

            float heat, bath;
            float d = flameSample(ro + rd * t, heat, bath);
            float stepSize = baseStep * stride;

            if (d > 0.002) {
              stride = 1.0;
              stepSize = baseStep;
              // Soften the contact with whatever the march ran into.
              d *= clamp((tScene - t) / max(maxRadius * 0.6, 1e-3), 0.0, 1.0);

              float kelvin = mix(uTempEdge, uTempCore, heat);
              // The palette blend keeps the editor's four colour stops meaningful
              // without letting them fight the physics: at 0 the flame is a pure
              // radiator, at 1 it is the hand-authored ramp.
              vec3 artistic = gradient4(uColorCore, uColorMid, uColorEdge, uColorSmoke,
                                        pow(1.0 - heat, 0.85));
              vec3 tint = mix(blackbody(kelvin), artistic, clamp(uPalette, 0.0, 1.0));

              // Stefan-Boltzmann. This single exponent is what gives the volume
              // its enormous internal dynamic range: a white-hot core forty times
              // brighter than the red gas two centimetres outside it.
              float power = pow(kelvin / max(uTempCore, 1.0), uEmissionCurve);
              vec3 emission = tint * power;

              // Single scatter: the sooty gas wrapped around the burn does not
              // radiate on its own, it reflects. Without this term the fringe
              // and the smoky underside collapse to flat black and the flame
              // loses the halo that sits between it and the smoke.
              emission += mix(uColorEdge, uColorMid, bath) * uScatter * bath * bath * 0.06;

              acc += emission * uEmission * flick * d * transmittance * stepSize;

              // Soot extinction: the cool fringe blocks the background hard, and
              // even the hot gas keeps enough of it to occlude its own far side,
              // which is what leaves visible structure in the fireball instead
              // of one integrated white disc.
              // Squared, so only the genuinely white-hot gas turns clear. Fading
              // the soot away linearly with temperature thins the merely warm
              // gas on the near face too, and that gas is exactly what draws the
              // dark filaments across a real fireball's bright interior.
              transmittance *= exp(-d * uSoot * mix(1.0, uCoreClarity, heat * heat) * stepSize);
            } else {
              stride = min(stride * 1.6, 2.2);
            }

            t += stepSize;
          }

          float alpha = clamp((1.0 - transmittance) * uOpacity, 0.0, 1.0);
          vec3 color = acc * uOpacity * uGlobalGlow * mix(0.65, 1.0, uShaderIntensity);
          if (alpha < 0.002 && max(color.r, max(color.g, color.b)) < 0.002) discard;

          gl_FragColor = vec4(color, alpha);
        }
      `})}sync(){let e=c.fire,t=c.global,o=this.uniforms;o.uRadius.value=e.flameWidth,o.uHeadSize.value=e.headSize,o.uPlume.value=e.flameHeight,o.uWakeSpread.value=e.wakeSpread,o.uDetachment.value=e.detachment,o.uSoftness.value=e.softness,o.uShred.value=e.shred,o.uBulge.value=e.bulge,o.uBulgeScale.value=e.bulgeScale,o.uFlow.value=e.flameSpeed*t.noiseSpeed,o.uBuoyancy.value=e.buoyancy*t.noiseSpeed,o.uSwirl.value=e.flameCurl*t.turbulence,o.uSwirlSpeed.value=e.flameSpeed*.35*t.noiseSpeed,o.uVortex.value=e.vortex*t.turbulence,o.uRingFreq.value=e.ringFrequency,o.uRingSpeed.value=e.ringSpeed*t.noiseSpeed,o.uNoiseFrequency.value=e.noiseFrequency*t.noiseFrequency,o.uNoiseStrength.value=.28*e.flameTurbulence*e.noiseStrength*t.turbulence*t.noiseStrength,o.uWarp.value=e.flameWarp*t.turbulence,o.uTongue.value=e.tongueStretch,o.uStreamStretch.value=e.streamStretch,o.uWisp.value=e.wisps,o.uFlicker.value=e.flicker,o.uLick.value=e.lick,o.uOctaves.value=e.detailOctaves,o.uTempCore.value=e.tempCore,o.uTempEdge.value=e.tempEdge,o.uEmissionCurve.value=e.emissionCurve,o.uHeatFocus.value=e.heatFocus,o.uHeatFalloff.value=e.heatFalloff,o.uHeatFollow.value=e.heatFollow,o.uTailHeat.value=e.tailHeat,o.uPalette.value=e.paletteBlend,o.uScatter.value=e.scatter,o.uScatterFalloff.value=e.scatterFalloff,o.uDensity.value=e.volumeDensity,o.uSoot.value=e.soot,o.uCoreClarity.value=e.coreClarity,o.uEmission.value=e.glow*2.4,o.uOpacity.value=e.opacity*t.opacity,o.uSteps.value=e.volumeSteps,o.uColorCore.value.copy(g(e.colorCore)),o.uColorMid.value.copy(g(e.colorMid)),o.uColorEdge.value.copy(g(e.colorEdge)),o.uColorSmoke.value.copy(g(e.colorSmoke))}};var be=class extends q{constructor({upright:e=!1,stream:t=!1,frequency:o=2.2,speed:i=1.4,strength:a=1}={}){super({transparent:!0,depthWrite:!1,depthTest:!1,blending:ve,side:K,toneMapped:!1,uniforms:H({uStrength:{value:a},uFrequency:{value:o},uSpeed:{value:i},uHeight:{value:1},uFalloff:{value:1},uSeed:{value:Math.random()*10},uRise:{value:1}}),defines:{...e?{UPRIGHT:""}:{},...t?{STREAM:""}:{}},vertexShader:`
        uniform float uHeight;
        varying vec2 vUv;
        varying vec3 vWorld;

        void main() {
          vUv = uv;
          vec3 pos = position;
          #ifdef UPRIGHT
            pos.y += uv.y * (uHeight - 1.0);
          #endif
          vec4 world = modelMatrix * vec4(pos, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uStrength;
        uniform float uFrequency;
        uniform float uSpeed;
        uniform float uFalloff;
        uniform float uSeed;
        uniform float uRise;
        uniform float uShaderIntensity;

        varying vec2 vUv;
        varying vec3 vWorld;

        ${I}

        void main() {
          vec3 np = vec3(vWorld.xz * uFrequency, vWorld.y * uFrequency * 0.6 - uTime * uSpeed * uRise + uSeed);
          float nx = snoise(np);
          float ny = snoise(np + vec3(19.3, 7.7, 31.1));

          // Fade at the silhouette so the warp never shows a hard border.
          vec2 c = (vUv - 0.5) * 2.0;
          float mask = 1.0 - smoothstep(0.35, 1.0, length(vec2(c.x, c.y * uFalloff)));
          #ifdef UPRIGHT
            mask = (1.0 - smoothstep(0.25, 1.0, vUv.y)) * smoothstep(0.0, 0.12, vUv.x);
          #endif
          #ifdef STREAM
            // Long camera-facing strip: feather across it, fade out at the tail
            // only \u2014 the head keeps its full shimmer.
            mask = (1.0 - smoothstep(0.35, 1.0, abs(c.y))) * smoothstep(0.0, 0.18, vUv.x);
          #endif

          float strength = uStrength * uShaderIntensity * mask;
          if (strength < 0.002) discard;

          gl_FragColor = vec4(vec2(nx, ny) * 0.5 + 0.5, strength, mask);
        }
      `})}};var U=Object.freeze({SOFT:0,SMOKE:1,STREAK:2,LEAF:3,CHIP:4,RING:5}),ut={start:3,origin:3,velocity:3,color:3,spawn:1,life:1,size:1,seed:1,spin:1},ri=new b,le=new w,Ue=class{constructor({name:e,capacity:t=2e3,shape:o=U.SOFT,additive:i=!0,curl:a=!1,stretch:s=!1,swirl:r=!1,lit:h=!1,softFade:v=.6}){this.name=e,this.capacity=t,this.cursor=0;let m=new Lt;m.setAttribute("position",new W(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),m.setAttribute("uv",new W(new Float32Array([0,0,1,0,1,1,0,1]),2)),m.setIndex(new W(new Uint16Array([0,1,2,0,2,3]),1)),this.data={},this.attributes={};for(let[p,S]of Object.entries(ut)){let k=new Float32Array(t*S),x=new At(k,S).setUsage(fe);this.data[p]=k,this.attributes[p]=x,m.setAttribute(`a${p[0].toUpperCase()}${p.slice(1)}`,x)}this.data.life.fill(0),m.instanceCount=0,m.boundingSphere=new Ge(new w,1e4),this.geometry=m;let y={SHAPE:o};a&&(y.USE_CURL=""),s&&(y.USE_STRETCH=""),r&&(y.USE_SWIRL=""),h&&(y.USE_LIT=""),this.material=new q({defines:y,transparent:!0,depthWrite:!1,depthTest:!0,blending:i?de:ve,side:K,toneMapped:!1,uniforms:H({uGravity:{value:new w(0,-4.5,0)},uDrag:{value:.9},uTurbulence:{value:.6},uTurbFrequency:{value:.45},uTurbSpeed:{value:.35},uSwirl:{value:0},uSwirlExpand:{value:.4},uSpeedScale:{value:1},uSizeScale:{value:1},uLifeScale:{value:1},uEndSize:{value:.4},uSizeIn:{value:.08},uFadeIn:{value:.08},uFadeOut:{value:.55},uOpacity:{value:1},uGlow:{value:1},uStretch:{value:.15},uSoftFade:{value:v},uColor0:{value:new b(1,1,1)},uColor1:{value:new b(1,.7,.3)},uColor2:{value:new b(.6,.15,.05)},uColor3:{value:new b(.08,.06,.06)},uLightDir:{value:new w(.4,.8,.35).normalize()},uSoftness:{value:1}}),vertexShader:io,fragmentShader:ao}),this.mesh=new O(m,this.material),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.layers.set(_.VFX),this.mesh.renderOrder=i?12:10,this.mesh.name=`Particles:${e}`,this._ranges=[],this._dirty=!1}get object3D(){return this.mesh}get uniforms(){return this.material.uniforms}emit(e,t){if(e<=0)return;e=Math.min(e,this.capacity);let{position:o,radius:i=0,direction:a=null,speed:s=1,speedVariance:r=.35,spread:h=.5,inherit:v=null,anchor:m=null,size:y=.2,sizeVariance:p=.4,life:S=1,lifeVariance:k=.3,spin:x=0,tint:R=null,time:M=0}=t,A=this.data;for(let ee=0;ee<e;ee++){let E=this.cursor;this.cursor=(this.cursor+1)%this.capacity,this._markDirty(E);let D=E*3,F=0,Y=0,ce=0;if(i>0){let ze=Math.random(),De=i*Math.cbrt(ze),Oe=Math.random()*Math.PI*2,V=Math.acos(2*Math.random()-1),te=Math.sin(V);F=De*te*Math.cos(Oe),Y=De*Math.cos(V),ce=De*te*Math.sin(Oe)}A.start[D+0]=o.x+F,A.start[D+1]=o.y+Y,A.start[D+2]=o.z+ce;let xe=m??o;A.origin[D+0]=xe.x,A.origin[D+1]=xe.y,A.origin[D+2]=xe.z,a?le.copy(a):le.set(0,1,0),h>0&&(le.x+=(Math.random()-.5)*2*h,le.y+=(Math.random()-.5)*2*h,le.z+=(Math.random()-.5)*2*h),le.normalize().multiplyScalar(s*(1+(Math.random()-.5)*2*r)),v&&le.add(v),A.velocity[D+0]=le.x,A.velocity[D+1]=le.y,A.velocity[D+2]=le.z,A.spawn[E]=M,A.life[E]=Math.max(.05,S*(1+(Math.random()-.5)*2*k)),A.size[E]=Math.max(.001,y*(1+(Math.random()-.5)*2*p)),A.seed[E]=Math.random(),A.spin[E]=(Math.random()-.5)*2*x,R?(A.color[D+0]=R.r,A.color[D+1]=R.g,A.color[D+2]=R.b):(A.color[D+0]=1,A.color[D+1]=1,A.color[D+2]=1)}}countLive(e){let{spawn:t,life:o}=this.data,i=this.uniforms.uLifeScale.value,a=0;for(let s=0;s<this.capacity;s++){let r=e-t[s];r>=0&&r<=o[s]*i&&a++}return a}_markDirty(e){this.geometry.instanceCount=Math.max(this.geometry.instanceCount,e+1),this._dirty=!0;let t=this._ranges,o=t[t.length-1];o&&e===o[0]+o[1]?o[1]++:t.push([e,1])}flush(){if(this._dirty){for(let[e,t]of Object.entries(ut)){let o=this.attributes[e];o.needsUpdate=!0,o.clearUpdateRanges?.();for(let[i,a]of this._ranges)o.addUpdateRange?.(i*t,a*t)}this._ranges.length=0,this._dirty=!1}}setGradient(e,t,o,i){let a=this.uniforms;a.uColor0.value.copy(e),a.uColor1.value.copy(t),a.uColor2.value.copy(o),a.uColor3.value.copy(i??o)}reset(){this.geometry.instanceCount=0,this.data.life.fill(0),this.data.spawn.fill(-1e4);for(let e of Object.keys(ut))this.attributes[e].needsUpdate=!0;this._ranges.length=0,this._dirty=!1,this.cursor=0}dispose(){this.geometry.dispose(),this.material.dispose()}},io=`
  uniform float uTime;
  uniform vec3  uGravity;
  uniform float uDrag;
  uniform float uTurbulence;
  uniform float uTurbFrequency;
  uniform float uTurbSpeed;
  uniform float uSwirl;
  uniform float uSwirlExpand;
  uniform float uSpeedScale;
  uniform float uSizeScale;
  uniform float uLifeScale;
  uniform float uEndSize;
  uniform float uSizeIn;
  uniform float uStretch;

  attribute vec3  aStart;
  attribute vec3  aOrigin;
  attribute vec3  aVelocity;
  attribute vec3  aColor;
  attribute float aSpawn;
  attribute float aLife;
  attribute float aSize;
  attribute float aSeed;
  attribute float aSpin;

  varying vec2  vUv;
  varying float vT;
  varying float vSeed;
  varying vec3  vTint;
  varying float vViewZ;
  varying vec3  vNormalish;

  ${I}

  void main() {
    vUv = uv;
    vSeed = aSeed;
    vTint = aColor;

    float life = aLife * uLifeScale;
    float age = uTime - aSpawn;
    float t = age / max(life, 1e-4);
    vT = t;

    // Dead particles are pushed outside the clip volume; the GPU discards the
    // whole triangle before rasterisation.
    if (age < 0.0 || t > 1.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    vec3 vel = aVelocity * uSpeedScale;

    // Analytic exponential drag \u2014 exact, and independent of frame rate.
    float k = max(uDrag, 1e-3);
    float travel = (1.0 - exp(-k * age)) / k;
    vec3 pos = aStart + vel * travel + 0.5 * uGravity * age * age;

    #ifdef USE_SWIRL
      // Orbit a travelling anchor: the anchor drifts with the emitter velocity
      // while the particle's offset rotates and expands around it.
      vec3 anchor = aOrigin + vel * travel;
      vec3 rel = aStart - aOrigin;
      float ang = uSwirl * age + aSeed * 6.2831;
      float c = cos(ang), s = sin(ang);
      vec3 rotated = vec3(rel.x * c - rel.z * s, rel.y, rel.x * s + rel.z * c);
      rotated *= 1.0 + uSwirlExpand * t;
      pos = anchor + rotated + vec3(0.0, 0.5 * uGravity.y * age * age, 0.0);
    #endif

    // Turbulence: a cheap deterministic wobble, optionally upgraded to real
    // curl noise for the heavier smoke/flame systems.
    #ifdef USE_CURL
      pos += curlNoise(aStart * uTurbFrequency + vec3(0.0, uTime * uTurbSpeed, 0.0) + aSeed * 4.0)
             * uTurbulence * age;
    #else
      vec3 wobble = vec3(
        sin(age * 3.1 + aSeed * 41.0),
        cos(age * 2.3 + aSeed * 17.0),
        sin(age * 2.7 + aSeed * 73.0)
      );
      pos += wobble * uTurbulence * age * 0.55;
    #endif

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewZ = mvPosition.z;

    // Size over lifetime.
    float grow = smoothstep(0.0, max(uSizeIn, 1e-3), t);
    float size = aSize * uSizeScale * mix(1.0, uEndSize, t) * grow;

    vec2 corner = position.xy * size;

    #ifdef USE_STRETCH
      vec3 velView = (modelViewMatrix * vec4(vel, 0.0)).xyz;
      vec2 dir = normalize(velView.xy + vec2(1e-5));
      vec2 perp = vec2(-dir.y, dir.x);
      float stretch = 1.0 + uStretch * length(vel);
      corner = dir * (position.y * size * stretch) + perp * (position.x * size);
      vNormalish = vec3(dir, 0.0);
    #else
      float rot = aSpin * age + aSeed * 6.2831;
      corner = rot2(rot) * corner;
      vNormalish = normalize(vec3(position.xy, 0.75));
    #endif

    mvPosition.xy += corner;
    gl_Position = projectionMatrix * mvPosition;
  }
`,ao=`
  uniform float uTime;
  uniform float uOpacity;
  uniform float uGlow;
  uniform float uFadeIn;
  uniform float uFadeOut;
  uniform float uSoftFade;
  uniform float uSoftness;
  uniform vec3  uColor0;
  uniform vec3  uColor1;
  uniform vec3  uColor2;
  uniform vec3  uColor3;
  uniform vec3  uLightDir;
  uniform vec2  uResolution;
  uniform sampler2D uSceneDepth;
  uniform float uCameraNear;
  uniform float uCameraFar;
  uniform float uGlobalGlow;

  varying vec2  vUv;
  varying float vT;
  varying float vSeed;
  varying vec3  vTint;
  varying float vViewZ;
  varying vec3  vNormalish;

  ${I}
  ${X}

  float shapeMask(vec2 uv) {
    vec2 c = (uv - 0.5) * 2.0;
    float d = length(c);

    #if SHAPE == 0                       // SOFT
      return smoothstep(1.0, 0.0, d);

    #elif SHAPE == 1                     // SMOKE
      float n = fbm3(vec3(c * 1.6, vSeed * 21.0 + uTime * 0.25));
      return smoothstep(1.0, 0.05, d + n * 0.42) * 0.9;

    #elif SHAPE == 2                     // STREAK
      float core = smoothstep(1.0, 0.0, abs(c.x) * 3.4);
      float len = smoothstep(1.0, 0.0, abs(c.y));
      return core * len;

    #elif SHAPE == 3                     // LEAF
      float w = max(0.0, 1.0 - c.y * c.y);
      float body = smoothstep(w * 0.62, w * 0.30, abs(c.x));
      float vein = smoothstep(0.06, 0.0, abs(c.x)) * 0.35;
      return clamp(body - vein * 0.4, 0.0, 1.0);

    #elif SHAPE == 4                     // CHIP
      float ang = atan(c.y, c.x);
      float r = 0.62 + 0.24 * sin(ang * 5.0 + vSeed * 30.0) + 0.1 * sin(ang * 9.0 - vSeed * 11.0);
      return smoothstep(r, r - 0.14, d);

    #else                                // RING
      return smoothstep(0.14, 0.0, abs(d - 0.82));
    #endif
  }

  void main() {
    if (vT < 0.0 || vT > 1.0) discard;

    float mask = shapeMask(vUv);
    if (mask <= 0.004) discard;

    // Alpha over lifetime.
    float fade = smoothstep(0.0, max(uFadeIn, 1e-3), vT) *
                 (1.0 - smoothstep(clamp(uFadeOut, 0.0, 0.999), 1.0, vT));

    float alpha = mask * fade * uOpacity;

    // Soft particles: fade out where the quad intersects opaque geometry.
    vec2 screenUV = gl_FragCoord.xy / uResolution;
    alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, uSoftFade);
    if (alpha < 0.004) discard;

    vec3 color = gradient4(uColor0, uColor1, uColor2, uColor3, vT) * vTint;

    #ifdef USE_LIT
      // Cheap wrapped diffuse so opaque debris does not read as flat silhouettes.
      float ndl = dot(normalize(vNormalish), uLightDir) * 0.5 + 0.5;
      color *= mix(0.45, 1.25, ndl);
    #endif

    color *= uGlow * uGlobalGlow;

    // Non-premultiplied: three's Additive/Normal blend modes both multiply by
    // the source alpha themselves.
    gl_FragColor = vec4(color, alpha);
  }
`;var ht=class{constructor(e){this.scene=e,this.systems=new Map}get(e,t){let o=this.systems.get(e);return o||(o=new Ue({name:e,...t}),this.systems.set(e,o),this.scene.add(o.object3D)),o}flush(){for(let e of this.systems.values())e.flush()}countLive(e){let t=0;for(let o of this.systems.values())t+=o.countLive(e);return t}reset(){for(let e of this.systems.values())e.reset()}dispose(){for(let e of this.systems.values())this.scene.remove(e.object3D),e.dispose();this.systems.clear()}},B=class{constructor(e=30){this.rate=e,this._accumulator=0}tick(e,t=this.rate){this._accumulator+=t*c.global.emissionRate*e;let o=Math.floor(this._accumulator);return this._accumulator-=o,Math.min(o,240)}reset(){this._accumulator=0}};var Se=class{constructor(e,t=null,o=0){this.factory=e,this.reset=t,this.free=[],this.activeCount=0;for(let i=0;i<o;i++)this.free.push(e())}acquire(){let e=this.free.pop()??this.factory();return this.activeCount++,e}release(e){e&&(this.reset?.(e),this.free.push(e),this.activeCount=Math.max(0,this.activeCount-1))}dispose(e){e&&this.free.forEach(e),this.free.length=0,this.activeCount=0}};var ae=Object.freeze({FIRE:0,WATER:1,AIR:2,EARTH:3}),so=`
  uniform float uTime;
  uniform float uAge;
  uniform float uDisplace;
  uniform float uSeed;
  uniform float uTurbulence;

  varying vec3  vNormalW;
  varying vec3  vViewDir;
  varying float vDisp;
  varying vec2  vUv;
  varying float vViewZ;

  ${I}

  void main() {
    vUv = uv;

    // Billowing surface: several octaves of noise pushed along the normal,
    // scrolling outward as the burst expands.
    vec3 np = normal * (1.6 + uAge * 1.4) + vec3(uSeed * 13.0) - vec3(0.0, uTime * 0.6, 0.0);
    float n = fbm4(np) * 0.6 + ridged(np * 1.3, 4) * 0.4;
    vDisp = n;

    float amount = uDisplace * (0.35 + uAge * 0.9) * uTurbulence;
    vec3 pos = position + normal * n * amount;

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = cameraPosition - world.xyz;

    vec4 mv = viewMatrix * world;
    vViewZ = mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,ro=`
  uniform float uTime;
  uniform float uAge;
  uniform float uSeed;
  uniform float uIntensity;
  uniform float uFresnel;
  uniform float uOpacity;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;
  uniform float uGlobalGlow;
  uniform float uShaderIntensity;
  uniform vec2  uResolution;
  uniform sampler2D uSceneDepth;
  uniform float uCameraNear;
  uniform float uCameraFar;

  varying vec3  vNormalW;
  varying vec3  vViewDir;
  varying float vDisp;
  varying vec2  vUv;
  varying float vViewZ;

  ${I}
  ${X}

  void main() {
    float fres = fresnelTerm(vViewDir, vNormalW, 2.2, 1.0) * uFresnel;
    float heat = clamp(vDisp * 0.5 + 0.5, 0.0, 1.0);

    // Dissolve the shell away over the burst's life.
    vec2 dis = dissolveMask(heat, uAge * 1.15 - 0.15, 0.3);

    float alpha = uOpacity;
    vec3 color;

    #if BURST_MODE == 0                     /* FIRE */
      color = gradient4(uColorA, uColorB, uColorC, uColorC * 0.15, 1.0 - heat);
      color += dis.y * uColorA * 3.0;
      alpha *= (1.0 - uAge) * (0.55 + fres * 0.8) * dis.x;

    #elif BURST_MODE == 1                   /* WATER */
      // A splash dome is water with foam riding on it: the billowing noise the
      // vertex stage already computed doubles as the foam mask, so the crests of
      // the dome go white and opaque while the troughs stay deep and glassy.
      float crestFoam = smoothstep(0.5, 0.95, heat);
      float bubbles = smoothstep(0.55, 0.05, voronoi2(vNormalW.xy * 11.0 + vNormalW.z * 4.0 + uSeed).x);
      color = mix(uColorA, uColorB, heat * 0.85);
      color = mix(color, uColorC * (0.75 + 0.5 * bubbles), crestFoam);
      color += uColorC * fres * 0.9;
      alpha *= (1.0 - uAge) * (0.2 + fres * 0.85 + crestFoam * 0.8) * dis.x;

    #elif BURST_MODE == 2                   /* AIR */
      color = mix(uColorA, uColorB, fres);
      alpha *= (1.0 - uAge) * fres * 0.85 * dis.x;

    #else                                   /* EARTH */
      color = mix(uColorA, uColorB, heat * 0.8);
      alpha *= (1.0 - uAge) * (0.5 + heat * 0.4) * dis.x;
    #endif

    alpha = clamp(alpha, 0.0, 1.0);
    vec2 screenUV = gl_FragCoord.xy / uResolution;
    alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, 0.6);
    if (alpha < 0.004) discard;

    color *= uIntensity * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);
    gl_FragColor = vec4(color, alpha);
  }
`,ct=class{constructor(e){this.group=new ge,this.group.name="Bursts",e.add(this.group),this.geometry=new Ne(1,4),this.pools=new Map,this.active=[]}_poolFor(e){let t=this.pools.get(e);return t||(t=new Se(()=>this._create(e),o=>{o.mesh.visible=!1,this.group.remove(o.mesh)}),this.pools.set(e,t)),t}_create(e){let t=new q({defines:{BURST_MODE:e},transparent:!0,depthWrite:!1,depthTest:!0,blending:de,side:K,toneMapped:!1,uniforms:H({uAge:{value:0},uSeed:{value:Math.random()},uDisplace:{value:.45},uTurbulence:{value:1},uIntensity:{value:1},uFresnel:{value:1},uOpacity:{value:1},uColorA:{value:new b(1,.9,.6)},uColorB:{value:new b(1,.45,.1)},uColorC:{value:new b(.4,.08,.03)}}),vertexShader:so,fragmentShader:ro}),o=new O(this.geometry,t);return o.layers.set(_.VFX),o.renderOrder=14,o.frustumCulled=!1,{mesh:o,material:t,mode:e,age:0,life:1,radius:1,endRadius:2}}spawn(e,t,o={}){let{radius:i=.4,endRadius:a=3,life:s=.9,intensity:r=1,opacity:h=1,fresnel:v=1,displace:m=.45,turbulence:y=1,colorA:p=null,colorB:S=null,colorC:k=null,squash:x=1}=o,R=this._poolFor(e).acquire(),M=R.material.uniforms;return R.age=0,R.life=Math.max(.05,s),R.radius=i,R.endRadius=a,R.squash=x,M.uAge.value=0,M.uSeed.value=Math.random()*10,M.uIntensity.value=r,M.uOpacity.value=h,M.uFresnel.value=v,M.uDisplace.value=m,M.uTurbulence.value=y,p&&M.uColorA.value.copy(p),S&&M.uColorB.value.copy(S),k&&M.uColorC.value.copy(k),R.mesh.position.copy(t),R.mesh.scale.setScalar(i),R.mesh.visible=!0,this.group.add(R.mesh),this.active.push(R),R}update(e){for(let t=this.active.length-1;t>=0;t--){let o=this.active[t];o.age+=e;let i=Math.min(1,o.age/o.life);o.material.uniforms.uAge.value=i;let a=o.radius+(o.endRadius-o.radius)*N.outQuint(i);o.mesh.scale.set(a,a*o.squash,a),i>=1&&(this.active.splice(t,1),this._poolFor(o.mode).release(o))}}clear(){for(let e of this.active)this._poolFor(e.mode).release(e);this.active.length=0}dispose(){this.clear();for(let e of this.pools.values())e.dispose(t=>t.material.dispose());this.pools.clear(),this.geometry.dispose(),this.group.parent?.remove(this.group)}};var P=Object.freeze({SCORCH:0,RIPPLE:1,CRACK:2,SHOCKWAVE:3,DUSTRING:4,FOAM:5}),no=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,lo=`
  uniform float uTime;
  uniform float uAge;        // 0..1 normalised lifetime
  uniform float uSeed;
  uniform float uIntensity;
  uniform float uWidth;      // crack / ring thickness
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform float uGlobalGlow;
  varying vec2 vUv;

  ${I}
  ${X}

  void main() {
    vec2 c = (vUv - 0.5) * 2.0;
    float d = length(c);
    if (d > 1.0) discard;

    float alpha = 0.0;
    vec3 color = uColorA;
    float fadeOut = 1.0 - smoothstep(0.55, 1.0, uAge);

    #if DECAL == 0                                   /* SCORCH */
      float n = fbm3(vec3(c * 2.4, uSeed * 13.0));
      float burn = smoothstep(1.0, 0.15, d + n * 0.45);
      float embers = pow(max(0.0, snoise(vec3(c * 6.0, uSeed * 9.0 + uTime * 0.35))), 4.0);
      alpha = burn * (0.85 * fadeOut);
      color = mix(uColorA, uColorB, embers * (1.0 - uAge));
      color += embers * uColorB * 2.5 * (1.0 - smoothstep(0.0, 0.6, uAge));

    #elif DECAL == 1                                 /* RIPPLE */
      float radius = mix(0.05, 1.0, sqrt(uAge));
      float ring = smoothstep(uWidth, 0.0, abs(d - radius));
      float inner = smoothstep(radius, radius - 0.35, d) * 0.22;
      float wobble = 0.75 + 0.25 * snoise(vec3(c * 5.0, uSeed * 4.0 + uTime));
      alpha = (ring * wobble + inner) * fadeOut;
      color = mix(uColorA, uColorB, ring);

    #elif DECAL == 2                                 /* CRACK */
      float ang = atan(c.y, c.x);
      float branch = ridged(vec3(cos(ang), sin(ang), uSeed * 5.0) * 2.6, 4);
      float spread = smoothstep(0.0, 0.45, uAge);
      float radial = smoothstep(spread, spread * 0.35, d);
      float crack = smoothstep(0.55 - uWidth * 0.35, 0.85, branch) * radial;
      float glow = crack * (1.0 - smoothstep(0.1, 0.8, uAge));
      alpha = clamp(crack * 0.95 * fadeOut, 0.0, 1.0);
      color = mix(uColorA, uColorB, glow);
      color += uColorB * glow * 1.8;

    #elif DECAL == 3                                 /* SHOCKWAVE */
      float radius = mix(0.0, 1.0, pow(uAge, 0.55));
      float ring = smoothstep(uWidth, 0.0, abs(d - radius));
      alpha = ring * (1.0 - uAge) * 0.9;
      color = mix(uColorA, uColorB, ring);

    #elif DECAL == 4                                 /* DUSTRING */
      float radius = mix(0.1, 1.0, pow(uAge, 0.4));
      float n = fbm3(vec3(c * 3.1, uSeed * 7.0 + uTime * 0.2));
      float puff = smoothstep(radius, radius * 0.35, d) * (0.6 + n * 0.5);
      alpha = puff * (1.0 - uAge) * 0.7;
      color = mix(uColorA, uColorB, n * 0.5 + 0.5);

    #else                                            /* FOAM */
      // A sheet of foam thrown outward by the impact, which then drains from
      // the middle and dries back into a ring, over wet stone that darkens and
      // slowly evaporates.
      float front = mix(0.12, 1.0, pow(uAge, 0.42));
      float n = fbm3(vec3(c * 2.6, uSeed * 17.0 + uTime * 0.12));
      // Water runs outward in fingers, so the front is never a clean circle.
      float ang = atan(c.y, c.x);
      float fingers = 0.68 + 0.32 * snoise(vec3(cos(ang), sin(ang), uSeed * 3.0) * 3.5);
      float edge = d + n * 0.26;
      float reach = front * fingers;

      float sheet = smoothstep(reach, reach - 0.3, edge);
      float drain = smoothstep(reach * uAge * 0.9 - 0.05, reach * uAge + 0.3, edge + n * 0.12);
      float foam = sheet * mix(1.0, drain, smoothstep(0.12, 0.85, uAge));

      // Cell noise turns the sheet into bubbles instead of flat white paint.
      vec2 cell = voronoi2(c * 9.0 + uSeed * 30.0);
      float bubbles = smoothstep(0.55, 0.04, cell.x);
      float rim = smoothstep(0.09, 0.0, abs(edge - reach)) * (1.0 - uAge);

      float wet = sheet * (1.0 - smoothstep(0.3, 1.0, uAge));
      float mask = clamp(foam * (0.5 + 0.65 * bubbles) + rim * 0.9, 0.0, 1.0);
      alpha = clamp(wet * 0.5 + mask, 0.0, 1.0) * fadeOut;
      color = mix(uColorA, uColorB, clamp(mask * 1.3, 0.0, 1.0));
    #endif

    alpha *= uIntensity;
    if (alpha < 0.004) discard;

    color *= uGlobalGlow;
    gl_FragColor = vec4(color, alpha);
  }
`,dt=class{constructor(e){this.group=new ge,this.group.name="GroundDecals",e.add(this.group),this.geometry=new zt(1,1).rotateX(-Math.PI/2),this.active=[],this.pools=new Map}_poolFor(e){let t=this.pools.get(e);return t||(t=new Se(()=>this._createDecal(e),o=>{o.mesh.visible=!1,this.group.remove(o.mesh)}),this.pools.set(e,t)),t}_createDecal(e){let t=e===P.RIPPLE||e===P.SHOCKWAVE,o=new q({defines:{DECAL:e},transparent:!0,depthWrite:!1,depthTest:!0,blending:t?de:ve,toneMapped:!1,uniforms:H({uAge:{value:0},uSeed:{value:Math.random()},uIntensity:{value:1},uWidth:{value:.12},uColorA:{value:new b(.1,.06,.05)},uColorB:{value:new b(1,.5,.15)}}),vertexShader:no,fragmentShader:lo}),i=new O(this.geometry,o);return i.layers.set(_.VFX),i.renderOrder=t?8:6,i.frustumCulled=!1,{mesh:i,material:o,type:e,age:0,life:1,radius:1,growth:0}}spawn(e,t,o={}){let{radius:i=2,life:a=2,colorA:s=null,colorB:r=null,intensity:h=1,width:v=.12,growth:m=0,height:y=.02}=o,p=this._poolFor(e).acquire(),S=p.material.uniforms;return p.age=0,p.life=Math.max(.05,a),p.radius=i,p.growth=m,S.uAge.value=0,S.uSeed.value=Math.random(),S.uIntensity.value=h,S.uWidth.value=v,s&&S.uColorA.value.copy(s),r&&S.uColorB.value.copy(r),p.mesh.position.set(t.x,y,t.z),p.mesh.rotation.y=Math.random()*Math.PI*2,p.mesh.scale.setScalar(i*2),p.mesh.visible=!0,this.group.add(p.mesh),this.active.push(p),p}update(e){for(let t=this.active.length-1;t>=0;t--){let o=this.active[t];o.age+=e;let i=o.age/o.life;o.material.uniforms.uAge.value=i,o.growth!==0&&o.mesh.scale.setScalar(o.radius*2*(1+o.growth*i)),i>=1&&(this.active.splice(t,1),this._poolFor(o.type).release(o))}}clear(){for(let e of this.active)this._poolFor(e.type).release(e);this.active.length=0}dispose(){this.clear();for(let e of this.pools.values())e.dispose(t=>t.material.dispose());this.pools.clear(),this.geometry.dispose(),this.group.parent?.remove(this.group)}};var d={},Q=new w,Z=new w,qe=new w,uo=new b,ho=new b,co=new b,fo=new b;function Wt(n,e,t){return(.34+.66*Math.pow(n,.55))*(1+t*Math.pow(1-n,1.8))*(1+(e-1)*me(.62,1,n))}var He=class extends re{constructor(e){super("fire",e)}createShaders(){this.ribbon=new we(72,{frame:!0}),this.hullPoints=[];for(let e=0;e<70;e++)this.hullPoints.push(new w);this.fireMaterial=new We,this.fireMesh=new O(this.ribbon.geometry,this.fireMaterial),this.fireMesh.layers.set(_.VFX),this.fireMesh.renderOrder=11,this.distortionMaterial=new be({stream:!0,frequency:2.1,speed:1.5}),this.distortionMesh=new O(this.ribbon.geometry,this.distortionMaterial),this.distortionMesh.layers.set(_.DISTORTION);for(let e of[this.fireMesh,this.distortionMesh])e.frustumCulled=!1,e.matrixAutoUpdate=!1,this.group.add(e)}createParticles(){let e=this.ctx.particles;this.embers=e.get("fire.embers",{capacity:4e3,shape:U.SOFT,additive:!0,softFade:.4}),this.embers.uniforms.uGravity.value.set(0,1.4,0),this.embers.uniforms.uDrag.value=1.1,this.embers.uniforms.uEndSize.value=.05,this.embers.uniforms.uFadeOut.value=.25,this.sparks=e.get("fire.sparks",{capacity:2e3,shape:U.STREAK,additive:!0,stretch:!0,softFade:.3}),this.sparks.uniforms.uGravity.value.set(0,-9.5,0),this.sparks.uniforms.uDrag.value=.55,this.sparks.uniforms.uEndSize.value=.25,this.sparks.uniforms.uStretch.value=.12,this.smoke=e.get("fire.smoke",{capacity:1400,shape:U.SMOKE,additive:!1,curl:!0,softFade:1.2}),this.smoke.uniforms.uGravity.value.set(0,.75,0),this.smoke.uniforms.uDrag.value=1.6,this.smoke.uniforms.uEndSize.value=3.4,this.smoke.uniforms.uFadeIn.value=.18,this.smoke.uniforms.uFadeOut.value=.35,this.emberEmitter=new B,this.smokeEmitter=new B,this.sparkEmitter=new B}get trailLength(){return c.fire.streamLength}get impactDuration(){return .85}get fadeDuration(){return 1}pathHeight(e){let t=c.fire;return t.flightHeight*(.45+.55*me(0,.22,e))+t.flightArc*Math.sin(Math.PI*e)}onSpawn(){this.emberEmitter.reset(),this.smokeEmitter.reset(),this.sparkEmitter.reset(),this.fireMaterial.uniforms.uHeadFade.value=0,this.fireMaterial.uniforms.uSeed.value=Math.random()*20,this.ribbon.clear()}_syncUniforms(){let e=c.fire,t=c.global;this.fireMaterial.sync();let o=this.distortionMaterial.uniforms;o.uStrength.value=e.heatDistortion*t.distortion,o.uFrequency.value=.9+e.noiseFrequency*.5,o.uSpeed.value=e.flameSpeed*.8;let i=g(e.colorCore),a=g(e.colorMid),s=g(e.colorEdge),r=g(e.colorSmoke);this.embers.setGradient(i,a,s,r),this.embers.uniforms.uSizeScale.value=e.emberSize*t.particleSize*8,this.embers.uniforms.uLifeScale.value=t.particleLifetime,this.embers.uniforms.uSpeedScale.value=t.particleSpeed,this.embers.uniforms.uTurbulence.value=.55*t.turbulence,this.embers.uniforms.uGlow.value=e.glow*.55,this.sparks.setGradient(i,i,a,s),this.sparks.uniforms.uSizeScale.value=e.emberSize*t.particleSize*5,this.sparks.uniforms.uLifeScale.value=t.particleLifetime,this.sparks.uniforms.uSpeedScale.value=t.particleSpeed,this.sparks.uniforms.uGlow.value=e.glow*.9,this.smoke.setGradient(uo.copy(s).multiplyScalar(.14),ho.copy(r).multiplyScalar(5.5),co.copy(r).multiplyScalar(3),fo.copy(r).multiplyScalar(1.2)),this.smoke.uniforms.uSizeScale.value=e.smokeSize*t.particleSize,this.smoke.uniforms.uLifeScale.value=t.particleLifetime,this.smoke.uniforms.uOpacity.value=e.smokeDensity*t.opacity,this.smoke.uniforms.uGlow.value=1,this.smoke.uniforms.uTurbulence.value=.5*t.turbulence}onTravel(e){this._syncUniforms(),this._buildHull(),this._emitStream(e)}_buildHull(e=1){let t=c.fire,o=this.trailCount,i=this.trailPoints;if(o<2){this.ribbon.clear();return}let a=0;for(let M=1;M<o;M++)a+=i[M].distanceTo(i[M-1]);if(a<.001){this.ribbon.clear();return}let s=t.flameWidth*e,r=t.headSize,h=t.wakeSpread,v=s*r,m=Bt(),y=s*Wt(0,1,h)*m,p=v*m,S=this.hullPoints;Z.copy(i[0]).sub(i[1]),Z.lengthSq()<1e-8&&Z.copy(this.tangent).negate(),S[0].copy(i[0]).addScaledVector(Z.normalize(),y);for(let M=0;M<o;M++){let A=1-M/(o-1);S[M+1].copy(i[M]),S[M+1].y+=t.wakeRise*Math.pow(A,1.5)}S[0].y+=t.wakeRise,Z.copy(i[o-1]).sub(i[o-2]),Z.lengthSq()<1e-8&&Z.copy(this.tangent),S[o+1].copy(i[o-1]).addScaledVector(Z.normalize(),p);let k=y+a+p,x=this.fireMaterial.uniforms;x.uRadius.value=s,x.uStreamLength.value=a,x.uArcLength.value=k,x.uTailPad.value=y;let R=1.08*m*Math.max(1,t.flameHeight);this.ribbon.build(S,{count:o+2,width:2*v*R,mode:ne.BILLBOARD,cameraPosition:this.ctx.camera.position,widthProfile:M=>Wt(T((M*k-y)/a),r,h)/r})}_emitStream(e){let t=c.fire,o=c.global,i=z.uTime.value,a=o.particleCount,s=t.flameWidth;qe.copy(this.velocity).multiplyScalar(.22);let r=Math.round(this.emberEmitter.tick(e,t.emberRate*t.emberCount)*a);if(r>0&&(d.position=Q.copy(this.position),d.radius=s*t.headSize*.6,d.direction=Z.set(0,1,0),d.speed=t.emberSpeed,d.speedVariance=.5,d.spread=.9,d.inherit=qe,d.anchor=null,d.size=.12,d.sizeVariance=.55,d.life=t.emberLifetime,d.lifeVariance=.4,d.spin=0,d.tint=null,d.time=i,this.embers.emit(Math.ceil(r*.6),d),this.trailCount>4)){let m=Math.floor(C(0,this.trailCount-1));d.position=Q.copy(this.trailPoints[m]),d.radius=s*.7,d.speed=t.emberSpeed*.55,d.inherit=null,this.embers.emit(Math.floor(r*.4),d)}let h=Math.round(this.sparkEmitter.tick(e,t.sparkRate)*a);h>0&&(d.position=Q.copy(this.position),d.radius=s*.45,d.direction=Z.copy(this.tangent).multiplyScalar(.6).setY(.35),d.speed=t.sparkSpeed,d.speedVariance=.6,d.spread=.9,d.inherit=qe,d.size=.16,d.sizeVariance=.5,d.life=.75,d.lifeVariance=.5,d.tint=null,d.time=i,this.sparks.emit(h,d));let v=Math.round(this.smokeEmitter.tick(e,55*t.smokeDensity)*a);if(v>0&&(d.position=Q.copy(this.position).addScaledVector(this.tangent,-s*t.headSize*1.1),Q.y+=s*.5,d.radius=s*.8,d.direction=Z.set(0,1,0),d.speed=t.smokeSpeed,d.speedVariance=.5,d.spread=.65,d.inherit=qe,d.size=.9,d.sizeVariance=.4,d.life=t.smokeLifetime,d.lifeVariance=.35,d.spin=1.2,d.tint=null,d.time=i,this.smoke.emit(Math.ceil(v*.55),d),this.trailCount>4)){let m=Math.floor(C(0,this.trailCount-1));d.position=Q.copy(this.trailPoints[m]),Q.y+=s*.8,d.radius=s*1.3,d.speed=t.smokeSpeed*.7,d.spread=.9,d.inherit=null,d.size=1.15,this.smoke.emit(Math.floor(v*.45),d)}}onImpact(){let e=c.fire,t=c.global,o=z.uTime.value,i=e.explosionSize*t.explosionIntensity,a=g(e.colorCore),s=g(e.colorMid),r=g(e.colorEdge);Q.copy(this.position);let h=T(1-Math.max(0,this.position.y)/(i*1.2+1.5));this.ctx.bursts.spawn(ae.FIRE,Q,{radius:i*.25,endRadius:i,life:.85,intensity:e.explosionBrightness*t.glow,displace:.5,turbulence:e.flameTurbulence*.5,colorA:a,colorB:s,colorC:r}),this.ctx.bursts.spawn(ae.FIRE,Q,{radius:i*.1,endRadius:i*.55,life:.35,intensity:e.explosionBrightness*2.2*t.glow,displace:.2,colorA:a,colorB:a,colorC:s}),this.ctx.bursts.spawn(ae.AIR,Q,{radius:i*.3,endRadius:i*2.1,life:.45,intensity:1.6*t.glow,fresnel:1.6,opacity:.7,displace:.12,colorA:a,colorB:s,colorC:s}),h>.04&&(this.ctx.decals.spawn(P.SCORCH,this.position,{radius:i*.85,life:7,intensity:.9*h,colorA:g(e.colorSmoke),colorB:s}),this.ctx.decals.spawn(P.SHOCKWAVE,this.position,{radius:i*1.6,life:.65,width:.09,intensity:1.4*h,colorA:s,colorB:a}));let v=t.particleCount;d.position=Q,d.radius=i*.25,d.direction=Z.set(0,.35,0),d.speed=7*i*.4,d.speedVariance=.75,d.spread=1,d.inherit=null,d.anchor=null,d.size=.2,d.sizeVariance=.6,d.life=1.5,d.lifeVariance=.5,d.spin=0,d.tint=null,d.time=o,this.embers.emit(Math.round(220*v),d),d.direction=Z.set(0,0,0),d.speed=14*i*.4,d.size=.22,d.life=1.2,d.spread=1,this.sparks.emit(Math.round(160*v),d),d.position=Q,d.direction=Z.set(0,.5,0),d.speed=3.2,d.spread=.9,d.size=1.5,d.life=e.smokeLifetime*1.6,d.spin=1,this.smoke.emit(Math.round(70*v),d),this.ctx.shake.add(.42*e.explosionShake*t.explosionIntensity,1.9,26),this.ctx.flash.trigger(s,e.explosionFlash*t.explosionIntensity*.5),this.lightBoost=e.lightIntensity*2.4*t.explosionIntensity}onFade(e,t){let o=c.fire;this._syncUniforms();let i=T(t),a=o.streamLength*(1-T(t*.85));a>.05&&this.curve?(this._updateTrailWindow(a),this._buildHull(1-i*.65)):this.ribbon.clear();let s=this.fireMaterial.uniforms;s.uOpacity.value=oe(o.opacity*c.global.opacity,0,i),s.uHeadFade.value=i*.35,s.uDetachment.value=oe(o.detachment,1.1,i),this.distortionMaterial.uniforms.uStrength.value=o.heatDistortion*c.global.distortion*(1-i)}onDestroy(){this.ribbon.clear()}dispose(){this.ribbon.dispose(),this.fireMaterial.dispose(),this.distortionMaterial.dispose(),super.dispose()}};var Ut=new w,je=class extends q{constructor(){super({transparent:!0,depthWrite:!1,depthTest:!1,blending:ve,side:K,toneMapped:!1,uniforms:H({uEnvMap:z.uEnvMap,uRadius:{value:.62},uHeadSize:{value:2},uCrest:{value:1.45},uStreamLength:{value:8},uArcLength:{value:9},uTailPad:{value:.3},uTailFade:{value:.22},uWaveAmplitude:{value:.3},uWaveFrequency:{value:1.5},uChop:{value:.85},uFlow:{value:1.6},uNoiseFrequency:{value:1.9},uSwirl:{value:.8},uColorDeep:{value:new b(.015,.09,.2)},uColorShallow:{value:new b(.09,.62,.72)},uColorFoam:{value:new b(.92,.98,1)},uDepthDensity:{value:.75},uTransparency:{value:.72},uFresnel:{value:1.5},uEnvIntensity:{value:.85},uSpecular:{value:1.4},uTranslucency:{value:1.2},uFoam:{value:1},uFoamSharpness:{value:1.6},uSunDir:{value:new w(-.8,-.55,-.2).normalize()},uSunColor:{value:new b(1,.95,.86)},uDetail:{value:1},uStreamStretch:{value:3.2},uCrestSharpness:{value:.35},uShred:{value:.8},uShredDepth:{value:.5},uSkyColor:{value:new b(.28,.42,.62)},uSkyIntensity:{value:.5},uGlow:{value:1},uOpacity:{value:1},uSteps:{value:24},uSeed:{value:Math.random()*20}}),vertexShader:`
        uniform float uArcLength;
        uniform float uTailPad;
        uniform float uStreamLength;
        uniform float uRadius;
        uniform float uHeadSize;

        attribute float aDist;
        attribute float aRandom;
        attribute vec3  aCenter;
        attribute vec3  aTangent;

        varying vec3  vCenter;
        varying vec3  vTangent;
        varying float vS;
        varying float vRadius;
        varying vec3  vWorld;
        varying float vRandom;

        void main() {
          vCenter = aCenter;
          vTangent = normalize(aTangent);
          // Metres from the tail of the *body* \u2014 the hull is padded at both ends
          // so its end caps are covered.
          vS = aDist * uArcLength - uTailPad;
          vRandom = aRandom;

          // Local tube radius, so the fragment sizes its march window to the
          // water actually in front of it instead of to the fattest part of the
          // body: the thin tail gets fine steps rather than mostly empty ones.
          float u = clamp(vS / max(uStreamLength, 0.01), 0.0, 1.0);
          vRadius = uRadius * (0.5 + 0.5 * pow(u, 0.6))
                  * (1.0 + (uHeadSize - 1.0) * smoothstep(0.62, 1.0, u));

          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform sampler2D uEnvMap;
        uniform float uRadius;
        uniform float uHeadSize;
        uniform float uCrest;
        uniform float uStreamLength;
        uniform float uTailFade;
        uniform float uWaveAmplitude;
        uniform float uWaveFrequency;
        uniform float uChop;
        uniform float uFlow;
        uniform float uNoiseFrequency;
        uniform float uSwirl;
        uniform vec3  uColorDeep;
        uniform vec3  uColorShallow;
        uniform vec3  uColorFoam;
        uniform float uDepthDensity;
        uniform float uTransparency;
        uniform float uFresnel;
        uniform float uEnvIntensity;
        uniform float uSpecular;
        uniform float uTranslucency;
        uniform float uFoam;
        uniform float uFoamSharpness;
        uniform vec3  uSunDir;
        uniform vec3  uSunColor;
        uniform float uDetail;
        uniform float uStreamStretch;
        uniform float uCrestSharpness;
        uniform float uShred;
        uniform float uShredDepth;
        uniform vec3  uSkyColor;
        uniform float uSkyIntensity;
        uniform float uGlow;
        uniform float uOpacity;
        uniform float uSteps;
        uniform float uSeed;
        uniform float uShaderIntensity;
        uniform float uGlobalGlow;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec3  vCenter;
        varying vec3  vTangent;
        varying float vS;
        varying float vRadius;
        varying vec3  vWorld;
        varying float vRandom;

        ${I}
        ${X}

        /* The field is evaluated ~40 times per pixel (march + bisection +
           gradient), so it needs a cheap basis: trilinear value noise on a
           hashed lattice, about a third of the cost of the simplex noise the
           surface shaders use. */
        float vnoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);

          float a = hash13(i);
          float b = hash13(i + vec3(1.0, 0.0, 0.0));
          float c = hash13(i + vec3(0.0, 1.0, 0.0));
          float d = hash13(i + vec3(1.0, 1.0, 0.0));
          float e = hash13(i + vec3(0.0, 0.0, 1.0));
          float g = hash13(i + vec3(1.0, 0.0, 1.0));
          float h = hash13(i + vec3(0.0, 1.0, 1.0));
          float k = hash13(i + vec3(1.0, 1.0, 1.0));

          return mix(
            mix(mix(a, b, f.x), mix(c, d, f.x), f.y),
            mix(mix(e, g, f.x), mix(h, k, f.x), f.y),
            f.z
          );
        }

        /**
         * Rotation applied between octaves.
         *
         * Value noise is built on an axis-aligned lattice, and stacking octaves
         * that all share that alignment lines their features up into the grid:
         * the surface comes out covered in closed, roughly circular contour
         * rings that read as a topographic map. Turning the domain between
         * octaves costs nine multiplies and scatters the lattice directions so
         * the rings never form.
         */
        const mat3 OCTAVE_ROT = mat3(
           0.00,  0.80,  0.60,
          -0.80,  0.36, -0.48,
          -0.60, -0.48,  0.64
        );

        /** 4 octaves of chop, normalised to 0..1. */
        float waterFbm(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          float norm = 0.0;
          for (int i = 0; i < 4; i++) {
            v += a * vnoise(p);
            norm += a;
            p = OCTAVE_ROT * p * 2.11 + vec3(7.7, 13.1, 3.9);
            a *= 0.5;
          }
          return v / norm;
        }

        /**
         * Ridged fbm: |noise| folded and inverted, so the maxima are creases
         * rather than domes.
         *
         * Plain fbm can only make a surface that swells and dips smoothly, which
         * is why the body reads as poured paint however much of it you add. Real
         * moving water is full of *edges* \u2014 the sharp lines where two sheets fold
         * into each other \u2014 and a folded basis is the cheapest way to get them.
         */
        float waterRidge(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          float norm = 0.0;
          for (int i = 0; i < 3; i++) {
            float n = 1.0 - abs(vnoise(p) * 2.0 - 1.0);
            v += a * n * n;
            norm += a;
            p = OCTAVE_ROT * p * 2.17 + vec3(3.1, 9.7, 17.3);
            a *= 0.5;
          }
          return v / norm;
        }

        vec2 equirectUv(vec3 dir) {
          return vec2(atan(dir.z, dir.x) * 0.15915494 + 0.5,
                      asin(clamp(dir.y, -1.0, 1.0)) * 0.31830989 + 0.5);
        }

        /**
         * Floor under the reflected environment.
         *
         * Water is legible almost entirely through what it reflects, so on a
         * night stage \u2014 where most of the probe is genuinely black \u2014 a straight
         * env lookup returns nothing and the surface collapses into flat holes
         * of body colour. A cheap sky gradient underneath the probe keeps every
         * facet reflecting *something*, which is what restores the shape.
         */
        vec3 skyFloor(vec3 dir) {
          float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
          return mix(uSkyColor * 0.25, uSkyColor, pow(h, 0.65)) * uSkyIntensity;
        }

        /** Radius of the water tube at normalised body position u. */
        float tubeRadius(float u) {
          float r = uRadius * (0.5 + 0.5 * pow(u, 0.6));
          r *= 1.0 + (uHeadSize - 1.0) * smoothstep(0.62, 1.0, u);
          // The tail thins to a point instead of ending in a flat cap.
          return r * smoothstep(0.0, max(uTailFade, 0.01), u);
        }

        /**
         * Noise coordinate for a point on the tube's surface, from the angle
         * around the axis and the distance along it.
         *
         * Sampling the noise at the *world* offset instead (the obvious thing)
         * traces a small circle through the lattice as you go round the tube, so
         * the detail barely changes across the surface and what you get is
         * marbling: broad smooth swirls with visible iso-contours. Mapping the
         * angle onto a full circle of radius "scale" gives isotropic detail all
         * the way round, and keeps it seamless at \xB1pi where a flat (angle, s)
         * parameterisation would show a hard line.
         *
         * The lattice is stretched along the axis by uStreamStretch, and this
         * is the single thing that decides whether the surface reads as water or
         * as porridge. Isotropic noise gives isotropic features \u2014 closed blobs
         * and concentric contour rings, evenly in all directions, which is what
         * a brain or a lava lamp looks like. Water that is *moving* has its
         * detail drawn out along the direction of travel: long filaments,
         * streaks and creases that all run the same way. Dividing the axial
         * coordinate is what turns one into the other.
         */
        vec3 tubeCoord(float ang, float s, float scale) {
          return vec3(cos(ang), sin(ang), s / max(uStreamStretch, 0.05)) * scale;
        }

        /**
         * Signed field of the water body: positive inside, zero on the surface.
         * "info" reports where the sample sits \u2014 (u, angle around the axis,
         * metres along it) \u2014 and "wave" the displacement that shaped it.
         *
         * The waves displace the surface radially and do not vary with depth, so
         * the field stays monotonic along any outward ray: one clean crossing,
         * which is what keeps the body a body instead of a cloud of islands.
         */
        float waterField(vec3 p, out vec3 info, out float wave) {
          vec3 rel = p - vCenter;
          float ax = dot(rel, vTangent);
          vec3 perp = rel - vTangent * ax;

          float s = vS + ax;                                 // metres from the tail
          float u = clamp(s / max(uStreamLength, 0.01), 0.0, 1.0);

          float radius = tubeRadius(u);

          // Squash the upper half only: the cross-section is a swell riding high
          // over a rounded belly, not a symmetric pipe.
          float shapedY = perp.y > 0.0 ? perp.y / max(uCrest, 0.05) : perp.y;
          float rad = length(vec3(perp.x, shapedY, perp.z));

          // Fold the axial overshoot past either end into the radius: a capsule,
          // so the body ends in round caps rather than being sliced flat.
          float over = s - clamp(s, 0.0, uStreamLength);
          rad = sqrt(rad * rad + over * over);

          // Angle in a frame attached to the axis, rolling slowly, so the water
          // carries its own surface instead of swimming through the world.
          vec3 nAxis = normalize(cross(vTangent, vec3(0.0, 1.0, 0.0)) + vec3(1e-4));
          vec3 bAxis = cross(nAxis, vTangent);
          float ang = atan(dot(perp, bAxis), dot(perp, nAxis))
                    + s * uSwirl * 0.3 + uTime * uFlow * 0.25 + uSeed;
          info = vec3(u, ang, s);

          // Two swells travelling backwards down the body, wrapped around it by
          // integer harmonics of the angle so they stay continuous at \xB1pi.
          float phase = s * uWaveFrequency - uTime * uFlow * 2.0;
          float swell = sin(phase + ang * 2.0) * 0.6 + sin(phase * 1.9 - ang * 3.0 + 1.7) * 0.28;

          // Chop, in two bands only.
          //
          // Everything finer than this lives in the detail normal at the hit
          // point instead, and that split is not a shortcut \u2014 it is what makes
          // the march survivable. The claim above (radial displacement, one
          // clean crossing) holds for a ray travelling straight out from the
          // axis, but a camera ray sweeps through s and the angle as it goes, so
          // the displacement varies *along* it. Once the displacement has
          // features finer than a march step, the field crosses zero several
          // times between samples, the bisection latches onto whichever crossing
          // it happens to straddle, and the body fills with dropped-out speckle.
          // Fine displacement and a robust surface are simply not compatible at
          // 32 steps; fine *shading* is free.
          float chop = waterFbm(tubeCoord(ang, s - uTime * uFlow * 0.8, uNoiseFrequency)) * 2.0 - 1.0;
          float ripple = waterFbm(tubeCoord(ang, s - uTime * uFlow * 1.5, uNoiseFrequency * 2.4)) * 2.0 - 1.0;

          // Folded crests: the sharp lines where sheets of water meet. Biased to
          // zero mean so it creases the surface rather than inflating it.
          float ridge = waterRidge(tubeCoord(ang, s - uTime * uFlow * 1.1, uNoiseFrequency * 1.9)) - 0.45;

          wave = swell * 0.6
               + (chop * 0.7 + ripple * 0.26) * uChop
               + ridge * uCrestSharpness;

          // Floor the displaced radius well above zero. Summing this many
          // octaves easily drives (1 + wave) negative, and where it goes
          // negative the tube pinches shut and re-opens: the surface closes into
          // rings and tunnels and the body reads as coral rather than water. The
          // clamp costs a little crest depth and buys back the silhouette.
          float scale = max(0.34, 1.0 + wave * uWaveAmplitude);
          return radius * scale - rad;
        }

        void main() {
          vec3 ro = cameraPosition;
          vec3 rd = normalize(vWorld - ro);

          // The hull is a camera-facing strip through the axis, so the body sits
          // in a slab around the ray's closest approach to it. Looking down the
          // barrel of the stream needs a deeper slab.
          float maxRadius = max(vRadius * max(uCrest, 1.0) * (1.0 + uWaveAmplitude), uRadius * 0.25);
          float axial = abs(dot(rd, vTangent));
          float halfWindow = maxRadius * (1.3 + 2.5 * axial * axial);
          float tc = dot(vCenter - ro, rd);
          float t0 = max(tc - halfWindow, 0.02);
          float t1 = tc + halfWindow;

          // Clip on the opaque scene: correct occlusion by the ground and the
          // character, for free.
          float dzdt = (viewMatrix * vec4(rd, 0.0)).z;
          float packed = unpackRGBAToDepth(texture2D(uSceneDepth, gl_FragCoord.xy / uResolution));
          float sceneViewZ = perspectiveDepthToViewZ(packed, uCameraNear, uCameraFar);
          float tScene = dzdt < -1e-5 ? sceneViewZ / dzdt : 1e6;
          t1 = min(t1, tScene);
          if (t1 <= t0) discard;

          float steps = clamp(uSteps, 8.0, 64.0);
          float stepSize = (t1 - t0) / steps;
          // Dither the entry point: a fixed start turns the crossings into
          // visible contour bands, a per-pixel offset turns them into grain.
          float t = t0 + stepSize * hash13(vec3(gl_FragCoord.xy, fract(uTime) * 64.0));

          vec3 info;
          float wave;
          float previous = t;
          float field = waterField(ro + rd * t, info, wave);
          bool hit = field > 0.0;                            // camera inside the water

          for (int i = 0; i < 64; i++) {
            if (hit || float(i) >= steps) break;
            previous = t;
            t += stepSize;
            field = waterField(ro + rd * t, info, wave);
            if (field > 0.0) {
              // Bisect the crossing: four halvings put the surface well inside a
              // pixel, which is what keeps the silhouette from crawling.
              float a = previous;
              float b = t;
              for (int k = 0; k < 4; k++) {
                float m = 0.5 * (a + b);
                if (waterField(ro + rd * m, info, wave) > 0.0) b = m; else a = m;
              }
              t = b;
              hit = true;
            }
          }
          if (!hit) discard;

          vec3 P = ro + rd * t;
          field = waterField(P, info, wave);
          float u = info.x;
          float ang = info.y;
          float s = info.z;

          /* ---- normal: gradient of the same field ------------------------ */
          float radius = tubeRadius(u);
          // Tight enough to resolve the finest displacement octave \u2014 a coarser
          // epsilon averages that detail straight back out of the normal and the
          // extra octaves buy nothing.
          float eps = max(0.006, radius * 0.02);
          vec3 dInfo;
          float dw;
          vec2 k = vec2(1.0, -1.0) * 0.5 * eps;
          vec3 grad =
            k.xyy * waterField(P + k.xyy, dInfo, dw) +
            k.yyx * waterField(P + k.yyx, dInfo, dw) +
            k.yxy * waterField(P + k.yxy, dInfo, dw) +
            k.xxx * waterField(P + k.xxx, dInfo, dw);
          // The field grows inward, so the outward normal is the negated gradient.
          vec3 N = -normalize(grad + 1e-6);

          /* ---- detail normal --------------------------------------------- */
          // The ripples the march is not allowed to carry, added to the normal
          // at the hit point where they cost three noise taps instead of forty
          // and cannot punch holes in anything. This is what turns a smooth
          // isosurface into something that scatters the sun into hundreds of
          // small moving highlights \u2014 the texture the eye actually reads as
          // "water" long before it reads the silhouette.
          if (uDetail > 0.001) {
            float df = uNoiseFrequency * 4.5;
            float dts = uTime * uFlow * 2.2;
            const float de = 0.05;
            float n0 = waterFbm(tubeCoord(ang, s - dts, df));
            float na = waterFbm(tubeCoord(ang + de, s - dts, df));
            float nb = waterFbm(tubeCoord(ang, s + de - dts, df));
            // Surface frame: T runs around the tube, B along it.
            vec3 T = normalize(cross(N, vTangent) + vec3(1e-5));
            vec3 B = cross(N, T);
            N = normalize(N - (T * (na - n0) + B * (nb - n0)) * uDetail * 14.0);
          }

          vec3 V = -rd;

          /* ---- how much water the ray has to cross ----------------------- */
          // Analytic chord through the tube: cheaper and far steadier than
          // marching on to find the exit, and the error is invisible under foam.
          //
          // Deliberately taken against the *undisplaced* radius. Feeding the
          // wave in at full strength makes the thickness \u2014 and therefore the
          // depth tint \u2014 a noise field, and the body comes out mottled like
          // marbled paper instead of shaded like something solid. Thickness has
          // to vary with position across the cross-section (thin at the
          // silhouette, deep through the middle); that gradient is the entire
          // volume cue. The wave is left in at a fraction so crests still read
          // as slightly deeper.
          float R = radius * (1.0 + wave * uWaveAmplitude * 0.25);
          vec3 across = cross(rd, vTangent);
          float sinA = length(across);
          float offAxis = sinA > 1e-4
            ? abs(dot(vCenter - ro, across / sinA))
            : length(cross(vCenter - ro, vTangent));
          float chord = 2.0 * sqrt(max(R * R - offAxis * offAxis, 0.0)) / max(sinA, 0.2);

          /* ---- surface shading ------------------------------------------- */
          float ndv = max(dot(N, V), 0.0);
          float fres = clamp((0.02 + 0.98 * pow(1.0 - ndv, 5.0)) * uFresnel, 0.0, 1.0);

          vec3 refl = reflect(-V, N);
          vec3 env = texture2D(uEnvMap, equirectUv(refl)).rgb * uEnvIntensity;
          env = max(env, skyFloor(refl));

          // Two lobes: a tight one for the mirror glint and a broad one for the
          // sheen off the rougher chop. The tight lobe is clamped because the
          // body is not tone mapped and feeds the bloom pass \u2014 left unbounded it
          // is what turns every crest into a white hole.
          float sunDot = max(dot(refl, -uSunDir), 0.0);
          float glint = min(pow(sunDot, 220.0) * uSpecular, 3.0)
                      + pow(sunDot, 18.0) * uSpecular * 0.12;

          // Beer-Lambert through the chord: turquoise at the thin edges, deep
          // blue through the belly.
          float depth = 1.0 - exp(-chord * uDepthDensity);
          // Wrapped diffuse plus a sky term on the upward faces. Without it the
          // body is a flat two-colour gradient and reads as poured plastic: this
          // is what gives every swell a lit side and a shaded side.
          float ndl = dot(N, -uSunDir);
          float lit = 0.45 + 0.55 * clamp(ndl * 0.5 + 0.5, 0.0, 1.0);
          vec3 body = mix(uColorShallow, uColorDeep, depth) * lit;
          body += uColorShallow * 0.2 * pow(clamp(N.y, 0.0, 1.0), 2.0);

          // Backlit translucency: light coming through the thin part of a crest.
          float through = pow(clamp(dot(V, -normalize(uSunDir + N * 0.5)), 0.0, 1.0), 3.0);
          vec3 sss = uColorShallow * uSunColor * through * exp(-chord * 0.6) * uTranslucency;

          /* ---- foam ------------------------------------------------------- */
          // Foam has to be a *speckle that breaks out* where the water is
          // breaking \u2014 a fine noise whose threshold the crest pushes down.
          //
          // Shading it as any smooth function of the wave instead (the obvious
          // "white where the swell is high") paints the iso-contours of that
          // field straight onto the surface, and the body comes out looking like
          // a topographic map. Only the *density* of the speckle may vary
          // smoothly; the speckle itself has to be high frequency.
          float speckle = waterFbm(tubeCoord(ang, s - uTime * uFlow * 1.6, uNoiseFrequency * 4.5)) * 0.72
                        + waterFbm(tubeCoord(ang, s - uTime * uFlow * 2.4, uNoiseFrequency * 11.0)) * 0.28;

          float crest = smoothstep(0.1, 0.8, wave) * smoothstep(-0.25, 0.55, N.y);
          float lip = smoothstep(0.55, 1.0, u);              // the leading edge churns
          float bias = clamp((crest * 0.9 + lip * 0.4) * uFoam, 0.0, 1.4);

          float threshold = mix(0.96, 0.4, clamp(bias, 0.0, 1.0));
          float foam = smoothstep(threshold, threshold + 0.16, speckle);
          foam = pow(foam, max(uFoamSharpness, 0.2)) * clamp(bias * 1.5, 0.0, 1.0);
          foam = clamp(foam, 0.0, 0.94);

          /* ---- break-up ---------------------------------------------------- */
          // A body of water in the air is not a closed surface: where it gets
          // thin it loses to surface tension and tears into strands, sheets with
          // holes, and beads. That break-up is most of what separates a
          // photograph of thrown water from a rendered blob.
          //
          // It is done on *alpha*, not on the field. Cutting holes in the field
          // would put sign changes inside the body, the march would start hitting
          // interior walls, and the result is the black speckle the flat version
          // of this shader had. Alpha erosion costs nothing and cannot break the
          // march.
          float thin = 1.0 - smoothstep(0.0, max(uShredDepth, 0.02), chord);
          float shred = waterFbm(tubeCoord(ang, s - uTime * uFlow * 1.9, uNoiseFrequency * 8.0));
          float torn = thin * uShred * smoothstep(0.34, 0.62, 1.0 - shred);

          /* ---- composite --------------------------------------------------- */
          vec3 color = mix(body, env + uSunColor * glint, fres);
          color += sss;
          color = mix(color, uColorFoam * mix(0.55, 1.0, lit), foam);
          color *= uGlow * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);

          float alpha = clamp(depth * uTransparency + fres * 0.45 + foam * 0.9, 0.0, 1.0) * uOpacity;
          alpha *= clamp(1.0 - torn, 0.0, 1.0);
          // Soften the waterline where the body meets the floor or the caster.
          //
          // Scaled off the *local* tube radius and capped, not off the march's
          // slab half-width. The slab is deliberately much larger than the body
          // (it has to contain the crest stretch and the waves, and it grows
          // again when you look down the barrel), so using it here fades the
          // water out up to a metre and a half from anything opaque \u2014 and a
          // stream flying a metre over the floor is within that of the floor
          // along its whole length. The result is big soft holes punched through
          // the body wherever the ground happens to be behind it.
          float contactFade = clamp(min(radius * 0.5, 0.3), 0.02, 0.3);
          alpha *= clamp((tScene - t) / contactFade, 0.0, 1.0);
          if (alpha < 0.004) discard;

          gl_FragColor = vec4(color, alpha);
        }
      `})}sync(){let e=c.water,t=c.global,o=c.environment,i=this.uniforms;i.uRadius.value=e.radius,i.uHeadSize.value=e.headSize,i.uCrest.value=e.crest,i.uWaveAmplitude.value=e.waveAmplitude*t.noiseStrength,i.uWaveFrequency.value=e.waveFrequency*t.noiseFrequency,i.uChop.value=e.chop*t.turbulence,i.uFlow.value=e.flowSpeed*t.noiseSpeed,i.uNoiseFrequency.value=e.noiseFrequency*t.noiseFrequency,i.uSwirl.value=e.swirl*t.turbulence,i.uColorDeep.value.copy(g(e.colorDeep)),i.uColorShallow.value.copy(g(e.colorShallow)),i.uColorFoam.value.copy(g(e.colorFoam)),i.uDepthDensity.value=e.depthDensity,i.uTransparency.value=e.transparency,i.uFresnel.value=e.fresnel*t.fresnel,i.uEnvIntensity.value=e.envIntensity,i.uSpecular.value=e.specular,i.uTranslucency.value=e.translucency,i.uFoam.value=e.foam,i.uFoamSharpness.value=e.foamSharpness,i.uDetail.value=e.detail*t.noiseStrength,i.uStreamStretch.value=e.streamStretch,i.uCrestSharpness.value=e.crestSharpness*t.turbulence,i.uShred.value=e.shred,i.uShredDepth.value=e.shredDepth,i.uSkyColor.value.copy(g(o.hemiSkyColor)),i.uSkyIntensity.value=e.skyReflection*o.hemiIntensity*2;let a=Math.cos(o.sunElevation);Ut.set(-Math.cos(o.sunAzimuth)*a,-Math.sin(o.sunElevation),-Math.sin(o.sunAzimuth)*a).normalize(),i.uSunDir.value.copy(Ut),i.uSunColor.value.copy(g(o.sunColor)).multiplyScalar(Math.min(1.6,o.sunIntensity*.4)),i.uGlow.value=e.glow,i.uOpacity.value=e.opacity*t.opacity,i.uSteps.value=e.volumeSteps}};var u={},se=new w,mo=new w,ft=new w,j=new w,Ie=new w,Ye=new b,po=new b,qt=.5;function vo(n,e){return(qt+.5*Math.pow(n,.6))*(1+(e-1)*me(.62,1,n))}var Je=class extends re{constructor(e){super("water",e)}createShaders(){this.ribbon=new we(72,{frame:!0}),this.hullPoints=[];for(let e=0;e<70;e++)this.hullPoints.push(new w);this.waterMaterial=new je,this.waterMesh=new O(this.ribbon.geometry,this.waterMaterial),this.waterMesh.layers.set(_.VFX),this.waterMesh.renderOrder=11,this.distortionMaterial=new be({stream:!0,frequency:2.6,speed:1.1}),this.distortionMesh=new O(this.ribbon.geometry,this.distortionMaterial),this.distortionMesh.layers.set(_.DISTORTION);for(let e of[this.waterMesh,this.distortionMesh])e.frustumCulled=!1,e.matrixAutoUpdate=!1,this.group.add(e);this._wakeTimer=0}createParticles(){let e=this.ctx.particles;this.droplets=e.get("water.droplets",{capacity:3600,shape:U.SOFT,additive:!0,softFade:.3}),this.droplets.uniforms.uGravity.value.set(0,-9.5,0),this.droplets.uniforms.uDrag.value=.45,this.droplets.uniforms.uEndSize.value=.3,this.droplets.uniforms.uFadeOut.value=.5,this.spray=e.get("water.spray",{capacity:2400,shape:U.STREAK,additive:!0,stretch:!0,softFade:.3}),this.spray.uniforms.uGravity.value.set(0,-11,0),this.spray.uniforms.uDrag.value=.5,this.spray.uniforms.uEndSize.value=.2,this.spray.uniforms.uStretch.value=.1,this.foam=e.get("water.foam",{capacity:2200,shape:U.SMOKE,additive:!1,curl:!0,softFade:.5}),this.foam.uniforms.uGravity.value.set(0,-1.6,0),this.foam.uniforms.uDrag.value=2.4,this.foam.uniforms.uEndSize.value=1.7,this.foam.uniforms.uFadeIn.value=.06,this.foam.uniforms.uFadeOut.value=.4,this.mist=e.get("water.mist",{capacity:1600,shape:U.SMOKE,additive:!1,curl:!0,softFade:1}),this.mist.uniforms.uGravity.value.set(0,.35,0),this.mist.uniforms.uDrag.value=1.8,this.mist.uniforms.uEndSize.value=2.6,this.mist.uniforms.uFadeIn.value=.2,this.dropletEmitter=new B,this.sprayEmitter=new B,this.foamEmitter=new B,this.mistEmitter=new B}get trailLength(){return c.water.streamLength}get impactDuration(){return .9}pathHeight(e){let t=c.water,o=e*t.surgeLength*Math.PI*2-z.uTime.value*t.surgeSpeed;return t.height*(.4+.6*me(0,.25,e))+t.surge*Math.sin(o)}onSpawn(){this.dropletEmitter.reset(),this.sprayEmitter.reset(),this.foamEmitter.reset(),this.mistEmitter.reset(),this.waterMaterial.uniforms.uSeed.value=Math.random()*20,this.ribbon.clear(),this._wakeTimer=0}_syncUniforms(){let e=c.water,t=c.global;this.waterMaterial.sync();let o=this.distortionMaterial.uniforms;o.uStrength.value=e.refraction*t.distortion,o.uFrequency.value=1.2+e.noiseFrequency*.4,o.uSpeed.value=e.flowSpeed;let i=g(e.colorDeep),a=g(e.colorShallow),s=g(e.colorFoam);this.droplets.setGradient(s,a,i,Ye.copy(i).multiplyScalar(.4)),this.droplets.uniforms.uSizeScale.value=e.dropletSize*t.particleSize*9,this.droplets.uniforms.uLifeScale.value=t.particleLifetime,this.droplets.uniforms.uSpeedScale.value=t.particleSpeed,this.droplets.uniforms.uGlow.value=e.glow*.8,this.droplets.uniforms.uTurbulence.value=.25*t.turbulence,this.spray.setGradient(s,s,a,Ye.copy(a).multiplyScalar(.3)),this.spray.uniforms.uSizeScale.value=e.dropletSize*t.particleSize*6,this.spray.uniforms.uLifeScale.value=t.particleLifetime,this.spray.uniforms.uSpeedScale.value=t.particleSpeed,this.spray.uniforms.uGlow.value=e.glow*1.1,this.foam.setGradient(s,s,po.copy(a).lerp(s,.45),a),this.foam.uniforms.uSizeScale.value=e.foamSize*t.particleSize,this.foam.uniforms.uLifeScale.value=t.particleLifetime,this.foam.uniforms.uOpacity.value=.5*t.opacity,this.foam.uniforms.uGlow.value=1,this.foam.uniforms.uTurbulence.value=.45*t.turbulence,this.mist.setGradient(s,a,Ye.copy(a).multiplyScalar(.5),i),this.mist.uniforms.uSizeScale.value=e.mistSize*t.particleSize,this.mist.uniforms.uLifeScale.value=t.particleLifetime,this.mist.uniforms.uOpacity.value=e.mistDensity*.5*t.opacity,this.mist.uniforms.uGlow.value=.9}onTravel(e){this._syncUniforms(),this._buildHull(),this._emitStream(e),this._shedWake(e)}_buildHull(e=1){let t=c.water,o=this.trailCount,i=this.trailPoints;if(o<2){this.ribbon.clear();return}let a=0;for(let x=1;x<o;x++)a+=i[x].distanceTo(i[x-1]);if(a<.001){this.ribbon.clear();return}let s=t.radius*e,r=t.headSize,h=s*r,v=s*qt*1.25,m=h*1.25,y=this.hullPoints;j.copy(i[0]).sub(i[1]),j.lengthSq()<1e-8&&j.copy(this.tangent).negate(),y[0].copy(i[0]).addScaledVector(j.normalize(),v);for(let x=0;x<o;x++){let R=1-x/(o-1);y[x+1].copy(i[x]),y[x+1].y-=t.wakeSag*Math.pow(R,1.5)}y[0].y-=t.wakeSag,j.copy(i[o-1]).sub(i[o-2]),j.lengthSq()<1e-8&&j.copy(this.tangent),y[o+1].copy(i[o-1]).addScaledVector(j.normalize(),m);let p=v+a+m,S=this.waterMaterial.uniforms;S.uRadius.value=s,S.uStreamLength.value=a,S.uArcLength.value=p,S.uTailPad.value=v;let k=1.2*Math.max(1,t.crest)*(1+t.waveAmplitude);this.ribbon.build(y,{count:o+2,width:2*h*k,mode:ne.BILLBOARD,cameraPosition:this.ctx.camera.position,widthProfile:x=>vo(T((x*p-v)/a),r)/r})}_emitStream(e){let t=c.water,o=c.global,i=z.uTime.value,a=o.particleCount,s=t.radius*t.headSize;Ie.copy(this.velocity).multiplyScalar(.3);let r=Math.round(this.dropletEmitter.tick(e,t.dropletRate)*a);if(r>0&&(u.position=se.copy(this.position),u.radius=s*.7,u.direction=j.copy(this.tangent).multiplyScalar(.3).setY(.95),u.speed=t.dropletSpeed,u.speedVariance=.6,u.spread=.8,u.inherit=Ie,u.anchor=null,u.size=.14,u.sizeVariance=.6,u.life=t.dropletLifetime,u.lifeVariance=.4,u.spin=0,u.tint=null,u.time=i,this.droplets.emit(Math.ceil(r*.65),u),this.trailCount>4)){let y=Math.floor(C(0,this.trailCount-1));u.position=se.copy(this.trailPoints[y]),u.radius=t.radius*.8,u.speed=t.dropletSpeed*.5,u.inherit=null,this.droplets.emit(Math.floor(r*.35),u)}let h=Math.round(this.sprayEmitter.tick(e,t.sprayRate)*a);h>0&&(u.position=se.copy(this.position).addScaledVector(this.tangent,s*.4),u.radius=s*.4,u.direction=j.copy(this.tangent).multiplyScalar(.7).setY(.5),u.speed=t.spraySpeed,u.speedVariance=.55,u.spread=.7,u.inherit=Ie,u.size=.13,u.sizeVariance=.5,u.life=.7,u.lifeVariance=.5,u.time=i,this.spray.emit(h,u));let v=Math.round(this.foamEmitter.tick(e,t.foamRate)*a);v>0&&(u.position=se.copy(this.position).addScaledVector(this.tangent,-s*.3),se.y+=t.radius*.5,u.radius=s*.55,u.direction=j.set(0,.7,0),u.speed=1.1,u.speedVariance=.7,u.spread=.9,u.inherit=Ie,u.size=.3,u.sizeVariance=.7,u.life=t.foamLifetime,u.lifeVariance=.4,u.spin=1.1,u.time=i,this.foam.emit(v,u));let m=Math.round(this.mistEmitter.tick(e,22*t.mistDensity)*a);m>0&&(u.position=se.copy(this.position),u.radius=s*.9,u.direction=j.set(0,.6,0),u.speed=.7,u.speedVariance=.6,u.spread=.9,u.inherit=Ie,u.size=.8,u.sizeVariance=.45,u.life=t.mistLifetime,u.lifeVariance=.4,u.spin=.8,u.time=i,this.mist.emit(m,u))}_shedWake(e){let t=c.water;t.wakeRate<=0||(this._wakeTimer+=e*t.wakeRate,!(this._wakeTimer<1)&&(this._wakeTimer=0,this.ctx.decals.spawn(P.RIPPLE,this.position,{radius:t.radius*C(1.4,2.2),life:.9,width:.22,intensity:.18,colorA:g(t.colorShallow),colorB:g(t.colorFoam)})))}onImpact(){let e=c.water,t=c.global,o=z.uTime.value,i=e.splashSize*t.explosionIntensity,a=t.particleCount,s=g(e.colorDeep),r=g(e.colorShallow),h=g(e.colorFoam);se.copy(this.position),this.ctx.bursts.spawn(ae.WATER,se,{radius:i*.18,endRadius:i,life:.85,intensity:e.splashIntensity*t.glow,fresnel:e.fresnel*t.fresnel,displace:.42,squash:.65,colorA:s,colorB:r,colorC:h}),this.ctx.bursts.spawn(ae.WATER,se,{radius:i*.1,endRadius:i*.5,life:.4,intensity:e.splashIntensity*1.8*t.glow,fresnel:1.2,displace:.25,squash:1.1,colorA:r,colorB:h,colorC:h}),this.ctx.decals.spawn(P.FOAM,this.position,{radius:e.foamSpread*.5*t.explosionIntensity,life:e.foamLingering,intensity:1,height:.015,colorA:Ye.copy(s).multiplyScalar(.5),colorB:h}),this.ctx.decals.spawn(P.RIPPLE,this.position,{radius:e.rippleSize*.5*t.explosionIntensity,life:2.4/Math.max(.1,e.rippleSpeed),width:.1,intensity:1.1,colorA:r,colorB:h}),this.ctx.decals.spawn(P.RIPPLE,this.position,{radius:e.rippleSize*.32*t.explosionIntensity,life:1.5/Math.max(.1,e.rippleSpeed),width:.18,intensity:.7,colorA:s,colorB:r}),this.ctx.decals.spawn(P.SHOCKWAVE,this.position,{radius:i*1.3,life:.5,width:.07,intensity:.9,colorA:r,colorB:h}),u.position=se,u.radius=i*.16,u.direction=j.set(0,1,0),u.speed=7.5*e.splashIntensity,u.speedVariance=.6,u.spread=.35,u.inherit=null,u.anchor=null,u.size=.17,u.sizeVariance=.7,u.life=1.5,u.lifeVariance=.5,u.spin=0,u.tint=null,u.time=o,this.droplets.emit(Math.round(180*a),u);let v=Math.max(1,Math.round(e.crownJets)),m=Math.max(1,Math.round(9*a));for(let y=0;y<v;y++){let p=y/v*Math.PI*2+C(-.12,.12);ft.set(Math.cos(p),0,Math.sin(p)),u.position=mo.copy(this.position).addScaledVector(ft,i*.3).setY(this.position.y*.35+.12),u.radius=i*.07,u.direction=j.copy(ft).multiplyScalar(.55).setY(1),u.speed=6.5*e.splashIntensity*C(.75,1.25),u.speedVariance=.35,u.spread=.22,u.size=.15,u.life=1.2,this.droplets.emit(m,u),u.speed*=1.5,u.size=.12,u.life=.8,this.spray.emit(Math.max(1,Math.round(m*.6)),u)}u.position=se,u.radius=i*.35,u.direction=j.set(0,.25,0),u.speed=4.2,u.speedVariance=.7,u.spread=1,u.size=1.15,u.sizeVariance=.5,u.life=e.foamLifetime*1.6,u.lifeVariance=.4,u.spin=.9,this.foam.emit(Math.round(120*a),u),u.speed=2.4,u.spread=1,u.size=1.2,u.life=e.mistLifetime*1.5,u.spin=.6,this.mist.emit(Math.round(80*a),u),this.ctx.shake.add(.28*e.explosionShake*t.explosionIntensity,2.4,20),this.ctx.flash.trigger(r,e.explosionFlash*t.explosionIntensity*.35),this.lightBoost=e.lightIntensity*1.4*t.explosionIntensity}onFade(e,t){let o=c.water;this._syncUniforms();let i=T(t),a=o.streamLength*(1-T(t*.9));a>.05&&this.curve?(this._updateTrailWindow(a),this._buildHull(1-i*.6)):this.ribbon.clear();let s=this.waterMaterial.uniforms;s.uOpacity.value=oe(o.opacity*c.global.opacity,0,i),s.uFoam.value=oe(o.foam,o.foam*2.2,i),s.uChop.value=oe(o.chop,o.chop*1.8,i),this.distortionMaterial.uniforms.uStrength.value=o.refraction*c.global.distortion*(1-i)}onDestroy(){this.ribbon.clear()}dispose(){this.ribbon.dispose(),this.waterMaterial.dispose(),this.distortionMaterial.dispose(),super.dispose()}};function Ze(n,e=1){let t=new Dt({color:16777215,roughness:.92,metalness:.02,flatShading:!0}),o={uColorRock:{value:g(c.earth.colorRock).clone()},uColorDark:{value:g(c.earth.colorRockDark).clone()},uColorMoss:{value:g(c.earth.colorMoss).clone()},uGlowColor:{value:new b(1,.45,.12)},uGlow:{value:0},uMoss:{value:e}};return n.registerShadowCasterWithPatch(t,i=>{Object.assign(i.uniforms,o),i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
         varying vec3 vRockWorld;
         varying vec3 vRockLocal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
         vRockLocal = transformed;
         #ifdef USE_INSTANCING
           vRockWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
         #else
           vRockWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
         #endif`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
         uniform vec3 uColorRock;
         uniform vec3 uColorDark;
         uniform vec3 uColorMoss;
         uniform vec3 uGlowColor;
         uniform float uGlow;
         uniform float uMoss;
         varying vec3 vRockWorld;
         varying vec3 vRockLocal;
         ${I}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
         {
           // Strata and grain.
           float strata = snoise01(vRockLocal * vec3(2.0, 9.0, 2.0));
           float grain = fbm3(vRockWorld * 5.5) * 0.5 + 0.5;
           vec3 rock = mix(uColorDark, uColorRock, strata * 0.6 + grain * 0.5);

           // Moss clings to upward-facing surfaces.
           vec3 upView = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
           float upness = clamp(dot(normalize(normal), upView), 0.0, 1.0);
           float moss = smoothstep(0.55, 0.95, upness) * smoothstep(0.35, 0.7, grain);
           rock = mix(rock, uColorMoss, moss * 0.65 * uMoss);

           // A thin seam of heat where the rock was torn out of the ground.
           // Keep the threshold tight: a wide band turns the boulders into
           // glowing tiger stripes.
           float crack = smoothstep(0.90, 0.99, 1.0 - abs(strata - 0.5) * 2.0);
           diffuseColor.rgb *= rock;
           totalEmissiveRadiance += uGlowColor * crack * uGlow;
         }`)}),t.userData.uniforms=o,t.userData.sync=(i=0)=>{o.uColorRock.value.copy(g(c.earth.colorRock)),o.uColorDark.value.copy(g(c.earth.colorRockDark)),o.uColorMoss.value.copy(g(c.earth.colorMoss)),o.uGlowColor.value.copy(g(c.earth.lightColor)),o.uGlow.value=i*c.earth.glow*c.global.glow},t}function go(n,e,t,o){let i=Math.floor(n),a=Math.floor(e),s=Math.floor(t),r=n-i,h=e-a,v=t-s,m=E=>E*E*(3-2*E),y=m(r),p=m(h),S=m(v),k=(E,D,F)=>Ee((i+E)*157.1+(a+D)*311.7+(s+F)*74.7+o*13.3)*2-1,x=(E,D,F)=>E+(D-E)*F,R=x(k(0,0,0),k(1,0,0),y),M=x(k(0,1,0),k(1,1,0),y),A=x(k(0,0,1),k(1,0,1),y),ee=x(k(0,1,1),k(1,1,1),y);return x(x(R,M,p),x(A,ee,p),S)}function Ht(n,e,t,o,i=3){let a=0,s=.5,r=1;for(let h=0;h<i;h++)a+=s*go(n*r,e*r,t*r,o+h*7),r*=2.07,s*=.5;return a}function jt(n=1,e=1){let t=new Ne(.5,e),o=t.attributes.position,i=new w;for(let a=0;a<o.count;a++){i.fromBufferAttribute(o,a);let s=Ht(i.x*3.4,i.y*3.4,i.z*3.4,n,3),r=1-Math.abs(i.y)*.18;i.multiplyScalar((1+s*.42)*r),o.setXYZ(a,i.x,i.y,i.z)}return t.deleteAttribute("normal"),t.deleteAttribute("uv"),t.computeVertexNormals(),t}function Yt(n=7,e=7){let t=[];for(let r=0;r<e;r++){let h=r/e*Math.PI*2+(Ee(n*3.1+r*1.7)-.5)*.75,v=.5*(.72+Ee(n*7.7+r*2.3)*.5);t.push([Math.cos(h)*v,.06+Ee(n+r*5.5)*.16,Math.sin(h)*v])}let o=[],i=r=>o.push(r[0],r[1],r[2]),a=[0,.25,0];for(let r=0;r<e;r++){let h=t[r],v=t[(r+1)%e],m=[h[0],-1,h[2]],y=[v[0],-1,v[2]];i(a),i(v),i(h),i(h),i(v),i(m),i(v),i(y),i(m),i([0,-1,0]),i(m),i(y)}let s=new Le;return s.setAttribute("position",new st(o,3)),s.computeVertexNormals(),s}function Jt(n=11){let t=(p,S)=>Array.from({length:4},(k,x)=>{let R=x/4*Math.PI*2+Math.PI/4,M=Math.cos(R)*Math.SQRT2,A=Math.sin(R)*Math.SQRT2,ee=1+Ht(M*2,p*3,A*2,n,2)*.07;return[M*S*ee,p,A*S*ee]}),o=[],i=p=>o.push(p[0],p[1],p[2]),a=(p,S)=>{for(let k=0;k<4;k++){let x=(k+1)%4;i(S[k]),i(S[x]),i(p[k]),i(S[x]),i(p[x]),i(p[k])}},s=t(0,.6),r=t(.045,.575),h=t(.05,.5),v=t(.87,.32),m=[0,1,0];a(s,r),a(r,h),a(h,v);for(let p=0;p<4;p++){let S=(p+1)%4;i(v[p]),i(m),i(v[S]),i([0,0,0]),i(s[p]),i(s[S])}let y=new Le;return y.setAttribute("position",new st(o,3)),y.computeVertexNormals(),y}var Ce=96,Me=420,Zt=64,Te=Math.PI*2,l={},G=new w,ue=new w,he=new w,mt=new w,Re=new w,pt=new w(0,1,0),L=new Rt,Ke=new Tt,$e=new _e,yo=new b,wo=new b,Xe=class extends re{constructor(e){super("earth",e)}createShaders(){let e=this.ctx.environment;this.plateMaterial=Ze(e,.06),this.plateGeometry=Yt(Math.random()*100,7),this.plates=new rt(this.plateGeometry,this.plateMaterial,Me),this.plates.castShadow=!0,this.plates.receiveShadow=!0,this.plates.frustumCulled=!1,this.plates.count=0,this.plates.layers.set(_.WORLD),this.group.add(this.plates),this.rockMaterial=Ze(e,.3),this.rockGeometry=jt(Math.random()*100,1),this.rocks=new rt(this.rockGeometry,this.rockMaterial,Ce),this.rocks.castShadow=!0,this.rocks.receiveShadow=!0,this.rocks.frustumCulled=!1,this.rocks.count=0,this.rocks.layers.set(_.WORLD),this.group.add(this.rocks),this.towerMaterial=Ze(e,.1),this.towerGeometry=Jt(Math.random()*50),this.tower=new O(this.towerGeometry,this.towerMaterial),this.tower.castShadow=!0,this.tower.receiveShadow=!0,this.tower.frustumCulled=!1,this.tower.visible=!1,this.tower.layers.set(_.WORLD),this.group.add(this.tower),this.rockRecords=[];for(let t=0;t<Ce;t++)this.rockRecords.push({active:!1,emitted:!1,ring:!1,base:new w,radial:new w(1,0,0),spread:0,sizeScale:1,sizeVariation:0,scaleJitter:new w(1,1,1),riseJitter:1,spinJitter:0,tiltJitter:0,lifeJitter:0,age:0});this.plateRecords=[];for(let t=0;t<Me;t++)this.plateRecords.push({active:!1,cracked:!1,apron:!1,base:new w,side:new w(1,0,0),lateralNorm:0,yaw:0,sizeJitter:1,thicknessJitter:1,tiltJitter:0,tiltHeading:0,liftUp:!0,liftJitter:1,paintAge:0,crackJitter:1,crackOverride:1/0});this._rockCursor=0,this._plateCursor=0,this._towerAge=-1}createParticles(){let e=this.ctx.particles;this.dust=e.get("earth.dust",{capacity:2600,shape:U.SMOKE,additive:!1,curl:!0,softFade:1.1}),this.dust.uniforms.uGravity.value.set(0,.25,0),this.dust.uniforms.uDrag.value=2.1,this.dust.uniforms.uEndSize.value=3,this.dust.uniforms.uFadeIn.value=.12,this.dust.uniforms.uFadeOut.value=.3,this.debris=e.get("earth.debris",{capacity:2200,shape:U.CHIP,additive:!1,lit:!0,softFade:.25}),this.debris.uniforms.uGravity.value.set(0,-13,0),this.debris.uniforms.uDrag.value=.25,this.debris.uniforms.uEndSize.value=.9,this.debris.uniforms.uFadeOut.value=.75,this.dustEmitter=new B,this.debrisEmitter=new B}get trailLength(){return 4}get impactDuration(){let e=c.earth;return Math.max(.6,e.towerRiseTime+Math.max(0,e.towerHold))}get fadeDuration(){return 1.9}speedProfile(e){return .82+.35*Math.abs(Math.sin(e*9))}onSpawn(){this.dustEmitter.reset(),this.debrisEmitter.reset();for(let o of this.rockRecords)o.active=!1;for(let o of this.plateRecords)o.active=!1;this.rocks.count=0,this.plates.count=0,this._rockCursor=0,this._plateCursor=0,this._nextRockDistance=0,this._nextPlateDistance=0,this._towerAge=-1,this.tower.visible=!1,this.tower.rotation.set(0,0,0),this._crackDistance=0;let e=c.earth,t=Math.max(.1,e.plateSize*.45/Math.max(.2,e.crustDensity));this._plateAcross=Math.max(2,Math.round(e.crustWidth/t)),this._plateRowSpacing=Math.max(t,this.curveLength*this._plateAcross/(Me-Zt))}_syncUniforms(){let e=c.earth,t=c.global;this.plateMaterial.userData.sync(.09),this.rockMaterial.userData.sync(.12),this.towerMaterial.userData.sync(.05);let o=g(e.colorRock),i=g(e.colorRockDark);this.dust.setGradient(yo.copy(o).multiplyScalar(1.35),o,i,wo.copy(i).multiplyScalar(.6)),this.dust.uniforms.uSizeScale.value=e.dustSize*t.particleSize,this.dust.uniforms.uLifeScale.value=e.dustLifetime*.5*t.particleLifetime,this.dust.uniforms.uOpacity.value=e.dustAmount*.55*t.opacity,this.dust.uniforms.uTurbulence.value=.45*t.turbulence,this.debris.setGradient(o,o,i,i),this.debris.uniforms.uSizeScale.value=e.debrisSize*t.particleSize*7,this.debris.uniforms.uLifeScale.value=t.particleLifetime,this.debris.uniforms.uSpeedScale.value=t.particleSpeed,this.debris.uniforms.uOpacity.value=t.opacity}_spawnPlate(e,t,o,i,a){let s=this.plateRecords[this._plateCursor];this._plateCursor=(this._plateCursor+1)%Me,s.active=!0,s.cracked=!1,s.apron=i,s.base.copy(e).setY(0),s.side.copy(t),s.lateralNorm=o,s.yaw=Math.random()*Te,s.sizeJitter=C(.85,1.35),s.thicknessJitter=C(.7,1.4),s.paintAge=this.age+a,s.crackJitter=C(.85,1.35),s.crackOverride=1/0,s.tiltJitter=C(.2,1),s.tiltHeading=Math.random()*Te,s.liftUp=Math.random()<.55,s.liftJitter=s.liftUp?C(.25,1):C(.3,1.1)}_apronRadius(e){return Math.max(.6,e.towerRockRadius*1.7)}_platePosition(e,t,o){let i=e.apron?this._apronRadius(t):t.crustWidth;return o.copy(e.base).addScaledVector(e.side,e.lateralNorm*i)}_plateSizeScale(e){return e.apron?oe(1,.6,T(Math.abs(e.lateralNorm))):oe(1,.55,T(Math.abs(e.lateralNorm)*2))}_plateCrackTime(e,t){let o;if(e.apron){let i=Math.abs(e.lateralNorm)*this._apronRadius(t);o=Math.min(t.crackDelay,.1)+i*.05}else o=t.crackDelay*e.crackJitter;return Math.min(e.crackOverride,e.paintAge+Math.max(.02,o))}_paveRow(e,t){let o=c.earth,i=this._plateAcross,a=this._plateRowSpacing/Math.max(.05,o.crustWidth);for(let s=0;s<i;s++){let r=(s+.5)/i-.5+C(-.3,.3)*a,h=T(Math.abs(r)*2);Math.random()<h*h*.45||(mt.copy(e).addScaledVector(this.tangent,C(-.45,.45)*this._plateRowSpacing),this._spawnPlate(mt,t,r,!1,C(0,.06)))}}_paveDisc(e,t){let o=this._apronRadius(c.earth);for(let i=0;i<t;i++){let a=Math.random()*Te,s=Math.sqrt(Math.random());he.set(Math.cos(a),0,Math.sin(a)),this._spawnPlate(e,he,s,!0,s*o*.02)}}_fractureFx(e,t,o){let i=c.earth,a=c.global,s=z.uTime.value;l.position=this._platePosition(e,i,G).setY(.08),l.radius=t*.45,l.direction=ue.set(Math.cos(e.tiltHeading)*o,1.6,Math.sin(e.tiltHeading)*o).normalize(),l.speed=i.debrisVelocity*.4,l.speedVariance=.8,l.spread=.8,l.inherit=null,l.anchor=null,l.size=.1,l.sizeVariance=.7,l.life=i.debrisLifetime*.7,l.lifeVariance=.5,l.spin=7,l.tint=null,l.time=s,this.debris.emit(Math.round(2*a.particleCount),l),Math.random()<.35&&(l.speed=.5,l.spread=1,l.size=.4,l.sizeVariance=.5,l.life=i.dustLifetime*.6,l.spin=.6,this.dust.emit(Math.round(2*i.dustAmount*a.particleCount),l))}_updatePlates(e){let t=c.earth,o=c.global,i=this.age,a=Math.max(.03,t.paintTime),s=Math.max(.05,t.crackSharpness);for(let r=0;r<Me;r++){let h=this.plateRecords[r],v=h.active?T((i-h.paintAge)/a):0;if(v<=0){L.position.set(0,-999,0),L.scale.setScalar(1e-4),L.quaternion.identity(),L.updateMatrix(),this.plates.setMatrixAt(r,L.matrix);continue}let m=Math.max(.05,t.plateSize*this._plateSizeScale(h)*h.sizeJitter),y=Math.max(.02,t.plateThickness*h.thicknessJitter),p=t.plateTilt*h.tiltJitter*o.randomness,S=h.liftUp?t.plateLift*h.liftJitter:-t.plateLift*t.crackDepth*h.liftJitter,k=0,x=0,R=this._plateCrackTime(h,t);if(i>=R){h.cracked||(h.cracked=!0,this._fractureFx(h,m,p));let D=i-R,F=N.outBack(T(D/s)),Y=N.inOutCubic(T((D-s)/1.1));k=F,x=S*(F-Y*.45)}else h.cracked=!1;let M=N.outQuint(v),A=e>0?N.inCubic(e):0,ee=oe(.86,1,M),E=Math.sin(Math.abs(p*k))*m*.5*(h.liftUp?1:.5);Ke.set(Math.cos(h.tiltHeading)*p*k,h.yaw,Math.sin(h.tiltHeading)*p*k,"YXZ"),$e.setFromEuler(Ke),this._platePosition(h,t,L.position),L.position.addScaledVector(h.side,(h.lateralNorm>=0?1:-1)*k*t.plateSpread),L.position.y=x+E-(1-M)*y*1.6-A*(y*1.8+Math.max(0,x)+.3),L.quaternion.copy($e),L.scale.set(m*ee,y,m*ee),L.updateMatrix(),this.plates.setMatrixAt(r,L.matrix),e>=1&&(h.active=!1)}this.plates.count=Me,this.plates.instanceMatrix.needsUpdate=!0}_spawnRock(e,t,o,i,a=1,s=0){let r=this.rockRecords[this._rockCursor];this._rockCursor=(this._rockCursor+1)%Ce,r.active=!0,r.emitted=!1,r.ring=i,r.age=-s,r.base.copy(e).setY(0),r.radial.copy(t),r.spread=o,r.sizeScale=a,r.sizeVariation=C(-.45,.65),r.scaleJitter.set(C(.85,1.25),C(.8,1.3),C(.85,1.25)),r.riseJitter=.6+Math.random()*.8,r.spinJitter=C(-1,1),r.tiltJitter=C(-.5,.5),r.lifeJitter=C(0,.5)}_rockPosition(e,t,o,i){let a=e.ring?e.spread*t.towerRockRadius:e.spread*t.crustWidth*o.randomness;return i.copy(e.base).addScaledVector(e.radial,a)}_rockScale(e,t,o,i){let a=t.rockRandomness*o.randomness,s=Math.max(.01,t.rockSize*e.sizeScale*(1+e.sizeVariation*a));return i.copy(e.scaleJitter).multiplyScalar(s)}_rockLife(e,t,o){return e.ring?Math.max(.05,t.towerRiseTime+Math.max(0,t.towerHold)):t.lifetime*.8+t.sinkDelay+e.lifeJitter*t.rockRandomness*o.randomness}_rockBreachFx(e,t){let o=c.earth;l.position=G.copy(e).setY(.1),l.radius=t*.6,l.direction=ue.set(0,1,0),l.speed=o.debrisVelocity,l.speedVariance=.6,l.spread=.7,l.inherit=null,l.anchor=null,l.size=.14,l.sizeVariance=.7,l.life=o.debrisLifetime,l.lifeVariance=.4,l.spin=6,l.tint=null,l.time=z.uTime.value,this.debris.emit(Math.round(6*c.global.particleCount),l),this.ctx.decals.spawn(P.DUSTRING,e,{radius:t*1.6,life:1.1,intensity:o.dustAmount*.7,colorA:g(o.colorRock),colorB:g(o.colorRockDark)})}_updateRocks(e,t){let o=c.earth,i=c.global;for(let a=0;a<Ce;a++){let s=this.rockRecords[a];if(s.active&&(s.age+=e,s.age>=0&&!s.emitted&&(s.emitted=!0,this._rockBreachFx(this._rockPosition(s,o,i,mt),this._rockScale(s,o,i,Re).x))),!s.active||s.age<0){L.position.set(0,-999,0),L.scale.setScalar(1e-4),L.quaternion.identity(),L.updateMatrix(),this.rocks.setMatrixAt(a,L.matrix);continue}let r=s.age,h=this._rockLife(s,o,i),v=o.riseHeight*s.riseJitter*(.5+o.groundDisplacement);this._rockScale(s,o,i,Re);let m=Math.max(.08,1/Math.max(.5,o.riseSpeed)),y;if(r<m)y=N.outBack(r/m)*v;else if(r<h){let S=(r-m)/Math.max(.001,h-m);y=v*(1-N.inCubic(S)*.12)}else{let S=T((r-h)/.8);y=v*(1-N.inOutCubic(S))-S*Re.y}if(t>0&&(y-=N.inCubic(t)*(v+Re.y*1.5)),r>h+.85||t>=1){s.active=!1;continue}let p=s.tiltJitter*o.rockRandomness*i.randomness;Ke.set(p,s.spinJitter*o.tumble*r,p*.6),$e.setFromEuler(Ke),this._rockPosition(s,o,i,L.position),L.position.y=y-Re.y*.25,L.quaternion.copy($e),L.scale.copy(Re),L.updateMatrix(),this.rocks.setMatrixAt(a,L.matrix)}this.rocks.count=Ce,this.rocks.instanceMatrix.needsUpdate=!0}onTravel(e){this._syncUniforms();let t=c.earth;for(;this.distance>=this._nextPlateDistance&&this.u<1;){let i=T(this._nextPlateDistance/this.curveLength);this.curve.getPointAt(i,G),this.curve.getTangentAt(i,ue),he.crossVectors(ue,pt).normalize(),this._paveRow(G,he),this._nextPlateDistance+=this._plateRowSpacing}let o=Math.max(.25,t.rockSpacing/Math.max(.05,t.rockCount));for(;this.distance>=this._nextRockDistance&&this.u<1;){let i=T(this._nextRockDistance/this.curveLength);this.curve.getPointAt(i,G),this.curve.getTangentAt(i,ue),he.crossVectors(ue,pt).normalize(),this._spawnRock(G,he,C(-1,1)*.35,!1,1,t.crackDelay*.9),this._nextRockDistance+=o}this.distance-this._crackDistance>2.4&&(this._crackDistance=this.distance,he.crossVectors(this.tangent,pt).normalize(),G.copy(this.position).addScaledVector(he,C(.6,1.1)*t.crustWidth*It()),this.ctx.decals.spawn(P.CRACK,G,{radius:1.1+t.crackWidth,life:6,width:t.crackWidth,intensity:.45,colorA:g(t.colorRockDark),colorB:g(t.colorRockDark)})),this._updatePlates(0),this._updateRocks(e,0),this._emitDust(e),this.ctx.shake.rumble(.05*t.shakeIntensity,e)}_emitDust(e){let t=c.earth,o=c.global,i=z.uTime.value,a=Math.round(this.dustEmitter.tick(e,18*t.dustAmount)*o.particleCount);a>0&&(l.position=G.copy(this.position).setY(.12),l.radius=t.crustWidth*.4,l.direction=ue.set(0,1,0),l.speed=1.1,l.speedVariance=.7,l.spread=.9,l.inherit=null,l.anchor=null,l.size=.7,l.sizeVariance=.5,l.life=t.dustLifetime,l.lifeVariance=.4,l.spin=.7,l.tint=null,l.time=i,this.dust.emit(a,l));let s=Math.round(this.debrisEmitter.tick(e,t.pebbleRate)*o.particleCount);s>0&&(l.position=G.copy(this.position).setY(.15),l.radius=.4,l.direction=ue.copy(this.tangent).multiplyScalar(.4).setY(1),l.speed=t.debrisVelocity*.55,l.speedVariance=.7,l.spread=.8,l.size=.08,l.sizeVariance=.6,l.life=t.debrisLifetime*.8,l.spin=8,l.time=i,this.debris.emit(s,l))}onImpact(){let e=c.earth,t=c.global,o=z.uTime.value;this._towerAge=0,this.tower.visible=!0,this.tower.position.copy(this.position),this.tower.position.y=-e.towerHeight,this.tower.rotation.set(0,Math.random()*Te,0),this.tower.scale.set(e.towerWidth,e.towerHeight,e.towerWidth),this._paveDisc(this.position,Zt);for(let a of this.plateRecords){if(!a.active||a.cracked)continue;let s=this._platePosition(a,e,G).distanceTo(this.position);a.crackOverride=Math.min(a.crackOverride,this.age+.05+s*.035)}let i=Math.min(Ce-8,Math.round(e.towerRocks));for(let a=0;a<i;a++){let s=a/i*Te+C(-.35,.35);he.set(Math.cos(s),0,Math.sin(s)),this._spawnRock(this.position,he,C(.55,1.6),!0,C(.35,.95),C(0,.3))}G.copy(this.position).setY(.4),this.ctx.bursts.spawn(ae.EARTH,G,{radius:e.towerWidth*.5,endRadius:e.towerWidth*3.2*t.explosionIntensity,life:1.2,intensity:.55,opacity:.75*e.dustAmount,displace:.5,squash:.5,colorA:g(e.colorRock),colorB:g(e.colorRockDark),colorC:g(e.colorRockDark)});for(let a=0;a<5;a++){let s=Math.random()*Te,r=C(2.2,4)*Math.max(e.towerWidth,e.towerRockRadius*.9);G.set(this.position.x+Math.cos(s)*r,0,this.position.z+Math.sin(s)*r),this.ctx.decals.spawn(P.CRACK,G,{radius:C(1.2,2.6),life:8,width:e.crackWidth,intensity:.55,colorA:g(e.colorRockDark),colorB:g(e.colorRockDark)})}this.ctx.decals.spawn(P.SHOCKWAVE,this.position,{radius:e.towerWidth*3.5*t.explosionIntensity,life:.8,width:.07,intensity:.8,colorA:g(e.colorRock),colorB:g(e.lightColor)}),G.copy(this.position).setY(.3),l.position=G,l.radius=e.towerWidth*.7,l.direction=ue.set(0,1,0),l.speed=e.debrisVelocity*2.1,l.speedVariance=.7,l.spread=.85,l.inherit=null,l.anchor=null,l.size=.2,l.sizeVariance=.8,l.life=e.debrisLifetime*1.4,l.lifeVariance=.5,l.spin=9,l.tint=null,l.time=o,this.debris.emit(Math.round(190*t.particleCount),l),l.speed=3,l.spread=1,l.size=1.7,l.life=e.dustLifetime*1.6,l.spin=.8,this.dust.emit(Math.round(120*t.particleCount),l),this.ctx.shake.add(.55*e.shakeIntensity*t.explosionIntensity,1/Math.max(.1,e.shakeDuration),17),this.ctx.flash.trigger(g(e.colorRock),e.explosionFlash*t.explosionIntensity*.3),this.lightBoost=e.lightIntensity*1.5*t.explosionIntensity}_towerBaseFx(e){let t=c.earth,o=c.global,i=z.uTime.value,a=Math.round(this.dustEmitter.tick(e,70*t.dustAmount)*o.particleCount);a<=0||(l.position=G.copy(this.position).setY(.25),l.radius=t.towerWidth*.9,l.direction=ue.set(0,1,0),l.speed=1.6,l.speedVariance=.8,l.spread=1,l.inherit=null,l.anchor=null,l.size=1.2,l.sizeVariance=.6,l.life=t.dustLifetime*1.1,l.lifeVariance=.4,l.spin=.6,l.tint=null,l.time=i,this.dust.emit(a,l),l.speed=t.debrisVelocity*.7,l.size=.12,l.life=t.debrisLifetime*.8,l.spin=8,this.debris.emit(Math.round(a*.4),l))}onFade(e){let t=c.earth;this._syncUniforms();let o=0;if(this._towerAge>=0){this._towerAge+=e;let i=this._towerAge,a=Math.max(.05,t.towerRiseTime),s=a+Math.max(0,t.towerHold),r=T(i/a);o=T((i-s)/1.5);let h=t.towerHeight,v=N.outQuint(r);this.tower.scale.set(t.towerWidth,h,t.towerWidth),this.tower.position.y=-h*(1-v)-N.inCubic(o)*h*1.2;let m=Math.max(0,i-a);this.tower.rotation.z=r<1?0:Math.sin(m*21)*.022*Math.exp(-m*4.5),this.tower.visible=o<1,r<1?(this._towerBaseFx(e),this.ctx.shake.rumble(.18*t.shakeIntensity,e)):i<t.shakeDuration+a&&this.ctx.shake.rumble(.08*t.shakeIntensity,e)}this._updatePlates(o),this._updateRocks(e,o)}onDestroy(){this.tower.visible=!1,this._towerAge=-1;for(let e of this.rockRecords)e.active=!1;for(let e of this.plateRecords)e.active=!1;this.rocks.count=0,this.plates.count=0}dispose(){this.rockGeometry.dispose(),this.plateGeometry.dispose(),this.towerGeometry.dispose(),this.rockMaterial.dispose(),this.plateMaterial.dispose(),this.towerMaterial.dispose(),this.rocks.dispose(),this.plates.dispose(),super.dispose()}};var Qe=class extends q{constructor(){super({transparent:!0,depthWrite:!1,depthTest:!0,blending:de,side:K,toneMapped:!1,uniforms:H({uColorInner:{value:new b(.92,.97,1)},uColorOuter:{value:new b(.56,.84,1)},uOpacity:{value:.45},uGlow:{value:.8},uFresnel:{value:1.4},uNoiseStrength:{value:.7},uNoiseFrequency:{value:2},uSwirlSpeed:{value:2.2},uFilaments:{value:22},uFilamentSharp:{value:.9},uTurbulence:{value:1},uHaze:{value:.45},uTailFade:{value:.16}}),vertexShader:`
        uniform float uTime;
        uniform float uSwirlSpeed;

        attribute vec3  aNormal;
        attribute float aDist;
        attribute float aSide;
        attribute float aRandom;
        /** Constant across one ribbon \u2014 decorrelates the strands of each braid. */
        attribute float aSeed;

        varying vec2  vUv;
        varying float vAlong;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vRandom;
        varying float vSeed;
        varying float vViewZ;

        void main() {
          vUv = uv;
          vAlong = aDist;
          vRandom = aRandom;
          vSeed = aSeed;

          vec4 world = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * aNormal);
          vViewDir = cameraPosition - world.xyz;

          vec4 mv = viewMatrix * world;
          vViewZ = mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3  uColorInner;
        uniform vec3  uColorOuter;
        uniform float uOpacity;
        uniform float uGlow;
        uniform float uFresnel;
        uniform float uNoiseStrength;
        uniform float uNoiseFrequency;
        uniform float uSwirlSpeed;
        uniform float uFilaments;
        uniform float uFilamentSharp;
        uniform float uTurbulence;
        uniform float uHaze;
        uniform float uTailFade;
        uniform float uShaderIntensity;
        uniform float uGlobalGlow;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec2  vUv;
        varying float vAlong;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vRandom;
        varying float vSeed;
        varying float vViewZ;

        ${I}
        ${X}

        /**
         * One comb of hairlines over the lane coordinate \`u\`.
         *
         * @param u      lane coordinate (already swayed and bunched)
         * @param n      strands per unit of u
         * @param seed   decorrelates this comb from the others
         * @param sharp  0 = broad soft ribbons, 1 = hairlines
         * @param t      position along the ribbon, 0 tail .. 1 head
         * @returns x = strand core, y = the soft body around it
         */
        vec2 comb(float u, float n, float seed, float sharp, float t, float flow) {
          float cell = u * n;
          float id   = floor(cell);
          float r1   = hash11(id * 1.37 + seed);
          float r2   = hash11(id * 4.11 + seed * 3.7);

          // Irregular spacing plus a slow lengthwise wander. Real hair is never
          // evenly combed, and a strand drifts across its whole length rather
          // than jittering from sample to sample.
          float off = (r1 - 0.5) * 0.7
                    + sin(t * (1.1 + r2 * 2.2) + r1 * 6.2831 + flow * (0.15 + r2 * 0.2)) * 0.22;

          float d = abs(fract(cell - off) - 0.5) * 2.0;   // 0 on the strand, 1 at the lane edge

          // Antialias floor: widen the strand to at least a pixel.
          float w0 = mix(0.5, 0.06, clamp(sharp, 0.0, 1.0));
          float aa = fwidth(cell);
          float w  = max(w0, aa * 2.0);

          float bw   = min(1.0, w * 6.0);
          float core = pow(1.0 - smoothstep(0.0, w, d), 2.0);
          float body = (1.0 - smoothstep(0.0, bw, d)) * 0.15;

          // Widening alone is not enough. Once the pixel footprint approaches
          // the strand's own width the comb is pure aliasing \u2014 it beats against
          // the sample grid and draws a stipple of dots and dashes instead of
          // hair. Past that point fade each profile into its average over the
          // lane, which is what an infinitely-sampled comb integrates to: the
          // strands melt into a smooth sheet, exactly what the dense tresses
          // should do anyway. The threshold has to track w0, not be a constant:
          // the sharper the hairlines, the sooner they stop resolving.
          float resolve = 1.0 - smoothstep(w0 * 0.35, w0 * 1.5, aa);
          core = mix(clamp(w, 0.0, 1.0) * 0.30, core, resolve);
          body = mix(bw * 0.5 * 0.15, body, resolve);

          // Per-strand weight. The frequency along t is deliberately low: raise
          // it and the hairlines break into dashes instead of fading in and out
          // over their length.
          float amp = mix(0.22, 1.0, r2)
                    * smoothstep(-0.45, 0.35,
                        fbm3(vec3(t * 1.5 - flow * 0.25, id * 2.7 + seed, uTime * 0.12)));

          return vec2(core, body) * amp;
        }

        void main() {
          float t      = clamp(vAlong, 0.0, 1.0);
          float across = vUv.y * 2.0 - 1.0;
          float radial = abs(across);

          float fres = fresnelTerm(vViewDir, vNormalW, 2.2, 1.0) * uFresnel;

          float flow = uTime * uSwirlSpeed;
          float freq = max(uNoiseFrequency, 0.05);

          // ---- comb frame -------------------------------------------------
          // Both fields depend on t alone, so every hairline in a cross-section
          // is displaced identically and the strands stay long and parallel.
          vec3 sp = vec3(t * freq * 2.4 - flow * 0.22, vSeed * 29.0, uTime * 0.15);
          float sway  = fbm3(sp) * uTurbulence;
          // Bunching: below 1 the comb squeezes into a tight tress, above 1 it
          // opens out into a fan.
          float gather = 0.45 + 0.75 * (fbm3(sp + vec3(31.7, 8.3, 2.1)) + 0.5);

          // Hairlines never sit on an even pitch \u2014 they crowd into two or three
          // tresses that slide across the sheet. A sine remap of the lateral
          // coordinate does it: where its derivative is small the lanes pack in
          // and read as a bright tress, where it is large they fan out into
          // separate hairs. The amplitude is capped so the derivative stays
          // positive; past that the comb folds back and mirrors itself.
          float twine = fbm3(sp + vec3(5.1, 19.4, 0.0)) * 3.0 + t * 1.8 - flow * 0.2;
          float clump = across + 0.20 * sin(across * 4.2 + twine);

          float u = (clump - sway * 0.45) / max(gather, 0.2);

          float n = max(uFilaments, 1.0);
          vec2 fine   = comb(u, n, vSeed * 53.0, uFilamentSharp, t, flow);
          // The coarse comb is a third as dense and much softer \u2014 the silky
          // sheets the hairlines ride on.
          vec2 coarse = comb(u * 0.34 + 7.3, n, vSeed * 91.0 + 13.0,
                             uFilamentSharp * 0.5, t, flow * 0.75);

          float core = fine.x + coarse.x * 0.5;
          float body = fine.y + coarse.y * 0.6;

          // Density falls away well inside the geometric edge, and strands with
          // a high stray value reach further out than the rest \u2014 the loose
          // flyaway hairs that sell the silhouette. Every added term is
          // positive, so the envelope is zero by radial = 1 whatever the noise
          // does and the quad edge can never show.
          // Per-lane, so it aliases the same way the comb does \u2014 collapse it to
          // its mean once the lanes stop resolving.
          float stray = hash11(floor(u * n) * 1.91 + vSeed * 7.0);
          stray = mix(0.5, stray, 1.0 - smoothstep(0.20, 0.55, fwidth(u * n)));
          float env = smoothstep(0.92, 0.05, radial + abs(sway) * 0.08 + (1.0 - stray) * 0.42);

          // The middle of the sheet is where strands overlap along the view ray,
          // so it reads as a bright spine.
          float spine = exp(-radial * radial * 3.5);

          // Milky vapour filling the gaps. It thins out towards the head, where
          // several ribbons overlap and would otherwise stack into a solid white
          // blob under additive blending.
          float hz = fbm3(vec3(t * freq * 1.9 - flow * 0.4, across * 1.2, uTime * 0.3));
          float haze = smoothstep(1.0, 0.05, radial + hz * uNoiseStrength * 0.35)
                     * uHaze * mix(1.0, 0.4, smoothstep(0.55, 1.0, t));

          float strand = (core * (0.85 + spine * 0.5) + body) * env;

          // Feather both ends. Both have to close all the way down or the strip
          // stops on a straight bright cut; the width profile narrows them, this
          // takes them out.
          float tail = smoothstep(0.0, max(uTailFade, 0.01), t)
                     * (1.0 - 0.85 * smoothstep(0.78, 1.0, t));
          float alpha = (strand * (0.8 + fres * 0.5) + haze * (0.13 + fres * 0.2)) * uOpacity * tail;

          vec2 screenUV = gl_FragCoord.xy / uResolution;
          alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, 0.4);
          if (alpha < 0.004) discard;

          // Strand cores burn out to the inner (near-white) colour; the haze
          // stays on the outer tint so the bundle keeps its cool cast.
          vec3 color = mix(uColorOuter, uColorInner,
                           clamp(core * 1.6 + spine * 0.25 + fres * 0.3, 0.0, 1.0));
          color *= uGlow * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);

          gl_FragColor = vec4(color, alpha);
        }
      `})}sync(){let e=c.wind,t=c.global,o=this.uniforms;o.uColorInner.value.copy(g(e.colorInner)),o.uColorOuter.value.copy(g(e.colorOuter)),o.uOpacity.value=e.ribbonOpacity*e.opacity*t.opacity*2,o.uGlow.value=e.glow,o.uFresnel.value=e.fresnel*t.fresnel,o.uNoiseStrength.value=e.noiseStrength*t.noiseStrength,o.uNoiseFrequency.value=e.noiseFrequency*t.noiseFrequency,o.uSwirlSpeed.value=e.swirlSpeed*t.noiseSpeed,o.uFilaments.value=e.filamentCount,o.uFilamentSharp.value=e.filamentSharpness,o.uTurbulence.value=e.turbulence,o.uHaze.value=e.haze}},et=class extends q{constructor(e=0){super({transparent:!0,depthWrite:!1,depthTest:!0,blending:de,side:K,toneMapped:!1,uniforms:H({uColorInner:{value:new b(.92,.97,1)},uColorOuter:{value:new b(.56,.84,1)},uAge:{value:0},uOpacity:{value:.5},uSpin:{value:4},uNoiseStrength:{value:.7},uGlow:{value:1},uFresnel:{value:1.2},uNeck:{value:.18},uFlare:{value:2},uSkirt:{value:.4},uRough:{value:.16},uLean:{value:.5},uSeed:{value:0},uShellScale:{value:1}}),vertexShader:`
        uniform float uTime;
        uniform float uAge;
        uniform float uNeck;
        uniform float uFlare;
        uniform float uSkirt;
        uniform float uRough;
        uniform float uLean;
        uniform float uSeed;
        uniform float uShellScale;

        varying vec2  vUv;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vViewZ;

        ${I}

        /** How far the funnel has roped out \u2014 thin and whipping, near the end. */
        float ropeT() { return smoothstep(0.62, 1.0, uAge); }

        /**
         * Lateral drift of the column's axis at height h, in local units.
         *
         * Deliberately seed-free so every shell snakes identically and the
         * stack stays coaxial. The ground contact is pinned and the drift grows
         * with height: a tornado is anchored where it touches down and leans
         * away from there, not the other way round.
         */
        vec2 coreOffset(float h) {
          float w = pow(clamp(h, 0.0, 1.0), 1.5);
          vec2 slow = vec2(snoise(vec3(h * 1.05, uTime * 0.33, 0.0)),
                           snoise(vec3(h * 1.05, uTime * 0.29, 17.3)));
          vec2 fast = vec2(snoise(vec3(h * 3.1, uTime * 0.95, 5.7)),
                           snoise(vec3(h * 3.1, uTime * 0.88, 41.2)));
          return (slow * 0.78 + fast * 0.3) * uLean * w * (1.0 + ropeT() * 2.0);
        }

        /** The funnel's radius at height h and azimuth ang, top radius = 1. */
        float funnelRadius(float h, float ang) {
          float hc = clamp(h, 0.0, 1.0);

          // Concave core profile: a tight neck opening out into the cloud.
          float r = mix(uNeck, 1.0, pow(hc, uFlare));

          // Debris fan where the funnel drags along the ground. Kept tight \u2014
          // a wide flare is a large, near-horizontal surface, and additive
          // shading turns that into a saucer of milk around the contact.
          r += uSkirt * exp(-hc * 18.0);

          // Bulges and constrictions riding up the column. Constant around the
          // circumference \u2014 this is the column breathing, not a lumpy tube.
          r *= 1.0 + uRough * fbm3(vec3(hc * 2.6 - uTime * 0.9, uSeed * 7.0, uTime * 0.2));

          // A little out of round, so the silhouette never reads as a lathe.
          // Sampled on the circle itself, so it wraps at the seam.
          r *= 1.0 + 0.07 * snoise(vec3(cos(ang) * 1.3, sin(ang) * 1.3,
                                        hc * 2.2 - uTime * 0.7 + uSeed));

          // Roping out: the whole column narrows as it dies.
          r *= mix(1.0, 0.34, ropeT());
          return max(r, 0.015);
        }

        vec3 funnelPoint(float h, float ang) {
          float r = funnelRadius(h, ang) * uShellScale;
          vec3 p = vec3(cos(ang) * r, h, sin(ang) * r);
          p.xz += coreOffset(h);
          return p;
        }

        void main() {
          vUv = uv;
          float ang = uv.x * 6.2831853;
          vec3 pos = funnelPoint(uv.y, ang);

          // The mesh normal is meaningless once the profile is rebuilt here,
          // and the fresnel term is what draws the silhouette, so difference
          // the surface for a real one. Both tangents are pushed through the
          // model matrix first: the funnel is scaled far more in height than in
          // radius, and a normal transformed by that scale would point wrong.
          vec3 dh = funnelPoint(uv.y + 0.02, ang) - pos;
          vec3 da = funnelPoint(uv.y, ang + 0.06) - pos;

          vec4 world = modelMatrix * vec4(pos, 1.0);
          vec3 wh = (modelMatrix * vec4(pos + dh, 1.0)).xyz - world.xyz;
          vec3 wa = (modelMatrix * vec4(pos + da, 1.0)).xyz - world.xyz;
          vNormalW = normalize(cross(wh, wa) + 1e-6);

          vViewDir = cameraPosition - world.xyz;
          vec4 mv = viewMatrix * world;
          vViewZ = mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uAge;
        uniform vec3  uColorInner;
        uniform vec3  uColorOuter;
        uniform float uOpacity;
        uniform float uSpin;
        uniform float uNoiseStrength;
        uniform float uGlow;
        uniform float uFresnel;
        uniform float uSeed;
        uniform float uGlobalGlow;
        uniform float uShaderIntensity;
        uniform vec2  uResolution;
        uniform sampler2D uSceneDepth;
        uniform float uCameraNear;
        uniform float uCameraFar;

        varying vec2  vUv;
        varying vec3  vNormalW;
        varying vec3  vViewDir;
        varying float vViewZ;

        ${I}
        ${X}

        void main() {
          float h = clamp(vUv.y, 0.0, 1.0);
          float ang = vUv.x * 6.2831853;

          // Conservation of angular momentum: the tight neck whips round
          // several times faster than the wide top. Shearing the dust that way
          // is most of what separates a vortex from a spinning cylinder.
          float rate = uSpin * mix(2.2, 0.55, smoothstep(0.0, 0.9, h));
          float lift = uTime * uSpin * 0.5;

          // Two dust sheets at different depths in the wall, each sampled on a
          // circle so it wraps at the seam, each sheared into its own helix.
          // The two helix pitches are kept close. Pull them apart and the
          // streaks cross into a woven lattice instead of running together.
          float w1 = uTime * rate + h * 5.0 + uSeed;
          float w2 = uTime * rate * 0.72 + h * 6.4 + uSeed * 2.7;
          vec2 c1 = vec2(cos(ang - w1), sin(ang - w1));
          vec2 c2 = vec2(cos(ang - w2), sin(ang - w2));

          // Vertical frequency well under the angular one \u2014 that ratio is what
          // stretches the dust into streaks instead of tumbling it into blobs.
          float n1 = ridged(vec3(c1 * 2.1, h * 2.4 - lift), 4);
          float n2 = ridged(vec3(c2 * 3.9, h * 4.6 - lift * 1.5), 4);
          float dust = smoothstep(0.42, 1.0, (n1 * 0.62 + n2 * 0.38) * uNoiseStrength + 0.26);

          // Fine grit, so the streaks are granular rather than airbrushed.
          float grit = fbm3(vec3(c1 * 8.5, h * 8.0 - lift * 2.1)) * 0.5 + 0.5;
          dust *= 0.62 + 0.62 * grit;

          // Grazing rays travel much further through the shell than face-on
          // ones, which is why a funnel's edges are its brightest part.
          float fres = fresnelTerm(vViewDir, vNormalW, 2.0, 1.0) * uFresnel;

          // Dust is picked up at the ground and thins as it is carried up. The
          // fan itself is held back to a haze: the particle debris cloud is
          // what should fill the contact, not this surface.
          float load = mix(1.15, 0.45, smoothstep(0.0, 0.8, h)) * mix(0.4, 1.0, smoothstep(0.0, 0.16, h));

          // The funnel reaches down out of the air rather than popping in.
          float tip = mix(1.2, -0.25, smoothstep(0.0, 0.3, uAge));
          float descend = smoothstep(tip - 0.2, tip, h);

          // Dissolve the top; leave the ground contact solid, since that is
          // where the debris cloud is. The depth fade blends it into the floor.
          float vertical = smoothstep(1.0, 0.66, h) * smoothstep(0.0, 0.04, h) * descend;
          float death = 1.0 - smoothstep(0.72, 1.0, uAge);

          // The shell is drawn double-sided, so the far wall stacks on the near
          // one and its helix leans the opposite way on screen \u2014 at equal
          // brightness the two weave into a net. Holding the far wall well back
          // keeps it as the depth cue it should be.
          float facing = gl_FrontFacing ? 1.0 : 0.4;
          float body = vertical * load * uOpacity * death * facing;
          // The veil term keeps the gaps between streaks reading as a body of
          // air rather than holes punched through the column.
          float alpha = dust * (0.42 + fres * 0.6) * body + fres * 0.07 * body;

          vec2 screenUV = gl_FragCoord.xy / uResolution;
          alpha *= softFade(uSceneDepth, screenUV, vViewZ, uCameraNear, uCameraFar, 0.5);
          if (alpha < 0.004) discard;

          vec3 color = mix(uColorOuter, uColorInner, clamp(dust * 0.9 + fres * 0.45, 0.0, 1.0));
          color *= uGlow * uGlobalGlow * mix(0.7, 1.0, uShaderIntensity);

          gl_FragColor = vec4(color, alpha);
        }
      `}),this.index=e}sync(e=1){let t=c.wind,o=c.global,i=this.uniforms,a=this.index;i.uColorInner.value.copy(g(t.colorInner)),i.uColorOuter.value.copy(g(t.colorOuter)),i.uOpacity.value=t.opacity*o.opacity*.75*(1.5/(.5+e)),i.uNoiseStrength.value=t.noiseStrength*o.noiseStrength,i.uGlow.value=t.glow,i.uFresnel.value=t.fresnel*o.fresnel,i.uLean.value=t.tornadoLean,i.uFlare.value=2,i.uShellScale.value=1-a*.17,i.uSeed.value=a*3.77,i.uSpin.value=t.rotationSpeed*o.noiseSpeed*(1+a*.3),i.uNeck.value=t.tornadoNeck*(1-a*.15),i.uRough.value=t.tornadoRoughness*(1+a*.35),i.uSkirt.value=.3*Math.max(0,1-a*.4)}};var Ve=8,Pe=64,vt=4,Kt=(n,e,t)=>{let o=T((t-n)/(e-n));return o*o*(3-2*o)},bo=n=>.05+.95*Math.pow(Kt(0,.3,n),.7)*(1-.8*Kt(.55,1,n)),f={},pe=new w,Ae=new w,gt=new w,So=new w(0,1,0),$t=new w,Fe=new w,xo=new b,ko=[new b(.72,.34,.09),new b(.6,.25,.07),new b(.44,.19,.06),new b(.26,.11,.04)],Xt=[new b(1.35,1.05,.55),new b(1.15,.78,.4),new b(1,.55,.3),new b(.85,.42,.3),new b(.95,.9,.6)];function yt(){let n=Xt[Math.random()*Xt.length|0];return xo.copy(n).multiplyScalar(C(.75,1.25))}var tt=class extends re{constructor(e){super("wind",e)}createShaders(){this.material=new Qe,this.ribbons=[];for(let e=0;e<Ve;e++){let t=new we(Pe-1),o=new O(t.geometry,this.material);o.frustumCulled=!1,o.matrixAutoUpdate=!1,o.layers.set(_.VFX),o.renderOrder=11,o.visible=!1,this.group.add(o);let i=[];for(let r=0;r<Pe;r++)i.push(new w);let a=e*.6180339887%1,s=new Float32Array(Pe*2).fill(a);t.geometry.setAttribute("aSeed",new W(s,1)),this.ribbons.push({ribbon:t,mesh:o,points:i,seed:a,phase:0,radiusScale:.5+.55*(e*.37%1),twistScale:.8+.45*(e*.71%1)})}this.distortionMaterial=new be({frequency:3,speed:2.2,stream:!0}),this.distortionMesh=new O(this.ribbons[0].ribbon.geometry,this.distortionMaterial),this.distortionMesh.layers.set(_.DISTORTION),this.distortionMesh.frustumCulled=!1,this.distortionMesh.matrixAutoUpdate=!1,this.group.add(this.distortionMesh),this.tornadoGeometry=new Ft(1,1,1,72,56,!0),this.tornadoGeometry.translate(0,.5,0),this.tornado=new ge,this.tornado.layers.set(_.VFX),this.tornado.visible=!1,this.group.add(this.tornado),this.tornadoShells=[];for(let e=0;e<vt;e++){let t=new et(e),o=new O(this.tornadoGeometry,t);o.layers.set(_.VFX),o.renderOrder=13,o.frustumCulled=!1,this.tornado.add(o),this.tornadoShells.push({mesh:o,material:t})}this._tornadoAge=-1}createParticles(){let e=this.ctx.particles;this.leaves=e.get("wind.leaves",{capacity:1200,shape:U.LEAF,additive:!1,swirl:!0,lit:!0,softFade:.3}),this.leaves.uniforms.uGravity.value.set(0,-1.6,0),this.leaves.uniforms.uDrag.value=.6,this.leaves.uniforms.uEndSize.value=1,this.leaves.uniforms.uFadeOut.value=.7,this.leaves.uniforms.uSwirlExpand.value=.9,this.dust=e.get("wind.dust",{capacity:2600,shape:U.SOFT,additive:!0,swirl:!0,softFade:.5}),this.dust.uniforms.uGravity.value.set(0,-.4,0),this.dust.uniforms.uDrag.value=.9,this.dust.uniforms.uEndSize.value=.5,this.dust.uniforms.uSwirlExpand.value=1.4,this.leafEmitter=new B,this.dustEmitter=new B}get trailLength(){return c.wind.ribbonLength}get impactDuration(){return Math.max(.7,c.wind.tornadoDuration)}get fadeDuration(){return 1.4}speedProfile(e){return 1+.25*Math.sin(e*14)}onSpawn(){this.leafEmitter.reset(),this.dustEmitter.reset(),this._tornadoAge=-1,this.tornado.visible=!1;for(let e of this.ribbons)e.mesh.visible=!1,e.ribbon.clear()}_syncUniforms(){let e=c.wind,t=c.global;this.material.sync();let o=at.clamp(Math.round(e.tornadoShells),1,vt);for(let r=0;r<vt;r++){let h=this.tornadoShells[r];h.mesh.visible=r<o,r<o&&h.material.sync(o)}let i=this.distortionMaterial.uniforms;i.uStrength.value=e.distortion*t.distortion*.7,i.uFrequency.value=1.6+e.noiseFrequency*.6,i.uSpeed.value=e.swirlSpeed*1.2;let a=g(e.colorInner),s=g(e.colorOuter);this.dust.setGradient(a,s,s,a),this.dust.uniforms.uSizeScale.value=e.dustSize*t.particleSize*3.5,this.dust.uniforms.uLifeScale.value=t.particleLifetime,this.dust.uniforms.uSpeedScale.value=t.particleSpeed,this.dust.uniforms.uOpacity.value=e.dustAmount*.35*t.opacity,this.dust.uniforms.uGlow.value=e.glow*.8,this.dust.uniforms.uSwirl.value=e.rotationSpeed*e.vortexStrength,this.leaves.setGradient(...ko),this.leaves.uniforms.uSizeScale.value=e.leafSize*t.particleSize*7,this.leaves.uniforms.uLifeScale.value=t.particleLifetime,this.leaves.uniforms.uSpeedScale.value=t.particleSpeed,this.leaves.uniforms.uOpacity.value=t.opacity,this.leaves.uniforms.uSwirl.value=e.rotationSpeed*e.vortexStrength}_buildRibbonPoints(e,t){let o=c.wind,i=z.uTime.value,a=o.turbulence*o.spiralRadius*.9;for(let s=0;s<t;s++){let r=s/(t-1),h=this.trailPoints[s],v=this.trailPoints[Math.min(t-1,s+1)],m=this.trailPoints[Math.max(0,s-1)];Fe.copy(v).sub(m),Fe.lengthSq()<1e-8&&Fe.set(0,0,1),Fe.normalize(),gt.crossVectors(Fe,So).normalize(),$t.crossVectors(Fe,gt).normalize();let y=e.phase+r*o.vortexStrength*1.5*e.twistScale+i*o.rotationSpeed*.22,p=.7+.5*Math.sin(r*2.4-i*1.1+e.phase),S=o.spiralRadius*e.radiusScale*p*(.3+.7*Math.pow(r,.6)),k=e.seed*31,x=Math.sin(r*2.7+i*.8+k)*.7+Math.sin(r*5.9-i*1.3+k*2.3)*.28,R=Math.cos(r*2.2-i*.9+k*1.7)*.7+Math.cos(r*5.1+i*1.1+k)*.28;e.points[s].copy(h).setY(h.y+.9+Math.sin(y*.5)*.12+R*a*.35).addScaledVector(gt,Math.cos(y)*S+x*a).addScaledVector($t,Math.sin(y)*S+R*a)}}_activeRibbons(){let e=at.clamp(Math.round(c.wind.ribbonCount),1,Ve);for(let t=0;t<Ve;t++)this.ribbons[t].phase=t/e*Math.PI*2;return e}_buildSheet(e,t,o){let i=c.wind;this._buildRibbonPoints(e,t),e.ribbon.build(e.points,{count:t,width:i.ribbonWidth*e.twistScale*o,mode:ne.BILLBOARD,cameraPosition:this.ctx.camera.position,widthProfile:bo,twist:i.sheetTwist*e.twistScale,twistPhase:e.phase})}onTravel(e){this._syncUniforms();let t=Math.min(this.trailCount,Pe),o=this._activeRibbons();for(let i=0;i<Ve;i++){let a=this.ribbons[i],s=i<o&&t>=2;a.mesh.visible=s,s&&this._buildSheet(a,t,1)}this.distortionMesh.visible=t>=2,this._emitDebris(e)}_emitDebris(e){let t=c.wind,o=c.global,i=z.uTime.value,a=pe.copy(this.position).setY(this.position.y+.9);Ae.copy(this.tangent);let s=Math.round(this.leafEmitter.tick(e,t.leafCount)*o.particleCount);s>0&&(f.position=a,f.radius=t.spiralRadius*1.3,f.direction=Ae,f.speed=this.velocity.length()*.55,f.speedVariance=.3,f.spread=.25,f.inherit=null,f.anchor=a,f.size=.16,f.sizeVariance=.5,f.life=t.leafLifetime,f.lifeVariance=.4,f.spin=t.leafSpin,f.tint=yt(),f.time=i,this.leaves.emit(s,f));let r=Math.round(this.dustEmitter.tick(e,t.dustRate*t.dustAmount)*o.particleCount);r>0&&(f.position=a,f.radius=t.spiralRadius*1.1,f.direction=Ae,f.speed=this.velocity.length()*.4,f.speedVariance=.4,f.spread=.35,f.anchor=a,f.size=.12,f.sizeVariance=.6,f.life=.9,f.lifeVariance=.5,f.spin=0,f.tint=null,f.time=i,this.dust.emit(r,f))}onImpact(){let e=c.wind,t=c.global,o=z.uTime.value,i=g(e.colorInner),a=g(e.colorOuter);this._tornadoAge=0,this.tornado.visible=!0,this.tornado.position.copy(this.position),this.tornado.rotation.y=Math.random()*Math.PI*2,this.tornado.scale.set(e.tornadoRadius*.55,e.tornadoHeight,e.tornadoRadius*.55);for(let s of this.tornadoShells)s.material.uniforms.uAge.value=0;pe.copy(this.position).setY(this.position.y+1),this.ctx.bursts.spawn(ae.AIR,pe,{radius:.4,endRadius:e.tornadoRadius*2.4*e.burstIntensity*t.explosionIntensity,life:.7,intensity:e.burstIntensity*t.glow,fresnel:e.fresnel*t.fresnel,displace:.25,colorA:a,colorB:i,colorC:i}),this.ctx.decals.spawn(P.SHOCKWAVE,this.position,{radius:e.tornadoRadius*2.6*t.explosionIntensity,life:.7,width:.06,intensity:1,colorA:a,colorB:i}),this.ctx.decals.spawn(P.DUSTRING,this.position,{radius:e.tornadoRadius*2,life:1.4,intensity:Math.min(1,e.dustAmount)*.3,colorA:i,colorB:a}),f.position=pe,f.radius=e.tornadoRadius*.8,f.direction=Ae.set(0,1,0),f.speed=7.5*e.burstIntensity,f.speedVariance=.6,f.spread=.9,f.inherit=null,f.anchor=pe,f.size=.18,f.sizeVariance=.6,f.life=e.leafLifetime*1.4,f.lifeVariance=.5,f.spin=e.leafSpin*1.5,f.tint=yt(),f.time=o,this.leaves.emit(Math.round(140*t.particleCount),f),f.size=.14,f.speed=9,f.life=1.2,f.spin=0,f.tint=null,this.dust.emit(Math.round(220*t.particleCount),f),this.ctx.shake.add(.3*e.explosionShake*t.explosionIntensity,2,24),this.ctx.flash.trigger(i,e.explosionFlash*t.explosionIntensity*.3),this.lightBoost=e.lightIntensity*1.6*t.explosionIntensity}onFade(e,t){let o=c.wind;this._syncUniforms();let i=T(t),a=o.ribbonLength*(1-T(t*.8)),s=Math.min(this.trailCount,Pe);if(a>.1&&this.curve){this._updateTrailWindow(a);let r=this._activeRibbons();for(let h=0;h<Ve;h++){let v=this.ribbons[h],m=h<r&&s>=2;v.mesh.visible=m,m&&this._buildSheet(v,s,1-i*.6)}}else{for(let r of this.ribbons)r.mesh.visible=!1;this.distortionMesh.visible=!1}if(this.material.uniforms.uOpacity.value*=1-i*.9,this._tornadoAge>=0){this._tornadoAge+=e;let r=Math.max(.2,o.tornadoDuration),h=T(this._tornadoAge/r);for(let m of this.tornadoShells)m.material.uniforms.uAge.value=h;let v=.55+.45*N.outCubic(T(this._tornadoAge/.4));if(this.tornado.scale.set(o.tornadoRadius*v,o.tornadoHeight,o.tornadoRadius*v),this.tornado.rotation.y+=e*o.rotationSpeed*.6,this.tornado.visible=h<1,h<.9){let m=Math.round(this.dustEmitter.tick(e,o.dustRate*o.dustAmount*.8)*c.global.particleCount);for(let y=0;y<m;y++){let p=Math.random()*Math.PI*2,S=o.tornadoRadius*v*C(.45,1);pe.set(this.position.x+Math.cos(p)*S,this.position.y+C(.02,.5),this.position.z+Math.sin(p)*S),f.position=pe,f.radius=.25,f.direction=Ae.set(Math.cos(p)*1.2,.28,Math.sin(p)*1.2).normalize(),f.speed=C(1.6,3.4),f.speedVariance=.5,f.spread=.5,f.anchor=this.position,f.size=C(.14,.26),f.sizeVariance=.5,f.life=1.1,f.lifeVariance=.5,f.spin=0,f.tint=null,f.inherit=null,f.time=z.uTime.value,this.dust.emit(1,f)}}if(h<.85&&Math.random()<.6){let m=Math.random()*Math.PI*2;pe.set(this.position.x+Math.cos(m)*o.tornadoRadius*.9,C(.1,o.tornadoHeight*.4),this.position.z+Math.sin(m)*o.tornadoRadius*.9),f.position=pe,f.radius=.3,f.direction=Ae.set(-Math.sin(m),.9,Math.cos(m)),f.speed=4.5,f.speedVariance=.5,f.spread=.3,f.anchor=this.position,f.size=.15,f.sizeVariance=.5,f.life=1.1,f.lifeVariance=.4,f.spin=o.leafSpin,f.tint=yt(),f.inherit=null,f.time=z.uTime.value,this.leaves.emit(3,f),f.tint=null,this.dust.emit(5,f)}}}onDestroy(){this.tornado.visible=!1,this.distortionMesh.visible=!1;for(let e of this.ribbons)e.mesh.visible=!1,e.ribbon.clear()}dispose(){for(let e of this.ribbons)e.ribbon.dispose();this.material.dispose();for(let e of this.tornadoShells)e.material.dispose();this.tornadoGeometry.dispose(),this.distortionMaterial.dispose(),super.dispose()}};var wt={fire:He,water:Je,earth:Xe,wind:tt},Co=8,bt=class{constructor(e){this.ctx=e,this.active=[],this.selected=Et[0],this.pools=new Map;for(let[t,o]of Object.entries(wt))this.pools.set(t,new Se(()=>{let i=new o(this.ctx);return this.ctx.scene.add(i.group),i.group.visible=!1,i}))}select(e){wt[e]&&(this.selected=e)}cast(e,t=this.selected){if(!wt[t])return null;if(this.active.length>=Co){let i=this.active.shift();i.destroy(),this.pools.get(i.element).release(i)}let o=this.pools.get(t).acquire();return o.spawn(e),this.active.push(o),o}update(e){for(let t=this.active.length-1;t>=0;t--){let o=this.active[t];o.update(e),o.isFinished&&(this.active.splice(t,1),o.destroy(),this.pools.get(o.element).release(o))}}clear(){for(let e of this.active)e.destroy(),this.pools.get(e.element).release(e);this.active.length=0}get focus(){for(let e=this.active.length-1;e>=0;e--)if(this.active[e].isActive)return this.active[e];return null}dispose(){this.clear();for(let e of this.pools.values())e.dispose(t=>t.dispose());this.pools.clear()}};var Mo=6,St=class{constructor(e){this.lights=[];for(let t=0;t<Mo;t++){let o=new _t(16777215,0,10,2);o.castShadow=!1,o.intensity=0,o.visible=!0,e.add(o),this.lights.push({light:o,inUse:!1,target:0})}}acquire(){for(let e of this.lights)if(!e.inUse)return e.inUse=!0,e.target=0,e.light.intensity=0,e;return null}set(e,t,o,i,a,s){e&&(e.light.position.copy(t),e.light.color.copy(o),e.target=i*c.global.lightIntensity,e.light.intensity=nt(e.light.intensity,e.target,5e-4,s),e.light.distance=a*c.global.lightRadius)}release(e){e&&(e.inUse=!1,e.target=0)}update(e){for(let t of this.lights)!t.inUse&&t.light.intensity>.001&&(t.light.intensity=nt(t.light.intensity,0,1e-4,e))}reset(){for(let e of this.lights)e.inUse=!1,e.target=0,e.light.intensity=0}dispose(){for(let e of this.lights)e.light.parent?.remove(e.light);this.lights.length=0}};export{bt as AbilityManager,ct as BurstSystem,dt as DecalSystem,St as LightPool,ht as ParticleEngine,z as frame,c as settings};
