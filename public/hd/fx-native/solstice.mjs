import{a as or,c as ar,e as lr,f as _r}from"./shared-2ie47ag3.mjs";import{b as sr}from"./shared-3xwhebul.mjs";import{$a as Jt,Ab as nr,Ca as Qt,Fa as dt,Ib as mt,L as $t,Oa as tt,_a as ut,d as et,kb as Rt,mb as Ht,oa as it,q as Yt,qb as Et,sb as be,w as Kt,xb as er,yb as tr,zb as rr}from"./shared-j3ffyf5z.mjs";import{g as qt,j as jt,u as Zt,y as Xt}from"./shared-xart4m67.mjs";import{Fe as Ut,Ja as It,ld as Vt,o as Ft,ud as Ot}from"./shared-4hymw6e2.mjs";function fr(c,I,G){let b=Math.PI/180,D=Math.PI*2,T=(r,e,o)=>Math.min(o,Math.max(e,r)),A=(r,e,o)=>r+(e-r)*o,N=(r,e,o)=>{let a=T((o-r)/(e-r),0,1);return a*a*(3-2*a)},F=(r,e)=>Math.exp(-(r*r)/(2*e*e)),ee=(r,e)=>(r-e+540)%360-180;function Q(r){return function(){r|=0,r=r+1831565813|0;let e=Math.imul(r^r>>>15,1|r);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}let V=new Uint8Array(512);{let r=Q(20240621),e=Array.from({length:256},(o,a)=>a);for(let o=255;o>0;o--){let a=Math.floor(r()*(o+1));[e[o],e[a]]=[e[a],e[o]]}for(let o=0;o<512;o++)V[o]=e[o&255]}let ce=r=>r*r*r*(r*(r*6-15)+10);function J(r,e,o,a){r&=15;let s=r<8?e:o,p=r<4?o:r===12||r===14?e:a;return(r&1?-s:s)+(r&2?-p:p)}function Z(r,e,o){let a=Math.floor(r),s=Math.floor(e),p=Math.floor(o);r-=a,e-=s,o-=p,a&=255,s&=255,p&=255;let l=ce(r),i=ce(e),_=ce(o),u=V[a]+s,n=V[u]+p,t=V[u+1]+p,f=V[a+1]+s,m=V[f]+p,v=V[f+1]+p;return A(A(A(J(V[n],r,e,o),J(V[m],r-1,e,o),l),A(J(V[t],r,e-1,o),J(V[v],r-1,e-1,o),l),i),A(A(J(V[n+1],r,e,o-1),J(V[m+1],r-1,e,o-1),l),A(J(V[t+1],r,e-1,o-1),J(V[v+1],r-1,e-1,o-1),l),i),_)}function ue(r,e,o){let a=0,s=1,p=0,l=1;for(let i=0;i<o;i++)a+=s*Z(r*l,e*l,i*7.31+.5),p+=s,s*=.5,l*=2.03;return a/p}let Me=[1,0,.7071,.7071,0,1,-.7071,.7071,-1,0,-.7071,-.7071,0,-1,.7071,-.7071];function ie(r,e,o,a){let s=Math.floor(r),p=Math.floor(e),l=r-s,i=e-p,_=(s%o+o)%o,u=(_+1)%o,n=(p%o+o)%o,t=(n+1)%o,f=(d,x,y,g)=>{let h=(V[V[d+a*37&255]+x+a*11&255]&7)*2;return Me[h]*y+Me[h+1]*g},m=ce(l),v=ce(i);return A(A(f(_,n,l,i),f(u,n,l-1,i),m),A(f(_,t,l,i-1),f(u,t,l-1,i-1),m),v)}let B=49.9,Ye=51.1789,Ke=23.44,R=r=>[Math.sin(r*b),-Math.cos(r*b)],U=(r,e)=>[e*Math.sin(r*b),-e*Math.cos(r*b)],[ve,ge]=R(B),[De,Ne]=R(B+90),W=(r,e)=>[r*ve+e*De,r*ge+e*Ne],$=W(77.4,2.6),X=U(110,24),te=50,me=[X[0]+te*R(268)[0],X[1]+te*R(268)[1]],ht=[me[0]+250*R(275)[0],me[1]+250*R(275)[1]],he={91:W(16.5,40),92:W(-16.5,40),93:W(-16.5,-40),94:W(16.5,-40)};function nt(r,e){let o=Math.abs(Math.hypot(r-X[0],e-X[1])-te),a=ht[0]-me[0],s=ht[1]-me[1],p=T(((r-me[0])*a+(e-me[1])*s)/(a*a+s*s),0,1),l=Math.hypot(r-me[0]-a*p,e-me[1]-s*p)+p*3.5;return Math.min(o,l)}function re(r,e){let o=Math.hypot(r,e),a=r*ve+e*ge,s=r*De+e*Ne,p=a>0?Math.exp(-Math.pow(s/(.28*a+1),2)):0,l=ue(r*.0014+11.3,e*.0014-4.2,4)*20*N(90,600,o)*(1-.85*p);if(l+=ue(r*.0065+2.1,e*.0065+8.4,3)*1.5*N(60,320,o),l+=15*F(r-780,160)*N(-680,-360,e)+12*F(e-700,170)+8*F(e+640,150)*(1-N(-300,200,r)),l+=-5*Math.tanh(a/300)*N(30,220,o),l+=Z(r*.045,e*.045,1.7)*.14+Z(r*.19,e*.19,5.1)*.03,o<140||a>40){let i=1-.85*(1-N(1.6,3.4,nt(r,e)));if(o>36&&o<66){let u=Math.atan2(r,-e),n=u/b,t=N(5.5,8.5,Math.abs(ee(n,B)))*N(2.2,4.4,Math.abs(ee(n,172))),f=.85+.4*Z(Math.cos(u)*4,Math.sin(u)*4,3.3);l+=i*(t*f*(.72*F(o-47.3,2)-1*F(o-52.6,1.9))+.1*F(o-57.5,1.6))}if(a>52&&a<530){let u=N(56,62,a)*(1-N(420,520,a)),n=Math.abs(s);n<18&&(l+=i*u*(.25*F(n-10.4,1.2)-.3*F(n-12.6,1.1)))}let _=Math.hypot(r-$[0],e-$[1]);_<9&&(l-=.16*F(_-5,.8));for(let u of[92,94]){let n=Math.hypot(r-he[u][0],e-he[u][1]);n<10&&(l+=.32*F(n,3.2)-.14*F(n-6.2,.9))}}return l}I.outputColorSpace=c.SRGBColorSpace,I.toneMapping=c.ACESFilmicToneMapping,I.toneMappingExposure=.86,I.shadowMap.enabled=!0,I.shadowMap.type=c.PCFShadowMap,I.shadowMap.autoUpdate=!1;let ot=Math.min(8,I.capabilities.getMaxAnisotropy()),Y=new c.Scene,We=new c.PerspectiveCamera(36,1,.25,14e3);function dr(){let r=l=>{let i=new c.DataTexture(l,512,512,c.RGBAFormat);return i.wrapS=i.wrapT=c.RepeatWrapping,i.generateMipmaps=!0,i.minFilter=c.LinearMipmapLinearFilter,i.magFilter=c.LinearFilter,i.anisotropy=ot,i.colorSpace=c.NoColorSpace,i.needsUpdate=!0,i};if(G)return[r(G.noise),r(G.normal)];let e=512,o=[0,1,2,3].map(()=>new Float32Array(e*e));for(let l=0;l<e;l++)for(let i=0;i<e;i++){let _=i/e,u=l/e,n=l*e+i,t,f,m;t=0,f=1,m=4;for(let v=0;v<5;v++)t+=f*ie(_*m,u*m,m,v),f*=.5,m*=2;o[0][n]=t,t=0,f=1,m=16;for(let v=0;v<4;v++)t+=f*ie(_*m,u*m,m,v+7),f*=.55,m*=2;o[1][n]=t,t=0,f=1,m=3;for(let v=0;v<3;v++)t+=f*ie(_*m,u*m,m,v+13),f*=.45,m*=2;o[2][n]=t,t=0,f=1,m=6;for(let v=0;v<4;v++)t+=f*(1-Math.abs(ie(_*m,u*m,m,v+19))*2.2),f*=.5,m*=2;o[3][n]=t}let a=new Uint8Array(e*e*4),s=new Uint8Array(e*e*4),p=new Float32Array(e*e);for(let l=0;l<4;l++){let i=1e9,_=-1e9;for(let u of o[l])u<i&&(i=u),u>_&&(_=u);for(let u=0;u<e*e;u++){let n=(o[l][u]-i)/(_-i);o[l][u]=n,a[u*4+l]=Math.round(n*255)}}for(let l=0;l<e*e;l++)p[l]=.5*o[0][l]+.3*o[1][l]+.45*o[3][l];for(let l=0;l<e;l++)for(let i=0;i<e;i++){let _=l*e+i,u=(i+e-1)%e,n=(i+1)%e,t=(l+e-1)%e,f=(l+1)%e,m=-(p[l*e+n]-p[l*e+u])*9,v=-(p[f*e+i]-p[t*e+i])*9,d=1,x=Math.hypot(m,v,d);s[_*4]=(m/x*.5+.5)*255,s[_*4+1]=(v/x*.5+.5)*255,s[_*4+2]=(d/x*.5+.5)*255,s[_*4+3]=255}return[r(a),r(s)]}let[ur,mr]=dr(),de=512,at=640,pr=(()=>{let r=G?.height??new Uint16Array(de*de);if(!G)for(let o=0;o<de;o++)for(let a=0;a<de;a++)r[o*de+a]=c.DataUtils.toHalfFloat(re(((a+.5)/de-.5)*at,((o+.5)/de-.5)*at));let e=new c.DataTexture(r,de,de,c.RedFormat,c.HalfFloatType);return e.minFilter=e.magFilter=c.LinearFilter,e.needsUpdate=!0,e})(),Ge=1024,ze=380,ke=new Uint8Array(Ge*Ge*4),xe=new c.DataTexture(ke,Ge,Ge,c.RGBAFormat);xe.generateMipmaps=!0,xe.minFilter=c.LinearMipmapLinearFilter,xe.magFilter=c.LinearFilter,xe.anisotropy=ot;let _e=null;function vr(r){let e=Ge,o=ze/e;if(!_e){_e={n1:new Float32Array(e*e),n2:new Float32Array(e*e),n3:new Float32Array(e*e),w0:new Float32Array(e*e),path:new Float32Array(e*e),scar:new Float32Array(e*e),bank:new Float32Array(e*e),ditch:new Float32Array(e*e)};for(let l=0;l<e;l++)for(let i=0;i<e;i++){let _=((i+.5)/e-.5)*ze,u=((l+.5)/e-.5)*ze,n=l*e+i,t=Math.hypot(_,u),f=_*ve+u*ge,m=_*De+u*Ne,v=nt(_,u);_e.n1[n]=T(ue(_*.035+5,u*.035+9,3)*.75+.5,0,1),_e.n2[n]=T(ue(_*.17+31,u*.17-7,3)*.75+.5,0,1),_e.n3[n]=T(ue(_*.55+3,u*.55+1,2)*.75+.5,0,1),_e.path[n]=1-N(1.1,1.55,v),_e.w0[n]=.24*(1-N(13,22,t))+.6*(1-N(1.3,5.5,v))+.13*F(Math.hypot(_-$[0],u-$[1]),4)+.22*F(m,4.5)*N(24,40,f)*(1-N(70,95,f));let d=Math.atan2(_,-u)/b,x=N(5.5,8.5,Math.abs(ee(d,B)))*N(2.2,4.4,Math.abs(ee(d,172)))*N(1.6,3.4,v);_e.bank[n]=x*F(t-47.3,1.7),_e.ditch[n]=x*F(t-52.6,1.6),_e.scar[n]=x*(.34*F(t-47.3,1.1)+.26*F(t-52.6,.8))}}let a=new Float32Array(e*e).fill(1),s=new Float32Array(e*e);for(let l of r){let i=Math.hypot(l.hw,l.hd)+3.4,_=Math.cos(l.yaw),u=Math.sin(l.yaw),n=Math.max(0,Math.floor((l.x-i)/o+e/2)),t=Math.min(e-1,Math.ceil((l.x+i)/o+e/2)),f=Math.max(0,Math.floor((l.z-i)/o+e/2)),m=Math.min(e-1,Math.ceil((l.z+i)/o+e/2));for(let v=f;v<=m;v++)for(let d=n;d<=t;d++){let x=((d+.5)/e-.5)*ze-l.x,y=((v+.5)/e-.5)*ze-l.z,g=Math.abs(x*_-y*u)-l.hw,h=Math.abs(x*u+y*_)-l.hd,S=Math.hypot(Math.max(g,0),Math.max(h,0))+Math.min(Math.max(g,h),0),z=v*e+d;a[z]=Math.min(a[z],S<=0?.22:1-.6*l.s*Math.exp(-S*1.5)),s[z]=Math.max(s[z],l.s*Math.exp(-Math.max(S,0)*.75))}}let p=_e;for(let l=0;l<e;l++)for(let i=0;i<e;i++){let _=l*e+i,u=N(0,14,Math.min(i,l,e-1-i,e-1-l)),n=T((p.w0[_]+.3*s[_]+.3*p.bank[_])*(.55+.9*p.n1[_]),0,1),t=N(.54,.88,p.n2[_]*.68+n*.56+p.scar[_]*p.n1[_]*.9+s[_]*.05-.03);t=Math.max(t,N(.88,.97,p.n3[_]+p.n1[_]*.06)*.75),a[_]*=1-.26*p.ditch[_],ke[_*4]=t*u*255,ke[_*4+1]=n*u*255,ke[_*4+2]=p.path[_]*u*255,ke[_*4+3]=A(1,a[_],u)*255}xe.needsUpdate=!0}let se={uTime:{value:0},uSunDir:{value:new c.Vector3(0,1,0)},uHorA:{value:new c.Color},uHorB:{value:new c.Color},uFogDensity:{value:.00115},uNoise:{value:ur},uNoiseN:{value:mr},uSplat:{value:xe},uSplatSize:{value:ze},uHeightTex:{value:pr},uHeightSize:{value:at},uSunTilt:{value:new c.Vector3},uSunLow:{value:0},uWind:{value:.35},uWindDir:{value:new c.Vector2(ve,ge)},uLichen:{value:1},uShadowP:{value:new c.Vector3(1,1,1)}},gr=`
uniform vec3 uSunDir; uniform vec3 uHorA; uniform vec3 uHorB; uniform float uFogDensity;
vec3 horizonCol(vec3 d){
  vec2 a = normalize(d.xz + vec2(1e-5)), b = normalize(uSunDir.xz + vec2(1e-5));
  float m = max(dot(a, b), 0.0);
  return mix(uHorA, uHorB, m*m*m*(0.35 + 0.65*m));
}`,xt=`
vec3 grassCol(float dry, float hue){
  vec3 lush = mix(vec3(0.050,0.098,0.020), vec3(0.085,0.130,0.030), hue);
  return mix(lush, vec3(0.250,0.205,0.085), dry);
}
float dryness(vec4 gL, vec4 gM, float wear){ return clamp((gL.r-0.5)*1.0 + (gM.g-0.5)*0.45 + 0.16 + wear*0.5, 0.0, 1.0); }`,tn=`
{ vec3 fd = vWPos - cameraPosition; float fl = length(fd); float ff = 1.0 - exp(-uFogDensity*uFogDensity*fl*fl);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, horizonCol(fd/fl), ff); }
#include <tonemapping_fragment>`,rn=`
#ifdef USE_INSTANCING
  vWPos = (modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz; vWNrm = normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);
#else
  vWPos = (modelMatrix*vec4(transformed,1.0)).xyz; vWNrm = normalize(mat3(modelMatrix)*objectNormal);
#endif`;function ye(r,e={}){return r.userData.surface=e,r}let Ae={uZen:{value:new c.Color},uSunCol:{value:new c.Color},uSunVis:{value:1},uCloudLit:{value:new c.Color},uCloudSh:{value:new c.Color}},Fe=new c.Mesh(new c.SphereGeometry(6e3,48,24),new c.ShaderMaterial({uniforms:Object.assign({},se,Ae),side:c.BackSide,depthWrite:!1,vertexShader:"varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:`
uniform sampler2D uNoise; uniform vec3 uZen; uniform vec3 uSunCol; uniform float uSunVis; uniform vec3 uCloudLit; uniform vec3 uCloudSh; uniform float uTime;
varying vec3 vDir;
${gr}
void main(){
  vec3 d = normalize(vDir);
  vec3 hor = horizonCol(d);
  float y = max(d.y, 0.0);
  vec3 col = mix(hor, uZen, 1.0 - exp(-4.4*y));
  float sd = dot(d, uSunDir), mu = max(sd, 0.0);
  col += uSunCol * (0.13*pow(mu, 6.0) + 0.3*pow(mu, 48.0) + 0.9*pow(mu, 700.0)) * uSunVis;
  vec2 cuv = d.xz/(abs(d.y) + 0.1);
  float c1 = texture2D(uNoise, cuv*0.055 + uTime*vec2(0.0011,0.0004)).r;
  float c2 = texture2D(uNoise, cuv*0.19 - uTime*vec2(0.0017,-0.0006)).g;
  float c3 = texture2D(uNoise, vec2(cuv.x*0.03, cuv.y*0.2) + 0.3 + uTime*0.0006).a;
  float cov = smoothstep(0.52, 0.82, c1*0.66 + c2*0.34)*0.85 + smoothstep(0.62, 0.92, c3)*0.3;
  cov = clamp(cov, 0.0, 1.0) * smoothstep(0.0, 0.11, d.y);
  vec3 cc = mix(uCloudSh, uCloudLit, clamp(0.3 + 0.7*pow(mu, 3.0) + (c2 - 0.5)*0.8, 0.0, 1.0));
  col = mix(col, cc, cov*0.85);
  col += uSunCol * smoothstep(0.99993, 0.99997, sd) * 55.0 * uSunVis * (1.0 - 0.7*cov);
  col = mix(col, hor, smoothstep(0.0, -0.015, d.y));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`}));Fe.frustumCulled=!1,Fe.renderOrder=-10,Y.add(Fe);let H=new c.DirectionalLight(16777215,1);H.castShadow=!0,H.shadow.mapSize.set(4096,4096),H.shadow.bias=-5e-4,H.shadow.normalBias=.035,H.shadow.radius=1,Y.add(H,H.target);let Ie=new c.HemisphereLight(16777215,4473924,1);Y.add(Ie);let lt=ye(new c.MeshStandardMaterial({roughness:.9,metalness:0}),{fpars:`
uniform sampler2D uNoise; uniform sampler2D uNoiseN; uniform sampler2D uSplat; uniform float uSplatSize; uniform vec3 uSunTilt;
${xt}
float gChalk; float gPath;`,fmap:`
  vec2 gp = vWPos.xz; float gr = length(gp);
  vec4 sp = texture2D(uSplat, gp/uSplatSize + 0.5);
  vec4 gL = texture2D(uNoise, gp*0.013);
  vec4 gM = texture2D(uNoise, gp*0.11 + 0.37);
  vec4 gS = texture2D(uNoise, gp*0.83 + 0.11);
  vec4 gT = texture2D(uNoise, gp*3.9);
  vec3 gcol = grassCol(dryness(gL, gM, sp.g), gL.b);
  { // distant farmland
    float fmask = smoothstep(300.0, 480.0, gr);
    vec2 fq = mat2(0.94, 0.34, -0.34, 0.94)*gp/210.0 + (gL.rg - 0.5)*0.5;
    vec2 fid = floor(fq), ff = fract(fq);
    float fh = fract(sin(dot(fid, vec2(127.1, 311.7)))*43758.5453);
    vec3 fcol = fh < 0.42 ? gcol : (fh < 0.72 ? vec3(0.24, 0.20, 0.085) : vec3(0.06, 0.105, 0.028));
    float fe = min(min(ff.x, 1.0 - ff.x), min(ff.y, 1.0 - ff.y));
    fcol = mix(vec3(0.03, 0.05, 0.02), fcol, smoothstep(0.0, 0.035, fe));
    gcol = mix(gcol, fcol, fmask*0.75);
  }
  gcol *= (0.74 + 0.52*gS.g) * (0.80 + 0.40*gT.r);
  // worn turf \u2192 bare soil \u2192 chalk rubble, broken up at several scales so that no patch has a drawn outline
  float soil = smoothstep(0.50, 0.95, sp.g + (gS.g - 0.5)*0.55 + (gT.r - 0.5)*0.3);
  vec3 soilC = vec3(0.135, 0.105, 0.068)*(0.7 + 0.6*gT.g);
  gcol = mix(gcol, soilC, soil*0.6);
  gChalk = smoothstep(0.30, 0.78, sp.r*1.15 + (gS.r - 0.5)*0.55 + (gT.g - 0.5)*0.42 + (gM.a - 0.5)*0.25);
  vec3 chalkC = mix(vec3(0.275, 0.245, 0.195), vec3(0.52, 0.495, 0.425), smoothstep(0.35, 0.75, gT.g*0.6 + gS.a*0.4));
  float flint = smoothstep(0.70, 0.78, gS.g*0.68 + gT.g*0.32);
  chalkC = mix(chalkC, vec3(0.07, 0.068, 0.065), flint*0.75);
  chalkC = mix(chalkC, soilC*1.3, smoothstep(0.5, 0.8, gS.g)*0.45);
  chalkC = mix(chalkC, gcol, smoothstep(0.55, 0.8, gT.a)*0.5);
  vec3 gout = mix(gcol, soilC, smoothstep(0.0, 0.5, gChalk)*(1.0 - gChalk)*0.9);
  gout = mix(gout, chalkC, gChalk*gChalk*(3.0 - 2.0*gChalk));
  gPath = smoothstep(0.38, 0.6, sp.b + (gS.r - 0.5)*0.3);
  gout = mix(gout, mix(vec3(0.20, 0.178, 0.14), vec3(0.27, 0.25, 0.21), gM.r)*(0.7 + 0.55*gT.g)*(1.0 - 0.45*flint), gPath);
  diffuseColor.rgb = gout * mix(1.0, sp.a, 0.85);`,frough:"roughnessFactor = mix(0.88, 0.97, gChalk) - 0.05*gPath;",specK:"mix(0.1, 0.45, max(gChalk, gPath))",fnormal:`
  vec3 gN = normalize(vWNrm);
  vec2 dn1 = texture2D(uNoiseN, vWPos.xz*0.7).xy*2.0 - 1.0;
  vec2 dn2 = texture2D(uNoiseN, vWPos.xz*3.3 + 0.3).xy*2.0 - 1.0;
  float gb = mix(0.28, 0.8, max(gChalk, gPath*0.7));
  gN = normalize(gN + vec3(dn1.x + 0.6*dn2.x, 0.0, dn1.y + 0.6*dn2.y)*gb + uSunTilt*(1.0 - 0.6*max(gChalk, gPath)));
  normal = normalize((viewMatrix*vec4(gN, 0.0)).xyz);`});{let o=i=>1500*(.12*i+.88*Math.pow(i,7)),a=new Float32Array(444675),s=new Uint32Array(384*384*6);for(let i=0,_=0;i<=384;i++){let u=o(i/384*2-1);for(let n=0;n<=384;n++){let t=o(n/384*2-1);a[_++]=t,a[_++]=re(t,u),a[_++]=u}}for(let i=0,_=0;i<384;i++)for(let u=0;u<384;u++){let n=i*385+u,t=n+1,f=n+384+1,m=f+1;s[_++]=n,s[_++]=f,s[_++]=t,s[_++]=t,s[_++]=f,s[_++]=m}let p=new c.BufferGeometry;p.setAttribute("position",new c.BufferAttribute(a,3)),p.setIndex(new c.BufferAttribute(s,1)),p.computeVertexNormals();let l=new c.Mesh(p,lt);l.receiveShadow=!0,Y.add(l)}let _t=new Map;function hr(r,e,o){let a=r+"_"+e+"_"+o;if(_t.has(a))return _t.get(a);let s=new Map,p=[],l=[],i=(n,t,f)=>{let m=n+(r+1)*(t+(e+1)*f),v=s.get(m);return v===void 0&&(v=p.length/3,s.set(m,v),p.push(n/r*2-1,t/e*2-1,f/o*2-1)),v},_=(n,t,f,m)=>l.push(n,t,f,n,f,m);for(let n=0;n<r;n++)for(let t=0;t<e;t++)_(i(n,t,o),i(n+1,t,o),i(n+1,t+1,o),i(n,t+1,o)),_(i(n+1,t,0),i(n,t,0),i(n,t+1,0),i(n+1,t+1,0));for(let n=0;n<e;n++)for(let t=0;t<o;t++)_(i(r,n,t+1),i(r,n,t),i(r,n+1,t),i(r,n+1,t+1)),_(i(0,n,t),i(0,n,t+1),i(0,n+1,t+1),i(0,n+1,t));for(let n=0;n<r;n++)for(let t=0;t<o;t++)_(i(n,e,t+1),i(n+1,e,t+1),i(n+1,e,t),i(n,e,t)),_(i(n,0,t),i(n+1,0,t),i(n+1,0,t+1),i(n,0,t+1));let u={P:new Float32Array(p),I:new Uint32Array(l)};return _t.set(a,u),u}function yt(r,e,o,a){let p=T(Math.round(r/.155),3,20),l=T(Math.round(e/.155),3,48),i=T(Math.round(o/.155),3,14),_=hr(p,l,i),u=_.P.length/3,n=new Float32Array(u*3),t=new Float32Array(u),f=r/2,m=e/2,v=o/2,d=Math.min(a.round??.3,.48*Math.min(f,m,v)),x=a.seed*17.13+1.7,y=a.seed*7.77+3.1,g=a.seed*29.31+11.9,h=a.amp??.12,S=a.pit??.05,z=a.taper??.08;for(let w=0;w<u;w++){let k=_.P[w*3]*f,C=_.P[w*3+1]*m,P=_.P[w*3+2]*v,q=T(k,-(f-d),f-d),M=T(C,-(m-d),m-d),j=T(P,-(v-d),v-d),E=k-q,L=C-M,K=P-j,ae=Math.hypot(E,L,K)||1;E/=ae,L/=ae,K/=ae,k=q+E*d,C=M+L*d,P=j+K*d;let Te=k*.5+x,Le=C*.5+y,le=P*.5+g,Ze=h*(.62*Z(Te,Le*.7,le)+.3*Z(Te*2.3,Le*2.3,le*2.3)+.13*Z(Te*5.6,Le*5.6,le*5.6)),Xe=1-Math.abs(Z(k*1.15+g,C*.3+x,P*1.15+y));Ze-=S*Xe*Xe*Xe*Xe*Xe,k+=E*Ze,C+=L*Ze*.6,P+=K*Ze;let ne=T((C+m)/e,0,1),Jr=1-z*Math.pow(ne,1.3);k*=Jr*(1+(a.bulge??0)*Math.sin(Math.PI*ne)),P*=1-z*.5*ne;let Ee=a.wob??.075;k*=1+Ee*Z(ne*2.3+x,y,.3),P*=1+Ee*Z(ne*2.1+g,x,.7),k+=Ee*f*1.1*Z(ne*1.6+y,2.2,g),P+=Ee*v*.9*Z(ne*1.4+x,6.1,y),C+=(a.top??.1)*Z(k*.9+x,P*.9+g,4.4)*N(.72,1,ne),k+=(a.skew??0)*f*ne*ne,P+=(a.bow??0)*Math.sin(Math.PI*ne)*v,C+=(a.slant??0)*k*ne*ne*.5,n[w*3]=k,n[w*3+1]=C+m,n[w*3+2]=P,t[w]=T(Ze/h,-1,1)}return{pos:n,idx:_.I,cav:t}}function xr(r,e){let o=new Float32Array(r.length);for(let a=0;a<e.length;a+=3){let s=e[a]*3,p=e[a+1]*3,l=e[a+2]*3,i=r[p]-r[s],_=r[p+1]-r[s+1],u=r[p+2]-r[s+2],n=r[l]-r[s],t=r[l+1]-r[s+1],f=r[l+2]-r[s+2],m=_*f-u*t,v=u*n-i*f,d=i*t-_*n;o[s]+=m,o[s+1]+=v,o[s+2]+=d,o[p]+=m,o[p+1]+=v,o[p+2]+=d,o[l]+=m,o[l+1]+=v,o[l+2]+=d}for(let a=0;a<o.length;a+=3){let s=Math.hypot(o[a],o[a+1],o[a+2])||1;o[a]/=s,o[a+1]/=s,o[a+2]/=s}return o}let Ce=15.35,yr=11.75,Sr=[{a:51,th:73,r:7.45,hU:5.15,w:2.2,d:1.15,sep:2.72},{a:53,th:129,r:7.2,hU:5.55,w:2.3,d:1.2,sep:2.85},{a:55,th:180,r:7.35,hU:6.7,w:2.55,d:1.35,sep:3.1},{a:57,th:231,r:7.2,hU:5.55,w:2.3,d:1.2,sep:2.85},{a:59,th:287,r:7.45,hU:5.15,w:2.2,d:1.15,sep:2.72}];function br(r){let e=[],o=r==="built",a=t=>Q(t*7919+13),s=(t,f,m,v,d,x,y,g,h={},S={})=>e.push(Object.assign({k:t,id:f,mode:"up",x:m,z:v,yaw:d,w:x,h:y,d:g,o:Object.assign({seed:f},h)},S)),p=(t,f,m,v,d,x,y,g,h={},S={})=>e.push(Object.assign({k:t,id:f,mode:"fallen",x:m,z:v,heading:d,w:x,h:y,d:g,o:Object.assign({seed:f},h)},S)),l=new Set(o?Array.from({length:30},(t,f)=>f+1):[1,2,3,4,5,6,7,10,11,16,21,22,23,27,28,29,30]),i=o?Array.from({length:30},(t,f)=>[f+1,(f+1)%30+1]):[[29,30],[30,1],[1,2],[4,5],[6,7],[21,22]],_=new Set(i.flat());for(let t=1;t<=30;t++){if(!l.has(t))continue;let f=B+(t-.5)*12,[m,v]=U(f,Ce),d=a(t),x=_.has(t)?4.1:3.9+d()*.45,y=2+d()*.25,g=1+d()*.2;t===11&&(x=2.35,y=1.15,g=.75),t===16&&(x=4.35),s("sarsen",t,m,v,Math.PI-f*b,y,x,g,{amp:.16,pit:.08,taper:.06+d()*.05,bulge:.03,skew:(d()-.5)*.06,slant:_.has(t)?0:(d()-.5)*.1,round:.24+d()*.1,top:_.has(t)?.03:.16},{lean:_.has(t)?[0,0]:[(d()-.5)*.06,(d()-.5)*.04]})}for(let[t]of i)e.push({k:"sarsen",id:100+t,mode:"arc",azMid:B+t*12,len:Ce*12*b-.07,w:1.05,h:.8,y0:4.05,o:{seed:100+t,amp:.075,pit:.03,taper:0,round:.13,wob:.035,top:.05}});if(!o){let t={8:[1,-20,3.4],9:[-1,25,2.6],12:[1,10,4.6],14:[-1,-15,4.4],15:[-1,30,2.2],19:[-1,-10,3.6],25:[-1,20,3.2],26:[-1,-25,2.4]};for(let f in t){let[m,v,d]=t[f],x=B+(f-.5)*12,y=x+(m>0?0:180)+v,[g,h]=U(x,Ce+m*.6);p("sarsen",+f,g,h,y,2,d,1,{amp:.13,pit:.06,taper:.05,round:.3})}{let[f,m]=U(B+231.60000000000002,12.6);p("sarsen",120,f,m,B+300,1,2.3,.75,{amp:.06,round:.2,taper:0})}{let[f,m]=U(B+316.79999999999995,18.4);p("sarsen",127,f,m,B+20,1,2.1,.75,{amp:.06,round:.2,taper:0})}}for(let t of Sr){let f=B+t.th,[m,v]=U(f,t.r),[d,x]=R(f+90),y=Math.PI-f*b,g=!o&&(t.a===55||t.a===59),h={amp:.17,pit:.08,taper:.07,bulge:.035,round:.3,top:.04,wob:.06},S=[m-d*t.sep/2,v-x*t.sep/2],z=[m+d*t.sep/2,v+x*t.sep/2];if(s("sarsen",t.a+1,z[0],z[1],y,t.w,t.hU,t.d,h,{bury:.8}),!g)s("sarsen",t.a,S[0],S[1],y,t.w,t.hU,t.d,h,{bury:.8}),s("sarsen",t.a+101,m,v,y,t.sep+t.w+.05,t.a===55?1.15:1,t.d+.15,{amp:.08,pit:.03,taper:0,round:.15,wob:.035,top:.05},{y0:t.hU-.05,bury:0});else{let[w,k]=R(f+180);if(t.a===55){p("sarsen",55,S[0]+w*.6,S[1]+k*.6,f+186,2.5,3.9,1.3,h,{lift:.25}),p("sarsen",551,S[0]+w*4.9,S[1]+k*4.9,f+172,2.4,3,1.2,h,{lift:.4});{let[C,P]=U(B+150,2.2);p("sarsen",156,C,P,B+62,1.35,4.6,1.05,{amp:.07,round:.22,taper:0})}s("sarsen",561,z[0],z[1],y,.5,.4,.45,{amp:.03,pit:0,taper:.3,round:.2},{y0:t.hU-.1,bury:0})}else{p("sarsen",59,S[0]+w*.8,S[1]+k*.8,f+170,2.2,2.3,1.1,h),p("sarsen",591,S[0]+w*3.5,S[1]+k*3.5,f+196,2.1,1.9,1.05,h),p("sarsen",592,S[0]+w*5.7+d*.6,S[1]+k*5.7+x*.6,f+160,2,1.5,1,h);{let[C,P]=U(B+318,3.4);p("sarsen",160,C,P,B+250,1.3,2.6,1,{amp:.07,round:.22,taper:0})}}}}let u={0:"u",2:"f",4:"u",6:"u",9:"u",11:"f",13:"u",16:"l",19:"u",22:"f",25:"u",28:"f",31:"u",35:"u",38:"f",42:"u",46:"l",52:"u",59:"u"};for(let t=0;t<60;t++){let f=o?"u":u[t];if(!f)continue;let m=(t+.5)*6,v=B+m+3*Math.exp(-m/7)-3*Math.exp(-(360-m)/7),d=a(200+t),[x,y]=U(v,yr+(d()-.5)*.3),g=t===0||t===59?.8:.75+d()*.5,h=o?1.6+d()*.5:1.25+d()*.85,S=.5+d()*.3,z={amp:.09,pit:.03,taper:.18+d()*.15,bulge:.06,skew:(d()-.5)*.25,slant:(d()-.5)*.5,round:.2};f==="f"?p("blue",200+t,x,y,v+d()*360,g,h+.4,S,z):s("blue",200+t,x,y,Math.PI-v*b+(d()-.5)*.3,g,h,S,z,{lean:f==="l"?[(d()>.5?1:-1)*.3,.1]:[(d()-.5)*.1,(d()-.5)*.1],bury:.5})}let n={0:"u",2:"u",4:"u",5:"s",6:"u",8:"s",9:"f",10:"u",12:"u",14:"u",16:"s",18:"u"};for(let t=0;t<19;t++){let f=o?"u":n[t];if(!f)continue;let m=B+98+t*(164/18),v=a(300+t),[d,x]=U(m,5.7+.2*F(t-9,3)),y=f==="s"?.55+v()*.3:1.9+.75*(1-Math.abs(t-9)/9),g={amp:.045,pit:.015,taper:.1,round:.15,skew:(v()-.5)*.1};f==="f"?p("blue",300+t,d,x,m+150,.62,y,.5,g):s("blue",300+t,d,x,Math.PI-m*b,.62,y,.5,g,{lean:[(v()-.5)*.06,(v()-.5)*.05],bury:.5})}{let[t,f]=W(-4.3,.2);s("altar",80,t,f,(90-(B+98))*b,4.9,.55,1.05,{amp:.04,pit:.01,taper:0,round:.16},{y0:o?-.1:-.4,bury:0})}{let t=Math.atan2($[0],-$[1]);s("heel",96,$[0],$[1],Math.PI-t,2.5,5,1.95,{amp:.3,pit:.06,taper:.46,bulge:.2,skew:.14,slant:.35,round:.8,wob:.12,top:.25},{lean:[-.36,.04],bury:.6})}if(o){{let[t,f]=W(77.8,-2.5);s("heel",97,t,f,Math.PI-B*b,2.2,4.4,1.5,{amp:.2,taper:.35,bulge:.1,round:.55},{bury:.6})}for(let[t,f]of[[95,4.6],[951,-4.3]]){let[m,v]=W(43.4,f);s("sarsen",t,m,v,Math.PI-B*b,2.1,4.6,.85,{amp:.12,taper:.1,round:.3},{bury:.6})}for(let t of[91,92,93,94]){let[f,m]=he[t];s("sarsen",t,f,m,t*1.3,1.2,2.6,.9,{amp:.12,taper:.25,round:.3,skew:.1},{bury:.4})}}else{{let[t,f]=W(43.2,4.6);s("sarsen",95,t,f,(90-(B+62))*b,6.4,.75,2.1,{amp:.1,pit:.05,taper:0,round:.3},{y0:-.5,bury:0})}s("sarsen",91,he[91][0],he[91][1],.6,1.3,2.5,1,{amp:.14,taper:.3,round:.35,skew:.15},{lean:[.55,.1],bury:.5}),s("sarsen",93,he[93][0],he[93][1],2.1,1,1.25,.7,{amp:.1,taper:.25,round:.28},{bury:.4})}return e}let St=ye(new c.MeshStandardMaterial({vertexColors:!0,roughness:1,metalness:0}),{fpars:`
uniform sampler2D uNoise; uniform sampler2D uNoiseN; uniform float uLichen;
vec3 sN; vec3 sB; float sRough;
vec4 tri(sampler2D t, vec3 p, vec3 b){ return texture2D(t, p.zy)*b.x + texture2D(t, p.xz)*b.y + texture2D(t, p.xy)*b.z; }
vec3 triN(sampler2D t, vec3 p, vec3 n, vec3 b, float k){
  vec3 tx = texture2D(t, p.zy).xyz*2.0 - 1.0, ty = texture2D(t, p.xz).xyz*2.0 - 1.0, tz = texture2D(t, p.xy).xyz*2.0 - 1.0;
  tx.xy *= k; ty.xy *= k; tz.xy *= k;
  tx = vec3(tx.xy + n.zy, abs(tx.z)*n.x); ty = vec3(ty.xy + n.xz, abs(ty.z)*n.y); tz = vec3(tz.xy + n.xy, abs(tz.z)*n.z);
  return normalize(tx.zyx*b.x + ty.xzy*b.y + tz.xyz*b.z);
}`,fmap:`
  sN = normalize(vWNrm); sB = pow(abs(sN), vec3(4.0)); sB /= (sB.x + sB.y + sB.z);
  vec3 sP = vWPos;
  vec4 nL = tri(uNoise, sP*0.09, sB);
  vec4 nM = tri(uNoise, sP*0.47 + 0.31, sB);
  vec4 nS = tri(uNoise, sP*2.3 + 0.67, sB);
  vec3 rock = mix(vec3(0.225, 0.213, 0.195), vec3(0.41, 0.385, 0.34), smoothstep(0.25, 0.75, nL.r*0.55 + nM.r*0.45));
  vec4 nT = tri(uNoise, sP*8.5 + 0.13, sB);
  rock *= (0.76 + 0.5*nS.g) * (0.86 + 0.28*nT.g) * (1.0 - 0.28*smoothstep(0.66, 0.9, nT.a));
  rock *= 1.0 - 0.2*smoothstep(0.60, 0.92, nM.a);
  rock *= 1.0 - 0.3*smoothstep(0.68, 0.95, nS.a);
  float streak = texture2D(uNoise, vec2((sP.x + sP.z)*0.55, sP.y*0.045)).g;
  rock *= 0.84 + 0.32*streak;
  rock = mix(rock, rock*vec3(1.16, 0.97, 0.80), smoothstep(0.45, 0.8, nL.g)*0.8);
  float up = sN.y*0.5 + 0.5;
  float lg = smoothstep(0.50, 0.66, nL.b*0.5 + nM.b*0.5 + up*0.10) * (0.5 + 0.5*smoothstep(0.32, 0.6, nS.r));
  rock = mix(rock, vec3(0.40, 0.445, 0.35)*(0.78 + 0.45*nS.g), lg*0.6*uLichen);
  float ly = smoothstep(0.66, 0.76, nM.g*0.6 + nL.a*0.22 + nS.b*0.26) * smoothstep(0.3, 2.2, sP.y);
  rock = mix(rock, vec3(0.56, 0.43, 0.10), ly*0.36*uLichen);
  float damp = (1.0 - smoothstep(0.0, 1.6, sP.y))*0.75 + max(-sN.z, 0.0)*0.3 + smoothstep(0.55, 1.0, sN.y)*0.3;
  float mo = smoothstep(0.52, 0.8, damp*0.75 + nM.r*0.5 + nL.a*0.2 - 0.1);
  rock = mix(rock, vec3(0.085, 0.115, 0.04)*(0.7 + 0.6*nS.g), mo*0.68*uLichen);
  sRough = clamp(0.93 - 0.10*lg + 0.05*mo - 0.07*nS.a, 0.6, 1.0);
  diffuseColor.rgb = rock;`,frough:"roughnessFactor = sRough;",specK:"0.55",fnormal:`
  float sLit = mix(0.2, 1.0, smoothstep(-0.08, 0.3, dot(sN, uSunDir)));
  vec3 sN2 = triN(uNoiseN, vWPos*0.55, sN, sB, sLit);
  sN2 = triN(uNoiseN, vWPos*2.6 + 0.4, sN2, sB, 0.55*sLit);
  sN2 = triN(uNoiseN, vWPos*9.0 + 0.7, sN2, sB, 0.4*sLit);
  normal = normalize((viewMatrix*vec4(sN2, 0.0)).xyz);`}),wr={sarsen:[1,1,1],blue:[.56,.63,.7],altar:[.74,.8,.62],heel:[1.02,.97,.92]},$e={},bt={};function Mr(r){let e=br(r),o=[],a=[],s=[],p=[],l=[],i=new c.Matrix4,_=new c.Quaternion,u=new c.Euler,n=new c.Vector3,t=new c.Vector3(1,1,1),f=new c.Vector3;for(let d of e){let x=d.mode==="up"?d.bury??.45:0,y=d.mode==="arc"?yt(d.len,d.h,d.w,d.o):yt(d.w,d.h+x,d.d,d.o),g=y.pos.length/3,h=new Float32Array(g*3),S=0;if(d.mode==="arc"){for(let M=0;M<g;M++){let j=d.azMid*b-(y.pos[M*3]-d.len/2+d.len/2)/Ce+0,E=y.pos[M*3],L=Ce+y.pos[M*3+2],K=d.azMid*b-E/Ce;h[M*3]=L*Math.sin(K),h[M*3+1]=d.y0+y.pos[M*3+1],h[M*3+2]=-L*Math.cos(K)}S=-100}else{if(S=re(d.x,d.z),d.mode==="up")u.set(d.lean?d.lean[0]:0,d.yaw,d.lean?d.lean[1]:0,"YXZ"),_.setFromEuler(u),f.set(d.x,S+(d.y0??0)-x,d.z),(d.y0??0)<1&&l.push({x:d.x,z:d.z,yaw:d.yaw,hw:d.w*.46,hd:d.d*.46,s:Math.min(1,.35+d.h*.25)});else{let M=Q(d.id*31+5),j=Math.PI-d.heading*b;u.set(Math.PI/2-.04-M()*.06,j,(M()-.5)*.12,"YXZ"),_.setFromEuler(u),f.set(d.x,S+d.d*.36+(d.lift??0),d.z);let[E,L]=R(d.heading);l.push({x:d.x+E*d.h/2,z:d.z+L*d.h/2,yaw:j,hw:d.w*.47,hd:d.h*.47,s:.7})}i.compose(f,_,t);for(let M=0;M<g;M++)n.set(y.pos[M*3],y.pos[M*3+1],y.pos[M*3+2]).applyMatrix4(i),h[M*3]=n.x,h[M*3+1]=n.y,h[M*3+2]=n.z}let z=xr(h,y.idx),w=o.length/3,k=wr[d.k],C=Q(d.id*101+7),P=(C()-.5)*.07,q=.93+C()*.14;for(let M=0;M<g;M++){let j=(.6+.4*N(-.1,1.2,h[M*3+1]-S))*(1+.24*y.cav[M]);o.push(h[M*3],h[M*3+1],h[M*3+2]),a.push(z[M*3],z[M*3+1],z[M*3+2]),s.push(k[0]*(1+P)*q*j,k[1]*q*j,k[2]*(1-P*1.4)*q*j)}for(let M=0;M<y.idx.length;M++)p.push(y.idx[M]+w)}let m=new c.BufferGeometry;m.setAttribute("position",new c.Float32BufferAttribute(o,3)),m.setAttribute("normal",new c.Float32BufferAttribute(a,3)),m.setAttribute("color",new c.Float32BufferAttribute(s,3)),m.setIndex(new c.BufferAttribute(new Uint32Array(p),1));let v=new c.Mesh(m,St);return v.castShadow=v.receiveShadow=!0,$e[r]=v,bt[r]=l,Y.add(v),v}let Nr="today",Ve=!0;function zr(r){Nr=r,$e[r]||Mr(r);for(let e in $e)$e[e].visible=e===r;G&&r==="today"?(ke.set(G.splat),xe.needsUpdate=!0):vr(bt[r]),Ve=!0}let kr=`
attribute vec4 aOff; attribute vec4 aVar;
uniform vec4 uGW; uniform vec4 uGP; uniform vec4 uGNear;
uniform sampler2D uNoise; uniform sampler2D uSplat; uniform sampler2D uHeightTex;
uniform float uSplatSize; uniform float uHeightSize; uniform float uTime; uniform float uWind; uniform float uSunLow;
uniform vec2 uWindDir; uniform vec3 uSunTilt; uniform vec3 uSunDir;
varying vec3 vGCol;
${xt}`,Ar=`
  vec2 root = uGW.xy + (fract(aOff.xy - uGW.xy/uGW.z) - 0.5)*uGW.z;
  float gsc = 1.0 - smoothstep(0.36, 0.49, distance(root, uGW.xy)/uGW.z);
  gsc *= smoothstep(0.0, 0.07, uGW.w - aOff.w);
  if (uGP.w > 0.5) gsc *= mix(1.0, smoothstep(0.27, 0.45, distance(root, uGNear.xy)/uGNear.z), uGNear.w);
  vec2 huv = root/uHeightSize + 0.5;
  gsc *= step(abs(huv.x - 0.5), 0.49)*step(abs(huv.y - 0.5), 0.49);
  float gh0 = texture2D(uHeightTex, huv).r;
  vec4 gsp = texture2D(uSplat, root/uSplatSize + 0.5);
  vec4 gL = texture2D(uNoise, root*0.013);
  vec4 gM = texture2D(uNoise, root*0.11 + 0.37);
  gsc *= (1.0 - smoothstep(0.3, 0.55, gsp.r*1.15 + (gM.a - 0.5)*0.25)) * (1.0 - smoothstep(0.25, 0.45, gsp.b)) * smoothstep(0.3, 0.55, gsp.a);
  float bh = uGP.x*(0.55 + 0.9*aVar.x)*(1.0 - 0.5*gsp.g)*gsc;
  float bw = uGP.y*(0.7 + 0.6*aVar.y)*(0.4 + 0.6*gsc);
  float yaw = aOff.z*6.2832;
  vec2 bdir = vec2(cos(yaw), sin(yaw));
  if (uGP.w > 0.5) { vec2 tc = normalize(cameraPosition.xz - root + vec2(1e-4)); bdir = normalize(vec2(-tc.y, tc.x) + bdir*0.35); }
  float bt = position.y;
  float gust = 0.5 + 0.5*sin(dot(root, uWindDir)*0.045 - uTime*0.6 + sin(dot(root, uWindDir.yx)*0.07 + uTime*0.13)*1.7);
  float rip = sin(dot(root, uWindDir)*0.9 - uTime*2.6 + aVar.w*1.3);
  float sway = uWind*(0.22 + 1.0*gust)*(0.8 + 0.2*rip) + uWind*0.1*sin(uTime*5.3 + aVar.w*6.2832);
  vec2 bend = (vec2(-bdir.y, bdir.x)*(aVar.z - 0.5)*0.55 + uWindDir*sway*1.15)*bt*bt;
  bend *= min(1.0, 0.92/max(length(bend), 1e-4));
  float bl = dot(bend, bend);
  vec3 gwp = vec3(root.x, gh0 - 0.025, root.y);
  gwp.xz += bdir*(position.x*bw + position.z*bt*bt*bh) + bend*bh;
  gwp.y += bt*bh*sqrt(1.0 - bl);
  transformed = gwp;
  vec3 gbase = grassCol(clamp(dryness(gL, gM, gsp.g) + (aVar.z - 0.5)*0.3, 0.0, 1.0), gL.b);
  float back = max(dot(normalize(gwp.xz - cameraPosition.xz), normalize(uSunDir.xz + vec2(1e-5))), 0.0);
  vGCol = gbase*mix(uGP.w > 0.5 ? 0.8 : 0.7, uGP.w > 0.5 ? 1.22 : 1.3, bt)*mix(1.0, gsp.a, 0.85)*(1.0 + 0.28*uWind*gust*bt)*(1.0 + 0.45*back*back*bt*uSunLow);
  vGCol += vec3(0.025, 0.02, 0.0)*back*back*bt*bt*uSunLow;`;function Cr(r){let e=[],o=[],a=(s,p,l,i)=>{let _=e.length/3,u=[1,.82,.5];for(let n=0;n<3;n++)e.push(s-p*u[n],l*n/3,i,s+p*u[n],l*n/3,i);e.push(s,l,i),o.push(_,_+1,_+2,_+1,_+3,_+2,_+2,_+3,_+4,_+3,_+5,_+4,_+4,_+5,_+6)};return r?(a(-.24,.26,1,-.5),a(.26,.22,.7,.6)):a(0,.5,1,0),{p:new Float32Array(e),ix:o}}function wt(r,e,o,a,s,p){let l=Cr(e),i=new c.InstancedBufferGeometry,_=Q(p);i.setAttribute("position",new c.BufferAttribute(l.p,3)),i.setIndex(l.ix);let u=new Float32Array(r*4),n=new Float32Array(r*4);for(let v=0;v<r;v++)u[v*4]=_(),u[v*4+1]=_(),u[v*4+2]=_(),u[v*4+3]=v/r,n[v*4]=_(),n[v*4+1]=_(),n[v*4+2]=_(),n[v*4+3]=_();i.setAttribute("aOff",new c.InstancedBufferAttribute(u,4)),i.setAttribute("aVar",new c.InstancedBufferAttribute(n,4)),i.instanceCount=r;let t={uGW:{value:new c.Vector4(0,0,s?110:34,1)},uGP:{value:new c.Vector4(o,a,0,s?1:0)},uGNear:{value:new c.Vector4(0,0,34,1)}},f=ye(new c.MeshLambertMaterial({side:c.DoubleSide}),{uniforms:t,vpars:kr,vmain:Ar,vnormal:"objectNormal = normalize(vec3(0.0, 1.0, 0.0) + uSunTilt);",fpars:"varying vec3 vGCol;",fmap:"diffuseColor.rgb = vGCol;",fnormal:"normal = normalize(vNormal);"}),m=new c.Mesh(i,f);return m.frustumCulled=!1,m.receiveShadow=!0,Y.add(m),{mesh:m,geo:i,u:t,N:r}}let Mt=15e4,Nt=13e4,Qe=wt(Mt,!1,.17,.024,!1,71),Oe=wt(Nt,!0,.2,.2,!0,913),zt=.85,Br=0,Se=new c.Vector3;function Pr(){let r=We.position,e=Math.max(0,r.y-re(r.x,r.z));We.getWorldDirection(Se);let o=Math.hypot(Se.x,Se.z),a=o>1e-5?Se.x/o:0,s=o>1e-5?Se.z/o:0,p=Se.y<-.01?e*o/-Se.y:1e9,l=Math.min(p,.33*34),i=zt*(1-N(7,22,e));Qe.u.uGW.value.set(r.x+a*l,r.z+s*l,34,i);let _=Math.min(p,.36*110+e*1.5),u=Math.min(1,zt*1.15)*(1-N(60,170,e));Oe.u.uGW.value.set(r.x+a*_,r.z+s*_,110,u),Oe.u.uGNear.value.set(r.x+a*l,r.z+s*l,34,N(0,.3,i));let n=Math.ceil(Mt*i),t=Math.ceil(Nt*u);Qe.geo.instanceCount=n,Qe.mesh.visible=n>0,Oe.geo.instanceCount=t,Oe.mesh.visible=t>0,Br=n+t*2}let Je=r=>ye(new c.MeshStandardMaterial({color:r,roughness:.9,metalness:0}));{let r=te-1.8,e=Math.round(D*r/2.9),o=[];for(let v=0;v<e;v++){let[d,x]=R(v/e*360),y=X[0]+d*r,g=X[1]+x*r;o.push([y,re(y,g),g])}let a=new c.CylinderGeometry(.022,.03,.6,6);a.translate(0,.3,0);let s=new c.InstancedMesh(a,Je(3813672),e),p=new c.Matrix4;o.forEach((v,d)=>s.setMatrixAt(d,p.makeTranslation(v[0],v[1]-.04,v[2]))),s.castShadow=!0,Y.add(s);let l=[],i=[],_=6,u=5,n=.014;for(let v=0;v<e;v++){let d=o[v],x=o[(v+1)%e];for(let y=0;y<_;y++){let g=y/_,h=A(d[0],x[0],g),S=A(d[2],x[2],g),z=A(d[1],x[1],g)+.5-.07*4*g*(1-g),w=x[0]-d[0],k=x[2]-d[2],C=Math.hypot(w,k),P=-k/C,q=w/C;for(let M=0;M<u;M++){let j=M/u*D;l.push(h+P*Math.cos(j)*n,z+Math.sin(j)*n,S+q*Math.cos(j)*n)}}}let t=e*_;for(let v=0;v<t;v++)for(let d=0;d<u;d++){let x=v*u+d,y=v*u+(d+1)%u,g=(v+1)%t*u+d,h=(v+1)%t*u+(d+1)%u;i.push(x,y,g,y,h,g)}let f=new c.BufferGeometry;f.setAttribute("position",new c.Float32BufferAttribute(l,3)),f.setIndex(i),f.computeVertexNormals();let m=Je(12167302);m.side=c.DoubleSide,Y.add(new c.Mesh(f,m))}{let r=[[[-215,165],[240,165]],[[-215,165],[-215,-190]],[[-215,-190],[110,-190]]],e=[],o=[],a=[],s=(t,f,m,v)=>{let d=f[0]-t[0],x=f[1]-t[1],y=f[2]-t[2],g=Math.hypot(d,y),h=-y/g*v,S=d/g*v,z=o.length/3;for(let w of[t,f])o.push(w[0]-h,w[1]-m,w[2]-S,w[0]+h,w[1]-m,w[2]+S,w[0]+h,w[1]+m,w[2]+S,w[0]-h,w[1]+m,w[2]-S);for(let w=0;w<4;w++){let k=(w+1)%4;a.push(z+w,z+k,z+4+w,z+k,z+4+k,z+4+w)}};for(let[t,f]of r){let m=Math.hypot(f[0]-t[0],f[1]-t[1]),v=Math.round(m/3.1),d=null;for(let x=0;x<=v;x++){let y=A(t[0],f[0],x/v),g=A(t[1],f[1],x/v);if(nt(y,g)<6){d=null;continue}let h=[y,re(y,g),g];if(e.push(h),d)for(let S of[.45,.85])s([d[0],d[1]+S,d[2]],[h[0],h[1]+S,h[2]],.045,.018);d=h}}let p=new c.BoxGeometry(.1,1.2,.1);p.translate(0,.5,0);let l=Je(6970443),i=new c.InstancedMesh(p,l,e.length),_=new c.Matrix4;e.forEach((t,f)=>i.setMatrixAt(f,_.makeTranslation(t[0],t[1],t[2]))),Y.add(i);let u=new c.BufferGeometry;u.setAttribute("position",new c.Float32BufferAttribute(o,3)),u.setIndex(a),u.computeVertexNormals();let n=Je(6970443);n.side=c.DoubleSide,Y.add(new c.Mesh(u,n))}let st=[];{let r=(l,i,_,u,n)=>{let[t,f]=U(l,i);st.push({x:t,z:f,R:_,h:u,bell:n})};r(96,210,15,2.6,!0),r(263,300,17,2.8,!1),r(239,345,13,2,!1),r(8,330,14,2.2,!1);for(let[l,i,_,u,n]of[[298,600,18,3.4,0],[306,585,20,4,1],[314,575,17,3.2,0],[322,580,19,3.8,1],[331,600,16,3,0],[340,625,18,3.4,0]])r(l,i,_,u,!!n);for(let[l,i,_,u,n]of[[70,800,21,4.4,0],[78,772,22,4.6,1],[86,760,20,4.2,0],[94,762,22,4.6,0],[102,778,21,4.3,1],[111,812,20,4,0]])r(l,i,_,u,!!n);for(let[l,i,_,u,n]of[[160,735,18,3.4,0],[168,712,20,3.8,1],[176,700,22,4.4,0],[185,702,19,3.6,1],[194,720,20,3.8,0],[203,752,17,3.2,0]])r(l,i,_,u,!!n);let e=[],o=[],a=14,s=30;for(let l of st){let i=e.length/3;for(let _=0;_<=a;_++){let u=_/a*1.12;for(let n=0;n<s;n++){let t=n/s*D,f=l.x+Math.cos(t)*u*l.R,m=l.z+Math.sin(t)*u*l.R,v=l.bell?l.h*(u<.62?Math.pow(Math.cos(u/.62*Math.PI/2),1.4):0)-.14*l.h*F(u-.9,.07):l.h*Math.pow(Math.max(0,Math.cos(Math.min(u,1)*Math.PI/2)),1.5);v+=re(f,m)+.05-(_===a?1.2:0),e.push(f,v,m)}}for(let _=0;_<a;_++)for(let u=0;u<s;u++){let n=i+_*s+u,t=i+_*s+(u+1)%s,f=n+s,m=t+s;o.push(n,f,t,t,f,m)}}let p=new c.BufferGeometry;p.setAttribute("position",new c.Float32BufferAttribute(e,3)),p.setIndex(o),p.computeVertexNormals(),Y.add(new c.Mesh(p,lt))}{let r=new c.IcosahedronGeometry(1,2),e=r.attributes.position,o=new Float32Array(e.count*3);for(let n=0;n<e.count;n++){let t=e.getX(n),f=e.getY(n),m=e.getZ(n),v=1+.28*Z(t*1.7+4,f*1.7,m*1.7)+.1*Z(t*4,f*4,m*4);e.setXYZ(n,t*v,f*v*.82+1.15,m*v);let d=.62+.38*N(-.8,.9,f);o[n*3]=d,o[n*3+1]=d,o[n*3+2]=d}r.setAttribute("color",new c.BufferAttribute(o,3)),r.computeVertexNormals();let a=[],s=Q(4242),p=(n,t,f,m,v)=>{let[d,x]=U(n,t);for(let y=0;y<f;y++){let g=s()*D,h=Math.sqrt(s())*m;a.push([d+Math.cos(g)*h,x+Math.sin(g)*h*.6,v*(.75+s()*.5)])}};for(let n of st)n.x>600&&p(Math.atan2(n.x,-n.z)/b,Math.hypot(n.x,n.z),5,16,11);p(290,840,46,120,10),p(278,900,30,90,10),p(182,880,26,110,8),p(140,930,22,80,9),p(20,1050,34,160,10),p(350,1e3,22,120,9),p(28,1150,16,60,10),p(232,980,18,80,9);let l=new c.InstancedMesh(r,ye(new c.MeshLambertMaterial({vertexColors:!0})),a.length),i=new c.Matrix4,_=new c.Quaternion,u=new c.Color;a.forEach((n,t)=>{_.setFromAxisAngle(new c.Vector3(0,1,0),s()*D),i.compose(new c.Vector3(n[0],re(n[0],n[1])-.5,n[1]),_,new c.Vector3(n[2]*(.8+s()*.4),n[2]*(.9+s()*.5),n[2]*(.8+s()*.4))),l.setMatrixAt(t,i),l.setColorAt(t,u.setRGB(.035+s()*.02,.07+s()*.035,.022+s()*.012))}),Y.add(l)}function oe(r,e,o,a,s,p,l={}){let i=r.p.length/3,_=e.length,u=(g,h)=>[g[0]-h[0],g[1]-h[1],g[2]-h[2]],n=g=>{let h=Math.hypot(g[0],g[1],g[2])||1;return[g[0]/h,g[1]/h,g[2]/h]},t=(g,h)=>[g[1]*h[2]-g[2]*h[1],g[2]*h[0]-g[0]*h[2],g[0]*h[1]-g[1]*h[0]],f,m;for(let g=0;g<_;g++){let h=n(u(e[Math.min(g+1,_-1)],e[Math.max(g-1,0)]));g===0&&(f=h),m=h;let S=Math.abs(h[0])>.85?[0,0,1]:[1,0,0],z=S[0]*h[0]+S[1]*h[1]+S[2]*h[2],w=n([S[0]-h[0]*z,S[1]-h[1]*z,S[2]-h[2]*z]),k=t(h,w),C=o[Math.min(g,o.length-1)],P=C.length?C[0]:C,q=C.length?C[1]:C;for(let M=0;M<a;M++){let j=M/a*D+(l.phase||0),E=Math.cos(j)*P,L=Math.sin(j)*q,K=e[g][1]+w[1]*E+k[1]*L,ae=e[g][2]+w[2]*E+k[2]*L;l.tilt&&(K+=l.tilt*(ae-e[g][2])),r.p.push(e[g][0]+w[0]*E+k[0]*L,K,ae),r.part.push(s),r.limb.push(p)}}for(let g=0;g<_-1;g++)for(let h=0;h<a;h++){let S=i+g*a+h,z=i+g*a+(h+1)%a,w=S+a,k=z+a;r.i.push(S,z,w,z,k,w)}let v=(g,h,S,z,w)=>{let k=r.p.length/3;r.p.push(g[0]+h[0]*S,g[1]+h[1]*S,g[2]+h[2]*S),r.part.push(s),r.limb.push(p);for(let C=0;C<a;C++){let P=z+C,q=z+(C+1)%a;w?r.i.push(k,q,P):r.i.push(k,P,q)}},d=o[0].length?o[0][0]:o[0],x=o[Math.min(_-1,o.length-1)],y=x.length?x[0]:x;v(e[0],f,-(l.cap0??d*.5),i,!0),v(e[_-1],m,l.cap1??y*.5,i+(_-1)*a,!1)}function Re(r,e,o,a,s,p,l,i=1,_=0){let u=[],n=[];for(let t=i;t<s;t++){let f=Math.PI*t/s;u.push([e[0],e[1]-o[1]*Math.cos(f),e[2]]),n.push([o[0]*Math.sin(f),o[2]*Math.sin(f)])}oe(r,u,n,a,p,l,{cap0:i===1?o[1]*(1-Math.cos(Math.PI/s)):0,cap1:o[1]*(1-Math.cos(Math.PI/s)),tilt:_})}function Tr(r){let e={p:[],i:[],part:[],limb:[]},o=0,a=1,s=2,p=3,l=4,i=5;for(let t of[-1,1]){let f=t<0?1:2;oe(e,[[t*.085,.9,0],[t*.09,.5,.012],[t*.095,.1,0]],[[.088,.094],[.062,.068],[.046,.052]],8,s,f,{cap0:.03,cap1:.02}),oe(e,[[t*.095,.045,-.075],[t*.097,.052,.04],[t*.1,.04,.175]],[[.047,.045],[.052,.055],[.04,.03]],6,p,f,{cap0:.02,cap1:.03})}oe(e,[[0,.8,0],[0,.9,0],[0,1,0]],[[.15,.105],[.172,.116],[.156,.1]],10,s,0,{cap0:.04,cap1:0}),oe(e,[[0,.98,0],[0,1.1,.005],[0,1.26,.012],[0,1.39,.004],[0,1.455,0],[0,1.5,0],[0,1.528,0]],[[.158,.104],[.155,.1],[.178,.118],[.19,.112],[.172,.098],[.1,.07],[.055,.052]],12,a,0,{cap0:0,cap1:.01}),oe(e,[[0,1.5,0],[0,1.6,.008]],[[.05,.05],[.047,.05]],8,o,0),Re(e,[0,1.675,.012],[.083,.108,.098],8,6,o,0),r.hat?oe(e,[[0,1.725,.005],[0,1.74,.005],[0,1.745,.005],[0,1.81,0]],[[.17,.18],[.168,.178],[.096,.108],[.086,.098]],10,l,0,{cap0:0,cap1:.012}):Re(e,[0,1.69,-.012],[.091,.106,.108],8,7,l,0,3,.45);let _=(t,f,m,v,d,x)=>{Re(e,[m[0]*.95,m[1]-.012,m[2]],[.053,.05,.055],7,4,a,f),oe(e,[m,v],[.05,.043],7,a,f,{cap0:.004,cap1:0}),Re(e,v,[.044,.044,.044],6,4,r.sleeve==="short"?o:a,f),oe(e,[v,d],[.043,.035],6,r.sleeve==="short"?o:a,f,{cap0:.02,cap1:0}),oe(e,[d,x],[[.03,.034],[.026,.03]],6,o,f,{cap0:0})};for(let t of[-1,1])r.pose==="photo"?_(t,0,[t*.2,1.44,0],[t*.2,1.24,.17],[t*.07,1.47,.3],[t*.04,1.52,.33]):r.pose==="point"&&t>0?_(t,0,[.2,1.44,0],[.3,1.43,.24],[.36,1.47,.5],[.375,1.48,.59]):_(t,t<0?3:4,[t*.2,1.44,0],[t*.24,1.17,-.012],[t*.25,.93,.03],[t*.25,.84,.045]);r.pose==="photo"&&oe(e,[[0,1.53,.34],[0,1.53,.352]],[[.055,.105]],4,p,0,{phase:Math.PI/4,cap0:.001,cap1:.001}),r.pack&&oe(e,[[0,1.02,-.165],[0,1.2,-.19],[0,1.42,-.165]],[[.17,.09],[.185,.105],[.155,.075]],4,i,0,{phase:Math.PI/4,cap0:.02,cap1:.03});let u=new c.BufferGeometry;u.setAttribute("position",new c.Float32BufferAttribute(e.p,3)),u.setIndex(e.i),u.computeVertexNormals();let n=new Float32Array(e.p.length);for(let t=0;t<n.length;t+=3){let f=.72+.28*N(0,1.3,e.p[t+1]);n[t]=n[t+1]=n[t+2]=f}return u.setAttribute("color",new c.BufferAttribute(n,3)),u.setAttribute("aPart",new c.Float32BufferAttribute(e.part,1)),u.setAttribute("aLimb",new c.Float32BufferAttribute(e.limb,1)),u}let kt=`
varying vec3 vLoc; attribute float aPart; attribute float aLimb; attribute vec3 iTop; attribute vec3 iBot; attribute vec3 iSkin; attribute vec3 iHair; attribute vec4 iAnim; uniform float uTime;`,At=`
  { vLoc = position; float ph = iAnim.x + uTime*iAnim.z, ang = iAnim.y*sin(ph);
    float sg = aLimb < 0.5 ? 0.0 : (aLimb < 1.5 ? 1.0 : (aLimb < 2.5 ? -1.0 : (aLimb < 3.5 ? -0.75 : 0.75)));
    float piv = aLimb < 2.5 ? 0.9 : 1.43, a = ang*sg, cs = cos(a), sn = sin(a);
    vec3 q = transformed; q.y -= piv;
    transformed = vec3(q.x, piv + q.y*cs - q.z*sn, q.y*sn + q.z*cs);
    transformed.y += iAnim.y*0.035*abs(cos(ph));
    transformed.x += iAnim.w*0.012*sin(uTime*0.7 + iAnim.x)*transformed.y; }`,Lr=ye(new c.MeshStandardMaterial({vertexColors:!0,roughness:.86,metalness:0}),{vpars:kt,vmain:At,specK:"0.5",fpars:"uniform sampler2D uNoise; uniform sampler2D uNoiseN; varying vec3 vLoc;",fmap:"diffuseColor.rgb *= 0.80 + 0.30*texture2D(uNoise, vLoc.xy*2.1 + vLoc.z*1.3).g + 0.16*(texture2D(uNoise, vec2((vLoc.x + vLoc.z)*0.9, vLoc.y*0.4)).a - 0.5);",fnormal:"normal = normalize(normal + (texture2D(uNoiseN, vLoc.xy*1.6 + vLoc.z*0.9).xyz - 0.5)*vec3(0.55, 0.55, 0.0));",vcolor:"vColor *= aPart < 0.5 ? iSkin : (aPart < 1.5 ? iTop : (aPart < 2.5 ? iBot : (aPart < 3.5 ? vec3(0.03, 0.028, 0.026) : (aPart < 4.5 ? iHair : iTop*0.3 + 0.02))));"}),Dr=ye(new c.MeshDepthMaterial({depthPacking:c.RGBADepthPacking}),{depth:!0,vpars:kt,vmain:At}),He=new c.Group;He.visible=!1,Y.add(He);let Ct=[];function nn(){let r=Q(90210),e=x=>new c.Color(x),o=x=>x[Math.floor(r()*x.length)],a=[1912655,10691106,2058858,11768901,7304314,1382170,5069354,14605008,11105919,12083498,3102092,5523566,9418710,3111485].map(e),s=[2438223,1712691,3951206,1381914,5985864,8023640,4474701,2830136].map(e),p=[15780008,14724230,13209190,10841930,8146994,5584415,15979451].map(e),l=[1380621,2891026,4861976,8084014,12097370,9276813,14275784,6958358].map(e),i=[13616032,1776930,8006174,2968170,15130834].map(e),_=[{sleeve:"long",pose:"stand"},{sleeve:"short",pose:"stand",pack:!0},{sleeve:"long",pose:"photo"},{sleeve:"short",pose:"photo",hat:!0},{sleeve:"long",pose:"point",hat:!0},{sleeve:"long",pose:"stand",pack:!0,hat:!0}],u=[40,36,22,14,12,20],n=[9,9,0,0,0,8],t=[],f=[],m=(x,y)=>f.some(g=>Math.hypot(g[0]-x,g[1]-y)<.62),v=0;for(;t.length<200&&v++<6e3;){let x=r()*360,[y,g]=R(x),h=X[0]+y*te,S=X[1]+g*te,z=Math.hypot(h,S),w=Math.atan2(h,-S)/b,k=Math.exp(-(z-26)/13)+.9*F(ee(w,B),9)+.06;if(r()>k)continue;let C=1+Math.floor(r()*r()*6);for(let P=0;P<C;P++){let q=x+(r()-.5)*C*.9,M=-.95+r()*1.5,[j,E]=R(q),L=X[0]+j*(te+M),K=X[1]+E*(te+M);if(m(L,K))continue;f.push([L,K]);let ae=r()<.8?Math.atan2(-L,K)/b+(r()-.5)*60:r()*360;t.push([L,K,ae])}}let d=0;_.forEach((x,y)=>{let g=u[y],h=Tr(x),S=L=>new Float32Array(g*L),z=S(3),w=S(3),k=S(3),C=S(3),P=S(4),q=new c.InstancedMesh(h,Lr,g);q.customDepthMaterial=Dr,q.castShadow=!0,q.receiveShadow=!0,q.frustumCulled=!1;let M=new c.Matrix4,j=new c.Quaternion,E=new c.Vector3(0,1,0);for(let L=0;L<g;L++){let K=r()<.1,ae=K?.62+r()*.14:.9+r()*.18,Te=(K?.66:.86+r()*.3)*(.5+.5*ae),Le=new c.Vector3(Te,ae,Te);if(o(a).toArray(z,L*3),o(s).toArray(w,L*3),o(p).toArray(k,L*3),(x.hat?o(i):o(l)).toArray(C,L*3),L<n[y]){let le={mesh:q,i:L,a:r()*360,dir:r()<.5?1:-1,lat:-.7+r()*1.5,speed:.95+r()*.5,scl:Le};Ct.push(le),P.set([r()*D,.5,le.speed*4.6/ae,0],L*4)}else{let le=t[d++%t.length];j.setFromAxisAngle(E,Math.PI-le[2]*b),M.compose(new c.Vector3(le[0],re(le[0],le[1])-.01,le[1]),j,Le),q.setMatrixAt(L,M),P.set([r()*D,0,0,.6+r()],L*4)}}h.setAttribute("iTop",new c.InstancedBufferAttribute(z,3)),h.setAttribute("iBot",new c.InstancedBufferAttribute(w,3)),h.setAttribute("iSkin",new c.InstancedBufferAttribute(k,3)),h.setAttribute("iHair",new c.InstancedBufferAttribute(C,3)),h.setAttribute("iAnim",new c.InstancedBufferAttribute(P,4)),He.add(q)}),Tt(0)}let Bt=new c.Matrix4,Pt=new c.Quaternion,Wr=new c.Vector3,Gr=new c.Vector3(0,1,0);function Tt(r){for(let e of Ct){e.a=(e.a+e.dir*e.speed*r/te/b+360)%360;let[o,a]=R(e.a),s=X[0]+o*(te+e.lat),p=X[1]+a*(te+e.lat);Pt.setFromAxisAngle(Gr,Math.PI-(e.a+90*e.dir)*b),Bt.compose(Wr.set(s,re(s,p)-.01,p),Pt,e.scl),e.mesh.setMatrixAt(e.i,Bt),e.mesh.instanceMatrix.needsUpdate=!0}}let Ue=new c.Group;Ue.visible=!1,Y.add(Ue);let Lt=new c.MeshBasicMaterial({vertexColors:!0,transparent:!0,depthWrite:!1,side:c.DoubleSide,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4});function qe(r,e,o,a,s,p,l,i){let _=Math.hypot(a-e,s-o),u=Math.max(1,Math.ceil(_/1.5)),n=-(s-o)/_*p/2,t=(a-e)/_*p/2,f=r.p.length/3;for(let m=0;m<=u;m++){let v=m/u,d=A(e,a,v),x=A(o,s,v),y=re(d,x)+.09;if(r.p.push(d-n,y,x-t,d+n,y,x+t),r.c.push(l.r,l.g,l.b,i,l.r,l.g,l.b,i),m<u){let g=f+m*2;r.i.push(g,g+1,g+2,g+1,g+3,g+2)}}}function pe(r,e,o,a,s=3.2){let p=document.createElement("canvas"),l=p.getContext("2d"),i='600 44px system-ui, "Segoe UI", sans-serif';l.font=i;let _=Math.ceil(l.measureText(r).width)+36;p.width=_,p.height=72,l.font=i,l.textBaseline="middle",l.textAlign="center",l.lineWidth=9,l.lineJoin="round",l.strokeStyle="rgba(12,10,8,.78)",l.strokeText(r,_/2,38),l.fillStyle=a,l.fillText(r,_/2,38);let u=new c.CanvasTexture(p);u.colorSpace=c.SRGBColorSpace,u.anisotropy=ot;let n=new c.Sprite(new c.SpriteMaterial({map:u,transparent:!0,depthWrite:!1,toneMapped:!1})),[t,f]=U(e,o);n.position.set(t,re(t,f)+s*.75,f),n.scale.set(s*_/72,s,1),Ue.add(n)}let Be=80,je=new c.Mesh(new c.BufferGeometry,Lt);{let r={p:[],c:[],i:[]},e=new c.Color(16052194),o=new c.Color(16758085),a=new c.Color(9422079);for(let n of[0,90,180,270]){let[t,f]=U(n,76);qe(r,0,0,t,f,.14,e,.55)}{let[n,t]=U(B,150),[f,m]=U(B+180,78);qe(r,f,m,n,t,.22,o,.9)}{let[n,t]=U(360-B-.7,78),[f,m]=U(180-B-.7,78);qe(r,n,t,f,m,.16,a,.6)}for(let n=0;n<360;n+=2){let[t,f]=U(n,66),[m,v]=U(n+2,66);qe(r,t,f,m,v,.1,e,.4)}for(let n=0;n<360;n+=10){let t=n%30===0?3:1.4,[f,m]=U(n,66-t),[v,d]=U(n,66+t);qe(r,f,m,v,d,.12,e,.6)}let s=new c.BufferGeometry;s.setAttribute("position",new c.Float32BufferAttribute(r.p,3)),s.setAttribute("color",new c.Float32BufferAttribute(r.c,4)),s.setIndex(r.i);let p=new c.Mesh(s,Lt);p.renderOrder=5,Ue.add(p),pe("N",0,80,"#ff8d6b",4.4),pe("E",90,80,"#f4efe2",4.4),pe("S",180,80,"#f4efe2",4.4),pe("W",270,80,"#f4efe2",4.4),pe("Midsummer sunrise \xB7 49.9\xB0",B,154,"#ffc266"),pe("Midwinter sunset \xB7 229.9\xB0",B+180,84,"#ffc266"),pe("Midsummer sunset \xB7 309\xB0",360-B-.7,84,"#a9d2ff",2.8),pe("Midwinter sunrise \xB7 129\xB0",180-B-.7,84,"#a9d2ff",2.8);let l=je.geometry,i=(Be+1)*2,_=new Float32Array(i*4),u=[];for(let n=0;n<=Be;n++){let t=n/Be,f=t>.42;for(let m=0;m<2;m++)_.set(f?[1,.93,.5,.95]:[.16,.2,.3,.6],(n*2+m)*4);if(n<Be){let m=n*2;u.push(m,m+1,m+2,m+1,m+3,m+2)}}l.setAttribute("position",new c.BufferAttribute(new Float32Array(i*3),3)),l.setAttribute("color",new c.BufferAttribute(_,4)),l.setIndex(u),je.frustumCulled=!1,je.renderOrder=6,Ue.add(je)}function Fr(){let r=je.geometry.attributes.position,[e,o]=R(O.az),a=-o*.08,s=e*.08;for(let p=0;p<=Be;p++){let l=A(-60,84,p/Be),i=e*l,_=o*l,u=re(i,_)+.13;r.setXYZ(p*2,i-a,u,_-s),r.setXYZ(p*2+1,i+a,u,_+s)}r.needsUpdate=!0}let fe=[];for(let r=-180;r<=180.001;r+=.25){let e=r*b,o=Ye*b,a=Ke*b,s=Math.asin(Math.sin(o)*Math.sin(a)+Math.cos(o)*Math.cos(a)*Math.cos(e)),p=Math.atan2(-Math.cos(a)*Math.sin(e),Math.sin(a)*Math.cos(o)-Math.cos(a)*Math.sin(o)*Math.cos(e))/b;p=r>=179.99?360:(p+360)%360,fe.push({H:r,az:p,el:s/b})}let Ir=9.5,ft=-4,Vr=90-Ye+Ke;function Or(r){let e=0,o=fe.length-1;for(;o-e>1;){let l=e+o>>1;fe[l].az<=r?e=l:o=l}let a=fe[e],s=fe[o],p=T((r-a.az)/Math.max(1e-6,s.az-a.az),0,1);return{el:A(a.el,s.el,p),H:A(a.H,s.H,p)}}function ct(r,e){let o=(fe.length-1)/2,a=e?o:0,s=e?fe.length-1:o;for(;s-a>1;){let _=a+s>>1;fe[_].el<=r!==e?a=_:s=_}let p=fe[a],l=fe[s],i=T((r-p.el)/(l.el-p.el||1e-6),0,1);return{az:A(p.az,l.az,i),H:A(p.H,l.H,i)}}let Ur=ct(ft,!1).az,qr=ct(ft,!0).az,O={az:0,el:0,lock:!0},Dt=new c.Vector3,Pe=(r,e)=>{if(e<=r[0][0])return r[0].slice(1);for(let o=1;o<r.length;o++)if(e<=r[o][0]){let a=r[o-1],s=r[o],p=(e-a[0])/(s[0]-a[0]);return a.slice(1).map((l,i)=>A(l,s[i+1],p))}return r[r.length-1].slice(1)},jr=[[-8,.01,.016,.04],[-2,.03,.055,.14],[0,.05,.095,.24],[4,.07,.145,.36],[12,.085,.19,.47],[30,.08,.21,.55],[60,.075,.2,.56]],Zr=[[-8,.025,.03,.06],[-2,.16,.15,.21],[0,.3,.27,.34],[4,.4,.41,.5],[12,.47,.56,.72],[30,.44,.58,.8],[60,.43,.58,.82]],Xr=[[-8,.1,.05,.04],[-2,.62,.25,.1],[0,1.05,.5,.19],[4,1.05,.66,.34],[12,.86,.74,.6],[30,.62,.72,.86],[60,.55,.68,.88]],Yr=[[-2,1,.3,.08,0],[0,1,.42,.15,1.8],[2,1,.56,.27,2.7],[5,1,.68,.41,2.8],[12,1,.83,.64,2.9],[30,1,.94,.85,2.7],[60,1,.97,.93,2.6]],Kr=[[-8,.1],[-2,.28],[0,.42],[4,.54],[12,.56],[30,.58],[60,.58]],$r=[[-8,.08,.06,.08],[-2,.9,.36,.22],[0,1.25,.62,.36],[4,1.3,.86,.62],[12,1.15,1,.9],[30,1.05,1.05,1.05]],on=r=>document.getElementById(r),an=r=>["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"][Math.round(r/22.5)%16];function Wt(){let r=O.az*b,e=O.el*b,o=Math.cos(e);Dt.set(o*Math.sin(r),Math.sin(e),-o*Math.cos(r)),se.uSunDir.value.copy(Dt);let a=Pe(jr,O.el),s=Pe(Zr,O.el),p=Pe(Xr,O.el),l=Pe(Yr,O.el),i=Pe(Kr,O.el)[0],_=Pe($r,O.el);Ae.uZen.value.setRGB(a[0],a[1],a[2]),se.uHorA.value.setRGB(s[0],s[1],s[2]),se.uHorB.value.setRGB(p[0],p[1],p[2]),Ae.uSunCol.value.setRGB(l[0],l[1],l[2]),Ae.uSunVis.value=N(-1.6,.2,O.el),Ae.uCloudLit.value.setRGB(_[0],_[1],_[2]),Ae.uCloudSh.value.setRGB(a[0]*.5+s[0]*.55,a[1]*.5+s[1]*.55,a[2]*.5+s[2]*.55),H.color.setRGB(l[0],l[1],l[2]),H.intensity=l[3]*Math.PI*.72;{let x=a[0]*.9+s[0]*.75,y=a[1]*.9+s[1]*.75,g=a[2]*.9+s[2]*.75,h=(x+y+g)/3;Ie.color.setRGB(A(x,h,.35),A(y,h,.35),A(g,h,.35))}Ie.groundColor.setRGB(.2*(s[0]+.3),.19*(s[1]+.3),.13*(s[2]+.3)),Ie.intensity=i*Math.PI*1.25;let u=.6*o*o*N(-1,1.5,O.el);se.uSunTilt.value.set(Math.sin(r)*u,0,-Math.cos(r)*u),se.uSunLow.value=(1-N(8,30,O.el))*N(-1,1,O.el);let n=130,t=H.shadow.camera,f=Math.max(e,Ir*b),m=Math.sin(f),v=Math.cos(f),d=new c.Vector3(Math.cos(f)*Math.sin(r),Math.sin(f),-Math.cos(f)*Math.cos(r));H.position.copy(d).multiplyScalar(400),H.target.position.set(0,0,0),H.target.updateMatrixWorld(),t.left=-n,t.right=n,t.bottom=-n*m-3*v,t.top=n*m+9*v,t.near=400-(n*v+9*m)-4,t.far=400+n*v+3*m+4,t.updateProjectionMatrix(),se.uShadowP.value.set(1/(t.right-t.left),1/(t.top-t.bottom),t.far-t.near),H.visible=l[3]>.01,Ve=!0,Fr()}function Qr(r){O.lock?(O.az=T(r,Ur,qr),O.el=Or(O.az).el):O.az=r,Wt()}function Gt(r){O.lock?(O.el=T(r,ft,Vr),O.az=ct(O.el,O.az>180).az):O.el=r,Wt()}return zr("today"),O.az=90,Gt(.8),{sky:Fe,groundMat:lt,stoneMat:St,grassNear:Qe,grassFar:Oe,U:se,scene:Y,camera:We,hemi:Ie,sunLight:H,setSunAz:Qr,setSunEl:Gt,draw(r){se.uTime.value+=Math.min(.1,r),Fe.position.copy(We.position),He.visible&&(Tt(r),Ve=!0),Pr(),Ve&&(I.shadowMap.needsUpdate=!0,Ve=!1),I.render(Y,We)},dispose(){let r=new Set,e=new Set,o=new Set;for(let a of Object.values(se))a.value?.isTexture&&o.add(a.value);Y.traverse(a=>{a.geometry&&!a.isSprite&&r.add(a.geometry);for(let s of Array.isArray(a.material)?a.material:[a.material,a.customDepthMaterial])s&&e.add(s)});for(let a of e)for(let s of Object.values(a))s?.isTexture&&o.add(s);for(let a of[o,e,r])for(let s of a)s.dispose();H.shadow.dispose(),Y.clear()}}}var rt={file:"solstice-surfaces-0463c4eff63d.bin.gz",bytes:6815744,maps:{noise:{offset:0,length:1048576,width:512,height:512,sha256:"b4e7bf965e50e4cd1d4e3852e6e88c4d79e3c59c5c18cc25273887e9b39830c7"},normal:{offset:1048576,length:1048576,width:512,height:512,sha256:"97d5d1ffdabaf268a7c2a8703bac90df5571a5e0aa19e113914298f1eef8f918"},height:{offset:2097152,length:524288,width:512,height:512,sha256:"d7c770993da862da1dc578a98df6fceae7e0d88970816df6ab71458d0f87ba91"},splat:{offset:2621440,length:4194304,width:1024,height:1024,sha256:"cb1d6d1875bcfcd6acd940beb8fa4abaeea7e722707369f630d752f0ae38c88f"}}};async function cr(c){let I=new URL(`scenes/${rt.file}`,document.baseURI),G=await fetch(I,{signal:c});if(!G.ok)throw Error(`Stonehenge material pack: HTTP ${G.status}`);let b=new Uint8Array(await G.arrayBuffer()),D=b;if(b[0]===31&&b[1]===139&&(D=typeof DecompressionStream=="function"?new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()):new Uint8Array(or(b))),c.throwIfAborted(),D.length!==rt.bytes)throw Error("Incomplete Stonehenge material pack");let T=N=>{let{offset:F,length:ee}=rt.maps[N];return D.subarray(F,F+ee)},A=T("height");return{noise:T("noise"),normal:T("normal"),splat:T("splat"),height:new Uint16Array(A.buffer,A.byteOffset,A.byteLength/2)}}var we={groundColor:{uniforms:[{name:"uSplatSize",type:"float"}],textures:[{name:"uNoise",type:"sampler2D"},{name:"uSplat",type:"sampler2D"}],inputs:[{name:"vWPos",type:"vec3"},{name:"vWNrm",type:"vec3"}],outputs:[],wgsl:`fn dr_groundAlbedo_frag(arg_uSplatSize: f32, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, in_vWPos: vec3f, in_vWNrm: vec3f) -> vec4f {
dr_groundAlbedo_frag_global = dr_groundAlbedo_frag_DrInputs(arg_uSplatSize);
let drResult = dr_groundAlbedo_frag_main(drTex0, drSampler0, drTex1, drSampler1, in_vWPos, in_vWNrm);
return drResult.dr_groundAlbedo_frag_drColor;
}
struct dr_groundAlbedo_frag_DrInputs {
    uSplatSize: f32,
}

struct dr_groundAlbedo_frag_FragmentOutput {
    dr_groundAlbedo_frag_drColor: vec4<f32>,
}

var<private> dr_groundAlbedo_frag_vWPos_1: vec3<f32>;
var<private> dr_groundAlbedo_frag_vWNrm_1: vec3<f32>;
var<private> dr_groundAlbedo_frag_drColor: vec4<f32>;
var<private> dr_groundAlbedo_frag_global: dr_groundAlbedo_frag_DrInputs;




var<private> dr_groundAlbedo_frag_gChalk: f32;
var<private> dr_groundAlbedo_frag_gPath: f32;

fn dr_groundAlbedo_frag_grassCol(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, dry: f32, hue: f32) -> vec3<f32> {
    var dry_1: f32;
    var hue_1: f32;
    var lush: vec3<f32>;

    dry_1 = dry;
    hue_1 = hue;
    let _e21 = hue_1;
    lush = mix(vec3<f32>(0.05f, 0.098f, 0.02f), vec3<f32>(0.085f, 0.13f, 0.03f), vec3(_e21));
    let _e25 = lush;
    let _e30 = dry_1;
    return mix(_e25, vec3<f32>(0.25f, 0.205f, 0.085f), vec3(_e30));
}

fn dr_groundAlbedo_frag_dryness(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, gL: vec4<f32>, gM: vec4<f32>, wear: f32) -> f32 {
    var gL_1: vec4<f32>;
    var gM_1: vec4<f32>;
    var wear_1: f32;

    gL_1 = gL;
    gM_1 = gM;
    wear_1 = wear;
    let _e15 = gL_1;
    let _e21 = gM_1;
    let _e30 = wear_1;
    return clamp((((((_e15.x - 0.5f) * 1f) + ((_e21.y - 0.5f) * 0.45f)) + 0.16f) + (_e30 * 0.5f)), 0f, 1f);
}

fn dr_groundAlbedo_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler) {
    var diffuseColor: vec4<f32> = vec4(1f);
    var roughnessFactor: f32 = 1f;
    var gp: vec2<f32>;
    var gr: f32;
    var sp: vec4<f32>;
    var gL_2: vec4<f32>;
    var gM_2: vec4<f32>;
    var gS: vec4<f32>;
    var gT: vec4<f32>;
    var gcol: vec3<f32>;
    var fmask: f32;
    var fq: vec2<f32>;
    var fid: vec2<f32>;
    var ff: vec2<f32>;
    var fh: f32;
    var local: vec3<f32>;
    var local_1: vec3<f32>;
    var fcol: vec3<f32>;
    var fe: f32;
    var soil: f32;
    var soilC: vec3<f32>;
    var chalkC: vec3<f32>;
    var flint: f32;
    var gout: vec3<f32>;

    let _e16 = dr_groundAlbedo_frag_vWPos_1;
    gp = _e16.xz;
    let _e19 = gp;
    gr = length(_e19);
    let _e22 = gp;
    let _e23 = dr_groundAlbedo_frag_global.uSplatSize;
    let _e29 = textureSample(drTex1, drSampler1, ((_e22 / vec2(_e23)) + vec2(0.5f)));
    sp = _e29;
    let _e31 = gp;
    let _e34 = textureSample(drTex0, drSampler0, (_e31 * 0.013f));
    gL_2 = _e34;
    let _e36 = gp;
    let _e42 = textureSample(drTex0, drSampler0, ((_e36 * 0.11f) + vec2(0.37f)));
    gM_2 = _e42;
    let _e44 = gp;
    let _e50 = textureSample(drTex0, drSampler0, ((_e44 * 0.83f) + vec2(0.11f)));
    gS = _e50;
    let _e52 = gp;
    let _e55 = textureSample(drTex0, drSampler0, (_e52 * 3.9f));
    gT = _e55;
    let _e57 = gL_2;
    let _e58 = gM_2;
    let _e59 = sp;
    let _e61 = dr_groundAlbedo_frag_dryness(drTex0, drSampler0, drTex1, drSampler1, _e57, _e58, _e59.y);
    let _e62 = gL_2;
    let _e64 = dr_groundAlbedo_frag_grassCol(drTex0, drSampler0, drTex1, drSampler1, _e61, _e62.z);
    gcol = _e64;
    {
        let _e68 = gr;
        fmask = smoothstep(300f, 480f, _e68);
        let _e79 = gp;
        let _e84 = gL_2;
        fq = (((mat2x2<f32>(vec2<f32>(0.94f, 0.34f), vec2<f32>(-0.34f, 0.94f)) * _e79) / vec2(210f)) + ((_e84.xy - vec2(0.5f)) * 0.5f));
        let _e93 = fq;
        fid = floor(_e93);
        let _e96 = fq;
        ff = fract(_e96);
        let _e99 = fid;
        fh = fract((sin(dot(_e99, vec2<f32>(127.1f, 311.7f))) * 43758.547f));
        let _e109 = fh;
        if (_e109 < 0.42f) {
            let _e112 = gcol;
            local_1 = _e112;
        } else {
            let _e113 = fh;
            if (_e113 < 0.72f) {
                local = vec3<f32>(0.24f, 0.2f, 0.085f);
            } else {
                local = vec3<f32>(0.06f, 0.105f, 0.028f);
            }
            let _e125 = local;
            local_1 = _e125;
        }
        let _e127 = local_1;
        fcol = _e127;
        let _e129 = ff;
        let _e132 = ff;
        let _e136 = ff;
        let _e139 = ff;
        fe = min(min(_e129.x, (1f - _e132.x)), min(_e136.y, (1f - _e139.y)));
        let _e149 = fcol;
        let _e152 = fe;
        fcol = mix(vec3<f32>(0.03f, 0.05f, 0.02f), _e149, vec3(smoothstep(0f, 0.035f, _e152)));
        let _e156 = gcol;
        let _e157 = fcol;
        let _e158 = fmask;
        gcol = mix(_e156, _e157, vec3((_e158 * 0.75f)));
    }
    let _e163 = gcol;
    let _e166 = gS;
    let _e172 = gT;
    gcol = (_e163 * ((0.74f + (0.52f * _e166.y)) * (0.8f + (0.4f * _e172.x))));
    let _e180 = sp;
    let _e182 = gS;
    let _e189 = gT;
    soil = smoothstep(0.5f, 0.95f, ((_e180.y + ((_e182.y - 0.5f) * 0.55f)) + ((_e189.x - 0.5f) * 0.3f)));
    let _e204 = gT;
    soilC = (vec3<f32>(0.135f, 0.105f, 0.068f) * (0.7f + (0.6f * _e204.y)));
    let _e210 = gcol;
    let _e211 = soilC;
    let _e212 = soil;
    gcol = mix(_e210, _e211, vec3((_e212 * 0.6f)));
    let _e219 = sp;
    let _e223 = gS;
    let _e230 = gT;
    let _e237 = gM_2;
    dr_groundAlbedo_frag_gChalk = smoothstep(0.3f, 0.78f, ((((_e219.x * 1.15f) + ((_e223.x - 0.5f) * 0.55f)) + ((_e230.y - 0.5f) * 0.42f)) + ((_e237.w - 0.5f) * 0.25f)));
    let _e255 = gT;
    let _e259 = gS;
    chalkC = mix(vec3<f32>(0.275f, 0.245f, 0.195f), vec3<f32>(0.52f, 0.495f, 0.425f), vec3(smoothstep(0.35f, 0.75f, ((_e255.y * 0.6f) + (_e259.w * 0.4f)))));
    let _e270 = gS;
    let _e274 = gT;
    flint = smoothstep(0.7f, 0.78f, ((_e270.y * 0.68f) + (_e274.y * 0.32f)));
    let _e281 = chalkC;
    let _e286 = flint;
    chalkC = mix(_e281, vec3<f32>(0.07f, 0.068f, 0.065f), vec3((_e286 * 0.75f)));
    let _e291 = chalkC;
    let _e292 = soilC;
    let _e297 = gS;
    chalkC = mix(_e291, (_e292 * 1.3f), vec3((smoothstep(0.5f, 0.8f, _e297.y) * 0.45f)));
    let _e304 = chalkC;
    let _e305 = gcol;
    let _e308 = gT;
    chalkC = mix(_e304, _e305, vec3((smoothstep(0.55f, 0.8f, _e308.w) * 0.5f)));
    let _e315 = gcol;
    let _e316 = soilC;
    let _e319 = dr_groundAlbedo_frag_gChalk;
    let _e322 = dr_groundAlbedo_frag_gChalk;
    gout = mix(_e315, _e316, vec3(((smoothstep(0f, 0.5f, _e319) * (1f - _e322)) * 0.9f)));
    let _e330 = gout;
    let _e331 = chalkC;
    let _e332 = dr_groundAlbedo_frag_gChalk;
    let _e333 = dr_groundAlbedo_frag_gChalk;
    let _e337 = dr_groundAlbedo_frag_gChalk;
    gout = mix(_e330, _e331, vec3(((_e332 * _e333) * (3f - (2f * _e337)))));
    let _e345 = sp;
    let _e347 = gS;
    dr_groundAlbedo_frag_gPath = smoothstep(0.38f, 0.6f, (_e345.z + ((_e347.x - 0.5f) * 0.3f)));
    let _e355 = gout;
    let _e364 = gM_2;
    let _e370 = gT;
    let _e377 = flint;
    let _e381 = dr_groundAlbedo_frag_gPath;
    gout = mix(_e355, ((mix(vec3<f32>(0.2f, 0.178f, 0.14f), vec3<f32>(0.27f, 0.25f, 0.21f), vec3(_e364.x)) * (0.7f + (0.55f * _e370.y))) * (1f - (0.45f * _e377))), vec3(_e381));
    let _e384 = diffuseColor;
    let _e386 = gout;
    let _e388 = sp;
    let _e392 = (_e386 * mix(1f, _e388.w, 0.85f));
    diffuseColor.x = _e392.x;
    diffuseColor.y = _e392.y;
    diffuseColor.z = _e392.z;
    let _e401 = dr_groundAlbedo_frag_gChalk;
    let _e404 = dr_groundAlbedo_frag_gPath;
    roughnessFactor = (mix(0.88f, 0.97f, _e401) - (0.05f * _e404));
    let _e407 = diffuseColor;
    let _e408 = _e407.xyz;
    let _e409 = roughnessFactor;
    dr_groundAlbedo_frag_drColor = vec4<f32>(_e408.x, _e408.y, _e408.z, _e409);
    return;
}

fn dr_groundAlbedo_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, vWPos: vec3<f32>, vWNrm: vec3<f32>) -> dr_groundAlbedo_frag_FragmentOutput {
    dr_groundAlbedo_frag_vWPos_1 = vWPos;
    dr_groundAlbedo_frag_vWNrm_1 = vWNrm;
    dr_groundAlbedo_frag_main_1(drTex0, drSampler0, drTex1, drSampler1);
    let _e25 = dr_groundAlbedo_frag_drColor;
    return dr_groundAlbedo_frag_FragmentOutput(_e25);
}
`},groundNormal:{uniforms:[{name:"uSplatSize",type:"float"},{name:"uSunTilt",type:"vec3"},{name:"viewMatrix",type:"mat4"}],textures:[{name:"uNoise",type:"sampler2D"},{name:"uNoiseN",type:"sampler2D"},{name:"uSplat",type:"sampler2D"}],inputs:[{name:"vWPos",type:"vec3"},{name:"vWNrm",type:"vec3"}],outputs:[],wgsl:`fn dr_groundNormal_frag(arg_uSplatSize: f32, arg_uSunTilt: vec3f, arg_viewMatrix: mat4x4f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, in_vWPos: vec3f, in_vWNrm: vec3f) -> vec4f {
dr_groundNormal_frag_global = dr_groundNormal_frag_DrInputs(arg_uSplatSize, arg_uSunTilt, arg_viewMatrix);
let drResult = dr_groundNormal_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, in_vWPos, in_vWNrm);
return drResult.dr_groundNormal_frag_drColor;
}
struct dr_groundNormal_frag_DrInputs {
    uSplatSize: f32,
    uSunTilt: vec3<f32>,
    viewMatrix: mat4x4<f32>,
}

struct dr_groundNormal_frag_FragmentOutput {
    dr_groundNormal_frag_drColor: vec4<f32>,
}

var<private> dr_groundNormal_frag_vWPos_1: vec3<f32>;
var<private> dr_groundNormal_frag_vWNrm_1: vec3<f32>;
var<private> dr_groundNormal_frag_drColor: vec4<f32>;
var<private> dr_groundNormal_frag_global: dr_groundNormal_frag_DrInputs;






var<private> dr_groundNormal_frag_gChalk: f32;
var<private> dr_groundNormal_frag_gPath: f32;

fn dr_groundNormal_frag_grassCol(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, dry: f32, hue: f32) -> vec3<f32> {
    var dry_1: f32;
    var hue_1: f32;
    var lush: vec3<f32>;

    dry_1 = dry;
    hue_1 = hue;
    let _e27 = hue_1;
    lush = mix(vec3<f32>(0.05f, 0.098f, 0.02f), vec3<f32>(0.085f, 0.13f, 0.03f), vec3(_e27));
    let _e31 = lush;
    let _e36 = dry_1;
    return mix(_e31, vec3<f32>(0.25f, 0.205f, 0.085f), vec3(_e36));
}

fn dr_groundNormal_frag_dryness(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, gL: vec4<f32>, gM: vec4<f32>, wear: f32) -> f32 {
    var gL_1: vec4<f32>;
    var gM_1: vec4<f32>;
    var wear_1: f32;

    gL_1 = gL;
    gM_1 = gM;
    wear_1 = wear;
    let _e21 = gL_1;
    let _e27 = gM_1;
    let _e36 = wear_1;
    return clamp((((((_e21.x - 0.5f) * 1f) + ((_e27.y - 0.5f) * 0.45f)) + 0.16f) + (_e36 * 0.5f)), 0f, 1f);
}

fn dr_groundNormal_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) {
    var diffuseColor: vec4<f32> = vec4(1f);
    var roughnessFactor: f32 = 1f;
    var gp: vec2<f32>;
    var gr: f32;
    var sp: vec4<f32>;
    var gL_2: vec4<f32>;
    var gM_2: vec4<f32>;
    var gS: vec4<f32>;
    var gT: vec4<f32>;
    var gcol: vec3<f32>;
    var fmask: f32;
    var fq: vec2<f32>;
    var fid: vec2<f32>;
    var ff: vec2<f32>;
    var fh: f32;
    var local: vec3<f32>;
    var local_1: vec3<f32>;
    var fcol: vec3<f32>;
    var fe: f32;
    var soil: f32;
    var soilC: vec3<f32>;
    var chalkC: vec3<f32>;
    var flint: f32;
    var gout: vec3<f32>;
    var drNormal: vec3<f32> = vec3(0f);
    var gN: vec3<f32>;
    var dn1_: vec2<f32>;
    var dn2_: vec2<f32>;
    var gb: f32;

    let _e22 = dr_groundNormal_frag_vWPos_1;
    gp = _e22.xz;
    let _e25 = gp;
    gr = length(_e25);
    let _e28 = gp;
    let _e29 = dr_groundNormal_frag_global.uSplatSize;
    let _e35 = textureSample(drTex2, drSampler2, ((_e28 / vec2(_e29)) + vec2(0.5f)));
    sp = _e35;
    let _e37 = gp;
    let _e40 = textureSample(drTex0, drSampler0, (_e37 * 0.013f));
    gL_2 = _e40;
    let _e42 = gp;
    let _e48 = textureSample(drTex0, drSampler0, ((_e42 * 0.11f) + vec2(0.37f)));
    gM_2 = _e48;
    let _e50 = gp;
    let _e56 = textureSample(drTex0, drSampler0, ((_e50 * 0.83f) + vec2(0.11f)));
    gS = _e56;
    let _e58 = gp;
    let _e61 = textureSample(drTex0, drSampler0, (_e58 * 3.9f));
    gT = _e61;
    let _e63 = gL_2;
    let _e64 = gM_2;
    let _e65 = sp;
    let _e67 = dr_groundNormal_frag_dryness(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e63, _e64, _e65.y);
    let _e68 = gL_2;
    let _e70 = dr_groundNormal_frag_grassCol(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e67, _e68.z);
    gcol = _e70;
    {
        let _e74 = gr;
        fmask = smoothstep(300f, 480f, _e74);
        let _e85 = gp;
        let _e90 = gL_2;
        fq = (((mat2x2<f32>(vec2<f32>(0.94f, 0.34f), vec2<f32>(-0.34f, 0.94f)) * _e85) / vec2(210f)) + ((_e90.xy - vec2(0.5f)) * 0.5f));
        let _e99 = fq;
        fid = floor(_e99);
        let _e102 = fq;
        ff = fract(_e102);
        let _e105 = fid;
        fh = fract((sin(dot(_e105, vec2<f32>(127.1f, 311.7f))) * 43758.547f));
        let _e115 = fh;
        if (_e115 < 0.42f) {
            let _e118 = gcol;
            local_1 = _e118;
        } else {
            let _e119 = fh;
            if (_e119 < 0.72f) {
                local = vec3<f32>(0.24f, 0.2f, 0.085f);
            } else {
                local = vec3<f32>(0.06f, 0.105f, 0.028f);
            }
            let _e131 = local;
            local_1 = _e131;
        }
        let _e133 = local_1;
        fcol = _e133;
        let _e135 = ff;
        let _e138 = ff;
        let _e142 = ff;
        let _e145 = ff;
        fe = min(min(_e135.x, (1f - _e138.x)), min(_e142.y, (1f - _e145.y)));
        let _e155 = fcol;
        let _e158 = fe;
        fcol = mix(vec3<f32>(0.03f, 0.05f, 0.02f), _e155, vec3(smoothstep(0f, 0.035f, _e158)));
        let _e162 = gcol;
        let _e163 = fcol;
        let _e164 = fmask;
        gcol = mix(_e162, _e163, vec3((_e164 * 0.75f)));
    }
    let _e169 = gcol;
    let _e172 = gS;
    let _e178 = gT;
    gcol = (_e169 * ((0.74f + (0.52f * _e172.y)) * (0.8f + (0.4f * _e178.x))));
    let _e186 = sp;
    let _e188 = gS;
    let _e195 = gT;
    soil = smoothstep(0.5f, 0.95f, ((_e186.y + ((_e188.y - 0.5f) * 0.55f)) + ((_e195.x - 0.5f) * 0.3f)));
    let _e210 = gT;
    soilC = (vec3<f32>(0.135f, 0.105f, 0.068f) * (0.7f + (0.6f * _e210.y)));
    let _e216 = gcol;
    let _e217 = soilC;
    let _e218 = soil;
    gcol = mix(_e216, _e217, vec3((_e218 * 0.6f)));
    let _e225 = sp;
    let _e229 = gS;
    let _e236 = gT;
    let _e243 = gM_2;
    dr_groundNormal_frag_gChalk = smoothstep(0.3f, 0.78f, ((((_e225.x * 1.15f) + ((_e229.x - 0.5f) * 0.55f)) + ((_e236.y - 0.5f) * 0.42f)) + ((_e243.w - 0.5f) * 0.25f)));
    let _e261 = gT;
    let _e265 = gS;
    chalkC = mix(vec3<f32>(0.275f, 0.245f, 0.195f), vec3<f32>(0.52f, 0.495f, 0.425f), vec3(smoothstep(0.35f, 0.75f, ((_e261.y * 0.6f) + (_e265.w * 0.4f)))));
    let _e276 = gS;
    let _e280 = gT;
    flint = smoothstep(0.7f, 0.78f, ((_e276.y * 0.68f) + (_e280.y * 0.32f)));
    let _e287 = chalkC;
    let _e292 = flint;
    chalkC = mix(_e287, vec3<f32>(0.07f, 0.068f, 0.065f), vec3((_e292 * 0.75f)));
    let _e297 = chalkC;
    let _e298 = soilC;
    let _e303 = gS;
    chalkC = mix(_e297, (_e298 * 1.3f), vec3((smoothstep(0.5f, 0.8f, _e303.y) * 0.45f)));
    let _e310 = chalkC;
    let _e311 = gcol;
    let _e314 = gT;
    chalkC = mix(_e310, _e311, vec3((smoothstep(0.55f, 0.8f, _e314.w) * 0.5f)));
    let _e321 = gcol;
    let _e322 = soilC;
    let _e325 = dr_groundNormal_frag_gChalk;
    let _e328 = dr_groundNormal_frag_gChalk;
    gout = mix(_e321, _e322, vec3(((smoothstep(0f, 0.5f, _e325) * (1f - _e328)) * 0.9f)));
    let _e336 = gout;
    let _e337 = chalkC;
    let _e338 = dr_groundNormal_frag_gChalk;
    let _e339 = dr_groundNormal_frag_gChalk;
    let _e343 = dr_groundNormal_frag_gChalk;
    gout = mix(_e336, _e337, vec3(((_e338 * _e339) * (3f - (2f * _e343)))));
    let _e351 = sp;
    let _e353 = gS;
    dr_groundNormal_frag_gPath = smoothstep(0.38f, 0.6f, (_e351.z + ((_e353.x - 0.5f) * 0.3f)));
    let _e361 = gout;
    let _e370 = gM_2;
    let _e376 = gT;
    let _e383 = flint;
    let _e387 = dr_groundNormal_frag_gPath;
    gout = mix(_e361, ((mix(vec3<f32>(0.2f, 0.178f, 0.14f), vec3<f32>(0.27f, 0.25f, 0.21f), vec3(_e370.x)) * (0.7f + (0.55f * _e376.y))) * (1f - (0.45f * _e383))), vec3(_e387));
    let _e390 = diffuseColor;
    let _e392 = gout;
    let _e394 = sp;
    let _e398 = (_e392 * mix(1f, _e394.w, 0.85f));
    diffuseColor.x = _e398.x;
    diffuseColor.y = _e398.y;
    diffuseColor.z = _e398.z;
    let _e407 = dr_groundNormal_frag_gChalk;
    let _e410 = dr_groundNormal_frag_gPath;
    roughnessFactor = (mix(0.88f, 0.97f, _e407) - (0.05f * _e410));
    let _e416 = dr_groundNormal_frag_vWNrm_1;
    gN = normalize(_e416);
    let _e419 = dr_groundNormal_frag_vWPos_1;
    let _e423 = textureSample(drTex1, drSampler1, (_e419.xz * 0.7f));
    dn1_ = ((_e423.xy * 2f) - vec2(1f));
    let _e431 = dr_groundNormal_frag_vWPos_1;
    let _e438 = textureSample(drTex1, drSampler1, ((_e431.xz * 3.3f) + vec2(0.3f)));
    dn2_ = ((_e438.xy * 2f) - vec2(1f));
    let _e448 = dr_groundNormal_frag_gChalk;
    let _e449 = dr_groundNormal_frag_gPath;
    gb = mix(0.28f, 0.8f, max(_e448, (_e449 * 0.7f)));
    let _e455 = gN;
    let _e456 = dn1_;
    let _e459 = dn2_;
    let _e464 = dn1_;
    let _e467 = dn2_;
    let _e472 = gb;
    let _e475 = dr_groundNormal_frag_global.uSunTilt;
    let _e478 = dr_groundNormal_frag_gChalk;
    let _e479 = dr_groundNormal_frag_gPath;
    gN = normalize(((_e455 + (vec3<f32>((_e456.x + (0.6f * _e459.x)), 0f, (_e464.y + (0.6f * _e467.y))) * _e472)) + (_e475 * (1f - (0.6f * max(_e478, _e479))))));
    let _e486 = dr_groundNormal_frag_global.viewMatrix;
    let _e487 = gN;
    drNormal = normalize((_e486 * vec4<f32>(_e487.x, _e487.y, _e487.z, 0f)).xyz);
    let _e496 = drNormal;
    let _e499 = dr_groundNormal_frag_gChalk;
    let _e500 = dr_groundNormal_frag_gPath;
    dr_groundNormal_frag_drColor = vec4<f32>(_e496.x, _e496.y, _e496.z, mix(0.1f, 0.45f, max(_e499, _e500)));
    return;
}

fn dr_groundNormal_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, vWPos: vec3<f32>, vWNrm: vec3<f32>) -> dr_groundNormal_frag_FragmentOutput {
    dr_groundNormal_frag_vWPos_1 = vWPos;
    dr_groundNormal_frag_vWNrm_1 = vWNrm;
    dr_groundNormal_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    let _e33 = dr_groundNormal_frag_drColor;
    return dr_groundNormal_frag_FragmentOutput(_e33);
}
`},stoneColor:{uniforms:[{name:"uLichen",type:"float"}],textures:[{name:"uNoise",type:"sampler2D"}],inputs:[{name:"vWPos",type:"vec3"},{name:"vWNrm",type:"vec3"}],outputs:[],wgsl:`fn dr_stoneAlbedo_frag(arg_uLichen: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_vWPos: vec3f, in_vWNrm: vec3f) -> vec4f {
dr_stoneAlbedo_frag_global = dr_stoneAlbedo_frag_DrInputs(arg_uLichen);
let drResult = dr_stoneAlbedo_frag_main(drTex0, drSampler0, in_vWPos, in_vWNrm);
return drResult.dr_stoneAlbedo_frag_drColor;
}
struct dr_stoneAlbedo_frag_DrInputs {
    uLichen: f32,
}

struct dr_stoneAlbedo_frag_FragmentOutput {
    dr_stoneAlbedo_frag_drColor: vec4<f32>,
}

var<private> dr_stoneAlbedo_frag_vWPos_1: vec3<f32>;
var<private> dr_stoneAlbedo_frag_vWNrm_1: vec3<f32>;
var<private> dr_stoneAlbedo_frag_drColor: vec4<f32>;
var<private> dr_stoneAlbedo_frag_global: dr_stoneAlbedo_frag_DrInputs;


var<private> dr_stoneAlbedo_frag_sN: vec3<f32>;
var<private> dr_stoneAlbedo_frag_sB: vec3<f32>;
var<private> dr_stoneAlbedo_frag_sRough: f32;

fn dr_stoneAlbedo_frag_tri(drTex0: texture_2d<f32>, drSampler0: sampler, p: vec3<f32>, b: vec3<f32>) -> vec4<f32> {
    var p_1: vec3<f32>;
    var b_1: vec3<f32>;

    p_1 = p;
    b_1 = b;
    let _e14 = p_1;
    let _e16 = textureSample(drTex0, drSampler0, _e14.zy);
    let _e17 = b_1;
    let _e20 = p_1;
    let _e22 = textureSample(drTex0, drSampler0, _e20.xz);
    let _e23 = b_1;
    let _e27 = p_1;
    let _e29 = textureSample(drTex0, drSampler0, _e27.xy);
    let _e30 = b_1;
    return (((_e16 * _e17.x) + (_e22 * _e23.y)) + (_e29 * _e30.z));
}

fn dr_stoneAlbedo_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var diffuseColor: vec4<f32> = vec4(1f);
    var roughnessFactor: f32 = 1f;
    var sP: vec3<f32>;
    var nL: vec4<f32>;
    var nM: vec4<f32>;
    var nS: vec4<f32>;
    var rock: vec3<f32>;
    var nT: vec4<f32>;
    var streak: f32;
    var up: f32;
    var lg: f32;
    var ly: f32;
    var damp: f32;
    var mo: f32;

    let _e15 = dr_stoneAlbedo_frag_vWNrm_1;
    dr_stoneAlbedo_frag_sN = normalize(_e15);
    let _e17 = dr_stoneAlbedo_frag_sN;
    dr_stoneAlbedo_frag_sB = pow(abs(_e17), vec3(4f));
    let _e22 = dr_stoneAlbedo_frag_sB;
    let _e23 = dr_stoneAlbedo_frag_sB;
    let _e25 = dr_stoneAlbedo_frag_sB;
    let _e28 = dr_stoneAlbedo_frag_sB;
    dr_stoneAlbedo_frag_sB = (_e22 / vec3(((_e23.x + _e25.y) + _e28.z)));
    let _e33 = dr_stoneAlbedo_frag_vWPos_1;
    sP = _e33;
    let _e35 = sP;
    let _e38 = dr_stoneAlbedo_frag_sB;
    let _e39 = dr_stoneAlbedo_frag_tri(drTex0, drSampler0, (_e35 * 0.09f), _e38);
    nL = _e39;
    let _e41 = sP;
    let _e47 = dr_stoneAlbedo_frag_sB;
    let _e48 = dr_stoneAlbedo_frag_tri(drTex0, drSampler0, ((_e41 * 0.47f) + vec3(0.31f)), _e47);
    nM = _e48;
    let _e50 = sP;
    let _e56 = dr_stoneAlbedo_frag_sB;
    let _e57 = dr_stoneAlbedo_frag_tri(drTex0, drSampler0, ((_e50 * 2.3f) + vec3(0.67f)), _e56);
    nS = _e57;
    let _e69 = nL;
    let _e73 = nM;
    rock = mix(vec3<f32>(0.225f, 0.213f, 0.195f), vec3<f32>(0.41f, 0.385f, 0.34f), vec3(smoothstep(0.25f, 0.75f, ((_e69.x * 0.55f) + (_e73.x * 0.45f)))));
    let _e82 = sP;
    let _e88 = dr_stoneAlbedo_frag_sB;
    let _e89 = dr_stoneAlbedo_frag_tri(drTex0, drSampler0, ((_e82 * 8.5f) + vec3(0.13f)), _e88);
    nT = _e89;
    let _e91 = rock;
    let _e94 = nS;
    let _e100 = nT;
    let _e109 = nT;
    rock = (_e91 * (((0.76f + (0.5f * _e94.y)) * (0.86f + (0.28f * _e100.y))) * (1f - (0.28f * smoothstep(0.66f, 0.9f, _e109.w)))));
    let _e116 = rock;
    let _e121 = nM;
    rock = (_e116 * (1f - (0.2f * smoothstep(0.6f, 0.92f, _e121.w))));
    let _e127 = rock;
    let _e132 = nS;
    rock = (_e127 * (1f - (0.3f * smoothstep(0.68f, 0.95f, _e132.w))));
    let _e138 = sP;
    let _e140 = sP;
    let _e145 = sP;
    let _e150 = textureSample(drTex0, drSampler0, vec2<f32>(((_e138.x + _e140.z) * 0.55f), (_e145.y * 0.045f)));
    streak = _e150.y;
    let _e153 = rock;
    let _e156 = streak;
    rock = (_e153 * (0.84f + (0.32f * _e156)));
    let _e160 = rock;
    let _e161 = rock;
    let _e169 = nL;
    rock = mix(_e160, (_e161 * vec3<f32>(1.16f, 0.97f, 0.8f)), vec3((smoothstep(0.45f, 0.8f, _e169.y) * 0.8f)));
    let _e176 = dr_stoneAlbedo_frag_sN;
    up = ((_e176.y * 0.5f) + 0.5f);
    let _e185 = nL;
    let _e189 = nM;
    let _e194 = up;
    let _e203 = nS;
    lg = (smoothstep(0.5f, 0.66f, (((_e185.z * 0.5f) + (_e189.z * 0.5f)) + (_e194 * 0.1f))) * (0.5f + (0.5f * smoothstep(0.32f, 0.6f, _e203.x))));
    let _e210 = rock;
    let _e217 = nS;
    let _e222 = lg;
    let _e225 = dr_stoneAlbedo_frag_global.uLichen;
    rock = mix(_e210, (vec3<f32>(0.4f, 0.445f, 0.35f) * (0.78f + (0.45f * _e217.y))), vec3(((_e222 * 0.6f) * _e225)));
    let _e231 = nM;
    let _e235 = nL;
    let _e240 = nS;
    let _e248 = sP;
    ly = (smoothstep(0.66f, 0.76f, (((_e231.y * 0.6f) + (_e235.w * 0.22f)) + (_e240.z * 0.26f))) * smoothstep(0.3f, 2.2f, _e248.y));
    let _e253 = rock;
    let _e258 = ly;
    let _e261 = dr_stoneAlbedo_frag_global.uLichen;
    rock = mix(_e253, vec3<f32>(0.56f, 0.43f, 0.1f), vec3(((_e258 * 0.36f) * _e261)));
    let _e268 = sP;
    let _e274 = dr_stoneAlbedo_frag_sN;
    let _e284 = dr_stoneAlbedo_frag_sN;
    damp = ((((1f - smoothstep(0f, 1.6f, _e268.y)) * 0.75f) + (max(-(_e274.z), 0f) * 0.3f)) + (smoothstep(0.55f, 1f, _e284.y) * 0.3f));
    let _e293 = damp;
    let _e296 = nM;
    let _e301 = nL;
    mo = smoothstep(0.52f, 0.8f, ((((_e293 * 0.75f) + (_e296.x * 0.5f)) + (_e301.w * 0.2f)) - 0.1f));
    let _e310 = rock;
    let _e317 = nS;
    let _e322 = mo;
    let _e325 = dr_stoneAlbedo_frag_global.uLichen;
    rock = mix(_e310, (vec3<f32>(0.085f, 0.115f, 0.04f) * (0.7f + (0.6f * _e317.y))), vec3(((_e322 * 0.68f) * _e325)));
    let _e331 = lg;
    let _e335 = mo;
    let _e339 = nS;
    dr_stoneAlbedo_frag_sRough = clamp((((0.93f - (0.1f * _e331)) + (0.05f * _e335)) - (0.07f * _e339.w)), 0.6f, 1f);
    let _e346 = diffuseColor;
    let _e348 = rock;
    diffuseColor.x = _e348.x;
    diffuseColor.y = _e348.y;
    diffuseColor.z = _e348.z;
    let _e355 = dr_stoneAlbedo_frag_sRough;
    roughnessFactor = _e355;
    let _e356 = diffuseColor;
    let _e357 = _e356.xyz;
    let _e358 = roughnessFactor;
    dr_stoneAlbedo_frag_drColor = vec4<f32>(_e357.x, _e357.y, _e357.z, _e358);
    return;
}

