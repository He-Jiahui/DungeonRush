import{a as le}from"./shared-kh7256fu.mjs";import{a as Ne}from"./shared-edpikr7c.mjs";import{b as We,d as He,f as Ue}from"./shared-2ie47ag3.mjs";import{b as Ee}from"./shared-3xwhebul.mjs";import{$ as J,$a as Fe,A as Te,Ab as x,Ba as j,Fa as ee,Ga as Re,I as W,Ib as b,J as H,Ka as T,N as $,Na as Ge,Oa as ne,Ra as Pe,_a as U,fb as S,h as K,kb as m,la as Ce,mb as te,oa as w,q as M,qb as qe,sb as g,ub as Ae,wa as De,wb as C,x as N,y as z,yb as D,za as ze,zb as k}from"./shared-j3ffyf5z.mjs";import{c as Q,f as A,i as Se,j as Me,o as X,t as ke,u as Y}from"./shared-xart4m67.mjs";import"./shared-tes7yp3q.mjs";import{$d as pe,Ed as de,Fe as Z,Gd as I,Ja as P,Jc as fe,Jd as ue,Pg as be,R as oe,Ua as se,_d as ve,da as _e,gg as he,jg as we,kg as ye,ld as ce,le as me,mg as q,sa as V,tg as xe,ud as F,xa as ie,xf as ge}from"./shared-4hymw6e2.mjs";var Ke=b(`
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
}`),$e=b(`
fn particleTint(a:vec4f,b:vec4f,c:vec4f,d:vec4f,clock:f32,view:mat4x4f)->vec4f {
  let age=clock-a.w;
  let travel=select(age,(1.-exp(-d.z*age))/max(d.z,0.0001),d.z>0.0001);
  let pos=a.xyz+b.xyz*travel-vec3f(0.,0.5*d.y*age*age,0.);
  let near=smoothstep(1.,4.,-(view*vec4f(pos,1.)).z);
  return vec4f(min(c.rgb,vec3f(2.5)),c.a*(1.-smoothstep(0.55,1.,age/max(b.w,0.0001)))*near);
}`),Je=b(`
fn shadeParticle(corner:vec2f, shape:f32, color:vec4f)->vec4f {
  let radius=length(corner);
  let alpha=mix(pow(max(0.,1.-radius),2.),1.-smoothstep(0.3,1.,radius),step(0.5,shape))*color.a;
  if(alpha<0.002){discard;}
  return vec4f(color.rgb,alpha);
}`);function Be(a){let e=new A({name:"Dungeon particles",transparent:!0,depthWrite:!1,blending:a.blending}),n=M("aA","vec4"),t=M("aB","vec4"),l=M("aD","vec4"),i=M("aE","vec2"),o=g(0).onRenderUpdate(()=>a.uniforms.uTime.value),r=D(T.xy);e.vertexNode=Ke({corner:r,a:n,b:t,d:l,e:i,visible:M("aVisible","float"),clock:o,view:z,projection:N});let _=C(x($e({a:n,b:t,c:M("aC","vec4"),d:l,clock:o,view:z})));return e.fragmentNode=Je({corner:C(r.mul(2)),shape:C(i.y),color:_}),e}var je={DirectionalLight:q,HemisphereLight:he,PointLight:ye,SpotLight:we},en=new q().shadow.updateMatrices;function Le(a,e){e.matrixWorld.determinantAffine||(e.matrixWorld.determinantAffine=e.matrixWorld.determinant);let n=a.library;if(e.isLight&&!n.getLightNodeClass(e.constructor)){let t=je[e.type];t&&n.addLight(n.getLightNodeClass(t),e.constructor)}e.isDirectionalLight&&e.castShadow&&!(e instanceof q)&&!Object.hasOwn(e.shadow,"updateMatrices")&&(e.shadow.updateMatrices=en)}var R={sun:{uniforms:{uTime:"float",uEnvMode:"float",uFlash:"float",uCloudSpeed:"float",uFlashDir:"vec3",uZen:"vec3",uCloudThin:"vec3",uCloudThick:"vec3",uGround:"vec3",uDeck:"vec4",uRidge:"vec4",uSunDir:"vec3",uHor:"vec3",uHorAway:"vec3",uGlow:"vec3"},wgsl:`fn gwSkyShade(dir:vec3f, noiseTex: texture_2d<f32>, noiseSampler: sampler, uTime: f32, uEnvMode: f32, uFlash: f32, uCloudSpeed: f32, uFlashDir: vec3f, uZen: vec3f, uCloudThin: vec3f, uCloudThick: vec3f, uGround: vec3f, uDeck: vec4f, uRidge: vec4f, uSunDir: vec3f, uHor: vec3f, uHorAway: vec3f, uGlow: vec3f) -> vec4f {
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

`}};var tn=b(R.sun.wgsl),ln=b(R.moon.wgsl);function rn(a){let e=a.defines.GW_MOON!==void 0,n=e?R.moon:R.sun,t=e?ln:tn,l=new A({side:a.side,depthWrite:!1,fog:!1,toneMapped:!1}),i=z.mul(x(T,0)),o=N.mul(x(i.xyz,1));l.vertexNode=x(o.xy,o.w,o.w);let r=m(a.uniforms.tNoise.value),_={dir:C(T),noiseTex:r,noiseSampler:r};for(let[s,f]of Object.entries(n.uniforms)){let c=a.uniforms[s];_[s]=g(c.value,c.value?.isColor?"color":f).onRenderUpdate(()=>c.value)}return l.fragmentNode=t(_),l}function re(a){let e=new Me;for(let n of["name","side","vertexColors","transparent","alphaTest","alphaHash","opacity","blending","depthTest","depthWrite","colorWrite","fog","metalness","roughness"])e[n]=a[n];return e.color=a.color,e}function an(a,e){let n=re(a),t=g(e.gwBasis.value,"mat3"),i=(e.gwMapP.value.y>.5?ne:T).mul(t).mul(e.gwMapP.value.x),o=K(De.mul(t)).pow(8),r=o.div(Ce(H(o,k(1)),1e-5)),_=h=>m(h,i.zy).mul(r.x).add(m(h,i.xz).mul(r.y)).add(m(h,i.xy).mul(r.z)),s=_(e.gwT0.value),f=_(e.gwT1.value),c=g(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),v=Te(c.mul(e.gwWetB.value.x).mul(w(e.gwWetA.value.z,1,S(.1,.8,j.y))),0,1),d=g(a.color),u=a.defines?.GW_PAINT!==void 0,p=u||a.defines?.GW_EMBER!==void 0?g(0):f.a;return n.colorNode=s.rgb.mul(u?w(k(1),d,f.a):w(d,k(1),p.mul(e.gwOpt.value.x).clamp())).mul(v.mul(e.gwWetA.value.x).mul(p.oneMinus()).oneMinus()),n.roughnessNode=f.b.mul(a.roughness).mul(w(1,e.gwWetA.value.y,v)).clamp(.045,1),n.metalnessNode=p.mul(a.metalness).clamp(),n.aoNode=w(1,s.a,e.gwFx.value.z),a.defines?.GW_EMBER!==void 0&&(n.emissiveNode=k(1,.28,.04).mul(f.a).mul(e.gwFx.value.w)),n}function on(a,e){let n=re(a),t=ne.xz,l=g(e.gwMaskRect.value),i=m(e.gwMask.value,t.sub(l.xy).mul(l.zw).clamp()),o=e.gwTiles.value,r=t.mul(o.x),_=D(t.x.mul(.966).add(t.y.mul(.259)),t.y.mul(.966).sub(t.x.mul(.259))).mul(o.z),s=D(t.x.mul(.6).add(t.y.mul(.8)),t.y.mul(.6).sub(t.x.mul(.8))).mul(o.w),f=m(e.gwMud0.value,r),c=m(e.gwPav0.value,_),v=m(e.gwTurf0.value,s),d=S(.3,.44,i.r.add(c.a.sub(.5).mul(.46))).mul(S(.02,.14,i.r)),u=S(.36,.6,i.g.add(v.a.sub(.7).mul(.45))),p=w(u,c.a.oneMinus().mul(i.g).mul(.85),d),h=(Qe,Xe,Ye)=>w(w(Qe,Xe,d),Ye,p),y=h(m(e.gwMud1.value,r),m(e.gwPav1.value,_),m(e.gwTurf1.value,s)),G=g(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),O=S(.5,.78,i.b).mul(G);return n.colorNode=h(f.rgb,c.rgb,v.rgb).mul(O.mul(.45).oneMinus()),n.roughnessNode=w(y.b,.07,O).clamp(.045,1),n.normalNode=qe(j.add(k(y.r.mul(2).sub(1),0,y.g.mul(2).sub(1)).mul(O.oneMinus())).normalize()),n.aoNode=h(f.a,c.a,v.a),n}function Oe(a,e){if(a.userData.paintedActor){let t=re(a);if(t.map=a.map,t.emissive=a.emissive,t.opacityNode=Pe("opacity","float",a),t.roughness=.87,a.map){let o=Ae().clamp(0,.99999).mul(D(4,8)).floor(),r=o.x.add($(7).sub(o.y).mul(4)),_=r.equal(9),s=r.equal(12),f=_.or(s),c=H(W.rgb,k(.2126,.7152,.0722));t.roughnessNode=f.select(w(s.select(.68,.6),s.select(.55,.48),S(.12,.7,c)),r.equal(10).select(.67,r.equal(11).or(r.equal(17)).or(r.equal(22)).select(.91,.82))),t.metalnessNode=_.select(.65,s.select(.5,a.metalness))}t.backdropNode=W.rgb.mul(.88),t.backdropAlphaNode=$(.42);let l=g(.55).onRenderUpdate(()=>a.userData.contour?.value??.55),i=S(.035,.28,K(H(ze,Ge))).oneMinus().mul(l).mul(.82);return t.outputNode=x(w(ee.rgb,W.rgb.mul(.16),i),ee.a),t}if(a.name==="gw_sky"||a.name==="gw_sky_env")return rn(a);if(a.name==="gw_ground"&&e.userData.gw?.uniforms)return on(a,e.userData.gw.uniforms);let n=a.userData.gw?.uniforms;if(n?.gwT0&&n.gwT1)return an(a,n)}var E=new WeakMap;function _n(a){if(a.length<2)return;a.sort((n,t)=>n.start-t.start);let e=1;for(let n=1;n<a.length;n++){let t=a[e-1],l=a[n];l.start<=t.start+t.count?t.count=Math.max(t.count,l.start+l.count-t.start):a[e++]=l}a.length=e}function Ve(a){if(!a.isInstancedBufferGeometry)return a;let e=E.get(a);if(e===void 0){let o=Object.entries(a.attributes),r=o.filter(([,u])=>u.isInstancedBufferAttribute&&u.array instanceof Float32Array&&u.meshPerAttribute===1);if(o.length<=8||r.length<2||!r.every(([,u])=>u.count===r[0][1].count))return E.set(a,null),a;let _=r.reduce((u,[,p])=>u+p.itemSize,0),s=new be(new Float32Array(r[0][1].count*_),_);s.setUsage(fe);let f=new xe;f.index=a.index,f.attributes={...a.attributes},f.groups=a.groups,f.drawRange=a.drawRange,f.morphAttributes=a.morphAttributes;let c=0;e={fields:r.map(([u,p])=>{let h={attribute:p,offset:c,version:-1};return f.setAttribute(u,new ve(s,p.itemSize,c,p.normalized)),c+=p.itemSize,h}),geometry:f,buffer:s},E.set(a,e);let d=()=>{E.delete(a),f.dispose(),a.removeEventListener("dispose",d)};a.addEventListener("dispose",d)}if(!e)return a;let{buffer:n,fields:t,geometry:l}=e,i=!1;for(let o of t){let r=o.attribute;if(o.version===r.version)continue;let s=o.version<0||r.version!==o.version+1||!r.updateRanges.length?[{start:0,count:r.array.length}]:r.updateRanges;for(let f of s){let c=Math.floor(f.start/r.itemSize),v=Math.ceil((f.start+f.count)/r.itemSize);for(let d=c;d<v;d++)for(let u=0;u<r.itemSize;u++)n.array[d*n.stride+o.offset+u]=r.array[d*r.itemSize+u];n.addUpdateRange(c*n.stride,(v-c)*n.stride)}r.clearUpdateRanges(),o.version=r.version,i=!0}return i&&(_n(n.updateRanges),n.needsUpdate=!0),l.instanceCount=a.instanceCount,l.boundingSphere=a.boundingSphere,l.boundingBox=a.boundingBox,l}function Ie(a,e){return a&&e&&a.array.constructor===e.array.constructor&&a.array.length===e.array.length&&a.itemSize===e.itemSize&&a.normalized===e.normalized}function sn(a,e){let n=Object.keys(e.attributes);return n.length===Object.keys(a.attributes).length&&n.every(t=>Ie(a.attributes[t],e.attributes[t]))&&(!a.index&&!e.index||Ie(a.index,e.index))}var B=class{slots=new Map;acquire(e){if(!e.isInstancedMesh||e.instanceColor||e.morphTexture||e.material.type!=="MeshStandardMaterial"||!e.material.visible)return;let n=e.userData.spellInstanceDraw??e.name;if(!/^(?:ShardCrystals[012]|RendShards[01]|EarthPlates|EarthBoulders|PortalStones:[01]|MeteorDebris)$/.test(n))return;let t=this.slots.get(n);if(!t){let f=new me(e.geometry.clone(),new ge,e.instanceMatrix.count);f.name=n,f.frustumCulled=!1,f.matrixAutoUpdate=!1,t={mesh:f,sourceGeometry:null,sourceMaterial:null,materialVersion:-1,versions:new Map},this.slots.set(n,t)}let{mesh:l,versions:i}=t;if(l.parent||e.count>l.instanceMatrix.count)return;let o=e.geometry;t.sourceGeometry!==o&&(sn(l.geometry,o)||(l.geometry.dispose(),l.geometry=o.clone()),l.geometry.boundingSphere=o.boundingSphere?.clone()??null,i.clear(),t.sourceGeometry=o);let r=(f,c)=>{i.get(f)!==f.version&&(c.array.set(f.array),c.needsUpdate=!0,i.set(f,f.version))};for(let[f,c]of Object.entries(o.attributes))r(c,l.geometry.attributes[f]);o.index&&r(o.index,l.geometry.index),l.geometry.setDrawRange(o.drawRange.start,o.drawRange.count),l.instanceMatrix.array.set(e.instanceMatrix.array.subarray(0,e.count*16)),l.instanceMatrix.needsUpdate=!0,l.count=e.count,l.layers.mask=e.layers.mask,l.castShadow=e.castShadow,l.receiveShadow=e.receiveShadow,l.renderOrder=e.renderOrder,l.matrixWorld.copy(e.matrixWorld);let _=l.material,s=e.material;return(s!==t.sourceMaterial||s.version!==t.materialVersion)&&(_.copy(s),_.onBeforeCompile=s.onBeforeCompile,_.customProgramCacheKey=s.customProgramCacheKey,_.needsUpdate=!0,t.sourceMaterial=s,t.materialVersion=s.version),_.depthWrite=!1,_.opacity=s.opacity,_.color.copy(s.color),_.emissive.copy(s.emissive),_.emissiveIntensity=s.emissiveIntensity,_.metalness=s.metalness,_.roughness=s.roughness,_.envMapIntensity=s.envMapIntensity,l}dispose(){for(let{mesh:e}of this.slots.values())e.dispose(),e.geometry.dispose(),e.material.dispose();this.slots.clear()}};var fn=`
@vertex fn vertexMain(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let corner=vec2f(f32(i & 1u),f32(i >> 1u));
  return vec4f(corner*4.-1.,0.,1.);
}
@group(0) @binding(0) var base:texture_2d<f32>;
@fragment fn fragmentMain(@builtin(position) p:vec4f) -> @location(0) vec4f {
  return textureLoad(base,vec2i(p.xy),0);
}`,L=class a{constructor(e,n){this.device=e;this.pipeline=n}device;pipeline;bindings=new WeakMap;views=new WeakMap;static async prepare(e){let n=e.createShaderModule({label:"Spell grade",code:fn}),t=await e.createRenderPipelineAsync({label:"Spell grade",layout:"auto",vertex:{module:n,entryPoint:"vertexMain"},fragment:{module:n,entryPoint:"fragmentMain",targets:[{format:"rgba16float",blend:{color:{srcFactor:"one-minus-constant",dstFactor:"constant",operation:"add"},alpha:{srcFactor:"one",dstFactor:"zero",operation:"add"}}}]}});return new a(e,t)}draw(e,n,t){let l=this.bindings.get(e);l||(l=this.device.createBindGroup({layout:this.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:e.createView()}]}),this.bindings.set(e,l));let i=this.views.get(n);i||(i=n.createView(),this.views.set(n,i));let o=this.device.createCommandEncoder({label:"Spell grade"}),r=o.beginRenderPass({colorAttachments:[{view:i,loadOp:"load",storeOp:"store"}]});r.setPipeline(this.pipeline),r.setBlendConstant({r:t.r,g:t.g,b:t.b,a:1}),r.setBindGroup(0,l),r.draw(3),r.end(),this.device.queue.submit([o.finish()])}};function Ze(a){let e=new Q,n=te(a,J(U.x,Fe.y.sub(1).sub(U.y))),t=n.r,l=b(`fn packSpellDepth(d:f32)->vec4f {
    if(d<=0.){return vec4f(0.);} if(d>=1.){return vec4f(1.);}
    let scaled=d*16777216.; let bits=floor(scaled);
    return vec4f(floor(bits/65536.)/255., fract(floor(bits/256.)/256.)*256./255.,
                 fract(bits/256.)*256./255., fract(scaled));
  }`)({d:t}),i=te(a,J(U.xy)),o=g(.1),r=g(1e3),_=o.mul(r).div(i.r.oneMinus().mul(r.sub(o)).add(o));return e.fragmentNode=Re(l,i.r.greaterThanEqual(1).select(1e3,_.min(65504))),e.depthNode=i.r,e.depthFunc=oe,e.depthTest=e.depthWrite=!0,e.toneMapped=!1,{mesh:new X(e),material:e,input:n,raw:i,near:o,far:r}}var ae=class{constructor(e,n){this.renderer=e;this.device=n;this.hidden.visible=!1,this.cueScene.matrixWorldAutoUpdate=!1;let t=this.packedDepth.textures[1];t.format=se,t.type=P,t.minFilter=t.magFilter=ie,e.toneMapping=_e,e.info.autoReset=!1;let l=m(this.before.texture),i=m(this.after.texture),o=this.composite.material;o.fragmentNode=x(l.rgb.add(i.rgb.sub(l.rgb).mul(this.tint)),l.a),o.depthWrite=o.depthTest=o.toneMapped=!1}renderer;device;particles=new WeakMap;pendingMaterials=new Set;hidden=new pe;cueScene=new ue;hasVisibleSpells;spellInstanceDraws=new B;pipeline;output;worldTarget=new F(1,1,{type:P,depthTexture:new Z(1,1),samples:0});sceneTarget;get world(){return this.sceneTarget??this.worldTarget}before=new F(1,1,{type:P,depthBuffer:!1});after=this.before.clone();tint=g(new I);composite=new X(new Q);grade;packedDepth=new F(1,1,{count:2,depthTexture:new Z(1,1),magFilter:V,minFilter:V});softDepthTexture(e){return e==="shots2"?this.packedDepth.textures[1]:this.packedDepth.depthTexture}pack=Ze(this.worldTarget.depthTexture);multisamplePack;spellSamples=0;graphics={};depthReady=!1;size=new ce;glow;owned=new Set;sceneMaterials=new WeakMap;releaseMaterials=new Set;spellMaterials=new WeakMap;releaseSpellMaterials=new Set;pmrem;warmQueue=Promise.resolve();get maxTextureSize(){return this.device.limits.maxTextureDimension2D}loadSourcePrograms=We;waitForSubmittedWork(){return this.device.queue.onSubmittedWorkDone()}bindParticles(e){let n=Be(e);this.particles.set(e,n),this.owned.add(n)}packFor(e,n){let t=e.samples>1?this.multisamplePack??=Ze(e.depthTexture):this.pack;return t.input.value=t.raw.value=e.depthTexture,n&&(t.near.value=n.near,t.far.value=n.far),t.mesh}async prepareSpellPasses(e=this.worldTarget){let n=this.renderer,t=n.getRenderTarget();try{this.grade??=await L.prepare(this.device),this.initTarget(this.before),this.initTarget(this.after),n.setRenderTarget(e),await n.compileAsync(this.composite,this.composite.camera),n.setRenderTarget(this.packedDepth);let l=this.packFor(e);await n.compileAsync(l,l.camera)}finally{n.setRenderTarget(t)}}bind(e){this.unbind();let n=m(this.world.texture);this.glow=Ne(n,e,.4,1),this.pipeline=new Y(this.renderer,n.add(this.glow)),this.output=Ee(this.pipeline,n,this.graphics)}setBloom(e){this.glow&&(this.glow.strength.value=e)}material(e,n,t=!1){let l=this.particles.get(e);if(l)return l;let i=t?this.spellMaterials:this.sceneMaterials,o=t?this.releaseSpellMaterials:this.releaseMaterials;if(!i.has(e)){let _=Oe(e,n)??He(e,n);if(i.set(e,_),_){let s=()=>{_.dispose(),i.delete(e),o.delete(s),e.removeEventListener("dispose",s)};e.addEventListener("dispose",s),o.add(s)}}let r=i.get(e);return r?(Ue(r,e),t&&(r.depthWrite=!1,(e.name==="RendStar"||e.name==="RendHalo")&&(r.depthTest=!0)),r):e.isShaderMaterial?(this.pendingMaterials.add(e.name||e.type),this.hidden):e}submit(e,n,t=!1,l=!1,i=!1){let o=[],r=[],_=[],s=()=>{for(let c of _)c.removeFromParent();for(let[c,v]of o)c.material=v;for(let[c,v]of r)c.geometry=v},f=!1;try{e.traverseVisible(v=>{Le(this.renderer,v);let d=v,u=d.material;if(!u)return;if(i&&d.userData.afterSourceSpells){d.geometry.instanceCount!==0&&this.cueScene.children.push(d),o.push([d,u]),d.material=this.hidden;return}let p=l&&this.spellInstanceDraws.acquire(d);if(p){v.add(p),_.push(p),o.push([d,u]),d.material=this.hidden;return}if("isPoints"in v&&!Array.isArray(u)&&u.vertexShader?.includes("gl_PointSize")){let y=this.material(u,d,l);if(y!==this.hidden){let G=le(v,y);v.add(G),_.push(G),o.push([d,u]),d.material=this.hidden;return}}if(d.geometry?.isBufferGeometry){let y=Ve(d.geometry);y!==d.geometry&&(r.push([d,d.geometry]),d.geometry=y)}let h=Array.isArray(u)?u.map(y=>this.material(y,d,l)):this.material(u,d,l);h!==u&&(o.push([d,u]),d.material=h)});let c=n();return t&&c instanceof Promise?(f=!0,c.finally(s)):c}finally{f||s()}}async prepare(e,n,t=[],l){let i=l??this.world;l||this.resizeTarget(i);let o=this.renderer.getRenderTarget(),r=new de;for(let f of t)f.traverse(c=>{let v=c,d="isPoints"in c&&v.material?.vertexShader?.includes("gl_PointSize");if(!v.isMesh&&!d||!v.material||Array.isArray(v.material))return;let u=this.material(v.material,v);if(u===this.hidden||u===v.material)return;let p=d?le(c,u):v.clone(!1);p.material=u,p.visible=!0,p.frustumCulled=!1,p.layers.mask=n.layers.mask,r.add(p)});let _,s=[];try{e.traverseVisible(f=>{let c=f;if(!c.isMesh||!c.frustumCulled)return;let v=Array.isArray(c.material)?c.material:[c.material];(c.userData.prewarmOnEntry||v.some(d=>d.userData.gw?.uniforms?.gwT0&&d.userData.gw.uniforms.gwT1))&&(s.push(c),c.frustumCulled=!1)}),e.add(r),this.renderer.setRenderTarget(i),_=this.submit(e,()=>this.renderer.compileAsync(e,n))}finally{for(let f of s)f.frustumCulled=!0;r.removeFromParent(),this.renderer.setRenderTarget(o)}await _}resizeTarget(e,n){n?this.size.set(n.width,n.height):this.renderer.getDrawingBufferSize(this.size),this.size.set(Math.max(1,this.size.x),Math.max(1,this.size.y)),!(e.width===this.size.x&&e.height===this.size.y)&&(e.setSize(this.size.x,this.size.y),(e===this.before||e===this.after)&&this.initTarget(e))}initTarget(e){this.renderer.initRenderTarget(e)}spellDepth(e){if(!this.depthReady){let n=this.renderer,t=n.getRenderTarget();try{this.packedDepth.setSize(this.world.width,this.world.height),n.setRenderTarget(this.packedDepth),this.packFor(this.world,e).render(n),this.depthReady=!0}finally{n.setRenderTarget(t)}}return this.packedDepth.texture}spell(e,n,t=1){let l=this.renderer;this.resizeTarget(this.before,this.world),l.copyTextureToTexture(this.world.texture,this.before.texture);let i=l.autoClear;try{l.autoClear=!1,e(),l.setRenderTarget(this.world),this.tint.value.setRGB(1,1,1),n&&this.tint.value.copy(n),this.tint.value.multiplyScalar(.2*t);let o=this.tint.value,r=l.backend,_=r.get(this.world.texture).texture,s=this.world.viewport,f=s.x===0&&s.y===0&&s.z===_.width&&s.w===_.height;this.grade&&!this.world.samples&&_.format==="rgba16float"&&_.depthOrArrayLayers===1&&_.mipLevelCount===1&&f&&!this.world.scissorTest&&!l.getScissorTest()&&Math.min(o.r,o.g,o.b)>=0&&Math.max(o.r,o.g,o.b)<=1?(this.grade.draw(r.get(this.before.texture).texture,_,o),l.info.update(this.composite,3,1)):(this.resizeTarget(this.after,this.world),l.copyTextureToTexture(this.world.texture,this.after.texture),this.composite.render(l))}finally{l.autoClear=i,l.setRenderTarget(this.world)}}drawCues(e){if(!this.cueScene.children.length)return;let n=this.renderer,t=n.autoClear;try{n.autoClear=!1,this.submit(this.cueScene,()=>n.render(this.cueScene,e))}finally{n.autoClear=t}}draw(e,n,t){if(!this.pipeline)return;let l=this.renderer,i=l.getRenderTarget();this.resizeTarget(this.world);try{l.setRenderTarget(this.world),this.submit(e,()=>l.render(e,n),!1,!1,this.hasVisibleSpells?.()!==!1),this.depthReady=!1,t(),this.drawCues(n)}finally{this.cueScene.children.length=0,l.setRenderTarget(i)}this.output?.update(),this.pipeline.render()}drawHeight(e,n,t){let l=this.renderer.getRenderTarget();try{this.renderer.setRenderTarget(t),this.submit(e,()=>this.renderer.render(e,n))}finally{this.renderer.setRenderTarget(l)}}drawOverlay(e,n,t,l,i,o){let r=this.renderer,_=r.getRenderTarget(),s=r.getMRT(),f=r.autoClear,c=t.background,v=r.opaque,d=r.transparent,u=e.textures.slice(1);this.sceneTarget=e;try{r.setRenderTarget(e),r.autoClear=!1,t.background=null,this.submit(t,()=>{(n||o)&&(r.setMRT(n),r.transparent=!1,r.render(t,l),r.transparent=d),e.textures.length=1,r.setMRT(null),o?.(),(n||o)&&(r.opaque=!1),r.render(t,l)},!1,!1,this.hasVisibleSpells?.()!==!1),r.opaque=v,this.depthReady=!1,i(),this.drawCues(l)}finally{this.cueScene.children.length=0,this.sceneTarget=void 0,this.depthReady=!1,e.textures.length=1,e.textures.push(...u),t.background=c,r.autoClear=f,r.opaque=v,r.transparent=d,r.setRenderTarget(_),r.setMRT(s)}}compileSource(e,n,t){return this.submit(e,()=>this.renderer.compileAsync(e,n,t),!0,!0)}enqueueWarm(e){let n=this.warmQueue.then(e);return this.warmQueue=n.catch(()=>{}),n}drawSource(e,n){this.submit(e,()=>this.renderer.render(e,n),!1,!0)}environment(e,n){let t=this.pmrem??=new Se(this.renderer);return this.submit(e,()=>t.fromScene(e,0,.1,100,{size:n}))}unbind(){this.multisamplePack?.material.dispose(),this.multisamplePack=void 0,this.pack.input.value=this.pack.raw.value=this.worldTarget.depthTexture;for(let e of this.releaseMaterials)e();this.sceneMaterials=new WeakMap,this.output?.dispose(),this.output=void 0,this.pipeline?.dispose(),this.glow?.dispose(),this.pipeline=this.glow=void 0,this.pendingMaterials.clear()}dispose(){this.unbind();for(let e of this.releaseSpellMaterials)e();for(let e of this.owned)e.dispose();this.owned.clear(),this.spellInstanceDraws.dispose(),this.hidden.dispose(),this.pmrem?.dispose(),this.world.dispose(),this.packedDepth.dispose(),this.pack.material.dispose(),this.before.dispose(),this.after.dispose(),this.composite.material.dispose(),this.renderer.dispose(),this.device.destroy()}};async function In(a,e){let n=navigator.userAgent.includes("Windows")?void 0:{powerPreference:"high-performance"},t=await navigator.gpu?.requestAdapter(n);if(!t)throw new Error("No WebGPU adapter available");let l=await t.requestDevice({requiredFeatures:[...t.features]}),i,o;try{a.width||(a.width=1),a.height||(a.height=1);let r=a.getContext("webgpu");if(!r)throw new Error("WebGPU canvas unavailable");e?.();let _=new ke({canvas:a,context:r,device:l,antialias:!1,alpha:!0});if(await _.init(),i=_,!("isWebGPUBackend"in _.backend))throw new Error("Native WebGPU backend unavailable");return _.setClearColor(new I(328967),1),o=new ae(_,l),await o.prepareSpellPasses(),a.dataset.renderer="webgpu",o}catch(r){if(o)o.dispose();else try{i?.dispose()}finally{l.destroy()}throw r}}export{ae as NativeFrame,In as openNativeFrame};
