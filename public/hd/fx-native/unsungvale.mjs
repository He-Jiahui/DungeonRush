import{Db as ae,Va as W,Wa as _e,Xa as P,fb as re,gb as ne,nb as te,tb as le}from"./shared-cpcphrks.mjs";import{c as Q,m as Z,s as ee}from"./shared-4g7vakoo.mjs";import"./shared-tes7yp3q.mjs";import{Aa as F,Ca as L,Fe as j,Gd as G,Ia as q,Ja as b,Mg as J,Wa as N,ig as $,kd as z,ld as i,lg as X,nd as g,pa as E,sa as K,ud as M,vd as Y,xa as A}from"./shared-4hymw6e2.mjs";var fe={ATMO_BAKE:{uniforms:[{name:"uSunDir",type:"vec3"},{name:"uSunE",type:"vec3"},{name:"uTurbidity",type:"float"},{name:"uMs",type:"float"},{name:"uCamAlt",type:"float"},{name:"uAmbTop",type:"vec3"},{name:"uGroundAlbedo",type:"vec3"}],textures:[],inputs:[{name:"vUv",type:"vec2"}],outputs:[],wgsl:`fn dr_valeATMO_BAKE_frag(arg_uSunDir: vec3f, arg_uSunE: vec3f, arg_uTurbidity: f32, arg_uMs: f32, arg_uCamAlt: f32, arg_uAmbTop: vec3f, arg_uGroundAlbedo: vec3f, in_vUv: vec2f) -> vec4f {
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
`}};var k=new Map;function I(d,e,{flipY:_=!1}={}){let r=fe[d];if(!r)throw Error(`Missing native Vale pass ${d}`);let l={};for(let n of r.uniforms){let t=e[n.name];l["arg_"+n.name]=te(t.value,t.value?.isColor?"color":n.type).onRenderUpdate(()=>t.value)}for(let[n,t]of r.textures.entries()){let a=e[t.name];if(!a?.value)throw Error(`${d}: missing ${t.name}`);let f=t.type==="sampler3D"?ne(a.value):re(a.value),v=(t.loadOnly?f:f.gather(0)).onRenderUpdate(()=>a.value);l["drTex"+n]=v,t.loadOnly||(l["drSampler"+n]=v)}for(let n of r.inputs)if(n.name==="drWindowXY")l.in_drWindowXY=le(W.x,_e.y.sub(W.y));else if(n.name==="vUv")l.in_vUv=_?P.flipY():P;else throw Error(`${d}: unknown fullscreen input ${n.name}`);return k.has(d)||k.set(d,ae(r.wgsl)),k.get(d)(l)}var s=class{constructor({fragment:e,uniforms:_={},flipY:r=!1}){this.name=e,this.uniforms=_,this.material=new Q,this.material.name="Vale "+e,this.material.depthWrite=this.material.depthTest=this.material.toneMapped=!1,this.mesh=new Z(this.material),this.flipY=r,this.mesh.onBeforeRender=()=>this.prepare()}prepare(){this.material.fragmentNode??=I(this.name,this.uniforms,{flipY:this.flipY})}render(e,_=null){e.setRenderTarget(_),e.render(this.mesh,this.mesh.camera)}renderRegion(e,_,r,l,n,t,a=0){_.scissor.set(r,l,n,t),_.scissorTest=!0;try{e.setRenderTarget(_,a),e.render(this.mesh,this.mesh.camera)}finally{_.scissorTest=!1}}dispose(){this.material.dispose()}};function O(d,e,_={}){return new M(d,e,{type:b,minFilter:A,magFilter:A,depthBuffer:!1,..._})}var w=class{constructor(e){this.renderer=e,this.target=null,this.layer=0}setRenderTarget(e,_=0){this.target=e,this.layer=_}render(e,_){let r=this.renderer,l=r.getRenderTarget(),n=r.getActiveCubeFace(),t=r.getActiveMipmapLevel(),a=r.autoClear;try{r.autoClear=!1,r.setRenderTarget(this.target,this.layer),r.render(e,_)}finally{r.autoClear=a,r.setRenderTarget(l,n,t)}}settled(){return this.renderer.backend.device.queue.onSubmittedWorkDone()}async readRenderTargetPixelsAsync(e,_,r,l,n,t){let a=await this.renderer.readRenderTargetPixelsAsync(e,_,r,l,n);t.set(a)}};var S=`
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
`,y=`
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
`,D=`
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
`;var Ee=new X(-1,1,1,-1,0,1);var ce=`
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
}`,ze=`
${S}
${y}
${D}
${ce}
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
}`,oe=`
const float CLOUD_POW = 1.7;
vec2 dirToCloudUv(vec3 d) {
  float e = asin(clamp(d.y, 0.0, 1.0)) / 1.5707963;
  return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, pow(e, 1.0 / CLOUD_POW));
}
vec3 cloudUvToDir(vec2 uv) {
  float e = pow(uv.y, CLOUD_POW) * 1.5707963;
  float a = (uv.x - 0.5) * 6.2831853;
  return vec3(cos(e) * cos(a), sin(e), cos(e) * sin(a));
}`,We=`
${S}
${y}
${D}
${ce}
${oe}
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
}`;var H=`
${oe}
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
`,Pe=`
${S}
${y}
${H}
void main() {
  outColor = vec4(min(sampleSky(skyToDir(vUv)).rgb, vec3(60.0)), 1.0);
}`,de=636e4,ve=646e4,ye=[5802e-9,13558e-9,331e-7],Ae=444e-8,De=[65e-8,1881e-9,85e-9];function Le(d,e,_){let r=de+d,l=r*e[1],n=r*r-ve*ve,t=-l+Math.sqrt(l*l-n),a=0,f=0,v=0,m=0,p=48;for(let c=1;c<=p;c++){let x=c/p,u=t*x*x,o=.5*(u+m),T=Math.max(0,Math.hypot(e[0]*o,r+e[1]*o,e[2]*o)-de);a+=Math.exp(-T/8e3)*(u-m),f+=Math.exp(-T/1200)*(u-m)*_,v+=Math.max(0,1-Math.abs(T-25e3)/15e3)*(u-m),m=u}return[0,1,2].map(c=>Math.exp(-(ye[c]*a+Ae*f+De[c]*v)))}var B=class{constructor(e,_={}){this.renderer=e,this.cloudW=_.cloudWidth??1024,this.cloudH=_.cloudHeight??256,this.tile=_.tile??32,this.tilesPerFrame=_.tilesPerFrame??1,this.fadeSeconds=_.fadeSeconds??4,this.sunDir=new g(1,.15,.3).normalize(),this.sunIrradiance=new g(1,.97,.93).multiplyScalar(22),this.turbidity=2.6,this.cloudTime=2600,this.windSpeed=1,this.sunColor=new G,this.sh=Array.from({length:9},()=>new g),this.atmo=O(1024,512),this.atmo.texture.wrapS=E;let r=()=>{let n=O(this.cloudW,this.cloudH);return n.texture.wrapS=E,n};this.cloudFront=r(),this.cloudBack=r(),this.cloudRaw=r(),this.env=O(256,128,{generateMipmaps:!0,minFilter:F}),this.env.texture.wrapS=E,this.tiny=O(32,16,{type:q,minFilter:K,magFilter:K}),this.mix=1,this.cursor=0,this.ready=!1,this._sweep=0,this._bakeTarget=null,this._makeNoise();let l={uSunDir:{value:this.sunDir},uSunE:{value:this.sunIrradiance},uTurbidity:{value:this.turbidity}};this.ambTop=new g(.16,.24,.42),this.ambBottom=new g(.2,.17,.2),this.atmoBake=new s({fragment:"ATMO_BAKE",uniforms:{...l,uMs:{value:1.25},uCamAlt:{value:350},uAmbTop:{value:this.ambTop},uGroundAlbedo:{value:new g(.1,.12,.07)}}}),this.cloudBake=new s({fragment:"CLOUD_BAKE",uniforms:{...l,uCamAlt:{value:350},uCloudTime:{value:0},uWind:{value:new i(14,5)},uCoverage:{value:.58},uDensity:{value:.045},uSeed:{value:0},uSteps:{value:_.cloudSteps??44},uCloudTint:{value:new g(1.45,1,.66)},uAmbTop:{value:this.ambTop},uAmbBottom:{value:this.ambBottom},uNoiseBase:{value:this.noiseBase.texture},uNoiseDetail:{value:this.noiseDetail.texture},uWeather:{value:this.weather.texture},uAtmo:{value:this.atmo.texture}}}),this.cloudFilter=new s({fragment:"CLOUD_FILTER",uniforms:{uSrc:{value:this.cloudRaw.texture},uTexel:{value:new i(1/this.cloudW,1/this.cloudH)}}}),this.uniforms={uSkyAtmo:{value:this.atmo.texture},uCloudA:{value:this.cloudFront.texture},uCloudB:{value:this.cloudBack.texture},uCloudMix:{value:1},uCloudRes:{value:new i(this.cloudW,this.cloudH)},uSkyEnv:{value:this.env.texture}},this.resolve=new s({fragment:"RESOLVE",uniforms:this.uniforms}),this.setSun(_.azimuthDeg??16,_.elevationDeg??9)}_makeNoise(){let e=this.renderer,_=new s({fragment:"NOISE_GEN",uniforms:{uSlice:{value:0},uMode:{value:0}}}),r=(l,n)=>{let t=new J(l,l,l,{depthBuffer:!1}),a=t.texture;a.format=N,a.type=L,a.minFilter=a.magFilter=A,a.wrapS=a.wrapT=a.wrapR=E,a.generateMipmaps=!1,_.uniforms.uMode.value=n;for(let f=0;f<l;f++)_.uniforms.uSlice.value=(f+.5)/l,e.setRenderTarget(t,f),e.render(_.mesh,Ee);return t};this.noiseBase=r(64,0),this.noiseDetail=r(32,1),this.weather=new Y(512,512,{depthBuffer:!1,format:N,type:L}),this.weather.texture.wrapS=this.weather.texture.wrapT=E,_.uniforms.uMode.value=2,_.render(e,this.weather),_.dispose(),e.setRenderTarget(null)}setSun(e,_){let r=z.degToRad(e),l=z.degToRad(_);this.sunDir.set(Math.cos(l)*Math.cos(r),Math.sin(l),Math.cos(l)*Math.sin(r));let n=Le(350,this.sunDir.toArray(),this.turbidity),t=[this.sunIrradiance.x*n[0],this.sunIrradiance.y*n[1],this.sunIrradiance.z*n[2]],a=.2126*t[0]+.7152*t[1]+.0722*t[2],f=this.sunWarmth??.6,v=this.sunBoost??1.25;this.sunColor.setRGB(a+(t[0]-a)*f,a+(t[1]-a)*f,a+(t[2]-a)*f).multiplyScalar(v),this.invalidate()}invalidate(){this.ready=!1}setCloudQuality(e,_=44){let r=e/4;if(this.cloudBake.uniforms.uSteps.value=_,e!==this.cloudW){this.cloudW=e,this.cloudH=r;for(let l of[this.cloudFront,this.cloudBack,this.cloudRaw])l.setSize(e,r);this.cloudFilter.uniforms.uTexel.value.set(1/e,1/r),this.uniforms.uCloudRes.value.set(e,r),this._bakeTarget=null,this.mix=1,this.invalidate()}}_bakeAtmosphere(){for(let e=0;e<512;e+=128)for(let _=0;_<1024;_+=128)this.atmoBake.renderRegion(this.renderer,this.atmo,_,e,128,128)}_bakeCloudTiles(e){let _=Math.ceil(this.cloudW/this.tile),r=Math.ceil(this.cloudH/this.tile),l=_*r;for(let n=0;n<e&&this.cursor<l;n++,this.cursor++){let t=this.cursor%_,a=Math.floor(this.cursor/_);this.cloudBake.renderRegion(this.renderer,this._bakeTarget,t*this.tile,a*this.tile,this.tile,this.tile)}return this.cursor>=l}_startSweep(e){this._bakeTarget=this.cloudRaw,this.cloudBake.uniforms.uCloudTime.value=e,this.cloudBake.uniforms.uSeed.value=this._sweep%16*7.31,this.cursor=0}_finishSweep(e){this.cloudFilter.render(this.renderer,this.cloudBack),[this.cloudFront,this.cloudBack]=[this.cloudBack,this.cloudFront],this.uniforms.uCloudA.value=this.cloudBack.texture,this.uniforms.uCloudB.value=this.cloudFront.texture,this.mix=e?1:0,this._sweep++,this._bakeTarget=null,this._needSH=!0}async bakeFull(e){this._bakeAtmosphere();for(let _=0;_<2;_++){this._startSweep(this.cloudTime),e?.throwIfAborted();for(let r=0;r<this.cloudH;r+=32){for(let l=0;l<this.cloudW;l+=512)this.cloudBake.renderRegion(this.renderer,this._bakeTarget,l,r,Math.min(512,this.cloudW-l),Math.min(32,this.cloudH-r));(r+32)%128===0&&(await this.renderer.settled(),e?.throwIfAborted())}this._finishSweep(!0),this.uniforms.uCloudMix.value=1,this.resolve.render(this.renderer,this.env),await this._computeSH()}this._needSH=!1,this.ready=!0}update(e){if(this.cloudTime+=e*this.windSpeed,!this.ready)throw Error("Vale sky bake pending");this.mix<1?this.mix=Math.min(1,this.mix+e/this.fadeSeconds):(this._bakeTarget||this._startSweep(this.cloudTime+this.fadeSeconds*this.windSpeed),this.tilesPerFrame>0&&this._bakeCloudTiles(this.tilesPerFrame)&&this._finishSweep(!1)),this.uniforms.uCloudMix.value=this.mix,this.resolve.render(this.renderer,this.env),this._needSH&&this.mix>=1&&(this._needSH=!1,this._computeSHAsync())}_computeSHAsync(){this.resolve.render(this.renderer,this.tiny);let r=new Float32Array(512*4);this.renderer.readRenderTargetPixelsAsync(this.tiny,0,0,32,16,r).then(()=>this._projectSH(r)).catch(()=>{})}async _computeSH(){this.resolve.render(this.renderer,this.tiny);let r=new Float32Array(512*4);await this.renderer.readRenderTargetPixelsAsync(this.tiny,0,0,32,16,r),this._projectSH(r)}_projectSH(e){let l=this.sh;for(let p of l)p.set(0,0,0);let n=0,t=1.7;for(let p=0;p<16;p++){let c=(p+.5)/16*2-1,x=Math.sign(c)*Math.pow(Math.abs(c),t)*Math.PI*.5,u=Math.cos(x)*t*Math.pow(Math.abs(c),t-1);for(let o=0;o<32;o++){let T=((o+.5)/32-.5)*Math.PI*2,me=Math.cos(x)*Math.cos(T),xe=Math.sin(x),ie=Math.cos(x)*Math.sin(T),R=(p*32+o)*4,ge=Math.min(e[R],40),Te=Math.min(e[R+1],40),Se=Math.min(e[R+2],40),U=pe(me,xe,ie);for(let h=0;h<9;h++)l[h].x+=ge*U[h]*u,l[h].y+=Te*U[h]*u,l[h].z+=Se*U[h]*u;n+=u}}let a=4*Math.PI/n,f=[1,2/3,2/3,2/3,.25,.25,.25,.25,.25];for(let p=0;p<9;p++)l[p].multiplyScalar(a*f[p]);let v=this.evalSH(0,1,0),m=this.evalSH(0,-1,0);this.ambTop.copy(v).multiplyScalar(.6),this.ambBottom.copy(m).multiplyScalar(.55).addScaledVector(v,.18)}evalSH(e,_,r){let l=pe(e,_,r),n=new g;for(let t=0;t<9;t++)n.addScaledVector(this.sh[t],l[t]);return n}};function pe(d,e,_){return[.282095,.488603*e,.488603*_,.488603*d,1.092548*d*e,1.092548*e*_,.315392*(3*_*_-1),1.092548*d*_,.546274*(d*d-e*e)]}var ue=`
uniform vec3 uSH[9];
vec3 shIrradiance(vec3 n) {
  return max(uSH[0] * 0.282095 + uSH[1] * (0.488603 * n.y) + uSH[2] * (0.488603 * n.z) + uSH[3] * (0.488603 * n.x)
    + uSH[4] * (1.092548 * n.x * n.y) + uSH[5] * (1.092548 * n.y * n.z) + uSH[6] * (0.315392 * (3.0 * n.z * n.z - 1.0))
    + uSH[7] * (1.092548 * n.x * n.z) + uSH[8] * (0.546274 * (n.x * n.x - n.y * n.y)), vec3(0.0));
}`;var V=`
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
`,be=`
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
`,Ge=`
${S}
${y}
${D}
${H}
${ue}
${V}
${be}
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
}`,je=`
${S}
${V}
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
}`,$e=`
${S}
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
}`;var Xe=`
${S}
${V}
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
}`;var Je=Array.from({length:16},(d,e)=>{let _=r=>{let l=1,n=0,t=e+1;for(;t>0;)l/=r,n+=l*(t%r),t=Math.floor(t/r);return n};return[_(2)-.5,_(3)-.5]});var C=class{constructor(){this.levels=6,this.down=new s({fragment:"BLOOM_DOWN",uniforms:{uTex:{value:null},uTexel:{value:new i},uFirst:{value:0}}}),this.up=new s({fragment:"BLOOM_UP",uniforms:{uTex:{value:null},uBase:{value:null},uTexel:{value:new i},uRadius:{value:1}}})}setSize(e,_){this.mips?.forEach(r=>r.dispose()),this.ups?.forEach(r=>r.dispose()),this.mips=[],this.ups=[];for(let r=0;r<this.levels;r++)e=Math.max(2,Math.floor(e/2)),_=Math.max(2,Math.floor(_/2)),this.mips.push(O(e,_)),this.ups.push(O(e,_))}render(e,_){let r=_,l=_.image?.width,n=_.image?.height;for(let a=0;a<this.levels;a++){let f=this.mips[a];this.down.uniforms.uTex.value=r,this.down.uniforms.uTexel.value.set(.5/f.width,.5/f.height),this.down.uniforms.uFirst.value=a===0?1:0,this.down.render(e,f),r=f.texture}let t=this.mips[this.levels-1].texture;for(let a=this.levels-2;a>=0;a--){let f=this.ups[a];this.up.uniforms.uTex.value=t,this.up.uniforms.uBase.value=this.mips[a].texture,this.up.uniforms.uTexel.value.set(1/f.width,1/f.height),this.up.render(e,f),t=f.texture}return t}};var se={seed:20261112,coreSize:2048,coreRes:2048,regionSize:16384,regionRes:2048,waterLevel:0,heightMin:-64,heightMax:3136,sun:{azimuthDeg:33,elevationDeg:12}};async function i_(d,e,_,r){let l=new w(d),n=new B(l,se.sun),t=new $(62,1,.3,12e4);t.coordinateSystem=d.coordinateSystem;let a=new M(1,1,{type:b,depthTexture:new j(1,1)}),f=new C,v=new i,m=new s({fragment:"SKY_DRAW",flipY:!0,uniforms:{...n.uniforms,uProjInv:{value:t.projectionMatrixInverse},uCamWorld:{value:t.matrixWorld},uSunDir:{value:n.sunDir},uSunColor:{value:n.sunColor}}}),p=new ee(d);p.outputColorTransform=!1;let c={uColor:{value:a.texture},uBloom:{value:a.texture},uBloomStrength:{value:.1},uExposure:{value:.29},uSaturation:{value:1.42},uContrast:{value:1.14},uVignette:{value:.22},uSharpen:{value:.5},uTexel:{value:new i}};function x(){d.getDrawingBufferSize(v),!(a.width===v.x&&a.height===v.y&&f.mips)&&(a.setSize(v.x,v.y),f.setSize(v.x,v.y),c.uTexel.value.set(1/v.x,1/v.y))}function u(){for(let o of[n.noiseBase,n.noiseDetail,n.weather,n.atmo,n.cloudFront,n.cloudBack,n.cloudRaw,n.env,n.tiny,n.atmoBake,n.cloudBake,n.cloudFilter,n.resolve,m,...f.mips??[],...f.ups??[],f.down,f.up,p,a])o?.dispose()}try{return n.setCloudQuality(e==="high"?2048:1024,e==="high"?56:44),n.tilesPerFrame=e==="low"?0:e==="high"?3:1,await n.bakeFull(_),_.throwIfAborted(),x(),c.uBloom.value=f.ups[0].texture,p.outputNode=I("TONEMAP",c),{camera:t,target:a,sky:n,dispose:u,render(o){x(),t.updateProjectionMatrix(),t.updateMatrixWorld(),n.update(o);let T=d.getRenderTarget();try{d.setRenderTarget(a),d.clear(!0,!0,!1),m.render(l,a),r(a,t),c.uBloom.value=f.render(l,a.texture),d.setRenderTarget(T),p.render()}finally{d.setRenderTarget(T)}}}}catch(o){throw u(),o}}export{i_ as openNativeVale};