fn dr_stoneAlbedo_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vWPos: vec3<f32>, vWNrm: vec3<f32>) -> dr_stoneAlbedo_frag_FragmentOutput {
    dr_stoneAlbedo_frag_vWPos_1 = vWPos;
    dr_stoneAlbedo_frag_vWNrm_1 = vWNrm;
    dr_stoneAlbedo_frag_main_1(drTex0, drSampler0);
    let _e23 = dr_stoneAlbedo_frag_drColor;
    return dr_stoneAlbedo_frag_FragmentOutput(_e23);
}
`},stoneNormal:{uniforms:[{name:"uLichen",type:"float"},{name:"uSunDir",type:"vec3"},{name:"viewMatrix",type:"mat4"}],textures:[{name:"uNoise",type:"sampler2D"},{name:"uNoiseN",type:"sampler2D"}],inputs:[{name:"vWPos",type:"vec3"},{name:"vWNrm",type:"vec3"}],outputs:[],wgsl:`fn dr_stoneNormal_frag(arg_uLichen: f32, arg_uSunDir: vec3f, arg_viewMatrix: mat4x4f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, in_vWPos: vec3f, in_vWNrm: vec3f) -> vec4f {
dr_stoneNormal_frag_global = dr_stoneNormal_frag_DrInputs(arg_uLichen, arg_uSunDir, arg_viewMatrix);
let drResult = dr_stoneNormal_frag_main(drTex0, drSampler0, drTex1, drSampler1, in_vWPos, in_vWNrm);
return drResult.dr_stoneNormal_frag_drColor;
}
struct dr_stoneNormal_frag_DrInputs {
    uLichen: f32,
    uSunDir: vec3<f32>,
    viewMatrix: mat4x4<f32>,
}

