import{a as ce}from"./shared-kh7256fu.mjs";import{a as Ve}from"./shared-edpikr7c.mjs";import{b as Ie,c as Ze,d as Qe,f as Xe}from"./shared-2ie47ag3.mjs";import{b as Ye}from"./shared-3xwhebul.mjs";import{$ as ie,$a as Le,A as qe,Ab as S,Ba as se,Fa as _e,Ga as Ue,I as G,Ib as w,J as I,Ka as C,La as Z,N as q,Na as Ee,Oa as M,Ra as Be,_a as Q,d as Fe,fb as z,h as oe,kb as v,la as Ae,mb as fe,oa as b,q as x,qb as D,sa as We,sb as h,ub as R,w as N,wa as A,wb as T,x as F,xb as Oe,y as P,yb as W,za as He,zb as g}from"./shared-j3ffyf5z.mjs";import{c as te,f as O,g as re,i as Ge,j as V,o as le,t as Ne,u as ae}from"./shared-xart4m67.mjs";import"./shared-tes7yp3q.mjs";import{$d as ke,Ed as ye,Fe as ne,Gd as ee,Ja as E,Jc as we,Jd as be,Pg as Pe,R as ve,Ua as he,_d as Se,da as pe,gg as Ce,jg as ze,kg as De,ld as xe,le as Me,mg as L,sa as J,tg as Re,ud as B,xa as ge,xf as Te}from"./shared-4hymw6e2.mjs";var _n=w(`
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
}`),fn=w(`
fn particleTint(a:vec4f,b:vec4f,c:vec4f,d:vec4f,clock:f32,view:mat4x4f)->vec4f {
  let age=clock-a.w;
  let travel=select(age,(1.-exp(-d.z*age))/max(d.z,0.0001),d.z>0.0001);
  let pos=a.xyz+b.xyz*travel-vec3f(0.,0.5*d.y*age*age,0.);
  let near=smoothstep(1.,4.,-(view*vec4f(pos,1.)).z);
  return vec4f(min(c.rgb,vec3f(2.5)),c.a*(1.-smoothstep(0.55,1.,age/max(b.w,0.0001)))*near);
}`),cn=w(`
fn shadeParticle(corner:vec2f, shape:f32, color:vec4f)->vec4f {
  let radius=length(corner);
  let spark=step(0.5,shape);
  let facet=mix(radius,abs(corner.x)+abs(corner.y),0.72);
  let alpha=mix(pow(max(0.,1.-radius),2.),1.-smoothstep(0.25,1.,facet),spark)*color.a;
  if(alpha<0.002){discard;}
  let core=(1.-smoothstep(0.06,0.38,facet))*spark;
  let peak=max(max(color.r,color.g),color.b);
  return vec4f(mix(color.rgb,vec3f(peak),0.18*core),alpha);
}`);function Ke(l){let e=new O({name:"Dungeon particles",transparent:!0,depthWrite:!1,blending:l.blending}),t=x("aA","vec4"),n=x("aB","vec4"),o=x("aD","vec4"),i=x("aE","vec2"),a=h(0).onRenderUpdate(()=>l.uniforms.uTime.value),r=W(C.xy);e.vertexNode=_n({corner:r,a:t,b:n,d:o,e:i,visible:x("aVisible","float"),clock:a,view:P,projection:F});let s=T(S(fn({a:t,b:n,c:x("aC","vec4"),d:o,clock:a,view:P})));return e.fragmentNode=cn({corner:T(r.mul(2)),shape:T(i.y),color:s}),e}var dn={DirectionalLight:L,HemisphereLight:Ce,PointLight:De,SpotLight:ze},un=new L().shadow.updateMatrices;function je(l,e){e.matrixWorld.determinantAffine||(e.matrixWorld.determinantAffine=e.matrixWorld.determinant);let t=l.library;if(e.isLight&&!t.getLightNodeClass(e.constructor)){let n=dn[e.type];n&&t.addLight(t.getLightNodeClass(n),e.constructor)}e.isDirectionalLight&&e.castShadow&&!(e instanceof L)&&!Object.hasOwn(e.shadow,"updateMatrices")&&(e.shadow.updateMatrices=un)}var H={sun:{uniforms:{uTime:"float",uEnvMode:"float",uFlash:"float",uCloudSpeed:"float",uFlashDir:"vec3",uZen:"vec3",uCloudThin:"vec3",uCloudThick:"vec3",uGround:"vec3",uDeck:"vec4",uRidge:"vec4",uSunDir:"vec3",uHor:"vec3",uHorAway:"vec3",uGlow:"vec3"},wgsl:`fn gwSkyShade(dir:vec3f, noiseTex: texture_2d<f32>, noiseSampler: sampler, uTime: f32, uEnvMode: f32, uFlash: f32, uCloudSpeed: f32, uFlashDir: vec3f, uZen: vec3f, uCloudThin: vec3f, uCloudThick: vec3f, uGround: vec3f, uDeck: vec4f, uRidge: vec4f, uSunDir: vec3f, uHor: vec3f, uHorAway: vec3f, uGlow: vec3f) -> vec4f {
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

`}};var vn=w(H.sun.wgsl),pn=w(H.moon.wgsl);function gn(l){let e=l.defines.GW_MOON!==void 0,t=e?H.moon:H.sun,n=e?pn:vn,o=new O({side:l.side,depthWrite:!1,fog:!1,toneMapped:!1}),i=P.mul(S(C,0)),a=F.mul(S(i.xyz,1));o.vertexNode=S(a.xy,a.w,a.w);let r=v(l.uniforms.tNoise.value),s={dir:T(C),noiseTex:r,noiseSampler:r};for(let[_,f]of Object.entries(t.uniforms)){let c=l.uniforms[_];s[_]=h(c.value,c.value?.isColor?"color":f).onRenderUpdate(()=>c.value)}return o.fragmentNode=n(s),o}function de(l){let e=new V;for(let t of["name","side","vertexColors","transparent","alphaTest","alphaHash","opacity","blending","depthTest","depthWrite","colorWrite","fog","metalness","roughness"])e[t]=l[t];return e.color=l.color,e}function hn(l,e){let t=de(l),n=h(e.gwBasis.value,"mat3"),i=(e.gwMapP.value.y>.5?M:C).mul(n).mul(e.gwMapP.value.x),a=oe(A.mul(n)).pow(8),r=a.div(Ae(I(a,g(1)),1e-5)),s=y=>v(y,i.zy).mul(r.x).add(v(y,i.xz).mul(r.y)).add(v(y,i.xy).mul(r.z)),_=s(e.gwT0.value),f=s(e.gwT1.value),c=h(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),m=qe(c.mul(e.gwWetB.value.x).mul(b(e.gwWetA.value.z,1,z(.1,.8,se.y))),0,1),d=h(l.color),u=l.defines?.GW_PAINT!==void 0,p=u||l.defines?.GW_EMBER!==void 0?h(0):f.a;return t.colorNode=_.rgb.mul(u?b(g(1),d,f.a):b(d,g(1),p.mul(e.gwOpt.value.x).clamp())).mul(m.mul(e.gwWetA.value.x).mul(p.oneMinus()).oneMinus()),t.roughnessNode=f.b.mul(l.roughness).mul(b(1,e.gwWetA.value.y,m)).clamp(.045,1),t.metalnessNode=p.mul(l.metalness).clamp(),t.aoNode=b(1,_.a,e.gwFx.value.z),l.defines?.GW_EMBER!==void 0&&(t.emissiveNode=g(1,.28,.04).mul(f.a).mul(e.gwFx.value.w)),t}function wn(l,e){let t=de(l),n=M.xz,o=h(e.gwMaskRect.value),i=v(e.gwMask.value,n.sub(o.xy).mul(o.zw).clamp()),a=e.gwTiles.value,r=n.mul(a.x),s=W(n.x.mul(.966).add(n.y.mul(.259)),n.y.mul(.966).sub(n.x.mul(.259))).mul(a.z),_=W(n.x.mul(.6).add(n.y.mul(.8)),n.y.mul(.6).sub(n.x.mul(.8))).mul(a.w),f=v(e.gwMud0.value,r),c=v(e.gwPav0.value,s),m=v(e.gwTurf0.value,_),d=z(.3,.44,i.r.add(c.a.sub(.5).mul(.46))).mul(z(.02,.14,i.r)),u=z(.36,.6,i.g.add(m.a.sub(.7).mul(.45))),p=b(u,c.a.oneMinus().mul(i.g).mul(.85),d),y=(an,on,sn)=>b(b(an,on,d),sn,p),k=y(v(e.gwMud1.value,r),v(e.gwPav1.value,s),v(e.gwTurf1.value,_)),U=h(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),$=z(.5,.78,i.b).mul(U);return t.colorNode=y(f.rgb,c.rgb,m.rgb).mul($.mul(.45).oneMinus()),t.roughnessNode=b(k.b,.07,$).clamp(.045,1),t.normalNode=D(se.add(g(k.r.mul(2).sub(1),0,k.g.mul(2).sub(1)).mul($.oneMinus())).normalize()),t.aoNode=y(f.a,c.a,m.a),t}function $e(l,e){if(l.userData.paintedActor){let n=de(l);if(n.map=l.map,n.emissive=l.emissive,n.opacityNode=Be("opacity","float",l),n.roughness=.87,l.map){let a=R().clamp(0,.99999).mul(W(4,8)).floor(),r=a.x.add(q(7).sub(a.y).mul(4)),s=r.equal(9),_=r.equal(12),f=s.or(_),c=I(G.rgb,g(.2126,.7152,.0722));n.roughnessNode=f.select(b(_.select(.68,.6),_.select(.55,.48),z(.12,.7,c)),r.equal(10).select(.67,r.equal(11).or(r.equal(17)).or(r.equal(22)).select(.91,.82))),n.metalnessNode=s.select(.65,_.select(.5,l.metalness))}n.backdropNode=G.rgb.mul(.88),n.backdropAlphaNode=q(.42);let o=h(.55).onRenderUpdate(()=>l.userData.contour?.value??.55),i=z(.035,.28,oe(I(He,Ee))).oneMinus().mul(o).mul(.82);return n.outputNode=S(b(_e.rgb,G.rgb.mul(.16),i),_e.a),n}if(l.name==="gw_sky"||l.name==="gw_sky_env")return gn(l);if(l.name==="gw_ground"&&e.userData.gw?.uniforms)return wn(l,e.userData.gw.uniforms);let t=l.userData.gw?.uniforms;if(t?.gwT0&&t.gwT1)return hn(l,t)}var xn=w(`fn fieldSoil(p:vec3f, slope:f32, mask:vec4f, field:vec3f, eye:vec3f,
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
  return mix(earth,mix(turf,vec3f(.27,.25,.19),.65*smoothstep(.65,.82,n8.r*.48+n2.g*.52)),ward)*mix(vec3f(1),vec3f(.57,.61,.66),mask.w);
}`),yn=w(`fn poseCrop(matrix:mat4x4f,p:vec3f,tan:vec3f,blade:vec4f,eye:vec3f,clock:f32,range:vec3f)->vec3f {
  let ctr=matrix[3].xyz;
  let delta=eye-ctr; let dist=max(length(delta),.01); let H=length(matrix[1].xyz);
  let rot=mat3x3f(normalize(matrix[0].xyz),vec3f(0,1,0),normalize(matrix[2].xyz));
  let side=cross(normalize(rot*tan+vec3f(0,.0001,0)),delta/dist);
  let px=min(.031,dist*.00064);
  let width=select(max(abs(blade.x)*.82,px),abs(blade.x)*.76*clamp(px/.016,1.,1.65),blade.z>.5);
  let wave=sin(dot(ctr.xz,vec2f(.16,.095))-clock*1.42+1.5*sin(ctr.z*.085-clock*.63));
  let bend=(.085+.073*wave+.014*sin(clock*4.4+blade.w*31.))*blade.y*blade.y*H;
  let offset=side/max(length(side),.05)*sign(blade.x)*width+vec3f(bend*.86,-bend*bend*.55/max(H,.12),bend*.51);
  let radius=length(delta.xz); let rnd=fract(sin(dot(ctr.xz,vec2f(.742,1.137)))*437.51);
  let keep=select(smoothstep(range.x,range.x+range.z,radius),1.,range.x==0.)*(1.-smoothstep(range.y-range.z,range.y,radius));
  return select(ctr,(matrix*vec4f(p,1)).xyz+offset,rnd<=keep);
}`),bn=w(`fn shadeCrop(b:vec4f,tex:vec4f,soil:vec3f,ctr:vec3f,eye:vec3f,wheat:f32)->vec4f {
  let h=clamp(b.y,0.,1.); let swath=.5+.5*sin(ctr.x*.27+sin(ctr.z*.18));
  let tip=mix(vec3f(.126,.205,.047),vec3f(.25,.23,.072),swath*.7+b.w*.3);
  var c=mix(vec3f(.033,.053,.018),tip,smoothstep(.02,.92,h));
  if(wheat>.5){c=mix(vec3f(.054,.041,.016),vec3f(.31,.205,.063),smoothstep(.03,.88,h));
    c=mix(c,vec3f(.49,.325,.10)*(.78+.22*swath),step(.5,b.z));}
  c*= (.73+.37*b.w)*(.55+.78*tex.r);
  let melt=smoothstep(36.,100.,length(eye-ctr))*.79;
  return vec4f(mix(c,abs(soil)*(.72+.3*h),melt),tex.a);
}`),Sn=w(`fn turfPose(m:mat4x4f,p:vec3f,t:f32)->vec3f {
  let root=m[3].xz; let g=.5+.5*sin(dot(root,vec2f(.76,.65))*.045-t*.6+sin(dot(root,vec2f(.65,.76))*.07+t*.13)*1.7);
  let ripple=sin(dot(root,vec2f(.76,.65))*.9-t*2.6); let k=p.y*p.y;
  return (m*vec4f(p.x*.20+k*(g*.35+.07*ripple),p.y,p.z*k*.24,1)).xyz;
}`),Je=w(`fn crownColor(tex:vec4f,data:vec4f,bark:vec3f,at:vec3f)->vec4f {
  let shift=.5+.5*sin(at.x*.075+at.z*.083);
  let leaf=mix(vec3f(.028,.065,.023),mix(vec3f(.135,.205,.049),vec3f(.21,.212,.064),shift),tex.g)*(.30+1.47*tex.r);
  let twigs=mix(leaf,vec3f(.077,.057,.037)*(.28+1.32*tex.r),step(.5,tex.b));
  return vec4f(mix(twigs,bark*(.43+.99*tex.r),data.w)*mix(.51,1.,data.x),tex.a);
}`),kn=w(`fn treeView(m:mat4x4f,w:mat4x4f,eye:vec3f)->vec3f {
  let dir=normalize(eye.xz-(w*m[3]).xz+vec2f(.00001,0)); let r=normalize(m[2].zx);
  let local=vec2f(dir.x*r.x-dir.y*r.y,dir.x*r.y+dir.y*r.x);
  let frame=floor(atan2(local.x,local.y)*1.2732395+.5);
  return vec3f(local,frame-8.*floor(frame/8.));
}`),Mn=w(`fn rockColor(p:vec3f,n:vec3f,a:vec4f,b:vec4f,g:vec4f)->vec3f {
  let exposed=smoothstep(.27,.77,a.r*.55+b.g*.45);
  let streak=.5+.5*sin(p.y*4.3+b.r*4.+a.b*2.);
  var rock=mix(vec3f(.15,.148,.135),vec3f(.36,.337,.292),exposed)*(.84+.24*streak)*(.77+.44*g.g);
  let foot=(1.-smoothstep(0.,1.45,p.y))*.63+max(-n.z,0.)*.21;
  let moss=smoothstep(.40,.74,foot*.75+a.g*.38+b.a*.20);
  let lichen=smoothstep(.57,.76,b.b*.48+a.r*.34+g.r*.18+max(n.y,0.)*.10);
  rock=mix(rock,vec3f(.24,.255,.16)*(.72+.52*g.r),lichen*.54);
  return mix(rock,vec3f(.062,.084,.034)*(.74+.48*g.b),moss*.72);
}`),X=l=>h(l.value).onRenderUpdate(()=>l.value),Tn={uniforms:[{name:"instanceMatrix",type:"mat4"}],textures:[]},en=()=>Ze(Tn,{}).arg_instanceMatrix,Cn=w(`fn steppeDepth(p:vec3f,root:f32,flat:f32,eye:vec3f,view:mat4x4f,proj:mat4x4f)->f32 {
  var at=p;
  if(flat>.5 && eye.y>p.y+.02){let y=root+.004+clamp(p.y-root,0.,1.)*.03;at=eye+(p-eye)*((eye.y-y)/(eye.y-p.y));}
  let clip=proj*view*vec4f(at,1);return clamp(clip.z/clip.w,0.,1.);
}`),ue=class extends re{setupDiffuseColor(){G.assign(this.colorNode),G.a.lessThan(.4).discard()}};function nn(l){let e=l.userData.steppe,t=C,n=e.kind==="crop"?new ue:["turf","crown","treeline"].includes(e.kind)?new re:new V;n.name="Ashwind "+e.kind,n.side=l.side,n.roughness=l.roughness??1,n.alphaTest=l.alphaTest;let o=(i,a)=>Cn({p:M,root:i,flat:a,eye:N,view:P,proj:F});if(e.kind==="earth"){let i=M.xz,a=x("fieldCover","vec4"),r=v(e.noise,i.mul(1.4)),s=X(e.road.ready),_=v(e.road.texture,i.mul(.23)).rgb.dot(g(.2126,.7152,.0722)).mul(1.8).clamp().sub(.45).mul(s);n.colorNode=xn({p:M,slope:A.y,mask:a,field:x("color","vec3"),eye:N,n2:v(e.noise,i.mul(.5)),n8:v(e.noise,i.mul(.125)),broad:v(e.noise,i.mul(.03125)),grain:r,face:v(e.noise,g(i.x.add(i.y.mul(.4)).mul(.113),M.y.mul(.28),0).xy),chalk:_});let f=v(e.relief,i.mul(.19)).rg.sub(.5).mul(.34);n.normalNode=D(A.add(g(f.x,0,f.y)).normalize())}else if(e.kind==="crop"||e.kind==="turf"){let i=en(),a=T(i.element(3).xyz);if(e.kind==="crop"){let r=x("aBlade","vec4"),s=Oe("vec3","vInstanceColor");n.positionNode=yn({matrix:i,p:t,tan:x("aTan","vec3"),blade:r,eye:N,clock:X(e.time),range:h(e.range)}),n.colorNode=bn({b:r,tex:v(l.map,R()),soil:s,ctr:a,eye:N,wheat:q(+e.wheat)}),n.depthNode=o(a.y,s.r.greaterThanEqual(0).select(1,0)),n.normalNode=D(g(.27,.93,.22).normalize())}else n.positionNode=Sn({m:i,p:t,t:X(e.time)}),n.colorNode=h(l.color).mul(t.y.mul(.62).add(.67)),n.normalNode=D(g(.22,.96,.17).normalize()),n.depthNode=o(a.y,q(1))}else if(e.kind==="crown"){let i=x("aData","vec4"),a=X(e.time);n.positionNode=Fe(()=>{let r=Z.z.mul(.19).add(Z.x.mul(.12)).sub(a.mul(1.32)).sin();return Z.add(g(.078,0,.044).mul(r).mul(i.y))})(),n.colorNode=Je({tex:v(l.map,R()),data:i,bark:x("aColor","vec3"),at:M})}else if(e.kind==="treeline"){let i=en(),a=kn({m:i,w:We,eye:N});n.positionNode=i.mul(S(a.y.mul(t.x),t.y,a.x.negate().mul(t.x),1)).xyz;let r=T(g(a.z.add(R().x.clamp(.006,.994)).div(8),R().y.oneMinus().clamp(.004,.996).add(e.row).div(4),0)).xy;n.colorNode=Je({tex:v(l.map,r),data:S(1,0,0,0),bark:g(.09,.07,.05),at:M});let s=v(e.normals,r).rgb.mul(2).sub(1),_=T(i.element(2).zx.normalize());n.normalNode=D(g(s.x.mul(_.x).add(s.z.mul(_.y)),s.y,s.z.mul(_.x).sub(s.x.mul(_.y))).normalize())}else if(e.kind==="stone"){let i=A,a=i.x.abs().greaterThan(i.z.abs()).select(t.zy,t.xy),r=i.y.abs().greaterThan(.72).select(t.xz,a);n.colorNode=Mn({p:t,n:i,a:v(e.noise,r.mul(.13)),b:v(e.noise,r.mul(.61).add(.31)),g:v(e.noise,r.mul(3.2).add(.67))}),n.vertexColors=l.vertexColors;let s=v(e.relief,r.mul(1.37)).rg.sub(.5).mul(.34),_=i.y.abs().greaterThan(.72).select(g(1,0,0),g(0,1,0).cross(i).normalize());n.normalNode=D(i.add(_.mul(s.x)).add(i.cross(_).mul(s.y)).normalize())}else if(e.kind==="wagon"){let i=x("campSurface","vec4"),a=R(),r=i.x,s=g(r.mod(4),r.div(4).floor(),0).xy,_=v(l.map,s.add(a.fract().clamp(.003,.997)).mul(.25)).grad(a.dFdx().mul(.25),a.dFdy().mul(.25));n.colorNode=_.rgb,n.vertexColors=!0,n.roughnessNode=i.y.div(255).max(.14),n.metalnessNode=i.z.div(255),n.emissiveNode=_.rgb.mul(x("color","vec3")).mul(i.w.div(16))}return n}var Y=new WeakMap;function zn(l){if(l.length<2)return;l.sort((t,n)=>t.start-n.start);let e=1;for(let t=1;t<l.length;t++){let n=l[e-1],o=l[t];o.start<=n.start+n.count?n.count=Math.max(n.count,o.start+o.count-n.start):l[e++]=o}l.length=e}function tn(l){if(!l.isInstancedBufferGeometry)return l;let e=Y.get(l);if(e===void 0){let a=Object.entries(l.attributes),r=a.filter(([,u])=>u.isInstancedBufferAttribute&&u.array instanceof Float32Array&&u.meshPerAttribute===1);if(a.length<=8||r.length<2||!r.every(([,u])=>u.count===r[0][1].count))return Y.set(l,null),l;let s=r.reduce((u,[,p])=>u+p.itemSize,0),_=new Pe(new Float32Array(r[0][1].count*s),s);_.setUsage(we);let f=new Re;f.index=l.index,f.attributes={...l.attributes},f.groups=l.groups,f.drawRange=l.drawRange,f.morphAttributes=l.morphAttributes;let c=0;e={fields:r.map(([u,p])=>{let y={attribute:p,offset:c,version:-1};return f.setAttribute(u,new Se(_,p.itemSize,c,p.normalized)),c+=p.itemSize,y}),geometry:f,buffer:_},Y.set(l,e);let d=()=>{Y.delete(l),f.dispose(),l.removeEventListener("dispose",d)};l.addEventListener("dispose",d)}if(!e)return l;let{buffer:t,fields:n,geometry:o}=e,i=!1;for(let a of n){let r=a.attribute;if(a.version===r.version)continue;let _=a.version<0||r.version!==a.version+1||!r.updateRanges.length?[{start:0,count:r.array.length}]:r.updateRanges;for(let f of _){let c=Math.floor(f.start/r.itemSize),m=Math.ceil((f.start+f.count)/r.itemSize);for(let d=c;d<m;d++)for(let u=0;u<r.itemSize;u++)t.array[d*t.stride+a.offset+u]=r.array[d*r.itemSize+u];t.addUpdateRange(c*t.stride,(m-c)*t.stride)}r.clearUpdateRanges(),a.version=r.version,i=!0}return i&&(zn(t.updateRanges),t.needsUpdate=!0),o.instanceCount=l.instanceCount,o.boundingSphere=l.boundingSphere,o.boundingBox=l.boundingBox,o}function rn(l,e){return l&&e&&l.array.constructor===e.array.constructor&&l.array.length===e.array.length&&l.itemSize===e.itemSize&&l.normalized===e.normalized}function Dn(l,e){let t=Object.keys(e.attributes);return t.length===Object.keys(l.attributes).length&&t.every(n=>rn(l.attributes[n],e.attributes[n]))&&(!l.index&&!e.index||rn(l.index,e.index))}var K=class{slots=new Map;acquire(e){if(!e.isInstancedMesh||e.instanceColor||e.morphTexture||e.material.type!=="MeshStandardMaterial"||!e.material.visible)return;let t=e.userData.spellInstanceDraw??e.name;if(!/^(?:ShardCrystals[012]|RendShards[01]|EarthPlates|EarthBoulders|PortalStones:[01]|MeteorDebris)$/.test(t))return;let n=this.slots.get(t);if(!n){let f=new Me(e.geometry.clone(),new Te,e.instanceMatrix.count);f.name=t,f.frustumCulled=!1,f.matrixAutoUpdate=!1,n={mesh:f,sourceGeometry:null,sourceMaterial:null,materialVersion:-1,versions:new Map},this.slots.set(t,n)}let{mesh:o,versions:i}=n;if(o.parent||e.count>o.instanceMatrix.count)return;let a=e.geometry;n.sourceGeometry!==a&&(Dn(o.geometry,a)||(o.geometry.dispose(),o.geometry=a.clone()),o.geometry.boundingSphere=a.boundingSphere?.clone()??null,i.clear(),n.sourceGeometry=a);let r=(f,c)=>{i.get(f)!==f.version&&(c.array.set(f.array),c.needsUpdate=!0,i.set(f,f.version))};for(let[f,c]of Object.entries(a.attributes))r(c,o.geometry.attributes[f]);a.index&&r(a.index,o.geometry.index),o.geometry.setDrawRange(a.drawRange.start,a.drawRange.count),o.instanceMatrix.array.set(e.instanceMatrix.array.subarray(0,e.count*16)),o.instanceMatrix.needsUpdate=!0,o.count=e.count,o.layers.mask=e.layers.mask,o.castShadow=e.castShadow,o.receiveShadow=e.receiveShadow,o.renderOrder=e.renderOrder,o.matrixWorld.copy(e.matrixWorld);let s=o.material,_=e.material;return(_!==n.sourceMaterial||_.version!==n.materialVersion)&&(s.copy(_),s.onBeforeCompile=_.onBeforeCompile,s.customProgramCacheKey=_.customProgramCacheKey,s.needsUpdate=!0,n.sourceMaterial=_,n.materialVersion=_.version),s.depthWrite=!1,s.opacity=_.opacity,s.color.copy(_.color),s.emissive.copy(_.emissive),s.emissiveIntensity=_.emissiveIntensity,s.metalness=_.metalness,s.roughness=_.roughness,s.envMapIntensity=_.envMapIntensity,o}dispose(){for(let{mesh:e}of this.slots.values())e.dispose(),e.geometry.dispose(),e.material.dispose();this.slots.clear()}};var Rn=`
@vertex fn vertexMain(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let corner=vec2f(f32(i & 1u),f32(i >> 1u));
  return vec4f(corner*4.-1.,0.,1.);
}
@group(0) @binding(0) var base:texture_2d<f32>;
@fragment fn fragmentMain(@builtin(position) p:vec4f) -> @location(0) vec4f {
  return textureLoad(base,vec2i(p.xy),0);
}`,j=class l{constructor(e,t){this.device=e;this.pipeline=t}device;pipeline;bindings=new WeakMap;views=new WeakMap;static async prepare(e){let t=e.createShaderModule({label:"Spell grade",code:Rn}),n=await e.createRenderPipelineAsync({label:"Spell grade",layout:"auto",vertex:{module:t,entryPoint:"vertexMain"},fragment:{module:t,entryPoint:"fragmentMain",targets:[{format:"rgba16float",blend:{color:{srcFactor:"one-minus-constant",dstFactor:"constant",operation:"add"},alpha:{srcFactor:"one",dstFactor:"zero",operation:"add"}}}]}});return new l(e,n)}draw(e,t,n){let o=this.bindings.get(e);o||(o=this.device.createBindGroup({layout:this.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:e.createView()}]}),this.bindings.set(e,o));let i=this.views.get(t);i||(i=t.createView(),this.views.set(t,i));let a=this.device.createCommandEncoder({label:"Spell grade"}),r=a.beginRenderPass({colorAttachments:[{view:i,loadOp:"load",storeOp:"store"}]});r.setPipeline(this.pipeline),r.setBlendConstant({r:n.r,g:n.g,b:n.b,a:1}),r.setBindGroup(0,o),r.draw(3),r.end(),this.device.queue.submit([a.finish()])}};function ln(l){let e=new te,t=fe(l,ie(Q.x,Le.y.sub(1).sub(Q.y))),n=t.r,o=w(`fn packSpellDepth(d:f32)->vec4f {
    if(d<=0.){return vec4f(0.);} if(d>=1.){return vec4f(1.);}
    let scaled=d*16777216.; let bits=floor(scaled);
    return vec4f(floor(bits/65536.)/255., fract(floor(bits/256.)/256.)*256./255.,
                 fract(bits/256.)*256./255., fract(scaled));
  }`)({d:n}),i=fe(l,ie(Q.xy)),a=h(.1),r=h(1e3),s=a.mul(r).div(i.r.oneMinus().mul(r.sub(a)).add(a));return e.fragmentNode=Ue(o,i.r.greaterThanEqual(1).select(1e3,s.min(65504))),e.depthNode=i.r,e.depthFunc=ve,e.depthTest=e.depthWrite=!0,e.toneMapped=!1,{mesh:new le(e),material:e,input:t,raw:i,near:a,far:r}}var me=class{constructor(e,t){this.renderer=e;this.device=t;this.hidden.visible=!1,this.cueScene.matrixWorldAutoUpdate=!1;let n=this.packedDepth.textures[1];n.format=he,n.type=E,n.minFilter=n.magFilter=ge,e.toneMapping=pe,e.info.autoReset=!1;let o=v(this.before.texture),i=v(this.after.texture),a=this.composite.material;a.fragmentNode=S(o.rgb.add(i.rgb.sub(o.rgb).mul(this.tint)),o.a),a.depthWrite=a.depthTest=a.toneMapped=!1}renderer;device;particles=new WeakMap;pendingMaterials=new Set;hidden=new ke;cueScene=new be;hasVisibleSpells;spellInstanceDraws=new K;pipeline;output;worldTarget=new B(1,1,{type:E,depthTexture:new ne(1,1),samples:0});sceneTarget;get world(){return this.sceneTarget??this.worldTarget}before=new B(1,1,{type:E,depthBuffer:!1});after=this.before.clone();tint=h(new ee);composite=new le(new te);grade;packedDepth=new B(1,1,{count:2,depthTexture:new ne(1,1),magFilter:J,minFilter:J});softDepthTexture(e){return e==="shots2"?this.packedDepth.textures[1]:this.packedDepth.depthTexture}pack=ln(this.worldTarget.depthTexture);multisamplePack;spellSamples=0;graphics={};depthReady=!1;size=new xe;glow;owned=new Set;sceneMaterials=new WeakMap;releaseMaterials=new Set;spellMaterials=new WeakMap;releaseSpellMaterials=new Set;pmrem;warmQueue=Promise.resolve();get maxTextureSize(){return this.device.limits.maxTextureDimension2D}loadSourcePrograms=Ie;waitForSubmittedWork(){return this.device.queue.onSubmittedWorkDone()}bindParticles(e){let t=Ke(e);this.particles.set(e,t),this.owned.add(t)}packFor(e,t){let n=e.samples>1?this.multisamplePack??=ln(e.depthTexture):this.pack;return n.input.value=n.raw.value=e.depthTexture,t&&(n.near.value=t.near,n.far.value=t.far),n.mesh}async prepareSpellPasses(e=this.worldTarget){let t=this.renderer,n=t.getRenderTarget();try{this.grade??=await j.prepare(this.device),this.initTarget(this.before),this.initTarget(this.after),t.setRenderTarget(e),await t.compileAsync(this.composite,this.composite.camera),t.setRenderTarget(this.packedDepth);let o=this.packFor(e);await t.compileAsync(o,o.camera)}finally{t.setRenderTarget(n)}}bind(e){this.unbind();let t=v(this.world.texture);this.glow=Ve(t,e,.4,1),this.pipeline=new ae(this.renderer,t.add(this.glow)),this.output=Ye(this.pipeline,t,this.graphics)}setBloom(e){this.glow&&(this.glow.strength.value=e)}material(e,t,n=!1){let o=this.particles.get(e);if(o)return o;let i=n?this.spellMaterials:this.sceneMaterials,a=n?this.releaseSpellMaterials:this.releaseMaterials;if(!i.has(e)){let s=e.userData.steppe?nn(e):$e(e,t)??Qe(e,t);if(i.set(e,s),s){let _=()=>{s.dispose(),i.delete(e),a.delete(_),e.removeEventListener("dispose",_)};e.addEventListener("dispose",_),a.add(_)}}let r=i.get(e);return r?(Xe(r,e),n&&(r.depthWrite=!1,(e.name==="RendStar"||e.name==="RendHalo")&&(r.depthTest=!0)),r):e.isShaderMaterial?(this.pendingMaterials.add(e.name||e.type),this.hidden):e}submit(e,t,n=!1,o=!1,i=!1){let a=[],r=[],s=[],_=()=>{for(let c of s)c.removeFromParent();for(let[c,m]of a)c.material=m;for(let[c,m]of r)c.geometry=m},f=!1;try{e.traverseVisible(m=>{je(this.renderer,m);let d=m,u=d.material;if(!u)return;if(i&&d.userData.afterSourceSpells){d.geometry.instanceCount!==0&&this.cueScene.children.push(d),a.push([d,u]),d.material=this.hidden;return}let p=o&&this.spellInstanceDraws.acquire(d);if(p){m.add(p),s.push(p),a.push([d,u]),d.material=this.hidden;return}if("isPoints"in m&&!Array.isArray(u)&&u.vertexShader?.includes("gl_PointSize")){let k=this.material(u,d,o);if(k!==this.hidden){let U=ce(m,k);m.add(U),s.push(U),a.push([d,u]),d.material=this.hidden;return}}if(d.geometry?.isBufferGeometry){let k=tn(d.geometry);k!==d.geometry&&(r.push([d,d.geometry]),d.geometry=k)}let y=Array.isArray(u)?u.map(k=>this.material(k,d,o)):this.material(u,d,o);y!==u&&(a.push([d,u]),d.material=y)});let c=t();return n&&c instanceof Promise?(f=!0,c.finally(_)):c}finally{f||_()}}async prepare(e,t,n=[],o){let i=o??this.world;o||this.resizeTarget(i);let a=this.renderer.getRenderTarget(),r=new ye;for(let f of n)f.traverse(c=>{let m=c,d="isPoints"in c&&m.material?.vertexShader?.includes("gl_PointSize");if(!m.isMesh&&!d||!m.material||Array.isArray(m.material))return;let u=this.material(m.material,m);if(u===this.hidden||u===m.material)return;let p=d?ce(c,u):m.clone(!1);p.material=u,p.visible=!0,p.frustumCulled=!1,p.layers.mask=t.layers.mask,r.add(p)});let s,_=[];try{e.traverseVisible(f=>{let c=f;if(!c.isMesh||!c.frustumCulled)return;let m=Array.isArray(c.material)?c.material:[c.material];(c.userData.prewarmOnEntry||m.some(d=>d.userData.gw?.uniforms?.gwT0&&d.userData.gw.uniforms.gwT1))&&(_.push(c),c.frustumCulled=!1)}),e.add(r),this.renderer.setRenderTarget(i),s=this.submit(e,()=>this.renderer.compileAsync(e,t))}finally{for(let f of _)f.frustumCulled=!0;r.removeFromParent(),this.renderer.setRenderTarget(a)}await s}resizeTarget(e,t){t?this.size.set(t.width,t.height):this.renderer.getDrawingBufferSize(this.size),this.size.set(Math.max(1,this.size.x),Math.max(1,this.size.y)),!(e.width===this.size.x&&e.height===this.size.y)&&(e.setSize(this.size.x,this.size.y),(e===this.before||e===this.after)&&this.initTarget(e))}initTarget(e){this.renderer.initRenderTarget(e)}spellDepth(e){if(!this.depthReady){let t=this.renderer,n=t.getRenderTarget();try{this.packedDepth.setSize(this.world.width,this.world.height),t.setRenderTarget(this.packedDepth),this.packFor(this.world,e).render(t),this.depthReady=!0}finally{t.setRenderTarget(n)}}return this.packedDepth.texture}spell(e,t,n=1){let o=this.renderer;this.resizeTarget(this.before,this.world),o.copyTextureToTexture(this.world.texture,this.before.texture);let i=o.autoClear;try{o.autoClear=!1,e(),o.setRenderTarget(this.world),this.tint.value.setRGB(1,1,1),t&&this.tint.value.copy(t),this.tint.value.multiplyScalar(.2*n);let a=this.tint.value,r=o.backend,s=r.get(this.world.texture).texture,_=this.world.viewport,f=_.x===0&&_.y===0&&_.z===s.width&&_.w===s.height;this.grade&&!this.world.samples&&s.format==="rgba16float"&&s.depthOrArrayLayers===1&&s.mipLevelCount===1&&f&&!this.world.scissorTest&&!o.getScissorTest()&&Math.min(a.r,a.g,a.b)>=0&&Math.max(a.r,a.g,a.b)<=1?(this.grade.draw(r.get(this.before.texture).texture,s,a),o.info.update(this.composite,3,1)):(this.resizeTarget(this.after,this.world),o.copyTextureToTexture(this.world.texture,this.after.texture),this.composite.render(o))}finally{o.autoClear=i,o.setRenderTarget(this.world)}}drawCues(e){if(!this.cueScene.children.length)return;let t=this.renderer,n=t.autoClear;try{t.autoClear=!1,this.submit(this.cueScene,()=>t.render(this.cueScene,e))}finally{t.autoClear=n}}draw(e,t,n){if(!this.pipeline)return;let o=this.renderer,i=o.getRenderTarget();this.resizeTarget(this.world);try{o.setRenderTarget(this.world),this.submit(e,()=>o.render(e,t),!1,!1,this.hasVisibleSpells?.()!==!1),this.depthReady=!1,n(),this.drawCues(t)}finally{this.cueScene.children.length=0,o.setRenderTarget(i)}this.output?.update(),this.pipeline.render()}drawHeight(e,t,n){let o=this.renderer.getRenderTarget();try{this.renderer.setRenderTarget(n),this.submit(e,()=>this.renderer.render(e,t))}finally{this.renderer.setRenderTarget(o)}}drawOverlay(e,t,n,o,i,a){let r=this.renderer,s=r.getRenderTarget(),_=r.getMRT(),f=r.autoClear,c=n.background,m=r.opaque,d=r.transparent,u=e.textures.slice(1);this.sceneTarget=e;try{r.setRenderTarget(e),r.autoClear=!1,n.background=null,this.submit(n,()=>{(t||a)&&(r.setMRT(t),r.transparent=!1,r.render(n,o),r.transparent=d),e.textures.length=1,r.setMRT(null),a?.(),(t||a)&&(r.opaque=!1),r.render(n,o)},!1,!1,this.hasVisibleSpells?.()!==!1),r.opaque=m,this.depthReady=!1,i(),this.drawCues(o)}finally{this.cueScene.children.length=0,this.sceneTarget=void 0,this.depthReady=!1,e.textures.length=1,e.textures.push(...u),n.background=c,r.autoClear=f,r.opaque=m,r.transparent=d,r.setRenderTarget(s),r.setMRT(_)}}compileSource(e,t,n){return this.submit(e,()=>this.renderer.compileAsync(e,t,n),!0,!0)}enqueueWarm(e){let t=this.warmQueue.then(e);return this.warmQueue=t.catch(()=>{}),t}drawSource(e,t){this.submit(e,()=>this.renderer.render(e,t),!1,!0)}environment(e,t){let n=this.pmrem??=new Ge(this.renderer);return this.submit(e,()=>n.fromScene(e,0,.1,100,{size:t}))}unbind(){this.multisamplePack?.material.dispose(),this.multisamplePack=void 0,this.pack.input.value=this.pack.raw.value=this.worldTarget.depthTexture;for(let e of this.releaseMaterials)e();this.sceneMaterials=new WeakMap,this.output?.dispose(),this.output=void 0,this.pipeline?.dispose(),this.glow?.dispose(),this.pipeline=this.glow=void 0,this.pendingMaterials.clear()}dispose(){this.unbind();for(let e of this.releaseSpellMaterials)e();for(let e of this.owned)e.dispose();this.owned.clear(),this.spellInstanceDraws.dispose(),this.hidden.dispose(),this.pmrem?.dispose(),this.world.dispose(),this.packedDepth.dispose(),this.pack.material.dispose(),this.before.dispose(),this.after.dispose(),this.composite.material.dispose(),this.renderer.dispose(),this.device.destroy()}};async function pt(l,e){let t=navigator.userAgent.includes("Windows")?void 0:{powerPreference:"high-performance"},n=await navigator.gpu?.requestAdapter(t);if(!n)throw new Error("No WebGPU adapter available");let o=await n.requestDevice({requiredFeatures:[...n.features]}),i,a;try{l.width||(l.width=1),l.height||(l.height=1);let r=l.getContext("webgpu");if(!r)throw new Error("WebGPU canvas unavailable");e?.();let s=new Ne({canvas:l,context:r,device:o,antialias:!1,alpha:!0});if(await s.init(),i=s,!("isWebGPUBackend"in s.backend))throw new Error("Native WebGPU backend unavailable");return s.setClearColor(new ee(328967),1),a=new me(s,o),await a.prepareSpellPasses(),l.dataset.renderer="webgpu",a}catch(r){if(a)a.dispose();else try{i?.dispose()}finally{o.destroy()}throw r}}export{me as NativeFrame,pt as openNativeFrame};
