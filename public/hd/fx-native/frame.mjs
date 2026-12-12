import{a as pe}from"./shared-kh7256fu.mjs";import{a as Qe}from"./shared-edpikr7c.mjs";import{b as Xe,c as U,d as Ye,f as Ke}from"./shared-2ie47ag3.mjs";import{b as je}from"./shared-3xwhebul.mjs";import{$ as se,$a as Ie,A as He,Ab as y,Ba as de,Ca as Be,Fa as ce,Ga as Oe,I as N,Ib as x,J as Q,Ka as C,La as Y,N as W,Na as Le,Oa as T,Ra as Ve,_a as K,d as qe,fb as D,h as fe,kb as g,la as Ue,mb as me,oa as b,q as h,qb as P,sa as Ee,sb as w,ub as R,w as F,wa as q,wb as M,x as A,xb as Ze,y as z,yb as H,za as X,zb as u}from"./shared-j3ffyf5z.mjs";import{c as le,f as Z,g as _e,i as Ae,j as G,o as oe,t as We,u as ie}from"./shared-xart4m67.mjs";import"./shared-tes7yp3q.mjs";import{$d as ze,Ed as Te,Fe as ae,Gd as re,Ja as L,Jc as Se,Jd as ke,Pg as Fe,R as xe,Ua as ye,_d as Me,da as he,gg as Pe,jg as Re,kg as Ne,ld as be,le as Ce,mg as I,sa as te,tg as Ge,ud as V,xa as we,xf as De}from"./shared-4hymw6e2.mjs";var cn=x(`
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
}`),mn=x(`
fn particleTint(a:vec4f,b:vec4f,c:vec4f,d:vec4f,clock:f32,view:mat4x4f)->vec4f {
  let age=clock-a.w;
  let travel=select(age,(1.-exp(-d.z*age))/max(d.z,0.0001),d.z>0.0001);
  let pos=a.xyz+b.xyz*travel-vec3f(0.,0.5*d.y*age*age,0.);
  let near=smoothstep(1.,4.,-(view*vec4f(pos,1.)).z);
  return vec4f(min(c.rgb,vec3f(2.5)),c.a*(1.-smoothstep(0.55,1.,age/max(b.w,0.0001)))*near);
}`),pn=x(`
fn shadeParticle(corner:vec2f, shape:f32, color:vec4f)->vec4f {
  let radius=length(corner);
  let spark=step(0.5,shape);
  let facet=mix(radius,abs(corner.x)+abs(corner.y),0.72);
  let alpha=mix(pow(max(0.,1.-radius),2.),1.-smoothstep(0.25,1.,facet),spark)*color.a;
  if(alpha<0.002){discard;}
  let core=(1.-smoothstep(0.06,0.38,facet))*spark;
  let peak=max(max(color.r,color.g),color.b);
  return vec4f(mix(color.rgb,vec3f(peak),0.18*core),alpha);
}`);function $e(a){let e=new Z({name:"Dungeon particles",transparent:!0,depthWrite:!1,blending:a.blending}),t=h("aA","vec4"),n=h("aB","vec4"),l=h("aD","vec4"),o=h("aE","vec2"),_=w(0).onRenderUpdate(()=>a.uniforms.uTime.value),r=H(C.xy);e.vertexNode=cn({corner:r,a:t,b:n,d:l,e:o,visible:h("aVisible","float"),clock:_,view:z,projection:A});let i=M(y(mn({a:t,b:n,c:h("aC","vec4"),d:l,clock:_,view:z})));return e.fragmentNode=pn({corner:M(r.mul(2)),shape:M(o.y),color:i}),e}var gn={DirectionalLight:I,HemisphereLight:Pe,PointLight:Ne,SpotLight:Re},vn=new I().shadow.updateMatrices;function Je(a,e){e.matrixWorld.determinantAffine||(e.matrixWorld.determinantAffine=e.matrixWorld.determinant);let t=a.library;if(e.isLight&&!t.getLightNodeClass(e.constructor)){let n=gn[e.type];n&&t.addLight(t.getLightNodeClass(n),e.constructor)}e.isDirectionalLight&&e.castShadow&&!(e instanceof I)&&!Object.hasOwn(e.shadow,"updateMatrices")&&(e.shadow.updateMatrices=vn)}var E={sun:{uniforms:{uTime:"float",uEnvMode:"float",uFlash:"float",uCloudSpeed:"float",uFlashDir:"vec3",uZen:"vec3",uCloudThin:"vec3",uCloudThick:"vec3",uGround:"vec3",uDeck:"vec4",uRidge:"vec4",uSunDir:"vec3",uHor:"vec3",uHorAway:"vec3",uGlow:"vec3"},wgsl:`fn gwSkyShade(dir:vec3f, noiseTex: texture_2d<f32>, noiseSampler: sampler, uTime: f32, uEnvMode: f32, uFlash: f32, uCloudSpeed: f32, uFlashDir: vec3f, uZen: vec3f, uCloudThin: vec3f, uCloudThick: vec3f, uGround: vec3f, uDeck: vec4f, uRidge: vec4f, uSunDir: vec3f, uHor: vec3f, uHorAway: vec3f, uGlow: vec3f) -> vec4f {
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

`}};var xn=x(E.sun.wgsl),hn=x(E.moon.wgsl);function wn(a){let e=a.defines.GW_MOON!==void 0,t=e?E.moon:E.sun,n=e?hn:xn,l=new Z({side:a.side,depthWrite:!1,fog:!1,toneMapped:!1}),o=z.mul(y(C,0)),_=A.mul(y(o.xyz,1));l.vertexNode=y(_.xy,_.w,_.w);let r=g(a.uniforms.tNoise.value),i={dir:M(C),noiseTex:r,noiseSampler:r};for(let[f,s]of Object.entries(t.uniforms)){let d=a.uniforms[f];i[f]=w(d.value,d.value?.isColor?"color":s).onRenderUpdate(()=>d.value)}return l.fragmentNode=n(i),l}function ge(a){let e=new G;for(let t of["name","side","vertexColors","transparent","alphaTest","alphaHash","opacity","blending","depthTest","depthWrite","colorWrite","fog","metalness","roughness"])e[t]=a[t];return e.color=a.color,e}function yn(a,e){let t=ge(a),n=w(e.gwBasis.value,"mat3"),o=(e.gwMapP.value.y>.5?T:C).mul(n).mul(e.gwMapP.value.x),_=fe(q.mul(n)).pow(8),r=_.div(Ue(Q(_,u(1)),1e-5)),i=S=>g(S,o.zy).mul(r.x).add(g(S,o.xz).mul(r.y)).add(g(S,o.xy).mul(r.z)),f=i(e.gwT0.value),s=i(e.gwT1.value),d=w(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),p=He(d.mul(e.gwWetB.value.x).mul(b(e.gwWetA.value.z,1,D(.1,.8,de.y))),0,1),c=w(a.color),m=a.defines?.GW_PAINT!==void 0,v=m||a.defines?.GW_EMBER!==void 0?w(0):s.a;return t.colorNode=f.rgb.mul(m?b(u(1),c,s.a):b(c,u(1),v.mul(e.gwOpt.value.x).clamp())).mul(p.mul(e.gwWetA.value.x).mul(v.oneMinus()).oneMinus()),t.roughnessNode=s.b.mul(a.roughness).mul(b(1,e.gwWetA.value.y,p)).clamp(.045,1),t.metalnessNode=v.mul(a.metalness).clamp(),t.aoNode=b(1,f.a,e.gwFx.value.z),a.defines?.GW_EMBER!==void 0&&(t.emissiveNode=u(1,.28,.04).mul(s.a).mul(e.gwFx.value.w)),t}function Sn(a,e){let t=ge(a),n=T.xz,l=w(e.gwMaskRect.value),o=g(e.gwMask.value,n.sub(l.xy).mul(l.zw).clamp()),_=e.gwTiles.value,r=n.mul(_.x),i=H(n.x.mul(.966).add(n.y.mul(.259)),n.y.mul(.966).sub(n.x.mul(.259))).mul(_.z),f=H(n.x.mul(.6).add(n.y.mul(.8)),n.y.mul(.6).sub(n.x.mul(.8))).mul(_.w),s=g(e.gwMud0.value,r),d=g(e.gwPav0.value,i),p=g(e.gwTurf0.value,f),c=D(.3,.44,o.r.add(d.a.sub(.5).mul(.46))).mul(D(.02,.14,o.r)),m=D(.36,.6,o.g.add(p.a.sub(.7).mul(.45))),v=b(m,d.a.oneMinus().mul(o.g).mul(.85),c),S=(fn,sn,dn)=>b(b(fn,sn,c),dn,v),k=S(g(e.gwMud1.value,r),g(e.gwPav1.value,i),g(e.gwTurf1.value,f)),O=w(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),ne=D(.5,.78,o.b).mul(O);return t.colorNode=S(s.rgb,d.rgb,p.rgb).mul(ne.mul(.45).oneMinus()),t.roughnessNode=b(k.b,.07,ne).clamp(.045,1),t.normalNode=P(de.add(u(k.r.mul(2).sub(1),0,k.g.mul(2).sub(1)).mul(ne.oneMinus())).normalize()),t.aoNode=S(s.a,d.a,p.a),t}function en(a,e){if(a.userData.paintedActor){let n=ge(a);if(n.map=a.map,n.emissive=a.emissive,n.opacityNode=Ve("opacity","float",a),n.roughness=.87,a.map){let _=R().clamp(0,.99999).mul(H(4,8)).floor(),r=_.x.add(W(7).sub(_.y).mul(4)),i=r.equal(9),f=r.equal(12),s=i.or(f),d=Q(N.rgb,u(.2126,.7152,.0722));n.roughnessNode=s.select(b(f.select(.68,.6),f.select(.55,.48),D(.12,.7,d)),r.equal(10).select(.67,r.equal(11).or(r.equal(17)).or(r.equal(22)).select(.91,.82))),n.metalnessNode=i.select(.65,f.select(.5,a.metalness))}n.backdropNode=N.rgb.mul(.88),n.backdropAlphaNode=W(.42);let l=w(.55).onRenderUpdate(()=>a.userData.contour?.value??.55),o=D(.035,.28,fe(Q(X,Le))).oneMinus().mul(l).mul(.82);return n.outputNode=y(b(ce.rgb,N.rgb.mul(.16),o),ce.a),n}if(a.name==="gw_sky"||a.name==="gw_sky_env")return wn(a);if(a.name==="gw_ground"&&e.userData.gw?.uniforms)return Sn(a,e.userData.gw.uniforms);let t=a.userData.gw?.uniforms;if(t?.gwT0&&t.gwT1)return yn(a,t)}var bn=x(`fn fieldSoil(p:vec3f, slope:f32, mask:vec4f, field:vec3f, eye:vec3f,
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
}`),Tn=x("fn cropWind(r:vec2f,t:f32)->f32 {return sin(dot(r,vec2f(.16,.095))-t*1.42+1.5*sin(r.y*.085-t*.63));}"),kn=x(`fn poseCrop(matrix:mat4x4f,p:vec3f,tan:vec3f,blade:vec4f,eye:vec3f,clock:f32,range:vec3f,wave:f32)->vec3f {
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
}`),Mn=x(`fn shadeCrop(b:vec4f,tex:vec4f,soil:vec3f,ctr:vec3f,eye:vec3f,wheat:f32)->vec4f {
  let h=clamp(b.y,0.,1.); let swath=.5+.5*sin(ctr.x*.27+sin(ctr.z*.18));
  let tip=mix(vec3f(.126,.205,.047),vec3f(.25,.23,.072),swath*.7+b.w*.3);
  var c=mix(vec3f(.033,.053,.018),tip,smoothstep(.02,.92,h));
  if(wheat>.5){c=mix(vec3f(.054,.041,.016),vec3f(.31,.205,.063),smoothstep(.03,.88,h));
    c=mix(c,vec3f(.49,.325,.10)*(.78+.22*swath),step(.5,b.z));}
  c*= (.73+.37*b.w)*(.55+.78*tex.r);
  let melt=smoothstep(36.,100.,length(eye-ctr))*.79;
  return vec4f(mix(c,abs(soil)*(.72+.3*h),melt),tex.a);
}`),zn=x(`fn turfPose(m:mat4x4f,p:vec3f,t:f32)->vec3f {
  let root=m[3].xz; let g=.5+.5*sin(dot(root,vec2f(.76,.65))*.045-t*.6+sin(dot(root,vec2f(.65,.76))*.07+t*.13)*1.7);
  let ripple=sin(dot(root,vec2f(.76,.65))*.9-t*2.6); let k=p.y*p.y;
  return (m*vec4f(p,1)).xyz+vec3f(.83,-.075,.55)*length(m[1].xyz)*k*(.06+.24*g+.045*ripple);
}`),nn=x(`fn crownColor(tex:vec4f,data:vec4f,bark:vec3f,at:vec3f)->vec4f {
  let shift=.5+.5*sin(at.x*.075+at.z*.083);
  let leaf=mix(vec3f(.028,.065,.023),mix(vec3f(.135,.205,.049),vec3f(.21,.212,.064),shift),tex.g)*(.30+1.47*tex.r);
  let twigs=mix(leaf,vec3f(.077,.057,.037)*(.28+1.32*tex.r),step(.5,tex.b));
  return vec4f(mix(twigs,bark*(.43+.99*tex.r),data.w)*mix(.51,1.,data.x),tex.a);
}`),Cn=x(`fn treeView(m:mat4x4f,w:mat4x4f,eye:vec3f)->vec3f {
  let dir=normalize(eye.xz-(w*m[3]).xz+vec2f(.00001,0)); let r=normalize(m[2].zx);
  let local=vec2f(dir.x*r.x-dir.y*r.y,dir.x*r.y+dir.y*r.x);
  let frame=floor(atan2(local.x,local.y)*1.2732395+.5);
  return vec3f(local,frame-8.*floor(frame/8.));
}`),Dn=x(`fn rockColor(p:vec3f,n:vec3f,a:vec4f,b:vec4f,g:vec4f)->vec3f {
  let exposed=smoothstep(.27,.77,a.r*.55+b.g*.45);
  let streak=.5+.5*sin(p.y*4.3+b.r*4.+a.b*2.);
  var rock=mix(vec3f(.15,.148,.135),vec3f(.36,.337,.292),exposed)*(.84+.24*streak)*(.77+.44*g.g);
  let foot=(1.-smoothstep(0.,1.45,p.y))*.63+max(-n.z,0.)*.21;
  let moss=smoothstep(.40,.74,foot*.75+a.g*.38+b.a*.20);
  let lichen=smoothstep(.57,.76,b.b*.48+a.r*.34+g.r*.18+max(n.y,0.)*.10);
  rock=mix(rock,vec3f(.24,.255,.16)*(.72+.52*g.r),lichen*.54);
  return mix(rock,vec3f(.062,.084,.034)*(.74+.48*g.b),moss*.72);
}`),j=a=>w(a.value).onRenderUpdate(()=>a.value),Pn={uniforms:[{name:"instanceMatrix",type:"mat4"}],textures:[]},tn=()=>U(Pn,{}).arg_instanceMatrix,Rn=x(`fn steppeDepth(p:vec3f,root:f32,flat:f32,eye:vec3f,view:mat4x4f,proj:mat4x4f)->f32 {
  var at=p;
  if(flat>.5 && eye.y>p.y+.02){let y=root+.004+clamp(p.y-root,0.,1.)*.03;at=eye+(p-eye)*((eye.y-y)/(eye.y-p.y));}
  let clip=proj*view*vec4f(at,1);return clamp(clip.z/clip.w,0.,1.);
}`),ve=class extends _e{setupDiffuseColor(){N.assign(this.colorNode),N.a.lessThan(.4).discard()}};function rn(a){let e=a.userData.steppe,t=C,n=e.kind==="crop"?new ve:["turf","crown","treeline"].includes(e.kind)?new _e:new G;n.name="Ashwind "+e.kind,n.side=a.side,n.roughness=a.roughness??1,n.alphaTest=a.alphaTest;let l=(o,_)=>Rn({p:T,root:o,flat:_,eye:F,view:z,proj:A});if(e.kind==="earth"){let o=T.xz,_=h("fieldCover","vec4"),r=g(e.noise,o.mul(1.4)),i=j(e.road.ready),f=g(e.road.texture,o.mul(.23)).rgb.dot(u(.2126,.7152,.0722)).mul(1.8).clamp().sub(.45).mul(i);n.colorNode=bn({p:T,slope:q.y,mask:_,field:h("color","vec3"),eye:F,n2:g(e.noise,o.mul(.5)),n8:g(e.noise,o.mul(.125)),broad:g(e.noise,o.mul(.03125)),grain:r,face:g(e.noise,u(o.x.add(o.y.mul(.4)).mul(.113),T.y.mul(.28),0).xy),chalk:f});let s=g(e.relief,o.mul(.19)).rg.sub(.5).mul(.34);n.normalNode=P(q.add(u(s.x,0,s.y)).normalize())}else if(e.kind==="crop"||e.kind==="turf"){let o=tn(),_=M(o.element(3).xyz);if(e.kind==="crop"){let r=h("aBlade","vec4"),i=Ze("vec3","vInstanceColor"),f=j(e.time),s=Tn({r:o.element(3).xz,t:f}).toVar("earWind");n.positionNode=kn({matrix:o,p:t,tan:h("aTan","vec3"),blade:r,eye:F,clock:f,range:w(e.range),wave:s}),n.colorNode=Mn({b:r,tex:g(a.map,R()),soil:i,ctr:_,eye:F,wheat:W(+e.wheat)}),n.depthNode=l(_.y,i.r.greaterThanEqual(0).select(1,0));let d=r.y.clamp().mul(s).mul(.34).add(.23);n.normalNode=P(M(u(d.mul(.86),.93,d.mul(.51)).normalize()))}else n.positionNode=zn({m:o,p:t,t:j(e.time)}),n.colorNode=w(a.color).mul(t.y.mix(u(.47,.63,.6),u(1.35,1.22,.96))),n.normalNode=P(u(.22,.96,.17).normalize()),n.depthNode=l(_.y,W(1))}else if(e.kind==="crown"){let o=h("aData","vec4"),_=j(e.time);n.positionNode=qe(()=>{let r=Y.z.mul(.19).add(Y.x.mul(.12)).sub(_.mul(1.32)).sin();return Y.add(u(.078,0,.044).mul(r).mul(o.y))})(),n.colorNode=nn({tex:g(a.map,R()),data:o,bark:h("aColor","vec3"),at:T})}else if(e.kind==="treeline"){let o=tn(),_=Cn({m:o,w:Ee,eye:F});n.positionNode=o.mul(y(_.y.mul(t.x),t.y,_.x.negate().mul(t.x),1)).xyz;let r=M(u(_.z.add(R().x.clamp(.006,.994)).div(8),R().y.oneMinus().clamp(.004,.996).add(e.row).div(4),0)).xy;n.colorNode=nn({tex:g(a.map,r),data:y(1,0,0,0),bark:u(.09,.07,.05),at:T});let i=g(e.normals,r).rgb.mul(2).sub(1),f=M(o.element(2).zx.normalize());n.normalNode=P(u(i.x.mul(f.x).add(i.z.mul(f.y)),i.y,i.z.mul(f.x).sub(i.x.mul(f.y))).normalize())}else if(e.kind==="stone"){let o=q,_=o.x.abs().greaterThan(o.z.abs()).select(t.zy,t.xy),r=o.y.abs().greaterThan(.72).select(t.xz,_);n.colorNode=Dn({p:t,n:o,a:g(e.noise,r.mul(.13)),b:g(e.noise,r.mul(.61).add(.31)),g:g(e.noise,r.mul(3.2).add(.67))}),n.vertexColors=a.vertexColors;let i=g(e.relief,r.mul(1.37)).rg.sub(.5).mul(.34),f=o.y.abs().greaterThan(.72).select(u(1,0,0),u(0,1,0).cross(o).normalize());n.normalNode=P(o.add(f.mul(i.x)).add(o.cross(f).mul(i.y)).normalize())}else if(e.kind==="wagon"){let o=h("campSurface","vec4"),_=R(),r=o.x,i=u(r.mod(4),r.div(4).floor(),0).xy,f=g(a.map,i.add(_.fract().clamp(.003,.997)).mul(.25)).grad(_.dFdx().mul(.25),_.dFdy().mul(.25));n.colorNode=f.rgb,n.vertexColors=!0,n.roughnessNode=o.y.div(255).max(.14),n.metalnessNode=o.z.div(255),n.emissiveNode=f.rgb.mul(h("color","vec3")).mul(o.w.div(16))}return n}var B={paint:{uniforms:[{name:"siteExtent",type:"vec2"}],textures:[{name:"siteAtlas",type:"sampler2D"},{name:"siteCliff",type:"sampler2D"},{name:"siteLight",type:"sampler2D"}],inputs:[{name:"siteP",type:"vec3"},{name:"siteN",type:"vec3"},{name:"siteMask",type:"vec4"}],outputs:[],wgsl:`fn dr_gorgepaint_frag(arg_siteExtent: vec2f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, in_siteP: vec3f, in_siteN: vec3f, in_siteMask: vec4f) -> vec4f {
dr_gorgepaint_frag_global = dr_gorgepaint_frag_DrInputs(arg_siteExtent);
let drResult = dr_gorgepaint_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, in_siteP, in_siteN, in_siteMask);
return drResult.dr_gorgepaint_frag_drColor;
}
struct dr_gorgepaint_frag_DrInputs {
    siteExtent: vec2<f32>,
}

struct dr_gorgepaint_frag_FragmentOutput {
    dr_gorgepaint_frag_drColor: vec4<f32>,
}

const dr_gorgepaint_frag_cellScale: vec2<f32> = vec2<f32>(0.3125f, 0.46875f);

var<private> dr_gorgepaint_frag_siteP_1: vec3<f32>;
var<private> dr_gorgepaint_frag_siteN_1: vec3<f32>;
var<private> dr_gorgepaint_frag_siteMask_1: vec4<f32>;
var<private> dr_gorgepaint_frag_drColor: vec4<f32>;
var<private> dr_gorgepaint_frag_global: dr_gorgepaint_frag_DrInputs;







fn dr_gorgepaint_frag_siteCell(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, layer: f32, p: vec2<f32>) -> vec2<f32> {
    var layer_1: f32;
    var p_1: vec2<f32>;

    layer_1 = layer;
    p_1 = p;
    let _e17 = layer_1;
    let _e24 = layer_1;
    let _e33 = p_1;
    return (((vec2<f32>((_e17 - (floor((_e17 / 3f)) * 3f)), (1f - floor((_e24 / 3f)))) + vec2(0.03125f)) + (fract(_e33) * 0.9375f)) / vec2<f32>(3f, 2f));
}

fn dr_gorgepaint_frag_pigment(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, layer_2: f32, p_2: vec2<f32>) -> vec4<f32> {
    var layer_3: f32;
    var p_3: vec2<f32>;

    layer_3 = layer_2;
    p_3 = p_2;
    let _e17 = layer_3;
    let _e18 = p_3;
    let _e19 = dr_gorgepaint_frag_siteCell(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e17, _e18);
    let _e20 = p_3;
    let _e21 = dpdx(_e20);
    let _e23 = p_3;
    let _e24 = dpdy(_e23);
    let _e26 = textureSampleGrad(drTex0, drSampler0, _e19, (_e21 * dr_gorgepaint_frag_cellScale), (_e24 * dr_gorgepaint_frag_cellScale));
    return _e26;
}

fn dr_gorgepaint_frag_factors(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, n: vec3<f32>) -> vec4<f32> {
    var n_1: vec3<f32>;
    var damp: f32;
    var cliff: f32;
    var moss: f32;

    n_1 = n;
    let _e17 = dr_gorgepaint_frag_siteMask_1;
    let _e19 = dr_gorgepaint_frag_siteMask_1;
    let _e25 = dr_gorgepaint_frag_siteMask_1;
    let _e29 = dr_gorgepaint_frag_siteMask_1;
    damp = smoothstep(0.04f, 0.94f, (_e17.w + ((((_e19.z - 0.5f) * 0.65f) * _e25.w) * (1f - _e29.w))));
    let _e39 = n_1;
    cliff = (1f - smoothstep(0.48f, 0.87f, _e39.y));
    let _e44 = damp;
    let _e46 = dr_gorgepaint_frag_siteMask_1;
    let _e52 = n_1;
    let _e58 = dr_gorgepaint_frag_siteMask_1;
    moss = (((_e44 * (1f - _e46.y)) * smoothstep(0.1f, 0.76f, _e52.y)) * (0.25f + (0.56f * _e58.z)));
    let _e64 = cliff;
    let _e65 = damp;
    let _e66 = moss;
    let _e67 = dr_gorgepaint_frag_siteMask_1;
    let _e69 = dr_gorgepaint_frag_siteMask_1;
    let _e75 = dr_gorgepaint_frag_siteMask_1;
    let _e79 = dr_gorgepaint_frag_siteMask_1;
    return vec4<f32>(_e64, _e65, _e66, clamp((_e67.x + ((((_e69.z - 0.5f) * 0.95f) * _e75.x) * (1f - _e79.x))), 0f, 1f));
}

fn dr_gorgepaint_frag_fieldUv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) -> vec2<f32> {
    let _e13 = dr_gorgepaint_frag_siteP_1;
    let _e19 = dr_gorgepaint_frag_siteMask_1;
    return (_e13.xz + (vec2<f32>(0.75f, -0.49f) * (_e19.z - 0.5f)));
}

fn dr_gorgepaint_frag_cliffAxes(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, n_2: vec3<f32>) -> vec2<f32> {
    var n_3: vec3<f32>;
    var w: vec2<f32>;

    n_3 = n_2;
    let _e15 = n_3;
    w = pow(abs(_e15.xz), vec2(4f));
    let _e22 = w;
    let _e23 = w;
    let _e25 = w;
    return (_e22 / vec2(max((_e23.x + _e25.y), 0.0001f)));
}

fn dr_gorgepaint_frag_cragPaint(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) -> vec4<f32> {
    var n_4: vec3<f32>;
    var at: vec2<f32>;
    var w_1: vec2<f32>;
    var f: vec4<f32>;
    var sod: vec4<f32>;
    var gravel: vec4<f32>;
    var land: vec4<f32>;
    var rock: vec4<f32>;
    var strata: vec3<f32>;
    var mud: f32;
    var original: vec2<f32>;
    var core: f32;
    var ambient: f32;
    var outside: vec2<f32>;

    let _e13 = dr_gorgepaint_frag_siteN_1;
    n_4 = normalize(_e13);
    let _e16 = dr_gorgepaint_frag_fieldUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    at = _e16;
    let _e18 = n_4;
    let _e19 = dr_gorgepaint_frag_cliffAxes(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e18);
    w_1 = _e19;
    let _e21 = n_4;
    let _e22 = dr_gorgepaint_frag_factors(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e21);
    f = _e22;
    let _e25 = at;
    let _e29 = dr_gorgepaint_frag_pigment(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, 0f, (_e25 / vec2(1.5f)));
    sod = _e29;
    let _e32 = at;
    let _e40 = dr_gorgepaint_frag_pigment(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, 1f, ((_e32 / vec2(2.2f)) + vec2<f32>(0.24f, 0.08f)));
    gravel = _e40;
    let _e42 = sod;
    let _e44 = sod;
    let _e54 = dr_gorgepaint_frag_siteMask_1;
    let _e58 = (_e44.xyz * mix(vec3<f32>(0.73f, 0.84f, 0.7f), vec3<f32>(1.06f, 1.13f, 0.93f), vec3(_e54.z)));
    sod.x = _e58.x;
    sod.y = _e58.y;
    sod.z = _e58.z;
    let _e65 = sod;
    let _e66 = gravel;
    let _e67 = f;
    land = mix(_e65, _e66, vec4(_e67.w));
    let _e73 = dr_gorgepaint_frag_siteP_1;
    let _e78 = dr_gorgepaint_frag_pigment(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, 4f, (_e73.zy / vec2(2.7f)));
    let _e79 = w_1;
    let _e83 = dr_gorgepaint_frag_siteP_1;
    let _e88 = dr_gorgepaint_frag_pigment(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, 4f, (_e83.xy / vec2(2.7f)));
    let _e89 = w_1;
    rock = ((_e78 * _e79.x) + (_e88 * _e89.y));
    let _e94 = dr_gorgepaint_frag_siteP_1;
    let _e98 = textureSample(drTex1, drSampler1, (_e94.zy * 0.029f));
    let _e100 = w_1;
    let _e103 = dr_gorgepaint_frag_siteP_1;
    let _e107 = textureSample(drTex1, drSampler1, (_e103.xy * 0.029f));
    let _e109 = w_1;
    strata = ((_e98.xyz * _e100.x) + (_e107.xyz * _e109.y));
    let _e114 = rock;
    let _e116 = rock;
    let _e126 = strata;
    let _e135 = (_e116.xyz * mix(vec3<f32>(0.57f, 0.64f, 0.68f), vec3<f32>(1.38f, 1.3f, 1.15f), clamp((_e126 * 2.15f), vec3(0f), vec3(1f))));
    rock.x = _e135.x;
    rock.y = _e135.y;
    rock.z = _e135.z;
    let _e142 = land;
    let _e143 = rock;
    let _e144 = f;
    land = mix(_e142, _e143, vec4(_e144.x));
    let _e148 = f;
    let _e151 = f;
    let _e157 = f;
    mud = ((_e148.y * (1f - _e151.x)) * (0.46f + (0.41f * _e157.w)));
    let _e163 = land;
    let _e165 = at;
    let _e169 = dr_gorgepaint_frag_pigment(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, 2f, (_e165 / vec2(1.3f)));
    let _e170 = mud;
    land = mix(_e163, _e169, vec4(_e170));
    let _e173 = land;
    let _e175 = at;
    let _e184 = dr_gorgepaint_frag_pigment(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, 3f, ((_e175 / vec2(0.95f)) + vec2<f32>(0.17f, -0.24f)));
    let _e185 = f;
    land = mix(_e173, _e184, vec4(_e185.z));
    let _e189 = land;
    let _e191 = dr_gorgepaint_frag_siteP_1;
    let _e196 = dr_gorgepaint_frag_pigment(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, 5f, (_e191.xz / vec2(1.95f)));
    let _e197 = dr_gorgepaint_frag_siteMask_1;
    let _e200 = f;
    land = mix(_e189, _e196, vec4((_e197.y * (1f - _e200.x))));
    let _e206 = land;
    let _e208 = land;
    let _e216 = f;
    let _e220 = (_e208.xyz * mix(vec3(1f), vec3<f32>(0.64f, 0.72f, 0.73f), vec3(_e216.y)));
    land.x = _e220.x;
    land.y = _e220.y;
    land.z = _e220.z;
    let _e228 = land;
    let _e231 = land;
    let _e236 = f;
    land.w = mix(_e228.w, max(0.29f, (_e231.w * 0.69f)), _e236.y);
    let _e240 = dr_gorgepaint_frag_siteP_1;
    let _e247 = dr_gorgepaint_frag_siteP_1;
    original = vec2<f32>((((18f - _e240.z) / 0.3f) - 512f), (((_e247.x - 50f) / 0.3f) - 70f));
    let _e260 = original;
    let _e263 = original;
    core = (1f - smoothstep(920f, 1008f, max(abs(_e260.x), abs(_e263.y))));
    let _e270 = original;
    let _e277 = textureSample(drTex2, drSampler2, ((_e270 / vec2(2048f)) + vec2(0.5f)));
    ambient = _e277.x;
    let _e280 = dr_gorgepaint_frag_siteP_1;
    let _e283 = dr_gorgepaint_frag_siteP_1;
    let _e285 = dr_gorgepaint_frag_global.siteExtent;
    outside = max(-(_e280.xz), (_e283.xz - _e285));
    let _e289 = land;
    let _e291 = land;
    let _e296 = ambient;
    let _e299 = core;
    let _e302 = outside;
    let _e304 = outside;
    let _e310 = (_e291.xyz * mix(1f, (0.57f + (0.43f * _e296)), (_e299 * smoothstep(0f, 20f, max(_e302.x, _e304.y)))));
    land.x = _e310.x;
    land.y = _e310.y;
    land.z = _e310.z;
    let _e317 = land;
    return _e317;
}

fn dr_gorgepaint_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) {
    let _e13 = dr_gorgepaint_frag_cragPaint(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    dr_gorgepaint_frag_drColor = _e13;
    return;
}

fn dr_gorgepaint_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, siteP: vec3<f32>, siteN: vec3<f32>, siteMask: vec4<f32>) -> dr_gorgepaint_frag_FragmentOutput {
    dr_gorgepaint_frag_siteP_1 = siteP;
    dr_gorgepaint_frag_siteN_1 = siteN;
    dr_gorgepaint_frag_siteMask_1 = siteMask;
    dr_gorgepaint_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    let _e31 = dr_gorgepaint_frag_drColor;
    return dr_gorgepaint_frag_FragmentOutput(_e31);
}
`},detail:{uniforms:[],textures:[{name:"siteRelief",type:"sampler2D"}],inputs:[{name:"siteP",type:"vec3"},{name:"siteN",type:"vec3"},{name:"siteMask",type:"vec4"}],outputs:[],wgsl:`fn dr_gorgedetail_frag(drTex0: texture_2d<f32>, drSampler0: sampler, in_siteP: vec3f, in_siteN: vec3f, in_siteMask: vec4f) -> vec4f {
let drResult = dr_gorgedetail_frag_main(drTex0, drSampler0, in_siteP, in_siteN, in_siteMask);
return drResult.dr_gorgedetail_frag_drColor;
}
struct dr_gorgedetail_frag_FragmentOutput {
    dr_gorgedetail_frag_drColor: vec4<f32>,
}

const dr_gorgedetail_frag_cellScale: vec2<f32> = vec2<f32>(0.3125f, 0.46875f);

var<private> dr_gorgedetail_frag_siteP_1: vec3<f32>;
var<private> dr_gorgedetail_frag_siteN_1: vec3<f32>;
var<private> dr_gorgedetail_frag_siteMask_1: vec4<f32>;
var<private> dr_gorgedetail_frag_drColor: vec4<f32>;



fn dr_gorgedetail_frag_siteCell(drTex0: texture_2d<f32>, drSampler0: sampler, layer: f32, p: vec2<f32>) -> vec2<f32> {
    var layer_1: f32;
    var p_1: vec2<f32>;

    layer_1 = layer;
    p_1 = p;
    let _e11 = layer_1;
    let _e18 = layer_1;
    let _e27 = p_1;
    return (((vec2<f32>((_e11 - (floor((_e11 / 3f)) * 3f)), (1f - floor((_e18 / 3f)))) + vec2(0.03125f)) + (fract(_e27) * 0.9375f)) / vec2<f32>(3f, 2f));
}

fn dr_gorgedetail_frag_relief(drTex0: texture_2d<f32>, drSampler0: sampler, layer_2: f32, p_2: vec2<f32>) -> vec3<f32> {
    var layer_3: f32;
    var p_3: vec2<f32>;

    layer_3 = layer_2;
    p_3 = p_2;
    let _e11 = layer_3;
    let _e12 = p_3;
    let _e13 = dr_gorgedetail_frag_siteCell(drTex0, drSampler0, _e11, _e12);
    let _e14 = p_3;
    let _e15 = dpdx(_e14);
    let _e17 = p_3;
    let _e18 = dpdy(_e17);
    let _e20 = textureSampleGrad(drTex0, drSampler0, _e13, (_e15 * dr_gorgedetail_frag_cellScale), (_e18 * dr_gorgedetail_frag_cellScale));
    return _e20.xyz;
}

fn dr_gorgedetail_frag_factors(drTex0: texture_2d<f32>, drSampler0: sampler, n: vec3<f32>) -> vec4<f32> {
    var n_1: vec3<f32>;
    var damp: f32;
    var cliff: f32;
    var moss: f32;

    n_1 = n;
    let _e11 = dr_gorgedetail_frag_siteMask_1;
    let _e13 = dr_gorgedetail_frag_siteMask_1;
    let _e19 = dr_gorgedetail_frag_siteMask_1;
    let _e23 = dr_gorgedetail_frag_siteMask_1;
    damp = smoothstep(0.04f, 0.94f, (_e11.w + ((((_e13.z - 0.5f) * 0.65f) * _e19.w) * (1f - _e23.w))));
    let _e33 = n_1;
    cliff = (1f - smoothstep(0.48f, 0.87f, _e33.y));
    let _e38 = damp;
    let _e40 = dr_gorgedetail_frag_siteMask_1;
    let _e46 = n_1;
    let _e52 = dr_gorgedetail_frag_siteMask_1;
    moss = (((_e38 * (1f - _e40.y)) * smoothstep(0.1f, 0.76f, _e46.y)) * (0.25f + (0.56f * _e52.z)));
    let _e58 = cliff;
    let _e59 = damp;
    let _e60 = moss;
    let _e61 = dr_gorgedetail_frag_siteMask_1;
    let _e63 = dr_gorgedetail_frag_siteMask_1;
    let _e69 = dr_gorgedetail_frag_siteMask_1;
    let _e73 = dr_gorgedetail_frag_siteMask_1;
    return vec4<f32>(_e58, _e59, _e60, clamp((_e61.x + ((((_e63.z - 0.5f) * 0.95f) * _e69.x) * (1f - _e73.x))), 0f, 1f));
}

fn dr_gorgedetail_frag_fieldUv(drTex0: texture_2d<f32>, drSampler0: sampler) -> vec2<f32> {
    let _e7 = dr_gorgedetail_frag_siteP_1;
    let _e13 = dr_gorgedetail_frag_siteMask_1;
    return (_e7.xz + (vec2<f32>(0.75f, -0.49f) * (_e13.z - 0.5f)));
}

fn dr_gorgedetail_frag_cliffAxes(drTex0: texture_2d<f32>, drSampler0: sampler, n_2: vec3<f32>) -> vec2<f32> {
    var n_3: vec3<f32>;
    var w: vec2<f32>;

    n_3 = n_2;
    let _e9 = n_3;
    w = pow(abs(_e9.xz), vec2(4f));
    let _e16 = w;
    let _e17 = w;
    let _e19 = w;
    return (_e16 / vec2(max((_e17.x + _e19.y), 0.0001f)));
}

fn dr_gorgedetail_frag_topRelief(drTex0: texture_2d<f32>, drSampler0: sampler, layer_4: f32, uv: vec2<f32>, strength: f32) -> vec4<f32> {
    var layer_5: f32;
    var uv_1: vec2<f32>;
    var strength_1: f32;
    var t: vec3<f32>;

    layer_5 = layer_4;
    uv_1 = uv;
    strength_1 = strength;
    let _e13 = layer_5;
    let _e14 = uv_1;
    let _e15 = dr_gorgedetail_frag_relief(drTex0, drSampler0, _e13, _e14);
    t = _e15;
    let _e17 = t;
    let _e20 = t;
    let _e30 = strength_1;
    let _e31 = (((vec3<f32>(_e17.x, 0f, _e20.y) - vec3<f32>(0.5f, 0f, 0.5f)) * 2f) * _e30);
    let _e32 = t;
    return vec4<f32>(_e31.x, _e31.y, _e31.z, _e32.z);
}

fn dr_gorgedetail_frag_cragDetail(drTex0: texture_2d<f32>, drSampler0: sampler) -> vec4<f32> {
    var n_4: vec3<f32>;
    var at: vec2<f32>;
    var w_1: vec2<f32>;
    var f: vec4<f32>;
    var detail: vec4<f32>;
    var rx: vec3<f32>;
    var rz: vec3<f32>;
    var tilt: vec3<f32>;

    let _e7 = dr_gorgedetail_frag_siteN_1;
    n_4 = normalize(_e7);
    let _e10 = dr_gorgedetail_frag_fieldUv(drTex0, drSampler0);
    at = _e10;
    let _e12 = n_4;
    let _e13 = dr_gorgedetail_frag_cliffAxes(drTex0, drSampler0, _e12);
    w_1 = _e13;
    let _e15 = n_4;
    let _e16 = dr_gorgedetail_frag_factors(drTex0, drSampler0, _e15);
    f = _e16;
    let _e19 = at;
    let _e24 = dr_gorgedetail_frag_topRelief(drTex0, drSampler0, 0f, (_e19 / vec2(1.5f)), 0.65f);
    let _e26 = at;
    let _e35 = dr_gorgedetail_frag_topRelief(drTex0, drSampler0, 1f, ((_e26 / vec2(2.2f)) + vec2<f32>(0.24f, 0.08f)), 0.82f);
    let _e36 = f;
    detail = mix(_e24, _e35, vec4(_e36.w));
    let _e42 = dr_gorgedetail_frag_siteP_1;
    let _e47 = dr_gorgedetail_frag_relief(drTex0, drSampler0, 4f, (_e42.zy / vec2(2.7f)));
    rx = _e47;
    let _e50 = dr_gorgedetail_frag_siteP_1;
    let _e55 = dr_gorgedetail_frag_relief(drTex0, drSampler0, 4f, (_e50.xy / vec2(2.7f)));
    rz = _e55;
    let _e58 = rx;
    let _e62 = rx;
    let _e67 = w_1;
    let _e70 = rz;
    let _e74 = rz;
    let _e80 = w_1;
    tilt = ((vec3<f32>(0f, (_e58.y - 0.5f), (_e62.x - 0.5f)) * _e67.x) + (vec3<f32>((_e70.x - 0.5f), (_e74.y - 0.5f), 0f) * _e80.y));
    let _e85 = detail;
    let _e87 = tilt;
    let _e88 = (2f * _e87);
    let _e89 = rx;
    let _e91 = w_1;
    let _e94 = rz;
    let _e96 = w_1;
    let _e104 = f;
    detail = mix(_e85, vec4<f32>(_e88.x, _e88.y, _e88.z, ((_e89.z * _e91.x) + (_e94.z * _e96.y))), vec4(_e104.x));
    let _e108 = detail;
    let _e110 = at;
    let _e115 = dr_gorgedetail_frag_topRelief(drTex0, drSampler0, 2f, (_e110 / vec2(1.3f)), 0.85f);
    let _e116 = f;
    let _e119 = f;
    let _e125 = f;
    detail = mix(_e108, _e115, vec4(((_e116.y * (1f - _e119.x)) * (0.46f + (0.41f * _e125.w)))));
    let _e132 = detail;
    let _e134 = at;
    let _e144 = dr_gorgedetail_frag_topRelief(drTex0, drSampler0, 3f, ((_e134 / vec2(0.95f)) + vec2<f32>(0.17f, -0.24f)), 0.65f);
    let _e145 = f;
    detail = mix(_e132, _e144, vec4(_e145.z));
    let _e149 = detail;
    let _e151 = dr_gorgedetail_frag_siteP_1;
    let _e157 = dr_gorgedetail_frag_topRelief(drTex0, drSampler0, 5f, (_e151.xz / vec2(1.95f)), 0.9f);
    let _e158 = dr_gorgedetail_frag_siteMask_1;
    let _e161 = f;
    detail = mix(_e149, _e157, vec4((_e158.y * (1f - _e161.x))));
    let _e170 = detail;
    detail.w = mix(0.45f, 1f, _e170.w);
    let _e173 = detail;
    return _e173;
}

fn dr_gorgedetail_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    let _e7 = dr_gorgedetail_frag_cragDetail(drTex0, drSampler0);
    dr_gorgedetail_frag_drColor = _e7;
    return;
}

fn dr_gorgedetail_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, siteP: vec3<f32>, siteN: vec3<f32>, siteMask: vec4<f32>) -> dr_gorgedetail_frag_FragmentOutput {
    dr_gorgedetail_frag_siteP_1 = siteP;
    dr_gorgedetail_frag_siteN_1 = siteN;
    dr_gorgedetail_frag_siteMask_1 = siteMask;
    dr_gorgedetail_frag_main_1(drTex0, drSampler0);
    let _e21 = dr_gorgedetail_frag_drColor;
    return dr_gorgedetail_frag_FragmentOutput(_e21);
}
`}};var Gn=x(B.paint.wgsl),Fn=x(B.detail.wgsl);function an(a){let e=a.userData.cragsTerrain,t={in_siteP:T,in_siteN:Be,in_siteMask:h("cragWear","vec4")},n=new G({side:a.side}),l=Gn({...U(B.paint,{uniforms:e}),...t}).toVar("gorgeSurface"),o=Fn({...U(B.detail,{uniforms:e}),...t}).toVar("gorgeRelief");return n.name=a.name,n.colorNode=l.rgb,n.roughnessNode=l.a,n.normalNode=X.add(z.mul(y(o.xyz,0)).xyz).normalize(),n.aoNode=o.a.mul(h("cragShade","float").mul(.48).oneMinus()),n}var $=new WeakMap;function An(a){if(a.length<2)return;a.sort((t,n)=>t.start-n.start);let e=1;for(let t=1;t<a.length;t++){let n=a[e-1],l=a[t];l.start<=n.start+n.count?n.count=Math.max(n.count,l.start+l.count-n.start):a[e++]=l}a.length=e}function ln(a){if(!a.isInstancedBufferGeometry)return a;let e=$.get(a);if(e===void 0){let _=Object.entries(a.attributes),r=_.filter(([,m])=>m.isInstancedBufferAttribute&&m.array instanceof Float32Array&&m.meshPerAttribute===1);if(_.length<=8||r.length<2||!r.every(([,m])=>m.count===r[0][1].count))return $.set(a,null),a;let i=r.reduce((m,[,v])=>m+v.itemSize,0),f=new Fe(new Float32Array(r[0][1].count*i),i);f.setUsage(Se);let s=new Ge;s.index=a.index,s.attributes={...a.attributes},s.groups=a.groups,s.drawRange=a.drawRange,s.morphAttributes=a.morphAttributes;let d=0;e={fields:r.map(([m,v])=>{let S={attribute:v,offset:d,version:-1};return s.setAttribute(m,new Me(f,v.itemSize,d,v.normalized)),d+=v.itemSize,S}),geometry:s,buffer:f},$.set(a,e);let c=()=>{$.delete(a),s.dispose(),a.removeEventListener("dispose",c)};a.addEventListener("dispose",c)}if(!e)return a;let{buffer:t,fields:n,geometry:l}=e,o=!1;for(let _ of n){let r=_.attribute;if(_.version===r.version)continue;let f=_.version<0||r.version!==_.version+1||!r.updateRanges.length?[{start:0,count:r.array.length}]:r.updateRanges;for(let s of f){let d=Math.floor(s.start/r.itemSize),p=Math.ceil((s.start+s.count)/r.itemSize);for(let c=d;c<p;c++)for(let m=0;m<r.itemSize;m++)t.array[c*t.stride+_.offset+m]=r.array[c*r.itemSize+m];t.addUpdateRange(d*t.stride,(p-d)*t.stride)}r.clearUpdateRanges(),_.version=r.version,o=!0}return o&&(An(t.updateRanges),t.needsUpdate=!0),l.instanceCount=a.instanceCount,l.boundingSphere=a.boundingSphere,l.boundingBox=a.boundingBox,l}function _n(a,e){return a&&e&&a.array.constructor===e.array.constructor&&a.array.length===e.array.length&&a.itemSize===e.itemSize&&a.normalized===e.normalized}function Wn(a,e){let t=Object.keys(e.attributes);return t.length===Object.keys(a.attributes).length&&t.every(n=>_n(a.attributes[n],e.attributes[n]))&&(!a.index&&!e.index||_n(a.index,e.index))}var J=class{slots=new Map;acquire(e){if(!e.isInstancedMesh||e.instanceColor||e.morphTexture||e.material.type!=="MeshStandardMaterial"||!e.material.visible)return;let t=e.userData.spellInstanceDraw??e.name;if(!/^(?:ShardCrystals[012]|RendShards[01]|EarthPlates|EarthBoulders|PortalStones:[01]|MeteorDebris)$/.test(t))return;let n=this.slots.get(t);if(!n){let s=new Ce(e.geometry.clone(),new De,e.instanceMatrix.count);s.name=t,s.frustumCulled=!1,s.matrixAutoUpdate=!1,n={mesh:s,sourceGeometry:null,sourceMaterial:null,materialVersion:-1,versions:new Map},this.slots.set(t,n)}let{mesh:l,versions:o}=n;if(l.parent||e.count>l.instanceMatrix.count)return;let _=e.geometry;n.sourceGeometry!==_&&(Wn(l.geometry,_)||(l.geometry.dispose(),l.geometry=_.clone()),l.geometry.boundingSphere=_.boundingSphere?.clone()??null,o.clear(),n.sourceGeometry=_);let r=(s,d)=>{o.get(s)!==s.version&&(d.array.set(s.array),d.needsUpdate=!0,o.set(s,s.version))};for(let[s,d]of Object.entries(_.attributes))r(d,l.geometry.attributes[s]);_.index&&r(_.index,l.geometry.index),l.geometry.setDrawRange(_.drawRange.start,_.drawRange.count),l.instanceMatrix.array.set(e.instanceMatrix.array.subarray(0,e.count*16)),l.instanceMatrix.needsUpdate=!0,l.count=e.count,l.layers.mask=e.layers.mask,l.castShadow=e.castShadow,l.receiveShadow=e.receiveShadow,l.renderOrder=e.renderOrder,l.matrixWorld.copy(e.matrixWorld);let i=l.material,f=e.material;return(f!==n.sourceMaterial||f.version!==n.materialVersion)&&(i.copy(f),i.onBeforeCompile=f.onBeforeCompile,i.customProgramCacheKey=f.customProgramCacheKey,i.needsUpdate=!0,n.sourceMaterial=f,n.materialVersion=f.version),i.depthWrite=!1,i.opacity=f.opacity,i.color.copy(f.color),i.emissive.copy(f.emissive),i.emissiveIntensity=f.emissiveIntensity,i.metalness=f.metalness,i.roughness=f.roughness,i.envMapIntensity=f.envMapIntensity,l}dispose(){for(let{mesh:e}of this.slots.values())e.dispose(),e.geometry.dispose(),e.material.dispose();this.slots.clear()}};var qn=`
@vertex fn vertexMain(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let corner=vec2f(f32(i & 1u),f32(i >> 1u));
  return vec4f(corner*4.-1.,0.,1.);
}
@group(0) @binding(0) var base:texture_2d<f32>;
@fragment fn fragmentMain(@builtin(position) p:vec4f) -> @location(0) vec4f {
  return textureLoad(base,vec2i(p.xy),0);
}`,ee=class a{constructor(e,t){this.device=e;this.pipeline=t}device;pipeline;bindings=new WeakMap;views=new WeakMap;static async prepare(e){let t=e.createShaderModule({label:"Spell grade",code:qn}),n=await e.createRenderPipelineAsync({label:"Spell grade",layout:"auto",vertex:{module:t,entryPoint:"vertexMain"},fragment:{module:t,entryPoint:"fragmentMain",targets:[{format:"rgba16float",blend:{color:{srcFactor:"one-minus-constant",dstFactor:"constant",operation:"add"},alpha:{srcFactor:"one",dstFactor:"zero",operation:"add"}}}]}});return new a(e,n)}draw(e,t,n){let l=this.bindings.get(e);l||(l=this.device.createBindGroup({layout:this.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:e.createView()}]}),this.bindings.set(e,l));let o=this.views.get(t);o||(o=t.createView(),this.views.set(t,o));let _=this.device.createCommandEncoder({label:"Spell grade"}),r=_.beginRenderPass({colorAttachments:[{view:o,loadOp:"load",storeOp:"store"}]});r.setPipeline(this.pipeline),r.setBlendConstant({r:n.r,g:n.g,b:n.b,a:1}),r.setBindGroup(0,l),r.draw(3),r.end(),this.device.queue.submit([_.finish()])}};function on(a){let e=new le,t=me(a,se(K.x,Ie.y.sub(1).sub(K.y))),n=t.r,l=x(`fn packSpellDepth(d:f32)->vec4f {
    if(d<=0.){return vec4f(0.);} if(d>=1.){return vec4f(1.);}
    let scaled=d*16777216.; let bits=floor(scaled);
    return vec4f(floor(bits/65536.)/255., fract(floor(bits/256.)/256.)*256./255.,
                 fract(bits/256.)*256./255., fract(scaled));
  }`)({d:n}),o=me(a,se(K.xy)),_=w(.1),r=w(1e3),i=_.mul(r).div(o.r.oneMinus().mul(r.sub(_)).add(_));return e.fragmentNode=Oe(l,o.r.greaterThanEqual(1).select(1e3,i.min(65504))),e.depthNode=o.r,e.depthFunc=xe,e.depthTest=e.depthWrite=!0,e.toneMapped=!1,{mesh:new oe(e),material:e,input:t,raw:o,near:_,far:r}}var ue=class{constructor(e,t){this.renderer=e;this.device=t;this.hidden.visible=!1,this.cueScene.matrixWorldAutoUpdate=!1;let n=this.packedDepth.textures[1];n.format=ye,n.type=L,n.minFilter=n.magFilter=we,e.toneMapping=he,e.info.autoReset=!1;let l=g(this.before.texture),o=g(this.after.texture),_=this.composite.material;_.fragmentNode=y(l.rgb.add(o.rgb.sub(l.rgb).mul(this.tint)),l.a),_.depthWrite=_.depthTest=_.toneMapped=!1}renderer;device;particles=new WeakMap;pendingMaterials=new Set;hidden=new ze;cueScene=new ke;hasVisibleSpells;spellInstanceDraws=new J;pipeline;output;worldTarget=new V(1,1,{type:L,depthTexture:new ae(1,1),samples:0});sceneTarget;get world(){return this.sceneTarget??this.worldTarget}before=new V(1,1,{type:L,depthBuffer:!1});after=this.before.clone();tint=w(new re);composite=new oe(new le);grade;packedDepth=new V(1,1,{count:2,depthTexture:new ae(1,1),magFilter:te,minFilter:te});softDepthTexture(e){return e==="shots2"?this.packedDepth.textures[1]:this.packedDepth.depthTexture}pack=on(this.worldTarget.depthTexture);multisamplePack;spellSamples=0;graphics={};depthReady=!1;size=new be;glow;owned=new Set;sceneMaterials=new WeakMap;releaseMaterials=new Set;spellMaterials=new WeakMap;releaseSpellMaterials=new Set;pmrem;warmQueue=Promise.resolve();get maxTextureSize(){return this.device.limits.maxTextureDimension2D}loadSourcePrograms=Xe;waitForSubmittedWork(){return this.device.queue.onSubmittedWorkDone()}bindParticles(e){let t=$e(e);this.particles.set(e,t),this.owned.add(t)}packFor(e,t){let n=e.samples>1?this.multisamplePack??=on(e.depthTexture):this.pack;return n.input.value=n.raw.value=e.depthTexture,t&&(n.near.value=t.near,n.far.value=t.far),n.mesh}async prepareSpellPasses(e=this.worldTarget){let t=this.renderer,n=t.getRenderTarget();try{this.grade??=await ee.prepare(this.device),this.initTarget(this.before),this.initTarget(this.after),t.setRenderTarget(e),await t.compileAsync(this.composite,this.composite.camera),t.setRenderTarget(this.packedDepth);let l=this.packFor(e);await t.compileAsync(l,l.camera)}finally{t.setRenderTarget(n)}}bind(e){this.unbind();let t=g(this.world.texture);this.glow=Qe(t,e,.4,1),this.pipeline=new ie(this.renderer,t.add(this.glow)),this.output=je(this.pipeline,t,this.graphics)}setBloom(e){this.glow&&(this.glow.strength.value=e)}material(e,t,n=!1){let l=this.particles.get(e);if(l)return l;let o=n?this.spellMaterials:this.sceneMaterials,_=n?this.releaseSpellMaterials:this.releaseMaterials;if(!o.has(e)){let i=e.userData.cragsTerrain?an(e):e.userData.steppe?rn(e):en(e,t)??Ye(e,t);if(o.set(e,i),i){e.userData.masonryWear&&(i.vertexColors=!0);let f=()=>{i.dispose(),o.delete(e),_.delete(f),e.removeEventListener("dispose",f)};e.addEventListener("dispose",f),_.add(f)}}let r=o.get(e);return r?(Ke(r,e),n&&(r.depthWrite=!1,(e.name==="RendStar"||e.name==="RendHalo")&&(r.depthTest=!0)),r):e.isShaderMaterial?(this.pendingMaterials.add(e.name||e.type),this.hidden):e}submit(e,t,n=!1,l=!1,o=!1){let _=[],r=[],i=[],f=()=>{for(let d of i)d.removeFromParent();for(let[d,p]of _)d.material=p;for(let[d,p]of r)d.geometry=p},s=!1;try{e.traverseVisible(p=>{Je(this.renderer,p);let c=p,m=c.material;if(!m)return;if(o&&c.userData.afterSourceSpells){c.geometry.instanceCount!==0&&this.cueScene.children.push(c),_.push([c,m]),c.material=this.hidden;return}let v=l&&this.spellInstanceDraws.acquire(c);if(v){p.add(v),i.push(v),_.push([c,m]),c.material=this.hidden;return}if("isPoints"in p&&!Array.isArray(m)&&m.vertexShader?.includes("gl_PointSize")){let k=this.material(m,c,l);if(k!==this.hidden){let O=pe(p,k);p.add(O),i.push(O),_.push([c,m]),c.material=this.hidden;return}}if(c.geometry?.isBufferGeometry){let k=ln(c.geometry);k!==c.geometry&&(r.push([c,c.geometry]),c.geometry=k)}let S=Array.isArray(m)?m.map(k=>this.material(k,c,l)):this.material(m,c,l);S!==m&&(_.push([c,m]),c.material=S)});let d=t();return n&&d instanceof Promise?(s=!0,d.finally(f)):d}finally{s||f()}}async prepare(e,t,n=[],l){let o=l??this.world;l||this.resizeTarget(o);let _=this.renderer.getRenderTarget(),r=new Te;for(let s of n)s.traverse(d=>{let p=d,c="isPoints"in d&&p.material?.vertexShader?.includes("gl_PointSize");if(!p.isMesh&&!c||!p.material||Array.isArray(p.material))return;let m=this.material(p.material,p);if(m===this.hidden||m===p.material)return;let v=c?pe(d,m):p.clone(!1);v.material=m,v.visible=!0,v.frustumCulled=!1,v.layers.mask=t.layers.mask,r.add(v)});let i,f=[];try{e.traverseVisible(s=>{let d=s;if(!d.isMesh||!d.frustumCulled)return;let p=Array.isArray(d.material)?d.material:[d.material];(d.userData.prewarmOnEntry||p.some(c=>c.userData.gw?.uniforms?.gwT0&&c.userData.gw.uniforms.gwT1))&&(f.push(d),d.frustumCulled=!1)}),e.add(r),this.renderer.setRenderTarget(o),i=this.submit(e,()=>this.renderer.compileAsync(e,t))}finally{for(let s of f)s.frustumCulled=!0;r.removeFromParent(),this.renderer.setRenderTarget(_)}await i}resizeTarget(e,t){t?this.size.set(t.width,t.height):this.renderer.getDrawingBufferSize(this.size),this.size.set(Math.max(1,this.size.x),Math.max(1,this.size.y)),!(e.width===this.size.x&&e.height===this.size.y)&&(e.setSize(this.size.x,this.size.y),(e===this.before||e===this.after)&&this.initTarget(e))}initTarget(e){this.renderer.initRenderTarget(e)}spellDepth(e){if(!this.depthReady){let t=this.renderer,n=t.getRenderTarget();try{this.packedDepth.setSize(this.world.width,this.world.height),t.setRenderTarget(this.packedDepth),this.packFor(this.world,e).render(t),this.depthReady=!0}finally{t.setRenderTarget(n)}}return this.packedDepth.texture}spell(e,t,n=1){let l=this.renderer;this.resizeTarget(this.before,this.world),l.copyTextureToTexture(this.world.texture,this.before.texture);let o=l.autoClear;try{l.autoClear=!1,e(),l.setRenderTarget(this.world),this.tint.value.setRGB(1,1,1),t&&this.tint.value.copy(t),this.tint.value.multiplyScalar(.2*n);let _=this.tint.value,r=l.backend,i=r.get(this.world.texture).texture,f=this.world.viewport,s=f.x===0&&f.y===0&&f.z===i.width&&f.w===i.height;this.grade&&!this.world.samples&&i.format==="rgba16float"&&i.depthOrArrayLayers===1&&i.mipLevelCount===1&&s&&!this.world.scissorTest&&!l.getScissorTest()&&Math.min(_.r,_.g,_.b)>=0&&Math.max(_.r,_.g,_.b)<=1?(this.grade.draw(r.get(this.before.texture).texture,i,_),l.info.update(this.composite,3,1)):(this.resizeTarget(this.after,this.world),l.copyTextureToTexture(this.world.texture,this.after.texture),this.composite.render(l))}finally{l.autoClear=o,l.setRenderTarget(this.world)}}drawCues(e){if(!this.cueScene.children.length)return;let t=this.renderer,n=t.autoClear;try{t.autoClear=!1,this.submit(this.cueScene,()=>t.render(this.cueScene,e))}finally{t.autoClear=n}}draw(e,t,n){if(!this.pipeline)return;let l=this.renderer,o=l.getRenderTarget();this.resizeTarget(this.world);try{l.setRenderTarget(this.world),this.submit(e,()=>l.render(e,t),!1,!1,this.hasVisibleSpells?.()!==!1),this.depthReady=!1,n(),this.drawCues(t)}finally{this.cueScene.children.length=0,l.setRenderTarget(o)}this.output?.update(),this.pipeline.render()}drawHeight(e,t,n){let l=this.renderer.getRenderTarget();try{this.renderer.setRenderTarget(n),this.submit(e,()=>this.renderer.render(e,t))}finally{this.renderer.setRenderTarget(l)}}drawOverlay(e,t,n,l,o,_){let r=this.renderer,i=r.getRenderTarget(),f=r.getMRT(),s=r.autoClear,d=n.background,p=r.opaque,c=r.transparent,m=e.textures.slice(1);this.sceneTarget=e;try{r.setRenderTarget(e),r.autoClear=!1,n.background=null,this.submit(n,()=>{(t||_)&&(r.setMRT(t),r.transparent=!1,r.render(n,l),r.transparent=c),e.textures.length=1,r.setMRT(null),_?.(),(t||_)&&(r.opaque=!1),r.render(n,l)},!1,!1,this.hasVisibleSpells?.()!==!1),r.opaque=p,this.depthReady=!1,o(),this.drawCues(l)}finally{this.cueScene.children.length=0,this.sceneTarget=void 0,this.depthReady=!1,e.textures.length=1,e.textures.push(...m),n.background=d,r.autoClear=s,r.opaque=p,r.transparent=c,r.setRenderTarget(i),r.setMRT(f)}}compileSource(e,t,n){return this.submit(e,()=>this.renderer.compileAsync(e,t,n),!0,!0)}enqueueWarm(e){let t=this.warmQueue.then(e);return this.warmQueue=t.catch(()=>{}),t}drawSource(e,t){this.submit(e,()=>this.renderer.render(e,t),!1,!0)}environment(e,t){let n=this.pmrem??=new Ae(this.renderer);return this.submit(e,()=>n.fromScene(e,0,.1,100,{size:t}))}unbind(){this.multisamplePack?.material.dispose(),this.multisamplePack=void 0,this.pack.input.value=this.pack.raw.value=this.worldTarget.depthTexture;for(let e of this.releaseMaterials)e();this.sceneMaterials=new WeakMap,this.output?.dispose(),this.output=void 0,this.pipeline?.dispose(),this.glow?.dispose(),this.pipeline=this.glow=void 0,this.pendingMaterials.clear()}dispose(){this.unbind();for(let e of this.releaseSpellMaterials)e();for(let e of this.owned)e.dispose();this.owned.clear(),this.spellInstanceDraws.dispose(),this.hidden.dispose(),this.pmrem?.dispose(),this.world.dispose(),this.packedDepth.dispose(),this.pack.material.dispose(),this.before.dispose(),this.after.dispose(),this.composite.material.dispose(),this.renderer.dispose(),this.device.destroy()}};async function Pt(a,e){let t=navigator.userAgent.includes("Windows")?void 0:{powerPreference:"high-performance"},n=await navigator.gpu?.requestAdapter(t);if(!n)throw new Error("No WebGPU adapter available");let l=await n.requestDevice({requiredFeatures:[...n.features]}),o,_;try{a.width||(a.width=1),a.height||(a.height=1);let r=a.getContext("webgpu");if(!r)throw new Error("WebGPU canvas unavailable");e?.();let i=new We({canvas:a,context:r,device:l,antialias:!1,alpha:!0});if(await i.init(),o=i,!("isWebGPUBackend"in i.backend))throw new Error("Native WebGPU backend unavailable");return i.setClearColor(new re(328967),1),_=new ue(i,l),await _.prepareSpellPasses(),a.dataset.renderer="webgpu",_}catch(r){if(_)_.dispose();else try{o?.dispose()}finally{l.destroy()}throw r}}export{ue as NativeFrame,Pt as openNativeFrame};