struct dr_stoneNormal_frag_FragmentOutput {
    dr_stoneNormal_frag_drColor: vec4<f32>,
}

var<private> dr_stoneNormal_frag_vWPos_1: vec3<f32>;
var<private> dr_stoneNormal_frag_vWNrm_1: vec3<f32>;
var<private> dr_stoneNormal_frag_drColor: vec4<f32>;
var<private> dr_stoneNormal_frag_global: dr_stoneNormal_frag_DrInputs;




var<private> dr_stoneNormal_frag_sN: vec3<f32>;
var<private> dr_stoneNormal_frag_sB: vec3<f32>;
var<private> dr_stoneNormal_frag_sRough: f32;

fn dr_stoneNormal_frag_tri(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p: vec3<f32>, b: vec3<f32>) -> vec4<f32> {
    var p_1: vec3<f32>;
    var b_1: vec3<f32>;

    p_1 = p;
    b_1 = b;
    let _e20 = p_1;
    let _e22 = textureSample(drTex0, drSampler0, _e20.zy);
    let _e23 = b_1;
    let _e26 = p_1;
    let _e28 = textureSample(drTex0, drSampler0, _e26.xz);
    let _e29 = b_1;
    let _e33 = p_1;
    let _e35 = textureSample(drTex0, drSampler0, _e33.xy);
    let _e36 = b_1;
    return (((_e22 * _e23.x) + (_e28 * _e29.y)) + (_e35 * _e36.z));
}

