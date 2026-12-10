import{c as T_,d as g_}from"./shared-mirmjg6g.mjs";import{$ as m_,Da as u_,Eb as S_,Wa as Ne,Xa as or,Ya as Nr,gb as i_,hb as c_,ib as Br,ob as Be,ub as x_}from"./shared-5bmmmlgm.mjs";import{c as dr,m as fr,s as s_,w as p_}from"./shared-4g7vakoo.mjs";import{a as v_}from"./shared-tes7yp3q.mjs";import{$ as $r,Aa as pe,Ad as U,C as Cr,Ca as X,Cc as Qr,Ed as Q,Fc as e_,Fe as Oe,Gd as t_,Ia as te,Ic as r_,Ja as he,Jd as me,Ke as ar,Ld as _r,Mg as f_,Ra as rr,Sd as a_,Ua as ae,Ud as n_,Wa as Me,Wd as ue,Wg as o_,Yd as tr,dc as Jr,fe as k,hf as nr,ie as l_,ig as De,kd as je,ke as Ze,ld as I,lg as Re,nd as C,ne as d_,o as jr,od as __,pa as ne,qa as Xr,sa as $,td as H,tg as lr,u as Yr,ud as Ye,vd as le,vf as ee,w as Zr,xa as K,xd as Dr}from"./shared-4hymw6e2.mjs";var $e={AO_BAKE:{uniforms:[{name:"uSize",type:"float"},{name:"uRadius",type:"float"}],textures:[{name:"uH",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeAO_BAKE_frag(arg_uSize: f32, arg_uRadius: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_vUv: vec2f) -> vec4f {
dr_valeAO_BAKE_frag_global = dr_valeAO_BAKE_frag_DrInputs(arg_uSize, arg_uRadius);
let drResult = dr_valeAO_BAKE_frag_main(drTex0, drSampler0, in_vUv);
return drResult.dr_valeAO_BAKE_frag_drColor;
}
struct dr_valeAO_BAKE_frag_DrInputs {
    uSize: f32,
    uRadius: f32,
}

struct dr_valeAO_BAKE_frag_FragmentOutput {
    dr_valeAO_BAKE_frag_drColor: vec4<f32>,
}

var<private> dr_valeAO_BAKE_frag_vUv_1: vec2<f32>;
var<private> dr_valeAO_BAKE_frag_drColor: vec4<f32>;
var<private> dr_valeAO_BAKE_frag_global: dr_valeAO_BAKE_frag_DrInputs;



fn dr_valeAO_BAKE_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var h0_: f32;
    var vis: f32 = 0f;
    var d: i32 = 0i;
    var a: f32;
    var dir: vec2<f32>;
    var maxTan: f32;
    var i: i32;
    var t: f32;
    var h: f32;

    let _e8 = dr_valeAO_BAKE_frag_vUv_1;
    let _e10 = textureSampleLevel(drTex0, drSampler0, _e8, 0f);
    h0_ = _e10.x;
    loop {
        let _e17 = d;
        if !((_e17 < 8i)) {
            break;
        }
        {
            let _e24 = d;
            a = ((f32(_e24) + 0.5f) * 0.7853982f);
            let _e31 = a;
            let _e33 = a;
            dir = vec2<f32>(cos(_e31), sin(_e33));
            maxTan = 0f;
            i = 1i;
            loop {
                let _e41 = i;
                if !((_e41 <= 10i)) {
                    break;
                }
                {
                    let _e48 = dr_valeAO_BAKE_frag_global.uRadius;
                    let _e49 = i;
                    let _e50 = i;
                    t = ((_e48 * f32((_e49 * _e50))) / 100f);
                    let _e57 = dr_valeAO_BAKE_frag_vUv_1;
                    let _e58 = dir;
                    let _e59 = t;
                    let _e61 = dr_valeAO_BAKE_frag_global.uSize;
                    let _e66 = textureSampleLevel(drTex0, drSampler0, (_e57 + ((_e58 * _e59) / vec2(_e61))), 0f);
                    h = _e66.x;
                    let _e69 = maxTan;
                    let _e70 = h;
                    let _e71 = h0_;
                    let _e73 = t;
                    maxTan = max(_e69, ((_e70 - _e71) / _e73));
                }
                continuing {
                    let _e45 = i;
                    i = (_e45 + 1i);
                }
            }
            let _e76 = vis;
            let _e78 = maxTan;
            let _e80 = maxTan;
            let _e81 = maxTan;
            vis = (_e76 + (1f - (_e78 / sqrt((1f + (_e80 * _e81))))));
        }
        continuing {
            let _e21 = d;
            d = (_e21 + 1i);
        }
    }
    let _e88 = vis;
    dr_valeAO_BAKE_frag_drColor = vec4((_e88 / 8f));
    return;
}

fn dr_valeAO_BAKE_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vUv: vec2<f32>) -> dr_valeAO_BAKE_frag_FragmentOutput {
    dr_valeAO_BAKE_frag_vUv_1 = vUv;
    dr_valeAO_BAKE_frag_main_1(drTex0, drSampler0);
    let _e15 = dr_valeAO_BAKE_frag_drColor;
    return dr_valeAO_BAKE_frag_FragmentOutput(_e15);
}
`},ARCH_FRAG:{uniforms:[{name:"uSH",type:"vec3",count:9},{name:"uSunDir",type:"vec3"},{name:"uSunColor",type:"vec3"},{name:"uBounce",type:"float"},{name:"uCloudShadow",type:"vec4"},{name:"uLamps",type:"vec4",count:8},{name:"uGlow",type:"float"},{name:"uLattice",type:"vec4"},{name:"uPlazas",type:"vec4",count:12},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uSkyEnv",type:"sampler2D"},{name:"uHCore",type:"sampler2D"},{name:"uHRegion",type:"sampler2D"},{name:"uSCore",type:"sampler2D"},{name:"uSRegion",type:"sampler2D"},{name:"uWeatherTex",type:"sampler2D"},{name:"uArchA",type:"sampler2DArray"},{name:"uArchB",type:"sampler2DArray"},{name:"uNoise",type:"sampler2D"}],inputs:[{name:"vWorld",type:"vec3"},{name:"vNormal",type:"vec3"},{name:"vMat",type:"float"}],outputs:[],wgsl:`fn dr_valeARCH_FRAG_frag(arg_uSH_0: vec3f, arg_uSH_1: vec3f, arg_uSH_2: vec3f, arg_uSH_3: vec3f, arg_uSH_4: vec3f, arg_uSH_5: vec3f, arg_uSH_6: vec3f, arg_uSH_7: vec3f, arg_uSH_8: vec3f, arg_uSunDir: vec3f, arg_uSunColor: vec3f, arg_uBounce: f32, arg_uCloudShadow: vec4f, arg_uLamps_0: vec4f, arg_uLamps_1: vec4f, arg_uLamps_2: vec4f, arg_uLamps_3: vec4f, arg_uLamps_4: vec4f, arg_uLamps_5: vec4f, arg_uLamps_6: vec4f, arg_uLamps_7: vec4f, arg_uGlow: f32, arg_uLattice: vec4f, arg_uPlazas_0: vec4f, arg_uPlazas_1: vec4f, arg_uPlazas_2: vec4f, arg_uPlazas_3: vec4f, arg_uPlazas_4: vec4f, arg_uPlazas_5: vec4f, arg_uPlazas_6: vec4f, arg_uPlazas_7: vec4f, arg_uPlazas_8: vec4f, arg_uPlazas_9: vec4f, arg_uPlazas_10: vec4f, arg_uPlazas_11: vec4f, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, in_vWorld: vec3f, in_vNormal: vec3f, in_vMat: f32) -> vec4f {
dr_valeARCH_FRAG_frag_global = dr_valeARCH_FRAG_frag_DrInputs(array<vec3f,9>(arg_uSH_0, arg_uSH_1, arg_uSH_2, arg_uSH_3, arg_uSH_4, arg_uSH_5, arg_uSH_6, arg_uSH_7, arg_uSH_8), arg_uSunDir, arg_uSunColor, arg_uBounce, arg_uCloudShadow, array<vec4f,8>(arg_uLamps_0, arg_uLamps_1, arg_uLamps_2, arg_uLamps_3, arg_uLamps_4, arg_uLamps_5, arg_uLamps_6, arg_uLamps_7), arg_uGlow, arg_uLattice, array<vec4f,12>(arg_uPlazas_0, arg_uPlazas_1, arg_uPlazas_2, arg_uPlazas_3, arg_uPlazas_4, arg_uPlazas_5, arg_uPlazas_6, arg_uPlazas_7, arg_uPlazas_8, arg_uPlazas_9, arg_uPlazas_10, arg_uPlazas_11), arg_cameraPosition);
let drResult = dr_valeARCH_FRAG_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, in_vWorld, in_vNormal, in_vMat);
return drResult.dr_valeARCH_FRAG_frag_drColor;
}
struct dr_valeARCH_FRAG_frag_DrInputs {
    uSH: array<vec3<f32>, 9>,
    uSunDir: vec3<f32>,
    uSunColor: vec3<f32>,
    uBounce: f32,
    uCloudShadow: vec4<f32>,
    uLamps: array<vec4<f32>, 8>,
    uGlow: f32,
    uLattice: vec4<f32>,
    uPlazas: array<vec4<f32>, 12>,
    cameraPosition: vec3<f32>,
}

struct dr_valeARCH_FRAG_frag_FragmentOutput {
    dr_valeARCH_FRAG_frag_drColor: vec4<f32>,
}

const dr_valeARCH_FRAG_frag_SKY_POW: f32 = 1.7f;
const dr_valeARCH_FRAG_frag_CLOUD_POW: f32 = 1.7f;
const dr_valeARCH_FRAG_frag_CORE_SIZE: f32 = 2048f;
const dr_valeARCH_FRAG_frag_REGION_SIZE: f32 = 16384f;
const dr_valeARCH_FRAG_frag_TILE: array<f32, 8> = array<f32, 8>(4.2f, 3f, 1.3f, 2.6f, 3.4f, 2.4f, 1.7f, 2f);

var<private> dr_valeARCH_FRAG_frag_vWorld_1: vec3<f32>;
var<private> dr_valeARCH_FRAG_frag_vNormal_1: vec3<f32>;
var<private> dr_valeARCH_FRAG_frag_vMat_1: f32;
var<private> dr_valeARCH_FRAG_frag_drColor: vec4<f32>;
var<private> dr_valeARCH_FRAG_frag_global: dr_valeARCH_FRAG_frag_DrInputs;



















fn dr_valeARCH_FRAG_frag_sq(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e44 = x_1;
    let _e45 = x_1;
    return (_e44 * _e45);
}

fn dr_valeARCH_FRAG_frag_luma(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, c: vec3<f32>) -> f32 {
    var c_1: vec3<f32>;

    c_1 = c;
    let _e44 = c_1;
    return dot(_e44, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
}

fn dr_valeARCH_FRAG_frag_hash12_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var p3_: vec3<f32>;

    p_1 = p;
    let _e44 = p_1;
    p3_ = fract((vec3<f32>(_e44.xyx) * 0.1031f));
    let _e51 = p3_;
    let _e52 = p3_;
    let _e53 = p3_;
    p3_ = (_e51 + vec3(dot(_e52, (_e53.yzx + vec3(33.33f)))));
    let _e61 = p3_;
    let _e63 = p3_;
    let _e66 = p3_;
    return fract(((_e61.x + _e63.y) * _e66.z));
}

fn dr_valeARCH_FRAG_frag_hash32_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, p_2: vec2<f32>) -> vec3<f32> {
    var p_3: vec2<f32>;
    var p3_1: vec3<f32>;

    p_3 = p_2;
    let _e44 = p_3;
    p3_1 = fract((vec3<f32>(_e44.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e54 = p3_1;
    let _e55 = p3_1;
    let _e56 = p3_1;
    p3_1 = (_e54 + vec3(dot(_e55, (_e56.yxz + vec3(33.33f)))));
    let _e64 = p3_1;
    let _e66 = p3_1;
    let _e69 = p3_1;
    return fract(((_e64.xxy + _e66.yzz) * _e69.zyx));
}

fn dr_valeARCH_FRAG_frag_dirToSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, d: vec3<f32>) -> vec2<f32> {
    var d_1: vec3<f32>;
    var e: f32;
    var t: f32;

    d_1 = d;
    let _e45 = d_1;
    e = (asin(clamp(_e45.y, -1f, 1f)) / 1.5707963f);
    let _e55 = e;
    let _e57 = e;
    t = (sign(_e55) * pow(abs(_e57), 0.58823526f));
    let _e65 = d_1;
    let _e67 = d_1;
    let _e74 = t;
    return vec2<f32>(((atan2(_e65.z, _e67.x) * 0.15915494f) + 0.5f), ((_e74 * 0.5f) + 0.5f));
}

fn dr_valeARCH_FRAG_frag_sampleEnv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, d_2: vec3<f32>, lod: f32) -> vec3<f32> {
    var d_3: vec3<f32>;
    var lod_1: f32;

    d_3 = d_2;
    lod_1 = lod;
    let _e48 = d_3;
    let _e49 = dr_valeARCH_FRAG_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e48);
    let _e50 = lod_1;
    let _e51 = textureSampleLevel(drTex0, drSampler0, _e49, _e50);
    return _e51.xyz;
}

fn dr_valeARCH_FRAG_frag_shIrradiance(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, n: vec3<f32>) -> vec3<f32> {
    var n_1: vec3<f32>;

    n_1 = n;
    let _e48 = dr_valeARCH_FRAG_frag_global.uSH[0];
    let _e53 = dr_valeARCH_FRAG_frag_global.uSH[1];
    let _e55 = n_1;
    let _e62 = dr_valeARCH_FRAG_frag_global.uSH[2];
    let _e64 = n_1;
    let _e71 = dr_valeARCH_FRAG_frag_global.uSH[3];
    let _e73 = n_1;
    let _e80 = dr_valeARCH_FRAG_frag_global.uSH[4];
    let _e82 = n_1;
    let _e85 = n_1;
    let _e92 = dr_valeARCH_FRAG_frag_global.uSH[5];
    let _e94 = n_1;
    let _e97 = n_1;
    let _e104 = dr_valeARCH_FRAG_frag_global.uSH[6];
    let _e107 = n_1;
    let _e110 = n_1;
    let _e120 = dr_valeARCH_FRAG_frag_global.uSH[7];
    let _e122 = n_1;
    let _e125 = n_1;
    let _e132 = dr_valeARCH_FRAG_frag_global.uSH[8];
    let _e134 = n_1;
    let _e136 = n_1;
    let _e139 = n_1;
    let _e141 = n_1;
    return max((((((((((_e48 * 0.282095f) + (_e53 * (0.488603f * _e55.y))) + (_e62 * (0.488603f * _e64.z))) + (_e71 * (0.488603f * _e73.x))) + (_e80 * ((1.092548f * _e82.x) * _e85.y))) + (_e92 * ((1.092548f * _e94.y) * _e97.z))) + (_e104 * (0.315392f * (((3f * _e107.z) * _e110.z) - 1f)))) + (_e120 * ((1.092548f * _e122.x) * _e125.z))) + (_e132 * (0.546274f * ((_e134.x * _e136.x) - (_e139.y * _e141.y))))), vec3(0f));
}

fn dr_valeARCH_FRAG_frag_coreWeight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var e_1: vec2<f32>;

    xz_1 = xz;
    let _e48 = xz_1;
    e_1 = (abs(_e48) / vec2(1024f));
    let _e59 = e_1;
    let _e61 = e_1;
    return (1f - smoothstep(0.9f, 0.985f, max(_e59.x, _e61.y)));
}

fn dr_valeARCH_FRAG_frag_terrainHeight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, xz_2: vec2<f32>) -> f32 {
    var xz_3: vec2<f32>;
    var h: f32;
    var w: f32;

    xz_3 = xz_2;
    let _e48 = xz_3;
    let _e56 = textureSampleLevel(drTex2, drSampler2, ((_e48 / vec2(16384f)) + vec2(0.5f)), 0f);
    h = _e56.x;
    let _e59 = xz_3;
    let _e60 = dr_valeARCH_FRAG_frag_coreWeight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e59);
    w = _e60;
    let _e62 = w;
    if (_e62 > 0f) {
        let _e65 = h;
        let _e66 = xz_3;
        let _e74 = textureSampleLevel(drTex1, drSampler1, ((_e66 / vec2(2048f)) + vec2(0.5f)), 0f);
        let _e76 = w;
        h = mix(_e65, _e74.x, _e76);
    }
    let _e78 = h;
    return _e78;
}

fn dr_valeARCH_FRAG_frag_terrainSunVis(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, p_4: vec3<f32>) -> f32 {
    var p_5: vec3<f32>;
    var w_1: f32;
    var s: vec2<f32>;
    var g: f32;
    var pen: f32;

    p_5 = p_4;
    let _e48 = p_5;
    let _e50 = dr_valeARCH_FRAG_frag_coreWeight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e48.xz);
    w_1 = _e50;
    let _e52 = p_5;
    let _e61 = textureSampleLevel(drTex4, drSampler4, ((_e52.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    s = _e61.xy;
    let _e64 = p_5;
    let _e73 = textureSampleLevel(drTex2, drSampler2, ((_e64.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    g = _e73.x;
    let _e76 = w_1;
    if (_e76 > 0f) {
        {
            let _e79 = s;
            let _e80 = p_5;
            let _e89 = textureSampleLevel(drTex3, drSampler3, ((_e80.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e91 = w_1;
            s = mix(_e79, _e89.xy, vec2(_e91));
            let _e94 = g;
            let _e95 = p_5;
            let _e104 = textureSampleLevel(drTex1, drSampler1, ((_e95.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e106 = w_1;
            g = mix(_e94, _e104.x, _e106);
        }
    }
    let _e109 = s;
    pen = (0.35f + (_e109.y * 0.012f));
    let _e115 = pen;
    let _e117 = pen;
    let _e118 = p_5;
    let _e120 = g;
    let _e121 = s;
    return smoothstep(-(_e115), _e117, (_e118.y - (_e120 + _e121.x)));
}

fn dr_valeARCH_FRAG_frag_objectShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, p_6: vec3<f32>) -> f32 {
    var p_7: vec3<f32>;

    p_7 = p_6;
    return 1f;
}

fn dr_valeARCH_FRAG_frag_cloudShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, p_8: vec3<f32>) -> f32 {
    var p_9: vec3<f32>;
    var q: vec2<f32>;
    var w_2: f32;

    p_9 = p_8;
    let _e48 = p_9;
    let _e50 = dr_valeARCH_FRAG_frag_global.uSunDir;
    let _e53 = p_9;
    let _e56 = dr_valeARCH_FRAG_frag_global.uSunDir;
    let _e63 = dr_valeARCH_FRAG_frag_global.uCloudShadow;
    q = ((_e48.xz + (_e50.xz * ((4300f - _e53.y) / max(_e56.y, 0.08f)))) + _e63.xy);
    let _e67 = q;
    let _e72 = textureSampleLevel(drTex5, drSampler5, (_e67 / vec2(9000f)), 0f);
    w_2 = _e72.x;
    let _e76 = dr_valeARCH_FRAG_frag_global.uCloudShadow;
    let _e78 = dr_valeARCH_FRAG_frag_global.uCloudShadow;
    let _e80 = dr_valeARCH_FRAG_frag_global.uCloudShadow;
    let _e84 = w_2;
    return (1f - (_e76.w * smoothstep(_e78.z, (_e80.z + 0.2f), _e84)));
}

fn dr_valeARCH_FRAG_frag_sunVisibility(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, p_10: vec3<f32>) -> f32 {
    var p_11: vec3<f32>;

    p_11 = p_10;
    let _e48 = p_11;
    let _e49 = dr_valeARCH_FRAG_frag_terrainSunVis(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e48);
    let _e50 = p_11;
    let _e51 = dr_valeARCH_FRAG_frag_objectShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e50);
    let _e53 = p_11;
    let _e54 = dr_valeARCH_FRAG_frag_cloudShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e53);
    return ((_e49 * _e51) * _e54);
}

fn dr_valeARCH_FRAG_frag_bounceLight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, N: vec3<f32>) -> vec3<f32> {
    var N_1: vec3<f32>;
    var lh: vec2<f32>;
    var away: f32;

    N_1 = N;
    let _e48 = dr_valeARCH_FRAG_frag_global.uSunDir;
    lh = normalize(_e48.xz);
    let _e54 = N_1;
    let _e56 = lh;
    away = clamp((0.4f - (0.6f * dot(_e54.xz, _e56))), 0f, 1f);
    let _e64 = dr_valeARCH_FRAG_frag_global.uSunColor;
    let _e65 = dr_valeARCH_FRAG_frag_global.uBounce;
    let _e66 = away;
    let _e70 = N_1;
    return (_e64 * ((_e65 * _e66) * (1f - (0.35f * clamp(_e70.y, 0f, 1f)))));
}

fn dr_valeARCH_FRAG_frag_lampLight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, P: vec3<f32>, N_2: vec3<f32>) -> vec3<f32> {
    var P_1: vec3<f32>;
    var N_3: vec3<f32>;
    var sum: f32 = 0f;
    var i: i32 = 0i;
    var d_4: vec3<f32>;
    var r2_: f32;
    var fall: f32;

    P_1 = P;
    N_3 = N_2;
    loop {
        let _e54 = i;
        if !((_e54 < 8i)) {
            break;
        }
        {
            let _e61 = i;
            let _e63 = dr_valeARCH_FRAG_frag_global.uLamps[_e61];
            let _e65 = P_1;
            d_4 = (_e63.xyz - _e65);
            let _e68 = d_4;
            let _e69 = d_4;
            r2_ = dot(_e68, _e69);
            let _e72 = i;
            let _e74 = dr_valeARCH_FRAG_frag_global.uLamps[_e72];
            let _e78 = r2_;
            if ((_e74.w <= 0f) || (_e78 > 256f)) {
                continue;
            }
            let _e83 = r2_;
            let _e86 = dr_valeARCH_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, (_e83 / 256f));
            let _e88 = dr_valeARCH_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, (1f - _e86));
            let _e90 = r2_;
            fall = (_e88 / (1f + (_e90 * 0.35f)));
            let _e96 = sum;
            let _e97 = i;
            let _e99 = dr_valeARCH_FRAG_frag_global.uLamps[_e97];
            let _e101 = fall;
            let _e103 = N_3;
            let _e104 = d_4;
            let _e106 = r2_;
            sum = (_e96 + ((_e99.w * _e101) * clamp((((dot(_e103, _e104) * inverseSqrt(_e106)) * 0.8f) + 0.2f), 0f, 1f)));
        }
        continuing {
            let _e58 = i;
            i = (_e58 + 1i);
        }
    }
    let _e122 = sum;
    return (vec3<f32>(1f, 0.6f, 0.27f) * _e122);
}

fn dr_valeARCH_FRAG_frag_envBRDF(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, F0_: vec3<f32>, rough: f32, ndv: f32) -> vec3<f32> {
    var F0_1: vec3<f32>;
    var rough_1: f32;
    var ndv_1: f32;
    var r: vec4<f32>;
    var a004_: f32;
    var ab: vec2<f32>;

    F0_1 = F0_;
    rough_1 = rough;
    ndv_1 = ndv;
    let _e52 = rough_1;
    r = ((_e52 * vec4<f32>(-1f, -0.0275f, -0.572f, 0.022f)) + vec4<f32>(1f, 0.0425f, 1.04f, -0.04f));
    let _e70 = r;
    let _e72 = r;
    let _e77 = ndv_1;
    let _e81 = r;
    let _e84 = r;
    a004_ = ((min((_e70.x * _e72.x), exp2((-9.28f * _e77))) * _e81.x) + _e84.y);
    let _e92 = a004_;
    let _e94 = r;
    ab = ((vec2<f32>(-1.04f, 1.04f) * _e92) + _e94.zw);
    let _e98 = F0_1;
    let _e99 = ab;
    let _e102 = ab;
    return ((_e98 * _e99.x) + vec3(_e102.y));
}

fn dr_valeARCH_FRAG_frag_shadeSurface(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, albedo: vec3<f32>, rough_2: f32, metal: f32, N_4: vec3<f32>, V: vec3<f32>, sunVis: f32, ao: f32, translucency: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var rough_3: f32;
    var metal_1: f32;
    var N_5: vec3<f32>;
    var V_1: vec3<f32>;
    var sunVis_1: f32;
    var ao_1: f32;
    var translucency_1: f32;
    var L: vec3<f32>;
    var H: vec3<f32>;
    var ndl: f32;
    var ndv_2: f32;
    var ndh: f32;
    var vdh: f32;
    var F0_2: vec3<f32>;
    var a: f32;
    var a2_: f32;
    var D: f32;
    var k: f32;
    var G: f32;
    var F: vec3<f32>;
    var spec: vec3<f32>;
    var kd: vec3<f32>;
    var col: vec3<f32>;
    var back: f32;
    var R: vec3<f32>;
    var envS: vec3<f32>;

    albedo_1 = albedo;
    rough_3 = rough_2;
    metal_1 = metal;
    N_5 = N_4;
    V_1 = V;
    sunVis_1 = sunVis;
    ao_1 = ao;
    translucency_1 = translucency;
    let _e62 = dr_valeARCH_FRAG_frag_global.uSunDir;
    L = _e62;
    let _e64 = V_1;
    let _e65 = L;
    H = normalize((_e64 + _e65));
    let _e69 = N_5;
    let _e70 = L;
    ndl = clamp(dot(_e69, _e70), 0f, 1f);
    let _e76 = N_5;
    let _e77 = V_1;
    ndv_2 = max(dot(_e76, _e77), 0.001f);
    let _e82 = N_5;
    let _e83 = H;
    ndh = clamp(dot(_e82, _e83), 0f, 1f);
    let _e89 = V_1;
    let _e90 = H;
    vdh = clamp(dot(_e89, _e90), 0f, 1f);
    let _e98 = albedo_1;
    let _e99 = metal_1;
    F0_2 = mix(vec3(0.04f), _e98, vec3(_e99));
    let _e103 = rough_3;
    let _e104 = rough_3;
    a = (_e103 * _e104);
    let _e107 = a;
    let _e108 = a;
    a2_ = (_e107 * _e108);
    let _e111 = a2_;
    let _e113 = ndh;
    let _e114 = ndh;
    let _e116 = a2_;
    let _e122 = dr_valeARCH_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, (((_e113 * _e114) * (_e116 - 1f)) + 1f));
    D = (_e111 / (3.1415927f * _e122));
    let _e126 = rough_3;
    let _e129 = dr_valeARCH_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, (_e126 + 1f));
    k = (_e129 * 0.125f);
    let _e133 = ndl;
    let _e134 = ndl;
    let _e136 = k;
    let _e139 = k;
    let _e142 = ndv_2;
    let _e143 = ndv_2;
    let _e145 = k;
    let _e148 = k;
    G = ((_e133 / ((_e134 * (1f - _e136)) + _e139)) * (_e142 / ((_e143 * (1f - _e145)) + _e148)));
    let _e153 = F0_2;
    let _e155 = F0_2;
    let _e159 = vdh;
    F = (_e153 + ((vec3(1f) - _e155) * pow((1f - _e159), 5f)));
    let _e166 = D;
    let _e167 = G;
    let _e170 = ndl;
    let _e172 = ndv_2;
    let _e179 = F;
    spec = (min(((_e166 * _e167) / max(((4f * _e170) * _e172), 0.001f)), 60f) * _e179);
    let _e183 = F;
    let _e187 = metal_1;
    kd = ((vec3(1f) - _e183) * (1f - _e187));
    let _e191 = kd;
    let _e192 = albedo_1;
    let _e196 = spec;
    let _e198 = dr_valeARCH_FRAG_frag_global.uSunColor;
    let _e200 = ndl;
    let _e202 = sunVis_1;
    col = ((((((_e191 * _e192) * 0.3183f) + _e196) * _e198) * _e200) * _e202);
    let _e205 = translucency_1;
    if (_e205 > 0f) {
        {
            let _e208 = N_5;
            let _e210 = L;
            let _e217 = V_1;
            let _e219 = L;
            back = ((clamp(dot(-(_e208), _e210), 0f, 1f) * 0.6f) + (pow(clamp(dot(-(_e217), _e219), 0f, 1f), 4f) * 0.8f));
            let _e230 = col;
            let _e231 = albedo_1;
            let _e232 = dr_valeARCH_FRAG_frag_global.uSunColor;
            let _e236 = back;
            let _e238 = translucency_1;
            let _e240 = sunVis_1;
            col = (_e230 + (((((_e231 * _e232) * 0.3183f) * _e236) * _e238) * _e240));
        }
    }
    let _e243 = V_1;
    let _e245 = N_5;
    R = reflect(-(_e243), _e245);
    let _e248 = R;
    let _e249 = rough_3;
    let _e252 = dr_valeARCH_FRAG_frag_sampleEnv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e248, (_e249 * 6f));
    let _e253 = F0_2;
    let _e254 = rough_3;
    let _e255 = ndv_2;
    let _e256 = dr_valeARCH_FRAG_frag_envBRDF(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e253, _e254, _e255);
    let _e259 = R;
    let _e260 = N_5;
    envS = ((_e252 * _e256) * clamp((1f + dot(_e259, _e260)), 0f, 1f));
    let _e268 = col;
    let _e269 = kd;
    let _e270 = albedo_1;
    let _e272 = N_5;
    let _e273 = dr_valeARCH_FRAG_frag_shIrradiance(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e272);
    let _e274 = N_5;
    let _e275 = dr_valeARCH_FRAG_frag_bounceLight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e274);
    let _e278 = envS;
    let _e280 = ao_1;
    let _e285 = ao_1;
    col = (_e268 + ((((_e269 * _e270) * (_e273 + _e275)) + (_e278 * mix(1f, _e280, 0.7f))) * _e285));
    let _e288 = col;
    return _e288;
}

fn dr_valeARCH_FRAG_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler) {
    var m: i32;
    var N_6: vec3<f32>;
    var dist: f32;
    var V_2: vec3<f32>;
    var w_3: vec3<f32>;
    var local: array<f32, 8> = dr_valeARCH_FRAG_frag_TILE;
    var tile: f32;
    var p_12: vec3<f32>;
    var A: vec4<f32> = vec4(0f);
    var B: vec4<f32> = vec4(0f);
    var Nd: vec3<f32> = vec3(0f);
    var layer: f32;
    var local_1: f32;
    var topLayer: f32;
    var uv: vec2<f32>;
    var a_1: vec4<f32>;
    var b: vec4<f32>;
    var t_1: vec2<f32>;
    var uv_1: vec2<f32>;
    var a_2: vec4<f32>;
    var b_1: vec4<f32>;
    var t_2: vec2<f32>;
    var local_2: f32;
    var uv_2: vec2<f32>;
    var a_3: vec4<f32>;
    var b_2: vec4<f32>;
    var t_3: vec2<f32>;
    var local_3: f32;
    var local_4: f32;
    var local_5: f32;
    var wsum: f32;
    var Ns: vec3<f32>;
    var alb: vec3<f32>;
    var rough_4: f32;
    var metal_2: f32 = 0f;
    var ao_2: f32;
    var stone: bool;
    var above: f32;
    var n1_: vec4<f32>;
    var n2_: vec4<f32>;
    var floorK: f32;
    var damp: f32;
    var streak: f32;
    var moss: f32;
    var tone: f32;
    var i_1: i32 = 0i;
    var R_1: f32;
    var d_5: vec2<f32>;
    var r_1: f32;
    var n_2: f32;
    var a_4: f32;
    var aa: f32;
    var t1_: f32;
    var t2_: f32;
    var s1_: f32;
    var s2_: f32;
    var in1_: f32;
    var in2_: f32;
    var band: f32;
    var ring: f32;
    var core: f32;
    var cream: vec3<f32>;
    var rose: vec3<f32>;
    var slate: vec3<f32>;
    var line: f32;
    var pc: vec2<f32>;
    var pid: vec2<f32>;
    var pf: vec2<f32>;
    var ph: vec3<f32>;
    var drift: f32;
    var pa: f32;
    var pq: vec2<f32>;
    var petal: f32;
    var vis: f32;
    var col_1: vec3<f32>;
    var on: f32;
    var local_6: vec3<f32>;
    var local_7: vec3<f32>;
    var local_8: vec3<f32>;
    var lit: f32;

    let _e47 = dr_valeARCH_FRAG_frag_vMat_1;
    m = i32((_e47 + 0.5f));
    let _e52 = dr_valeARCH_FRAG_frag_vNormal_1;
    N_6 = normalize(_e52);
    let _e55 = dr_valeARCH_FRAG_frag_vWorld_1;
    let _e56 = dr_valeARCH_FRAG_frag_global.cameraPosition;
    dist = distance(_e55, _e56);
    let _e59 = dr_valeARCH_FRAG_frag_global.cameraPosition;
    let _e60 = dr_valeARCH_FRAG_frag_vWorld_1;
    let _e62 = dist;
    V_2 = ((_e59 - _e60) / vec3(_e62));
    let _e66 = N_6;
    w_3 = pow(abs(_e66), vec3(5f));
    let _e72 = w_3;
    let _e73 = w_3;
    let _e75 = w_3;
    let _e78 = w_3;
    w_3 = (_e72 / vec3(((_e73.x + _e75.y) + _e78.z)));
    let _e83 = m;
    let _e87 = local[_e83];
    tile = _e87;
    let _e89 = dr_valeARCH_FRAG_frag_vWorld_1;
    let _e90 = tile;
    p_12 = (_e89 / vec3(_e90));
    let _e103 = m;
    layer = f32(_e103);
    let _e106 = m;
    if (_e106 == 0i) {
        local_1 = 4f;
    } else {
        let _e110 = layer;
        local_1 = _e110;
    }
    let _e112 = local_1;
    topLayer = _e112;
    let _e114 = w_3;
    if (_e114.x > 0.02f) {
        {
            let _e118 = p_12;
            uv = _e118.zy;
            let _e121 = uv;
            let _e122 = layer;
            let _e125 = vec3<f32>(_e121.x, _e121.y, _e122);
            let _e126 = uv;
            let _e127 = dpdx(_e126);
            let _e128 = uv;
            let _e129 = dpdy(_e128);
            let _e133 = textureSampleGrad(drTex6, drSampler6, _e125.xy, i32(_e125.z), _e127, _e129);
            a_1 = _e133;
            let _e135 = uv;
            let _e136 = layer;
            let _e139 = vec3<f32>(_e135.x, _e135.y, _e136);
            let _e140 = uv;
            let _e141 = dpdx(_e140);
            let _e142 = uv;
            let _e143 = dpdy(_e142);
            let _e147 = textureSampleGrad(drTex7, drSampler7, _e139.xy, i32(_e139.z), _e141, _e143);
            b = _e147;
            let _e149 = A;
            let _e150 = a_1;
            let _e151 = w_3;
            A = (_e149 + (_e150 * _e151.x));
            let _e155 = B;
            let _e156 = b;
            let _e157 = w_3;
            B = (_e155 + (_e156 * _e157.x));
            let _e161 = b;
            t_1 = ((_e161.xy * 2f) - vec2(1f));
            let _e169 = Nd;
            let _e170 = w_3;
            let _e173 = t_1;
            let _e175 = t_1;
            Nd = (_e169 + (_e170.x * vec3<f32>(0f, _e173.y, _e175.x)));
        }
    }
    let _e180 = w_3;
    if (_e180.z > 0.02f) {
        {
            let _e184 = p_12;
            uv_1 = _e184.xy;
            let _e187 = uv_1;
            let _e188 = layer;
            let _e191 = vec3<f32>(_e187.x, _e187.y, _e188);
            let _e192 = uv_1;
            let _e193 = dpdx(_e192);
            let _e194 = uv_1;
            let _e195 = dpdy(_e194);
            let _e199 = textureSampleGrad(drTex6, drSampler6, _e191.xy, i32(_e191.z), _e193, _e195);
            a_2 = _e199;
            let _e201 = uv_1;
            let _e202 = layer;
            let _e205 = vec3<f32>(_e201.x, _e201.y, _e202);
            let _e206 = uv_1;
            let _e207 = dpdx(_e206);
            let _e208 = uv_1;
            let _e209 = dpdy(_e208);
            let _e213 = textureSampleGrad(drTex7, drSampler7, _e205.xy, i32(_e205.z), _e207, _e209);
            b_1 = _e213;
            let _e215 = A;
            let _e216 = a_2;
            let _e217 = w_3;
            A = (_e215 + (_e216 * _e217.z));
            let _e221 = B;
            let _e222 = b_1;
            let _e223 = w_3;
            B = (_e221 + (_e222 * _e223.z));
            let _e227 = b_1;
            t_2 = ((_e227.xy * 2f) - vec2(1f));
            let _e235 = Nd;
            let _e236 = w_3;
            let _e238 = t_2;
            let _e240 = t_2;
            Nd = (_e235 + (_e236.z * vec3<f32>(_e238.x, _e240.y, 0f)));
        }
    }
    let _e246 = w_3;
    if (_e246.y > 0.02f) {
        {
            let _e250 = p_12;
            let _e252 = m;
            if (_e252 == 0i) {
                local_2 = 0.84f;
            } else {
                local_2 = 1f;
            }
            let _e258 = local_2;
            uv_2 = (_e250.xz * _e258);
            let _e261 = uv_2;
            let _e262 = topLayer;
            let _e265 = vec3<f32>(_e261.x, _e261.y, _e262);
            let _e266 = uv_2;
            let _e267 = dpdx(_e266);
            let _e268 = uv_2;
            let _e269 = dpdy(_e268);
            let _e273 = textureSampleGrad(drTex6, drSampler6, _e265.xy, i32(_e265.z), _e267, _e269);
            a_3 = _e273;
            let _e275 = uv_2;
            let _e276 = topLayer;
            let _e279 = vec3<f32>(_e275.x, _e275.y, _e276);
            let _e280 = uv_2;
            let _e281 = dpdx(_e280);
            let _e282 = uv_2;
            let _e283 = dpdy(_e282);
            let _e287 = textureSampleGrad(drTex7, drSampler7, _e279.xy, i32(_e279.z), _e281, _e283);
            b_2 = _e287;
            let _e289 = A;
            let _e290 = a_3;
            let _e291 = w_3;
            A = (_e289 + (_e290 * _e291.y));
            let _e295 = B;
            let _e296 = b_2;
            let _e297 = w_3;
            B = (_e295 + (_e296 * _e297.y));
            let _e301 = b_2;
            t_3 = ((_e301.xy * 2f) - vec2(1f));
            let _e309 = Nd;
            let _e310 = w_3;
            let _e312 = t_3;
            let _e315 = t_3;
            Nd = (_e309 + (_e310.y * vec3<f32>(_e312.x, 0f, _e315.y)));
        }
    }
    let _e320 = w_3;
    if (_e320.x > 0.02f) {
        let _e324 = w_3;
        local_3 = _e324.x;
    } else {
        local_3 = 0f;
    }
    let _e328 = local_3;
    let _e329 = w_3;
    if (_e329.z > 0.02f) {
        let _e333 = w_3;
        local_4 = _e333.z;
    } else {
        local_4 = 0f;
    }
    let _e337 = local_4;
    let _e339 = w_3;
    if (_e339.y > 0.02f) {
        let _e343 = w_3;
        local_5 = _e343.y;
    } else {
        local_5 = 0f;
    }
    let _e347 = local_5;
    wsum = ((_e328 + _e337) + _e347);
    let _e350 = A;
    let _e351 = wsum;
    A = (_e350 / vec4(_e351));
    let _e354 = B;
    let _e355 = wsum;
    B = (_e354 / vec4(_e355));
    let _e358 = Nd;
    let _e359 = wsum;
    Nd = (_e358 / vec3(_e359));
    let _e362 = N_6;
    let _e363 = Nd;
    Ns = normalize((_e362 + (_e363 * 0.85f)));
    let _e369 = A;
    alb = _e369.xyz;
    let _e372 = B;
    rough_4 = _e372.z;
    let _e377 = B;
    ao_2 = _e377.w;
    let _e380 = m;
    let _e383 = m;
    let _e387 = m;
    let _e391 = m;
    stone = ((((_e380 == 0i) || (_e383 == 1i)) || (_e387 == 4i)) || (_e391 == 5i));
    let _e396 = stone;
    let _e397 = m;
    if (_e396 || (_e397 == 3i)) {
        {
            let _e401 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e403 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e405 = dr_valeARCH_FRAG_frag_terrainHeight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e403.xz);
            above = (_e401.y - _e405);
            let _e408 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e413 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e419 = textureSample(drTex8, drSampler8, ((_e408.xz / vec2(63f)) + vec2((_e413.y * 0.013f))));
            n1_ = _e419;
            let _e421 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e427 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e432 = textureSample(drTex8, drSampler8, vec2<f32>(dot(_e421.xz, vec2<f32>(0.19f, 0.23f)), (_e427.y * 0.021f)));
            n2_ = _e432;
            let _e438 = N_6;
            floorK = (1f - (0.75f * smoothstep(0.5f, 0.9f, _e438.y)));
            let _e447 = above;
            let _e452 = n1_;
            let _e457 = floorK;
            damp = (((1f - smoothstep(0f, 7f, _e447)) * (0.45f + (0.55f * _e452.x))) * _e457);
            let _e462 = n2_;
            let _e466 = N_6;
            streak = ((smoothstep(0.5f, 0.78f, _e462.y) * (1f - abs(_e466.y))) * 0.3f);
            let _e474 = alb;
            let _e483 = n1_;
            alb = (_e474 * mix(vec3<f32>(0.92f, 0.9f, 0.86f), vec3<f32>(1.06f, 1.04f, 1f), vec3(_e483.w)));
            let _e488 = alb;
            let _e490 = streak;
            alb = (_e488 * (1f - _e490));
            let _e493 = alb;
            let _e494 = alb;
            let _e500 = damp;
            alb = mix(_e493, (_e494 * vec3<f32>(0.62f, 0.6f, 0.5f)), vec3((_e500 * 0.7f)));
            let _e507 = n1_;
            let _e509 = damp;
            let _e517 = above;
            let _e523 = floorK;
            moss = (((smoothstep(0.58f, 0.78f, (_e507.y + (_e509 * 0.4f))) * (1f - smoothstep(4f, 26f, _e517))) * 0.7f) * _e523);
            let _e526 = alb;
            let _e532 = n1_;
            let _e536 = moss;
            alb = mix(_e526, (vec3<f32>(0.07f, 0.11f, 0.03f) * (0.6f + _e532.z)), vec3(_e536));
            let _e539 = rough_4;
            let _e541 = moss;
            rough_4 = mix(_e539, 0.95f, _e541);
            let _e543 = ao_2;
            let _e549 = above;
            ao_2 = (_e543 * (1f - (0.35f * (1f - smoothstep(0f, 2.5f, _e549)))));
        }
    }
    let _e555 = m;
    let _e558 = m;
    let _e562 = N_6;
    if (((_e555 == 4i) || (_e558 == 0i)) && (_e562.y > 0.9f)) {
        {
            let _e567 = alb;
            let _e568 = dr_valeARCH_FRAG_frag_luma(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e567);
            tone = (_e568 / 0.5f);
            loop {
                let _e574 = i_1;
                if !((_e574 < 12i)) {
                    break;
                }
                {
                    let _e581 = i_1;
                    let _e583 = dr_valeARCH_FRAG_frag_global.uPlazas[_e581];
                    R_1 = _e583.z;
                    let _e586 = dr_valeARCH_FRAG_frag_vWorld_1;
                    let _e588 = i_1;
                    let _e590 = dr_valeARCH_FRAG_frag_global.uPlazas[_e588];
                    d_5 = (_e586.xz - _e590.xy);
                    let _e594 = d_5;
                    let _e596 = R_1;
                    r_1 = (length(_e594) / max(_e596, 0.001f));
                    let _e601 = R_1;
                    let _e604 = r_1;
                    if ((_e601 <= 0f) || (_e604 > 1f)) {
                        continue;
                    }
                    let _e608 = i_1;
                    let _e610 = dr_valeARCH_FRAG_frag_global.uPlazas[_e608];
                    n_2 = _e610.w;
                    let _e613 = d_5;
                    let _e615 = d_5;
                    a_4 = atan2(_e613.y, _e615.x);
                    let _e620 = dist;
                    let _e623 = R_1;
                    aa = (0.008f + ((_e620 * 0.0022f) / _e623));
                    let _e627 = a_4;
                    let _e628 = n_2;
                    t1_ = (abs((fract(((_e627 * _e628) / 6.2831855f)) - 0.5f)) * 2f);
                    let _e639 = a_4;
                    let _e640 = n_2;
                    t2_ = (abs((fract((((_e639 * _e640) / 6.2831855f) + 0.5f)) - 0.5f)) * 2f);
                    let _e656 = t1_;
                    s1_ = (0.6f * mix(1f, 0.36f, pow(_e656, 0.8f)));
                    let _e665 = t2_;
                    s2_ = (0.41f * mix(1f, 0.45f, pow(_e665, 0.8f)));
                    let _e672 = s1_;
                    let _e673 = aa;
                    let _e675 = s1_;
                    let _e676 = r_1;
                    in1_ = (1f - smoothstep((_e672 - _e673), _e675, _e676));
                    let _e681 = s2_;
                    let _e682 = aa;
                    let _e684 = s2_;
                    let _e685 = r_1;
                    in2_ = (1f - smoothstep((_e681 - _e682), _e684, _e685));
                    let _e691 = aa;
                    let _e693 = r_1;
                    let _e697 = aa;
                    let _e700 = r_1;
                    band = (smoothstep(0.87f, (0.87f + _e691), _e693) * (1f - smoothstep((0.985f - _e697), 0.985f, _e700)));
                    let _e707 = aa;
                    let _e709 = r_1;
                    let _e713 = aa;
                    let _e716 = r_1;
                    ring = (smoothstep(0.655f, (0.655f + _e707), _e709) * (1f - smoothstep((0.7f - _e713), 0.7f, _e716)));
                    let _e723 = aa;
                    let _e726 = r_1;
                    core = (1f - smoothstep((0.1f - _e723), 0.1f, _e726));
                    cream = vec3<f32>(0.86f, 0.81f, 0.72f);
                    rose = vec3<f32>(0.57f, 0.44f, 0.39f);
                    slate = vec3<f32>(0.27f, 0.31f, 0.36f);
                    let _e745 = alb;
                    let _e746 = slate;
                    let _e747 = tone;
                    let _e749 = band;
                    alb = mix(_e745, (_e746 * _e747), vec3((_e749 * 0.8f)));
                    let _e754 = alb;
                    let _e755 = cream;
                    let _e756 = tone;
                    let _e758 = ring;
                    let _e759 = in1_;
                    alb = mix(_e754, (_e755 * _e756), vec3((max(_e758, _e759) * 0.85f)));
                    let _e765 = alb;
                    let _e766 = rose;
                    let _e767 = tone;
                    let _e769 = in2_;
                    alb = mix(_e765, (_e766 * _e767), vec3((_e769 * 0.85f)));
                    let _e774 = alb;
                    let _e775 = slate;
                    let _e776 = tone;
                    let _e778 = core;
                    alb = mix(_e774, (_e775 * _e776), vec3((_e778 * 0.8f)));
                    let _e785 = aa;
                    let _e788 = r_1;
                    let _e789 = s1_;
                    let _e796 = aa;
                    let _e799 = r_1;
                    let _e800 = s2_;
                    let _e808 = aa;
                    let _e811 = r_1;
                    let _e819 = aa;
                    let _e822 = r_1;
                    line = max(max((1f - smoothstep(0f, (_e785 * 1.6f), abs((_e788 - _e789)))), (1f - smoothstep(0f, (_e796 * 1.6f), abs((_e799 - _e800))))), max((1f - smoothstep(0f, (_e808 * 1.6f), abs((_e811 - 0.87f)))), (1f - smoothstep(0f, (_e819 * 1.6f), abs((_e822 - 0.7f))))));
                    let _e831 = alb;
                    let _e834 = line;
                    let _e836 = r_1;
                    alb = (_e831 * (1f - ((0.45f * _e834) * step(_e836, 0.99f))));
                    let _e842 = rough_4;
                    let _e843 = rough_4;
                    let _e846 = in1_;
                    let _e847 = in2_;
                    let _e849 = ring;
                    let _e850 = band;
                    let _e854 = line;
                    rough_4 = mix(_e842, (_e843 * 0.62f), (max(max(_e846, _e847), max(_e849, _e850)) * (1f - _e854)));
                }
                continuing {
                    let _e578 = i_1;
                    i_1 = (_e578 + 1i);
                }
            }
            let _e858 = dist;
            if (_e858 < 34f) {
                {
                    let _e861 = dr_valeARCH_FRAG_frag_vWorld_1;
                    pc = (_e861.xz * 5.5f);
                    let _e866 = pc;
                    pid = floor(_e866);
                    let _e869 = pc;
                    pf = (fract(_e869) - vec2(0.5f));
                    let _e875 = pid;
                    let _e876 = dr_valeARCH_FRAG_frag_hash32_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e875);
                    ph = _e876;
                    let _e880 = dr_valeARCH_FRAG_frag_vWorld_1;
                    let _e886 = textureSampleLevel(drTex8, drSampler8, (_e880.xz / vec2(37f)), 0f);
                    drift = ((smoothstep(0.5f, 0.72f, _e886.z) * 0.75f) + 0.05f);
                    let _e894 = ph;
                    pa = (_e894.z * 6.2832f);
                    let _e899 = pa;
                    let _e901 = pa;
                    let _e904 = pa;
                    let _e906 = pa;
                    let _e911 = pf;
                    let _e912 = ph;
                    pq = (mat2x2<f32>(vec2<f32>(cos(_e899), -(sin(_e901))), vec2<f32>(sin(_e904), cos(_e906))) * (_e911 - ((_e912.xy - vec2(0.5f)) * 0.6f)));
                    let _e923 = pq;
                    pq.x = (_e923.x * 1.75f);
                    let _e930 = pq;
                    let _e934 = pid;
                    let _e938 = dr_valeARCH_FRAG_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, (_e934 + vec2(7.3f)));
                    let _e939 = drift;
                    let _e945 = dist;
                    petal = (((1f - smoothstep(0.1f, 0.13f, length(_e930))) * step(_e938, _e939)) * (1f - smoothstep(22f, 34f, _e945)));
                    let _e950 = alb;
                    let _e959 = ph;
                    let _e963 = petal;
                    alb = mix(_e950, mix(vec3<f32>(0.86f, 0.5f, 0.58f), vec3<f32>(0.93f, 0.8f, 0.82f), vec3(_e959.x)), vec3((_e963 * 0.92f)));
                    let _e968 = rough_4;
                    let _e970 = petal;
                    rough_4 = mix(_e968, 0.8f, _e970);
                }
            }
        }
    }
    let _e972 = m;
    if (_e972 == 2i) {
        metal_2 = 1f;
    }
    let _e976 = m;
    if (_e976 == 7i) {
        metal_2 = 0.6f;
    }
    let _e980 = m;
    let _e983 = m;
    let _e987 = N_6;
    if (((_e980 == 4i) || (_e983 == 0i)) && (_e987.y > 0.9f)) {
        let _e992 = rough_4;
        let _e993 = rough_4;
        let _e997 = N_6;
        let _e998 = V_2;
        rough_4 = mix(_e992, max(_e993, 0.72f), pow((1f - clamp(dot(_e997, _e998), 0f, 1f)), 1.6f));
    }
    let _e1007 = dr_valeARCH_FRAG_frag_vWorld_1;
    let _e1008 = N_6;
    let _e1012 = dr_valeARCH_FRAG_frag_global.uSunDir;
    let _e1016 = dr_valeARCH_FRAG_frag_sunVisibility(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, ((_e1007 + (_e1008 * 0.12f)) + (_e1012 * 0.12f)));
    vis = _e1016;
    let _e1018 = alb;
    let _e1019 = rough_4;
    let _e1020 = metal_2;
    let _e1021 = Ns;
    let _e1022 = V_2;
    let _e1023 = vis;
    let _e1024 = ao_2;
    let _e1026 = dr_valeARCH_FRAG_frag_shadeSurface(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e1018, _e1019, _e1020, _e1021, _e1022, _e1023, _e1024, 0f);
    col_1 = _e1026;
    let _e1028 = col_1;
    let _e1029 = alb;
    let _e1031 = metal_2;
    let _e1034 = dr_valeARCH_FRAG_frag_vWorld_1;
    let _e1035 = Ns;
    let _e1036 = dr_valeARCH_FRAG_frag_lampLight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e1034, _e1035);
    let _e1038 = ao_2;
    col_1 = (_e1028 + (((_e1029 * (1f - _e1031)) * _e1036) * _e1038));
    let _e1041 = m;
    if (_e1041 == 2i) {
        let _e1044 = col_1;
        let _e1045 = col_1;
        let _e1046 = dr_valeARCH_FRAG_frag_luma(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, _e1045);
        col_1 = mix(_e1044, (_e1046 * vec3<f32>(1.45f, 1f, 0.42f)), vec3(0.6f));
    }
    let _e1055 = dr_valeARCH_FRAG_frag_global.uLattice;
    if (_e1055.w > 0.001f) {
        {
            let _e1062 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e1063 = dr_valeARCH_FRAG_frag_global.uLattice;
            let _e1068 = dr_valeARCH_FRAG_frag_global.uLattice;
            on = ((1f - smoothstep(1950f, 2250f, distance(_e1062, _e1063.xyz))) * _e1068.w);
            let _e1072 = col_1;
            let _e1073 = m;
            if (_e1073 == 2i) {
                local_8 = vec3<f32>(5f, 3.5f, 1.5999999f);
            } else {
                let _e1085 = m;
                if (_e1085 == 5i) {
                    local_7 = vec3<f32>(1.6f, 1.248f, 0.71999997f);
                } else {
                    let _e1097 = m;
                    if (_e1097 == 1i) {
                        local_6 = vec3<f32>(0.35f, 0.28f, 0.175f);
                    } else {
                        local_6 = vec3(0f);
                    }
                    let _e1112 = local_6;
                    local_7 = _e1112;
                }
                let _e1114 = local_7;
                local_8 = _e1114;
            }
            let _e1116 = local_8;
            let _e1117 = on;
            col_1 = (_e1072 + (_e1116 * _e1117));
        }
    }
    let _e1120 = m;
    if (_e1120 == 6i) {
        {
            let _e1123 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e1128 = dr_valeARCH_FRAG_frag_vWorld_1;
            let _e1135 = dr_valeARCH_FRAG_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, (floor((_e1123.xz * 0.21f)) + vec2(floor((_e1128.y * 0.09f)))));
            lit = _e1135;
            let _e1137 = col_1;
            let _e1140 = A;
            let _e1147 = dr_valeARCH_FRAG_frag_global.uGlow;
            let _e1151 = lit;
            let _e1156 = lit;
            col_1 = ((_e1137 * 0.5f) + ((((_e1140.xyz * vec3<f32>(1f, 0.7f, 0.4f)) * _e1147) * smoothstep(0.3f, 0.75f, _e1151)) * (0.5f + (0.9f * _e1156))));
        }
    }
    let _e1161 = col_1;
    dr_valeARCH_FRAG_frag_drColor = vec4<f32>(_e1161.x, _e1161.y, _e1161.z, 1f);
    return;
}

fn dr_valeARCH_FRAG_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d_array<f32>, drSampler6: sampler, drTex7: texture_2d_array<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, vWorld: vec3<f32>, vNormal: vec3<f32>, vMat: f32) -> dr_valeARCH_FRAG_frag_FragmentOutput {
    dr_valeARCH_FRAG_frag_vWorld_1 = vWorld;
    dr_valeARCH_FRAG_frag_vNormal_1 = vNormal;
    dr_valeARCH_FRAG_frag_vMat_1 = vMat;
    dr_valeARCH_FRAG_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8);
    let _e81 = dr_valeARCH_FRAG_frag_drColor;
    return dr_valeARCH_FRAG_frag_FragmentOutput(_e81);
}
`},ARCH_VERT:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"aMat",type:"float"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"}],outputs:[{name:"vWorld",type:"vec3",read:"dr_valeARCH_VERT_vertResult.dr_valeARCH_VERT_vert_vWorld"},{name:"vNormal",type:"vec3",read:"dr_valeARCH_VERT_vertResult.dr_valeARCH_VERT_vert_vNormal"},{name:"vMat",type:"float",read:"dr_valeARCH_VERT_vertResult.dr_valeARCH_VERT_vert_vMat"}],wgsl:`fn dr_valeARCH_VERT_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_aMat: f32, in_position: vec3f, in_normal: vec3f) -> vec4f {
dr_valeARCH_VERT_vert_global = dr_valeARCH_VERT_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_valeARCH_VERT_vertResult = dr_valeARCH_VERT_vert_main(in_aMat, in_position, in_normal);
return dr_valeARCH_VERT_vertResult.dr_valeARCH_VERT_vert_gl_Position;
}
var<private> dr_valeARCH_VERT_vertResult: dr_valeARCH_VERT_vert_VertexOutput;
struct dr_valeARCH_VERT_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_valeARCH_VERT_vert_VertexOutput {
    dr_valeARCH_VERT_vert_vWorld: vec3<f32>,
    dr_valeARCH_VERT_vert_vNormal: vec3<f32>,
    dr_valeARCH_VERT_vert_vMat: f32,
    dr_valeARCH_VERT_vert_gl_Position: vec4<f32>,
}

var<private> dr_valeARCH_VERT_vert_aMat_1: f32;
var<private> dr_valeARCH_VERT_vert_position_1: vec3<f32>;
var<private> dr_valeARCH_VERT_vert_normal_1: vec3<f32>;
var<private> dr_valeARCH_VERT_vert_vWorld: vec3<f32>;
var<private> dr_valeARCH_VERT_vert_vNormal: vec3<f32>;
var<private> dr_valeARCH_VERT_vert_vMat: f32;
var<private> dr_valeARCH_VERT_vert_global: dr_valeARCH_VERT_vert_DrInputs;
var<private> dr_valeARCH_VERT_vert_gl_Position: vec4<f32>;

fn dr_valeARCH_VERT_vert_main_1() {
    var w: vec4<f32>;

    let _e12 = dr_valeARCH_VERT_vert_global.modelMatrix;
    let _e13 = dr_valeARCH_VERT_vert_position_1;
    w = (_e12 * vec4<f32>(_e13.x, _e13.y, _e13.z, 1f));
    let _e21 = w;
    dr_valeARCH_VERT_vert_vWorld = _e21.xyz;
    let _e23 = dr_valeARCH_VERT_vert_global.modelMatrix;
    let _e33 = dr_valeARCH_VERT_vert_normal_1;
    dr_valeARCH_VERT_vert_vNormal = normalize((mat3x3<f32>(_e23[0].xyz, _e23[1].xyz, _e23[2].xyz) * _e33));
    let _e36 = dr_valeARCH_VERT_vert_aMat_1;
    dr_valeARCH_VERT_vert_vMat = _e36;
    let _e38 = dr_valeARCH_VERT_vert_global.projectionMatrix;
    let _e39 = dr_valeARCH_VERT_vert_global.viewMatrix;
    let _e41 = w;
    dr_valeARCH_VERT_vert_gl_Position = ((_e38 * _e39) * _e41);
    return;
}

fn dr_valeARCH_VERT_vert_main(aMat: f32, position: vec3<f32>, normal: vec3<f32>) -> dr_valeARCH_VERT_vert_VertexOutput {
    dr_valeARCH_VERT_vert_aMat_1 = aMat;
    dr_valeARCH_VERT_vert_position_1 = position;
    dr_valeARCH_VERT_vert_normal_1 = normal;
    dr_valeARCH_VERT_vert_main_1();
    let _e25 = dr_valeARCH_VERT_vert_vWorld;
    let _e27 = dr_valeARCH_VERT_vert_vNormal;
    let _e29 = dr_valeARCH_VERT_vert_vMat;
    let _e31 = dr_valeARCH_VERT_vert_gl_Position;
    return dr_valeARCH_VERT_vert_VertexOutput(_e25, _e27, _e29, _e31);
}
`},ATMO_BAKE:{uniforms:[{name:"uSunDir",type:"vec3"},{name:"uSunE",type:"vec3"},{name:"uTurbidity",type:"float"},{name:"uMs",type:"float"},{name:"uCamAlt",type:"float"},{name:"uAmbTop",type:"vec3"},{name:"uGroundAlbedo",type:"vec3"}],textures:[],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeATMO_BAKE_frag(arg_uSunDir: vec3f, arg_uSunE: vec3f, arg_uTurbidity: f32, arg_uMs: f32, arg_uCamAlt: f32, arg_uAmbTop: vec3f, arg_uGroundAlbedo: vec3f, in_vUv: vec2f) -> vec4f {
dr_valeATMO_BAKE_frag_global = dr_valeATMO_BAKE_frag_DrInputs(arg_uSunDir, arg_uSunE, arg_uTurbidity, arg_uMs, arg_uCamAlt, arg_uAmbTop, arg_uGroundAlbedo);
let drResult = dr_valeATMO_BAKE_frag_main(in_vUv);
return drResult.dr_valeATMO_BAKE_frag_drColor;
}
struct dr_valeATMO_BAKE_frag_DrInputs {
    uSunDir: vec3<f32>,
    uSunE: vec3<f32>,
    uTurbidity: f32,
    uMs: f32,
    uCamAlt: f32,
    uAmbTop: vec3<f32>,
    uGroundAlbedo: vec3<f32>,
}

struct dr_valeATMO_BAKE_frag_FragmentOutput {
    dr_valeATMO_BAKE_frag_drColor: vec4<f32>,
}

const dr_valeATMO_BAKE_frag_SKY_POW: f32 = 1.7f;
const dr_valeATMO_BAKE_frag_RG: f32 = 6360000f;
const dr_valeATMO_BAKE_frag_RT: f32 = 6460000f;
const dr_valeATMO_BAKE_frag_BETA_R: vec3<f32> = vec3<f32>(0.000005802f, 0.000013558f, 0.0000331f);
const dr_valeATMO_BAKE_frag_BETA_M: f32 = 0.000003996f;
const dr_valeATMO_BAKE_frag_BETA_M_EXT: f32 = 0.00000444f;
const dr_valeATMO_BAKE_frag_BETA_O: vec3<f32> = vec3<f32>(0.00000065f, 0.000001881f, 0.000000085f);
const dr_valeATMO_BAKE_frag_H_R: f32 = 8000f;
const dr_valeATMO_BAKE_frag_H_M: f32 = 1200f;

var<private> dr_valeATMO_BAKE_frag_vUv_1: vec2<f32>;
var<private> dr_valeATMO_BAKE_frag_drColor: vec4<f32>;
var<private> dr_valeATMO_BAKE_frag_global: dr_valeATMO_BAKE_frag_DrInputs;

fn dr_valeATMO_BAKE_frag_remap(v: f32, a: f32, b: f32, c: f32, d: f32) -> f32 {
    var v_1: f32;
    var a_1: f32;
    var b_1: f32;
    var c_1: f32;
    var d_1: f32;

    v_1 = v;
    a_1 = a;
    b_1 = b;
    c_1 = c;
    d_1 = d;
    let _e26 = c_1;
    let _e27 = v_1;
    let _e28 = a_1;
    let _e30 = b_1;
    let _e31 = a_1;
    let _e34 = d_1;
    let _e35 = c_1;
    return (_e26 + (((_e27 - _e28) / (_e30 - _e31)) * (_e34 - _e35)));
}

fn dr_valeATMO_BAKE_frag_remap01_(v_2: f32, a_2: f32, b_2: f32) -> f32 {
    var v_3: f32;
    var a_3: f32;
    var b_3: f32;

    v_3 = v_2;
    a_3 = a_2;
    b_3 = b_2;
    let _e22 = v_3;
    let _e23 = a_3;
    let _e25 = b_3;
    let _e26 = a_3;
    return clamp(((_e22 - _e23) / (_e25 - _e26)), 0f, 1f);
}

fn dr_valeATMO_BAKE_frag_sq(x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e18 = x_1;
    let _e19 = x_1;
    return (_e18 * _e19);
}

fn dr_valeATMO_BAKE_frag_luma(c_2: vec3<f32>) -> f32 {
    var c_3: vec3<f32>;

    c_3 = c_2;
    let _e18 = c_3;
    return dot(_e18, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
}

fn dr_valeATMO_BAKE_frag_hash11_(p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e18 = p_1;
    p_1 = fract((_e18 * 0.1031f));
    let _e22 = p_1;
    let _e23 = p_1;
    p_1 = (_e22 * (_e23 + 33.33f));
    let _e27 = p_1;
    let _e28 = p_1;
    let _e29 = p_1;
    p_1 = (_e27 * (_e28 + _e29));
    let _e32 = p_1;
    return fract(_e32);
}

fn dr_valeATMO_BAKE_frag_hash12_(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e18 = p_3;
    p3_ = fract((vec3<f32>(_e18.xyx) * 0.1031f));
    let _e25 = p3_;
    let _e26 = p3_;
    let _e27 = p3_;
    p3_ = (_e25 + vec3(dot(_e26, (_e27.yzx + vec3(33.33f)))));
    let _e35 = p3_;
    let _e37 = p3_;
    let _e40 = p3_;
    return fract(((_e35.x + _e37.y) * _e40.z));
}

fn dr_valeATMO_BAKE_frag_hash13_(p3_1: vec3<f32>) -> f32 {
    var p3_2: vec3<f32>;

    p3_2 = p3_1;
    let _e18 = p3_2;
    p3_2 = fract((_e18 * 0.1031f));
    let _e22 = p3_2;
    let _e23 = p3_2;
    let _e24 = p3_2;
    p3_2 = (_e22 + vec3(dot(_e23, (_e24.zyx + vec3(31.32f)))));
    let _e32 = p3_2;
    let _e34 = p3_2;
    let _e37 = p3_2;
    return fract(((_e32.x + _e34.y) * _e37.z));
}

fn dr_valeATMO_BAKE_frag_hash22_(p_4: vec2<f32>) -> vec2<f32> {
    var p_5: vec2<f32>;
    var p3_3: vec3<f32>;

    p_5 = p_4;
    let _e18 = p_5;
    p3_3 = fract((vec3<f32>(_e18.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e28 = p3_3;
    let _e29 = p3_3;
    let _e30 = p3_3;
    p3_3 = (_e28 + vec3(dot(_e29, (_e30.yzx + vec3(33.33f)))));
    let _e38 = p3_3;
    let _e40 = p3_3;
    let _e43 = p3_3;
    return fract(((_e38.xx + _e40.yz) * _e43.zy));
}

fn dr_valeATMO_BAKE_frag_hash32_(p_6: vec2<f32>) -> vec3<f32> {
    var p_7: vec2<f32>;
    var p3_4: vec3<f32>;

    p_7 = p_6;
    let _e18 = p_7;
    p3_4 = fract((vec3<f32>(_e18.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e28 = p3_4;
    let _e29 = p3_4;
    let _e30 = p3_4;
    p3_4 = (_e28 + vec3(dot(_e29, (_e30.yxz + vec3(33.33f)))));
    let _e38 = p3_4;
    let _e40 = p3_4;
    let _e43 = p3_4;
    return fract(((_e38.xxy + _e40.yzz) * _e43.zyx));
}

fn dr_valeATMO_BAKE_frag_hash33_(p3_5: vec3<f32>) -> vec3<f32> {
    var p3_6: vec3<f32>;

    p3_6 = p3_5;
    let _e18 = p3_6;
    p3_6 = fract((_e18 * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e25 = p3_6;
    let _e26 = p3_6;
    let _e27 = p3_6;
    p3_6 = (_e25 + vec3(dot(_e26, (_e27.yxz + vec3(33.33f)))));
    let _e35 = p3_6;
    let _e37 = p3_6;
    let _e40 = p3_6;
    return fract(((_e35.xxy + _e37.yxx) * _e40.zyx));
}

fn dr_valeATMO_BAKE_frag_vnoise(p_8: vec2<f32>) -> f32 {
    var p_9: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_9 = p_8;
    let _e18 = p_9;
    i = floor(_e18);
    let _e21 = p_9;
    f = fract(_e21);
    let _e24 = f;
    let _e25 = f;
    let _e27 = f;
    let _e29 = f;
    let _e30 = f;
    u = (((_e24 * _e25) * _e27) * ((_e29 * ((_e30 * 6f) - vec2(15f))) + vec2(10f)));
    let _e42 = i;
    let _e43 = dr_valeATMO_BAKE_frag_hash12_(_e42);
    let _e44 = i;
    let _e51 = dr_valeATMO_BAKE_frag_hash12_((_e44 + vec2<f32>(1f, 0f)));
    let _e52 = u;
    let _e55 = i;
    let _e62 = dr_valeATMO_BAKE_frag_hash12_((_e55 + vec2<f32>(0f, 1f)));
    let _e63 = i;
    let _e70 = dr_valeATMO_BAKE_frag_hash12_((_e63 + vec2<f32>(1f, 1f)));
    let _e71 = u;
    let _e74 = u;
    return mix(mix(_e43, _e51, _e52.x), mix(_e62, _e70, _e71.x), _e74.y);
}

fn dr_valeATMO_BAKE_frag_vnoise3_(p_10: vec3<f32>) -> f32 {
    var p_11: vec3<f32>;
    var i_1: vec3<f32>;
    var f_1: vec3<f32>;
    var u_1: vec3<f32>;

    p_11 = p_10;
    let _e18 = p_11;
    i_1 = floor(_e18);
    let _e21 = p_11;
    f_1 = fract(_e21);
    let _e24 = f_1;
    let _e25 = f_1;
    let _e29 = f_1;
    u_1 = ((_e24 * _e25) * (vec3(3f) - (2f * _e29)));
    let _e35 = i_1;
    let _e36 = dr_valeATMO_BAKE_frag_hash13_(_e35);
    let _e37 = i_1;
    let _e46 = dr_valeATMO_BAKE_frag_hash13_((_e37 + vec3<f32>(1f, 0f, 0f)));
    let _e47 = u_1;
    let _e50 = i_1;
    let _e59 = dr_valeATMO_BAKE_frag_hash13_((_e50 + vec3<f32>(0f, 1f, 0f)));
    let _e60 = i_1;
    let _e69 = dr_valeATMO_BAKE_frag_hash13_((_e60 + vec3<f32>(1f, 1f, 0f)));
    let _e70 = u_1;
    let _e73 = u_1;
    let _e76 = i_1;
    let _e85 = dr_valeATMO_BAKE_frag_hash13_((_e76 + vec3<f32>(0f, 0f, 1f)));
    let _e86 = i_1;
    let _e95 = dr_valeATMO_BAKE_frag_hash13_((_e86 + vec3<f32>(1f, 0f, 1f)));
    let _e96 = u_1;
    let _e99 = i_1;
    let _e108 = dr_valeATMO_BAKE_frag_hash13_((_e99 + vec3<f32>(0f, 1f, 1f)));
    let _e109 = i_1;
    let _e118 = dr_valeATMO_BAKE_frag_hash13_((_e109 + vec3<f32>(1f, 1f, 1f)));
    let _e119 = u_1;
    let _e122 = u_1;
    let _e125 = u_1;
    return mix(mix(mix(_e36, _e46, _e47.x), mix(_e59, _e69, _e70.x), _e73.y), mix(mix(_e85, _e95, _e96.x), mix(_e108, _e118, _e119.x), _e122.y), _e125.z);
}

fn dr_valeATMO_BAKE_frag_fbm2_(p_12: vec2<f32>, oct: i32) -> f32 {
    var p_13: vec2<f32>;
    var oct_1: i32;
    var a_4: f32 = 0.5f;
    var s: f32 = 0f;
    var n: f32 = 0f;
    var r: mat2x2<f32> = mat2x2<f32>(vec2<f32>(0.8f, -0.6f), vec2<f32>(0.6f, 0.8f));
    var i_2: i32 = 0i;

    p_13 = p_12;
    oct_1 = oct;
    loop {
        let _e37 = i_2;
        let _e38 = oct_1;
        if !((_e37 < _e38)) {
            break;
        }
        {
            let _e44 = s;
            let _e45 = a_4;
            let _e46 = p_13;
            let _e47 = dr_valeATMO_BAKE_frag_vnoise(_e46);
            s = (_e44 + (_e45 * _e47));
            let _e50 = n;
            let _e51 = a_4;
            n = (_e50 + _e51);
            let _e53 = r;
            let _e54 = p_13;
            p_13 = (((_e53 * _e54) * 2.03f) + vec2(17.1f));
            let _e61 = a_4;
            a_4 = (_e61 * 0.5f);
        }
        continuing {
            let _e41 = i_2;
            i_2 = (_e41 + 1i);
        }
    }
    let _e64 = s;
    let _e65 = n;
    return (_e64 / _e65);
}

fn dr_valeATMO_BAKE_frag_fbm3_(p_14: vec3<f32>, oct_2: i32) -> f32 {
    var p_15: vec3<f32>;
    var oct_3: i32;
    var a_5: f32 = 0.5f;
    var s_1: f32 = 0f;
    var n_1: f32 = 0f;
    var i_3: i32 = 0i;

    p_15 = p_14;
    oct_3 = oct_2;
    loop {
        let _e28 = i_3;
        let _e29 = oct_3;
        if !((_e28 < _e29)) {
            break;
        }
        {
            let _e35 = s_1;
            let _e36 = a_5;
            let _e37 = p_15;
            let _e38 = dr_valeATMO_BAKE_frag_vnoise3_(_e37);
            s_1 = (_e35 + (_e36 * _e38));
            let _e41 = n_1;
            let _e42 = a_5;
            n_1 = (_e41 + _e42);
            let _e44 = p_15;
            p_15 = ((_e44 * 2.02f) + vec3<f32>(11.3f, 5.7f, 3.1f));
            let _e52 = a_5;
            a_5 = (_e52 * 0.5f);
        }
        continuing {
            let _e32 = i_3;
            i_3 = (_e32 + 1i);
        }
    }
    let _e55 = s_1;
    let _e56 = n_1;
    return (_e55 / _e56);
}

fn dr_valeATMO_BAKE_frag_ign(px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e19 = px_1;
    return fract((52.982918f * fract(dot(_e19, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeATMO_BAKE_frag_srgbToLinear(c_4: vec3<f32>) -> vec3<f32> {
    var c_5: vec3<f32>;

    c_5 = c_4;
    let _e18 = c_5;
    let _e22 = c_5;
    let _e33 = c_5;
    return mix((_e18 / vec3(12.92f)), pow(((_e22 + vec3(0.055f)) / vec3(1.055f)), vec3(2.4f)), step(vec3(0.04045f), _e33));
}

fn dr_valeATMO_BAKE_frag_linearToSrgb(c_6: vec3<f32>) -> vec3<f32> {
    var c_7: vec3<f32>;

    c_7 = c_6;
    let _e18 = c_7;
    c_7 = max(_e18, vec3(0f));
    let _e22 = c_7;
    let _e26 = c_7;
    let _e37 = c_7;
    return mix((_e22 * 12.92f), ((1.055f * pow(_e26, vec3(0.41666666f))) - vec3(0.055f)), step(vec3(0.0031308f), _e37));
}

fn dr_valeATMO_BAKE_frag_dirToSky(d_2: vec3<f32>) -> vec2<f32> {
    var d_3: vec3<f32>;
    var e: f32;
    var t: f32;

    d_3 = d_2;
    let _e19 = d_3;
    e = (asin(clamp(_e19.y, -1f, 1f)) / 1.5707963f);
    let _e29 = e;
    let _e31 = e;
    t = (sign(_e29) * pow(abs(_e31), 0.58823526f));
    let _e39 = d_3;
    let _e41 = d_3;
    let _e48 = t;
    return vec2<f32>(((atan2(_e39.z, _e41.x) * 0.15915494f) + 0.5f), ((_e48 * 0.5f) + 0.5f));
}

fn dr_valeATMO_BAKE_frag_skyToDir(uv: vec2<f32>) -> vec3<f32> {
    var uv_1: vec2<f32>;
    var t_1: f32;
    var e_1: f32;
    var a_6: f32;

    uv_1 = uv;
    let _e19 = uv_1;
    t_1 = ((_e19.y * 2f) - 1f);
    let _e26 = t_1;
    let _e28 = t_1;
    e_1 = ((sign(_e26) * pow(abs(_e28), dr_valeATMO_BAKE_frag_SKY_POW)) * 1.5707963f);
    let _e35 = uv_1;
    a_6 = ((_e35.x - 0.5f) * 6.2831855f);
    let _e42 = e_1;
    let _e44 = a_6;
    let _e47 = e_1;
    let _e49 = e_1;
    let _e51 = a_6;
    return vec3<f32>((cos(_e42) * cos(_e44)), sin(_e47), (cos(_e49) * sin(_e51)));
}

fn dr_valeATMO_BAKE_frag_raySphere(ro: vec3<f32>, rd: vec3<f32>, r_1: f32) -> vec2<f32> {
    var ro_1: vec3<f32>;
    var rd_1: vec3<f32>;
    var r_2: f32;
    var b_4: f32;
    var c_8: f32;
    var d_4: f32;

    ro_1 = ro;
    rd_1 = rd;
    r_2 = r_1;
    let _e31 = ro_1;
    let _e32 = rd_1;
    b_4 = dot(_e31, _e32);
    let _e35 = ro_1;
    let _e36 = ro_1;
    let _e38 = r_2;
    let _e39 = r_2;
    c_8 = (dot(_e35, _e36) - (_e38 * _e39));
    let _e43 = b_4;
    let _e44 = b_4;
    let _e46 = c_8;
    d_4 = ((_e43 * _e44) - _e46);
    let _e49 = d_4;
    if (_e49 < 0f) {
        return vec2<f32>(100000000000000000000f, -100000000000000000000f);
    }
    let _e56 = d_4;
    d_4 = sqrt(_e56);
    let _e58 = b_4;
    let _e60 = d_4;
    let _e62 = b_4;
    let _e64 = d_4;
    return vec2<f32>((-(_e58) - _e60), (-(_e62) + _e64));
}

fn dr_valeATMO_BAKE_frag_atmoDensity(h: f32) -> vec3<f32> {
    var h_1: f32;

    h_1 = h;
    let _e27 = h_1;
    h_1 = max(_e27, 0f);
    let _e30 = h_1;
    let _e34 = h_1;
    let _e40 = h_1;
    return vec3<f32>(exp((-(_e30) / dr_valeATMO_BAKE_frag_H_R)), exp((-(_e34) / dr_valeATMO_BAKE_frag_H_M)), max(0f, (1f - (abs((_e40 - 25000f)) / 15000f))));
}

fn dr_valeATMO_BAKE_frag_atmoExtinction(od: vec3<f32>) -> vec3<f32> {
    var od_1: vec3<f32>;

    od_1 = od;
    let _e27 = od_1;
    let _e30 = od_1;
    let _e35 = od_1;
    return (((dr_valeATMO_BAKE_frag_BETA_R * _e27.x) + vec3((dr_valeATMO_BAKE_frag_BETA_M_EXT * _e30.y))) + (dr_valeATMO_BAKE_frag_BETA_O * _e35.z));
}

fn dr_valeATMO_BAKE_frag_sunOpticalDepth(p_16: vec3<f32>, L: vec3<f32>) -> vec3<f32> {
    var p_17: vec3<f32>;
    var L_1: vec3<f32>;
    var tTop: f32;
    var od_2: vec3<f32> = vec3(0f);
    var prev: f32 = 0f;
    var i_4: i32 = 1i;
    var f_2: f32;
    var t_2: f32;
    var q: vec3<f32>;

    p_17 = p_16;
    L_1 = L;
    let _e29 = p_17;
    let _e30 = L_1;
    let _e31 = dr_valeATMO_BAKE_frag_raySphere(_e29, _e30, dr_valeATMO_BAKE_frag_RT);
    tTop = _e31.y;
    loop {
        let _e41 = i_4;
        if !((_e41 <= 8i)) {
            break;
        }
        {
            let _e48 = i_4;
            f_2 = (f32(_e48) / 8f);
            let _e53 = tTop;
            let _e54 = f_2;
            let _e56 = f_2;
            t_2 = ((_e53 * _e54) * _e56);
            let _e59 = p_17;
            let _e60 = L_1;
            let _e62 = t_2;
            let _e63 = prev;
            q = (_e59 + (_e60 * (0.5f * (_e62 + _e63))));
            let _e69 = od_2;
            let _e70 = q;
            let _e73 = dr_valeATMO_BAKE_frag_atmoDensity((length(_e70) - dr_valeATMO_BAKE_frag_RG));
            let _e74 = t_2;
            let _e75 = prev;
            od_2 = (_e69 + (_e73 * (_e74 - _e75)));
            let _e79 = t_2;
            prev = _e79;
        }
        continuing {
            let _e45 = i_4;
            i_4 = (_e45 + 1i);
        }
    }
    let _e80 = od_2;
    return _e80;
}

fn dr_valeATMO_BAKE_frag_phaseR(mu: f32) -> f32 {
    var mu_1: f32;

    mu_1 = mu;
    let _e29 = mu_1;
    let _e30 = mu_1;
    return (0.0596831f * (1f + (_e29 * _e30)));
}

fn dr_valeATMO_BAKE_frag_phaseHG(mu_2: f32, g: f32) -> f32 {
    var mu_3: f32;
    var g_1: f32;
    var g2_: f32;

    mu_3 = mu_2;
    g_1 = g;
    let _e29 = g_1;
    let _e30 = g_1;
    g2_ = (_e29 * _e30);
    let _e35 = g2_;
    let _e39 = g2_;
    let _e42 = g_1;
    let _e44 = mu_3;
    return ((0.0795775f * (1f - _e35)) / pow(max(((1f + _e39) - ((2f * _e42) * _e44)), 0.0001f), 1.5f));
}

fn dr_valeATMO_BAKE_frag_sunTransmittance(p_18: vec3<f32>) -> vec3<f32> {
    var p_19: vec3<f32>;
    var od_3: vec3<f32>;
    var g_2: vec2<f32>;
    var local: f32;
    var vis: f32;

    p_19 = p_18;
    let _e27 = p_19;
    let _e28 = dr_valeATMO_BAKE_frag_global.uSunDir;
    let _e29 = dr_valeATMO_BAKE_frag_sunOpticalDepth(_e27, _e28);
    od_3 = _e29;
    let _e32 = od_3;
    let _e34 = dr_valeATMO_BAKE_frag_global.uTurbidity;
    od_3.y = (_e32.y * _e34);
    let _e36 = p_19;
    let _e37 = dr_valeATMO_BAKE_frag_global.uSunDir;
    let _e41 = dr_valeATMO_BAKE_frag_raySphere(_e36, _e37, 6359800f);
    g_2 = _e41;
    let _e43 = g_2;
    let _e47 = g_2;
    if ((_e43.x > 0f) && (_e47.x < 10000000000000000000f)) {
        local = 0f;
    } else {
        local = 1f;
    }
    let _e55 = local;
    vis = _e55;
    let _e57 = od_3;
    let _e58 = dr_valeATMO_BAKE_frag_atmoExtinction(_e57);
    let _e61 = vis;
    return (exp(-(_e58)) * _e61);
}

fn dr_valeATMO_BAKE_frag_main_1() {
    var rd_2: vec3<f32>;
    var ro_2: vec3<f32>;
    var tg: vec2<f32>;
    var ground: bool;
    var local_1: f32;
    var tEnd: f32;
    var mu_4: f32;
    var pr: f32;
    var pm: f32;
    var od_4: vec3<f32> = vec3(0f);
    var sum: vec3<f32> = vec3(0f);
    var softL: vec3<f32>;
    var prev_1: f32 = 0f;
    var N: i32 = 24i;
    var i_5: i32 = 1i;
    var f_3: f32;
    var t_3: f32;
    var dt: f32;
    var p_20: vec3<f32>;
    var d_5: vec3<f32>;
    var tv: vec3<f32>;
    var ts: vec3<f32>;
    var odSoft: vec3<f32>;
    var tsSoft: vec3<f32>;
    var scatR: vec3<f32>;
    var scatM: vec3<f32>;
    var gp: vec3<f32>;
    var irr: vec3<f32>;

    let _e25 = dr_valeATMO_BAKE_frag_vUv_1;
    let _e26 = dr_valeATMO_BAKE_frag_skyToDir(_e25);
    rd_2 = _e26;
    let _e29 = dr_valeATMO_BAKE_frag_global.uCamAlt;
    ro_2 = vec3<f32>(0f, (dr_valeATMO_BAKE_frag_RG + _e29), 0f);
    let _e34 = ro_2;
    let _e35 = rd_2;
    let _e36 = dr_valeATMO_BAKE_frag_raySphere(_e34, _e35, dr_valeATMO_BAKE_frag_RG);
    tg = _e36;
    let _e38 = tg;
    let _e42 = tg;
    ground = ((_e38.x > 0f) && (_e42.x < 10000000000000000000f));
    let _e48 = ground;
    if _e48 {
        let _e49 = tg;
        local_1 = _e49.x;
    } else {
        let _e51 = ro_2;
        let _e52 = rd_2;
        let _e53 = dr_valeATMO_BAKE_frag_raySphere(_e51, _e52, dr_valeATMO_BAKE_frag_RT);
        local_1 = _e53.y;
    }
    let _e56 = local_1;
    tEnd = _e56;
    let _e58 = rd_2;
    let _e59 = dr_valeATMO_BAKE_frag_global.uSunDir;
    mu_4 = dot(_e58, _e59);
    let _e62 = mu_4;
    let _e63 = dr_valeATMO_BAKE_frag_phaseR(_e62);
    pr = _e63;
    let _e65 = mu_4;
    let _e67 = dr_valeATMO_BAKE_frag_phaseHG(_e65, 0.8f);
    let _e68 = mu_4;
    let _e70 = dr_valeATMO_BAKE_frag_phaseHG(_e68, 0.35f);
    pm = mix(_e67, _e70, 0.35f);
    let _e80 = dr_valeATMO_BAKE_frag_global.uSunDir;
    softL = normalize((_e80 + vec3<f32>(0f, 0.32f, 0f)));
    loop {
        let _e94 = i_5;
        let _e95 = N;
        if !((_e94 <= _e95)) {
            break;
        }
        {
            let _e101 = i_5;
            let _e103 = N;
            f_3 = (f32(_e101) / f32(_e103));
            let _e107 = tEnd;
            let _e108 = f_3;
            let _e110 = f_3;
            t_3 = ((_e107 * _e108) * _e110);
            let _e113 = t_3;
            let _e114 = prev_1;
            dt = (_e113 - _e114);
            let _e117 = ro_2;
            let _e118 = rd_2;
            let _e120 = t_3;
            let _e121 = prev_1;
            p_20 = (_e117 + (_e118 * (0.5f * (_e120 + _e121))));
            let _e127 = p_20;
            let _e130 = dr_valeATMO_BAKE_frag_atmoDensity((length(_e127) - dr_valeATMO_BAKE_frag_RG));
            d_5 = _e130;
            let _e133 = d_5;
            let _e135 = dr_valeATMO_BAKE_frag_global.uTurbidity;
            d_5.y = (_e133.y * _e135);
            let _e137 = od_4;
            let _e138 = d_5;
            let _e139 = dt;
            od_4 = (_e137 + ((_e138 * _e139) * 0.5f));
            let _e144 = od_4;
            let _e145 = dr_valeATMO_BAKE_frag_atmoExtinction(_e144);
            tv = exp(-(_e145));
            let _e149 = p_20;
            let _e150 = dr_valeATMO_BAKE_frag_sunTransmittance(_e149);
            ts = _e150;
            let _e152 = p_20;
            let _e153 = softL;
            let _e154 = dr_valeATMO_BAKE_frag_sunOpticalDepth(_e152, _e153);
            odSoft = _e154;
            let _e157 = odSoft;
            let _e159 = dr_valeATMO_BAKE_frag_global.uTurbidity;
            odSoft.y = (_e157.y * _e159);
            let _e161 = odSoft;
            let _e162 = dr_valeATMO_BAKE_frag_atmoExtinction(_e161);
            tsSoft = exp(-(_e162));
            let _e166 = d_5;
            scatR = (dr_valeATMO_BAKE_frag_BETA_R * _e166.x);
            let _e170 = d_5;
            scatM = vec3((dr_valeATMO_BAKE_frag_BETA_M * _e170.y));
            let _e175 = sum;
            let _e176 = tv;
            let _e177 = dt;
            let _e179 = dr_valeATMO_BAKE_frag_global.uSunE;
            let _e181 = ts;
            let _e182 = scatR;
            let _e183 = pr;
            let _e185 = scatM;
            let _e186 = pm;
            let _e190 = tsSoft;
            let _e191 = scatR;
            let _e192 = scatM;
            let _e195 = dr_valeATMO_BAKE_frag_global.uMs;
            sum = (_e175 + (((_e176 * _e177) * _e179) * ((_e181 * ((_e182 * _e183) + (_e185 * _e186))) + (((_e190 * (_e191 + _e192)) * _e195) * 0.0795775f))));
            let _e202 = od_4;
            let _e203 = d_5;
            let _e204 = dt;
            od_4 = (_e202 + ((_e203 * _e204) * 0.5f));
            let _e209 = t_3;
            prev_1 = _e209;
        }
        continuing {
            let _e98 = i_5;
            i_5 = (_e98 + 1i);
        }
    }
    let _e210 = ground;
    if _e210 {
        {
            let _e211 = ro_2;
            let _e212 = rd_2;
            let _e213 = tg;
            gp = (_e211 + (_e212 * _e213.x));
            let _e218 = dr_valeATMO_BAKE_frag_global.uSunE;
            let _e219 = gp;
            let _e220 = gp;
            let _e225 = dr_valeATMO_BAKE_frag_sunTransmittance((_e219 + (normalize(_e220) * 30f)));
            let _e227 = dr_valeATMO_BAKE_frag_global.uSunDir;
            let _e232 = dr_valeATMO_BAKE_frag_global.uAmbTop;
            irr = (((_e218 * _e225) * max(_e227.y, 0f)) + (_e232 * 2.2f));
            let _e237 = sum;
            let _e238 = od_4;
            let _e239 = dr_valeATMO_BAKE_frag_atmoExtinction(_e238);
            let _e242 = dr_valeATMO_BAKE_frag_global.uGroundAlbedo;
            let _e244 = irr;
            sum = (_e237 + (((exp(-(_e239)) * _e242) * _e244) / vec3(3.1415927f)));
        }
    }
    let _e250 = sum;
    let _e253 = max(_e250, vec3(0f));
    dr_valeATMO_BAKE_frag_drColor = vec4<f32>(_e253.x, _e253.y, _e253.z, 1f);
    return;
}

fn dr_valeATMO_BAKE_frag_main(vUv: vec2<f32>) -> dr_valeATMO_BAKE_frag_FragmentOutput {
    dr_valeATMO_BAKE_frag_vUv_1 = vUv;
    dr_valeATMO_BAKE_frag_main_1();
    let _e39 = dr_valeATMO_BAKE_frag_drColor;
    return dr_valeATMO_BAKE_frag_FragmentOutput(_e39);
}
`},BLOOM_DOWN:{uniforms:[{name:"uTexel",type:"vec2"},{name:"uFirst",type:"float"}],textures:[{name:"uTex",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeBLOOM_DOWN_frag(arg_uTexel: vec2f, arg_uFirst: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_vUv: vec2f) -> vec4f {
dr_valeBLOOM_DOWN_frag_global = dr_valeBLOOM_DOWN_frag_DrInputs(arg_uTexel, arg_uFirst);
let drResult = dr_valeBLOOM_DOWN_frag_main(drTex0, drSampler0, in_vUv);
return drResult.dr_valeBLOOM_DOWN_frag_drColor;
}
struct dr_valeBLOOM_DOWN_frag_DrInputs {
    uTexel: vec2<f32>,
    uFirst: f32,
}

struct dr_valeBLOOM_DOWN_frag_FragmentOutput {
    dr_valeBLOOM_DOWN_frag_drColor: vec4<f32>,
}

var<private> dr_valeBLOOM_DOWN_frag_vUv_1: vec2<f32>;
var<private> dr_valeBLOOM_DOWN_frag_drColor: vec4<f32>;
var<private> dr_valeBLOOM_DOWN_frag_global: dr_valeBLOOM_DOWN_frag_DrInputs;



fn dr_valeBLOOM_DOWN_frag_remap(drTex0: texture_2d<f32>, drSampler0: sampler, v: f32, a: f32, b: f32, c: f32, d: f32) -> f32 {
    var v_1: f32;
    var a_1: f32;
    var b_1: f32;
    var c_1: f32;
    var d_1: f32;

    v_1 = v;
    a_1 = a;
    b_1 = b;
    c_1 = c;
    d_1 = d;
    let _e18 = c_1;
    let _e19 = v_1;
    let _e20 = a_1;
    let _e22 = b_1;
    let _e23 = a_1;
    let _e26 = d_1;
    let _e27 = c_1;
    return (_e18 + (((_e19 - _e20) / (_e22 - _e23)) * (_e26 - _e27)));
}

fn dr_valeBLOOM_DOWN_frag_remap01_(drTex0: texture_2d<f32>, drSampler0: sampler, v_2: f32, a_2: f32, b_2: f32) -> f32 {
    var v_3: f32;
    var a_3: f32;
    var b_3: f32;

    v_3 = v_2;
    a_3 = a_2;
    b_3 = b_2;
    let _e14 = v_3;
    let _e15 = a_3;
    let _e17 = b_3;
    let _e18 = a_3;
    return clamp(((_e14 - _e15) / (_e17 - _e18)), 0f, 1f);
}

fn dr_valeBLOOM_DOWN_frag_sq(drTex0: texture_2d<f32>, drSampler0: sampler, x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e10 = x_1;
    let _e11 = x_1;
    return (_e10 * _e11);
}

fn dr_valeBLOOM_DOWN_frag_luma(drTex0: texture_2d<f32>, drSampler0: sampler, c_2: vec3<f32>) -> f32 {
    var c_3: vec3<f32>;

    c_3 = c_2;
    let _e10 = c_3;
    return dot(_e10, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
}

fn dr_valeBLOOM_DOWN_frag_hash11_(drTex0: texture_2d<f32>, drSampler0: sampler, p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e10 = p_1;
    p_1 = fract((_e10 * 0.1031f));
    let _e14 = p_1;
    let _e15 = p_1;
    p_1 = (_e14 * (_e15 + 33.33f));
    let _e19 = p_1;
    let _e20 = p_1;
    let _e21 = p_1;
    p_1 = (_e19 * (_e20 + _e21));
    let _e24 = p_1;
    return fract(_e24);
}

fn dr_valeBLOOM_DOWN_frag_hash12_(drTex0: texture_2d<f32>, drSampler0: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e10 = p_3;
    p3_ = fract((vec3<f32>(_e10.xyx) * 0.1031f));
    let _e17 = p3_;
    let _e18 = p3_;
    let _e19 = p3_;
    p3_ = (_e17 + vec3(dot(_e18, (_e19.yzx + vec3(33.33f)))));
    let _e27 = p3_;
    let _e29 = p3_;
    let _e32 = p3_;
    return fract(((_e27.x + _e29.y) * _e32.z));
}

fn dr_valeBLOOM_DOWN_frag_hash13_(drTex0: texture_2d<f32>, drSampler0: sampler, p3_1: vec3<f32>) -> f32 {
    var p3_2: vec3<f32>;

    p3_2 = p3_1;
    let _e10 = p3_2;
    p3_2 = fract((_e10 * 0.1031f));
    let _e14 = p3_2;
    let _e15 = p3_2;
    let _e16 = p3_2;
    p3_2 = (_e14 + vec3(dot(_e15, (_e16.zyx + vec3(31.32f)))));
    let _e24 = p3_2;
    let _e26 = p3_2;
    let _e29 = p3_2;
    return fract(((_e24.x + _e26.y) * _e29.z));
}

fn dr_valeBLOOM_DOWN_frag_hash22_(drTex0: texture_2d<f32>, drSampler0: sampler, p_4: vec2<f32>) -> vec2<f32> {
    var p_5: vec2<f32>;
    var p3_3: vec3<f32>;

    p_5 = p_4;
    let _e10 = p_5;
    p3_3 = fract((vec3<f32>(_e10.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e20 = p3_3;
    let _e21 = p3_3;
    let _e22 = p3_3;
    p3_3 = (_e20 + vec3(dot(_e21, (_e22.yzx + vec3(33.33f)))));
    let _e30 = p3_3;
    let _e32 = p3_3;
    let _e35 = p3_3;
    return fract(((_e30.xx + _e32.yz) * _e35.zy));
}

fn dr_valeBLOOM_DOWN_frag_hash32_(drTex0: texture_2d<f32>, drSampler0: sampler, p_6: vec2<f32>) -> vec3<f32> {
    var p_7: vec2<f32>;
    var p3_4: vec3<f32>;

    p_7 = p_6;
    let _e10 = p_7;
    p3_4 = fract((vec3<f32>(_e10.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e20 = p3_4;
    let _e21 = p3_4;
    let _e22 = p3_4;
    p3_4 = (_e20 + vec3(dot(_e21, (_e22.yxz + vec3(33.33f)))));
    let _e30 = p3_4;
    let _e32 = p3_4;
    let _e35 = p3_4;
    return fract(((_e30.xxy + _e32.yzz) * _e35.zyx));
}

fn dr_valeBLOOM_DOWN_frag_hash33_(drTex0: texture_2d<f32>, drSampler0: sampler, p3_5: vec3<f32>) -> vec3<f32> {
    var p3_6: vec3<f32>;

    p3_6 = p3_5;
    let _e10 = p3_6;
    p3_6 = fract((_e10 * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e17 = p3_6;
    let _e18 = p3_6;
    let _e19 = p3_6;
    p3_6 = (_e17 + vec3(dot(_e18, (_e19.yxz + vec3(33.33f)))));
    let _e27 = p3_6;
    let _e29 = p3_6;
    let _e32 = p3_6;
    return fract(((_e27.xxy + _e29.yxx) * _e32.zyx));
}

fn dr_valeBLOOM_DOWN_frag_vnoise(drTex0: texture_2d<f32>, drSampler0: sampler, p_8: vec2<f32>) -> f32 {
    var p_9: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_9 = p_8;
    let _e10 = p_9;
    i = floor(_e10);
    let _e13 = p_9;
    f = fract(_e13);
    let _e16 = f;
    let _e17 = f;
    let _e19 = f;
    let _e21 = f;
    let _e22 = f;
    u = (((_e16 * _e17) * _e19) * ((_e21 * ((_e22 * 6f) - vec2(15f))) + vec2(10f)));
    let _e34 = i;
    let _e35 = dr_valeBLOOM_DOWN_frag_hash12_(drTex0, drSampler0, _e34);
    let _e36 = i;
    let _e43 = dr_valeBLOOM_DOWN_frag_hash12_(drTex0, drSampler0, (_e36 + vec2<f32>(1f, 0f)));
    let _e44 = u;
    let _e47 = i;
    let _e54 = dr_valeBLOOM_DOWN_frag_hash12_(drTex0, drSampler0, (_e47 + vec2<f32>(0f, 1f)));
    let _e55 = i;
    let _e62 = dr_valeBLOOM_DOWN_frag_hash12_(drTex0, drSampler0, (_e55 + vec2<f32>(1f, 1f)));
    let _e63 = u;
    let _e66 = u;
    return mix(mix(_e35, _e43, _e44.x), mix(_e54, _e62, _e63.x), _e66.y);
}

fn dr_valeBLOOM_DOWN_frag_vnoise3_(drTex0: texture_2d<f32>, drSampler0: sampler, p_10: vec3<f32>) -> f32 {
    var p_11: vec3<f32>;
    var i_1: vec3<f32>;
    var f_1: vec3<f32>;
    var u_1: vec3<f32>;

    p_11 = p_10;
    let _e10 = p_11;
    i_1 = floor(_e10);
    let _e13 = p_11;
    f_1 = fract(_e13);
    let _e16 = f_1;
    let _e17 = f_1;
    let _e21 = f_1;
    u_1 = ((_e16 * _e17) * (vec3(3f) - (2f * _e21)));
    let _e27 = i_1;
    let _e28 = dr_valeBLOOM_DOWN_frag_hash13_(drTex0, drSampler0, _e27);
    let _e29 = i_1;
    let _e38 = dr_valeBLOOM_DOWN_frag_hash13_(drTex0, drSampler0, (_e29 + vec3<f32>(1f, 0f, 0f)));
    let _e39 = u_1;
    let _e42 = i_1;
    let _e51 = dr_valeBLOOM_DOWN_frag_hash13_(drTex0, drSampler0, (_e42 + vec3<f32>(0f, 1f, 0f)));
    let _e52 = i_1;
    let _e61 = dr_valeBLOOM_DOWN_frag_hash13_(drTex0, drSampler0, (_e52 + vec3<f32>(1f, 1f, 0f)));
    let _e62 = u_1;
    let _e65 = u_1;
    let _e68 = i_1;
    let _e77 = dr_valeBLOOM_DOWN_frag_hash13_(drTex0, drSampler0, (_e68 + vec3<f32>(0f, 0f, 1f)));
    let _e78 = i_1;
    let _e87 = dr_valeBLOOM_DOWN_frag_hash13_(drTex0, drSampler0, (_e78 + vec3<f32>(1f, 0f, 1f)));
    let _e88 = u_1;
    let _e91 = i_1;
    let _e100 = dr_valeBLOOM_DOWN_frag_hash13_(drTex0, drSampler0, (_e91 + vec3<f32>(0f, 1f, 1f)));
    let _e101 = i_1;
    let _e110 = dr_valeBLOOM_DOWN_frag_hash13_(drTex0, drSampler0, (_e101 + vec3<f32>(1f, 1f, 1f)));
    let _e111 = u_1;
    let _e114 = u_1;
    let _e117 = u_1;
    return mix(mix(mix(_e28, _e38, _e39.x), mix(_e51, _e61, _e62.x), _e65.y), mix(mix(_e77, _e87, _e88.x), mix(_e100, _e110, _e111.x), _e114.y), _e117.z);
}

fn dr_valeBLOOM_DOWN_frag_fbm2_(drTex0: texture_2d<f32>, drSampler0: sampler, p_12: vec2<f32>, oct: i32) -> f32 {
    var p_13: vec2<f32>;
    var oct_1: i32;
    var a_4: f32 = 0.5f;
    var s: f32 = 0f;
    var n: f32 = 0f;
    var r: mat2x2<f32> = mat2x2<f32>(vec2<f32>(0.8f, -0.6f), vec2<f32>(0.6f, 0.8f));
    var i_2: i32 = 0i;

    p_13 = p_12;
    oct_1 = oct;
    loop {
        let _e29 = i_2;
        let _e30 = oct_1;
        if !((_e29 < _e30)) {
            break;
        }
        {
            let _e36 = s;
            let _e37 = a_4;
            let _e38 = p_13;
            let _e39 = dr_valeBLOOM_DOWN_frag_vnoise(drTex0, drSampler0, _e38);
            s = (_e36 + (_e37 * _e39));
            let _e42 = n;
            let _e43 = a_4;
            n = (_e42 + _e43);
            let _e45 = r;
            let _e46 = p_13;
            p_13 = (((_e45 * _e46) * 2.03f) + vec2(17.1f));
            let _e53 = a_4;
            a_4 = (_e53 * 0.5f);
        }
        continuing {
            let _e33 = i_2;
            i_2 = (_e33 + 1i);
        }
    }
    let _e56 = s;
    let _e57 = n;
    return (_e56 / _e57);
}

fn dr_valeBLOOM_DOWN_frag_fbm3_(drTex0: texture_2d<f32>, drSampler0: sampler, p_14: vec3<f32>, oct_2: i32) -> f32 {
    var p_15: vec3<f32>;
    var oct_3: i32;
    var a_5: f32 = 0.5f;
    var s_1: f32 = 0f;
    var n_1: f32 = 0f;
    var i_3: i32 = 0i;

    p_15 = p_14;
    oct_3 = oct_2;
    loop {
        let _e20 = i_3;
        let _e21 = oct_3;
        if !((_e20 < _e21)) {
            break;
        }
        {
            let _e27 = s_1;
            let _e28 = a_5;
            let _e29 = p_15;
            let _e30 = dr_valeBLOOM_DOWN_frag_vnoise3_(drTex0, drSampler0, _e29);
            s_1 = (_e27 + (_e28 * _e30));
            let _e33 = n_1;
            let _e34 = a_5;
            n_1 = (_e33 + _e34);
            let _e36 = p_15;
            p_15 = ((_e36 * 2.02f) + vec3<f32>(11.3f, 5.7f, 3.1f));
            let _e44 = a_5;
            a_5 = (_e44 * 0.5f);
        }
        continuing {
            let _e24 = i_3;
            i_3 = (_e24 + 1i);
        }
    }
    let _e47 = s_1;
    let _e48 = n_1;
    return (_e47 / _e48);
}

fn dr_valeBLOOM_DOWN_frag_ign(drTex0: texture_2d<f32>, drSampler0: sampler, px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e11 = px_1;
    return fract((52.982918f * fract(dot(_e11, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeBLOOM_DOWN_frag_srgbToLinear(drTex0: texture_2d<f32>, drSampler0: sampler, c_4: vec3<f32>) -> vec3<f32> {
    var c_5: vec3<f32>;

    c_5 = c_4;
    let _e10 = c_5;
    let _e14 = c_5;
    let _e25 = c_5;
    return mix((_e10 / vec3(12.92f)), pow(((_e14 + vec3(0.055f)) / vec3(1.055f)), vec3(2.4f)), step(vec3(0.04045f), _e25));
}

fn dr_valeBLOOM_DOWN_frag_linearToSrgb(drTex0: texture_2d<f32>, drSampler0: sampler, c_6: vec3<f32>) -> vec3<f32> {
    var c_7: vec3<f32>;

    c_7 = c_6;
    let _e10 = c_7;
    c_7 = max(_e10, vec3(0f));
    let _e14 = c_7;
    let _e18 = c_7;
    let _e29 = c_7;
    return mix((_e14 * 12.92f), ((1.055f * pow(_e18, vec3(0.41666666f))) - vec3(0.055f)), step(vec3(0.0031308f), _e29));
}

fn dr_valeBLOOM_DOWN_frag_karis(drTex0: texture_2d<f32>, drSampler0: sampler, c_8: vec3<f32>) -> vec3<f32> {
    var c_9: vec3<f32>;

    c_9 = c_8;
    let _e10 = c_9;
    let _e12 = c_9;
    let _e13 = dr_valeBLOOM_DOWN_frag_luma(drTex0, drSampler0, _e12);
    return (_e10 / vec3((1f + _e13)));
}

fn dr_valeBLOOM_DOWN_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var t: vec2<f32>;
    var a_6: vec3<f32>;
    var b_4: vec3<f32>;
    var c_10: vec3<f32>;
    var d_2: vec3<f32>;
    var e: vec3<f32>;
    var f_2: vec3<f32>;
    var g: vec3<f32>;
    var h: vec3<f32>;
    var i_4: vec3<f32>;
    var j: vec3<f32>;
    var k: vec3<f32>;
    var l: vec3<f32>;
    var m: vec3<f32>;
    var col: vec3<f32>;
    var g0_: vec3<f32>;
    var g1_: vec3<f32>;
    var g2_: vec3<f32>;
    var g3_: vec3<f32>;
    var g4_: vec3<f32>;
    var w0_: f32;
    var w1_: f32;
    var w2_: f32;
    var w3_: f32;
    var w4_: f32;

    let _e8 = dr_valeBLOOM_DOWN_frag_global.uTexel;
    t = _e8;
    let _e10 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e11 = t;
    let _e21 = textureSampleLevel(drTex0, drSampler0, (_e10 + (_e11 * vec2<f32>(-2f, 2f))), 0f);
    a_6 = _e21.xyz;
    let _e24 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e25 = t;
    let _e34 = textureSampleLevel(drTex0, drSampler0, (_e24 + (_e25 * vec2<f32>(0f, 2f))), 0f);
    b_4 = _e34.xyz;
    let _e37 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e38 = t;
    let _e47 = textureSampleLevel(drTex0, drSampler0, (_e37 + (_e38 * vec2<f32>(2f, 2f))), 0f);
    c_10 = _e47.xyz;
    let _e50 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e51 = t;
    let _e61 = textureSampleLevel(drTex0, drSampler0, (_e50 + (_e51 * vec2<f32>(-2f, 0f))), 0f);
    d_2 = _e61.xyz;
    let _e64 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e66 = textureSampleLevel(drTex0, drSampler0, _e64, 0f);
    e = _e66.xyz;
    let _e69 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e70 = t;
    let _e79 = textureSampleLevel(drTex0, drSampler0, (_e69 + (_e70 * vec2<f32>(2f, 0f))), 0f);
    f_2 = _e79.xyz;
    let _e82 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e83 = t;
    let _e94 = textureSampleLevel(drTex0, drSampler0, (_e82 + (_e83 * vec2<f32>(-2f, -2f))), 0f);
    g = _e94.xyz;
    let _e97 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e98 = t;
    let _e108 = textureSampleLevel(drTex0, drSampler0, (_e97 + (_e98 * vec2<f32>(0f, -2f))), 0f);
    h = _e108.xyz;
    let _e111 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e112 = t;
    let _e122 = textureSampleLevel(drTex0, drSampler0, (_e111 + (_e112 * vec2<f32>(2f, -2f))), 0f);
    i_4 = _e122.xyz;
    let _e125 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e126 = t;
    let _e136 = textureSampleLevel(drTex0, drSampler0, (_e125 + (_e126 * vec2<f32>(-1f, 1f))), 0f);
    j = _e136.xyz;
    let _e139 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e140 = t;
    let _e149 = textureSampleLevel(drTex0, drSampler0, (_e139 + (_e140 * vec2<f32>(1f, 1f))), 0f);
    k = _e149.xyz;
    let _e152 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e153 = t;
    let _e164 = textureSampleLevel(drTex0, drSampler0, (_e152 + (_e153 * vec2<f32>(-1f, -1f))), 0f);
    l = _e164.xyz;
    let _e167 = dr_valeBLOOM_DOWN_frag_vUv_1;
    let _e168 = t;
    let _e178 = textureSampleLevel(drTex0, drSampler0, (_e167 + (_e168 * vec2<f32>(1f, -1f))), 0f);
    m = _e178.xyz;
    let _e182 = dr_valeBLOOM_DOWN_frag_global.uFirst;
    if (_e182 > 0.5f) {
        {
            let _e185 = a_6;
            let _e186 = b_4;
            let _e188 = d_2;
            let _e190 = e;
            g0_ = ((((_e185 + _e186) + _e188) + _e190) * 0.25f);
            let _e195 = b_4;
            let _e196 = c_10;
            let _e198 = e;
            let _e200 = f_2;
            g1_ = ((((_e195 + _e196) + _e198) + _e200) * 0.25f);
            let _e205 = d_2;
            let _e206 = e;
            let _e208 = g;
            let _e210 = h;
            g2_ = ((((_e205 + _e206) + _e208) + _e210) * 0.25f);
            let _e215 = e;
            let _e216 = f_2;
            let _e218 = h;
            let _e220 = i_4;
            g3_ = ((((_e215 + _e216) + _e218) + _e220) * 0.25f);
            let _e225 = j;
            let _e226 = k;
            let _e228 = l;
            let _e230 = m;
            g4_ = ((((_e225 + _e226) + _e228) + _e230) * 0.25f);
            let _e237 = g0_;
            let _e238 = dr_valeBLOOM_DOWN_frag_luma(drTex0, drSampler0, _e237);
            w0_ = (1f / (1f + _e238));
            let _e244 = g1_;
            let _e245 = dr_valeBLOOM_DOWN_frag_luma(drTex0, drSampler0, _e244);
            w1_ = (1f / (1f + _e245));
            let _e251 = g2_;
            let _e252 = dr_valeBLOOM_DOWN_frag_luma(drTex0, drSampler0, _e251);
            w2_ = (1f / (1f + _e252));
            let _e258 = g3_;
            let _e259 = dr_valeBLOOM_DOWN_frag_luma(drTex0, drSampler0, _e258);
            w3_ = (1f / (1f + _e259));
            let _e265 = g4_;
            let _e266 = dr_valeBLOOM_DOWN_frag_luma(drTex0, drSampler0, _e265);
            w4_ = (1f / (1f + _e266));
            let _e270 = g0_;
            let _e271 = w0_;
            let _e275 = g1_;
            let _e276 = w1_;
            let _e281 = g2_;
            let _e282 = w2_;
            let _e287 = g3_;
            let _e288 = w3_;
            let _e293 = g4_;
            let _e294 = w4_;
            let _e300 = w0_;
            let _e301 = w1_;
            let _e303 = w2_;
            let _e305 = w3_;
            let _e309 = w4_;
            col = (((((((_e270 * _e271) * 0.125f) + ((_e275 * _e276) * 0.125f)) + ((_e281 * _e282) * 0.125f)) + ((_e287 * _e288) * 0.125f)) + ((_e293 * _e294) * 0.5f)) / vec3(((0.125f * (((_e300 + _e301) + _e303) + _e305)) + (0.5f * _e309))));
        }
    } else {
        {
            let _e314 = e;
            let _e317 = a_6;
            let _e318 = c_10;
            let _e320 = g;
            let _e322 = i_4;
            let _e327 = b_4;
            let _e328 = d_2;
            let _e330 = f_2;
            let _e332 = h;
            let _e337 = j;
            let _e338 = k;
            let _e340 = l;
            let _e342 = m;
            col = ((((_e314 * 0.125f) + ((((_e317 + _e318) + _e320) + _e322) * 0.03125f)) + ((((_e327 + _e328) + _e330) + _e332) * 0.0625f)) + ((((_e337 + _e338) + _e340) + _e342) * 0.125f));
        }
    }
    let _e347 = col;
    let _e350 = max(_e347, vec3(0f));
    dr_valeBLOOM_DOWN_frag_drColor = vec4<f32>(_e350.x, _e350.y, _e350.z, 1f);
    return;
}

fn dr_valeBLOOM_DOWN_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vUv: vec2<f32>) -> dr_valeBLOOM_DOWN_frag_FragmentOutput {
    dr_valeBLOOM_DOWN_frag_vUv_1 = vUv;
    dr_valeBLOOM_DOWN_frag_main_1(drTex0, drSampler0);
    let _e15 = dr_valeBLOOM_DOWN_frag_drColor;
    return dr_valeBLOOM_DOWN_frag_FragmentOutput(_e15);
}
`},BLOOM_UP:{uniforms:[{name:"uTexel",type:"vec2"},{name:"uRadius",type:"float"}],textures:[{name:"uTex",type:"sampler2D"},{name:"uBase",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeBLOOM_UP_frag(arg_uTexel: vec2f, arg_uRadius: f32, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, in_vUv: vec2f) -> vec4f {
dr_valeBLOOM_UP_frag_global = dr_valeBLOOM_UP_frag_DrInputs(arg_uTexel, arg_uRadius);
let drResult = dr_valeBLOOM_UP_frag_main(drTex0, drSampler0, drTex1, drSampler1, in_vUv);
return drResult.dr_valeBLOOM_UP_frag_drColor;
}
struct dr_valeBLOOM_UP_frag_DrInputs {
    uTexel: vec2<f32>,
    uRadius: f32,
}

struct dr_valeBLOOM_UP_frag_FragmentOutput {
    dr_valeBLOOM_UP_frag_drColor: vec4<f32>,
}

var<private> dr_valeBLOOM_UP_frag_vUv_1: vec2<f32>;
var<private> dr_valeBLOOM_UP_frag_drColor: vec4<f32>;
var<private> dr_valeBLOOM_UP_frag_global: dr_valeBLOOM_UP_frag_DrInputs;





fn dr_valeBLOOM_UP_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler) {
    var t: vec2<f32>;
    var s: vec3<f32>;

    let _e10 = dr_valeBLOOM_UP_frag_global.uTexel;
    let _e11 = dr_valeBLOOM_UP_frag_global.uRadius;
    t = (_e10 * _e11);
    let _e14 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e15 = t;
    let _e18 = t;
    let _e23 = textureSampleLevel(drTex0, drSampler0, (_e14 + vec2<f32>(-(_e15.x), _e18.y)), 0f);
    let _e25 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e26 = t;
    let _e28 = t;
    let _e33 = textureSampleLevel(drTex0, drSampler0, (_e25 + vec2<f32>(_e26.x, _e28.y)), 0f);
    let _e36 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e37 = t;
    let _e40 = t;
    let _e46 = textureSampleLevel(drTex0, drSampler0, (_e36 + vec2<f32>(-(_e37.x), -(_e40.y))), 0f);
    let _e49 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e50 = t;
    let _e52 = t;
    let _e58 = textureSampleLevel(drTex0, drSampler0, (_e49 + vec2<f32>(_e50.x, -(_e52.y))), 0f);
    s = (((_e23.xyz + _e33.xyz) + _e46.xyz) + _e58.xyz);
    let _e62 = s;
    let _e64 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e66 = t;
    let _e71 = textureSampleLevel(drTex0, drSampler0, (_e64 + vec2<f32>(0f, _e66.y)), 0f);
    let _e73 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e75 = t;
    let _e81 = textureSampleLevel(drTex0, drSampler0, (_e73 + vec2<f32>(0f, -(_e75.y))), 0f);
    let _e84 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e85 = t;
    let _e91 = textureSampleLevel(drTex0, drSampler0, (_e84 + vec2<f32>(_e85.x, 0f)), 0f);
    let _e94 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e95 = t;
    let _e102 = textureSampleLevel(drTex0, drSampler0, (_e94 + vec2<f32>(-(_e95.x), 0f)), 0f);
    s = (_e62 + (2f * (((_e71.xyz + _e81.xyz) + _e91.xyz) + _e102.xyz)));
    let _e107 = s;
    let _e109 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e111 = textureSampleLevel(drTex0, drSampler0, _e109, 0f);
    s = (_e107 + (4f * _e111.xyz));
    let _e115 = dr_valeBLOOM_UP_frag_vUv_1;
    let _e117 = textureSampleLevel(drTex1, drSampler1, _e115, 0f);
    let _e119 = s;
    let _e123 = (_e117.xyz + (_e119 / vec3(16f)));
    dr_valeBLOOM_UP_frag_drColor = vec4<f32>(_e123.x, _e123.y, _e123.z, 1f);
    return;
}

fn dr_valeBLOOM_UP_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, vUv: vec2<f32>) -> dr_valeBLOOM_UP_frag_FragmentOutput {
    dr_valeBLOOM_UP_frag_vUv_1 = vUv;
    dr_valeBLOOM_UP_frag_main_1(drTex0, drSampler0, drTex1, drSampler1);
    let _e19 = dr_valeBLOOM_UP_frag_drColor;
    return dr_valeBLOOM_UP_frag_FragmentOutput(_e19);
}
`},CLOUD_BAKE:{uniforms:[{name:"uSunDir",type:"vec3"},{name:"uSunE",type:"vec3"},{name:"uTurbidity",type:"float"},{name:"uCamAlt",type:"float"},{name:"uCloudTime",type:"float"},{name:"uWind",type:"vec2"},{name:"uCoverage",type:"float"},{name:"uDensity",type:"float"},{name:"uSeed",type:"float"},{name:"uAmbTop",type:"vec3"},{name:"uAmbBottom",type:"vec3"},{name:"uSteps",type:"int"},{name:"uCloudTint",type:"vec3"}],textures:[{name:"uNoiseBase",type:"sampler3D"},{name:"uNoiseDetail",type:"sampler3D"},{name:"uWeather",type:"sampler2D"},{name:"uAtmo",type:"sampler2D"}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeCLOUD_BAKE_frag(arg_uSunDir: vec3f, arg_uSunE: vec3f, arg_uTurbidity: f32, arg_uCamAlt: f32, arg_uCloudTime: f32, arg_uWind: vec2f, arg_uCoverage: f32, arg_uDensity: f32, arg_uSeed: f32, arg_uAmbTop: vec3f, arg_uAmbBottom: vec3f, arg_uSteps: i32, arg_uCloudTint: vec3f, drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, in_drWindowXY: vec2f, in_vUv: vec2f) -> vec4f {
dr_valeCLOUD_BAKE_frag_global = dr_valeCLOUD_BAKE_frag_DrInputs(arg_uSunDir, arg_uSunE, arg_uTurbidity, arg_uCamAlt, arg_uCloudTime, arg_uWind, arg_uCoverage, arg_uDensity, arg_uSeed, arg_uAmbTop, arg_uAmbBottom, arg_uSteps, arg_uCloudTint);
let drResult = dr_valeCLOUD_BAKE_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, in_drWindowXY, in_vUv);
return drResult.dr_valeCLOUD_BAKE_frag_drColor;
}
struct dr_valeCLOUD_BAKE_frag_DrInputs {
    uSunDir: vec3<f32>,
    uSunE: vec3<f32>,
    uTurbidity: f32,
    uCamAlt: f32,
    uCloudTime: f32,
    uWind: vec2<f32>,
    uCoverage: f32,
    uDensity: f32,
    uSeed: f32,
    uAmbTop: vec3<f32>,
    uAmbBottom: vec3<f32>,
    uSteps: i32,
    uCloudTint: vec3<f32>,
}

struct dr_valeCLOUD_BAKE_frag_FragmentOutput {
    dr_valeCLOUD_BAKE_frag_drColor: vec4<f32>,
}

const dr_valeCLOUD_BAKE_frag_SKY_POW: f32 = 1.7f;
const dr_valeCLOUD_BAKE_frag_RG: f32 = 6360000f;
const dr_valeCLOUD_BAKE_frag_RT: f32 = 6460000f;
const dr_valeCLOUD_BAKE_frag_BETA_R: vec3<f32> = vec3<f32>(0.000005802f, 0.000013558f, 0.0000331f);
const dr_valeCLOUD_BAKE_frag_BETA_M: f32 = 0.000003996f;
const dr_valeCLOUD_BAKE_frag_BETA_M_EXT: f32 = 0.00000444f;
const dr_valeCLOUD_BAKE_frag_BETA_O: vec3<f32> = vec3<f32>(0.00000065f, 0.000001881f, 0.000000085f);
const dr_valeCLOUD_BAKE_frag_H_R: f32 = 8000f;
const dr_valeCLOUD_BAKE_frag_H_M: f32 = 1200f;
const dr_valeCLOUD_BAKE_frag_CLOUD_POW: f32 = 1.7f;
const dr_valeCLOUD_BAKE_frag_CLOUD_BOTTOM: f32 = 2300f;
const dr_valeCLOUD_BAKE_frag_CLOUD_TOP: f32 = 5200f;
const dr_valeCLOUD_BAKE_frag_INV_2R: f32 = 0.00000007861635f;

var<private> dr_valeCLOUD_BAKE_frag_drWindowXY_1: vec2<f32>;
var<private> dr_valeCLOUD_BAKE_frag_vUv_1: vec2<f32>;
var<private> dr_valeCLOUD_BAKE_frag_drColor: vec4<f32>;
var<private> dr_valeCLOUD_BAKE_frag_global: dr_valeCLOUD_BAKE_frag_DrInputs;









fn dr_valeCLOUD_BAKE_frag_remap(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, v: f32, a: f32, b: f32, c: f32, d: f32) -> f32 {
    var v_1: f32;
    var a_1: f32;
    var b_1: f32;
    var c_1: f32;
    var d_1: f32;

    v_1 = v;
    a_1 = a;
    b_1 = b;
    c_1 = c;
    d_1 = d;
    let _e47 = c_1;
    let _e48 = v_1;
    let _e49 = a_1;
    let _e51 = b_1;
    let _e52 = a_1;
    let _e55 = d_1;
    let _e56 = c_1;
    return (_e47 + (((_e48 - _e49) / (_e51 - _e52)) * (_e55 - _e56)));
}

fn dr_valeCLOUD_BAKE_frag_remap01_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, v_2: f32, a_2: f32, b_2: f32) -> f32 {
    var v_3: f32;
    var a_3: f32;
    var b_3: f32;

    v_3 = v_2;
    a_3 = a_2;
    b_3 = b_2;
    let _e43 = v_3;
    let _e44 = a_3;
    let _e46 = b_3;
    let _e47 = a_3;
    return clamp(((_e43 - _e44) / (_e46 - _e47)), 0f, 1f);
}

fn dr_valeCLOUD_BAKE_frag_sq(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e39 = x_1;
    let _e40 = x_1;
    return (_e39 * _e40);
}

fn dr_valeCLOUD_BAKE_frag_luma(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, c_2: vec3<f32>) -> f32 {
    var c_3: vec3<f32>;

    c_3 = c_2;
    let _e39 = c_3;
    return dot(_e39, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
}

fn dr_valeCLOUD_BAKE_frag_hash11_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e39 = p_1;
    p_1 = fract((_e39 * 0.1031f));
    let _e43 = p_1;
    let _e44 = p_1;
    p_1 = (_e43 * (_e44 + 33.33f));
    let _e48 = p_1;
    let _e49 = p_1;
    let _e50 = p_1;
    p_1 = (_e48 * (_e49 + _e50));
    let _e53 = p_1;
    return fract(_e53);
}

fn dr_valeCLOUD_BAKE_frag_hash12_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e39 = p_3;
    p3_ = fract((vec3<f32>(_e39.xyx) * 0.1031f));
    let _e46 = p3_;
    let _e47 = p3_;
    let _e48 = p3_;
    p3_ = (_e46 + vec3(dot(_e47, (_e48.yzx + vec3(33.33f)))));
    let _e56 = p3_;
    let _e58 = p3_;
    let _e61 = p3_;
    return fract(((_e56.x + _e58.y) * _e61.z));
}

fn dr_valeCLOUD_BAKE_frag_hash13_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p3_1: vec3<f32>) -> f32 {
    var p3_2: vec3<f32>;

    p3_2 = p3_1;
    let _e39 = p3_2;
    p3_2 = fract((_e39 * 0.1031f));
    let _e43 = p3_2;
    let _e44 = p3_2;
    let _e45 = p3_2;
    p3_2 = (_e43 + vec3(dot(_e44, (_e45.zyx + vec3(31.32f)))));
    let _e53 = p3_2;
    let _e55 = p3_2;
    let _e58 = p3_2;
    return fract(((_e53.x + _e55.y) * _e58.z));
}

fn dr_valeCLOUD_BAKE_frag_hash22_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_4: vec2<f32>) -> vec2<f32> {
    var p_5: vec2<f32>;
    var p3_3: vec3<f32>;

    p_5 = p_4;
    let _e39 = p_5;
    p3_3 = fract((vec3<f32>(_e39.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e49 = p3_3;
    let _e50 = p3_3;
    let _e51 = p3_3;
    p3_3 = (_e49 + vec3(dot(_e50, (_e51.yzx + vec3(33.33f)))));
    let _e59 = p3_3;
    let _e61 = p3_3;
    let _e64 = p3_3;
    return fract(((_e59.xx + _e61.yz) * _e64.zy));
}

fn dr_valeCLOUD_BAKE_frag_hash32_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_6: vec2<f32>) -> vec3<f32> {
    var p_7: vec2<f32>;
    var p3_4: vec3<f32>;

    p_7 = p_6;
    let _e39 = p_7;
    p3_4 = fract((vec3<f32>(_e39.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e49 = p3_4;
    let _e50 = p3_4;
    let _e51 = p3_4;
    p3_4 = (_e49 + vec3(dot(_e50, (_e51.yxz + vec3(33.33f)))));
    let _e59 = p3_4;
    let _e61 = p3_4;
    let _e64 = p3_4;
    return fract(((_e59.xxy + _e61.yzz) * _e64.zyx));
}

fn dr_valeCLOUD_BAKE_frag_hash33_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p3_5: vec3<f32>) -> vec3<f32> {
    var p3_6: vec3<f32>;

    p3_6 = p3_5;
    let _e39 = p3_6;
    p3_6 = fract((_e39 * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e46 = p3_6;
    let _e47 = p3_6;
    let _e48 = p3_6;
    p3_6 = (_e46 + vec3(dot(_e47, (_e48.yxz + vec3(33.33f)))));
    let _e56 = p3_6;
    let _e58 = p3_6;
    let _e61 = p3_6;
    return fract(((_e56.xxy + _e58.yxx) * _e61.zyx));
}

fn dr_valeCLOUD_BAKE_frag_vnoise(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_8: vec2<f32>) -> f32 {
    var p_9: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_9 = p_8;
    let _e39 = p_9;
    i = floor(_e39);
    let _e42 = p_9;
    f = fract(_e42);
    let _e45 = f;
    let _e46 = f;
    let _e48 = f;
    let _e50 = f;
    let _e51 = f;
    u = (((_e45 * _e46) * _e48) * ((_e50 * ((_e51 * 6f) - vec2(15f))) + vec2(10f)));
    let _e63 = i;
    let _e64 = dr_valeCLOUD_BAKE_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e63);
    let _e65 = i;
    let _e72 = dr_valeCLOUD_BAKE_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e65 + vec2<f32>(1f, 0f)));
    let _e73 = u;
    let _e76 = i;
    let _e83 = dr_valeCLOUD_BAKE_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e76 + vec2<f32>(0f, 1f)));
    let _e84 = i;
    let _e91 = dr_valeCLOUD_BAKE_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e84 + vec2<f32>(1f, 1f)));
    let _e92 = u;
    let _e95 = u;
    return mix(mix(_e64, _e72, _e73.x), mix(_e83, _e91, _e92.x), _e95.y);
}

fn dr_valeCLOUD_BAKE_frag_vnoise3_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_10: vec3<f32>) -> f32 {
    var p_11: vec3<f32>;
    var i_1: vec3<f32>;
    var f_1: vec3<f32>;
    var u_1: vec3<f32>;

    p_11 = p_10;
    let _e39 = p_11;
    i_1 = floor(_e39);
    let _e42 = p_11;
    f_1 = fract(_e42);
    let _e45 = f_1;
    let _e46 = f_1;
    let _e50 = f_1;
    u_1 = ((_e45 * _e46) * (vec3(3f) - (2f * _e50)));
    let _e56 = i_1;
    let _e57 = dr_valeCLOUD_BAKE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e56);
    let _e58 = i_1;
    let _e67 = dr_valeCLOUD_BAKE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e58 + vec3<f32>(1f, 0f, 0f)));
    let _e68 = u_1;
    let _e71 = i_1;
    let _e80 = dr_valeCLOUD_BAKE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e71 + vec3<f32>(0f, 1f, 0f)));
    let _e81 = i_1;
    let _e90 = dr_valeCLOUD_BAKE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e81 + vec3<f32>(1f, 1f, 0f)));
    let _e91 = u_1;
    let _e94 = u_1;
    let _e97 = i_1;
    let _e106 = dr_valeCLOUD_BAKE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e97 + vec3<f32>(0f, 0f, 1f)));
    let _e107 = i_1;
    let _e116 = dr_valeCLOUD_BAKE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e107 + vec3<f32>(1f, 0f, 1f)));
    let _e117 = u_1;
    let _e120 = i_1;
    let _e129 = dr_valeCLOUD_BAKE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e120 + vec3<f32>(0f, 1f, 1f)));
    let _e130 = i_1;
    let _e139 = dr_valeCLOUD_BAKE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e130 + vec3<f32>(1f, 1f, 1f)));
    let _e140 = u_1;
    let _e143 = u_1;
    let _e146 = u_1;
    return mix(mix(mix(_e57, _e67, _e68.x), mix(_e80, _e90, _e91.x), _e94.y), mix(mix(_e106, _e116, _e117.x), mix(_e129, _e139, _e140.x), _e143.y), _e146.z);
}

fn dr_valeCLOUD_BAKE_frag_fbm2_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_12: vec2<f32>, oct: i32) -> f32 {
    var p_13: vec2<f32>;
    var oct_1: i32;
    var a_4: f32 = 0.5f;
    var s: f32 = 0f;
    var n: f32 = 0f;
    var r: mat2x2<f32> = mat2x2<f32>(vec2<f32>(0.8f, -0.6f), vec2<f32>(0.6f, 0.8f));
    var i_2: i32 = 0i;

    p_13 = p_12;
    oct_1 = oct;
    loop {
        let _e58 = i_2;
        let _e59 = oct_1;
        if !((_e58 < _e59)) {
            break;
        }
        {
            let _e65 = s;
            let _e66 = a_4;
            let _e67 = p_13;
            let _e68 = dr_valeCLOUD_BAKE_frag_vnoise(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e67);
            s = (_e65 + (_e66 * _e68));
            let _e71 = n;
            let _e72 = a_4;
            n = (_e71 + _e72);
            let _e74 = r;
            let _e75 = p_13;
            p_13 = (((_e74 * _e75) * 2.03f) + vec2(17.1f));
            let _e82 = a_4;
            a_4 = (_e82 * 0.5f);
        }
        continuing {
            let _e62 = i_2;
            i_2 = (_e62 + 1i);
        }
    }
    let _e85 = s;
    let _e86 = n;
    return (_e85 / _e86);
}

fn dr_valeCLOUD_BAKE_frag_fbm3_(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_14: vec3<f32>, oct_2: i32) -> f32 {
    var p_15: vec3<f32>;
    var oct_3: i32;
    var a_5: f32 = 0.5f;
    var s_1: f32 = 0f;
    var n_1: f32 = 0f;
    var i_3: i32 = 0i;

    p_15 = p_14;
    oct_3 = oct_2;
    loop {
        let _e49 = i_3;
        let _e50 = oct_3;
        if !((_e49 < _e50)) {
            break;
        }
        {
            let _e56 = s_1;
            let _e57 = a_5;
            let _e58 = p_15;
            let _e59 = dr_valeCLOUD_BAKE_frag_vnoise3_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e58);
            s_1 = (_e56 + (_e57 * _e59));
            let _e62 = n_1;
            let _e63 = a_5;
            n_1 = (_e62 + _e63);
            let _e65 = p_15;
            p_15 = ((_e65 * 2.02f) + vec3<f32>(11.3f, 5.7f, 3.1f));
            let _e73 = a_5;
            a_5 = (_e73 * 0.5f);
        }
        continuing {
            let _e53 = i_3;
            i_3 = (_e53 + 1i);
        }
    }
    let _e76 = s_1;
    let _e77 = n_1;
    return (_e76 / _e77);
}

fn dr_valeCLOUD_BAKE_frag_ign(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e40 = px_1;
    return fract((52.982918f * fract(dot(_e40, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeCLOUD_BAKE_frag_srgbToLinear(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, c_4: vec3<f32>) -> vec3<f32> {
    var c_5: vec3<f32>;

    c_5 = c_4;
    let _e39 = c_5;
    let _e43 = c_5;
    let _e54 = c_5;
    return mix((_e39 / vec3(12.92f)), pow(((_e43 + vec3(0.055f)) / vec3(1.055f)), vec3(2.4f)), step(vec3(0.04045f), _e54));
}

fn dr_valeCLOUD_BAKE_frag_linearToSrgb(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, c_6: vec3<f32>) -> vec3<f32> {
    var c_7: vec3<f32>;

    c_7 = c_6;
    let _e39 = c_7;
    c_7 = max(_e39, vec3(0f));
    let _e43 = c_7;
    let _e47 = c_7;
    let _e58 = c_7;
    return mix((_e43 * 12.92f), ((1.055f * pow(_e47, vec3(0.41666666f))) - vec3(0.055f)), step(vec3(0.0031308f), _e58));
}

fn dr_valeCLOUD_BAKE_frag_dirToSky(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, d_2: vec3<f32>) -> vec2<f32> {
    var d_3: vec3<f32>;
    var e: f32;
    var t: f32;

    d_3 = d_2;
    let _e40 = d_3;
    e = (asin(clamp(_e40.y, -1f, 1f)) / 1.5707963f);
    let _e50 = e;
    let _e52 = e;
    t = (sign(_e50) * pow(abs(_e52), 0.58823526f));
    let _e60 = d_3;
    let _e62 = d_3;
    let _e69 = t;
    return vec2<f32>(((atan2(_e60.z, _e62.x) * 0.15915494f) + 0.5f), ((_e69 * 0.5f) + 0.5f));
}

fn dr_valeCLOUD_BAKE_frag_skyToDir(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, uv: vec2<f32>) -> vec3<f32> {
    var uv_1: vec2<f32>;
    var t_1: f32;
    var e_1: f32;
    var a_6: f32;

    uv_1 = uv;
    let _e40 = uv_1;
    t_1 = ((_e40.y * 2f) - 1f);
    let _e47 = t_1;
    let _e49 = t_1;
    e_1 = ((sign(_e47) * pow(abs(_e49), dr_valeCLOUD_BAKE_frag_SKY_POW)) * 1.5707963f);
    let _e56 = uv_1;
    a_6 = ((_e56.x - 0.5f) * 6.2831855f);
    let _e63 = e_1;
    let _e65 = a_6;
    let _e68 = e_1;
    let _e70 = e_1;
    let _e72 = a_6;
    return vec3<f32>((cos(_e63) * cos(_e65)), sin(_e68), (cos(_e70) * sin(_e72)));
}

fn dr_valeCLOUD_BAKE_frag_raySphere(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, ro: vec3<f32>, rd: vec3<f32>, r_1: f32) -> vec2<f32> {
    var ro_1: vec3<f32>;
    var rd_1: vec3<f32>;
    var r_2: f32;
    var b_4: f32;
    var c_8: f32;
    var d_4: f32;

    ro_1 = ro;
    rd_1 = rd;
    r_2 = r_1;
    let _e52 = ro_1;
    let _e53 = rd_1;
    b_4 = dot(_e52, _e53);
    let _e56 = ro_1;
    let _e57 = ro_1;
    let _e59 = r_2;
    let _e60 = r_2;
    c_8 = (dot(_e56, _e57) - (_e59 * _e60));
    let _e64 = b_4;
    let _e65 = b_4;
    let _e67 = c_8;
    d_4 = ((_e64 * _e65) - _e67);
    let _e70 = d_4;
    if (_e70 < 0f) {
        return vec2<f32>(100000000000000000000f, -100000000000000000000f);
    }
    let _e77 = d_4;
    d_4 = sqrt(_e77);
    let _e79 = b_4;
    let _e81 = d_4;
    let _e83 = b_4;
    let _e85 = d_4;
    return vec2<f32>((-(_e79) - _e81), (-(_e83) + _e85));
}

fn dr_valeCLOUD_BAKE_frag_atmoDensity(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, h: f32) -> vec3<f32> {
    var h_1: f32;

    h_1 = h;
    let _e48 = h_1;
    h_1 = max(_e48, 0f);
    let _e51 = h_1;
    let _e55 = h_1;
    let _e61 = h_1;
    return vec3<f32>(exp((-(_e51) / dr_valeCLOUD_BAKE_frag_H_R)), exp((-(_e55) / dr_valeCLOUD_BAKE_frag_H_M)), max(0f, (1f - (abs((_e61 - 25000f)) / 15000f))));
}

fn dr_valeCLOUD_BAKE_frag_atmoExtinction(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, od: vec3<f32>) -> vec3<f32> {
    var od_1: vec3<f32>;

    od_1 = od;
    let _e48 = od_1;
    let _e51 = od_1;
    let _e56 = od_1;
    return (((dr_valeCLOUD_BAKE_frag_BETA_R * _e48.x) + vec3((dr_valeCLOUD_BAKE_frag_BETA_M_EXT * _e51.y))) + (dr_valeCLOUD_BAKE_frag_BETA_O * _e56.z));
}

fn dr_valeCLOUD_BAKE_frag_sunOpticalDepth(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_16: vec3<f32>, L: vec3<f32>) -> vec3<f32> {
    var p_17: vec3<f32>;
    var L_1: vec3<f32>;
    var tTop: f32;
    var od_2: vec3<f32> = vec3(0f);
    var prev: f32 = 0f;
    var i_4: i32 = 1i;
    var f_2: f32;
    var t_2: f32;
    var q: vec3<f32>;

    p_17 = p_16;
    L_1 = L;
    let _e50 = p_17;
    let _e51 = L_1;
    let _e52 = dr_valeCLOUD_BAKE_frag_raySphere(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e50, _e51, dr_valeCLOUD_BAKE_frag_RT);
    tTop = _e52.y;
    loop {
        let _e62 = i_4;
        if !((_e62 <= 8i)) {
            break;
        }
        {
            let _e69 = i_4;
            f_2 = (f32(_e69) / 8f);
            let _e74 = tTop;
            let _e75 = f_2;
            let _e77 = f_2;
            t_2 = ((_e74 * _e75) * _e77);
            let _e80 = p_17;
            let _e81 = L_1;
            let _e83 = t_2;
            let _e84 = prev;
            q = (_e80 + (_e81 * (0.5f * (_e83 + _e84))));
            let _e90 = od_2;
            let _e91 = q;
            let _e94 = dr_valeCLOUD_BAKE_frag_atmoDensity(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (length(_e91) - dr_valeCLOUD_BAKE_frag_RG));
            let _e95 = t_2;
            let _e96 = prev;
            od_2 = (_e90 + (_e94 * (_e95 - _e96)));
            let _e100 = t_2;
            prev = _e100;
        }
        continuing {
            let _e66 = i_4;
            i_4 = (_e66 + 1i);
        }
    }
    let _e101 = od_2;
    return _e101;
}

fn dr_valeCLOUD_BAKE_frag_phaseR(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, mu: f32) -> f32 {
    var mu_1: f32;

    mu_1 = mu;
    let _e50 = mu_1;
    let _e51 = mu_1;
    return (0.0596831f * (1f + (_e50 * _e51)));
}

fn dr_valeCLOUD_BAKE_frag_phaseHG(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, mu_2: f32, g: f32) -> f32 {
    var mu_3: f32;
    var g_1: f32;
    var g2_: f32;

    mu_3 = mu_2;
    g_1 = g;
    let _e50 = g_1;
    let _e51 = g_1;
    g2_ = (_e50 * _e51);
    let _e56 = g2_;
    let _e60 = g2_;
    let _e63 = g_1;
    let _e65 = mu_3;
    return ((0.0795775f * (1f - _e56)) / pow(max(((1f + _e60) - ((2f * _e63) * _e65)), 0.0001f), 1.5f));
}

fn dr_valeCLOUD_BAKE_frag_sunTransmittance(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_18: vec3<f32>) -> vec3<f32> {
    var p_19: vec3<f32>;
    var od_3: vec3<f32>;
    var g_2: vec2<f32>;
    var local: f32;
    var vis: f32;

    p_19 = p_18;
    let _e48 = p_19;
    let _e49 = dr_valeCLOUD_BAKE_frag_global.uSunDir;
    let _e50 = dr_valeCLOUD_BAKE_frag_sunOpticalDepth(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e48, _e49);
    od_3 = _e50;
    let _e53 = od_3;
    let _e55 = dr_valeCLOUD_BAKE_frag_global.uTurbidity;
    od_3.y = (_e53.y * _e55);
    let _e57 = p_19;
    let _e58 = dr_valeCLOUD_BAKE_frag_global.uSunDir;
    let _e62 = dr_valeCLOUD_BAKE_frag_raySphere(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e57, _e58, 6359800f);
    g_2 = _e62;
    let _e64 = g_2;
    let _e68 = g_2;
    if ((_e64.x > 0f) && (_e68.x < 10000000000000000000f)) {
        local = 0f;
    } else {
        local = 1f;
    }
    let _e76 = local;
    vis = _e76;
    let _e78 = od_3;
    let _e79 = dr_valeCLOUD_BAKE_frag_atmoExtinction(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e78);
    let _e82 = vis;
    return (exp(-(_e79)) * _e82);
}

fn dr_valeCLOUD_BAKE_frag_dirToCloudUv(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, d_5: vec3<f32>) -> vec2<f32> {
    var d_6: vec3<f32>;
    var e_2: f32;

    d_6 = d_5;
    let _e49 = d_6;
    e_2 = (asin(clamp(_e49.y, 0f, 1f)) / 1.5707963f);
    let _e58 = d_6;
    let _e60 = d_6;
    let _e67 = e_2;
    return vec2<f32>(((atan2(_e58.z, _e60.x) * 0.15915494f) + 0.5f), pow(_e67, 0.58823526f));
}

fn dr_valeCLOUD_BAKE_frag_cloudUvToDir(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, uv_2: vec2<f32>) -> vec3<f32> {
    var uv_3: vec2<f32>;
    var e_3: f32;
    var a_7: f32;

    uv_3 = uv_2;
    let _e49 = uv_3;
    e_3 = (pow(_e49.y, dr_valeCLOUD_BAKE_frag_CLOUD_POW) * 1.5707963f);
    let _e55 = uv_3;
    a_7 = ((_e55.x - 0.5f) * 6.2831855f);
    let _e62 = e_3;
    let _e64 = a_7;
    let _e67 = e_3;
    let _e69 = e_3;
    let _e71 = a_7;
    return vec3<f32>((cos(_e62) * cos(_e64)), sin(_e67), (cos(_e69) * sin(_e71)));
}

fn dr_valeCLOUD_BAKE_frag_altOf(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_20: vec3<f32>) -> f32 {
    var p_21: vec3<f32>;

    p_21 = p_20;
    let _e52 = p_21;
    let _e54 = p_21;
    let _e56 = p_21;
    return (_e52.y + (dot(_e54.xz, _e56.xz) * dr_valeCLOUD_BAKE_frag_INV_2R));
}

fn dr_valeCLOUD_BAKE_frag_shellT(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, rd_2: vec3<f32>, h_2: f32) -> f32 {
    var rd_3: vec3<f32>;
    var h_3: f32;
    var a_8: f32;
    var c_9: f32;

    rd_3 = rd_2;
    h_3 = h_2;
    let _e55 = rd_3;
    let _e57 = rd_3;
    a_8 = ((1f - (_e55.y * _e57.y)) * dr_valeCLOUD_BAKE_frag_INV_2R);
    let _e63 = dr_valeCLOUD_BAKE_frag_global.uCamAlt;
    let _e64 = h_3;
    c_9 = (_e63 - _e64);
    let _e67 = a_8;
    if (_e67 < 0.000000000001f) {
        let _e70 = c_9;
        let _e72 = rd_3;
        return (-(_e70) / max(_e72.y, 0.00001f));
    }
    let _e77 = rd_3;
    let _e80 = rd_3;
    let _e82 = rd_3;
    let _e86 = a_8;
    let _e88 = c_9;
    let _e96 = a_8;
    return ((-(_e77.y) + sqrt(max(((_e80.y * _e82.y) - ((4f * _e86) * _e88)), 0f))) / (2f * _e96));
}

fn dr_valeCLOUD_BAKE_frag_cloudDensity(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, p_22: vec3<f32>, detail: bool) -> f32 {
    var p_23: vec3<f32>;
    var detail_1: bool;
    var h_4: f32;
    var wp: vec3<f32>;
    var w: vec2<f32>;
    var cov: f32;
    var cs: f32;
    var topH: f32;
    var hg: f32;
    var base: f32;
    var d_7: f32;
    var hf: f32;
    var m: f32;

    p_23 = p_22;
    detail_1 = detail;
    let _e54 = p_23;
    let _e55 = dr_valeCLOUD_BAKE_frag_altOf(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e54);
    h_4 = ((_e55 - dr_valeCLOUD_BAKE_frag_CLOUD_BOTTOM) / 2900f);
    let _e62 = h_4;
    let _e65 = h_4;
    if ((_e62 <= 0f) || (_e65 >= 1f)) {
        return 0f;
    }
    let _e70 = p_23;
    let _e72 = dr_valeCLOUD_BAKE_frag_global.uWind;
    let _e74 = dr_valeCLOUD_BAKE_frag_global.uCloudTime;
    let _e77 = p_23;
    let _e79 = p_23;
    let _e81 = dr_valeCLOUD_BAKE_frag_global.uWind;
    let _e83 = dr_valeCLOUD_BAKE_frag_global.uCloudTime;
    wp = vec3<f32>((_e70.x + (_e72.x * _e74)), _e77.y, (_e79.z + (_e81.y * _e83)));
    let _e88 = wp;
    let _e94 = textureSampleLevel(drTex2, drSampler2, (_e88.xz / vec2(104000f)), 0f);
    w = _e94.xy;
    let _e97 = w;
    let _e100 = dr_valeCLOUD_BAKE_frag_global.uCoverage;
    let _e103 = dr_valeCLOUD_BAKE_frag_global.uCoverage;
    cov = clamp(((_e97.x - (1f - _e100)) / _e103), 0f, 1f);
    let _e109 = p_23;
    let _e111 = p_23;
    let _e113 = dr_valeCLOUD_BAKE_frag_global.uCamAlt;
    let _e115 = p_23;
    let _e119 = dr_valeCLOUD_BAKE_frag_global.uSunDir;
    cs = dot(normalize(vec3<f32>(_e109.x, (_e111.y - _e113), _e115.z)), _e119);
    let _e122 = cov;
    let _e128 = cs;
    cov = (_e122 * mix(0.25f, 1f, (1f - smoothstep(0.982f, 0.9972f, _e128))));
    let _e133 = cov;
    if (_e133 <= 0.01f) {
        return 0f;
    }
    let _e141 = cov;
    let _e145 = w;
    topH = mix(0.28f, 1f, (smoothstep(0.2f, 0.85f, _e141) * (0.55f + (0.45f * _e145.y))));
    let _e154 = h_4;
    let _e157 = topH;
    let _e160 = topH;
    let _e161 = h_4;
    hg = (smoothstep(0f, 0.07f, _e154) * (1f - smoothstep((_e157 * 0.5f), _e160, _e161)));
    let _e166 = wp;
    let _e172 = textureSampleLevel(drTex0, drSampler0, (_e166 * 0.00012195122f), 0f);
    let _e174 = hg;
    base = (_e172.x * _e174);
    let _e177 = base;
    let _e179 = cov;
    let _e182 = cov;
    let _e187 = cov;
    d_7 = (clamp(((_e177 - (1f - _e179)) / _e182), 0f, 1f) * _e187);
    let _e190 = d_7;
    if (_e190 <= 0f) {
        return 0f;
    }
    let _e194 = detail_1;
    if _e194 {
        {
            let _e195 = wp;
            let _e200 = dr_valeCLOUD_BAKE_frag_global.uCloudTime;
            let _e206 = textureSampleLevel(drTex1, drSampler1, ((_e195 * 0.00066666666f) + vec3((_e200 * 0.004f))), 0f);
            hf = _e206.x;
            let _e209 = hf;
            let _e211 = hf;
            let _e213 = h_4;
            m = mix(_e209, (1f - _e211), clamp((_e213 * 5f), 0f, 1f));
            let _e221 = d_7;
            let _e222 = m;
            let _e227 = m;
            d_7 = clamp(((_e221 - (_e222 * 0.36f)) / (1f - (_e227 * 0.36f))), 0f, 1f);
        }
    }
    let _e235 = d_7;
    let _e236 = dr_valeCLOUD_BAKE_frag_global.uDensity;
    return (_e235 * _e236);
}

fn dr_valeCLOUD_BAKE_frag_main_1(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler) {
    var rd_4: vec3<f32>;
    var ro_2: vec3<f32>;
    var t0_: f32;
    var t1_: f32;
    var sky: vec3<f32>;
    var jitter: f32;
    var mu_4: f32;
    var phase: f32;
    var pMid: vec3<f32>;
    var sunC: vec3<f32>;
    var T: f32 = 1f;
    var wsum: f32 = 0f;
    var dist: f32 = 0f;
    var L_2: vec3<f32> = vec3(0f);
    var dt: f32;
    var i_5: i32 = 0i;
    var t_3: f32;
    var p_24: vec3<f32>;
    var d_8: f32;
    var h_5: f32;
    var od_4: f32;
    var tl: f32;
    var powder: f32;
    var amb: vec3<f32>;
    var phaseEff: f32;
    var S: vec3<f32>;
    var e_4: f32;
    var local_1: f32;
    var a_9: f32;
    var ts: f32;
    var pc: vec3<f32>;
    var q_1: vec2<f32>;
    var streak: f32;
    var cover: f32;
    var ca: f32;
    var sunHi: vec3<f32>;
    var cc: vec3<f32>;
    var cAer: vec3<f32>;
    var aer: vec3<f32>;
    var cl: vec3<f32>;

    let _e50 = dr_valeCLOUD_BAKE_frag_vUv_1;
    let _e51 = dr_valeCLOUD_BAKE_frag_cloudUvToDir(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e50);
    rd_4 = _e51;
    let _e54 = dr_valeCLOUD_BAKE_frag_global.uCamAlt;
    ro_2 = vec3<f32>(0f, _e54, 0f);
    let _e58 = rd_4;
    let _e59 = dr_valeCLOUD_BAKE_frag_shellT(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e58, dr_valeCLOUD_BAKE_frag_CLOUD_BOTTOM);
    t0_ = _e59;
    let _e61 = rd_4;
    let _e62 = dr_valeCLOUD_BAKE_frag_shellT(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e61, dr_valeCLOUD_BAKE_frag_CLOUD_TOP);
    t1_ = min(_e62, 240000f);
    let _e66 = rd_4;
    let _e67 = dr_valeCLOUD_BAKE_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e66);
    let _e69 = textureSampleLevel(drTex3, drSampler3, _e67, 0f);
    sky = _e69.xyz;
    let _e72 = dr_valeCLOUD_BAKE_frag_drWindowXY_1;
    let _e73 = dr_valeCLOUD_BAKE_frag_global.uSeed;
    let _e76 = dr_valeCLOUD_BAKE_frag_ign(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e72 + vec2(_e73)));
    jitter = _e76;
    let _e78 = rd_4;
    let _e79 = dr_valeCLOUD_BAKE_frag_global.uSunDir;
    mu_4 = dot(_e78, _e79);
    let _e82 = mu_4;
    let _e84 = dr_valeCLOUD_BAKE_frag_phaseHG(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e82, 0.78f);
    let _e85 = mu_4;
    let _e88 = dr_valeCLOUD_BAKE_frag_phaseHG(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e85, -0.25f);
    let _e92 = mu_4;
    let _e94 = dr_valeCLOUD_BAKE_frag_phaseHG(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e92, 0.97f);
    phase = (mix(_e84, _e88, 0.42f) + (0.05f * _e94));
    let _e98 = ro_2;
    let _e99 = rd_4;
    let _e101 = t0_;
    let _e102 = t1_;
    pMid = (_e98 + (_e99 * (0.5f * (_e101 + _e102))));
    let _e108 = dr_valeCLOUD_BAKE_frag_global.uSunE;
    let _e110 = pMid;
    let _e111 = dr_valeCLOUD_BAKE_frag_altOf(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e110);
    let _e115 = dr_valeCLOUD_BAKE_frag_sunTransmittance(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, vec3<f32>(0f, (dr_valeCLOUD_BAKE_frag_RG + _e111), 0f));
    let _e117 = dr_valeCLOUD_BAKE_frag_global.uCloudTint;
    sunC = ((_e108 * _e115) * _e117);
    let _e129 = t1_;
    let _e130 = t0_;
    if (_e129 > _e130) {
        {
            let _e132 = t1_;
            let _e133 = t0_;
            let _e135 = dr_valeCLOUD_BAKE_frag_global.uSteps;
            dt = ((_e132 - _e133) / f32(_e135));
            loop {
                let _e141 = i_5;
                if !((_e141 < 96i)) {
                    break;
                }
                {
                    let _e148 = i_5;
                    let _e149 = dr_valeCLOUD_BAKE_frag_global.uSteps;
                    let _e151 = T;
                    if ((_e148 >= _e149) || (_e151 < 0.015f)) {
                        break;
                    }
                    let _e155 = t0_;
                    let _e156 = i_5;
                    let _e158 = jitter;
                    let _e160 = dt;
                    t_3 = (_e155 + ((f32(_e156) + _e158) * _e160));
                    let _e164 = ro_2;
                    let _e165 = rd_4;
                    let _e166 = t_3;
                    p_24 = (_e164 + (_e165 * _e166));
                    let _e170 = p_24;
                    let _e172 = dr_valeCLOUD_BAKE_frag_cloudDensity(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e170, true);
                    d_8 = _e172;
                    let _e174 = d_8;
                    if (_e174 > 0f) {
                        {
                            let _e177 = p_24;
                            let _e178 = dr_valeCLOUD_BAKE_frag_altOf(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e177);
                            h_5 = clamp(((_e178 - dr_valeCLOUD_BAKE_frag_CLOUD_BOTTOM) / 2900f), 0f, 1f);
                            let _e188 = p_24;
                            let _e189 = dr_valeCLOUD_BAKE_frag_global.uSunDir;
                            let _e194 = dr_valeCLOUD_BAKE_frag_cloudDensity(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e188 + (_e189 * 150f)), false);
                            let _e197 = p_24;
                            let _e198 = dr_valeCLOUD_BAKE_frag_global.uSunDir;
                            let _e203 = dr_valeCLOUD_BAKE_frag_cloudDensity(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e197 + (_e198 * 620f)), false);
                            let _e207 = p_24;
                            let _e208 = dr_valeCLOUD_BAKE_frag_global.uSunDir;
                            let _e213 = dr_valeCLOUD_BAKE_frag_cloudDensity(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e207 + (_e208 * 1900f)), false);
                            od_4 = (((_e194 * 300f) + (_e203 * 800f)) + (_e213 * 1900f));
                            let _e218 = od_4;
                            let _e222 = od_4;
                            tl = max(exp(-(_e218)), (0.62f * exp((-(_e222) * 0.22f))));
                            let _e231 = d_8;
                            powder = (1f - exp((-(_e231) * 190f)));
                            let _e238 = dr_valeCLOUD_BAKE_frag_global.uAmbBottom;
                            let _e239 = dr_valeCLOUD_BAKE_frag_global.uAmbTop;
                            let _e240 = h_5;
                            amb = mix(_e238, _e239, vec3(sqrt(_e240)));
                            let _e245 = phase;
                            let _e250 = phase;
                            let _e252 = tl;
                            phaseEff = (mix(_e245, 0.0796f, 0.56f) + ((0.4f * _e250) * _e252));
                            let _e256 = sunC;
                            let _e257 = tl;
                            let _e259 = phaseEff;
                            let _e262 = powder;
                            let _e268 = amb;
                            let _e270 = d_8;
                            S = ((((((_e256 * _e257) * _e259) * mix(1f, _e262, 0.5f)) * 3.1415927f) + _e268) * _e270);
                            let _e273 = d_8;
                            let _e275 = dt;
                            e_4 = exp((-(_e273) * _e275));
                            let _e279 = L_2;
                            let _e280 = T;
                            let _e281 = S;
                            let _e282 = S;
                            let _e283 = e_4;
                            let _e287 = d_8;
                            L_2 = (_e279 + ((_e280 * (_e281 - (_e282 * _e283))) / vec3(max(_e287, 0.000001f))));
                            let _e293 = wsum;
                            let _e294 = T;
                            let _e296 = e_4;
                            wsum = (_e293 + (_e294 * (1f - _e296)));
                            let _e300 = dist;
                            let _e301 = T;
                            let _e303 = e_4;
                            let _e306 = t_3;
                            dist = (_e300 + ((_e301 * (1f - _e303)) * _e306));
                            let _e309 = T;
                            let _e310 = e_4;
                            T = (_e309 * _e310);
                        }
                    }
                }
                continuing {
                    let _e145 = i_5;
                    i_5 = (_e145 + 1i);
                }
            }
        }
    }
    let _e312 = wsum;
    if (_e312 > 0f) {
        let _e315 = dist;
        let _e316 = wsum;
        local_1 = (_e315 / _e316);
    } else {
        local_1 = 0f;
    }
    let _e320 = local_1;
    dist = _e320;
    let _e322 = T;
    a_9 = (1f - _e322);
    let _e325 = rd_4;
    let _e327 = dr_valeCLOUD_BAKE_frag_shellT(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e325, 9500f);
    ts = _e327;
    let _e329 = ro_2;
    let _e330 = rd_4;
    let _e331 = ts;
    pc = (_e329 + (_e330 * _e331));
    let _e335 = pc;
    let _e337 = dr_valeCLOUD_BAKE_frag_global.uWind;
    let _e338 = dr_valeCLOUD_BAKE_frag_global.uCloudTime;
    q_1 = ((_e335.xz + ((_e337 * _e338) * 2.2f)) / vec2(9000f));
    let _e355 = q_1;
    q_1 = (mat2x2<f32>(vec2<f32>(0.86f, 0.5f), vec2<f32>(-0.5f, 0.86f)) * _e355);
    let _e357 = q_1;
    let _e361 = q_1;
    let _e366 = q_1;
    let _e370 = dr_valeCLOUD_BAKE_frag_fbm2_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (_e366 * 1.3f), 3i);
    let _e376 = dr_valeCLOUD_BAKE_frag_fbm2_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, (vec2<f32>((_e357.x * 0.55f), (_e361.y * 3.4f)) + vec2((_e370 * 1.6f))), 5i);
    streak = _e376;
    let _e378 = q_1;
    let _e385 = dr_valeCLOUD_BAKE_frag_fbm2_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, ((_e378 * 0.35f) + vec2(4.2f)), 3i);
    cover = _e385;
    let _e389 = streak;
    let _e393 = cover;
    let _e400 = rd_4;
    ca = (((smoothstep(0.5f, 0.82f, _e389) * smoothstep(0.42f, 0.7f, _e393)) * 0.5f) * smoothstep(0.004f, 0.06f, _e400.y));
    let _e405 = dr_valeCLOUD_BAKE_frag_global.uSunE;
    let _e412 = dr_valeCLOUD_BAKE_frag_sunTransmittance(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, vec3<f32>(0f, 6369500f, 0f));
    sunHi = (_e405 * _e412);
    let _e415 = sunHi;
    let _e418 = mu_4;
    let _e420 = dr_valeCLOUD_BAKE_frag_phaseHG(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, _e418, 0.7f);
    let _e424 = dr_valeCLOUD_BAKE_frag_global.uAmbTop;
    let _e428 = ca;
    cc = (((_e415 * (0.11f + (0.9f * _e420))) + (_e424 * 0.9f)) * _e428);
    let _e431 = ts;
    cAer = exp((-(_e431) * vec3<f32>(0.000006f, 0.000009f, 0.000015f)));
    let _e440 = sky;
    let _e441 = ca;
    let _e443 = cc;
    let _e444 = cAer;
    cc = mix((_e440 * _e441), _e443, _e444);
    let _e446 = dist;
    aer = exp((-(_e446) * vec3<f32>(0.000009f, 0.0000125f, 0.00002f)));
    let _e455 = sky;
    let _e456 = a_9;
    let _e458 = L_2;
    let _e459 = aer;
    cl = mix((_e455 * _e456), _e458, _e459);
    let _e462 = cl;
    let _e463 = cc;
    let _e465 = a_9;
    let _e471 = max((_e462 + (_e463 * (1f - _e465))), vec3(0f));
    let _e474 = a_9;
    let _e477 = ca;
    dr_valeCLOUD_BAKE_frag_drColor = vec4<f32>(_e471.x, _e471.y, _e471.z, (1f - ((1f - _e474) * (1f - _e477))));
    return;
}

fn dr_valeCLOUD_BAKE_frag_main(drTex0: texture_3d<f32>, drSampler0: sampler, drTex1: texture_3d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drWindowXY: vec2<f32>, vUv: vec2<f32>) -> dr_valeCLOUD_BAKE_frag_FragmentOutput {
    dr_valeCLOUD_BAKE_frag_drWindowXY_1 = drWindowXY;
    dr_valeCLOUD_BAKE_frag_vUv_1 = vUv;
    dr_valeCLOUD_BAKE_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3);
    let _e79 = dr_valeCLOUD_BAKE_frag_drColor;
    return dr_valeCLOUD_BAKE_frag_FragmentOutput(_e79);
}
`},CLOUD_FILTER:{uniforms:[{name:"uTexel",type:"vec2"}],textures:[{name:"uSrc",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeCLOUD_FILTER_frag(arg_uTexel: vec2f, drTex0: texture_2d<f32>, drSampler0: sampler, in_vUv: vec2f) -> vec4f {
dr_valeCLOUD_FILTER_frag_global = dr_valeCLOUD_FILTER_frag_DrInputs(arg_uTexel);
let drResult = dr_valeCLOUD_FILTER_frag_main(drTex0, drSampler0, in_vUv);
return drResult.dr_valeCLOUD_FILTER_frag_drColor;
}
struct dr_valeCLOUD_FILTER_frag_DrInputs {
    uTexel: vec2<f32>,
}

struct dr_valeCLOUD_FILTER_frag_FragmentOutput {
    dr_valeCLOUD_FILTER_frag_drColor: vec4<f32>,
}

var<private> dr_valeCLOUD_FILTER_frag_vUv_1: vec2<f32>;
var<private> dr_valeCLOUD_FILTER_frag_drColor: vec4<f32>;
var<private> dr_valeCLOUD_FILTER_frag_global: dr_valeCLOUD_FILTER_frag_DrInputs;



fn dr_valeCLOUD_FILTER_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var c: vec4<f32> = vec4(0f);
    var y: i32 = -1i;
    var x: i32;

    loop {
        let _e12 = y;
        if !((_e12 <= 1i)) {
            break;
        }
        x = -1i;
        loop {
            let _e22 = x;
            if !((_e22 <= 1i)) {
                break;
            }
            let _e29 = c;
            let _e30 = dr_valeCLOUD_FILTER_frag_vUv_1;
            let _e31 = x;
            let _e33 = y;
            let _e36 = dr_valeCLOUD_FILTER_frag_global.uTexel;
            let _e40 = textureSampleLevel(drTex0, drSampler0, (_e30 + (vec2<f32>(f32(_e31), f32(_e33)) * _e36)), 0f);
            c = (_e29 + _e40);
            continuing {
                let _e26 = x;
                x = (_e26 + 1i);
            }
        }
        continuing {
            let _e16 = y;
            y = (_e16 + 1i);
        }
    }
    let _e42 = c;
    dr_valeCLOUD_FILTER_frag_drColor = (_e42 / vec4(9f));
    return;
}

fn dr_valeCLOUD_FILTER_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vUv: vec2<f32>) -> dr_valeCLOUD_FILTER_frag_FragmentOutput {
    dr_valeCLOUD_FILTER_frag_vUv_1 = vUv;
    dr_valeCLOUD_FILTER_frag_main_1(drTex0, drSampler0);
    let _e13 = dr_valeCLOUD_FILTER_frag_drColor;
    return dr_valeCLOUD_FILTER_frag_FragmentOutput(_e13);
}
`},FALL_FRAG:{uniforms:[{name:"uSH",type:"vec3",count:9},{name:"uSunDir",type:"vec3"},{name:"uSunColor",type:"vec3"},{name:"uCloudShadow",type:"vec4"},{name:"uResolution",type:"vec2"},{name:"uTime",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uHCore",type:"sampler2D"},{name:"uHRegion",type:"sampler2D"},{name:"uSCore",type:"sampler2D"},{name:"uSRegion",type:"sampler2D"},{name:"uWeatherTex",type:"sampler2D"},{name:"uNoise",type:"sampler2D"},{name:"uLinDepth",type:"sampler2D",loadOnly:!0}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vWorld",type:"vec3"},{name:"vInfo",type:"vec3"}],outputs:[],wgsl:`fn dr_valeFALL_FRAG_frag(arg_uSH_0: vec3f, arg_uSH_1: vec3f, arg_uSH_2: vec3f, arg_uSH_3: vec3f, arg_uSH_4: vec3f, arg_uSH_5: vec3f, arg_uSH_6: vec3f, arg_uSH_7: vec3f, arg_uSH_8: vec3f, arg_uSunDir: vec3f, arg_uSunColor: vec3f, arg_uCloudShadow: vec4f, arg_uResolution: vec2f, arg_uTime: f32, arg_viewMatrix: mat4x4f, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, in_drWindowXY: vec2f, in_vWorld: vec3f, in_vInfo: vec3f) -> vec4f {
dr_valeFALL_FRAG_frag_global = dr_valeFALL_FRAG_frag_DrInputs(array<vec3f,9>(arg_uSH_0, arg_uSH_1, arg_uSH_2, arg_uSH_3, arg_uSH_4, arg_uSH_5, arg_uSH_6, arg_uSH_7, arg_uSH_8), arg_uSunDir, arg_uSunColor, arg_uCloudShadow, arg_uResolution, arg_uTime, arg_viewMatrix, arg_cameraPosition);
let drResult = dr_valeFALL_FRAG_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, in_drWindowXY, in_vWorld, in_vInfo);
return drResult.dr_valeFALL_FRAG_frag_drColor;
}
struct dr_valeFALL_FRAG_frag_DrInputs {
    uSH: array<vec3<f32>, 9>,
    uSunDir: vec3<f32>,
    uSunColor: vec3<f32>,
    uCloudShadow: vec4<f32>,
    uResolution: vec2<f32>,
    uTime: f32,
    viewMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_valeFALL_FRAG_frag_FragmentOutput {
    dr_valeFALL_FRAG_frag_drColor: vec4<f32>,
}

const dr_valeFALL_FRAG_frag_SKY_POW: f32 = 1.7f;
const dr_valeFALL_FRAG_frag_CLOUD_POW: f32 = 1.7f;
const dr_valeFALL_FRAG_frag_CORE_SIZE: f32 = 2048f;
const dr_valeFALL_FRAG_frag_REGION_SIZE: f32 = 16384f;

var<private> dr_valeFALL_FRAG_frag_drWindowXY_1: vec2<f32>;
var<private> dr_valeFALL_FRAG_frag_vWorld_1: vec3<f32>;
var<private> dr_valeFALL_FRAG_frag_vInfo_1: vec3<f32>;
var<private> dr_valeFALL_FRAG_frag_drColor: vec4<f32>;
var<private> dr_valeFALL_FRAG_frag_global: dr_valeFALL_FRAG_frag_DrInputs;















fn dr_valeFALL_FRAG_frag_shIrradiance(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, n: vec3<f32>) -> vec3<f32> {
    var n_1: vec3<f32>;

    n_1 = n;
    let _e40 = dr_valeFALL_FRAG_frag_global.uSH[0];
    let _e45 = dr_valeFALL_FRAG_frag_global.uSH[1];
    let _e47 = n_1;
    let _e54 = dr_valeFALL_FRAG_frag_global.uSH[2];
    let _e56 = n_1;
    let _e63 = dr_valeFALL_FRAG_frag_global.uSH[3];
    let _e65 = n_1;
    let _e72 = dr_valeFALL_FRAG_frag_global.uSH[4];
    let _e74 = n_1;
    let _e77 = n_1;
    let _e84 = dr_valeFALL_FRAG_frag_global.uSH[5];
    let _e86 = n_1;
    let _e89 = n_1;
    let _e96 = dr_valeFALL_FRAG_frag_global.uSH[6];
    let _e99 = n_1;
    let _e102 = n_1;
    let _e112 = dr_valeFALL_FRAG_frag_global.uSH[7];
    let _e114 = n_1;
    let _e117 = n_1;
    let _e124 = dr_valeFALL_FRAG_frag_global.uSH[8];
    let _e126 = n_1;
    let _e128 = n_1;
    let _e131 = n_1;
    let _e133 = n_1;
    return max((((((((((_e40 * 0.282095f) + (_e45 * (0.488603f * _e47.y))) + (_e54 * (0.488603f * _e56.z))) + (_e63 * (0.488603f * _e65.x))) + (_e72 * ((1.092548f * _e74.x) * _e77.y))) + (_e84 * ((1.092548f * _e86.y) * _e89.z))) + (_e96 * (0.315392f * (((3f * _e99.z) * _e102.z) - 1f)))) + (_e112 * ((1.092548f * _e114.x) * _e117.z))) + (_e124 * (0.546274f * ((_e126.x * _e128.x) - (_e131.y * _e133.y))))), vec3(0f));
}

fn dr_valeFALL_FRAG_frag_coreWeight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var e: vec2<f32>;

    xz_1 = xz;
    let _e40 = xz_1;
    e = (abs(_e40) / vec2(1024f));
    let _e51 = e;
    let _e53 = e;
    return (1f - smoothstep(0.9f, 0.985f, max(_e51.x, _e53.y)));
}

fn dr_valeFALL_FRAG_frag_terrainSunVis(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, p: vec3<f32>) -> f32 {
    var p_1: vec3<f32>;
    var w: f32;
    var s: vec2<f32>;
    var g: f32;
    var pen: f32;

    p_1 = p;
    let _e40 = p_1;
    let _e42 = dr_valeFALL_FRAG_frag_coreWeight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, _e40.xz);
    w = _e42;
    let _e44 = p_1;
    let _e53 = textureSampleLevel(drTex3, drSampler3, ((_e44.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    s = _e53.xy;
    let _e56 = p_1;
    let _e65 = textureSampleLevel(drTex1, drSampler1, ((_e56.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    g = _e65.x;
    let _e68 = w;
    if (_e68 > 0f) {
        {
            let _e71 = s;
            let _e72 = p_1;
            let _e81 = textureSampleLevel(drTex2, drSampler2, ((_e72.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e83 = w;
            s = mix(_e71, _e81.xy, vec2(_e83));
            let _e86 = g;
            let _e87 = p_1;
            let _e96 = textureSampleLevel(drTex0, drSampler0, ((_e87.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e98 = w;
            g = mix(_e86, _e96.x, _e98);
        }
    }
    let _e101 = s;
    pen = (0.35f + (_e101.y * 0.012f));
    let _e107 = pen;
    let _e109 = pen;
    let _e110 = p_1;
    let _e112 = g;
    let _e113 = s;
    return smoothstep(-(_e107), _e109, (_e110.y - (_e112 + _e113.x)));
}

fn dr_valeFALL_FRAG_frag_objectShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, p_2: vec3<f32>) -> f32 {
    var p_3: vec3<f32>;

    p_3 = p_2;
    return 1f;
}

fn dr_valeFALL_FRAG_frag_cloudShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, p_4: vec3<f32>) -> f32 {
    var p_5: vec3<f32>;
    var q: vec2<f32>;
    var w_1: f32;

    p_5 = p_4;
    let _e40 = p_5;
    let _e42 = dr_valeFALL_FRAG_frag_global.uSunDir;
    let _e45 = p_5;
    let _e48 = dr_valeFALL_FRAG_frag_global.uSunDir;
    let _e55 = dr_valeFALL_FRAG_frag_global.uCloudShadow;
    q = ((_e40.xz + (_e42.xz * ((4300f - _e45.y) / max(_e48.y, 0.08f)))) + _e55.xy);
    let _e59 = q;
    let _e64 = textureSampleLevel(drTex4, drSampler4, (_e59 / vec2(9000f)), 0f);
    w_1 = _e64.x;
    let _e68 = dr_valeFALL_FRAG_frag_global.uCloudShadow;
    let _e70 = dr_valeFALL_FRAG_frag_global.uCloudShadow;
    let _e72 = dr_valeFALL_FRAG_frag_global.uCloudShadow;
    let _e76 = w_1;
    return (1f - (_e68.w * smoothstep(_e70.z, (_e72.z + 0.2f), _e76)));
}

fn dr_valeFALL_FRAG_frag_sunVisibility(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, p_6: vec3<f32>) -> f32 {
    var p_7: vec3<f32>;

    p_7 = p_6;
    let _e40 = p_7;
    let _e41 = dr_valeFALL_FRAG_frag_terrainSunVis(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, _e40);
    let _e42 = p_7;
    let _e43 = dr_valeFALL_FRAG_frag_objectShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, _e42);
    let _e45 = p_7;
    let _e46 = dr_valeFALL_FRAG_frag_cloudShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, _e45);
    return ((_e41 * _e43) * _e46);
}

fn dr_valeFALL_FRAG_frag_valeZ(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, uv: vec2<f32>) -> vec4<f32> {
    var uv_1: vec2<f32>;
    var s_1: vec2<i32>;

    uv_1 = uv;
    let _e41 = textureDimensions(drTex6, 0i);
    s_1 = vec2<i32>(_e41);
    let _e44 = uv_1;
    let _e45 = s_1;
    let _e51 = s_1;
    let _e57 = textureLoad(drTex6, clamp(vec2<i32>((_e44 * vec2<f32>(_e45))), vec2(0i), (_e51 - vec2(1i))), 0i);
    return _e57;
}

fn dr_valeFALL_FRAG_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>) {
    var across: f32;
    var along: f32;
    var total: f32;
    var fall: f32;
    var tt: f32;
    var uv1_: vec2<f32>;
    var uv2_: vec2<f32>;
    var uv3_: vec2<f32>;
    var n_2: f32;
    var strands: f32;
    var fine: f32;
    var breakup: f32;
    var edge: f32;
    var mass: f32;
    var body: f32;
    var lip: f32;
    var alpha: f32;
    var sceneZ: f32;
    var viewZ: f32;
    var V: vec3<f32>;
    var vis: f32;
    var back: f32;
    var light: vec3<f32>;
    var white: f32;
    var col: vec3<f32>;

    let _e38 = dr_valeFALL_FRAG_frag_vInfo_1;
    across = _e38.x;
    let _e41 = dr_valeFALL_FRAG_frag_vInfo_1;
    along = _e41.y;
    let _e44 = dr_valeFALL_FRAG_frag_vInfo_1;
    total = _e44.z;
    let _e47 = along;
    fall = sqrt(((_e47 * 19.6f) + 9f));
    let _e54 = dr_valeFALL_FRAG_frag_global.uTime;
    tt = (_e54 * 0.62f);
    let _e58 = across;
    let _e63 = along;
    let _e66 = tt;
    let _e70 = fall;
    uv1_ = vec2<f32>(((_e58 * 0.7f) + 3.1f), (((_e63 * 0.013f) - (_e66 * 0.9f)) - (_e70 * 0.012f)));
    let _e76 = across;
    let _e81 = along;
    let _e84 = tt;
    uv2_ = vec2<f32>(((_e76 * 1.9f) - 1.3f), ((_e81 * 0.031f) - (_e84 * 1.5f)));
    let _e90 = across;
    let _e93 = along;
    let _e96 = tt;
    uv3_ = vec2<f32>((_e90 * 4.7f), ((_e93 * 0.075f) - (_e96 * 2.4f)));
    let _e102 = uv1_;
    let _e103 = textureSample(drTex5, drSampler5, _e102);
    let _e107 = uv2_;
    let _e108 = textureSample(drTex5, drSampler5, _e107);
    let _e113 = uv3_;
    let _e114 = textureSample(drTex5, drSampler5, _e113);
    n_2 = (((_e103.x * 0.5f) + (_e108.y * 0.32f)) + (_e114.z * 0.28f));
    let _e120 = across;
    let _e125 = along;
    let _e128 = tt;
    let _e132 = fall;
    let _e137 = textureSample(drTex5, drSampler5, vec2<f32>(((_e120 * 9f) + 0.7f), (((_e125 * 0.02f) - (_e128 * 1.9f)) - (_e132 * 0.02f))));
    strands = _e137.w;
    let _e140 = across;
    let _e143 = along;
    let _e146 = tt;
    let _e151 = textureSample(drTex5, drSampler5, vec2<f32>((_e140 * 23f), ((_e143 * 0.055f) - (_e146 * 3.2f))));
    fine = _e151.x;
    let _e156 = along;
    let _e157 = total;
    breakup = smoothstep(0f, 1f, (_e156 / max(_e157, 1f)));
    let _e166 = across;
    let _e168 = n_2;
    edge = (1f - smoothstep(0.55f, 1f, (abs(_e166) + ((_e168 - 0.5f) * 0.5f))));
    let _e177 = n_2;
    let _e180 = strands;
    mass = ((_e177 * 0.72f) + (_e180 * 0.4f));
    let _e187 = breakup;
    let _e192 = breakup;
    let _e195 = mass;
    let _e197 = edge;
    body = (smoothstep((0.3f + (0.22f * _e187)), (0.56f + (0.16f * _e192)), _e195) * _e197);
    let _e203 = along;
    lip = (1f - smoothstep(0f, 5f, _e203));
    let _e207 = body;
    let _e210 = breakup;
    let _e214 = lip;
    let _e215 = edge;
    alpha = clamp(((_e207 * (0.97f - (0.28f * _e210))) + ((_e214 * _e215) * 0.8f)), 0f, 1f);
    let _e224 = dr_valeFALL_FRAG_frag_drWindowXY_1;
    let _e225 = dr_valeFALL_FRAG_frag_global.uResolution;
    let _e227 = dr_valeFALL_FRAG_frag_valeZ(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, (_e224 / _e225));
    sceneZ = _e227.x;
    let _e230 = dr_valeFALL_FRAG_frag_global.viewMatrix;
    let _e231 = dr_valeFALL_FRAG_frag_vWorld_1;
    viewZ = -((_e230 * vec4<f32>(_e231.x, _e231.y, _e231.z, 1f)).z);
    let _e241 = alpha;
    let _e242 = sceneZ;
    let _e243 = viewZ;
    alpha = (_e241 * clamp((((_e242 - _e243) * 0.8f) + 0.25f), 0f, 1f));
    let _e253 = alpha;
    if (_e253 < 0.01f) {
        discard;
    }
    let _e256 = dr_valeFALL_FRAG_frag_global.cameraPosition;
    let _e257 = dr_valeFALL_FRAG_frag_vWorld_1;
    V = normalize((_e256 - _e257));
    let _e261 = dr_valeFALL_FRAG_frag_vWorld_1;
    let _e262 = dr_valeFALL_FRAG_frag_global.uSunDir;
    let _e266 = dr_valeFALL_FRAG_frag_sunVisibility(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, (_e261 + (_e262 * 1.5f)));
    vis = _e266;
    let _e268 = V;
    let _e270 = dr_valeFALL_FRAG_frag_global.uSunDir;
    back = pow(clamp(dot(-(_e268), _e270), 0f, 1f), 3f);
    let _e278 = dr_valeFALL_FRAG_frag_global.uSunColor;
    let _e281 = vis;
    let _e285 = back;
    let _e293 = dr_valeFALL_FRAG_frag_shIrradiance(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, vec3<f32>(0f, 1f, 0f));
    light = ((((_e278 * 0.3183f) * _e281) * (0.55f + (1.6f * _e285))) + (_e293 * 0.9f));
    let _e300 = n_2;
    let _e303 = strands;
    let _e307 = fine;
    white = smoothstep(0.42f, 0.8f, (((_e300 * 0.55f) + (_e303 * 0.35f)) + (_e307 * 0.3f)));
    let _e319 = white;
    let _e322 = light;
    col = (mix(vec3<f32>(0.5f, 0.64f, 0.7f), vec3(1f), vec3(_e319)) * _e322);
    let _e325 = col;
    let _e326 = alpha;
    dr_valeFALL_FRAG_frag_drColor = vec4<f32>(_e325.x, _e325.y, _e325.z, _e326);
    return;
}

fn dr_valeFALL_FRAG_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drWindowXY: vec2<f32>, vWorld: vec3<f32>, vInfo: vec3<f32>) -> dr_valeFALL_FRAG_frag_FragmentOutput {
    dr_valeFALL_FRAG_frag_drWindowXY_1 = drWindowXY;
    dr_valeFALL_FRAG_frag_vWorld_1 = vWorld;
    dr_valeFALL_FRAG_frag_vInfo_1 = vInfo;
    dr_valeFALL_FRAG_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6);
    let _e67 = dr_valeFALL_FRAG_frag_drColor;
    return dr_valeFALL_FRAG_frag_FragmentOutput(_e67);
}
`},FALL_VERT:{uniforms:[{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"aInfo",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"vWorld",type:"vec3",read:"dr_valeFALL_VERT_vertResult.dr_valeFALL_VERT_vert_vWorld"},{name:"vInfo",type:"vec3",read:"dr_valeFALL_VERT_vertResult.dr_valeFALL_VERT_vert_vInfo"}],wgsl:`fn dr_valeFALL_VERT_vert(arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_aInfo: vec3f, in_position: vec3f) -> vec4f {
dr_valeFALL_VERT_vert_global = dr_valeFALL_VERT_vert_DrInputs(arg_viewMatrix, arg_projectionMatrix);
dr_valeFALL_VERT_vertResult = dr_valeFALL_VERT_vert_main(in_aInfo, in_position);
return dr_valeFALL_VERT_vertResult.dr_valeFALL_VERT_vert_gl_Position;
}
var<private> dr_valeFALL_VERT_vertResult: dr_valeFALL_VERT_vert_VertexOutput;
struct dr_valeFALL_VERT_vert_DrInputs {
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_valeFALL_VERT_vert_VertexOutput {
    dr_valeFALL_VERT_vert_vWorld: vec3<f32>,
    dr_valeFALL_VERT_vert_vInfo: vec3<f32>,
    dr_valeFALL_VERT_vert_gl_Position: vec4<f32>,
}

var<private> dr_valeFALL_VERT_vert_aInfo_1: vec3<f32>;
var<private> dr_valeFALL_VERT_vert_position_1: vec3<f32>;
var<private> dr_valeFALL_VERT_vert_vWorld: vec3<f32>;
var<private> dr_valeFALL_VERT_vert_vInfo: vec3<f32>;
var<private> dr_valeFALL_VERT_vert_global: dr_valeFALL_VERT_vert_DrInputs;
var<private> dr_valeFALL_VERT_vert_gl_Position: vec4<f32>;

fn dr_valeFALL_VERT_vert_main_1() {
    let _e8 = dr_valeFALL_VERT_vert_position_1;
    dr_valeFALL_VERT_vert_vWorld = _e8;
    let _e9 = dr_valeFALL_VERT_vert_aInfo_1;
    dr_valeFALL_VERT_vert_vInfo = _e9;
    let _e11 = dr_valeFALL_VERT_vert_global.projectionMatrix;
    let _e12 = dr_valeFALL_VERT_vert_global.viewMatrix;
    let _e14 = dr_valeFALL_VERT_vert_position_1;
    dr_valeFALL_VERT_vert_gl_Position = ((_e11 * _e12) * vec4<f32>(_e14.x, _e14.y, _e14.z, 1f));
    return;
}

fn dr_valeFALL_VERT_vert_main(aInfo: vec3<f32>, position: vec3<f32>) -> dr_valeFALL_VERT_vert_VertexOutput {
    dr_valeFALL_VERT_vert_aInfo_1 = aInfo;
    dr_valeFALL_VERT_vert_position_1 = position;
    dr_valeFALL_VERT_vert_main_1();
    let _e17 = dr_valeFALL_VERT_vert_vWorld;
    let _e19 = dr_valeFALL_VERT_vert_vInfo;
    let _e21 = dr_valeFALL_VERT_vert_gl_Position;
    return dr_valeFALL_VERT_vert_VertexOutput(_e17, _e19, _e21);
}
`},GLOSS_FRAG:{uniforms:[{name:"uProjJ",type:"mat4"},{name:"uResolution",type:"vec2"},{name:"uFrame",type:"float"},{name:"uPlazas",type:"vec4",count:12},{name:"viewMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uSkyEnv",type:"sampler2D"},{name:"uOpaque",type:"sampler2D"},{name:"uLinDepth",type:"sampler2D",loadOnly:!0}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_valeGLOSS_FRAG_frag(arg_uProjJ: mat4x4f, arg_uResolution: vec2f, arg_uFrame: f32, arg_uPlazas_0: vec4f, arg_uPlazas_1: vec4f, arg_uPlazas_2: vec4f, arg_uPlazas_3: vec4f, arg_uPlazas_4: vec4f, arg_uPlazas_5: vec4f, arg_uPlazas_6: vec4f, arg_uPlazas_7: vec4f, arg_uPlazas_8: vec4f, arg_uPlazas_9: vec4f, arg_uPlazas_10: vec4f, arg_uPlazas_11: vec4f, arg_viewMatrix: mat4x4f, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, in_drWindowXY: vec2f, in_vWorld: vec3f) -> vec4f {
dr_valeGLOSS_FRAG_frag_global = dr_valeGLOSS_FRAG_frag_DrInputs(arg_uProjJ, arg_uResolution, arg_uFrame, array<vec4f,12>(arg_uPlazas_0, arg_uPlazas_1, arg_uPlazas_2, arg_uPlazas_3, arg_uPlazas_4, arg_uPlazas_5, arg_uPlazas_6, arg_uPlazas_7, arg_uPlazas_8, arg_uPlazas_9, arg_uPlazas_10, arg_uPlazas_11), arg_viewMatrix, arg_cameraPosition);
let drResult = dr_valeGLOSS_FRAG_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, in_drWindowXY, in_vWorld);
return drResult.dr_valeGLOSS_FRAG_frag_drColor;
}
struct dr_valeGLOSS_FRAG_frag_DrInputs {
    uProjJ: mat4x4<f32>,
    uResolution: vec2<f32>,
    uFrame: f32,
    uPlazas: array<vec4<f32>, 12>,
    viewMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_valeGLOSS_FRAG_frag_FragmentOutput {
    dr_valeGLOSS_FRAG_frag_drColor: vec4<f32>,
}

const dr_valeGLOSS_FRAG_frag_SKY_POW: f32 = 1.7f;
const dr_valeGLOSS_FRAG_frag_CLOUD_POW: f32 = 1.7f;

var<private> dr_valeGLOSS_FRAG_frag_drWindowXY_1: vec2<f32>;
var<private> dr_valeGLOSS_FRAG_frag_vWorld_1: vec3<f32>;
var<private> dr_valeGLOSS_FRAG_frag_drColor: vec4<f32>;
var<private> dr_valeGLOSS_FRAG_frag_global: dr_valeGLOSS_FRAG_frag_DrInputs;







fn dr_valeGLOSS_FRAG_frag_ign(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e24 = px_1;
    return fract((52.982918f * fract(dot(_e24, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeGLOSS_FRAG_frag_dirToSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, d: vec3<f32>) -> vec2<f32> {
    var d_1: vec3<f32>;
    var e: f32;
    var t: f32;

    d_1 = d;
    let _e24 = d_1;
    e = (asin(clamp(_e24.y, -1f, 1f)) / 1.5707963f);
    let _e34 = e;
    let _e36 = e;
    t = (sign(_e34) * pow(abs(_e36), 0.58823526f));
    let _e44 = d_1;
    let _e46 = d_1;
    let _e53 = t;
    return vec2<f32>(((atan2(_e44.z, _e46.x) * 0.15915494f) + 0.5f), ((_e53 * 0.5f) + 0.5f));
}

fn dr_valeGLOSS_FRAG_frag_sampleEnv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, d_2: vec3<f32>, lod: f32) -> vec3<f32> {
    var d_3: vec3<f32>;
    var lod_1: f32;

    d_3 = d_2;
    lod_1 = lod;
    let _e27 = d_3;
    let _e28 = dr_valeGLOSS_FRAG_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, _e27);
    let _e29 = lod_1;
    let _e30 = textureSampleLevel(drTex0, drSampler0, _e28, _e29);
    return _e30.xyz;
}

fn dr_valeGLOSS_FRAG_frag_valeZ(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, uv: vec2<f32>) -> vec4<f32> {
    var uv_1: vec2<f32>;
    var s: vec2<i32>;

    uv_1 = uv;
    let _e26 = textureDimensions(drTex2, 0i);
    s = vec2<i32>(_e26);
    let _e29 = uv_1;
    let _e30 = s;
    let _e36 = s;
    let _e42 = textureLoad(drTex2, clamp(vec2<i32>((_e29 * vec2<f32>(_e30))), vec2(0i), (_e36 - vec2(1i))), 0i);
    return _e42;
}

fn dr_valeGLOSS_FRAG_frag_valeZLod(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, uv_2: vec2<f32>, lod_2: f32) -> vec4<f32> {
    var uv_3: vec2<f32>;
    var lod_3: f32;

    uv_3 = uv_2;
    lod_3 = lod_2;
    let _e27 = uv_3;
    let _e28 = dr_valeGLOSS_FRAG_frag_valeZ(drTex0, drSampler0, drTex1, drSampler1, drTex2, _e27);
    return _e28;
}

fn dr_valeGLOSS_FRAG_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>) {
    var suv: vec2<f32>;
    var toCam: vec3<f32>;
    var dist: f32;
    var V: vec3<f32>;
    var fade: f32;
    var polished: f32 = 0f;
    var i: i32 = 0i;
    var R: f32;
    var d_4: vec2<f32>;
    var r: f32;
    var n: f32;
    var a: f32;
    var t1_: f32;
    var t2_: f32;
    var s1_: f32;
    var s2_: f32;
    var gloss: f32;
    var rn: vec2<f32>;
    var spread: f32;
    var N: vec3<f32>;
    var R_1: vec3<f32>;
    var F: f32;
    var vp: vec3<f32>;
    var rv: vec3<f32>;
    var viewZ: f32;
    var stepLen: f32;
    var t_1: f32;
    var hit: f32 = 0f;
    var huv: vec2<f32>;
    var i_1: i32 = 0i;
    var p: vec3<f32>;
    var c: vec4<f32>;
    var uv_4: vec2<f32>;
    var sz: f32;
    var rz: f32;
    var edge: vec2<f32>;
    var hc: vec3<f32>;
    var skyR: vec3<f32>;
    var k: f32;
    var add: vec3<f32>;
    var base: vec3<f32>;

    let _e23 = dr_valeGLOSS_FRAG_frag_drWindowXY_1;
    let _e24 = dr_valeGLOSS_FRAG_frag_global.uResolution;
    suv = (_e23 / _e24);
    let _e27 = dr_valeGLOSS_FRAG_frag_global.cameraPosition;
    let _e28 = dr_valeGLOSS_FRAG_frag_vWorld_1;
    toCam = (_e27 - _e28);
    let _e31 = toCam;
    dist = length(_e31);
    let _e34 = toCam;
    let _e35 = dist;
    V = (_e34 / vec3(_e35));
    let _e42 = dist;
    fade = (1f - smoothstep(50f, 80f, _e42));
    let _e46 = fade;
    let _e49 = V;
    if ((_e46 <= 0f) || (_e49.y <= 0.02f)) {
        discard;
    }
    loop {
        let _e58 = i;
        if !((_e58 < 12i)) {
            break;
        }
        {
            let _e65 = i;
            let _e67 = dr_valeGLOSS_FRAG_frag_global.uPlazas[_e65];
            R = _e67.z;
            let _e70 = dr_valeGLOSS_FRAG_frag_vWorld_1;
            let _e72 = i;
            let _e74 = dr_valeGLOSS_FRAG_frag_global.uPlazas[_e72];
            d_4 = (_e70.xz - _e74.xy);
            let _e78 = d_4;
            let _e80 = R;
            r = (length(_e78) / max(_e80, 0.001f));
            let _e85 = R;
            let _e88 = r;
            if ((_e85 <= 0f) || (_e88 > 1f)) {
                continue;
            }
            let _e92 = i;
            let _e94 = dr_valeGLOSS_FRAG_frag_global.uPlazas[_e92];
            n = _e94.w;
            let _e97 = d_4;
            let _e99 = d_4;
            a = atan2(_e97.y, _e99.x);
            let _e103 = a;
            let _e104 = n;
            t1_ = (abs((fract(((_e103 * _e104) / 6.2831855f)) - 0.5f)) * 2f);
            let _e115 = a;
            let _e116 = n;
            t2_ = (abs((fract((((_e115 * _e116) / 6.2831855f) + 0.5f)) - 0.5f)) * 2f);
            let _e132 = t1_;
            s1_ = (0.6f * mix(1f, 0.36f, pow(_e132, 0.8f)));
            let _e141 = t2_;
            s2_ = (0.41f * mix(1f, 0.45f, pow(_e141, 0.8f)));
            let _e147 = polished;
            let _e148 = r;
            let _e149 = s1_;
            let _e151 = r;
            let _e152 = s2_;
            let _e156 = r;
            let _e158 = r;
            let _e163 = r;
            let _e165 = r;
            polished = max(_e147, max(max(step(_e148, _e149), step(_e151, _e152)), max((step(0.655f, _e156) * step(_e158, 0.7f)), (step(0.87f, _e163) * step(_e165, 0.985f)))));
        }
        continuing {
            let _e62 = i;
            i = (_e62 + 1i);
        }
    }
    let _e174 = polished;
    gloss = mix(0.42f, 1f, _e174);
    let _e177 = dr_valeGLOSS_FRAG_frag_drWindowXY_1;
    let _e178 = dr_valeGLOSS_FRAG_frag_global.uFrame;
    let _e183 = dr_valeGLOSS_FRAG_frag_ign(drTex0, drSampler0, drTex1, drSampler1, drTex2, (_e177 + vec2((_e178 * 5.588f))));
    let _e184 = dr_valeGLOSS_FRAG_frag_drWindowXY_1;
    let _e186 = dr_valeGLOSS_FRAG_frag_global.uFrame;
    let _e194 = dr_valeGLOSS_FRAG_frag_ign(drTex0, drSampler0, drTex1, drSampler1, drTex2, ((_e184.yx + vec2((_e186 * 3.17f))) + vec2(19f)));
    rn = (vec2<f32>(_e183, _e194) - vec2(0.5f));
    let _e202 = polished;
    spread = mix(0.12f, 0.04f, _e202);
    let _e205 = rn;
    let _e207 = spread;
    let _e210 = rn;
    let _e212 = spread;
    N = normalize(vec3<f32>((_e205.x * _e207), 1f, (_e210.y * _e212)));
    let _e217 = V;
    let _e219 = N;
    R_1 = reflect(-(_e217), _e219);
    let _e223 = R_1;
    R_1.y = abs(_e223.y);
    let _e229 = V;
    let _e243 = V;
    F = (min((0.04f + (0.96f * pow((1f - clamp(_e229.y, 0f, 1f)), 5f))), 0.26f) * smoothstep(0.05f, 0.3f, _e243.y));
    let _e248 = dr_valeGLOSS_FRAG_frag_global.viewMatrix;
    let _e249 = dr_valeGLOSS_FRAG_frag_vWorld_1;
    vp = (_e248 * vec4<f32>(_e249.x, _e249.y, _e249.z, 1f)).xyz;
    let _e258 = dr_valeGLOSS_FRAG_frag_global.viewMatrix;
    let _e259 = R_1;
    rv = normalize((_e258 * vec4<f32>(_e259.x, _e259.y, _e259.z, 0f)).xyz);
    let _e269 = vp;
    viewZ = -(_e269.z);
    let _e274 = viewZ;
    stepLen = (0.3f + (_e274 * 0.028f));
    let _e280 = viewZ;
    let _e284 = stepLen;
    let _e285 = dr_valeGLOSS_FRAG_frag_drWindowXY_1;
    let _e286 = dr_valeGLOSS_FRAG_frag_global.uFrame;
    let _e291 = dr_valeGLOSS_FRAG_frag_ign(drTex0, drSampler0, drTex1, drSampler1, drTex2, (_e285 + vec2((_e286 * 7.31f))));
    t_1 = ((0.2f + (_e280 * 0.01f)) + (_e284 * _e291));
    let _e297 = suv;
    huv = _e297;
    loop {
        let _e301 = i_1;
        if !((_e301 < 24i)) {
            break;
        }
        {
            let _e308 = vp;
            let _e309 = rv;
            let _e310 = t_1;
            p = (_e308 + (_e309 * _e310));
            let _e314 = dr_valeGLOSS_FRAG_frag_global.uProjJ;
            let _e315 = p;
            c = (_e314 * vec4<f32>(_e315.x, _e315.y, _e315.z, 1f));
            let _e323 = c;
            if (_e323.w <= 0f) {
                break;
            }
            let _e327 = c;
            let _e329 = c;
            uv_4 = (((_e327.xy / vec2(_e329.w)) * 0.5f) + vec2(0.5f));
            let _e339 = uv_4;
            let _e343 = uv_4;
            let _e348 = uv_4;
            let _e353 = uv_4;
            if ((((_e339.x < 0f) || (_e343.x > 1f)) || (_e348.y < 0f)) || (_e353.y > 1f)) {
                break;
            }
            let _e358 = uv_4;
            let _e360 = dr_valeGLOSS_FRAG_frag_valeZLod(drTex0, drSampler0, drTex1, drSampler1, drTex2, _e358, 0f);
            sz = _e360.x;
            let _e363 = p;
            rz = -(_e363.z);
            let _e367 = rz;
            let _e368 = sz;
            let _e370 = rz;
            let _e371 = sz;
            let _e373 = stepLen;
            if ((_e367 > _e368) && ((_e370 - _e371) < ((_e373 * 2f) + 0.4f))) {
                {
                    hit = 1f;
                    let _e381 = uv_4;
                    huv = _e381;
                    break;
                }
            }
            let _e382 = stepLen;
            stepLen = (_e382 * 1.16f);
            let _e385 = t_1;
            let _e386 = stepLen;
            t_1 = (_e385 + _e386);
        }
        continuing {
            let _e305 = i_1;
            i_1 = (_e305 + 1i);
        }
    }
    let _e388 = hit;
    if (_e388 < 0.5f) {
        discard;
    }
    let _e395 = huv;
    let _e402 = huv;
    edge = (smoothstep(vec2(0f), vec2(0.07f), _e395) * (vec2(1f) - smoothstep(vec2(0.93f), vec2(1f), _e402)));
    let _e408 = huv;
    let _e410 = textureSampleLevel(drTex1, drSampler1, _e408, 0f);
    hc = min(_e410.xyz, vec3(24f));
    let _e416 = R_1;
    let _e418 = dr_valeGLOSS_FRAG_frag_sampleEnv(drTex0, drSampler0, drTex1, drSampler1, drTex2, _e416, 2.4f);
    skyR = _e418;
    let _e420 = F;
    let _e421 = gloss;
    let _e423 = fade;
    let _e425 = edge;
    let _e428 = edge;
    let _e434 = t_1;
    k = (((((_e420 * _e421) * _e423) * _e425.x) * _e428.y) * (1f - smoothstep(22f, 48f, _e434)));
    let _e439 = hc;
    let _e440 = skyR;
    let _e444 = k;
    add = ((_e439 - (_e440 * 0.6f)) * _e444);
    let _e447 = suv;
    let _e449 = textureSampleLevel(drTex1, drSampler1, _e447, 0f);
    base = _e449.xyz;
    let _e452 = add;
    let _e455 = base;
    let _e457 = max(_e452, (-0.85f * _e455));
    dr_valeGLOSS_FRAG_frag_drColor = vec4<f32>(_e457.x, _e457.y, _e457.z, 0f);
    return;
}

fn dr_valeGLOSS_FRAG_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drWindowXY: vec2<f32>, vWorld: vec3<f32>) -> dr_valeGLOSS_FRAG_frag_FragmentOutput {
    dr_valeGLOSS_FRAG_frag_drWindowXY_1 = drWindowXY;
    dr_valeGLOSS_FRAG_frag_vWorld_1 = vWorld;
    dr_valeGLOSS_FRAG_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2);
    let _e39 = dr_valeGLOSS_FRAG_frag_drColor;
    return dr_valeGLOSS_FRAG_frag_FragmentOutput(_e39);
}
`},GLOSS_VERT:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vWorld",type:"vec3",read:"dr_valeGLOSS_VERT_vertResult.dr_valeGLOSS_VERT_vert_vWorld"}],wgsl:`fn dr_valeGLOSS_VERT_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f) -> vec4f {
dr_valeGLOSS_VERT_vert_global = dr_valeGLOSS_VERT_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_valeGLOSS_VERT_vertResult = dr_valeGLOSS_VERT_vert_main(in_position);
return dr_valeGLOSS_VERT_vertResult.dr_valeGLOSS_VERT_vert_gl_Position;
}
var<private> dr_valeGLOSS_VERT_vertResult: dr_valeGLOSS_VERT_vert_VertexOutput;
struct dr_valeGLOSS_VERT_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_valeGLOSS_VERT_vert_VertexOutput {
    dr_valeGLOSS_VERT_vert_vWorld: vec3<f32>,
    dr_valeGLOSS_VERT_vert_gl_Position: vec4<f32>,
}

var<private> dr_valeGLOSS_VERT_vert_position_1: vec3<f32>;
var<private> dr_valeGLOSS_VERT_vert_vWorld: vec3<f32>;
var<private> dr_valeGLOSS_VERT_vert_global: dr_valeGLOSS_VERT_vert_DrInputs;
var<private> dr_valeGLOSS_VERT_vert_gl_Position: vec4<f32>;

fn dr_valeGLOSS_VERT_vert_main_1() {
    var w: vec4<f32>;

    let _e8 = dr_valeGLOSS_VERT_vert_global.modelMatrix;
    let _e9 = dr_valeGLOSS_VERT_vert_position_1;
    w = (_e8 * vec4<f32>(_e9.x, _e9.y, _e9.z, 1f));
    let _e17 = w;
    dr_valeGLOSS_VERT_vert_vWorld = _e17.xyz;
    let _e20 = dr_valeGLOSS_VERT_vert_global.projectionMatrix;
    let _e21 = dr_valeGLOSS_VERT_vert_global.viewMatrix;
    let _e23 = w;
    dr_valeGLOSS_VERT_vert_gl_Position = ((_e20 * _e21) * _e23);
    return;
}

fn dr_valeGLOSS_VERT_vert_main(position: vec3<f32>) -> dr_valeGLOSS_VERT_vert_VertexOutput {
    dr_valeGLOSS_VERT_vert_position_1 = position;
    dr_valeGLOSS_VERT_vert_main_1();
    let _e13 = dr_valeGLOSS_VERT_vert_vWorld;
    let _e15 = dr_valeGLOSS_VERT_vert_gl_Position;
    return dr_valeGLOSS_VERT_vert_VertexOutput(_e13, _e15);
}
`},MIST_FRAG:{uniforms:[{name:"uSH",type:"vec3",count:9},{name:"uSunDir",type:"vec3"},{name:"uSunColor",type:"vec3"},{name:"uCloudShadow",type:"vec4"},{name:"uResolution",type:"vec2"},{name:"viewMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uHCore",type:"sampler2D"},{name:"uHRegion",type:"sampler2D"},{name:"uSCore",type:"sampler2D"},{name:"uSRegion",type:"sampler2D"},{name:"uWeatherTex",type:"sampler2D"},{name:"uNoise",type:"sampler2D"},{name:"uLinDepth",type:"sampler2D",loadOnly:!0}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vUv",type:"vec2"},{name:"vLife",type:"float"},{name:"vWorld",type:"vec3"},{name:"vSeed",type:"float"}],outputs:[],wgsl:`fn dr_valeMIST_FRAG_frag(arg_uSH_0: vec3f, arg_uSH_1: vec3f, arg_uSH_2: vec3f, arg_uSH_3: vec3f, arg_uSH_4: vec3f, arg_uSH_5: vec3f, arg_uSH_6: vec3f, arg_uSH_7: vec3f, arg_uSH_8: vec3f, arg_uSunDir: vec3f, arg_uSunColor: vec3f, arg_uCloudShadow: vec4f, arg_uResolution: vec2f, arg_viewMatrix: mat4x4f, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, in_drWindowXY: vec2f, in_vUv: vec2f, in_vLife: f32, in_vWorld: vec3f, in_vSeed: f32) -> vec4f {
dr_valeMIST_FRAG_frag_global = dr_valeMIST_FRAG_frag_DrInputs(array<vec3f,9>(arg_uSH_0, arg_uSH_1, arg_uSH_2, arg_uSH_3, arg_uSH_4, arg_uSH_5, arg_uSH_6, arg_uSH_7, arg_uSH_8), arg_uSunDir, arg_uSunColor, arg_uCloudShadow, arg_uResolution, arg_viewMatrix, arg_cameraPosition);
let drResult = dr_valeMIST_FRAG_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, in_drWindowXY, in_vUv, in_vLife, in_vWorld, in_vSeed);
return drResult.dr_valeMIST_FRAG_frag_drColor;
}
struct dr_valeMIST_FRAG_frag_DrInputs {
    uSH: array<vec3<f32>, 9>,
    uSunDir: vec3<f32>,
    uSunColor: vec3<f32>,
    uCloudShadow: vec4<f32>,
    uResolution: vec2<f32>,
    viewMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_valeMIST_FRAG_frag_FragmentOutput {
    dr_valeMIST_FRAG_frag_drColor: vec4<f32>,
}

const dr_valeMIST_FRAG_frag_SKY_POW: f32 = 1.7f;
const dr_valeMIST_FRAG_frag_CLOUD_POW: f32 = 1.7f;
const dr_valeMIST_FRAG_frag_CORE_SIZE: f32 = 2048f;
const dr_valeMIST_FRAG_frag_REGION_SIZE: f32 = 16384f;

var<private> dr_valeMIST_FRAG_frag_drWindowXY_1: vec2<f32>;
var<private> dr_valeMIST_FRAG_frag_vUv_1: vec2<f32>;
var<private> dr_valeMIST_FRAG_frag_vLife_1: f32;
var<private> dr_valeMIST_FRAG_frag_vWorld_1: vec3<f32>;
var<private> dr_valeMIST_FRAG_frag_vSeed_1: f32;
var<private> dr_valeMIST_FRAG_frag_drColor: vec4<f32>;
var<private> dr_valeMIST_FRAG_frag_global: dr_valeMIST_FRAG_frag_DrInputs;















fn dr_valeMIST_FRAG_frag_shIrradiance(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, n: vec3<f32>) -> vec3<f32> {
    var n_1: vec3<f32>;

    n_1 = n;
    let _e40 = dr_valeMIST_FRAG_frag_global.uSH[0];
    let _e45 = dr_valeMIST_FRAG_frag_global.uSH[1];
    let _e47 = n_1;
    let _e54 = dr_valeMIST_FRAG_frag_global.uSH[2];
    let _e56 = n_1;
    let _e63 = dr_valeMIST_FRAG_frag_global.uSH[3];
    let _e65 = n_1;
    let _e72 = dr_valeMIST_FRAG_frag_global.uSH[4];
    let _e74 = n_1;
    let _e77 = n_1;
    let _e84 = dr_valeMIST_FRAG_frag_global.uSH[5];
    let _e86 = n_1;
    let _e89 = n_1;
    let _e96 = dr_valeMIST_FRAG_frag_global.uSH[6];
    let _e99 = n_1;
    let _e102 = n_1;
    let _e112 = dr_valeMIST_FRAG_frag_global.uSH[7];
    let _e114 = n_1;
    let _e117 = n_1;
    let _e124 = dr_valeMIST_FRAG_frag_global.uSH[8];
    let _e126 = n_1;
    let _e128 = n_1;
    let _e131 = n_1;
    let _e133 = n_1;
    return max((((((((((_e40 * 0.282095f) + (_e45 * (0.488603f * _e47.y))) + (_e54 * (0.488603f * _e56.z))) + (_e63 * (0.488603f * _e65.x))) + (_e72 * ((1.092548f * _e74.x) * _e77.y))) + (_e84 * ((1.092548f * _e86.y) * _e89.z))) + (_e96 * (0.315392f * (((3f * _e99.z) * _e102.z) - 1f)))) + (_e112 * ((1.092548f * _e114.x) * _e117.z))) + (_e124 * (0.546274f * ((_e126.x * _e128.x) - (_e131.y * _e133.y))))), vec3(0f));
}

fn dr_valeMIST_FRAG_frag_coreWeight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var e: vec2<f32>;

    xz_1 = xz;
    let _e40 = xz_1;
    e = (abs(_e40) / vec2(1024f));
    let _e51 = e;
    let _e53 = e;
    return (1f - smoothstep(0.9f, 0.985f, max(_e51.x, _e53.y)));
}

fn dr_valeMIST_FRAG_frag_terrainSunVis(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, p: vec3<f32>) -> f32 {
    var p_1: vec3<f32>;
    var w: f32;
    var s: vec2<f32>;
    var g: f32;
    var pen: f32;

    p_1 = p;
    let _e40 = p_1;
    let _e42 = dr_valeMIST_FRAG_frag_coreWeight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, _e40.xz);
    w = _e42;
    let _e44 = p_1;
    let _e53 = textureSampleLevel(drTex3, drSampler3, ((_e44.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    s = _e53.xy;
    let _e56 = p_1;
    let _e65 = textureSampleLevel(drTex1, drSampler1, ((_e56.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    g = _e65.x;
    let _e68 = w;
    if (_e68 > 0f) {
        {
            let _e71 = s;
            let _e72 = p_1;
            let _e81 = textureSampleLevel(drTex2, drSampler2, ((_e72.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e83 = w;
            s = mix(_e71, _e81.xy, vec2(_e83));
            let _e86 = g;
            let _e87 = p_1;
            let _e96 = textureSampleLevel(drTex0, drSampler0, ((_e87.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e98 = w;
            g = mix(_e86, _e96.x, _e98);
        }
    }
    let _e101 = s;
    pen = (0.35f + (_e101.y * 0.012f));
    let _e107 = pen;
    let _e109 = pen;
    let _e110 = p_1;
    let _e112 = g;
    let _e113 = s;
    return smoothstep(-(_e107), _e109, (_e110.y - (_e112 + _e113.x)));
}

fn dr_valeMIST_FRAG_frag_cloudShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, p_2: vec3<f32>) -> f32 {
    var p_3: vec3<f32>;
    var q: vec2<f32>;
    var w_1: f32;

    p_3 = p_2;
    let _e40 = p_3;
    let _e42 = dr_valeMIST_FRAG_frag_global.uSunDir;
    let _e45 = p_3;
    let _e48 = dr_valeMIST_FRAG_frag_global.uSunDir;
    let _e55 = dr_valeMIST_FRAG_frag_global.uCloudShadow;
    q = ((_e40.xz + (_e42.xz * ((4300f - _e45.y) / max(_e48.y, 0.08f)))) + _e55.xy);
    let _e59 = q;
    let _e64 = textureSampleLevel(drTex4, drSampler4, (_e59 / vec2(9000f)), 0f);
    w_1 = _e64.x;
    let _e68 = dr_valeMIST_FRAG_frag_global.uCloudShadow;
    let _e70 = dr_valeMIST_FRAG_frag_global.uCloudShadow;
    let _e72 = dr_valeMIST_FRAG_frag_global.uCloudShadow;
    let _e76 = w_1;
    return (1f - (_e68.w * smoothstep(_e70.z, (_e72.z + 0.2f), _e76)));
}

fn dr_valeMIST_FRAG_frag_valeZ(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, uv: vec2<f32>) -> vec4<f32> {
    var uv_1: vec2<f32>;
    var s_1: vec2<i32>;

    uv_1 = uv;
    let _e41 = textureDimensions(drTex6, 0i);
    s_1 = vec2<i32>(_e41);
    let _e44 = uv_1;
    let _e45 = s_1;
    let _e51 = s_1;
    let _e57 = textureLoad(drTex6, clamp(vec2<i32>((_e44 * vec2<f32>(_e45))), vec2(0i), (_e51 - vec2(1i))), 0i);
    return _e57;
}

fn dr_valeMIST_FRAG_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>) {
    var p_4: vec2<f32>;
    var r: f32;
    var puff: f32;
    var a: f32;
    var sceneZ: f32;
    var viewZ: f32;
    var V: vec3<f32>;
    var vis: f32;
    var back: f32;
    var light: vec3<f32>;

    let _e38 = dr_valeMIST_FRAG_frag_vUv_1;
    p_4 = ((_e38 * 2f) - vec2(1f));
    let _e45 = p_4;
    r = length(_e45);
    let _e48 = dr_valeMIST_FRAG_frag_vUv_1;
    let _e51 = dr_valeMIST_FRAG_frag_vSeed_1;
    let _e56 = textureSample(drTex5, drSampler5, ((_e48 * 0.42f) + vec2((_e51 * 3.7f))));
    puff = _e56.x;
    let _e62 = r;
    let _e63 = puff;
    a = (1f - smoothstep(0f, 1f, (_e62 + ((_e63 - 0.5f) * 0.6f))));
    let _e72 = a;
    let _e73 = a;
    let _e77 = dr_valeMIST_FRAG_frag_vLife_1;
    let _e83 = dr_valeMIST_FRAG_frag_vLife_1;
    a = ((((_e72 * _e73) * smoothstep(0f, 0.15f, _e77)) * (1f - smoothstep(0.4f, 1f, _e83))) * 0.2f);
    let _e89 = dr_valeMIST_FRAG_frag_drWindowXY_1;
    let _e90 = dr_valeMIST_FRAG_frag_global.uResolution;
    let _e92 = dr_valeMIST_FRAG_frag_valeZ(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, (_e89 / _e90));
    sceneZ = _e92.x;
    let _e95 = dr_valeMIST_FRAG_frag_global.viewMatrix;
    let _e96 = dr_valeMIST_FRAG_frag_vWorld_1;
    viewZ = -((_e95 * vec4<f32>(_e96.x, _e96.y, _e96.z, 1f)).z);
    let _e106 = a;
    let _e107 = sceneZ;
    let _e108 = viewZ;
    let _e115 = viewZ;
    a = (_e106 * (clamp(((_e107 - _e108) * 0.12f), 0f, 1f) * clamp((_e115 * 0.08f), 0f, 1f)));
    let _e123 = a;
    if (_e123 < 0.004f) {
        discard;
    }
    let _e126 = dr_valeMIST_FRAG_frag_global.cameraPosition;
    let _e127 = dr_valeMIST_FRAG_frag_vWorld_1;
    V = normalize((_e126 - _e127));
    let _e131 = dr_valeMIST_FRAG_frag_vWorld_1;
    let _e132 = dr_valeMIST_FRAG_frag_terrainSunVis(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, _e131);
    let _e133 = dr_valeMIST_FRAG_frag_vWorld_1;
    let _e134 = dr_valeMIST_FRAG_frag_cloudShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, _e133);
    vis = (_e132 * _e134);
    let _e137 = V;
    let _e139 = dr_valeMIST_FRAG_frag_global.uSunDir;
    back = pow(clamp(dot(-(_e137), _e139), 0f, 1f), 2f);
    let _e147 = dr_valeMIST_FRAG_frag_global.uSunColor;
    let _e150 = vis;
    let _e154 = back;
    let _e162 = dr_valeMIST_FRAG_frag_shIrradiance(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, vec3<f32>(0f, 1f, 0f));
    light = ((((_e147 * 0.3183f) * _e150) * (0.5f + (2.2f * _e154))) + _e162);
    let _e169 = light;
    let _e170 = (vec3<f32>(0.74f, 0.77f, 0.8f) * _e169);
    let _e171 = a;
    dr_valeMIST_FRAG_frag_drColor = vec4<f32>(_e170.x, _e170.y, _e170.z, _e171);
    return;
}

fn dr_valeMIST_FRAG_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drWindowXY: vec2<f32>, vUv: vec2<f32>, vLife: f32, vWorld: vec3<f32>, vSeed: f32) -> dr_valeMIST_FRAG_frag_FragmentOutput {
    dr_valeMIST_FRAG_frag_drWindowXY_1 = drWindowXY;
    dr_valeMIST_FRAG_frag_vUv_1 = vUv;
    dr_valeMIST_FRAG_frag_vLife_1 = vLife;
    dr_valeMIST_FRAG_frag_vWorld_1 = vWorld;
    dr_valeMIST_FRAG_frag_vSeed_1 = vSeed;
    dr_valeMIST_FRAG_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6);
    let _e73 = dr_valeMIST_FRAG_frag_drColor;
    return dr_valeMIST_FRAG_frag_FragmentOutput(_e73);
}
`},MIST_VERT:{uniforms:[{name:"uTime",type:"float"},{name:"uWind",type:"vec3"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"iPos",type:"vec4"},{name:"iParam",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vUv",type:"vec2",read:"dr_valeMIST_VERT_vertResult.dr_valeMIST_VERT_vert_vUv"},{name:"vLife",type:"float",read:"dr_valeMIST_VERT_vertResult.dr_valeMIST_VERT_vert_vLife"},{name:"vWorld",type:"vec3",read:"dr_valeMIST_VERT_vertResult.dr_valeMIST_VERT_vert_vWorld"},{name:"vSeed",type:"float",read:"dr_valeMIST_VERT_vertResult.dr_valeMIST_VERT_vert_vSeed"}],wgsl:`fn dr_valeMIST_VERT_vert(arg_uTime: f32, arg_uWind: vec3f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_iPos: vec4f, in_iParam: vec4f, in_position: vec3f) -> vec4f {
dr_valeMIST_VERT_vert_global = dr_valeMIST_VERT_vert_DrInputs(arg_uTime, arg_uWind, arg_viewMatrix, arg_projectionMatrix);
dr_valeMIST_VERT_vertResult = dr_valeMIST_VERT_vert_main(in_iPos, in_iParam, in_position);
return dr_valeMIST_VERT_vertResult.dr_valeMIST_VERT_vert_gl_Position;
}
var<private> dr_valeMIST_VERT_vertResult: dr_valeMIST_VERT_vert_VertexOutput;
struct dr_valeMIST_VERT_vert_DrInputs {
    uTime: f32,
    uWind: vec3<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_valeMIST_VERT_vert_VertexOutput {
    dr_valeMIST_VERT_vert_vUv: vec2<f32>,
    dr_valeMIST_VERT_vert_vLife: f32,
    dr_valeMIST_VERT_vert_vWorld: vec3<f32>,
    dr_valeMIST_VERT_vert_vSeed: f32,
    dr_valeMIST_VERT_vert_gl_Position: vec4<f32>,
}

var<private> dr_valeMIST_VERT_vert_iPos_1: vec4<f32>;
var<private> dr_valeMIST_VERT_vert_iParam_1: vec4<f32>;
var<private> dr_valeMIST_VERT_vert_position_1: vec3<f32>;
var<private> dr_valeMIST_VERT_vert_vUv: vec2<f32>;
var<private> dr_valeMIST_VERT_vert_vLife: f32;
var<private> dr_valeMIST_VERT_vert_vWorld: vec3<f32>;
var<private> dr_valeMIST_VERT_vert_vSeed: f32;
var<private> dr_valeMIST_VERT_vert_global: dr_valeMIST_VERT_vert_DrInputs;
var<private> dr_valeMIST_VERT_vert_gl_Position: vec4<f32>;

fn dr_valeMIST_VERT_vert_main_1() {
    var t: f32;
    var c: vec3<f32>;
    var size: f32;
    var right: vec3<f32>;
    var up: vec3<f32>;
    var a: f32;
    var ca: f32;
    var sa: f32;
    var q: vec2<f32>;

    let _e15 = dr_valeMIST_VERT_vert_global.uTime;
    let _e16 = dr_valeMIST_VERT_vert_iParam_1;
    let _e19 = dr_valeMIST_VERT_vert_iParam_1;
    t = fract(((_e15 / _e16.w) + _e19.x));
    let _e24 = t;
    dr_valeMIST_VERT_vert_vLife = _e24;
    let _e25 = dr_valeMIST_VERT_vert_iParam_1;
    dr_valeMIST_VERT_vert_vSeed = _e25.x;
    let _e27 = dr_valeMIST_VERT_vert_iPos_1;
    let _e29 = dr_valeMIST_VERT_vert_global.uWind;
    let _e32 = dr_valeMIST_VERT_vert_global.uWind;
    let _e35 = t;
    let _e36 = dr_valeMIST_VERT_vert_iParam_1;
    let _e41 = dr_valeMIST_VERT_vert_iParam_1;
    c = (_e27.xyz + (vec3<f32>(_e29.x, 0f, _e32.z) * (((_e35 * _e36.w) * 2.2f) * _e41.z)));
    let _e48 = c;
    let _e50 = t;
    let _e51 = dr_valeMIST_VERT_vert_iParam_1;
    let _e54 = dr_valeMIST_VERT_vert_iParam_1;
    c.y = (_e48.y + ((_e50 * _e51.y) * _e54.w));
    let _e58 = c;
    let _e60 = c;
    let _e62 = dr_valeMIST_VERT_vert_iParam_1;
    let _e67 = dr_valeMIST_VERT_vert_iParam_1;
    let _e73 = dr_valeMIST_VERT_vert_iPos_1;
    let _e78 = t;
    let _e80 = (_e60.xz + (((vec2<f32>(sin((_e62.x * 40f)), cos((_e67.x * 57f))) * _e73.w) * 0.5f) * _e78));
    c.x = _e80.x;
    c.z = _e80.y;
    let _e85 = dr_valeMIST_VERT_vert_iPos_1;
    let _e89 = t;
    size = (_e85.w * (0.45f + (1.5f * _e89)));
    let _e98 = dr_valeMIST_VERT_vert_global.viewMatrix[0][0];
    let _e103 = dr_valeMIST_VERT_vert_global.viewMatrix[1][0];
    let _e108 = dr_valeMIST_VERT_vert_global.viewMatrix[2][0];
    right = normalize(vec3<f32>(_e98, _e103, _e108));
    let _e116 = dr_valeMIST_VERT_vert_global.viewMatrix[0][1];
    let _e121 = dr_valeMIST_VERT_vert_global.viewMatrix[1][1];
    let _e126 = dr_valeMIST_VERT_vert_global.viewMatrix[2][1];
    up = normalize(vec3<f32>(_e116, _e121, _e126));
    let _e130 = dr_valeMIST_VERT_vert_iParam_1;
    let _e134 = t;
    a = ((_e130.x * 6.283f) + (_e134 * 0.6f));
    let _e139 = a;
    ca = cos(_e139);
    let _e142 = a;
    sa = sin(_e142);
    let _e145 = dr_valeMIST_VERT_vert_position_1;
    let _e147 = ca;
    let _e149 = dr_valeMIST_VERT_vert_position_1;
    let _e151 = sa;
    let _e154 = dr_valeMIST_VERT_vert_position_1;
    let _e156 = sa;
    let _e158 = dr_valeMIST_VERT_vert_position_1;
    let _e160 = ca;
    q = vec2<f32>(((_e145.x * _e147) - (_e149.y * _e151)), ((_e154.x * _e156) + (_e158.y * _e160)));
    let _e165 = c;
    let _e166 = right;
    let _e167 = q;
    let _e170 = up;
    let _e171 = q;
    let _e175 = size;
    dr_valeMIST_VERT_vert_vWorld = (_e165 + (((_e166 * _e167.x) + (_e170 * _e171.y)) * _e175));
    let _e178 = dr_valeMIST_VERT_vert_position_1;
    dr_valeMIST_VERT_vert_vUv = ((_e178.xy * 0.5f) + vec2(0.5f));
    let _e186 = dr_valeMIST_VERT_vert_global.projectionMatrix;
    let _e187 = dr_valeMIST_VERT_vert_global.viewMatrix;
    let _e189 = dr_valeMIST_VERT_vert_vWorld;
    dr_valeMIST_VERT_vert_gl_Position = ((_e186 * _e187) * vec4<f32>(_e189.x, _e189.y, _e189.z, 1f));
    return;
}

fn dr_valeMIST_VERT_vert_main(iPos: vec4<f32>, iParam: vec4<f32>, position: vec3<f32>) -> dr_valeMIST_VERT_vert_VertexOutput {
    dr_valeMIST_VERT_vert_iPos_1 = iPos;
    dr_valeMIST_VERT_vert_iParam_1 = iParam;
    dr_valeMIST_VERT_vert_position_1 = position;
    dr_valeMIST_VERT_vert_main_1();
    let _e29 = dr_valeMIST_VERT_vert_vUv;
    let _e31 = dr_valeMIST_VERT_vert_vLife;
    let _e33 = dr_valeMIST_VERT_vert_vWorld;
    let _e35 = dr_valeMIST_VERT_vert_vSeed;
    let _e37 = dr_valeMIST_VERT_vert_gl_Position;
    return dr_valeMIST_VERT_vert_VertexOutput(_e29, _e31, _e33, _e35, _e37);
}
`},NOISE_BAKE:{uniforms:[],textures:[],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeNOISE_BAKE_frag(in_vUv: vec2f) -> vec4f {
let drResult = dr_valeNOISE_BAKE_frag_main(in_vUv);
return drResult.dr_valeNOISE_BAKE_frag_drColor;
}
struct dr_valeNOISE_BAKE_frag_FragmentOutput {
    dr_valeNOISE_BAKE_frag_drColor: vec4<f32>,
}

var<private> dr_valeNOISE_BAKE_frag_vUv_1: vec2<f32>;
var<private> dr_valeNOISE_BAKE_frag_drColor: vec4<f32>;

fn dr_valeNOISE_BAKE_frag_hash22_(p: vec2<f32>) -> vec2<f32> {
    var p_1: vec2<f32>;
    var p3_: vec3<f32>;

    p_1 = p;
    let _e4 = p_1;
    p3_ = fract((vec3<f32>(_e4.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e14 = p3_;
    let _e15 = p3_;
    let _e16 = p3_;
    p3_ = (_e14 + vec3(dot(_e15, (_e16.yzx + vec3(33.33f)))));
    let _e24 = p3_;
    let _e26 = p3_;
    let _e29 = p3_;
    return fract(((_e24.xx + _e26.yz) * _e29.zy));
}

fn dr_valeNOISE_BAKE_frag_pgn(p_2: vec2<f32>, per: vec2<f32>, seed: f32) -> f32 {
    var p_3: vec2<f32>;
    var per_1: vec2<f32>;
    var seed_1: f32;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;
    var ga: vec2<f32>;
    var gb: vec2<f32>;
    var gc: vec2<f32>;
    var gd: vec2<f32>;
    var a: f32;
    var b: f32;
    var c: f32;
    var d: f32;

    p_3 = p_2;
    per_1 = per;
    seed_1 = seed;
    let _e8 = p_3;
    i = floor(_e8);
    let _e11 = p_3;
    f = fract(_e11);
    let _e14 = f;
    let _e15 = f;
    let _e17 = f;
    let _e19 = f;
    let _e20 = f;
    u = (((_e14 * _e15) * _e17) * ((_e19 * ((_e20 * 6f) - vec2(15f))) + vec2(10f)));
    let _e32 = i;
    let _e33 = per_1;
    let _e38 = seed_1;
    let _e41 = dr_valeNOISE_BAKE_frag_hash22_(((_e32 - (floor((_e32 / _e33)) * _e33)) + vec2(_e38)));
    ga = ((_e41 * 2f) - vec2(1f));
    let _e48 = i;
    let _e54 = (_e48 + vec2<f32>(1f, 0f));
    let _e55 = per_1;
    let _e60 = seed_1;
    let _e63 = dr_valeNOISE_BAKE_frag_hash22_(((_e54 - (floor((_e54 / _e55)) * _e55)) + vec2(_e60)));
    gb = ((_e63 * 2f) - vec2(1f));
    let _e70 = i;
    let _e76 = (_e70 + vec2<f32>(0f, 1f));
    let _e77 = per_1;
    let _e82 = seed_1;
    let _e85 = dr_valeNOISE_BAKE_frag_hash22_(((_e76 - (floor((_e76 / _e77)) * _e77)) + vec2(_e82)));
    gc = ((_e85 * 2f) - vec2(1f));
    let _e92 = i;
    let _e98 = (_e92 + vec2<f32>(1f, 1f));
    let _e99 = per_1;
    let _e104 = seed_1;
    let _e107 = dr_valeNOISE_BAKE_frag_hash22_(((_e98 - (floor((_e98 / _e99)) * _e99)) + vec2(_e104)));
    gd = ((_e107 * 2f) - vec2(1f));
    let _e114 = ga;
    let _e115 = f;
    a = dot(_e114, _e115);
    let _e118 = gb;
    let _e119 = f;
    b = dot(_e118, (_e119 - vec2<f32>(1f, 0f)));
    let _e128 = gc;
    let _e129 = f;
    c = dot(_e128, (_e129 - vec2<f32>(0f, 1f)));
    let _e138 = gd;
    let _e139 = f;
    d = dot(_e138, (_e139 - vec2<f32>(1f, 1f)));
    let _e149 = a;
    let _e150 = b;
    let _e151 = u;
    let _e154 = c;
    let _e155 = d;
    let _e156 = u;
    let _e159 = u;
    return (1.6f * mix(mix(_e149, _e150, _e151.x), mix(_e154, _e155, _e156.x), _e159.y));
}

fn dr_valeNOISE_BAKE_frag_pfbm(uv: vec2<f32>, freq: vec2<f32>, oct: i32, seed_2: f32) -> f32 {
    var uv_1: vec2<f32>;
    var freq_1: vec2<f32>;
    var oct_1: i32;
    var seed_3: f32;
    var a_1: f32 = 0.5f;
    var s: f32 = 0f;
    var n: f32 = 0f;
    var i_1: i32 = 0i;

    uv_1 = uv;
    freq_1 = freq;
    oct_1 = oct;
    seed_3 = seed_2;
    loop {
        let _e18 = i_1;
        let _e19 = oct_1;
        if !((_e18 < _e19)) {
            break;
        }
        {
            let _e25 = s;
            let _e26 = a_1;
            let _e27 = uv_1;
            let _e28 = freq_1;
            let _e30 = freq_1;
            let _e31 = seed_3;
            let _e32 = i_1;
            let _e37 = dr_valeNOISE_BAKE_frag_pgn((_e27 * _e28), _e30, (_e31 + (f32(_e32) * 19.7f)));
            s = (_e25 + (_e26 * _e37));
            let _e40 = n;
            let _e41 = a_1;
            n = (_e40 + _e41);
            let _e43 = freq_1;
            freq_1 = (_e43 * 2f);
            let _e46 = a_1;
            a_1 = (_e46 * 0.5f);
        }
        continuing {
            let _e22 = i_1;
            i_1 = (_e22 + 1i);
        }
    }
    let _e49 = s;
    let _e50 = n;
    return (((_e49 / _e50) * 0.5f) + 0.5f);
}

fn dr_valeNOISE_BAKE_frag_main_1() {
    let _e2 = dr_valeNOISE_BAKE_frag_vUv_1;
    let _e7 = dr_valeNOISE_BAKE_frag_pfbm(_e2, vec2(4f), 6i, 1f);
    let _e8 = dr_valeNOISE_BAKE_frag_vUv_1;
    let _e13 = dr_valeNOISE_BAKE_frag_pfbm(_e8, vec2(4f), 6i, 7f);
    let _e14 = dr_valeNOISE_BAKE_frag_vUv_1;
    let _e19 = dr_valeNOISE_BAKE_frag_pfbm(_e14, vec2(6f), 5i, 13f);
    let _e20 = dr_valeNOISE_BAKE_frag_vUv_1;
    let _e25 = dr_valeNOISE_BAKE_frag_pfbm(_e20, vec2(3f), 6i, 23f);
    dr_valeNOISE_BAKE_frag_drColor = vec4<f32>(_e7, _e13, _e19, _e25);
    return;
}

fn dr_valeNOISE_BAKE_frag_main(vUv: vec2<f32>) -> dr_valeNOISE_BAKE_frag_FragmentOutput {
    dr_valeNOISE_BAKE_frag_vUv_1 = vUv;
    dr_valeNOISE_BAKE_frag_main_1();
    let _e7 = dr_valeNOISE_BAKE_frag_drColor;
    return dr_valeNOISE_BAKE_frag_FragmentOutput(_e7);
}
`},NOISE_GEN:{uniforms:[{name:"uSlice",type:"float"},{name:"uMode",type:"int"}],textures:[],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeNOISE_GEN_frag(arg_uSlice: f32, arg_uMode: i32, in_vUv: vec2f) -> vec4f {
dr_valeNOISE_GEN_frag_global = dr_valeNOISE_GEN_frag_DrInputs(arg_uSlice, arg_uMode);
let drResult = dr_valeNOISE_GEN_frag_main(in_vUv);
return drResult.dr_valeNOISE_GEN_frag_drColor;
}
struct dr_valeNOISE_GEN_frag_DrInputs {
    uSlice: f32,
    uMode: i32,
}

struct dr_valeNOISE_GEN_frag_FragmentOutput {
    dr_valeNOISE_GEN_frag_drColor: vec4<f32>,
}

var<private> dr_valeNOISE_GEN_frag_vUv_1: vec2<f32>;
var<private> dr_valeNOISE_GEN_frag_drColor: vec4<f32>;
var<private> dr_valeNOISE_GEN_frag_global: dr_valeNOISE_GEN_frag_DrInputs;

fn dr_valeNOISE_GEN_frag_h33_(p: vec3<f32>) -> vec3<f32> {
    var p_1: vec3<f32>;
    var q: vec3<u32>;

    p_1 = p;
    let _e8 = p_1;
    q = (vec3<u32>(vec3<i32>(_e8)) * vec3<u32>(1597334673u, 3812015801u, 2798796415u));
    let _e17 = q;
    let _e19 = q;
    let _e22 = q;
    q = (((_e17.x ^ _e19.y) ^ _e22.z) * vec3<u32>(1597334673u, 3812015801u, 2798796415u));
    let _e33 = q;
    return (vec3(-1f) + ((2f * vec3<f32>(_e33)) * 0.00000000023283064f));
}

fn dr_valeNOISE_GEN_frag_gradNoise(x: vec3<f32>, freq: f32) -> f32 {
    var x_1: vec3<f32>;
    var freq_1: f32;
    var p_2: vec3<f32>;
    var w: vec3<f32>;
    var u: vec3<f32>;
    var ga: vec3<f32>;
    var gb: vec3<f32>;
    var gc: vec3<f32>;
    var gd: vec3<f32>;
    var ge: vec3<f32>;
    var gf: vec3<f32>;
    var gg: vec3<f32>;
    var gh: vec3<f32>;
    var va: f32;
    var vb: f32;
    var vc: f32;
    var vd: f32;
    var ve: f32;
    var vf: f32;
    var vg: f32;
    var vh: f32;

    x_1 = x;
    freq_1 = freq;
    let _e10 = x_1;
    p_2 = floor(_e10);
    let _e13 = x_1;
    w = fract(_e13);
    let _e16 = w;
    let _e17 = w;
    let _e19 = w;
    let _e21 = w;
    let _e22 = w;
    u = (((_e16 * _e17) * _e19) * ((_e21 * ((_e22 * 6f) - vec3(15f))) + vec3(10f)));
    let _e34 = p_2;
    let _e42 = (_e34 + vec3<f32>(0f, 0f, 0f));
    let _e43 = freq_1;
    let _e44 = vec3(_e43);
    let _e49 = dr_valeNOISE_GEN_frag_h33_((_e42 - (floor((_e42 / _e44)) * _e44)));
    ga = _e49;
    let _e51 = p_2;
    let _e59 = (_e51 + vec3<f32>(1f, 0f, 0f));
    let _e60 = freq_1;
    let _e61 = vec3(_e60);
    let _e66 = dr_valeNOISE_GEN_frag_h33_((_e59 - (floor((_e59 / _e61)) * _e61)));
    gb = _e66;
    let _e68 = p_2;
    let _e76 = (_e68 + vec3<f32>(0f, 1f, 0f));
    let _e77 = freq_1;
    let _e78 = vec3(_e77);
    let _e83 = dr_valeNOISE_GEN_frag_h33_((_e76 - (floor((_e76 / _e78)) * _e78)));
    gc = _e83;
    let _e85 = p_2;
    let _e93 = (_e85 + vec3<f32>(1f, 1f, 0f));
    let _e94 = freq_1;
    let _e95 = vec3(_e94);
    let _e100 = dr_valeNOISE_GEN_frag_h33_((_e93 - (floor((_e93 / _e95)) * _e95)));
    gd = _e100;
    let _e102 = p_2;
    let _e110 = (_e102 + vec3<f32>(0f, 0f, 1f));
    let _e111 = freq_1;
    let _e112 = vec3(_e111);
    let _e117 = dr_valeNOISE_GEN_frag_h33_((_e110 - (floor((_e110 / _e112)) * _e112)));
    ge = _e117;
    let _e119 = p_2;
    let _e127 = (_e119 + vec3<f32>(1f, 0f, 1f));
    let _e128 = freq_1;
    let _e129 = vec3(_e128);
    let _e134 = dr_valeNOISE_GEN_frag_h33_((_e127 - (floor((_e127 / _e129)) * _e129)));
    gf = _e134;
    let _e136 = p_2;
    let _e144 = (_e136 + vec3<f32>(0f, 1f, 1f));
    let _e145 = freq_1;
    let _e146 = vec3(_e145);
    let _e151 = dr_valeNOISE_GEN_frag_h33_((_e144 - (floor((_e144 / _e146)) * _e146)));
    gg = _e151;
    let _e153 = p_2;
    let _e161 = (_e153 + vec3<f32>(1f, 1f, 1f));
    let _e162 = freq_1;
    let _e163 = vec3(_e162);
    let _e168 = dr_valeNOISE_GEN_frag_h33_((_e161 - (floor((_e161 / _e163)) * _e163)));
    gh = _e168;
    let _e170 = ga;
    let _e171 = w;
    va = dot(_e170, (_e171 - vec3<f32>(0f, 0f, 0f)));
    let _e182 = gb;
    let _e183 = w;
    vb = dot(_e182, (_e183 - vec3<f32>(1f, 0f, 0f)));
    let _e194 = gc;
    let _e195 = w;
    vc = dot(_e194, (_e195 - vec3<f32>(0f, 1f, 0f)));
    let _e206 = gd;
    let _e207 = w;
    vd = dot(_e206, (_e207 - vec3<f32>(1f, 1f, 0f)));
    let _e218 = ge;
    let _e219 = w;
    ve = dot(_e218, (_e219 - vec3<f32>(0f, 0f, 1f)));
    let _e230 = gf;
    let _e231 = w;
    vf = dot(_e230, (_e231 - vec3<f32>(1f, 0f, 1f)));
    let _e242 = gg;
    let _e243 = w;
    vg = dot(_e242, (_e243 - vec3<f32>(0f, 1f, 1f)));
    let _e254 = gh;
    let _e255 = w;
    vh = dot(_e254, (_e255 - vec3<f32>(1f, 1f, 1f)));
    let _e266 = va;
    let _e267 = u;
    let _e269 = vb;
    let _e270 = va;
    let _e274 = u;
    let _e276 = vc;
    let _e277 = va;
    let _e281 = u;
    let _e283 = ve;
    let _e284 = va;
    let _e288 = u;
    let _e290 = u;
    let _e293 = va;
    let _e294 = vb;
    let _e296 = vc;
    let _e298 = vd;
    let _e302 = u;
    let _e304 = u;
    let _e307 = va;
    let _e308 = vc;
    let _e310 = ve;
    let _e312 = vg;
    let _e316 = u;
    let _e318 = u;
    let _e321 = va;
    let _e322 = vb;
    let _e324 = ve;
    let _e326 = vf;
    let _e330 = u;
    let _e332 = u;
    let _e335 = u;
    let _e338 = va;
    let _e340 = vb;
    let _e342 = vc;
    let _e344 = vd;
    let _e346 = ve;
    let _e348 = vf;
    let _e350 = vg;
    let _e352 = vh;
    return (((((((_e266 + (_e267.x * (_e269 - _e270))) + (_e274.y * (_e276 - _e277))) + (_e281.z * (_e283 - _e284))) + ((_e288.x * _e290.y) * (((_e293 - _e294) - _e296) + _e298))) + ((_e302.y * _e304.z) * (((_e307 - _e308) - _e310) + _e312))) + ((_e316.z * _e318.x) * (((_e321 - _e322) - _e324) + _e326))) + (((_e330.x * _e332.y) * _e335.z) * (((((((-(_e338) + _e340) + _e342) - _e344) + _e346) - _e348) - _e350) + _e352)));
}

fn dr_valeNOISE_GEN_frag_worley(uv: vec3<f32>, freq_2: f32) -> f32 {
    var uv_1: vec3<f32>;
    var freq_3: f32;
    var id: vec3<f32>;
    var p_3: vec3<f32>;
    var md: f32 = 10000f;
    var x_2: f32 = -1f;
    var y: f32;
    var z: f32;
    var o: vec3<f32>;
    var h: vec3<f32>;
    var d: vec3<f32>;

    uv_1 = uv;
    freq_3 = freq_2;
    let _e10 = uv_1;
    id = floor(_e10);
    let _e13 = uv_1;
    p_3 = fract(_e13);
    loop {
        let _e21 = x_2;
        if !((_e21 <= 1f)) {
            break;
        }
        y = -1f;
        loop {
            let _e31 = y;
            if !((_e31 <= 1f)) {
                break;
            }
            z = -1f;
            loop {
                let _e41 = z;
                if !((_e41 <= 1f)) {
                    break;
                }
                {
                    let _e48 = x_2;
                    let _e49 = y;
                    let _e50 = z;
                    o = vec3<f32>(_e48, _e49, _e50);
                    let _e53 = id;
                    let _e54 = o;
                    let _e55 = (_e53 + _e54);
                    let _e56 = freq_3;
                    let _e57 = vec3(_e56);
                    let _e62 = dr_valeNOISE_GEN_frag_h33_((_e55 - (floor((_e55 / _e57)) * _e57)));
                    let _e68 = o;
                    h = (((_e62 * 0.5f) + vec3(0.5f)) + _e68);
                    let _e71 = p_3;
                    let _e72 = h;
                    d = (_e71 - _e72);
                    let _e75 = md;
                    let _e76 = d;
                    let _e77 = d;
                    md = min(_e75, dot(_e76, _e77));
                }
                continuing {
                    let _e45 = z;
                    z = (_e45 + 1f);
                }
            }
            continuing {
                let _e35 = y;
                y = (_e35 + 1f);
            }
        }
        continuing {
            let _e25 = x_2;
            x_2 = (_e25 + 1f);
        }
    }
    let _e81 = md;
    return (1f - _e81);
}

fn dr_valeNOISE_GEN_frag_perlinFbm(p_4: vec3<f32>, freq_4: f32, oct: i32) -> f32 {
    var p_5: vec3<f32>;
    var freq_5: f32;
    var oct_1: i32;
    var g: f32 = 0.5547847f;
    var amp: f32 = 1f;
    var n: f32 = 0f;
    var i: i32 = 0i;

    p_5 = p_4;
    freq_5 = freq_4;
    oct_1 = oct;
    loop {
        let _e22 = i;
        let _e23 = oct_1;
        if !((_e22 < _e23)) {
            break;
        }
        {
            let _e29 = n;
            let _e30 = amp;
            let _e31 = p_5;
            let _e32 = freq_5;
            let _e34 = freq_5;
            let _e35 = dr_valeNOISE_GEN_frag_gradNoise((_e31 * _e32), _e34);
            n = (_e29 + (_e30 * _e35));
            let _e38 = freq_5;
            freq_5 = (_e38 * 2f);
            let _e41 = amp;
            let _e42 = g;
            amp = (_e41 * _e42);
        }
        continuing {
            let _e26 = i;
            i = (_e26 + 1i);
        }
    }
    let _e44 = n;
    return _e44;
}

fn dr_valeNOISE_GEN_frag_worleyFbm(p_6: vec3<f32>, freq_6: f32) -> f32 {
    var p_7: vec3<f32>;
    var freq_7: f32;

    p_7 = p_6;
    freq_7 = freq_6;
    let _e10 = p_7;
    let _e11 = freq_7;
    let _e13 = freq_7;
    let _e14 = dr_valeNOISE_GEN_frag_worley((_e10 * _e11), _e13);
    let _e17 = p_7;
    let _e18 = freq_7;
    let _e22 = freq_7;
    let _e25 = dr_valeNOISE_GEN_frag_worley(((_e17 * _e18) * 2f), (_e22 * 2f));
    let _e29 = p_7;
    let _e30 = freq_7;
    let _e34 = freq_7;
    let _e37 = dr_valeNOISE_GEN_frag_worley(((_e29 * _e30) * 4f), (_e34 * 4f));
    return (((_e14 * 0.625f) + (_e25 * 0.25f)) + (_e37 * 0.125f));
}

fn dr_valeNOISE_GEN_frag_rmp(x_3: f32, a: f32, b: f32, c: f32, d_1: f32) -> f32 {
    var x_4: f32;
    var a_1: f32;
    var b_1: f32;
    var c_1: f32;
    var d_2: f32;

    x_4 = x_3;
    a_1 = a;
    b_1 = b;
    c_1 = c;
    d_2 = d_1;
    let _e16 = x_4;
    let _e17 = a_1;
    let _e19 = b_1;
    let _e20 = a_1;
    let _e23 = d_2;
    let _e24 = c_1;
    let _e27 = c_1;
    return ((((_e16 - _e17) / (_e19 - _e20)) * (_e23 - _e24)) + _e27);
}

fn dr_valeNOISE_GEN_frag_perlinWorley(p_8: vec3<f32>, freq_8: f32) -> f32 {
    var p_9: vec3<f32>;
    var freq_9: f32;
    var pf: f32;

    p_9 = p_8;
    freq_9 = freq_8;
    let _e11 = p_9;
    let _e12 = freq_9;
    let _e14 = dr_valeNOISE_GEN_frag_perlinFbm(_e11, _e12, 6i);
    pf = mix(1f, _e14, 0.5f);
    let _e18 = pf;
    pf = abs(((_e18 * 2f) - 1f));
    let _e24 = pf;
    let _e27 = p_9;
    let _e28 = freq_9;
    let _e29 = dr_valeNOISE_GEN_frag_worleyFbm(_e27, _e28);
    let _e31 = dr_valeNOISE_GEN_frag_rmp(_e24, 0f, 1f, _e29, 1f);
    return _e31;
}

fn dr_valeNOISE_GEN_frag_main_1() {
    var p_10: vec3<f32>;
    var pw: f32;
    var lf: f32;
    var base: f32;
    var hf: f32;
    var a_2: f32;
    var b_2: f32;
    var c_2: f32;
    var t: f32;

    let _e6 = dr_valeNOISE_GEN_frag_vUv_1;
    let _e7 = dr_valeNOISE_GEN_frag_global.uSlice;
    p_10 = vec3<f32>(_e6.x, _e6.y, _e7);
    let _e12 = dr_valeNOISE_GEN_frag_global.uMode;
    if (_e12 == 0i) {
        {
            let _e15 = p_10;
            let _e17 = dr_valeNOISE_GEN_frag_perlinWorley(_e15, 4f);
            pw = _e17;
            let _e19 = p_10;
            let _e21 = dr_valeNOISE_GEN_frag_worleyFbm(_e19, 4f);
            let _e24 = p_10;
            let _e26 = dr_valeNOISE_GEN_frag_worleyFbm(_e24, 8f);
            let _e30 = p_10;
            let _e32 = dr_valeNOISE_GEN_frag_worleyFbm(_e30, 16f);
            lf = (((_e21 * 0.625f) + (_e26 * 0.25f)) + (_e32 * 0.125f));
            let _e37 = pw;
            let _e38 = lf;
            let _e44 = dr_valeNOISE_GEN_frag_rmp(_e37, (_e38 - 1f), 1f, 0f, 1f);
            base = _e44;
            let _e46 = base;
            let _e54 = lf;
            dr_valeNOISE_GEN_frag_drColor = vec4<f32>(clamp(((_e46 - 0.62f) / 0.35f), 0f, 1f), _e54, 0f, 1f);
            return;
        }
    } else {
        let _e58 = dr_valeNOISE_GEN_frag_global.uMode;
        if (_e58 == 1i) {
            {
                let _e61 = p_10;
                let _e63 = dr_valeNOISE_GEN_frag_worleyFbm(_e61, 2f);
                let _e66 = p_10;
                let _e68 = dr_valeNOISE_GEN_frag_worleyFbm(_e66, 4f);
                let _e72 = p_10;
                let _e74 = dr_valeNOISE_GEN_frag_worleyFbm(_e72, 8f);
                hf = (((_e63 * 0.625f) + (_e68 * 0.25f)) + (_e74 * 0.125f));
                let _e79 = hf;
                let _e87 = p_10;
                let _e89 = dr_valeNOISE_GEN_frag_worleyFbm(_e87, 6f);
                dr_valeNOISE_GEN_frag_drColor = vec4<f32>(clamp(((_e79 - 0.45f) / 0.47f), 0f, 1f), _e89, 0f, 1f);
                return;
            }
        } else {
            {
                let _e93 = dr_valeNOISE_GEN_frag_vUv_1;
                let _e99 = dr_valeNOISE_GEN_frag_perlinWorley(vec3<f32>(_e93.x, _e93.y, 0.31f), 2f);
                a_2 = _e99;
                let _e101 = dr_valeNOISE_GEN_frag_vUv_1;
                let _e107 = dr_valeNOISE_GEN_frag_perlinWorley(vec3<f32>(_e101.x, _e101.y, 0.67f), 5f);
                b_2 = _e107;
                let _e109 = dr_valeNOISE_GEN_frag_vUv_1;
                let _e115 = dr_valeNOISE_GEN_frag_perlinWorley(vec3<f32>(_e109.x, _e109.y, 0.89f), 11f);
                c_2 = _e115;
                let _e117 = dr_valeNOISE_GEN_frag_vUv_1;
                let _e124 = dr_valeNOISE_GEN_frag_perlinFbm(vec3<f32>(_e117.x, _e117.y, 0.13f), 3f, 3i);
                t = ((_e124 * 0.5f) + 0.5f);
                let _e130 = a_2;
                let _e133 = b_2;
                let _e137 = c_2;
                let _e148 = t;
                dr_valeNOISE_GEN_frag_drColor = vec4<f32>(clamp((((((_e130 * 0.34f) + (_e133 * 0.5f)) + (_e137 * 0.26f)) - 0.7f) / 0.27f), 0f, 1f), clamp(((_e148 - 0.25f) / 0.45f), 0f, 1f), 0f, 1f);
                return;
            }
        }
    }
}

fn dr_valeNOISE_GEN_frag_main(vUv: vec2<f32>) -> dr_valeNOISE_GEN_frag_FragmentOutput {
    dr_valeNOISE_GEN_frag_vUv_1 = vUv;
    dr_valeNOISE_GEN_frag_main_1();
    let _e11 = dr_valeNOISE_GEN_frag_drColor;
    return dr_valeNOISE_GEN_frag_FragmentOutput(_e11);
}
`},NORMAL_BAKE:{uniforms:[{name:"uTexel",type:"float"},{name:"uRes",type:"float"}],textures:[{name:"uH",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeNORMAL_BAKE_frag(arg_uTexel: f32, arg_uRes: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_vUv: vec2f) -> vec4f {
dr_valeNORMAL_BAKE_frag_global = dr_valeNORMAL_BAKE_frag_DrInputs(arg_uTexel, arg_uRes);
let drResult = dr_valeNORMAL_BAKE_frag_main(drTex0, drSampler0, in_vUv);
return drResult.dr_valeNORMAL_BAKE_frag_drColor;
}
struct dr_valeNORMAL_BAKE_frag_DrInputs {
    uTexel: f32,
    uRes: f32,
}

struct dr_valeNORMAL_BAKE_frag_FragmentOutput {
    dr_valeNORMAL_BAKE_frag_drColor: vec4<f32>,
}

var<private> dr_valeNORMAL_BAKE_frag_vUv_1: vec2<f32>;
var<private> dr_valeNORMAL_BAKE_frag_drColor: vec4<f32>;
var<private> dr_valeNORMAL_BAKE_frag_global: dr_valeNORMAL_BAKE_frag_DrInputs;



fn dr_valeNORMAL_BAKE_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var e: f32;
    var hl: f32;
    var hr: f32;
    var hd: f32;
    var hu: f32;
    var hc: f32;
    var n: vec3<f32>;
    var curv: f32;
    var cliff: f32;

    let _e9 = dr_valeNORMAL_BAKE_frag_global.uRes;
    e = (1f / _e9);
    let _e12 = dr_valeNORMAL_BAKE_frag_vUv_1;
    let _e13 = e;
    let _e18 = textureSampleLevel(drTex0, drSampler0, (_e12 - vec2<f32>(_e13, 0f)), 0f);
    hl = _e18.x;
    let _e21 = dr_valeNORMAL_BAKE_frag_vUv_1;
    let _e22 = e;
    let _e27 = textureSampleLevel(drTex0, drSampler0, (_e21 + vec2<f32>(_e22, 0f)), 0f);
    hr = _e27.x;
    let _e30 = dr_valeNORMAL_BAKE_frag_vUv_1;
    let _e32 = e;
    let _e36 = textureSampleLevel(drTex0, drSampler0, (_e30 - vec2<f32>(0f, _e32)), 0f);
    hd = _e36.x;
    let _e39 = dr_valeNORMAL_BAKE_frag_vUv_1;
    let _e41 = e;
    let _e45 = textureSampleLevel(drTex0, drSampler0, (_e39 + vec2<f32>(0f, _e41)), 0f);
    hu = _e45.x;
    let _e48 = dr_valeNORMAL_BAKE_frag_vUv_1;
    let _e50 = textureSampleLevel(drTex0, drSampler0, _e48, 0f);
    hc = _e50.x;
    let _e53 = hl;
    let _e54 = hr;
    let _e57 = dr_valeNORMAL_BAKE_frag_global.uTexel;
    let _e59 = hd;
    let _e60 = hu;
    n = normalize(vec3<f32>((_e53 - _e54), (2f * _e57), (_e59 - _e60)));
    let _e65 = hl;
    let _e66 = hr;
    let _e68 = hd;
    let _e70 = hu;
    let _e73 = hc;
    let _e76 = dr_valeNORMAL_BAKE_frag_global.uTexel;
    curv = (((((_e65 + _e66) + _e68) + _e70) - (4f * _e73)) / _e76);
    let _e82 = n;
    cliff = smoothstep(0.26f, 0.5f, (1f - _e82.y));
    let _e87 = n;
    let _e93 = ((_e87.xz * 0.5f) + vec2(0.5f));
    let _e94 = curv;
    let _e102 = cliff;
    dr_valeNORMAL_BAKE_frag_drColor = vec4<f32>(_e93.x, _e93.y, clamp(((_e94 * 0.25f) + 0.5f), 0f, 1f), _e102);
    return;
}

fn dr_valeNORMAL_BAKE_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vUv: vec2<f32>) -> dr_valeNORMAL_BAKE_frag_FragmentOutput {
    dr_valeNORMAL_BAKE_frag_vUv_1 = vUv;
    dr_valeNORMAL_BAKE_frag_main_1(drTex0, drSampler0);
    let _e15 = dr_valeNORMAL_BAKE_frag_drColor;
    return dr_valeNORMAL_BAKE_frag_FragmentOutput(_e15);
}
`},PATH_BAKE:{uniforms:[{name:"uSeg",type:"vec4",count:96},{name:"uRad",type:"float",count:96},{name:"uCount",type:"int"},{name:"uSize",type:"float"}],textures:[],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valePATH_BAKE_frag(arg_uSeg_0: vec4f, arg_uSeg_1: vec4f, arg_uSeg_2: vec4f, arg_uSeg_3: vec4f, arg_uSeg_4: vec4f, arg_uSeg_5: vec4f, arg_uSeg_6: vec4f, arg_uSeg_7: vec4f, arg_uSeg_8: vec4f, arg_uSeg_9: vec4f, arg_uSeg_10: vec4f, arg_uSeg_11: vec4f, arg_uSeg_12: vec4f, arg_uSeg_13: vec4f, arg_uSeg_14: vec4f, arg_uSeg_15: vec4f, arg_uSeg_16: vec4f, arg_uSeg_17: vec4f, arg_uSeg_18: vec4f, arg_uSeg_19: vec4f, arg_uSeg_20: vec4f, arg_uSeg_21: vec4f, arg_uSeg_22: vec4f, arg_uSeg_23: vec4f, arg_uSeg_24: vec4f, arg_uSeg_25: vec4f, arg_uSeg_26: vec4f, arg_uSeg_27: vec4f, arg_uSeg_28: vec4f, arg_uSeg_29: vec4f, arg_uSeg_30: vec4f, arg_uSeg_31: vec4f, arg_uSeg_32: vec4f, arg_uSeg_33: vec4f, arg_uSeg_34: vec4f, arg_uSeg_35: vec4f, arg_uSeg_36: vec4f, arg_uSeg_37: vec4f, arg_uSeg_38: vec4f, arg_uSeg_39: vec4f, arg_uSeg_40: vec4f, arg_uSeg_41: vec4f, arg_uSeg_42: vec4f, arg_uSeg_43: vec4f, arg_uSeg_44: vec4f, arg_uSeg_45: vec4f, arg_uSeg_46: vec4f, arg_uSeg_47: vec4f, arg_uSeg_48: vec4f, arg_uSeg_49: vec4f, arg_uSeg_50: vec4f, arg_uSeg_51: vec4f, arg_uSeg_52: vec4f, arg_uSeg_53: vec4f, arg_uSeg_54: vec4f, arg_uSeg_55: vec4f, arg_uSeg_56: vec4f, arg_uSeg_57: vec4f, arg_uSeg_58: vec4f, arg_uSeg_59: vec4f, arg_uSeg_60: vec4f, arg_uSeg_61: vec4f, arg_uSeg_62: vec4f, arg_uSeg_63: vec4f, arg_uSeg_64: vec4f, arg_uSeg_65: vec4f, arg_uSeg_66: vec4f, arg_uSeg_67: vec4f, arg_uSeg_68: vec4f, arg_uSeg_69: vec4f, arg_uSeg_70: vec4f, arg_uSeg_71: vec4f, arg_uSeg_72: vec4f, arg_uSeg_73: vec4f, arg_uSeg_74: vec4f, arg_uSeg_75: vec4f, arg_uSeg_76: vec4f, arg_uSeg_77: vec4f, arg_uSeg_78: vec4f, arg_uSeg_79: vec4f, arg_uSeg_80: vec4f, arg_uSeg_81: vec4f, arg_uSeg_82: vec4f, arg_uSeg_83: vec4f, arg_uSeg_84: vec4f, arg_uSeg_85: vec4f, arg_uSeg_86: vec4f, arg_uSeg_87: vec4f, arg_uSeg_88: vec4f, arg_uSeg_89: vec4f, arg_uSeg_90: vec4f, arg_uSeg_91: vec4f, arg_uSeg_92: vec4f, arg_uSeg_93: vec4f, arg_uSeg_94: vec4f, arg_uSeg_95: vec4f, arg_uRad_0: f32, arg_uRad_1: f32, arg_uRad_2: f32, arg_uRad_3: f32, arg_uRad_4: f32, arg_uRad_5: f32, arg_uRad_6: f32, arg_uRad_7: f32, arg_uRad_8: f32, arg_uRad_9: f32, arg_uRad_10: f32, arg_uRad_11: f32, arg_uRad_12: f32, arg_uRad_13: f32, arg_uRad_14: f32, arg_uRad_15: f32, arg_uRad_16: f32, arg_uRad_17: f32, arg_uRad_18: f32, arg_uRad_19: f32, arg_uRad_20: f32, arg_uRad_21: f32, arg_uRad_22: f32, arg_uRad_23: f32, arg_uRad_24: f32, arg_uRad_25: f32, arg_uRad_26: f32, arg_uRad_27: f32, arg_uRad_28: f32, arg_uRad_29: f32, arg_uRad_30: f32, arg_uRad_31: f32, arg_uRad_32: f32, arg_uRad_33: f32, arg_uRad_34: f32, arg_uRad_35: f32, arg_uRad_36: f32, arg_uRad_37: f32, arg_uRad_38: f32, arg_uRad_39: f32, arg_uRad_40: f32, arg_uRad_41: f32, arg_uRad_42: f32, arg_uRad_43: f32, arg_uRad_44: f32, arg_uRad_45: f32, arg_uRad_46: f32, arg_uRad_47: f32, arg_uRad_48: f32, arg_uRad_49: f32, arg_uRad_50: f32, arg_uRad_51: f32, arg_uRad_52: f32, arg_uRad_53: f32, arg_uRad_54: f32, arg_uRad_55: f32, arg_uRad_56: f32, arg_uRad_57: f32, arg_uRad_58: f32, arg_uRad_59: f32, arg_uRad_60: f32, arg_uRad_61: f32, arg_uRad_62: f32, arg_uRad_63: f32, arg_uRad_64: f32, arg_uRad_65: f32, arg_uRad_66: f32, arg_uRad_67: f32, arg_uRad_68: f32, arg_uRad_69: f32, arg_uRad_70: f32, arg_uRad_71: f32, arg_uRad_72: f32, arg_uRad_73: f32, arg_uRad_74: f32, arg_uRad_75: f32, arg_uRad_76: f32, arg_uRad_77: f32, arg_uRad_78: f32, arg_uRad_79: f32, arg_uRad_80: f32, arg_uRad_81: f32, arg_uRad_82: f32, arg_uRad_83: f32, arg_uRad_84: f32, arg_uRad_85: f32, arg_uRad_86: f32, arg_uRad_87: f32, arg_uRad_88: f32, arg_uRad_89: f32, arg_uRad_90: f32, arg_uRad_91: f32, arg_uRad_92: f32, arg_uRad_93: f32, arg_uRad_94: f32, arg_uRad_95: f32, arg_uCount: i32, arg_uSize: f32, in_vUv: vec2f) -> vec4f {
dr_valePATH_BAKE_frag_global = dr_valePATH_BAKE_frag_DrInputs(array<vec4f,96>(arg_uSeg_0, arg_uSeg_1, arg_uSeg_2, arg_uSeg_3, arg_uSeg_4, arg_uSeg_5, arg_uSeg_6, arg_uSeg_7, arg_uSeg_8, arg_uSeg_9, arg_uSeg_10, arg_uSeg_11, arg_uSeg_12, arg_uSeg_13, arg_uSeg_14, arg_uSeg_15, arg_uSeg_16, arg_uSeg_17, arg_uSeg_18, arg_uSeg_19, arg_uSeg_20, arg_uSeg_21, arg_uSeg_22, arg_uSeg_23, arg_uSeg_24, arg_uSeg_25, arg_uSeg_26, arg_uSeg_27, arg_uSeg_28, arg_uSeg_29, arg_uSeg_30, arg_uSeg_31, arg_uSeg_32, arg_uSeg_33, arg_uSeg_34, arg_uSeg_35, arg_uSeg_36, arg_uSeg_37, arg_uSeg_38, arg_uSeg_39, arg_uSeg_40, arg_uSeg_41, arg_uSeg_42, arg_uSeg_43, arg_uSeg_44, arg_uSeg_45, arg_uSeg_46, arg_uSeg_47, arg_uSeg_48, arg_uSeg_49, arg_uSeg_50, arg_uSeg_51, arg_uSeg_52, arg_uSeg_53, arg_uSeg_54, arg_uSeg_55, arg_uSeg_56, arg_uSeg_57, arg_uSeg_58, arg_uSeg_59, arg_uSeg_60, arg_uSeg_61, arg_uSeg_62, arg_uSeg_63, arg_uSeg_64, arg_uSeg_65, arg_uSeg_66, arg_uSeg_67, arg_uSeg_68, arg_uSeg_69, arg_uSeg_70, arg_uSeg_71, arg_uSeg_72, arg_uSeg_73, arg_uSeg_74, arg_uSeg_75, arg_uSeg_76, arg_uSeg_77, arg_uSeg_78, arg_uSeg_79, arg_uSeg_80, arg_uSeg_81, arg_uSeg_82, arg_uSeg_83, arg_uSeg_84, arg_uSeg_85, arg_uSeg_86, arg_uSeg_87, arg_uSeg_88, arg_uSeg_89, arg_uSeg_90, arg_uSeg_91, arg_uSeg_92, arg_uSeg_93, arg_uSeg_94, arg_uSeg_95), array<f32,96>(arg_uRad_0, arg_uRad_1, arg_uRad_2, arg_uRad_3, arg_uRad_4, arg_uRad_5, arg_uRad_6, arg_uRad_7, arg_uRad_8, arg_uRad_9, arg_uRad_10, arg_uRad_11, arg_uRad_12, arg_uRad_13, arg_uRad_14, arg_uRad_15, arg_uRad_16, arg_uRad_17, arg_uRad_18, arg_uRad_19, arg_uRad_20, arg_uRad_21, arg_uRad_22, arg_uRad_23, arg_uRad_24, arg_uRad_25, arg_uRad_26, arg_uRad_27, arg_uRad_28, arg_uRad_29, arg_uRad_30, arg_uRad_31, arg_uRad_32, arg_uRad_33, arg_uRad_34, arg_uRad_35, arg_uRad_36, arg_uRad_37, arg_uRad_38, arg_uRad_39, arg_uRad_40, arg_uRad_41, arg_uRad_42, arg_uRad_43, arg_uRad_44, arg_uRad_45, arg_uRad_46, arg_uRad_47, arg_uRad_48, arg_uRad_49, arg_uRad_50, arg_uRad_51, arg_uRad_52, arg_uRad_53, arg_uRad_54, arg_uRad_55, arg_uRad_56, arg_uRad_57, arg_uRad_58, arg_uRad_59, arg_uRad_60, arg_uRad_61, arg_uRad_62, arg_uRad_63, arg_uRad_64, arg_uRad_65, arg_uRad_66, arg_uRad_67, arg_uRad_68, arg_uRad_69, arg_uRad_70, arg_uRad_71, arg_uRad_72, arg_uRad_73, arg_uRad_74, arg_uRad_75, arg_uRad_76, arg_uRad_77, arg_uRad_78, arg_uRad_79, arg_uRad_80, arg_uRad_81, arg_uRad_82, arg_uRad_83, arg_uRad_84, arg_uRad_85, arg_uRad_86, arg_uRad_87, arg_uRad_88, arg_uRad_89, arg_uRad_90, arg_uRad_91, arg_uRad_92, arg_uRad_93, arg_uRad_94, arg_uRad_95), arg_uCount, arg_uSize);
let drResult = dr_valePATH_BAKE_frag_main(in_vUv);
return drResult.dr_valePATH_BAKE_frag_drColor;
}
struct dr_valePATH_BAKE_frag_DrInputs {
    uSeg: array<vec4<f32>, 96>,
    uRad: array<f32, 96>,
    uCount: i32,
    uSize: f32,
}

struct dr_valePATH_BAKE_frag_FragmentOutput {
    dr_valePATH_BAKE_frag_drColor: vec4<f32>,
}

var<private> dr_valePATH_BAKE_frag_vUv_1: vec2<f32>;
var<private> dr_valePATH_BAKE_frag_drColor: vec4<f32>;
var<private> dr_valePATH_BAKE_frag_global: dr_valePATH_BAKE_frag_DrInputs;

fn dr_valePATH_BAKE_frag_hash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var p3_: vec3<f32>;

    p_1 = p;
    let _e12 = p_1;
    p3_ = fract((vec3<f32>(_e12.xyx) * 0.1031f));
    let _e19 = p3_;
    let _e20 = p3_;
    let _e21 = p3_;
    p3_ = (_e19 + vec3(dot(_e20, (_e21.yzx + vec3(33.33f)))));
    let _e29 = p3_;
    let _e31 = p3_;
    let _e34 = p3_;
    return fract(((_e29.x + _e31.y) * _e34.z));
}

fn dr_valePATH_BAKE_frag_vn(p_2: vec2<f32>) -> f32 {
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
    let _e30 = dr_valePATH_BAKE_frag_hash(_e29);
    let _e31 = i;
    let _e38 = dr_valePATH_BAKE_frag_hash((_e31 + vec2<f32>(1f, 0f)));
    let _e39 = u;
    let _e42 = i;
    let _e49 = dr_valePATH_BAKE_frag_hash((_e42 + vec2<f32>(0f, 1f)));
    let _e50 = i;
    let _e57 = dr_valePATH_BAKE_frag_hash((_e50 + vec2<f32>(1f, 1f)));
    let _e58 = u;
    let _e61 = u;
    return mix(mix(_e30, _e38, _e39.x), mix(_e49, _e57, _e58.x), _e61.y);
}

fn dr_valePATH_BAKE_frag_main_1() {
    var p_4: vec2<f32>;
    var d: f32 = 1000000f;
    var clear: f32 = 0f;
    var cut: f32 = 0f;
    var i_1: i32 = 0i;
    var a: vec2<f32>;
    var b: vec2<f32>;
    var ab: vec2<f32>;
    var t: f32;
    var ds: f32;
    var r: f32;
    var w: f32;

    let _e10 = dr_valePATH_BAKE_frag_vUv_1;
    let _e14 = dr_valePATH_BAKE_frag_global.uSize;
    p_4 = ((_e10 - vec2(0.5f)) * _e14);
    loop {
        let _e25 = i_1;
        if !((_e25 < 96i)) {
            break;
        }
        {
            let _e32 = i_1;
            let _e33 = dr_valePATH_BAKE_frag_global.uCount;
            if (_e32 >= _e33) {
                break;
            }
            let _e35 = i_1;
            let _e37 = dr_valePATH_BAKE_frag_global.uSeg[_e35];
            a = _e37.xy;
            let _e40 = i_1;
            let _e42 = dr_valePATH_BAKE_frag_global.uSeg[_e40];
            b = _e42.zw;
            let _e45 = b;
            let _e46 = a;
            ab = (_e45 - _e46);
            let _e49 = p_4;
            let _e50 = a;
            let _e52 = ab;
            let _e54 = ab;
            let _e55 = ab;
            t = clamp((dot((_e49 - _e50), _e52) / max(dot(_e54, _e55), 0.0001f)), 0f, 1f);
            let _e64 = p_4;
            let _e65 = a;
            let _e67 = ab;
            let _e68 = t;
            ds = length(((_e64 - _e65) - (_e67 * _e68)));
            let _e73 = i_1;
            let _e75 = dr_valePATH_BAKE_frag_global.uRad[_e73];
            r = _e75;
            let _e77 = r;
            if (_e77 > 0f) {
                {
                    let _e80 = clear;
                    let _e82 = r;
                    let _e85 = r;
                    let _e86 = ds;
                    clear = max(_e80, (1f - smoothstep((_e82 - 0.7f), _e85, _e86)));
                    let _e90 = cut;
                    let _e92 = r;
                    let _e95 = r;
                    let _e98 = ds;
                    cut = max(_e90, (1f - smoothstep((_e92 - 2.4f), (_e95 - 1.4f), _e98)));
                }
            } else {
                let _e102 = d;
                let _e103 = ds;
                d = min(_e102, _e103);
            }
        }
        continuing {
            let _e29 = i_1;
            i_1 = (_e29 + 1i);
        }
    }
    let _e107 = p_4;
    let _e110 = dr_valePATH_BAKE_frag_vn((_e107 * 0.21f));
    let _e114 = p_4;
    let _e117 = dr_valePATH_BAKE_frag_vn((_e114 * 0.9f));
    w = ((1.5f + (1.3f * _e110)) + (0.6f * _e117));
    let _e122 = w;
    let _e123 = w;
    let _e126 = d;
    let _e129 = clear;
    let _e131 = cut;
    dr_valePATH_BAKE_frag_drColor = vec4<f32>(max((1f - smoothstep(_e122, (_e123 + 2.6f), _e126)), _e129), _e131, 0f, 1f);
    return;
}

fn dr_valePATH_BAKE_frag_main(vUv: vec2<f32>) -> dr_valePATH_BAKE_frag_FragmentOutput {
    dr_valePATH_BAKE_frag_vUv_1 = vUv;
    dr_valePATH_BAKE_frag_main_1();
    let _e15 = dr_valePATH_BAKE_frag_drColor;
    return dr_valePATH_BAKE_frag_FragmentOutput(_e15);
}
`},RESOLVE:{uniforms:[{name:"uCloudMix",type:"float"},{name:"uCloudRes",type:"vec2"}],textures:[{name:"uSkyAtmo",type:"sampler2D"},{name:"uCloudA",type:"sampler2D"},{name:"uCloudB",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeRESOLVE_frag(arg_uCloudMix: f32, arg_uCloudRes: vec2f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, in_vUv: vec2f) -> vec4f {
dr_valeRESOLVE_frag_global = dr_valeRESOLVE_frag_DrInputs(arg_uCloudMix, arg_uCloudRes);
let drResult = dr_valeRESOLVE_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, in_vUv);
return drResult.dr_valeRESOLVE_frag_drColor;
}
struct dr_valeRESOLVE_frag_DrInputs {
    uCloudMix: f32,
    uCloudRes: vec2<f32>,
}

struct dr_valeRESOLVE_frag_FragmentOutput {
    dr_valeRESOLVE_frag_drColor: vec4<f32>,
}

const dr_valeRESOLVE_frag_SKY_POW: f32 = 1.7f;
const dr_valeRESOLVE_frag_CLOUD_POW: f32 = 1.7f;

var<private> dr_valeRESOLVE_frag_vUv_1: vec2<f32>;
var<private> dr_valeRESOLVE_frag_drColor: vec4<f32>;
var<private> dr_valeRESOLVE_frag_global: dr_valeRESOLVE_frag_DrInputs;







fn dr_valeRESOLVE_frag_remap(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, v: f32, a: f32, b: f32, c: f32, d: f32) -> f32 {
    var v_1: f32;
    var a_1: f32;
    var b_1: f32;
    var c_1: f32;
    var d_1: f32;

    v_1 = v;
    a_1 = a;
    b_1 = b;
    c_1 = c;
    d_1 = d;
    let _e22 = c_1;
    let _e23 = v_1;
    let _e24 = a_1;
    let _e26 = b_1;
    let _e27 = a_1;
    let _e30 = d_1;
    let _e31 = c_1;
    return (_e22 + (((_e23 - _e24) / (_e26 - _e27)) * (_e30 - _e31)));
}

fn dr_valeRESOLVE_frag_remap01_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, v_2: f32, a_2: f32, b_2: f32) -> f32 {
    var v_3: f32;
    var a_3: f32;
    var b_3: f32;

    v_3 = v_2;
    a_3 = a_2;
    b_3 = b_2;
    let _e18 = v_3;
    let _e19 = a_3;
    let _e21 = b_3;
    let _e22 = a_3;
    return clamp(((_e18 - _e19) / (_e21 - _e22)), 0f, 1f);
}

fn dr_valeRESOLVE_frag_sq(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e14 = x_1;
    let _e15 = x_1;
    return (_e14 * _e15);
}

fn dr_valeRESOLVE_frag_luma(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, c_2: vec3<f32>) -> f32 {
    var c_3: vec3<f32>;

    c_3 = c_2;
    let _e14 = c_3;
    return dot(_e14, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
}

fn dr_valeRESOLVE_frag_hash11_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e14 = p_1;
    p_1 = fract((_e14 * 0.1031f));
    let _e18 = p_1;
    let _e19 = p_1;
    p_1 = (_e18 * (_e19 + 33.33f));
    let _e23 = p_1;
    let _e24 = p_1;
    let _e25 = p_1;
    p_1 = (_e23 * (_e24 + _e25));
    let _e28 = p_1;
    return fract(_e28);
}

fn dr_valeRESOLVE_frag_hash12_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e14 = p_3;
    p3_ = fract((vec3<f32>(_e14.xyx) * 0.1031f));
    let _e21 = p3_;
    let _e22 = p3_;
    let _e23 = p3_;
    p3_ = (_e21 + vec3(dot(_e22, (_e23.yzx + vec3(33.33f)))));
    let _e31 = p3_;
    let _e33 = p3_;
    let _e36 = p3_;
    return fract(((_e31.x + _e33.y) * _e36.z));
}

fn dr_valeRESOLVE_frag_hash13_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p3_1: vec3<f32>) -> f32 {
    var p3_2: vec3<f32>;

    p3_2 = p3_1;
    let _e14 = p3_2;
    p3_2 = fract((_e14 * 0.1031f));
    let _e18 = p3_2;
    let _e19 = p3_2;
    let _e20 = p3_2;
    p3_2 = (_e18 + vec3(dot(_e19, (_e20.zyx + vec3(31.32f)))));
    let _e28 = p3_2;
    let _e30 = p3_2;
    let _e33 = p3_2;
    return fract(((_e28.x + _e30.y) * _e33.z));
}

fn dr_valeRESOLVE_frag_hash22_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_4: vec2<f32>) -> vec2<f32> {
    var p_5: vec2<f32>;
    var p3_3: vec3<f32>;

    p_5 = p_4;
    let _e14 = p_5;
    p3_3 = fract((vec3<f32>(_e14.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e24 = p3_3;
    let _e25 = p3_3;
    let _e26 = p3_3;
    p3_3 = (_e24 + vec3(dot(_e25, (_e26.yzx + vec3(33.33f)))));
    let _e34 = p3_3;
    let _e36 = p3_3;
    let _e39 = p3_3;
    return fract(((_e34.xx + _e36.yz) * _e39.zy));
}

fn dr_valeRESOLVE_frag_hash32_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_6: vec2<f32>) -> vec3<f32> {
    var p_7: vec2<f32>;
    var p3_4: vec3<f32>;

    p_7 = p_6;
    let _e14 = p_7;
    p3_4 = fract((vec3<f32>(_e14.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e24 = p3_4;
    let _e25 = p3_4;
    let _e26 = p3_4;
    p3_4 = (_e24 + vec3(dot(_e25, (_e26.yxz + vec3(33.33f)))));
    let _e34 = p3_4;
    let _e36 = p3_4;
    let _e39 = p3_4;
    return fract(((_e34.xxy + _e36.yzz) * _e39.zyx));
}

fn dr_valeRESOLVE_frag_hash33_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p3_5: vec3<f32>) -> vec3<f32> {
    var p3_6: vec3<f32>;

    p3_6 = p3_5;
    let _e14 = p3_6;
    p3_6 = fract((_e14 * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e21 = p3_6;
    let _e22 = p3_6;
    let _e23 = p3_6;
    p3_6 = (_e21 + vec3(dot(_e22, (_e23.yxz + vec3(33.33f)))));
    let _e31 = p3_6;
    let _e33 = p3_6;
    let _e36 = p3_6;
    return fract(((_e31.xxy + _e33.yxx) * _e36.zyx));
}

fn dr_valeRESOLVE_frag_vnoise(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_8: vec2<f32>) -> f32 {
    var p_9: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_9 = p_8;
    let _e14 = p_9;
    i = floor(_e14);
    let _e17 = p_9;
    f = fract(_e17);
    let _e20 = f;
    let _e21 = f;
    let _e23 = f;
    let _e25 = f;
    let _e26 = f;
    u = (((_e20 * _e21) * _e23) * ((_e25 * ((_e26 * 6f) - vec2(15f))) + vec2(10f)));
    let _e38 = i;
    let _e39 = dr_valeRESOLVE_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e38);
    let _e40 = i;
    let _e47 = dr_valeRESOLVE_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e40 + vec2<f32>(1f, 0f)));
    let _e48 = u;
    let _e51 = i;
    let _e58 = dr_valeRESOLVE_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e51 + vec2<f32>(0f, 1f)));
    let _e59 = i;
    let _e66 = dr_valeRESOLVE_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e59 + vec2<f32>(1f, 1f)));
    let _e67 = u;
    let _e70 = u;
    return mix(mix(_e39, _e47, _e48.x), mix(_e58, _e66, _e67.x), _e70.y);
}

fn dr_valeRESOLVE_frag_vnoise3_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_10: vec3<f32>) -> f32 {
    var p_11: vec3<f32>;
    var i_1: vec3<f32>;
    var f_1: vec3<f32>;
    var u_1: vec3<f32>;

    p_11 = p_10;
    let _e14 = p_11;
    i_1 = floor(_e14);
    let _e17 = p_11;
    f_1 = fract(_e17);
    let _e20 = f_1;
    let _e21 = f_1;
    let _e25 = f_1;
    u_1 = ((_e20 * _e21) * (vec3(3f) - (2f * _e25)));
    let _e31 = i_1;
    let _e32 = dr_valeRESOLVE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e31);
    let _e33 = i_1;
    let _e42 = dr_valeRESOLVE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e33 + vec3<f32>(1f, 0f, 0f)));
    let _e43 = u_1;
    let _e46 = i_1;
    let _e55 = dr_valeRESOLVE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e46 + vec3<f32>(0f, 1f, 0f)));
    let _e56 = i_1;
    let _e65 = dr_valeRESOLVE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e56 + vec3<f32>(1f, 1f, 0f)));
    let _e66 = u_1;
    let _e69 = u_1;
    let _e72 = i_1;
    let _e81 = dr_valeRESOLVE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e72 + vec3<f32>(0f, 0f, 1f)));
    let _e82 = i_1;
    let _e91 = dr_valeRESOLVE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e82 + vec3<f32>(1f, 0f, 1f)));
    let _e92 = u_1;
    let _e95 = i_1;
    let _e104 = dr_valeRESOLVE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e95 + vec3<f32>(0f, 1f, 1f)));
    let _e105 = i_1;
    let _e114 = dr_valeRESOLVE_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e105 + vec3<f32>(1f, 1f, 1f)));
    let _e115 = u_1;
    let _e118 = u_1;
    let _e121 = u_1;
    return mix(mix(mix(_e32, _e42, _e43.x), mix(_e55, _e65, _e66.x), _e69.y), mix(mix(_e81, _e91, _e92.x), mix(_e104, _e114, _e115.x), _e118.y), _e121.z);
}

fn dr_valeRESOLVE_frag_fbm2_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_12: vec2<f32>, oct: i32) -> f32 {
    var p_13: vec2<f32>;
    var oct_1: i32;
    var a_4: f32 = 0.5f;
    var s: f32 = 0f;
    var n: f32 = 0f;
    var r: mat2x2<f32> = mat2x2<f32>(vec2<f32>(0.8f, -0.6f), vec2<f32>(0.6f, 0.8f));
    var i_2: i32 = 0i;

    p_13 = p_12;
    oct_1 = oct;
    loop {
        let _e33 = i_2;
        let _e34 = oct_1;
        if !((_e33 < _e34)) {
            break;
        }
        {
            let _e40 = s;
            let _e41 = a_4;
            let _e42 = p_13;
            let _e43 = dr_valeRESOLVE_frag_vnoise(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e42);
            s = (_e40 + (_e41 * _e43));
            let _e46 = n;
            let _e47 = a_4;
            n = (_e46 + _e47);
            let _e49 = r;
            let _e50 = p_13;
            p_13 = (((_e49 * _e50) * 2.03f) + vec2(17.1f));
            let _e57 = a_4;
            a_4 = (_e57 * 0.5f);
        }
        continuing {
            let _e37 = i_2;
            i_2 = (_e37 + 1i);
        }
    }
    let _e60 = s;
    let _e61 = n;
    return (_e60 / _e61);
}

fn dr_valeRESOLVE_frag_fbm3_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_14: vec3<f32>, oct_2: i32) -> f32 {
    var p_15: vec3<f32>;
    var oct_3: i32;
    var a_5: f32 = 0.5f;
    var s_1: f32 = 0f;
    var n_1: f32 = 0f;
    var i_3: i32 = 0i;

    p_15 = p_14;
    oct_3 = oct_2;
    loop {
        let _e24 = i_3;
        let _e25 = oct_3;
        if !((_e24 < _e25)) {
            break;
        }
        {
            let _e31 = s_1;
            let _e32 = a_5;
            let _e33 = p_15;
            let _e34 = dr_valeRESOLVE_frag_vnoise3_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e33);
            s_1 = (_e31 + (_e32 * _e34));
            let _e37 = n_1;
            let _e38 = a_5;
            n_1 = (_e37 + _e38);
            let _e40 = p_15;
            p_15 = ((_e40 * 2.02f) + vec3<f32>(11.3f, 5.7f, 3.1f));
            let _e48 = a_5;
            a_5 = (_e48 * 0.5f);
        }
        continuing {
            let _e28 = i_3;
            i_3 = (_e28 + 1i);
        }
    }
    let _e51 = s_1;
    let _e52 = n_1;
    return (_e51 / _e52);
}

fn dr_valeRESOLVE_frag_ign(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e15 = px_1;
    return fract((52.982918f * fract(dot(_e15, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeRESOLVE_frag_srgbToLinear(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, c_4: vec3<f32>) -> vec3<f32> {
    var c_5: vec3<f32>;

    c_5 = c_4;
    let _e14 = c_5;
    let _e18 = c_5;
    let _e29 = c_5;
    return mix((_e14 / vec3(12.92f)), pow(((_e18 + vec3(0.055f)) / vec3(1.055f)), vec3(2.4f)), step(vec3(0.04045f), _e29));
}

fn dr_valeRESOLVE_frag_linearToSrgb(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, c_6: vec3<f32>) -> vec3<f32> {
    var c_7: vec3<f32>;

    c_7 = c_6;
    let _e14 = c_7;
    c_7 = max(_e14, vec3(0f));
    let _e18 = c_7;
    let _e22 = c_7;
    let _e33 = c_7;
    return mix((_e18 * 12.92f), ((1.055f * pow(_e22, vec3(0.41666666f))) - vec3(0.055f)), step(vec3(0.0031308f), _e33));
}

fn dr_valeRESOLVE_frag_dirToSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_2: vec3<f32>) -> vec2<f32> {
    var d_3: vec3<f32>;
    var e: f32;
    var t: f32;

    d_3 = d_2;
    let _e15 = d_3;
    e = (asin(clamp(_e15.y, -1f, 1f)) / 1.5707963f);
    let _e25 = e;
    let _e27 = e;
    t = (sign(_e25) * pow(abs(_e27), 0.58823526f));
    let _e35 = d_3;
    let _e37 = d_3;
    let _e44 = t;
    return vec2<f32>(((atan2(_e35.z, _e37.x) * 0.15915494f) + 0.5f), ((_e44 * 0.5f) + 0.5f));
}

fn dr_valeRESOLVE_frag_skyToDir(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, uv: vec2<f32>) -> vec3<f32> {
    var uv_1: vec2<f32>;
    var t_1: f32;
    var e_1: f32;
    var a_6: f32;

    uv_1 = uv;
    let _e15 = uv_1;
    t_1 = ((_e15.y * 2f) - 1f);
    let _e22 = t_1;
    let _e24 = t_1;
    e_1 = ((sign(_e22) * pow(abs(_e24), dr_valeRESOLVE_frag_SKY_POW)) * 1.5707963f);
    let _e31 = uv_1;
    a_6 = ((_e31.x - 0.5f) * 6.2831855f);
    let _e38 = e_1;
    let _e40 = a_6;
    let _e43 = e_1;
    let _e45 = e_1;
    let _e47 = a_6;
    return vec3<f32>((cos(_e38) * cos(_e40)), sin(_e43), (cos(_e45) * sin(_e47)));
}

fn dr_valeRESOLVE_frag_dirToCloudUv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_4: vec3<f32>) -> vec2<f32> {
    var d_5: vec3<f32>;
    var e_2: f32;

    d_5 = d_4;
    let _e16 = d_5;
    e_2 = (asin(clamp(_e16.y, 0f, 1f)) / 1.5707963f);
    let _e25 = d_5;
    let _e27 = d_5;
    let _e34 = e_2;
    return vec2<f32>(((atan2(_e25.z, _e27.x) * 0.15915494f) + 0.5f), pow(_e34, 0.58823526f));
}

fn dr_valeRESOLVE_frag_cloudUvToDir(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, uv_2: vec2<f32>) -> vec3<f32> {
    var uv_3: vec2<f32>;
    var e_3: f32;
    var a_7: f32;

    uv_3 = uv_2;
    let _e16 = uv_3;
    e_3 = (pow(_e16.y, dr_valeRESOLVE_frag_CLOUD_POW) * 1.5707963f);
    let _e22 = uv_3;
    a_7 = ((_e22.x - 0.5f) * 6.2831855f);
    let _e29 = e_3;
    let _e31 = a_7;
    let _e34 = e_3;
    let _e36 = e_3;
    let _e38 = a_7;
    return vec3<f32>((cos(_e29) * cos(_e31)), sin(_e34), (cos(_e36) * sin(_e38)));
}

fn dr_valeRESOLVE_frag_sampleClouds(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_6: vec3<f32>) -> vec4<f32> {
    var d_7: vec3<f32>;
    var uv_4: vec2<f32>;

    d_7 = d_6;
    let _e16 = d_7;
    if (_e16.y <= 0f) {
        return vec4(0f);
    }
    let _e22 = d_7;
    let _e23 = dr_valeRESOLVE_frag_dirToCloudUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e22);
    uv_4 = _e23;
    let _e25 = uv_4;
    let _e27 = textureSampleLevel(drTex1, drSampler1, _e25, 0f);
    let _e28 = uv_4;
    let _e30 = textureSampleLevel(drTex2, drSampler2, _e28, 0f);
    let _e31 = dr_valeRESOLVE_frag_global.uCloudMix;
    return mix(_e27, _e30, vec4(_e31));
}

fn dr_valeRESOLVE_frag_sample_uCloudA(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, uv_5: vec2<f32>) -> vec4<f32> {
    var uv_6: vec2<f32>;
    var st: vec2<f32>;
    var i_4: vec2<f32>;
    var f_2: vec2<f32>;
    var f2_: vec2<f32>;
    var f3_: vec2<f32>;
    var w0_: vec2<f32>;
    var w1_: vec2<f32>;
    var w3_: vec2<f32>;
    var w2_: vec2<f32>;
    var g0_: vec2<f32>;
    var g1_: vec2<f32>;
    var h0_: vec2<f32>;
    var h1_: vec2<f32>;

    uv_6 = uv_5;
    let _e16 = uv_6;
    let _e17 = dr_valeRESOLVE_frag_global.uCloudRes;
    st = ((_e16 * _e17) - vec2(0.5f));
    let _e23 = st;
    i_4 = floor(_e23);
    let _e26 = st;
    let _e27 = i_4;
    f_2 = (_e26 - _e27);
    let _e30 = f_2;
    let _e31 = f_2;
    f2_ = (_e30 * _e31);
    let _e34 = f2_;
    let _e35 = f_2;
    f3_ = (_e34 * _e35);
    let _e40 = f_2;
    let _e45 = f2_;
    let _e48 = f3_;
    w0_ = ((((vec2(1f) - (3f * _e40)) + (3f * _e45)) - _e48) / vec2(6f));
    let _e56 = f2_;
    let _e61 = f3_;
    w1_ = (((vec2(4f) - (6f * _e56)) + (3f * _e61)) / vec2(6f));
    let _e68 = f3_;
    w3_ = (_e68 / vec2(6f));
    let _e74 = w0_;
    let _e77 = w1_;
    let _e79 = w3_;
    w2_ = (((vec2(1f) - _e74) - _e77) - _e79);
    let _e82 = w0_;
    let _e83 = w1_;
    g0_ = (_e82 + _e83);
    let _e86 = w2_;
    let _e87 = w3_;
    g1_ = (_e86 + _e87);
    let _e90 = i_4;
    let _e94 = w1_;
    let _e95 = g0_;
    let _e98 = dr_valeRESOLVE_frag_global.uCloudRes;
    h0_ = (((_e90 - vec2(0.5f)) + (_e94 / _e95)) / _e98);
    let _e101 = i_4;
    let _e105 = w3_;
    let _e106 = g1_;
    let _e109 = dr_valeRESOLVE_frag_global.uCloudRes;
    h1_ = (((_e101 + vec2(1.5f)) + (_e105 / _e106)) / _e109);
    let _e112 = h0_;
    let _e114 = h0_;
    let _e118 = textureSampleLevel(drTex1, drSampler1, vec2<f32>(_e112.x, _e114.y), 0f);
    let _e119 = g0_;
    let _e122 = h1_;
    let _e124 = h0_;
    let _e128 = textureSampleLevel(drTex1, drSampler1, vec2<f32>(_e122.x, _e124.y), 0f);
    let _e129 = g1_;
    let _e133 = g0_;
    let _e136 = h0_;
    let _e138 = h1_;
    let _e142 = textureSampleLevel(drTex1, drSampler1, vec2<f32>(_e136.x, _e138.y), 0f);
    let _e143 = g0_;
    let _e146 = h1_;
    let _e148 = h1_;
    let _e152 = textureSampleLevel(drTex1, drSampler1, vec2<f32>(_e146.x, _e148.y), 0f);
    let _e153 = g1_;
    let _e157 = g1_;
    return ((((_e118 * _e119.x) + (_e128 * _e129.x)) * _e133.y) + (((_e142 * _e143.x) + (_e152 * _e153.x)) * _e157.y));
}

fn dr_valeRESOLVE_frag_sample_uCloudB(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, uv_7: vec2<f32>) -> vec4<f32> {
    var uv_8: vec2<f32>;
    var st_1: vec2<f32>;
    var i_5: vec2<f32>;
    var f_3: vec2<f32>;
    var f2_1: vec2<f32>;
    var f3_1: vec2<f32>;
    var w0_1: vec2<f32>;
    var w1_1: vec2<f32>;
    var w3_1: vec2<f32>;
    var w2_1: vec2<f32>;
    var g0_1: vec2<f32>;
    var g1_1: vec2<f32>;
    var h0_1: vec2<f32>;
    var h1_1: vec2<f32>;

    uv_8 = uv_7;
    let _e16 = uv_8;
    let _e17 = dr_valeRESOLVE_frag_global.uCloudRes;
    st_1 = ((_e16 * _e17) - vec2(0.5f));
    let _e23 = st_1;
    i_5 = floor(_e23);
    let _e26 = st_1;
    let _e27 = i_5;
    f_3 = (_e26 - _e27);
    let _e30 = f_3;
    let _e31 = f_3;
    f2_1 = (_e30 * _e31);
    let _e34 = f2_1;
    let _e35 = f_3;
    f3_1 = (_e34 * _e35);
    let _e40 = f_3;
    let _e45 = f2_1;
    let _e48 = f3_1;
    w0_1 = ((((vec2(1f) - (3f * _e40)) + (3f * _e45)) - _e48) / vec2(6f));
    let _e56 = f2_1;
    let _e61 = f3_1;
    w1_1 = (((vec2(4f) - (6f * _e56)) + (3f * _e61)) / vec2(6f));
    let _e68 = f3_1;
    w3_1 = (_e68 / vec2(6f));
    let _e74 = w0_1;
    let _e77 = w1_1;
    let _e79 = w3_1;
    w2_1 = (((vec2(1f) - _e74) - _e77) - _e79);
    let _e82 = w0_1;
    let _e83 = w1_1;
    g0_1 = (_e82 + _e83);
    let _e86 = w2_1;
    let _e87 = w3_1;
    g1_1 = (_e86 + _e87);
    let _e90 = i_5;
    let _e94 = w1_1;
    let _e95 = g0_1;
    let _e98 = dr_valeRESOLVE_frag_global.uCloudRes;
    h0_1 = (((_e90 - vec2(0.5f)) + (_e94 / _e95)) / _e98);
    let _e101 = i_5;
    let _e105 = w3_1;
    let _e106 = g1_1;
    let _e109 = dr_valeRESOLVE_frag_global.uCloudRes;
    h1_1 = (((_e101 + vec2(1.5f)) + (_e105 / _e106)) / _e109);
    let _e112 = h0_1;
    let _e114 = h0_1;
    let _e118 = textureSampleLevel(drTex2, drSampler2, vec2<f32>(_e112.x, _e114.y), 0f);
    let _e119 = g0_1;
    let _e122 = h1_1;
    let _e124 = h0_1;
    let _e128 = textureSampleLevel(drTex2, drSampler2, vec2<f32>(_e122.x, _e124.y), 0f);
    let _e129 = g1_1;
    let _e133 = g0_1;
    let _e136 = h0_1;
    let _e138 = h1_1;
    let _e142 = textureSampleLevel(drTex2, drSampler2, vec2<f32>(_e136.x, _e138.y), 0f);
    let _e143 = g0_1;
    let _e146 = h1_1;
    let _e148 = h1_1;
    let _e152 = textureSampleLevel(drTex2, drSampler2, vec2<f32>(_e146.x, _e148.y), 0f);
    let _e153 = g1_1;
    let _e157 = g1_1;
    return ((((_e118 * _e119.x) + (_e128 * _e129.x)) * _e133.y) + (((_e142 * _e143.x) + (_e152 * _e153.x)) * _e157.y));
}

fn dr_valeRESOLVE_frag_sampleCloudsSmooth(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_8: vec3<f32>) -> vec4<f32> {
    var d_9: vec3<f32>;
    var uv_9: vec2<f32>;

    d_9 = d_8;
    let _e16 = d_9;
    if (_e16.y <= 0f) {
        return vec4(0f);
    }
    let _e22 = d_9;
    let _e23 = dr_valeRESOLVE_frag_dirToCloudUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e22);
    uv_9 = _e23;
    let _e25 = uv_9;
    let _e26 = dr_valeRESOLVE_frag_sample_uCloudA(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e25);
    let _e27 = uv_9;
    let _e28 = dr_valeRESOLVE_frag_sample_uCloudB(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e27);
    let _e29 = dr_valeRESOLVE_frag_global.uCloudMix;
    return mix(_e26, _e28, vec4(_e29));
}

fn dr_valeRESOLVE_frag_sampleSkySmooth(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_10: vec3<f32>) -> vec4<f32> {
    var d_11: vec3<f32>;
    var atmo: vec3<f32>;
    var c_8: vec4<f32>;

    d_11 = d_10;
    let _e16 = d_11;
    let _e17 = dr_valeRESOLVE_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e16);
    let _e19 = textureSampleLevel(drTex0, drSampler0, _e17, 0f);
    atmo = _e19.xyz;
    let _e22 = d_11;
    let _e23 = dr_valeRESOLVE_frag_sampleCloudsSmooth(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e22);
    c_8 = _e23;
    let _e25 = atmo;
    let _e27 = c_8;
    let _e31 = c_8;
    let _e33 = ((_e25 * (1f - _e27.w)) + _e31.xyz);
    let _e35 = c_8;
    return vec4<f32>(_e33.x, _e33.y, _e33.z, (1f - _e35.w));
}

fn dr_valeRESOLVE_frag_sampleSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_12: vec3<f32>) -> vec4<f32> {
    var d_13: vec3<f32>;
    var atmo_1: vec3<f32>;
    var c_9: vec4<f32>;

    d_13 = d_12;
    let _e16 = d_13;
    let _e17 = dr_valeRESOLVE_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e16);
    let _e19 = textureSampleLevel(drTex0, drSampler0, _e17, 0f);
    atmo_1 = _e19.xyz;
    let _e22 = d_13;
    let _e23 = dr_valeRESOLVE_frag_sampleClouds(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e22);
    c_9 = _e23;
    let _e25 = atmo_1;
    let _e27 = c_9;
    let _e31 = c_9;
    let _e33 = ((_e25 * (1f - _e27.w)) + _e31.xyz);
    let _e35 = c_9;
    return vec4<f32>(_e33.x, _e33.y, _e33.z, (1f - _e35.w));
}

fn dr_valeRESOLVE_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) {
    let _e14 = dr_valeRESOLVE_frag_vUv_1;
    let _e15 = dr_valeRESOLVE_frag_skyToDir(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e14);
    let _e16 = dr_valeRESOLVE_frag_sampleSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e15);
    let _e20 = min(_e16.xyz, vec3(60f));
    dr_valeRESOLVE_frag_drColor = vec4<f32>(_e20.x, _e20.y, _e20.z, 1f);
    return;
}

fn dr_valeRESOLVE_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, vUv: vec2<f32>) -> dr_valeRESOLVE_frag_FragmentOutput {
    dr_valeRESOLVE_frag_vUv_1 = vUv;
    dr_valeRESOLVE_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    let _e27 = dr_valeRESOLVE_frag_drColor;
    return dr_valeRESOLVE_frag_FragmentOutput(_e27);
}
`},SHADOW_BAKE:{uniforms:[{name:"uSize",type:"float"},{name:"uFarSize",type:"float"},{name:"uTexel",type:"float"},{name:"uSunDir",type:"vec3"},{name:"uSteps",type:"int"}],textures:[{name:"uH",type:"sampler2D"},{name:"uHFar",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeSHADOW_BAKE_frag(arg_uSize: f32, arg_uFarSize: f32, arg_uTexel: f32, arg_uSunDir: vec3f, arg_uSteps: i32, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, in_vUv: vec2f) -> vec4f {
dr_valeSHADOW_BAKE_frag_global = dr_valeSHADOW_BAKE_frag_DrInputs(arg_uSize, arg_uFarSize, arg_uTexel, arg_uSunDir, arg_uSteps);
let drResult = dr_valeSHADOW_BAKE_frag_main(drTex0, drSampler0, drTex1, drSampler1, in_vUv);
return drResult.dr_valeSHADOW_BAKE_frag_drColor;
}
struct dr_valeSHADOW_BAKE_frag_DrInputs {
    uSize: f32,
    uFarSize: f32,
    uTexel: f32,
    uSunDir: vec3<f32>,
    uSteps: i32,
}

struct dr_valeSHADOW_BAKE_frag_FragmentOutput {
    dr_valeSHADOW_BAKE_frag_drColor: vec4<f32>,
}

var<private> dr_valeSHADOW_BAKE_frag_vUv_1: vec2<f32>;
var<private> dr_valeSHADOW_BAKE_frag_drColor: vec4<f32>;
var<private> dr_valeSHADOW_BAKE_frag_global: dr_valeSHADOW_BAKE_frag_DrInputs;





fn dr_valeSHADOW_BAKE_frag_heightAt(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var uv: vec2<f32>;

    xz_1 = xz;
    let _e18 = xz_1;
    let _e19 = dr_valeSHADOW_BAKE_frag_global.uSize;
    uv = ((_e18 / vec2(_e19)) + vec2(0.5f));
    let _e26 = uv;
    let _e30 = uv;
    let _e35 = uv;
    let _e40 = uv;
    if ((((_e26.x > 0.001f) && (_e30.x < 0.999f)) && (_e35.y > 0.001f)) && (_e40.y < 0.999f)) {
        let _e45 = uv;
        let _e47 = textureSampleLevel(drTex0, drSampler0, _e45, 0f);
        return _e47.x;
    }
    let _e49 = xz_1;
    let _e50 = dr_valeSHADOW_BAKE_frag_global.uFarSize;
    let _e57 = textureSampleLevel(drTex1, drSampler1, ((_e49 / vec2(_e50)) + vec2(0.5f)), 0f);
    return _e57.x;
}

fn dr_valeSHADOW_BAKE_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler) {
    var xz_2: vec2<f32>;
    var h0_: f32;
    var dir: vec2<f32>;
    var tanEl: f32;
    var best: f32 = 0f;
    var bestT: f32 = 0f;
    var t: f32;
    var i: i32 = 0i;
    var h: f32;

    let _e16 = dr_valeSHADOW_BAKE_frag_vUv_1;
    let _e20 = dr_valeSHADOW_BAKE_frag_global.uSize;
    xz_2 = ((_e16 - vec2(0.5f)) * _e20);
    let _e23 = dr_valeSHADOW_BAKE_frag_vUv_1;
    let _e25 = textureSampleLevel(drTex0, drSampler0, _e23, 0f);
    h0_ = _e25.x;
    let _e28 = dr_valeSHADOW_BAKE_frag_global.uSunDir;
    dir = normalize(_e28.xz);
    let _e32 = dr_valeSHADOW_BAKE_frag_global.uSunDir;
    let _e34 = dr_valeSHADOW_BAKE_frag_global.uSunDir;
    tanEl = (_e32.y / length(_e34.xz));
    let _e43 = dr_valeSHADOW_BAKE_frag_global.uTexel;
    t = _e43;
    loop {
        let _e47 = i;
        let _e48 = dr_valeSHADOW_BAKE_frag_global.uSteps;
        if !((_e47 < _e48)) {
            break;
        }
        {
            let _e54 = xz_2;
            let _e55 = dir;
            let _e56 = t;
            let _e59 = dr_valeSHADOW_BAKE_frag_heightAt(drTex0, drSampler0, drTex1, drSampler1, (_e54 + (_e55 * _e56)));
            let _e60 = t;
            let _e61 = tanEl;
            let _e64 = h0_;
            h = ((_e59 - (_e60 * _e61)) - _e64);
            let _e67 = h;
            let _e68 = best;
            if (_e67 > _e68) {
                {
                    let _e70 = h;
                    best = _e70;
                    let _e71 = t;
                    bestT = _e71;
                }
            }
            let _e72 = t;
            let _e73 = dr_valeSHADOW_BAKE_frag_global.uTexel;
            let _e74 = t;
            t = (_e72 + max(_e73, (_e74 * 0.035f)));
            let _e79 = t;
            if (_e79 > 14000f) {
                break;
            }
        }
        continuing {
            let _e51 = i;
            i = (_e51 + 1i);
        }
    }
    let _e82 = best;
    let _e83 = bestT;
    dr_valeSHADOW_BAKE_frag_drColor = vec4<f32>(_e82, _e83, 0f, 1f);
    return;
}

fn dr_valeSHADOW_BAKE_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, vUv: vec2<f32>) -> dr_valeSHADOW_BAKE_frag_FragmentOutput {
    dr_valeSHADOW_BAKE_frag_vUv_1 = vUv;
    dr_valeSHADOW_BAKE_frag_main_1(drTex0, drSampler0, drTex1, drSampler1);
    let _e25 = dr_valeSHADOW_BAKE_frag_drColor;
    return dr_valeSHADOW_BAKE_frag_FragmentOutput(_e25);
}
`},SKY_DRAW:{uniforms:[{name:"uCloudMix",type:"float"},{name:"uCloudRes",type:"vec2"},{name:"uProjInv",type:"mat4"},{name:"uCamWorld",type:"mat4"},{name:"uSunDir",type:"vec3"},{name:"uSunColor",type:"vec3"}],textures:[{name:"uSkyAtmo",type:"sampler2D"},{name:"uCloudA",type:"sampler2D"},{name:"uCloudB",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeSKY_DRAW_frag(arg_uCloudMix: f32, arg_uCloudRes: vec2f, arg_uProjInv: mat4x4f, arg_uCamWorld: mat4x4f, arg_uSunDir: vec3f, arg_uSunColor: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, in_vUv: vec2f) -> vec4f {
dr_valeSKY_DRAW_frag_global = dr_valeSKY_DRAW_frag_DrInputs(arg_uCloudMix, arg_uCloudRes, arg_uProjInv, arg_uCamWorld, arg_uSunDir, arg_uSunColor);
let drResult = dr_valeSKY_DRAW_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, in_vUv);
return drResult.dr_valeSKY_DRAW_frag_drColor;
}
struct dr_valeSKY_DRAW_frag_DrInputs {
    uCloudMix: f32,
    uCloudRes: vec2<f32>,
    uProjInv: mat4x4<f32>,
    uCamWorld: mat4x4<f32>,
    uSunDir: vec3<f32>,
    uSunColor: vec3<f32>,
}

struct dr_valeSKY_DRAW_frag_FragmentOutput {
    dr_valeSKY_DRAW_frag_drColor: vec4<f32>,
}

const dr_valeSKY_DRAW_frag_SKY_POW: f32 = 1.7f;
const dr_valeSKY_DRAW_frag_CLOUD_POW: f32 = 1.7f;

var<private> dr_valeSKY_DRAW_frag_vUv_1: vec2<f32>;
var<private> dr_valeSKY_DRAW_frag_drColor: vec4<f32>;
var<private> dr_valeSKY_DRAW_frag_global: dr_valeSKY_DRAW_frag_DrInputs;







fn dr_valeSKY_DRAW_frag_remap(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, v: f32, a: f32, b: f32, c: f32, d: f32) -> f32 {
    var v_1: f32;
    var a_1: f32;
    var b_1: f32;
    var c_1: f32;
    var d_1: f32;

    v_1 = v;
    a_1 = a;
    b_1 = b;
    c_1 = c;
    d_1 = d;
    let _e30 = c_1;
    let _e31 = v_1;
    let _e32 = a_1;
    let _e34 = b_1;
    let _e35 = a_1;
    let _e38 = d_1;
    let _e39 = c_1;
    return (_e30 + (((_e31 - _e32) / (_e34 - _e35)) * (_e38 - _e39)));
}

fn dr_valeSKY_DRAW_frag_remap01_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, v_2: f32, a_2: f32, b_2: f32) -> f32 {
    var v_3: f32;
    var a_3: f32;
    var b_3: f32;

    v_3 = v_2;
    a_3 = a_2;
    b_3 = b_2;
    let _e26 = v_3;
    let _e27 = a_3;
    let _e29 = b_3;
    let _e30 = a_3;
    return clamp(((_e26 - _e27) / (_e29 - _e30)), 0f, 1f);
}

fn dr_valeSKY_DRAW_frag_sq(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e22 = x_1;
    let _e23 = x_1;
    return (_e22 * _e23);
}

fn dr_valeSKY_DRAW_frag_luma(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, c_2: vec3<f32>) -> f32 {
    var c_3: vec3<f32>;

    c_3 = c_2;
    let _e22 = c_3;
    return dot(_e22, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
}

fn dr_valeSKY_DRAW_frag_hash11_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e22 = p_1;
    p_1 = fract((_e22 * 0.1031f));
    let _e26 = p_1;
    let _e27 = p_1;
    p_1 = (_e26 * (_e27 + 33.33f));
    let _e31 = p_1;
    let _e32 = p_1;
    let _e33 = p_1;
    p_1 = (_e31 * (_e32 + _e33));
    let _e36 = p_1;
    return fract(_e36);
}

fn dr_valeSKY_DRAW_frag_hash12_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e22 = p_3;
    p3_ = fract((vec3<f32>(_e22.xyx) * 0.1031f));
    let _e29 = p3_;
    let _e30 = p3_;
    let _e31 = p3_;
    p3_ = (_e29 + vec3(dot(_e30, (_e31.yzx + vec3(33.33f)))));
    let _e39 = p3_;
    let _e41 = p3_;
    let _e44 = p3_;
    return fract(((_e39.x + _e41.y) * _e44.z));
}

fn dr_valeSKY_DRAW_frag_hash13_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p3_1: vec3<f32>) -> f32 {
    var p3_2: vec3<f32>;

    p3_2 = p3_1;
    let _e22 = p3_2;
    p3_2 = fract((_e22 * 0.1031f));
    let _e26 = p3_2;
    let _e27 = p3_2;
    let _e28 = p3_2;
    p3_2 = (_e26 + vec3(dot(_e27, (_e28.zyx + vec3(31.32f)))));
    let _e36 = p3_2;
    let _e38 = p3_2;
    let _e41 = p3_2;
    return fract(((_e36.x + _e38.y) * _e41.z));
}

fn dr_valeSKY_DRAW_frag_hash22_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_4: vec2<f32>) -> vec2<f32> {
    var p_5: vec2<f32>;
    var p3_3: vec3<f32>;

    p_5 = p_4;
    let _e22 = p_5;
    p3_3 = fract((vec3<f32>(_e22.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e32 = p3_3;
    let _e33 = p3_3;
    let _e34 = p3_3;
    p3_3 = (_e32 + vec3(dot(_e33, (_e34.yzx + vec3(33.33f)))));
    let _e42 = p3_3;
    let _e44 = p3_3;
    let _e47 = p3_3;
    return fract(((_e42.xx + _e44.yz) * _e47.zy));
}

fn dr_valeSKY_DRAW_frag_hash32_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_6: vec2<f32>) -> vec3<f32> {
    var p_7: vec2<f32>;
    var p3_4: vec3<f32>;

    p_7 = p_6;
    let _e22 = p_7;
    p3_4 = fract((vec3<f32>(_e22.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e32 = p3_4;
    let _e33 = p3_4;
    let _e34 = p3_4;
    p3_4 = (_e32 + vec3(dot(_e33, (_e34.yxz + vec3(33.33f)))));
    let _e42 = p3_4;
    let _e44 = p3_4;
    let _e47 = p3_4;
    return fract(((_e42.xxy + _e44.yzz) * _e47.zyx));
}

fn dr_valeSKY_DRAW_frag_hash33_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p3_5: vec3<f32>) -> vec3<f32> {
    var p3_6: vec3<f32>;

    p3_6 = p3_5;
    let _e22 = p3_6;
    p3_6 = fract((_e22 * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e29 = p3_6;
    let _e30 = p3_6;
    let _e31 = p3_6;
    p3_6 = (_e29 + vec3(dot(_e30, (_e31.yxz + vec3(33.33f)))));
    let _e39 = p3_6;
    let _e41 = p3_6;
    let _e44 = p3_6;
    return fract(((_e39.xxy + _e41.yxx) * _e44.zyx));
}

fn dr_valeSKY_DRAW_frag_vnoise(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_8: vec2<f32>) -> f32 {
    var p_9: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_9 = p_8;
    let _e22 = p_9;
    i = floor(_e22);
    let _e25 = p_9;
    f = fract(_e25);
    let _e28 = f;
    let _e29 = f;
    let _e31 = f;
    let _e33 = f;
    let _e34 = f;
    u = (((_e28 * _e29) * _e31) * ((_e33 * ((_e34 * 6f) - vec2(15f))) + vec2(10f)));
    let _e46 = i;
    let _e47 = dr_valeSKY_DRAW_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e46);
    let _e48 = i;
    let _e55 = dr_valeSKY_DRAW_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e48 + vec2<f32>(1f, 0f)));
    let _e56 = u;
    let _e59 = i;
    let _e66 = dr_valeSKY_DRAW_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e59 + vec2<f32>(0f, 1f)));
    let _e67 = i;
    let _e74 = dr_valeSKY_DRAW_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e67 + vec2<f32>(1f, 1f)));
    let _e75 = u;
    let _e78 = u;
    return mix(mix(_e47, _e55, _e56.x), mix(_e66, _e74, _e75.x), _e78.y);
}

fn dr_valeSKY_DRAW_frag_vnoise3_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_10: vec3<f32>) -> f32 {
    var p_11: vec3<f32>;
    var i_1: vec3<f32>;
    var f_1: vec3<f32>;
    var u_1: vec3<f32>;

    p_11 = p_10;
    let _e22 = p_11;
    i_1 = floor(_e22);
    let _e25 = p_11;
    f_1 = fract(_e25);
    let _e28 = f_1;
    let _e29 = f_1;
    let _e33 = f_1;
    u_1 = ((_e28 * _e29) * (vec3(3f) - (2f * _e33)));
    let _e39 = i_1;
    let _e40 = dr_valeSKY_DRAW_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e39);
    let _e41 = i_1;
    let _e50 = dr_valeSKY_DRAW_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e41 + vec3<f32>(1f, 0f, 0f)));
    let _e51 = u_1;
    let _e54 = i_1;
    let _e63 = dr_valeSKY_DRAW_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e54 + vec3<f32>(0f, 1f, 0f)));
    let _e64 = i_1;
    let _e73 = dr_valeSKY_DRAW_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e64 + vec3<f32>(1f, 1f, 0f)));
    let _e74 = u_1;
    let _e77 = u_1;
    let _e80 = i_1;
    let _e89 = dr_valeSKY_DRAW_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e80 + vec3<f32>(0f, 0f, 1f)));
    let _e90 = i_1;
    let _e99 = dr_valeSKY_DRAW_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e90 + vec3<f32>(1f, 0f, 1f)));
    let _e100 = u_1;
    let _e103 = i_1;
    let _e112 = dr_valeSKY_DRAW_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e103 + vec3<f32>(0f, 1f, 1f)));
    let _e113 = i_1;
    let _e122 = dr_valeSKY_DRAW_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e113 + vec3<f32>(1f, 1f, 1f)));
    let _e123 = u_1;
    let _e126 = u_1;
    let _e129 = u_1;
    return mix(mix(mix(_e40, _e50, _e51.x), mix(_e63, _e73, _e74.x), _e77.y), mix(mix(_e89, _e99, _e100.x), mix(_e112, _e122, _e123.x), _e126.y), _e129.z);
}

fn dr_valeSKY_DRAW_frag_fbm2_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_12: vec2<f32>, oct: i32) -> f32 {
    var p_13: vec2<f32>;
    var oct_1: i32;
    var a_4: f32 = 0.5f;
    var s: f32 = 0f;
    var n: f32 = 0f;
    var r: mat2x2<f32> = mat2x2<f32>(vec2<f32>(0.8f, -0.6f), vec2<f32>(0.6f, 0.8f));
    var i_2: i32 = 0i;

    p_13 = p_12;
    oct_1 = oct;
    loop {
        let _e41 = i_2;
        let _e42 = oct_1;
        if !((_e41 < _e42)) {
            break;
        }
        {
            let _e48 = s;
            let _e49 = a_4;
            let _e50 = p_13;
            let _e51 = dr_valeSKY_DRAW_frag_vnoise(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e50);
            s = (_e48 + (_e49 * _e51));
            let _e54 = n;
            let _e55 = a_4;
            n = (_e54 + _e55);
            let _e57 = r;
            let _e58 = p_13;
            p_13 = (((_e57 * _e58) * 2.03f) + vec2(17.1f));
            let _e65 = a_4;
            a_4 = (_e65 * 0.5f);
        }
        continuing {
            let _e45 = i_2;
            i_2 = (_e45 + 1i);
        }
    }
    let _e68 = s;
    let _e69 = n;
    return (_e68 / _e69);
}

fn dr_valeSKY_DRAW_frag_fbm3_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, p_14: vec3<f32>, oct_2: i32) -> f32 {
    var p_15: vec3<f32>;
    var oct_3: i32;
    var a_5: f32 = 0.5f;
    var s_1: f32 = 0f;
    var n_1: f32 = 0f;
    var i_3: i32 = 0i;

    p_15 = p_14;
    oct_3 = oct_2;
    loop {
        let _e32 = i_3;
        let _e33 = oct_3;
        if !((_e32 < _e33)) {
            break;
        }
        {
            let _e39 = s_1;
            let _e40 = a_5;
            let _e41 = p_15;
            let _e42 = dr_valeSKY_DRAW_frag_vnoise3_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e41);
            s_1 = (_e39 + (_e40 * _e42));
            let _e45 = n_1;
            let _e46 = a_5;
            n_1 = (_e45 + _e46);
            let _e48 = p_15;
            p_15 = ((_e48 * 2.02f) + vec3<f32>(11.3f, 5.7f, 3.1f));
            let _e56 = a_5;
            a_5 = (_e56 * 0.5f);
        }
        continuing {
            let _e36 = i_3;
            i_3 = (_e36 + 1i);
        }
    }
    let _e59 = s_1;
    let _e60 = n_1;
    return (_e59 / _e60);
}

fn dr_valeSKY_DRAW_frag_ign(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e23 = px_1;
    return fract((52.982918f * fract(dot(_e23, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeSKY_DRAW_frag_srgbToLinear(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, c_4: vec3<f32>) -> vec3<f32> {
    var c_5: vec3<f32>;

    c_5 = c_4;
    let _e22 = c_5;
    let _e26 = c_5;
    let _e37 = c_5;
    return mix((_e22 / vec3(12.92f)), pow(((_e26 + vec3(0.055f)) / vec3(1.055f)), vec3(2.4f)), step(vec3(0.04045f), _e37));
}

fn dr_valeSKY_DRAW_frag_linearToSrgb(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, c_6: vec3<f32>) -> vec3<f32> {
    var c_7: vec3<f32>;

    c_7 = c_6;
    let _e22 = c_7;
    c_7 = max(_e22, vec3(0f));
    let _e26 = c_7;
    let _e30 = c_7;
    let _e41 = c_7;
    return mix((_e26 * 12.92f), ((1.055f * pow(_e30, vec3(0.41666666f))) - vec3(0.055f)), step(vec3(0.0031308f), _e41));
}

fn dr_valeSKY_DRAW_frag_dirToSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_2: vec3<f32>) -> vec2<f32> {
    var d_3: vec3<f32>;
    var e: f32;
    var t: f32;

    d_3 = d_2;
    let _e23 = d_3;
    e = (asin(clamp(_e23.y, -1f, 1f)) / 1.5707963f);
    let _e33 = e;
    let _e35 = e;
    t = (sign(_e33) * pow(abs(_e35), 0.58823526f));
    let _e43 = d_3;
    let _e45 = d_3;
    let _e52 = t;
    return vec2<f32>(((atan2(_e43.z, _e45.x) * 0.15915494f) + 0.5f), ((_e52 * 0.5f) + 0.5f));
}

fn dr_valeSKY_DRAW_frag_skyToDir(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, uv: vec2<f32>) -> vec3<f32> {
    var uv_1: vec2<f32>;
    var t_1: f32;
    var e_1: f32;
    var a_6: f32;

    uv_1 = uv;
    let _e23 = uv_1;
    t_1 = ((_e23.y * 2f) - 1f);
    let _e30 = t_1;
    let _e32 = t_1;
    e_1 = ((sign(_e30) * pow(abs(_e32), dr_valeSKY_DRAW_frag_SKY_POW)) * 1.5707963f);
    let _e39 = uv_1;
    a_6 = ((_e39.x - 0.5f) * 6.2831855f);
    let _e46 = e_1;
    let _e48 = a_6;
    let _e51 = e_1;
    let _e53 = e_1;
    let _e55 = a_6;
    return vec3<f32>((cos(_e46) * cos(_e48)), sin(_e51), (cos(_e53) * sin(_e55)));
}

fn dr_valeSKY_DRAW_frag_dirToCloudUv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_4: vec3<f32>) -> vec2<f32> {
    var d_5: vec3<f32>;
    var e_2: f32;

    d_5 = d_4;
    let _e24 = d_5;
    e_2 = (asin(clamp(_e24.y, 0f, 1f)) / 1.5707963f);
    let _e33 = d_5;
    let _e35 = d_5;
    let _e42 = e_2;
    return vec2<f32>(((atan2(_e33.z, _e35.x) * 0.15915494f) + 0.5f), pow(_e42, 0.58823526f));
}

fn dr_valeSKY_DRAW_frag_cloudUvToDir(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, uv_2: vec2<f32>) -> vec3<f32> {
    var uv_3: vec2<f32>;
    var e_3: f32;
    var a_7: f32;

    uv_3 = uv_2;
    let _e24 = uv_3;
    e_3 = (pow(_e24.y, dr_valeSKY_DRAW_frag_CLOUD_POW) * 1.5707963f);
    let _e30 = uv_3;
    a_7 = ((_e30.x - 0.5f) * 6.2831855f);
    let _e37 = e_3;
    let _e39 = a_7;
    let _e42 = e_3;
    let _e44 = e_3;
    let _e46 = a_7;
    return vec3<f32>((cos(_e37) * cos(_e39)), sin(_e42), (cos(_e44) * sin(_e46)));
}

fn dr_valeSKY_DRAW_frag_sampleClouds(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_6: vec3<f32>) -> vec4<f32> {
    var d_7: vec3<f32>;
    var uv_4: vec2<f32>;

    d_7 = d_6;
    let _e24 = d_7;
    if (_e24.y <= 0f) {
        return vec4(0f);
    }
    let _e30 = d_7;
    let _e31 = dr_valeSKY_DRAW_frag_dirToCloudUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e30);
    uv_4 = _e31;
    let _e33 = uv_4;
    let _e35 = textureSampleLevel(drTex1, drSampler1, _e33, 0f);
    let _e36 = uv_4;
    let _e38 = textureSampleLevel(drTex2, drSampler2, _e36, 0f);
    let _e39 = dr_valeSKY_DRAW_frag_global.uCloudMix;
    return mix(_e35, _e38, vec4(_e39));
}

fn dr_valeSKY_DRAW_frag_sample_uCloudA(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, uv_5: vec2<f32>) -> vec4<f32> {
    var uv_6: vec2<f32>;
    var st: vec2<f32>;
    var i_4: vec2<f32>;
    var f_2: vec2<f32>;
    var f2_: vec2<f32>;
    var f3_: vec2<f32>;
    var w0_: vec2<f32>;
    var w1_: vec2<f32>;
    var w3_: vec2<f32>;
    var w2_: vec2<f32>;
    var g0_: vec2<f32>;
    var g1_: vec2<f32>;
    var h0_: vec2<f32>;
    var h1_: vec2<f32>;

    uv_6 = uv_5;
    let _e24 = uv_6;
    let _e25 = dr_valeSKY_DRAW_frag_global.uCloudRes;
    st = ((_e24 * _e25) - vec2(0.5f));
    let _e31 = st;
    i_4 = floor(_e31);
    let _e34 = st;
    let _e35 = i_4;
    f_2 = (_e34 - _e35);
    let _e38 = f_2;
    let _e39 = f_2;
    f2_ = (_e38 * _e39);
    let _e42 = f2_;
    let _e43 = f_2;
    f3_ = (_e42 * _e43);
    let _e48 = f_2;
    let _e53 = f2_;
    let _e56 = f3_;
    w0_ = ((((vec2(1f) - (3f * _e48)) + (3f * _e53)) - _e56) / vec2(6f));
    let _e64 = f2_;
    let _e69 = f3_;
    w1_ = (((vec2(4f) - (6f * _e64)) + (3f * _e69)) / vec2(6f));
    let _e76 = f3_;
    w3_ = (_e76 / vec2(6f));
    let _e82 = w0_;
    let _e85 = w1_;
    let _e87 = w3_;
    w2_ = (((vec2(1f) - _e82) - _e85) - _e87);
    let _e90 = w0_;
    let _e91 = w1_;
    g0_ = (_e90 + _e91);
    let _e94 = w2_;
    let _e95 = w3_;
    g1_ = (_e94 + _e95);
    let _e98 = i_4;
    let _e102 = w1_;
    let _e103 = g0_;
    let _e106 = dr_valeSKY_DRAW_frag_global.uCloudRes;
    h0_ = (((_e98 - vec2(0.5f)) + (_e102 / _e103)) / _e106);
    let _e109 = i_4;
    let _e113 = w3_;
    let _e114 = g1_;
    let _e117 = dr_valeSKY_DRAW_frag_global.uCloudRes;
    h1_ = (((_e109 + vec2(1.5f)) + (_e113 / _e114)) / _e117);
    let _e120 = h0_;
    let _e122 = h0_;
    let _e126 = textureSampleLevel(drTex1, drSampler1, vec2<f32>(_e120.x, _e122.y), 0f);
    let _e127 = g0_;
    let _e130 = h1_;
    let _e132 = h0_;
    let _e136 = textureSampleLevel(drTex1, drSampler1, vec2<f32>(_e130.x, _e132.y), 0f);
    let _e137 = g1_;
    let _e141 = g0_;
    let _e144 = h0_;
    let _e146 = h1_;
    let _e150 = textureSampleLevel(drTex1, drSampler1, vec2<f32>(_e144.x, _e146.y), 0f);
    let _e151 = g0_;
    let _e154 = h1_;
    let _e156 = h1_;
    let _e160 = textureSampleLevel(drTex1, drSampler1, vec2<f32>(_e154.x, _e156.y), 0f);
    let _e161 = g1_;
    let _e165 = g1_;
    return ((((_e126 * _e127.x) + (_e136 * _e137.x)) * _e141.y) + (((_e150 * _e151.x) + (_e160 * _e161.x)) * _e165.y));
}

fn dr_valeSKY_DRAW_frag_sample_uCloudB(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, uv_7: vec2<f32>) -> vec4<f32> {
    var uv_8: vec2<f32>;
    var st_1: vec2<f32>;
    var i_5: vec2<f32>;
    var f_3: vec2<f32>;
    var f2_1: vec2<f32>;
    var f3_1: vec2<f32>;
    var w0_1: vec2<f32>;
    var w1_1: vec2<f32>;
    var w3_1: vec2<f32>;
    var w2_1: vec2<f32>;
    var g0_1: vec2<f32>;
    var g1_1: vec2<f32>;
    var h0_1: vec2<f32>;
    var h1_1: vec2<f32>;

    uv_8 = uv_7;
    let _e24 = uv_8;
    let _e25 = dr_valeSKY_DRAW_frag_global.uCloudRes;
    st_1 = ((_e24 * _e25) - vec2(0.5f));
    let _e31 = st_1;
    i_5 = floor(_e31);
    let _e34 = st_1;
    let _e35 = i_5;
    f_3 = (_e34 - _e35);
    let _e38 = f_3;
    let _e39 = f_3;
    f2_1 = (_e38 * _e39);
    let _e42 = f2_1;
    let _e43 = f_3;
    f3_1 = (_e42 * _e43);
    let _e48 = f_3;
    let _e53 = f2_1;
    let _e56 = f3_1;
    w0_1 = ((((vec2(1f) - (3f * _e48)) + (3f * _e53)) - _e56) / vec2(6f));
    let _e64 = f2_1;
    let _e69 = f3_1;
    w1_1 = (((vec2(4f) - (6f * _e64)) + (3f * _e69)) / vec2(6f));
    let _e76 = f3_1;
    w3_1 = (_e76 / vec2(6f));
    let _e82 = w0_1;
    let _e85 = w1_1;
    let _e87 = w3_1;
    w2_1 = (((vec2(1f) - _e82) - _e85) - _e87);
    let _e90 = w0_1;
    let _e91 = w1_1;
    g0_1 = (_e90 + _e91);
    let _e94 = w2_1;
    let _e95 = w3_1;
    g1_1 = (_e94 + _e95);
    let _e98 = i_5;
    let _e102 = w1_1;
    let _e103 = g0_1;
    let _e106 = dr_valeSKY_DRAW_frag_global.uCloudRes;
    h0_1 = (((_e98 - vec2(0.5f)) + (_e102 / _e103)) / _e106);
    let _e109 = i_5;
    let _e113 = w3_1;
    let _e114 = g1_1;
    let _e117 = dr_valeSKY_DRAW_frag_global.uCloudRes;
    h1_1 = (((_e109 + vec2(1.5f)) + (_e113 / _e114)) / _e117);
    let _e120 = h0_1;
    let _e122 = h0_1;
    let _e126 = textureSampleLevel(drTex2, drSampler2, vec2<f32>(_e120.x, _e122.y), 0f);
    let _e127 = g0_1;
    let _e130 = h1_1;
    let _e132 = h0_1;
    let _e136 = textureSampleLevel(drTex2, drSampler2, vec2<f32>(_e130.x, _e132.y), 0f);
    let _e137 = g1_1;
    let _e141 = g0_1;
    let _e144 = h0_1;
    let _e146 = h1_1;
    let _e150 = textureSampleLevel(drTex2, drSampler2, vec2<f32>(_e144.x, _e146.y), 0f);
    let _e151 = g0_1;
    let _e154 = h1_1;
    let _e156 = h1_1;
    let _e160 = textureSampleLevel(drTex2, drSampler2, vec2<f32>(_e154.x, _e156.y), 0f);
    let _e161 = g1_1;
    let _e165 = g1_1;
    return ((((_e126 * _e127.x) + (_e136 * _e137.x)) * _e141.y) + (((_e150 * _e151.x) + (_e160 * _e161.x)) * _e165.y));
}

fn dr_valeSKY_DRAW_frag_sampleCloudsSmooth(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_8: vec3<f32>) -> vec4<f32> {
    var d_9: vec3<f32>;
    var uv_9: vec2<f32>;

    d_9 = d_8;
    let _e24 = d_9;
    if (_e24.y <= 0f) {
        return vec4(0f);
    }
    let _e30 = d_9;
    let _e31 = dr_valeSKY_DRAW_frag_dirToCloudUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e30);
    uv_9 = _e31;
    let _e33 = uv_9;
    let _e34 = dr_valeSKY_DRAW_frag_sample_uCloudA(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e33);
    let _e35 = uv_9;
    let _e36 = dr_valeSKY_DRAW_frag_sample_uCloudB(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e35);
    let _e37 = dr_valeSKY_DRAW_frag_global.uCloudMix;
    return mix(_e34, _e36, vec4(_e37));
}

fn dr_valeSKY_DRAW_frag_sampleSkySmooth(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_10: vec3<f32>) -> vec4<f32> {
    var d_11: vec3<f32>;
    var atmo: vec3<f32>;
    var c_8: vec4<f32>;

    d_11 = d_10;
    let _e24 = d_11;
    let _e25 = dr_valeSKY_DRAW_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e24);
    let _e27 = textureSampleLevel(drTex0, drSampler0, _e25, 0f);
    atmo = _e27.xyz;
    let _e30 = d_11;
    let _e31 = dr_valeSKY_DRAW_frag_sampleCloudsSmooth(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e30);
    c_8 = _e31;
    let _e33 = atmo;
    let _e35 = c_8;
    let _e39 = c_8;
    let _e41 = ((_e33 * (1f - _e35.w)) + _e39.xyz);
    let _e43 = c_8;
    return vec4<f32>(_e41.x, _e41.y, _e41.z, (1f - _e43.w));
}

fn dr_valeSKY_DRAW_frag_sampleSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, d_12: vec3<f32>) -> vec4<f32> {
    var d_13: vec3<f32>;
    var atmo_1: vec3<f32>;
    var c_9: vec4<f32>;

    d_13 = d_12;
    let _e24 = d_13;
    let _e25 = dr_valeSKY_DRAW_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e24);
    let _e27 = textureSampleLevel(drTex0, drSampler0, _e25, 0f);
    atmo_1 = _e27.xyz;
    let _e30 = d_13;
    let _e31 = dr_valeSKY_DRAW_frag_sampleClouds(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e30);
    c_9 = _e31;
    let _e33 = atmo_1;
    let _e35 = c_9;
    let _e39 = c_9;
    let _e41 = ((_e33 * (1f - _e35.w)) + _e39.xyz);
    let _e43 = c_9;
    return vec4<f32>(_e41.x, _e41.y, _e41.z, (1f - _e43.w));
}

fn dr_valeSKY_DRAW_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) {
    var v_4: vec4<f32>;
    var rd: vec3<f32>;
    var s_2: vec4<f32>;
    var col: vec3<f32>;
    var ang: f32;
    var disc: f32;
    var limb: f32;
    var au: f32;

    let _e22 = dr_valeSKY_DRAW_frag_global.uProjInv;
    let _e23 = dr_valeSKY_DRAW_frag_vUv_1;
    let _e28 = ((_e23 * 2f) - vec2(1f));
    v_4 = (_e22 * vec4<f32>(_e28.x, _e28.y, 0.5f, 1f));
    let _e36 = dr_valeSKY_DRAW_frag_global.uCamWorld;
    let _e37 = v_4;
    let _e39 = v_4;
    let _e43 = normalize((_e37.xyz / vec3(_e39.w)));
    rd = normalize((_e36 * vec4<f32>(_e43.x, _e43.y, _e43.z, 0f)).xyz);
    let _e53 = rd;
    let _e54 = dr_valeSKY_DRAW_frag_sampleSkySmooth(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e53);
    s_2 = _e54;
    let _e56 = s_2;
    col = _e56.xyz;
    let _e59 = rd;
    let _e60 = dr_valeSKY_DRAW_frag_global.uSunDir;
    ang = acos(clamp(dot(_e59, _e60), -1f, 1f));
    let _e71 = ang;
    disc = (1f - smoothstep(0.0046f, 0.0054f, _e71));
    let _e77 = ang;
    let _e80 = dr_valeSKY_DRAW_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, (_e77 / 0.0054f));
    limb = (1f - (0.45f * _e80));
    let _e84 = col;
    let _e85 = dr_valeSKY_DRAW_frag_global.uSunColor;
    let _e86 = disc;
    let _e88 = limb;
    let _e92 = s_2;
    let _e96 = rd;
    col = (_e84 + (((((_e85 * _e86) * _e88) * 260f) * _e92.w) * step(0f, (_e96.y + 0.004f))));
    let _e104 = ang;
    let _e111 = ang;
    let _e119 = ang;
    au = (((0.42f * exp((-(_e104) * 30f))) + (0.075f * exp((-(_e111) * 8f)))) + (0.013f * exp((-(_e119) * 2.6f))));
    let _e127 = col;
    let _e128 = dr_valeSKY_DRAW_frag_global.uSunColor;
    let _e129 = au;
    let _e133 = s_2;
    let _e140 = rd;
    col = (_e127 + (((_e128 * _e129) * mix(0.3f, 1f, _e133.w)) * smoothstep(-0.03f, 0.01f, _e140.y)));
    let _e145 = col;
    dr_valeSKY_DRAW_frag_drColor = vec4<f32>(_e145.x, _e145.y, _e145.z, 1f);
    return;
}

fn dr_valeSKY_DRAW_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, vUv: vec2<f32>) -> dr_valeSKY_DRAW_frag_FragmentOutput {
    dr_valeSKY_DRAW_frag_vUv_1 = vUv;
    dr_valeSKY_DRAW_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    let _e35 = dr_valeSKY_DRAW_frag_drColor;
    return dr_valeSKY_DRAW_frag_FragmentOutput(_e35);
}
`},TERRAIN_FRAG:{uniforms:[{name:"uSH",type:"vec3",count:9},{name:"uSunDir",type:"vec3"},{name:"uSunColor",type:"vec3"},{name:"uBounce",type:"float"},{name:"uCloudShadow",type:"vec4"},{name:"uLamps",type:"vec4",count:8},{name:"uFrame",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uSkyEnv",type:"sampler2D"},{name:"uHCore",type:"sampler2D"},{name:"uHRegion",type:"sampler2D"},{name:"uSCore",type:"sampler2D"},{name:"uSRegion",type:"sampler2D"},{name:"uWeatherTex",type:"sampler2D"},{name:"uNCore",type:"sampler2D"},{name:"uNRegion",type:"sampler2D"},{name:"uAO",type:"sampler2DArray"},{name:"uTA",type:"sampler2DArray"},{name:"uTB",type:"sampler2DArray"},{name:"uNoise",type:"sampler2D"},{name:"uPathTex",type:"sampler2D"}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_valeTERRAIN_FRAG_frag(arg_uSH_0: vec3f, arg_uSH_1: vec3f, arg_uSH_2: vec3f, arg_uSH_3: vec3f, arg_uSH_4: vec3f, arg_uSH_5: vec3f, arg_uSH_6: vec3f, arg_uSH_7: vec3f, arg_uSH_8: vec3f, arg_uSunDir: vec3f, arg_uSunColor: vec3f, arg_uBounce: f32, arg_uCloudShadow: vec4f, arg_uLamps_0: vec4f, arg_uLamps_1: vec4f, arg_uLamps_2: vec4f, arg_uLamps_3: vec4f, arg_uLamps_4: vec4f, arg_uLamps_5: vec4f, arg_uLamps_6: vec4f, arg_uLamps_7: vec4f, arg_uFrame: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, in_drWindowXY: vec2f, in_vWorld: vec3f) -> vec4f {
dr_valeTERRAIN_FRAG_frag_global = dr_valeTERRAIN_FRAG_frag_DrInputs(array<vec3f,9>(arg_uSH_0, arg_uSH_1, arg_uSH_2, arg_uSH_3, arg_uSH_4, arg_uSH_5, arg_uSH_6, arg_uSH_7, arg_uSH_8), arg_uSunDir, arg_uSunColor, arg_uBounce, arg_uCloudShadow, array<vec4f,8>(arg_uLamps_0, arg_uLamps_1, arg_uLamps_2, arg_uLamps_3, arg_uLamps_4, arg_uLamps_5, arg_uLamps_6, arg_uLamps_7), arg_uFrame, arg_cameraPosition);
let drResult = dr_valeTERRAIN_FRAG_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, in_drWindowXY, in_vWorld);
return drResult.dr_valeTERRAIN_FRAG_frag_drColor;
}
struct dr_valeTERRAIN_FRAG_frag_DrInputs {
    uSH: array<vec3<f32>, 9>,
    uSunDir: vec3<f32>,
    uSunColor: vec3<f32>,
    uBounce: f32,
    uCloudShadow: vec4<f32>,
    uLamps: array<vec4<f32>, 8>,
    uFrame: f32,
    cameraPosition: vec3<f32>,
}

struct dr_valeTERRAIN_FRAG_frag_FragmentOutput {
    dr_valeTERRAIN_FRAG_frag_drColor: vec4<f32>,
}

const dr_valeTERRAIN_FRAG_frag_SKY_POW: f32 = 1.7f;
const dr_valeTERRAIN_FRAG_frag_CLOUD_POW: f32 = 1.7f;
const dr_valeTERRAIN_FRAG_frag_CORE_SIZE: f32 = 2048f;
const dr_valeTERRAIN_FRAG_frag_REGION_SIZE: f32 = 16384f;
const dr_valeTERRAIN_FRAG_frag_ROCK_TILE: f32 = 130f;
const dr_valeTERRAIN_FRAG_frag_ROCK_DEPTH: f32 = 5.6f;

var<private> dr_valeTERRAIN_FRAG_frag_drWindowXY_1: vec2<f32>;
var<private> dr_valeTERRAIN_FRAG_frag_vWorld_1: vec3<f32>;
var<private> dr_valeTERRAIN_FRAG_frag_drColor: vec4<f32>;
var<private> dr_valeTERRAIN_FRAG_frag_global: dr_valeTERRAIN_FRAG_frag_DrInputs;



























fn dr_valeTERRAIN_FRAG_frag_sq(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e47 = x_1;
    let _e48 = x_1;
    return (_e47 * _e48);
}

fn dr_valeTERRAIN_FRAG_frag_hash12_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var p3_: vec3<f32>;

    p_1 = p;
    let _e47 = p_1;
    p3_ = fract((vec3<f32>(_e47.xyx) * 0.1031f));
    let _e54 = p3_;
    let _e55 = p3_;
    let _e56 = p3_;
    p3_ = (_e54 + vec3(dot(_e55, (_e56.yzx + vec3(33.33f)))));
    let _e64 = p3_;
    let _e66 = p3_;
    let _e69 = p3_;
    return fract(((_e64.x + _e66.y) * _e69.z));
}

fn dr_valeTERRAIN_FRAG_frag_hash32_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, p_2: vec2<f32>) -> vec3<f32> {
    var p_3: vec2<f32>;
    var p3_1: vec3<f32>;

    p_3 = p_2;
    let _e47 = p_3;
    p3_1 = fract((vec3<f32>(_e47.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e57 = p3_1;
    let _e58 = p3_1;
    let _e59 = p3_1;
    p3_1 = (_e57 + vec3(dot(_e58, (_e59.yxz + vec3(33.33f)))));
    let _e67 = p3_1;
    let _e69 = p3_1;
    let _e72 = p3_1;
    return fract(((_e67.xxy + _e69.yzz) * _e72.zyx));
}

fn dr_valeTERRAIN_FRAG_frag_ign(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e48 = px_1;
    return fract((52.982918f * fract(dot(_e48, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeTERRAIN_FRAG_frag_dirToSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, d: vec3<f32>) -> vec2<f32> {
    var d_1: vec3<f32>;
    var e: f32;
    var t: f32;

    d_1 = d;
    let _e48 = d_1;
    e = (asin(clamp(_e48.y, -1f, 1f)) / 1.5707963f);
    let _e58 = e;
    let _e60 = e;
    t = (sign(_e58) * pow(abs(_e60), 0.58823526f));
    let _e68 = d_1;
    let _e70 = d_1;
    let _e77 = t;
    return vec2<f32>(((atan2(_e68.z, _e70.x) * 0.15915494f) + 0.5f), ((_e77 * 0.5f) + 0.5f));
}

fn dr_valeTERRAIN_FRAG_frag_sampleEnv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, d_2: vec3<f32>, lod: f32) -> vec3<f32> {
    var d_3: vec3<f32>;
    var lod_1: f32;

    d_3 = d_2;
    lod_1 = lod;
    let _e51 = d_3;
    let _e52 = dr_valeTERRAIN_FRAG_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e51);
    let _e53 = lod_1;
    let _e54 = textureSampleLevel(drTex0, drSampler0, _e52, _e53);
    return _e54.xyz;
}

fn dr_valeTERRAIN_FRAG_frag_shIrradiance(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, n: vec3<f32>) -> vec3<f32> {
    var n_1: vec3<f32>;

    n_1 = n;
    let _e51 = dr_valeTERRAIN_FRAG_frag_global.uSH[0];
    let _e56 = dr_valeTERRAIN_FRAG_frag_global.uSH[1];
    let _e58 = n_1;
    let _e65 = dr_valeTERRAIN_FRAG_frag_global.uSH[2];
    let _e67 = n_1;
    let _e74 = dr_valeTERRAIN_FRAG_frag_global.uSH[3];
    let _e76 = n_1;
    let _e83 = dr_valeTERRAIN_FRAG_frag_global.uSH[4];
    let _e85 = n_1;
    let _e88 = n_1;
    let _e95 = dr_valeTERRAIN_FRAG_frag_global.uSH[5];
    let _e97 = n_1;
    let _e100 = n_1;
    let _e107 = dr_valeTERRAIN_FRAG_frag_global.uSH[6];
    let _e110 = n_1;
    let _e113 = n_1;
    let _e123 = dr_valeTERRAIN_FRAG_frag_global.uSH[7];
    let _e125 = n_1;
    let _e128 = n_1;
    let _e135 = dr_valeTERRAIN_FRAG_frag_global.uSH[8];
    let _e137 = n_1;
    let _e139 = n_1;
    let _e142 = n_1;
    let _e144 = n_1;
    return max((((((((((_e51 * 0.282095f) + (_e56 * (0.488603f * _e58.y))) + (_e65 * (0.488603f * _e67.z))) + (_e74 * (0.488603f * _e76.x))) + (_e83 * ((1.092548f * _e85.x) * _e88.y))) + (_e95 * ((1.092548f * _e97.y) * _e100.z))) + (_e107 * (0.315392f * (((3f * _e110.z) * _e113.z) - 1f)))) + (_e123 * ((1.092548f * _e125.x) * _e128.z))) + (_e135 * (0.546274f * ((_e137.x * _e139.x) - (_e142.y * _e144.y))))), vec3(0f));
}

fn dr_valeTERRAIN_FRAG_frag_coreWeight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var e_1: vec2<f32>;

    xz_1 = xz;
    let _e51 = xz_1;
    e_1 = (abs(_e51) / vec2(1024f));
    let _e62 = e_1;
    let _e64 = e_1;
    return (1f - smoothstep(0.9f, 0.985f, max(_e62.x, _e64.y)));
}

fn dr_valeTERRAIN_FRAG_frag_terrainSunVis(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, p_4: vec3<f32>) -> f32 {
    var p_5: vec3<f32>;
    var w: f32;
    var s: vec2<f32>;
    var g: f32;
    var pen: f32;

    p_5 = p_4;
    let _e51 = p_5;
    let _e53 = dr_valeTERRAIN_FRAG_frag_coreWeight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e51.xz);
    w = _e53;
    let _e55 = p_5;
    let _e64 = textureSampleLevel(drTex4, drSampler4, ((_e55.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    s = _e64.xy;
    let _e67 = p_5;
    let _e76 = textureSampleLevel(drTex2, drSampler2, ((_e67.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    g = _e76.x;
    let _e79 = w;
    if (_e79 > 0f) {
        {
            let _e82 = s;
            let _e83 = p_5;
            let _e92 = textureSampleLevel(drTex3, drSampler3, ((_e83.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e94 = w;
            s = mix(_e82, _e92.xy, vec2(_e94));
            let _e97 = g;
            let _e98 = p_5;
            let _e107 = textureSampleLevel(drTex1, drSampler1, ((_e98.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e109 = w;
            g = mix(_e97, _e107.x, _e109);
        }
    }
    let _e112 = s;
    pen = (0.35f + (_e112.y * 0.012f));
    let _e118 = pen;
    let _e120 = pen;
    let _e121 = p_5;
    let _e123 = g;
    let _e124 = s;
    return smoothstep(-(_e118), _e120, (_e121.y - (_e123 + _e124.x)));
}

fn dr_valeTERRAIN_FRAG_frag_objectShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, p_6: vec3<f32>) -> f32 {
    var p_7: vec3<f32>;

    p_7 = p_6;
    return 1f;
}

fn dr_valeTERRAIN_FRAG_frag_cloudShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, p_8: vec3<f32>) -> f32 {
    var p_9: vec3<f32>;
    var q: vec2<f32>;
    var w_1: f32;

    p_9 = p_8;
    let _e51 = p_9;
    let _e53 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
    let _e56 = p_9;
    let _e59 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
    let _e66 = dr_valeTERRAIN_FRAG_frag_global.uCloudShadow;
    q = ((_e51.xz + (_e53.xz * ((4300f - _e56.y) / max(_e59.y, 0.08f)))) + _e66.xy);
    let _e70 = q;
    let _e75 = textureSampleLevel(drTex5, drSampler5, (_e70 / vec2(9000f)), 0f);
    w_1 = _e75.x;
    let _e79 = dr_valeTERRAIN_FRAG_frag_global.uCloudShadow;
    let _e81 = dr_valeTERRAIN_FRAG_frag_global.uCloudShadow;
    let _e83 = dr_valeTERRAIN_FRAG_frag_global.uCloudShadow;
    let _e87 = w_1;
    return (1f - (_e79.w * smoothstep(_e81.z, (_e83.z + 0.2f), _e87)));
}

fn dr_valeTERRAIN_FRAG_frag_sunVisibility(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, p_10: vec3<f32>) -> f32 {
    var p_11: vec3<f32>;

    p_11 = p_10;
    let _e51 = p_11;
    let _e52 = dr_valeTERRAIN_FRAG_frag_terrainSunVis(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e51);
    let _e53 = p_11;
    let _e54 = dr_valeTERRAIN_FRAG_frag_objectShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e53);
    let _e56 = p_11;
    let _e57 = dr_valeTERRAIN_FRAG_frag_cloudShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e56);
    return ((_e52 * _e54) * _e57);
}

fn dr_valeTERRAIN_FRAG_frag_bounceLight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, N: vec3<f32>) -> vec3<f32> {
    var N_1: vec3<f32>;
    var lh: vec2<f32>;
    var away: f32;

    N_1 = N;
    let _e51 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
    lh = normalize(_e51.xz);
    let _e57 = N_1;
    let _e59 = lh;
    away = clamp((0.4f - (0.6f * dot(_e57.xz, _e59))), 0f, 1f);
    let _e67 = dr_valeTERRAIN_FRAG_frag_global.uSunColor;
    let _e68 = dr_valeTERRAIN_FRAG_frag_global.uBounce;
    let _e69 = away;
    let _e73 = N_1;
    return (_e67 * ((_e68 * _e69) * (1f - (0.35f * clamp(_e73.y, 0f, 1f)))));
}

fn dr_valeTERRAIN_FRAG_frag_lampLight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, P: vec3<f32>, N_2: vec3<f32>) -> vec3<f32> {
    var P_1: vec3<f32>;
    var N_3: vec3<f32>;
    var sum: f32 = 0f;
    var i: i32 = 0i;
    var d_4: vec3<f32>;
    var r2_: f32;
    var fall: f32;

    P_1 = P;
    N_3 = N_2;
    loop {
        let _e57 = i;
        if !((_e57 < 8i)) {
            break;
        }
        {
            let _e64 = i;
            let _e66 = dr_valeTERRAIN_FRAG_frag_global.uLamps[_e64];
            let _e68 = P_1;
            d_4 = (_e66.xyz - _e68);
            let _e71 = d_4;
            let _e72 = d_4;
            r2_ = dot(_e71, _e72);
            let _e75 = i;
            let _e77 = dr_valeTERRAIN_FRAG_frag_global.uLamps[_e75];
            let _e81 = r2_;
            if ((_e77.w <= 0f) || (_e81 > 256f)) {
                continue;
            }
            let _e86 = r2_;
            let _e89 = dr_valeTERRAIN_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, (_e86 / 256f));
            let _e91 = dr_valeTERRAIN_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, (1f - _e89));
            let _e93 = r2_;
            fall = (_e91 / (1f + (_e93 * 0.35f)));
            let _e99 = sum;
            let _e100 = i;
            let _e102 = dr_valeTERRAIN_FRAG_frag_global.uLamps[_e100];
            let _e104 = fall;
            let _e106 = N_3;
            let _e107 = d_4;
            let _e109 = r2_;
            sum = (_e99 + ((_e102.w * _e104) * clamp((((dot(_e106, _e107) * inverseSqrt(_e109)) * 0.8f) + 0.2f), 0f, 1f)));
        }
        continuing {
            let _e61 = i;
            i = (_e61 + 1i);
        }
    }
    let _e125 = sum;
    return (vec3<f32>(1f, 0.6f, 0.27f) * _e125);
}

fn dr_valeTERRAIN_FRAG_frag_envBRDF(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, F0_: vec3<f32>, rough: f32, ndv: f32) -> vec3<f32> {
    var F0_1: vec3<f32>;
    var rough_1: f32;
    var ndv_1: f32;
    var r: vec4<f32>;
    var a004_: f32;
    var ab: vec2<f32>;

    F0_1 = F0_;
    rough_1 = rough;
    ndv_1 = ndv;
    let _e55 = rough_1;
    r = ((_e55 * vec4<f32>(-1f, -0.0275f, -0.572f, 0.022f)) + vec4<f32>(1f, 0.0425f, 1.04f, -0.04f));
    let _e73 = r;
    let _e75 = r;
    let _e80 = ndv_1;
    let _e84 = r;
    let _e87 = r;
    a004_ = ((min((_e73.x * _e75.x), exp2((-9.28f * _e80))) * _e84.x) + _e87.y);
    let _e95 = a004_;
    let _e97 = r;
    ab = ((vec2<f32>(-1.04f, 1.04f) * _e95) + _e97.zw);
    let _e101 = F0_1;
    let _e102 = ab;
    let _e105 = ab;
    return ((_e101 * _e102.x) + vec3(_e105.y));
}

fn dr_valeTERRAIN_FRAG_frag_shadeSurface(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, albedo: vec3<f32>, rough_2: f32, metal: f32, N_4: vec3<f32>, V: vec3<f32>, sunVis: f32, ao: f32, translucency: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var rough_3: f32;
    var metal_1: f32;
    var N_5: vec3<f32>;
    var V_1: vec3<f32>;
    var sunVis_1: f32;
    var ao_1: f32;
    var translucency_1: f32;
    var L: vec3<f32>;
    var H: vec3<f32>;
    var ndl: f32;
    var ndv_2: f32;
    var ndh: f32;
    var vdh: f32;
    var F0_2: vec3<f32>;
    var a: f32;
    var a2_: f32;
    var D: f32;
    var k: f32;
    var G: f32;
    var F: vec3<f32>;
    var spec: vec3<f32>;
    var kd: vec3<f32>;
    var col: vec3<f32>;
    var back: f32;
    var R: vec3<f32>;
    var envS: vec3<f32>;

    albedo_1 = albedo;
    rough_3 = rough_2;
    metal_1 = metal;
    N_5 = N_4;
    V_1 = V;
    sunVis_1 = sunVis;
    ao_1 = ao;
    translucency_1 = translucency;
    let _e65 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
    L = _e65;
    let _e67 = V_1;
    let _e68 = L;
    H = normalize((_e67 + _e68));
    let _e72 = N_5;
    let _e73 = L;
    ndl = clamp(dot(_e72, _e73), 0f, 1f);
    let _e79 = N_5;
    let _e80 = V_1;
    ndv_2 = max(dot(_e79, _e80), 0.001f);
    let _e85 = N_5;
    let _e86 = H;
    ndh = clamp(dot(_e85, _e86), 0f, 1f);
    let _e92 = V_1;
    let _e93 = H;
    vdh = clamp(dot(_e92, _e93), 0f, 1f);
    let _e101 = albedo_1;
    let _e102 = metal_1;
    F0_2 = mix(vec3(0.04f), _e101, vec3(_e102));
    let _e106 = rough_3;
    let _e107 = rough_3;
    a = (_e106 * _e107);
    let _e110 = a;
    let _e111 = a;
    a2_ = (_e110 * _e111);
    let _e114 = a2_;
    let _e116 = ndh;
    let _e117 = ndh;
    let _e119 = a2_;
    let _e125 = dr_valeTERRAIN_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, (((_e116 * _e117) * (_e119 - 1f)) + 1f));
    D = (_e114 / (3.1415927f * _e125));
    let _e129 = rough_3;
    let _e132 = dr_valeTERRAIN_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, (_e129 + 1f));
    k = (_e132 * 0.125f);
    let _e136 = ndl;
    let _e137 = ndl;
    let _e139 = k;
    let _e142 = k;
    let _e145 = ndv_2;
    let _e146 = ndv_2;
    let _e148 = k;
    let _e151 = k;
    G = ((_e136 / ((_e137 * (1f - _e139)) + _e142)) * (_e145 / ((_e146 * (1f - _e148)) + _e151)));
    let _e156 = F0_2;
    let _e158 = F0_2;
    let _e162 = vdh;
    F = (_e156 + ((vec3(1f) - _e158) * pow((1f - _e162), 5f)));
    let _e169 = D;
    let _e170 = G;
    let _e173 = ndl;
    let _e175 = ndv_2;
    let _e182 = F;
    spec = (min(((_e169 * _e170) / max(((4f * _e173) * _e175), 0.001f)), 60f) * _e182);
    let _e186 = F;
    let _e190 = metal_1;
    kd = ((vec3(1f) - _e186) * (1f - _e190));
    let _e194 = kd;
    let _e195 = albedo_1;
    let _e199 = spec;
    let _e201 = dr_valeTERRAIN_FRAG_frag_global.uSunColor;
    let _e203 = ndl;
    let _e205 = sunVis_1;
    col = ((((((_e194 * _e195) * 0.3183f) + _e199) * _e201) * _e203) * _e205);
    let _e208 = translucency_1;
    if (_e208 > 0f) {
        {
            let _e211 = N_5;
            let _e213 = L;
            let _e220 = V_1;
            let _e222 = L;
            back = ((clamp(dot(-(_e211), _e213), 0f, 1f) * 0.6f) + (pow(clamp(dot(-(_e220), _e222), 0f, 1f), 4f) * 0.8f));
            let _e233 = col;
            let _e234 = albedo_1;
            let _e235 = dr_valeTERRAIN_FRAG_frag_global.uSunColor;
            let _e239 = back;
            let _e241 = translucency_1;
            let _e243 = sunVis_1;
            col = (_e233 + (((((_e234 * _e235) * 0.3183f) * _e239) * _e241) * _e243));
        }
    }
    let _e246 = V_1;
    let _e248 = N_5;
    R = reflect(-(_e246), _e248);
    let _e251 = R;
    let _e252 = rough_3;
    let _e255 = dr_valeTERRAIN_FRAG_frag_sampleEnv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e251, (_e252 * 6f));
    let _e256 = F0_2;
    let _e257 = rough_3;
    let _e258 = ndv_2;
    let _e259 = dr_valeTERRAIN_FRAG_frag_envBRDF(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e256, _e257, _e258);
    let _e262 = R;
    let _e263 = N_5;
    envS = ((_e255 * _e259) * clamp((1f + dot(_e262, _e263)), 0f, 1f));
    let _e271 = col;
    let _e272 = kd;
    let _e273 = albedo_1;
    let _e275 = N_5;
    let _e276 = dr_valeTERRAIN_FRAG_frag_shIrradiance(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e275);
    let _e277 = N_5;
    let _e278 = dr_valeTERRAIN_FRAG_frag_bounceLight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e277);
    let _e281 = envS;
    let _e283 = ao_1;
    let _e288 = ao_1;
    col = (_e271 + ((((_e272 * _e273) * (_e276 + _e278)) + (_e281 * mix(1f, _e283, 0.7f))) * _e288));
    let _e291 = col;
    return _e291;
}

fn dr_valeTERRAIN_FRAG_frag_meadowFamily(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, n1_: vec4<f32>, n2_: vec4<f32>, patchNoise: f32) -> f32 {
    var n1_1: vec4<f32>;
    var n2_1: vec4<f32>;
    var patchNoise_1: f32;

    n1_1 = n1_;
    n2_1 = n2_;
    patchNoise_1 = patchNoise;
    let _e56 = n1_1;
    let _e63 = n2_1;
    let _e70 = patchNoise_1;
    return clamp((((0.5f + ((_e56.w - 0.5f) * 1.5f)) + ((_e63.w - 0.5f) * 1.2f)) + ((_e70 - 0.5f) * 1.3f)), 0f, 1f);
}

fn dr_valeTERRAIN_FRAG_frag_meadowClover(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, patchNoise_2: f32) -> f32 {
    var patchNoise_3: f32;

    patchNoise_3 = patchNoise_2;
    let _e53 = patchNoise_3;
    return smoothstep(0.6f, 0.7f, _e53);
}

fn dr_valeTERRAIN_FRAG_frag_meadowShade(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, a_1: f32, b: f32) -> vec3<f32> {
    var a_2: f32;
    var b_1: f32;

    a_2 = a_1;
    b_1 = b;
    let _e63 = a_2;
    let _e66 = b_1;
    return mix(vec3<f32>(0.7f, 0.84f, 0.8f), vec3<f32>(1.32f, 1.2f, 0.86f), vec3(smoothstep(0.34f, 0.66f, ((_e63 * 0.55f) + (_e66 * 0.45f)))));
}

fn dr_valeTERRAIN_FRAG_frag_meadowTip(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, fam: f32, r_1: vec2<f32>) -> vec3<f32> {
    var fam_1: f32;
    var r_2: vec2<f32>;
    var lush: vec3<f32> = vec3<f32>(0.07f, 0.19f, 0.028f);
    var olive: vec3<f32> = vec3<f32>(0.15f, 0.2f, 0.045f);
    var gold: vec3<f32> = vec3<f32>(0.3f, 0.26f, 0.075f);
    var c: vec3<f32>;

    fam_1 = fam;
    r_2 = r_1;
    let _e68 = lush;
    let _e69 = olive;
    let _e72 = fam_1;
    let _e73 = r_2;
    c = mix(_e68, _e69, vec3(smoothstep(0.3f, 0.56f, (_e72 + ((_e73.x - 0.5f) * 0.34f)))));
    let _e84 = c;
    let _e85 = gold;
    let _e88 = fam_1;
    let _e89 = r_2;
    return mix(_e84, _e85, vec3((smoothstep(0.6f, 0.86f, (_e88 + ((_e89.y - 0.5f) * 0.4f))) * 0.8f)));
}

fn dr_valeTERRAIN_FRAG_frag_layerAt(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, layer: f32, p_12: vec2<f32>, dpx: vec2<f32>, dpy: vec2<f32>, s_1: f32, A: ptr<function, vec4<f32>>, B: ptr<function, vec4<f32>>) {
    var layer_1: f32;
    var p_13: vec2<f32>;
    var dpx_1: vec2<f32>;
    var dpy_1: vec2<f32>;
    var s_2: f32;

    layer_1 = layer;
    p_13 = p_12;
    dpx_1 = dpx;
    dpy_1 = dpy;
    s_2 = s_1;
    let _e61 = p_13;
    let _e62 = s_2;
    let _e64 = (_e61 / vec2(_e62));
    let _e65 = layer_1;
    let _e68 = vec3<f32>(_e64.x, _e64.y, _e65);
    let _e69 = dpx_1;
    let _e70 = s_2;
    let _e73 = dpy_1;
    let _e74 = s_2;
    let _e80 = textureSampleGrad(drTex9, drSampler9, _e68.xy, i32(_e68.z), (_e69 / vec2(_e70)), (_e73 / vec2(_e74)));
    (*A) = _e80;
    let _e81 = p_13;
    let _e82 = s_2;
    let _e84 = (_e81 / vec2(_e82));
    let _e85 = layer_1;
    let _e88 = vec3<f32>(_e84.x, _e84.y, _e85);
    let _e89 = dpx_1;
    let _e90 = s_2;
    let _e93 = dpy_1;
    let _e94 = s_2;
    let _e100 = textureSampleGrad(drTex10, drSampler10, _e88.xy, i32(_e88.z), (_e89 / vec2(_e90)), (_e93 / vec2(_e94)));
    (*B) = _e100;
    return;
}

fn dr_valeTERRAIN_FRAG_frag_rockSample(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, p_14: vec2<f32>, dist: f32, sunP: vec2<f32>, sunN: f32, A_1: ptr<function, vec4<f32>>, B_1: ptr<function, vec4<f32>>, nrm: ptr<function, vec2<f32>>, shade: ptr<function, f32>) {
    var p_15: vec2<f32>;
    var dist_1: f32;
    var sunP_1: vec2<f32>;
    var sunN_1: f32;
    var dpx_2: vec2<f32>;
    var dpy_2: vec2<f32>;
    var near: f32;
    var far: f32;
    var a_3: vec4<f32>;
    var b_2: vec4<f32>;
    var h0_: f32;
    var lp: f32;
    var dir: vec2<f32>;
    var rise: f32;
    var reach: f32;
    var lod_2: f32;
    var jit: f32;
    var occ: f32 = 0f;
    var i_1: i32 = 0i;
    var s_3: f32;
    var hi: f32;

    p_15 = p_14;
    dist_1 = dist;
    sunP_1 = sunP;
    sunN_1 = sunN;
    let _e63 = p_15;
    let _e64 = dpdx(_e63);
    dpx_2 = _e64;
    let _e66 = p_15;
    let _e67 = dpdy(_e66);
    dpy_2 = _e67;
    let _e72 = dist_1;
    near = (1f - smoothstep(60f, 220f, _e72));
    let _e78 = dist_1;
    far = smoothstep(700f, 1600f, _e78);
    let _e84 = p_15;
    let _e85 = dpx_2;
    let _e86 = dpy_2;
    dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 7f, _e84, _e85, _e86, dr_valeTERRAIN_FRAG_frag_ROCK_TILE, A_1, B_1);
    let _e91 = (*A_1);
    h0_ = _e91.w;
    let _e94 = (*B_1);
    (*nrm) = ((_e94.xy * 2f) - vec2(1f));
    let _e101 = far;
    if (_e101 > 0f) {
        {
            let _e105 = p_15;
            let _e109 = dpx_2;
            let _e110 = dpy_2;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 7f, (_e105 + vec2(211f)), _e109, _e110, 620f, (&a_3), (&b_2));
            let _e116 = (*A_1);
            let _e117 = a_3;
            let _e118 = far;
            (*A_1) = mix(_e116, _e117, vec4(_e118));
            let _e121 = (*B_1);
            let _e123 = (*B_1);
            let _e125 = b_2;
            let _e127 = far;
            let _e129 = mix(_e123.zw, _e125.zw, vec2(_e127));
            (*B_1).z = _e129.x;
            (*B_1).w = _e129.y;
            let _e134 = (*nrm);
            let _e135 = b_2;
            let _e142 = far;
            (*nrm) = mix(_e134, ((_e135.xy * 2f) - vec2(1f)), vec2(_e142));
        }
    }
    let _e145 = near;
    if (_e145 > 0f) {
        {
            let _e149 = p_15;
            let _e150 = dpx_2;
            let _e151 = dpy_2;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 2f, _e149, _e150, _e151, 9f, (&a_3), (&b_2));
            let _e157 = (*A_1);
            let _e159 = (*A_1);
            let _e163 = a_3;
            let _e167 = near;
            let _e170 = (_e159.xyz * mix(vec3(1f), (_e163.xyz * 2f), vec3(_e167)));
            (*A_1).x = _e170.x;
            (*A_1).y = _e170.y;
            (*A_1).z = _e170.z;
            let _e178 = (*A_1);
            let _e180 = (*A_1);
            let _e184 = a_3;
            let _e189 = near;
            (*A_1).w = mix(_e178.w, ((_e180.w * 0.8f) + (_e184.w * 0.2f)), _e189);
            let _e192 = (*B_1);
            let _e194 = b_2;
            let _e196 = near;
            (*B_1).z = mix(_e192.z, _e194.z, (_e196 * 0.5f));
            let _e201 = (*B_1);
            let _e204 = b_2;
            let _e206 = near;
            (*B_1).w = (_e201.w * mix(1f, _e204.w, _e206));
            let _e209 = (*nrm);
            let _e210 = b_2;
            let _e217 = near;
            (*nrm) = (_e209 + ((((_e210.xy * 2f) - vec2(1f)) * _e217) * 0.85f));
        }
    }
    (*shade) = 1f;
    let _e223 = sunN_1;
    let _e226 = far;
    if ((_e223 > 0f) && (_e226 < 1f)) {
        {
            let _e230 = sunP_1;
            lp = max(length(_e230), 0.001f);
            let _e235 = sunP_1;
            let _e236 = lp;
            dir = (_e235 / vec2(_e236));
            let _e240 = sunN_1;
            let _e241 = lp;
            rise = (_e240 / _e241);
            let _e245 = h0_;
            let _e248 = rise;
            reach = min(((dr_valeTERRAIN_FRAG_frag_ROCK_DEPTH * (1.02f - _e245)) / max(_e248, 0.04f)), 22f);
            let _e256 = dpx_2;
            let _e257 = dpx_2;
            let _e259 = dpy_2;
            let _e260 = dpy_2;
            lod_2 = max(((0.5f * log2(max(dot(_e256, _e257), dot(_e259, _e260)))) + 2.9776323f), 0f);
            let _e273 = dr_valeTERRAIN_FRAG_frag_drWindowXY_1;
            let _e274 = dr_valeTERRAIN_FRAG_frag_ign(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e273);
            let _e275 = dr_valeTERRAIN_FRAG_frag_global.uFrame;
            jit = fract((_e274 + (_e275 * 0.618f)));
            loop {
                let _e285 = i_1;
                if !((_e285 < 6i)) {
                    break;
                }
                {
                    let _e292 = reach;
                    let _e293 = i_1;
                    let _e295 = jit;
                    s_3 = ((_e292 * (f32(_e293) + _e295)) / 6f);
                    let _e301 = p_15;
                    let _e302 = dir;
                    let _e303 = s_3;
                    let _e308 = ((_e301 + (_e302 * _e303)) / vec2(130f));
                    let _e312 = vec3<f32>(_e308.x, _e308.y, 7f);
                    let _e313 = lod_2;
                    let _e317 = textureSampleLevel(drTex9, drSampler9, _e312.xy, i32(_e312.z), _e313);
                    hi = _e317.w;
                    let _e320 = occ;
                    let _e321 = hi;
                    let _e322 = h0_;
                    let _e325 = s_3;
                    let _e326 = rise;
                    let _e331 = s_3;
                    occ = max(_e320, ((((_e321 - _e322) * dr_valeTERRAIN_FRAG_frag_ROCK_DEPTH) - (_e325 * _e326)) / (0.2f + (0.1f * _e331))));
                }
                continuing {
                    let _e289 = i_1;
                    i_1 = (_e289 + 1i);
                }
            }
            let _e337 = occ;
            let _e342 = far;
            (*shade) = (1f - (clamp(_e337, 0f, 1f) * (1f - _e342)));
            return;
        }
    } else {
        return;
    }
}

fn dr_valeTERRAIN_FRAG_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler) {
    var xz_2: vec2<f32>;
    var dist_2: f32;
    var V_2: vec3<f32>;
    var cw: f32;
    var nm: vec4<f32>;
    var aoM: f32;
    var nd: vec2<f32>;
    var N_6: vec3<f32>;
    var Ng: vec3<f32>;
    var steeper: f32;
    var curv: f32;
    var h: f32;
    var n1_2: vec4<f32>;
    var n2_2: vec4<f32>;
    var farK: f32;
    var lodF: f32;
    var e_2: f32 = 14f;
    var f0_: f32;
    var fx: f32;
    var fz: f32;
    var fg: vec2<f32>;
    var cliff: f32;
    var shore: f32;
    var snow: f32;
    var ledge: f32;
    var moss: f32;
    var rock: f32;
    var flat: f32;
    var soil: f32;
    var local: f32;
    var path: f32;
    var gravel: f32;
    var grass: f32;
    var lowland: f32;
    var litter: f32;
    var dpx_3: vec2<f32>;
    var dpy_3: vec2<f32>;
    var A_2: vec4<f32> = vec4(0f);
    var B_2: vec4<f32> = vec4(0f);
    var a_4: vec4<f32>;
    var b_3: vec4<f32>;
    var ws: f32 = 0f;
    var w_2: f32;
    var Nd: vec3<f32> = vec3(0f);
    var gFar: f32;
    var t_1: vec2<f32>;
    var t_2: vec2<f32>;
    var t_3: vec2<f32>;
    var t_4: vec2<f32>;
    var t_5: vec2<f32>;
    var t_6: vec2<f32>;
    var t_7: vec2<f32>;
    var relief: f32 = 1f;
    var bw: vec2<f32>;
    var pos: vec3<f32>;
    var t_8: vec2<f32>;
    var sh: f32;
    var rs: f32 = 0f;
    var rw: f32 = 0f;
    var Ns: vec3<f32>;
    var alb: vec3<f32>;
    var pn: vec4<f32>;
    var fam_2: f32;
    var clover: f32;
    var meadow: vec3<f32>;
    var outer: f32;
    var lumA: f32;
    var woods: f32;
    var pc: vec2<f32>;
    var pid: vec2<f32>;
    var pf: vec2<f32>;
    var ph: vec3<f32>;
    var pdrift: f32;
    var pa: f32;
    var pq: vec2<f32>;
    var petal: f32;
    var farMeadow: f32;
    var drift: f32;
    var famF: f32;
    var local_1: vec3<f32>;
    var local_2: vec3<f32>;
    var local_3: vec3<f32>;
    var fcol: vec3<f32>;
    var speck: f32;
    var wet: f32;
    var rough_4: f32;
    var ao_2: f32;
    var texel: f32;
    var out: vec3<f32>;
    var vis: f32;
    var col_1: vec3<f32>;
    var back_1: f32;

    let _e51 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
    xz_2 = _e51.xz;
    let _e54 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
    let _e55 = dr_valeTERRAIN_FRAG_frag_global.cameraPosition;
    dist_2 = distance(_e54, _e55);
    let _e58 = dr_valeTERRAIN_FRAG_frag_global.cameraPosition;
    let _e59 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
    let _e61 = dist_2;
    V_2 = ((_e58 - _e59) / vec3(_e61));
    let _e65 = xz_2;
    let _e66 = dr_valeTERRAIN_FRAG_frag_coreWeight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e65);
    cw = _e66;
    let _e68 = cw;
    let _e71 = xz_2;
    let _e79 = textureSampleLevel(drTex12, drSampler12, ((_e71 / vec2(2048f)) + vec2(0.5f)), 0f);
    if ((_e68 > 0f) && (_e79.y > 0.5f)) {
        discard;
    }
    let _e84 = xz_2;
    let _e91 = textureSample(drTex7, drSampler7, ((_e84 / vec2(16384f)) + vec2(0.5f)));
    nm = _e91;
    let _e93 = xz_2;
    let _e99 = ((_e93 / vec2(16384f)) + vec2(0.5f));
    let _e103 = vec3<f32>(_e99.x, _e99.y, 1f);
    let _e107 = textureSample(drTex8, drSampler8, _e103.xy, i32(_e103.z));
    aoM = _e107.x;
    let _e110 = cw;
    if (_e110 > 0f) {
        {
            let _e113 = nm;
            let _e114 = xz_2;
            let _e121 = textureSample(drTex6, drSampler6, ((_e114 / vec2(2048f)) + vec2(0.5f)));
            let _e122 = cw;
            nm = mix(_e113, _e121, vec4(_e122));
            let _e125 = aoM;
            let _e127 = xz_2;
            let _e133 = ((_e127 / vec2(2048f)) + vec2(0.5f));
            let _e137 = vec3<f32>(_e133.x, _e133.y, 0f);
            let _e141 = textureSample(drTex8, drSampler8, _e137.xy, i32(_e137.z));
            let _e143 = cw;
            aoM = (_e125 * mix(1f, _e141.x, _e143));
        }
    }
    let _e146 = nm;
    nd = ((_e146.xy * 2f) - vec2(1f));
    let _e154 = nd;
    let _e157 = nd;
    let _e158 = nd;
    let _e164 = nd;
    N_6 = normalize(vec3<f32>(_e154.x, sqrt(max((1f - dot(_e157, _e158)), 0f)), _e164.y));
    let _e169 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
    let _e170 = dpdx(_e169);
    let _e171 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
    let _e172 = dpdy(_e171);
    Ng = normalize(cross(_e170, _e172));
    let _e176 = Ng;
    if (_e176.y < 0f) {
        let _e180 = Ng;
        Ng = -(_e180);
    }
    let _e184 = N_6;
    let _e186 = Ng;
    steeper = smoothstep(0.1f, 0.34f, (_e184.y - _e186.y));
    let _e191 = N_6;
    let _e192 = Ng;
    let _e193 = steeper;
    N_6 = normalize(mix(_e191, _e192, vec3(_e193)));
    let _e198 = nm;
    let _e201 = steeper;
    let _e205 = Ng;
    nm.w = mix(_e198.w, 1f, (_e201 * smoothstep(0.26f, 0.5f, (1f - _e205.y))));
    let _e211 = nm;
    curv = ((_e211.z * 2f) - 1f);
    let _e218 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
    h = _e218.y;
    let _e221 = xz_2;
    let _e225 = textureSample(drTex11, drSampler11, (_e221 / vec2(410f)));
    n1_2 = _e225;
    let _e227 = xz_2;
    let _e234 = textureSample(drTex11, drSampler11, ((_e227 / vec2(57f)) + vec2(0.31f)));
    n2_2 = _e234;
    let _e237 = cw;
    let _e241 = dist_2;
    farK = ((1f - _e237) * smoothstep(500f, 1400f, _e241));
    let _e245 = farK;
    if (_e245 > 0f) {
        {
            let _e248 = dist_2;
            lodF = clamp(log2((_e248 / 600f)), 0f, 4f);
            let _e258 = xz_2;
            let _e263 = textureSampleLevel(drTex11, drSampler11, (_e258 / vec2(700f)), 0f);
            let _e266 = xz_2;
            let _e273 = lodF;
            let _e274 = textureSampleLevel(drTex11, drSampler11, ((_e266 / vec2(190f)) + vec2(0.3f)), _e273);
            f0_ = (_e263.x + (0.4f * _e274.y));
            let _e279 = xz_2;
            let _e280 = e_2;
            let _e288 = textureSampleLevel(drTex11, drSampler11, ((_e279 + vec2<f32>(_e280, 0f)) / vec2(700f)), 0f);
            let _e291 = xz_2;
            let _e292 = e_2;
            let _e302 = lodF;
            let _e303 = textureSampleLevel(drTex11, drSampler11, (((_e291 + vec2<f32>(_e292, 0f)) / vec2(190f)) + vec2(0.3f)), _e302);
            fx = (_e288.x + (0.4f * _e303.y));
            let _e308 = xz_2;
            let _e310 = e_2;
            let _e317 = textureSampleLevel(drTex11, drSampler11, ((_e308 + vec2<f32>(0f, _e310)) / vec2(700f)), 0f);
            let _e320 = xz_2;
            let _e322 = e_2;
            let _e331 = lodF;
            let _e332 = textureSampleLevel(drTex11, drSampler11, (((_e320 + vec2<f32>(0f, _e322)) / vec2(190f)) + vec2(0.3f)), _e331);
            fz = (_e317.x + (0.4f * _e332.y));
            let _e337 = fx;
            let _e338 = f0_;
            let _e340 = fz;
            let _e341 = f0_;
            let _e345 = e_2;
            fg = (vec2<f32>((_e337 - _e338), (_e340 - _e341)) * (150f / _e345));
            let _e349 = N_6;
            let _e350 = fg;
            let _e354 = fg;
            let _e358 = farK;
            let _e365 = N_6;
            N_6 = normalize((_e349 + ((vec3<f32>(-(_e350.x), 0f, -(_e354.y)) * _e358) * (0.35f + (0.65f * smoothstep(0.02f, 0.3f, (1f - _e365.y)))))));
        }
    }
    let _e376 = nm;
    let _e378 = n2_2;
    cliff = smoothstep(0.3f, 0.7f, (_e376.w + ((_e378.x - 0.5f) * 0.35f)));
    let _e390 = h;
    let _e391 = n2_2;
    let _e399 = cliff;
    shore = ((1f - smoothstep(0.5f, 2.6f, (_e390 + (_e391.y * 1.6f)))) * (1f - _e399));
    let _e405 = h;
    let _e406 = n1_2;
    let _e414 = cliff;
    snow = (smoothstep(1000f, 1450f, (_e405 + (_e406.x * 520f))) * (1f - (0.75f * _e414)));
    let _e421 = N_6;
    let _e423 = n2_2;
    ledge = smoothstep(0.5f, 0.85f, (_e421.y + ((_e423.z - 0.5f) * 0.3f)));
    let _e432 = cliff;
    let _e433 = ledge;
    let _e437 = n1_2;
    let _e439 = n2_2;
    moss = ((_e432 * _e433) * smoothstep(0.35f, 0.6f, (_e437.y + (_e439.w * 0.3f))));
    let _e447 = cliff;
    let _e449 = moss;
    rock = (_e447 * (1f - _e449));
    let _e454 = cliff;
    let _e457 = shore;
    flat = ((1f - _e454) * (1f - _e457));
    let _e461 = flat;
    let _e465 = N_6;
    let _e471 = curv;
    let _e478 = n2_2;
    soil = (_e461 * clamp(((smoothstep(0.1f, 0.26f, (1f - _e465.y)) + (smoothstep(0.25f, 0.7f, _e471) * 0.7f)) + (smoothstep(0.66f, 0.8f, _e478.x) * 0.5f)), 0f, 1f));
    let _e489 = cw;
    if (_e489 > 0f) {
        let _e492 = xz_2;
        let _e499 = textureSample(drTex12, drSampler12, ((_e492 / vec2(2048f)) + vec2(0.5f)));
        let _e501 = cw;
        let _e504 = cliff;
        local = ((_e499.x * _e501) * (1f - _e504));
    } else {
        local = 0f;
    }
    let _e509 = local;
    path = _e509;
    let _e511 = soil;
    let _e512 = path;
    let _e513 = flat;
    soil = max(_e511, ((_e512 * _e513) * 0.75f));
    let _e518 = path;
    let _e519 = flat;
    let _e525 = n2_2;
    gravel = (((_e518 * _e519) * 0.6f) * smoothstep(0.35f, 0.7f, _e525.y));
    let _e530 = soil;
    let _e531 = soil;
    let _e532 = gravel;
    soil = (_e530 - min(_e531, _e532));
    let _e535 = flat;
    let _e536 = soil;
    let _e538 = gravel;
    grass = ((_e535 - _e536) - _e538);
    let _e544 = h;
    lowland = (1f - smoothstep(26f, 60f, _e544));
    let _e548 = grass;
    let _e551 = n1_2;
    let _e555 = lowland;
    litter = (((_e548 * smoothstep(0.5f, 0.7f, _e551.z)) * _e555) * 0.8f);
    let _e560 = grass;
    let _e561 = litter;
    grass = (_e560 - _e561);
    let _e563 = xz_2;
    let _e564 = dpdx(_e563);
    dpx_3 = _e564;
    let _e566 = xz_2;
    let _e567 = dpdy(_e566);
    dpy_3 = _e567;
    let _e585 = dist_2;
    gFar = smoothstep(18f, 70f, _e585);
    let _e588 = grass;
    let _e590 = gFar;
    if ((_e588 * (1f - _e590)) > 0.004f) {
        {
            let _e596 = xz_2;
            let _e597 = dpx_3;
            let _e598 = dpy_3;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 0f, _e596, _e597, _e598, 2.6f, (&a_4), (&b_3));
            let _e604 = grass;
            let _e606 = gFar;
            let _e610 = a_4;
            w_2 = ((_e604 * (1f - _e606)) * (0.3f + _e610.w));
            let _e614 = A_2;
            let _e615 = a_4;
            let _e616 = w_2;
            A_2 = (_e614 + (_e615 * _e616));
            let _e619 = B_2;
            let _e620 = b_3;
            let _e621 = w_2;
            B_2 = (_e619 + (_e620 * _e621));
            let _e624 = ws;
            let _e625 = w_2;
            ws = (_e624 + _e625);
            let _e627 = b_3;
            t_1 = ((_e627.xy * 2f) - vec2(1f));
            let _e635 = Nd;
            let _e636 = w_2;
            let _e637 = t_1;
            let _e640 = t_1;
            Nd = (_e635 + (_e636 * vec3<f32>(_e637.x, 0f, _e640.y)));
        }
    }
    let _e645 = grass;
    let _e646 = gFar;
    if ((_e645 * _e646) > 0.004f) {
        {
            let _e651 = xz_2;
            let _e652 = dpx_3;
            let _e653 = dpy_3;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 8f, _e651, _e652, _e653, 46f, (&a_4), (&b_3));
            let _e659 = grass;
            let _e660 = gFar;
            let _e663 = a_4;
            w_2 = ((_e659 * _e660) * (0.3f + _e663.w));
            let _e667 = A_2;
            let _e668 = a_4;
            let _e669 = w_2;
            A_2 = (_e667 + (_e668 * _e669));
            let _e672 = B_2;
            let _e673 = b_3;
            let _e674 = w_2;
            B_2 = (_e672 + (_e673 * _e674));
            let _e677 = ws;
            let _e678 = w_2;
            ws = (_e677 + _e678);
            let _e680 = b_3;
            t_2 = ((_e680.xy * 2f) - vec2(1f));
            let _e688 = Nd;
            let _e689 = w_2;
            let _e690 = t_2;
            let _e693 = t_2;
            Nd = (_e688 + (_e689 * vec3<f32>(_e690.x, 0f, _e693.y)));
        }
    }
    let _e698 = soil;
    if (_e698 > 0.004f) {
        {
            let _e702 = xz_2;
            let _e703 = dpx_3;
            let _e704 = dpy_3;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 1f, _e702, _e703, _e704, 3.2f, (&a_4), (&b_3));
            let _e710 = soil;
            let _e712 = a_4;
            w_2 = (_e710 * (0.3f + _e712.w));
            let _e716 = A_2;
            let _e717 = a_4;
            let _e718 = w_2;
            A_2 = (_e716 + (_e717 * _e718));
            let _e721 = B_2;
            let _e722 = b_3;
            let _e723 = w_2;
            B_2 = (_e721 + (_e722 * _e723));
            let _e726 = ws;
            let _e727 = w_2;
            ws = (_e726 + _e727);
            let _e729 = b_3;
            t_3 = ((_e729.xy * 2f) - vec2(1f));
            let _e737 = Nd;
            let _e738 = w_2;
            let _e739 = t_3;
            let _e742 = t_3;
            Nd = (_e737 + (_e738 * vec3<f32>(_e739.x, 0f, _e742.y)));
        }
    }
    let _e747 = shore;
    let _e748 = gravel;
    if ((_e747 + _e748) > 0.004f) {
        {
            let _e753 = xz_2;
            let _e754 = dpx_3;
            let _e755 = dpy_3;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 4f, _e753, _e754, _e755, 2.2f, (&a_4), (&b_3));
            let _e761 = shore;
            let _e762 = gravel;
            let _e764 = a_4;
            w_2 = (_e761 + (_e762 * (0.3f + _e764.w)));
            let _e769 = A_2;
            let _e770 = a_4;
            let _e771 = w_2;
            A_2 = (_e769 + (_e770 * _e771));
            let _e774 = B_2;
            let _e775 = b_3;
            let _e776 = w_2;
            B_2 = (_e774 + (_e775 * _e776));
            let _e779 = ws;
            let _e780 = w_2;
            ws = (_e779 + _e780);
            let _e782 = b_3;
            t_4 = ((_e782.xy * 2f) - vec2(1f));
            let _e790 = Nd;
            let _e791 = w_2;
            let _e792 = t_4;
            let _e795 = t_4;
            Nd = (_e790 + (_e791 * vec3<f32>(_e792.x, 0f, _e795.y)));
        }
    }
    let _e800 = moss;
    if (_e800 > 0.004f) {
        {
            let _e804 = xz_2;
            let _e805 = dpx_3;
            let _e806 = dpy_3;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 3f, _e804, _e805, _e806, 3.4f, (&a_4), (&b_3));
            let _e812 = moss;
            let _e814 = a_4;
            w_2 = (_e812 * (0.3f + _e814.w));
            let _e818 = A_2;
            let _e819 = a_4;
            let _e820 = w_2;
            A_2 = (_e818 + (_e819 * _e820));
            let _e823 = B_2;
            let _e824 = b_3;
            let _e825 = w_2;
            B_2 = (_e823 + (_e824 * _e825));
            let _e828 = ws;
            let _e829 = w_2;
            ws = (_e828 + _e829);
            let _e831 = b_3;
            t_5 = ((_e831.xy * 2f) - vec2(1f));
            let _e839 = Nd;
            let _e840 = w_2;
            let _e841 = t_5;
            let _e844 = t_5;
            Nd = (_e839 + (_e840 * vec3<f32>(_e841.x, 0f, _e844.y)));
        }
    }
    let _e849 = litter;
    if (_e849 > 0.004f) {
        {
            let _e853 = xz_2;
            let _e854 = dpx_3;
            let _e855 = dpy_3;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 5f, _e853, _e854, _e855, 2.8f, (&a_4), (&b_3));
            let _e861 = litter;
            let _e863 = a_4;
            w_2 = (_e861 * (0.3f + _e863.w));
            let _e867 = A_2;
            let _e868 = a_4;
            let _e869 = w_2;
            A_2 = (_e867 + (_e868 * _e869));
            let _e872 = B_2;
            let _e873 = b_3;
            let _e874 = w_2;
            B_2 = (_e872 + (_e873 * _e874));
            let _e877 = ws;
            let _e878 = w_2;
            ws = (_e877 + _e878);
            let _e880 = b_3;
            t_6 = ((_e880.xy * 2f) - vec2(1f));
            let _e888 = Nd;
            let _e889 = w_2;
            let _e890 = t_6;
            let _e893 = t_6;
            Nd = (_e888 + (_e889 * vec3<f32>(_e890.x, 0f, _e893.y)));
        }
    }
    let _e898 = snow;
    let _e900 = cliff;
    if ((_e898 * (1f - _e900)) > 0.004f) {
        {
            let _e906 = xz_2;
            let _e907 = dpx_3;
            let _e908 = dpy_3;
            dr_valeTERRAIN_FRAG_frag_layerAt(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, 6f, _e906, _e907, _e908, 6f, (&a_4), (&b_3));
            let _e914 = snow;
            let _e916 = cliff;
            let _e920 = a_4;
            w_2 = ((_e914 * (1f - _e916)) * (0.3f + _e920.w));
            let _e924 = A_2;
            let _e925 = a_4;
            let _e926 = w_2;
            A_2 = (_e924 + (_e925 * _e926));
            let _e929 = B_2;
            let _e930 = b_3;
            let _e931 = w_2;
            B_2 = (_e929 + (_e930 * _e931));
            let _e934 = ws;
            let _e935 = w_2;
            ws = (_e934 + _e935);
            let _e937 = b_3;
            t_7 = ((_e937.xy * 2f) - vec2(1f));
            let _e945 = Nd;
            let _e946 = w_2;
            let _e947 = t_7;
            let _e950 = t_7;
            Nd = (_e945 + (_e946 * vec3<f32>(_e947.x, 0f, _e950.y)));
        }
    }
    let _e957 = rock;
    if (_e957 > 0.004f) {
        {
            let _e960 = N_6;
            bw = pow((abs(_e960.xz) + vec2(0.0001f)), vec2(6f));
            let _e970 = bw;
            let _e971 = bw;
            let _e973 = bw;
            bw = (_e970 / vec2((_e971.x + _e973.y)));
            let _e978 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
            let _e979 = n1_2;
            let _e984 = n1_2;
            pos = (_e978 + vec3<f32>((_e979.w * 9f), 0f, (_e984.x * 9f)));
            let _e997 = bw;
            if (_e997.x > 0.03f) {
                {
                    let _e1001 = pos;
                    let _e1003 = dist_2;
                    let _e1004 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
                    let _e1006 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
                    let _e1008 = N_6;
                    dr_valeTERRAIN_FRAG_frag_rockSample(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1001.zy, _e1003, _e1004.zy, (_e1006.x * sign(_e1008.x)), (&a_4), (&b_3), (&t_8), (&sh));
                    let _e1020 = rock;
                    let _e1021 = bw;
                    let _e1025 = a_4;
                    w_2 = ((_e1020 * _e1021.x) * (0.3f + _e1025.w));
                    let _e1029 = A_2;
                    let _e1030 = a_4;
                    let _e1031 = w_2;
                    A_2 = (_e1029 + (_e1030 * _e1031));
                    let _e1034 = B_2;
                    let _e1035 = b_3;
                    let _e1036 = w_2;
                    B_2 = (_e1034 + (_e1035 * _e1036));
                    let _e1039 = ws;
                    let _e1040 = w_2;
                    ws = (_e1039 + _e1040);
                    let _e1042 = Nd;
                    let _e1043 = w_2;
                    let _e1047 = t_8;
                    let _e1049 = t_8;
                    Nd = (_e1042 + ((_e1043 * 1.5f) * vec3<f32>(0f, _e1047.y, _e1049.x)));
                    let _e1054 = rs;
                    let _e1055 = sh;
                    let _e1056 = w_2;
                    rs = (_e1054 + (_e1055 * _e1056));
                    let _e1059 = rw;
                    let _e1060 = w_2;
                    rw = (_e1059 + _e1060);
                }
            }
            let _e1062 = bw;
            if (_e1062.y > 0.03f) {
                {
                    let _e1066 = pos;
                    let _e1068 = dist_2;
                    let _e1069 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
                    let _e1071 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
                    let _e1073 = N_6;
                    dr_valeTERRAIN_FRAG_frag_rockSample(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1066.xy, _e1068, _e1069.xy, (_e1071.z * sign(_e1073.z)), (&a_4), (&b_3), (&t_8), (&sh));
                    let _e1085 = rock;
                    let _e1086 = bw;
                    let _e1090 = a_4;
                    w_2 = ((_e1085 * _e1086.y) * (0.3f + _e1090.w));
                    let _e1094 = A_2;
                    let _e1095 = a_4;
                    let _e1096 = w_2;
                    A_2 = (_e1094 + (_e1095 * _e1096));
                    let _e1099 = B_2;
                    let _e1100 = b_3;
                    let _e1101 = w_2;
                    B_2 = (_e1099 + (_e1100 * _e1101));
                    let _e1104 = ws;
                    let _e1105 = w_2;
                    ws = (_e1104 + _e1105);
                    let _e1107 = Nd;
                    let _e1108 = w_2;
                    let _e1111 = t_8;
                    let _e1113 = t_8;
                    Nd = (_e1107 + ((_e1108 * 1.5f) * vec3<f32>(_e1111.x, _e1113.y, 0f)));
                    let _e1119 = rs;
                    let _e1120 = sh;
                    let _e1121 = w_2;
                    rs = (_e1119 + (_e1120 * _e1121));
                    let _e1124 = rw;
                    let _e1125 = w_2;
                    rw = (_e1124 + _e1125);
                }
            }
            let _e1128 = rs;
            let _e1129 = rw;
            let _e1133 = rw;
            let _e1134 = ws;
            relief = mix(1f, (_e1128 / max(_e1129, 0.0001f)), clamp((_e1133 / max(_e1134, 0.0001f)), 0f, 1f));
        }
    }
    let _e1142 = A_2;
    let _e1143 = ws;
    A_2 = (_e1142 / vec4(max(_e1143, 0.0001f)));
    let _e1148 = B_2;
    let _e1149 = ws;
    B_2 = (_e1148 / vec4(max(_e1149, 0.0001f)));
    let _e1154 = Nd;
    let _e1155 = ws;
    Nd = (_e1154 / vec3(max(_e1155, 0.0001f)));
    let _e1160 = N_6;
    let _e1161 = Nd;
    Ns = normalize((_e1160 + (_e1161 * 0.9f)));
    let _e1167 = A_2;
    alb = _e1167.xyz;
    let _e1170 = alb;
    let _e1179 = n1_2;
    let _e1185 = n2_2;
    alb = (_e1170 * (mix(vec3<f32>(0.82f, 0.9f, 0.8f), vec3<f32>(1.16f, 1.08f, 0.94f), vec3(_e1179.x)) * (0.86f + (0.28f * _e1185.w))));
    let _e1191 = xz_2;
    let _e1198 = textureSample(drTex11, drSampler11, ((_e1191 / vec2(13f)) + vec2(0.7f)));
    pn = _e1198;
    let _e1200 = n1_2;
    let _e1201 = n2_2;
    let _e1202 = pn;
    let _e1204 = dr_valeTERRAIN_FRAG_frag_meadowFamily(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1200, _e1201, _e1202.x);
    fam_2 = _e1204;
    let _e1206 = pn;
    let _e1208 = dr_valeTERRAIN_FRAG_frag_meadowClover(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1206.y);
    clover = _e1208;
    let _e1210 = fam_2;
    let _e1213 = dr_valeTERRAIN_FRAG_frag_meadowTip(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1210, vec2(0.5f));
    let _e1222 = n1_2;
    meadow = (_e1213 * mix(vec3<f32>(0.82f, 0.9f, 0.8f), vec3<f32>(1.16f, 1.08f, 0.94f), vec3(_e1222.x)));
    let _e1228 = meadow;
    let _e1229 = meadow;
    let _e1235 = clover;
    let _e1238 = pn;
    let _e1240 = n2_2;
    let _e1242 = dr_valeTERRAIN_FRAG_frag_meadowShade(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1238.z, _e1240.y);
    meadow = (mix(_e1228, (_e1229 * vec3<f32>(0.62f, 0.92f, 0.78f)), vec3(_e1235)) * _e1242);
    let _e1244 = alb;
    let _e1245 = meadow;
    let _e1248 = A_2;
    let _e1258 = grass;
    alb = mix(_e1244, (_e1245 * (0.34f + (3.4f * dot(_e1248.xyz, vec3<f32>(0.3f, 0.6f, 0.1f))))), vec3((_e1258 * 0.9f)));
    let _e1264 = cw;
    outer = (1f - _e1264);
    let _e1267 = A_2;
    lumA = dot(_e1267.xyz, vec3<f32>(0.3f, 0.6f, 0.1f));
    let _e1275 = alb;
    let _e1282 = lumA;
    let _e1286 = outer;
    let _e1289 = h;
    let _e1292 = grass;
    alb = mix(_e1275, (vec3<f32>(0.2f, 0.18f, 0.095f) * (0.6f + (2f * _e1282))), vec3((((_e1286 * smoothstep(250f, 900f, _e1289)) * _e1292) * 0.6f)));
    let _e1298 = outer;
    let _e1299 = grass;
    let _e1303 = n2_2;
    let _e1305 = n1_2;
    let _e1316 = h;
    let _e1322 = h;
    woods = ((((_e1298 * _e1299) * smoothstep(0.5f, 0.62f, (_e1303.z + ((_e1305.y - 0.5f) * 0.4f)))) * smoothstep(60f, 250f, _e1316)) * (1f - smoothstep(800f, 1200f, _e1322)));
    let _e1327 = alb;
    let _e1334 = lumA;
    let _e1338 = woods;
    alb = mix(_e1327, (vec3<f32>(0.028f, 0.05f, 0.024f) * (0.7f + (1.5f * _e1334))), vec3((_e1338 * 0.8f)));
    let _e1343 = alb;
    let _e1350 = A_2;
    let _e1360 = path;
    let _e1361 = flat;
    alb = mix(_e1343, (vec3<f32>(0.44f, 0.34f, 0.215f) * (0.55f + (1.9f * dot(_e1350.xyz, vec3<f32>(0.3f, 0.6f, 0.1f))))), vec3(((_e1360 * _e1361) * 0.62f)));
    let _e1367 = dist_2;
    let _e1370 = path;
    if ((_e1367 < 30f) && (_e1370 > 0.05f)) {
        {
            let _e1374 = xz_2;
            pc = (_e1374 * 5.5f);
            let _e1378 = pc;
            pid = floor(_e1378);
            let _e1381 = pc;
            pf = (fract(_e1381) - vec2(0.5f));
            let _e1387 = pid;
            let _e1388 = dr_valeTERRAIN_FRAG_frag_hash32_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1387);
            ph = _e1388;
            let _e1392 = xz_2;
            let _e1397 = textureSampleLevel(drTex11, drSampler11, (_e1392 / vec2(37f)), 0f);
            pdrift = ((smoothstep(0.5f, 0.72f, _e1397.z) * 0.6f) + 0.04f);
            let _e1405 = ph;
            pa = (_e1405.z * 6.2832f);
            let _e1410 = pa;
            let _e1412 = pa;
            let _e1415 = pa;
            let _e1417 = pa;
            let _e1422 = pf;
            let _e1423 = ph;
            pq = (mat2x2<f32>(vec2<f32>(cos(_e1410), -(sin(_e1412))), vec2<f32>(sin(_e1415), cos(_e1417))) * (_e1422 - ((_e1423.xy - vec2(0.5f)) * 0.6f)));
            let _e1434 = pq;
            pq.x = (_e1434.x * 1.75f);
            let _e1441 = pq;
            let _e1445 = pid;
            let _e1449 = dr_valeTERRAIN_FRAG_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, (_e1445 + vec2(7.3f)));
            let _e1450 = pdrift;
            let _e1456 = dist_2;
            let _e1460 = path;
            petal = ((((1f - smoothstep(0.1f, 0.13f, length(_e1441))) * step(_e1449, _e1450)) * (1f - smoothstep(20f, 30f, _e1456))) * _e1460);
            let _e1463 = alb;
            let _e1472 = ph;
            let _e1476 = petal;
            alb = mix(_e1463, mix(vec3<f32>(0.86f, 0.5f, 0.58f), vec3<f32>(0.93f, 0.8f, 0.82f), vec3(_e1472.x)), vec3((_e1476 * 0.9f)));
        }
    }
    let _e1481 = grass;
    let _e1482 = gFar;
    farMeadow = (_e1481 * _e1482);
    let _e1487 = xz_2;
    let _e1494 = textureSample(drTex11, drSampler11, ((_e1487 / vec2(73f)) + vec2(0.6f)));
    drift = smoothstep(0.5f, 0.68f, _e1494.z);
    let _e1498 = xz_2;
    let _e1505 = textureSample(drTex11, drSampler11, ((_e1498 / vec2(131f)) + vec2(0.2f)));
    famF = fract((_e1505.y * 3.7f));
    let _e1511 = famF;
    if (_e1511 < 0.34f) {
        local_3 = vec3<f32>(0.4f, 0.29f, 0.72f);
    } else {
        let _e1518 = famF;
        if (_e1518 < 0.6f) {
            local_2 = vec3<f32>(0.78f, 0.2f, 0.2f);
        } else {
            let _e1525 = famF;
            if (_e1525 < 0.82f) {
                local_1 = vec3<f32>(0.86f, 0.86f, 0.8f);
            } else {
                local_1 = vec3<f32>(0.92f, 0.68f, 0.14f);
            }
            let _e1537 = local_1;
            local_2 = _e1537;
        }
        let _e1539 = local_2;
        local_3 = _e1539;
    }
    let _e1541 = local_3;
    fcol = _e1541;
    let _e1545 = xz_2;
    let _e1552 = textureSample(drTex11, drSampler11, ((_e1545 / vec2(5.3f)) + vec2(0.13f)));
    speck = smoothstep(0.42f, 0.7f, _e1552.x);
    let _e1556 = alb;
    let _e1557 = fcol;
    let _e1560 = drift;
    let _e1561 = speck;
    let _e1565 = farMeadow;
    alb = mix(_e1556, (_e1557 * 0.55f), vec3((((_e1560 * _e1561) * 0.34f) * _e1565)));
    let _e1569 = alb;
    let _e1571 = rock;
    let _e1576 = xz_2;
    let _e1581 = h;
    let _e1585 = textureSample(drTex11, drSampler11, vec2<f32>(dot(_e1576, vec2<f32>(0.021f, 0.017f)), (_e1581 * 0.0016f)));
    alb = (_e1569 * (1f - ((_e1571 * 0.3f) * smoothstep(0.5f, 0.75f, _e1585.y))));
    let _e1595 = h;
    wet = (1f - smoothstep(-0.1f, 0.9f, _e1595));
    let _e1599 = alb;
    let _e1602 = wet;
    alb = (_e1599 * mix(1f, 0.55f, _e1602));
    let _e1605 = B_2;
    let _e1608 = wet;
    rough_4 = mix(_e1605.z, 0.28f, _e1608);
    let _e1611 = alb;
    let _e1616 = snow;
    let _e1617 = cliff;
    alb = mix(_e1611, vec3<f32>(0.9f, 0.93f, 0.98f), vec3(((_e1616 * _e1617) * 0.5f)));
    let _e1623 = B_2;
    let _e1627 = aoM;
    let _e1633 = curv;
    ao_2 = ((_e1623.w * (0.25f + (0.75f * _e1627))) * (1f - (0.3f * clamp((_e1633 * 1.5f), 0f, 1f))));
    let _e1649 = cw;
    texel = mix(8f, 1f, _e1649);
    let _e1652 = N_6;
    let _e1655 = N_6;
    let _e1659 = texel;
    let _e1664 = N_6;
    let _e1669 = N_6;
    out = (vec3<f32>(_e1652.x, 0f, _e1655.z) * (((1.5f * _e1659) * smoothstep(0.3f, 0.7f, (1f - _e1664.y))) / max(length(_e1669.xz), 0.001f)));
    let _e1677 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
    let _e1678 = N_6;
    let _e1682 = out;
    let _e1684 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
    let _e1688 = dr_valeTERRAIN_FRAG_frag_sunVisibility(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, (((_e1677 + (_e1678 * 0.35f)) + _e1682) + (_e1684 * 0.25f)));
    let _e1689 = relief;
    vis = (_e1688 * _e1689);
    let _e1692 = alb;
    let _e1693 = rough_4;
    let _e1695 = Ns;
    let _e1696 = V_2;
    let _e1697 = vis;
    let _e1698 = ao_2;
    let _e1700 = dr_valeTERRAIN_FRAG_frag_shadeSurface(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1692, _e1693, 0f, _e1695, _e1696, _e1697, _e1698, 0f);
    col_1 = _e1700;
    let _e1702 = farMeadow;
    if (_e1702 > 0f) {
        {
            let _e1705 = V_2;
            let _e1707 = dr_valeTERRAIN_FRAG_frag_global.uSunDir;
            back_1 = pow(clamp(dot(-(_e1705), _e1707), 0f, 1f), 2f);
            let _e1715 = col_1;
            let _e1716 = alb;
            let _e1717 = dr_valeTERRAIN_FRAG_frag_global.uSunColor;
            let _e1720 = vis;
            let _e1724 = back_1;
            let _e1728 = farMeadow;
            let _e1730 = ao_2;
            col_1 = (_e1715 + ((_e1716 * _e1717) * ((((0.3183f * _e1720) * (0.16f + (0.6f * _e1724))) * _e1728) * _e1730)));
        }
    }
    let _e1734 = cw;
    if (_e1734 > 0f) {
        let _e1737 = col_1;
        let _e1738 = alb;
        let _e1739 = dr_valeTERRAIN_FRAG_frag_vWorld_1;
        let _e1740 = Ns;
        let _e1741 = dr_valeTERRAIN_FRAG_frag_lampLight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12, _e1739, _e1740);
        let _e1743 = ao_2;
        col_1 = (_e1737 + ((_e1738 * _e1741) * _e1743));
    }
    let _e1746 = col_1;
    dr_valeTERRAIN_FRAG_frag_drColor = vec4<f32>(_e1746.x, _e1746.y, _e1746.z, 1f);
    return;
}

fn dr_valeTERRAIN_FRAG_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d_array<f32>, drSampler8: sampler, drTex9: texture_2d_array<f32>, drSampler9: sampler, drTex10: texture_2d_array<f32>, drSampler10: sampler, drTex11: texture_2d<f32>, drSampler11: sampler, drTex12: texture_2d<f32>, drSampler12: sampler, drWindowXY: vec2<f32>, vWorld: vec3<f32>) -> dr_valeTERRAIN_FRAG_frag_FragmentOutput {
    dr_valeTERRAIN_FRAG_frag_drWindowXY_1 = drWindowXY;
    dr_valeTERRAIN_FRAG_frag_vWorld_1 = vWorld;
    dr_valeTERRAIN_FRAG_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drSampler9, drTex10, drSampler10, drTex11, drSampler11, drTex12, drSampler12);
    let _e91 = dr_valeTERRAIN_FRAG_frag_drColor;
    return dr_valeTERRAIN_FRAG_frag_FragmentOutput(_e91);
}
`},TERRAIN_VERT:{uniforms:[{name:"uLodCam",type:"vec3"},{name:"uLodBase",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[{name:"uHCore",type:"sampler2D"},{name:"uHRegion",type:"sampler2D"}],inputs:[{name:"iNode",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vWorld",type:"vec3",read:"dr_valeTERRAIN_VERT_vertResult.dr_valeTERRAIN_VERT_vert_vWorld"}],wgsl:`fn dr_valeTERRAIN_VERT_vert(arg_uLodCam: vec3f, arg_uLodBase: f32, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, in_iNode: vec4f, in_position: vec3f) -> vec4f {
dr_valeTERRAIN_VERT_vert_global = dr_valeTERRAIN_VERT_vert_DrInputs(arg_uLodCam, arg_uLodBase, arg_viewMatrix, arg_projectionMatrix);
dr_valeTERRAIN_VERT_vertResult = dr_valeTERRAIN_VERT_vert_main(drTex0, drSampler0, drTex1, drSampler1, in_iNode, in_position);
return dr_valeTERRAIN_VERT_vertResult.dr_valeTERRAIN_VERT_vert_gl_Position;
}
var<private> dr_valeTERRAIN_VERT_vertResult: dr_valeTERRAIN_VERT_vert_VertexOutput;
struct dr_valeTERRAIN_VERT_vert_DrInputs {
    uLodCam: vec3<f32>,
    uLodBase: f32,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_valeTERRAIN_VERT_vert_VertexOutput {
    dr_valeTERRAIN_VERT_vert_vWorld: vec3<f32>,
    dr_valeTERRAIN_VERT_vert_gl_Position: vec4<f32>,
}

const dr_valeTERRAIN_VERT_vert_CORE_SIZE: f32 = 2048f;
const dr_valeTERRAIN_VERT_vert_REGION_SIZE: f32 = 16384f;

var<private> dr_valeTERRAIN_VERT_vert_iNode_1: vec4<f32>;
var<private> dr_valeTERRAIN_VERT_vert_position_1: vec3<f32>;
var<private> dr_valeTERRAIN_VERT_vert_vWorld: vec3<f32>;
var<private> dr_valeTERRAIN_VERT_vert_global: dr_valeTERRAIN_VERT_vert_DrInputs;




var<private> dr_valeTERRAIN_VERT_vert_gl_Position: vec4<f32>;

fn dr_valeTERRAIN_VERT_vert_coreWeight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var e: vec2<f32>;

    xz_1 = xz;
    let _e19 = xz_1;
    e = (abs(_e19) / vec2(1024f));
    let _e30 = e;
    let _e32 = e;
    return (1f - smoothstep(0.9f, 0.985f, max(_e30.x, _e32.y)));
}

fn dr_valeTERRAIN_VERT_vert_terrainHeight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, xz_2: vec2<f32>) -> f32 {
    var xz_3: vec2<f32>;
    var h: f32;
    var w: f32;

    xz_3 = xz_2;
    let _e19 = xz_3;
    let _e27 = textureSampleLevel(drTex1, drSampler1, ((_e19 / vec2(16384f)) + vec2(0.5f)), 0f);
    h = _e27.x;
    let _e30 = xz_3;
    let _e31 = dr_valeTERRAIN_VERT_vert_coreWeight(drTex0, drSampler0, drTex1, drSampler1, _e30);
    w = _e31;
    let _e33 = w;
    if (_e33 > 0f) {
        let _e36 = h;
        let _e37 = xz_3;
        let _e45 = textureSampleLevel(drTex0, drSampler0, ((_e37 / vec2(2048f)) + vec2(0.5f)), 0f);
        let _e47 = w;
        h = mix(_e36, _e45.x, _e47);
    }
    let _e49 = h;
    return _e49;
}

fn dr_valeTERRAIN_VERT_vert_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler) {
    var cell: f32;
    var g: vec2<f32>;
    var xz_4: vec2<f32>;
    var h_1: f32;
    var rEnd: f32;
    var k: f32;

    let _e17 = dr_valeTERRAIN_VERT_vert_iNode_1;
    cell = (_e17.z / 8f);
    let _e22 = dr_valeTERRAIN_VERT_vert_position_1;
    g = _e22.xy;
    let _e25 = dr_valeTERRAIN_VERT_vert_iNode_1;
    let _e27 = g;
    let _e28 = cell;
    xz_4 = (_e25.xy + (_e27 * _e28));
    let _e32 = xz_4;
    let _e33 = dr_valeTERRAIN_VERT_vert_terrainHeight(drTex0, drSampler0, drTex1, drSampler1, _e32);
    h_1 = _e33;
    let _e35 = dr_valeTERRAIN_VERT_vert_global.uLodBase;
    let _e36 = dr_valeTERRAIN_VERT_vert_iNode_1;
    rEnd = (_e35 * exp2(_e36.w));
    let _e41 = xz_4;
    let _e43 = h_1;
    let _e44 = xz_4;
    let _e47 = dr_valeTERRAIN_VERT_vert_global.uLodCam;
    let _e49 = rEnd;
    let _e53 = rEnd;
    k = clamp(((distance(vec3<f32>(_e41.x, _e43, _e44.y), _e47) - (_e49 * 0.82f)) / (_e53 * 0.16f)), 0f, 1f);
    let _e61 = xz_4;
    let _e62 = g;
    let _e68 = cell;
    let _e70 = k;
    xz_4 = (_e61 - (((fract((_e62 * 0.5f)) * 2f) * _e68) * _e70));
    let _e73 = xz_4;
    let _e74 = dr_valeTERRAIN_VERT_vert_terrainHeight(drTex0, drSampler0, drTex1, drSampler1, _e73);
    h_1 = _e74;
    let _e75 = xz_4;
    let _e77 = h_1;
    let _e78 = xz_4;
    dr_valeTERRAIN_VERT_vert_vWorld = vec3<f32>(_e75.x, _e77, _e78.y);
    let _e82 = dr_valeTERRAIN_VERT_vert_global.projectionMatrix;
    let _e83 = dr_valeTERRAIN_VERT_vert_global.viewMatrix;
    let _e85 = dr_valeTERRAIN_VERT_vert_vWorld;
    dr_valeTERRAIN_VERT_vert_gl_Position = ((_e82 * _e83) * vec4<f32>(_e85.x, _e85.y, _e85.z, 1f));
    return;
}

fn dr_valeTERRAIN_VERT_vert_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, iNode: vec4<f32>, position: vec3<f32>) -> dr_valeTERRAIN_VERT_vert_VertexOutput {
    dr_valeTERRAIN_VERT_vert_iNode_1 = iNode;
    dr_valeTERRAIN_VERT_vert_position_1 = position;
    dr_valeTERRAIN_VERT_vert_main_1(drTex0, drSampler0, drTex1, drSampler1);
    let _e31 = dr_valeTERRAIN_VERT_vert_vWorld;
    let _e33 = dr_valeTERRAIN_VERT_vert_gl_Position;
    return dr_valeTERRAIN_VERT_vert_VertexOutput(_e31, _e33);
}
`},TONEMAP:{uniforms:[{name:"uSaturation",type:"float"},{name:"uContrast",type:"float"},{name:"uBloomStrength",type:"float"},{name:"uExposure",type:"float"},{name:"uVignette",type:"float"},{name:"uSharpen",type:"float"},{name:"uTexel",type:"vec2"}],textures:[{name:"uColor",type:"sampler2D"},{name:"uBloom",type:"sampler2D"}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeTONEMAP_frag(arg_uSaturation: f32, arg_uContrast: f32, arg_uBloomStrength: f32, arg_uExposure: f32, arg_uVignette: f32, arg_uSharpen: f32, arg_uTexel: vec2f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, in_drWindowXY: vec2f, in_vUv: vec2f) -> vec4f {
dr_valeTONEMAP_frag_global = dr_valeTONEMAP_frag_DrInputs(arg_uSaturation, arg_uContrast, arg_uBloomStrength, arg_uExposure, arg_uVignette, arg_uSharpen, arg_uTexel);
let drResult = dr_valeTONEMAP_frag_main(drTex0, drSampler0, drTex1, drSampler1, in_drWindowXY, in_vUv);
return drResult.dr_valeTONEMAP_frag_drColor;
}
struct dr_valeTONEMAP_frag_DrInputs {
    uSaturation: f32,
    uContrast: f32,
    uBloomStrength: f32,
    uExposure: f32,
    uVignette: f32,
    uSharpen: f32,
    uTexel: vec2<f32>,
}

struct dr_valeTONEMAP_frag_FragmentOutput {
    dr_valeTONEMAP_frag_drColor: vec4<f32>,
}

var<private> dr_valeTONEMAP_frag_drWindowXY_1: vec2<f32>;
var<private> dr_valeTONEMAP_frag_vUv_1: vec2<f32>;
var<private> dr_valeTONEMAP_frag_drColor: vec4<f32>;
var<private> dr_valeTONEMAP_frag_global: dr_valeTONEMAP_frag_DrInputs;





fn dr_valeTONEMAP_frag_remap(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, v: f32, a: f32, b: f32, c: f32, d: f32) -> f32 {
    var v_1: f32;
    var a_1: f32;
    var b_1: f32;
    var c_1: f32;
    var d_1: f32;

    v_1 = v;
    a_1 = a;
    b_1 = b;
    c_1 = c;
    d_1 = d;
    let _e31 = c_1;
    let _e32 = v_1;
    let _e33 = a_1;
    let _e35 = b_1;
    let _e36 = a_1;
    let _e39 = d_1;
    let _e40 = c_1;
    return (_e31 + (((_e32 - _e33) / (_e35 - _e36)) * (_e39 - _e40)));
}

fn dr_valeTONEMAP_frag_remap01_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, v_2: f32, a_2: f32, b_2: f32) -> f32 {
    var v_3: f32;
    var a_3: f32;
    var b_3: f32;

    v_3 = v_2;
    a_3 = a_2;
    b_3 = b_2;
    let _e27 = v_3;
    let _e28 = a_3;
    let _e30 = b_3;
    let _e31 = a_3;
    return clamp(((_e27 - _e28) / (_e30 - _e31)), 0f, 1f);
}

fn dr_valeTONEMAP_frag_sq(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e23 = x_1;
    let _e24 = x_1;
    return (_e23 * _e24);
}

fn dr_valeTONEMAP_frag_luma(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, c_2: vec3<f32>) -> f32 {
    var c_3: vec3<f32>;

    c_3 = c_2;
    let _e23 = c_3;
    return dot(_e23, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
}

fn dr_valeTONEMAP_frag_hash11_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e23 = p_1;
    p_1 = fract((_e23 * 0.1031f));
    let _e27 = p_1;
    let _e28 = p_1;
    p_1 = (_e27 * (_e28 + 33.33f));
    let _e32 = p_1;
    let _e33 = p_1;
    let _e34 = p_1;
    p_1 = (_e32 * (_e33 + _e34));
    let _e37 = p_1;
    return fract(_e37);
}

fn dr_valeTONEMAP_frag_hash12_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e23 = p_3;
    p3_ = fract((vec3<f32>(_e23.xyx) * 0.1031f));
    let _e30 = p3_;
    let _e31 = p3_;
    let _e32 = p3_;
    p3_ = (_e30 + vec3(dot(_e31, (_e32.yzx + vec3(33.33f)))));
    let _e40 = p3_;
    let _e42 = p3_;
    let _e45 = p3_;
    return fract(((_e40.x + _e42.y) * _e45.z));
}

fn dr_valeTONEMAP_frag_hash13_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p3_1: vec3<f32>) -> f32 {
    var p3_2: vec3<f32>;

    p3_2 = p3_1;
    let _e23 = p3_2;
    p3_2 = fract((_e23 * 0.1031f));
    let _e27 = p3_2;
    let _e28 = p3_2;
    let _e29 = p3_2;
    p3_2 = (_e27 + vec3(dot(_e28, (_e29.zyx + vec3(31.32f)))));
    let _e37 = p3_2;
    let _e39 = p3_2;
    let _e42 = p3_2;
    return fract(((_e37.x + _e39.y) * _e42.z));
}

fn dr_valeTONEMAP_frag_hash22_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p_4: vec2<f32>) -> vec2<f32> {
    var p_5: vec2<f32>;
    var p3_3: vec3<f32>;

    p_5 = p_4;
    let _e23 = p_5;
    p3_3 = fract((vec3<f32>(_e23.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e33 = p3_3;
    let _e34 = p3_3;
    let _e35 = p3_3;
    p3_3 = (_e33 + vec3(dot(_e34, (_e35.yzx + vec3(33.33f)))));
    let _e43 = p3_3;
    let _e45 = p3_3;
    let _e48 = p3_3;
    return fract(((_e43.xx + _e45.yz) * _e48.zy));
}

fn dr_valeTONEMAP_frag_hash32_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p_6: vec2<f32>) -> vec3<f32> {
    var p_7: vec2<f32>;
    var p3_4: vec3<f32>;

    p_7 = p_6;
    let _e23 = p_7;
    p3_4 = fract((vec3<f32>(_e23.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e33 = p3_4;
    let _e34 = p3_4;
    let _e35 = p3_4;
    p3_4 = (_e33 + vec3(dot(_e34, (_e35.yxz + vec3(33.33f)))));
    let _e43 = p3_4;
    let _e45 = p3_4;
    let _e48 = p3_4;
    return fract(((_e43.xxy + _e45.yzz) * _e48.zyx));
}

fn dr_valeTONEMAP_frag_hash33_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p3_5: vec3<f32>) -> vec3<f32> {
    var p3_6: vec3<f32>;

    p3_6 = p3_5;
    let _e23 = p3_6;
    p3_6 = fract((_e23 * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e30 = p3_6;
    let _e31 = p3_6;
    let _e32 = p3_6;
    p3_6 = (_e30 + vec3(dot(_e31, (_e32.yxz + vec3(33.33f)))));
    let _e40 = p3_6;
    let _e42 = p3_6;
    let _e45 = p3_6;
    return fract(((_e40.xxy + _e42.yxx) * _e45.zyx));
}

fn dr_valeTONEMAP_frag_vnoise(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p_8: vec2<f32>) -> f32 {
    var p_9: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_9 = p_8;
    let _e23 = p_9;
    i = floor(_e23);
    let _e26 = p_9;
    f = fract(_e26);
    let _e29 = f;
    let _e30 = f;
    let _e32 = f;
    let _e34 = f;
    let _e35 = f;
    u = (((_e29 * _e30) * _e32) * ((_e34 * ((_e35 * 6f) - vec2(15f))) + vec2(10f)));
    let _e47 = i;
    let _e48 = dr_valeTONEMAP_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, _e47);
    let _e49 = i;
    let _e56 = dr_valeTONEMAP_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, (_e49 + vec2<f32>(1f, 0f)));
    let _e57 = u;
    let _e60 = i;
    let _e67 = dr_valeTONEMAP_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, (_e60 + vec2<f32>(0f, 1f)));
    let _e68 = i;
    let _e75 = dr_valeTONEMAP_frag_hash12_(drTex0, drSampler0, drTex1, drSampler1, (_e68 + vec2<f32>(1f, 1f)));
    let _e76 = u;
    let _e79 = u;
    return mix(mix(_e48, _e56, _e57.x), mix(_e67, _e75, _e76.x), _e79.y);
}

fn dr_valeTONEMAP_frag_vnoise3_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p_10: vec3<f32>) -> f32 {
    var p_11: vec3<f32>;
    var i_1: vec3<f32>;
    var f_1: vec3<f32>;
    var u_1: vec3<f32>;

    p_11 = p_10;
    let _e23 = p_11;
    i_1 = floor(_e23);
    let _e26 = p_11;
    f_1 = fract(_e26);
    let _e29 = f_1;
    let _e30 = f_1;
    let _e34 = f_1;
    u_1 = ((_e29 * _e30) * (vec3(3f) - (2f * _e34)));
    let _e40 = i_1;
    let _e41 = dr_valeTONEMAP_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, _e40);
    let _e42 = i_1;
    let _e51 = dr_valeTONEMAP_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, (_e42 + vec3<f32>(1f, 0f, 0f)));
    let _e52 = u_1;
    let _e55 = i_1;
    let _e64 = dr_valeTONEMAP_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, (_e55 + vec3<f32>(0f, 1f, 0f)));
    let _e65 = i_1;
    let _e74 = dr_valeTONEMAP_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, (_e65 + vec3<f32>(1f, 1f, 0f)));
    let _e75 = u_1;
    let _e78 = u_1;
    let _e81 = i_1;
    let _e90 = dr_valeTONEMAP_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, (_e81 + vec3<f32>(0f, 0f, 1f)));
    let _e91 = i_1;
    let _e100 = dr_valeTONEMAP_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, (_e91 + vec3<f32>(1f, 0f, 1f)));
    let _e101 = u_1;
    let _e104 = i_1;
    let _e113 = dr_valeTONEMAP_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, (_e104 + vec3<f32>(0f, 1f, 1f)));
    let _e114 = i_1;
    let _e123 = dr_valeTONEMAP_frag_hash13_(drTex0, drSampler0, drTex1, drSampler1, (_e114 + vec3<f32>(1f, 1f, 1f)));
    let _e124 = u_1;
    let _e127 = u_1;
    let _e130 = u_1;
    return mix(mix(mix(_e41, _e51, _e52.x), mix(_e64, _e74, _e75.x), _e78.y), mix(mix(_e90, _e100, _e101.x), mix(_e113, _e123, _e124.x), _e127.y), _e130.z);
}

fn dr_valeTONEMAP_frag_fbm2_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p_12: vec2<f32>, oct: i32) -> f32 {
    var p_13: vec2<f32>;
    var oct_1: i32;
    var a_4: f32 = 0.5f;
    var s: f32 = 0f;
    var n: f32 = 0f;
    var r: mat2x2<f32> = mat2x2<f32>(vec2<f32>(0.8f, -0.6f), vec2<f32>(0.6f, 0.8f));
    var i_2: i32 = 0i;

    p_13 = p_12;
    oct_1 = oct;
    loop {
        let _e42 = i_2;
        let _e43 = oct_1;
        if !((_e42 < _e43)) {
            break;
        }
        {
            let _e49 = s;
            let _e50 = a_4;
            let _e51 = p_13;
            let _e52 = dr_valeTONEMAP_frag_vnoise(drTex0, drSampler0, drTex1, drSampler1, _e51);
            s = (_e49 + (_e50 * _e52));
            let _e55 = n;
            let _e56 = a_4;
            n = (_e55 + _e56);
            let _e58 = r;
            let _e59 = p_13;
            p_13 = (((_e58 * _e59) * 2.03f) + vec2(17.1f));
            let _e66 = a_4;
            a_4 = (_e66 * 0.5f);
        }
        continuing {
            let _e46 = i_2;
            i_2 = (_e46 + 1i);
        }
    }
    let _e69 = s;
    let _e70 = n;
    return (_e69 / _e70);
}

fn dr_valeTONEMAP_frag_fbm3_(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, p_14: vec3<f32>, oct_2: i32) -> f32 {
    var p_15: vec3<f32>;
    var oct_3: i32;
    var a_5: f32 = 0.5f;
    var s_1: f32 = 0f;
    var n_1: f32 = 0f;
    var i_3: i32 = 0i;

    p_15 = p_14;
    oct_3 = oct_2;
    loop {
        let _e33 = i_3;
        let _e34 = oct_3;
        if !((_e33 < _e34)) {
            break;
        }
        {
            let _e40 = s_1;
            let _e41 = a_5;
            let _e42 = p_15;
            let _e43 = dr_valeTONEMAP_frag_vnoise3_(drTex0, drSampler0, drTex1, drSampler1, _e42);
            s_1 = (_e40 + (_e41 * _e43));
            let _e46 = n_1;
            let _e47 = a_5;
            n_1 = (_e46 + _e47);
            let _e49 = p_15;
            p_15 = ((_e49 * 2.02f) + vec3<f32>(11.3f, 5.7f, 3.1f));
            let _e57 = a_5;
            a_5 = (_e57 * 0.5f);
        }
        continuing {
            let _e37 = i_3;
            i_3 = (_e37 + 1i);
        }
    }
    let _e60 = s_1;
    let _e61 = n_1;
    return (_e60 / _e61);
}

fn dr_valeTONEMAP_frag_ign(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e24 = px_1;
    return fract((52.982918f * fract(dot(_e24, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeTONEMAP_frag_srgbToLinear(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, c_4: vec3<f32>) -> vec3<f32> {
    var c_5: vec3<f32>;

    c_5 = c_4;
    let _e23 = c_5;
    let _e27 = c_5;
    let _e38 = c_5;
    return mix((_e23 / vec3(12.92f)), pow(((_e27 + vec3(0.055f)) / vec3(1.055f)), vec3(2.4f)), step(vec3(0.04045f), _e38));
}

fn dr_valeTONEMAP_frag_linearToSrgb(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, c_6: vec3<f32>) -> vec3<f32> {
    var c_7: vec3<f32>;

    c_7 = c_6;
    let _e23 = c_7;
    c_7 = max(_e23, vec3(0f));
    let _e27 = c_7;
    let _e31 = c_7;
    let _e42 = c_7;
    return mix((_e27 * 12.92f), ((1.055f * pow(_e31, vec3(0.41666666f))) - vec3(0.055f)), step(vec3(0.0031308f), _e42));
}

fn dr_valeTONEMAP_frag_agxDefaultContrastApprox(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, x_2: vec3<f32>) -> vec3<f32> {
    var x_3: vec3<f32>;
    var x2_: vec3<f32>;
    var x4_: vec3<f32>;

    x_3 = x_2;
    let _e23 = x_3;
    let _e24 = x_3;
    x2_ = (_e23 * _e24);
    let _e27 = x2_;
    let _e28 = x2_;
    x4_ = (_e27 * _e28);
    let _e32 = x4_;
    let _e34 = x2_;
    let _e37 = x4_;
    let _e39 = x_3;
    let _e43 = x4_;
    let _e47 = x2_;
    let _e49 = x_3;
    let _e53 = x2_;
    let _e57 = x_3;
    return ((((((((15.5f * _e32) * _e34) - ((40.14f * _e37) * _e39)) + (31.96f * _e43)) - ((6.868f * _e47) * _e49)) + (0.4298f * _e53)) + (0.1191f * _e57)) - vec3(0.00232f));
}

fn dr_valeTONEMAP_frag_agx(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, c_8: vec3<f32>) -> vec3<f32> {
    var c_9: vec3<f32>;
    var inMat: mat3x3<f32> = mat3x3<f32>(vec3<f32>(0.84247905f, 0.042328242f, 0.042375654f), vec3<f32>(0.0784336f, 0.87846863f, 0.0784336f), vec3<f32>(0.079223745f, 0.07916613f, 0.879143f));
    var outMat: mat3x3<f32> = mat3x3<f32>(vec3<f32>(1.196879f, -0.052896854f, -0.052971635f), vec3<f32>(-0.09802088f, 1.1519032f, -0.09804345f), vec3<f32>(-0.09902974f, -0.098961174f, 1.1510737f));
    var minEv: f32 = -12.47393f;
    var maxEv: f32 = 4.026069f;
    var l: f32;
    var lt: f32;

    c_9 = c_8;
    let _e62 = inMat;
    let _e63 = c_9;
    c_9 = (_e62 * _e63);
    let _e65 = c_9;
    let _e70 = minEv;
    let _e71 = maxEv;
    c_9 = clamp(log2(max(_e65, vec3(0.0000000001f))), vec3(_e70), vec3(_e71));
    let _e75 = c_9;
    let _e76 = minEv;
    let _e79 = maxEv;
    let _e80 = minEv;
    c_9 = ((_e75 - vec3(_e76)) / vec3((_e79 - _e80)));
    let _e84 = c_9;
    let _e85 = dr_valeTONEMAP_frag_agxDefaultContrastApprox(drTex0, drSampler0, drTex1, drSampler1, _e84);
    c_9 = _e85;
    let _e86 = c_9;
    let _e87 = dr_valeTONEMAP_frag_luma(drTex0, drSampler0, drTex1, drSampler1, _e86);
    l = _e87;
    let _e89 = c_9;
    let _e93 = dr_valeTONEMAP_frag_global.uContrast;
    c_9 = pow(max(_e89, vec3(0f)), vec3(_e93));
    let _e96 = l;
    let _e97 = dr_valeTONEMAP_frag_global.uSaturation;
    let _e98 = c_9;
    let _e99 = l;
    c_9 = (vec3(_e96) + (_e97 * (_e98 - vec3(_e99))));
    let _e105 = outMat;
    let _e106 = c_9;
    c_9 = pow(max((_e105 * _e106), vec3(0f)), vec3(2.2f));
    let _e114 = c_9;
    let _e115 = dr_valeTONEMAP_frag_luma(drTex0, drSampler0, drTex1, drSampler1, _e114);
    lt = _e115;
    let _e117 = c_9;
    let _e128 = lt;
    return (_e117 * mix(vec3<f32>(0.9f, 0.97f, 1.09f), vec3<f32>(1.04f, 1f, 0.95f), vec3(smoothstep(0.04f, 0.55f, _e128))));
}

fn dr_valeTONEMAP_frag_squash(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, x_4: vec3<f32>) -> vec3<f32> {
    var x_5: vec3<f32>;

    x_5 = x_4;
    let _e23 = x_5;
    let _e24 = dr_valeTONEMAP_frag_global.uExposure;
    x_5 = (_e23 * _e24);
    let _e26 = x_5;
    let _e28 = x_5;
    let _e30 = x_5;
    let _e32 = x_5;
    return (_e26 / vec3((1f + max(_e28.x, max(_e30.y, _e32.z)))));
}

fn dr_valeTONEMAP_frag_unsquash(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, y: vec3<f32>) -> vec3<f32> {
    var y_1: vec3<f32>;

    y_1 = y;
    let _e23 = y_1;
    let _e25 = y_1;
    let _e27 = y_1;
    let _e29 = y_1;
    let _e36 = dr_valeTONEMAP_frag_global.uExposure;
    return (_e23 / vec3((max((1f - max(_e25.x, max(_e27.y, _e29.z))), 0.001f) * _e36)));
}

fn dr_valeTONEMAP_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler) {
    var c_10: vec3<f32>;
    var m: vec3<f32>;
    var n_2: vec3<f32>;
    var s_2: vec3<f32>;
    var e: vec3<f32>;
    var w: vec3<f32>;
    var lc: f32;
    var ln: f32;
    var ls: f32;
    var le: f32;
    var lw: f32;
    var mn: f32;
    var mx: f32;
    var amp: f32;
    var k: f32;
    var sharp: vec3<f32>;
    var q: vec2<f32>;

    let _e21 = dr_valeTONEMAP_frag_vUv_1;
    let _e23 = textureSampleLevel(drTex0, drSampler0, _e21, 0f);
    c_10 = _e23.xyz;
    let _e26 = dr_valeTONEMAP_frag_global.uSharpen;
    if (_e26 > 0f) {
        {
            let _e29 = c_10;
            let _e30 = dr_valeTONEMAP_frag_squash(drTex0, drSampler0, drTex1, drSampler1, _e29);
            m = _e30;
            let _e32 = dr_valeTONEMAP_frag_vUv_1;
            let _e34 = dr_valeTONEMAP_frag_global.uTexel;
            let _e39 = textureSampleLevel(drTex0, drSampler0, (_e32 + vec2<f32>(0f, _e34.y)), 0f);
            let _e41 = dr_valeTONEMAP_frag_squash(drTex0, drSampler0, drTex1, drSampler1, _e39.xyz);
            n_2 = _e41;
            let _e43 = dr_valeTONEMAP_frag_vUv_1;
            let _e45 = dr_valeTONEMAP_frag_global.uTexel;
            let _e50 = textureSampleLevel(drTex0, drSampler0, (_e43 - vec2<f32>(0f, _e45.y)), 0f);
            let _e52 = dr_valeTONEMAP_frag_squash(drTex0, drSampler0, drTex1, drSampler1, _e50.xyz);
            s_2 = _e52;
            let _e54 = dr_valeTONEMAP_frag_vUv_1;
            let _e55 = dr_valeTONEMAP_frag_global.uTexel;
            let _e61 = textureSampleLevel(drTex0, drSampler0, (_e54 + vec2<f32>(_e55.x, 0f)), 0f);
            let _e63 = dr_valeTONEMAP_frag_squash(drTex0, drSampler0, drTex1, drSampler1, _e61.xyz);
            e = _e63;
            let _e65 = dr_valeTONEMAP_frag_vUv_1;
            let _e66 = dr_valeTONEMAP_frag_global.uTexel;
            let _e72 = textureSampleLevel(drTex0, drSampler0, (_e65 - vec2<f32>(_e66.x, 0f)), 0f);
            let _e74 = dr_valeTONEMAP_frag_squash(drTex0, drSampler0, drTex1, drSampler1, _e72.xyz);
            w = _e74;
            let _e76 = m;
            let _e77 = dr_valeTONEMAP_frag_luma(drTex0, drSampler0, drTex1, drSampler1, _e76);
            lc = _e77;
            let _e79 = n_2;
            let _e80 = dr_valeTONEMAP_frag_luma(drTex0, drSampler0, drTex1, drSampler1, _e79);
            ln = _e80;
            let _e82 = s_2;
            let _e83 = dr_valeTONEMAP_frag_luma(drTex0, drSampler0, drTex1, drSampler1, _e82);
            ls = _e83;
            let _e85 = e;
            let _e86 = dr_valeTONEMAP_frag_luma(drTex0, drSampler0, drTex1, drSampler1, _e85);
            le = _e86;
            let _e88 = w;
            let _e89 = dr_valeTONEMAP_frag_luma(drTex0, drSampler0, drTex1, drSampler1, _e88);
            lw = _e89;
            let _e91 = lc;
            let _e92 = ln;
            let _e93 = ls;
            let _e95 = le;
            let _e96 = lw;
            mn = min(_e91, min(min(_e92, _e93), min(_e95, _e96)));
            let _e101 = lc;
            let _e102 = ln;
            let _e103 = ls;
            let _e105 = le;
            let _e106 = lw;
            mx = max(_e101, max(max(_e102, _e103), max(_e105, _e106)));
            let _e111 = mn;
            let _e113 = mx;
            let _e116 = mx;
            amp = sqrt(clamp((min(_e111, (1f - _e113)) / max(_e116, 0.0001f)), 0f, 1f));
            let _e125 = amp;
            let _e127 = dr_valeTONEMAP_frag_global.uSharpen;
            k = ((-(_e125) * _e127) * 0.2f);
            let _e132 = m;
            let _e133 = n_2;
            let _e134 = s_2;
            let _e136 = e;
            let _e138 = w;
            let _e140 = k;
            let _e145 = k;
            sharp = clamp(((_e132 + ((((_e133 + _e134) + _e136) + _e138) * _e140)) / vec3((1f + (4f * _e145)))), vec3(0f), vec3(0.995f));
            let _e156 = sharp;
            let _e157 = dr_valeTONEMAP_frag_unsquash(drTex0, drSampler0, drTex1, drSampler1, _e156);
            c_10 = _e157;
        }
    }
    let _e158 = c_10;
    let _e159 = dr_valeTONEMAP_frag_vUv_1;
    let _e161 = textureSampleLevel(drTex1, drSampler1, _e159, 0f);
    let _e166 = dr_valeTONEMAP_frag_global.uBloomStrength;
    c_10 = mix(_e158, (_e161.xyz / vec3(6f)), vec3(_e166));
    let _e169 = dr_valeTONEMAP_frag_vUv_1;
    q = (_e169 - vec2(0.5f));
    let _e174 = c_10;
    let _e176 = dr_valeTONEMAP_frag_global.uVignette;
    let _e179 = q;
    let _e180 = q;
    c_10 = (_e174 * (1f - (_e176 * smoothstep(0.25f, 1.1f, (dot(_e179, _e180) * 2.2f)))));
    let _e188 = c_10;
    let _e189 = dr_valeTONEMAP_frag_global.uExposure;
    let _e191 = dr_valeTONEMAP_frag_agx(drTex0, drSampler0, drTex1, drSampler1, (_e188 * _e189));
    c_10 = _e191;
    let _e192 = c_10;
    let _e198 = dr_valeTONEMAP_frag_linearToSrgb(drTex0, drSampler0, drTex1, drSampler1, clamp(_e192, vec3(0f), vec3(1f)));
    c_10 = _e198;
    let _e199 = c_10;
    let _e200 = dr_valeTONEMAP_frag_drWindowXY_1;
    let _e201 = dr_valeTONEMAP_frag_ign(drTex0, drSampler0, drTex1, drSampler1, _e200);
    c_10 = (_e199 + vec3(((_e201 - 0.5f) / 255f)));
    let _e208 = c_10;
    dr_valeTONEMAP_frag_drColor = vec4<f32>(_e208.x, _e208.y, _e208.z, 1f);
    return;
}

fn dr_valeTONEMAP_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drWindowXY: vec2<f32>, vUv: vec2<f32>) -> dr_valeTONEMAP_frag_FragmentOutput {
    dr_valeTONEMAP_frag_drWindowXY_1 = drWindowXY;
    dr_valeTONEMAP_frag_vUv_1 = vUv;
    dr_valeTONEMAP_frag_main_1(drTex0, drSampler0, drTex1, drSampler1);
    let _e33 = dr_valeTONEMAP_frag_drColor;
    return dr_valeTONEMAP_frag_FragmentOutput(_e33);
}
`},WATER_FRAG:{uniforms:[{name:"uCloudMix",type:"float"},{name:"uSH",type:"vec3",count:9},{name:"uHaze",type:"vec4"},{name:"uSunDir",type:"vec3"},{name:"uSunColor",type:"vec3"},{name:"uCloudShadow",type:"vec4"},{name:"uProjJ",type:"mat4"},{name:"uResolution",type:"vec2"},{name:"uTime",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uSkyAtmo",type:"sampler2D"},{name:"uCloudA",type:"sampler2D"},{name:"uCloudB",type:"sampler2D"},{name:"uHCore",type:"sampler2D"},{name:"uHRegion",type:"sampler2D"},{name:"uSCore",type:"sampler2D"},{name:"uSRegion",type:"sampler2D"},{name:"uWeatherTex",type:"sampler2D"},{name:"uOpaque",type:"sampler2D"},{name:"uLinDepth",type:"sampler2D",loadOnly:!0},{name:"uWaves",type:"sampler2D"}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_valeWATER_FRAG_frag(arg_uCloudMix: f32, arg_uSH_0: vec3f, arg_uSH_1: vec3f, arg_uSH_2: vec3f, arg_uSH_3: vec3f, arg_uSH_4: vec3f, arg_uSH_5: vec3f, arg_uSH_6: vec3f, arg_uSH_7: vec3f, arg_uSH_8: vec3f, arg_uHaze: vec4f, arg_uSunDir: vec3f, arg_uSunColor: vec3f, arg_uCloudShadow: vec4f, arg_uProjJ: mat4x4f, arg_uResolution: vec2f, arg_uTime: f32, arg_viewMatrix: mat4x4f, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, in_drWindowXY: vec2f, in_vWorld: vec3f) -> vec4f {
dr_valeWATER_FRAG_frag_global = dr_valeWATER_FRAG_frag_DrInputs(arg_uCloudMix, array<vec3f,9>(arg_uSH_0, arg_uSH_1, arg_uSH_2, arg_uSH_3, arg_uSH_4, arg_uSH_5, arg_uSH_6, arg_uSH_7, arg_uSH_8), arg_uHaze, arg_uSunDir, arg_uSunColor, arg_uCloudShadow, arg_uProjJ, arg_uResolution, arg_uTime, arg_viewMatrix, arg_cameraPosition);
let drResult = dr_valeWATER_FRAG_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, in_drWindowXY, in_vWorld);
return drResult.dr_valeWATER_FRAG_frag_drColor;
}
struct dr_valeWATER_FRAG_frag_DrInputs {
    uCloudMix: f32,
    uSH: array<vec3<f32>, 9>,
    uHaze: vec4<f32>,
    uSunDir: vec3<f32>,
    uSunColor: vec3<f32>,
    uCloudShadow: vec4<f32>,
    uProjJ: mat4x4<f32>,
    uResolution: vec2<f32>,
    uTime: f32,
    viewMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_valeWATER_FRAG_frag_FragmentOutput {
    dr_valeWATER_FRAG_frag_drColor: vec4<f32>,
}

const dr_valeWATER_FRAG_frag_SKY_POW: f32 = 1.7f;
const dr_valeWATER_FRAG_frag_RG: f32 = 6360000f;
const dr_valeWATER_FRAG_frag_RT: f32 = 6460000f;
const dr_valeWATER_FRAG_frag_BETA_R: vec3<f32> = vec3<f32>(0.000005802f, 0.000013558f, 0.0000331f);
const dr_valeWATER_FRAG_frag_BETA_M: f32 = 0.000003996f;
const dr_valeWATER_FRAG_frag_BETA_M_EXT: f32 = 0.00000444f;
const dr_valeWATER_FRAG_frag_BETA_O: vec3<f32> = vec3<f32>(0.00000065f, 0.000001881f, 0.000000085f);
const dr_valeWATER_FRAG_frag_H_R: f32 = 8000f;
const dr_valeWATER_FRAG_frag_H_M: f32 = 1200f;
const dr_valeWATER_FRAG_frag_CLOUD_POW: f32 = 1.7f;
const dr_valeWATER_FRAG_frag_CORE_SIZE: f32 = 2048f;
const dr_valeWATER_FRAG_frag_REGION_SIZE: f32 = 16384f;

var<private> dr_valeWATER_FRAG_frag_drWindowXY_1: vec2<f32>;
var<private> dr_valeWATER_FRAG_frag_vWorld_1: vec3<f32>;
var<private> dr_valeWATER_FRAG_frag_drColor: vec4<f32>;
var<private> dr_valeWATER_FRAG_frag_global: dr_valeWATER_FRAG_frag_DrInputs;























fn dr_valeWATER_FRAG_frag_sq(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e49 = x_1;
    let _e50 = x_1;
    return (_e49 * _e50);
}

fn dr_valeWATER_FRAG_frag_ign(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, px: vec2<f32>) -> f32 {
    var px_1: vec2<f32>;

    px_1 = px;
    let _e50 = px_1;
    return fract((52.982918f * fract(dot(_e50, vec2<f32>(0.06711056f, 0.00583715f)))));
}

fn dr_valeWATER_FRAG_frag_dirToSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, d: vec3<f32>) -> vec2<f32> {
    var d_1: vec3<f32>;
    var e: f32;
    var t: f32;

    d_1 = d;
    let _e50 = d_1;
    e = (asin(clamp(_e50.y, -1f, 1f)) / 1.5707963f);
    let _e60 = e;
    let _e62 = e;
    t = (sign(_e60) * pow(abs(_e62), 0.58823526f));
    let _e70 = d_1;
    let _e72 = d_1;
    let _e79 = t;
    return vec2<f32>(((atan2(_e70.z, _e72.x) * 0.15915494f) + 0.5f), ((_e79 * 0.5f) + 0.5f));
}

fn dr_valeWATER_FRAG_frag_dirToCloudUv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, d_2: vec3<f32>) -> vec2<f32> {
    var d_3: vec3<f32>;
    var e_1: f32;

    d_3 = d_2;
    let _e59 = d_3;
    e_1 = (asin(clamp(_e59.y, 0f, 1f)) / 1.5707963f);
    let _e68 = d_3;
    let _e70 = d_3;
    let _e77 = e_1;
    return vec2<f32>(((atan2(_e68.z, _e70.x) * 0.15915494f) + 0.5f), pow(_e77, 0.58823526f));
}

fn dr_valeWATER_FRAG_frag_sampleClouds(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, d_4: vec3<f32>) -> vec4<f32> {
    var d_5: vec3<f32>;
    var uv: vec2<f32>;

    d_5 = d_4;
    let _e59 = d_5;
    if (_e59.y <= 0f) {
        return vec4(0f);
    }
    let _e65 = d_5;
    let _e66 = dr_valeWATER_FRAG_frag_dirToCloudUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e65);
    uv = _e66;
    let _e68 = uv;
    let _e70 = textureSampleLevel(drTex1, drSampler1, _e68, 0f);
    let _e71 = uv;
    let _e73 = textureSampleLevel(drTex2, drSampler2, _e71, 0f);
    let _e74 = dr_valeWATER_FRAG_frag_global.uCloudMix;
    return mix(_e70, _e73, vec4(_e74));
}

fn dr_valeWATER_FRAG_frag_sampleSky(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, d_6: vec3<f32>) -> vec4<f32> {
    var d_7: vec3<f32>;
    var atmo: vec3<f32>;
    var c: vec4<f32>;

    d_7 = d_6;
    let _e59 = d_7;
    let _e60 = dr_valeWATER_FRAG_frag_dirToSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e59);
    let _e62 = textureSampleLevel(drTex0, drSampler0, _e60, 0f);
    atmo = _e62.xyz;
    let _e65 = d_7;
    let _e66 = dr_valeWATER_FRAG_frag_sampleClouds(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e65);
    c = _e66;
    let _e68 = atmo;
    let _e70 = c;
    let _e74 = c;
    let _e76 = ((_e68 * (1f - _e70.w)) + _e74.xyz);
    let _e78 = c;
    return vec4<f32>(_e76.x, _e76.y, _e76.z, (1f - _e78.w));
}

fn dr_valeWATER_FRAG_frag_shIrradiance(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, n: vec3<f32>) -> vec3<f32> {
    var n_1: vec3<f32>;

    n_1 = n;
    let _e61 = dr_valeWATER_FRAG_frag_global.uSH[0];
    let _e66 = dr_valeWATER_FRAG_frag_global.uSH[1];
    let _e68 = n_1;
    let _e75 = dr_valeWATER_FRAG_frag_global.uSH[2];
    let _e77 = n_1;
    let _e84 = dr_valeWATER_FRAG_frag_global.uSH[3];
    let _e86 = n_1;
    let _e93 = dr_valeWATER_FRAG_frag_global.uSH[4];
    let _e95 = n_1;
    let _e98 = n_1;
    let _e105 = dr_valeWATER_FRAG_frag_global.uSH[5];
    let _e107 = n_1;
    let _e110 = n_1;
    let _e117 = dr_valeWATER_FRAG_frag_global.uSH[6];
    let _e120 = n_1;
    let _e123 = n_1;
    let _e133 = dr_valeWATER_FRAG_frag_global.uSH[7];
    let _e135 = n_1;
    let _e138 = n_1;
    let _e145 = dr_valeWATER_FRAG_frag_global.uSH[8];
    let _e147 = n_1;
    let _e149 = n_1;
    let _e152 = n_1;
    let _e154 = n_1;
    return max((((((((((_e61 * 0.282095f) + (_e66 * (0.488603f * _e68.y))) + (_e75 * (0.488603f * _e77.z))) + (_e84 * (0.488603f * _e86.x))) + (_e93 * ((1.092548f * _e95.x) * _e98.y))) + (_e105 * ((1.092548f * _e107.y) * _e110.z))) + (_e117 * (0.315392f * (((3f * _e120.z) * _e123.z) - 1f)))) + (_e133 * ((1.092548f * _e135.x) * _e138.z))) + (_e145 * (0.546274f * ((_e147.x * _e149.x) - (_e152.y * _e154.y))))), vec3(0f));
}

fn dr_valeWATER_FRAG_frag_coreWeight(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var e_2: vec2<f32>;

    xz_1 = xz;
    let _e61 = xz_1;
    e_2 = (abs(_e61) / vec2(1024f));
    let _e72 = e_2;
    let _e74 = e_2;
    return (1f - smoothstep(0.9f, 0.985f, max(_e72.x, _e74.y)));
}

fn dr_valeWATER_FRAG_frag_terrainSunVis(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, p: vec3<f32>) -> f32 {
    var p_1: vec3<f32>;
    var w: f32;
    var s: vec2<f32>;
    var g: f32;
    var pen: f32;

    p_1 = p;
    let _e61 = p_1;
    let _e63 = dr_valeWATER_FRAG_frag_coreWeight(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e61.xz);
    w = _e63;
    let _e65 = p_1;
    let _e74 = textureSampleLevel(drTex6, drSampler6, ((_e65.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    s = _e74.xy;
    let _e77 = p_1;
    let _e86 = textureSampleLevel(drTex4, drSampler4, ((_e77.xz / vec2(16384f)) + vec2(0.5f)), 0f);
    g = _e86.x;
    let _e89 = w;
    if (_e89 > 0f) {
        {
            let _e92 = s;
            let _e93 = p_1;
            let _e102 = textureSampleLevel(drTex5, drSampler5, ((_e93.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e104 = w;
            s = mix(_e92, _e102.xy, vec2(_e104));
            let _e107 = g;
            let _e108 = p_1;
            let _e117 = textureSampleLevel(drTex3, drSampler3, ((_e108.xz / vec2(2048f)) + vec2(0.5f)), 0f);
            let _e119 = w;
            g = mix(_e107, _e117.x, _e119);
        }
    }
    let _e122 = s;
    pen = (0.35f + (_e122.y * 0.012f));
    let _e128 = pen;
    let _e130 = pen;
    let _e131 = p_1;
    let _e133 = g;
    let _e134 = s;
    return smoothstep(-(_e128), _e130, (_e131.y - (_e133 + _e134.x)));
}

fn dr_valeWATER_FRAG_frag_objectShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, p_2: vec3<f32>) -> f32 {
    var p_3: vec3<f32>;

    p_3 = p_2;
    return 1f;
}

fn dr_valeWATER_FRAG_frag_cloudShadow(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, p_4: vec3<f32>) -> f32 {
    var p_5: vec3<f32>;
    var q: vec2<f32>;
    var w_1: f32;

    p_5 = p_4;
    let _e61 = p_5;
    let _e63 = dr_valeWATER_FRAG_frag_global.uSunDir;
    let _e66 = p_5;
    let _e69 = dr_valeWATER_FRAG_frag_global.uSunDir;
    let _e76 = dr_valeWATER_FRAG_frag_global.uCloudShadow;
    q = ((_e61.xz + (_e63.xz * ((4300f - _e66.y) / max(_e69.y, 0.08f)))) + _e76.xy);
    let _e80 = q;
    let _e85 = textureSampleLevel(drTex7, drSampler7, (_e80 / vec2(9000f)), 0f);
    w_1 = _e85.x;
    let _e89 = dr_valeWATER_FRAG_frag_global.uCloudShadow;
    let _e91 = dr_valeWATER_FRAG_frag_global.uCloudShadow;
    let _e93 = dr_valeWATER_FRAG_frag_global.uCloudShadow;
    let _e97 = w_1;
    return (1f - (_e89.w * smoothstep(_e91.z, (_e93.z + 0.2f), _e97)));
}

fn dr_valeWATER_FRAG_frag_sunVisibility(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, p_6: vec3<f32>) -> f32 {
    var p_7: vec3<f32>;

    p_7 = p_6;
    let _e61 = p_7;
    let _e62 = dr_valeWATER_FRAG_frag_terrainSunVis(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e61);
    let _e63 = p_7;
    let _e64 = dr_valeWATER_FRAG_frag_objectShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e63);
    let _e66 = p_7;
    let _e67 = dr_valeWATER_FRAG_frag_cloudShadow(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e66);
    return ((_e62 * _e64) * _e67);
}

fn dr_valeWATER_FRAG_frag_valeZ(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, uv_1: vec2<f32>) -> vec4<f32> {
    var uv_2: vec2<f32>;
    var s_1: vec2<i32>;

    uv_2 = uv_1;
    let _e62 = textureDimensions(drTex9, 0i);
    s_1 = vec2<i32>(_e62);
    let _e65 = uv_2;
    let _e66 = s_1;
    let _e72 = s_1;
    let _e78 = textureLoad(drTex9, clamp(vec2<i32>((_e65 * vec2<f32>(_e66))), vec2(0i), (_e72 - vec2(1i))), 0i);
    return _e78;
}

fn dr_valeWATER_FRAG_frag_valeZLod(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, uv_3: vec2<f32>, lod: f32) -> vec4<f32> {
    var uv_4: vec2<f32>;
    var lod_1: f32;

    uv_4 = uv_3;
    lod_1 = lod;
    let _e63 = uv_4;
    let _e64 = dr_valeWATER_FRAG_frag_valeZ(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e63);
    return _e64;
}

fn dr_valeWATER_FRAG_frag_waveNormal(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, xz_2: vec2<f32>, dist: f32) -> vec3<f32> {
    var xz_3: vec2<f32>;
    var dist_1: f32;
    var w1_: vec2<f32>;
    var a: vec3<f32>;
    var b: vec3<f32>;
    var c_1: vec3<f32>;
    var fine: f32;
    var mid: f32;
    var n_2: vec2<f32>;

    xz_3 = xz_2;
    dist_1 = dist;
    let _e66 = dr_valeWATER_FRAG_frag_global.uTime;
    w1_ = (vec2<f32>(0.9f, 0.35f) * _e66);
    let _e69 = xz_3;
    let _e73 = w1_;
    let _e77 = textureSample(drTex10, drSampler10, ((_e69 / vec2(23f)) + (_e73 * 0.021f)));
    a = ((_e77.xyz * 2f) - vec3(1f));
    let _e85 = xz_3;
    let _e89 = w1_;
    let _e97 = textureSample(drTex10, drSampler10, (((_e85 / vec2(7.3f)) - (_e89.yx * 0.047f)) + vec2(0.37f)));
    b = ((_e97.xyz * 2f) - vec3(1f));
    let _e105 = xz_3;
    let _e109 = w1_;
    let _e116 = textureSample(drTex10, drSampler10, (((_e105 / vec2(97f)) + (_e109 * 0.006f)) + vec2(0.11f)));
    c_1 = ((_e116.xyz * 2f) - vec3(1f));
    let _e126 = dist_1;
    fine = (1f / (1f + (_e126 * 0.012f)));
    let _e134 = dist_1;
    mid = (1f / (1f + (_e134 * 0.0022f)));
    let _e140 = a;
    let _e144 = mid;
    let _e146 = b;
    let _e150 = fine;
    let _e153 = c_1;
    n_2 = ((((_e140.xy * 0.34f) * _e144) + ((_e146.xy * 0.22f) * _e150)) + (_e153.xy * 0.3f));
    let _e159 = n_2;
    let _e162 = n_2;
    return normalize(vec3<f32>(_e159.x, 1f, _e162.y));
}

fn dr_valeWATER_FRAG_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler) {
    var suv: vec2<f32>;
    var V: vec3<f32>;
    var dist_2: f32;
    var viewZ: f32;
    var N: vec3<f32>;
    var sceneZ: f32;
    var thick: f32;
    var ruv: vec2<f32>;
    var sceneZ2_: f32;
    var depth: f32;
    var refr: vec3<f32>;
    var vis: f32;
    var skyUp: vec3<f32>;
    var light: vec3<f32>;
    var absorb: vec3<f32>;
    var shallow: f32;
    var scatter: vec3<f32>;
    var body: vec3<f32>;
    var R: vec3<f32>;
    var refl: vec3<f32>;
    var vp: vec3<f32>;
    var rv: vec3<f32>;
    var t_1: f32;
    var stepLen: f32;
    var jitter: f32;
    var hit: f32 = 0f;
    var huv: vec2<f32>;
    var i: i32 = 0i;
    var p_8: vec3<f32>;
    var c_2: vec4<f32>;
    var uv_5: vec2<f32>;
    var sz: f32;
    var rz: f32;
    var edge: vec2<f32>;
    var hc: vec3<f32>;
    var hazeT: f32;
    var ndv: f32;
    var fres: f32;
    var H: vec3<f32>;
    var ndh: f32;
    var rough: f32;
    var a2_: f32;
    var d_8: f32;
    var spec: vec3<f32>;
    var col: vec3<f32>;
    var shore: f32;
    var foamN: f32;

    let _e59 = dr_valeWATER_FRAG_frag_drWindowXY_1;
    let _e60 = dr_valeWATER_FRAG_frag_global.uResolution;
    suv = (_e59 / _e60);
    let _e63 = dr_valeWATER_FRAG_frag_global.cameraPosition;
    let _e64 = dr_valeWATER_FRAG_frag_vWorld_1;
    V = normalize((_e63 - _e64));
    let _e68 = dr_valeWATER_FRAG_frag_global.cameraPosition;
    let _e69 = dr_valeWATER_FRAG_frag_vWorld_1;
    dist_2 = distance(_e68, _e69);
    let _e72 = dr_valeWATER_FRAG_frag_global.viewMatrix;
    let _e73 = dr_valeWATER_FRAG_frag_vWorld_1;
    viewZ = -((_e72 * vec4<f32>(_e73.x, _e73.y, _e73.z, 1f)).z);
    let _e83 = dr_valeWATER_FRAG_frag_vWorld_1;
    let _e85 = dist_2;
    let _e86 = dr_valeWATER_FRAG_frag_waveNormal(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e83.xz, _e85);
    N = _e86;
    let _e88 = suv;
    let _e89 = dr_valeWATER_FRAG_frag_valeZ(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e88);
    sceneZ = _e89.x;
    let _e92 = sceneZ;
    let _e93 = viewZ;
    thick = max((_e92 - _e93), 0f);
    let _e98 = suv;
    let _e99 = N;
    let _e103 = thick;
    let _e111 = viewZ;
    ruv = (_e98 + (((_e99.xz * 0.035f) * clamp((_e103 * 0.4f), 0f, 1f)) / vec2((1f + (_e111 * 0.02f)))));
    let _e119 = ruv;
    let _e120 = dr_valeWATER_FRAG_frag_valeZ(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e119);
    sceneZ2_ = _e120.x;
    let _e123 = sceneZ2_;
    let _e124 = viewZ;
    if (_e123 < _e124) {
        {
            let _e126 = suv;
            ruv = _e126;
            let _e127 = sceneZ;
            sceneZ2_ = _e127;
        }
    }
    let _e128 = sceneZ2_;
    let _e129 = viewZ;
    let _e133 = V;
    depth = (max((_e128 - _e129), 0f) * max(_e133.y, 0.25f));
    let _e139 = ruv;
    let _e141 = textureSampleLevel(drTex8, drSampler8, _e139, 0f);
    refr = _e141.xyz;
    let _e144 = dr_valeWATER_FRAG_frag_vWorld_1;
    let _e150 = dr_valeWATER_FRAG_frag_sunVisibility(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, (_e144 + vec3<f32>(0f, 0.3f, 0f)));
    vis = _e150;
    let _e156 = dr_valeWATER_FRAG_frag_shIrradiance(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, vec3<f32>(0f, 1f, 0f));
    skyUp = _e156;
    let _e158 = dr_valeWATER_FRAG_frag_global.uSunColor;
    let _e159 = dr_valeWATER_FRAG_frag_global.uSunDir;
    let _e164 = vis;
    let _e168 = skyUp;
    light = ((((_e158 * max(_e159.y, 0f)) * _e164) * 0.3183f) + _e168);
    let _e171 = depth;
    absorb = exp((-(_e171) * vec3<f32>(0.4f, 0.1f, 0.08f)));
    let _e180 = depth;
    shallow = exp((-(_e180) * 0.16f));
    let _e194 = shallow;
    let _e197 = light;
    scatter = (mix(vec3<f32>(0.014f, 0.1f, 0.105f), vec3<f32>(0.05f, 0.2f, 0.17f), vec3(_e194)) * _e197);
    let _e200 = refr;
    let _e201 = absorb;
    let _e203 = scatter;
    let _e205 = absorb;
    body = ((_e200 * _e201) + (_e203 * (1f - _e205.y)));
    let _e211 = V;
    let _e213 = N;
    R = reflect(-(_e211), _e213);
    let _e217 = R;
    R.y = abs(_e217.y);
    let _e220 = R;
    let _e221 = dr_valeWATER_FRAG_frag_sampleSky(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e220);
    refl = _e221.xyz;
    let _e224 = dr_valeWATER_FRAG_frag_global.viewMatrix;
    let _e225 = dr_valeWATER_FRAG_frag_vWorld_1;
    vp = (_e224 * vec4<f32>(_e225.x, _e225.y, _e225.z, 1f)).xyz;
    let _e234 = dr_valeWATER_FRAG_frag_global.viewMatrix;
    let _e235 = R;
    rv = normalize((_e234 * vec4<f32>(_e235.x, _e235.y, _e235.z, 0f)).xyz);
    let _e246 = viewZ;
    t_1 = (1.5f + (_e246 * 0.02f));
    let _e252 = viewZ;
    stepLen = (2f + (_e252 * 0.045f));
    let _e257 = dr_valeWATER_FRAG_frag_drWindowXY_1;
    let _e258 = dr_valeWATER_FRAG_frag_global.uTime;
    let _e264 = dr_valeWATER_FRAG_frag_ign(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, (_e257 + vec2((fract(_e258) * 61f))));
    jitter = _e264;
    let _e266 = t_1;
    let _e267 = stepLen;
    let _e268 = jitter;
    t_1 = (_e266 + (_e267 * _e268));
    let _e273 = suv;
    huv = _e273;
    loop {
        let _e277 = i;
        if !((_e277 < 28i)) {
            break;
        }
        {
            let _e284 = vp;
            let _e285 = rv;
            let _e286 = t_1;
            p_8 = (_e284 + (_e285 * _e286));
            let _e290 = dr_valeWATER_FRAG_frag_global.uProjJ;
            let _e291 = p_8;
            c_2 = (_e290 * vec4<f32>(_e291.x, _e291.y, _e291.z, 1f));
            let _e299 = c_2;
            let _e301 = c_2;
            uv_5 = (((_e299.xy / vec2(_e301.w)) * 0.5f) + vec2(0.5f));
            let _e311 = uv_5;
            let _e315 = uv_5;
            let _e320 = uv_5;
            let _e325 = uv_5;
            let _e330 = c_2;
            if (((((_e311.x < 0f) || (_e315.x > 1f)) || (_e320.y < 0f)) || (_e325.y > 1f)) || (_e330.w <= 0f)) {
                break;
            }
            let _e335 = uv_5;
            let _e337 = dr_valeWATER_FRAG_frag_valeZLod(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, _e335, 0f);
            sz = _e337.x;
            let _e340 = p_8;
            rz = -(_e340.z);
            let _e344 = rz;
            let _e345 = sz;
            let _e347 = rz;
            let _e348 = sz;
            let _e350 = stepLen;
            let _e353 = sz;
            if ((_e344 > _e345) && ((_e347 - _e348) < ((_e350 * 2.5f) + (_e353 * 0.06f)))) {
                {
                    hit = 1f;
                    let _e360 = uv_5;
                    huv = _e360;
                    break;
                }
            }
            let _e361 = stepLen;
            stepLen = (_e361 * 1.17f);
            let _e364 = t_1;
            let _e365 = stepLen;
            t_1 = (_e364 + _e365);
        }
        continuing {
            let _e281 = i;
            i = (_e281 + 1i);
        }
    }
    let _e367 = hit;
    if (_e367 > 0.5f) {
        {
            let _e374 = huv;
            let _e381 = huv;
            edge = (smoothstep(vec2(0f), vec2(0.06f), _e374) * (vec2(1f) - smoothstep(vec2(0.94f), vec2(1f), _e381)));
            let _e387 = huv;
            let _e389 = textureSampleLevel(drTex8, drSampler8, _e387, 0f);
            hc = _e389.xyz;
            let _e392 = t_1;
            let _e394 = dr_valeWATER_FRAG_frag_global.uHaze;
            hazeT = exp(((-(_e392) * _e394.x) * 2f));
            let _e401 = refl;
            let _e402 = refl;
            let _e403 = hc;
            let _e404 = hazeT;
            let _e407 = edge;
            let _e409 = edge;
            refl = mix(_e401, mix(_e402, _e403, vec3(_e404)), vec3((_e407.x * _e409.y)));
        }
    }
    let _e414 = N;
    let _e415 = V;
    ndv = clamp(dot(_e414, _e415), 0f, 1f);
    let _e424 = ndv;
    fres = (0.035f + (0.965f * pow((1f - _e424), 5f)));
    let _e431 = V;
    let _e432 = dr_valeWATER_FRAG_frag_global.uSunDir;
    H = normalize((_e431 + _e432));
    let _e436 = N;
    let _e437 = H;
    ndh = clamp(dot(_e436, _e437), 0f, 1f);
    let _e445 = dist_2;
    rough = (0.045f + (0.1f * clamp((_e445 / 4000f), 0f, 1f)));
    let _e454 = rough;
    let _e455 = rough;
    a2_ = (_e454 * _e455);
    let _e458 = a2_;
    let _e460 = ndh;
    let _e461 = ndh;
    let _e463 = a2_;
    let _e469 = dr_valeWATER_FRAG_frag_sq(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10, (((_e460 * _e461) * (_e463 - 1f)) + 1f));
    d_8 = (_e458 / (3.1415927f * _e469));
    let _e473 = dr_valeWATER_FRAG_frag_global.uSunColor;
    let _e474 = vis;
    let _e476 = d_8;
    let _e483 = V;
    let _e484 = H;
    let _e495 = N;
    let _e496 = dr_valeWATER_FRAG_frag_global.uSunDir;
    spec = (((((_e473 * _e474) * min(_e476, 900f)) * (0.02f + (0.98f * pow((1f - clamp(dot(_e483, _e484), 0f, 1f)), 5f)))) * clamp(dot(_e495, _e496), 0f, 1f)) * 0.25f);
    let _e505 = body;
    let _e506 = refl;
    let _e507 = fres;
    let _e510 = spec;
    col = (mix(_e505, _e506, vec3(_e507)) + _e510);
    let _e516 = thick;
    shore = (1f - smoothstep(0f, 0.55f, _e516));
    let _e520 = dr_valeWATER_FRAG_frag_vWorld_1;
    let _e525 = dr_valeWATER_FRAG_frag_global.uTime;
    let _e530 = textureSample(drTex10, drSampler10, ((_e520.xz / vec2(3.1f)) + vec2((_e525 * 0.02f))));
    foamN = _e530.w;
    let _e533 = col;
    let _e534 = light;
    let _e537 = shore;
    let _e540 = foamN;
    let _e541 = shore;
    col = mix(_e533, (_e534 * 0.55f), vec3(((_e537 * smoothstep(0.45f, 0.75f, (_e540 + (_e541 * 0.35f)))) * 0.8f)));
    let _e551 = col;
    dr_valeWATER_FRAG_frag_drColor = vec4<f32>(_e551.x, _e551.y, _e551.z, 1f);
    return;
}

fn dr_valeWATER_FRAG_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, drTex3: texture_2d<f32>, drSampler3: sampler, drTex4: texture_2d<f32>, drSampler4: sampler, drTex5: texture_2d<f32>, drSampler5: sampler, drTex6: texture_2d<f32>, drSampler6: sampler, drTex7: texture_2d<f32>, drSampler7: sampler, drTex8: texture_2d<f32>, drSampler8: sampler, drTex9: texture_2d<f32>, drTex10: texture_2d<f32>, drSampler10: sampler, drWindowXY: vec2<f32>, vWorld: vec3<f32>) -> dr_valeWATER_FRAG_frag_FragmentOutput {
    dr_valeWATER_FRAG_frag_drWindowXY_1 = drWindowXY;
    dr_valeWATER_FRAG_frag_vWorld_1 = vWorld;
    dr_valeWATER_FRAG_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, drTex3, drSampler3, drTex4, drSampler4, drTex5, drSampler5, drTex6, drSampler6, drTex7, drSampler7, drTex8, drSampler8, drTex9, drTex10, drSampler10);
    let _e101 = dr_valeWATER_FRAG_frag_drColor;
    return dr_valeWATER_FRAG_frag_FragmentOutput(_e101);
}
`},WATER_VERT:"GLOSS_VERT",WAVE_BAKE:{uniforms:[],textures:[],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeWAVE_BAKE_frag(in_vUv: vec2f) -> vec4f {
let drResult = dr_valeWAVE_BAKE_frag_main(in_vUv);
return drResult.dr_valeWAVE_BAKE_frag_drColor;
}
struct dr_valeWAVE_BAKE_frag_FragmentOutput {
    dr_valeWAVE_BAKE_frag_drColor: vec4<f32>,
}

var<private> dr_valeWAVE_BAKE_frag_vUv_1: vec2<f32>;
var<private> dr_valeWAVE_BAKE_frag_drColor: vec4<f32>;

fn dr_valeWAVE_BAKE_frag_h22_(p: vec2<f32>, per: f32) -> vec2<f32> {
    var p_1: vec2<f32>;
    var per_1: f32;
    var p3_: vec3<f32>;

    p_1 = p;
    per_1 = per;
    let _e6 = p_1;
    let _e7 = per_1;
    let _e8 = vec2(_e7);
    p_1 = (_e6 - (floor((_e6 / _e8)) * _e8));
    let _e13 = p_1;
    p3_ = fract((vec3<f32>(_e13.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e23 = p3_;
    let _e24 = p3_;
    let _e25 = p3_;
    p3_ = (_e23 + vec3(dot(_e24, (_e25.yzx + vec3(33.33f)))));
    let _e33 = p3_;
    let _e35 = p3_;
    let _e38 = p3_;
    return ((fract(((_e33.xx + _e35.yz) * _e38.zy)) * 2f) - vec2(1f));
}

fn dr_valeWAVE_BAKE_frag_gn(p_2: vec2<f32>, per_2: f32) -> f32 {
    var p_3: vec2<f32>;
    var per_3: f32;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;
    var a: f32;
    var b: f32;
    var c: f32;
    var d: f32;

    p_3 = p_2;
    per_3 = per_2;
    let _e6 = p_3;
    i = floor(_e6);
    let _e9 = p_3;
    f = fract(_e9);
    let _e12 = f;
    let _e13 = f;
    let _e15 = f;
    let _e17 = f;
    let _e18 = f;
    u = (((_e12 * _e13) * _e15) * ((_e17 * ((_e18 * 6f) - vec2(15f))) + vec2(10f)));
    let _e30 = i;
    let _e31 = per_3;
    let _e32 = dr_valeWAVE_BAKE_frag_h22_(_e30, _e31);
    let _e34 = f;
    a = dot(normalize(_e32), _e34);
    let _e37 = i;
    let _e44 = per_3;
    let _e45 = dr_valeWAVE_BAKE_frag_h22_((_e37 + vec2<f32>(1f, 0f)), _e44);
    let _e47 = f;
    b = dot(normalize(_e45), (_e47 - vec2<f32>(1f, 0f)));
    let _e56 = i;
    let _e63 = per_3;
    let _e64 = dr_valeWAVE_BAKE_frag_h22_((_e56 + vec2<f32>(0f, 1f)), _e63);
    let _e66 = f;
    c = dot(normalize(_e64), (_e66 - vec2<f32>(0f, 1f)));
    let _e75 = i;
    let _e82 = per_3;
    let _e83 = dr_valeWAVE_BAKE_frag_h22_((_e75 + vec2<f32>(1f, 1f)), _e82);
    let _e85 = f;
    d = dot(normalize(_e83), (_e85 - vec2<f32>(1f, 1f)));
    let _e94 = a;
    let _e95 = b;
    let _e96 = u;
    let _e99 = c;
    let _e100 = d;
    let _e101 = u;
    let _e104 = u;
    return mix(mix(_e94, _e95, _e96.x), mix(_e99, _e100, _e101.x), _e104.y);
}

fn dr_valeWAVE_BAKE_frag_height(uv: vec2<f32>) -> f32 {
    var uv_1: vec2<f32>;
    var h: f32 = 0f;
    var a_1: f32 = 0.5f;
    var f_1: f32 = 4f;
    var i_1: i32 = 0i;
    var n: f32;

    uv_1 = uv;
    loop {
        let _e12 = i_1;
        if !((_e12 < 6i)) {
            break;
        }
        {
            let _e19 = uv_1;
            let _e20 = f_1;
            let _e22 = i_1;
            let _e28 = f_1;
            let _e29 = dr_valeWAVE_BAKE_frag_gn(((_e19 * _e20) + vec2((f32(_e22) * 3.7f))), _e28);
            n = _e29;
            let _e31 = h;
            let _e32 = a_1;
            let _e34 = n;
            h = (_e31 + (_e32 * (1f - (abs(_e34) * 1.6f))));
            let _e41 = a_1;
            a_1 = (_e41 * 0.52f);
            let _e44 = f_1;
            f_1 = (_e44 * 2f);
        }
        continuing {
            let _e16 = i_1;
            i_1 = (_e16 + 1i);
        }
    }
    let _e47 = h;
    return _e47;
}

fn dr_valeWAVE_BAKE_frag_main_1() {
    var e: f32 = 0.001953125f;
    var hx: f32;
    var hy: f32;
    var n_1: vec3<f32>;

    let _e6 = dr_valeWAVE_BAKE_frag_vUv_1;
    let _e7 = e;
    let _e11 = dr_valeWAVE_BAKE_frag_height((_e6 + vec2<f32>(_e7, 0f)));
    let _e12 = dr_valeWAVE_BAKE_frag_vUv_1;
    let _e13 = e;
    let _e17 = dr_valeWAVE_BAKE_frag_height((_e12 - vec2<f32>(_e13, 0f)));
    hx = (_e11 - _e17);
    let _e20 = dr_valeWAVE_BAKE_frag_vUv_1;
    let _e22 = e;
    let _e25 = dr_valeWAVE_BAKE_frag_height((_e20 + vec2<f32>(0f, _e22)));
    let _e26 = dr_valeWAVE_BAKE_frag_vUv_1;
    let _e28 = e;
    let _e31 = dr_valeWAVE_BAKE_frag_height((_e26 - vec2<f32>(0f, _e28)));
    hy = (_e25 - _e31);
    let _e34 = hx;
    let _e38 = hy;
    n_1 = normalize(vec3<f32>((-(_e34) * 9f), (-(_e38) * 9f), 1f));
    let _e46 = n_1;
    let _e51 = ((_e46 * 0.5f) + vec3(0.5f));
    let _e52 = dr_valeWAVE_BAKE_frag_vUv_1;
    let _e53 = dr_valeWAVE_BAKE_frag_height(_e52);
    dr_valeWAVE_BAKE_frag_drColor = vec4<f32>(_e51.x, _e51.y, _e51.z, _e53);
    return;
}

fn dr_valeWAVE_BAKE_frag_main(vUv: vec2<f32>) -> dr_valeWAVE_BAKE_frag_FragmentOutput {
    dr_valeWAVE_BAKE_frag_vUv_1 = vUv;
    dr_valeWAVE_BAKE_frag_main_1();
    let _e7 = dr_valeWAVE_BAKE_frag_drColor;
    return dr_valeWAVE_BAKE_frag_FragmentOutput(_e7);
}
`}};var Gr=new WeakMap;function sr(n){return typeof $e[n]=="string"?$e[$e[n]]:$e[n]}function Hr(n,e,{flipY:_=!1}={}){let r=sr(n);if(!r)throw Error(`Missing native Vale pass ${n}`);let d={};for(let f of r.uniforms){let a=e[f.name];if(f.count)for(let t=0;t<f.count;t++)d[`arg_${f.name}_${t}`]=Be(a.value[t],f.type).onRenderUpdate(()=>a.value[t]);else d["arg_"+f.name]=Be(a.value,a.value?.isColor?"color":f.type).onRenderUpdate(()=>a.value)}for(let[f,a]of r.textures.entries()){let t=e[a.name];if(!t?.value)throw Error(`${n}: missing ${a.name}`);let l=a.type==="sampler3D"?c_(t.value):i_(t.value),o=(a.loadOnly?l:l.gather(0)).onRenderUpdate(()=>t.value);d["drTex"+f]=o,a.loadOnly||(d["drSampler"+f]=o)}for(let f of r.inputs)if(f.name==="drWindowXY")d.in_drWindowXY=x_(Ne.x,or.y.sub(Ne.y));else if(f.name==="vUv")d.in_vUv=_?Nr.flipY():Nr;else throw Error(`${n}: unknown fullscreen input ${f.name}`);return Gr.has(r)||Gr.set(r,S_(r.wgsl)),Gr.get(r)(d)}var D=class{constructor({fragment:e,uniforms:_={},flipY:r=!1}){this.name=e,this.uniforms=_,this.material=new dr,this.material.name="Vale "+e,this.material.depthWrite=this.material.depthTest=this.material.toneMapped=!1,this.mesh=new fr(this.material),this.flipY=r,this.mesh.onBeforeRender=()=>this.prepare()}prepare(){this.material.fragmentNode??=Hr(this.name,this.uniforms,{flipY:this.flipY})}render(e,_=null){e.setRenderTarget(_),e.render(this.mesh,this.mesh.camera)}renderRegion(e,_,r,d,f,a,t=0){_.scissor.set(r,d,f,a),_.scissorTest=!0;try{e.setRenderTarget(_,t),e.render(this.mesh,this.mesh.camera)}finally{_.scissorTest=!1}}dispose(){this.material.dispose()}};function q(n,e,_={}){return new Ye(n,e,{type:he,minFilter:K,magFilter:K,depthBuffer:!1,..._})}var vr=class{constructor(e){this.renderer=e,this.target=null,this.layer=0}setRenderTarget(e,_=0){this.target=e,this.layer=_}render(e,_){let r=this.renderer,d=r.getRenderTarget(),f=r.getActiveCubeFace(),a=r.getActiveMipmapLevel(),t=r.autoClear;try{r.autoClear=!1,r.setRenderTarget(this.target,this.layer),r.render(e,_)}finally{r.autoClear=t,r.setRenderTarget(d,f,a)}}settled(){return this.renderer.backend.device.queue.onSubmittedWorkDone()}async readRenderTargetPixelsAsync(e,_,r,d,f,a){let t=await this.renderer.readRenderTargetPixelsAsync(e,_,r,d,f);a.set(t)}};var B=`
#define PI 3.14159265359
#define TAU 6.28318530718
#define saturate(x) clamp(x, 0.0, 1.0)

float remap(float v, float a, float b, float c, float d) { return c + (v - a) / (b - a) * (d - c); }
float remap01(float v, float a, float b) { return saturate((v - a) / (b - a)); }
float sq(float x) { return x * x; }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

float hash11(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3) { p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash32(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }
vec3 hash33(vec3 p3) { p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yxx) * p3.zyx); }

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
float vnoise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y),
             mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y), u.z);
}
float fbm2(vec2 p, int oct) {
  float a = 0.5, s = 0.0, n = 0.0;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < oct; i++) { s += a * vnoise(p); n += a; p = r * p * 2.03 + 17.1; a *= 0.5; }
  return s / n;
}
float fbm3(vec3 p, int oct) {
  float a = 0.5, s = 0.0, n = 0.0;
  for (int i = 0; i < oct; i++) { s += a * vnoise3(p); n += a; p = p * 2.02 + vec3(11.3, 5.7, 3.1); a *= 0.5; }
  return s / n;
}
// Interleaved gradient noise: good per-pixel dither for ray-march offsets.
float ign(vec2 px) { return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }

vec3 srgbToLinear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 linearToSrgb(vec3 c) { c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
`,W=`
const float SKY_POW = 1.7;
vec2 dirToSky(vec3 d) {
  float e = asin(clamp(d.y, -1.0, 1.0)) / 1.5707963;
  float t = sign(e) * pow(abs(e), 1.0 / SKY_POW);
  return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, t * 0.5 + 0.5);
}
vec3 skyToDir(vec2 uv) {
  float t = uv.y * 2.0 - 1.0;
  float e = sign(t) * pow(abs(t), SKY_POW) * 1.5707963;
  float a = (uv.x - 0.5) * 6.2831853;
  return vec3(cos(e) * cos(a), sin(e), cos(e) * sin(a));
}
`,xe=`
const float RG = 6360.0e3;
const float RT = 6460.0e3;
const vec3 BETA_R = vec3(5.802e-6, 13.558e-6, 33.1e-6);
const float BETA_M = 3.996e-6;
const float BETA_M_EXT = 4.44e-6;
const vec3 BETA_O = vec3(0.650e-6, 1.881e-6, 0.085e-6);
const float H_R = 8000.0;
const float H_M = 1200.0;

vec2 raySphere(vec3 ro, vec3 rd, float r) {
  float b = dot(ro, rd), c = dot(ro, ro) - r * r, d = b * b - c;
  if (d < 0.0) return vec2(1e20, -1e20);
  d = sqrt(d);
  return vec2(-b - d, -b + d);
}
vec3 atmoDensity(float h) {
  h = max(h, 0.0);
  return vec3(exp(-h / H_R), exp(-h / H_M), max(0.0, 1.0 - abs(h - 25000.0) / 15000.0));
}
vec3 atmoExtinction(vec3 od) { return BETA_R * od.x + BETA_M_EXT * od.y + BETA_O * od.z; }

// Optical depth from p toward the sun, with samples packed near p where the air is dense.
vec3 sunOpticalDepth(vec3 p, vec3 L) {
  float tTop = raySphere(p, L, RT).y;
  vec3 od = vec3(0.0);
  float prev = 0.0;
  for (int i = 1; i <= 8; i++) {
    float f = float(i) / 8.0;
    float t = tTop * f * f;
    vec3 q = p + L * (0.5 * (t + prev));
    od += atmoDensity(length(q) - RG) * (t - prev);
    prev = t;
  }
  return od;
}
float phaseR(float mu) { return 0.0596831 * (1.0 + mu * mu); }
float phaseHG(float mu, float g) { float g2 = g * g; return 0.0795775 * (1.0 - g2) / pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5); }
`;var _t=new Re(-1,1,1,-1,0,1);var E_=`
uniform vec3 uSunDir;
uniform vec3 uSunE;
uniform float uTurbidity;
vec3 sunTransmittance(vec3 p) {
  vec3 od = sunOpticalDepth(p, uSunDir);
  od.y *= uTurbidity;
  // Earth shadow: the sun is gone once the ray toward it dips below the horizon.
  vec2 g = raySphere(p, uSunDir, RG - 200.0);
  float vis = (g.x > 0.0 && g.x < 1e19) ? 0.0 : 1.0;
  return exp(-atmoExtinction(od)) * vis;
}`,na=`
${B}
${W}
${xe}
${E_}
uniform float uMs;
uniform float uCamAlt;
uniform vec3 uAmbTop;
uniform vec3 uGroundAlbedo;
void main() {
  vec3 rd = skyToDir(vUv);
  vec3 ro = vec3(0.0, RG + uCamAlt, 0.0);
  vec2 tg = raySphere(ro, rd, RG);
  bool ground = tg.x > 0.0 && tg.x < 1e19;
  float tEnd = ground ? tg.x : raySphere(ro, rd, RT).y;
  float mu = dot(rd, uSunDir);
  float pr = phaseR(mu);
  float pm = mix(phaseHG(mu, 0.80), phaseHG(mu, 0.35), 0.35);
  vec3 od = vec3(0.0), sum = vec3(0.0);
  vec3 softL = normalize(uSunDir + vec3(0.0, 0.32, 0.0));
  float prev = 0.0;
  const int N = 24;
  for (int i = 1; i <= N; i++) {
    float f = float(i) / float(N);
    float t = tEnd * f * f;
    float dt = t - prev;
    vec3 p = ro + rd * (0.5 * (t + prev));
    vec3 d = atmoDensity(length(p) - RG);
    d.y *= uTurbidity;
    od += d * dt * 0.5;
    vec3 tv = exp(-atmoExtinction(od));
    vec3 ts = sunTransmittance(p);
    vec3 odSoft = sunOpticalDepth(p, softL);
    odSoft.y *= uTurbidity;
    vec3 tsSoft = exp(-atmoExtinction(odSoft));
    vec3 scatR = BETA_R * d.x, scatM = vec3(BETA_M * d.y);
    // Single scattering plus a soft isotropic fill standing in for multiple scattering.
    sum += tv * dt * uSunE * (ts * (scatR * pr + scatM * pm) + tsSoft * (scatR + scatM) * uMs * 0.0795775);
    od += d * dt * 0.5;
    prev = t;
  }
  if (ground) {
    // A plausible lit ground below the horizon so reflections and bounce light see something.
    vec3 gp = ro + rd * tg.x;
    vec3 irr = uSunE * sunTransmittance(gp + normalize(gp) * 30.0) * max(uSunDir.y, 0.0) + uAmbTop * 2.2;
    sum += exp(-atmoExtinction(od)) * uGroundAlbedo * irr / PI;
  }
  outColor = vec4(max(sum, 0.0), 1.0);
}`,y_=`
const float CLOUD_POW = 1.7;
vec2 dirToCloudUv(vec3 d) {
  float e = asin(clamp(d.y, 0.0, 1.0)) / 1.5707963;
  return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, pow(e, 1.0 / CLOUD_POW));
}
vec3 cloudUvToDir(vec2 uv) {
  float e = pow(uv.y, CLOUD_POW) * 1.5707963;
  float a = (uv.x - 0.5) * 6.2831853;
  return vec3(cos(e) * cos(a), sin(e), cos(e) * sin(a));
}`,la=`
${B}
${W}
${xe}
${E_}
${y_}
uniform float uCamAlt;
uniform float uCloudTime;
uniform vec2 uWind;
uniform float uCoverage;
uniform float uDensity;
uniform float uSeed;
uniform vec3 uAmbTop;
uniform vec3 uAmbBottom;
uniform sampler3D uNoiseBase;
uniform sampler3D uNoiseDetail;
uniform sampler2D uWeather;
uniform sampler2D uAtmo;
uniform int uSteps;
uniform vec3 uCloudTint;     // colour of the sunlight that reaches the clouds, relative to physical

const float CLOUD_BOTTOM = 2300.0;
const float CLOUD_TOP = 5200.0;
const float INV_2R = 0.5 / 6360.0e3;

float altOf(vec3 p) { return p.y + dot(p.xz, p.xz) * INV_2R; }

float shellT(vec3 rd, float h) {
  float a = (1.0 - rd.y * rd.y) * INV_2R, c = uCamAlt - h;
  if (a < 1e-12) return -c / max(rd.y, 1e-5);
  return (-rd.y + sqrt(max(rd.y * rd.y - 4.0 * a * c, 0.0))) / (2.0 * a);
}

float cloudDensity(vec3 p, bool detail) {
  float h = (altOf(p) - CLOUD_BOTTOM) / (CLOUD_TOP - CLOUD_BOTTOM);
  if (h <= 0.0 || h >= 1.0) return 0.0;
  vec3 wp = vec3(p.x + uWind.x * uCloudTime, p.y, p.z + uWind.y * uCloudTime);
  vec2 w = textureLod(uWeather, wp.xz / 104000.0, 0.0).rg;
  float cov = saturate((w.r - (1.0 - uCoverage)) / uCoverage);
  // The sky opens around the sun: only thin veils remain there, so the disc and its glow
  // break through a gap whose edges catch the light.
  float cs = dot(normalize(vec3(p.x, p.y - uCamAlt, p.z)), uSunDir);
  cov *= mix(0.25, 1.0, 1.0 - smoothstep(0.982, 0.9972, cs));
  if (cov <= 0.01) return 0.0;
  float topH = mix(0.28, 1.0, smoothstep(0.2, 0.85, cov) * (0.55 + 0.45 * w.g));
  float hg = smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(topH * 0.5, topH, h));
  float base = textureLod(uNoiseBase, wp * (1.0 / 8200.0), 0.0).r * hg;
  float d = saturate((base - (1.0 - cov)) / cov) * cov;
  if (d <= 0.0) return 0.0;
  if (detail) {
    float hf = textureLod(uNoiseDetail, wp * (1.0 / 1500.0) + vec3(uCloudTime * 0.004), 0.0).r;
    float m = mix(hf, 1.0 - hf, saturate(h * 5.0));
    d = saturate((d - m * 0.36) / (1.0 - m * 0.36));
  }
  return d * uDensity;
}

void main() {
  vec3 rd = cloudUvToDir(vUv);
  vec3 ro = vec3(0.0, uCamAlt, 0.0);
  float t0 = shellT(rd, CLOUD_BOTTOM), t1 = min(shellT(rd, CLOUD_TOP), 240000.0);
  vec3 sky = textureLod(uAtmo, dirToSky(rd), 0.0).rgb;
  float jitter = ign(gl_FragCoord.xy + uSeed);
  float mu = dot(rd, uSunDir);
  float phase = mix(phaseHG(mu, 0.78), phaseHG(mu, -0.25), 0.42) + 0.05 * phaseHG(mu, 0.97);
  // Sun colour at cloud altitude, evaluated once per pixel.
  vec3 pMid = ro + rd * (0.5 * (t0 + t1));
  vec3 sunC = uSunE * sunTransmittance(vec3(0.0, RG + altOf(pMid), 0.0)) * uCloudTint;

  float T = 1.0, wsum = 0.0, dist = 0.0;
  vec3 L = vec3(0.0);
  if (t1 > t0) {
    float dt = (t1 - t0) / float(uSteps);
    for (int i = 0; i < 96; i++) {
      if (i >= uSteps || T < 0.015) break;
      float t = t0 + (float(i) + jitter) * dt;
      vec3 p = ro + rd * t;
      float d = cloudDensity(p, true);
      if (d > 0.0) {
        float h = saturate((altOf(p) - CLOUD_BOTTOM) / (CLOUD_TOP - CLOUD_BOTTOM));
        // Three widening taps toward the sun approximate the self-shadowing integral.
        float od = cloudDensity(p + uSunDir * 150.0, false) * 300.0
                 + cloudDensity(p + uSunDir * 620.0, false) * 800.0
                 + cloudDensity(p + uSunDir * 1900.0, false) * 1900.0;
        float tl = max(exp(-od), 0.62 * exp(-od * 0.22));
        float powder = 1.0 - exp(-d * 190.0);
        vec3 amb = mix(uAmbBottom, uAmbTop, sqrt(h));
        // Thick cloud is dominated by multiple scattering, which is close to isotropic, so
        // blend the single-scatter phase toward 1/(4 pi) and keep the forward peak on top.
        float phaseEff = mix(phase, 0.0796, 0.56) + 0.4 * phase * tl;
        vec3 S = (sunC * tl * phaseEff * mix(1.0, powder, 0.5) * PI + amb) * d;
        float e = exp(-d * dt);
        L += T * (S - S * e) / max(d, 1e-6);
        wsum += T * (1.0 - e);
        dist += T * (1.0 - e) * t;
        T *= e;
      }
    }
  }
  dist = wsum > 0.0 ? dist / wsum : 0.0;
  float a = 1.0 - T;

  // High cirrus: a thin streaked sheet that catches the warm light.
  float ts = shellT(rd, 9500.0);
  vec3 pc = ro + rd * ts;
  vec2 q = (pc.xz + uWind * uCloudTime * 2.2) / 9000.0;
  q = mat2(0.86, 0.5, -0.5, 0.86) * q;
  float streak = fbm2(vec2(q.x * 0.55, q.y * 3.4) + fbm2(q * 1.3, 3) * 1.6, 5);
  float cover = fbm2(q * 0.35 + 4.2, 3);
  float ca = smoothstep(0.5, 0.82, streak) * smoothstep(0.42, 0.7, cover) * 0.5 * smoothstep(0.004, 0.06, rd.y);
  vec3 sunHi = uSunE * sunTransmittance(vec3(0.0, RG + 9500.0, 0.0));
  vec3 cc = (sunHi * (0.11 + 0.9 * phaseHG(mu, 0.7)) + uAmbTop * 0.9) * ca;
  vec3 cAer = exp(-ts * vec3(0.6e-5, 0.9e-5, 1.5e-5));
  cc = mix(sky * ca, cc, cAer);

  // Aerial perspective: distant clouds dissolve into the sky colour behind them.
  vec3 aer = exp(-dist * vec3(0.9e-5, 1.25e-5, 2.0e-5));
  vec3 cl = mix(sky * a, L, aer);
  // Composite cirrus behind the cumulus. Output is premultiplied radiance plus opacity.
  outColor = vec4(max(cl + cc * (1.0 - a), 0.0), 1.0 - (1.0 - a) * (1.0 - ca));
}`;var j=`
${y_}
uniform sampler2D uSkyAtmo;
uniform sampler2D uCloudA;
uniform sampler2D uCloudB;
uniform float uCloudMix;
uniform sampler2D uSkyEnv;
vec4 sampleClouds(vec3 d) {
  if (d.y <= 0.0) return vec4(0.0);
  vec2 uv = dirToCloudUv(d);
  return mix(textureLod(uCloudA, uv, 0.0), textureLod(uCloudB, uv, 0.0), uCloudMix);
}
// B-spline lookup in four bilinear taps: hides the texel grid when the sky is magnified.
uniform vec2 uCloudRes;
vec4 cubicTap(sampler2D tex, vec2 uv) {
  vec2 st = uv * uCloudRes - 0.5, i = floor(st), f = st - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (i - 0.5 + w1 / g0) / uCloudRes, h1 = (i + 1.5 + w3 / g1) / uCloudRes;
  return (textureLod(tex, vec2(h0.x, h0.y), 0.0) * g0.x + textureLod(tex, vec2(h1.x, h0.y), 0.0) * g1.x) * g0.y
       + (textureLod(tex, vec2(h0.x, h1.y), 0.0) * g0.x + textureLod(tex, vec2(h1.x, h1.y), 0.0) * g1.x) * g1.y;
}
vec4 sampleCloudsSmooth(vec3 d) {
  if (d.y <= 0.0) return vec4(0.0);
  vec2 uv = dirToCloudUv(d);
  return mix(cubicTap(uCloudA, uv), cubicTap(uCloudB, uv), uCloudMix);
}
// rgb = sky radiance, a = how much of the sun disc survives the clouds.
vec4 sampleSkySmooth(vec3 d) {
  vec3 atmo = textureLod(uSkyAtmo, dirToSky(d), 0.0).rgb;
  vec4 c = sampleCloudsSmooth(d);
  return vec4(atmo * (1.0 - c.a) + c.rgb, 1.0 - c.a);
}
vec4 sampleSky(vec3 d) {
  vec3 atmo = textureLod(uSkyAtmo, dirToSky(d), 0.0).rgb;
  vec4 c = sampleClouds(d);
  return vec4(atmo * (1.0 - c.a) + c.rgb, 1.0 - c.a);
}
vec3 sampleEnv(vec3 d, float lod) { return textureLod(uSkyEnv, dirToSky(d), lod).rgb; }
`,da=`
${B}
${W}
${j}
void main() {
  outColor = vec4(min(sampleSky(skyToDir(vUv)).rgb, vec3(60.0)), 1.0);
}`,h_=636e4,R_=646e4,tt=[5802e-9,13558e-9,331e-7],at=444e-8,nt=[65e-8,1881e-9,85e-9];function lt(n,e,_){let r=h_+n,d=r*e[1],f=r*r-R_*R_,a=-d+Math.sqrt(d*d-f),t=0,l=0,o=0,v=0,s=48;for(let m=1;m<=s;m++){let u=m/s,p=a*u*u,x=.5*(p+v),S=Math.max(0,Math.hypot(e[0]*x,r+e[1]*x,e[2]*x)-h_);t+=Math.exp(-S/8e3)*(p-v),l+=Math.exp(-S/1200)*(p-v)*_,o+=Math.max(0,1-Math.abs(S-25e3)/15e3)*(p-v),v=p}return[0,1,2].map(m=>Math.exp(-(tt[m]*t+at*l+nt[m]*o)))}var Ge=class{constructor(e,_={}){this.renderer=e,this.cloudW=_.cloudWidth??1024,this.cloudH=_.cloudHeight??256,this.tile=_.tile??32,this.tilesPerFrame=_.tilesPerFrame??1,this.fadeSeconds=_.fadeSeconds??4,this.sunDir=new C(1,.15,.3).normalize(),this.sunIrradiance=new C(1,.97,.93).multiplyScalar(22),this.turbidity=2.6,this.cloudTime=2600,this.windSpeed=1,this.sunColor=new t_,this.sh=Array.from({length:9},()=>new C),this.atmo=q(1024,512),this.atmo.texture.wrapS=ne;let r=()=>{let f=q(this.cloudW,this.cloudH);return f.texture.wrapS=ne,f};this.cloudFront=r(),this.cloudBack=r(),this.cloudRaw=r(),this.env=q(256,128,{generateMipmaps:!0,minFilter:pe}),this.env.texture.wrapS=ne,this.tiny=q(32,16,{type:te,minFilter:$,magFilter:$}),this.mix=1,this.cursor=0,this.ready=!1,this._sweep=0,this._bakeTarget=null,this._makeNoise();let d={uSunDir:{value:this.sunDir},uSunE:{value:this.sunIrradiance},uTurbidity:{value:this.turbidity}};this.ambTop=new C(.16,.24,.42),this.ambBottom=new C(.2,.17,.2),this.atmoBake=new D({fragment:"ATMO_BAKE",uniforms:{...d,uMs:{value:1.25},uCamAlt:{value:350},uAmbTop:{value:this.ambTop},uGroundAlbedo:{value:new C(.1,.12,.07)}}}),this.cloudBake=new D({fragment:"CLOUD_BAKE",uniforms:{...d,uCamAlt:{value:350},uCloudTime:{value:0},uWind:{value:new I(14,5)},uCoverage:{value:.58},uDensity:{value:.045},uSeed:{value:0},uSteps:{value:_.cloudSteps??44},uCloudTint:{value:new C(1.45,1,.66)},uAmbTop:{value:this.ambTop},uAmbBottom:{value:this.ambBottom},uNoiseBase:{value:this.noiseBase.texture},uNoiseDetail:{value:this.noiseDetail.texture},uWeather:{value:this.weather.texture},uAtmo:{value:this.atmo.texture}}}),this.cloudFilter=new D({fragment:"CLOUD_FILTER",uniforms:{uSrc:{value:this.cloudRaw.texture},uTexel:{value:new I(1/this.cloudW,1/this.cloudH)}}}),this.uniforms={uSkyAtmo:{value:this.atmo.texture},uCloudA:{value:this.cloudFront.texture},uCloudB:{value:this.cloudBack.texture},uCloudMix:{value:1},uCloudRes:{value:new I(this.cloudW,this.cloudH)},uSkyEnv:{value:this.env.texture}},this.resolve=new D({fragment:"RESOLVE",uniforms:this.uniforms}),this.setSun(_.azimuthDeg??16,_.elevationDeg??9)}_makeNoise(){let e=this.renderer,_=new D({fragment:"NOISE_GEN",uniforms:{uSlice:{value:0},uMode:{value:0}}}),r=(d,f)=>{let a=new f_(d,d,d,{depthBuffer:!1}),t=a.texture;t.format=Me,t.type=X,t.minFilter=t.magFilter=K,t.wrapS=t.wrapT=t.wrapR=ne,t.generateMipmaps=!1,_.uniforms.uMode.value=f;for(let l=0;l<d;l++)_.uniforms.uSlice.value=(l+.5)/d,e.setRenderTarget(a,l),e.render(_.mesh,_t);return a};this.noiseBase=r(64,0),this.noiseDetail=r(32,1),this.weather=new le(512,512,{depthBuffer:!1,format:Me,type:X}),this.weather.texture.wrapS=this.weather.texture.wrapT=ne,_.uniforms.uMode.value=2,_.render(e,this.weather),_.dispose(),e.setRenderTarget(null)}setSun(e,_){let r=je.degToRad(e),d=je.degToRad(_);this.sunDir.set(Math.cos(d)*Math.cos(r),Math.sin(d),Math.cos(d)*Math.sin(r));let f=lt(350,this.sunDir.toArray(),this.turbidity),a=[this.sunIrradiance.x*f[0],this.sunIrradiance.y*f[1],this.sunIrradiance.z*f[2]],t=.2126*a[0]+.7152*a[1]+.0722*a[2],l=this.sunWarmth??.6,o=this.sunBoost??1.25;this.sunColor.setRGB(t+(a[0]-t)*l,t+(a[1]-t)*l,t+(a[2]-t)*l).multiplyScalar(o),this.invalidate()}invalidate(){this.ready=!1}setCloudQuality(e,_=44){let r=e/4;if(this.cloudBake.uniforms.uSteps.value=_,e!==this.cloudW){this.cloudW=e,this.cloudH=r;for(let d of[this.cloudFront,this.cloudBack,this.cloudRaw])d.setSize(e,r);this.cloudFilter.uniforms.uTexel.value.set(1/e,1/r),this.uniforms.uCloudRes.value.set(e,r),this._bakeTarget=null,this.mix=1,this.invalidate()}}_bakeAtmosphere(){for(let e=0;e<512;e+=128)for(let _=0;_<1024;_+=128)this.atmoBake.renderRegion(this.renderer,this.atmo,_,e,128,128)}_bakeCloudTiles(e){let _=Math.ceil(this.cloudW/this.tile),r=Math.ceil(this.cloudH/this.tile),d=_*r;for(let f=0;f<e&&this.cursor<d;f++,this.cursor++){let a=this.cursor%_,t=Math.floor(this.cursor/_);this.cloudBake.renderRegion(this.renderer,this._bakeTarget,a*this.tile,t*this.tile,this.tile,this.tile)}return this.cursor>=d}_startSweep(e){this._bakeTarget=this.cloudRaw,this.cloudBake.uniforms.uCloudTime.value=e,this.cloudBake.uniforms.uSeed.value=this._sweep%16*7.31,this.cursor=0}_finishSweep(e){this.cloudFilter.render(this.renderer,this.cloudBack),[this.cloudFront,this.cloudBack]=[this.cloudBack,this.cloudFront],this.uniforms.uCloudA.value=this.cloudBack.texture,this.uniforms.uCloudB.value=this.cloudFront.texture,this.mix=e?1:0,this._sweep++,this._bakeTarget=null,this._needSH=!0}async bakeFull(e){this._bakeAtmosphere();for(let _=0;_<2;_++){this._startSweep(this.cloudTime),e?.throwIfAborted();for(let r=0;r<this.cloudH;r+=32){for(let d=0;d<this.cloudW;d+=512)this.cloudBake.renderRegion(this.renderer,this._bakeTarget,d,r,Math.min(512,this.cloudW-d),Math.min(32,this.cloudH-r));(r+32)%128===0&&(await this.renderer.settled(),e?.throwIfAborted())}this._finishSweep(!0),this.uniforms.uCloudMix.value=1,this.resolve.render(this.renderer,this.env),await this._computeSH()}this._needSH=!1,this.ready=!0}update(e){if(this.cloudTime+=e*this.windSpeed,!this.ready)throw Error("Vale sky bake pending");this.mix<1?this.mix=Math.min(1,this.mix+e/this.fadeSeconds):(this._bakeTarget||this._startSweep(this.cloudTime+this.fadeSeconds*this.windSpeed),this.tilesPerFrame>0&&this._bakeCloudTiles(this.tilesPerFrame)&&this._finishSweep(!1)),this.uniforms.uCloudMix.value=this.mix,this.resolve.render(this.renderer,this.env),this._needSH&&this.mix>=1&&(this._needSH=!1,this._computeSHAsync())}_computeSHAsync(){this.resolve.render(this.renderer,this.tiny);let r=new Float32Array(512*4);this.renderer.readRenderTargetPixelsAsync(this.tiny,0,0,32,16,r).then(()=>this._projectSH(r)).catch(()=>{})}async _computeSH(){this.resolve.render(this.renderer,this.tiny);let r=new Float32Array(512*4);await this.renderer.readRenderTargetPixelsAsync(this.tiny,0,0,32,16,r),this._projectSH(r)}_projectSH(e){let d=this.sh;for(let s of d)s.set(0,0,0);let f=0,a=1.7;for(let s=0;s<16;s++){let m=(s+.5)/16*2-1,u=Math.sign(m)*Math.pow(Math.abs(m),a)*Math.PI*.5,p=Math.cos(u)*a*Math.pow(Math.abs(m),a-1);for(let x=0;x<32;x++){let S=((x+.5)/32-.5)*Math.PI*2,i=Math.cos(u)*Math.cos(S),c=Math.sin(u),T=Math.cos(u)*Math.sin(S),h=(s*32+x)*4,A=Math.min(e[h],40),y=Math.min(e[h+1],40),b=Math.min(e[h+2],40),E=A_(i,c,T);for(let R=0;R<9;R++)d[R].x+=A*E[R]*p,d[R].y+=y*E[R]*p,d[R].z+=b*E[R]*p;f+=p}}let t=4*Math.PI/f,l=[1,2/3,2/3,2/3,.25,.25,.25,.25,.25];for(let s=0;s<9;s++)d[s].multiplyScalar(t*l[s]);let o=this.evalSH(0,1,0),v=this.evalSH(0,-1,0);this.ambTop.copy(o).multiplyScalar(.6),this.ambBottom.copy(v).multiplyScalar(.55).addScaledVector(o,.18)}evalSH(e,_,r){let d=A_(e,_,r),f=new C;for(let a=0;a<9;a++)f.addScaledVector(this.sh[a],d[a]);return f}};function A_(n,e,_){return[.282095,.488603*e,.488603*_,.488603*n,1.092548*n*e,1.092548*e*_,.315392*(3*_*_-1),1.092548*n*_,.546274*(n*n-e*e)]}var re=`
uniform vec3 uSH[9];
vec3 shIrradiance(vec3 n) {
  return max(uSH[0] * 0.282095 + uSH[1] * (0.488603 * n.y) + uSH[2] * (0.488603 * n.z) + uSH[3] * (0.488603 * n.x)
    + uSH[4] * (1.092548 * n.x * n.y) + uSH[5] * (1.092548 * n.y * n.z) + uSH[6] * (0.315392 * (3.0 * n.z * n.z - 1.0))
    + uSH[7] * (1.092548 * n.x * n.z) + uSH[8] * (0.546274 * (n.x * n.x - n.y * n.y)), vec3(0.0));
}`;var Xe=`
uniform mat4 uProjInv;
uniform mat4 uCamWorld;
uniform vec3 uCamPos;
#ifdef REVERSED_DEPTH
  bool isSky(float d) { return d <= 0.0; }
  vec3 viewPosFromDepth(vec2 uv, float d) { vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d, 1.0); return v.xyz / v.w; }
#else
  bool isSky(float d) { return d >= 1.0; }
  vec3 viewPosFromDepth(vec2 uv, float d) { vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
#endif
vec3 worldFromView(vec3 v) { return (uCamWorld * vec4(v, 1.0)).xyz; }
`,Je=`
uniform vec4 uHaze;   // x: extinction at sea level (1/m), y: scale height (m), z: sun glow, w: unused
uniform vec4 uMist;   // x: extinction at the lake surface, y: scale height, z: base height, w: unused
float fogOpticalDepth(float beta, float H, float h0, float h1, float dist) {
  float dh = h1 - h0;
  float a = exp(-max(h0, -200.0) / H), b = exp(-max(h1, -200.0) / H);
  float avg = abs(dh) > 0.05 ? (a - b) * H / dh : a;
  return beta * avg * dist;
}
// Returns in-scattered light in rgb and transmittance in a for a view ray segment.
vec4 fogBetween(vec3 ro, vec3 rd, float dist, vec3 sunDir, vec3 sunColor) {
  vec3 p1 = ro + rd * dist;
  float odH = fogOpticalDepth(uHaze.x, uHaze.y, ro.y, p1.y, dist);
  float odM = fogOpticalDepth(uMist.x, uMist.y, ro.y - uMist.z, p1.y - uMist.z, dist);
  float mu = dot(rd, sunDir);
  // Haze takes the colour of the sky at the horizon in this direction, plus a forward glow.
  vec3 hdir = normalize(vec3(rd.x, 0.05 + max(rd.y, 0.0) * 0.35, rd.z));
  vec3 hazeCol = sampleEnv(hdir, 1.0) + sunColor * uHaze.z * phaseHG(mu, 0.72);
  vec3 mistCol = shIrradiance(vec3(0.0, 1.0, 0.0)) * 0.9 + sunColor * (0.035 + 0.5 * uHaze.z * phaseHG(mu, 0.6));
  float od = odH + odM;
  float T = exp(-od);
  vec3 col = (hazeCol * odH + mistCol * odM) / max(od, 1e-6);
  return vec4(col * (1.0 - T), T);
}
`,dt=`
${B}
${W}
${xe}
${j}
${re}
${Xe}
${Je}
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform sampler2D uVol;
uniform sampler2D uAo;
uniform float uAoStrength;
uniform vec3 uVolInfo;     // x: enabled, y: march distance, z: unused
uniform vec4 uMute[8];     // xz centre, radius, strength: where the land has fallen silent
uniform vec4 uHero;        // xyz, radius: the hero keeps a small island of colour about him (radius 0: off)
uniform float uTimeF;
uniform vec2 uVolSize;
uniform vec3 uSunDir;
uniform vec3 uSunColor;

float viewDist(vec2 uv) {
  float d = textureLod(uDepth, uv, 0.0).r;
  return isSky(d) ? 1.0e5 : length(viewPosFromDepth(uv, d));
}
// Depth-aware upsample of the quarter-resolution volumetrics so shafts do not bleed
// across silhouettes.
vec4 volumetric(float dist) {
  vec2 p = vUv * uVolSize - 0.5;
  vec2 base = floor(p), f = p - base;
  vec4 acc = vec4(0.0); float wsum = 0.0;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    vec2 o = vec2(float(i), float(j));
    vec2 uv = (base + o + 0.5) / uVolSize;
    float w = (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y);
    float dd = min(viewDist(uv), uVolInfo.y), dc = min(dist, uVolInfo.y);
    w *= 1.0 / (1.0 + abs(dd - dc) * 40.0 / max(dc, 1.0));
    acc += textureLod(uVol, uv, 0.0) * w; wsum += w;
  }
  return acc / max(wsum, 1e-5);
}
void main() {
  vec3 col = texture(uColor, vUv).rgb;
  float d = texture(uDepth, vUv).r;
  bool sky = isSky(d);
  vec3 vp = viewPosFromDepth(vUv, sky ? 0.5 : d);
  float dist = sky ? 1.0e5 : length(vp);
  vec3 rd = normalize(worldFromView(vp) - uCamPos);
  if (!sky && uAoStrength > 0.0) {
    // Contact shadows from the half-resolution occlusion buffer; bright sunlit surfaces keep
    // most of their light so only the ambient part is really darkened.
    float ao = texture(uAo, vUv).r;
    col *= mix(1.0, ao, uAoStrength * (1.0 - 0.45 * saturate(luma(col) * 0.6)));
  }
  if (!sky) {
    // Silence drains the colour out of the world; a thin warm rim marks its edge.
    vec3 wp = uCamPos + rd * dist;
    // Whoever carries the last note is never quite inside the silence: colour holds within
    // a few steps of him, on his clothes, on the paving at his feet, on whatever closes in.
    float hd = distance(wp, uHero.xyz), keep = uHero.w > 0.0 ? 1.0 - smoothstep(uHero.w * 0.4, uHero.w, hd + (vnoise(wp.xz * 1.7 + uTimeF * 0.3) - 0.5) * 0.5) : 0.0;
    for (int i = 0; i < 8; i++) {
      if (uMute[i].w <= 0.001) continue;
      float d = distance(wp.xz, uMute[i].xy) + (vnoise(wp.xz * 0.21) - 0.5) * 7.0 + sin(uTimeF * 0.7 + wp.x * 0.05) * 0.8;
      float m = (1.0 - smoothstep(uMute[i].z - 5.0, uMute[i].z, d)) * uMute[i].w * (1.0 - keep);
      float g = luma(col);
      // Not plain grey: a cold duotone, indigo in the shade and silver where light still falls.
      vec3 duo = mix(vec3(0.6, 0.67, 0.96), vec3(0.95, 0.97, 1.0), smoothstep(0.0, 1.4, g)) * g * 1.12;
      // Light itself is not drained: sparks, the blade and the waves of the Cantor's craft keep
      // their colour inside the silence, which is what makes them read as the cure for it.
      col = mix(col, duo, m * 0.92 * (1.0 - smoothstep(2.5, 8.0, g)));
      float rim = exp(-sq((d - uMute[i].z) / 1.6)) * uMute[i].w;
      col += vec3(1.0, 0.72, 0.35) * rim * (0.05 + g * 0.5);
    }
  }
  if (uVolInfo.x > 0.5) {
    vec4 v = volumetric(dist);
    vec4 far = vec4(0.0, 0.0, 0.0, 1.0);
    if (!sky && dist > uVolInfo.y) far = fogBetween(uCamPos + rd * uVolInfo.y, rd, dist - uVolInfo.y, uSunDir, uSunColor);
    col = col * v.a * far.a + v.rgb + v.a * far.rgb;
  } else if (!sky) {
    vec4 f = fogBetween(uCamPos, rd, dist, uSunDir, uSunColor);
    col = col * f.a + f.rgb;
  }
  outColor = vec4(col, 1.0);
}`,ft=`
${B}
${Xe}
uniform sampler2D uCurrent;
uniform sampler2D uHistory;
uniform sampler2D uDepth;
uniform mat4 uPrevViewProj;
uniform vec2 uJitter;        // this frame's jitter in uv units
uniform vec2 uRenderSize;
uniform vec2 uOutSize;
uniform float uBlend;
uniform float uReset;

vec3 toYCoCg(vec3 c) { return vec3(0.25 * c.r + 0.5 * c.g + 0.25 * c.b, 0.5 * c.r - 0.5 * c.b, -0.25 * c.r + 0.5 * c.g - 0.25 * c.b); }
vec3 fromYCoCg(vec3 c) { return vec3(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }
// Tonemapped space keeps bright pixels from dominating the neighbourhood statistics.
vec3 squash(vec3 c) { return c / (1.0 + luma(c)); }
vec3 expand(vec3 c) { return c / max(1.0 - luma(c), 1e-4); }

vec3 historyCatmullRom(vec2 uv) {
  vec2 pos = uv * uOutSize;
  vec2 tc = floor(pos - 0.5) + 0.5;
  vec2 f = pos - tc;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (tc - 1.0) / uOutSize, t3 = (tc + 2.0) / uOutSize, t12 = (tc + w2 / w12) / uOutSize;
  vec3 c = textureLod(uHistory, vec2(t12.x, t0.y), 0.0).rgb * (w12.x * w0.y)
         + textureLod(uHistory, vec2(t0.x, t12.y), 0.0).rgb * (w0.x * w12.y)
         + textureLod(uHistory, vec2(t12.x, t12.y), 0.0).rgb * (w12.x * w12.y)
         + textureLod(uHistory, vec2(t3.x, t12.y), 0.0).rgb * (w3.x * w12.y)
         + textureLod(uHistory, vec2(t12.x, t3.y), 0.0).rgb * (w12.x * w3.y);
  float wsum = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y;
  return max(c / wsum, 0.0);
}

void main() {
  vec2 texel = 1.0 / uRenderSize;
  // The jittered frame is the stable image shifted by uJitter, so look it up there.
  vec2 cuv = vUv + uJitter;

  // Neighbourhood statistics and the closest depth in a 3x3 for sharper edges.
  vec3 m1 = vec3(0.0), m2 = vec3(0.0), cur = vec3(0.0);
  float bestD = -1.0; vec2 bestUv = cuv;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y)) * texel;
    vec3 c = toYCoCg(squash(textureLod(uCurrent, cuv + o, 0.0).rgb));
    m1 += c; m2 += c * c;
    if (x == 0 && y == 0) cur = c;
    float d = textureLod(uDepth, cuv + o, 0.0).r;
#ifdef REVERSED_DEPTH
    if (d > bestD) { bestD = d; bestUv = cuv + o; }
#else
    if (bestD < 0.0 || d < bestD) { bestD = d; bestUv = cuv + o; }
#endif
  }
  m1 /= 9.0; m2 /= 9.0;
  vec3 sigma = sqrt(max(m2 - m1 * m1, 0.0));

  // Reproject with camera motion only.
  vec2 huv = vUv;
  if (!isSky(bestD)) {
    vec3 wp = worldFromView(viewPosFromDepth(bestUv, bestD));
    vec4 pc = uPrevViewProj * vec4(wp, 1.0);
    huv = vUv + (pc.xy / pc.w * 0.5 + 0.5 - (bestUv - uJitter));
  } else {
    vec4 v = uProjInv * vec4(cuv * 2.0 - 1.0, 0.5, 1.0);
    vec3 dir = normalize((uCamWorld * vec4(normalize(v.xyz / v.w), 0.0)).xyz);
    vec4 pc = uPrevViewProj * vec4(dir, 0.0);
    huv = pc.xy / pc.w * 0.5 + 0.5;
  }
  bool offscreen = huv.x < 0.0 || huv.x > 1.0 || huv.y < 0.0 || huv.y > 1.0;
  vec3 hist = toYCoCg(squash(historyCatmullRom(huv)));
  // Variance clip of the history toward the current neighbourhood.
  vec3 lo = m1 - sigma * 1.25, hi = m1 + sigma * 1.25;
  vec3 clipped = clamp(hist, lo, hi);
  float blend = (offscreen || uReset > 0.5) ? 1.0 : uBlend;
  vec3 res = mix(clipped, cur, blend);
  outColor = vec4(max(expand(fromYCoCg(res)), 0.0), 1.0);
}`,pa=`
${B}
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uFirst;
vec3 karis(vec3 c) { return c / (1.0 + luma(c)); }
void main() {
  vec2 t = uTexel;
  vec3 a = textureLod(uTex, vUv + t * vec2(-2, 2), 0.0).rgb, b = textureLod(uTex, vUv + t * vec2(0, 2), 0.0).rgb, c = textureLod(uTex, vUv + t * vec2(2, 2), 0.0).rgb;
  vec3 d = textureLod(uTex, vUv + t * vec2(-2, 0), 0.0).rgb, e = textureLod(uTex, vUv, 0.0).rgb, f = textureLod(uTex, vUv + t * vec2(2, 0), 0.0).rgb;
  vec3 g = textureLod(uTex, vUv + t * vec2(-2, -2), 0.0).rgb, h = textureLod(uTex, vUv + t * vec2(0, -2), 0.0).rgb, i = textureLod(uTex, vUv + t * vec2(2, -2), 0.0).rgb;
  vec3 j = textureLod(uTex, vUv + t * vec2(-1, 1), 0.0).rgb, k = textureLod(uTex, vUv + t * vec2(1, 1), 0.0).rgb;
  vec3 l = textureLod(uTex, vUv + t * vec2(-1, -1), 0.0).rgb, m = textureLod(uTex, vUv + t * vec2(1, -1), 0.0).rgb;
  vec3 col;
  if (uFirst > 0.5) {
    // Karis average on the first step stops single hot pixels from flickering.
    vec3 g0 = (a + b + d + e) * 0.25, g1 = (b + c + e + f) * 0.25, g2 = (d + e + g + h) * 0.25, g3 = (e + f + h + i) * 0.25, g4 = (j + k + l + m) * 0.25;
    float w0 = 1.0 / (1.0 + luma(g0)), w1 = 1.0 / (1.0 + luma(g1)), w2 = 1.0 / (1.0 + luma(g2)), w3 = 1.0 / (1.0 + luma(g3)), w4 = 1.0 / (1.0 + luma(g4));
    col = (g0 * w0 * 0.125 + g1 * w1 * 0.125 + g2 * w2 * 0.125 + g3 * w3 * 0.125 + g4 * w4 * 0.5) / (0.125 * (w0 + w1 + w2 + w3) + 0.5 * w4);
  } else {
    col = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  }
  outColor = vec4(max(col, 0.0), 1.0);
}`;var ot=`
${B}
${Xe}
uniform sampler2D uDepth;
uniform vec2 uTexel;
uniform float uProjScale;
uniform float uFrame;
uniform float uRadius;
const int N = 10;
vec3 vpos(vec2 uv) { float d = textureLod(uDepth, uv, 0.0).r; return viewPosFromDepth(uv, isSky(d) ? 1e-6 : d); }
void main() {
  float d = textureLod(uDepth, vUv, 0.0).r;
  if (isSky(d)) { outColor = vec4(1.0); return; }
  vec3 P = viewPosFromDepth(vUv, d);
  vec3 r = vpos(vUv + vec2(uTexel.x, 0.0)) - P, l = P - vpos(vUv - vec2(uTexel.x, 0.0));
  vec3 u = vpos(vUv + vec2(0.0, uTexel.y)) - P, dn = P - vpos(vUv - vec2(0.0, uTexel.y));
  vec3 dx = abs(r.z) < abs(l.z) ? r : l, dy = abs(u.z) < abs(dn.z) ? u : dn;
  vec3 n = normalize(cross(dx, dy));
  float dist = -P.z;
  float R = uRadius * (1.0 + dist * 0.025);
  float rpx = R * uProjScale / max(dist, 0.1);
  if (rpx < 1.5) { outColor = vec4(1.0); return; }
  rpx = min(rpx, 90.0);
  float phi = ign(gl_FragCoord.xy + uFrame * 5.588) * 6.2831853;
  float sum = 0.0, R2 = R * R;
  for (int i = 0; i < N; i++) {
    float a = (float(i) + 0.5) / float(N);
    float ang = a * 43.98 + phi;
    vec3 Q = vpos(vUv + vec2(cos(ang), sin(ang)) * a * rpx * uTexel);
    vec3 v = Q - P;
    float vv = dot(v, v), vn = dot(v, n);
    float f = max(R2 - vv, 0.0);
    sum += f * f * f * max((vn - 0.012 * dist - 0.02) / (0.01 + vv), 0.0);
  }
  float ao = max(0.0, 1.0 - sum * 5.0 / (R2 * R2 * R2 * float(N)) * 1.15);
  outColor = vec4(ao);
}`,pr=class{constructor(e){this.pipe=e,this.enabled=!0,this.radius=1.3,this.pass=new D({fragment:ot,defines:e.depthDefines,uniforms:{...e.camUniforms,uDepth:{value:null},uTexel:{value:new I},uProjScale:{value:1},uFrame:e.globals.uFrame,uRadius:{value:this.radius}}})}setSize(e,_){this.target?.dispose(),this.target=q(Math.ceil(e/2),Math.ceil(_/2),{type:X,format:ae}),this.pass.uniforms.uTexel.value.set(1/e,1/_),this.rh=_}render(e,_,r){let d=this.pass.uniforms;return d.uDepth.value=_,d.uRadius.value=this.radius,d.uProjScale.value=.5*this.rh*r.projectionMatrix.elements[5],this.pass.render(e,this.target),this.target.texture}},mr=class{constructor(e){let _=e.globals;this.haze=new H(4e-5,900,.025,0),this.mist=new H(2e-4,60,2,0),this.mute=Array.from({length:8},()=>new H),this.hero=new H,this.uniforms={uHaze:{value:this.haze},uMist:{value:this.mist}},this.pass=new D({fragment:dt,defines:e.depthDefines,uniforms:{uColor:{value:null},uDepth:{value:null},uVol:{value:null},uVolInfo:{value:new C},uVolSize:{value:new I(1,1)},uMute:{value:this.mute},uHero:{value:this.hero},uTimeF:_.uTime,uAo:{value:null},uAoStrength:{value:0},...e.camUniforms,...e.sky.uniforms,...this.uniforms,uSunDir:_.uSunDir,uSunColor:_.uSunColor,uSH:_.uSH}})}render(e,_,r,d,f=null,a=0,t=null){let l=this.pass.uniforms;l.uAo.value=t,l.uAoStrength.value=t?this.aoStrength??.9:0,l.uColor.value=_,l.uDepth.value=r,l.uVol.value=f,l.uVolInfo.value.set(f?1:0,a,0),f&&l.uVolSize.value.set(f.image.width,f.image.height),this.pass.render(e,d)}},b_=Array.from({length:16},(n,e)=>{let _=r=>{let d=1,f=0,a=e+1;for(;a>0;)d/=r,f+=d*(a%r),a=Math.floor(a/r);return f};return[_(2)-.5,_(3)-.5]}),ur=class{constructor(e){this.pipe=e,this.prevViewProj=new U,this.jitter=new I,this.index=0,this.reset=!0,this.enabled=!0,this.pass=new D({fragment:ft,defines:e.depthDefines,uniforms:{uCurrent:{value:null},uHistory:{value:null},uDepth:{value:null},...e.camUniforms,uPrevViewProj:{value:this.prevViewProj},uJitter:{value:this.jitter},uRenderSize:{value:new I},uOutSize:{value:new I},uBlend:{value:.1},uReset:{value:1}}})}setSize(e,_){this.history?.forEach(r=>r.dispose()),this.history=[q(e,_),q(e,_)],this.pass.uniforms.uOutSize.value.set(e,_),this.reset=!0}applyJitter(e,_,r){if(!this.enabled){this.jitter.set(0,0);return}let[d,f]=b_[this.index=(this.index+1)%b_.length],a=e.projectionMatrix.elements;a[8]+=d*2/_,a[9]+=f*2/r,e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),this.jitter.set(-d/_,-f/r)}render(e,_,r,d,f){let a=this.pass.uniforms,[t,l]=this.history;return a.uCurrent.value=_,a.uDepth.value=r,a.uHistory.value=t.texture,a.uRenderSize.value.set(d,f),a.uReset.value=this.reset?1:0,this.pass.render(e,l),this.history=[l,t],this.reset=!1,l.texture}},He=class{constructor(){this.levels=6,this.down=new D({fragment:"BLOOM_DOWN",uniforms:{uTex:{value:null},uTexel:{value:new I},uFirst:{value:0}}}),this.up=new D({fragment:"BLOOM_UP",uniforms:{uTex:{value:null},uBase:{value:null},uTexel:{value:new I},uRadius:{value:1}}})}setSize(e,_){this.mips?.forEach(r=>r.dispose()),this.ups?.forEach(r=>r.dispose()),this.mips=[],this.ups=[];for(let r=0;r<this.levels;r++)e=Math.max(2,Math.floor(e/2)),_=Math.max(2,Math.floor(_/2)),this.mips.push(q(e,_)),this.ups.push(q(e,_))}render(e,_){let r=_,d=_.image?.width,f=_.image?.height;for(let t=0;t<this.levels;t++){let l=this.mips[t];this.down.uniforms.uTex.value=r,this.down.uniforms.uTexel.value.set(.5/l.width,.5/l.height),this.down.uniforms.uFirst.value=t===0?1:0,this.down.render(e,l),r=l.texture}let a=this.mips[this.levels-1].texture;for(let t=this.levels-2;t>=0;t--){let l=this.ups[t];this.up.uniforms.uTex.value=a,this.up.uniforms.uBase.value=this.mips[t].texture,this.up.uniforms.uTexel.value.set(1/l.width,1/l.height),this.up.render(e,l),a=l.texture}return a}};function ze(n){let e=n>>>0;return function(){e=e+1831565813>>>0;let _=e;return _=Math.imul(_^_>>>15,_|1),_^=_+Math.imul(_^_>>>7,_|61),((_^_>>>14)>>>0)/4294967296}}function Ie(n,e,_=0){let r=Math.imul(n|0,374761393)^Math.imul(e|0,668265263)^Math.imul(_|0,2147483647);return r=Math.imul(r^r>>>13,1274126177),r^=r>>>16,(r>>>0)/4294967296}var w_=n=>n<0?0:n>1?1:n,We=(n,e,_)=>n+(e-n)*_;function Se(n,e,_){let r=w_((_-n)/(e-n));return r*r*(3-2*r)}var ie={seed:20261112,coreSize:2048,coreRes:2048,regionSize:16384,regionRes:2048,waterLevel:0,heightMin:-64,heightMax:3136,sun:{azimuthDeg:33,elevationDeg:12}},Ir=[{id:"dawn",x:-650,z:-70,r:150,h:208,ax:1.25,rot:.25,seed:11},{id:"crown",x:-960,z:-110,r:290,h:268,ax:1,rot:0,seed:12},{id:"petal",x:-335,z:-410,r:185,h:176,ax:1.2,rot:-.3,seed:13},{id:"cantor",x:95,z:-525,r:235,h:150,ax:1.3,rot:.1,seed:14},{id:"east",x:575,z:-440,r:195,h:128,ax:1.1,rot:.5,seed:15},{id:"south1",x:-390,z:430,r:225,h:192,ax:1.25,rot:.2,seed:16},{id:"aurel",x:115,z:545,r:265,h:162,ax:1.35,rot:-.15,seed:17},{id:"south3",x:640,z:440,r:205,h:136,ax:1.1,rot:.4,seed:18},{id:"choir",x:150,z:-15,r:92,h:84,ax:1.15,rot:.6,seed:19},{id:"pin1",x:-180,z:60,r:26,h:96,ax:1,rot:0,seed:21,pinnacle:!0},{id:"pin2",x:-95,z:-120,r:19,h:64,ax:1,rot:0,seed:22,pinnacle:!0},{id:"pin3",x:380,z:95,r:32,h:118,ax:1.2,rot:1,seed:23,pinnacle:!0},{id:"pin4",x:455,z:-70,r:17,h:58,ax:1,rot:0,seed:24,pinnacle:!0},{id:"pin5",x:-330,z:-60,r:22,h:74,ax:1,rot:0,seed:25,pinnacle:!0},{id:"pin6",x:720,z:30,r:36,h:102,ax:1.3,rot:2,seed:26,pinnacle:!0},{id:"pin7",x:15,z:170,r:15,h:46,ax:1,rot:0,seed:27,pinnacle:!0},{id:"elder",x:2750,z:1480,r:430,h:236,ax:1.2,rot:.3,seed:31}],ir=[{id:"petalPool",x:-300,z:-330,r:34,level:173.2,depth:3,out:[.35,.94]},{id:"cantorPool",x:60,z:-400,r:46,level:147,depth:3.5,out:[.1,.99]},{id:"eastPool",x:560,z:-330,r:38,level:125.2,depth:3,out:[-.2,.98]},{id:"aurelPool",x:80,z:400,r:52,level:159,depth:3.5,out:[.15,-.99]},{id:"south1Pool",x:-330,z:320,r:40,level:189,depth:3,out:[.3,-.95]},{id:"south3Pool",x:600,z:330,r:36,level:133.2,depth:3,out:[-.25,-.97]},{id:"crownPool",x:-865,z:65,r:44,level:264.5,depth:3.5,out:[.75,.66]}];function Ae(n){return 150*Math.sin(n/2600+.2)+50*Math.sin(n/1100+2)-75}function vt(n){let e=Se(-1500,-820,n),_=Se(2200,6200,n);return 46+224*e+2100*_*_}function st(n,e){let _=Ae(n),r=_-e,d=e-_,f=Se(1700,5200,r),a=Se(2600,6800,d)*.5,t=Se(-1500,-5200,n)*.9,l=1-.88*Se(1200,5200,n);return Math.max(Math.max(f,a)*l,t*.85)}function L_(){let n=Ir.map(d=>({...d})),e=ze(ie.seed),_=540,r=7700;for(let d=-r;d<r;d+=_)for(let f=-r;f<r;f+=_){let a=e(),t=e(),l=e(),o=e(),v=e(),s=e(),m=e(),u=f+(.15+.7*a)*_,p=d+(.15+.7*t)*_;if(Math.abs(u)<1150&&Math.abs(p)<1050)continue;let x=Se(3e3,6500,u);if(l<.22+.6*x||st(u,p)>.42)continue;let S=We(130,255,o)*(1-.3*x),i=Math.abs(p-Ae(u));if(i<vt(u)+S*.85)continue;let c=!1;for(let A of n)if(Math.hypot(A.x-u,A.z-p)<(A.r+S)*.82){c=!0;break}if(c)continue;let T=Se(300,2600,i),h=We(We(105,180,v),We(150,330,v),T)*(1-.45*x);n.push({id:`m${n.length}`,x:u,z:p,r:S,h,ax:We(.8,1.45,s),rot:m*3.14,seed:100+n.length})}return n}var N_=`
uniform sampler2DShadow uShadowCsm;
uniform sampler2DShadow uShadowStatic;
uniform mat4 uCsmMat[2];
uniform mat4 uStaticMat;
uniform vec4 uShadowInfo;    // x: cascade texel (uv), y: static texel (uv), z: cascade fade distance, w: enabled

float shadowTap(sampler2DShadow tex, vec3 c) {
#ifdef REVERSED_DEPTH
  return texture(tex, c);
#else
  return texture(tex, vec3(c.xy, c.z * 0.5 + 0.5));
#endif
}
// 3x3 PCF built from four bilinear comparison taps plus the centre.
float shadowPcf(sampler2DShadow tex, vec3 c, vec2 texel) {
  float s = shadowTap(tex, c) * 2.0;
  s += shadowTap(tex, c + vec3(-texel.x, -texel.y, 0.0)) + shadowTap(tex, c + vec3(texel.x, -texel.y, 0.0));
  s += shadowTap(tex, c + vec3(-texel.x, texel.y, 0.0)) + shadowTap(tex, c + vec3(texel.x, texel.y, 0.0));
  return s / 6.0;
}
#ifdef SOFT_SHADOWS
uniform sampler2D uShadowRaw;   // the cascades again, readable as plain depth for the blocker search
uniform vec4 uSoft;             // x: 0 off, 0.75 near cascade only, 1 both; y: frame index, zw: penumbra (uv) per unit of depth, cascade 0 / 1
uniform vec4 uSoftLimit;        // xy: widest penumbra (uv) for cascade 0 / 1, z: narrowest (uv), w: unused
const vec2 DISC[12] = vec2[12](vec2(-0.326, -0.406), vec2(-0.840, -0.074), vec2(-0.696, 0.457), vec2(-0.203, 0.621),
  vec2(0.962, -0.195), vec2(0.473, -0.480), vec2(0.519, 0.767), vec2(0.185, -0.893),
  vec2(0.507, 0.064), vec2(0.896, 0.412), vec2(-0.322, -0.933), vec2(-0.792, -0.598));
// Soft shadows: measure how far above the receiver its blockers sit and widen the filter in
// proportion, so a shadow is crisp at the foot of the thing that casts it and soft far away.
// uv is local to cascade i; z is the receiver's depth as stored in the map; dz is how that
// depth changes across the map, so a sloping receiver is not taken for its own blocker.
float softShadow(int i, vec2 uv, float z, float bias, vec2 dz) {
  float rmax = i == 0 ? uSoftLimit.x : uSoftLimit.y;
  float a = ign(gl_FragCoord.xy + uSoft.y * 5.588) * 6.2831853;
  vec2 rx = vec2(cos(a), sin(a)), ry = vec2(-rx.y, rx.x);
  float sum = 0.0, cnt = 0.0;
  // Nine taps: the receiver's own spot, then a ring that crowds toward the centre so thin
  // casters close by (a leg, a sword) are found as surely as broad ones far away.
  for (int k = 0; k < 9; k++) {
    vec2 o = k == 0 ? vec2(0.0) : DISC[k - 1] * length(DISC[k - 1]);
    vec2 q = clamp(uv + (rx * o.x + ry * o.y) * rmax, 0.003, 0.997);
    float d = textureLod(uShadowRaw, vec2((q.x + float(i)) * 0.5, q.y), 0.0).r;
    float zq = z + dot(q - uv, dz);
#ifdef REVERSED_DEPTH
    float b = step(zq + bias, d);
#else
    float b = step(d, zq - bias);
#endif
    sum += d * b; cnt += b;
  }
  if (cnt < 0.5) return 1.0;
  if (cnt > 8.5) return 0.0;
  float pen = clamp(abs(sum / cnt - z) * (i == 0 ? uSoft.z : uSoft.w), uSoftLimit.z, rmax);
  float s = 0.0;
  for (int k = 0; k < 12; k++) {
    vec2 q = clamp(uv + (rx * DISC[k].x + ry * DISC[k].y) * pen, 0.003, 0.997);
    float zq = z + dot(q - uv, dz);
#ifdef REVERSED_DEPTH
    s += textureLod(uShadowCsm, vec3((q.x + float(i)) * 0.5, q.y, zq + bias), 0.0);
#else
    s += textureLod(uShadowCsm, vec3((q.x + float(i)) * 0.5, q.y, zq - bias), 0.0);
#endif
  }
  return s / 12.0;
}
#endif
// 1 = lit, 0 = shadowed by an object. p should already be nudged off the surface.
// One exit only: some shader compilers mishandle several returns inside the cascade loop.
float objectShadow(vec3 p) {
  float lit = -1.0;
#ifdef SOFT_SHADOWS
  vec3 dpx = dFdx(p), dpy = dFdy(p);
#endif
  if (uShadowInfo.w < 0.5) lit = 1.0;
  for (int i = 0; i < 2; i++) {
    if (lit >= 0.0) break;
    vec3 n = (uCsmMat[i] * vec4(p, 1.0)).xyz;
    vec2 e = abs(n.xy);
    if (max(e.x, e.y) >= 0.96) continue;
    vec2 uv = n.xy * 0.5 + 0.5;
    float bias = (i == 0 ? 0.0006 : 0.0016);
#ifdef REVERSED_DEPTH
    float z = n.z, zb = bias;
#else
    float z = n.z * 0.5 + 0.5, zb = bias * 0.5;
#endif
#ifdef SOFT_SHADOWS
    if (uSoft.x > (i == 0 ? 0.5 : 0.9)) {
      // How the receiver's depth changes across the map, from its screen-space slope.
      vec3 sx = mat3(uCsmMat[i]) * dpx, sy = mat3(uCsmMat[i]) * dpy;
      vec2 ux = sx.xy * 0.5, uy = sy.xy * 0.5;
      float det = ux.x * uy.y - ux.y * uy.x;
      vec2 dz = abs(det) > 1e-14 ? vec2(uy.y * sx.z - ux.y * sy.z, ux.x * sy.z - uy.x * sx.z) / det : vec2(0.0);
#ifndef REVERSED_DEPTH
      dz *= 0.5;
#endif
      float lim = 0.02 / (i == 0 ? uSoftLimit.x : uSoftLimit.y);
      lit = softShadow(i, uv, z, zb, clamp(dz, vec2(-lim), vec2(lim)));
    } else
#endif
    {
#ifdef REVERSED_DEPTH
      lit = shadowPcf(uShadowCsm, vec3((uv.x + float(i)) * 0.5, uv.y, n.z + bias), vec2(uShadowInfo.x * 0.5, uShadowInfo.x));
#else
      lit = shadowPcf(uShadowCsm, vec3((uv.x + float(i)) * 0.5, uv.y, n.z - bias), vec2(uShadowInfo.x * 0.5, uShadowInfo.x));
#endif
    }
  }
  if (lit < 0.0) {
    vec4 c = uStaticMat * vec4(p, 1.0);
    vec2 e = abs(c.xy);
    lit = 1.0;
    if (max(e.x, e.y) <= 0.995) {
#ifdef REVERSED_DEPTH
      lit = shadowPcf(uShadowStatic, vec3(c.xy * 0.5 + 0.5, c.z + 0.0025), vec2(uShadowInfo.y, uShadowInfo.y * 4.0));
#else
      lit = shadowPcf(uShadowStatic, vec3(c.xy * 0.5 + 0.5, c.z - 0.0025), vec2(uShadowInfo.y, uShadowInfo.y * 4.0));
#endif
    }
  }
  return lit;
}
`,pt="void main() {}",ye=class{constructor(e,_={}){this.pipe=e,this.size=_.size??1536,this.splits=_.splits??[26,96],this.enabled=!0;let r=e.reversed,d=(f,a)=>{let t=new le(f,a,{depthBuffer:!0,format:ae,type:X,minFilter:$,magFilter:$}),l=new Oe(f,a,te);return l.compareFunction=r?e_:Qr,l.minFilter=l.magFilter=K,t.depthTexture=l,t};this.csm=d(this.size*2,this.size),this.csmRaw=new le(this.size*2,this.size,{depthBuffer:!0,format:ae,type:X,minFilter:$,magFilter:$}),this.csmRaw.depthTexture=new Oe(this.size*2,this.size,te),this.csmRaw.depthTexture.minFilter=this.csmRaw.depthTexture.magFilter=$,e.renderer.initRenderTarget(this.csmRaw),this.soft=!0,this.rate=1,this.softness=.012,this.staticSize=_.staticSize??[4096,1024],this.static=d(...this.staticSize),this.cams=[new Re,new Re],this.staticCam=new Re,this.scene=new me,this.staticScene=new me,this.scene.matrixWorldAutoUpdate=!1,this.staticScene.matrixWorldAutoUpdate=!1,this.twins=[],this.uniforms={uShadowCsm:{value:this.csm.depthTexture},uShadowStatic:{value:this.static.depthTexture},uCsmMat:{value:[new U,new U]},uStaticMat:{value:new U},uShadowInfo:{value:new H(1/this.size,1/this.staticSize[0],this.splits[1],1)},uShadowRaw:{value:this.csmRaw.depthTexture},uSoft:{value:new H(1,0,0,0)},uSoftLimit:{value:new H(.01,.004,1.2/this.size,0)}},this._staticDirty=!0}static depthMaterial(e={}){return new ee({vertexShader:"void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:pt,colorWrite:!1,...e})}addCaster(e,_,{dynamic:r=!0,fixed:d=!1,staticMat:f=null}={}){let a=t=>{let l=new k(e.geometry,t);return l.matrixAutoUpdate=!1,l.frustumCulled=e.frustumCulled,l};if(r){let t=a(_);this.scene.add(t),this.twins.push([e,t])}if(d){let t=a(f??_);this.staticScene.add(t),this.twins.push([e,t]),this._staticDirty=!0}}_sync(){for(let[e,_]of this.twins)_.visible=e.visible,_.matrixWorld.copy(e.matrixWorld),_.isSkinnedMesh&&_.bindMatrixInverse.copy(e.bindMatrixInverse)}_fitOrtho(e,_,r,d,f){let a=this.pipe.sky.sunDir;Ee.lookAt(M_.set(0,0,0),O_.copy(a).negate(),z_),cr.copy(Ee).invert();let t=F_.copy(_).applyMatrix4(cr);if(f){let l=r*2/f;t.x=Math.round(t.x/l)*l,t.y=Math.round(t.y/l)*l}t.applyMatrix4(Ee),e.position.copy(t).addScaledVector(a,d),e.quaternion.setFromRotationMatrix(Ee),e.left=-r,e.right=r,e.top=r,e.bottom=-r,e.near=.5,e.far=d+r+60,this.pipe.reversed&&(e._reversedDepth=!0),e.updateProjectionMatrix(),e.updateMatrixWorld(!0),e.matrixWorldInverse.copy(e.matrixWorld).invert()}bakeStatic(){let e=this.pipe.renderer,_=this.pipe.sky.sunDir,r=this.staticCam;Ee.lookAt(M_.set(0,0,0),O_.copy(_).negate(),z_),cr.copy(Ee).invert();let d=new _r;for(let t of[-1040,1040])for(let l of[-5,340])for(let o of[-1040,1040])d.expandByPoint(F_.set(t,l,o).applyMatrix4(cr));let f=(d.min.x+d.max.x)/2,a=(d.min.y+d.max.y)/2;r.position.set(f,a,d.max.z+50).applyMatrix4(Ee),r.quaternion.setFromRotationMatrix(Ee),r.left=d.min.x-f,r.right=d.max.x-f,r.bottom=d.min.y-a,r.top=d.max.y-a,r.near=1,r.far=d.max.z-d.min.z+100,this.pipe.reversed&&(r._reversedDepth=!0),r.updateProjectionMatrix(),r.updateMatrixWorld(!0),r.matrixWorldInverse.copy(r.matrixWorld).invert(),this._sync(),e.setRenderTarget(this.static),e.clear(!0,!0,!1),e.render(this.staticScene,r),this.uniforms.uStaticMat.value.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),this._staticDirty=!1}update(e){if(this.uniforms.uShadowInfo.value.w=this.enabled?1:0,this.uniforms.uSoft.value.x=this.soft==="near"?.75:this.soft?1:0,this.uniforms.uSoft.value.y=this.pipe.globals.uFrame.value,!this.enabled)return;this._staticDirty&&this.bakeStatic();let _=this.pipe.renderer,r=this.size;this._sync(),e.getWorldDirection(C_);let d=mt.setFromMatrixPosition(e.matrixWorld),f=Math.tan(je.degToRad(e.fov/2)),a=f*e.aspect,t=e.near;this._frame=(this._frame??0)+1;for(let l=0;l<2;l++){let o=this.splits[l];if((this.rate===2?l===0?this._frame%2===1:this._frame%4!==1:l===1&&this._frame%3!==0)&&this._frame>4){t=o;continue}let s=1+f*f+a*a,m=Math.min(o,.5*(t+o)*s),u=Math.ceil(Math.hypot(o-m,o*a,o*f)*1.02);if(D_.copy(d).addScaledVector(C_,m),this._fitOrtho(this.cams[l],D_,u,260,r),this.csm.viewport.set(l*r,0,r,r),this.csm.scissor.set(l*r,0,r,r),this.csm.scissorTest=!0,_.setRenderTarget(this.csm),_.clear(!1,!0,!1),_.render(this.scene,this.cams[l]),this.uniforms.uCsmMat.value[l].multiplyMatrices(this.cams[l].projectionMatrix,this.cams[l].matrixWorldInverse),this.soft){_.copyTextureToTexture(this.csm.depthTexture,this.csmRaw.depthTexture,ut.set(it.set(l*r,0),ct.set((l+1)*r,r)),xt.set(l*r,0));let p=this.cams[l],x=p.far-p.near,S=u*2,i=this.uniforms.uSoft.value,c=this.uniforms.uSoftLimit.value;l===0?(i.z=x*this.softness/S,c.x=.9/S):(i.w=x*this.softness/S,c.y=1.3/S)}t=o}this.csm.scissorTest=!1,this.csm.viewport.set(0,0,r*2,r)}},Ee=new U,cr=new U,M_=new C,O_=new C,z_=new C(0,1,0),F_=new C,C_=new C,mt=new C,D_=new C,ut=new o_,it=new I,ct=new I,xt=new I;var de=`
uniform vec3 uSunDir;
uniform vec3 uSunColor;     // sun irradiance at ground level
uniform float uBounce;
${N_}
uniform sampler2D uWeatherTex;
uniform vec4 uCloudShadow;  // xy: drift offset (m), z: threshold, w: strength

// Slow patches of cloud shade drifting over the land.
float cloudShadow(vec3 p) {
  vec2 q = p.xz + uSunDir.xz * ((4300.0 - p.y) / max(uSunDir.y, 0.08)) + uCloudShadow.xy;
  float w = textureLod(uWeatherTex, q / 9000.0, 0.0).r;
  return 1.0 - uCloudShadow.w * smoothstep(uCloudShadow.z, uCloudShadow.z + 0.2, w);
}
// Sun visibility at a world position: terrain, objects and clouds combined.
float sunVisibility(vec3 p) { return terrainSunVis(p) * objectShadow(p) * cloudShadow(p); }

// Sunlight thrown back by lit cliff walls and ground. The sky probe cannot know about it, so
// faces turned away from the sun get a warm fill, strongest on walls and weaker on floors.
vec3 bounceLight(vec3 N) {
  vec2 lh = normalize(uSunDir.xz);
  float away = saturate(0.4 - 0.6 * dot(N.xz, lh));
  return uSunColor * (uBounce * away * (1.0 - 0.35 * saturate(N.y)));
}

// Warm light from the nearest lanterns: small pools that matter in the shade and at dusk.
// Returns irradiance for a white surface; multiply by albedo.
uniform vec4 uLamps[8];     // xyz: position, w: strength (0 = unused)
vec3 lampLight(vec3 P, vec3 N) {
  float sum = 0.0;
  for (int i = 0; i < 8; i++) {
    vec3 d = uLamps[i].xyz - P;
    float r2 = dot(d, d);
    if (uLamps[i].w <= 0.0 || r2 > 256.0) continue;
    float fall = sq(1.0 - sq(r2 / 256.0)) / (1.0 + r2 * 0.35);
    // Wrapped a little: a lantern is a glowing box, not a point.
    sum += uLamps[i].w * fall * saturate(dot(N, d) * inversesqrt(r2) * 0.8 + 0.2);
  }
  return vec3(1.0, 0.6, 0.27) * sum;
}

vec3 envBRDF(vec3 F0, float rough, float ndv) {
  vec4 r = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a004 = min(r.x * r.x, exp2(-9.28 * ndv)) * r.x + r.y;
  vec2 ab = vec2(-1.04, 1.04) * a004 + r.zw;
  return F0 * ab.x + ab.y;
}

// translucency: 0 for solid surfaces, up to 1 for thin leaves and petals.
vec3 shadeSurface(vec3 albedo, float rough, float metal, vec3 N, vec3 V, float sunVis, float ao, float translucency) {
  vec3 L = uSunDir, H = normalize(V + L);
  float ndl = saturate(dot(N, L)), ndv = max(dot(N, V), 1e-3), ndh = saturate(dot(N, H)), vdh = saturate(dot(V, H));
  vec3 F0 = mix(vec3(0.04), albedo, metal);
  float a = rough * rough, a2 = a * a;
  float D = a2 / (PI * sq(ndh * ndh * (a2 - 1.0) + 1.0));
  float k = sq(rough + 1.0) * 0.125;
  float G = (ndl / (ndl * (1.0 - k) + k)) * (ndv / (ndv * (1.0 - k) + k));
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - vdh, 5.0);
  vec3 spec = min(D * G / max(4.0 * ndl * ndv, 1e-3), 60.0) * F;
  vec3 kd = (1.0 - F) * (1.0 - metal);
  vec3 col = (kd * albedo * 0.3183 + spec) * uSunColor * ndl * sunVis;
  // Light passing through thin foliage when the sun is behind it.
  if (translucency > 0.0) {
    float back = saturate(dot(-N, L)) * 0.6 + pow(saturate(dot(-V, L)), 4.0) * 0.8;
    col += albedo * uSunColor * 0.3183 * back * translucency * sunVis;
  }
  // Sky ambient and environment reflection, with horizon fade for the specular part.
  vec3 R = reflect(-V, N);
  vec3 envS = sampleEnv(R, rough * 6.0) * envBRDF(F0, rough, ndv) * saturate(1.0 + dot(R, N));
  col += (kd * albedo * (shIrradiance(N) + bounceLight(N)) + envS * mix(1.0, ao, 0.7)) * ao;
  return col;
}
`;var B_=`
#define PI 3.14159265359
#define saturate(x) clamp(x, 0.0, 1.0)
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash32(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }

// Periodic gradient noise, roughly [-1, 1]. per is the lattice period (use the frequency).
float pgn(vec2 p, vec2 per, float seed) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 ga = hash22(mod(i, per) + seed) * 2.0 - 1.0, gb = hash22(mod(i + vec2(1, 0), per) + seed) * 2.0 - 1.0;
  vec2 gc = hash22(mod(i + vec2(0, 1), per) + seed) * 2.0 - 1.0, gd = hash22(mod(i + vec2(1, 1), per) + seed) * 2.0 - 1.0;
  float a = dot(ga, f), b = dot(gb, f - vec2(1, 0)), c = dot(gc, f - vec2(0, 1)), d = dot(gd, f - vec2(1, 1));
  return 1.6 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
// fbm in [0,1]. freq is a vec2 so noise can be stretched and still tile.
float pfbm(vec2 uv, vec2 freq, int oct, float seed) {
  float a = 0.5, s = 0.0, n = 0.0;
  for (int i = 0; i < oct; i++) { s += a * pgn(uv * freq, freq, seed + float(i) * 19.7); n += a; freq *= 2.0; a *= 0.5; }
  return s / n * 0.5 + 0.5;
}
float pridge(vec2 uv, vec2 freq, int oct, float seed) {
  float a = 0.5, s = 0.0, n = 0.0;
  for (int i = 0; i < oct; i++) { float v = 1.0 - abs(pgn(uv * freq, freq, seed + float(i) * 13.1)); s += a * v * v; n += a; freq *= 2.0; a *= 0.5; }
  return s / n;
}
// Periodic cellular noise: x = F1, y = F2, z = cell id, w = second hash of the cell.
vec4 pworley(vec2 uv, vec2 freq, float seed) {
  vec2 p = uv * freq, i = floor(p), f = fract(p);
  float f1 = 9.0, f2 = 9.0; vec2 idc = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 c = mod(i + o, freq);
    vec2 r = o + hash22(c + seed * 7.7) - f;
    float d = dot(r, r);
    if (d < f1) { f2 = f1; f1 = d; idc = c; } else if (d < f2) f2 = d;
  }
  return vec4(sqrt(f1), sqrt(f2), hash12(idc + seed * 3.3), hash12(idc * 1.7 + seed * 9.1 + 4.0));
}
// Vector from p to the closest cell point plus that cell's id, for placing shapes per cell.
vec4 pcell(vec2 uv, vec2 freq, float seed) {
  vec2 p = uv * freq, i = floor(p), f = fract(p);
  float f1 = 9.0; vec2 best = vec2(0.0), idc = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 c = mod(i + o, freq);
    vec2 r = o + hash22(c + seed * 7.7) - f;
    float d = dot(r, r);
    if (d < f1) { f1 = d; best = r; idc = c; }
  }
  return vec4(best, hash12(idc + seed * 3.3), hash12(idc * 1.7 + seed * 9.1 + 4.0));
}
float remap01(float v, float a, float b) { return saturate((v - a) / (b - a)); }
float sq3(float x) { x = saturate(x); return x * x; }
vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b), vec3(2.2)); }
`;var La=new Re(-1,1,1,-1,0,1);var G_=`
// Jointed rock: cells measured with a squared-off distance so their borders run mostly
// along and across the bedding, like real fracture sets. Returns x = distance to the nearest
// joint, yzw = three hashes of the block; rel is the offset from the block's centre.
vec4 blocks(vec2 uv, vec2 freq, float seed, out vec2 rel) {
  vec2 p = uv * freq, i = floor(p), f = fract(p);
  float f1 = 9.0, f2 = 9.0; vec2 idc = vec2(0.0); rel = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 c = mod(i + o, freq);
    vec2 r = o + 0.14 + 0.72 * hash22(c + seed * 7.7) - f;
    float d = max(abs(r.x), abs(r.y)) + 0.12 * (abs(r.x) + abs(r.y));
    if (d < f1) { f2 = f1; f1 = d; idc = c; rel = r; } else if (d < f2) f2 = d;
  }
  return vec4(f2 - f1, hash12(idc + seed * 3.3), hash12(idc * 1.7 + seed * 9.1 + 4.0), hash12(idc * 2.3 + seed * 5.7 + 9.0));
}`,St=`
${G_}

// Close-up cliff detail for a tile of a few metres: broken facets, chips and pitting.
// Its colour is authored around mid grey because it multiplies the far layer's colour.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float wa = pfbm(uv, vec2(4.0), 3, 1.0) - 0.5, wb = pfbm(uv, vec2(4.0), 3, 2.0) - 0.5;
  vec2 q = uv + vec2(wb, wa) * 0.045;
  vec2 r1, r2, r3;
  vec4 b1 = blocks(q, vec2(4.0, 3.0), 3.0, r1);
  vec4 b2 = blocks(q + vec2(b1.y * 0.3, b1.z * 0.4), vec2(10.0, 7.0), 5.0, r2);
  vec4 b3 = blocks(q + vec2(b2.z * 0.2, b2.y * 0.3), vec2(23.0, 17.0), 7.0, r3);
  float open2 = smoothstep(0.38, 0.62, pfbm(q, vec2(5.0, 4.0), 2, 23.0));
  float j1 = smoothstep(0.0, 0.05, b1.x), j2 = mix(1.0, smoothstep(0.0, 0.07, b2.x), open2);
  // Every block breaks along its own plane, so neighbouring faces catch the light differently.
  float t1 = 0.5 + (b1.y - 0.5) * 0.6 + dot(r1, vec2(b1.z - 0.5, b1.w - 0.5)) * 0.9;
  float t2 = 0.5 + (b2.y - 0.5) * 0.5 + dot(r2, vec2(b2.z - 0.5, b2.w - 0.5)) * 1.5;
  float t3 = 0.5 + (b3.y - 0.5) * 0.5 + dot(r3, vec2(b3.z - 0.5, b3.w - 0.5)) * 1.5;
  float chips = pridge(uv + 0.01 * wa, vec2(17.0, 12.0), 4, 9.0);
  float pits = pfbm(uv, vec2(38.0), 4, 11.0);
  float grain = pfbm(uv, vec2(120.0), 3, 13.0);
  h = saturate(0.2 * t1 * j1 + 0.3 * t2 * j2 + 0.18 * t3 + 0.14 * (1.0 - chips) + 0.1 * pits + 0.08 * grain);
  col = vec3(0.5) * mix(vec3(0.88, 0.91, 0.97), vec3(1.12, 1.04, 0.92), b2.w);
  col *= 0.86 + 0.28 * b3.w;
  col *= mix(0.62, 1.0, j1) * mix(0.76, 1.0, j2);
  col *= 0.74 + 0.3 * smoothstep(0.15, 0.75, h) + 0.34 * (grain - 0.5);
  col *= 1.0 - 0.25 * smoothstep(0.55, 0.8, pits);
  vec4 l = pworley(uv, vec2(15.0), 21.0);
  float lichen = (1.0 - smoothstep(0.1, 0.34, l.x + 0.25 * (grain - 0.5))) * step(0.66, l.z) * j1;
  col = mix(col, vec3(0.5) * (l.w < 0.5 ? vec3(1.18, 1.2, 0.9) : vec3(1.3, 1.02, 0.62)), lichen * 0.55);
  rough = 0.9 - 0.08 * lichen;
}`,Tt=`
// Turf seen between the blades: fine fibres lying every way, soft tufts, no hard lumps.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float big = pfbm(uv, vec2(3.0), 4, 1.0);
  float mid = pfbm(uv, vec2(11.0), 4, 2.0);
  float b1 = pfbm(uv + 0.02 * mid, vec2(130.0, 20.0), 3, 3.0), b2 = pfbm(uv, vec2(20.0, 130.0), 3, 4.0);
  float b3 = pfbm(uv + 0.03 * big, vec2(70.0, 70.0), 3, 6.0);
  float blades = mix(mix(b1, b2, smoothstep(0.4, 0.6, pfbm(uv, vec2(7.0), 2, 5.0))), b3, 0.35);
  vec4 tuft = pworley(uv, vec2(19.0), 6.0);
  float clump = 1.0 - smoothstep(0.0, 0.8, tuft.x);
  h = 0.18 * clump + 0.62 * blades + 0.2 * mid;
  vec3 deep = srgb(0.17, 0.31, 0.08), lush = srgb(0.35, 0.51, 0.15), dry = srgb(0.56, 0.54, 0.26), dark = srgb(0.09, 0.16, 0.05);
  col = mix(deep, lush, smoothstep(0.25, 0.75, big * 0.6 + blades * 0.4));
  col = mix(col, dry, smoothstep(0.62, 0.85, mid) * 0.4);
  col = mix(mix(dark, col, 0.8), col, smoothstep(0.2, 0.6, blades));
  col *= 0.92 + 0.16 * tuft.z;
  rough = 0.84;
}`,gt=`
// Packed earth: uneven tone, a scatter of stones in two sizes, chaff pressed into the dirt,
// and hairline cracks only where it has dried hardest.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float n = pfbm(uv, vec2(5.0), 5, 1.0), mid = pfbm(uv, vec2(17.0), 4, 2.0), fine = pfbm(uv, vec2(64.0), 4, 3.0);
  float earth = 0.5 * n + 0.3 * mid + 0.2 * fine;
  vec4 p1 = pworley(uv, vec2(13.0), 3.0), p2 = pworley(uv, vec2(37.0), 5.0);
  float s1 = (1.0 - smoothstep(0.15, 0.26, p1.x)) * step(0.74, p1.z);
  float s2 = (1.0 - smoothstep(0.2, 0.33, p2.x)) * step(0.64, p2.z);
  float stone = max(s1, s2 * 0.85);
  vec4 crk = pworley(uv + 0.03 * (mid - 0.5), vec2(7.0), 4.0);
  float crack = 1.0 - (1.0 - smoothstep(0.0, 0.03, crk.y - crk.x)) * smoothstep(0.56, 0.74, n) * 0.6;
  float chaff = smoothstep(0.7, 0.86, pfbm(uv, vec2(44.0, 9.0), 3, 7.0)) * (1.0 - stone);
  h = (0.45 * earth + 0.1) * crack + 0.42 * stone * (0.55 + 0.45 * (1.0 - min(p1.x, p2.x) * 3.0));
  vec3 dry = srgb(0.5, 0.4, 0.28), damp = srgb(0.3, 0.23, 0.16), pale = srgb(0.58, 0.5, 0.38);
  col = mix(damp, dry, smoothstep(0.3, 0.7, n * 0.7 + mid * 0.3));
  col = mix(col, pale, smoothstep(0.6, 0.85, mid) * 0.4) * (0.82 + 0.36 * fine);
  col *= mix(0.7, 1.0, crack);
  vec3 sc = mix(srgb(0.56, 0.54, 0.5), srgb(0.4, 0.37, 0.34), p1.w);
  sc = mix(sc, srgb(0.62, 0.5, 0.38), step(0.75, p2.w));
  col = mix(col, sc * (0.8 + 0.4 * fine), stone);
  col = mix(col, srgb(0.55, 0.5, 0.25), chaff * 0.5);
  rough = mix(0.94, 0.68, stone);
}`,ht=`
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  vec4 w = pworley(uv, vec2(9.0), 1.0), w2 = pworley(uv, vec2(23.0), 2.0);
  float lump = 1.0 - smoothstep(0.0, 0.8, w.x), lump2 = 1.0 - smoothstep(0.0, 0.75, w2.x);
  float fuzz = pfbm(uv, vec2(96.0), 3, 3.0);
  h = 0.5 * lump * lump + 0.3 * lump2 + 0.2 * fuzz;
  col = mix(srgb(0.13, 0.2, 0.05), srgb(0.36, 0.44, 0.1), smoothstep(0.2, 0.9, h));
  col = mix(col, srgb(0.45, 0.42, 0.14), smoothstep(0.6, 0.9, pfbm(uv, vec2(5.0), 3, 4.0)) * 0.4);
  col *= 0.8 + 0.4 * fuzz;
  rough = 0.95;
}`,Rt=`
// Shore and gravel: rippled sand with stones of three sizes that gather in drifts, so no
// two metres of it look alike.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float big = pfbm(uv, vec2(3.0), 4, 1.0), sandN = pfbm(uv, vec2(72.0), 4, 3.0);
  float ripple = pfbm(uv + 0.02 * big, vec2(5.0, 24.0), 3, 5.0);
  float drift = smoothstep(0.38, 0.66, big);
  vec4 a = pworley(uv, vec2(8.0), 1.0), b = pworley(uv, vec2(19.0), 2.0), c = pworley(uv, vec2(43.0), 3.0);
  float sa = (1.0 - smoothstep(0.2, 0.3, a.x)) * step(1.0 - 0.4 * drift, a.z);
  float sb = (1.0 - smoothstep(0.22, 0.33, b.x)) * step(0.94 - 0.5 * drift, b.z);
  float sc = (1.0 - smoothstep(0.24, 0.36, c.x)) * step(0.8 - 0.45 * drift, c.z);
  float da = sa * (1.0 - sq3(a.x / 0.3)), db = sb * (1.0 - sq3(b.x / 0.33)), dc = sc * (1.0 - sq3(c.x / 0.36));
  float stone = max(sa, max(sb, sc));
  float sand = 0.16 + 0.1 * ripple + 0.06 * sandN;
  h = max(sand, max(0.5 + 0.5 * da, max(0.36 + 0.4 * db, 0.26 + 0.3 * dc)) * stone);
  float id = sa > 0.5 ? a.w : sb > 0.5 ? b.w : c.w;
  vec3 st = id < 0.4 ? srgb(0.55, 0.54, 0.52) : id < 0.62 ? srgb(0.38, 0.37, 0.37) : id < 0.82 ? srgb(0.63, 0.52, 0.4) : srgb(0.8, 0.78, 0.72);
  st *= 0.78 + 0.44 * pfbm(uv, vec2(60.0), 3, 5.0);
  vec3 sandC = mix(srgb(0.6, 0.54, 0.42), srgb(0.5, 0.44, 0.33), smoothstep(0.4, 0.7, ripple)) * (0.8 + 0.4 * sandN);
  col = mix(sandC, st, stone);
  // A dark rim of damp around each stone seats it in the sand.
  col *= 1.0 - 0.3 * (1.0 - stone) * (1.0 - smoothstep(0.3, 0.42, min(a.x + (1.0 - step(1.0 - 0.4 * drift, a.z)), b.x + (1.0 - step(0.94 - 0.5 * drift, b.z)))));
  rough = mix(0.92, 0.5, stone);
}`,At=`
// Forest floor: dark humus under scattered fallen leaves in autumn reds and ochres.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float n = pfbm(uv, vec2(7.0), 5, 1.0), fine = pfbm(uv, vec2(60.0), 3, 2.0);
  h = 0.3 * n + 0.1 * fine;
  col = mix(srgb(0.16, 0.12, 0.08), srgb(0.26, 0.2, 0.13), n) * (0.75 + 0.5 * fine);
  rough = 0.95;
  for (int k = 0; k < 3; k++) {
    vec4 c = pcell(uv, vec2(13.0 + 6.0 * float(k)), 3.0 + float(k) * 5.0);
    float ang = c.z * 6.283;
    vec2 d = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * c.xy;
    float leaf = 1.0 - smoothstep(0.2, 0.24, length(vec2(d.x, d.y * 2.3)) + 2.2 * d.x * d.x);
    leaf *= step(0.42, c.w);
    float vein = 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.02, abs(d.y)));
    vec3 lc = c.z < 0.3 ? srgb(0.62, 0.3, 0.1) : c.z < 0.55 ? srgb(0.5, 0.13, 0.09) : c.z < 0.8 ? srgb(0.6, 0.48, 0.16) : srgb(0.32, 0.21, 0.12);
    lc *= (0.7 + 0.6 * c.w) * vein;
    col = mix(col, lc, leaf);
    h = mix(h, 0.5 + 0.15 * float(k) + 0.1 * (1.0 - length(d) * 4.0), leaf);
    rough = mix(rough, 0.7, leaf);
  }
}`,Et=`
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float drift = pfbm(uv, vec2(4.0), 5, 1.0), fine = pfbm(uv, vec2(70.0), 3, 2.0);
  h = 0.75 * drift + 0.25 * fine;
  col = mix(srgb(0.86, 0.9, 0.96), srgb(0.97, 0.98, 1.0), drift);
  rough = 0.55 + 0.25 * fine;
}`,yt=`
${G_}

// Cliff face for a tile of well over a hundred metres: tall pillars between vertical joints,
// cut by bedding planes into stepped blocks that each break along their own plane.
// u runs along the face, v is up.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float wa = pfbm(uv, vec2(3.0), 3, 1.0) - 0.5, wb = pfbm(uv, vec2(3.0), 3, 2.0) - 0.5;
  vec2 q = uv + vec2(wb * 0.035, wa * 0.05);
  vec2 r1, r2, r3, r4;
  vec4 b1 = blocks(q, vec2(6.0, 2.0), 3.0, r1);
  vec4 b2 = blocks(q + vec2(0.0, b1.y * 0.41), vec2(11.0, 5.0), 5.0, r2);
  vec4 b3 = blocks(q + vec2(b2.y * 0.3, b1.y * 0.17), vec2(26.0, 13.0), 7.0, r3);
  vec4 b4 = blocks(q + vec2(b3.y * 0.2, b2.z * 0.3), vec2(57.0, 37.0), 11.0, r4);
  float flute = pridge(uv + vec2(0.0, wa * 0.1), vec2(34.0, 3.0), 3, 9.0);
  float grain = pfbm(uv, vec2(64.0), 4, 13.0);
  float beds = pfbm(q, vec2(2.0, 30.0), 3, 15.0);
  // Joints are only open in places, so blocks merge into larger slabs of irregular size.
  float open2 = smoothstep(0.34, 0.58, pfbm(q, vec2(4.0, 3.0), 2, 23.0));
  float open3 = smoothstep(0.46, 0.7, pfbm(q, vec2(8.0, 6.0), 2, 29.0));
  float j1 = smoothstep(0.0, 0.07, b1.x);
  float j2 = mix(1.0, smoothstep(0.0, 0.08, b2.x), open2);
  float j3 = mix(1.0, smoothstep(0.0, 0.11, b3.x), open3);
  float t1 = 0.5 + (b1.y - 0.5) * 0.8 + r1.x * (b1.z - 0.5) * 0.9;
  float t2 = 0.5 + mix(0.0, (b2.y - 0.5) * 0.7 + dot(r2, vec2(b2.z - 0.5, b2.w - 0.5)) * 1.2, open2);
  float t3 = 0.5 + (b3.y - 0.5) * 0.4 + dot(r3, vec2(b3.z - 0.5, b3.w - 0.5)) * 1.6;
  float t4 = 0.5 + dot(r4, vec2(b4.z - 0.5, b4.w - 0.5)) * 1.7;
  h = saturate(0.26 * t1 * j1 + 0.22 * t2 * j2 + 0.22 * t3 * j3 + 0.1 * t4 + 0.1 * flute + 0.05 * grain + 0.03 * beds);
  vec3 cream = srgb(0.74, 0.7, 0.62), grey = srgb(0.56, 0.56, 0.55), warm = srgb(0.68, 0.56, 0.43), dark = srgb(0.3, 0.28, 0.27), pale = srgb(0.8, 0.78, 0.72);
  col = mix(grey, cream, smoothstep(0.2, 0.8, 0.5 * b2.w + 0.3 * b1.w + 0.2 * b3.w));
  col = mix(col, warm, smoothstep(0.52, 0.82, pfbm(q, vec2(3.0, 5.0), 3, 17.0)) * 0.5);
  col = mix(col, pale, smoothstep(0.6, 0.85, pfbm(q, vec2(5.0, 9.0), 3, 31.0)) * 0.35);
  col *= 0.94 + 0.14 * (beds - 0.5);
  col *= 0.9 + 0.2 * b4.y;
  col *= mix(0.7, 1.0, j1) * mix(0.78, 1.0, j2) * mix(0.86, 1.0, j3);
  col *= 0.84 + 0.28 * smoothstep(0.15, 0.8, h);
  float streak = pfbm(uv + vec2(0.0, wa * 0.06), vec2(42.0, 2.0), 3, 19.0);
  col = mix(col, dark, smoothstep(0.58, 0.84, streak) * 0.42);
  col *= 0.87 + 0.26 * grain;
  rough = 0.9;
}`,bt=`
// Meadow seen from tens of metres away: soft swathes laid over by the wind, broad patches of
// tone and a dusting of wildflowers. Nothing in it should read as a lump.
void material(vec2 uv, out float h, out vec3 col, out float rough) {
  float big = pfbm(uv, vec2(3.0), 5, 1.0), mid = pfbm(uv, vec2(9.0), 4, 2.0), fine = pfbm(uv, vec2(48.0), 4, 3.0);
  float swathe = pfbm(uv + 0.05 * big, vec2(7.0, 26.0), 3, 5.0);
  float tips = pfbm(uv, vec2(120.0, 60.0), 3, 7.0);
  h = 0.4 * swathe + 0.3 * fine + 0.2 * mid + 0.1 * tips;
  vec3 deep = srgb(0.17, 0.31, 0.08), lush = srgb(0.36, 0.52, 0.15), dry = srgb(0.56, 0.54, 0.26);
  col = mix(deep, lush, smoothstep(0.3, 0.7, big * 0.5 + mid * 0.5));
  col = mix(col, dry, smoothstep(0.6, 0.8, pfbm(uv, vec2(5.0), 4, 6.0)) * 0.45);
  col *= 0.84 + 0.2 * swathe + 0.12 * tips;
  vec4 fl = pworley(uv, vec2(120.0), 9.0);
  float patchy = smoothstep(0.52, 0.7, pfbm(uv, vec2(4.0), 3, 8.0));
  float speck = (1.0 - smoothstep(0.1, 0.22, fl.x)) * step(0.45, fl.z) * patchy;
  vec3 fc = fl.w < 0.3 ? srgb(0.95, 0.93, 0.88) : fl.w < 0.55 ? srgb(0.78, 0.5, 0.86) : fl.w < 0.8 ? srgb(0.96, 0.6, 0.72) : srgb(0.98, 0.84, 0.3);
  col = mix(col, fc, speck * 0.8);
  rough = 0.86;
}`,H_=[{name:"grass",code:Tt,bump:2},{name:"soil",code:gt,bump:7},{name:"rock",code:St,bump:24,aoStrength:.4},{name:"moss",code:ht,bump:6},{name:"pebble",code:Rt,bump:9},{name:"litter",code:At,bump:5},{name:"snow",code:Et,bump:3},{name:"rockFar",code:yt,bump:22,aoRadius:4,aoStrength:.33},{name:"meadowFar",code:bt,bump:2.2}];var I_=`
// 0 = lush, 1 = dry and golden. Broad drift across the mesa with patches a few strides wide.
float meadowFamily(vec4 n1, vec4 n2, float patchNoise) { return clamp(0.5 + (n1.a - 0.5) * 1.5 + (n2.a - 0.5) * 1.2 + (patchNoise - 0.5) * 1.3, 0.0, 1.0); }
// Low, dark, blue-green patches (clover and moss) scattered through the taller grass.
float meadowClover(float patchNoise) { return smoothstep(0.6, 0.7, patchNoise); }
// Light and dark through the sward: deeper, bluer green in the hollows of the pattern and
// paler, yellower growth between, whatever the family. a: metre-scale noise, b: ten-metre scale.
vec3 meadowShade(float a, float b) {
  return mix(vec3(0.7, 0.84, 0.8), vec3(1.32, 1.2, 0.86), smoothstep(0.34, 0.66, a * 0.55 + b * 0.45));
}
// Colour of a blade tip. r is a per-blade random pair; pass 0.5 for the average.
vec3 meadowTip(float fam, vec2 r) {
  vec3 lush = vec3(0.07, 0.19, 0.028), olive = vec3(0.15, 0.2, 0.045), gold = vec3(0.3, 0.26, 0.075);
  vec3 c = mix(lush, olive, smoothstep(0.3, 0.56, fam + (r.x - 0.5) * 0.34));
  return mix(c, gold, smoothstep(0.6, 0.86, fam + (r.y - 0.5) * 0.4) * 0.8);
}
`;async function W_(n,e,_){let r=await fetch(n,{signal:_});if(!r.ok)throw new Error(`${n} answered ${r.status}`);let d=r.body.pipeThrough(new DecompressionStream("gzip")),f=await new Response(d).arrayBuffer(),a=new Uint16Array(f),t=new Float32Array(a.length),l=(e.max-e.min)/65535;for(let o=0;o<a.length;o++)t[o]=e.min+a[o]*l;return t}function P_(n,e){let _=new l_(n,e,e,ae,te);return _.minFilter=K,_.magFilter=K,_.generateMipmaps=!1,_.wrapS=_.wrapT=Xr,_.needsUpdate=!0,_}var Pa=`
${B_}
void main() {
  outColor = vec4(pfbm(vUv, vec2(4.0), 6, 1.0), pfbm(vUv, vec2(4.0), 6, 7.0), pfbm(vUv, vec2(6.0), 5, 13.0), pfbm(vUv, vec2(3.0), 6, 23.0));
}`;var fe=`
uniform sampler2D uHCore;
uniform sampler2D uHRegion;
uniform sampler2D uSCore;
uniform sampler2D uSRegion;
const float CORE_SIZE = ${ie.coreSize.toFixed(1)};
const float REGION_SIZE = ${ie.regionSize.toFixed(1)};
float coreWeight(vec2 xz) {
  vec2 e = abs(xz) / (CORE_SIZE * 0.5);
  return 1.0 - smoothstep(0.9, 0.985, max(e.x, e.y));
}
float terrainHeight(vec2 xz) {
  float h = textureLod(uHRegion, xz / REGION_SIZE + 0.5, 0.0).r;
  float w = coreWeight(xz);
  if (w > 0.0) h = mix(h, textureLod(uHCore, xz / CORE_SIZE + 0.5, 0.0).r, w);
  return h;
}
// Sun visibility from the baked terrain shadow maps for a point at any height.
float terrainSunVis(vec3 p) {
  float w = coreWeight(p.xz);
  vec2 s = textureLod(uSRegion, p.xz / REGION_SIZE + 0.5, 0.0).rg;
  float g = textureLod(uHRegion, p.xz / REGION_SIZE + 0.5, 0.0).r;
  if (w > 0.0) {
    s = mix(s, textureLod(uSCore, p.xz / CORE_SIZE + 0.5, 0.0).rg, w);
    g = mix(g, textureLod(uHCore, p.xz / CORE_SIZE + 0.5, 0.0).r, w);
  }
  float pen = 0.35 + s.g * 0.012;        // penumbra widens with distance to the occluder
  return smoothstep(-pen, pen, p.y - (g + s.r));
}
`,wt=`
${fe}
in vec4 iNode;
uniform vec3 uLodCam;
uniform float uLodBase;
out vec3 vWorld;
void main() {
  float cell = iNode.z / 8.0;
  vec2 g = position.xy;
  vec2 xz = iNode.xy + g * cell;
  float h = terrainHeight(xz);
  float rEnd = uLodBase * exp2(iNode.w);
  float k = clamp((distance(vec3(xz.x, h, xz.y), uLodCam) - rEnd * 0.82) / (rEnd * 0.16), 0.0, 1.0);
  xz -= fract(g * 0.5) * 2.0 * cell * k;
  // Point-sampled heights keep cliff edges crisp at every level of detail.
  h = terrainHeight(xz);
  vWorld = vec3(xz.x, h, xz.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`,Lt=H_.map((n,e)=>`#define L_${n.name.toUpperCase()} ${e.toFixed(1)}`).join(`
`),Mt=`
${B}
${W}
${j}
${re}
${fe}
${de}
uniform sampler2D uNCore;
uniform sampler2D uNRegion;
uniform sampler2DArray uAO;      // layer 0: core, layer 1: region (one sampler keeps us inside the unit limit)
uniform sampler2DArray uTA;
uniform sampler2DArray uTB;
${Lt}
uniform sampler2D uNoise;
uniform sampler2D uPathTex;
uniform float uFrame;
in vec3 vWorld;
${I_}

void layerAt(float layer, vec2 p, vec2 dpx, vec2 dpy, float s, out vec4 A, out vec4 B) {
  A = textureGrad(uTA, vec3(p / s, layer), dpx / s, dpy / s);
  B = textureGrad(uTB, vec3(p / s, layer), dpx / s, dpy / s);
}
// Cliff rock. The far layer carries the pillars, joints and blocks at every range; the close
// layer adds fracture detail on top, and past a kilometre a coarser copy keeps the faces
// alive. p is the position on the projection plane in metres, sunP the sun direction in that
// plane and sunN its part along the outward normal, used to let the relief shadow itself.
const float ROCK_TILE = 130.0;
const float ROCK_DEPTH = 5.6;
void rockSample(vec2 p, float dist, vec2 sunP, float sunN, out vec4 A, out vec4 B, out vec2 nrm, out float shade) {
  vec2 dpx = dFdx(p), dpy = dFdy(p);
  float near = 1.0 - smoothstep(60.0, 220.0, dist), far = smoothstep(700.0, 1600.0, dist);
  vec4 a, b;
  layerAt(L_ROCKFAR, p, dpx, dpy, ROCK_TILE, A, B);
  float h0 = A.a;
  nrm = B.rg * 2.0 - 1.0;
  if (far > 0.0) {
    layerAt(L_ROCKFAR, p + 211.0, dpx, dpy, 620.0, a, b);
    A = mix(A, a, far); B.ba = mix(B.ba, b.ba, far); nrm = mix(nrm, b.rg * 2.0 - 1.0, far);
  }
  if (near > 0.0) {
    layerAt(L_ROCK, p, dpx, dpy, 9.0, a, b);
    A.rgb *= mix(vec3(1.0), a.rgb * 2.0, near);
    A.a = mix(A.a, A.a * 0.8 + a.a * 0.2, near);
    B.b = mix(B.b, b.b, near * 0.5); B.a *= mix(1.0, b.a, near);
    nrm += (b.rg * 2.0 - 1.0) * near * 0.85;
  }
  shade = 1.0;
  if (sunN > 0.0 && far < 1.0) {
    float lp = max(length(sunP), 1e-3);
    vec2 dir = sunP / lp;
    float rise = sunN / lp;                                   // climb per metre along the face
    float reach = min(ROCK_DEPTH * (1.02 - h0) / max(rise, 0.04), 22.0);
    float lod = max(0.5 * log2(max(dot(dpx, dpx), dot(dpy, dpy))) + log2(1024.0 / ROCK_TILE), 0.0);
    float jit = fract(ign(gl_FragCoord.xy) + uFrame * 0.618);
    float occ = 0.0;
    for (int i = 0; i < 6; i++) {
      float s = reach * (float(i) + jit) / 6.0;
      float hi = textureLod(uTA, vec3((p + dir * s) / ROCK_TILE, L_ROCKFAR), lod).a;
      occ = max(occ, ((hi - h0) * ROCK_DEPTH - s * rise) / (0.2 + 0.1 * s));
    }
    shade = 1.0 - saturate(occ) * (1.0 - far);
  }
}
void main() {
  vec2 xz = vWorld.xz;
  float dist = distance(vWorld, cameraPosition);
  vec3 V = (cameraPosition - vWorld) / dist;
  float cw = coreWeight(xz);
  // Under paved courts the ground is cut away, so no bump of turf shows through the stone.
  if (cw > 0.0 && textureLod(uPathTex, xz / CORE_SIZE + 0.5, 0.0).g > 0.5) discard;
  vec4 nm = texture(uNRegion, xz / REGION_SIZE + 0.5);
  float aoM = texture(uAO, vec3(xz / REGION_SIZE + 0.5, 1.0)).r;
  if (cw > 0.0) {
    nm = mix(nm, texture(uNCore, xz / CORE_SIZE + 0.5), cw);
    aoM *= mix(1.0, texture(uAO, vec3(xz / CORE_SIZE + 0.5, 0.0)).r, cw);
  }
  vec2 nd = nm.rg * 2.0 - 1.0;
  vec3 N = normalize(vec3(nd.x, sqrt(max(1.0 - dot(nd, nd), 0.0)), nd.y));
  // The baked normal has one texel per metre of ground, which smears a rim down the steep
  // face below it. Where the real face is much steeper than the map claims, trust the face.
  vec3 Ng = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (Ng.y < 0.0) Ng = -Ng;
  float steeper = smoothstep(0.1, 0.34, N.y - Ng.y);
  N = normalize(mix(N, Ng, steeper));
  nm.a = mix(nm.a, 1.0, steeper * smoothstep(0.26, 0.5, 1.0 - Ng.y));
  float curv = nm.b * 2.0 - 1.0;
  float h = vWorld.y;

  vec4 n1 = texture(uNoise, xz / 410.0);
  vec4 n2 = texture(uNoise, xz / 57.0 + 0.31);
  // Outside the core the height map has one texel every eight metres, and its slopes come
  // out smooth as clay. Break them into ribs and gullies with a few taps of noise, most on
  // steep ground, so the far ranges catch the light like weathered rock.
  float farK = (1.0 - cw) * smoothstep(500.0, 1400.0, dist);
  if (farK > 0.0) {
    float lodF = clamp(log2(dist / 600.0), 0.0, 4.0), e = 14.0;
    #define FAR_H(p) (textureLod(uNoise, (p) / 700.0, 0.0).r + 0.4 * textureLod(uNoise, (p) / 190.0 + 0.3, lodF).g)
    float f0 = FAR_H(xz), fx = FAR_H(xz + vec2(e, 0.0)), fz = FAR_H(xz + vec2(0.0, e));
    vec2 fg = vec2(fx - f0, fz - f0) * (150.0 / e);
    N = normalize(N + vec3(-fg.x, 0.0, -fg.y) * farK * (0.35 + 0.65 * smoothstep(0.02, 0.3, 1.0 - N.y)));
  }

  // --- layer weights ---
  float cliff = smoothstep(0.3, 0.7, nm.a + (n2.r - 0.5) * 0.35);
  float shore = (1.0 - smoothstep(0.5, 2.6, h + n2.g * 1.6)) * (1.0 - cliff);
  float snow = smoothstep(1000.0, 1450.0, h + n1.r * 520.0) * (1.0 - 0.75 * cliff);
  float ledge = smoothstep(0.5, 0.85, N.y + (n2.b - 0.5) * 0.3);
  float moss = cliff * ledge * smoothstep(0.35, 0.6, n1.g + n2.a * 0.3);
  float rock = cliff * (1.0 - moss);
  float flat_ = (1.0 - cliff) * (1.0 - shore);
  float soil = flat_ * saturate(smoothstep(0.1, 0.26, 1.0 - N.y) + smoothstep(0.25, 0.7, curv) * 0.7 + smoothstep(0.66, 0.8, n2.r) * 0.5);
  // Worn routes between the sites: packed earth and gravel instead of turf.
  float path = cw > 0.0 ? texture(uPathTex, xz / CORE_SIZE + 0.5).r * cw * (1.0 - cliff) : 0.0;
  soil = max(soil, path * flat_ * 0.75);
  float gravel = path * flat_ * 0.6 * smoothstep(0.35, 0.7, n2.g);
  soil -= min(soil, gravel);
  float grass = flat_ - soil - gravel;
  float lowland = 1.0 - smoothstep(26.0, 60.0, h);             // shaded forest floor in the lowlands
  float litter = grass * smoothstep(0.5, 0.7, n1.b) * lowland * 0.8;
  grass -= litter;

  vec2 dpx = dFdx(xz), dpy = dFdy(xz);
  vec4 A = vec4(0.0), B = vec4(0.0), a, b;
  float ws = 0.0, w;
  vec3 Nd = vec3(0.0);
#define TOP(layer, weight, s0) if (weight > 0.004) { layerAt(layer, xz, dpx, dpy, s0, a, b); w = weight * (0.3 + a.a); A += a * w; B += b * w; ws += w; vec2 t = b.rg * 2.0 - 1.0; Nd += w * vec3(t.x, 0.0, t.y); }
  // Grass hands over to the far meadow layer so the ground never goes flat with distance.
  float gFar = smoothstep(18.0, 70.0, dist);
  TOP(L_GRASS, grass * (1.0 - gFar), 2.6)
  TOP(L_MEADOWFAR, grass * gFar, 46.0)
  TOP(L_SOIL, soil, 3.2)
  TOP(L_PEBBLE, shore + gravel, 2.2)
  TOP(L_MOSS, moss, 3.4)
  TOP(L_LITTER, litter, 2.8)
  TOP(L_SNOW, snow * (1.0 - cliff), 6.0)
  float relief = 1.0;
  if (rock > 0.004) {
    // Triplanar on the two side planes so joints stay upright on every face.
    vec2 bw = pow(abs(N.xz) + 1e-4, vec2(6.0));
    bw /= bw.x + bw.y;
    vec3 pos = vWorld + vec3(n1.a * 9.0, 0.0, n1.r * 9.0);    // keep the tiling from lining up
    vec2 t; float sh, rs = 0.0, rw = 0.0;
    if (bw.x > 0.03) {
      rockSample(pos.zy, dist, uSunDir.zy, uSunDir.x * sign(N.x), a, b, t, sh);
      w = rock * bw.x * (0.3 + a.a); A += a * w; B += b * w; ws += w;
      Nd += w * 1.5 * vec3(0.0, t.y, t.x); rs += sh * w; rw += w;
    }
    if (bw.y > 0.03) {
      rockSample(pos.xy, dist, uSunDir.xy, uSunDir.z * sign(N.z), a, b, t, sh);
      w = rock * bw.y * (0.3 + a.a); A += a * w; B += b * w; ws += w;
      Nd += w * 1.5 * vec3(t.x, t.y, 0.0); rs += sh * w; rw += w;
    }
    relief = mix(1.0, rs / max(rw, 1e-4), saturate(rw / max(ws, 1e-4)));
  }
  A /= max(ws, 1e-4); B /= max(ws, 1e-4); Nd /= max(ws, 1e-4);
  vec3 Ns = normalize(N + Nd * 0.9);

  vec3 alb = A.rgb;
  // Large-scale colour drift so no two meadows or cliff faces look the same.
  alb *= mix(vec3(0.82, 0.9, 0.8), vec3(1.16, 1.08, 0.94), n1.r) * (0.86 + 0.28 * n2.a);
  // Under the blades the ground wears the meadow's own colours, a little darker, so what
  // shows between them reads as depth in the grass. Clover patches are darker and bluer.
  vec4 pn = texture(uNoise, xz / 13.0 + 0.7);
  float fam = meadowFamily(n1, n2, pn.r);
  float clover = meadowClover(pn.g);
  vec3 meadow = meadowTip(fam, vec2(0.5)) * mix(vec3(0.82, 0.9, 0.8), vec3(1.16, 1.08, 0.94), n1.r);
  meadow = mix(meadow, meadow * vec3(0.62, 0.92, 0.78), clover) * meadowShade(pn.b, n2.g);
  alb = mix(alb, meadow * (0.34 + 3.4 * dot(A.rgb, vec3(0.3, 0.6, 0.1))), grass * 0.9);
  // Away from the valley the green is alpine: paler and browner with height, with dark woods
  // on the middle slopes.
  float outer = 1.0 - cw, lumA = dot(A.rgb, vec3(0.3, 0.6, 0.1));
  alb = mix(alb, vec3(0.2, 0.18, 0.095) * (0.6 + 2.0 * lumA), outer * smoothstep(250.0, 900.0, h) * grass * 0.6);
  float woods = outer * grass * smoothstep(0.5, 0.62, n2.b + (n1.g - 0.5) * 0.4) * smoothstep(60.0, 250.0, h) * (1.0 - smoothstep(800.0, 1200.0, h));
  alb = mix(alb, vec3(0.028, 0.05, 0.024) * (0.7 + 1.5 * lumA), woods * 0.8);
  // The worn routes are pale, sandy earth: a warm line through the green that leads the eye.
  alb = mix(alb, vec3(0.44, 0.34, 0.215) * (0.55 + 1.9 * dot(A.rgb, vec3(0.3, 0.6, 0.1))), path * flat_ * 0.62);
  // Petals blown onto the bare earth of the paths.
  if (dist < 30.0 && path > 0.05) {
    vec2 pc = xz * 5.5, pid = floor(pc), pf = fract(pc) - 0.5;
    vec3 ph = hash32(pid);
    float pdrift = smoothstep(0.5, 0.72, textureLod(uNoise, xz / 37.0, 0.0).b) * 0.6 + 0.04;
    float pa = ph.z * 6.2832;
    vec2 pq = mat2(cos(pa), -sin(pa), sin(pa), cos(pa)) * (pf - (ph.xy - 0.5) * 0.6);
    pq.x *= 1.75;
    float petal = (1.0 - smoothstep(0.1, 0.13, length(pq))) * step(hash12(pid + 7.3), pdrift) * (1.0 - smoothstep(20.0, 30.0, dist)) * path;
    alb = mix(alb, mix(vec3(0.86, 0.5, 0.58), vec3(0.93, 0.8, 0.82), ph.x), petal * 0.9);
  }
  // Past the reach of the drawn blades and flowers the ground has to be the whole meadow:
  // the drifts of lupin, poppy, daisy and buttercup show as a broken wash of their colour.
  float farMeadow = grass * gFar;
  float drift = smoothstep(0.5, 0.68, texture(uNoise, xz / 73.0 + 0.6).b);
  float famF = fract(texture(uNoise, xz / 131.0 + 0.2).g * 3.7);
  vec3 fcol = famF < 0.34 ? vec3(0.4, 0.29, 0.72) : famF < 0.6 ? vec3(0.78, 0.2, 0.2) : famF < 0.82 ? vec3(0.86, 0.86, 0.8) : vec3(0.92, 0.68, 0.14);
  float speck = smoothstep(0.42, 0.7, texture(uNoise, xz / 5.3 + 0.13).r);
  alb = mix(alb, fcol * 0.55, drift * speck * 0.34 * farMeadow);
  // Rain streaks and damp at the foot of the cliffs.
  alb *= 1.0 - rock * 0.3 * smoothstep(0.5, 0.75, texture(uNoise, vec2(dot(xz, vec2(0.021, 0.017)), h * 0.0016)).g);
  float wet = 1.0 - smoothstep(-0.1, 0.9, h);
  alb *= mix(1.0, 0.55, wet);
  float rough = mix(B.b, 0.28, wet);
  alb = mix(alb, vec3(0.9, 0.93, 0.98), snow * cliff * 0.5);

  float ao = B.a * (0.25 + 0.75 * aoM) * (1.0 - 0.3 * saturate(curv * 1.5));
  // On a steep face one shadow-map texel spans many metres of height, so a shadow lying on
  // the ledge above would smear down the wall. Look the shadow up a texel out from the face.
  float texel = mix(REGION_SIZE / ${ie.regionRes.toFixed(1)}, CORE_SIZE / ${ie.coreRes.toFixed(1)}, cw);
  vec3 out_ = vec3(N.x, 0.0, N.z) * (1.5 * texel * smoothstep(0.3, 0.7, 1.0 - N.y) / max(length(N.xz), 1e-3));
  float vis = sunVisibility(vWorld + N * 0.35 + out_ + uSunDir * 0.25) * relief;
  vec3 col = shadeSurface(alb, rough, 0.0, Ns, V, vis, ao, 0.0);
  // Standing grass catches a low sun on its blades and glows when the sun is behind it;
  // a bare ground plane would do neither. Add what the blades would add where they are no
  // longer drawn, so near and far meadow carry the same light.
  if (farMeadow > 0.0) {
    float back = pow(saturate(dot(-V, uSunDir)), 2.0);
    col += alb * uSunColor * (0.3183 * vis * (0.16 + 0.6 * back) * farMeadow * ao);
  }
  if (cw > 0.0) col += alb * lampLight(vWorld, Ns) * ao;
  gl_FragColor = vec4(col, 1.0);
}`,Qe=class{static async loadData(e,_=()=>{}){let r=await(await fetch(new URL("scenes/vale-world.json",document.baseURI).href,{signal:e})).json();_("heights",.1);let[d,f]=await Promise.all([W_(new URL("scenes/vale-core_h.bin",document.baseURI).href,r.core,e),W_(new URL("scenes/vale-region_h.bin",document.baseURI).href,r.region,e)]);return _("maps",.5),{core:d,region:f,meta:r}}constructor(e,_,r,d){this.pipe=e,this.core=_,this.region=r,this.meta=d,this.coreRes=d.core.res,this.regionRes=d.region.res,this.coreSize=d.core.size,this.regionSize=d.region.size;let f=e.renderer;this.texHCore=P_(_,this.coreRes),this.texHRegion=P_(r,this.regionRes);let a=(o,v,s)=>{let m=v===X,u=new le(o,o,{depthBuffer:!1,type:v,format:s,generateMipmaps:m,minFilter:m?pe:K,magFilter:K});return u.texture.anisotropy=m?8:1,u};this.nCore=a(this.coreRes,X,rr),this.nRegion=a(this.regionRes,X,rr),this.ao=new Dr(this.coreRes,this.coreRes,2,{depthBuffer:!1}),Object.assign(this.ao.texture,{format:ae,type:X,generateMipmaps:!0,minFilter:pe,magFilter:K,anisotropy:8}),this.sCore=a(this.coreRes,he,Me),this.sRegion=a(this.regionRes,he,Me);let t=new D({fragment:"NORMAL_BAKE",uniforms:{uH:{value:this.texHCore},uTexel:{value:this.coreSize/this.coreRes},uRes:{value:this.coreRes}}});t.render(f,this.nCore),t.uniforms.uH.value=this.texHRegion,t.uniforms.uTexel.value=this.regionSize/this.regionRes,t.uniforms.uRes.value=this.regionRes,t.render(f,this.nRegion),t.dispose(),this.noise=new le(256,256,{depthBuffer:!1,generateMipmaps:!0,minFilter:pe,magFilter:K}),this.noise.texture.wrapS=this.noise.texture.wrapT=ne;let l=new D({fragment:"NOISE_BAKE"});l.render(f,this.noise),l.dispose(),this.layers=e.baked.sets.terrain,this.shadowBake=new D({fragment:"SHADOW_BAKE",uniforms:{uH:{value:null},uHFar:{value:this.texHRegion},uSize:{value:1},uFarSize:{value:this.regionSize},uTexel:{value:1},uSunDir:{value:e.sky.sunDir},uSteps:{value:200}}}),this.aoBake=new D({fragment:"AO_BAKE",uniforms:{uH:{value:null},uSize:{value:1},uRadius:{value:1}}}),this._queue=[],this.queueBakes(),this.uniforms={uHCore:{value:this.texHCore},uHRegion:{value:this.texHRegion},uSCore:{value:this.sCore.texture},uSRegion:{value:this.sRegion.texture}},this.surfaceUniforms={uNCore:{value:this.nCore.texture},uNRegion:{value:this.nRegion.texture},uAO:{value:this.ao.texture},uTA:{value:this.layers.a},uTB:{value:this.layers.b},uNoise:{value:this.noise.texture},uPathTex:{value:null}},this.pathMask=new le(2048,2048,{depthBuffer:!1,type:X,format:Me,generateMipmaps:!0,minFilter:pe,magFilter:K}),this.surfaceUniforms.uPathTex.value=this.pathMask.texture,e.terrainUniforms=this.uniforms,this._buildPyramid(),this._buildMesh()}bakePaths(e,_=[]){let r=[],d=[];for(let t of _)r.push(new H(t[0],t[1],t[2],t[3])),d.push(t[4]);for(let t of e)for(let l=0;l<t.length-1&&r.length<96;l++)r.push(new H(t[l][0],t[l][1],t[l+1][0],t[l+1][1]));let f=r.length;for(;r.length<96;)r.push(new H);for(;d.length<96;)d.push(0);let a=new D({fragment:"PATH_BAKE",uniforms:{uSeg:{value:r},uRad:{value:d},uCount:{value:f},uSize:{value:this.coreSize}}});a.render(this.pipe.renderer,this.pathMask),a.dispose(),this.pipe.renderer.setRenderTarget(null)}queueBakes(){this._queue.length=0;let e=256,_=(a,t)=>{for(let l=0;l<a;l+=e)for(let o=0;o<a;o+=e)this._queue.push(()=>t(o,l,e))},r=this.pipe.renderer,d=(a,t,l,o)=>(v,s,m)=>{let u=this.aoBake.uniforms;u.uH.value=t,u.uSize.value=l,u.uRadius.value=o,this.aoBake.renderRegion(r,this.ao,v,s,m,m,a)},f=(a,t,l,o,v)=>(s,m,u)=>{let p=this.shadowBake.uniforms;p.uH.value=t,p.uSize.value=l,p.uTexel.value=l/o,p.uSteps.value=v,this.shadowBake.renderRegion(r,a,s,m,u,u)};_(this.regionRes,d(1,this.texHRegion,this.regionSize,640)),_(this.coreRes,d(0,this.texHCore,this.coreSize,48)),_(this.regionRes,f(this.sRegion,this.texHRegion,this.regionSize,this.regionRes,150)),_(this.coreRes,f(this.sCore,this.texHCore,this.coreSize,this.coreRes,230)),this._queueTotal=this._queue.length}bakeStep(e=2){for(let _=0;_<e&&this._queue.length;_++)this._queue.shift()();return this._queue.length/this._queueTotal}heightAt(e,_){let r=(o,v,s)=>{let m=(e/s+.5)*v-.5,u=(_/s+.5)*v-.5,p=Math.max(0,Math.min(v-2,Math.floor(m))),x=Math.max(0,Math.min(v-2,Math.floor(u))),S=Math.max(0,Math.min(1,m-p)),i=Math.max(0,Math.min(1,u-x)),c=x*v+p;return(o[c]*(1-S)+o[c+1]*S)*(1-i)+(o[c+v]*(1-S)+o[c+v+1]*S)*i},d=Math.max(Math.abs(e),Math.abs(_))/(this.coreSize*.5),f=d<.9?0:r(this.region,this.regionRes,this.regionSize);if(d>=.985)return f;let a=r(this.core,this.coreRes,this.coreSize);if(d<=.9)return a;let t=(d-.9)/.085,l=1-t*t*(3-2*t);return f+(a-f)*l}_buildPyramid(){let e=this.regionRes,_=e/2,r=new Float32Array(_*_),d=new Float32Array(_*_);for(let f=0;f<_;f++)for(let a=0;a<_;a++){let t=this.region[2*f*e+2*a],l=this.region[2*f*e+2*a+1],o=this.region[(2*f+1)*e+2*a],v=this.region[(2*f+1)*e+2*a+1];r[f*_+a]=Math.min(t,l,o,v),d[f*_+a]=Math.max(t,l,o,v)}for(this.pyr=[{n:_,mn:r,mx:d}];_>1;){let f=_/2,a=new Float32Array(f*f),t=new Float32Array(f*f);for(let l=0;l<f;l++)for(let o=0;o<f;o++){let v=2*l*_+2*o;a[l*f+o]=Math.min(r[v],r[v+1],r[v+_],r[v+_+1]),t[l*f+o]=Math.max(d[v],d[v+1],d[v+_],d[v+_+1])}_=f,r=a,d=t,this.pyr.push({n:_,mn:r,mx:d})}this.levels=this.pyr.length,this.leaf=this.regionSize/this.pyr[0].n}_buildMesh(){let _=[],r=[];for(let a=0;a<=8;a++)for(let t=0;t<=8;t++)_.push(t,a,0);for(let a=0;a<8;a++)for(let t=0;t<8;t++){let l=a*9+t,o=l+1,v=l+8+1,s=v+1;(t+a)%2===0?r.push(l,v,o,o,v,s):r.push(l,v,s,l,s,o)}let d=new lr;d.setAttribute("position",new ue(_,3)),d.setIndex(r),this.maxNodes=4096,this.nodeData=new Float32Array(this.maxNodes*4),this.nodeAttr=new Ze(this.nodeData,4),this.nodeAttr.setUsage(r_),d.setAttribute("iNode",this.nodeAttr),d.instanceCount=0;let f=this.pipe.globals;this.lodUniforms={uLodCam:{value:new C},uLodBase:{value:64}},this.material=new ee({vertexShader:wt,fragmentShader:Mt,defines:{...this.pipe.depthDefines,SOFT_SHADOWS:1},uniforms:{...this.pipe.lit(),...this.surfaceUniforms,...this.lodUniforms}}),this.material=this.pipe.surface("TERRAIN",this.material),this.mesh=new k(d,this.material),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.geometry=d,this.lodScale=2}select(e){let _=Ot.setFromMatrixPosition(e.matrixWorld);V_.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),K_.setFromProjectionMatrix(V_,e.coordinateSystem,e.reversedDepth);let r=64*this.lodScale;this.lodUniforms.uLodCam.value.copy(_),this.lodUniforms.uLodBase.value=r;let d=this.regionSize/2,f=this.leaf,a=this.pyr,t=this.nodeData,l=this.maxNodes,o=0,v=(p,x,S,i)=>{if(o>=l)return;let c=o*4;t[c]=p,t[c+1]=x,t[c+2]=S,t[c+3]=i,o++},s=(p,x,S,i,c,T)=>{let h=Math.max(p-_.x,0,_.x-p-S),A=Math.max(i-_.y,0,_.y-c),y=Math.max(x-_.z,0,_.z-x-S);return h*h+A*A+y*y<=T*T},m=(p,x,S)=>{let i=a[p],c=f*(1<<p),T=-d+x*c,h=-d+S*c,A=i.mn[S*i.n+x]-4,y=i.mx[S*i.n+x]+4;if(!s(T,h,c,A,y,r*(1<<p)))return!1;if(Wr.min.set(T,A,h),Wr.max.set(T+c,y,h+c),!K_.intersectsBox(Wr))return!0;let b=c/2;if(p===0||!s(T,h,c,A,y,r*(1<<p-1)))v(T,h,b,p),v(T+b,h,b,p),v(T,h+b,b,p),v(T+b,h+b,b,p);else for(let E=0;E<4;E++){let R=2*x+(E&1),w=2*S+(E>>1);m(p-1,R,w)||v(T+(E&1)*b,h+(E>>1)*b,b,p)}return!0},u=this.levels-1;if(!m(u,0,0)){let p=this.regionSize/2;v(-p,-p,p,u),v(0,-p,p,u),v(-p,0,p,u),v(0,0,p,u)}this.geometry.instanceCount=o,this.nodeAttr.clearUpdateRanges(),this.nodeAttr.addUpdateRange(0,o*4),this.nodeAttr.needsUpdate=!0,this.nodeCount=o}},Ot=new C,V_=new U,K_=new d_,Wr=new _r;var zt=`
out vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Ft=`
${B}
${W}
${xe}
${j}
${re}
${Je}
${fe}
${de}
uniform sampler2D uOpaque;
uniform sampler2D uLinDepth;
uniform sampler2D uWaves;
uniform mat4 uProjJ;
uniform vec2 uResolution;
uniform float uTime;
in vec3 vWorld;

vec3 waveNormal(vec2 xz, float dist) {
  vec2 w1 = vec2(0.9, 0.35) * uTime;
  vec3 a = texture(uWaves, xz / 23.0 + w1 * 0.021).xyz * 2.0 - 1.0;
  vec3 b = texture(uWaves, xz / 7.3 - w1.yx * 0.047 + 0.37).xyz * 2.0 - 1.0;
  vec3 c = texture(uWaves, xz / 97.0 + w1 * 0.006 + 0.11).xyz * 2.0 - 1.0;
  // Fine ripples fade with distance so the far lake becomes a calm mirror instead of noise.
  float fine = 1.0 / (1.0 + dist * 0.012), mid = 1.0 / (1.0 + dist * 0.0022);
  vec2 n = a.xy * 0.34 * mid + b.xy * 0.22 * fine + c.xy * 0.3;
  return normalize(vec3(n.x, 1.0, n.y));
}

void main() {
  vec2 suv = gl_FragCoord.xy / uResolution;
  vec3 V = normalize(cameraPosition - vWorld);
  float dist = distance(cameraPosition, vWorld);
  float viewZ = -(viewMatrix * vec4(vWorld, 1.0)).z;
  vec3 N = waveNormal(vWorld.xz, dist);

  // Refraction: scene behind the surface, bent by the wave normal and limited near the shore.
  float sceneZ = texture(uLinDepth, suv).r;
  float thick = max(sceneZ - viewZ, 0.0);
  vec2 ruv = suv + N.xz * 0.035 * saturate(thick * 0.4) / (1.0 + viewZ * 0.02);
  float sceneZ2 = texture(uLinDepth, ruv).r;
  if (sceneZ2 < viewZ) { ruv = suv; sceneZ2 = sceneZ; }
  float depth = max(sceneZ2 - viewZ, 0.0) * max(V.y, 0.25);
  vec3 refr = textureLod(uOpaque, ruv, 0.0).rgb;

  float vis = sunVisibility(vWorld + vec3(0.0, 0.3, 0.0));
  vec3 skyUp = shIrradiance(vec3(0.0, 1.0, 0.0));
  vec3 light = uSunColor * max(uSunDir.y, 0.0) * vis * 0.3183 + skyUp;
  vec3 absorb = exp(-depth * vec3(0.4, 0.1, 0.08));
  // Light scattered back out of the water: bright turquoise where it is a few metres deep
  // over pale sand, settling to a deeper teal in open water.
  float shallow = exp(-depth * 0.16);
  vec3 scatter = mix(vec3(0.014, 0.1, 0.105), vec3(0.05, 0.2, 0.17), shallow) * light;
  vec3 body = refr * absorb + scatter * (1.0 - absorb.g);

  // Screen-space reflection against the linear depth, falling back to the sky.
  vec3 R = reflect(-V, N);
  R.y = abs(R.y);
  vec3 refl = sampleSky(R).rgb;
  vec3 vp = (viewMatrix * vec4(vWorld, 1.0)).xyz;
  vec3 rv = normalize((viewMatrix * vec4(R, 0.0)).xyz);
  float t = 1.5 + viewZ * 0.02, stepLen = 2.0 + viewZ * 0.045;
  float jitter = ign(gl_FragCoord.xy + fract(uTime) * 61.0);
  t += stepLen * jitter;
  float hit = 0.0; vec2 huv = suv;
  for (int i = 0; i < 28; i++) {
    vec3 p = vp + rv * t;
    vec4 c = uProjJ * vec4(p, 1.0);
    vec2 uv = c.xy / c.w * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 || c.w <= 0.0) break;
    float sz = textureLod(uLinDepth, uv, 0.0).r;
    float rz = -p.z;
    if (rz > sz && rz - sz < stepLen * 2.5 + sz * 0.06) { hit = 1.0; huv = uv; break; }
    stepLen *= 1.17;
    t += stepLen;
  }
  if (hit > 0.5) {
    vec2 edge = smoothstep(vec2(0.0), vec2(0.06), huv) * (1.0 - smoothstep(vec2(0.94), vec2(1.0), huv));
    vec3 hc = textureLod(uOpaque, huv, 0.0).rgb;
    // The reflected scene is seen through extra air; fade it toward the sky reflection a little.
    float hazeT = exp(-t * uHaze.x * 2.0);
    refl = mix(refl, mix(refl, hc, hazeT), edge.x * edge.y);
  }

  float ndv = saturate(dot(N, V));
  float fres = 0.035 + 0.965 * pow(1.0 - ndv, 5.0);
  // Sun glitter.
  vec3 H = normalize(V + uSunDir);
  float ndh = saturate(dot(N, H));
  float rough = 0.045 + 0.1 * saturate(dist / 4000.0);
  float a2 = rough * rough;
  float d = a2 / (PI * sq(ndh * ndh * (a2 - 1.0) + 1.0));
  vec3 spec = uSunColor * vis * min(d, 900.0) * (0.02 + 0.98 * pow(1.0 - saturate(dot(V, H)), 5.0)) * saturate(dot(N, uSunDir)) * 0.25;

  vec3 col = mix(body, refl, fres) + spec;
  // Soft foam line where the water meets the land.
  float shore = 1.0 - smoothstep(0.0, 0.55, thick);
  float foamN = texture(uWaves, vWorld.xz / 3.1 + uTime * 0.02).a;
  col = mix(col, light * 0.55, shore * smoothstep(0.45, 0.75, foamN + shore * 0.35) * 0.8);
  gl_FragColor = vec4(col, 1.0);
}`,xr=class{constructor(e,_){this.pipe=e;let r=e.renderer,d=e.globals,f=new le(512,512,{depthBuffer:!1,generateMipmaps:!0,minFilter:pe,magFilter:K});f.texture.wrapS=f.texture.wrapT=ne,f.texture.anisotropy=8;let a=new D({fragment:"WAVE_BAKE"});a.render(r,f),a.dispose(),this.waves=f,this.uniforms={uWaves:{value:f.texture},...e.sceneUniforms},this.material=new ee({vertexShader:zt,fragmentShader:Ft,defines:e.depthDefines,uniforms:{...this.uniforms,...e.lit(),...e.fog.uniforms}}),this.material=e.surface("WATER",this.material),this.group=new Q;let t=new k(new nr(12e4,12e4).rotateX(-Math.PI/2),this.material);t.position.y=ie.waterLevel,t.frustumCulled=!1,this.group.add(t);for(let l of ir){let o=new k(new ar(l.r+10,40).rotateX(-Math.PI/2),this.material);o.position.set(l.x,l.level,l.z),this.group.add(o)}this.group.updateMatrixWorld(!0)}};var Ct=`
in vec3 aInfo;      // x: across (-1..1), y: distance along the fall (m), z: total length (m)
out vec3 vWorld; out vec3 vInfo;
void main() {
  vWorld = position; vInfo = aInfo;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`,Dt=`
${B}
${W}
${j}
${re}
${fe}
${de}
uniform sampler2D uNoise;
uniform sampler2D uLinDepth;
uniform vec2 uResolution;
uniform float uTime;
in vec3 vWorld; in vec3 vInfo;
void main() {
  float across = vInfo.x, along = vInfo.y, total = vInfo.z;
  // Falling water speeds up, so the streak pattern stretches further down.
  float fall = sqrt(along * 19.6 + 9.0);
  float tt = uTime * 0.62;
  vec2 uv1 = vec2(across * 0.7 + 3.1, along * 0.013 - tt * 0.9 - fall * 0.012);
  vec2 uv2 = vec2(across * 1.9 - 1.3, along * 0.031 - tt * 1.5);
  vec2 uv3 = vec2(across * 4.7, along * 0.075 - tt * 2.4);
  float n = texture(uNoise, uv1).r * 0.5 + texture(uNoise, uv2).g * 0.32 + texture(uNoise, uv3).b * 0.28;
  // Thin strands and beads that fall faster than the sheet they are part of.
  float strands = texture(uNoise, vec2(across * 9.0 + 0.7, along * 0.02 - tt * 1.9 - fall * 0.02)).a;
  float fine = texture(uNoise, vec2(across * 23.0, along * 0.055 - tt * 3.2)).r;
  // The sheet breaks up into veils toward the bottom and frays at its edges.
  float breakup = smoothstep(0.0, 1.0, along / max(total, 1.0));
  float edge = 1.0 - smoothstep(0.55, 1.0, abs(across) + (n - 0.5) * 0.5);
  float mass = n * 0.72 + strands * 0.4;
  float body = smoothstep(0.3 + 0.22 * breakup, 0.56 + 0.16 * breakup, mass) * edge;
  float lip = 1.0 - smoothstep(0.0, 5.0, along);
  float alpha = saturate(body * (0.97 - 0.28 * breakup) + lip * edge * 0.8);
  // Fade into whatever the water meets so there is no hard line at the cliff or the lake.
  float sceneZ = texture(uLinDepth, gl_FragCoord.xy / uResolution).r;
  float viewZ = -(viewMatrix * vec4(vWorld, 1.0)).z;
  alpha *= saturate((sceneZ - viewZ) * 0.8 + 0.25);
  if (alpha < 0.01) discard;
  vec3 V = normalize(cameraPosition - vWorld);
  float vis = sunVisibility(vWorld + uSunDir * 1.5);
  float back = pow(saturate(dot(-V, uSunDir)), 3.0);
  vec3 light = uSunColor * 0.3183 * vis * (0.55 + 1.6 * back) + shIrradiance(vec3(0.0, 1.0, 0.0)) * 0.9;
  float white = smoothstep(0.42, 0.8, n * 0.55 + strands * 0.35 + fine * 0.3);
  vec3 col = mix(vec3(0.5, 0.64, 0.7), vec3(1.0), white) * light;
  gl_FragColor = vec4(col, alpha);
}`,Nt=`
in vec4 iPos;      // xyz: emitter, w: size
in vec4 iParam;    // x: phase, y: rise speed, z: drift, w: lifetime
uniform float uTime;
uniform vec3 uWind;
out vec2 vUv; out float vLife; out vec3 vWorld; out float vSeed;
void main() {
  float t = fract(uTime / iParam.w + iParam.x);
  vLife = t; vSeed = iParam.x;
  vec3 c = iPos.xyz + vec3(uWind.x, 0.0, uWind.z) * (t * iParam.w * 2.2 * iParam.z);
  c.y += t * iParam.y * iParam.w;
  c.xz += vec2(sin(iParam.x * 40.0), cos(iParam.x * 57.0)) * iPos.w * 0.5 * t;
  float size = iPos.w * (0.45 + 1.5 * t);
  vec3 right = normalize(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]));
  vec3 up = normalize(vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]));
  float a = iParam.x * 6.283 + t * 0.6, ca = cos(a), sa = sin(a);
  vec2 q = vec2(position.x * ca - position.y * sa, position.x * sa + position.y * ca);
  vWorld = c + (right * q.x + up * q.y) * size;
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`,Bt=`
${B}
${W}
${j}
${re}
${fe}
${de}
uniform sampler2D uNoise;
uniform sampler2D uLinDepth;
uniform vec2 uResolution;
in vec2 vUv; in float vLife; in vec3 vWorld; in float vSeed;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float puff = texture(uNoise, vUv * 0.42 + vSeed * 3.7).r;
  float a = 1.0 - smoothstep(0.0, 1.0, r + (puff - 0.5) * 0.6);
  a = a * a * smoothstep(0.0, 0.15, vLife) * (1.0 - smoothstep(0.4, 1.0, vLife)) * 0.2;
  float sceneZ = texture(uLinDepth, gl_FragCoord.xy / uResolution).r;
  float viewZ = -(viewMatrix * vec4(vWorld, 1.0)).z;
  a *= saturate((sceneZ - viewZ) * 0.12) * saturate(viewZ * 0.08);
  if (a < 0.004) discard;
  vec3 V = normalize(cameraPosition - vWorld);
  float vis = terrainSunVis(vWorld) * cloudShadow(vWorld);
  float back = pow(saturate(dot(-V, uSunDir)), 2.0);
  vec3 light = uSunColor * 0.3183 * vis * (0.5 + 2.2 * back) + shIrradiance(vec3(0.0, 1.0, 0.0));
  gl_FragColor = vec4(vec3(0.74, 0.77, 0.8) * light, a);
}`,Sr=class{constructor(e,_,r){this.pipe=e,this.terrain=_;let d=e.depthDefines,f={...e.lit(),...e.sceneUniforms,uNoise:_.surfaceUniforms.uNoise};this.fallMat=new ee({vertexShader:Ct,fragmentShader:Dt,uniforms:f,defines:d,transparent:!0,depthWrite:!1,side:jr}),this.wind=new C(.9,0,.4),this.mistMat=new ee({vertexShader:Nt,fragmentShader:Bt,uniforms:{...f,uWind:{value:this.wind}},defines:d,transparent:!0,depthWrite:!1}),this.fallMat=e.surface("FALL",this.fallMat),this.mistMat=e.surface("MIST",this.mistMat),this.group=new Q,this.falls=[];let a=[],t=[],l=[],o=[],v=ze(31337),s=(c,T,h,A,y,b,E=2.6)=>{let R=_,w=[],O=0,M=0,z=null,L=null;for(let G=0;G<400;G++){let Y=c+h*O,se=T+A*O,Ce=R.heightAt(Y,se),qr=O/E,qe=Math.max(b-4.905*qr*qr,Ce+.25),Le=[Y,qe,se];if(z&&(M+=Math.hypot(Le[0]-z[0],Le[1]-z[1],Le[2]-z[2])),w.push({p:Le,len:M}),z=Le,qe<=.4||G>6&&Ce>qe-.3&&Ce<3){L=Le;break}if(G>10&&qe<=Ce+.3&&R.heightAt(Y+h*4,se+A*4)>Ce-1.2){L=Le;break}O+=qe>Ce+1?.35:1.2}if(w.length<4||M<12)return null;let F=a.length/3,N=-A,V=h;for(let{p:G,len:Y}of w){let se=y*(.5+.12*Math.min(1,Y/30));a.push(G[0]-N*se+h*.4,G[1],G[2]-V*se+A*.4,G[0]+N*se+h*.4,G[1],G[2]+V*se+A*.4),t.push(-1,Y,M,1,Y,M)}for(let G=0;G<w.length-1;G++){let Y=F+G*2;l.push(Y,Y+1,Y+2,Y+1,Y+3,Y+2)}let Z=L??w[w.length-1].p,_e=b-Z[1],we=Math.min(44,Math.round(10+_e/5));for(let G=0;G<we;G++)o.push([Z[0]+(v()-.5)*y*1.6,Z[1]+1+v()*3,Z[2]+(v()-.5)*y*1.6,y*(1.3+v()*1.5)+_e*.03,v(),.9+v()*1.6,.4+v(),7+v()*6]);let ge=w[Math.floor(w.length*.55)].p;for(let G=0;G<5;G++)o.push([ge[0]+h*2,ge[1]-v()*_e*.25,ge[2]+A*2,y*(1+v()),v(),-1.5-v()*2,.6+v(),6+v()*5]);return this.falls.push({top:[c,b,T],end:Z,width:y,drop:_e}),Z};for(let c of ir){let[T,h]=c.out,A=c.r;for(;A<170&&_.heightAt(c.x+T*A,c.z+h*A)>c.level-2.2;)A+=1;s(c.x+T*(A-1.5),c.z+h*(A-1.5),T,h,13,c.level-.5);for(let y of[-1,1])s(c.x+T*(A-1.5)-h*y*15,c.z+h*(A-1.5)+T*y*15,T,h,4.5,c.level-1.2,2)}for(let c of r){if(c.pinnacle||c.r<140||Math.max(Math.abs(c.x),Math.abs(c.z))<1050)continue;let T=Ie(Math.round(c.x),Math.round(c.z),55),h=Math.abs(c.z-Ae(c.x));if(T>(h<1400?.7:.35))continue;let A=Math.sign(Ae(c.x)-c.z)||1,y=(T*9.7%1-.5)*1.6,b=Math.sin(y),E=Math.cos(y)*A,R=c.r*.5,w=_.heightAt(c.x+b*R,c.z+E*R);for(;R<c.r*1.5&&_.heightAt(c.x+b*R,c.z+E*R)>w-6;)w=Math.min(w,_.heightAt(c.x+b*R,c.z+E*R)+.1),R+=1.5;s(c.x+b*(R-2),c.z+E*(R-2),b,E,9+T*8,w-1.5,3.2)}let m=new tr;m.setAttribute("position",new ue(a,3)),m.setAttribute("aInfo",new ue(t,3)),m.setIndex(l);let u=new k(m,this.fallMat);u.frustumCulled=!1,u.renderOrder=2,this.group.add(u);let p=new lr;p.setAttribute("position",new ue([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),p.setIndex([0,1,2,0,2,3]);let x=new Float32Array(o.length*4),S=new Float32Array(o.length*4);o.forEach((c,T)=>{x.set(c.slice(0,4),T*4),S.set(c.slice(4),T*4)}),p.setAttribute("iPos",new Ze(x,4)),p.setAttribute("iParam",new Ze(S,4)),p.instanceCount=o.length;let i=new k(p,this.mistMat);i.frustumCulled=!1,i.renderOrder=3,this.group.add(i),this.mistCount=o.length}};var Gt=`
out vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Ht=`
${B}
${W}
${j}
uniform sampler2D uOpaque;
uniform sampler2D uLinDepth;
uniform mat4 uProjJ;
uniform vec2 uResolution;
uniform float uFrame;
uniform vec4 uPlazas[12];
in vec3 vWorld;
void main() {
  vec2 suv = gl_FragCoord.xy / uResolution;
  vec3 toCam = cameraPosition - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  float fade = 1.0 - smoothstep(50.0, 80.0, dist);
  if (fade <= 0.0 || V.y <= 0.02) discard;

  // The inlaid marble is polished; the flagstones around it are only worn smooth.
  float polished = 0.0;
  for (int i = 0; i < 12; i++) {
    float R = uPlazas[i].z;
    vec2 d = vWorld.xz - uPlazas[i].xy;
    float r = length(d) / max(R, 1e-3);
    if (R <= 0.0 || r > 1.0) continue;
    float n = uPlazas[i].w, a = atan(d.y, d.x);
    float t1 = abs(fract(a * n / TAU) - 0.5) * 2.0, t2 = abs(fract(a * n / TAU + 0.5) - 0.5) * 2.0;
    float s1 = 0.6 * mix(1.0, 0.36, pow(t1, 0.8)), s2 = 0.41 * mix(1.0, 0.45, pow(t2, 0.8));
    polished = max(polished, max(max(step(r, s1), step(r, s2)), max(step(0.655, r) * step(r, 0.7), step(0.87, r) * step(r, 0.985))));
  }
  float gloss = mix(0.42, 1.0, polished);

  // A slightly different mirror every frame: the anti-aliasing blends them into the soft
  // reflection of a honed surface rather than a wet one.
  vec2 rn = vec2(ign(gl_FragCoord.xy + uFrame * 5.588), ign(gl_FragCoord.yx + uFrame * 3.17 + 19.0)) - 0.5;
  float spread = mix(0.12, 0.04, polished);
  vec3 N = normalize(vec3(rn.x * spread, 1.0, rn.y * spread));
  vec3 R = reflect(-V, N);
  R.y = abs(R.y);
  float F = min(0.04 + 0.96 * pow(1.0 - saturate(V.y), 5.0), 0.26) * smoothstep(0.05, 0.3, V.y);

  vec3 vp = (viewMatrix * vec4(vWorld, 1.0)).xyz;
  vec3 rv = normalize((viewMatrix * vec4(R, 0.0)).xyz);
  float viewZ = -vp.z;
  float stepLen = 0.3 + viewZ * 0.028, t = 0.2 + viewZ * 0.01 + stepLen * ign(gl_FragCoord.xy + uFrame * 7.31);
  float hit = 0.0; vec2 huv = suv;
  for (int i = 0; i < 24; i++) {
    vec3 p = vp + rv * t;
    vec4 c = uProjJ * vec4(p, 1.0);
    if (c.w <= 0.0) break;
    vec2 uv = c.xy / c.w * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;
    float sz = textureLod(uLinDepth, uv, 0.0).r, rz = -p.z;
    if (rz > sz && rz - sz < stepLen * 2.0 + 0.4) { hit = 1.0; huv = uv; break; }
    stepLen *= 1.16;
    t += stepLen;
  }
  if (hit < 0.5) discard;
  vec2 edge = smoothstep(vec2(0.0), vec2(0.07), huv) * (1.0 - smoothstep(vec2(0.93), vec2(1.0), huv));
  vec3 hc = min(textureLod(uOpaque, huv, 0.0).rgb, vec3(24.0));
  // Whatever the ray hit stands in front of the sky the floor was already reflecting there.
  vec3 skyR = sampleEnv(R, 2.4);
  float k = F * gloss * fade * edge.x * edge.y * (1.0 - smoothstep(22.0, 48.0, t));
  vec3 add = (hc - skyR * 0.6) * k;
  // Never take more away than the floor has.
  vec3 base = textureLod(uOpaque, suv, 0.0).rgb;
  gl_FragColor = vec4(max(add, -0.85 * base), 0.0);
}`,Tr=class{constructor(e,_,r){this.group=new Q;let d=new ee({vertexShader:Gt,fragmentShader:Ht,uniforms:{...e.sceneUniforms,...e.sky.uniforms,uFrame:e.globals.uFrame,uPlazas:r},transparent:!0,depthWrite:!1,blending:Yr,blendEquation:Zr,blendSrc:Cr,blendDst:Cr}),f=e.surface("GLOSS",d);for(let a of _){let t=a.r?new ar(a.r,48,a.half?-Math.PI/2:0,a.half?Math.PI:Math.PI*2):new nr(a.w,a.d);t.rotateX(-Math.PI/2);let l=new k(t,f);l.position.set(a.x,a.y+.012,a.z),l.matrixAutoUpdate=!1,l.updateMatrix(),this.group.add(l)}this.group.updateMatrixWorld(!0)}};var It=`
${B}
${W}
${xe}
${j}
${re}
${Xe}
${Je}
${fe}
${de}
uniform sampler2D uDepth;
uniform sampler3D uNoise3;
uniform float uTime;
uniform float uFrame;
uniform float uMaxDist;
uniform vec3 uWindDir;
const int STEPS = 16;

// Extinction at a point: thin high haze plus low mist broken up by drifting noise.
vec2 densities(vec3 p) {
  float haze = uHaze.x * exp(-max(p.y, -200.0) / uHaze.y);
  float mist = uMist.x * exp(-max(p.y - uMist.z, -50.0) / uMist.y);
  if (mist > 1e-6) {
    vec3 q = p * (1.0 / 240.0) + uWindDir * uTime * 0.012;
    float n = textureLod(uNoise3, q, 0.0).r;
    float n2 = textureLod(uNoise3, q * 3.7 + 0.3, 0.0).r;
    mist *= smoothstep(0.25, 0.85, n * 0.75 + n2 * 0.35) * 2.6;
  }
  return vec2(haze, mist);
}

void main() {
  float d = texture(uDepth, vUv).r;
  vec3 vp = viewPosFromDepth(vUv, isSky(d) ? 0.5 : d);
  vec3 rd = normalize(worldFromView(vp) - uCamPos);
  float dist = isSky(d) ? uMaxDist : min(length(vp), uMaxDist);
  float mu = dot(rd, uSunDir);
  float phase = mix(phaseHG(mu, 0.74), phaseHG(mu, 0.2), 0.4);
  vec3 hdir = normalize(vec3(rd.x, 0.05 + max(rd.y, 0.0) * 0.35, rd.z));
  vec3 skyCol = sampleEnv(hdir, 1.0);
  vec3 ambient = shIrradiance(vec3(0.0, 1.0, 0.0));

  float jitter = ign(gl_FragCoord.xy + uFrame * 5.588);
  vec3 L = vec3(0.0);
  float T = 1.0;
  // Quadratic step distribution: fine near the camera, coarse far away.
  float prev = 0.0;
  for (int i = 0; i < STEPS; i++) {
    float f = (float(i) + jitter) / float(STEPS);
    float t1 = dist * f * f + dist * f * 0.08;
    t1 = min(t1, dist);
    float dt = t1 - prev;
    vec3 p = uCamPos + rd * (prev + dt * 0.5);
    prev = t1;
    vec2 dn = densities(p);
    float sigma = dn.x + dn.y;
    if (sigma < 1e-7) continue;
    float vis = terrainSunVis(p) * cloudShadow(p);
    // Buildings and trees: one unfiltered tap of the static map is enough for shafts.
    vec4 sc = uStaticMat * vec4(p, 1.0);
    if (max(abs(sc.x), abs(sc.y)) < 0.995) vis *= shadowTap(uShadowStatic, vec3(sc.xy * 0.5 + 0.5, sc.z + 0.004));
    vec3 S = (uSunColor * phase * vis * 1.7 + skyCol * 0.2 + ambient * 0.22) * dn.x
           + (uSunColor * (0.03 + phase * 0.9) * vis * 1.7 + ambient * 0.85) * dn.y;
    float e = exp(-sigma * dt);
    L += T * S * (1.0 - e) / sigma;
    T *= e;
  }
  outColor = vec4(L, T);
}`,gr=class{constructor(e){this.pipe=e,this.maxDist=1400,this.enabled=!0;let _=e.globals;this.pass=new D({fragment:It,defines:e.depthDefines,uniforms:{...e.lit(),...e.camUniforms,...e.fog.uniforms,uDepth:{value:null},uNoise3:{value:e.sky.noiseDetail.texture},uMaxDist:{value:this.maxDist},uWindDir:{value:new C(.9,.05,.4)},uTime:_.uTime,uFrame:_.uFrame}})}setSize(e,_){this.target?.dispose(),this.target=q(Math.max(2,Math.ceil(e/4)),Math.max(2,Math.ceil(_/4)))}render(e,_){return this.pass.uniforms.uDepth.value=_,this.pass.uniforms.uMaxDist.value=this.maxDist,this.pass.render(e,this.target),this.target.texture}};var Wt=`
${B}
${W}
${j}
uniform mat4 uProjInv;
uniform mat4 uCamWorld;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
void main() {
  vec4 v = uProjInv * vec4(vUv * 2.0 - 1.0, 0.5, 1.0);
  vec3 rd = normalize((uCamWorld * vec4(normalize(v.xyz / v.w), 0.0)).xyz);
  vec4 s = sampleSkySmooth(rd);
  vec3 col = s.rgb;
  // Sun disc with limb darkening, dimmed by the cloud transmittance stored in alpha.
  float ang = acos(clamp(dot(rd, uSunDir), -1.0, 1.0));
  float disc = 1.0 - smoothstep(0.0046, 0.0054, ang);
  float limb = 1.0 - 0.45 * sq(ang / 0.0054);
  col += uSunColor * disc * limb * 260.0 * s.a * step(0.0, rd.y + 0.004);
  // The aureole: sunlight scattered forward by the haze, far wider than the disc itself.
  float au = 0.42 * exp(-ang * 30.0) + 0.075 * exp(-ang * 8.0) + 0.013 * exp(-ang * 2.6);
  col += uSunColor * au * mix(0.3, 1.0, s.a) * smoothstep(-0.03, 0.01, rd.y);
  outColor = vec4(col, 1.0);
}`,Pt=`
uniform float uSaturation;
uniform float uContrast;
vec3 agxDefaultContrastApprox(vec3 x) {
  vec3 x2 = x * x, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
vec3 agx(vec3 c) {
  const mat3 inMat = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 outMat = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  const float minEv = -12.47393, maxEv = 4.026069;
  c = inMat * c;
  c = clamp(log2(max(c, 1e-10)), minEv, maxEv);
  c = (c - minEv) / (maxEv - minEv);
  c = agxDefaultContrastApprox(c);
  float l = luma(c);
  c = pow(max(c, 0.0), vec3(uContrast));
  c = l + uSaturation * (c - l);
  c = pow(max(outMat * c, 0.0), vec3(2.2));
  // Split tone: shadows lean cool, highlights lean warm, as in evening light.
  float lt = luma(c);
  return c * mix(vec3(0.9, 0.97, 1.09), vec3(1.04, 1.0, 0.95), smoothstep(0.04, 0.55, lt));
}`,Vt=`
${B}
${Pt}
uniform sampler2D uColor;
uniform sampler2D uBloom;
uniform float uBloomStrength;
uniform float uExposure;
uniform float uVignette;
uniform float uSharpen;
uniform vec2 uTexel;
// Reversible compression to 0..1, so sharpening treats sunlit and shaded detail alike and
// bright edges do not ring.
vec3 squash(vec3 x) { x *= uExposure; return x / (1.0 + max(x.r, max(x.g, x.b))); }
vec3 unsquash(vec3 y) { return y / (max(1.0 - max(y.r, max(y.g, y.b)), 1e-3) * uExposure); }
void main() {
  vec3 c = textureLod(uColor, vUv, 0.0).rgb;
  if (uSharpen > 0.0) {
    // Contrast-adaptive sharpening: strongest on soft detail, backing off at hard edges.
    vec3 m = squash(c);
    vec3 n = squash(textureLod(uColor, vUv + vec2(0.0, uTexel.y), 0.0).rgb), s = squash(textureLod(uColor, vUv - vec2(0.0, uTexel.y), 0.0).rgb);
    vec3 e = squash(textureLod(uColor, vUv + vec2(uTexel.x, 0.0), 0.0).rgb), w = squash(textureLod(uColor, vUv - vec2(uTexel.x, 0.0), 0.0).rgb);
    float lc = luma(m), ln = luma(n), ls = luma(s), le = luma(e), lw = luma(w);
    float mn = min(lc, min(min(ln, ls), min(le, lw))), mx = max(lc, max(max(ln, ls), max(le, lw)));
    float amp = sqrt(saturate(min(mn, 1.0 - mx) / max(mx, 1e-4)));
    float k = -amp * uSharpen * 0.2;
    vec3 sharp = clamp((m + (n + s + e + w) * k) / (1.0 + 4.0 * k), 0.0, 0.995);
    c = unsquash(sharp);
  }
  c = mix(c, textureLod(uBloom, vUv, 0.0).rgb / 6.0, uBloomStrength);
  vec2 q = vUv - 0.5;
  c *= 1.0 - uVignette * smoothstep(0.25, 1.1, dot(q, q) * 2.2);
  c = agx(c * uExposure);
  c = linearToSrgb(saturate(c));
  c += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(c, 1.0);
}`,Kt=`
uniform sampler2D uDepth;
uniform mat4 uProjInv;
void main() {
  float d = texture(uDepth, vUv).r;
#ifdef REVERSED_DEPTH
  vec4 v = uProjInv * vec4(vUv * 2.0 - 1.0, d, 1.0);
  outColor = vec4(d <= 0.0 ? 1.0e6 : -v.z / v.w);
#else
  vec4 v = uProjInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  outColor = vec4(d >= 1.0 ? 1.0e6 : -v.z / v.w);
#endif
}`,Ut=`
uniform sampler2D uTex;
void main() { outColor = texture(uTex, vUv); }`,Pe=class{constructor(e,_={}){let r=new v_({canvas:e,antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:"high-performance",reversedDepthBuffer:!0});r.outputColorSpace=Jr,r.toneMapping=$r,r.autoClear=!1,r.info.autoReset=!1,r.setPixelRatio(1),this.renderer=r,this.reversed=r.capabilities.reversedDepthBuffer===!0,this.depthDefines=this.reversed?{REVERSED_DEPTH:1}:{},this.scene=new me,this.sceneT=new me,this.scene.matrixWorldAutoUpdate=!1,this.sceneT.matrixWorldAutoUpdate=!1,this.camera=new De(55,16/9,.3,12e4),this.renderScale=_.renderScale??1,this.exposure=.29,this.bloomStrength=.1,this.time=0,this.onBeforeScene=[],this.sky=new Ge(r,_.sky),this.globals={uTime:{value:0},uFrame:{value:0},uSunDir:{value:this.sky.sunDir},uSunColor:{value:this.sky.sunColor},uSH:{value:this.sky.sh},uBounce:{value:.07},uLamps:{value:Array.from({length:8},()=>new H)},...this.sky.uniforms},this.camUniforms={uProjInv:{value:new U},uCamWorld:{value:new U},uCamPos:{value:new C}},this.shadows=new ye(this,_.shadows),this.cloudShadow=new H(0,0,.7,.72),this.terrainUniforms={},this.skyPass=new D({fragment:Wt,far:this.reversed,uniforms:{...this.sky.uniforms,...this.camUniforms,uSunDir:this.globals.uSunDir,uSunColor:this.globals.uSunColor}}),this.sceneUniforms={uOpaque:{value:null},uLinDepth:{value:null},uProjJ:{value:new U},uResolution:{value:new I}},this.linDepthPass=new D({fragment:Kt,defines:this.depthDefines,uniforms:{uDepth:{value:null},uProjInv:this.camUniforms.uProjInv}}),this.copyPass=new D({fragment:Ut,uniforms:{uTex:{value:null}}}),this.fog=new mr(this),this.ao=new pr(this),this.taa=new ur(this),this.bloom=new He,this.tonemap=new D({fragment:Vt,uniforms:{uColor:{value:null},uBloom:{value:null},uBloomStrength:{value:.06},uExposure:{value:this.exposure},uSaturation:{value:1.42},uContrast:{value:1.14},uVignette:{value:.22},uSharpen:{value:.5},uTexel:{value:new I}}}),this._viewProj=new U,this.setSize(e.clientWidth||1280,e.clientHeight||720)}resetGL(){if(this.renderer.resetState(),this.reversed){let e=this.renderer.state.buffers.depth;e.setReversed(!0),e.setClear(1)}}attachWorld(){this.volumetrics=new gr(this),this.volumetrics.setSize(this.rw,this.rh)}lit(){let e=this.globals;return{...this.sky.uniforms,...this.shadows.uniforms,...this.terrainUniforms,uSunDir:e.uSunDir,uSunColor:e.uSunColor,uSH:e.uSH,uBounce:e.uBounce,uLamps:e.uLamps,uTime:e.uTime,uFrame:e.uFrame,uWeatherTex:{value:this.sky.weather.texture},uCloudShadow:{value:this.cloudShadow}}}setSize(e,_,r=!1){this.displayW=Math.max(2,Math.floor(e)),this.displayH=Math.max(2,Math.floor(_)),r||this.renderer.setSize(this.displayW,this.displayH,!1);let d=Math.max(2,Math.round(this.displayW*this.renderScale)),f=Math.max(2,Math.round(this.displayH*this.renderScale));this.rw=d,this.rh=f,this.rtScene?.dispose(),this.rtFog?.dispose(),this.rtScene=q(d,f,{depthBuffer:!0}),this.rtScene.depthTexture=new Oe(d,f,te),this.rtScene.depthTexture.minFilter=this.rtScene.depthTexture.magFilter=$,this.rtFog=q(d,f),this.volumetrics?.setSize(d,f),this.ao.setSize(d,f),this.rtOpaque?.dispose(),this.rtLinDepth?.dispose(),this.rtOpaque=q(d,f),this.rtLinDepth=q(d,f,{type:te,format:ae,minFilter:$,magFilter:$}),this.sceneUniforms.uOpaque.value=this.rtOpaque.texture,this.sceneUniforms.uLinDepth.value=this.rtLinDepth.texture,this.sceneUniforms.uResolution.value.set(d,f),r||(this.taa.setSize(this.displayW,this.displayH),this.bloom.setSize(this.displayW,this.displayH)),this.tonemap.uniforms.uTexel.value.set(1/this.displayW,1/this.displayH),this.camera.aspect=this.displayW/this.displayH,this.camera.updateProjectionMatrix()}setLamps(e,_=2){this.lampList=e.map(([r,d,f],a)=>({x:r,y:d,z:f,s:_,i:a,d:0}))}_updateLamps(e){let _=this.lampList,r=this.globals.uLamps.value;if(!_||!_.length)return;let d=e.position;for(let f of _)f.d=Math.hypot(f.x-d.x,f.y-d.y,f.z-d.z);_.sort((f,a)=>f.d-a.d);for(let f=0;f<8;f++){let a=_[f],t=a?a.s*(1-Math.min(1,Math.max(0,(a.d-60)/30)))*(.94+.06*Math.sin(this.time*6.3+a.i*2.4)):0;a&&t>0?r[f].set(a.x,a.y,a.z,t):r[f].set(0,0,0,0)}}setRenderScale(e){this.renderScale=e,this.setSize(this.displayW,this.displayH,!0),this.tonemap.uniforms.uSharpen.value=.45+.5*Math.min(1,Math.max(0,(1-e)/.45))}render(e,_={}){let r=this.renderer;this.time+=e,this.globals.uTime.value=this.time,this.globals.uFrame.value=(this.globals.uFrame.value+1)%64,this._updateLamps(this.camera),r.info.reset(),this.sky.update(e);let d=this.camera;d.updateMatrixWorld(),this.reversed&&(d._reversedDepth=!0),d.updateProjectionMatrix(),this._viewProj.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse),this.taa.applyJitter(d,this.rw,this.rh),this.camUniforms.uProjInv.value.copy(d.projectionMatrixInverse),this.camUniforms.uCamWorld.value.copy(d.matrixWorld),this.camUniforms.uCamPos.value.setFromMatrixPosition(d.matrixWorld);for(let v of this.onBeforeScene)v(d,e);this.cloudShadow.x=this.sky.cloudTime*14,this.cloudShadow.y=this.sky.cloudTime*5,this.shadows.update(d),r.setRenderTarget(this.rtScene),r.clear(!1,!0,!1),this.reversed||(this.skyPass.render(r,this.rtScene),r.setRenderTarget(this.rtScene)),r.render(this.scene,d),this.reversed&&this.skyPass.render(r,this.rtScene),this.sceneT.children.length&&(this.copyPass.uniforms.uTex.value=this.rtScene.texture,this.copyPass.render(r,this.rtOpaque),this.linDepthPass.uniforms.uDepth.value=this.rtScene.depthTexture,this.linDepthPass.render(r,this.rtLinDepth),this.sceneUniforms.uProjJ.value.copy(d.projectionMatrix),r.setRenderTarget(this.rtScene),r.render(this.sceneT,d));let f=this.volumetrics?.enabled?this.volumetrics.render(r,this.rtScene.depthTexture):null,a=this.ao.enabled?this.ao.render(r,this.rtScene.depthTexture,d):null;this.fog.render(r,this.rtScene.texture,this.rtScene.depthTexture,this.rtFog,f,this.volumetrics?.maxDist??0,a);let t=this.rtFog.texture;if(this.taa.enabled&&(t=this.taa.render(r,this.rtFog.texture,this.rtScene.depthTexture,this.rw,this.rh),this.taa.prevViewProj.copy(this._viewProj)),_.toScreen===!1)return t;let l=this.bloom.render(r,t),o=this.tonemap.uniforms;o.uColor.value=this.debugTex??t,o.uBloom.value=l,o.uBloomStrength.value=this.debugTex?0:this.bloomStrength??.06,o.uExposure.value=this.exposure,this.tonemap.render(r,null)}};var g={ASHLAR:0,MARBLE:1,GOLD:2,ROOF:3,PAVING:4,FRIEZE:5,GLASS:6,DARK:7},hr=Math.PI*2,P=class{constructor(){this.pos=[],this.nrm=[],this.mat=[],this.idx=[],this.m=new U,this.stack=[],this.matId=g.ASHLAR,this.flip=!1,this._v=new C,this._n=new C,this._nm=new __}get vertexCount(){return this.pos.length/3}get triCount(){return this.idx.length/3}push(){return this.stack.push(this.m.clone()),this}pop(){return this.m.copy(this.stack.pop()),this}translate(e,_,r){return this.m.multiply(Ve.makeTranslation(e,_,r)),this}rotateY(e){return this.m.multiply(Ve.makeRotationY(e)),this}rotateX(e){return this.m.multiply(Ve.makeRotationX(e)),this}rotateZ(e){return this.m.multiply(Ve.makeRotationZ(e)),this}scale(e,_,r){return this.m.multiply(Ve.makeScale(e,_,r)),this}shearYX(e){return this.m.multiply(Ve.set(1,0,0,0,e,1,0,0,0,0,1,0,0,0,0,1)),this}at(e,_,r,d,f){return this.push().translate(e,_,r),d&&this.rotateY(d),f(this),this.pop()}mat_(e){return this.matId=e,this}vert(e,_,r,d,f,a){let t=this._v.set(e,_,r).applyMatrix4(this.m);this._nm.getNormalMatrix(this.m);let l=this._n.set(d,f,a).applyMatrix3(this._nm).normalize();return this.pos.push(t.x,t.y,t.z),this.nrm.push(l.x,l.y,l.z),this.mat.push(this.matId),this.pos.length/3-1}tri(e,_,r){this.flip?this.idx.push(e,r,_):this.idx.push(e,_,r)}quad(e,_,r,d){let f=_[0]-e[0],a=_[1]-e[1],t=_[2]-e[2],l=d[0]-e[0],o=d[1]-e[1],v=d[2]-e[2],s=a*v-t*o,m=t*l-f*v,u=f*o-a*l,p=Math.hypot(s,m,u)||1;s/=p,m/=p,u/=p;let x=this.vert(e[0],e[1],e[2],s,m,u),S=this.vert(_[0],_[1],_[2],s,m,u),i=this.vert(r[0],r[1],r[2],s,m,u),c=this.vert(d[0],d[1],d[2],s,m,u);this.tri(x,S,i),this.tri(x,i,c)}triFlat(e,_,r){let d=_[0]-e[0],f=_[1]-e[1],a=_[2]-e[2],t=r[0]-e[0],l=r[1]-e[1],o=r[2]-e[2],v=f*o-a*l,s=a*t-d*o,m=d*l-f*t,u=Math.hypot(v,s,m)||1;v/=u,s/=u,m/=u,this.tri(this.vert(e[0],e[1],e[2],v,s,m),this.vert(_[0],_[1],_[2],v,s,m),this.vert(r[0],r[1],r[2],v,s,m))}box(e,_,r,d,f,a,t=""){let l=e+d,o=_+f,v=r+a;return t.includes("+x")||this.quad([l,_,v],[l,_,r],[l,o,r],[l,o,v]),t.includes("-x")||this.quad([e,_,r],[e,_,v],[e,o,v],[e,o,r]),t.includes("+y")||this.quad([e,o,v],[l,o,v],[l,o,r],[e,o,r]),t.includes("-y")||this.quad([e,_,r],[l,_,r],[l,_,v],[e,_,v]),t.includes("+z")||this.quad([e,_,v],[l,_,v],[l,o,v],[e,o,v]),t.includes("-z")||this.quad([l,_,r],[e,_,r],[e,o,r],[l,o,r]),this}cbox(e,_,r,d,f,a,t){return this.box(e-d/2,_,r-a/2,d,f,a,t)}lathe(e,_,{smooth:r=!0,a0:d=0,a1:f=hr,capTop:a=!1,capBottom:t=!1,phase:l=0}={}){let o=Math.abs(f-d-hr)<1e-6,v=e.length,s=e.map((u,p)=>{let x=e[Math.max(0,p-1)],S=e[Math.min(v-1,p+1)],i=S[0]-x[0],c=S[1]-x[1],T=Math.hypot(i,c)||1;return[c/T,-i/T]});for(let u=0;u<_;u++){let p=d+(f-d)*u/_+l,x=d+(f-d)*(u+1)/_+l,S=(p+x)/2;for(let i=0;i<v-1;i++){let[c,T]=e[i],[h,A]=e[i+1];if(c<1e-5&&h<1e-5)continue;let y=(z,L,F,N,V)=>{let Z=Math.cos(F),_e=Math.sin(F),we=Math.cos(V),ge=Math.sin(V);return this.vert(z*Z,L,z*_e,s[N][0]*we,s[N][1],s[N][0]*ge)},b=r?p:S,E=r?x:S,R=y(c,T,p,i,b),w=y(c,T,x,i,E),O=y(h,A,p,i+1,b),M=y(h,A,x,i+1,E);c>1e-5&&this.tri(R,M,w),h>1e-5&&this.tri(R,O,M)}}let m=(u,p)=>{let[x,S]=e[u];if(x<1e-5)return;let i=this.vert(0,S,0,0,p?1:-1,0);for(let c=0;c<_;c++){let T=d+(f-d)*c/_+l,h=d+(f-d)*(c+1)/_+l,A=this.vert(x*Math.cos(T),S,x*Math.sin(T),0,p?1:-1,0),y=this.vert(x*Math.cos(h),S,x*Math.sin(h),0,p?1:-1,0);p?this.tri(i,y,A):this.tri(i,A,y)}};return a&&m(v-1,!0),t&&m(0,!1),this}prism(e,_,r,d,f,a={}){return this.lathe([[e,r],[_,d]],f,{smooth:!1,phase:Math.PI/f,...a})}ribbon(e,_,r,d=!0){let f=e.length,a=d?f:f-1;for(let t=0;t<a;t++){let l=e[t],o=e[(t+1)%f];this.quad([l[0],l[1],_],[o[0],o[1],_],[o[0],o[1],r],[l[0],l[1],r])}return this}build(){let e=new tr;return e.setAttribute("position",new ue(this.pos,3)),e.setAttribute("normal",new ue(this.nrm,3)),e.setAttribute("aMat",new ue(this.mat,1)),e.setIndex(this.pos.length/3>65535?new n_(this.idx,1):new a_(this.idx,1)),e.computeBoundingSphere(),e.computeBoundingBox(),e}},Ve=new U;function Rr(n,e=1,_=12){let r=n/2,d=[];if(e<=.5){for(let v=0;v<=_;v++){let s=Math.PI*(1-v/_);d.push([Math.cos(s)*r,Math.sin(s)*r])}return d}let f=e*n,a=f-r,t=Math.sqrt(Math.max(f*f-a*a,0)),l=Math.atan2(t,-a),o=Math.floor(_/2);for(let v=0;v<=o;v++){let s=Math.PI+(l-Math.PI)*(v/o);d.push([a+Math.cos(s)*f,Math.sin(s)*f])}for(let v=o-1;v>=0;v--)d.push([-d[v][0],d[v][1]]);return d}function Ar(n,e=1){if(e<=.5)return n/2;let _=e*n,r=_-n/2;return Math.sqrt(Math.max(_*_-r*r,0))}function Ke(n,e,_,r,d,f,a,t,l,o=1,v=12){let s=f/2,m=-f/2,u=a-t/2,p=a+t/2,x=Rr(t,o,v).map(([i,c])=>[a+i,l+c]),S=(i,c)=>{let T=(h,A,y,b)=>c?n.quad([h[0],h[1],i],[A[0],A[1],i],[y[0],y[1],i],[b[0],b[1],i]):n.quad([b[0],b[1],i],[y[0],y[1],i],[A[0],A[1],i],[h[0],h[1],i]);u>e+1e-4&&T([e,r],[u,r],[u,d],[e,d]),_>p+1e-4&&T([p,r],[_,r],[_,d],[p,d]);for(let h=0;h<x.length-1;h++)T(x[h],x[h+1],[x[h+1][0],d],[x[h][0],d])};S(s,!0),S(m,!1),n.quad([u,r,s],[u,r,m],[u,l,m],[u,l,s]),n.quad([p,r,m],[p,r,s],[p,l,s],[p,l,m]);for(let i=0;i<x.length-1;i++){let c=x[i],T=x[i+1];n.quad([c[0],c[1],s],[c[0],c[1],m],[T[0],T[1],m],[T[0],T[1],s])}n.quad([e,d,s],[_,d,s],[_,d,m],[e,d,m]),n.quad([e,r,m],[e,r,s],[e,d,s],[e,d,m]),n.quad([_,r,s],[_,r,m],[_,d,m],[_,d,s])}function Ue(n,e,_,r,d,f,a=1,t=10){let l=e-d/2,o=e+d/2;n.quad([l,_,r],[o,_,r],[o,f,r],[l,f,r]);let v=Rr(d,a,t).map(([s,m])=>[e+s,f+m]);for(let s=0;s<v.length-1;s++)n.triFlat([e,f,r],[v[s+1][0],v[s+1][1],r],[v[s][0],v[s][1],r])}function ce(n,e,_,r,d,f,a,t,l,o=10){let v=Rr(d+t*2,a,o).map(([x,S])=>[e+x,f+S]),s=Rr(d,a,o).map(([x,S])=>[e+x,f+S]),m=r+l;for(let x=0;x<v.length-1;x++)n.quad([s[x][0],s[x][1],m],[s[x+1][0],s[x+1][1],m],[v[x+1][0],v[x+1][1],m],[v[x][0],v[x][1],m]),n.quad([v[x][0],v[x][1],m],[v[x+1][0],v[x+1][1],m],[v[x+1][0],v[x+1][1],r],[v[x][0],v[x][1],r]);let u=e-d/2,p=e+d/2;n.box(u-t,_,r,t,f-_,l,"-z"),n.box(p,_,r,t,f-_,l,"-z")}function Fe(n,e,_,{sides:r=12,shaftMat:d=g.MARBLE,gold:f=!0}={}){let a=e,t=_;n.mat_(g.MARBLE).cbox(0,0,0,a*2.9,a*.5,a*2.9),n.mat_(d).lathe([[a*1.32,a*.5],[a*1.36,a*.72],[a*1.12,a*.86],[a*1.18,a*1.05],[a,a*1.25],[a*.98,t*.4],[a*.84,t-a*2.3]],r),n.mat_(f?g.GOLD:g.MARBLE).lathe([[a*.86,t-a*2.3],[a*.98,t-a*2.15],[a*.86,t-a*2]],r),n.mat_(g.MARBLE).lathe([[a*.84,t-a*2],[a*.92,t-a*1.5],[a*1.25,t-a*.75],[a*1.42,t-a*.45]],r),n.cbox(0,t-a*.45,0,a*3,a*.45,a*3)}function oe(n,e,_,{sides:r=8,mat:d=g.ROOF,finial:f=!0}={}){let a=e,t=_;n.mat_(g.MARBLE).prism(a*1.12,a*1.12,0,a*.18,r,{capTop:!0}),d===g.ROOF?(n.mat_(g.ROOF).lathe([[a,a*.18],[a*.8,t*.16],[a*.5,t*.48]],r,{smooth:!1,phase:Math.PI/r}),n.mat_(g.GOLD).lathe([[a*.5,t*.48],[a*.56,t*.487],[a*.56,t*.5],[a*.485,t*.507],[a*.2,t*.84],[a*.045,t]],r,{smooth:!1,phase:Math.PI/r})):n.mat_(d).lathe([[a,a*.18],[a*.8,t*.16],[a*.5,t*.48],[a*.2,t*.84],[a*.045,t]],r,{smooth:!1,phase:Math.PI/r}),f&&(n.mat_(g.GOLD).lathe([[a*.1,t*.84],[a*.24,t*.86],[a*.24,t*.875],[a*.08,t*.89]],8),n.lathe([[a*.045,t],[a*.13,t+a*.14],[a*.16,t+a*.28],[a*.1,t+a*.42],[a*.022,t+a*.6],[a*.012,t+a*1.6],[0,t+a*1.8]],8))}function Er(n,e,{kind:_=1,sides:r=20,ribs:d=8,mat:f=g.MARBLE,lantern:a=!0}={}){let t=e,l=[],o=12,v=_===1?1.22:1;for(let s=0;s<=o;s++){let m=s/o*Math.PI*.5,u=_===1?1+.06*Math.sin(m*2):1;l.push([Math.cos(m)*t*u*(_===1?Math.pow(Math.cos(m),.12):1),Math.sin(m)*t*v])}if(l[o][0]=t*.05,n.mat_(g.MARBLE).lathe([[t*1.06,-t*.1],[t*1.09,-t*.03],[t*1.02,0]],r),n.mat_(f).lathe(l,r),d){n.mat_(g.GOLD);let s=l.map(([u,p])=>[u+t*.022,p]),m=.055;for(let u=0;u<d;u++)n.lathe(s,1,{a0:u/d*hr-m/2,a1:u/d*hr+m/2,smooth:!1})}if(a){let s=t*v;n.mat_(g.GOLD).lathe([[t*.1,s-t*.02],[t*.14,s+t*.05],[t*.07,s+t*.1],[t*.11,s+t*.2],[t*.03,s+t*.32],[t*.015,s+t*.75],[0,s+t*.82]],8)}return t*v}function Te(n,e,{height:_=1.05,detail:r=1}={}){let f=Math.max(1,Math.round(e/3.2)),a=e/f;n.mat_(g.MARBLE),n.box(0,0,-.17,e,.14,.34),n.box(0,_-.16,-.2,e,.16,.4);for(let t=0;t<=f;t++)n.box(t*a-.19,0,-.19,.38,_+.1,.38),n.at(t*a,0,0,0,l=>l.mat_(g.GOLD).lathe([[.1,_+.1],[.17,_+.2],[.11,_+.33],[0,_+.4]],6)),n.mat_(g.MARBLE);if(r>0){let t=Math.max(2,Math.round(a/.42));for(let l=0;l<f;l++)for(let o=1;o<t;o++)n.at(l*a+o*a/t,.14,0,0,v=>v.lathe([[.075,0],[.105,.12],[.05,.3],[.085,.55],[.05,_-.4],[.075,_-.3]],6))}else n.box(0,.14,-.05,e,_-.3,.1)}function Pr(n,e,_,r,{solid:d=!0}={}){let f=Math.max(1,Math.round(_/.17)),a=e/f,t=_/f;n.mat_(g.PAVING);for(let l=0;l<f;l++)n.box(l*a,d?0:l*t,-r/2,a+.02,d?(l+1)*t:t,r,d?l===f-1?"-y":"-y+x":"")}var Kr=Math.PI*2;function Vr(n,e,_,r,d,f){let a=e/_*Kr;n.push().rotateY(Math.PI/2-a).translate(0,r,d),f(n),n.pop()}function yr(n,e,_,{detail:r=1,sharp:d=1.15,gold:f=!1}={}){let a=Ar(e,d),t=Math.max(.2,_-a);n.mat_(g.GLASS),Ue(n,0,0,.04,e,t,d,r?10:6),r&&(n.mat_(f?g.GOLD:g.MARBLE),ce(n,0,0,0,e,t,d,Math.max(.14,e*.12),.16,10),n.mat_(g.MARBLE).box(-e/2-.3,-.22,0,e+.6,.22,.3),e>1.6&&n.mat_(g.DARK).box(-.05,0,.05,.1,t+a*.55,.06))}function ve(n,{r:e=6,h:_=40,sides:r=8,stages:d=3,top:f="spire",spireH:a,detail:t=1,foot:l=14,glassEvery:o=1}={}){let v=_/d;n.mat_(g.ASHLAR).prism(e*1.14,e*1.08,-l,.01,r),n.mat_(g.MARBLE).prism(e*1.1,e*1.1,0,.9,r,{capTop:!0});let s=e;for(let u=0;u<d;u++){let p=u*v,x=p+v,S=s*.93;n.mat_(g.ASHLAR).prism(s,s,p,x,r),n.mat_(u===d-1?g.GOLD:g.MARBLE).lathe([[s,x-.9],[s+.38,x-.55],[s+.52,x-.1],[s+.52,x],[S,x+.01]],r,{smooth:!1,phase:Math.PI/r}),t&&n.mat_(g.FRIEZE).prism(s+.06,s+.06,x-1.9,x-.9,r);let i=s*Math.cos(Math.PI/r),c=2*s*Math.sin(Math.PI/r);for(let T=0;T<r;T+=o){let h=Math.min(c*.36,2.6),A=v*(u===d-1?.62:.5);Vr(n,T,r,p+v*.2,i,y=>yr(y,h,A,{detail:t})),t&&Vr(n,T,r,p,i,y=>{y.mat_(g.MARBLE).box(-c/2,0,-.02,.5,v-.9,.3)})}s=S}let m=_;if(n.mat_(g.MARBLE).prism(s*1.12,s*1.12,m,m+1.1,r,{capTop:!0}),t&&r<=8)for(let u=0;u<r;u++){let p=u/r*Kr+Math.PI/r;n.at(Math.cos(p)*s*1.08,m+1.1,Math.sin(p)*s*1.08,0,x=>oe(x,s*.1,s*.85,{sides:4,mat:g.MARBLE}))}if(m+=1.1,f==="spire"){let u=a??_*.6;n.at(0,m,0,0,p=>oe(p,s*.96,u,{sides:r})),m+=u*1.1}else f==="dome"?(n.mat_(g.ASHLAR).prism(s*.9,s*.9,m,m+s*.5,16),n.at(0,m+s*.5,0,0,u=>{m+=s*.5+Er(u,s*.92,{sides:t?20:12,ribs:8})*1.7})):(n.at(0,m,0,0,u=>oe(u,s*.5,s*2.4,{sides:r})),m+=s*2.6);return m}function br(n,{w:e=40,d:_=18,h:r=24,bays:d=6,detail:f=1,foot:a=14,door:t=!0}={}){n.mat_(g.ASHLAR).box(-e/2-.8,-a,-_/2-.8,e+1.6,a+1.2,_+1.6),n.box(-e/2,1.2,-_/2,e,r-1.2,_,"-y"),n.mat_(g.MARBLE).box(-e/2-.5,r,-_/2-.5,e+1,.9,_+1),f&&n.mat_(g.FRIEZE).box(-e/2-.08,r-1.3,-_/2-.08,e+.16,1.3,_+.16,"+y-y");let l=e/d;for(let u of[1,-1]){n.push(),u<0&&n.rotateY(Math.PI);for(let p=0;p<d;p++){let x=-e/2+(p+.5)*l;n.at(x,r*.16,_/2,0,S=>yr(S,Math.min(l*.42,3.4),r*.66,{detail:f}))}for(let p=0;p<=d;p++){let x=-e/2+p*l;n.mat_(g.ASHLAR).box(x-.7,0,_/2,1.4,r*.82,1.6,"-z"),n.mat_(g.MARBLE).box(x-.8,r*.82,_/2,1.6,.4,1.75,"-z"),f&&n.at(x,r*.82+.4,_/2+.85,0,S=>oe(S,.5,r*.22,{sides:4,mat:g.MARBLE}))}n.pop()}for(let u of[1,-1])n.push(),n.rotateY(u>0?Math.PI/2:-Math.PI/2),n.at(0,r*.34,e/2,0,p=>yr(p,_*.3,r*.6,{detail:f,gold:!0})),t&&u>0&&(n.mat_(g.DARK),n.at(0,0,e/2,0,p=>Ue(p,0,0,.05,_*.2,r*.16,1,8)),n.mat_(g.GOLD),n.at(0,0,e/2,0,p=>ce(p,0,0,0,_*.2,r*.16,1,.3,.3,8))),n.pop();let o=_*.5,v=r+.9,s=e/2+.6,m=_/2+.6;if(n.mat_(g.ROOF),n.quad([-s,v,m],[s,v,m],[s,v+o,0],[-s,v+o,0]),n.quad([s,v,-m],[-s,v,-m],[-s,v+o,0],[s,v+o,0]),n.mat_(g.ASHLAR),n.triFlat([s,v,m],[s,v,-m],[s,v+o,0]),n.triFlat([-s,v,-m],[-s,v,m],[-s,v+o,0]),n.mat_(g.GOLD).box(-s,v+o-.1,-.22,s*2,.4,.44),f)for(let u of[-1,1])n.at(u*s,v+o+.2,0,0,p=>oe(p,.45,5,{sides:4,mat:g.GOLD}));return v+o}function wr(n,{r:e=5,colH:_=5.6,n:r=8,detail:d=1}={}){n.mat_(g.PAVING).lathe([[e+1.5,-3],[e+1.5,.2],[e+1.1,.2],[e+1.1,.4],[e+.7,.4],[e+.7,.6],[0,.6]],d?28:14);for(let t=0;t<r;t++){let l=t/r*Kr;n.at(Math.cos(l)*(e-.35),.6,Math.sin(l)*(e-.35),0,o=>Fe(o,.34,_,{sides:d?12:6}))}let f=.6+_,a=d?28:14;n.mat_(g.MARBLE).lathe([[e-1,f],[e+.12,f],[e+.12,f+.5]],a),n.mat_(g.FRIEZE).lathe([[e+.06,f+.5],[e+.06,f+1.2]],a),n.mat_(g.GOLD).lathe([[e+.06,f+1.2],[e+.4,f+1.45],[e+.4,f+1.6],[e-.3,f+1.62]],a),n.at(0,f+1.6,0,0,t=>Er(t,e-.3,{sides:a,ribs:r}))}function Lr(n,{w:e=30,d:_=20,depth:r=20,rail:d="nsew",detail:f=1}={}){n.mat_(g.ASHLAR).box(-e/2,-r,-_/2,e,r-.3,_,"+y-y"),n.mat_(g.MARBLE).box(-e/2-.35,-.75,-_/2-.35,e+.7,.45,_+.7),n.mat_(g.PAVING).box(-e/2,-.3,-_/2,e,.3,_,"-y");let a=(t,l,o)=>{for(let v=0;v<=l;v++)o(-t/2+v*t/l)};n.mat_(g.ASHLAR),a(e,Math.max(2,Math.round(e/9)),t=>{n.box(t-.6,-r,_/2,1.2,r-.75,.55,"-z"),n.box(t-.6,-r,-_/2-.55,1.2,r-.75,.55,"+z")}),a(_,Math.max(2,Math.round(_/9)),t=>{n.box(e/2,-r,t-.6,.55,r-.75,1.2,"-x"),n.box(-e/2-.55,-r,t-.6,.55,r-.75,1.2,"+x")}),d.includes("s")&&n.at(-e/2,0,_/2-.25,0,t=>Te(t,e,{detail:f})),d.includes("n")&&n.at(-e/2,0,-_/2+.25,0,t=>Te(t,e,{detail:f})),d.includes("e")&&n.at(e/2-.25,0,_/2,Math.PI/2,t=>Te(t,_,{detail:f})),d.includes("w")&&n.at(-e/2+.25,0,_/2,Math.PI/2,t=>Te(t,_,{detail:f}))}function be(n,e,{bay:_=4.4,colH:r=4.8,t:d=.9,top:f=1.5,detail:a=1,colR:t=.33,grand:l=!1}={}){let o=Math.max(1,Math.round(e/_)),v=e/o,s=l?t*2.8:.9,m=a?12:6,u=Ar(v-s,.85),p=r+u+f;for(let x=0;x<=o;x++)if(n.at(x*v,0,0,0,S=>Fe(S,t,r,{sides:m})),l){for(let S of[-1,1])n.at(x*v,0,S*t*1.2,0,i=>Fe(i,t*.42,r,{sides:8}));n.at(x*v,p+.22,0,0,S=>oe(S,t*.6,t*5,{sides:4,mat:g.MARBLE}))}n.mat_(g.MARBLE);for(let x=0;x<o;x++)Ke(n,x*v,(x+1)*v,r,p,d,(x+.5)*v,v-s,r,.85,a?12:6);if(l){for(let x=0;x<o;x++){let S=(x+.5)*v;n.mat_(g.MARBLE),ce(n,S,r,d/2,v-s,r,.85,.5,.24,12),n.at(S,0,0,Math.PI,i=>ce(i,0,r,d/2,v-s,r,.85,.5,.24,12))}n.mat_(g.FRIEZE).box(0,p-1,-d/2-.06,e,.9,d+.12,"+y-y")}return n.mat_(g.GOLD).box(0,p,-d/2-.12,e,.22,d+.24),p+.22}function Mr(n,e,_,r,d,f,a,{width:t=7,span:l=24,detail:o=1,parapet:v=!0,slope:s=0,balusters:m=!1}={}){let u=Math.hypot(d-_,f-r),p=Math.atan2(-(f-r),d-_),x=Math.max(1,Math.round(u/l)),S=u/x,i=Math.min(3.4,S*.2),c=S-i,T=.8,h=Ar(c,T),A=a-1.5-h,y=(d-_)/u,b=(f-r)/u;n.push().translate(_,0,r).rotateY(p),s&&n.shearYX(s);let E=[];for(let R=0;R<=x;R++){let w=_+y*R*S,O=r+b*R*S,M=1/0;for(let L of[-3,0,3])M=Math.min(M,e(w-b*L,O+y*L));M=Math.min(M-3,A-2)-Math.max(0,s*R*S),E.push(M);let z=A-M;n.mat_(g.ASHLAR).box(R*S-i/2,M,-t/2-.3,i,z,t+.6,"-y"),z>22&&n.box(R*S-i/2-.5,M,-t/2-.8,i+1,z*.45,t+1.6,"-y"),n.mat_(g.MARBLE);for(let L=A-.5;L>M+6;L-=17)n.box(R*S-i/2-.25,L,-t/2-.55,i+.5,.5,t+1.1);o&&n.at(R*S,a+(v?1.15:0),0,0,L=>{for(let F of[-1,1])L.mat_(g.MARBLE).box(-.3,0,F*(t/2-.1)-.3,.6,.5,.6),L.at(0,.5,F*(t/2-.1),0,N=>oe(N,.24,2.6,{sides:4,mat:g.GOLD}))})}n.mat_(g.ASHLAR);for(let R=0;R<x;R++){Ke(n,R*S,(R+1)*S,A,a-.5,t,(R+.5)*S,c,A,T,o?14:8);let w=Math.max(E[R],E[R+1]);if(A-w>70){let O=w+(A-w)*.5;Ke(n,R*S+i/2,(R+1)*S-i/2,O-h,O+2.4,t*.7,(R+.5)*S,c,O-h,T,o?12:8)}}if(n.mat_(g.MARBLE).box(-1,a-.5,-t/2-.5,u+2,.3,t+1),n.mat_(g.PAVING).box(-1,a-.2,-t/2,u+2,.2,t,"-y"),v)if(o)for(let R of[-1,1])n.at(0,a,R*(t/2-.25),0,w=>Te(w,u,{detail:m?1:0}));else for(let R of[-1,1])n.mat_(g.MARBLE).box(0,a,R*(t/2-.25)-.15,u,1,.3);n.pop()}function k_(n,{seed:e=1,scale:_=1,detail:r=1}={}){let d=ze(e*977+5),f=_,a=(T,h)=>T+(h-T)*d(),t=a(64,86)*f,l=a(44,58)*f,o=46;n.at(0,4*f,0,0,T=>Lr(T,{w:t,d:l,depth:o,rail:"s",detail:r?1:0}));let v=Math.round(t/(9*f));for(let T=0;T<v;T++){let h=-t/2+(T+.5)*(t/v);n.at(h,4*f-15*f,l/2+.02,0,A=>{A.mat_(g.DARK),Ue(A,0,0,.02,4.6*f,6*f,1,8),r&&(A.mat_(g.MARBLE),ce(A,0,0,0,4.6*f,6*f,1,.4*f,.3,8))})}let s=4*f,m=t*.62,u=l*.36,p=a(22,30)*f;n.at(0,s,-l*.2,0,T=>br(T,{w:m,d:u,h:p,bays:Math.round(m/(7*f)),detail:r,foot:2}));let x=a(74,112)*f;n.at(a(-6,6)*f,s,-l*.2-u*.2,0,T=>ve(T,{r:7.4*f,h:x,sides:8,stages:4,top:"spire",spireH:x*a(.5,.7),detail:r,foot:4}));let S=[[-t*.42,-l*.34],[t*.42,-l*.34],[-t*.44,l*.3],[t*.44,l*.3],[-t*.2,-l*.44],[t*.22,-l*.44]];for(let[T,h]of S){if(d()<.18)continue;let A=a(30,68)*f,y=a(3.4,5.2)*f;n.at(T,s,h,d()*.4,b=>ve(b,{r:y,h:A,sides:d()<.5?6:8,stages:A>46*f?3:2,top:d()<.72?"spire":"dome",spireH:A*a(.5,.85),detail:r,foot:6}))}let i=a(8.5,11.5)*f;n.at(a(-10,10)*f,s,l*.2,0,T=>{T.mat_(g.ASHLAR).prism(i,i,0,i*1.15,16),T.mat_(g.GOLD).lathe([[i,i*1.15],[i+.5*f,i*1.2],[i+.5*f,i*1.27],[i*.95,i*1.28]],16,{smooth:!1,phase:Math.PI/16});for(let h=0;h<16;h+=2)Vr(T,h,16,i*.2,i*Math.cos(Math.PI/16),A=>yr(A,i*.2,i*.8,{detail:r}));T.at(0,i*1.28,0,0,h=>Er(h,i*.95,{sides:r?24:14,ribs:12}))});let c=r?5:3;for(let T=0;T<c;T++){let h=a(-t*.48,t*.48),A=a(-l*.1,l*.44),y=a(16,34)*f;n.at(h,s,A,0,b=>{b.mat_(g.MARBLE).prism(1.3*f,1.1*f,0,y*.45,6,{capTop:!0}),b.at(0,y*.45,0,0,E=>oe(E,1.05*f,y*.7,{sides:6,mat:g.MARBLE}))})}}function q_(n,e=3.2){n.mat_(g.MARBLE).cbox(0,0,0,.5,.35,.5),n.mat_(g.DARK).lathe([[.1,.35],[.07,e*.5],[.06,e-.55],[.16,e-.5]],6),n.mat_(g.GLASS).prism(.2,.26,e-.5,e-.05,4),n.mat_(g.GOLD).lathe([[.3,e-.05],[.2,e+.08],[.04,e+.2],[0,e+.36]],4,{smooth:!1,phase:Math.PI/4}),n.lathe([[.22,e-.56],[.28,e-.5],[.22,e-.46]],4,{smooth:!1,phase:Math.PI/4})}function Ur(n,e=2.3){for(let _ of[-1,1])n.mat_(g.MARBLE).box(_*(e/2-.42)-.16,0,-.24,.32,.4,.48),n.box(_*(e/2-.42)-.22,0,-.28,.44,.08,.56);n.mat_(g.MARBLE).box(-e/2,.4,-.3,e,.13,.6),n.mat_(g.GOLD).box(-e/2+.06,.445,.3,e-.12,.04,.012),n.box(-e/2+.06,.445,-.312,e-.12,.04,.012)}function j_(n,e=6,_=.62){return n.mat_(g.MARBLE).box(-e/2,0,-_/2,e,.1,_),n.box(-e/2+.06,.1,-_/2+.06,e-.12,.34,_-.12),n.box(-e/2,.44,-_/2,e,.1,_),n.mat_(g.GOLD).box(-e/2+.05,.3,-_/2+.045,e-.1,.035,_-.09),n.mat_(g.DARK).box(-e/2+.1,.5,-_/2+.1,e-.2,.03,_-.2),.5}function ke(n,e=.75){return n.mat_(g.MARBLE).lathe([[e*.62,0],[e*.7,.08],[e*.5,.16],[e*.42,.36],[e*.9,.8],[e,1],[e*1.07,1.04],[e*1.07,1.12],[e*.9,1.12],[e*.86,1.04]],14),n.mat_(g.GOLD).lathe([[e*.94,.83],[e*1,.87],[e*.96,.91]],14),n.mat_(g.DARK).lathe([[e*.88,1.05],[0,1.07]],14),1.05}function kr(n,e=1.3){let _={smooth:!1,phase:Math.PI/8};n.mat_(g.MARBLE).lathe([[.95,0],[.95,.22],[.74,.32],[.62,1.15],[.76,1.25],[.76,1.36],[0,1.36]],8,_),n.mat_(g.FRIEZE).prism(.66,.64,.5,1,8),n.mat_(g.GOLD).lathe([[.2,1.36],[.09,1.46],[.07,1.95],[.14,2]],8);let r=2+e,d=(f,a)=>n.lathe([[f-a,-a],[f+a,-a],[f+a,a],[f-a,a],[f-a,-a]],40);return n.push().translate(0,r,0),d(e,.05),n.push().rotateX(Math.PI/2),d(e*.98,.045),n.pop(),n.push().rotateZ(.41).rotateX(.2),d(e*.86,.04),n.pop(),n.push().rotateY(.9).rotateX(Math.PI/2-.5),d(e*.72,.035),n.pop(),n.push().rotateZ(.41),n.lathe([[.022,-e*1.08],[.022,e*1.08]],6),n.pop(),n.lathe([[0,-.24],[.17,-.17],[.24,0],[.17,.17],[0,.24]],12),n.pop(),r+e}function U_(n,e){let _=e*.35,r=e*.7;return n<_?1.12+(.96-1.12)*((n-2.8)/(_-2.8)):.96+(.76-.96)*((n-_)/(r-_))}function er(n,e=22){let _=Math.PI,r={smooth:!1,phase:_/8};n.mat_(g.PAVING).lathe([[5.2,-4],[5.2,.25],[4.4,.25],[4.4,.5],[3.6,.5],[3.6,.75],[0,.75]],24),n.mat_(g.GOLD).lathe([[3.3,.76],[3.1,.77]],24),n.mat_(g.MARBLE).lathe([[2,.75],[2,.98],[1.8,1.08],[1.66,1.24]],8,r),n.mat_(g.FRIEZE).prism(1.52,1.52,1.24,2.34,8),n.mat_(g.MARBLE).lathe([[1.52,2.34],[1.66,2.42],[1.86,2.52],[1.86,2.68],[1.2,2.8],[0,2.8]],8,r);for(let t=0;t<8;t++){let l=(t+.5)*_/4;n.at(Math.cos(l)*1.6,1.24,Math.sin(l)*1.6,0,o=>o.mat_(g.MARBLE).lathe([[.14,0],[.14,.07],[.1,.12],[.085,.96],[.14,1.03],[.14,1.1]],8))}n.mat_(g.GOLD).lathe([[1.9,2.69],[1.86,2.72],[1.26,2.82]],8,r);let d=e*.35,f=e*.7;n.mat_(g.MARBLE).lathe([[1.12,2.8],[.96,d],[.76,f]],8,r),n.mat_(g.GOLD);for(let t=0;t<8;t++){n.push().rotateY((t+.5)*_/4);for(let[o,v,s,m]of[[1.12,2.8,.96,d],[.96,d,.76,f]])n.quad([o+.04,v,-.055],[s+.04,m,-.055],[s+.04,m,.055],[o+.04,v,.055]),n.quad([o+.04,v,.055],[s+.04,m,.055],[s+.04-.09,m,.055],[o+.04-.09,v,.055]),n.quad([o+.04-.09,v,-.055],[s+.04-.09,m,-.055],[s+.04,m,-.055],[o+.04,v,-.055]);n.pop(),n.push().rotateY(t*_/4);let l=Math.cos(_/8);for(let o of[3,f-.3]){let v=U_(o,e)*l;n.box(v-.03,o-.09,-.09,.14,.18,.18)}n.pop()}for(let t of[.3,.5]){let l=U_(e*t,e);n.lathe([[l,e*t-.12],[l+.12,e*t],[l,e*t+.12]],8,r)}n.lathe([[.76,f-.16],[.9,f-.04],[.9,f+.04]],8,r);let a=e*.86;for(let t=0;t<4;t++){n.push().rotateY(t/4*Math.PI*2+Math.PI/4);let l=[[.55,e*.7],[1.5,e*.76],[1.75,e*.84],[1.3,e*.93],[.5,e*1]];for(let o=0;o<l.length-1;o++){let[v,s]=l[o],[m,u]=l[o+1],p=.16-o*.025;n.quad([v,s,-p],[m,u,-p],[m,u,p],[v,s,p]),n.quad([v,s,p],[m,u,p],[m-.2,u,p],[v-.2,s,p]),n.quad([v-.2,s,-p],[m-.2,u,-p],[m,u,-p],[v,s,-p]),n.quad([v-.2,s,p],[m-.2,u,p],[m-.2,u,-p],[v-.2,s,-p])}n.pop()}return n.mat_(g.MARBLE).lathe([[.72,e*.7],[.9,e*.72],[.4,e*.76],[0,e*.77]],8),a}function Y_(n,{w:e=70,tiers:_=3,step:r=22,out:d=9,detail:f=0,seed:a=1}={}){let t=ze(a*131+7);for(let l=0;l<_;l++){let o=e*(1-l*.16),v=-l*r,s=l*d,m=16,u=m/2;n.at(0,v,s,0,p=>{Lr(p,{w:o,d:m,depth:r+26,rail:"s",detail:0});let x=Math.max(3,Math.round(o/8.5)),S=o/x,i=-r+.4;for(let c=0;c<x;c++){let T=-o/2+(c+.5)*S,h=S*.56,A=r*.24;p.at(T,i,u+.03,0,E=>{E.mat_(t()<.35?g.GLASS:g.DARK),Ue(E,0,0,.02,h,A,1.05,8),E.mat_(g.MARBLE),ce(E,0,0,0,h,A,1.05,.4,.34,8)});let y=i+r*.52,b=r*.27;for(let E of[-.2,.2])p.at(T+E*S,y,u+.03,0,R=>{R.mat_(t()<.6?g.GLASS:g.DARK),Ue(R,0,0,.02,S*.17,b*.72,1.3,6),R.mat_(g.MARBLE).box(-S*.11,-.3,0,S*.22,.3,.28)});p.mat_(g.MARBLE).box(T-S/2-.35,-r-4,u,.7,r+3.2,.7,"-z")}if(p.mat_(g.MARBLE).box(-o/2-.2,i+r*.46,u,o+.4,.42,.5,"-z"),p.box(-o/2-.2,i+r*.86,u,o+.4,.34,.42,"-z"),p.mat_(g.GOLD).box(-o/2,-1.1,u+.36,o,.3,.12),l>0){let c=o*.72,T=2.2,h=-d+u;p.at(-c/2,0,T,0,A=>{let y=be(A,c,{bay:4.4,colH:4.4,t:.7,top:1,detail:0});A.mat_(g.ROOF).quad([-.5,y,.6],[c+.5,y,.6],[c+.5,y+2.6,h-T],[-.5,y+2.6,h-T]),A.mat_(g.MARBLE).box(-.5,y-.25,.35,c+1,.25,.3)})}else p.at(0,0,-1.5,0,c=>{wr(c,{r:5.2,colH:6.2,n:8,detail:0})});for(let c=0;c<2+(l===0?1:0);c++){let T=c%2?1:-1,h=T*o*(.3+.16*t()),A=12+t()*16;p.at(h,0,-m*.18,0,y=>ve(y,{r:2.2+t()*1.4,h:A,sides:6,stages:2,top:t()<.7?"spire":"dome",spireH:A*.8,detail:0,foot:1,glassEvery:2}))}})}}var kt=`
in float aMat;
out vec3 vWorld; out vec3 vNormal; out float vMat;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz; vNormal = normalize(mat3(modelMatrix) * normal); vMat = aMat;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,qt=`
${B}
${W}
${j}
${re}
${fe}
${de}
uniform sampler2DArray uArchA;
uniform sampler2DArray uArchB;
uniform sampler2D uNoise;
uniform float uGlow;
uniform vec4 uLattice;      // xyz: centre of the great rings, w: how brightly they are lit (0 = dark)
uniform vec4 uPlazas[12];    // xy: centre (world xz), z: radius, w: points of the rose (radius 0 = unused)
in vec3 vWorld; in vec3 vNormal; in float vMat;
const float TILE[8] = float[8](4.2, 3.0, 1.3, 2.6, 3.4, 2.4, 1.7, 2.0);

void main() {
  int m = int(vMat + 0.5);
  vec3 N = normalize(vNormal);
  float dist = distance(vWorld, cameraPosition);
  vec3 V = (cameraPosition - vWorld) / dist;
  vec3 w = pow(abs(N), vec3(5.0));
  w /= w.x + w.y + w.z;
  float tile = TILE[m];
  vec3 p = vWorld / tile;
  vec4 A = vec4(0.0), B = vec4(0.0);
  vec3 Nd = vec3(0.0);
  float layer = float(m);
  // Masonry seen from above is paved rather than coursed.
  float topLayer = (m == 0) ? 4.0 : layer;
  if (w.x > 0.02) {
    vec2 uv = p.zy;
    vec4 a = textureGrad(uArchA, vec3(uv, layer), dFdx(uv), dFdy(uv)), b = textureGrad(uArchB, vec3(uv, layer), dFdx(uv), dFdy(uv));
    A += a * w.x; B += b * w.x;
    vec2 t = b.rg * 2.0 - 1.0; Nd += w.x * vec3(0.0, t.y, t.x);
  }
  if (w.z > 0.02) {
    vec2 uv = p.xy;
    vec4 a = textureGrad(uArchA, vec3(uv, layer), dFdx(uv), dFdy(uv)), b = textureGrad(uArchB, vec3(uv, layer), dFdx(uv), dFdy(uv));
    A += a * w.z; B += b * w.z;
    vec2 t = b.rg * 2.0 - 1.0; Nd += w.z * vec3(t.x, t.y, 0.0);
  }
  if (w.y > 0.02) {
    vec2 uv = p.xz * (m == 0 ? 0.84 : 1.0);
    vec4 a = textureGrad(uArchA, vec3(uv, topLayer), dFdx(uv), dFdy(uv)), b = textureGrad(uArchB, vec3(uv, topLayer), dFdx(uv), dFdy(uv));
    A += a * w.y; B += b * w.y;
    vec2 t = b.rg * 2.0 - 1.0; Nd += w.y * vec3(t.x, 0.0, t.y);
  }
  float wsum = (w.x > 0.02 ? w.x : 0.0) + (w.z > 0.02 ? w.z : 0.0) + (w.y > 0.02 ? w.y : 0.0);
  A /= wsum; B /= wsum; Nd /= wsum;
  vec3 Ns = normalize(N + Nd * 0.85);

  vec3 alb = A.rgb;
  float rough = B.b, metal = 0.0, ao = B.a;
  bool stone = m == 0 || m == 1 || m == 4 || m == 5;
  if (stone || m == 3) {
    // Weathering: damp and moss near the ground, rain streaks down walls, broad tone drift.
    float above = vWorld.y - terrainHeight(vWorld.xz);
    vec4 n1 = texture(uNoise, vWorld.xz / 63.0 + vWorld.y * 0.013);
    vec4 n2 = texture(uNoise, vec2(dot(vWorld.xz, vec2(0.19, 0.23)), vWorld.y * 0.021));
    // Floors people walk on stay cleaner than the foot of a wall.
    float floorK = 1.0 - 0.75 * smoothstep(0.5, 0.9, N.y);
    float damp = (1.0 - smoothstep(0.0, 7.0, above)) * (0.45 + 0.55 * n1.r) * floorK;
    float streak = smoothstep(0.5, 0.78, n2.g) * (1.0 - abs(N.y)) * 0.3;
    alb *= mix(vec3(0.92, 0.9, 0.86), vec3(1.06, 1.04, 1.0), n1.a);
    alb *= 1.0 - streak;
    alb = mix(alb, alb * vec3(0.62, 0.6, 0.5), damp * 0.7);
    float moss = smoothstep(0.58, 0.78, n1.g + damp * 0.4) * (1.0 - smoothstep(4.0, 26.0, above)) * 0.7 * floorK;
    alb = mix(alb, vec3(0.07, 0.11, 0.03) * (0.6 + n1.b), moss);
    rough = mix(rough, 0.95, moss);
    ao *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 2.5, above));
  }
  if ((m == 4 || m == 0) && N.y > 0.9) {
    // Inlaid floors: each court carries a rose of polished marble inside banded borders. The
    // slabs, joints and grain of the paving underneath stay visible through the pattern.
    float tone = luma(alb) / 0.5;
    for (int i = 0; i < 12; i++) {
      float R = uPlazas[i].z;
      vec2 d = vWorld.xz - uPlazas[i].xy;
      float r = length(d) / max(R, 1e-3);
      if (R <= 0.0 || r > 1.0) continue;
      float n = uPlazas[i].w, a = atan(d.y, d.x), aa = 0.008 + dist * 0.0022 / R;
      float t1 = abs(fract(a * n / TAU) - 0.5) * 2.0, t2 = abs(fract(a * n / TAU + 0.5) - 0.5) * 2.0;
      float s1 = 0.6 * mix(1.0, 0.36, pow(t1, 0.8)), s2 = 0.41 * mix(1.0, 0.45, pow(t2, 0.8));
      float in1 = 1.0 - smoothstep(s1 - aa, s1, r), in2 = 1.0 - smoothstep(s2 - aa, s2, r);
      float band = smoothstep(0.87, 0.87 + aa, r) * (1.0 - smoothstep(0.985 - aa, 0.985, r));
      float ring = smoothstep(0.655, 0.655 + aa, r) * (1.0 - smoothstep(0.7 - aa, 0.7, r));
      float core = 1.0 - smoothstep(0.1 - aa, 0.1, r);
      vec3 cream = vec3(0.86, 0.81, 0.72), rose = vec3(0.57, 0.44, 0.39), slate = vec3(0.27, 0.31, 0.36);
      alb = mix(alb, slate * tone, band * 0.8);
      alb = mix(alb, cream * tone, max(ring, in1) * 0.85);
      alb = mix(alb, rose * tone, in2 * 0.85);
      alb = mix(alb, slate * tone, core * 0.8);
      // A fine dark joint outlines every piece of the inlay.
      float line = max(max(1.0 - smoothstep(0.0, aa * 1.6, abs(r - s1)), 1.0 - smoothstep(0.0, aa * 1.6, abs(r - s2))),
                       max(1.0 - smoothstep(0.0, aa * 1.6, abs(r - 0.87)), 1.0 - smoothstep(0.0, aa * 1.6, abs(r - 0.7))));
      alb *= 1.0 - 0.45 * line * step(r, 0.99);
      rough = mix(rough, rough * 0.62, max(max(in1, in2), max(ring, band)) * (1.0 - line));
    }
    // Fallen petals, gathered in drifts by the wind.
    if (dist < 34.0) {
      vec2 pc = vWorld.xz * 5.5, pid = floor(pc), pf = fract(pc) - 0.5;
      vec3 ph = hash32(pid);
      float drift = smoothstep(0.5, 0.72, textureLod(uNoise, vWorld.xz / 37.0, 0.0).b) * 0.75 + 0.05;
      float pa = ph.z * 6.2832;
      vec2 pq = mat2(cos(pa), -sin(pa), sin(pa), cos(pa)) * (pf - (ph.xy - 0.5) * 0.6);
      pq.x *= 1.75;
      float petal = (1.0 - smoothstep(0.1, 0.13, length(pq))) * step(hash12(pid + 7.3), drift) * (1.0 - smoothstep(22.0, 34.0, dist));
      alb = mix(alb, mix(vec3(0.86, 0.5, 0.58), vec3(0.93, 0.8, 0.82), ph.x), petal * 0.92);
      rough = mix(rough, 0.8, petal);
    }
  }
  if (m == 2) metal = 1.0;
  if (m == 7) metal = 0.6;

  // Paving seen at a low angle stays stone: without this a court floor turns into a sheet of
  // reflected sky that reads as water, or as nothing at all.
  if ((m == 4 || m == 0) && N.y > 0.9) rough = mix(rough, max(rough, 0.72), pow(1.0 - saturate(dot(N, V)), 1.6));
  float vis = sunVisibility(vWorld + N * 0.12 + uSunDir * 0.12);
  vec3 col = shadeSurface(alb, rough, metal, Ns, V, vis, ao, 0.0);
  col += alb * (1.0 - metal) * lampLight(vWorld, Ns) * ao;
  // Gilding in shade mirrors the blue of the sky and comes out olive, which on a floor reads
  // as grass showing through the paving. It keeps its own hue at the brightness it had.
  if (m == 2) col = mix(col, luma(col) * vec3(1.45, 1.0, 0.42), 0.6);
  if (uLattice.w > 0.001) {
    // The Lattice answers every spire that sings: its gilding burns and its stone takes the glow.
    float on = (1.0 - smoothstep(1950.0, 2250.0, distance(vWorld, uLattice.xyz))) * uLattice.w;
    col += (m == 2 ? vec3(1.0, 0.7, 0.32) * 5.0 : m == 5 ? vec3(1.0, 0.78, 0.45) * 1.6 : m == 1 ? vec3(1.0, 0.8, 0.5) * 0.35 : vec3(0.0)) * on;
  }
  if (m == 6) {
    // Lit interiors: the glazing glows warm at dusk.
    // Not every room is lit: each window gets its own brightness, and some stay dark.
    float lit = hash12(floor(vWorld.xz * 0.21) + floor(vWorld.y * 0.09));
    col = col * 0.5 + A.rgb * vec3(1.0, 0.7, 0.4) * uGlow * smoothstep(0.3, 0.75, lit) * (0.5 + 0.9 * lit);
  }
  gl_FragColor = vec4(col, 1.0);
}`;function Z_(n,e){let _=n.baked.sets.architecture,r=new ee({vertexShader:kt,fragmentShader:qt,defines:{...n.depthDefines,SOFT_SHADOWS:1},uniforms:{...n.lit(),uArchA:{value:_.a},uArchB:{value:_.b},uNoise:e.surfaceUniforms.uNoise,uGlow:{value:3.2},uPlazas:{value:Array.from({length:12},()=>new H)},uLattice:{value:new H(3700,430,760,0)}}});return r.userData.layers=_,n.surface("ARCH",r)}var Or=class{constructor(e,_,r){this.pipe=e,this.terrain=_,this.mesas=r,this.material=Z_(e,_),this.depthMaterial=ye.depthMaterial(),this.group=new Q,this.stats={meshes:0,tris:0},this.quarters=[],this.farSolids=[]}add(e,{near:_=!1}={}){let r=new k(e.build(),this.material);r.matrixAutoUpdate=!1,this.group.add(r);let d=r.geometry.boundingSphere.center;return Math.max(Math.abs(d.x),Math.abs(d.z))<1150&&this.pipe.shadows.addCaster(r,this.depthMaterial,{dynamic:_,fixed:!0}),this.stats.meshes++,this.stats.tris+=e.triCount,r}citadelOn(e,{seed:_,scale:r=1,detail:d=0,along:f=0,inset:a=.42}={}){let t=Math.sign(Ae(e.x)-e.z)||1,l=e.x+f,o=e.z+t*e.r*a,v=this.terrain,s=Math.min(v.heightAt(l,o),v.heightAt(l+20,o),v.heightAt(l-20,o),v.heightAt(l,o+15),v.heightAt(l,o-15)),m=new P;return m.at(l,s,o,t>0?0:Math.PI,u=>k_(u,{seed:_,scale:r,detail:d})),this.add(m)}buildFarCities(){let e=new Set(Ir.map(t=>t.id)),_=Object.fromEntries(this.mesas.map(t=>[t.id,t]));this.farSolids.push(this.citadelOn(_.aurel,{seed:11,scale:1.35,detail:1,along:70,inset:.3}).geometry),this.farSolids.push(this.citadelOn(_.crown,{seed:12,scale:1.2,detail:1,along:-20,inset:.2}).geometry),this.farSolids.push(this.citadelOn(_.south1,{seed:13,scale:.85,detail:0,along:-60,inset:.4}).geometry),this.farSolids.push(this.citadelOn(_.south3,{seed:14,scale:.95,detail:0,along:20,inset:.35}).geometry),this.citadelOn(_.elder,{seed:15,scale:1.5,detail:0,inset:.55});{let t=new P,l=[592,-262],o=[628,252],v=Math.min(this.terrain.heightAt(l[0],l[1]),this.terrain.heightAt(o[0],o[1]))-1.5;Mr(t,(s,m)=>this.terrain.heightAt(s,m),l[0],l[1],o[0],o[1],v,{width:11,span:46,detail:0}),this.farSolids.push(this.add(t).geometry);for(let s of["pin1","pin3","pin6","pin5"]){let m=_[s],u=new P,p=this.terrain.heightAt(m.x,m.z);u.at(m.x,p,m.z,0,x=>ve(x,{r:m.r*.22+1.5,h:22+m.r*.6,sides:8,stages:2,top:"spire",spireH:20+m.r*.5,detail:0,foot:12})),this.add(u)}}for(let[t,l,o,v,s,m]of[[150,296,Math.PI,96,4,1],[-330,222,Math.PI,70,3,2],[640,238,Math.PI,72,3,3],[260,-322,0,80,3,4],[600,-248,0,64,3,5],[-826,30,Math.PI/2,80,3,6]]){let u=new P,p=Math.sin(o),x=Math.cos(o),S=0,i=this.terrain.heightAt(t,l);for(;S<80&&this.terrain.heightAt(t+p*(S+6),l+x*(S+6))>i-8;)S+=2;u.at(t+p*S,i+.4,l+x*S,o,c=>Y_(c,{w:v,tiers:s,step:24,out:10,detail:0,seed:m})),this.quarters.push([t+p*S,l+x*S,v/2+10]),this.farSolids.push(this.add(u).geometry)}let r=[];for(let t of this.mesas){if(e.has(t.id)||t.pinnacle||t.r<150)continue;let l=Math.abs(t.z-Ae(t.x)),o=l<900?.62:l<2200?.34:.14;if(Ie(Math.round(t.x),Math.round(t.z),77)>o)continue;let v=.55+.6*Ie(Math.round(t.x),Math.round(t.z),78);this.citadelOn(t,{seed:100+r.length,scale:v,detail:0}),r.push(t)}let d=this.terrain,f=(t,l)=>d.heightAt(t,l),a=0;for(let t=0;t<r.length&&a<14;t++)for(let l=t+1;l<r.length;l++){let o=r[t],v=r[l],s=Math.hypot(o.x-v.x,o.z-v.z),m=s-o.r-v.r;if(m>260||m<20||Math.abs(o.h-v.h)>45)continue;let u=(v.x-o.x)/s,p=(v.z-o.z)/s,x=Math.min(o.h,v.h)-4,S=new P;Mr(S,f,o.x+u*(o.r*.78),o.z+p*(o.r*.78),v.x-u*(v.r*.78),v.z-p*(v.r*.78),x,{width:9,span:34,detail:0}),this.add(S),a++;break}return r.length}buildPlayable(){let e=this.terrain,_=(l,o)=>e.heightAt(l,o),r={spires:[],solids:[],lanterns:[],planters:[],beds:[],floors:[]};r.plazas=[[-515,-70,9.5,16],[-499,-70,6.6,8],[-372,-392,18.5,12],[66,-498,21.4,12],[150,-15,29.6,14]],r.plazas.forEach((l,o)=>this.material.uniforms.uPlazas.value[o].set(...l));let d=l=>{let o=this.add(l,{near:!0});return r.solids.push(o.geometry),o},f=(l,o,v,s)=>{l.at(o,v,s,0,m=>q_(m)),r.lanterns.push([o,v+2.95,s])};{let l=new P,o=-512,v=-70,s=210.4;l.at(o,s,v,Math.PI/2,p=>{Lr(p,{w:42,d:26,depth:36,rail:"",detail:1});for(let i of[-1,1])p.at(i>0?7.2:-21,0,12.75,0,c=>Te(c,13.8,{detail:1}));p.at(0,0,13,0,i=>{i.mat_(g.ASHLAR).lathe([[7.4,-36],[7.4,-.75]],24),i.mat_(g.MARBLE).lathe([[7.4,-.75],[7.8,-.6],[7.8,-.3],[7.4,-.3]],24),i.mat_(g.PAVING).lathe([[7.4,-.3],[7.4,0],[0,0]],24),i.mat_(g.GOLD).lathe([[4.6,.012],[4.3,.014]],32),i.lathe([[2.2,.012],[2,.014]],24);for(let c=0;c<7;c++){let T=c/7*Math.PI,h=(c+1)/7*Math.PI,A=Math.cos(T)*7.05,y=Math.sin(T)*7.05,b=Math.cos(h)*7.05,E=Math.sin(h)*7.05;i.at(A,0,y,Math.atan2(-(E-y),b-A),R=>Te(R,Math.hypot(b-A,E-y),{detail:1}))}});for(let i of[-1,1])p.at(i*17.5,0,-11,-Math.PI/2,c=>be(c,20,{bay:5,colH:5.2,detail:1,colR:.36,grand:!0}));for(let i of[-1,1])for(let c of[-8.5,-3.5,1.5,6.5])p.at(i*19.2,0,c,Math.PI/2,T=>Ur(T,2.4));for(let i of[-1,1])p.at(i*12.6,0,7.4,i*.5,c=>kr(c,1.25));for(let[i,c]of[[-20,11.4],[20,11.4],[-8.6,11.4],[8.6,11.4],[-7.2,-11.6],[7.2,-11.6],[-13.4,-2.5],[13.4,-2.5]]){let T=0;p.at(i,0,c,0,h=>{T=ke(h,.72)}),r.planters.push([o+c,s+T,v-i])}for(let i of[-1,1]){let c=0;p.at(i*14.3,0,11.95,0,T=>{c=j_(T,8.4)});for(let T=0;T<6;T++)r.beds.push([o+11.95,s+c,v-i*(10.8+T*1.4),T])}let x=s-_(o-13-7,v)+.3,S=x*2.3;p.at(0,-x,-13-S,-Math.PI/2,i=>Pr(i,S,x,18));for(let i of[-1,1])p.mat_(g.ASHLAR).box(i*9.6-.5,-x-2,-13-S,1,x+2.9,S)});for(let[p,x]of[[12.5,20],[12.5,-20],[-12.5,20],[-12.5,-20],[14.7,6.3],[14.7,-6.3]])f(l,o+p,s,v+x);let m=-540,u=-22;l.at(m,_(m,u)+.05,u,0,p=>wr(p,{r:4.6,colH:5.2,n:8,detail:1})),d(l),r.floors.push({x:o,y:s,z:v,w:26,d:42},{x:o+13,y:s,z:v,r:7.4,half:!0}),r.spawn={x:o-7,y:s+.1,z:v,yaw:Math.PI/2},r.vista={x:o+14,y:s+1.7,z:v}}{let l=new P,o=[-573.5,-152.9],v=[-446.6,-289.7],s=_(o[0],o[1])+.3,m=_(v[0],v[1])+.3,u=Math.hypot(v[0]-o[0],v[1]-o[1]);Mr(l,_,o[0],o[1],v[0],v[1],s,{width:6.4,span:28,detail:1,slope:(m-s)/u,balusters:!0}),r.viaduct={a:o,c:v,ya:s,yc:m},d(l)}{let l=new P,o=-372,v=-392,s=_(o,v);l.at(o,s,v,0,m=>{m.mat_(g.PAVING).lathe([[19,-6],[19,.12],[0,.12]],36),m.mat_(g.GOLD).lathe([[12.4,.13],[12,.135]],36);let u=er(m,22);r.spires.push({id:"petal",x:o,y:s+u,z:v,base:s,h:22}),r.floors.push({x:o,y:s+.12,z:v,r:19});for(let p=0;p<12;p++){if(p===3||p===8)continue;let x=p/12*Math.PI*2;m.at(Math.cos(x)*16.5,.12,Math.sin(x)*16.5,0,S=>Fe(S,.42,p%5===0?3.2:6.4,{sides:12}))}for(let p of[.5,1.3,3,3.9,4.8]){let x=Math.cos(p)*17.8,S=Math.sin(p)*17.8,i=0;m.at(x,.12,S,0,c=>{i=ke(c,.8)}),r.planters.push([o+x,s+.12+i,v+S])}for(let p of[1,6]){let x=p/12*Math.PI*2,S=(p+1)/12*Math.PI*2,i=Math.cos(x)*16.5,c=Math.sin(x)*16.5,T=Math.cos(S)*16.5,h=Math.sin(S)*16.5;m.at(i,6.52,c,Math.atan2(-(h-c),T-i),A=>{let y=Math.hypot(T-i,h-c);A.mat_(g.MARBLE).box(-.7,0,-.5,y+1.4,.55,1),A.mat_(g.FRIEZE).box(-.6,.55,-.44,y+1.2,.5,.88,"-y"),A.mat_(g.MARBLE).box(-.8,1.05,-.58,y+1.6,.22,1.16)})}for(let[p,x]of[[3,.5],[8,-.35]]){let S=p/12*Math.PI*2,i=Math.cos(S)*17.2,c=Math.sin(S)*17.2;for(let T=0;T<3;T++)m.push().translate(i+Math.cos(S+1.57)*(T*1.9-1.6),.5,c+Math.sin(S+1.57)*(T*1.9-1.6)+T*.4).rotateY(S+x+T*.3).rotateZ(Math.PI/2),m.mat_(g.MARBLE).lathe([[0,-.75],[.42,-.75],[.42,.75],[0,.75]],12),m.pop()}});for(let m of[.6,2.2,3.8,5.4])f(l,o+Math.cos(m)*20.5,_(o+Math.cos(m)*20.5,v+Math.sin(m)*20.5),v+Math.sin(m)*20.5);d(l)}{let l=new P,o=-118,v=-459,s=_(o,v)-.1,m=25.4,u=56;l.at(o,s,v,Math.PI,p=>{Pr(p,u,m,9);for(let x=0;x<7;x++){let S=x*u/7,i=(x+1)*m/7;for(let c of[-1,1]){let T=i+1.2;for(let h=0;h<=5;h++)for(let A of[3.8,4.5,5.2,6])T=Math.max(T,_(o-(S+h/5*(u/7)),v-c*A)-s+.6);T=Math.min(T,i+9),p.mat_(g.ASHLAR).box(S,-3,c*4.5-.5,u/7+.1,T+3,1),p.mat_(g.MARBLE).box(S-.1,T,c*4.5-.6,u/7+.3,.25,1.2)}}p.mat_(g.PAVING).box(u,m-6,-7,9,6,14,"-y")});for(let p of[-1,1])l.at(o+5,s,v+p*9.5,0,x=>ve(x,{r:2.6,h:17,sides:6,stages:2,top:"spire",spireH:12,detail:1,foot:8}));d(l)}{let l=new P,o=66,v=-498,s=_(o,v);l.at(o,s,v,0,i=>{i.mat_(g.PAVING).lathe([[22,-6],[22,.12],[0,.12]],40),i.mat_(g.GOLD).lathe([[14.4,.13],[14,.135]],40);let c=er(i,24);r.spires.push({id:"cantor",x:o,y:s+c,z:v,base:s,h:24}),r.floors.push({x:o,y:s+.12,z:v,r:22});for(let T=0;T<6;T++){let h=T/6*Math.PI*2+.26,A=Math.cos(h)*19.6,y=Math.sin(h)*19.6,b=0;i.at(A,.12,y,0,E=>{b=ke(E,.8)}),r.planters.push([o+A,s+.12+b,v+y])}});let m=96,u=-590;l.at(m,_(m,u),u,0,i=>br(i,{w:50,d:19,h:25,bays:7,detail:1,foot:10}));for(let i of[-31,31])l.at(m+i,_(m+i,u+4),u+4,0,c=>ve(c,{r:4.2,h:44,sides:8,stages:3,top:"spire",spireH:30,detail:1,foot:10}));for(let i of[-13,13])l.at(m+i,_(m+i,u+14),u+14,-Math.PI/2,c=>be(c,30,{bay:5,colH:5.4,detail:1}));for(let i of[.4,1.9,3.5,5])f(l,o+Math.cos(i)*23.5,_(o+Math.cos(i)*23.5,v+Math.sin(i)*23.5),v+Math.sin(i)*23.5);let p=98,x=-336,S=_(p,x);l.at(p,S,x,0,i=>{i.mat_(g.PAVING).box(-9,-8,-5,18,8.15,10),i.mat_(g.ASHLAR),Ke(i,-8,8,.15,17,2.4,0,8.6,6.5,1,16),i.mat_(g.MARBLE),ce(i,0,.15,1.2,8.6,6.5,1,.75,.36,16),i.at(0,0,0,Math.PI,c=>{c.mat_(g.MARBLE),ce(c,0,.15,1.2,8.6,6.5,1,.75,.36,16)});for(let c of[-1,1])i.mat_(g.MARBLE).box(c*8-.7,.15,-1.55,1.4,16.9,3.1),i.mat_(g.GOLD).box(c*8-.8,5.2,-1.65,1.6,.22,3.3),i.box(c*8-.8,11.2,-1.65,1.6,.22,3.3);i.mat_(g.FRIEZE).box(-7.3,15.7,-1.26,14.6,1.15,2.52,"+y-y"),i.mat_(g.GOLD).box(-8.4,17,-1.4,16.8,.5,2.8);for(let c of[-1,1])i.at(c*7,17.5,0,0,T=>ve(T,{r:1.2,h:4,sides:6,stages:1,top:"spire",spireH:7,detail:0,foot:.2,glassEvery:2}))});for(let i of[-1,1])f(l,p+i*6.2,_(p+i*6.2,x-8),x-8);r.gate={x:p,y:S,z:x},r.bridge={from:[p,S+.2,x+4.5],to:[150,_(150,-84)+.3,-84]},d(l)}r.outer=[],r.vines=[],r.banners=[];let a=(l,o,v,s,m)=>{let u=Math.cos(s)*o,p=Math.sin(s)*o,x=Math.cos(m)*o,S=Math.sin(m)*o,i=Math.hypot(x-u,S-p);l.at(u,v,p,Math.atan2(-(S-p),x-u),c=>{c.mat_(g.MARBLE).box(-.7,0,-.5,i+1.4,.55,1),c.mat_(g.FRIEZE).box(-.6,.55,-.44,i+1.2,.5,.88,"-y"),c.mat_(g.MARBLE).box(-.8,1.05,-.58,i+1.6,.22,1.16),c.mat_(g.GOLD).box(-.8,1.27,-.6,i+1.6,.05,1.2,"-y")})};for(let[l,o,v,s,m,u]of[["east",578,-437,24,0,5.5],["south3",517,437,26,1,1.57],["aurel",136,546,28,2,2.9],["south1",-405,435,26,3,3.4],["crown",-1005,-168,34,4,3.93]]){let p=new P,x=_(o,v)+.5,S=m===4?25:21,i=m===4?8.4:6.4,c=m===4?16:12,T=Math.PI*2,h=(E,R,w)=>Math.abs(Math.atan2(Math.sin(E-R),Math.cos(E-R)))<w,A=(E,R=Math.PI/c+.02)=>h(E,u,R)||h(E,u+Math.PI,R),y=E=>Math.atan2(-Math.cos(E),-Math.sin(E));p.at(o,x,v,0,E=>{E.mat_(g.PAVING).lathe([[S,-9],[S,.12],[0,.12]],48);let R=m===4?S+8:S,w=m===4?-.25:.12;m===4&&E.mat_(g.PAVING).lathe([[S+8,-9],[S+8,-.25],[S-.2,-.25]],48),E.mat_(g.MARBLE).lathe([[R+1.5,-9],[R+1.5,w-.38],[R+1,w-.38],[R+1,w-.2],[R+.5,w-.2],[R+.5,w-.02],[R-.05,w-.02]],48),E.mat_(g.ASHLAR).lathe([[R+5.6,w-2.7],[R+1.45,w-.4]],48),E.mat_(g.GOLD).lathe([[S*.64,.13],[S*.62,.135]],48),E.mat_(g.GOLD).lathe([[S*.87,.13],[S*.862,.135]],48);let O=er(E,s);r.spires.push({id:l,x:o,y:x+O,z:v,base:x,h:s}),r.floors.push({x:o,y:x+.12,z:v,r:S});let M=L=>(L+.5)/c*T,z=[];for(let L=0;L<c;L++)z.push(!A(M(L))),z[L]&&E.at(Math.cos(M(L))*(S-2.8),.12,Math.sin(M(L))*(S-2.8),0,F=>Fe(F,.45,i,{sides:12}));for(let L=0;L<c;L++){let F=(L+1)%c;z[L]&&z[F]&&(L*5+m*3)%7!==0&&a(E,S-2.8,.12+i,M(L),M(F))}for(let L=0;L<c;L+=2){let F=L/c*T;if(A(F,.5))continue;let N=Math.cos(F)*(S-1.25),V=Math.sin(F)*(S-1.25),Z=0;E.at(N,.12,V,0,_e=>{Z=ke(_e,.78)}),r.planters.push([o+N,x+.12+Z,v+V])}if(m===2){for(let L of[.3,.46])E.mat_(g.GOLD).lathe([[S*L+.22,.13],[S*L,.135]],48);for(let L of[1.571,-1.571])E.at(Math.cos(u+L)*(S-6),.12,Math.sin(u+L)*(S-6),u+L,F=>kr(F,1.2))}if(m===3)for(let L of[.9,2.2,-.9,-2.2])E.at(Math.cos(u+L)*(S-5.2),.12,Math.sin(u+L)*(S-5.2),y(u+L),F=>Ur(F,2.4));if(m===4){let F=S+5.4;for(let N=0;N<12;N++){let V=N/12*T,Z=(N+1)/12*T;if(A((V+Z)/2,.3))continue;let _e=Math.cos(V)*F,we=Math.sin(V)*F,ge=Math.cos(Z)*F,G=Math.sin(Z)*F,Y=Math.hypot(ge-_e,G-we);E.at(_e,-.25,we,Math.atan2(-(G-we),ge-_e),se=>be(se,Y,{bay:Y/2,colH:8.2,t:1.2,top:2,detail:1,colR:.5,grand:!0}))}}});let b=(E,R)=>[o+Math.cos(E)*R,v+Math.sin(E)*R];for(let E of[u,u+Math.PI])for(let R of[-.2,.2]){let[w,O]=b(E+R,(m===4?S+8:S)+2.6);f(p,w,_(w,O),O)}if(m===0){for(let w=0;w<10;w++){let O=w*.6283+.31;if(A(O,.3))continue;let[M,z]=b(O,S+8.5);f(p,M,_(M,z),z)}for(let w of[.75,1.9,-.75,-1.9]){let[O,M]=b(u+w,S-4.6);f(p,O,x+.12,M)}let[E,R]=b(u,S+13);p.at(E,_(E,R)-.3,R,0,w=>ve(w,{r:3.1,h:23,sides:8,stages:3,top:"spire",spireH:13,detail:1,foot:6}))}if(m===1){let[E,R]=b(5.55,S+11);p.at(E,_(E,R)+.05,R,0,V=>wr(V,{r:4.2,colH:4.8,n:8,detail:1}));let w=18,[O,M]=b(u,S+8.5),z=y(u)+Math.PI/2,L=Math.cos(z),F=-Math.sin(z),N=_(O,M)-.15;p.at(O-L*w/2,N,M-F*w/2,z,V=>be(V,w,{bay:3.6,colH:4.6,detail:1})),r.vines.push([[O-L*w/2,N+6.6,M-F*w/2],[O+L*w/2,N+6.6,M+F*w/2],{drop:2.8,density:1.4}])}if(m===2){let[E,R]=b(u,S+19),w=Math.min(_(E,R),_(...b(u,S+12)))-.2;p.at(E,w,R,y(u),O=>{br(O,{w:30,d:12,h:15,bays:5,detail:1,foot:6});for(let M of[-19,19])O.at(M,0,1,0,z=>ve(z,{r:3.3,h:26,sides:8,stages:3,top:"spire",spireH:14,detail:1,foot:6}))})}if(m===3)for(let E of[.785,2.356,-.785,-2.356]){let R=u+E,w=14,[O,M]=b(R,S+8),z=y(R)+Math.PI/2,L=Math.cos(z),F=-Math.sin(z),N=_(O,M)-.15;p.at(O-L*w/2,N,M-F*w/2,z,V=>be(V,w,{bay:3.5,colH:4.2,detail:1})),r.vines.push([[O-L*w/2,N+6.2,M-F*w/2],[O+L*w/2,N+6.2,M+F*w/2],{drop:3,density:1.6}])}if(m===4){for(let E of[-.36,.36]){let[R,w]=b(u+E,S+15.5);p.at(R,_(R,w)-.3,w,0,O=>ve(O,{r:3.6,h:30,sides:8,stages:4,top:"spire",spireH:17,detail:1,foot:6}))}for(let E=0;E<12;E++){let R=(E+.5)/12*T;if(A(R,.3)||E%2)continue;let[w,O]=b(R,S+4.7);r.banners.push([w,x+8.6,O,y(R),1.5,5.6])}}d(p),this.material.uniforms.uPlazas.value[5+m].set(o,v,S*.56,8+m*2),r.outer.push({id:l,x:o,z:v,y:x,r:S,away:u,style:m})}{let l=new P,o=150,v=-15,s=_(o,v);l.at(o,s,v,0,m=>{m.mat_(g.PAVING).lathe([[40,-8],[40,.1],[0,.1]],48),m.mat_(g.GOLD).lathe([[30.4,.11],[30,.115]],48),m.lathe([[9.3,.11],[9,.115]],32);let u=14,p=34,x=2*p*Math.sin(Math.PI/u);for(let i=0;i<u;i++){if(i===10)continue;let c=i/u*Math.PI*2,T=(i+1)/u*Math.PI*2,h=Math.cos(c)*p,A=Math.sin(c)*p,y=Math.cos(T)*p,b=Math.sin(T)*p;m.at(h,.1,A,Math.atan2(-(b-A),y-h),E=>be(E,x,{bay:x,colH:9.5,t:1.5,top:2.8,detail:1,colR:.72,grand:!0}))}for(let i=0;i<u;i++){if(i===10||i===11)continue;let c=i/u*Math.PI*2,T=Math.cos(c)*37.7,h=Math.sin(c)*37.7,A=0;m.at(T,.1,h,0,y=>{A=ke(y,.85)}),r.planters.push([o+T,s+.1+A,v+h])}let S=er(m,28);r.spires.push({id:"choir",x:o,y:s+S,z:v,base:s,h:28}),r.floors.push({x:o,y:s+.1,z:v,r:40})}),d(l),r.arena={x:o,y:s,z:v,r:31}}let t=["petal","cantor","choir","east","south3","aurel","south1","crown"];return r.spires.sort((l,o)=>t.indexOf(l.id)-t.indexOf(o.id)),r}};var jt=Math.PI*2;function Yt(n,e,_,r,{sides:d=180,teeth:f=0,toothLen:a=0}={}){n.mat_(g.MARBLE).lathe([[e-_,-r],[e+_,-r]],d),n.lathe([[e+_,r],[e-_,r]],d),n.mat_(g.GOLD).lathe([[e+_,-r],[e+_+r*.35,-r*.4],[e+_+r*.35,r*.4],[e+_,r]],d),n.lathe([[e-_,r],[e-_-r*.3,r*.4],[e-_-r*.3,-r*.4],[e-_,-r]],d),n.mat_(g.FRIEZE).lathe([[e-_*.45,-r*1.04],[e+_*.45,-r*1.04]],d),n.lathe([[e+_*.45,r*1.04],[e-_*.45,r*1.04]],d);for(let t=0;t<f;t++){let l=t/f*jt;n.push().rotateY(l).translate(e+_,0,0),n.mat_(g.MARBLE).box(0,-r*.7,-a*.5,a*.9,r*1.4,a),n.mat_(g.GOLD).box(a*.9,-r*.35,-a*.3,a*.3,r*.7,a*.6),n.pop()}}var zr=class{constructor(e,_){this.group=new Q,this.center=new C(3700,430,760),this.rings=[];let r=(d,f,a,t,l,o,v,s)=>{let m=new P;if(Yt(m,d,f,a,t),t.pendants)for(let x=0;x<t.pendants;x++){let S=Math.PI*(.18+.64*(x/(t.pendants-1))),i=120+260*Math.abs(Math.sin(x*2.4+1));m.push().translate(Math.sin(S)*(d-f),0,Math.cos(S)*(d-f)).rotateZ(Math.PI/2),m.mat_(g.GOLD).lathe([[1.2,0],[1.2,i*.82],[5.5,i*.86],[7.5,i*.92],[3,i*.97],[0,i]],8),m.pop()}let u=new k(m.build(),_);u.frustumCulled=!1;let p=new Q;return p.position.copy(this.center),p.rotation.set(l,o,v),p.add(u),this.group.add(p),this.rings.push({mesh:u,pivot:p,spin:s,tris:m.triCount}),u};r(1500,26,15,{sides:220,teeth:72,toothLen:30,pendants:9},0,.32,Math.PI/2,0),r(1010,13,8,{sides:180,teeth:48,toothLen:18},.5,.1,Math.PI/2-.5,.006),r(1840,5,3.4,{sides:220},-.45,.5,Math.PI/2+.35,-.004),r(640,6,4,{sides:140,teeth:36,toothLen:10},.9,-.3,Math.PI/2-.2,.011),this.group.updateMatrixWorld(!0)}update(e){for(let _ of this.rings)_.spin&&(_.mesh.rotation.y+=_.spin*e,_.mesh.updateMatrixWorld())}};function Zt(n,e=9.5,_=1.3){let d=[];for(let l=0;l<=12;l++){let o=l/12,v=Math.sin(Math.PI*o);d.push({x:(o-.5)*e,w:_*Math.pow(Math.sin(Math.PI*(.035+.93*o)),.62),draft:.12+.3*v,sy:.5+1.15*Math.pow(Math.abs(2*o-1),3)})}let f=(l,o,v,s,m)=>{let u=o[0]-l[0],p=o[1]-l[1],x=o[2]-l[2],S=s[0]-l[0],i=s[1]-l[1],c=s[2]-l[2];(p*c-x*i)*m[0]+(x*S-u*c)*m[1]+(u*i-p*S)*m[2]<0?n.quad(l,s,v,o):n.quad(l,o,v,s)},a=.36;for(let l=0;l<12;l++)for(let o of[1,-1]){let v=[d[l],d[l+1]].map(u=>({K:[u.x,-u.draft,0],B:[u.x,-u.draft*.45,o*.74*u.w],G:[u.x,u.sy,o*u.w],Gi:[u.x,u.sy,o*.84*u.w],D:[u.x,u.sy-a,o*.8*u.w],C:[u.x,u.sy-a,0]})),[s,m]=v;n.mat_(g.MARBLE),f(s.K,m.K,m.B,s.B,[0,-1,o*.6]),f(s.B,m.B,m.G,s.G,[0,-.25,o]),n.mat_(g.GOLD),f(s.G,m.G,m.Gi,s.Gi,[0,1,0]),n.mat_(g.MARBLE),f(s.Gi,m.Gi,m.D,s.D,[0,.2,-o]),n.mat_(g.DARK),f(s.D,m.D,m.C,s.C,[0,1,0])}for(let[l,o,v,s]of[[e/2-.1,1,7,.4],[-e/2+.1,-1,5,.34]]){n.push().translate(l,d[0].sy-.1,0),n.mat_(g.GOLD);for(let m=0;m<v;m++)n.rotateZ(-o*(m<2?.16:-.42)),n.box(-.05,0,-.06,.1,s,.12),n.translate(0,s*.94,0);n.lathe([[0,-.02],[.13,.06],[.16,.16],[.1,.27],[0,.32]],8),n.pop()}let t=d[12/2].sy-a;for(let l of[-1,1])for(let o of[-1,1])n.at(l*.95-.3,t,o*.6,0,v=>v.mat_(g.DARK).lathe([[.035,0],[.035,1.55]],6));n.mat_(g.MARBLE).box(-1.45,t+1.55,-.8,2.3,.08,1.6),n.at(-.3,t+1.63,0,Math.PI/4,l=>oe(l,1,.95,{sides:4,mat:g.GOLD})),n.at(e*.33,d[9].sy-a,0,0,l=>{l.mat_(g.DARK).lathe([[.03,0],[.03,1.05]],6),l.mat_(g.GLASS).prism(.09,.12,1.05,1.3,4),l.mat_(g.GOLD).lathe([[.15,1.3],[.05,1.4],[0,1.5]],4,{smooth:!1,phase:Math.PI/4})})}var Fr=class{constructor(e,_,r){let d=[[-262,18,.5,1],[-148,-44,2.6,.9],[-36,74,-.3,1.1],[64,124,.9,1],[248,44,2.2,1],[336,-14,-.6,.9],[522,22,.3,1.15],[118,168,1.7,.9],[176,172,1.4,1],[-420,-30,.2,.9],[700,-40,2.8,1]],f=new P;this.count=0;for(let[t,l,o,v]of d)_.heightAt(t,l)>-1.6||(f.push().translate(t,-.04,l).rotateY(o).scale(v,v,v),Zt(f),f.pop(),this.count++);if(this.group=new Q,!this.count)return;let a=new k(f.build(),r);a.matrixAutoUpdate=!1,a.frustumCulled=!1,this.group.add(a),e.shadows.addCaster(a,ye.depthMaterial(),{dynamic:!1,fixed:!0})}};function $_(n,e){let _=[[[-538,-70],[-551,-100],[-562,-138],[-572,-151]],[[-447,-291],[-427,-320],[-398,-358],[-380,-378]],[[-358,-402],[-300,-424],[-232,-449],[-180,-459]],[[-110,-459],[-60,-470],[8,-488],[46,-496]],[[72,-478],[85,-420],[96,-362],[98,-344]],[[-524,-48],[-536,-30]],[[569,-414],[562,-372]],[[538,425],[572,352]],[[124,524],[92,452]],[[-388,416],[-348,356]],[[-978,-150],[-905,-98],[-878,16]]],r=[[-372,-392,-372,-392,18.7],[66,-498,66,-498,21.7],[150,-15,150,-15,39.7],[94,-336,102,-336,4.9],[-172,-459,-119,-459,5.4],[-178.5,-459,-178.5,-459,6.6],[578,-437,578,-437,23.6],[517,437,517,437,23.6],[136,546,136,546,23.6],[-405,435,-405,435,23.6],[-1005,-168,-1005,-168,35.6],[540,416.4,540,416.4,5.6],[602,-461,602,-461,4.6],[95.25,547.8,99.07,563.34,8.5]];e.bakePaths(_,r);let d=new Or(n,e,L_());d.buildFarCities();let f=d.buildPlayable();n.scene.add(d.group),n.setLamps(f.lanterns);let a=new zr(n,d.material),t=new Fr(n,e,d.material);return n.scene.add(a.group,t.group),{arch:d,sites:f,lattice:a}}var X_={terrain:{size:1024,count:9,names:["grass","soil","rock","moss","pebble","litter","snow","rockFar","meadowFar"],a:{file:"terrain-a-93fde1f9b54d.bin.gz",sha256:"93fde1f9b54dd0d6ef07c5872a26162835f22e6a583da7942fd9f05c5a9c29ea",bytes:37748736,compressedBytes:9570151},b:{file:"terrain-b-e0b91609787f.bin.gz",sha256:"e0b91609787f601bc760c148e63635a17da4ff7bc79287d3171663fee8459f18",bytes:37748736,compressedBytes:15073135}},architecture:{size:1024,count:8,names:["ashlar","marble","gold","roof","paving","frieze","glass","dark"],a:{file:"architecture-a-28c1e49c7d00.bin.gz",sha256:"28c1e49c7d00dac6325af23dfc183ea1dc6233a3ee537cc53a39e987866e8b8e",bytes:33554432,compressedBytes:5141032},b:{file:"architecture-b-0548925c9c91.bin.gz",sha256:"0548925c9c91ab13d55998d87b981d8067478074ed4dd0317437322e1dbdd17c",bytes:33554432,compressedBytes:8648617}},bark:{size:512,count:1,names:["bark"],a:{file:"bark-a-3db458b14feb.bin.gz",sha256:"3db458b14febeb285704ca47299b66b74175ae1c6e3730c18db94c6805a77392",bytes:1048576,compressedBytes:282623},b:{file:"bark-b-e40ec9acace3.bin.gz",sha256:"e40ec9acace3c090f98c96a8401d194acc2a6ac95d6bca55d9203d50c5cb79f2",bytes:1048576,compressedBytes:446662}},foliage:{size:512,count:10,a:{file:"foliage-a-fb455350ab18.bin.gz",sha256:"fb455350ab182edd15d8cc67ab024cd05f841686a7edf1339b4a8453d02702aa",bytes:10485760,compressedBytes:1219846},b:{file:"foliage-b-f114eeeac656.bin.gz",sha256:"f114eeeac656d8cecee65b80947d1d0e9d37f71e4bb25cfa98d5bbc85917f70e",bytes:10485760,compressedBytes:655497}},impostors:{width:2048,height:3072,count:1,a:{file:"impostors-a-bca389de9027.bin.gz",sha256:"bca389de9027d7a7cfbbad5a0177175814ec075a3670e35e72906da40fb8b0f6",bytes:25165824,compressedBytes:3600008},b:{file:"impostors-b-edef518dc4aa.bin.gz",sha256:"edef518dc4aa706f069aacaba63466404269984e38e4e3ffe9893d2217e594c0",bytes:25165824,compressedBytes:4784223}}};async function J_(n,e,_){_?.throwIfAborted();let r=new URL("scenes/vale-materials/",document.baseURI),d=Object.entries(X_).flatMap(([o,v])=>["a","b"].map(s=>({name:o,set:v,kind:s}))),f={},a=[],t=0;function l(){for(let o of Object.values(f))o.a?.dispose(),o.b?.dispose()}try{return await new Promise((o,v)=>{let s=d.length,m=()=>v(_.reason);_?.addEventListener("abort",m,{once:!0});let u=()=>_?.removeEventListener("abort",m),p=x=>{if(t===d.length)return;let S=t++,{set:i,kind:c}=d[S];x.postMessage({slot:S,url:new URL(i[c].file,r).href,width:i.width??i.size,height:i.height??i.size,count:i.count})};try{for(let x=0;x<Math.min(2,navigator.hardwareConcurrency||1);x++){let S=new Worker(new URL("../vale-material-worker.js?layout=2",r),{type:"module"});a.push(S),S.onerror=i=>{u(),v(Error(i.message))},S.onmessage=({data:i})=>{try{if(i.error)throw Error(i.error);let{name:c,set:T,kind:h}=d[i.slot],A=f[c]??={index:Object.fromEntries((T.names??[]).map((b,E)=>[b,E]))},y=c==="impostors"?new n.DataTexture(i.rgba,T.width,T.height):new n.DataArrayTexture(i.rgba,T.size,T.size,T.count);y.colorSpace=h==="a"?n.SRGBColorSpace:n.NoColorSpace,y.wrapS=y.wrapT=["foliage","impostors"].includes(c)?n.ClampToEdgeWrapping:n.RepeatWrapping,y.minFilter=n.LinearMipmapLinearFilter,y.magFilter=n.LinearFilter,y.generateMipmaps=!0,y.anisotropy=c==="impostors"?1:c==="foliage"?4:Math.min(8,e),y.needsUpdate=!0,A[h]=y,--s===0?(u(),o()):p(S)}catch(c){u(),v(c)}},p(S)}}catch(x){u(),v(x)}}),{sets:f,dispose:l}}catch(o){throw l(),o}finally{for(let o of a)o.terminate()}}async function Q_(n,e){let[_,r]=await Promise.allSettled([J_(p_,n.getMaxAnisotropy(),e),Qe.loadData(e)]);if(_.status==="rejected")throw _.reason;if(r.status==="rejected")throw _.value.dispose(),r.reason;return{baked:_.value,...r.value}}async function et(n,e,_,r,d,f,a){let{baked:t,core:l,region:o,meta:v}=a,s=new me,m=new me,u={..._.uniforms,uSunDir:{value:_.sunDir},uSunColor:{value:_.sunColor},uSH:{value:_.sh},uBounce:{value:.07},uTime:{value:0},uFrame:{value:0},uLamps:{value:Array.from({length:8},()=>new H)}},p={scene:s,sky:_,baked:t,renderer:e,depthDefines:{},globals:u,terrainUniforms:{},sceneUniforms:d,time:0,fog:{uniforms:{uHaze:{value:new H(4e-5,900,.025,0)},uMist:{value:new H(2e-4,60,2,0)}}},cloudShadow:new H(0,0,.7,.72),shadows:{uniforms:{},addCaster(){}},setLamps:Pe.prototype.setLamps,lit:Pe.prototype.lit,_updateLamps:Pe.prototype._updateLamps,surface(c,T){let h=T_({name:c,vertex:sr(c+"_VERT"),fragment:sr(c+"_FRAG")},T);return g_(h,T),h.uniforms=T.uniforms,h}},x,S;function i(){let c=new Set;for(let T of[s,m])T.traverse(h=>{c.add(h.geometry),c.add(h.material)});if(c.add(S?.waves),x)for(let T of["texHCore","texHRegion","nCore","nRegion","ao","sCore","sRegion","pathMask","noise","aoBake","shadowBake"])c.add(x[T]);for(let T of c)T?.dispose();s.clear(),m.clear()}try{r.throwIfAborted(),x=new Qe(p,l,o,v),s.add(x.mesh);let{arch:c,lattice:T,sites:h}=$_(p,x);S=new xr(p,x);let A=new Sr(p,x,c.mesas);for(m.add(S.group,A.group),f==="high"&&m.add(new Tr(p,h.floors,c.material.uniforms.uPlazas).group);x._queue.length;)x.bakeStep(32),await e.settled(),r.throwIfAborted();return{scene:s,surfaces:m,dispose:i,async prepare(y){let b=new De(62,1,.3,12e4);b.coordinateSystem=n.coordinateSystem;let E=h.vista;b.position.set(E.x,E.y+3,E.z),b.lookAt(E.x+40,E.y+6,E.z),b.updateProjectionMatrix(),b.updateMatrixWorld(),x.select(b);let R=new me,w=new Set;for(let M of[s,m])M.traverse(z=>{if(!z.isMesh||w.has(z.material))return;let L=z.clone(!1);L.frustumCulled=!1,L.visible=!0,R.add(L),w.add(z.material)});let O=n.getRenderTarget();try{n.setRenderTarget(y),await n.compileAsync(R,b,s)}finally{n.setRenderTarget(O),R.clear()}},update(y,b){p.time+=b,u.uTime.value=p.time,u.uFrame.value=(u.uFrame.value+1)%64,p._updateLamps(y),p.cloudShadow.x=_.cloudTime*14,p.cloudShadow.y=_.cloudTime*5,x.select(y),T.update(b)}}}catch(c){throw i(),c}}async function Sl(n,e,_,r,d=f=>f()){_.throwIfAborted();let f=new vr(n),a=new Ge(f,ie.sun),t=new De(62,1,.3,12e4);t.coordinateSystem=n.coordinateSystem;let l=new Ye(1,1,{type:he,depthTexture:new Oe(1,1)}),o=new Ye(1,1,{count:2,type:he,depthBuffer:!1}),v=o.textures[1];v.type=te,v.format=ae,v.minFilter=v.magFilter=$;let s={uOpaque:{value:o.texture},uLinDepth:{value:v},uProjJ:{value:t.projectionMatrix},uResolution:{value:new I}},m=m_(Ne.x,or.y.sub(1).sub(Ne.y)),u=Br(l.depthTexture,m).r,p=Be(t.near),x=Be(t.far),S=p.mul(x).div(u.oneMinus().mul(x.sub(p)).add(p)),i=new dr;i.fragmentNode=u_(Br(l.texture,m),u.greaterThanEqual(1).select(1e6,S)),i.depthWrite=i.depthTest=i.toneMapped=!1;let c=new fr(i),T=new He,h=new I,A=new D({fragment:"SKY_DRAW",flipY:!0,uniforms:{...a.uniforms,uProjInv:{value:t.projectionMatrixInverse},uCamWorld:{value:t.matrixWorld},uSunDir:{value:a.sunDir},uSunColor:{value:a.sunColor}}}),y=new s_(n),b,E;y.outputColorTransform=!1;let R={uColor:{value:l.texture},uBloom:{value:l.texture},uBloomStrength:{value:.1},uExposure:{value:.29},uSaturation:{value:1.42},uContrast:{value:1.14},uVignette:{value:.22},uSharpen:{value:.5},uTexel:{value:new I}};function w(){n.getDrawingBufferSize(h),!(l.width===h.x&&l.height===h.y&&T.mips)&&(l.setSize(h.x,h.y),o.setSize(h.x,h.y),s.uResolution.value.copy(h),T.setSize(h.x,h.y),R.uTexel.value.set(1/h.x,1/h.y))}function O(){b?.dispose(),E?.dispose();for(let M of[a.noiseBase,a.noiseDetail,a.weather,a.atmo,a.cloudFront,a.cloudBack,a.cloudRaw,a.env,a.tiny,a.atmoBake,a.cloudBake,a.cloudFilter,a.resolve,A,...T.mips??[],...T.ups??[],T.down,T.up,y,l,o,i])M?.dispose()}try{a.setCloudQuality(e==="high"?2048:1024,e==="high"?56:44),a.tilesPerFrame=e==="low"?0:e==="high"?3:1;let[M,z]=await Promise.allSettled([Q_(n,_),a.bakeFull(_)]);if(M.status==="rejected")throw M.reason;if(E=M.value.baked,z.status==="rejected")throw z.reason;return _.throwIfAborted(),b=await et(n,f,a,_,s,e,M.value),w(),await d(()=>(_.throwIfAborted(),b.prepare(l))),_.throwIfAborted(),R.uBloom.value=T.ups[0].texture,y.outputNode=Hr("TONEMAP",R),{camera:t,target:l,sky:a,dispose:O,render(L){w(),t.updateProjectionMatrix(),t.updateMatrixWorld(),a.update(L),b.update(t,L);let F=n.getRenderTarget();try{n.setRenderTarget(l),n.clear(!0,!0,!1),A.render(f,l),f.render(b.scene,t);let N=()=>{p.value=t.near,x.value=t.far,f.setRenderTarget(o),f.render(c,c.camera),f.setRenderTarget(l),f.render(b.surfaces,t)};r?r(l,t,N):N(),R.uBloom.value=T.render(f,l.texture),n.setRenderTarget(F),y.render()}finally{n.setRenderTarget(F)}}}}catch(M){throw O(),M}}export{Sl as openNativeVale};
