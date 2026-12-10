import{$ as O,Aa as y,F as Z,J as ye,L as we,N as m,P as Me,Q as Se,R as ke,S as Ce,T as Te,W as Y,Z as ze,ca as K,d as z,f as ge,g as ue,i as pe,ka as M,l as x,n as me,na as i,o as N,p as P,qa as Pe,r as he,ra as s,sa as U,ta as Re,ua as q,va as De,w as be,wa as B,xa as F,y as xe,ya as u,z as X}from"./shared-rjqvqdne.mjs";import{a as ie,b as ve,c as W,d as V,e as de,f as ce,g as G,h as E,j as se,k as j}from"./shared-mlbpbbgg.mjs";import"./shared-yzojsv4d.mjs";import{Dd as te,Fc as w,Hc as D,Mc as T,Uc as ne,Wc as I,_ as _e,hd as re,se as ae,ue as le,ve as fe,xe as oe,za as C}from"./shared-cu5uwfsb.mjs";var h=new G,Ye=new w,Ke=new w(1,0),$e=new w(0,1),$,Qe=z(({input:a,threshold:e,smoothWidth:_})=>{let n=ye(a.rgb),t=M(e,e.add(_),n);return m(u(0),a,t)}),Q=class extends ve{static get type(){return"BloomNode"}constructor(e,_=1,n=0,t=0){super("vec4"),this.inputNode=e,this.strength=_.isNode?_:s(_),this.radius=n.isNode?n:s(n),this.threshold=t.isNode?t:s(t),this.smoothWidth=s(.01),this._resolutionScale=.5,this.highPassFn=Qe,this._renderTargetsHorizontal=[],this._renderTargetsVertical=[],this._nMips=5,this._renderTargetBright=new T(1,1,{depthBuffer:!1,type:C}),this._renderTargetBright.texture.name="UnrealBloomPass.bright",this._renderTargetBright.texture.generateMipmaps=!1;for(let r=0;r<this._nMips;r++){let l=new T(1,1,{depthBuffer:!1,type:C});l.texture.name="UnrealBloomPass.h"+r,l.texture.generateMipmaps=!1,this._renderTargetsHorizontal.push(l);let f=new T(1,1,{depthBuffer:!1,type:C});f.texture.name="UnrealBloomPass.v"+r,f.texture.generateMipmaps=!1,this._renderTargetsVertical.push(f)}this._compositeMaterial=null,this._highPassFilterMaterial=null,this._separableBlurMaterials=[],this._textureNodeBright=i(this._renderTargetBright.texture),this._textureNodeBlur0=i(this._renderTargetsVertical[0].texture),this._textureNodeBlur1=i(this._renderTargetsVertical[1].texture),this._textureNodeBlur2=i(this._renderTargetsVertical[2].texture),this._textureNodeBlur3=i(this._renderTargetsVertical[3].texture),this._textureNodeBlur4=i(this._renderTargetsVertical[4].texture),this._textureOutput=ze(this,this._renderTargetsHorizontal[0].texture),this.updateBeforeType=ie.FRAME}getTextureNode(){return this._textureOutput}setResolutionScale(e){return this._resolutionScale=e,this}getResolutionScale(){return this._resolutionScale}setSize(e,_){let n=Math.floor(e*this._resolutionScale),t=Math.floor(_*this._resolutionScale);this._renderTargetBright.setSize(n,t);for(let r=0;r<this._nMips;r++)this._renderTargetsHorizontal[r].setSize(n,t),this._renderTargetsVertical[r].setSize(n,t),this._separableBlurMaterials[r].invSize.value.set(1/n,1/t),n=Math.floor(n/2),t=Math.floor(t/2)}updateBefore(e){let{renderer:_}=e;$=E.resetRendererState(_,$);let n=_.getDrawingBufferSize(Ye);this.setSize(n.width,n.height),_.setRenderTarget(this._renderTargetBright),h.material=this._highPassFilterMaterial,h.name="Bloom [ High Pass ]",h.render(_);let t=this._renderTargetBright;for(let r=0;r<this._nMips;r++)h.material=this._separableBlurMaterials[r],this._separableBlurMaterials[r].colorTexture.value=t.texture,this._separableBlurMaterials[r].direction.value=Ke,_.setRenderTarget(this._renderTargetsHorizontal[r]),h.name=`Bloom [ Blur Horizontal - ${r} ]`,h.render(_),this._separableBlurMaterials[r].colorTexture.value=this._renderTargetsHorizontal[r].texture,this._separableBlurMaterials[r].direction.value=$e,_.setRenderTarget(this._renderTargetsVertical[r]),h.name=`Bloom [ Blur Vertical - ${r} ]`,h.render(_),t=this._renderTargetsVertical[r];_.setRenderTarget(this._renderTargetsHorizontal[0]),h.material=this._compositeMaterial,h.name="Bloom [ Composite ]",h.render(_),E.restoreRendererState(_,$)}setup(e){this._highPassFilterMaterial=this._highPassFilterMaterial||new W,this._highPassFilterMaterial.fragmentNode=this.highPassFn({input:this.inputNode,threshold:this.threshold,smoothWidth:this.smoothWidth}).context(e.getSharedContext()),this._highPassFilterMaterial.name="Bloom_highPass",this._highPassFilterMaterial.needsUpdate=!0;let _=[6,10,14,18,22];for(let f=0;f<this._nMips;f++)this._separableBlurMaterials.push(this._getSeparableBlurMaterial(e,_[f]));let n=U([1,.8,.6,.4,.2]),t=U([new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)]),r=z(([f,o])=>{let d=X(1.2).sub(f);return m(f,d,o)}).setLayout({name:"lerpBloomFactor",type:"float",inputs:[{name:"factor",type:"float"},{name:"radius",type:"float"}]}),l=z(()=>{let f=r(n.element(0),this.radius).mul(u(t.element(0),1)).mul(this._textureNodeBlur0),o=r(n.element(1),this.radius).mul(u(t.element(1),1)).mul(this._textureNodeBlur1),d=r(n.element(2),this.radius).mul(u(t.element(2),1)).mul(this._textureNodeBlur2),v=r(n.element(3),this.radius).mul(u(t.element(3),1)).mul(this._textureNodeBlur3),g=r(n.element(4),this.radius).mul(u(t.element(4),1)).mul(this._textureNodeBlur4);return f.add(o).add(d).add(v).add(g).mul(this.strength)});return this._compositeMaterial=this._compositeMaterial||new W,this._compositeMaterial.fragmentNode=l().context(e.getSharedContext()),this._compositeMaterial.name="Bloom_comp",this._compositeMaterial.needsUpdate=!0,this._textureOutput}dispose(){for(let e=0;e<this._renderTargetsHorizontal.length;e++)this._renderTargetsHorizontal[e].dispose();for(let e=0;e<this._renderTargetsVertical.length;e++)this._renderTargetsVertical[e].dispose();this._renderTargetBright.dispose(),this._highPassFilterMaterial!==null&&this._highPassFilterMaterial.dispose(),this._compositeMaterial!==null&&this._compositeMaterial.dispose();for(let e=0;e<this._separableBlurMaterials.length;e++)this._separableBlurMaterials[e].dispose()}_getSeparableBlurMaterial(e,_){let n=[],t=_/3;for(let p=0;p<_;p++)n.push(.39894*Math.exp(-.5*p*p/(t*t))/t);let r=i(null),l=U(n),f=s(new w),o=s(new w(.5,.5)),d=Re(),v=p=>r.sample(p),g=z(()=>{let p=v(d).rgb.mul(l.element(0)).toVar();return ge({start:Z(1),end:Z(_),type:"int",condition:"<"},({i:S})=>{let k=X(S),b=l.element(S),R=o.mul(f).mul(k),L=v(d.add(R)).rgb,A=v(d.sub(R)).rgb;p.addAssign(pe(L,A).mul(b))}),u(p,1)}),c=new W;return c.fragmentNode=g().context(e.getSharedContext()),c.name="Bloom_separable",c.needsUpdate=!0,c.colorTexture=r,c.direction=o,c.invSize=f,c}},We=(a,e,_,n)=>new Q(Ce(a),e,_,n);var Je=y(`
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
}`),e_=y(`
fn particleTint(a:vec4f,b:vec4f,c:vec4f,d:vec4f,clock:f32,view:mat4x4f)->vec4f {
  let age=clock-a.w;
  let travel=select(age,(1.-exp(-d.z*age))/max(d.z,0.0001),d.z>0.0001);
  let pos=a.xyz+b.xyz*travel-vec3f(0.,0.5*d.y*age*age,0.);
  let near=smoothstep(1.,4.,-(view*vec4f(pos,1.)).z);
  return vec4f(min(c.rgb,vec3f(2.5)),c.a*(1.-smoothstep(0.55,1.,age/max(b.w,0.0001)))*near);
}`),__=y(`
fn shadeParticle(corner:vec2f, shape:f32, color:vec4f)->vec4f {
  let radius=length(corner);
  let alpha=mix(pow(max(0.,1.-radius),2.),1.-smoothstep(0.3,1.,radius),step(0.5,shape))*color.a;
  if(alpha<0.002){discard;}
  return vec4f(color.rgb,alpha);
}`);function Ve(a){let e=new V({name:"Dungeon particles",transparent:!0,depthWrite:!1,blending:a.blending}),_=x("aA","vec4"),n=x("aB","vec4"),t=x("aD","vec4"),r=x("aE","vec2"),l=s(0).onRenderUpdate(()=>a.uniforms.uTime.value),f=B(O.xy);e.vertexNode=Je({corner:f,a:_,b:n,d:t,e:r,visible:x("aVisible","float"),clock:l,view:P,projection:N});let o=q(u(e_({a:_,b:n,c:x("aC","vec4"),d:t,clock:l,view:P})));return e.fragmentNode=__({corner:q(f.mul(2)),shape:q(r.y),color:o}),e}var n_={DirectionalLight:oe,HemisphereLight:ae,PointLight:fe,SpotLight:le};function Ne(a,e){e.matrixWorld.determinantAffine||(e.matrixWorld.determinantAffine=e.matrixWorld.determinant);let _=a.library;if(e.isLight&&!_.getLightNodeClass(e.constructor)){let n=n_[e.type];n&&_.addLight(_.getLightNodeClass(n),e.constructor)}}var H={sun:{uniforms:{uTime:"float",uEnvMode:"float",uFlash:"float",uCloudSpeed:"float",uFlashDir:"vec3",uZen:"vec3",uCloudThin:"vec3",uCloudThick:"vec3",uGround:"vec3",uDeck:"vec4",uRidge:"vec4",uSunDir:"vec3",uHor:"vec3",uHorAway:"vec3",uGlow:"vec3"},wgsl:`fn gwSkyShade(dir:vec3f, noiseTex: texture_2d<f32>, noiseSampler: sampler, uTime: f32, uEnvMode: f32, uFlash: f32, uCloudSpeed: f32, uFlashDir: vec3f, uZen: vec3f, uCloudThin: vec3f, uCloudThick: vec3f, uGround: vec3f, uDeck: vec4f, uRidge: vec4f, uSunDir: vec3f, uHor: vec3f, uHorAway: vec3f, uGlow: vec3f) -> vec4f {
  gwSky_global = gwSky_Sky(uTime, uEnvMode, uFlash, uCloudSpeed, uFlashDir, uZen, uCloudThin, uCloudThick, uGround, uDeck, uRidge, uSunDir, uHor, uHorAway, uGlow);
  gwSky_vDir_1 = dir;
  gwSky_main_1(noiseTex,noiseSampler);
  return gwSky_skyColor;
}
struct gwSky_Sky {
    uTime: f32,
    uEnvMode: f32,
    uFlash: f32,
    uCloudSpeed: f32,
    uFlashDir: vec3<f32>,
    uZen: vec3<f32>,
    uCloudThin: vec3<f32>,
    uCloudThick: vec3<f32>,
    uGround: vec3<f32>,
    uDeck: vec4<f32>,
    uRidge: vec4<f32>,
    uSunDir: vec3<f32>,
    uHor: vec3<f32>,
    uHorAway: vec3<f32>,
    uGlow: vec3<f32>,
}



var<private> gwSky_skyColor: vec4<f32>;
var<private> gwSky_global: gwSky_Sky;


var<private> gwSky_vDir_1: vec3<f32>;

fn gwSky_n2_(noiseTex: texture_2d<f32>, noiseSampler: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_1 = p;
    let _e36 = p_1;
    i = floor(_e36);
    let _e39 = p_1;
    f = fract(_e39);
    let _e42 = f;
    let _e43 = f;
    let _e47 = f;
    f = ((_e42 * _e43) * (vec2(3f) - (2f * _e47)));
    let _e52 = i;
    let _e53 = f;
    let _e62 = textureSampleLevel(noiseTex, noiseSampler, (((_e52 + _e53) + vec2(0.5f)) / vec2(256f)), 0f);
    return _e62.x;
}

fn gwSky_fbm5_(noiseTex: texture_2d<f32>, noiseSampler: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_3 = p_2;
    loop {
        let _e42 = i_1;
        if !((_e42 < 5i)) {
            break;
        }
        {
            let _e49 = s;
            let _e50 = a;
            let _e51 = p_3;
            let _e52 = gwSky_n2_(noiseTex, noiseSampler, _e51);
            s = (_e49 + (_e50 * _e52));
            let _e63 = p_3;
            p_3 = ((mat2x2<f32>(vec2<f32>(1.6f, 1.2f), vec2<f32>(-1.2f, 1.6f)) * _e63) + vec2(17.3f));
            let _e68 = a;
            a = (_e68 * 0.5f);
        }
        continuing {
            let _e46 = i_1;
            i_1 = (_e46 + 1i);
        }
    }
    let _e71 = s;
    return (_e71 / 0.96875f);
}

fn gwSky_fbm3_(noiseTex: texture_2d<f32>, noiseSampler: sampler, p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a_1: f32 = 0.5f;
    var s_1: f32 = 0f;
    var i_2: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e42 = i_2;
        if !((_e42 < 3i)) {
            break;
        }
        {
            let _e49 = s_1;
            let _e50 = a_1;
            let _e51 = p_5;
            let _e52 = gwSky_n2_(noiseTex, noiseSampler, _e51);
            s_1 = (_e49 + (_e50 * _e52));
            let _e63 = p_5;
            p_5 = ((mat2x2<f32>(vec2<f32>(1.6f, 1.2f), vec2<f32>(-1.2f, 1.6f)) * _e63) + vec2(17.3f));
            let _e68 = a_1;
            a_1 = (_e68 * 0.5f);
        }
        continuing {
            let _e46 = i_2;
            i_2 = (_e46 + 1i);
        }
    }
    let _e71 = s_1;
    return (_e71 / 0.875f);
}

fn gwSky_gwToSun(noiseTex: texture_2d<f32>, noiseSampler: sampler, d: vec3<f32>) -> f32 {
    var d_1: vec3<f32>;

    d_1 = d;
    let _e36 = d_1;
    let _e42 = gwSky_global.uSunDir;
    return clamp(((dot(normalize((_e36.xz + vec2(0.00001f))), normalize(_e42.xz)) * 0.5f) + 0.5f), 0f, 1f);
}

fn gwSky_gwHorizon(noiseTex: texture_2d<f32>, noiseSampler: sampler, d_2: vec3<f32>) -> vec3<f32> {
    var d_3: vec3<f32>;
    var ts: f32;
    var c: vec3<f32>;

    d_3 = d_2;
    let _e36 = d_3;
    let _e37 = gwSky_gwToSun(noiseTex, noiseSampler, _e36);
    ts = _e37;
    let _e39 = gwSky_global.uHorAway;
    let _e40 = gwSky_global.uHorAway;
    let _e50 = ts;
    c = mix(_e39, ((_e40 * 1.22f) + vec3<f32>(0.035f, 0.022f, 0.012f)), vec3(smoothstep(0.2f, 0.75f, _e50)));
    let _e55 = c;
    let _e56 = gwSky_global.uHor;
    let _e62 = ts;
    c = mix(_e55, (_e56 * vec3<f32>(1.25f, 1.05f, 0.92f)), vec3(pow(_e62, 6f)));
    let _e67 = c;
    let _e68 = gwSky_global.uGlow;
    let _e71 = ts;
    c = mix(_e67, (_e68 * 2.6f), vec3(pow(_e71, 34f)));
    let _e76 = c;
    return _e76;
}

fn gwSky_landHeights(noiseTex: texture_2d<f32>, noiseSampler: sampler, d_4: vec3<f32>) -> vec2<f32> {
    var d_5: vec3<f32>;
    var c_1: vec2<f32>;
    var far: f32;
    var near: f32;

    d_5 = d_4;
    let _e36 = d_5;
    c_1 = normalize((_e36.xz + vec2(0.00001f)));
    let _e43 = c_1;
    let _e49 = gwSky_fbm5_(noiseTex, noiseSampler, ((_e43 * 2.3f) + vec2(11f)));
    far = _e49;
    let _e51 = far;
    let _e57 = c_1;
    let _e63 = gwSky_fbm3_(noiseTex, noiseSampler, ((_e57 * 5.2f) + vec2(3f)));
    far = ((_e51 * 0.75f) + (0.25f * (1f - abs(((2f * _e63) - 1f)))));
    let _e71 = c_1;
    let _e77 = gwSky_fbm3_(noiseTex, noiseSampler, ((_e71 * 6.5f) + vec2(40f)));
    let _e81 = c_1;
    let _e87 = gwSky_n2_(noiseTex, noiseSampler, ((_e81 * 31f) + vec2(7f)));
    near = ((_e77 * 0.8f) + (0.2f * _e87));
    let _e91 = gwSky_global.uRidge;
    let _e95 = far;
    let _e99 = gwSky_global.uRidge;
    let _e103 = near;
    return vec2<f32>((_e91.x * (0.25f + (1.25f * _e95))), (_e99.z * (0.3f + (1.1f * _e103))));
}

fn gwSky_main_1(noiseTex: texture_2d<f32>, noiseSampler: sampler) {
    var d_6: vec3<f32>;
    var h: f32;
    var mu: f32;
    var s_2: f32;
    var ts_1: f32;
    var veil: f32;
    var hc: vec3<f32>;
    var midC: vec3<f32>;
    var clearC: vec3<f32>;
    var cuv: vec2<f32>;
    var wind: vec2<f32>;
    var q: vec2<f32>;
    var warp: f32;
    var qq: vec2<f32>;
    var dens: f32;
    var ridg: f32;
    var big: f32;
    var body: f32;
    var cov: f32;
    var edge: f32;
    var rag: f32;
    var deck: f32;
    var hole: f32;
    var scud: f32;
    var sd: vec2<f32>;
    var densS: f32;
    var relief: f32;
    var thick: f32;
    var cool: vec3<f32>;
    var nearSun: f32;
    var warm: vec3<f32>;
    var rim: f32;
    var cloudC: vec3<f32>;
    var fl: f32;
    var col: vec3<f32>;
    var scudC: vec3<f32>;
    var open: f32;
    var disk: f32;
    var az: f32;
    var veilN: f32;
    var curtain: f32;
    var land: vec2<f32>;
    var eFar: f32;
    var farC: vec3<f32>;
    var snow: f32;
    var eNear: f32;
    var nearC: vec3<f32>;
    var t: f32;
    var low: vec3<f32>;

    let _e34 = gwSky_vDir_1;
    d_6 = normalize(_e34);
    let _e37 = d_6;
    h = max(_e37.y, 0f);
    let _e42 = d_6;
    let _e43 = gwSky_global.uSunDir;
    mu = dot(_e42, _e43);
    let _e46 = mu;
    s_2 = max(_e46, 0f);
    let _e50 = d_6;
    let _e51 = gwSky_gwToSun(noiseTex, noiseSampler, _e50);
    ts_1 = _e51;
    let _e53 = gwSky_global.uDeck;
    veil = _e53.w;
    let _e56 = d_6;
    let _e57 = gwSky_gwHorizon(noiseTex, noiseSampler, _e56);
    hc = _e57;
    let _e59 = gwSky_global.uZen;
    let _e65 = gwSky_global.uGlow;
    let _e71 = ts_1;
    midC = mix(((_e59 * 1.9f) + vec3(0.012f)), (_e65 * vec3<f32>(0.46f, 0.36f, 0.3f)), vec3(pow(_e71, 4f)));
    let _e77 = hc;
    let _e78 = midC;
    let _e81 = h;
    clearC = mix(_e77, _e78, vec3(smoothstep(0f, 0.15f, _e81)));
    let _e86 = clearC;
    let _e87 = gwSky_global.uZen;
    let _e90 = h;
    clearC = mix(_e86, _e87, vec3(smoothstep(0.08f, 0.5f, _e90)));
    let _e94 = clearC;
    let _e95 = gwSky_global.uGlow;
    let _e101 = s_2;
    let _e106 = s_2;
    let _e112 = s_2;
    let _e118 = s_2;
    let _e126 = veil;
    clearC = (_e94 + (((_e95 * vec3<f32>(1f, 0.86f, 0.68f)) * ((((pow(_e101, 8f) * 0.1f) + (pow(_e106, 64f) * 0.55f)) + (pow(_e112, 600f) * 3.6f)) + (pow(_e118, 6000f) * 24f))) * (1f - _e126)));
    let _e130 = d_6;
    let _e132 = h;
    cuv = ((_e130.xz / vec2((_e132 + 0.1f))) * vec2<f32>(0.7f, 0.92f));
    let _e145 = gwSky_global.uTime;
    let _e147 = gwSky_global.uCloudSpeed;
    wind = ((vec2<f32>(0.014f, 0.0095f) * _e145) * _e147);
    let _e150 = cuv;
    let _e151 = wind;
    q = (_e150 + _e151);
    let _e154 = q;
    let _e160 = wind;
    let _e164 = gwSky_fbm3_(noiseTex, noiseSampler, (((_e154 * 0.45f) + vec2(7.1f)) + (_e160 * 0.6f)));
    warp = _e164;
    let _e166 = q;
    let _e167 = warp;
    qq = (_e166 + vec2(((_e167 - 0.5f) * 1.35f)));
    let _e175 = qq;
    let _e176 = gwSky_fbm5_(noiseTex, noiseSampler, _e175);
    dens = _e176;
    let _e180 = qq;
    let _e186 = gwSky_fbm3_(noiseTex, noiseSampler, ((_e180 * 3.1f) + vec2(5f)));
    ridg = (1f - abs(((2f * _e186) - 1f)));
    let _e193 = dens;
    let _e196 = ridg;
    let _e203 = h;
    dens = ((_e193 * 0.86f) + (((_e196 - 0.6f) * 0.16f) * smoothstep(0.03f, 0.25f, _e203)));
    let _e207 = q;
    let _e213 = gwSky_n2_(noiseTex, noiseSampler, ((_e207 * 0.19f) + vec2(3.7f)));
    big = _e213;
    let _e215 = dens;
    let _e218 = big;
    let _e222 = gwSky_global.uDeck;
    body = (((_e215 * 0.74f) + (_e218 * 0.36f)) + _e222.x);
    let _e228 = body;
    cov = smoothstep(0.3f, 0.49f, _e228);
    let _e232 = gwSky_global.uDeck;
    let _e234 = ts_1;
    edge = mix(0.022f, _e232.y, pow(_e234, 1.7f));
    let _e239 = q;
    let _e245 = gwSky_n2_(noiseTex, noiseSampler, ((_e239 * 0.9f) + vec2(11f)));
    let _e250 = dens;
    rag = (((_e245 - 0.5f) * 0.16f) + ((_e250 - 0.5f) * 0.1f));
    let _e257 = edge;
    let _e260 = edge;
    let _e263 = h;
    let _e264 = rag;
    let _e266 = ts_1;
    deck = smoothstep((_e257 - 0.03f), (_e260 + 0.1f), (_e263 + (_e264 * (0.35f + _e266))));
    let _e272 = cov;
    let _e273 = deck;
    cov = (_e272 * _e273);
    let _e277 = mu;
    let _e278 = dens;
    let _e284 = big;
    let _e291 = gwSky_global.uDeck;
    hole = (smoothstep(0.958f, 0.9972f, ((_e277 + ((_e278 - 0.5f) * 0.05f)) + ((_e284 - 0.5f) * 0.022f))) * _e291.z);
    let _e295 = cov;
    let _e298 = hole;
    cov = (_e295 * (1f - (0.95f * _e298)));
    let _e304 = q;
    let _e312 = wind;
    let _e316 = gwSky_fbm3_(noiseTex, noiseSampler, (((_e304 * vec2<f32>(0.55f, 1.9f)) + vec2(31f)) + (_e312 * 2f)));
    let _e319 = deck;
    let _e321 = hole;
    let _e328 = h;
    let _e337 = mu;
    scud = ((((smoothstep(0.52f, 0.85f, _e316) * max((1f - _e319), (_e321 * 0.8f))) * smoothstep(0.02f, 0.1f, _e328)) * 0.5f) * (1f - (0.75f * smoothstep(0.985f, 0.999f, _e337))));
    let _e343 = gwSky_global.uSunDir;
    sd = normalize(_e343.xz);
    let _e347 = qq;
    let _e348 = sd;
    let _e352 = gwSky_fbm5_(noiseTex, noiseSampler, (_e347 + (_e348 * 0.22f)));
    densS = _e352;
    let _e354 = dens;
    let _e355 = densS;
    relief = clamp((((_e354 - _e355) * 4.5f) + 0.5f), 0f, 1f);
    let _e367 = body;
    thick = smoothstep(0.4f, 0.72f, _e367);
    let _e370 = gwSky_global.uCloudThin;
    let _e371 = gwSky_global.uCloudThick;
    let _e372 = thick;
    cool = mix(_e370, _e371, vec3(_e372));
    let _e376 = cool;
    let _e379 = relief;
    let _e381 = relief;
    cool = (_e376 * (0.55f + ((0.9f * _e379) * _e381)));
    let _e385 = cool;
    let _e386 = gwSky_global.uCloudThin;
    let _e390 = thick;
    cool = (_e385 + ((_e386 * 0.55f) * pow((1f - _e390), 3f)));
    let _e396 = ts_1;
    let _e399 = h;
    let _e400 = edge;
    let _e411 = s_2;
    nearSun = (((pow(_e396, 8f) * exp((-(max((_e399 - _e400), 0f)) * 5.5f))) * 0.45f) + (pow(_e411, 14f) * 0.5f));
    let _e418 = gwSky_global.uHor;
    let _e424 = nearSun;
    let _e428 = relief;
    let _e430 = relief;
    let _e432 = relief;
    let _e437 = veil;
    warm = ((((_e418 * vec3<f32>(1.25f, 0.74f, 0.44f)) * _e424) * (0.04f + (((1.5f * _e428) * _e430) * _e432))) * (1f - _e437));
    let _e441 = cov;
    let _e443 = cov;
    rim = ((_e441 * (1f - _e443)) * 4f);
    let _e449 = warm;
    let _e450 = gwSky_global.uGlow;
    let _e453 = rim;
    let _e455 = ts_1;
    let _e461 = s_2;
    let _e469 = hole;
    let _e474 = veil;
    warm = (_e449 + ((((((_e450 * 1.2f) * _e453) * pow(_e455, 6f)) * (0.1f + (1.3f * pow(_e461, 16f)))) * (1f - (0.85f * _e469))) * (1f - _e474)));
    let _e478 = warm;
    let _e479 = gwSky_global.uGlow;
    let _e480 = s_2;
    let _e485 = s_2;
    let _e491 = s_2;
    let _e500 = thick;
    let _e504 = veil;
    warm = (_e478 + (((_e479 * (((pow(_e480, 5f) * 0.38f) + (pow(_e485, 28f) * 0.9f)) + (pow(_e491, 220f) * 2.4f))) * (1f - (0.55f * _e500))) * _e504));
    let _e507 = cool;
    let _e508 = warm;
    cloudC = (_e507 + _e508);
    let _e511 = gwSky_global.uFlash;
    let _e512 = d_6;
    let _e513 = gwSky_global.uFlashDir;
    fl = (_e511 * pow(max(dot(_e512, _e513), 0f), 5f));
    let _e521 = cloudC;
    let _e526 = fl;
    let _e530 = dens;
    let _e532 = dens;
    cloudC = (_e521 + ((vec3<f32>(0.55f, 0.68f, 1f) * _e526) * (0.5f + ((3.2f * _e530) * _e532))));
    let _e537 = cloudC;
    let _e538 = hc;
    let _e541 = cloudC;
    let _e545 = h;
    cloudC = mix(_e537, ((_e538 * 0.55f) + (_e541 * 0.45f)), vec3(exp((-(_e545) * 11f))));
    let _e552 = clearC;
    let _e553 = cloudC;
    let _e554 = cov;
    col = mix(_e552, _e553, vec3((_e554 * 0.985f)));
    let _e560 = gwSky_global.uCloudThin;
    let _e563 = gwSky_global.uHor;
    let _e566 = ts_1;
    let _e571 = gwSky_global.uGlow;
    let _e572 = s_2;
    let _e579 = veil;
    scudC = (mix((_e560 * 0.62f), (_e563 * 1.1f), vec3(pow(_e566, 5f))) + (((_e571 * pow(_e572, 28f)) * 2.2f) * (1f - _e579)));
    let _e584 = col;
    let _e585 = scudC;
    let _e586 = scud;
    col = mix(_e584, _e585, vec3(_e586));
    let _e590 = cov;
    let _e595 = scud;
    open = ((1f - (_e590 * 0.92f)) * (1f - (_e595 * 0.7f)));
    let _e603 = mu;
    disk = smoothstep(0.9999f, 0.99996f, _e603);
    let _e606 = col;
    let _e611 = disk;
    let _e615 = open;
    let _e618 = gwSky_global.uEnvMode;
    let _e622 = veil;
    col = (_e606 + (((((vec3<f32>(1f, 0.78f, 0.5f) * _e611) * 90f) * _e615) * (1f - _e618)) * (1f - _e622)));
    let _e626 = d_6;
    let _e628 = d_6;
    az = atan2(_e626.z, _e628.x);
    let _e632 = az;
    let _e635 = h;
    let _e641 = gwSky_n2_(noiseTex, noiseSampler, vec2<f32>(((_e632 * 7f) + (_e635 * 2.4f)), 3f));
    let _e642 = az;
    let _e645 = h;
    let _e649 = gwSky_global.uTime;
    let _e655 = gwSky_n2_(noiseTex, noiseSampler, vec2<f32>((((_e642 * 23f) + (_e645 * 9f)) + (_e649 * 0.02f)), 9f));
    veilN = (_e641 * _e655);
    let _e660 = veilN;
    let _e664 = h;
    let _e667 = gwSky_global.uRidge;
    let _e672 = ts_1;
    curtain = (((smoothstep(0.22f, 0.6f, _e660) * smoothstep(0.3f, 0.04f, _e664)) * _e667.w) * (1f - (0.6f * pow(_e672, 4f))));
    let _e679 = col;
    let _e680 = hc;
    let _e683 = gwSky_global.uCloudThick;
    let _e687 = curtain;
    col = mix(_e679, ((_e680 * 0.5f) + (_e683 * 0.5f)), vec3((_e687 * 0.55f)));
    let _e692 = d_6;
    let _e693 = gwSky_landHeights(noiseTex, noiseSampler, _e692);
    land = _e693;
    let _e695 = land;
    let _e699 = land;
    let _e703 = d_6;
    eFar = smoothstep((_e695.x + 0.004f), (_e699.x - 0.004f), _e703.y);
    let _e707 = gwSky_global.uGround;
    let _e710 = hc;
    farC = mix((_e707 * 1.5f), _e710, vec3(0.7f));
    let _e717 = d_6;
    let _e719 = land;
    let _e724 = d_6;
    let _e728 = gwSky_n2_(noiseTex, noiseSampler, (_e724.xz * 37f));
    let _e735 = gwSky_global.uRidge;
    snow = (smoothstep(0.52f, 0.8f, ((_e717.y / max(_e719.x, 0.001f)) + ((_e728 - 0.5f) * 0.3f))) * _e735.y);
    let _e739 = farC;
    let _e740 = gwSky_global.uCloudThin;
    let _e743 = hc;
    let _e747 = snow;
    farC = mix(_e739, mix((_e740 * 1.55f), _e743, vec3(0.45f)), vec3(_e747));
    let _e750 = farC;
    let _e751 = gwSky_global.uGlow;
    let _e754 = ts_1;
    let _e759 = veil;
    farC = (_e750 + (((_e751 * 0.1f) * pow(_e754, 8f)) * (1f - _e759)));
    let _e763 = col;
    let _e764 = farC;
    let _e765 = eFar;
    col = mix(_e763, _e764, vec3(_e765));
    let _e768 = land;
    let _e772 = land;
    let _e776 = d_6;
    eNear = smoothstep((_e768.y + 0.003f), (_e772.y - 0.003f), _e776.y);
    let _e780 = gwSky_global.uGround;
    let _e781 = hc;
    nearC = mix(_e780, _e781, vec3(0.42f));
    let _e786 = col;
    let _e787 = nearC;
    let _e788 = eNear;
    col = mix(_e786, _e787, vec3(_e788));
    let _e791 = d_6;
    if (_e791.y < 0f) {
        {
            let _e795 = d_6;
            t = clamp((-(_e795.y) * 6f), 0f, 1f);
            let _e804 = gwSky_global.uGround;
            let _e805 = gwSky_global.uHor;
            let _e808 = ts_1;
            let _e812 = d_6;
            let _e819 = veil;
            low = (_e804 + ((((_e805 * 0.1f) * pow(_e808, 6f)) * exp((_e812.y * 7f))) * (1f - _e819)));
            let _e824 = nearC;
            let _e825 = low;
            let _e828 = t;
            col = mix(_e824, _e825, vec3(smoothstep(0f, 1f, _e828)));
        }
    }
    let _e832 = col;
    let _e833 = col;
    let _e837 = gwSky_global.uEnvMode;
    col = mix(_e832, min(_e833, vec3(5f)), vec3(_e837));
    let _e840 = col;
    let _e843 = max(_e840, vec3(0f));
    gwSky_skyColor = vec4<f32>(_e843.x, _e843.y, _e843.z, 1f);
    return;
}

`},moon:{uniforms:{uTime:"float",uEnvMode:"float",uFlash:"float",uCloudSpeed:"float",uFlashDir:"vec3",uZen:"vec3",uCloudThin:"vec3",uCloudThick:"vec3",uGround:"vec3",uDeck:"vec4",uRidge:"vec4",uMoon:"vec4",uMoonCol:"vec3",uDusk:"vec4",uDuskCol:"vec3",uSunDir:"vec3",uHor:"vec3",uHorAway:"vec3",uGlow:"vec3"},wgsl:`fn gwMoonShade(dir:vec3f, noiseTex: texture_2d<f32>, noiseSampler: sampler, uTime: f32, uEnvMode: f32, uFlash: f32, uCloudSpeed: f32, uFlashDir: vec3f, uZen: vec3f, uCloudThin: vec3f, uCloudThick: vec3f, uGround: vec3f, uDeck: vec4f, uRidge: vec4f, uMoon: vec4f, uMoonCol: vec3f, uDusk: vec4f, uDuskCol: vec3f, uSunDir: vec3f, uHor: vec3f, uHorAway: vec3f, uGlow: vec3f) -> vec4f {
  gwMoon_global = gwMoon_Sky(uTime, uEnvMode, uFlash, uCloudSpeed, uFlashDir, uZen, uCloudThin, uCloudThick, uGround, uDeck, uRidge, uMoon, uMoonCol, uDusk, uDuskCol, uSunDir, uHor, uHorAway, uGlow);
  gwMoon_vDir_1 = dir;
  gwMoon_main_1(noiseTex,noiseSampler);
  return gwMoon_skyColor;
}
struct gwMoon_Sky {
    uTime: f32,
    uEnvMode: f32,
    uFlash: f32,
    uCloudSpeed: f32,
    uFlashDir: vec3<f32>,
    uZen: vec3<f32>,
    uCloudThin: vec3<f32>,
    uCloudThick: vec3<f32>,
    uGround: vec3<f32>,
    uDeck: vec4<f32>,
    uRidge: vec4<f32>,
    uMoon: vec4<f32>,
    uMoonCol: vec3<f32>,
    uDusk: vec4<f32>,
    uDuskCol: vec3<f32>,
    uSunDir: vec3<f32>,
    uHor: vec3<f32>,
    uHorAway: vec3<f32>,
    uGlow: vec3<f32>,
}



var<private> gwMoon_skyColor: vec4<f32>;
var<private> gwMoon_global: gwMoon_Sky;


var<private> gwMoon_vDir_1: vec3<f32>;

fn gwMoon_n2_(noiseTex: texture_2d<f32>, noiseSampler: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_1 = p;
    let _e44 = p_1;
    i = floor(_e44);
    let _e47 = p_1;
    f = fract(_e47);
    let _e50 = f;
    let _e51 = f;
    let _e55 = f;
    f = ((_e50 * _e51) * (vec2(3f) - (2f * _e55)));
    let _e60 = i;
    let _e61 = f;
    let _e70 = textureSampleLevel(noiseTex, noiseSampler, (((_e60 + _e61) + vec2(0.5f)) / vec2(256f)), 0f);
    return _e70.x;
}

fn gwMoon_fbm5_(noiseTex: texture_2d<f32>, noiseSampler: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_3 = p_2;
    loop {
        let _e50 = i_1;
        if !((_e50 < 5i)) {
            break;
        }
        {
            let _e57 = s;
            let _e58 = a;
            let _e59 = p_3;
            let _e60 = gwMoon_n2_(noiseTex, noiseSampler, _e59);
            s = (_e57 + (_e58 * _e60));
            let _e71 = p_3;
            p_3 = ((mat2x2<f32>(vec2<f32>(1.6f, 1.2f), vec2<f32>(-1.2f, 1.6f)) * _e71) + vec2(17.3f));
            let _e76 = a;
            a = (_e76 * 0.5f);
        }
        continuing {
            let _e54 = i_1;
            i_1 = (_e54 + 1i);
        }
    }
    let _e79 = s;
    return (_e79 / 0.96875f);
}

fn gwMoon_fbm3_(noiseTex: texture_2d<f32>, noiseSampler: sampler, p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a_1: f32 = 0.5f;
    var s_1: f32 = 0f;
    var i_2: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e50 = i_2;
        if !((_e50 < 3i)) {
            break;
        }
        {
            let _e57 = s_1;
            let _e58 = a_1;
            let _e59 = p_5;
            let _e60 = gwMoon_n2_(noiseTex, noiseSampler, _e59);
            s_1 = (_e57 + (_e58 * _e60));
            let _e71 = p_5;
            p_5 = ((mat2x2<f32>(vec2<f32>(1.6f, 1.2f), vec2<f32>(-1.2f, 1.6f)) * _e71) + vec2(17.3f));
            let _e76 = a_1;
            a_1 = (_e76 * 0.5f);
        }
        continuing {
            let _e54 = i_2;
            i_2 = (_e54 + 1i);
        }
    }
    let _e79 = s_1;
    return (_e79 / 0.875f);
}

fn gwMoon_gwToSun(noiseTex: texture_2d<f32>, noiseSampler: sampler, d: vec3<f32>) -> f32 {
    var d_1: vec3<f32>;

    d_1 = d;
    let _e44 = d_1;
    let _e50 = gwMoon_global.uSunDir;
    return clamp(((dot(normalize((_e44.xz + vec2(0.00001f))), normalize(_e50.xz)) * 0.5f) + 0.5f), 0f, 1f);
}

fn gwMoon_gwHorizon(noiseTex: texture_2d<f32>, noiseSampler: sampler, d_2: vec3<f32>) -> vec3<f32> {
    var d_3: vec3<f32>;
    var ts: f32;
    var c: vec3<f32>;

    d_3 = d_2;
    let _e44 = d_3;
    let _e45 = gwMoon_gwToSun(noiseTex, noiseSampler, _e44);
    ts = _e45;
    let _e47 = gwMoon_global.uHorAway;
    let _e48 = gwMoon_global.uHorAway;
    let _e58 = ts;
    c = mix(_e47, ((_e48 * 1.22f) + vec3<f32>(0.035f, 0.022f, 0.012f)), vec3(smoothstep(0.2f, 0.75f, _e58)));
    let _e63 = c;
    let _e64 = gwMoon_global.uHor;
    let _e70 = ts;
    c = mix(_e63, (_e64 * vec3<f32>(1.25f, 1.05f, 0.92f)), vec3(pow(_e70, 6f)));
    let _e75 = c;
    let _e76 = gwMoon_global.uGlow;
    let _e79 = ts;
    c = mix(_e75, (_e76 * 2.6f), vec3(pow(_e79, 34f)));
    let _e84 = c;
    return _e84;
}

fn gwMoon_landHeights(noiseTex: texture_2d<f32>, noiseSampler: sampler, d_4: vec3<f32>) -> vec2<f32> {
    var d_5: vec3<f32>;
    var c_1: vec2<f32>;
    var far: f32;
    var near: f32;

    d_5 = d_4;
    let _e44 = d_5;
    c_1 = normalize((_e44.xz + vec2(0.00001f)));
    let _e51 = c_1;
    let _e57 = gwMoon_fbm5_(noiseTex, noiseSampler, ((_e51 * 2.3f) + vec2(11f)));
    far = _e57;
    let _e59 = far;
    let _e65 = c_1;
    let _e71 = gwMoon_fbm3_(noiseTex, noiseSampler, ((_e65 * 5.2f) + vec2(3f)));
    far = ((_e59 * 0.75f) + (0.25f * (1f - abs(((2f * _e71) - 1f)))));
    let _e79 = c_1;
    let _e85 = gwMoon_fbm3_(noiseTex, noiseSampler, ((_e79 * 6.5f) + vec2(40f)));
    let _e89 = c_1;
    let _e95 = gwMoon_n2_(noiseTex, noiseSampler, ((_e89 * 31f) + vec2(7f)));
    near = ((_e85 * 0.8f) + (0.2f * _e95));
    let _e99 = gwMoon_global.uRidge;
    let _e103 = far;
    let _e107 = gwMoon_global.uRidge;
    let _e111 = near;
    return vec2<f32>((_e99.x * (0.25f + (1.25f * _e103))), (_e107.z * (0.3f + (1.1f * _e111))));
}

fn gwMoon_main_1(noiseTex: texture_2d<f32>, noiseSampler: sampler) {
    var d_6: vec3<f32>;
    var h: f32;
    var mu: f32;
    var s_2: f32;
    var ts_1: f32;
    var veil: f32;
    var hc: vec3<f32>;
    var midC: vec3<f32>;
    var clearC: vec3<f32>;
    var mX: vec3<f32>;
    var mY: vec3<f32>;
    var mp: vec2<f32>;
    var mr: f32;
    var aa: f32;
    var mDisc: f32;
    var mare: f32;
    var face: vec3<f32>;
    var sp: vec2<f32>;
    var si: vec2<f32>;
    var sh: vec4<f32>;
    var star: f32;
    var da: f32;
    var cuv: vec2<f32>;
    var wind: vec2<f32>;
    var q: vec2<f32>;
    var warp: f32;
    var qq: vec2<f32>;
    var dens: f32;
    var ridg: f32;
    var big: f32;
    var body: f32;
    var cov: f32;
    var edge: f32;
    var rag: f32;
    var deck: f32;
    var hole: f32;
    var scud: f32;
    var sd: vec2<f32>;
    var densS: f32;
    var relief: f32;
    var thick: f32;
    var cool: vec3<f32>;
    var nearSun: f32;
    var warm: vec3<f32>;
    var rim: f32;
    var cloudC: vec3<f32>;
    var fl: f32;
    var col: vec3<f32>;
    var scudC: vec3<f32>;
    var db: f32;
    var open: f32;
    var disk: f32;
    var az: f32;
    var veilN: f32;
    var curtain: f32;
    var land: vec2<f32>;
    var eFar: f32;
    var farC: vec3<f32>;
    var snow: f32;
    var eNear: f32;
    var nearC: vec3<f32>;
    var t: f32;
    var low: vec3<f32>;

    let _e42 = gwMoon_vDir_1;
    d_6 = normalize(_e42);
    let _e45 = d_6;
    h = max(_e45.y, 0f);
    let _e50 = d_6;
    let _e51 = gwMoon_global.uSunDir;
    mu = dot(_e50, _e51);
    let _e54 = mu;
    s_2 = max(_e54, 0f);
    let _e58 = d_6;
    let _e59 = gwMoon_gwToSun(noiseTex, noiseSampler, _e58);
    ts_1 = _e59;
    let _e61 = gwMoon_global.uDeck;
    veil = _e61.w;
    let _e64 = d_6;
    let _e65 = gwMoon_gwHorizon(noiseTex, noiseSampler, _e64);
    hc = _e65;
    let _e67 = gwMoon_global.uZen;
    let _e73 = gwMoon_global.uGlow;
    let _e79 = ts_1;
    midC = mix(((_e67 * 1.9f) + vec3(0.012f)), (_e73 * vec3<f32>(0.46f, 0.36f, 0.3f)), vec3(pow(_e79, 4f)));
    let _e85 = hc;
    let _e86 = midC;
    let _e89 = h;
    clearC = mix(_e85, _e86, vec3(smoothstep(0f, 0.15f, _e89)));
    let _e94 = clearC;
    let _e95 = gwMoon_global.uZen;
    let _e98 = h;
    clearC = mix(_e94, _e95, vec3(smoothstep(0.08f, 0.5f, _e98)));
    let _e102 = clearC;
    let _e103 = gwMoon_global.uGlow;
    let _e109 = s_2;
    let _e114 = s_2;
    let _e120 = s_2;
    let _e126 = s_2;
    let _e134 = veil;
    clearC = (_e102 + (((_e103 * vec3<f32>(1f, 0.86f, 0.68f)) * ((((pow(_e109, 8f) * 0.1f) + (pow(_e114, 64f) * 0.55f)) + (pow(_e120, 600f) * 3.6f)) + (pow(_e126, 6000f) * 24f))) * (1f - _e134)));
    {
        let _e142 = gwMoon_global.uSunDir;
        mX = normalize(cross(vec3<f32>(0f, 1f, 0f), _e142));
        let _e146 = gwMoon_global.uSunDir;
        let _e147 = mX;
        mY = cross(_e146, _e147);
        let _e150 = d_6;
        let _e151 = mX;
        let _e153 = d_6;
        let _e154 = mY;
        let _e157 = gwMoon_global.uMoon;
        mp = (vec2<f32>(dot(_e150, _e151), dot(_e153, _e154)) / vec2(_e157.x));
        let _e162 = mp;
        mr = length(_e162);
        let _e165 = mr;
        let _e166 = fwidth(_e165);
        aa = ((_e166 * 1.2f) + 0.0001f);
        let _e174 = aa;
        let _e177 = aa;
        let _e179 = mr;
        let _e183 = mu;
        mDisc = ((1f - smoothstep((1f - _e174), (1f + _e177), _e179)) * step(0f, _e183));
        let _e189 = mp;
        let _e195 = gwMoon_fbm3_(noiseTex, noiseSampler, ((_e189 * 1.7f) + vec2(21f)));
        let _e199 = mp;
        let _e205 = gwMoon_n2_(noiseTex, noiseSampler, ((_e199 * 6f) + vec2(3f)));
        mare = (smoothstep(0.4f, 0.66f, _e195) * (0.6f + (0.4f * _e205)));
        let _e210 = gwMoon_global.uMoonCol;
        let _e214 = mr;
        let _e215 = mr;
        let _e226 = mare;
        face = ((_e210 * (0.74f + (0.26f * sqrt(max((1f - (_e214 * _e215)), 0f))))) * (1f - (0.46f * _e226)));
        let _e231 = clearC;
        let _e232 = gwMoon_global.uMoonCol;
        let _e233 = gwMoon_global.uMoon;
        let _e236 = s_2;
        let _e241 = s_2;
        let _e247 = s_2;
        clearC = (_e231 + ((_e232 * _e233.z) * (((pow(_e236, 40f) * 0.045f) + (pow(_e241, 300f) * 0.16f)) + (pow(_e247, 1800f) * 0.5f))));
        let _e255 = clearC;
        let _e256 = face;
        let _e257 = gwMoon_global.uMoon;
        let _e260 = mDisc;
        let _e262 = gwMoon_global.uEnvMode;
        clearC = mix(_e255, (_e256 * _e257.y), vec3((_e260 * (1f - _e262))));
        let _e267 = d_6;
        let _e269 = d_6;
        sp = ((_e267.xz / vec2((abs(_e269.y) + 0.3f))) * 38f);
        let _e279 = sp;
        si = floor(_e279);
        let _e282 = si;
        let _e290 = textureSampleLevel(noiseTex, noiseSampler, ((_e282 + vec2(0.5f)) / vec2(256f)), 0f);
        sh = _e290;
        let _e294 = sh;
        let _e299 = sp;
        let _e304 = sh;
        star = (smoothstep(0.972f, 1f, _e294.x) * smoothstep(0.16f, 0.02f, length(((fract(_e299) - vec2(0.5f)) - ((_e304.yz - vec2(0.5f)) * 0.6f)))));
        let _e316 = clearC;
        let _e321 = star;
        let _e324 = sh;
        let _e333 = d_6;
        let _e340 = mu;
        let _e345 = gwMoon_global.uEnvMode;
        clearC = (_e316 + (vec3<f32>(0.7f, 0.8f, 1f) * (((((_e321 * (0.25f + (0.75f * _e324.y))) * 0.55f) * smoothstep(0.06f, 0.3f, _e333.y)) * (1f - smoothstep(0.9f, 0.985f, _e340))) * (1f - _e345))));
        let _e350 = d_6;
        let _e356 = gwMoon_global.uDusk;
        da = clamp(((dot(normalize((_e350.xz + vec2(0.00001f))), _e356.xy) * 0.5f) + 0.5f), 0f, 1f);
        let _e367 = clearC;
        let _e368 = gwMoon_global.uDuskCol;
        let _e369 = da;
        let _e370 = gwMoon_global.uDusk;
        let _e373 = d_6;
        let _e378 = gwMoon_global.uDusk;
        clearC = (_e367 + (_e368 * (pow(_e369, _e370.w) * exp((-(max(_e373.y, 0f)) / _e378.z)))));
    }
    let _e385 = d_6;
    let _e387 = h;
    cuv = ((_e385.xz / vec2((_e387 + 0.1f))) * vec2<f32>(0.7f, 0.92f));
    let _e400 = gwMoon_global.uTime;
    let _e402 = gwMoon_global.uCloudSpeed;
    wind = ((vec2<f32>(0.014f, 0.0095f) * _e400) * _e402);
    let _e405 = cuv;
    let _e406 = wind;
    q = (_e405 + _e406);
    let _e409 = q;
    let _e415 = wind;
    let _e419 = gwMoon_fbm3_(noiseTex, noiseSampler, (((_e409 * 0.45f) + vec2(7.1f)) + (_e415 * 0.6f)));
    warp = _e419;
    let _e421 = q;
    let _e422 = warp;
    qq = (_e421 + vec2(((_e422 - 0.5f) * 1.35f)));
    let _e430 = qq;
    let _e431 = gwMoon_fbm5_(noiseTex, noiseSampler, _e430);
    dens = _e431;
    let _e435 = qq;
    let _e441 = gwMoon_fbm3_(noiseTex, noiseSampler, ((_e435 * 3.1f) + vec2(5f)));
    ridg = (1f - abs(((2f * _e441) - 1f)));
    let _e448 = dens;
    let _e451 = ridg;
    let _e458 = h;
    dens = ((_e448 * 0.86f) + (((_e451 - 0.6f) * 0.16f) * smoothstep(0.03f, 0.25f, _e458)));
    let _e462 = q;
    let _e468 = gwMoon_n2_(noiseTex, noiseSampler, ((_e462 * 0.19f) + vec2(3.7f)));
    big = _e468;
    let _e470 = dens;
    let _e473 = big;
    let _e477 = gwMoon_global.uDeck;
    body = (((_e470 * 0.74f) + (_e473 * 0.36f)) + _e477.x);
    let _e483 = body;
    cov = smoothstep(0.3f, 0.49f, _e483);
    let _e487 = gwMoon_global.uDeck;
    let _e489 = ts_1;
    edge = mix(0.022f, _e487.y, pow(_e489, 1.7f));
    let _e494 = q;
    let _e500 = gwMoon_n2_(noiseTex, noiseSampler, ((_e494 * 0.9f) + vec2(11f)));
    let _e505 = dens;
    rag = (((_e500 - 0.5f) * 0.16f) + ((_e505 - 0.5f) * 0.1f));
    let _e512 = edge;
    let _e515 = edge;
    let _e518 = h;
    let _e519 = rag;
    let _e521 = ts_1;
    deck = smoothstep((_e512 - 0.03f), (_e515 + 0.1f), (_e518 + (_e519 * (0.35f + _e521))));
    let _e527 = cov;
    let _e528 = deck;
    cov = (_e527 * _e528);
    let _e532 = mu;
    let _e533 = dens;
    let _e539 = big;
    let _e546 = gwMoon_global.uDeck;
    hole = (smoothstep(0.958f, 0.9972f, ((_e532 + ((_e533 - 0.5f) * 0.05f)) + ((_e539 - 0.5f) * 0.022f))) * _e546.z);
    let _e550 = cov;
    let _e553 = hole;
    cov = (_e550 * (1f - (0.95f * _e553)));
    let _e559 = q;
    let _e567 = wind;
    let _e571 = gwMoon_fbm3_(noiseTex, noiseSampler, (((_e559 * vec2<f32>(0.55f, 1.9f)) + vec2(31f)) + (_e567 * 2f)));
    let _e574 = deck;
    let _e576 = hole;
    let _e583 = h;
    let _e592 = mu;
    scud = ((((smoothstep(0.52f, 0.85f, _e571) * max((1f - _e574), (_e576 * 0.8f))) * smoothstep(0.02f, 0.1f, _e583)) * 0.5f) * (1f - (0.75f * smoothstep(0.985f, 0.999f, _e592))));
    let _e598 = gwMoon_global.uSunDir;
    sd = normalize(_e598.xz);
    let _e602 = qq;
    let _e603 = sd;
    let _e607 = gwMoon_fbm5_(noiseTex, noiseSampler, (_e602 + (_e603 * 0.22f)));
    densS = _e607;
    let _e609 = dens;
    let _e610 = densS;
    relief = clamp((((_e609 - _e610) * 4.5f) + 0.5f), 0f, 1f);
    let _e622 = body;
    thick = smoothstep(0.4f, 0.72f, _e622);
    let _e625 = gwMoon_global.uCloudThin;
    let _e626 = gwMoon_global.uCloudThick;
    let _e627 = thick;
    cool = mix(_e625, _e626, vec3(_e627));
    let _e631 = cool;
    let _e634 = relief;
    let _e636 = relief;
    cool = (_e631 * (0.55f + ((0.9f * _e634) * _e636)));
    let _e640 = cool;
    let _e641 = gwMoon_global.uCloudThin;
    let _e645 = thick;
    cool = (_e640 + ((_e641 * 0.55f) * pow((1f - _e645), 3f)));
    let _e651 = ts_1;
    let _e654 = h;
    let _e655 = edge;
    let _e666 = s_2;
    nearSun = (((pow(_e651, 8f) * exp((-(max((_e654 - _e655), 0f)) * 5.5f))) * 0.45f) + (pow(_e666, 14f) * 0.5f));
    let _e673 = gwMoon_global.uHor;
    let _e679 = nearSun;
    let _e683 = relief;
    let _e685 = relief;
    let _e687 = relief;
    let _e692 = veil;
    warm = ((((_e673 * vec3<f32>(1.25f, 0.74f, 0.44f)) * _e679) * (0.04f + (((1.5f * _e683) * _e685) * _e687))) * (1f - _e692));
    let _e696 = cov;
    let _e698 = cov;
    rim = ((_e696 * (1f - _e698)) * 4f);
    let _e704 = warm;
    let _e705 = gwMoon_global.uGlow;
    let _e708 = rim;
    let _e710 = ts_1;
    let _e716 = s_2;
    let _e724 = hole;
    let _e729 = veil;
    warm = (_e704 + ((((((_e705 * 1.2f) * _e708) * pow(_e710, 6f)) * (0.1f + (1.3f * pow(_e716, 16f)))) * (1f - (0.85f * _e724))) * (1f - _e729)));
    let _e733 = warm;
    let _e734 = gwMoon_global.uGlow;
    let _e735 = s_2;
    let _e740 = s_2;
    let _e746 = s_2;
    let _e755 = thick;
    let _e759 = veil;
    warm = (_e733 + (((_e734 * (((pow(_e735, 5f) * 0.38f) + (pow(_e740, 28f) * 0.9f)) + (pow(_e746, 220f) * 2.4f))) * (1f - (0.55f * _e755))) * _e759));
    let _e762 = cool;
    let _e763 = warm;
    cloudC = (_e762 + _e763);
    let _e766 = gwMoon_global.uFlash;
    let _e767 = d_6;
    let _e768 = gwMoon_global.uFlashDir;
    fl = (_e766 * pow(max(dot(_e767, _e768), 0f), 5f));
    let _e776 = cloudC;
    let _e781 = fl;
    let _e785 = dens;
    let _e787 = dens;
    cloudC = (_e776 + ((vec3<f32>(0.55f, 0.68f, 1f) * _e781) * (0.5f + ((3.2f * _e785) * _e787))));
    let _e792 = cloudC;
    let _e793 = hc;
    let _e796 = cloudC;
    let _e800 = h;
    cloudC = mix(_e792, ((_e793 * 0.55f) + (_e796 * 0.45f)), vec3(exp((-(_e800) * 11f))));
    let _e807 = clearC;
    let _e808 = cloudC;
    let _e809 = cov;
    col = mix(_e807, _e808, vec3((_e809 * 0.985f)));
    let _e815 = gwMoon_global.uCloudThin;
    let _e818 = gwMoon_global.uHor;
    let _e821 = ts_1;
    let _e826 = gwMoon_global.uGlow;
    let _e827 = s_2;
    let _e834 = veil;
    scudC = (mix((_e815 * 0.62f), (_e818 * 1.1f), vec3(pow(_e821, 5f))) + (((_e826 * pow(_e827, 28f)) * 2.2f) * (1f - _e834)));
    let _e839 = col;
    let _e840 = scudC;
    let _e841 = scud;
    col = mix(_e839, _e840, vec3(_e841));
    {
        let _e844 = d_6;
        let _e850 = gwMoon_global.uDusk;
        db = clamp(((dot(normalize((_e844.xz + vec2(0.00001f))), _e850.xy) * 0.5f) + 0.5f), 0f, 1f);
        let _e861 = col;
        let _e862 = gwMoon_global.uDuskCol;
        let _e863 = db;
        let _e864 = gwMoon_global.uDusk;
        let _e867 = d_6;
        let _e872 = gwMoon_global.uDusk;
        let _e879 = cov;
        let _e883 = relief;
        let _e889 = thick;
        col = (_e861 + (_e862 * ((((pow(_e863, _e864.w) * exp((-(max(_e867.y, 0f)) / (_e872.z * 1.15f)))) * _e879) * (0.25f + (0.65f * _e883))) * (1f - (0.55f * _e889)))));
    }
    let _e896 = cov;
    let _e901 = scud;
    open = ((1f - (_e896 * 0.92f)) * (1f - (_e901 * 0.7f)));
    let _e909 = mu;
    disk = smoothstep(0.9999f, 0.99996f, _e909);
    let _e912 = col;
    let _e917 = disk;
    let _e921 = open;
    let _e924 = gwMoon_global.uEnvMode;
    let _e928 = veil;
    col = (_e912 + (((((vec3<f32>(1f, 0.78f, 0.5f) * _e917) * 90f) * _e921) * (1f - _e924)) * (1f - _e928)));
    let _e932 = d_6;
    let _e934 = d_6;
    az = atan2(_e932.z, _e934.x);
    let _e938 = az;
    let _e941 = h;
    let _e947 = gwMoon_n2_(noiseTex, noiseSampler, vec2<f32>(((_e938 * 7f) + (_e941 * 2.4f)), 3f));
    let _e948 = az;
    let _e951 = h;
    let _e955 = gwMoon_global.uTime;
    let _e961 = gwMoon_n2_(noiseTex, noiseSampler, vec2<f32>((((_e948 * 23f) + (_e951 * 9f)) + (_e955 * 0.02f)), 9f));
    veilN = (_e947 * _e961);
    let _e966 = veilN;
    let _e970 = h;
    let _e973 = gwMoon_global.uRidge;
    let _e978 = ts_1;
    curtain = (((smoothstep(0.22f, 0.6f, _e966) * smoothstep(0.3f, 0.04f, _e970)) * _e973.w) * (1f - (0.6f * pow(_e978, 4f))));
    let _e985 = col;
    let _e986 = hc;
    let _e989 = gwMoon_global.uCloudThick;
    let _e993 = curtain;
    col = mix(_e985, ((_e986 * 0.5f) + (_e989 * 0.5f)), vec3((_e993 * 0.55f)));
    let _e998 = d_6;
    let _e999 = gwMoon_landHeights(noiseTex, noiseSampler, _e998);
    land = _e999;
    let _e1001 = land;
    let _e1005 = land;
    let _e1009 = d_6;
    eFar = smoothstep((_e1001.x + 0.004f), (_e1005.x - 0.004f), _e1009.y);
    let _e1013 = gwMoon_global.uGround;
    let _e1016 = hc;
    farC = mix((_e1013 * 1.5f), _e1016, vec3(0.7f));
    let _e1023 = d_6;
    let _e1025 = land;
    let _e1030 = d_6;
    let _e1034 = gwMoon_n2_(noiseTex, noiseSampler, (_e1030.xz * 37f));
    let _e1041 = gwMoon_global.uRidge;
    snow = (smoothstep(0.52f, 0.8f, ((_e1023.y / max(_e1025.x, 0.001f)) + ((_e1034 - 0.5f) * 0.3f))) * _e1041.y);
    let _e1045 = farC;
    let _e1046 = gwMoon_global.uCloudThin;
    let _e1049 = hc;
    let _e1053 = snow;
    farC = mix(_e1045, mix((_e1046 * 1.55f), _e1049, vec3(0.45f)), vec3(_e1053));
    let _e1056 = farC;
    let _e1057 = gwMoon_global.uGlow;
    let _e1060 = ts_1;
    let _e1065 = veil;
    farC = (_e1056 + (((_e1057 * 0.1f) * pow(_e1060, 8f)) * (1f - _e1065)));
    let _e1069 = col;
    let _e1070 = farC;
    let _e1071 = eFar;
    col = mix(_e1069, _e1070, vec3(_e1071));
    let _e1074 = land;
    let _e1078 = land;
    let _e1082 = d_6;
    eNear = smoothstep((_e1074.y + 0.003f), (_e1078.y - 0.003f), _e1082.y);
    let _e1086 = gwMoon_global.uGround;
    let _e1087 = hc;
    nearC = mix(_e1086, _e1087, vec3(0.42f));
    let _e1092 = col;
    let _e1093 = nearC;
    let _e1094 = eNear;
    col = mix(_e1092, _e1093, vec3(_e1094));
    let _e1097 = d_6;
    if (_e1097.y < 0f) {
        {
            let _e1101 = d_6;
            t = clamp((-(_e1101.y) * 6f), 0f, 1f);
            let _e1110 = gwMoon_global.uGround;
            let _e1111 = gwMoon_global.uHor;
            let _e1114 = ts_1;
            let _e1118 = d_6;
            let _e1125 = veil;
            low = (_e1110 + ((((_e1111 * 0.1f) * pow(_e1114, 6f)) * exp((_e1118.y * 7f))) * (1f - _e1125)));
            let _e1130 = nearC;
            let _e1131 = low;
            let _e1134 = t;
            col = mix(_e1130, _e1131, vec3(smoothstep(0f, 1f, _e1134)));
        }
    }
    let _e1138 = col;
    let _e1139 = col;
    let _e1143 = gwMoon_global.uEnvMode;
    col = mix(_e1138, min(_e1139, vec3(5f)), vec3(_e1143));
    let _e1146 = col;
    let _e1149 = max(_e1146, vec3(0f));
    gwMoon_skyColor = vec4<f32>(_e1149.x, _e1149.y, _e1149.z, 1f);
    return;
}

`}};var t_=y(H.sun.wgsl),a_=y(H.moon.wgsl);function l_(a){let e=a.defines.GW_MOON!==void 0,_=e?H.moon:H.sun,n=e?a_:t_,t=new V({side:a.side,depthWrite:!1,fog:!1,toneMapped:!1}),r=P.mul(u(O,0)),l=N.mul(u(r.xyz,1));t.vertexNode=u(l.xy,l.w,l.w);let f=i(a.uniforms.tNoise.value),o={dir:q(O),noiseTex:f,noiseSampler:f};for(let[d,v]of Object.entries(_.uniforms)){let g=a.uniforms[d];o[d]=s(g.value,g.value?.isColor?"color":v).onRenderUpdate(()=>g.value)}return t.fragmentNode=n(o),t}function Oe(a){let e=new ce;for(let _ of["name","side","vertexColors","transparent","alphaTest","alphaHash","opacity","blending","depthTest","depthWrite","colorWrite","fog","metalness","roughness"])e[_]=a[_];return e.color=a.color,e}function f_(a,e){let _=Oe(a),n=s(e.gwBasis.value,"mat3"),r=(e.gwMapP.value.y>.5?K:O).mul(n).mul(e.gwMapP.value.x),l=ue(Te.mul(n)).pow(8),f=l.div(we(be(l,F(1)),1e-5)),o=b=>i(b,r.zy).mul(f.x).add(i(b,r.xz).mul(f.y)).add(i(b,r.xy).mul(f.z)),d=o(e.gwT0.value),v=o(e.gwT1.value),g=s(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),c=he(g.mul(e.gwWetB.value.x).mul(m(e.gwWetA.value.z,1,M(.1,.8,Y.y))),0,1),p=s(a.color),S=a.defines?.GW_PAINT!==void 0,k=S||a.defines?.GW_EMBER!==void 0?s(0):v.a;return _.colorNode=d.rgb.mul(S?m(F(1),p,v.a):m(p,F(1),k.mul(e.gwOpt.value.x).clamp())).mul(c.mul(e.gwWetA.value.x).mul(k.oneMinus()).oneMinus()),_.roughnessNode=v.b.mul(a.roughness).mul(m(1,e.gwWetA.value.y,c)).clamp(.045,1),_.metalnessNode=k.mul(a.metalness).clamp(),_.aoNode=m(1,d.a,e.gwFx.value.z),a.defines?.GW_EMBER!==void 0&&(_.emissiveNode=F(1,.28,.04).mul(v.a).mul(e.gwFx.value.w)),_}function o_(a,e){let _=Oe(a),n=K.xz,t=s(e.gwMaskRect.value),r=i(e.gwMask.value,n.sub(t.xy).mul(t.zw).clamp()),l=e.gwTiles.value,f=n.mul(l.x),o=B(n.x.mul(.966).add(n.y.mul(.259)),n.y.mul(.966).sub(n.x.mul(.259))).mul(l.z),d=B(n.x.mul(.6).add(n.y.mul(.8)),n.y.mul(.6).sub(n.x.mul(.8))).mul(l.w),v=i(e.gwMud0.value,f),g=i(e.gwPav0.value,o),c=i(e.gwTurf0.value,d),p=M(.3,.44,r.r.add(g.a.sub(.5).mul(.46))).mul(M(.02,.14,r.r)),S=M(.36,.6,r.g.add(c.a.sub(.7).mul(.45))),k=m(S,g.a.oneMinus().mul(r.g).mul(.85),p),b=(je,Xe,Ze)=>m(m(je,Xe,p),Ze,k),R=b(i(e.gwMud1.value,f),i(e.gwPav1.value,o),i(e.gwTurf1.value,d)),L=s(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),A=M(.5,.78,r.b).mul(L);return _.colorNode=b(v.rgb,g.rgb,c.rgb).mul(A.mul(.45).oneMinus()),_.roughnessNode=m(R.b,.07,A).clamp(.045,1),_.normalNode=Pe(Y.add(F(R.r.mul(2).sub(1),0,R.g.mul(2).sub(1)).mul(A.oneMinus())).normalize()),_.aoNode=b(v.a,g.a,c.a),_}function qe(a,e){if(a.name==="gw_sky"||a.name==="gw_sky_env")return l_(a);if(a.name==="gw_ground"&&e.userData.gw?.uniforms)return o_(a,e.userData.gw.uniforms);let _=a.userData.gw?.uniforms;if(_?.gwT0&&_.gwT1)return f_(a,_)}var Fe={"1ohzk0v.dn37q9":{name:"decal",vertex:{uniforms:[{name:"uMin",type:"vec2"},{name:"uMax",type:"vec2"},{name:"uConform",type:"float"},{name:"uCenter",type:"vec2"},{name:"uYaw",type:"float"},{name:"uLift",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vLocal",type:"vec2",read:"dr_decal_vertResult.dr_decal_vert_vLocal"},{name:"vGroundXZ",type:"vec2",read:"dr_decal_vertResult.dr_decal_vert_vGroundXZ"}],wgsl:`fn dr_decal_vert(arg_uMin: vec2f, arg_uMax: vec2f, arg_uConform: f32, arg_uCenter: vec2f, arg_uYaw: f32, arg_uLift: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_decal_vert_global = dr_decal_vert_DrInputs(arg_uMin, arg_uMax, arg_uConform, arg_uCenter, arg_uYaw, arg_uLift, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_decal_vertResult = dr_decal_vert_main(in_position, in_uv);
return dr_decal_vertResult.dr_decal_vert_gl_Position;
}
var<private> dr_decal_vertResult: dr_decal_vert_VertexOutput;
struct dr_decal_vert_DrInputs {
    uMin: vec2<f32>,
    uMax: vec2<f32>,
    uConform: f32,
    uCenter: vec2<f32>,
    uYaw: f32,
    uLift: f32,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_decal_vert_VertexOutput {
    dr_decal_vert_vLocal: vec2<f32>,
    dr_decal_vert_vGroundXZ: vec2<f32>,
    dr_decal_vert_gl_Position: vec4<f32>,
}

var<private> dr_decal_vert_position_1: vec3<f32>;
var<private> dr_decal_vert_uv_1: vec2<f32>;
var<private> dr_decal_vert_vLocal: vec2<f32>;
var<private> dr_decal_vert_vGroundXZ: vec2<f32>;
var<private> dr_decal_vert_global: dr_decal_vert_DrInputs;
var<private> dr_decal_vert_gl_Position: vec4<f32>;

fn dr_decal_vert_main_1() {
    var l: vec2<f32>;
    var wp: vec4<f32>;
    var d: vec2<f32>;
    var c: f32;
    var s: f32;

    let _e24 = dr_decal_vert_global.uConform;
    if (_e24 > 0.5f) {
        {
            let _e27 = dr_decal_vert_position_1;
            let _e29 = dr_decal_vert_global.uCenter;
            d = (_e27.xz - _e29);
            let _e32 = dr_decal_vert_global.uYaw;
            c = cos(_e32);
            let _e35 = dr_decal_vert_global.uYaw;
            s = sin(_e35);
            let _e38 = d;
            let _e40 = c;
            let _e42 = d;
            let _e44 = s;
            let _e47 = d;
            let _e49 = s;
            let _e51 = d;
            let _e53 = c;
            l = vec2<f32>(((_e38.x * _e40) - (_e42.y * _e44)), ((_e47.x * _e49) + (_e51.y * _e53)));
            let _e57 = dr_decal_vert_position_1;
            let _e59 = dr_decal_vert_position_1;
            let _e61 = dr_decal_vert_global.uLift;
            let _e63 = dr_decal_vert_position_1;
            wp = vec4<f32>(_e57.x, (_e59.y + _e61), _e63.z, 1f);
        }
    } else {
        {
            let _e67 = dr_decal_vert_global.uMin;
            let _e68 = dr_decal_vert_global.uMax;
            let _e69 = dr_decal_vert_uv_1;
            l = mix(_e67, _e68, _e69);
            let _e71 = dr_decal_vert_global.modelMatrix;
            let _e72 = l;
            let _e75 = l;
            wp = (_e71 * vec4<f32>(_e72.x, 0f, _e75.y, 1f));
        }
    }
    let _e80 = wp;
    dr_decal_vert_vGroundXZ = _e80.xz;
    let _e82 = l;
    dr_decal_vert_vLocal = _e82;
    let _e84 = dr_decal_vert_global.projectionMatrix;
    let _e85 = dr_decal_vert_global.viewMatrix;
    let _e87 = wp;
    dr_decal_vert_gl_Position = ((_e84 * _e85) * _e87);
    return;
}

fn dr_decal_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_decal_vert_VertexOutput {
    dr_decal_vert_position_1 = position;
    dr_decal_vert_uv_1 = uv;
    dr_decal_vert_main_1();
    let _e31 = dr_decal_vert_vLocal;
    let _e33 = dr_decal_vert_vGroundXZ;
    let _e35 = dr_decal_vert_gl_Position;
    return dr_decal_vert_VertexOutput(_e31, _e33, _e35);
}
`},fragment:{uniforms:[{name:"uMin",type:"vec2"},{name:"uMax",type:"vec2"},{name:"uKind",type:"int"},{name:"uShape",type:"vec4"},{name:"uStyle",type:"int"},{name:"uColor",type:"vec3"},{name:"uRim",type:"vec3"},{name:"uProgress",type:"float"},{name:"uAlpha",type:"float"},{name:"uTime",type:"float"},{name:"uPattern",type:"float"},{name:"uSeed",type:"float"},{name:"uHostile",type:"float"},{name:"uSeverity",type:"float"},{name:"uPips",type:"float"},{name:"uFlash",type:"float"},{name:"uFill",type:"float"},{name:"uMotion",type:"float"},{name:"uRankRims",type:"float"},{name:"uProfile",type:"vec3"},{name:"uInkGain",type:"float"},{name:"uVerb",type:"int"},{name:"uSecondary",type:"int"},{name:"uUrgent",type:"float"},{name:"uGapEnd",type:"float"},{name:"uMaskCount",type:"int"},{name:"uExtraRisk",type:"float"},{name:"uMasks",type:"vec4",count:12},{name:"uSizes",type:"vec4",count:12},{name:"uLow",type:"float"}],textures:[],inputs:[{name:"vLocal",type:"vec2"},{name:"vGroundXZ",type:"vec2"}],outputs:[],wgsl:`fn dr_decal_frag(arg_uMin: vec2f, arg_uMax: vec2f, arg_uKind: i32, arg_uShape: vec4f, arg_uStyle: i32, arg_uColor: vec3f, arg_uRim: vec3f, arg_uProgress: f32, arg_uAlpha: f32, arg_uTime: f32, arg_uPattern: f32, arg_uSeed: f32, arg_uHostile: f32, arg_uSeverity: f32, arg_uPips: f32, arg_uFlash: f32, arg_uFill: f32, arg_uMotion: f32, arg_uRankRims: f32, arg_uProfile: vec3f, arg_uInkGain: f32, arg_uVerb: i32, arg_uSecondary: i32, arg_uUrgent: f32, arg_uGapEnd: f32, arg_uMaskCount: i32, arg_uExtraRisk: f32, arg_uMasks_0: vec4f, arg_uMasks_1: vec4f, arg_uMasks_2: vec4f, arg_uMasks_3: vec4f, arg_uMasks_4: vec4f, arg_uMasks_5: vec4f, arg_uMasks_6: vec4f, arg_uMasks_7: vec4f, arg_uMasks_8: vec4f, arg_uMasks_9: vec4f, arg_uMasks_10: vec4f, arg_uMasks_11: vec4f, arg_uSizes_0: vec4f, arg_uSizes_1: vec4f, arg_uSizes_2: vec4f, arg_uSizes_3: vec4f, arg_uSizes_4: vec4f, arg_uSizes_5: vec4f, arg_uSizes_6: vec4f, arg_uSizes_7: vec4f, arg_uSizes_8: vec4f, arg_uSizes_9: vec4f, arg_uSizes_10: vec4f, arg_uSizes_11: vec4f, arg_uLow: f32, in_vLocal: vec2f, in_vGroundXZ: vec2f) -> vec4f {
dr_decal_frag_global = dr_decal_frag_DrInputs(arg_uMin, arg_uMax, arg_uKind, arg_uShape, arg_uStyle, arg_uColor, arg_uRim, arg_uProgress, arg_uAlpha, arg_uTime, arg_uPattern, arg_uSeed, arg_uHostile, arg_uSeverity, arg_uPips, arg_uFlash, arg_uFill, arg_uMotion, arg_uRankRims, arg_uProfile, arg_uInkGain, arg_uVerb, arg_uSecondary, arg_uUrgent, arg_uGapEnd, arg_uMaskCount, arg_uExtraRisk, array<vec4f,12>(arg_uMasks_0, arg_uMasks_1, arg_uMasks_2, arg_uMasks_3, arg_uMasks_4, arg_uMasks_5, arg_uMasks_6, arg_uMasks_7, arg_uMasks_8, arg_uMasks_9, arg_uMasks_10, arg_uMasks_11), array<vec4f,12>(arg_uSizes_0, arg_uSizes_1, arg_uSizes_2, arg_uSizes_3, arg_uSizes_4, arg_uSizes_5, arg_uSizes_6, arg_uSizes_7, arg_uSizes_8, arg_uSizes_9, arg_uSizes_10, arg_uSizes_11), arg_uLow);
let drResult = dr_decal_frag_main(in_vLocal, in_vGroundXZ);
return drResult.dr_decal_frag_drColor;
}
struct dr_decal_frag_DrInputs {
    uMin: vec2<f32>,
    uMax: vec2<f32>,
    uKind: i32,
    uShape: vec4<f32>,
    uStyle: i32,
    uColor: vec3<f32>,
    uRim: vec3<f32>,
    uProgress: f32,
    uAlpha: f32,
    uTime: f32,
    uPattern: f32,
    uSeed: f32,
    uHostile: f32,
    uSeverity: f32,
    uPips: f32,
    uFlash: f32,
    uFill: f32,
    uMotion: f32,
    uRankRims: f32,
    uProfile: vec3<f32>,
    uInkGain: f32,
    uVerb: i32,
    uSecondary: i32,
    uUrgent: f32,
    uGapEnd: f32,
    uMaskCount: i32,
    uExtraRisk: f32,
    uMasks: array<vec4<f32>, 12>,
    uSizes: array<vec4<f32>, 12>,
    uLow: f32,
}

struct dr_decal_frag_FragmentOutput {
    dr_decal_frag_drColor: vec4<f32>,
}

var<private> dr_decal_frag_vLocal_1: vec2<f32>;
var<private> dr_decal_frag_vGroundXZ_1: vec2<f32>;
var<private> dr_decal_frag_drColor: vec4<f32>;
var<private> dr_decal_frag_global: dr_decal_frag_DrInputs;

fn dr_decal_frag_riskAt(world: vec2<f32>, pad: f32) -> f32 {
    var world_1: vec2<f32>;
    var pad_1: f32;
    var risk: f32;
    var i: i32 = 0i;
    var m: vec4<f32>;
    var s: vec4<f32>;
    var v: vec2<f32>;
    var q: vec2<f32>;
    var dist: f32;
    var hit: bool;

    world_1 = world;
    pad_1 = pad;
    let _e67 = dr_decal_frag_global.uExtraRisk;
    risk = _e67;
    loop {
        let _e71 = i;
        if !((_e71 < 12i)) {
            break;
        }
        {
            let _e78 = i;
            let _e79 = dr_decal_frag_global.uMaskCount;
            if (_e78 >= _e79) {
                break;
            }
            let _e81 = i;
            let _e83 = dr_decal_frag_global.uMasks[_e81];
            m = _e83;
            let _e85 = i;
            let _e87 = dr_decal_frag_global.uSizes[_e85];
            s = _e87;
            let _e89 = world_1;
            let _e90 = m;
            v = (_e89 - _e90.xy);
            let _e94 = v;
            let _e95 = m;
            let _e97 = m;
            let _e102 = v;
            let _e103 = m;
            q = vec2<f32>(dot(_e94, vec2<f32>(_e95.w, -(_e97.z))), dot(_e102, _e103.zw));
            let _e108 = q;
            dist = length(_e108);
            hit = false;
            let _e113 = s;
            if (_e113.x < 0.5f) {
                let _e117 = dist;
                let _e118 = s;
                let _e120 = pad_1;
                hit = (_e117 <= (_e118.y + _e120));
            } else {
                let _e123 = s;
                if (_e123.x < 1.5f) {
                    let _e127 = dist;
                    let _e128 = s;
                    let _e130 = pad_1;
                    let _e133 = dist;
                    let _e134 = s;
                    let _e136 = pad_1;
                    hit = ((_e127 <= (_e128.z + _e130)) && (_e133 >= (_e134.y - _e136)));
                } else {
                    let _e140 = s;
                    if (_e140.x < 2.5f) {
                        let _e144 = dist;
                        let _e145 = s;
                        let _e147 = pad_1;
                        let _e150 = dist;
                        let _e151 = pad_1;
                        let _e153 = q;
                        let _e155 = q;
                        let _e159 = s;
                        let _e162 = pad_1;
                        let _e164 = dist;
                        hit = ((_e144 <= (_e145.y + _e147)) && ((_e150 <= _e151) || (abs(atan2(_e153.x, _e155.y)) <= (_e159.z + asin(min(1f, (_e162 / max(0.001f, _e164))))))));
                    } else {
                        let _e173 = q;
                        let _e175 = pad_1;
                        let _e178 = q;
                        let _e180 = s;
                        let _e182 = pad_1;
                        let _e186 = q;
                        let _e189 = s;
                        let _e193 = pad_1;
                        hit = (((_e173.y >= -(_e175)) && (_e178.y <= (_e180.y + _e182))) && (abs(_e186.x) <= ((_e189.z * 0.5f) + _e193)));
                    }
                }
            }
            let _e197 = hit;
            if _e197 {
                let _e198 = risk;
                let _e199 = s;
                risk = min(_e198, _e199.w);
            }
        }
        continuing {
            let _e75 = i;
            i = (_e75 + 1i);
        }
    }
    let _e202 = risk;
    return _e202;
}

fn dr_decal_frag_h21_(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e65 = p_1;
    p_1 = fract((_e65 * vec2<f32>(123.34f, 456.21f)));
    let _e71 = p_1;
    let _e72 = p_1;
    let _e73 = p_1;
    p_1 = (_e71 + vec2(dot(_e72, (_e73 + vec2(45.32f)))));
    let _e80 = p_1;
    let _e82 = p_1;
    return fract((_e80.x * _e82.y));
}

fn dr_decal_frag_vnoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i_1: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e65 = p_3;
    i_1 = floor(_e65);
    let _e68 = p_3;
    f = fract(_e68);
    let _e71 = f;
    let _e72 = f;
    let _e76 = f;
    u = ((_e71 * _e72) * (vec2(3f) - (2f * _e76)));
    let _e82 = i_1;
    let _e83 = dr_decal_frag_h21_(_e82);
    let _e84 = i_1;
    let _e89 = dr_decal_frag_h21_((_e84 + vec2<f32>(1f, 0f)));
    let _e90 = u;
    let _e93 = i_1;
    let _e98 = dr_decal_frag_h21_((_e93 + vec2<f32>(0f, 1f)));
    let _e99 = i_1;
    let _e104 = dr_decal_frag_h21_((_e99 + vec2<f32>(1f, 1f)));
    let _e105 = u;
    let _e108 = u;
    return mix(mix(_e83, _e89, _e90.x), mix(_e98, _e104, _e105.x), _e108.y);
}

fn dr_decal_frag_fbm(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a: f32 = 0.5f;
    var s_1: f32 = 0f;
    var i_2: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e71 = i_2;
        if !((_e71 < 4i)) {
            break;
        }
        {
            let _e78 = s_1;
            let _e79 = a;
            let _e80 = p_5;
            let _e81 = dr_decal_frag_vnoise(_e80);
            s_1 = (_e78 + (_e79 * _e81));
            let _e84 = p_5;
            p_5 = ((_e84 * 2.03f) + vec2(17.1f));
            let _e90 = a;
            a = (_e90 * 0.5f);
        }
        continuing {
            let _e75 = i_2;
            i_2 = (_e75 + 1i);
        }
    }
    let _e93 = s_1;
    return _e93;
}

fn dr_decal_frag_ridged(p_6: vec2<f32>) -> f32 {
    var p_7: vec2<f32>;

    p_7 = p_6;
    let _e66 = p_7;
    let _e67 = dr_decal_frag_vnoise(_e66);
    return (1f - abs(((_e67 * 2f) - 1f)));
}

fn dr_decal_frag_cinderBed(p_8: vec2<f32>, clock: f32) -> vec2<f32> {
    var p_9: vec2<f32>;
    var clock_1: f32;
    var wp: vec2<f32>;
    var warp: vec2<f32>;
    var q_1: vec2<f32>;
    var field: f32;
    var crack: f32;
    var speck: f32;

    p_9 = p_8;
    clock_1 = clock;
    let _e67 = p_9;
    wp = (_e67 * 0.93f);
    let _e71 = wp;
    let _e74 = dr_decal_frag_vnoise((_e71 * 0.5f));
    let _e75 = wp;
    let _e82 = dr_decal_frag_vnoise(((_e75.yx * 0.5f) + vec2(11.3f)));
    warp = (vec2<f32>(_e74, _e82) * 1.65f);
    let _e87 = wp;
    let _e88 = warp;
    q_1 = (_e87 + _e88);
    let _e91 = q_1;
    let _e92 = dr_decal_frag_vnoise(_e91);
    let _e95 = q_1;
    let _e101 = dr_decal_frag_vnoise(((_e95 * 2.13f) + vec2(7.1f)));
    field = ((((_e92 * 0.73f) + (_e101 * 0.27f)) * 2f) - 1f);
    let _e113 = field;
    let _e114 = fwidth(_e113);
    let _e116 = field;
    crack = (1f - smoothstep(0.018f, (0.12f + _e114), abs(_e116)));
    let _e121 = p_9;
    let _e124 = clock_1;
    let _e130 = dr_decal_frag_vnoise(((_e121 * 6.2f) + vec2<f32>((_e124 * 0.18f), 31.7f)));
    speck = _e130;
    let _e132 = crack;
    let _e133 = speck;
    return vec2<f32>(_e132, pow(_e133, 9f));
}

fn dr_decal_frag_pressureWake(d: f32, front: f32) -> f32 {
    var d_1: f32;
    var front_1: f32;
    var w: f32;
    var wave: f32;
    var wake: f32;

    d_1 = d;
    front_1 = front;
    let _e69 = front_1;
    w = mix(0.08f, 0.028f, _e69);
    let _e73 = w;
    let _e74 = w;
    let _e77 = d_1;
    let _e78 = front_1;
    wave = (1f - smoothstep(_e73, (_e74 + 0.07f), abs((_e77 - _e78))));
    let _e84 = front_1;
    let _e87 = front_1;
    let _e88 = d_1;
    let _e90 = d_1;
    let _e91 = front_1;
    wake = ((smoothstep((_e84 - 0.35f), _e87, _e88) * step(_e90, _e91)) * 0.22f);
    let _e97 = wave;
    let _e98 = wake;
    let _e101 = front_1;
    return ((_e97 + _e98) / (0.55f + _e101));
}

fn dr_decal_frag_ribbonProfile(t: f32, side: f32, seed: f32, clock_2: f32) -> vec3<f32> {
    var t_1: f32;
    var side_1: f32;
    var seed_1: f32;
    var clock_3: f32;
    var v_1: f32;
    var field_1: f32;
    var wisp: f32;
    var fill: f32;
    var edge: f32;
    var ends: f32;

    t_1 = t;
    side_1 = side;
    seed_1 = seed;
    clock_3 = clock_2;
    let _e71 = side_1;
    v_1 = abs(_e71);
    let _e74 = t_1;
    let _e77 = clock_3;
    let _e81 = side_1;
    let _e84 = seed_1;
    let _e89 = dr_decal_frag_vnoise(vec2<f32>(((_e74 * 5.4f) - (_e77 * 0.64f)), ((_e81 * 1.8f) + (_e84 * 9.1f))));
    field_1 = _e89;
    let _e95 = field_1;
    wisp = mix(0.43f, 1f, smoothstep(0.15f, 0.78f, _e95));
    let _e101 = v_1;
    fill = pow(max(0f, (1f - _e101)), 0.72f);
    let _e109 = v_1;
    let _e114 = v_1;
    edge = (smoothstep(0.5f, 0.83f, _e109) * (1f - smoothstep(0.83f, 1f, _e114)));
    let _e121 = t_1;
    let _e126 = t_1;
    ends = (smoothstep(0f, 0.075f, _e121) * smoothstep(0f, 0.095f, (1f - _e126)));
    let _e131 = fill;
    let _e132 = edge;
    let _e135 = fill;
    let _e139 = edge;
    let _e142 = wisp;
    let _e144 = ends;
    return vec3<f32>(_e131, _e132, ((((0.21f + (0.61f * _e135)) + (0.37f * _e139)) * _e142) * _e144));
}

fn dr_decal_frag_petalVeins(u_1: f32, v_2: f32) -> f32 {
    var u_2: f32;
    var v_3: f32;
    var rib: f32;
    var lat: f32;

    u_2 = u_1;
    v_3 = v_2;
    let _e70 = v_3;
    rib = (1f - smoothstep(0f, 0.1f, abs(_e70)));
    let _e75 = u_2;
    let _e78 = v_3;
    lat = (abs((fract(((_e75 * 6f) + (abs(_e78) * 1.4f))) - 0.5f)) * 2f);
    let _e93 = lat;
    let _e98 = u_2;
    let _e104 = u_2;
    lat = (((1f - smoothstep(0.015f, 0.19f, _e93)) * smoothstep(0f, 0.14f, _e98)) * (1f - smoothstep(0.76f, 1f, _e104)));
    let _e108 = rib;
    let _e111 = lat;
    let _e117 = v_3;
    return ((_e108 * 0.8f) + ((_e111 * 0.62f) * (1f - smoothstep(0.5f, 0.95f, abs(_e117)))));
}

fn dr_decal_frag_linearZoneBand(d_2: f32, uRadius: f32, uBoundary: f32) -> vec3<f32> {
    var d_3: f32;
    var uRadius_1: f32;
    var uBoundary_1: f32;
    var uBias: f32 = 0f;
    var uSoftness: f32 = 0.008f;
    var uLiner: f32 = 0.012f;
    var outer: f32;
    var inner: f32;
    var aa: f32;
    var band: f32;
    var liner: f32;
    var interior: f32;

    d_3 = d_2;
    uRadius_1 = uRadius;
    uBoundary_1 = uBoundary;
    let _e75 = uRadius_1;
    let _e76 = uBoundary_1;
    let _e77 = uBias;
    outer = (_e75 + (_e76 * _e77));
    let _e82 = uRadius_1;
    let _e83 = uBoundary_1;
    let _e85 = uBias;
    inner = max(0.01f, (_e82 - (_e83 * (1f - _e85))));
    let _e91 = d_3;
    let _e92 = fwidth(_e91);
    let _e93 = uSoftness;
    aa = (_e92 + _e93);
    let _e96 = outer;
    let _e97 = aa;
    let _e99 = outer;
    let _e100 = aa;
    let _e102 = d_3;
    let _e104 = inner;
    let _e105 = aa;
    let _e107 = inner;
    let _e108 = aa;
    let _e110 = d_3;
    band = (smoothstep((_e96 + _e97), (_e99 - _e100), _e102) * smoothstep((_e104 - _e105), (_e107 + _e108), _e110));
    let _e115 = uLiner;
    let _e116 = uLiner;
    let _e117 = aa;
    let _e119 = d_3;
    let _e120 = inner;
    liner = (1f - smoothstep(_e115, (_e116 + _e117), abs((_e119 - _e120))));
    let _e126 = inner;
    let _e127 = aa;
    let _e129 = inner;
    let _e130 = aa;
    let _e132 = d_3;
    interior = smoothstep((_e126 + _e127), (_e129 - _e130), _e132);
    let _e135 = band;
    let _e136 = liner;
    let _e137 = interior;
    return vec3<f32>(_e135, _e136, _e137);
}

fn dr_decal_frag_sdBox(p_10: vec2<f32>, b: vec2<f32>) -> f32 {
    var p_11: vec2<f32>;
    var b_1: vec2<f32>;
    var d_4: vec2<f32>;

    p_11 = p_10;
    b_1 = b;
    let _e67 = p_11;
    let _e69 = b_1;
    d_4 = (abs(_e67) - _e69);
    let _e72 = d_4;
    let _e77 = d_4;
    let _e79 = d_4;
    return (length(max(_e72, vec2(0f))) + min(max(_e77.x, _e79.y), 0f));
}

fn dr_decal_frag_sdTriangle(p_12: vec2<f32>, p0_: vec2<f32>, p1_: vec2<f32>, p2_: vec2<f32>) -> f32 {
    var p_13: vec2<f32>;
    var p0_1: vec2<f32>;
    var p1_1: vec2<f32>;
    var p2_1: vec2<f32>;
    var e0_: vec2<f32>;
    var e1_: vec2<f32>;
    var e2_: vec2<f32>;
    var v0_: vec2<f32>;
    var v1_: vec2<f32>;
    var v2_: vec2<f32>;
    var pq0_: vec2<f32>;
    var pq1_: vec2<f32>;
    var pq2_: vec2<f32>;
    var s_2: f32;
    var d_5: vec2<f32>;

    p_13 = p_12;
    p0_1 = p0_;
    p1_1 = p1_;
    p2_1 = p2_;
    let _e71 = p1_1;
    let _e72 = p0_1;
    e0_ = (_e71 - _e72);
    let _e75 = p2_1;
    let _e76 = p1_1;
    e1_ = (_e75 - _e76);
    let _e79 = p0_1;
    let _e80 = p2_1;
    e2_ = (_e79 - _e80);
    let _e83 = p_13;
    let _e84 = p0_1;
    v0_ = (_e83 - _e84);
    let _e87 = p_13;
    let _e88 = p1_1;
    v1_ = (_e87 - _e88);
    let _e91 = p_13;
    let _e92 = p2_1;
    v2_ = (_e91 - _e92);
    let _e95 = v0_;
    let _e96 = e0_;
    let _e97 = v0_;
    let _e98 = e0_;
    let _e100 = e0_;
    let _e101 = e0_;
    pq0_ = (_e95 - (_e96 * clamp((dot(_e97, _e98) / dot(_e100, _e101)), 0f, 1f)));
    let _e110 = v1_;
    let _e111 = e1_;
    let _e112 = v1_;
    let _e113 = e1_;
    let _e115 = e1_;
    let _e116 = e1_;
    pq1_ = (_e110 - (_e111 * clamp((dot(_e112, _e113) / dot(_e115, _e116)), 0f, 1f)));
    let _e125 = v2_;
    let _e126 = e2_;
    let _e127 = v2_;
    let _e128 = e2_;
    let _e130 = e2_;
    let _e131 = e2_;
    pq2_ = (_e125 - (_e126 * clamp((dot(_e127, _e128) / dot(_e130, _e131)), 0f, 1f)));
    let _e140 = e0_;
    let _e142 = e2_;
    let _e145 = e0_;
    let _e147 = e2_;
    s_2 = sign(((_e140.x * _e142.y) - (_e145.y * _e147.x)));
    let _e153 = pq0_;
    let _e154 = pq0_;
    let _e156 = s_2;
    let _e157 = v0_;
    let _e159 = e0_;
    let _e162 = v0_;
    let _e164 = e0_;
    let _e170 = pq1_;
    let _e171 = pq1_;
    let _e173 = s_2;
    let _e174 = v1_;
    let _e176 = e1_;
    let _e179 = v1_;
    let _e181 = e1_;
    let _e188 = pq2_;
    let _e189 = pq2_;
    let _e191 = s_2;
    let _e192 = v2_;
    let _e194 = e2_;
    let _e197 = v2_;
    let _e199 = e2_;
    d_5 = min(min(vec2<f32>(dot(_e153, _e154), (_e156 * ((_e157.x * _e159.y) - (_e162.y * _e164.x)))), vec2<f32>(dot(_e170, _e171), (_e173 * ((_e174.x * _e176.y) - (_e179.y * _e181.x))))), vec2<f32>(dot(_e188, _e189), (_e191 * ((_e192.x * _e194.y) - (_e197.y * _e199.x)))));
    let _e207 = d_5;
    let _e211 = d_5;
    return (-(sqrt(_e207.x)) * sign(_e211.y));
}

fn dr_decal_frag_linearAimArrow(p_14: vec2<f32>, uLength: f32, uShaftWidth: f32, uHeadLength: f32, uHeadWidth: f32, uEdge: f32) -> vec2<f32> {
    var p_15: vec2<f32>;
    var uLength_1: f32;
    var uShaftWidth_1: f32;
    var uHeadLength_1: f32;
    var uHeadWidth_1: f32;
    var uEdge_1: f32;
    var uStart: f32 = 0f;
    var uRound: f32 = 0f;
    var uSoftness_1: f32 = 0.008f;
    var length: f32;
    var headLen: f32;
    var headBase: f32;
    var shaft: f32;
    var head: f32;
    var d_6: f32;
    var aa_1: f32;
    var body: f32;
    var outline: f32;

    p_15 = p_14;
    uLength_1 = uLength;
    uShaftWidth_1 = uShaftWidth;
    uHeadLength_1 = uHeadLength;
    uHeadWidth_1 = uHeadWidth;
    uEdge_1 = uEdge;
    let _e81 = uLength_1;
    let _e82 = uStart;
    length = max(_e81, (_e82 + 0.05f));
    let _e87 = uHeadLength_1;
    let _e88 = length;
    let _e89 = uStart;
    headLen = min(_e87, (_e88 - _e89));
    let _e93 = length;
    let _e94 = headLen;
    headBase = (_e93 - _e94);
    let _e97 = p_15;
    let _e99 = uStart;
    let _e100 = headBase;
    let _e106 = uShaftWidth_1;
    let _e108 = headBase;
    let _e109 = uStart;
    let _e115 = dr_decal_frag_sdBox((_e97 - vec2<f32>(0f, ((_e99 + _e100) * 0.5f))), vec2<f32>(_e106, max(0.001f, ((_e108 - _e109) * 0.5f))));
    shaft = _e115;
    let _e117 = p_15;
    let _e118 = uHeadWidth_1;
    let _e120 = headBase;
    let _e122 = uHeadWidth_1;
    let _e123 = headBase;
    let _e126 = length;
    let _e128 = dr_decal_frag_sdTriangle(_e117, vec2<f32>(-(_e118), _e120), vec2<f32>(_e122, _e123), vec2<f32>(0f, _e126));
    head = _e128;
    let _e130 = shaft;
    let _e131 = head;
    let _e133 = uRound;
    d_6 = (min(_e130, _e131) - _e133);
    let _e136 = d_6;
    let _e137 = fwidth(_e136);
    let _e138 = uSoftness_1;
    aa_1 = (_e137 + _e138);
    let _e142 = aa_1;
    let _e144 = aa_1;
    let _e145 = d_6;
    body = (1f - smoothstep(-(_e142), _e144, _e145));
    let _e150 = uEdge_1;
    let _e151 = uEdge_1;
    let _e152 = aa_1;
    let _e154 = d_6;
    outline = (1f - smoothstep(_e150, (_e151 + _e152), abs(_e154)));
    let _e159 = body;
    let _e160 = outline;
    return vec2<f32>(_e159, _e160);
}

fn dr_decal_frag_linearCastProgress(p_16: vec2<f32>, length_1: f32, uReveal: f32) -> vec2<f32> {
    var p_17: vec2<f32>;
    var length_2: f32;
    var uReveal_1: f32;
    var uTipGlyphSize: f32 = 0f;
    var front_2: f32;
    var sweep: f32;
    var sweepEdge: f32;

    p_17 = p_16;
    length_2 = length_1;
    uReveal_1 = uReveal;
    let _e71 = uReveal_1;
    let _e72 = length_2;
    let _e73 = uTipGlyphSize;
    front_2 = (_e71 * (_e72 + _e73));
    let _e77 = front_2;
    let _e80 = front_2;
    let _e83 = p_17;
    sweep = smoothstep((_e77 + 0.25f), (_e80 - 0.15f), _e83.y);
    let _e89 = p_17;
    let _e91 = front_2;
    let _e95 = uReveal_1;
    sweepEdge = (smoothstep(0.35f, 0f, abs((_e89.y - _e91))) * step(_e95, 0.999f));
    let _e100 = sweep;
    let _e101 = sweepEdge;
    return vec2<f32>(_e100, _e101);
}

fn dr_decal_frag_sq(x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e65 = x_1;
    let _e66 = x_1;
    return (_e65 * _e66);
}

fn dr_decal_frag_bandAt(x_2: f32, c: f32, w_1: f32, aa_2: f32) -> f32 {
    var x_3: f32;
    var c_1: f32;
    var w_2: f32;
    var aa_3: f32;

    x_3 = x_2;
    c_1 = c;
    w_2 = w_1;
    aa_3 = aa_2;
    let _e72 = w_2;
    let _e73 = aa_3;
    let _e75 = w_2;
    let _e76 = aa_3;
    let _e78 = x_3;
    let _e79 = c_1;
    return (1f - smoothstep((_e72 - _e73), (_e75 + _e76), abs((_e78 - _e79))));
}

fn dr_decal_frag_polyEdge(fc: f32, ang: f32, n: f32, r: f32) -> f32 {
    var fc_1: f32;
    var ang_1: f32;
    var n_1: f32;
    var r_1: f32;
    var k: f32;
    var sa: f32;

    fc_1 = fc;
    ang_1 = ang;
    n_1 = n;
    r_1 = r;
    let _e72 = n_1;
    k = (6.2831855f / _e72);
    let _e75 = ang_1;
    let _e76 = k;
    let _e81 = k;
    sa = ((_e75 - (floor((_e75 / _e76)) * _e76)) - (_e81 * 0.5f));
    let _e86 = fc_1;
    let _e87 = sa;
    let _e90 = r_1;
    let _e91 = k;
    return ((_e86 * cos(_e87)) - (_e90 * cos((_e91 * 0.5f))));
}

fn dr_decal_frag_shapeSd(p_18: vec2<f32>, sd: ptr<function, f32>, fc_2: ptr<function, f32>, d_7: ptr<function, f32>) {
    var p_19: vec2<f32>;
    var halfArc: f32;
    var delta: f32;
    var local: f32;
    var local_1: f32;
    var side_2: f32;

    p_19 = p_18;
    let _e68 = p_19;
    (*d_7) = length(_e68);
    let _e70 = dr_decal_frag_global.uKind;
    if (_e70 == 0i) {
        {
            let _e73 = dr_decal_frag_global.uShape;
            let _e75 = (*d_7);
            (*sd) = (_e73.x - _e75);
            let _e77 = (*d_7);
            let _e78 = dr_decal_frag_global.uShape;
            (*fc_2) = (_e77 / max(_e78.x, 0.001f));
            return;
        }
    } else {
        let _e83 = dr_decal_frag_global.uKind;
        if (_e83 == 1i) {
            {
                let _e86 = (*d_7);
                let _e87 = dr_decal_frag_global.uShape;
                let _e90 = dr_decal_frag_global.uShape;
                let _e92 = (*d_7);
                (*sd) = min((_e86 - _e87.x), (_e90.y - _e92));
                let _e95 = (*d_7);
                let _e96 = dr_decal_frag_global.uShape;
                let _e99 = dr_decal_frag_global.uShape;
                let _e101 = dr_decal_frag_global.uShape;
                (*fc_2) = ((_e95 - _e96.x) / max((_e99.y - _e101.x), 0.001f));
                return;
            }
        } else {
            let _e107 = dr_decal_frag_global.uKind;
            if (_e107 == 2i) {
                {
                    let _e110 = dr_decal_frag_global.uShape;
                    halfArc = _e110.y;
                    let _e113 = halfArc;
                    let _e114 = p_19;
                    let _e116 = p_19;
                    delta = (_e113 - abs(atan2(_e114.x, _e116.y)));
                    let _e122 = halfArc;
                    if (_e122 >= 3.1415f) {
                        local_1 = 1000f;
                    } else {
                        let _e126 = delta;
                        if (_e126 >= 0f) {
                            let _e129 = (*d_7);
                            let _e130 = delta;
                            local = (_e129 * sin(min(_e130, 1.5708f)));
                        } else {
                            let _e135 = (*d_7);
                            let _e137 = delta;
                            local = (-(_e135) * sin(min(-(_e137), 1.5708f)));
                        }
                        let _e144 = local;
                        local_1 = _e144;
                    }
                    let _e146 = local_1;
                    side_2 = _e146;
                    let _e148 = dr_decal_frag_global.uShape;
                    let _e150 = (*d_7);
                    let _e152 = side_2;
                    (*sd) = min((_e148.x - _e150), _e152);
                    let _e154 = (*d_7);
                    let _e155 = dr_decal_frag_global.uShape;
                    (*fc_2) = (_e154 / max(_e155.x, 0.001f));
                    return;
                }
            } else {
                {
                    let _e160 = p_19;
                    let _e162 = dr_decal_frag_global.uShape;
                    let _e164 = p_19;
                    let _e168 = dr_decal_frag_global.uShape;
                    let _e172 = p_19;
                    (*sd) = min(min(_e160.y, (_e162.x - _e164.y)), ((_e168.y * 0.5f) - abs(_e172.x)));
                    let _e177 = p_19;
                    let _e179 = dr_decal_frag_global.uShape;
                    (*fc_2) = (_e177.y / max(_e179.x, 0.001f));
                    return;
                }
            }
        }
    }
}

fn dr_decal_frag_main_1() {
    var p_20: vec2<f32>;
    var sd_1: f32;
    var fc_3: f32;
    var d_8: f32;
    var aa_4: f32;
    var inside: f32;
    var col: vec3<f32>;
    var a_1: f32 = 0f;
    var enemy: bool;
    var personal: bool;
    var progress: f32;
    var local_2: f32;
    var local_3: f32;
    var width: f32;
    var local_4: f32;
    var reach: f32;
    var zone: vec3<f32>;
    var outline_1: f32;
    var sweep_1: vec2<f32>;
    var filled: f32;
    var front_3: f32;
    var local_5: f32;
    var risk_1: f32;
    var local_6: f32;
    var local_7: f32;
    var fillGain: f32;
    var local_8: f32;
    var local_9: f32;
    var local_10: f32;
    var inkGain: f32;
    var local_11: f32;
    var local_12: f32;
    var paint: f32;
    var local_13: f32;
    var backing: f32;
    var rim: f32;
    var q_2: vec2<f32>;
    var pt: i32;
    var pat: f32 = 0f;
    var n_2: f32;
    var n2_: f32;
    var facet: f32;
    var glint: f32;
    var turn: f32;
    var clock_4: f32;
    var local_14: f32;
    var local_15: f32;
    var local_16: f32;
    var local_17: f32;
    var count: f32;
    var local_18: f32;
    var phase: f32;
    var bed: vec2<f32>;
    var lobe: f32;
    var crest: f32;
    var grain: f32;
    var local_19: f32;
    var body_1: f32;
    var r_2: f32;
    var rot: mat2x2<f32>;
    var n_3: f32;
    var flick: f32;
    var rr: f32;
    var bolt: f32;
    var n_4: f32;
    var n2_1: f32;
    var s_3: f32;
    var ang_2: f32;
    var rays: f32;
    var ringIn: f32;
    var breath: f32;
    var rr_1: f32;
    var crack_1: f32;
    var seam: f32;
    var beat: f32;
    var cell: vec2<f32>;
    var f_1: vec2<f32>;
    var h: f32;
    var ang2_: f32;
    var dir: vec2<f32>;
    var along: f32;
    var across: f32;
    var mark: f32;
    var rings: f32;
    var rr_2: f32;
    var crack_2: f32;
    var beat_1: f32;
    var w_3: f32;
    var band_1: f32;
    var flash: f32;
    var wake_1: f32 = 0f;
    var wakeDist: f32;
    var ang_3: f32;
    var pr: f32;
    var reveal: f32;
    var wave_1: f32;
    var bed_1: vec2<f32>;
    var whorl: f32;
    var cut: f32;
    var r0_: f32;
    var angle: f32;
    var tail: f32;
    var w_4: f32;
    var across_1: f32;
    var sheath: f32;
    var nose: f32;
    var gem: f32;
    var bevel: f32;
    var halo: f32;
    var light: f32;
    var pin: f32;
    var ang_4: f32;
    var turn_1: f32;
    var pr_1: f32;
    var local_20: f32;
    var dir_1: f32;
    var phase_1: f32;
    var at: f32;
    var side_3: f32;
    var ribbon: vec3<f32>;
    var body_2: f32;
    var local_21: f32;
    var reveal_1: f32;
    var front_4: f32;
    var rim_1: f32;
    var pt_1: i32;
    var age: f32;
    var q_3: vec2<f32>;
    var edge_1: f32;
    var n_5: f32;
    var crack_3: f32;
    var ang_5: f32;
    var spokes: f32;
    var frost: f32;
    var ang_6: f32;
    var afc: f32;
    var w_5: f32;
    var lines: f32;
    var bed_2: vec2<f32>;
    var worn: f32;
    var risk_2: f32;
    var local_22: f32;
    var local_23: f32;
    var angle_1: f32;
    var width_1: f32;
    var radius: f32;
    var zone_1: vec3<f32>;
    var arc: f32;
    var arrow: vec2<f32>;
    var tip: f32;
    var ang_7: f32;
    var phase_2: f32;
    var on: f32;
    var width_2: f32;
    var relief: f32;
    var pip: f32;
    var f_2: f32;
    var ang_8: f32;
    var local_24: f32;
    var radius_1: f32;
    var strokeW: f32;
    var zone_2: vec3<f32>;
    var rim_2: f32;
    var mark_1: f32 = 0f;
    var rimOnly: f32 = 0f;
    var side_4: f32;
    var q_4: vec2<f32>;
    var sh: f32;
    var outwards: bool;
    var local_25: f32;
    var q_5: vec2<f32>;
    var local_26: f32;
    var at_1: f32;
    var local_27: f32;
    var tip_1: f32;
    var local_28: f32;
    var n_6: f32;
    var id: f32;
    var phase_3: f32;
    var pd: f32;
    var local_29: f32;
    var local_30: f32;
    var endY: f32;
    var cap: f32;
    var hook: f32;
    var local_31: f32;
    var order: f32;
    var local_32: vec2<f32>;
    var q_6: vec2<f32>;
    var dots: f32;
    var local_33: f32;
    var q_7: vec2<f32>;
    var keyline: f32;
    var ink: f32;
    var local_34: vec3<f32>;
    var lip: f32;
    var shade: f32;
    var outA: f32;
    var e: vec2<f32> = vec2(0.001f);
    var inR: vec2<f32>;

    let _e63 = dr_decal_frag_vLocal_1;
    p_20 = _e63;
    let _e68 = p_20;
    dr_decal_frag_shapeSd(_e68, (&sd_1), (&fc_3), (&d_8));
    let _e75 = sd_1;
    let _e76 = fwidth(_e75);
    aa_4 = max((_e76 * 0.7f), 0.0001f);
    let _e82 = aa_4;
    let _e84 = aa_4;
    let _e85 = sd_1;
    inside = smoothstep(-(_e82), _e84, _e85);
    let _e88 = dr_decal_frag_global.uColor;
    col = _e88;
    let _e92 = dr_decal_frag_global.uStyle;
    let _e95 = dr_decal_frag_global.uStyle;
    if ((_e92 <= 1i) || (_e95 == 14i)) {
        {
            let _e99 = dr_decal_frag_global.uStyle;
            enemy = (_e99 == 0i);
            let _e103 = dr_decal_frag_global.uStyle;
            personal = (_e103 == 14i);
            let _e107 = dr_decal_frag_global.uProgress;
            progress = clamp(_e107, 0f, 1f);
            let _e112 = enemy;
            let _e113 = personal;
            if (_e112 || _e113) {
                local_2 = 0.14f;
            } else {
                local_2 = 0.065f;
            }
            let _e118 = local_2;
            let _e119 = personal;
            if _e119 {
                local_3 = 3f;
            } else {
                local_3 = 1.8f;
            }
            let _e123 = local_3;
            let _e124 = aa_4;
            width = max(_e118, (_e123 * _e124));
            let _e129 = dr_decal_frag_global.uKind;
            if (_e129 == 1i) {
                let _e132 = dr_decal_frag_global.uShape;
                let _e134 = dr_decal_frag_global.uShape;
                local_4 = (_e132.y - _e134.x);
            } else {
                let _e137 = dr_decal_frag_global.uShape;
                local_4 = _e137.x;
            }
            let _e140 = local_4;
            reach = max(0.05f, _e140);
            let _e143 = reach;
            let _e144 = sd_1;
            let _e146 = reach;
            let _e147 = width;
            let _e148 = dr_decal_frag_linearZoneBand((_e143 - _e144), _e146, _e147);
            zone = _e148;
            let _e150 = inside;
            let _e151 = zone;
            let _e153 = zone;
            outline_1 = (_e150 * max(_e151.x, (_e153.y * 0.38f)));
            let _e161 = fc_3;
            let _e162 = reach;
            let _e165 = reach;
            let _e166 = progress;
            let _e167 = dr_decal_frag_linearCastProgress(vec2<f32>(0f, (_e161 * _e162)), _e165, _e166);
            sweep_1 = _e167;
            let _e169 = sweep_1;
            let _e172 = progress;
            filled = (_e169.x * step(0.0001f, _e172));
            let _e176 = sweep_1;
            let _e179 = progress;
            front_3 = (_e176.y * step(0.005f, _e179));
            let _e183 = enemy;
            if _e183 {
                local_5 = 2f;
            } else {
                let _e185 = dr_decal_frag_vGroundXZ_1;
                let _e187 = dr_decal_frag_riskAt(_e185, 1f);
                local_5 = _e187;
            }
            let _e189 = local_5;
            risk_1 = _e189;
            let _e191 = risk_1;
            if (_e191 < 0.5f) {
                local_7 = 0f;
            } else {
                let _e195 = risk_1;
                if (_e195 < 1.5f) {
                    local_6 = 0.48f;
                } else {
                    local_6 = 1f;
                }
                let _e201 = local_6;
                local_7 = _e201;
            }
            let _e203 = local_7;
            fillGain = _e203;
            let _e205 = enemy;
            if _e205 {
                local_10 = 1f;
            } else {
                let _e207 = risk_1;
                if (_e207 < 0.5f) {
                    local_9 = 0.27f;
                } else {
                    let _e211 = risk_1;
                    if (_e211 < 1.5f) {
                        local_8 = 0.55f;
                    } else {
                        local_8 = 1f;
                    }
                    let _e217 = local_8;
                    local_9 = _e217;
                }
                let _e219 = local_9;
                local_10 = _e219;
            }
            let _e221 = local_10;
            inkGain = _e221;
            let _e223 = inside;
            let _e224 = zone;
            let _e226 = filled;
            let _e228 = enemy;
            if _e228 {
                local_12 = 0.36f;
            } else {
                let _e230 = personal;
                if _e230 {
                    local_11 = 0.24f;
                } else {
                    local_11 = 0.14f;
                }
                let _e234 = local_11;
                local_12 = _e234;
            }
            let _e236 = local_12;
            let _e238 = front_3;
            let _e243 = fillGain;
            paint = ((_e223 * (((_e224.z * _e226) * _e236) + (_e238 * 0.3f))) * _e243);
            let _e246 = enemy;
            if !(_e246) {
                let _e248 = paint;
                let _e249 = dr_decal_frag_global.uFill;
                paint = (_e248 * _e249);
            }
            let _e251 = dr_decal_frag_global.uColor;
            let _e252 = dr_decal_frag_global.uRim;
            let _e253 = outline_1;
            let _e256 = front_3;
            let _e257 = dr_decal_frag_global.uFill;
            col = mix(_e251, _e252, vec3(max((_e253 * 0.78f), ((_e256 * _e257) * 0.45f))));
            let _e264 = paint;
            let _e265 = outline_1;
            let _e266 = inkGain;
            let _e268 = personal;
            let _e269 = enemy;
            if (_e268 || _e269) {
                local_13 = 0.95f;
            } else {
                local_13 = 0.6f;
            }
            let _e274 = local_13;
            a_1 = max(_e264, ((_e265 * _e266) * _e274));
            let _e277 = personal;
            if _e277 {
                {
                    let _e278 = inside;
                    let _e279 = sd_1;
                    let _e280 = width;
                    let _e284 = aa_4;
                    let _e288 = aa_4;
                    let _e289 = dr_decal_frag_bandAt(_e279, (_e280 * 1.55f), max(0.045f, (_e284 * 1.2f)), _e288);
                    backing = (_e278 * _e289);
                    let _e292 = col;
                    let _e297 = backing;
                    let _e299 = outline_1;
                    col = mix(_e292, vec3<f32>(0.008f, 0.028f, 0.03f), vec3((_e297 * (1f - _e299))));
                    let _e304 = a_1;
                    let _e305 = backing;
                    let _e308 = inkGain;
                    a_1 = max(_e304, ((_e305 * 0.85f) * _e308));
                }
            }
        }
    } else {
        let _e311 = dr_decal_frag_global.uStyle;
        let _e314 = dr_decal_frag_global.uHostile;
        if ((_e311 == 2i) && (_e314 < 0.5f)) {
            {
                let _e318 = inside;
                let _e321 = aa_4;
                let _e324 = aa_4;
                let _e326 = sd_1;
                rim = (_e318 * (1f - smoothstep((0.12f - _e321), (0.12f + _e324), _e326)));
                let _e331 = p_20;
                let _e332 = dr_decal_frag_global.uSeed;
                q_2 = (_e331 + vec2((_e332 * 17f)));
                let _e338 = dr_decal_frag_global.uPattern;
                pt = i32((_e338 + 0.5f));
                let _e345 = pt;
                if (_e345 == 0i) {
                    {
                        let _e348 = q_2;
                        let _e352 = dr_decal_frag_global.uTime;
                        let _e358 = dr_decal_frag_fbm(((_e348 * 0.8f) + vec2<f32>(0f, (-(_e352) * 0.7f))));
                        n_2 = _e358;
                        let _e360 = q_2;
                        let _e363 = dr_decal_frag_global.uTime;
                        let _e366 = dr_decal_frag_global.uTime;
                        let _e371 = dr_decal_frag_fbm(((_e360 * 2.1f) - vec2<f32>((_e363 * 0.45f), (_e366 * 0.2f))));
                        n2_ = _e371;
                        let _e373 = n_2;
                        let _e376 = n2_;
                        pat = clamp((pow(max(((_e373 * 0.75f) + (_e376 * 0.45f)), 0f), 2.4f) * 1.7f), 0f, 1.5f);
                        let _e389 = dr_decal_frag_global.uColor;
                        let _e392 = dr_decal_frag_global.uRim;
                        let _e395 = pat;
                        col = mix((_e389 * 0.55f), (_e392 * 1.5f), vec3(clamp(_e395, 0f, 1f)));
                        let _e403 = pat;
                        a_1 = (0.26f + (0.32f * clamp(_e403, 0f, 1f)));
                    }
                } else {
                    let _e409 = pt;
                    if (_e409 == 1i) {
                        {
                            let _e412 = q_2;
                            let _e415 = dr_decal_frag_vnoise((_e412 * 1.5f));
                            facet = (floor((_e415 * 5f)) / 5f);
                            let _e422 = q_2;
                            let _e425 = dr_decal_frag_global.uTime;
                            let _e430 = dr_decal_frag_vnoise(((_e422 * 7f) + vec2((_e425 * 0.6f))));
                            glint = (pow(max(_e430, 0f), 10f) * 4f);
                            let _e438 = dr_decal_frag_global.uColor;
                            let _e441 = dr_decal_frag_global.uRim;
                            let _e444 = facet;
                            let _e447 = dr_decal_frag_global.uRim;
                            let _e448 = glint;
                            col = (mix((_e438 * 0.6f), (_e441 * 1.4f), vec3(_e444)) + (_e447 * _e448));
                            let _e453 = facet;
                            let _e456 = glint;
                            a_1 = ((0.26f + (0.16f * _e453)) + (_e456 * 0.3f));
                        }
                    } else {
                        let _e460 = pt;
                        let _e463 = pt;
                        let _e467 = pt;
                        let _e471 = pt;
                        let _e475 = pt;
                        if (((((_e460 == 2i) || (_e463 == 5i)) || (_e467 == 7i)) || (_e471 == 11i)) || (_e475 == 13i)) {
                            {
                                let _e479 = p_20;
                                let _e481 = p_20;
                                turn = (atan2(_e479.x, _e481.y) / 6.283185f);
                                let _e487 = dr_decal_frag_global.uTime;
                                let _e488 = dr_decal_frag_global.uMotion;
                                clock_4 = (_e487 * _e488);
                                let _e491 = pt;
                                if (_e491 == 7i) {
                                    local_17 = 5f;
                                } else {
                                    let _e495 = pt;
                                    if (_e495 == 11i) {
                                        local_16 = 8f;
                                    } else {
                                        let _e499 = pt;
                                        if (_e499 == 13i) {
                                            local_15 = 3f;
                                        } else {
                                            let _e503 = pt;
                                            if (_e503 == 2i) {
                                                local_14 = 6f;
                                            } else {
                                                local_14 = 4f;
                                            }
                                            let _e509 = local_14;
                                            local_15 = _e509;
                                        }
                                        let _e511 = local_15;
                                        local_16 = _e511;
                                    }
                                    let _e513 = local_16;
                                    local_17 = _e513;
                                }
                                let _e515 = local_17;
                                count = _e515;
                                let _e517 = turn;
                                let _e518 = count;
                                let _e520 = clock_4;
                                let _e521 = pt;
                                if (_e521 == 11i) {
                                    local_18 = 0.025f;
                                } else {
                                    local_18 = 0.065f;
                                }
                                let _e527 = local_18;
                                phase = fract(((_e517 * _e518) + (_e520 * _e527)));
                                let _e532 = q_2;
                                let _e533 = clock_4;
                                let _e534 = dr_decal_frag_cinderBed(_e532, _e533);
                                bed = _e534;
                                let _e537 = phase;
                                lobe = pow(max(0f, sin((_e537 * 3.14159f))), 2f);
                                let _e545 = fc_3;
                                let _e548 = lobe;
                                let _e554 = dr_decal_frag_sq(((_e545 - (0.51f + (0.26f * _e548))) / 0.16f));
                                crest = exp(-(_e554));
                                let _e558 = q_2;
                                let _e561 = clock_4;
                                let _e567 = dr_decal_frag_vnoise(((_e558 * 2f) + vec2<f32>((_e561 * 0.16f), 0f)));
                                grain = _e567;
                                let _e569 = crest;
                                let _e572 = grain;
                                let _e576 = bed;
                                let _e578 = pt;
                                if (_e578 == 11i) {
                                    local_19 = 0.43f;
                                } else {
                                    local_19 = 0.15f;
                                }
                                let _e584 = local_19;
                                body_1 = ((_e569 * (0.24f + (0.61f * _e572))) + (_e576.x * _e584));
                                let _e588 = pt;
                                if (_e588 == 13i) {
                                    let _e591 = body_1;
                                    let _e592 = bed;
                                    body_1 = (_e591 + (_e592.y * 0.8f));
                                }
                                let _e597 = pt;
                                if (_e597 == 7i) {
                                    let _e600 = body_1;
                                    let _e603 = fc_3;
                                    let _e611 = lobe;
                                    body_1 = (_e600 + ((0.36f * pow((1f - clamp(_e603, 0f, 1f)), 2f)) * _e611));
                                }
                                let _e614 = dr_decal_frag_global.uColor;
                                let _e617 = dr_decal_frag_global.uRim;
                                let _e618 = body_1;
                                col = mix((_e614 * 0.51f), _e617, vec3(clamp(_e618, 0f, 1f)));
                                let _e626 = body_1;
                                a_1 = (0.05f + (0.52f * _e626));
                            }
                        } else {
                            let _e629 = pt;
                            if (_e629 == 3i) {
                                {
                                    let _e632 = dr_decal_frag_global.uTime;
                                    let _e635 = d_8;
                                    r_2 = ((_e632 * 0.55f) + (_e635 * 0.45f));
                                    let _e640 = r_2;
                                    let _e642 = r_2;
                                    let _e645 = r_2;
                                    let _e647 = r_2;
                                    rot = mat2x2<f32>(vec2<f32>(cos(_e640), -(sin(_e642))), vec2<f32>(sin(_e645), cos(_e647)));
                                    let _e653 = rot;
                                    let _e654 = q_2;
                                    let _e658 = dr_decal_frag_fbm(((_e653 * _e654) * 0.75f));
                                    n_3 = _e658;
                                    let _e662 = n_3;
                                    pat = smoothstep(0.38f, 0.72f, _e662);
                                    let _e664 = dr_decal_frag_global.uColor;
                                    let _e667 = dr_decal_frag_global.uRim;
                                    let _e670 = pat;
                                    col = mix((_e664 * 0.4f), (_e667 * 1.6f), vec3(_e670));
                                    let _e675 = pat;
                                    a_1 = (0.34f + (0.36f * _e675));
                                }
                            } else {
                                let _e678 = pt;
                                if (_e678 == 4i) {
                                    {
                                        let _e682 = dr_decal_frag_global.uTime;
                                        let _e686 = dr_decal_frag_global.uSeed;
                                        let _e688 = dr_decal_frag_h21_(vec2<f32>(floor((_e682 * 15f)), _e686));
                                        flick = step(0.35f, _e688);
                                        let _e691 = q_2;
                                        let _e694 = dr_decal_frag_global.uTime;
                                        let _e702 = dr_decal_frag_ridged(((_e691 * 1.1f) + vec2((floor((_e694 * 9f)) * 3.7f))));
                                        rr = _e702;
                                        let _e706 = rr;
                                        let _e708 = flick;
                                        bolt = (smoothstep(0.92f, 0.985f, _e706) * _e708);
                                        let _e711 = dr_decal_frag_global.uColor;
                                        let _e714 = dr_decal_frag_global.uRim;
                                        let _e717 = bolt;
                                        col = mix((_e711 * 0.55f), (_e714 * 3f), vec3(_e717));
                                        let _e722 = q_2;
                                        let _e725 = dr_decal_frag_global.uTime;
                                        let _e728 = dr_decal_frag_vnoise(((_e722 * 3f) + vec2(_e725)));
                                        let _e731 = bolt;
                                        a_1 = ((0.2f + (0.1f * _e728)) + (_e731 * 0.75f));
                                    }
                                } else {
                                    let _e735 = pt;
                                    if (_e735 == 8i) {
                                        {
                                            let _e738 = q_2;
                                            let _e741 = dr_decal_frag_global.uTime;
                                            let _e744 = dr_decal_frag_global.uTime;
                                            let _e750 = dr_decal_frag_fbm(((_e738 * 0.45f) + vec2<f32>((_e741 * 0.12f), (-(_e744) * 0.08f))));
                                            n_4 = _e750;
                                            let _e752 = q_2;
                                            let _e755 = dr_decal_frag_global.uTime;
                                            let _e758 = dr_decal_frag_global.uTime;
                                            let _e763 = dr_decal_frag_fbm(((_e752 * 1.3f) - vec2<f32>((_e755 * 0.2f), (_e758 * 0.05f))));
                                            n2_1 = _e763;
                                            let _e765 = n_4;
                                            let _e768 = n2_1;
                                            s_3 = clamp(((_e765 * 0.7f) + (_e768 * 0.4f)), 0f, 1f);
                                            let _e776 = dr_decal_frag_global.uColor;
                                            let _e779 = dr_decal_frag_global.uRim;
                                            let _e780 = s_3;
                                            col = mix((_e776 * 0.55f), _e779, vec3(_e780));
                                            let _e785 = s_3;
                                            a_1 = (0.08f + (0.16f * _e785));
                                        }
                                    } else {
                                        let _e788 = pt;
                                        if (_e788 == 9i) {
                                            {
                                                let _e791 = p_20;
                                                let _e793 = p_20;
                                                ang_2 = atan2(_e791.x, _e793.y);
                                                let _e797 = ang_2;
                                                let _e800 = dr_decal_frag_global.uTime;
                                                let _e810 = fc_3;
                                                rays = (pow(abs(cos(((_e797 * 8f) + (_e800 * 0.25f)))), 18f) * smoothstep(0.12f, 0.9f, _e810));
                                                let _e814 = fc_3;
                                                let _e819 = dr_decal_frag_sq(((_e814 - 0.72f) * 38f));
                                                ringIn = exp(-(_e819));
                                                let _e825 = dr_decal_frag_global.uTime;
                                                let _e828 = fc_3;
                                                breath = (0.5f + (0.5f * sin(((_e825 * 2f) - (_e828 * 6f)))));
                                                let _e836 = dr_decal_frag_global.uColor;
                                                let _e839 = dr_decal_frag_global.uRim;
                                                let _e842 = rays;
                                                let _e845 = ringIn;
                                                col = mix((_e836 * 0.8f), (_e839 * 1.7f), vec3(clamp(((_e842 * 0.6f) + _e845), 0f, 1f)));
                                                let _e854 = rays;
                                                let _e858 = ringIn;
                                                let _e862 = breath;
                                                a_1 = (((0.1f + (0.2f * _e854)) + (0.38f * _e858)) + (0.06f * _e862));
                                            }
                                        } else {
                                            let _e865 = pt;
                                            if (_e865 == 10i) {
                                                {
                                                    let _e868 = q_2;
                                                    let _e872 = dr_decal_frag_global.uTime;
                                                    let _e878 = dr_decal_frag_ridged(((_e868 * 0.85f) + vec2<f32>(0f, (-(_e872) * 0.25f))));
                                                    rr_1 = _e878;
                                                    let _e882 = rr_1;
                                                    let _e887 = fc_3;
                                                    crack_1 = (smoothstep(0.86f, 0.96f, _e882) * (1f - smoothstep(0.6f, 0.98f, _e887)));
                                                    let _e892 = fc_3;
                                                    let _e897 = dr_decal_frag_sq(((_e892 - 0.32f) * 12f));
                                                    seam = exp(-(_e897));
                                                    let _e903 = dr_decal_frag_global.uTime;
                                                    let _e906 = fc_3;
                                                    beat = (0.7f + (0.3f * sin(((_e903 * 5f) - (_e906 * 8f)))));
                                                    let _e914 = dr_decal_frag_global.uColor;
                                                    let _e917 = dr_decal_frag_global.uRim;
                                                    let _e920 = beat;
                                                    let _e922 = crack_1;
                                                    let _e923 = seam;
                                                    col = mix((_e914 * 0.45f), ((_e917 * 2f) * _e920), vec3(clamp((_e922 + (_e923 * 0.7f)), 0f, 1f)));
                                                    let _e935 = fc_3;
                                                    let _e939 = crack_1;
                                                    let _e942 = seam;
                                                    let _e946 = beat;
                                                    a_1 = ((0.16f + (0.12f * (1f - _e935))) + (((_e939 * 0.6f) + (_e942 * 0.4f)) * _e946));
                                                }
                                            } else {
                                                let _e949 = pt;
                                                if (_e949 == 12i) {
                                                    {
                                                        let _e952 = q_2;
                                                        cell = floor((_e952 * 1.6f));
                                                        let _e957 = q_2;
                                                        f_1 = (fract((_e957 * 1.6f)) - vec2(0.5f));
                                                        let _e965 = cell;
                                                        let _e966 = dr_decal_frag_global.uTime;
                                                        let _e974 = dr_decal_frag_h21_((_e965 + vec2((floor((_e966 * 4f)) * 0.37f))));
                                                        h = _e974;
                                                        let _e976 = h;
                                                        ang2_ = (_e976 * 6.2831855f);
                                                        let _e980 = ang2_;
                                                        let _e982 = ang2_;
                                                        dir = vec2<f32>(cos(_e980), sin(_e982));
                                                        let _e986 = f_1;
                                                        let _e987 = dir;
                                                        along = dot(_e986, _e987);
                                                        let _e990 = f_1;
                                                        let _e991 = dir;
                                                        let _e994 = dir;
                                                        across = dot(_e990, vec2<f32>(-(_e991.y), _e994.x));
                                                        let _e999 = along;
                                                        let _e1006 = across;
                                                        let _e1012 = h;
                                                        mark = ((step(abs(_e999), 0.22f) * (1f - smoothstep(0.015f, 0.04f, abs(_e1006)))) * step(0.45f, _e1012));
                                                        let _e1018 = fc_3;
                                                        let _e1021 = dr_decal_frag_global.uTime;
                                                        rings = pow(max((0.5f + (0.5f * cos(((_e1018 * 18f) + (_e1021 * 6f))))), 0f), 14f);
                                                        let _e1033 = dr_decal_frag_global.uColor;
                                                        let _e1036 = dr_decal_frag_global.uRim;
                                                        let _e1039 = mark;
                                                        let _e1040 = rings;
                                                        col = mix((_e1033 * 0.6f), (_e1036 * 1.6f), vec3(clamp((_e1039 + (_e1040 * 0.5f)), 0f, 1f)));
                                                        let _e1050 = mark;
                                                        let _e1054 = rings;
                                                        a_1 = ((0.1f + (_e1050 * 0.5f)) + (_e1054 * 0.18f));
                                                    }
                                                } else {
                                                    {
                                                        let _e1058 = q_2;
                                                        let _e1061 = dr_decal_frag_ridged((_e1058 * 0.65f));
                                                        rr_2 = _e1061;
                                                        let _e1065 = rr_2;
                                                        crack_2 = smoothstep(0.88f, 0.97f, _e1065);
                                                        let _e1070 = dr_decal_frag_global.uTime;
                                                        beat_1 = (0.75f + (0.25f * sin((_e1070 * 6f))));
                                                        let _e1077 = dr_decal_frag_global.uColor;
                                                        let _e1080 = dr_decal_frag_global.uRim;
                                                        let _e1083 = beat_1;
                                                        let _e1085 = crack_2;
                                                        col = mix((_e1077 * 0.35f), ((_e1080 * 2.2f) * _e1083), vec3(_e1085));
                                                        let _e1089 = crack_2;
                                                        a_1 = (0.24f + (_e1089 * 0.7f));
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                let _e1093 = inside;
                let _e1094 = a_1;
                let _e1098 = rim;
                a_1 = (((_e1093 * _e1094) * 0.85f) + (_e1098 * 0.9f));
                let _e1102 = col;
                let _e1105 = dr_decal_frag_global.uRim;
                let _e1108 = dr_decal_frag_global.uHostile;
                let _e1111 = rim;
                col = mix((_e1102 * 0.8f), (_e1105 * mix(1.1f, 1.6f, _e1108)), vec3(_e1111));
            }
        } else {
            let _e1114 = dr_decal_frag_global.uStyle;
            if (_e1114 == 3i) {
                {
                    let _e1117 = dr_decal_frag_global.uShape;
                    w_3 = max(_e1117.y, 0.001f);
                    let _e1122 = d_8;
                    let _e1123 = dr_decal_frag_global.uShape;
                    let _e1126 = w_3;
                    let _e1128 = dr_decal_frag_sq(((_e1122 - _e1123.x) / _e1126));
                    band_1 = exp(-(_e1128));
                    let _e1133 = dr_decal_frag_global.uProgress;
                    let _e1142 = dr_decal_frag_global.uShape;
                    let _e1148 = d_8;
                    flash = (pow((1f - clamp(_e1133, 0f, 1f)), 5f) * (1f - smoothstep(0f, max((_e1142.x * 0.7f), 0.2f), _e1148)));
                    let _e1155 = dr_decal_frag_global.uProgress;
                    if (_e1155 < 0.999f) {
                        {
                            let _e1158 = dr_decal_frag_global.uShape;
                            let _e1160 = d_8;
                            let _e1162 = w_3;
                            wakeDist = ((_e1158.x - _e1160) / max((_e1162 * 4f), 0.22f));
                            let _e1172 = wakeDist;
                            let _e1177 = wakeDist;
                            let _e1183 = p_20;
                            let _e1186 = dr_decal_frag_vnoise((_e1183 * 2f));
                            wake_1 = ((smoothstep(-0.1f, 0.25f, _e1172) * (1f - smoothstep(0.25f, 1f, _e1177))) * (0.17f + (0.34f * _e1186)));
                        }
                    }
                    let _e1190 = band_1;
                    let _e1193 = flash;
                    let _e1197 = wake_1;
                    a_1 = (((_e1190 * 0.85f) + (_e1193 * 0.3f)) + _e1197);
                    let _e1199 = dr_decal_frag_global.uColor;
                    let _e1202 = band_1;
                    let _e1206 = dr_decal_frag_global.uRim;
                    let _e1207 = flash;
                    col = ((_e1199 * (1f + (0.8f * _e1202))) + ((_e1206 * _e1207) * 0.4f));
                }
            } else {
                let _e1212 = dr_decal_frag_global.uStyle;
                if (_e1212 == 4i) {
                    {
                        let _e1215 = p_20;
                        let _e1217 = p_20;
                        ang_3 = atan2(_e1215.x, _e1217.y);
                        let _e1221 = dr_decal_frag_global.uProgress;
                        pr = clamp(_e1221, 0f, 1f);
                        let _e1227 = pr;
                        let _e1230 = pr;
                        let _e1233 = fc_3;
                        reveal = (1f - smoothstep((_e1227 - 0.03f), (_e1230 + 0.02f), _e1233));
                        let _e1237 = fc_3;
                        let _e1238 = pr;
                        let _e1239 = dr_decal_frag_pressureWake(_e1237, _e1238);
                        wave_1 = _e1239;
                        let _e1241 = p_20;
                        let _e1242 = dr_decal_frag_global.uSeed;
                        let _e1245 = dr_decal_frag_global.uTime;
                        let _e1246 = dr_decal_frag_global.uMotion;
                        let _e1248 = dr_decal_frag_cinderBed((_e1241 + vec2(_e1242)), (_e1245 * _e1246));
                        bed_1 = _e1248;
                        let _e1252 = ang_3;
                        let _e1255 = fc_3;
                        let _e1259 = dr_decal_frag_global.uTime;
                        let _e1260 = dr_decal_frag_global.uMotion;
                        whorl = (0.5f + (0.5f * cos((((_e1252 * 5f) + (_e1255 * 9f)) - ((_e1259 * _e1260) * 0.65f)))));
                        let _e1271 = whorl;
                        let _e1274 = bed_1;
                        cut = smoothstep(0.38f, 0.86f, ((_e1271 * 0.5f) + (_e1274.x * 0.5f)));
                        let _e1281 = dr_decal_frag_global.uColor;
                        let _e1284 = dr_decal_frag_global.uRim;
                        let _e1285 = cut;
                        let _e1288 = wave_1;
                        col = mix((_e1281 * 0.45f), _e1284, vec3(clamp(((_e1285 * 0.69f) + (_e1288 * 0.52f)), 0f, 1f)));
                        let _e1297 = inside;
                        let _e1298 = reveal;
                        let _e1300 = cut;
                        let _e1303 = wave_1;
                        a_1 = ((_e1297 * _e1298) * ((_e1300 * 0.43f) + (min(_e1303, 1f) * 0.57f)));
                    }
                } else {
                    let _e1310 = dr_decal_frag_global.uStyle;
                    if (_e1310 == 5i) {
                        {
                            let _e1313 = dr_decal_frag_global.uShape;
                            r0_ = _e1313.x;
                            let _e1316 = p_20;
                            let _e1318 = p_20;
                            angle = atan2(_e1316.x, _e1318.y);
                            let _e1322 = angle;
                            let _e1323 = dr_decal_frag_global.uTime;
                            let _e1324 = dr_decal_frag_global.uMotion;
                            tail = fract((((_e1322 + ((_e1323 * _e1324) * 1.2f)) - 0.7854f) / 1.570796f));
                            let _e1335 = r0_;
                            w_4 = clamp((_e1335 * 0.25f), 0.17f, 0.43f);
                            let _e1342 = d_8;
                            let _e1343 = r0_;
                            let _e1346 = w_4;
                            let _e1348 = tail;
                            let _e1354 = w_4;
                            across_1 = (((_e1342 - _e1343) + ((0.2f * _e1346) * sin((_e1348 * 3.14159f)))) / _e1354);
                            let _e1357 = across_1;
                            let _e1359 = across_1;
                            let _e1362 = tail;
                            let _e1371 = tail;
                            sheath = (exp(((-(_e1357) * _e1359) * (2.1f + (_e1362 * 3f)))) * (1f - smoothstep(0.12f, 0.92f, _e1371)));
                            let _e1376 = tail;
                            nose = ((fract((_e1376 + 0.5f)) - 0.5f) / 0.095f);
                            let _e1388 = nose;
                            let _e1390 = across_1;
                            gem = (1f - smoothstep(0.8f, 1f, (abs(_e1388) + abs(_e1390))));
                            let _e1399 = across_1;
                            let _e1400 = nose;
                            bevel = smoothstep(-0.08f, 0.08f, (_e1399 - (_e1400 * 0.36f)));
                            let _e1408 = nose;
                            let _e1410 = nose;
                            let _e1413 = across_1;
                            let _e1415 = across_1;
                            halo = exp((((-2f * _e1408) * _e1410) - ((2.5f * _e1413) * _e1415)));
                            let _e1420 = tail;
                            let _e1423 = across_1;
                            let _e1427 = dr_decal_frag_vnoise(vec2<f32>((_e1420 * 5f), (_e1423 * 1.7f)));
                            light = _e1427;
                            let _e1429 = d_8;
                            let _e1430 = r0_;
                            let _e1434 = dr_decal_frag_sq(((_e1429 - _e1430) / 0.035f));
                            pin = exp(-(_e1434));
                            let _e1438 = sheath;
                            let _e1441 = light;
                            let _e1445 = halo;
                            let _e1449 = gem;
                            let _e1453 = pin;
                            a_1 = ((((_e1438 * (0.43f + (0.27f * _e1441))) + (_e1445 * 0.26f)) + (_e1449 * 0.76f)) + (_e1453 * 0.13f));
                            let _e1457 = dr_decal_frag_global.uColor;
                            let _e1460 = dr_decal_frag_global.uRim;
                            let _e1461 = sheath;
                            let _e1464 = gem;
                            col = mix((_e1457 * 0.29f), _e1460, vec3(((_e1461 * 0.5f) + (_e1464 * 0.46f))));
                            let _e1470 = col;
                            let _e1471 = dr_decal_frag_global.uRim;
                            let _e1479 = gem;
                            let _e1480 = bevel;
                            col = mix(_e1470, mix(_e1471, vec3<f32>(0.91f, 0.85f, 0.64f), vec3(0.51f)), vec3((_e1479 * _e1480)));
                        }
                    } else {
                        let _e1484 = dr_decal_frag_global.uStyle;
                        if (_e1484 == 7i) {
                            {
                                let _e1487 = p_20;
                                let _e1489 = p_20;
                                ang_4 = atan2(_e1487.x, _e1489.y);
                                let _e1493 = ang_4;
                                turn_1 = fract(((_e1493 / 6.283185f) + 0.5f));
                                let _e1500 = dr_decal_frag_global.uProgress;
                                pr_1 = clamp(_e1500, 0f, 1f);
                                let _e1505 = dr_decal_frag_global.uSeed;
                                if (fract((_e1505 * 0.37f)) > 0.5f) {
                                    local_20 = 1f;
                                } else {
                                    local_20 = -1f;
                                }
                                let _e1515 = local_20;
                                dir_1 = _e1515;
                                let _e1517 = turn_1;
                                let _e1520 = dr_decal_frag_global.uTime;
                                let _e1521 = dr_decal_frag_global.uMotion;
                                let _e1525 = dir_1;
                                phase_1 = fract(((_e1517 * 3f) + (((_e1520 * _e1521) * 0.11f) * _e1525)));
                                let _e1532 = phase_1;
                                at = (0.66f + (0.15f * sin((_e1532 * 6.283185f))));
                                let _e1539 = fc_3;
                                let _e1540 = at;
                                side_3 = ((_e1539 - _e1540) / 0.2f);
                                let _e1545 = phase_1;
                                let _e1546 = side_3;
                                let _e1551 = dr_decal_frag_global.uSeed;
                                let _e1552 = dr_decal_frag_global.uTime;
                                let _e1553 = dr_decal_frag_global.uMotion;
                                let _e1555 = dr_decal_frag_ribbonProfile(_e1545, clamp(_e1546, -1f, 1f), _e1551, (_e1552 * _e1553));
                                ribbon = _e1555;
                                let _e1557 = ribbon;
                                let _e1562 = side_3;
                                body_2 = (_e1557.z * (1f - smoothstep(0.7f, 1f, abs(_e1562))));
                                let _e1568 = pr_1;
                                if (_e1568 >= 0.999f) {
                                    local_21 = 1f;
                                } else {
                                    let _e1573 = pr_1;
                                    let _e1576 = pr_1;
                                    let _e1579 = turn_1;
                                    local_21 = (1f - smoothstep((_e1573 - 0.01f), (_e1576 + 0.01f), _e1579));
                                }
                                let _e1583 = local_21;
                                reveal_1 = _e1583;
                                let _e1588 = turn_1;
                                let _e1589 = pr_1;
                                let _e1594 = pr_1;
                                let _e1600 = fc_3;
                                front_4 = (((1f - smoothstep(0f, 0.04f, abs((_e1588 - _e1589)))) * step(_e1594, 0.995f)) * smoothstep(0.56f, 0.83f, _e1600));
                                let _e1604 = fc_3;
                                let _e1609 = dr_decal_frag_sq(((_e1604 - 0.95f) * 36f));
                                rim_1 = exp(-(_e1609));
                                let _e1613 = dr_decal_frag_global.uColor;
                                let _e1616 = dr_decal_frag_global.uRim;
                                let _e1619 = body_2;
                                let _e1622 = front_4;
                                let _e1624 = rim_1;
                                col = mix((_e1613 * 0.55f), (_e1616 * 1.25f), vec3(clamp((((_e1619 * 0.7f) + _e1622) + (_e1624 * 0.3f)), 0f, 1f)));
                                let _e1633 = inside;
                                let _e1634 = reveal_1;
                                let _e1635 = body_2;
                                let _e1638 = rim_1;
                                let _e1643 = front_4;
                                a_1 = (_e1633 * ((_e1634 * ((_e1635 * 0.9f) + (_e1638 * 0.36f))) + (_e1643 * 0.7f)));
                            }
                        } else {
                            let _e1648 = dr_decal_frag_global.uStyle;
                            if (_e1648 == 8i) {
                                {
                                    let _e1651 = dr_decal_frag_global.uPattern;
                                    pt_1 = i32((_e1651 + 0.5f));
                                    let _e1656 = dr_decal_frag_global.uProgress;
                                    age = clamp(_e1656, 0f, 1f);
                                    let _e1661 = p_20;
                                    let _e1662 = dr_decal_frag_global.uSeed;
                                    q_3 = (_e1661 + vec2((_e1662 * 11f)));
                                    let _e1671 = fc_3;
                                    edge_1 = (1f - smoothstep(0.55f, 1f, _e1671));
                                    let _e1675 = pt_1;
                                    if (_e1675 == 0i) {
                                        {
                                            let _e1678 = q_3;
                                            let _e1681 = dr_decal_frag_fbm((_e1678 * 1.1f));
                                            n_5 = _e1681;
                                            let _e1685 = q_3;
                                            let _e1688 = dr_decal_frag_ridged((_e1685 * 0.9f));
                                            let _e1691 = age;
                                            crack_3 = (smoothstep(0.86f, 0.97f, _e1688) * pow((1f - _e1691), 2f));
                                            let _e1701 = dr_decal_frag_global.uRim;
                                            let _e1704 = crack_3;
                                            col = mix(vec3<f32>(0.03f, 0.025f, 0.02f), (_e1701 * 2.2f), vec3(_e1704));
                                            let _e1707 = edge_1;
                                            let _e1710 = n_5;
                                            let _e1714 = crack_3;
                                            let _e1717 = edge_1;
                                            a_1 = ((_e1707 * (0.5f + (0.25f * _e1710))) + ((_e1714 * 0.8f) * _e1717));
                                        }
                                    } else {
                                        let _e1720 = pt_1;
                                        if (_e1720 == 1i) {
                                            {
                                                let _e1723 = p_20;
                                                let _e1725 = p_20;
                                                ang_5 = atan2(_e1723.x, _e1725.y);
                                                let _e1729 = ang_5;
                                                let _e1732 = dr_decal_frag_global.uSeed;
                                                let _e1740 = fc_3;
                                                spokes = (pow(abs(cos(((_e1729 * 7f) + _e1732))), 30f) * smoothstep(0.1f, 0.8f, _e1740));
                                                let _e1746 = q_3;
                                                let _e1749 = dr_decal_frag_fbm((_e1746 * 2.2f));
                                                frost = smoothstep(0.35f, 0.8f, _e1749);
                                                let _e1752 = dr_decal_frag_global.uColor;
                                                let _e1753 = dr_decal_frag_global.uRim;
                                                let _e1756 = frost;
                                                let _e1759 = spokes;
                                                col = mix(_e1752, (_e1753 * 1.4f), vec3(clamp(((_e1756 * 0.6f) + _e1759), 0f, 1f)));
                                                let _e1766 = edge_1;
                                                let _e1769 = frost;
                                                let _e1773 = spokes;
                                                let _e1776 = edge_1;
                                                a_1 = ((_e1766 * (0.18f + (0.3f * _e1769))) + ((_e1773 * 0.55f) * _e1776));
                                            }
                                        } else {
                                            {
                                                let _e1779 = p_20;
                                                let _e1781 = p_20;
                                                ang_6 = atan2(_e1779.x, _e1781.y);
                                                let _e1785 = fc_3;
                                                let _e1786 = fwidth(_e1785);
                                                afc = max(_e1786, 0.0001f);
                                                let _e1791 = dr_decal_frag_global.uShape;
                                                w_5 = max((0.04f / max(_e1791.x, 1f)), 0.01f);
                                                let _e1799 = fc_3;
                                                let _e1801 = w_5;
                                                let _e1802 = afc;
                                                let _e1803 = dr_decal_frag_bandAt(_e1799, 0.9f, _e1801, _e1802);
                                                let _e1804 = fc_3;
                                                let _e1805 = ang_6;
                                                let _e1808 = dr_decal_frag_polyEdge(_e1804, _e1805, 4f, 0.88f);
                                                let _e1810 = w_5;
                                                let _e1811 = afc;
                                                let _e1812 = dr_decal_frag_bandAt(_e1808, 0f, _e1810, _e1811);
                                                let _e1813 = fc_3;
                                                let _e1818 = fc_3;
                                                let _e1819 = ang_6;
                                                let _e1824 = dr_decal_frag_polyEdge(_e1818, (_e1819 + 0.7854f), 4f, 0.88f);
                                                let _e1826 = w_5;
                                                let _e1827 = afc;
                                                let _e1828 = dr_decal_frag_bandAt(_e1824, 0f, _e1826, _e1827);
                                                let _e1829 = fc_3;
                                                lines = ((_e1803 + (_e1812 * step(_e1813, 0.88f))) + (_e1828 * step(_e1829, 0.88f)));
                                                let _e1835 = dr_decal_frag_global.uRim;
                                                col = (_e1835 * 1.6f);
                                                let _e1838 = lines;
                                                let _e1842 = age;
                                                let _e1845 = age;
                                                let _e1851 = fc_3;
                                                a_1 = (clamp(_e1838, 0f, 1f) * smoothstep((_e1842 * 1.1f), ((_e1845 * 1.1f) + 0.1f), ((1f - _e1851) + 0.05f)));
                                            }
                                        }
                                    }
                                    let _e1857 = a_1;
                                    let _e1858 = inside;
                                    a_1 = (_e1857 * _e1858);
                                }
                            } else {
                                let _e1860 = dr_decal_frag_global.uStyle;
                                if (_e1860 == 13i) {
                                    {
                                        let _e1863 = p_20;
                                        let _e1865 = dr_decal_frag_cinderBed(_e1863, 0f);
                                        bed_2 = _e1865;
                                        let _e1869 = fc_3;
                                        let _e1874 = fc_3;
                                        worn = (smoothstep(0.15f, 0.62f, _e1869) * (1f - smoothstep(0.65f, 0.99f, _e1874)));
                                        let _e1879 = dr_decal_frag_vGroundXZ_1;
                                        let _e1881 = dr_decal_frag_riskAt(_e1879, 1f);
                                        risk_2 = _e1881;
                                        let _e1883 = dr_decal_frag_global.uColor;
                                        let _e1886 = dr_decal_frag_global.uRim;
                                        let _e1888 = bed_2;
                                        col = mix((_e1883 * 0.42f), _e1886, vec3((0.3f * _e1888.x)));
                                        let _e1893 = inside;
                                        let _e1894 = worn;
                                        let _e1898 = bed_2;
                                        let _e1903 = risk_2;
                                        if (_e1903 < 0.5f) {
                                            local_23 = 0f;
                                        } else {
                                            let _e1907 = risk_2;
                                            if (_e1907 < 1.5f) {
                                                local_22 = 0.4f;
                                            } else {
                                                local_22 = 1f;
                                            }
                                            let _e1913 = local_22;
                                            local_23 = _e1913;
                                        }
                                        let _e1915 = local_23;
                                        a_1 = (((_e1893 * _e1894) * (0.12f + (0.42f * _e1898.x))) * _e1915);
                                    }
                                } else {
                                    let _e1917 = dr_decal_frag_global.uStyle;
                                    if (_e1917 == 12i) {
                                        {
                                            let _e1920 = sd_1;
                                            let _e1923 = aa_4;
                                            let _e1924 = dr_decal_frag_bandAt(_e1920, 0.075f, 0.05f, _e1923);
                                            let _e1925 = p_20;
                                            let _e1929 = aa_4;
                                            let _e1930 = dr_decal_frag_bandAt(_e1925.y, 0f, 0.05f, _e1929);
                                            let _e1931 = inside;
                                            a_1 = max(_e1924, (_e1930 * _e1931));
                                            let _e1934 = dr_decal_frag_global.uRim;
                                            col = _e1934;
                                        }
                                    } else {
                                        let _e1935 = dr_decal_frag_global.uStyle;
                                        if (_e1935 == 11i) {
                                            {
                                                let _e1938 = inside;
                                                let _e1940 = p_20;
                                                let _e1942 = p_20;
                                                a_1 = ((_e1938 * step(0.7f, fract(((_e1940.x + _e1942.y) * 1.5f)))) * 0.55f);
                                                let _e1952 = dr_decal_frag_global.uColor;
                                                col = _e1952;
                                            }
                                        } else {
                                            let _e1953 = dr_decal_frag_global.uStyle;
                                            if (_e1953 == 10i) {
                                                {
                                                    let _e1956 = p_20;
                                                    let _e1958 = p_20;
                                                    angle_1 = abs(atan2(_e1956.x, (_e1958.y + 0.000001f)));
                                                    let _e1966 = aa_4;
                                                    width_1 = max(0.045f, (_e1966 * 1.6f));
                                                    let _e1972 = dr_decal_frag_global.uShape;
                                                    radius = max(0.15f, _e1972.x);
                                                    let _e1976 = d_8;
                                                    let _e1977 = radius;
                                                    let _e1978 = width_1;
                                                    let _e1981 = dr_decal_frag_linearZoneBand(_e1976, _e1977, (_e1978 * 2f));
                                                    zone_1 = _e1981;
                                                    let _e1983 = zone_1;
                                                    let _e1988 = angle_1;
                                                    arc = (_e1983.x * (1f - smoothstep(1.02f, 1.13f, _e1988)));
                                                    let _e1993 = p_20;
                                                    let _e1995 = radius;
                                                    let _e2000 = radius;
                                                    let _e2003 = radius;
                                                    let _e2006 = radius;
                                                    let _e2009 = radius;
                                                    let _e2012 = width_1;
                                                    let _e2015 = dr_decal_frag_linearAimArrow((_e1993 - vec2<f32>(0f, (_e1995 * 0.46f))), (_e2000 * 0.5f), (_e2003 * 0.055f), (_e2006 * 0.24f), (_e2009 * 0.18f), (_e2012 * 0.45f));
                                                    arrow = _e2015;
                                                    let _e2017 = arrow;
                                                    let _e2021 = arrow;
                                                    tip = max((_e2017.x * 0.85f), _e2021.y);
                                                    let _e2025 = inside;
                                                    let _e2026 = arc;
                                                    let _e2029 = tip;
                                                    let _e2030 = dr_decal_frag_global.uPattern;
                                                    a_1 = (_e2025 * max((_e2026 * 0.83f), (_e2029 * _e2030)));
                                                    let _e2034 = dr_decal_frag_global.uRim;
                                                    col = _e2034;
                                                }
                                            } else {
                                                let _e2035 = dr_decal_frag_global.uStyle;
                                                if (_e2035 == 9i) {
                                                    {
                                                        let _e2038 = p_20;
                                                        let _e2040 = p_20;
                                                        ang_7 = atan2(_e2038.x, _e2040.y);
                                                        let _e2044 = ang_7;
                                                        let _e2050 = dr_decal_frag_global.uSeed;
                                                        phase_2 = fract((((_e2044 / 6.283185f) + 0.5f) * max(2f, _e2050)));
                                                        let _e2057 = phase_2;
                                                        let _e2062 = phase_2;
                                                        on = (smoothstep(0.18f, 0.29f, _e2057) * (1f - smoothstep(0.91f, 1f, _e2062)));
                                                        let _e2067 = dr_decal_frag_global.uShape;
                                                        width_2 = clamp((_e2067.x * 0.2f), 0.025f, 0.2f);
                                                        let _e2077 = width_2;
                                                        let _e2078 = sd_1;
                                                        let _e2079 = width_2;
                                                        relief = (1f - smoothstep(0.01f, _e2077, abs((_e2078 - _e2079))));
                                                        let _e2085 = dr_decal_frag_global.uPattern;
                                                        let _e2089 = p_20;
                                                        let _e2091 = dr_decal_frag_global.uShape;
                                                        pip = (_e2085 * (1f - smoothstep(0.045f, 0.085f, length((_e2089 - vec2<f32>(0f, (_e2091.x - 0.21f)))))));
                                                        let _e2102 = dr_decal_frag_global.uColor;
                                                        let _e2105 = dr_decal_frag_global.uRim;
                                                        let _e2108 = relief;
                                                        col = mix((_e2102 * 0.39f), _e2105, vec3((0.32f + (0.68f * _e2108))));
                                                        let _e2113 = on;
                                                        let _e2114 = inside;
                                                        let _e2116 = relief;
                                                        let _e2120 = phase_2;
                                                        let _e2124 = pip;
                                                        a_1 = max((((_e2113 * _e2114) * _e2116) * (0.51f + (0.36f * _e2120))), _e2124);
                                                    }
                                                } else {
                                                    {
                                                        let _e2127 = fc_3;
                                                        f_2 = (1f - clamp(_e2127, 0f, 1f));
                                                        let _e2133 = f_2;
                                                        let _e2134 = f_2;
                                                        a_1 = (_e2133 * _e2134);
                                                        let _e2136 = dr_decal_frag_global.uColor;
                                                        col = (_e2136 * 1.4f);
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    let _e2139 = a_1;
    a_1 = clamp(_e2139, 0f, 1f);
    let _e2143 = dr_decal_frag_global.uHostile;
    if (_e2143 > 0.5f) {
        {
            let _e2146 = p_20;
            let _e2148 = p_20;
            ang_8 = atan2(_e2146.x, _e2148.y);
            let _e2153 = dr_decal_frag_global.uKind;
            if (_e2153 == 1i) {
                let _e2156 = dr_decal_frag_global.uShape;
                local_24 = _e2156.y;
            } else {
                let _e2158 = dr_decal_frag_global.uShape;
                local_24 = _e2158.x;
            }
            let _e2161 = local_24;
            radius_1 = max(0.2f, _e2161);
            let _e2166 = dr_decal_frag_global.uUrgent;
            let _e2170 = dr_decal_frag_global.uRankRims;
            let _e2173 = aa_4;
            strokeW = max(((0.22f + (0.06f * _e2166)) + (0.018f * _e2170)), (_e2173 * 3.6f));
            let _e2178 = radius_1;
            let _e2179 = sd_1;
            let _e2181 = radius_1;
            let _e2182 = strokeW;
            let _e2183 = dr_decal_frag_linearZoneBand((_e2178 - _e2179), _e2181, _e2182);
            zone_2 = _e2183;
            let _e2185 = inside;
            let _e2186 = zone_2;
            let _e2189 = zone_2;
            rim_2 = (_e2185 * max(_e2186.x, (0.38f * _e2189.y)));
            let _e2199 = dr_decal_frag_global.uStyle;
            if (_e2199 == 2i) {
                {
                    let _e2202 = inside;
                    a_1 = (_e2202 * 0.24f);
                    let _e2205 = dr_decal_frag_global.uColor;
                    col = _e2205;
                }
            }
            let _e2206 = dr_decal_frag_global.uVerb;
            if (_e2206 == 1i) {
                {
                    let _e2209 = ang_8;
                    let _e2211 = dr_decal_frag_global.uShape;
                    side_4 = abs((abs(_e2209) - _e2211.y));
                    let _e2216 = side_4;
                    let _e2219 = d_8;
                    let _e2220 = radius_1;
                    let _e2224 = aa_4;
                    let _e2225 = dr_decal_frag_bandAt(_e2219, (_e2220 * 0.6f), 0.15f, _e2224);
                    mark_1 = (step(_e2216, 0.06f) * _e2225);
                }
            }
            let _e2227 = dr_decal_frag_global.uVerb;
            if (_e2227 == 2i) {
                {
                    rimOnly = 1f;
                    let _e2231 = d_8;
                    let _e2232 = radius_1;
                    let _e2235 = dr_decal_frag_global.uProgress;
                    let _e2240 = aa_4;
                    let _e2241 = dr_decal_frag_bandAt(_e2231, (_e2232 * (1.6f - (0.6f * _e2235))), 0.05f, _e2240);
                    mark_1 = _e2241;
                    let _e2242 = p_20;
                    let _e2244 = radius_1;
                    q_4 = (_e2242 / vec2(max(0.3f, (_e2244 * 0.27f))));
                    let _e2251 = q_4;
                    let _e2256 = q_4;
                    let _e2260 = q_4;
                    let _e2263 = q_4;
                    sh = max((abs(_e2251.x) - 0.68f), max((_e2256.y - 0.8f), ((-(_e2260.y) + (abs(_e2263.x) * 0.7f)) - 0.75f)));
                    let _e2274 = mark_1;
                    let _e2275 = sh;
                    let _e2278 = aa_4;
                    let _e2279 = dr_decal_frag_bandAt(_e2275, 0f, 0.1f, _e2278);
                    mark_1 = max(_e2274, _e2279);
                    let _e2281 = mark_1;
                    let _e2282 = q_4;
                    let _e2285 = q_4;
                    let _e2292 = aa_4;
                    let _e2293 = dr_decal_frag_bandAt(_e2282.x, (0.13f * sin((_e2285.y * 6f))), 0.07f, _e2292);
                    let _e2294 = q_4;
                    mark_1 = max(_e2281, (_e2293 * step(abs(_e2294.y), 0.63f)));
                }
            }
            let _e2301 = dr_decal_frag_global.uVerb;
            let _e2304 = dr_decal_frag_global.uVerb;
            let _e2308 = dr_decal_frag_global.uVerb;
            if (((_e2301 == 3i) || (_e2304 == 4i)) || (_e2308 == 5i)) {
                {
                    let _e2312 = dr_decal_frag_global.uVerb;
                    outwards = (_e2312 == 3i);
                    let _e2316 = outwards;
                    if _e2316 {
                        let _e2319 = dr_decal_frag_global.uProgress;
                        local_25 = (1f - step(0.8f, _e2319));
                    } else {
                        local_25 = 1f;
                    }
                    let _e2324 = local_25;
                    rimOnly = _e2324;
                    let _e2325 = p_20;
                    q_5 = abs(_e2325);
                    let _e2328 = q_5;
                    let _e2330 = q_5;
                    let _e2333 = q_5;
                    let _e2335 = q_5;
                    q_5 = vec2<f32>(min(_e2328.x, _e2330.y), max(_e2333.x, _e2335.y));
                    let _e2339 = outwards;
                    if _e2339 {
                        let _e2340 = radius_1;
                        local_26 = (_e2340 + 0.49f);
                    } else {
                        let _e2343 = radius_1;
                        local_26 = (_e2343 * 0.75f);
                    }
                    let _e2347 = local_26;
                    at_1 = _e2347;
                    let _e2349 = at_1;
                    let _e2350 = outwards;
                    if _e2350 {
                        local_27 = -1f;
                    } else {
                        local_27 = 1f;
                    }
                    let _e2355 = local_27;
                    let _e2356 = q_5;
                    tip_1 = (_e2349 + (_e2355 * _e2356.x));
                    let _e2361 = q_5;
                    let _e2363 = tip_1;
                    let _e2365 = aa_4;
                    let _e2366 = dr_decal_frag_bandAt(_e2361.y, _e2363, 0.065f, _e2365);
                    let _e2367 = q_5;
                    let _e2370 = radius_1;
                    mark_1 = (_e2366 * step(_e2367.x, min(0.38f, (_e2370 * 0.22f))));
                    let _e2376 = outwards;
                    if !(_e2376) {
                        {
                            let _e2378 = dr_decal_frag_global.uVerb;
                            if (_e2378 == 5i) {
                                local_28 = 1f;
                            } else {
                                local_28 = 5f;
                            }
                            let _e2384 = local_28;
                            n_6 = _e2384;
                            let _e2386 = ang_8;
                            let _e2391 = n_6;
                            id = floor((((_e2386 + 3.14159f) / 6.28318f) * _e2391));
                            let _e2395 = ang_8;
                            let _e2400 = n_6;
                            phase_3 = (fract((((_e2395 + 3.14159f) / 6.28318f) * _e2400)) - 0.5f);
                            let _e2406 = phase_3;
                            let _e2409 = radius_1;
                            let _e2411 = n_6;
                            let _e2413 = d_8;
                            let _e2414 = radius_1;
                            pd = length(vec2<f32>((((_e2406 * 6.28318f) * _e2409) / _e2411), ((_e2413 - _e2414) + 0.27f)));
                            let _e2421 = mark_1;
                            let _e2422 = id;
                            let _e2423 = dr_decal_frag_global.uPips;
                            if (_e2422 < _e2423) {
                                let _e2428 = pd;
                                local_29 = (1f - smoothstep(0.1f, 0.15f, _e2428));
                            } else {
                                let _e2431 = pd;
                                let _e2434 = aa_4;
                                let _e2435 = dr_decal_frag_bandAt(_e2431, 0.12f, 0.035f, _e2434);
                                local_29 = _e2435;
                            }
                            let _e2437 = local_29;
                            mark_1 = max(_e2421, _e2437);
                        }
                    }
                }
            }
            let _e2439 = dr_decal_frag_global.uVerb;
            if (_e2439 == 6i) {
                {
                    rimOnly = 1f;
                    rim_2 = 0f;
                    let _e2444 = sd_1;
                    let _e2447 = aa_4;
                    let _e2448 = dr_decal_frag_bandAt(_e2444, 0.09f, 0.07f, _e2447);
                    let _e2450 = ang_8;
                    let _e2454 = ang_8;
                    let _e2461 = dr_decal_frag_global.uProgress;
                    mark_1 = ((_e2448 * step(0.524f, abs(_e2450))) * step(((_e2454 + 3.14159f) / 6.28318f), (1f - (0.82f * _e2461))));
                }
            }
            let _e2466 = dr_decal_frag_global.uVerb;
            let _e2469 = dr_decal_frag_global.uKind;
            let _e2473 = dr_decal_frag_global.uGapEnd;
            if (((_e2466 == 8i) && (_e2469 == 3i)) && (_e2473 != 0f)) {
                {
                    let _e2477 = dr_decal_frag_global.uGapEnd;
                    if (_e2477 > 0f) {
                        let _e2480 = dr_decal_frag_global.uShape;
                        local_30 = (_e2480.x + 0.18f);
                    } else {
                        local_30 = -0.18f;
                    }
                    let _e2487 = local_30;
                    endY = _e2487;
                    let _e2489 = p_20;
                    let _e2491 = endY;
                    let _e2493 = aa_4;
                    let _e2494 = dr_decal_frag_bandAt(_e2489.y, _e2491, 0.065f, _e2493);
                    let _e2495 = p_20;
                    let _e2498 = dr_decal_frag_global.uShape;
                    cap = (_e2494 * step(abs(_e2495.x), (_e2498.y * 0.43f)));
                    let _e2505 = p_20;
                    let _e2508 = dr_decal_frag_global.uShape;
                    let _e2513 = aa_4;
                    let _e2514 = dr_decal_frag_bandAt(abs(_e2505.x), (_e2508.y * 0.43f), 0.065f, _e2513);
                    let _e2515 = p_20;
                    let _e2517 = endY;
                    let _e2519 = dr_decal_frag_global.uGapEnd;
                    hook = (_e2514 * step(abs(((_e2515.y - _e2517) - (_e2519 * 0.13f))), 0.13f));
                    let _e2528 = cap;
                    let _e2529 = hook;
                    mark_1 = max(_e2528, _e2529);
                }
            } else {
                let _e2531 = dr_decal_frag_global.uVerb;
                if (_e2531 == 8i) {
                    {
                        let _e2534 = dr_decal_frag_global.uKind;
                        if (_e2534 == 1i) {
                            let _e2537 = d_8;
                            let _e2539 = dr_decal_frag_global.uShape;
                            let _e2545 = aa_4;
                            let _e2546 = dr_decal_frag_bandAt(_e2537, max(0.1f, (_e2539.x - 0.19f)), 0.065f, _e2545);
                            let _e2548 = ang_8;
                            local_31 = (_e2546 * step(0.3f, fract((_e2548 * 1.27f))));
                        } else {
                            let _e2554 = p_20;
                            let _e2557 = dr_decal_frag_global.uShape;
                            let _e2564 = aa_4;
                            let _e2565 = dr_decal_frag_bandAt(abs(_e2554.x), ((_e2557.y * 0.5f) + 0.18f), 0.065f, _e2564);
                            let _e2567 = p_20;
                            local_31 = (_e2565 * step(0.6f, fract((_e2567.y * 0.22f))));
                        }
                        let _e2575 = local_31;
                        mark_1 = _e2575;
                    }
                }
            }
            let _e2576 = dr_decal_frag_global.uVerb;
            if (_e2576 == 9i) {
                {
                    rimOnly = 1f;
                    rim_2 = 0f;
                    let _e2581 = sd_1;
                    let _e2584 = aa_4;
                    let _e2585 = dr_decal_frag_bandAt(_e2581, 0.12f, 0.06f, _e2584);
                    let _e2587 = fc_3;
                    mark_1 = (_e2585 * step(0.45f, _e2587));
                }
            }
            let _e2590 = dr_decal_frag_global.uVerb;
            let _e2593 = dr_decal_frag_global.uSecondary;
            if ((_e2590 == 10i) || (_e2593 == 10i)) {
                {
                    let _e2599 = dr_decal_frag_global.uSeed;
                    rimOnly = (1f - step(0f, _e2599));
                    let _e2602 = dr_decal_frag_global.uSeed;
                    order = abs(_e2602);
                    let _e2605 = dr_decal_frag_global.uKind;
                    if (_e2605 == 3i) {
                        let _e2608 = p_20;
                        let _e2610 = dr_decal_frag_global.uShape;
                        let _e2615 = p_20;
                        let _e2617 = dr_decal_frag_global.uShape;
                        local_32 = vec2<f32>((_e2608.y - (_e2610.x * 0.52f)), ((_e2615.x - (_e2617.y * 0.5f)) + 0.26f));
                    } else {
                        let _e2625 = p_20;
                        let _e2627 = p_20;
                        let _e2629 = radius_1;
                        local_32 = vec2<f32>(_e2625.x, ((_e2627.y - _e2629) + 0.28f));
                    }
                    let _e2635 = local_32;
                    q_6 = _e2635;
                    let _e2640 = q_6;
                    dots = (1f - smoothstep(0.1f, 0.16f, length(_e2640)));
                    let _e2645 = order;
                    if (_e2645 > 1f) {
                        let _e2648 = dots;
                        let _e2652 = q_6;
                        dots = max(_e2648, (1f - smoothstep(0.1f, 0.16f, length((_e2652 - vec2<f32>(0.38f, 0f))))));
                    }
                    let _e2661 = order;
                    if (_e2661 > 2f) {
                        let _e2664 = dots;
                        let _e2668 = q_6;
                        dots = max(_e2664, (1f - smoothstep(0.1f, 0.16f, length((_e2668 - vec2<f32>(-0.38f, 0f))))));
                    }
                    let _e2678 = mark_1;
                    let _e2679 = dots;
                    mark_1 = max(_e2678, _e2679);
                }
            }
            let _e2681 = dr_decal_frag_global.uVerb;
            if (_e2681 == 11i) {
                {
                    rimOnly = 1f;
                    rim_2 = 0f;
                    let _e2686 = d_8;
                    let _e2687 = radius_1;
                    let _e2688 = dr_decal_frag_global.uProgress;
                    let _e2691 = aa_4;
                    let _e2692 = dr_decal_frag_bandAt(_e2686, (_e2687 * _e2688), 0.08f, _e2691);
                    mark_1 = (_e2692 * 0.5f);
                }
            }
            let _e2695 = a_1;
            let _e2696 = dr_decal_frag_global.uFill;
            a_1 = (_e2695 * _e2696);
            let _e2698 = dr_decal_frag_global.uUrgent;
            let _e2701 = dr_decal_frag_vGroundXZ_1;
            let _e2703 = dr_decal_frag_riskAt(_e2701, 0f);
            if ((_e2698 < 0.5f) && (_e2703 < 0.5f)) {
                let _e2707 = a_1;
                a_1 = (_e2707 * 0.7f);
            }
            let _e2710 = rimOnly;
            if (_e2710 > 0.5f) {
                {
                    a_1 = 0f;
                }
            }
            let _e2714 = dr_decal_frag_global.uLow;
            let _e2717 = dr_decal_frag_global.uVerb;
            let _e2721 = dr_decal_frag_global.uSecondary;
            if (((_e2714 > 0.5f) || (_e2717 == 7i)) || (_e2721 == 7i)) {
                {
                    let _e2725 = p_20;
                    let _e2727 = dr_decal_frag_global.uKind;
                    if (_e2727 == 3i) {
                        let _e2731 = dr_decal_frag_global.uShape;
                        local_33 = (0.5f * _e2731.x);
                    } else {
                        local_33 = 0f;
                    }
                    let _e2736 = local_33;
                    q_7 = (_e2725 - vec2<f32>(0f, _e2736));
                    let _e2740 = mark_1;
                    let _e2741 = inside;
                    let _e2742 = q_7;
                    let _e2745 = q_7;
                    let _e2750 = aa_4;
                    let _e2751 = dr_decal_frag_bandAt(_e2742.y, (0.18f - abs(_e2745.x)), 0.06f, _e2750);
                    let _e2756 = q_7;
                    mark_1 = max(_e2740, ((_e2741 * _e2751) * (1f - smoothstep(0.27f, 0.37f, abs(_e2756.x)))));
                }
            }
            let _e2763 = dr_decal_frag_global.uVerb;
            let _e2766 = dr_decal_frag_global.uVerb;
            let _e2770 = dr_decal_frag_global.uVerb;
            if (((_e2763 != 6i) && (_e2766 != 9i)) && (_e2770 != 11i)) {
                {
                    let _e2774 = inside;
                    let _e2775 = sd_1;
                    let _e2776 = strokeW;
                    let _e2778 = aa_4;
                    let _e2782 = aa_4;
                    let _e2786 = aa_4;
                    let _e2787 = dr_decal_frag_bandAt(_e2775, (_e2776 + max(0.065f, _e2778)), max(0.075f, (_e2782 * 1.35f)), _e2786);
                    keyline = (_e2774 * _e2787);
                    let _e2790 = col;
                    let _e2795 = keyline;
                    col = mix(_e2790, vec3<f32>(0.018f, 0.006f, 0.008f), vec3(_e2795));
                    let _e2798 = a_1;
                    let _e2799 = keyline;
                    a_1 = max(_e2798, (_e2799 * 0.97f));
                }
            }
            let _e2803 = rim_2;
            let _e2804 = mark_1;
            ink = max(_e2803, _e2804);
            let _e2807 = col;
            let _e2808 = dr_decal_frag_global.uVerb;
            if (_e2808 == 6i) {
                local_34 = vec3<f32>(0.35f, 0.92f, 1f);
            } else {
                let _e2815 = dr_decal_frag_global.uRim;
                local_34 = _e2815;
            }
            let _e2817 = local_34;
            let _e2818 = ink;
            col = mix(_e2807, _e2817, vec3(_e2818));
            let _e2821 = col;
            let _e2826 = rim_2;
            let _e2827 = dr_decal_frag_global.uUrgent;
            col = mix(_e2821, vec3<f32>(1f, 0.68f, 0.36f), vec3(((_e2826 * _e2827) * 0.36f)));
            let _e2833 = col;
            let _e2835 = dr_decal_frag_global.uInkGain;
            let _e2836 = ink;
            col = (_e2833 * mix(1f, _e2835, _e2836));
            let _e2839 = a_1;
            let _e2840 = ink;
            a_1 = max(_e2839, (_e2840 * 0.96f));
            let _e2845 = inside;
            let _e2848 = aa_4;
            let _e2849 = aa_4;
            let _e2854 = sd_1;
            lip = ((1f - _e2845) * (1f - smoothstep(_e2848, ((_e2849 * 2.5f) + 0.035f), -(_e2854))));
            let _e2860 = dr_decal_frag_global.uVerb;
            if (_e2860 == 6i) {
                let _e2863 = lip;
                let _e2865 = ang_8;
                let _e2868 = ang_8;
                let _e2875 = dr_decal_frag_global.uProgress;
                lip = (_e2863 * (step(0.524f, abs(_e2865)) * step(((_e2868 + 3.14159f) / 6.28318f), (1f - (0.82f * _e2875)))));
            }
            let _e2881 = dr_decal_frag_global.uVerb;
            if (_e2881 == 11i) {
                lip = 0f;
            }
            let _e2885 = lip;
            let _e2886 = dr_decal_frag_global.uProfile;
            shade = (_e2885 * _e2886.y);
            let _e2890 = a_1;
            let _e2891 = shade;
            let _e2893 = a_1;
            outA = (_e2890 + (_e2891 * (1f - _e2893)));
            let _e2898 = col;
            let _e2899 = a_1;
            let _e2905 = shade;
            let _e2908 = a_1;
            let _e2912 = outA;
            col = (((_e2898 * _e2899) + ((vec3<f32>(0.012f, 0.008f, 0.008f) * _e2905) * (1f - _e2908))) / vec3(max(_e2912, 0.0001f)));
            let _e2917 = outA;
            a_1 = _e2917;
        }
    }
    let _e2921 = dr_decal_frag_global.uMin;
    let _e2922 = e;
    let _e2924 = dr_decal_frag_vLocal_1;
    let _e2926 = dr_decal_frag_vLocal_1;
    let _e2927 = dr_decal_frag_global.uMax;
    let _e2928 = e;
    inR = (step((_e2921 - _e2922), _e2924) * step(_e2926, (_e2927 + _e2928)));
    let _e2933 = a_1;
    let _e2934 = inR;
    let _e2936 = inR;
    a_1 = (_e2933 * (_e2934.x * _e2936.y));
    let _e2940 = col;
    let _e2941 = a_1;
    let _e2942 = dr_decal_frag_global.uAlpha;
    dr_decal_frag_drColor = vec4<f32>(_e2940.x, _e2940.y, _e2940.z, (_e2941 * _e2942));
    return;
}

fn dr_decal_frag_main(vLocal: vec2<f32>, vGroundXZ: vec2<f32>) -> dr_decal_frag_FragmentOutput {
    dr_decal_frag_vLocal_1 = vLocal;
    dr_decal_frag_vGroundXZ_1 = vGroundXZ;
    dr_decal_frag_main_1();
    let _e71 = dr_decal_frag_drColor;
    return dr_decal_frag_FragmentOutput(_e71);
}
`}},"1251zli.1m8yxep":{name:"health",vertex:{uniforms:[{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"iPos",type:"vec3"},{name:"iData",type:"vec4"},{name:"iMisc",type:"vec4"},{name:"iFlags",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"flags",type:"vec3",read:"dr_health_vertResult.dr_health_vert_flags"},{name:"vXY",type:"vec2",read:"dr_health_vertResult.dr_health_vert_vXY"},{name:"vData",type:"vec4",read:"dr_health_vertResult.dr_health_vert_vData"},{name:"vMisc",type:"vec4",read:"dr_health_vertResult.dr_health_vert_vMisc"}],wgsl:`fn dr_health_vert(arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_iPos: vec3f, in_iData: vec4f, in_iMisc: vec4f, in_iFlags: vec3f, in_position: vec3f) -> vec4f {
dr_health_vert_global = dr_health_vert_DrInputs(arg_viewMatrix, arg_projectionMatrix);
dr_health_vertResult = dr_health_vert_main(in_iPos, in_iData, in_iMisc, in_iFlags, in_position);
return dr_health_vertResult.dr_health_vert_gl_Position;
}
var<private> dr_health_vertResult: dr_health_vert_VertexOutput;
struct dr_health_vert_DrInputs {
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_health_vert_VertexOutput {
    dr_health_vert_flags: vec3<f32>,
    dr_health_vert_vXY: vec2<f32>,
    dr_health_vert_vData: vec4<f32>,
    dr_health_vert_vMisc: vec4<f32>,
    dr_health_vert_gl_Position: vec4<f32>,
}

var<private> dr_health_vert_iPos_1: vec3<f32>;
var<private> dr_health_vert_iData_1: vec4<f32>;
var<private> dr_health_vert_iMisc_1: vec4<f32>;
var<private> dr_health_vert_iFlags_1: vec3<f32>;
var<private> dr_health_vert_position_1: vec3<f32>;
var<private> dr_health_vert_flags: vec3<f32>;
var<private> dr_health_vert_vXY: vec2<f32>;
var<private> dr_health_vert_vData: vec4<f32>;
var<private> dr_health_vert_vMisc: vec4<f32>;
var<private> dr_health_vert_global: dr_health_vert_DrInputs;
var<private> dr_health_vert_gl_Position: vec4<f32>;

fn dr_health_vert_camRight() -> vec3<f32> {
    let _e17 = dr_health_vert_global.viewMatrix[0][0];
    let _e22 = dr_health_vert_global.viewMatrix[1][0];
    let _e27 = dr_health_vert_global.viewMatrix[2][0];
    return vec3<f32>(_e17, _e22, _e27);
}

fn dr_health_vert_camUp() -> vec3<f32> {
    let _e17 = dr_health_vert_global.viewMatrix[0][1];
    let _e22 = dr_health_vert_global.viewMatrix[1][1];
    let _e27 = dr_health_vert_global.viewMatrix[2][1];
    return vec3<f32>(_e17, _e22, _e27);
}

fn dr_health_vert_main_1() {
    var w: f32;
    var local: f32;
    var y0_: f32;
    var height: f32;
    var ly: f32;
    var distanceScale: f32;
    var p: vec3<f32>;
    var local_1: f32;

    let _e13 = dr_health_vert_iMisc_1;
    w = _e13.x;
    let _e16 = dr_health_vert_iData_1;
    if (_e16.w > 0f) {
        local = -0.13f;
    } else {
        local = 0f;
    }
    let _e24 = local;
    y0_ = _e24;
    let _e28 = dr_health_vert_iMisc_1;
    height = (0.1f + (0.025f * _e28.z));
    let _e33 = y0_;
    let _e34 = height;
    let _e37 = dr_health_vert_position_1;
    ly = mix(_e33, (_e34 + 0.22f), (_e37.y + 0.5f));
    let _e43 = dr_health_vert_iFlags_1;
    dr_health_vert_flags = _e43;
    let _e44 = dr_health_vert_global.viewMatrix;
    let _e45 = dr_health_vert_iPos_1;
    distanceScale = clamp((-((_e44 * vec4<f32>(_e45.x, _e45.y, _e45.z, 1f)).z) / 12f), 1f, 2.4f);
    let _e60 = dr_health_vert_iPos_1;
    let _e61 = dr_health_vert_camRight();
    let _e62 = dr_health_vert_position_1;
    let _e65 = w;
    let _e67 = dr_health_vert_camUp();
    let _e68 = ly;
    let _e71 = distanceScale;
    p = (_e60 + ((((_e61 * _e62.x) * _e65) + (_e67 * _e68)) * _e71));
    let _e75 = dr_health_vert_position_1;
    let _e79 = ly;
    if (_e79 >= 0f) {
        let _e82 = ly;
        let _e83 = height;
        local_1 = ((_e82 / _e83) * 0.1f);
    } else {
        let _e87 = ly;
        local_1 = _e87;
    }
    let _e89 = local_1;
    dr_health_vert_vXY = vec2<f32>((_e75.x + 0.5f), _e89);
    let _e91 = dr_health_vert_iData_1;
    dr_health_vert_vData = _e91;
    let _e92 = dr_health_vert_iMisc_1;
    dr_health_vert_vMisc = _e92;
    let _e94 = dr_health_vert_global.projectionMatrix;
    let _e95 = dr_health_vert_global.viewMatrix;
    let _e97 = p;
    dr_health_vert_gl_Position = ((_e94 * _e95) * vec4<f32>(_e97.x, _e97.y, _e97.z, 1f));
    return;
}

fn dr_health_vert_main(iPos: vec3<f32>, iData: vec4<f32>, iMisc: vec4<f32>, iFlags: vec3<f32>, position: vec3<f32>) -> dr_health_vert_VertexOutput {
    dr_health_vert_iPos_1 = iPos;
    dr_health_vert_iData_1 = iData;
    dr_health_vert_iMisc_1 = iMisc;
    dr_health_vert_iFlags_1 = iFlags;
    dr_health_vert_position_1 = position;
    dr_health_vert_main_1();
    let _e33 = dr_health_vert_flags;
    let _e35 = dr_health_vert_vXY;
    let _e37 = dr_health_vert_vData;
    let _e39 = dr_health_vert_vMisc;
    let _e41 = dr_health_vert_gl_Position;
    return dr_health_vert_VertexOutput(_e33, _e35, _e37, _e39, _e41);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"flags",type:"vec3"},{name:"vXY",type:"vec2"},{name:"vData",type:"vec4"},{name:"vMisc",type:"vec4"}],outputs:[],wgsl:`fn dr_health_frag(in_flags: vec3f, in_vXY: vec2f, in_vData: vec4f, in_vMisc: vec4f) -> vec4f {
let drResult = dr_health_frag_main(in_flags, in_vXY, in_vData, in_vMisc);
return drResult.dr_health_frag_drColor;
}
struct dr_health_frag_FragmentOutput {
    dr_health_frag_drColor: vec4<f32>,
}

var<private> dr_health_frag_flags_1: vec3<f32>;
var<private> dr_health_frag_vXY_1: vec2<f32>;
var<private> dr_health_frag_vData_1: vec4<f32>;
var<private> dr_health_frag_vMisc_1: vec4<f32>;
var<private> dr_health_frag_drColor: vec4<f32>;

fn dr_health_frag_main_1() {
    var u: f32;
    var y: f32;
    var bx: f32;
    var col: vec3<f32>;
    var h: f32;
    var x: f32;
    var border: f32;
    var hp: f32;
    var shield: f32;
    var lag: f32;
    var fill: vec3<f32>;
    var cy: f32;
    var border_1: f32;
    var local: vec3<f32>;
    var fill_1: vec3<f32>;
    var local_1: vec3<f32>;

    let _e5 = dr_health_frag_vXY_1;
    u = _e5.x;
    let _e8 = dr_health_frag_vXY_1;
    y = _e8.y;
    let _e12 = dr_health_frag_vMisc_1;
    bx = (0.018f / _e12.x);
    let _e17 = y;
    if (_e17 > 0.1f) {
        {
            let _e20 = y;
            h = ((_e20 - 0.1f) * 9f);
            let _e26 = u;
            x = ((_e26 - 0.5f) * 8f);
            let _e32 = dr_health_frag_flags_1;
            let _e36 = x;
            let _e41 = h;
            let _e42 = x;
            let _e51 = dr_health_frag_flags_1;
            let _e55 = x;
            if ((((_e32.y > 0.5f) && (abs(_e36) < 0.7f)) && (abs(((_e41 - abs(_e42)) - 0.18f)) < 0.22f)) && ((_e51.y < 1.5f) || (abs(_e55) > 0.23f))) {
                col = vec3<f32>(1f, 0.35f, 0.13f);
            } else {
                let _e65 = dr_health_frag_vMisc_1;
                let _e69 = x;
                let _e74 = h;
                let _e77 = x;
                if (((_e65.z > 3.5f) && (abs(_e69) < 1.25f)) && (_e74 < (0.55f + (0.55f * abs(cos((_e77 * 2.6f))))))) {
                    col = vec3<f32>(1f, 0.84f, 0.32f);
                } else {
                    let _e90 = dr_health_frag_vMisc_1;
                    let _e94 = x;
                    let _e96 = h;
                    if ((_e90.z > 2.5f) && ((abs(_e94) + abs((_e96 - 0.65f))) < 0.65f)) {
                        col = vec3<f32>(1f, 0.6f, 0.24f);
                    } else {
                        let _e108 = dr_health_frag_vMisc_1;
                        let _e112 = x;
                        let _e117 = h;
                        if ((_e108.z > 1.5f) && ((abs((abs(_e112) - 0.48f)) + abs((_e117 - 0.46f))) < 0.43f)) {
                            col = vec3<f32>(0.96f, 0.57f, 1f);
                        } else {
                            discard;
                        }
                    }
                }
            }
        }
    } else {
        let _e129 = y;
        if (_e129 >= 0f) {
            {
                let _e132 = u;
                let _e133 = bx;
                let _e136 = bx;
                let _e138 = u;
                let _e141 = y;
                let _e146 = y;
                border = (((step(_e132, _e133) + step((1f - _e136), _e138)) + step(_e141, 0.018f)) + step(0.082f, _e146));
                let _e150 = dr_health_frag_vData_1;
                hp = _e150.x;
                let _e153 = dr_health_frag_vData_1;
                shield = _e153.y;
                let _e156 = dr_health_frag_vData_1;
                lag = _e156.z;
                let _e169 = y;
                fill = mix(vec3<f32>(0.72f, 0.06f, 0.04f), vec3<f32>(1f, 0.24f, 0.12f), vec3(smoothstep(0.02f, 0.09f, _e169)));
                let _e174 = dr_health_frag_vMisc_1;
                if (_e174.z > 3.5f) {
                    fill = vec3<f32>(0.95f, 0.62f, 0.12f);
                } else {
                    let _e182 = dr_health_frag_vMisc_1;
                    if (_e182.z > 2.5f) {
                        fill = vec3<f32>(0.95f, 0.32f, 0.065f);
                    } else {
                        let _e190 = dr_health_frag_vMisc_1;
                        if (_e190.z > 1.5f) {
                            fill = vec3<f32>(0.73f, 0.23f, 0.92f);
                        }
                    }
                }
                col = vec3<f32>(0.05f, 0.03f, 0.04f);
                let _e202 = u;
                let _e203 = lag;
                if (_e202 < _e203) {
                    col = vec3<f32>(0.95f, 0.85f, 0.7f);
                }
                let _e209 = dr_health_frag_flags_1;
                if (_e209.x > 0.5f) {
                    let _e213 = fill;
                    let _e218 = u;
                    let _e220 = y;
                    fill = (_e213 * (0.48f + (0.52f * step(0.5f, fract(((14f * _e218) + (_e220 * 10f)))))));
                }
                let _e229 = u;
                let _e230 = hp;
                if (_e229 < _e230) {
                    let _e232 = fill;
                    col = _e232;
                }
                let _e233 = u;
                let _e234 = hp;
                let _e236 = u;
                let _e238 = hp;
                let _e239 = shield;
                if ((_e233 >= _e234) && (_e236 < min(1f, (_e238 + _e239)))) {
                    col = vec3<f32>(0.75f, 0.88f, 1f);
                }
                let _e248 = dr_health_frag_vMisc_1;
                let _e252 = u;
                if ((_e248.z > 2.5f) && (fract((_e252 * 3f)) < 0.025f)) {
                    col = vec3<f32>(0.15f, 0.09f, 0.09f);
                }
                let _e263 = dr_health_frag_flags_1;
                let _e267 = u;
                let _e270 = y;
                if ((_e263.z > 0.5f) && (abs((fract(((_e267 * 3f) + (_e270 * 4f))) - 0.3f)) < 0.025f)) {
                    col = vec3<f32>(1f, 0.89f, 0.62f);
                }
                let _e285 = dr_health_frag_vMisc_1;
                if (_e285.z > 0.5f) {
                    let _e289 = col;
                    let _e292 = border;
                    col = mix(_e289, vec3(0f), vec3(clamp(_e292, 0f, 1f)));
                }
            }
        } else {
            let _e298 = y;
            if (_e298 <= -0.03f) {
                {
                    let _e302 = y;
                    cy = (_e302 + 0.13f);
                    let _e306 = u;
                    let _e307 = bx;
                    let _e310 = bx;
                    let _e312 = u;
                    let _e315 = cy;
                    let _e320 = cy;
                    border_1 = (((step(_e306, _e307) + step((1f - _e310), _e312)) + step(_e315, 0.014f)) + step(0.086f, _e320));
                    let _e324 = dr_health_frag_vMisc_1;
                    if (_e324.y > 0.5f) {
                        local = vec3<f32>(0.55f, 1f, 1.1f);
                    } else {
                        local = vec3<f32>(0.9f, 0.55f, 0.22f);
                    }
                    let _e337 = local;
                    fill_1 = _e337;
                    let _e339 = u;
                    let _e340 = dr_health_frag_vData_1;
                    if (_e339 < _e340.w) {
                        let _e343 = fill_1;
                        local_1 = _e343;
                    } else {
                        local_1 = vec3<f32>(0.06f, 0.05f, 0.07f);
                    }
                    let _e349 = local_1;
                    col = _e349;
                    let _e350 = col;
                    let _e353 = border_1;
                    col = mix(_e350, vec3(0f), vec3(clamp(_e353, 0f, 1f)));
                }
            } else {
                {
                    discard;
                }
            }
        }
    }
    let _e359 = col;
    let _e360 = dr_health_frag_vMisc_1;
    dr_health_frag_drColor = vec4<f32>(_e359.x, _e359.y, _e359.z, _e360.w);
    return;
}

fn dr_health_frag_main(flags: vec3<f32>, vXY: vec2<f32>, vData: vec4<f32>, vMisc: vec4<f32>) -> dr_health_frag_FragmentOutput {
    dr_health_frag_flags_1 = flags;
    dr_health_frag_vXY_1 = vXY;
    dr_health_frag_vData_1 = vData;
    dr_health_frag_vMisc_1 = vMisc;
    dr_health_frag_main_1();
    let _e19 = dr_health_frag_drColor;
    return dr_health_frag_FragmentOutput(_e19);
}
`}},"7iobc4.9t9bti":{name:"overlay",vertex:{uniforms:[],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_overlay_vertResult.dr_overlay_vert_vUv"}],wgsl:`fn dr_overlay_vert(in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_overlay_vertResult = dr_overlay_vert_main(in_position, in_uv);
return dr_overlay_vertResult.dr_overlay_vert_gl_Position;
}
var<private> dr_overlay_vertResult: dr_overlay_vert_VertexOutput;
struct dr_overlay_vert_VertexOutput {
    dr_overlay_vert_vUv: vec2<f32>,
    dr_overlay_vert_gl_Position: vec4<f32>,
}

var<private> dr_overlay_vert_position_1: vec3<f32>;
var<private> dr_overlay_vert_uv_1: vec2<f32>;
var<private> dr_overlay_vert_vUv: vec2<f32>;
var<private> dr_overlay_vert_gl_Position: vec4<f32>;

fn dr_overlay_vert_main_1() {
    let _e3 = dr_overlay_vert_uv_1;
    dr_overlay_vert_vUv = _e3;
    let _e5 = dr_overlay_vert_position_1;
    let _e8 = (_e5.xy * 2f);
    dr_overlay_vert_gl_Position = vec4<f32>(_e8.x, _e8.y, 0f, 1f);
    return;
}

fn dr_overlay_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_overlay_vert_VertexOutput {
    dr_overlay_vert_position_1 = position;
    dr_overlay_vert_uv_1 = uv;
    dr_overlay_vert_main_1();
    let _e11 = dr_overlay_vert_vUv;
    let _e13 = dr_overlay_vert_gl_Position;
    return dr_overlay_vert_VertexOutput(_e11, _e13);
}
`},fragment:{uniforms:[{name:"uDirs",type:"vec3",count:3},{name:"uFlash",type:"vec4"},{name:"uHurt",type:"float"},{name:"uVig",type:"float"},{name:"uEdgeOnly",type:"float"}],textures:[],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_overlay_frag(arg_uDirs_0: vec3f, arg_uDirs_1: vec3f, arg_uDirs_2: vec3f, arg_uFlash: vec4f, arg_uHurt: f32, arg_uVig: f32, arg_uEdgeOnly: f32, in_vUv: vec2f) -> vec4f {
dr_overlay_frag_global = dr_overlay_frag_DrInputs(array<vec3f,3>(arg_uDirs_0, arg_uDirs_1, arg_uDirs_2), arg_uFlash, arg_uHurt, arg_uVig, arg_uEdgeOnly);
let drResult = dr_overlay_frag_main(in_vUv);
return drResult.dr_overlay_frag_drColor;
}
struct dr_overlay_frag_DrInputs {
    uDirs: array<vec3<f32>, 3>,
    uFlash: vec4<f32>,
    uHurt: f32,
    uVig: f32,
    uEdgeOnly: f32,
}

struct dr_overlay_frag_FragmentOutput {
    dr_overlay_frag_drColor: vec4<f32>,
}

var<private> dr_overlay_frag_vUv_1: vec2<f32>;
var<private> dr_overlay_frag_drColor: vec4<f32>;
var<private> dr_overlay_frag_global: dr_overlay_frag_DrInputs;

fn dr_overlay_frag_main_1() {
    var q: vec2<f32>;
    var r: f32;
    var edge: f32;
    var col: vec3<f32> = vec3(0f);
    var a: f32;
    var hurt: vec3<f32> = vec3<f32>(0.75f, 0.02f, 0.02f);
    var h: f32;
    var fl: f32;
    var i: i32 = 0i;
    var d: vec3<f32>;
    var ctr: vec2<f32>;
    var v: vec2<f32>;
    var u: f32;
    var w: f32;
    var k: f32;

    let _e12 = dr_overlay_frag_vUv_1;
    q = (_e12 - vec2(0.5f));
    let _e17 = q;
    r = length((_e17 * vec2<f32>(1.3f, 1f)));
    let _e26 = r;
    edge = smoothstep(0.32f, 0.78f, _e26);
    let _e32 = edge;
    let _e33 = dr_overlay_frag_global.uVig;
    a = (_e32 * _e33);
    let _e43 = q;
    let _e46 = q;
    let _e51 = dr_overlay_frag_global.uHurt;
    h = (smoothstep(0.38f, 0.5f, max(abs(_e43.x), abs(_e46.y))) * _e51);
    let _e54 = col;
    let _e55 = hurt;
    let _e56 = h;
    let _e57 = a;
    let _e58 = h;
    col = mix(_e54, _e55, vec3((_e56 / max((_e57 + _e58), 0.0001f))));
    let _e65 = a;
    let _e66 = h;
    let _e68 = a;
    let _e69 = h;
    a = ((_e65 + _e66) - (_e68 * _e69));
    let _e72 = dr_overlay_frag_global.uFlash;
    let _e75 = edge;
    let _e76 = dr_overlay_frag_global.uEdgeOnly;
    fl = (_e72.w * mix(1f, _e75, _e76));
    let _e80 = col;
    let _e81 = dr_overlay_frag_global.uFlash;
    let _e83 = fl;
    let _e84 = a;
    let _e85 = fl;
    col = mix(_e80, _e81.xyz, vec3((_e83 / max((_e84 + _e85), 0.0001f))));
    let _e92 = a;
    let _e93 = fl;
    let _e95 = a;
    let _e96 = fl;
    a = ((_e92 + _e93) - (_e95 * _e96));
    loop {
        let _e101 = i;
        if !((_e101 < 3i)) {
            break;
        }
        {
            let _e108 = i;
            let _e110 = dr_overlay_frag_global.uDirs[_e108];
            d = _e110;
            let _e112 = d;
            if (_e112.z < 0.5f) {
                continue;
            }
            let _e116 = d;
            let _e120 = d;
            let _e123 = d;
            ctr = ((_e116.xy * 0.44f) / vec2(max(abs(_e120.x), abs(_e123.y))));
            let _e130 = q;
            let _e131 = ctr;
            v = (_e130 - _e131);
            let _e134 = v;
            let _e135 = d;
            u = dot(_e134, _e135.xy);
            let _e139 = v;
            let _e140 = d;
            let _e142 = d;
            w = dot(_e139, vec2<f32>(_e140.y, -(_e142.x)));
            let _e148 = u;
            let _e150 = w;
            k = abs((_e148 + (0.8f * abs(_e150))));
            let _e156 = d;
            if (_e156.z > 2.5f) {
                let _e160 = k;
                let _e161 = u;
                let _e163 = w;
                k = min(_e160, abs(((_e161 + (0.8f * abs(_e163))) + 0.014f)));
            }
            let _e171 = w;
            let _e175 = k;
            if ((abs(_e171) < 0.024f) && (_e175 < 0.004f)) {
                {
                    col = vec3<f32>(1f, 0.97f, 0.79f);
                    a = 1f;
                }
            }
        }
        continuing {
            let _e105 = i;
            i = (_e105 + 1i);
        }
    }
    let _e184 = col;
    let _e185 = a;
    dr_overlay_frag_drColor = vec4<f32>(_e184.x, _e184.y, _e184.z, clamp(_e185, 0f, 1f));
    return;
}

fn dr_overlay_frag_main(vUv: vec2<f32>) -> dr_overlay_frag_FragmentOutput {
    dr_overlay_frag_vUv_1 = vUv;
    dr_overlay_frag_main_1();
    let _e17 = dr_overlay_frag_drColor;
    return dr_overlay_frag_FragmentOutput(_e17);
}
`}},"1xpe84s.1dmqw23":{name:"arc",vertex:{uniforms:[{name:"uHalf",type:"float"},{name:"uR0",type:"float"},{name:"uR1",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_arc_vertResult.dr_arc_vert_vUv"},{name:"vW",type:"vec3",read:"dr_arc_vertResult.dr_arc_vert_vW"}],wgsl:`fn dr_arc_vert(arg_uHalf: f32, arg_uR0: f32, arg_uR1: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_uv: vec2f) -> vec4f {
dr_arc_vert_global = dr_arc_vert_DrInputs(arg_uHalf, arg_uR0, arg_uR1, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_arc_vertResult = dr_arc_vert_main(in_uv);
return dr_arc_vertResult.dr_arc_vert_gl_Position;
}
var<private> dr_arc_vertResult: dr_arc_vert_VertexOutput;
struct dr_arc_vert_DrInputs {
    uHalf: f32,
    uR0_: f32,
    uR1_: f32,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_arc_vert_VertexOutput {
    dr_arc_vert_vUv: vec2<f32>,
    dr_arc_vert_vW: vec3<f32>,
    dr_arc_vert_gl_Position: vec4<f32>,
}

var<private> dr_arc_vert_uv_1: vec2<f32>;
var<private> dr_arc_vert_vUv: vec2<f32>;
var<private> dr_arc_vert_vW: vec3<f32>;
var<private> dr_arc_vert_global: dr_arc_vert_DrInputs;
var<private> dr_arc_vert_gl_Position: vec4<f32>;

fn dr_arc_vert_main_1() {
    var ang: f32;
    var r: f32;
    var wp: vec4<f32>;

    let _e15 = dr_arc_vert_uv_1;
    dr_arc_vert_vUv = _e15;
    let _e16 = dr_arc_vert_global.uHalf;
    let _e18 = dr_arc_vert_global.uHalf;
    let _e19 = dr_arc_vert_uv_1;
    ang = mix(-(_e16), _e18, _e19.x);
    let _e23 = dr_arc_vert_global.uR0_;
    let _e24 = dr_arc_vert_global.uR1_;
    let _e25 = dr_arc_vert_uv_1;
    r = mix(_e23, _e24, _e25.y);
    let _e29 = dr_arc_vert_global.modelMatrix;
    let _e30 = ang;
    let _e32 = r;
    let _e35 = ang;
    let _e37 = r;
    wp = (_e29 * vec4<f32>((sin(_e30) * _e32), 0f, (cos(_e35) * _e37), 1f));
    let _e43 = wp;
    dr_arc_vert_vW = _e43.xyz;
    let _e46 = dr_arc_vert_global.projectionMatrix;
    let _e47 = dr_arc_vert_global.viewMatrix;
    let _e49 = wp;
    dr_arc_vert_gl_Position = ((_e46 * _e47) * _e49);
    return;
}

fn dr_arc_vert_main(uv: vec2<f32>) -> dr_arc_vert_VertexOutput {
    dr_arc_vert_uv_1 = uv;
    dr_arc_vert_main_1();
    let _e21 = dr_arc_vert_vUv;
    let _e23 = dr_arc_vert_vW;
    let _e25 = dr_arc_vert_gl_Position;
    return dr_arc_vert_VertexOutput(_e21, _e23, _e25);
}
`},fragment:{uniforms:[{name:"uHead",type:"float"},{name:"uFade",type:"float"},{name:"uColor",type:"vec3"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vW",type:"vec3"}],outputs:[],wgsl:`fn dr_arc_frag(arg_uHead: f32, arg_uFade: f32, arg_uColor: vec3f, arg_cameraPosition: vec3f, in_vUv: vec2f, in_vW: vec3f) -> vec4f {
dr_arc_frag_global = dr_arc_frag_DrInputs(arg_uHead, arg_uFade, arg_uColor, arg_cameraPosition);
let drResult = dr_arc_frag_main(in_vUv, in_vW);
return drResult.dr_arc_frag_drColor;
}
struct dr_arc_frag_DrInputs {
    uHead: f32,
    uFade: f32,
    uColor: vec3<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_arc_frag_FragmentOutput {
    dr_arc_frag_drColor: vec4<f32>,
}

var<private> dr_arc_frag_vUv_1: vec2<f32>;
var<private> dr_arc_frag_vW_1: vec3<f32>;
var<private> dr_arc_frag_drColor: vec4<f32>;
var<private> dr_arc_frag_global: dr_arc_frag_DrInputs;

fn dr_arc_frag_main_1() {
    var vNear: f32;
    var behind: f32;
    var edge: f32;
    var body: f32;
    var hb: f32;
    var head: f32;
    var a: f32;
    var col: vec3<f32>;

    let _e13 = dr_arc_frag_global.cameraPosition;
    let _e14 = dr_arc_frag_vW_1;
    vNear = smoothstep(1.5f, 5f, distance(_e13, _e14));
    let _e18 = dr_arc_frag_global.uHead;
    let _e19 = dr_arc_frag_vUv_1;
    behind = (_e18 - _e19.x);
    let _e23 = dr_arc_frag_vUv_1;
    edge = pow(clamp(_e23.y, 0f, 1f), 2.2f);
    let _e32 = behind;
    let _e37 = behind;
    body = (step(0f, _e32) * (1f - smoothstep(0f, 0.6f, _e37)));
    let _e42 = behind;
    hb = (_e42 / 0.07f);
    let _e46 = hb;
    let _e48 = hb;
    let _e53 = behind;
    head = (exp((-(_e46) * _e48)) * step(-0.03f, _e53));
    let _e57 = body;
    let _e60 = edge;
    let _e64 = head;
    let _e65 = edge;
    a = ((_e57 * (0.12f + (0.5f * _e60))) + ((_e64 * _e65) * 0.85f));
    let _e71 = dr_arc_frag_global.uColor;
    let _e74 = edge;
    let _e76 = head;
    col = (_e71 * (0.8f + ((1.1f * _e74) * _e76)));
    let _e81 = col;
    let _e82 = a;
    let _e86 = dr_arc_frag_global.uFade;
    let _e88 = vNear;
    dr_arc_frag_drColor = vec4<f32>(_e81.x, _e81.y, _e81.z, ((clamp(_e82, 0f, 1f) * _e86) * _e88));
    return;
}

fn dr_arc_frag_main(vUv: vec2<f32>, vW: vec3<f32>) -> dr_arc_frag_FragmentOutput {
    dr_arc_frag_vUv_1 = vUv;
    dr_arc_frag_vW_1 = vW;
    dr_arc_frag_main_1();
    let _e19 = dr_arc_frag_drColor;
    return dr_arc_frag_FragmentOutput(_e19);
}
`}},"k24lel.bpept8":{name:"beam",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vN",type:"vec3",read:"dr_beam_vertResult.dr_beam_vert_vN"},{name:"vV",type:"vec3",read:"dr_beam_vertResult.dr_beam_vert_vV"},{name:"vUv",type:"vec2",read:"dr_beam_vertResult.dr_beam_vert_vUv"},{name:"vW",type:"vec3",read:"dr_beam_vertResult.dr_beam_vert_vW"}],wgsl:`fn dr_beam_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_beam_vert_global = dr_beam_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_beam_vertResult = dr_beam_vert_main(in_position, in_normal, in_uv);
return dr_beam_vertResult.dr_beam_vert_gl_Position;
}
var<private> dr_beam_vertResult: dr_beam_vert_VertexOutput;
struct dr_beam_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_beam_vert_VertexOutput {
    dr_beam_vert_vN: vec3<f32>,
    dr_beam_vert_vV: vec3<f32>,
    dr_beam_vert_vUv: vec2<f32>,
    dr_beam_vert_vW: vec3<f32>,
    dr_beam_vert_gl_Position: vec4<f32>,
}

var<private> dr_beam_vert_position_1: vec3<f32>;
var<private> dr_beam_vert_normal_1: vec3<f32>;
var<private> dr_beam_vert_uv_1: vec2<f32>;
var<private> dr_beam_vert_vN: vec3<f32>;
var<private> dr_beam_vert_vV: vec3<f32>;
var<private> dr_beam_vert_vUv: vec2<f32>;
var<private> dr_beam_vert_vW: vec3<f32>;
var<private> dr_beam_vert_global: dr_beam_vert_DrInputs;
var<private> dr_beam_vert_gl_Position: vec4<f32>;

fn dr_beam_vert_main_1() {
    var wp: vec4<f32>;

    let _e15 = dr_beam_vert_uv_1;
    dr_beam_vert_vUv = _e15;
    let _e16 = dr_beam_vert_global.modelMatrix;
    let _e17 = dr_beam_vert_position_1;
    wp = (_e16 * vec4<f32>(_e17.x, _e17.y, _e17.z, 1f));
    let _e25 = dr_beam_vert_global.modelMatrix;
    let _e35 = dr_beam_vert_normal_1;
    dr_beam_vert_vN = normalize((mat3x3<f32>(_e25[0].xyz, _e25[1].xyz, _e25[2].xyz) * _e35));
    let _e38 = dr_beam_vert_global.cameraPosition;
    let _e39 = wp;
    dr_beam_vert_vV = normalize((_e38 - _e39.xyz));
    let _e43 = wp;
    dr_beam_vert_vW = _e43.xyz;
    let _e46 = dr_beam_vert_global.projectionMatrix;
    let _e47 = dr_beam_vert_global.viewMatrix;
    let _e49 = wp;
    dr_beam_vert_gl_Position = ((_e46 * _e47) * _e49);
    return;
}

fn dr_beam_vert_main(position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_beam_vert_VertexOutput {
    dr_beam_vert_position_1 = position;
    dr_beam_vert_normal_1 = normal;
    dr_beam_vert_uv_1 = uv;
    dr_beam_vert_main_1();
    let _e29 = dr_beam_vert_vN;
    let _e31 = dr_beam_vert_vV;
    let _e33 = dr_beam_vert_vUv;
    let _e35 = dr_beam_vert_vW;
    let _e37 = dr_beam_vert_gl_Position;
    return dr_beam_vert_VertexOutput(_e29, _e31, _e33, _e35, _e37);
}
`},fragment:{uniforms:[{name:"uColor",type:"vec3"},{name:"uAlpha",type:"float"},{name:"uTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vN",type:"vec3"},{name:"vV",type:"vec3"},{name:"vUv",type:"vec2"},{name:"vW",type:"vec3"}],outputs:[],wgsl:`fn dr_beam_frag(arg_uColor: vec3f, arg_uAlpha: f32, arg_uTime: f32, arg_cameraPosition: vec3f, in_vN: vec3f, in_vV: vec3f, in_vUv: vec2f, in_vW: vec3f) -> vec4f {
dr_beam_frag_global = dr_beam_frag_DrInputs(arg_uColor, arg_uAlpha, arg_uTime, arg_cameraPosition);
let drResult = dr_beam_frag_main(in_vN, in_vV, in_vUv, in_vW);
return drResult.dr_beam_frag_drColor;
}
struct dr_beam_frag_DrInputs {
    uColor: vec3<f32>,
    uAlpha: f32,
    uTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_beam_frag_FragmentOutput {
    dr_beam_frag_drColor: vec4<f32>,
}

var<private> dr_beam_frag_vN_1: vec3<f32>;
var<private> dr_beam_frag_vV_1: vec3<f32>;
var<private> dr_beam_frag_vUv_1: vec2<f32>;
var<private> dr_beam_frag_vW_1: vec3<f32>;
var<private> dr_beam_frag_drColor: vec4<f32>;
var<private> dr_beam_frag_global: dr_beam_frag_DrInputs;

fn dr_beam_frag_h21_(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e15 = p_1;
    p_1 = fract((_e15 * vec2<f32>(123.34f, 456.21f)));
    let _e21 = p_1;
    let _e22 = p_1;
    let _e23 = p_1;
    p_1 = (_e21 + vec2(dot(_e22, (_e23 + vec2(45.32f)))));
    let _e30 = p_1;
    let _e32 = p_1;
    return fract((_e30.x * _e32.y));
}

fn dr_beam_frag_vnoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e15 = p_3;
    i = floor(_e15);
    let _e18 = p_3;
    f = fract(_e18);
    let _e21 = f;
    let _e22 = f;
    let _e26 = f;
    u = ((_e21 * _e22) * (vec2(3f) - (2f * _e26)));
    let _e32 = i;
    let _e33 = dr_beam_frag_h21_(_e32);
    let _e34 = i;
    let _e39 = dr_beam_frag_h21_((_e34 + vec2<f32>(1f, 0f)));
    let _e40 = u;
    let _e43 = i;
    let _e48 = dr_beam_frag_h21_((_e43 + vec2<f32>(0f, 1f)));
    let _e49 = i;
    let _e54 = dr_beam_frag_h21_((_e49 + vec2<f32>(1f, 1f)));
    let _e55 = u;
    let _e58 = u;
    return mix(mix(_e33, _e39, _e40.x), mix(_e48, _e54, _e55.x), _e58.y);
}

fn dr_beam_frag_fbm(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e21 = i_1;
        if !((_e21 < 4i)) {
            break;
        }
        {
            let _e28 = s;
            let _e29 = a;
            let _e30 = p_5;
            let _e31 = dr_beam_frag_vnoise(_e30);
            s = (_e28 + (_e29 * _e31));
            let _e34 = p_5;
            p_5 = ((_e34 * 2.03f) + vec2(17.1f));
            let _e40 = a;
            a = (_e40 * 0.5f);
        }
        continuing {
            let _e25 = i_1;
            i_1 = (_e25 + 1i);
        }
    }
    let _e43 = s;
    return _e43;
}

fn dr_beam_frag_ridged(p_6: vec2<f32>) -> f32 {
    var p_7: vec2<f32>;

    p_7 = p_6;
    let _e16 = p_7;
    let _e17 = dr_beam_frag_vnoise(_e16);
    return (1f - abs(((_e17 * 2f) - 1f)));
}

fn dr_beam_frag_main_1() {
    var vNear: f32;
    var f_1: f32;
    var core: f32;
    var halo: f32;
    var streak: f32;
    var ends: f32;
    var col: vec3<f32>;

    let _e15 = dr_beam_frag_global.cameraPosition;
    let _e16 = dr_beam_frag_vW_1;
    vNear = smoothstep(2f, 8f, distance(_e15, _e16));
    let _e20 = dr_beam_frag_vN_1;
    let _e22 = dr_beam_frag_vV_1;
    f_1 = abs(dot(normalize(_e20), normalize(_e22)));
    let _e27 = f_1;
    f_1 = min(_e27, 1f);
    let _e30 = f_1;
    core = pow(_e30, 6f);
    let _e34 = f_1;
    halo = pow(_e34, 1.4f);
    let _e40 = dr_beam_frag_vUv_1;
    let _e44 = dr_beam_frag_global.uTime;
    let _e48 = dr_beam_frag_vUv_1;
    let _e53 = dr_beam_frag_vnoise(vec2<f32>(((_e40.y * 14f) - (_e44 * 7f)), (_e48.x * 6f)));
    streak = (0.75f + (0.25f * _e53));
    let _e59 = dr_beam_frag_vUv_1;
    let _e65 = dr_beam_frag_vUv_1;
    ends = (smoothstep(0f, 0.04f, _e59.y) * (1f - smoothstep(0.96f, 1f, _e65.y)));
    let _e71 = dr_beam_frag_global.uColor;
    let _e74 = halo;
    let _e78 = dr_beam_frag_global.uColor;
    let _e84 = core;
    col = ((_e71 * (0.4f + (0.5f * _e74))) + ((mix(_e78, vec3(1f), vec3(0.25f)) * _e84) * 0.4f));
    let _e90 = col;
    let _e91 = halo;
    let _e94 = core;
    let _e98 = streak;
    let _e100 = ends;
    let _e102 = dr_beam_frag_global.uAlpha;
    let _e104 = vNear;
    dr_beam_frag_drColor = vec4<f32>(_e90.x, _e90.y, _e90.z, clamp(((((((_e91 * 0.3f) + (_e94 * 0.7f)) * _e98) * _e100) * _e102) * _e104), 0f, 1f));
    return;
}

fn dr_beam_frag_main(vN: vec3<f32>, vV: vec3<f32>, vUv: vec2<f32>, vW: vec3<f32>) -> dr_beam_frag_FragmentOutput {
    dr_beam_frag_vN_1 = vN;
    dr_beam_frag_vV_1 = vV;
    dr_beam_frag_vUv_1 = vUv;
    dr_beam_frag_vW_1 = vW;
    dr_beam_frag_main_1();
    let _e27 = dr_beam_frag_drColor;
    return dr_beam_frag_FragmentOutput(_e27);
}
`}},"1iv8x0.1s44dr8":{name:"shell",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"normal",type:"vec3"}],outputs:[{name:"vN",type:"vec3",read:"dr_shell_vertResult.dr_shell_vert_vN"},{name:"vV",type:"vec3",read:"dr_shell_vertResult.dr_shell_vert_vV"},{name:"vP",type:"vec3",read:"dr_shell_vertResult.dr_shell_vert_vP"},{name:"vW",type:"vec3",read:"dr_shell_vertResult.dr_shell_vert_vW"}],wgsl:`fn dr_shell_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f, in_normal: vec3f) -> vec4f {
dr_shell_vert_global = dr_shell_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_shell_vertResult = dr_shell_vert_main(in_position, in_normal);
return dr_shell_vertResult.dr_shell_vert_gl_Position;
}
var<private> dr_shell_vertResult: dr_shell_vert_VertexOutput;
struct dr_shell_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_shell_vert_VertexOutput {
    dr_shell_vert_vN: vec3<f32>,
    dr_shell_vert_vV: vec3<f32>,
    dr_shell_vert_vP: vec3<f32>,
    dr_shell_vert_vW: vec3<f32>,
    dr_shell_vert_gl_Position: vec4<f32>,
}

var<private> dr_shell_vert_position_1: vec3<f32>;
var<private> dr_shell_vert_normal_1: vec3<f32>;
var<private> dr_shell_vert_vN: vec3<f32>;
var<private> dr_shell_vert_vV: vec3<f32>;
var<private> dr_shell_vert_vP: vec3<f32>;
var<private> dr_shell_vert_vW: vec3<f32>;
var<private> dr_shell_vert_global: dr_shell_vert_DrInputs;
var<private> dr_shell_vert_gl_Position: vec4<f32>;

fn dr_shell_vert_main_1() {
    var wp: vec4<f32>;

    let _e14 = dr_shell_vert_position_1;
    dr_shell_vert_vP = _e14;
    let _e15 = dr_shell_vert_global.modelMatrix;
    let _e16 = dr_shell_vert_position_1;
    wp = (_e15 * vec4<f32>(_e16.x, _e16.y, _e16.z, 1f));
    let _e24 = wp;
    dr_shell_vert_vW = _e24.xyz;
    let _e26 = dr_shell_vert_global.modelMatrix;
    let _e36 = dr_shell_vert_normal_1;
    dr_shell_vert_vN = normalize((mat3x3<f32>(_e26[0].xyz, _e26[1].xyz, _e26[2].xyz) * _e36));
    let _e39 = dr_shell_vert_global.cameraPosition;
    let _e40 = wp;
    dr_shell_vert_vV = normalize((_e39 - _e40.xyz));
    let _e45 = dr_shell_vert_global.projectionMatrix;
    let _e46 = dr_shell_vert_global.viewMatrix;
    let _e48 = wp;
    dr_shell_vert_gl_Position = ((_e45 * _e46) * _e48);
    return;
}

fn dr_shell_vert_main(position: vec3<f32>, normal: vec3<f32>) -> dr_shell_vert_VertexOutput {
    dr_shell_vert_position_1 = position;
    dr_shell_vert_normal_1 = normal;
    dr_shell_vert_main_1();
    let _e25 = dr_shell_vert_vN;
    let _e27 = dr_shell_vert_vV;
    let _e29 = dr_shell_vert_vP;
    let _e31 = dr_shell_vert_vW;
    let _e33 = dr_shell_vert_gl_Position;
    return dr_shell_vert_VertexOutput(_e25, _e27, _e29, _e31, _e33);
}
`},fragment:{uniforms:[{name:"uColor",type:"vec3"},{name:"uAlpha",type:"float"},{name:"uPower",type:"float"},{name:"uHex",type:"float"},{name:"uTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vN",type:"vec3"},{name:"vV",type:"vec3"},{name:"vP",type:"vec3"},{name:"vW",type:"vec3"}],outputs:[],wgsl:`fn dr_shell_frag(arg_uColor: vec3f, arg_uAlpha: f32, arg_uPower: f32, arg_uHex: f32, arg_uTime: f32, arg_cameraPosition: vec3f, in_vN: vec3f, in_vV: vec3f, in_vP: vec3f, in_vW: vec3f) -> vec4f {
dr_shell_frag_global = dr_shell_frag_DrInputs(arg_uColor, arg_uAlpha, arg_uPower, arg_uHex, arg_uTime, arg_cameraPosition);
let drResult = dr_shell_frag_main(in_vN, in_vV, in_vP, in_vW);
return drResult.dr_shell_frag_drColor;
}
struct dr_shell_frag_DrInputs {
    uColor: vec3<f32>,
    uAlpha: f32,
    uPower: f32,
    uHex: f32,
    uTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_shell_frag_FragmentOutput {
    dr_shell_frag_drColor: vec4<f32>,
}

var<private> dr_shell_frag_vN_1: vec3<f32>;
var<private> dr_shell_frag_vV_1: vec3<f32>;
var<private> dr_shell_frag_vP_1: vec3<f32>;
var<private> dr_shell_frag_vW_1: vec3<f32>;
var<private> dr_shell_frag_drColor: vec4<f32>;
var<private> dr_shell_frag_global: dr_shell_frag_DrInputs;

fn dr_shell_frag_main_1() {
    var vNear: f32;
    var f: f32;
    var local: f32;
    var bands: f32;

    let _e19 = dr_shell_frag_global.cameraPosition;
    let _e20 = dr_shell_frag_vW_1;
    vNear = smoothstep(1.5f, 5f, distance(_e19, _e20));
    let _e25 = dr_shell_frag_vN_1;
    let _e27 = dr_shell_frag_vV_1;
    let _e35 = dr_shell_frag_global.uPower;
    f = pow(clamp((1f - abs(dot(normalize(_e25), normalize(_e27)))), 0f, 1f), _e35);
    let _e38 = dr_shell_frag_global.uHex;
    if (_e38 > 0.5f) {
        let _e44 = dr_shell_frag_vP_1;
        let _e48 = dr_shell_frag_global.uTime;
        local = (0.6f + (0.4f * step(0.5f, fract(((_e44.y * 6f) + (_e48 * 0.8f))))));
    } else {
        local = 1f;
    }
    let _e58 = local;
    bands = _e58;
    let _e60 = dr_shell_frag_global.uColor;
    let _e62 = f;
    let _e64 = (_e60 * (1f + _e62));
    let _e65 = f;
    let _e66 = bands;
    let _e71 = dr_shell_frag_global.uAlpha;
    let _e73 = vNear;
    dr_shell_frag_drColor = vec4<f32>(_e64.x, _e64.y, _e64.z, ((clamp((_e65 * _e66), 0f, 1f) * _e71) * _e73));
    return;
}

fn dr_shell_frag_main(vN: vec3<f32>, vV: vec3<f32>, vP: vec3<f32>, vW: vec3<f32>) -> dr_shell_frag_FragmentOutput {
    dr_shell_frag_vN_1 = vN;
    dr_shell_frag_vV_1 = vV;
    dr_shell_frag_vP_1 = vP;
    dr_shell_frag_vW_1 = vW;
    dr_shell_frag_main_1();
    let _e31 = dr_shell_frag_drColor;
    return dr_shell_frag_FragmentOutput(_e31);
}
`}},"1uio5z7.jgumy5":{name:"pillar",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_pillar_vertResult.dr_pillar_vert_vUv"},{name:"vN",type:"vec3",read:"dr_pillar_vertResult.dr_pillar_vert_vN"},{name:"vV",type:"vec3",read:"dr_pillar_vertResult.dr_pillar_vert_vV"},{name:"vW",type:"vec3",read:"dr_pillar_vertResult.dr_pillar_vert_vW"}],wgsl:`fn dr_pillar_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_pillar_vert_global = dr_pillar_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_pillar_vertResult = dr_pillar_vert_main(in_position, in_normal, in_uv);
return dr_pillar_vertResult.dr_pillar_vert_gl_Position;
}
var<private> dr_pillar_vertResult: dr_pillar_vert_VertexOutput;
struct dr_pillar_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_pillar_vert_VertexOutput {
    dr_pillar_vert_vUv: vec2<f32>,
    dr_pillar_vert_vN: vec3<f32>,
    dr_pillar_vert_vV: vec3<f32>,
    dr_pillar_vert_vW: vec3<f32>,
    dr_pillar_vert_gl_Position: vec4<f32>,
}

var<private> dr_pillar_vert_position_1: vec3<f32>;
var<private> dr_pillar_vert_normal_1: vec3<f32>;
var<private> dr_pillar_vert_uv_1: vec2<f32>;
var<private> dr_pillar_vert_vUv: vec2<f32>;
var<private> dr_pillar_vert_vN: vec3<f32>;
var<private> dr_pillar_vert_vV: vec3<f32>;
var<private> dr_pillar_vert_vW: vec3<f32>;
var<private> dr_pillar_vert_global: dr_pillar_vert_DrInputs;
var<private> dr_pillar_vert_gl_Position: vec4<f32>;

fn dr_pillar_vert_main_1() {
    var wp: vec4<f32>;

    let _e15 = dr_pillar_vert_uv_1;
    dr_pillar_vert_vUv = _e15;
    let _e16 = dr_pillar_vert_global.modelMatrix;
    let _e17 = dr_pillar_vert_position_1;
    wp = (_e16 * vec4<f32>(_e17.x, _e17.y, _e17.z, 1f));
    let _e25 = wp;
    dr_pillar_vert_vW = _e25.xyz;
    let _e27 = dr_pillar_vert_global.modelMatrix;
    let _e37 = dr_pillar_vert_normal_1;
    dr_pillar_vert_vN = normalize((mat3x3<f32>(_e27[0].xyz, _e27[1].xyz, _e27[2].xyz) * _e37));
    let _e40 = dr_pillar_vert_global.cameraPosition;
    let _e41 = wp;
    dr_pillar_vert_vV = normalize((_e40 - _e41.xyz));
    let _e46 = dr_pillar_vert_global.projectionMatrix;
    let _e47 = dr_pillar_vert_global.viewMatrix;
    let _e49 = wp;
    dr_pillar_vert_gl_Position = ((_e46 * _e47) * _e49);
    return;
}

fn dr_pillar_vert_main(position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_pillar_vert_VertexOutput {
    dr_pillar_vert_position_1 = position;
    dr_pillar_vert_normal_1 = normal;
    dr_pillar_vert_uv_1 = uv;
    dr_pillar_vert_main_1();
    let _e29 = dr_pillar_vert_vUv;
    let _e31 = dr_pillar_vert_vN;
    let _e33 = dr_pillar_vert_vV;
    let _e35 = dr_pillar_vert_vW;
    let _e37 = dr_pillar_vert_gl_Position;
    return dr_pillar_vert_VertexOutput(_e29, _e31, _e33, _e35, _e37);
}
`},fragment:{uniforms:[{name:"uColor",type:"vec3"},{name:"uAlpha",type:"float"},{name:"uTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vN",type:"vec3"},{name:"vV",type:"vec3"},{name:"vW",type:"vec3"}],outputs:[],wgsl:`fn dr_pillar_frag(arg_uColor: vec3f, arg_uAlpha: f32, arg_uTime: f32, arg_cameraPosition: vec3f, in_vUv: vec2f, in_vN: vec3f, in_vV: vec3f, in_vW: vec3f) -> vec4f {
dr_pillar_frag_global = dr_pillar_frag_DrInputs(arg_uColor, arg_uAlpha, arg_uTime, arg_cameraPosition);
let drResult = dr_pillar_frag_main(in_vUv, in_vN, in_vV, in_vW);
return drResult.dr_pillar_frag_drColor;
}
struct dr_pillar_frag_DrInputs {
    uColor: vec3<f32>,
    uAlpha: f32,
    uTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_pillar_frag_FragmentOutput {
    dr_pillar_frag_drColor: vec4<f32>,
}

var<private> dr_pillar_frag_vUv_1: vec2<f32>;
var<private> dr_pillar_frag_vN_1: vec3<f32>;
var<private> dr_pillar_frag_vV_1: vec3<f32>;
var<private> dr_pillar_frag_vW_1: vec3<f32>;
var<private> dr_pillar_frag_drColor: vec4<f32>;
var<private> dr_pillar_frag_global: dr_pillar_frag_DrInputs;

fn dr_pillar_frag_main_1() {
    var vNear: f32;
    var f: f32;
    var h: f32;
    var a: f32;

    let _e15 = dr_pillar_frag_global.cameraPosition;
    let _e16 = dr_pillar_frag_vW_1;
    vNear = smoothstep(1.5f, 5f, distance(_e15, _e16));
    let _e20 = dr_pillar_frag_vN_1;
    let _e22 = dr_pillar_frag_vV_1;
    f = abs(dot(normalize(_e20), normalize(_e22)));
    let _e27 = dr_pillar_frag_vUv_1;
    h = _e27.y;
    let _e30 = f;
    let _e36 = h;
    let _e46 = h;
    let _e49 = dr_pillar_frag_global.uTime;
    a = ((pow(min(_e30, 1f), 1.5f) * pow(clamp((1f - _e36), 0f, 1f), 1.8f)) * (0.8f + (0.2f * sin(((_e46 * 30f) - (_e49 * 8f))))));
    let _e58 = dr_pillar_frag_global.uColor;
    let _e62 = h;
    let _e66 = (_e58 * (0.7f + (0.7f * (1f - _e62))));
    let _e67 = a;
    let _e68 = dr_pillar_frag_global.uAlpha;
    let _e72 = vNear;
    dr_pillar_frag_drColor = vec4<f32>(_e66.x, _e66.y, _e66.z, (((_e67 * _e68) * 0.75f) * _e72));
    return;
}

fn dr_pillar_frag_main(vUv: vec2<f32>, vN: vec3<f32>, vV: vec3<f32>, vW: vec3<f32>) -> dr_pillar_frag_FragmentOutput {
    dr_pillar_frag_vUv_1 = vUv;
    dr_pillar_frag_vN_1 = vN;
    dr_pillar_frag_vV_1 = vV;
    dr_pillar_frag_vW_1 = vW;
    dr_pillar_frag_main_1();
    let _e27 = dr_pillar_frag_drColor;
    return dr_pillar_frag_FragmentOutput(_e27);
}
`}},"10nlz7v.cv6gx6":{name:"ring",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vL",type:"vec2",read:"dr_ring_vertResult.dr_ring_vert_vL"},{name:"vW",type:"vec3",read:"dr_ring_vertResult.dr_ring_vert_vW"}],wgsl:`fn dr_ring_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f) -> vec4f {
dr_ring_vert_global = dr_ring_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_ring_vertResult = dr_ring_vert_main(in_position);
return dr_ring_vertResult.dr_ring_vert_gl_Position;
}
var<private> dr_ring_vertResult: dr_ring_vert_VertexOutput;
struct dr_ring_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_ring_vert_VertexOutput {
    dr_ring_vert_vL: vec2<f32>,
    dr_ring_vert_vW: vec3<f32>,
    dr_ring_vert_gl_Position: vec4<f32>,
}

var<private> dr_ring_vert_position_1: vec3<f32>;
var<private> dr_ring_vert_vL: vec2<f32>;
var<private> dr_ring_vert_vW: vec3<f32>;
var<private> dr_ring_vert_global: dr_ring_vert_DrInputs;
var<private> dr_ring_vert_gl_Position: vec4<f32>;

fn dr_ring_vert_main_1() {
    var wp: vec4<f32>;

    let _e9 = dr_ring_vert_position_1;
    dr_ring_vert_vL = _e9.xz;
    let _e11 = dr_ring_vert_global.modelMatrix;
    let _e12 = dr_ring_vert_position_1;
    wp = (_e11 * vec4<f32>(_e12.x, _e12.y, _e12.z, 1f));
    let _e20 = wp;
    dr_ring_vert_vW = _e20.xyz;
    let _e23 = dr_ring_vert_global.projectionMatrix;
    let _e24 = dr_ring_vert_global.viewMatrix;
    let _e26 = wp;
    dr_ring_vert_gl_Position = ((_e23 * _e24) * _e26);
    return;
}

fn dr_ring_vert_main(position: vec3<f32>) -> dr_ring_vert_VertexOutput {
    dr_ring_vert_position_1 = position;
    dr_ring_vert_main_1();
    let _e15 = dr_ring_vert_vL;
    let _e17 = dr_ring_vert_vW;
    let _e19 = dr_ring_vert_gl_Position;
    return dr_ring_vert_VertexOutput(_e15, _e17, _e19);
}
`},fragment:{uniforms:[{name:"uColor",type:"vec3"},{name:"uAlpha",type:"float"},{name:"uWidth",type:"float"},{name:"uTicks",type:"float"},{name:"uSpin",type:"float"},{name:"uTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vL",type:"vec2"},{name:"vW",type:"vec3"}],outputs:[],wgsl:`fn dr_ring_frag(arg_uColor: vec3f, arg_uAlpha: f32, arg_uWidth: f32, arg_uTicks: f32, arg_uSpin: f32, arg_uTime: f32, arg_cameraPosition: vec3f, in_vL: vec2f, in_vW: vec3f) -> vec4f {
dr_ring_frag_global = dr_ring_frag_DrInputs(arg_uColor, arg_uAlpha, arg_uWidth, arg_uTicks, arg_uSpin, arg_uTime, arg_cameraPosition);
let drResult = dr_ring_frag_main(in_vL, in_vW);
return drResult.dr_ring_frag_drColor;
}
struct dr_ring_frag_DrInputs {
    uColor: vec3<f32>,
    uAlpha: f32,
    uWidth: f32,
    uTicks: f32,
    uSpin: f32,
    uTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_ring_frag_FragmentOutput {
    dr_ring_frag_drColor: vec4<f32>,
}

var<private> dr_ring_frag_vL_1: vec2<f32>;
var<private> dr_ring_frag_vW_1: vec3<f32>;
var<private> dr_ring_frag_drColor: vec4<f32>;
var<private> dr_ring_frag_global: dr_ring_frag_DrInputs;

fn dr_ring_frag_main_1() {
    var vNear: f32;
    var d: f32;
    var c: f32;
    var aa: f32;
    var band: f32;
    var halo: f32;
    var plates: f32 = 1f;
    var ang: f32;
    var a: f32;

    let _e19 = dr_ring_frag_global.cameraPosition;
    let _e20 = dr_ring_frag_vW_1;
    vNear = smoothstep(1.2f, 4f, distance(_e19, _e20));
    let _e24 = dr_ring_frag_vL_1;
    d = length(_e24);
    let _e28 = dr_ring_frag_global.uWidth;
    c = (1f - _e28);
    let _e31 = d;
    let _e32 = fwidth(_e31);
    aa = max(_e32, 0.0001f);
    let _e37 = dr_ring_frag_global.uWidth;
    let _e38 = aa;
    let _e40 = dr_ring_frag_global.uWidth;
    let _e41 = aa;
    let _e43 = d;
    let _e44 = c;
    band = (1f - smoothstep((_e37 - _e38), (_e40 + _e41), abs((_e43 - _e44))));
    let _e50 = d;
    let _e51 = c;
    let _e53 = dr_ring_frag_global.uWidth;
    halo = (exp(-(pow(((_e50 - _e51) / (_e53 * 2.5f)), 2f))) * 0.35f);
    let _e66 = dr_ring_frag_global.uTicks;
    if (_e66 > 0.5f) {
        {
            let _e69 = dr_ring_frag_vL_1;
            let _e71 = dr_ring_frag_vL_1;
            let _e76 = dr_ring_frag_global.uTime;
            let _e77 = dr_ring_frag_global.uSpin;
            ang = ((atan2(_e69.x, _e71.y) / 6.2831855f) + (_e76 * _e77));
            let _e82 = ang;
            let _e83 = dr_ring_frag_global.uTicks;
            plates = step(0.22f, fract((_e82 * _e83)));
        }
    }
    let _e87 = band;
    let _e88 = plates;
    let _e90 = halo;
    let _e91 = plates;
    let _e94 = dr_ring_frag_global.uAlpha;
    let _e96 = vNear;
    let _e98 = d;
    a = (((((_e87 * _e88) + (_e90 * _e91)) * _e94) * _e96) * step(_e98, 1f));
    let _e103 = a;
    if (_e103 < 0.002f) {
        discard;
    }
    let _e106 = dr_ring_frag_global.uColor;
    let _e109 = band;
    let _e112 = (_e106 * (1f + (0.6f * _e109)));
    let _e113 = a;
    dr_ring_frag_drColor = vec4<f32>(_e112.x, _e112.y, _e112.z, clamp(_e113, 0f, 1f));
    return;
}

fn dr_ring_frag_main(vL: vec2<f32>, vW: vec3<f32>) -> dr_ring_frag_FragmentOutput {
    dr_ring_frag_vL_1 = vL;
    dr_ring_frag_vW_1 = vW;
    dr_ring_frag_main_1();
    let _e25 = dr_ring_frag_drColor;
    return dr_ring_frag_FragmentOutput(_e25);
}
`}},"1kh9l26.os8aig":{name:"bolt",vertex:{uniforms:[{name:"uA",type:"vec3"},{name:"uB",type:"vec3"},{name:"uWidth",type:"float"},{name:"uOff",type:"vec3",count:13},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vX",type:"float",read:"dr_bolt_vertResult.dr_bolt_vert_vX"},{name:"vW",type:"vec3",read:"dr_bolt_vertResult.dr_bolt_vert_vW"}],wgsl:`fn dr_bolt_vert(arg_uA: vec3f, arg_uB: vec3f, arg_uWidth: f32, arg_uOff_0: vec3f, arg_uOff_1: vec3f, arg_uOff_2: vec3f, arg_uOff_3: vec3f, arg_uOff_4: vec3f, arg_uOff_5: vec3f, arg_uOff_6: vec3f, arg_uOff_7: vec3f, arg_uOff_8: vec3f, arg_uOff_9: vec3f, arg_uOff_10: vec3f, arg_uOff_11: vec3f, arg_uOff_12: vec3f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f) -> vec4f {
dr_bolt_vert_global = dr_bolt_vert_DrInputs(arg_uA, arg_uB, arg_uWidth, array<vec3f,13>(arg_uOff_0, arg_uOff_1, arg_uOff_2, arg_uOff_3, arg_uOff_4, arg_uOff_5, arg_uOff_6, arg_uOff_7, arg_uOff_8, arg_uOff_9, arg_uOff_10, arg_uOff_11, arg_uOff_12), arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_bolt_vertResult = dr_bolt_vert_main(in_position);
return dr_bolt_vertResult.dr_bolt_vert_gl_Position;
}
var<private> dr_bolt_vertResult: dr_bolt_vert_VertexOutput;
struct dr_bolt_vert_DrInputs {
    uA: vec3<f32>,
    uB: vec3<f32>,
    uWidth: f32,
    uOff: array<vec3<f32>, 13>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_bolt_vert_VertexOutput {
    dr_bolt_vert_vX: f32,
    dr_bolt_vert_vW: vec3<f32>,
    dr_bolt_vert_gl_Position: vec4<f32>,
}

var<private> dr_bolt_vert_position_1: vec3<f32>;
var<private> dr_bolt_vert_vX: f32;
var<private> dr_bolt_vert_vW: vec3<f32>;
var<private> dr_bolt_vert_global: dr_bolt_vert_DrInputs;
var<private> dr_bolt_vert_gl_Position: vec4<f32>;

fn dr_bolt_vert_main_1() {
    var t: f32;
    var i: f32;
    var dir: vec3<f32>;
    var L: f32;
    var fwd: vec3<f32>;
    var c: vec3<f32>;
    var side: vec3<f32>;
    var taper: f32;
    var wp: vec3<f32>;

    let _e17 = dr_bolt_vert_position_1;
    t = (_e17.y + 0.5f);
    let _e22 = t;
    i = floor(((_e22 * 12f) + 0.5f));
    let _e29 = dr_bolt_vert_global.uB;
    let _e30 = dr_bolt_vert_global.uA;
    dir = (_e29 - _e30);
    let _e33 = dir;
    L = max(length(_e33), 0.0001f);
    let _e38 = dir;
    let _e39 = L;
    fwd = (_e38 / vec3(_e39));
    let _e43 = dr_bolt_vert_global.uA;
    let _e44 = dir;
    let _e45 = t;
    let _e48 = i;
    let _e51 = dr_bolt_vert_global.uOff[i32(_e48)];
    c = ((_e43 + (_e44 * _e45)) + _e51);
    let _e54 = fwd;
    let _e55 = dr_bolt_vert_global.cameraPosition;
    let _e56 = c;
    side = normalize((cross(_e54, normalize((_e55 - _e56))) + vec3(0.00001f)));
    let _e68 = t;
    taper = (0.45f + (0.55f * sqrt(sin((3.14159f * clamp(_e68, 0f, 1f))))));
    let _e78 = c;
    let _e79 = side;
    let _e80 = dr_bolt_vert_position_1;
    let _e83 = dr_bolt_vert_global.uWidth;
    let _e85 = taper;
    wp = (_e78 + (((_e79 * _e80.x) * _e83) * _e85));
    let _e89 = dr_bolt_vert_position_1;
    dr_bolt_vert_vX = (_e89.x * 2f);
    let _e93 = wp;
    dr_bolt_vert_vW = _e93;
    let _e95 = dr_bolt_vert_global.projectionMatrix;
    let _e96 = dr_bolt_vert_global.viewMatrix;
    let _e98 = wp;
    dr_bolt_vert_gl_Position = ((_e95 * _e96) * vec4<f32>(_e98.x, _e98.y, _e98.z, 1f));
    return;
}

fn dr_bolt_vert_main(position: vec3<f32>) -> dr_bolt_vert_VertexOutput {
    dr_bolt_vert_position_1 = position;
    dr_bolt_vert_main_1();
    let _e23 = dr_bolt_vert_vX;
    let _e25 = dr_bolt_vert_vW;
    let _e27 = dr_bolt_vert_gl_Position;
    return dr_bolt_vert_VertexOutput(_e23, _e25, _e27);
}
`},fragment:{uniforms:[{name:"uColor",type:"vec3"},{name:"uAlpha",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vX",type:"float"},{name:"vW",type:"vec3"}],outputs:[],wgsl:`fn dr_bolt_frag(arg_uColor: vec3f, arg_uAlpha: f32, arg_cameraPosition: vec3f, in_vX: f32, in_vW: vec3f) -> vec4f {
dr_bolt_frag_global = dr_bolt_frag_DrInputs(arg_uColor, arg_uAlpha, arg_cameraPosition);
let drResult = dr_bolt_frag_main(in_vX, in_vW);
return drResult.dr_bolt_frag_drColor;
}
struct dr_bolt_frag_DrInputs {
    uColor: vec3<f32>,
    uAlpha: f32,
    cameraPosition: vec3<f32>,
}

struct dr_bolt_frag_FragmentOutput {
    dr_bolt_frag_drColor: vec4<f32>,
}

var<private> dr_bolt_frag_vX_1: f32;
var<private> dr_bolt_frag_vW_1: vec3<f32>;
var<private> dr_bolt_frag_drColor: vec4<f32>;
var<private> dr_bolt_frag_global: dr_bolt_frag_DrInputs;

fn dr_bolt_frag_main_1() {
    var vNear: f32;
    var x: f32;
    var core: f32;
    var halo: f32;
    var col: vec3<f32>;
    var a: f32;

    let _e11 = dr_bolt_frag_global.cameraPosition;
    let _e12 = dr_bolt_frag_vW_1;
    vNear = smoothstep(1.2f, 4f, distance(_e11, _e12));
    let _e16 = dr_bolt_frag_vX_1;
    x = min(abs(_e16), 1f);
    let _e24 = x;
    core = (1f - smoothstep(0f, 0.32f, _e24));
    let _e29 = x;
    halo = pow((1f - _e29), 2.2f);
    let _e34 = dr_bolt_frag_global.uColor;
    let _e37 = halo;
    let _e43 = core;
    col = ((_e34 * (0.6f + (0.8f * _e37))) + ((vec3(1f) * _e43) * 0.8f));
    let _e49 = halo;
    let _e52 = core;
    let _e54 = dr_bolt_frag_global.uAlpha;
    let _e56 = vNear;
    a = clamp(((((_e49 * 0.5f) + _e52) * _e54) * _e56), 0f, 1f);
    let _e62 = a;
    if (_e62 < 0.002f) {
        discard;
    }
    let _e65 = col;
    let _e66 = a;
    dr_bolt_frag_drColor = vec4<f32>(_e65.x, _e65.y, _e65.z, _e66);
    return;
}

fn dr_bolt_frag_main(vX: f32, vW: vec3<f32>) -> dr_bolt_frag_FragmentOutput {
    dr_bolt_frag_vX_1 = vX;
    dr_bolt_frag_vW_1 = vW;
    dr_bolt_frag_main_1();
    let _e17 = dr_bolt_frag_drColor;
    return dr_bolt_frag_FragmentOutput(_e17);
}
`}},"3pw70n.1uqyr9t":{name:"charge",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"normal",type:"vec3"}],outputs:[{name:"vNormalW",type:"vec3",read:"dr_charge_vertResult.dr_charge_vert_vNormalW"},{name:"vViewDir",type:"vec3",read:"dr_charge_vertResult.dr_charge_vert_vViewDir"},{name:"vDisp",type:"float",read:"dr_charge_vertResult.dr_charge_vert_vDisp"}],wgsl:`fn dr_charge_vert(arg_uTime: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f, in_normal: vec3f) -> vec4f {
dr_charge_vert_global = dr_charge_vert_DrInputs(arg_uTime, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_charge_vertResult = dr_charge_vert_main(in_position, in_normal);
return dr_charge_vertResult.dr_charge_vert_gl_Position;
}
var<private> dr_charge_vertResult: dr_charge_vert_VertexOutput;
struct dr_charge_vert_DrInputs {
    uTime: f32,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_charge_vert_VertexOutput {
    dr_charge_vert_vNormalW: vec3<f32>,
    dr_charge_vert_vViewDir: vec3<f32>,
    dr_charge_vert_vDisp: f32,
    dr_charge_vert_gl_Position: vec4<f32>,
}

var<private> dr_charge_vert_position_1: vec3<f32>;
var<private> dr_charge_vert_normal_1: vec3<f32>;
var<private> dr_charge_vert_vNormalW: vec3<f32>;
var<private> dr_charge_vert_vViewDir: vec3<f32>;
var<private> dr_charge_vert_vDisp: f32;
var<private> dr_charge_vert_global: dr_charge_vert_DrInputs;
var<private> dr_charge_vert_gl_Position: vec4<f32>;

fn dr_charge_vert_h21_(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e17 = p_1;
    p_1 = fract((_e17 * vec2<f32>(123.34f, 456.21f)));
    let _e23 = p_1;
    let _e24 = p_1;
    let _e25 = p_1;
    p_1 = (_e23 + vec2(dot(_e24, (_e25 + vec2(45.32f)))));
    let _e32 = p_1;
    let _e34 = p_1;
    return fract((_e32.x * _e34.y));
}

fn dr_charge_vert_vnoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e17 = p_3;
    i = floor(_e17);
    let _e20 = p_3;
    f = fract(_e20);
    let _e23 = f;
    let _e24 = f;
    let _e28 = f;
    u = ((_e23 * _e24) * (vec2(3f) - (2f * _e28)));
    let _e34 = i;
    let _e35 = dr_charge_vert_h21_(_e34);
    let _e36 = i;
    let _e41 = dr_charge_vert_h21_((_e36 + vec2<f32>(1f, 0f)));
    let _e42 = u;
    let _e45 = i;
    let _e50 = dr_charge_vert_h21_((_e45 + vec2<f32>(0f, 1f)));
    let _e51 = i;
    let _e56 = dr_charge_vert_h21_((_e51 + vec2<f32>(1f, 1f)));
    let _e57 = u;
    let _e60 = u;
    return mix(mix(_e35, _e41, _e42.x), mix(_e50, _e56, _e57.x), _e60.y);
}

fn dr_charge_vert_fbm(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e23 = i_1;
        if !((_e23 < 4i)) {
            break;
        }
        {
            let _e30 = s;
            let _e31 = a;
            let _e32 = p_5;
            let _e33 = dr_charge_vert_vnoise(_e32);
            s = (_e30 + (_e31 * _e33));
            let _e36 = p_5;
            p_5 = ((_e36 * 2.03f) + vec2(17.1f));
            let _e42 = a;
            a = (_e42 * 0.5f);
        }
        continuing {
            let _e27 = i_1;
            i_1 = (_e27 + 1i);
        }
    }
    let _e45 = s;
    return _e45;
}

fn dr_charge_vert_ridged(p_6: vec2<f32>) -> f32 {
    var p_7: vec2<f32>;

    p_7 = p_6;
    let _e18 = p_7;
    let _e19 = dr_charge_vert_vnoise(_e18);
    return (1f - abs(((_e19 * 2f) - 1f)));
}

fn dr_charge_vert_main_1() {
    var np: vec2<f32>;
    var world: vec4<f32>;

    let _e15 = dr_charge_vert_normal_1;
    let _e17 = dr_charge_vert_normal_1;
    let _e27 = dr_charge_vert_global.uTime;
    np = (((_e15.xy + (_e17.z * vec2<f32>(0.7f, 0.35f))) * 2.2f) - vec2<f32>(0f, (_e27 * 0.8f)));
    let _e33 = np;
    let _e34 = dr_charge_vert_fbm(_e33);
    let _e37 = np;
    let _e40 = dr_charge_vert_ridged((_e37 * 1.4f));
    dr_charge_vert_vDisp = ((_e34 * 0.6f) + (_e40 * 0.4f));
    let _e44 = dr_charge_vert_global.modelMatrix;
    let _e45 = dr_charge_vert_position_1;
    let _e46 = dr_charge_vert_normal_1;
    let _e47 = dr_charge_vert_vDisp;
    let _e51 = (_e45 + ((_e46 * _e47) * 0.22f));
    world = (_e44 * vec4<f32>(_e51.x, _e51.y, _e51.z, 1f));
    let _e59 = dr_charge_vert_global.modelMatrix;
    let _e69 = dr_charge_vert_normal_1;
    dr_charge_vert_vNormalW = normalize((mat3x3<f32>(_e59[0].xyz, _e59[1].xyz, _e59[2].xyz) * _e69));
    let _e72 = dr_charge_vert_global.cameraPosition;
    let _e73 = world;
    dr_charge_vert_vViewDir = (_e72 - _e73.xyz);
    let _e77 = dr_charge_vert_global.projectionMatrix;
    let _e78 = dr_charge_vert_global.viewMatrix;
    let _e80 = world;
    dr_charge_vert_gl_Position = ((_e77 * _e78) * _e80);
    return;
}

fn dr_charge_vert_main(position: vec3<f32>, normal: vec3<f32>) -> dr_charge_vert_VertexOutput {
    dr_charge_vert_position_1 = position;
    dr_charge_vert_normal_1 = normal;
    dr_charge_vert_main_1();
    let _e25 = dr_charge_vert_vNormalW;
    let _e27 = dr_charge_vert_vViewDir;
    let _e29 = dr_charge_vert_vDisp;
    let _e31 = dr_charge_vert_gl_Position;
    return dr_charge_vert_VertexOutput(_e25, _e27, _e29, _e31);
}
`},fragment:{uniforms:[{name:"uTime",type:"float"},{name:"uColor",type:"vec3"},{name:"uCharge",type:"float"}],textures:[],inputs:[{name:"vNormalW",type:"vec3"},{name:"vViewDir",type:"vec3"},{name:"vDisp",type:"float"}],outputs:[],wgsl:`fn dr_charge_frag(arg_uTime: f32, arg_uColor: vec3f, arg_uCharge: f32, in_vNormalW: vec3f, in_vViewDir: vec3f, in_vDisp: f32) -> vec4f {
dr_charge_frag_global = dr_charge_frag_DrInputs(arg_uTime, arg_uColor, arg_uCharge);
let drResult = dr_charge_frag_main(in_vNormalW, in_vViewDir, in_vDisp);
return drResult.dr_charge_frag_drColor;
}
struct dr_charge_frag_DrInputs {
    uTime: f32,
    uColor: vec3<f32>,
    uCharge: f32,
}

struct dr_charge_frag_FragmentOutput {
    dr_charge_frag_drColor: vec4<f32>,
}

var<private> dr_charge_frag_vNormalW_1: vec3<f32>;
var<private> dr_charge_frag_vViewDir_1: vec3<f32>;
var<private> dr_charge_frag_vDisp_1: f32;
var<private> dr_charge_frag_drColor: vec4<f32>;
var<private> dr_charge_frag_global: dr_charge_frag_DrInputs;

fn dr_charge_frag_h21_(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e12 = p_1;
    p_1 = fract((_e12 * vec2<f32>(123.34f, 456.21f)));
    let _e18 = p_1;
    let _e19 = p_1;
    let _e20 = p_1;
    p_1 = (_e18 + vec2(dot(_e19, (_e20 + vec2(45.32f)))));
    let _e27 = p_1;
    let _e29 = p_1;
    return fract((_e27.x * _e29.y));
}

fn dr_charge_frag_vnoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e12 = p_3;
    i = floor(_e12);
    let _e15 = p_3;
    f = fract(_e15);
    let _e18 = f;
    let _e19 = f;
    let _e23 = f;
    u = ((_e18 * _e19) * (vec2(3f) - (2f * _e23)));
    let _e29 = i;
    let _e30 = dr_charge_frag_h21_(_e29);
    let _e31 = i;
    let _e36 = dr_charge_frag_h21_((_e31 + vec2<f32>(1f, 0f)));
    let _e37 = u;
    let _e40 = i;
    let _e45 = dr_charge_frag_h21_((_e40 + vec2<f32>(0f, 1f)));
    let _e46 = i;
    let _e51 = dr_charge_frag_h21_((_e46 + vec2<f32>(1f, 1f)));
    let _e52 = u;
    let _e55 = u;
    return mix(mix(_e30, _e36, _e37.x), mix(_e45, _e51, _e52.x), _e55.y);
}

fn dr_charge_frag_fbm(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e18 = i_1;
        if !((_e18 < 4i)) {
            break;
        }
        {
            let _e25 = s;
            let _e26 = a;
            let _e27 = p_5;
            let _e28 = dr_charge_frag_vnoise(_e27);
            s = (_e25 + (_e26 * _e28));
            let _e31 = p_5;
            p_5 = ((_e31 * 2.03f) + vec2(17.1f));
            let _e37 = a;
            a = (_e37 * 0.5f);
        }
        continuing {
            let _e22 = i_1;
            i_1 = (_e22 + 1i);
        }
    }
    let _e40 = s;
    return _e40;
}

fn dr_charge_frag_ridged(p_6: vec2<f32>) -> f32 {
    var p_7: vec2<f32>;

    p_7 = p_6;
    let _e13 = p_7;
    let _e14 = dr_charge_frag_vnoise(_e13);
    return (1f - abs(((_e14 * 2f) - 1f)));
}

fn dr_charge_frag_main_1() {
    var facing: f32;
    var rim: f32;
    var heat: f32;
    var fil: f32;
    var color: vec3<f32>;

    let _e10 = dr_charge_frag_vViewDir_1;
    let _e12 = dr_charge_frag_vNormalW_1;
    facing = abs(dot(normalize(_e10), normalize(_e12)));
    let _e18 = facing;
    rim = pow((1f - min(_e18, 1f)), 1.8f);
    let _e25 = dr_charge_frag_vDisp_1;
    heat = clamp(((_e25 * 0.5f) + 0.5f), 0f, 1f);
    let _e36 = dr_charge_frag_vNormalW_1;
    let _e38 = dr_charge_frag_vNormalW_1;
    let _e47 = dr_charge_frag_global.uTime;
    let _e52 = dr_charge_frag_ridged((((_e36.xy + vec2((_e38.z * 0.5f))) * 5f) + vec2<f32>(0f, (_e47 * 1.6f))));
    fil = smoothstep(0.74f, 0.98f, _e52);
    let _e55 = dr_charge_frag_global.uColor;
    let _e58 = dr_charge_frag_global.uColor;
    let _e59 = heat;
    color = mix((_e55 * 0.35f), _e58, vec3(_e59));
    let _e63 = color;
    let _e66 = fil;
    let _e67 = rim;
    color = mix(_e63, vec3(1f), vec3(clamp((_e66 + (_e67 * 0.35f)), 0f, 1f)));
    let _e76 = color;
    let _e79 = fil;
    color = (_e76 + ((vec3(1f) * _e79) * 1.6f));
    let _e84 = color;
    let _e86 = rim;
    let _e90 = fil;
    let _e94 = dr_charge_frag_global.uCharge;
    dr_charge_frag_drColor = vec4<f32>(_e84.x, _e84.y, _e84.z, (((0.2f + (_e86 * 0.9f)) + (_e90 * 0.75f)) * _e94));
    return;
}

fn dr_charge_frag_main(vNormalW: vec3<f32>, vViewDir: vec3<f32>, vDisp: f32) -> dr_charge_frag_FragmentOutput {
    dr_charge_frag_vNormalW_1 = vNormalW;
    dr_charge_frag_vViewDir_1 = vViewDir;
    dr_charge_frag_vDisp_1 = vDisp;
    dr_charge_frag_main_1();
    let _e21 = dr_charge_frag_drColor;
    return dr_charge_frag_FragmentOutput(_e21);
}
`}},"1dr08zh.1ain7e8":{name:"impact",vertex:{uniforms:[{name:"uSize",type:"float"},{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vShape",type:"vec2",read:"dr_impact_vertResult.dr_impact_vert_vShape"}],wgsl:`fn dr_impact_vert(arg_uSize: f32, arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_impact_vert_global = dr_impact_vert_DrInputs(arg_uSize, arg_modelViewMatrix, arg_projectionMatrix);
dr_impact_vertResult = dr_impact_vert_main(in_position, in_uv);
return dr_impact_vertResult.dr_impact_vert_gl_Position;
}
var<private> dr_impact_vertResult: dr_impact_vert_VertexOutput;
struct dr_impact_vert_DrInputs {
    uSize: f32,
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_impact_vert_VertexOutput {
    dr_impact_vert_vShape: vec2<f32>,
    dr_impact_vert_gl_Position: vec4<f32>,
}

var<private> dr_impact_vert_position_1: vec3<f32>;
var<private> dr_impact_vert_uv_1: vec2<f32>;
var<private> dr_impact_vert_vShape: vec2<f32>;
var<private> dr_impact_vert_global: dr_impact_vert_DrInputs;
var<private> dr_impact_vert_gl_Position: vec4<f32>;

fn dr_impact_vert_main_1() {
    var center: vec4<f32>;

    let _e9 = dr_impact_vert_uv_1;
    dr_impact_vert_vShape = ((_e9 * 2f) - vec2(1f));
    let _e15 = dr_impact_vert_global.modelViewMatrix;
    center = (_e15 * vec4<f32>(0f, 0f, 0f, 1f));
    let _e23 = center;
    let _e25 = center;
    let _e27 = dr_impact_vert_position_1;
    let _e29 = dr_impact_vert_global.uSize;
    let _e31 = (_e25.xy + (_e27.xy * _e29));
    center.x = _e31.x;
    center.y = _e31.y;
    let _e37 = dr_impact_vert_global.projectionMatrix;
    let _e38 = center;
    dr_impact_vert_gl_Position = (_e37 * _e38);
    return;
}

fn dr_impact_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_impact_vert_VertexOutput {
    dr_impact_vert_position_1 = position;
    dr_impact_vert_uv_1 = uv;
    dr_impact_vert_main_1();
    let _e17 = dr_impact_vert_vShape;
    let _e19 = dr_impact_vert_gl_Position;
    return dr_impact_vert_VertexOutput(_e17, _e19);
}
`},fragment:{uniforms:[{name:"uColor",type:"vec3"},{name:"uAge",type:"float"},{name:"uOpacity",type:"float"}],textures:[],inputs:[{name:"vShape",type:"vec2"}],outputs:[],wgsl:`fn dr_impact_frag(arg_uColor: vec3f, arg_uAge: f32, arg_uOpacity: f32, in_vShape: vec2f) -> vec4f {
dr_impact_frag_global = dr_impact_frag_DrInputs(arg_uColor, arg_uAge, arg_uOpacity);
let drResult = dr_impact_frag_main(in_vShape);
return drResult.dr_impact_frag_drColor;
}
struct dr_impact_frag_DrInputs {
    uColor: vec3<f32>,
    uAge: f32,
    uOpacity: f32,
}

struct dr_impact_frag_FragmentOutput {
    dr_impact_frag_drColor: vec4<f32>,
}

var<private> dr_impact_frag_vShape_1: vec2<f32>;
var<private> dr_impact_frag_drColor: vec4<f32>;
var<private> dr_impact_frag_global: dr_impact_frag_DrInputs;

fn dr_impact_frag_main_1() {
    var d: f32;
    var t: f32;
    var front: f32;
    var core: f32;
    var radius: f32;
    var width: f32;
    var ring: f32;
    var angle: f32;
    var lobe: f32;
    var taper: f32;
    var star: f32;
    var rgb: vec3<f32>;

    let _e8 = dr_impact_frag_vShape_1;
    d = length(_e8);
    let _e11 = d;
    if (_e11 > 1f) {
        discard;
    }
    let _e14 = dr_impact_frag_global.uAge;
    t = clamp(_e14, 0f, 1f);
    let _e21 = t;
    let _e24 = t;
    front = (1f - ((1f - _e21) * (1f - _e24)));
    let _e29 = d;
    let _e31 = d;
    let _e37 = t;
    core = ((exp(((-(_e29) * _e31) * 26f)) * pow((1f - _e37), 5f)) * 2.4f);
    let _e45 = front;
    radius = (_e45 * 0.72f);
    let _e52 = front;
    width = (0.1f * mix(1.5f, 0.5f, _e52));
    let _e57 = width;
    let _e58 = width;
    let _e61 = d;
    let _e62 = radius;
    let _e68 = t;
    ring = ((1f - smoothstep(_e57, (_e58 + 0.11f), abs((_e61 - _e62)))) * (1f - _e68));
    let _e72 = dr_impact_frag_vShape_1;
    let _e74 = dr_impact_frag_vShape_1;
    angle = (atan2(_e72.y, _e74.x) + 0.35f);
    let _e81 = angle;
    lobe = pow(max(0f, cos((_e81 * 5f))), 22f);
    let _e91 = front;
    let _e94 = d;
    taper = (1f - smoothstep(0f, max(_e91, 0.001f), _e94));
    let _e98 = lobe;
    let _e99 = taper;
    let _e101 = taper;
    let _e104 = t;
    star = ((((_e98 * _e99) * _e101) * pow((1f - _e104), 2.6f)) * 1.6f);
    let _e112 = dr_impact_frag_global.uColor;
    let _e113 = core;
    let _e114 = star;
    let _e117 = dr_impact_frag_global.uColor;
    let _e123 = ring;
    rgb = ((_e112 * (_e113 + _e114)) + (mix(_e117, vec3(1f), vec3(0.3f)) * _e123));
    let _e127 = rgb;
    let _e129 = core;
    let _e130 = star;
    let _e132 = ring;
    let _e135 = dr_impact_frag_global.uOpacity;
    dr_impact_frag_drColor = vec4<f32>(_e127.x, _e127.y, _e127.z, (min(1f, ((_e129 + _e130) + _e132)) * _e135));
    return;
}

fn dr_impact_frag_main(vShape: vec2<f32>) -> dr_impact_frag_FragmentOutput {
    dr_impact_frag_vShape_1 = vShape;
    dr_impact_frag_main_1();
    let _e13 = dr_impact_frag_drColor;
    return dr_impact_frag_FragmentOutput(_e13);
}
`}}};var Ae=new Map;function Be(a){let e=Ae.get(a);if(e!==void 0)return e;let _=2166136261;for(let n=0;n<a.length;n++)a.charCodeAt(n)!==13&&(_=Math.imul(_^a.charCodeAt(n),16777619));return e=(_>>>0).toString(36),Ae.set(a,e),e}function He(a){return[Be(a.vertexShader),Be(a.fragmentShader),...Object.entries(a.defines??{}).sort(([e],[_])=>e.localeCompare(_)).flat()].join(".")}var Ge={modelMatrix:ke,viewMatrix:P,modelViewMatrix:Se,normalMatrix:Me,projectionMatrix:N,cameraPosition:me},J=new WeakMap;function Ue(a){return J.has(a)||J.set(a,y(a.wgsl)),J.get(a)}function Le(a,e){let _={};for(let n of a.uniforms){let t="arg_"+n.name;if(Ge[n.name]){_[t]=Ge[n.name];continue}let r=e.uniforms[n.name];if(!r)throw Error(`Missing shader uniform ${n.name} on ${e.name}`);let l=f=>s(f(),f()?.isColor?"color":n.type).onRenderUpdate(f);if(!n.count)_[t]=l(()=>r.value);else for(let f=0;f<n.count;f++)_[`${t}_${f}`]=l(()=>r.value[f])}for(let[n,t]of a.textures.entries()){let r=e.uniforms[t.name],l=i(r.value).onRenderUpdate(()=>r.value);_[`drTex${n}`]=l,_[`drSampler${n}`]=l}return _}function Ie(a){if(!a.isShaderMaterial)return;let e=Fe[He(a)];if(!e)return;let{vertex:_,fragment:n}=e,t=new V;t.name="Dungeon "+e.name;let r=Le(_,a),l=Le(n,a);for(let o of _.inputs)r["in_"+o.name]=x(o.name,o.type);let f=new Map(_.outputs.map(o=>[o.name,De(o.type,"drV_"+o.name)]));for(let o of n.inputs)l["in_"+o.name]=f.get(o.name);return t.vertexNode=z(()=>{let o=Ue(_)(r).toVar("drClip");for(let d of _.outputs)f.get(d.name).assign(xe(d.read,d.type));return o})(),t.fragmentNode=Ue(n)(l),t}function Ee(a,e){for(let _ of["transparent","depthTest","depthWrite","depthFunc","colorWrite","side","forceSinglePass","blending","blendSrc","blendDst","blendEquation","blendSrcAlpha","blendDstAlpha","blendEquationAlpha","polygonOffset","polygonOffsetFactor","polygonOffsetUnits","toneMapped","fog","visible"])a[_]=e[_]}var ee=class{constructor(e,_){this.renderer=e;this.device=_;this.hidden.visible=!1,e.toneMapping=_e,e.info.autoReset=!1;let n=i(this.before.texture),t=i(this.after.texture),r=this.composite.material;r.fragmentNode=u(n.rgb.add(t.rgb.sub(n.rgb).mul(this.tint)),n.a),r.depthWrite=r.depthTest=r.toneMapped=!1}renderer;device;particles=new WeakMap;pendingMaterials=new Set;hidden=new re;pipeline;world=new T(1,1,{type:C,depthTexture:new te(1,1),samples:0});before=new T(1,1,{type:C,depthBuffer:!1});after=this.before.clone();tint=s(new I);composite=new G(new W);size=new w;glow;owned=new Set;sceneMaterials=new WeakMap;releaseMaterials=new Set;pmrem;get maxTextureSize(){return this.device.limits.maxTextureDimension2D}bindParticles(e){let _=Ve(e);this.particles.set(e,_),this.owned.add(_)}bind(e){this.unbind();let _=i(this.world.texture);this.glow=We(_,e,.4,1),this.pipeline=new j(this.renderer,_.add(this.glow))}setBloom(e){this.glow&&(this.glow.strength.value=e)}material(e,_){let n=this.particles.get(e);if(n)return n;if(!this.sceneMaterials.has(e)){let r=qe(e,_)??Ie(e);if(this.sceneMaterials.set(e,r),r){let l=()=>{r.dispose(),this.sceneMaterials.delete(e),this.releaseMaterials.delete(l),e.removeEventListener("dispose",l)};e.addEventListener("dispose",l),this.releaseMaterials.add(l)}}let t=this.sceneMaterials.get(e);return t?(Ee(t,e),t):e.isShaderMaterial?(this.pendingMaterials.add(e.name||e.type),this.hidden):e}submit(e,_){let n=[];try{return e.traverseVisible(t=>{Ne(this.renderer,t);let r=t,l=r.material;if(!l)return;let f=Array.isArray(l)?l.map(o=>this.material(o,r)):this.material(l,r);f!==l&&(n.push([r,l]),r.material=f)}),_()}finally{for(let[t,r]of n)t.material=r}}async prepare(e,_,n=[]){let t=this.world;this.resizeTarget(t);let r=this.renderer.getRenderTarget(),l=new ne;for(let o of n)o.traverse(d=>{let v=d;if(!v.isMesh||!v.material||Array.isArray(v.material))return;let g=this.material(v.material,v);if(g===this.hidden||g===v.material)return;let c=v.clone(!1);c.material=g,c.visible=!0,c.frustumCulled=!1,c.layers.mask=_.layers.mask,l.add(c)});let f;try{e.add(l),this.renderer.setRenderTarget(t),f=this.submit(e,()=>this.renderer.compileAsync(e,_))}finally{l.removeFromParent(),this.renderer.setRenderTarget(r)}await f}resizeTarget(e){this.renderer.getDrawingBufferSize(this.size),e.setSize(this.size.x,this.size.y)}spell(e,_,n=1){let t=this.renderer;this.resizeTarget(this.before),this.resizeTarget(this.after),t.copyTextureToTexture(this.world.texture,this.before.texture);let r=t.autoClear;try{t.autoClear=!1,e(),t.setRenderTarget(this.world),t.copyTextureToTexture(this.world.texture,this.after.texture),this.tint.value.setRGB(1,1,1),_&&this.tint.value.copy(_),this.tint.value.multiplyScalar(.2*n),this.composite.render(t)}finally{t.autoClear=r,t.setRenderTarget(this.world)}}draw(e,_,n){if(!this.pipeline)return;let t=this.renderer,r=t.getRenderTarget();this.resizeTarget(this.world);try{t.setRenderTarget(this.world),this.submit(e,()=>t.render(e,_)),n()}finally{t.setRenderTarget(r)}this.pipeline.render()}drawHeight(e,_,n){let t=this.renderer.getRenderTarget();try{this.renderer.setRenderTarget(n),this.submit(e,()=>this.renderer.render(e,_))}finally{this.renderer.setRenderTarget(t)}}environment(e,_){let n=this.pmrem??=new de(this.renderer);return this.submit(e,()=>n.fromScene(e,0,.1,100,{size:_}))}unbind(){for(let e of this.releaseMaterials)e();this.sceneMaterials=new WeakMap,this.pipeline?.dispose(),this.glow?.dispose(),this.pipeline=this.glow=void 0,this.pendingMaterials.clear()}dispose(){this.unbind();for(let e of this.owned)e.dispose();this.owned.clear(),this.hidden.dispose(),this.pmrem?.dispose(),this.world.dispose(),this.before.dispose(),this.after.dispose(),this.composite.material.dispose(),this.renderer.dispose(),this.device.destroy()}};async function E_(a){let e=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!e)throw new Error("No WebGPU adapter available");let _=a.getContext("webgpu");if(!_)throw new Error("WebGPU canvas unavailable");let n=await e.requestDevice({requiredFeatures:[...e.features]}),t=new se({canvas:a,context:_,device:n,antialias:!1,alpha:!0});try{if(await t.init(),!("isWebGPUBackend"in t.backend))throw new Error("Native WebGPU backend unavailable");return t.setClearColor(new I(328967),1),a.dataset.renderer="webgpu",new ee(t,n)}catch(r){throw n.destroy(),r}}export{ee as NativeFrame,E_ as openNativeFrame};