fn dr_stoneNormal_frag_triN(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p_2: vec3<f32>, n: vec3<f32>, b_2: vec3<f32>, k: f32) -> vec3<f32> {
    var p_3: vec3<f32>;
    var n_1: vec3<f32>;
    var b_3: vec3<f32>;
    var k_1: f32;
    var tx: vec3<f32>;
    var ty: vec3<f32>;
    var tz: vec3<f32>;

    p_3 = p_2;
    n_1 = n;
    b_3 = b_2;
    k_1 = k;
    let _e24 = p_3;
    let _e26 = textureSample(drTex1, drSampler1, _e24.zy);
    tx = ((_e26.xyz * 2f) - vec3(1f));
    let _e34 = p_3;
    let _e36 = textureSample(drTex1, drSampler1, _e34.xz);
    ty = ((_e36.xyz * 2f) - vec3(1f));
    let _e44 = p_3;
    let _e46 = textureSample(drTex1, drSampler1, _e44.xy);
    tz = ((_e46.xyz * 2f) - vec3(1f));
    let _e54 = tx;
    let _e56 = tx;
    let _e58 = k_1;
    let _e59 = (_e56.xy * _e58);
    tx.x = _e59.x;
    tx.y = _e59.y;
    let _e64 = ty;
    let _e66 = ty;
    let _e68 = k_1;
    let _e69 = (_e66.xy * _e68);
    ty.x = _e69.x;
    ty.y = _e69.y;
    let _e74 = tz;
    let _e76 = tz;
    let _e78 = k_1;
    let _e79 = (_e76.xy * _e78);
    tz.x = _e79.x;
    tz.y = _e79.y;
    let _e84 = tx;
    let _e86 = n_1;
    let _e88 = (_e84.xy + _e86.zy);
    let _e89 = tx;
    let _e92 = n_1;
    tx = vec3<f32>(_e88.x, _e88.y, (abs(_e89.z) * _e92.x));
    let _e98 = ty;
    let _e100 = n_1;
    let _e102 = (_e98.xy + _e100.xz);
    let _e103 = ty;
    let _e106 = n_1;
    ty = vec3<f32>(_e102.x, _e102.y, (abs(_e103.z) * _e106.y));
    let _e112 = tz;
    let _e114 = n_1;
    let _e116 = (_e112.xy + _e114.xy);
    let _e117 = tz;
    let _e120 = n_1;
    tz = vec3<f32>(_e116.x, _e116.y, (abs(_e117.z) * _e120.z));
    let _e126 = tx;
    let _e128 = b_3;
    let _e131 = ty;
    let _e133 = b_3;
    let _e137 = tz;
    let _e139 = b_3;
    return normalize((((_e126.zyx * _e128.x) + (_e131.xzy * _e133.y)) + (_e137.xyz * _e139.z)));
}

fn dr_stoneNormal_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler) {
    var diffuseColor: vec4<f32> = vec4(1f);
    var roughnessFactor: f32 = 1f;
    var sP: vec3<f32>;
    var nL: vec4<f32>;
    var nM: vec4<f32>;
    var nS: vec4<f32>;
    var rock: vec3<f32>;
    var nT: vec4<f32>;
    var streak: f32;
    var up: f32;
    var lg: f32;
    var ly: f32;
    var damp: f32;
    var mo: f32;
    var drNormal: vec3<f32> = vec3(0f);
    var sLit: f32;
    var sN2_: vec3<f32>;

    let _e21 = dr_stoneNormal_frag_vWNrm_1;
    dr_stoneNormal_frag_sN = normalize(_e21);
    let _e23 = dr_stoneNormal_frag_sN;
    dr_stoneNormal_frag_sB = pow(abs(_e23), vec3(4f));
    let _e28 = dr_stoneNormal_frag_sB;
    let _e29 = dr_stoneNormal_frag_sB;
    let _e31 = dr_stoneNormal_frag_sB;
    let _e34 = dr_stoneNormal_frag_sB;
    dr_stoneNormal_frag_sB = (_e28 / vec3(((_e29.x + _e31.y) + _e34.z)));
    let _e39 = dr_stoneNormal_frag_vWPos_1;
    sP = _e39;
    let _e41 = sP;
    let _e44 = dr_stoneNormal_frag_sB;
    let _e45 = dr_stoneNormal_frag_tri(drTex0, drSampler0, drTex1, drSampler1, (_e41 * 0.09f), _e44);
    nL = _e45;
    let _e47 = sP;
    let _e53 = dr_stoneNormal_frag_sB;
    let _e54 = dr_stoneNormal_frag_tri(drTex0, drSampler0, drTex1, drSampler1, ((_e47 * 0.47f) + vec3(0.31f)), _e53);
    nM = _e54;
    let _e56 = sP;
    let _e62 = dr_stoneNormal_frag_sB;
    let _e63 = dr_stoneNormal_frag_tri(drTex0, drSampler0, drTex1, drSampler1, ((_e56 * 2.3f) + vec3(0.67f)), _e62);
    nS = _e63;
    let _e75 = nL;
    let _e79 = nM;
    rock = mix(vec3<f32>(0.225f, 0.213f, 0.195f), vec3<f32>(0.41f, 0.385f, 0.34f), vec3(smoothstep(0.25f, 0.75f, ((_e75.x * 0.55f) + (_e79.x * 0.45f)))));
    let _e88 = sP;
    let _e94 = dr_stoneNormal_frag_sB;
    let _e95 = dr_stoneNormal_frag_tri(drTex0, drSampler0, drTex1, drSampler1, ((_e88 * 8.5f) + vec3(0.13f)), _e94);
    nT = _e95;
    let _e97 = rock;
    let _e100 = nS;
    let _e106 = nT;
    let _e115 = nT;
    rock = (_e97 * (((0.76f + (0.5f * _e100.y)) * (0.86f + (0.28f * _e106.y))) * (1f - (0.28f * smoothstep(0.66f, 0.9f, _e115.w)))));
    let _e122 = rock;
    let _e127 = nM;
    rock = (_e122 * (1f - (0.2f * smoothstep(0.6f, 0.92f, _e127.w))));
    let _e133 = rock;
    let _e138 = nS;
    rock = (_e133 * (1f - (0.3f * smoothstep(0.68f, 0.95f, _e138.w))));
    let _e144 = sP;
    let _e146 = sP;
    let _e151 = sP;
    let _e156 = textureSample(drTex0, drSampler0, vec2<f32>(((_e144.x + _e146.z) * 0.55f), (_e151.y * 0.045f)));
    streak = _e156.y;
    let _e159 = rock;
    let _e162 = streak;
    rock = (_e159 * (0.84f + (0.32f * _e162)));
    let _e166 = rock;
    let _e167 = rock;
    let _e175 = nL;
    rock = mix(_e166, (_e167 * vec3<f32>(1.16f, 0.97f, 0.8f)), vec3((smoothstep(0.45f, 0.8f, _e175.y) * 0.8f)));
    let _e182 = dr_stoneNormal_frag_sN;
    up = ((_e182.y * 0.5f) + 0.5f);
    let _e191 = nL;
    let _e195 = nM;
    let _e200 = up;
    let _e209 = nS;
    lg = (smoothstep(0.5f, 0.66f, (((_e191.z * 0.5f) + (_e195.z * 0.5f)) + (_e200 * 0.1f))) * (0.5f + (0.5f * smoothstep(0.32f, 0.6f, _e209.x))));
    let _e216 = rock;
    let _e223 = nS;
    let _e228 = lg;
    let _e231 = dr_stoneNormal_frag_global.uLichen;
    rock = mix(_e216, (vec3<f32>(0.4f, 0.445f, 0.35f) * (0.78f + (0.45f * _e223.y))), vec3(((_e228 * 0.6f) * _e231)));
    let _e237 = nM;
    let _e241 = nL;
    let _e246 = nS;
    let _e254 = sP;
    ly = (smoothstep(0.66f, 0.76f, (((_e237.y * 0.6f) + (_e241.w * 0.22f)) + (_e246.z * 0.26f))) * smoothstep(0.3f, 2.2f, _e254.y));
    let _e259 = rock;
    let _e264 = ly;
    let _e267 = dr_stoneNormal_frag_global.uLichen;
    rock = mix(_e259, vec3<f32>(0.56f, 0.43f, 0.1f), vec3(((_e264 * 0.36f) * _e267)));
    let _e274 = sP;
    let _e280 = dr_stoneNormal_frag_sN;
    let _e290 = dr_stoneNormal_frag_sN;
    damp = ((((1f - smoothstep(0f, 1.6f, _e274.y)) * 0.75f) + (max(-(_e280.z), 0f) * 0.3f)) + (smoothstep(0.55f, 1f, _e290.y) * 0.3f));
    let _e299 = damp;
    let _e302 = nM;
    let _e307 = nL;
    mo = smoothstep(0.52f, 0.8f, ((((_e299 * 0.75f) + (_e302.x * 0.5f)) + (_e307.w * 0.2f)) - 0.1f));
    let _e316 = rock;
    let _e323 = nS;
    let _e328 = mo;
    let _e331 = dr_stoneNormal_frag_global.uLichen;
    rock = mix(_e316, (vec3<f32>(0.085f, 0.115f, 0.04f) * (0.7f + (0.6f * _e323.y))), vec3(((_e328 * 0.68f) * _e331)));
    let _e337 = lg;
    let _e341 = mo;
    let _e345 = nS;
    dr_stoneNormal_frag_sRough = clamp((((0.93f - (0.1f * _e337)) + (0.05f * _e341)) - (0.07f * _e345.w)), 0.6f, 1f);
    let _e352 = diffuseColor;
    let _e354 = rock;
    diffuseColor.x = _e354.x;
    diffuseColor.y = _e354.y;
    diffuseColor.z = _e354.z;
    let _e361 = dr_stoneNormal_frag_sRough;
    roughnessFactor = _e361;
    let _e370 = dr_stoneNormal_frag_sN;
    let _e371 = dr_stoneNormal_frag_global.uSunDir;
    sLit = mix(0.2f, 1f, smoothstep(-0.08f, 0.3f, dot(_e370, _e371)));
    let _e376 = dr_stoneNormal_frag_vWPos_1;
    let _e379 = dr_stoneNormal_frag_sN;
    let _e380 = dr_stoneNormal_frag_sB;
    let _e381 = sLit;
    let _e382 = dr_stoneNormal_frag_triN(drTex0, drSampler0, drTex1, drSampler1, (_e376 * 0.55f), _e379, _e380, _e381);
    sN2_ = _e382;
    let _e384 = dr_stoneNormal_frag_vWPos_1;
    let _e390 = sN2_;
    let _e391 = dr_stoneNormal_frag_sB;
    let _e393 = sLit;
    let _e395 = dr_stoneNormal_frag_triN(drTex0, drSampler0, drTex1, drSampler1, ((_e384 * 2.6f) + vec3(0.4f)), _e390, _e391, (0.55f * _e393));
    sN2_ = _e395;
    let _e396 = dr_stoneNormal_frag_vWPos_1;
    let _e402 = sN2_;
    let _e403 = dr_stoneNormal_frag_sB;
    let _e405 = sLit;
    let _e407 = dr_stoneNormal_frag_triN(drTex0, drSampler0, drTex1, drSampler1, ((_e396 * 9f) + vec3(0.7f)), _e402, _e403, (0.4f * _e405));
    sN2_ = _e407;
    let _e408 = dr_stoneNormal_frag_global.viewMatrix;
    let _e409 = sN2_;
    drNormal = normalize((_e408 * vec4<f32>(_e409.x, _e409.y, _e409.z, 0f)).xyz);
    let _e418 = drNormal;
    dr_stoneNormal_frag_drColor = vec4<f32>(_e418.x, _e418.y, _e418.z, 0.55f);
    return;
}

fn dr_stoneNormal_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, vWPos: vec3<f32>, vWNrm: vec3<f32>) -> dr_stoneNormal_frag_FragmentOutput {
    dr_stoneNormal_frag_vWPos_1 = vWPos;
    dr_stoneNormal_frag_vWNrm_1 = vWNrm;
    dr_stoneNormal_frag_main_1(drTex0, drSampler0, drTex1, drSampler1);
    let _e31 = dr_stoneNormal_frag_drColor;
    return dr_stoneNormal_frag_FragmentOutput(_e31);
}
`},skyVertex:{uniforms:[{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vDir",type:"vec3",read:"dr_solsticeSky_vertResult.dr_solsticeSky_vert_vDir"}],wgsl:`fn dr_solsticeSky_vert(arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f) -> vec4f {
dr_solsticeSky_vert_global = dr_solsticeSky_vert_DrInputs(arg_modelViewMatrix, arg_projectionMatrix);
dr_solsticeSky_vertResult = dr_solsticeSky_vert_main(in_position);
return dr_solsticeSky_vertResult.dr_solsticeSky_vert_gl_Position;
}
var<private> dr_solsticeSky_vertResult: dr_solsticeSky_vert_VertexOutput;
struct dr_solsticeSky_vert_DrInputs {
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_solsticeSky_vert_VertexOutput {
    dr_solsticeSky_vert_vDir: vec3<f32>,
    dr_solsticeSky_vert_gl_Position: vec4<f32>,
}

var<private> dr_solsticeSky_vert_position_1: vec3<f32>;
var<private> dr_solsticeSky_vert_vDir: vec3<f32>;
var<private> dr_solsticeSky_vert_global: dr_solsticeSky_vert_DrInputs;
var<private> dr_solsticeSky_vert_gl_Position: vec4<f32>;

fn dr_solsticeSky_vert_main_1() {
    let _e6 = dr_solsticeSky_vert_position_1;
    dr_solsticeSky_vert_vDir = _e6;
    let _e8 = dr_solsticeSky_vert_global.projectionMatrix;
    let _e9 = dr_solsticeSky_vert_global.modelViewMatrix;
    let _e11 = dr_solsticeSky_vert_position_1;
    dr_solsticeSky_vert_gl_Position = ((_e8 * _e9) * vec4<f32>(_e11.x, _e11.y, _e11.z, 1f));
    return;
}

fn dr_solsticeSky_vert_main(position: vec3<f32>) -> dr_solsticeSky_vert_VertexOutput {
    dr_solsticeSky_vert_position_1 = position;
    dr_solsticeSky_vert_main_1();
    let _e11 = dr_solsticeSky_vert_vDir;
    let _e13 = dr_solsticeSky_vert_gl_Position;
    return dr_solsticeSky_vert_VertexOutput(_e11, _e13);
}
`},skyFragment:{uniforms:[{name:"uZen",type:"vec3"},{name:"uSunCol",type:"vec3"},{name:"uSunVis",type:"float"},{name:"uCloudLit",type:"vec3"},{name:"uCloudSh",type:"vec3"},{name:"uTime",type:"float"},{name:"uSunDir",type:"vec3"},{name:"uHorA",type:"vec3"},{name:"uHorB",type:"vec3"},{name:"uFogDensity",type:"float"}],textures:[{name:"uNoise",type:"sampler2D"}],inputs:[{name:"vDir",type:"vec3"}],outputs:[],wgsl:`fn dr_solsticeSky_frag(arg_uZen: vec3f, arg_uSunCol: vec3f, arg_uSunVis: f32, arg_uCloudLit: vec3f, arg_uCloudSh: vec3f, arg_uTime: f32, arg_uSunDir: vec3f, arg_uHorA: vec3f, arg_uHorB: vec3f, arg_uFogDensity: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_vDir: vec3f) -> vec4f {
dr_solsticeSky_frag_global = dr_solsticeSky_frag_DrInputs(arg_uZen, arg_uSunCol, arg_uSunVis, arg_uCloudLit, arg_uCloudSh, arg_uTime, arg_uSunDir, arg_uHorA, arg_uHorB, arg_uFogDensity);
let drResult = dr_solsticeSky_frag_main(drTex0, drSampler0, in_vDir);
return drResult.dr_solsticeSky_frag_drColor;
}
struct dr_solsticeSky_frag_DrInputs {
    uZen: vec3<f32>,
    uSunCol: vec3<f32>,
    uSunVis: f32,
    uCloudLit: vec3<f32>,
    uCloudSh: vec3<f32>,
    uTime: f32,
    uSunDir: vec3<f32>,
    uHorA: vec3<f32>,
    uHorB: vec3<f32>,
    uFogDensity: f32,
}

struct dr_solsticeSky_frag_FragmentOutput {
    dr_solsticeSky_frag_drColor: vec4<f32>,
}

var<private> dr_solsticeSky_frag_vDir_1: vec3<f32>;
var<private> dr_solsticeSky_frag_drColor: vec4<f32>;
var<private> dr_solsticeSky_frag_global: dr_solsticeSky_frag_DrInputs;



fn dr_solsticeSky_frag_horizonCol(drTex0: texture_2d<f32>, drSampler0: sampler, d: vec3<f32>) -> vec3<f32> {
    var d_1: vec3<f32>;
    var a: vec2<f32>;
    var b: vec2<f32>;
    var m: f32;

    d_1 = d;
    let _e26 = d_1;
    a = normalize((_e26.xz + vec2(0.00001f)));
    let _e33 = dr_solsticeSky_frag_global.uSunDir;
    b = normalize((_e33.xz + vec2(0.00001f)));
    let _e40 = a;
    let _e41 = b;
    m = max(dot(_e40, _e41), 0f);
    let _e46 = dr_solsticeSky_frag_global.uHorA;
    let _e47 = dr_solsticeSky_frag_global.uHorB;
    let _e48 = m;
    let _e49 = m;
    let _e51 = m;
    let _e55 = m;
    return mix(_e46, _e47, vec3((((_e48 * _e49) * _e51) * (0.35f + (0.65f * _e55)))));
}

fn dr_solsticeSky_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var d_2: vec3<f32>;
    var hor: vec3<f32>;
    var y: f32;
    var col: vec3<f32>;
    var sd: f32;
    var mu: f32;
    var cuv: vec2<f32>;
    var c1_: f32;
    var c2_: f32;
    var c3_: f32;
    var cov: f32;
    var cc: vec3<f32>;

    let _e24 = dr_solsticeSky_frag_vDir_1;
    d_2 = normalize(_e24);
    let _e27 = d_2;
    let _e28 = dr_solsticeSky_frag_horizonCol(drTex0, drSampler0, _e27);
    hor = _e28;
    let _e30 = d_2;
    y = max(_e30.y, 0f);
    let _e35 = hor;
    let _e36 = dr_solsticeSky_frag_global.uZen;
    let _e40 = y;
    col = mix(_e35, _e36, vec3((1f - exp((-4.4f * _e40)))));
    let _e47 = d_2;
    let _e48 = dr_solsticeSky_frag_global.uSunDir;
    sd = dot(_e47, _e48);
    let _e51 = sd;
    mu = max(_e51, 0f);
    let _e55 = col;
    let _e56 = dr_solsticeSky_frag_global.uSunCol;
    let _e58 = mu;
    let _e63 = mu;
    let _e69 = mu;
    let _e75 = dr_solsticeSky_frag_global.uSunVis;
    col = (_e55 + ((_e56 * (((0.13f * pow(_e58, 6f)) + (0.3f * pow(_e63, 48f))) + (0.9f * pow(_e69, 700f)))) * _e75));
    let _e78 = d_2;
    let _e80 = d_2;
    cuv = (_e78.xz / vec2((abs(_e80.y) + 0.1f)));
    let _e88 = cuv;
    let _e91 = dr_solsticeSky_frag_global.uTime;
    let _e97 = textureSample(drTex0, drSampler0, ((_e88 * 0.055f) + (_e91 * vec2<f32>(0.0011f, 0.0004f))));
    c1_ = _e97.x;
    let _e100 = cuv;
    let _e103 = dr_solsticeSky_frag_global.uTime;
    let _e110 = textureSample(drTex0, drSampler0, ((_e100 * 0.19f) - (_e103 * vec2<f32>(0.0017f, -0.0006f))));
    c2_ = _e110.y;
    let _e113 = cuv;
    let _e117 = cuv;
    let _e125 = dr_solsticeSky_frag_global.uTime;
    let _e130 = textureSample(drTex0, drSampler0, ((vec2<f32>((_e113.x * 0.03f), (_e117.y * 0.2f)) + vec2(0.3f)) + vec2((_e125 * 0.0006f))));
    c3_ = _e130.w;
    let _e135 = c1_;
    let _e138 = c2_;
    let _e147 = c3_;
    cov = ((smoothstep(0.52f, 0.82f, ((_e135 * 0.66f) + (_e138 * 0.34f))) * 0.85f) + (smoothstep(0.62f, 0.92f, _e147) * 0.3f));
    let _e153 = cov;
    let _e159 = d_2;
    cov = (clamp(_e153, 0f, 1f) * smoothstep(0f, 0.11f, _e159.y));
    let _e163 = dr_solsticeSky_frag_global.uCloudSh;
    let _e164 = dr_solsticeSky_frag_global.uCloudLit;
    let _e167 = mu;
    let _e172 = c2_;
    cc = mix(_e163, _e164, vec3(clamp(((0.3f + (0.7f * pow(_e167, 3f))) + ((_e172 - 0.5f) * 0.8f)), 0f, 1f)));
    let _e184 = col;
    let _e185 = cc;
    let _e186 = cov;
    col = mix(_e184, _e185, vec3((_e186 * 0.85f)));
    let _e191 = col;
    let _e192 = dr_solsticeSky_frag_global.uSunCol;
    let _e195 = sd;
    let _e200 = dr_solsticeSky_frag_global.uSunVis;
    let _e204 = cov;
    col = (_e191 + ((((_e192 * smoothstep(0.99993f, 0.99997f, _e195)) * 55f) * _e200) * (1f - (0.7f * _e204))));
    let _e209 = col;
    let _e210 = hor;
    let _e214 = d_2;
    col = mix(_e209, _e210, vec3(smoothstep(0f, -0.015f, _e214.y)));
    let _e219 = col;
    dr_solsticeSky_frag_drColor = vec4<f32>(_e219.x, _e219.y, _e219.z, 1f);
    return;
}

fn dr_solsticeSky_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vDir: vec3<f32>) -> dr_solsticeSky_frag_FragmentOutput {
    dr_solsticeSky_frag_vDir_1 = vDir;
    dr_solsticeSky_frag_main_1(drTex0, drSampler0);
    let _e31 = dr_solsticeSky_frag_drColor;
    return dr_solsticeSky_frag_FragmentOutput(_e31);
}
`},blade:{uniforms:[{name:"uGW",type:"vec4"},{name:"uGP",type:"vec4"},{name:"uGNear",type:"vec4"},{name:"uSplatSize",type:"float"},{name:"uHeightSize",type:"float"},{name:"uTime",type:"float"},{name:"uWind",type:"float"},{name:"uSunLow",type:"float"},{name:"uWindDir",type:"vec2"},{name:"uSunTilt",type:"vec3"},{name:"uSunDir",type:"vec3"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uNoise",type:"sampler2D"},{name:"uSplat",type:"sampler2D"},{name:"uHeightTex",type:"sampler2D"}],inputs:[{name:"aOff",type:"vec4"},{name:"aVar",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vGCol",type:"vec3",read:"dr_solsticeBlade_vertResult.dr_solsticeBlade_vert_vGCol"}],wgsl:`fn dr_solsticeBlade_vert(arg_uGW: vec4f, arg_uGP: vec4f, arg_uGNear: vec4f, arg_uSplatSize: f32, arg_uHeightSize: f32, arg_uTime: f32, arg_uWind: f32, arg_uSunLow: f32, arg_uWindDir: vec2f, arg_uSunTilt: vec3f, arg_uSunDir: vec3f, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, in_aOff: vec4f, in_aVar: vec4f, in_position: vec3f) -> vec4f {
dr_solsticeBlade_vert_global = dr_solsticeBlade_vert_DrInputs(arg_uGW, arg_uGP, arg_uGNear, arg_uSplatSize, arg_uHeightSize, arg_uTime, arg_uWind, arg_uSunLow, arg_uWindDir, arg_uSunTilt, arg_uSunDir, arg_cameraPosition);
dr_solsticeBlade_vertResult = dr_solsticeBlade_vert_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, in_aOff, in_aVar, in_position);
return dr_solsticeBlade_vertResult.dr_solsticeBlade_vert_gl_Position;
}
var<private> dr_solsticeBlade_vertResult: dr_solsticeBlade_vert_VertexOutput;
struct dr_solsticeBlade_vert_DrInputs {
    uGW: vec4<f32>,
    uGP: vec4<f32>,
    uGNear: vec4<f32>,
    uSplatSize: f32,
    uHeightSize: f32,
    uTime: f32,
    uWind: f32,
    uSunLow: f32,
    uWindDir: vec2<f32>,
    uSunTilt: vec3<f32>,
    uSunDir: vec3<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_solsticeBlade_vert_VertexOutput {
    dr_solsticeBlade_vert_vGCol: vec3<f32>,
    dr_solsticeBlade_vert_gl_Position: vec4<f32>,
}

var<private> dr_solsticeBlade_vert_aOff_1: vec4<f32>;
var<private> dr_solsticeBlade_vert_aVar_1: vec4<f32>;
var<private> dr_solsticeBlade_vert_position_1: vec3<f32>;
var<private> dr_solsticeBlade_vert_vGCol: vec3<f32>;
var<private> dr_solsticeBlade_vert_global: dr_solsticeBlade_vert_DrInputs;






var<private> dr_solsticeBlade_vert_gl_Position: vec4<f32>;

fn dr_solsticeBlade_vert_grassCol(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, dry: f32, hue: f32) -> vec3<f32> {
    var dry_1: f32;
    var hue_1: f32;
    var lush: vec3<f32>;

    dry_1 = dry;
    hue_1 = hue;
    let _e46 = hue_1;
    lush = mix(vec3<f32>(0.05f, 0.098f, 0.02f), vec3<f32>(0.085f, 0.13f, 0.03f), vec3(_e46));
    let _e50 = lush;
    let _e55 = dry_1;
    return mix(_e50, vec3<f32>(0.25f, 0.205f, 0.085f), vec3(_e55));
}

fn dr_solsticeBlade_vert_dryness(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, gL: vec4<f32>, gM: vec4<f32>, wear: f32) -> f32 {
    var gL_1: vec4<f32>;
    var gM_1: vec4<f32>;
    var wear_1: f32;

    gL_1 = gL;
    gM_1 = gM;
    wear_1 = wear;
    let _e40 = gL_1;
    let _e46 = gM_1;
    let _e55 = wear_1;
    return clamp((((((_e40.x - 0.5f) * 1f) + ((_e46.y - 0.5f) * 0.45f)) + 0.16f) + (_e55 * 0.5f)), 0f, 1f);
}

fn dr_solsticeBlade_vert_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) {
    var transformed: vec3<f32>;
    var root: vec2<f32>;
    var gsc: f32;
    var huv: vec2<f32>;
    var gh0_: f32;
    var gsp: vec4<f32>;
    var gL_2: vec4<f32>;
    var gM_2: vec4<f32>;
    var bh: f32;
    var bw: f32;
    var yaw: f32;
    var bdir: vec2<f32>;
    var tc: vec2<f32>;
    var bt: f32;
    var gust: f32;
    var rip: f32;
    var sway: f32;
    var bend: vec2<f32>;
    var bl: f32;
    var gwp: vec3<f32>;
    var gbase: vec3<f32>;
    var back: f32;
    var local: f32;
    var local_1: f32;

    let _e34 = dr_solsticeBlade_vert_position_1;
    transformed = _e34;
    let _e36 = dr_solsticeBlade_vert_global.uGW;
    let _e38 = dr_solsticeBlade_vert_aOff_1;
    let _e40 = dr_solsticeBlade_vert_global.uGW;
    let _e42 = dr_solsticeBlade_vert_global.uGW;
    let _e51 = dr_solsticeBlade_vert_global.uGW;
    root = (_e36.xy + ((fract((_e38.xy - (_e40.xy / vec2(_e42.z)))) - vec2(0.5f)) * _e51.z));
    let _e59 = root;
    let _e60 = dr_solsticeBlade_vert_global.uGW;
    let _e63 = dr_solsticeBlade_vert_global.uGW;
    gsc = (1f - smoothstep(0.36f, 0.49f, (distance(_e59, _e60.xy) / _e63.z)));
    let _e69 = gsc;
    let _e72 = dr_solsticeBlade_vert_global.uGW;
    let _e74 = dr_solsticeBlade_vert_aOff_1;
    gsc = (_e69 * smoothstep(0f, 0.07f, (_e72.w - _e74.w)));
    let _e79 = dr_solsticeBlade_vert_global.uGP;
    if (_e79.w > 0.5f) {
        let _e83 = gsc;
        let _e87 = root;
        let _e88 = dr_solsticeBlade_vert_global.uGNear;
        let _e91 = dr_solsticeBlade_vert_global.uGNear;
        let _e95 = dr_solsticeBlade_vert_global.uGNear;
        gsc = (_e83 * mix(1f, smoothstep(0.27f, 0.45f, (distance(_e87, _e88.xy) / _e91.z)), _e95.w));
    }
    let _e99 = root;
    let _e100 = dr_solsticeBlade_vert_global.uHeightSize;
    huv = ((_e99 / vec2(_e100)) + vec2(0.5f));
    let _e107 = gsc;
    let _e108 = huv;
    let _e115 = huv;
    gsc = (_e107 * (step(abs((_e108.x - 0.5f)), 0.49f) * step(abs((_e115.y - 0.5f)), 0.49f)));
    let _e124 = huv;
    let _e126 = textureSampleLevel(drTex2, drSampler2, _e124, 0f);
    gh0_ = _e126.x;
    let _e129 = root;
    let _e130 = dr_solsticeBlade_vert_global.uSplatSize;
    let _e137 = textureSampleLevel(drTex1, drSampler1, ((_e129 / vec2(_e130)) + vec2(0.5f)), 0f);
    gsp = _e137;
    let _e139 = root;
    let _e143 = textureSampleLevel(drTex0, drSampler0, (_e139 * 0.013f), 0f);
    gL_2 = _e143;
    let _e145 = root;
    let _e152 = textureSampleLevel(drTex0, drSampler0, ((_e145 * 0.11f) + vec2(0.37f)), 0f);
    gM_2 = _e152;
    let _e154 = gsc;
    let _e158 = gsp;
    let _e162 = gM_2;
    let _e174 = gsp;
    let _e181 = gsp;
    gsc = (_e154 * (((1f - smoothstep(0.3f, 0.55f, ((_e158.x * 1.15f) + ((_e162.w - 0.5f) * 0.25f)))) * (1f - smoothstep(0.25f, 0.45f, _e174.z))) * smoothstep(0.3f, 0.55f, _e181.w)));
    let _e186 = dr_solsticeBlade_vert_global.uGP;
    let _e190 = dr_solsticeBlade_vert_aVar_1;
    let _e197 = gsp;
    let _e202 = gsc;
    bh = (((_e186.x * (0.55f + (0.9f * _e190.x))) * (1f - (0.5f * _e197.y))) * _e202);
    let _e205 = dr_solsticeBlade_vert_global.uGP;
    let _e209 = dr_solsticeBlade_vert_aVar_1;
    let _e216 = gsc;
    bw = ((_e205.y * (0.7f + (0.6f * _e209.y))) * (0.4f + (0.6f * _e216)));
    let _e221 = dr_solsticeBlade_vert_aOff_1;
    yaw = (_e221.z * 6.2832f);
    let _e226 = yaw;
    let _e228 = yaw;
    bdir = vec2<f32>(cos(_e226), sin(_e228));
    let _e232 = dr_solsticeBlade_vert_global.uGP;
    if (_e232.w > 0.5f) {
        {
            let _e236 = dr_solsticeBlade_vert_global.cameraPosition;
            let _e238 = root;
            tc = normalize(((_e236.xz - _e238) + vec2(0.0001f)));
            let _e245 = tc;
            let _e248 = tc;
            let _e251 = bdir;
            bdir = normalize((vec2<f32>(-(_e245.y), _e248.x) + (_e251 * 0.35f)));
        }
    }
    let _e256 = dr_solsticeBlade_vert_position_1;
    bt = _e256.y;
    let _e261 = root;
    let _e262 = dr_solsticeBlade_vert_global.uWindDir;
    let _e266 = dr_solsticeBlade_vert_global.uTime;
    let _e270 = root;
    let _e271 = dr_solsticeBlade_vert_global.uWindDir;
    let _e276 = dr_solsticeBlade_vert_global.uTime;
    gust = (0.5f + (0.5f * sin((((dot(_e261, _e262) * 0.045f) - (_e266 * 0.6f)) + (sin(((dot(_e270, _e271.yx) * 0.07f) + (_e276 * 0.13f))) * 1.7f)))));
    let _e288 = root;
    let _e289 = dr_solsticeBlade_vert_global.uWindDir;
    let _e293 = dr_solsticeBlade_vert_global.uTime;
    let _e297 = dr_solsticeBlade_vert_aVar_1;
    rip = sin((((dot(_e288, _e289) * 0.9f) - (_e293 * 2.6f)) + (_e297.w * 1.3f)));
    let _e304 = dr_solsticeBlade_vert_global.uWind;
    let _e307 = gust;
    let _e313 = rip;
    let _e317 = dr_solsticeBlade_vert_global.uWind;
    let _e320 = dr_solsticeBlade_vert_global.uTime;
    let _e323 = dr_solsticeBlade_vert_aVar_1;
    sway = (((_e304 * (0.22f + (1f * _e307))) * (0.8f + (0.2f * _e313))) + ((_e317 * 0.1f) * sin(((_e320 * 5.3f) + (_e323.w * 6.2832f)))));
    let _e332 = bdir;
    let _e335 = bdir;
    let _e338 = dr_solsticeBlade_vert_aVar_1;
    let _e345 = dr_solsticeBlade_vert_global.uWindDir;
    let _e346 = sway;
    let _e351 = bt;
    let _e353 = bt;
    bend = (((((vec2<f32>(-(_e332.y), _e335.x) * (_e338.z - 0.5f)) * 0.55f) + ((_e345 * _e346) * 1.15f)) * _e351) * _e353);
    let _e356 = bend;
    let _e359 = bend;
    bend = (_e356 * min(1f, (0.92f / max(length(_e359), 0.0001f))));
    let _e366 = bend;
    let _e367 = bend;
    bl = dot(_e366, _e367);
    let _e370 = root;
    let _e372 = gh0_;
    let _e375 = root;
    gwp = vec3<f32>(_e370.x, (_e372 - 0.025f), _e375.y);
    let _e379 = gwp;
    let _e381 = gwp;
    let _e383 = bdir;
    let _e384 = dr_solsticeBlade_vert_position_1;
    let _e386 = bw;
    let _e388 = dr_solsticeBlade_vert_position_1;
    let _e390 = bt;
    let _e392 = bt;
    let _e394 = bh;
    let _e398 = bend;
    let _e399 = bh;
    let _e402 = (_e381.xz + ((_e383 * ((_e384.x * _e386) + (((_e388.z * _e390) * _e392) * _e394))) + (_e398 * _e399)));
    gwp.x = _e402.x;
    gwp.z = _e402.y;
    let _e408 = gwp;
    let _e410 = bt;
    let _e411 = bh;
    let _e414 = bl;
    gwp.y = (_e408.y + ((_e410 * _e411) * sqrt((1f - _e414))));
    let _e419 = gwp;
    transformed = _e419;
    let _e420 = gL_2;
    let _e421 = gM_2;
    let _e422 = gsp;
    let _e424 = dr_solsticeBlade_vert_dryness(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e420, _e421, _e422.y);
    let _e425 = dr_solsticeBlade_vert_aVar_1;
    let _e435 = gL_2;
    let _e437 = dr_solsticeBlade_vert_grassCol(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, clamp((_e424 + ((_e425.z - 0.5f) * 0.3f)), 0f, 1f), _e435.z);
    gbase = _e437;
    let _e439 = gwp;
    let _e441 = dr_solsticeBlade_vert_global.cameraPosition;
    let _e445 = dr_solsticeBlade_vert_global.uSunDir;
    back = max(dot(normalize((_e439.xz - _e441.xz)), normalize((_e445.xz + vec2(0.00001f)))), 0f);
    let _e455 = gbase;
    let _e456 = dr_solsticeBlade_vert_global.uGP;
    if (_e456.w > 0.5f) {
        local = 0.8f;
    } else {
        local = 0.7f;
    }
    let _e463 = local;
    let _e464 = dr_solsticeBlade_vert_global.uGP;
    if (_e464.w > 0.5f) {
        local_1 = 1.22f;
    } else {
        local_1 = 1.3f;
    }
    let _e471 = local_1;
    let _e472 = bt;
    let _e476 = gsp;
    let _e483 = dr_solsticeBlade_vert_global.uWind;
    let _e485 = gust;
    let _e487 = bt;
    let _e493 = back;
    let _e495 = back;
    let _e497 = bt;
    let _e499 = dr_solsticeBlade_vert_global.uSunLow;
    dr_solsticeBlade_vert_vGCol = ((((_e455 * mix(_e463, _e471, _e472)) * mix(1f, _e476.w, 0.85f)) * (1f + (((0.28f * _e483) * _e485) * _e487))) * (1f + ((((0.45f * _e493) * _e495) * _e497) * _e499)));
    let _e503 = dr_solsticeBlade_vert_vGCol;
    let _e508 = back;
    let _e510 = back;
    let _e512 = bt;
    let _e514 = bt;
    let _e516 = dr_solsticeBlade_vert_global.uSunLow;
    dr_solsticeBlade_vert_vGCol = (_e503 + (((((vec3<f32>(0.025f, 0.02f, 0f) * _e508) * _e510) * _e512) * _e514) * _e516));
    let _e520 = transformed;
    dr_solsticeBlade_vert_gl_Position = vec4<f32>(_e520.x, _e520.y, _e520.z, 1f);
    return;
}

fn dr_solsticeBlade_vert_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, aOff: vec4<f32>, aVar: vec4<f32>, position: vec3<f32>) -> dr_solsticeBlade_vert_VertexOutput {
    dr_solsticeBlade_vert_aOff_1 = aOff;
    dr_solsticeBlade_vert_aVar_1 = aVar;
    dr_solsticeBlade_vert_position_1 = position;
    dr_solsticeBlade_vert_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    let _e51 = dr_solsticeBlade_vert_vGCol;
    let _e53 = dr_solsticeBlade_vert_gl_Position;
    return dr_solsticeBlade_vert_VertexOutput(_e51, _e53);
}
`}};var pt=new WeakMap;function vt(c,I,G){pt.has(c)||pt.set(c,mt(c.wgsl));let b=ar(c,{uniforms:I});for(let D of c.inputs)b["in_"+D.name]=G[D.name]??Yt(D.name,D.type);return pt.get(c)(b)}var gt=class extends jt{setupLightingModel(I){let G=super.setupLightingModel(I),b=G.finish.bind(G);return G.finish=D=>{b(D);let{directSpecular:T,indirectSpecular:A}=D.context.reflectedLight;D.context.outgoingLight.subAssign(T.add(A).mul(this.specularScale.oneMinus()))},G}};function ir(c,I,G){let b=new gt,D={vWPos:tt,vWNrm:Qt},T=vt(we[c+"Color"],G,D).toVar("solsticeSurface"),A=vt(we[c+"Normal"],G,D).toVar("solsticeNormal");return b.name="Solstice "+c,b.vertexColors=I.vertexColors,b.colorNode=T.rgb,b.roughnessNode=T.a,b.normalNode=A.xyz,b.specularScale=A.a,b.metalness=I.metalness,b}function Er(c,I){let G=new qt({side:Ft}),b={...I,...c.u},D=er("vec3","solsticeBladeColor");return G.name="Solstice windblown grass",G.positionNode=et(()=>{let T=vt(we.blade,b,{}).toVar("solsticeBladePos");return D.assign($t(we.blade.outputs[0].read,"vec3")),T.xyz})(),G.colorNode=D,G.normalNode=Et(be(I.uSunTilt.value).add(rr(0,1,0)).normalize()),G}var en=mt(`fn solsticeSunShadow(depth:texture_depth_2d,p:vec3f,world:vec2f,scale:vec3f,pixel:vec2f)->f32 {
  let edge=1.-smoothstep(84.,126.,length(world)); if(edge<=0.){return 1.;}
  let dims=vec2i(textureDimensions(depth));
  let search=scale.xy*vec2f(.5,-.5);
  let offsets=array<vec2f,9>(vec2f(0.),vec2f(1.,0.),vec2f(-1.,0.),vec2f(0.,1.),vec2f(0.,-1.),
    vec2f(1.4142),vec2f(-1.4142),vec2f(1.4142,-1.4142),vec2f(-1.4142,1.4142));
  var sum=0.;var count=0.;
  for(var i=0;i<9;i++){
    let at=clamp(vec2i((p.xy+offsets[i]*search)*vec2f(dims)),vec2i(0),dims-1);
    let z=textureLoad(depth,at,0);if(z<p.z){sum+=z;count+=1.;}
  }
  if(count<.5){return 1.;}
  let dist=max((p.z-sum/count)*scale.z,0.);
  let radius=max(dist*.005*scale.xy,vec2f(.8)/vec2f(dims))*vec2f(1.,-1.);
  let angle=6.2832*fract(52.9829189*fract(dot(pixel,vec2f(.06711056,.00583715))));
  let rot=mat2x2f(cos(angle),sin(angle),-sin(angle),cos(angle));
  let disk=array<vec2f,12>(vec2f(-.326,-.406),vec2f(-.840,-.074),vec2f(-.696,.457),vec2f(-.203,.621),
    vec2f(.962,-.195),vec2f(.473,-.480),vec2f(.519,.767),vec2f(.185,-.893),
    vec2f(.507,.064),vec2f(.896,.412),vec2f(-.322,-.933),vec2f(-.792,-.598));
  var lit=0.;
  for(var i=0;i<12;i++){
    let at=clamp(vec2i((p.xy+rot*disk[i]*radius)*vec2f(dims)),vec2i(0),dims-1);
    lit+=step(p.z,textureLoad(depth,at,0));
  }
  return 1.-(1.-lit/12.)*edge*exp(-dist*dist/8100.);
}`);async function xn(c,I,G,b,D={}){let T=await cr(I);I.throwIfAborted();let A={shadowMap:{},capabilities:{getMaxAnisotropy:()=>c.getMaxAnisotropy()},render:De},N=fr(Xt,A,T),{scene:F,camera:ee,U:Q,sunLight:V,sky:ce}=N;ee.coordinateSystem=c.coordinateSystem;let J=new Ot(1,1,{samples:4,type:It,depthTexture:new Ut}),Z=new Zt(c,Rt(J.texture)),ue=sr(Z,Z.outputNode,D),Me=new Vt,ie=new Map([[N.groundMat,ir("ground",N.groundMat,Q)],[N.stoneMat,ir("stone",N.stoneMat,Q)],...[N.grassNear,N.grassFar].map(W=>[W.mesh.material,Er(W,Q)])]),B=lr({name:"Solstice sky",vertex:we.skyVertex,fragment:we.skyFragment},ce.material);_r(B,ce.material),B.fog=!1,ie.set(ce.material,B),F.traverse(W=>{ie.has(W.material)&&(W.material=ie.get(W.material))});let Ye=be(Q.uShadowP.value),Ke=be(Q.uSunDir.value),R=be(Q.uHorA.value,"color"),U=be(Q.uHorB.value,"color"),ve=be(Q.uFogDensity.value);F.fogNode=et(()=>{let W=tt.sub(Kt),$=W.xz.add(1e-5).normalize().dot(Ke.xz.add(1e-5).normalize()).max(0),X=it(R,U,$.pow(3).mul($.mul(.65).add(.35))),te=W.dot(W).mul(ve.mul(ve)).negate().exp();return nr(it(X,dt.rgb,te),dt.a)})(),V.shadow.autoUpdate=!1,V.shadow.filterNode=et(({depthTexture:W,shadowCoord:$})=>en({depth:Ht(W),p:$,world:tt.xz,scale:Ye,pixel:tr(ut.x,Jt.y.sub(ut.y))}));function ge(){c.getDrawingBufferSize(Me),J.setSize(Me.x,Me.y)}function De(){ge();let W=c.getRenderTarget(),$=c.toneMappingExposure,X=c.shadowMap.enabled;try{c.toneMappingExposure=A.toneMappingExposure,c.shadowMap.enabled=D.shadows??!0,V.castShadow!==c.shadowMap.enabled&&(V.castShadow=c.shadowMap.enabled,V.shadow.needsUpdate=V.castShadow),A.shadowMap.needsUpdate&&(V.shadow.needsUpdate=!0,A.shadowMap.needsUpdate=!1),c.setRenderTarget(J),c.render(F,ee),G(J,ee),c.setRenderTarget(W),ue.update(),Z.render()}finally{c.setRenderTarget(W),c.toneMappingExposure=$,c.shadowMap.enabled=X}}function Ne(){ue.dispose(),Z.dispose(),J.dispose(),N.dispose();for(let W of ie.keys())W.dispose()}try{ge(),I.throwIfAborted();let W=c.getRenderTarget(),$=c.shadowMap.enabled;try{c.shadowMap.enabled=D.shadows??!0,c.setRenderTarget(J),await c.compileAsync(F,ee)}finally{c.setRenderTarget(W),c.shadowMap.enabled=$}return I.throwIfAborted(),{camera:ee,target:J,env:{sun:V,hemi:N.hemi},render:X=>N.draw(X),dispose:Ne}}catch(W){throw Ne(),W}}export{xn as openSolstice};
