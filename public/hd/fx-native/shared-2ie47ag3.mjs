import{$a as se,Ab as W,Ca as ie,Ib as ue,Ka as de,L as le,La as ge,N as E,Oa as Y,Q as Ie,Ra as Ke,Ya as Ze,Z as fe,_ as Ge,_a as ce,d as B,ha as Ne,ia as ve,ja as Be,kb as X,q as D,qa as Oe,qb as Ye,ra as He,sa as oe,sb as Q,w as K,x as Z,xa as qe,xb as $,y as U,yb as V,za as je,zb as m}from"./shared-j3ffyf5z.mjs";import{f as ae,g as Ve,j as We}from"./shared-xart4m67.mjs";import{Fe as Ue,Pg as Ee,ie as De}from"./shared-4hymw6e2.mjs";var Xe={"1i01251.1w0zwan":{name:"grass",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWindAttention",type:"vec3"},{name:"uHemiSky",type:"vec3"},{name:"uHemiGround",type:"vec3"},{name:"uHemiI",type:"float"},{name:"uKeyColor",type:"vec3"},{name:"uKeyI",type:"float"},{name:"uKeyDir",type:"vec3"},{name:"uAmbient",type:"float"},{name:"uLush",type:"vec3"},{name:"uDry",type:"vec3"},{name:"uRoot",type:"vec3"},{name:"uSheen",type:"vec3"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"aBlade",type:"vec4"},{name:"aRoot",type:"vec3"},{name:"aShape",type:"vec4"},{name:"aTint",type:"vec4"},{name:"aWarm",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"vFogDepth",type:"float",read:"dr_grass_vertResult.dr_grass_vert_vFogDepth"},{name:"vFogWorld",type:"vec3",read:"dr_grass_vertResult.dr_grass_vert_vFogWorld"},{name:"vCol",type:"vec3",read:"dr_grass_vertResult.dr_grass_vert_vCol"},{name:"vWorld",type:"vec3",read:"dr_grass_vertResult.dr_grass_vert_vWorld"},{name:"vRootY",type:"float",read:"dr_grass_vertResult.dr_grass_vert_vRootY"},{name:"vFlat",type:"float",read:"dr_grass_vertResult.dr_grass_vert_vFlat"}],wgsl:`fn dr_grass_vert(arg_uTime: f32, arg_uWindAttention: vec3f, arg_uHemiSky: vec3f, arg_uHemiGround: vec3f, arg_uHemiI: f32, arg_uKeyColor: vec3f, arg_uKeyI: f32, arg_uKeyDir: vec3f, arg_uAmbient: f32, arg_uLush: vec3f, arg_uDry: vec3f, arg_uRoot: vec3f, arg_uSheen: vec3f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_aBlade: vec4f, in_aRoot: vec3f, in_aShape: vec4f, in_aTint: vec4f, in_aWarm: vec3f, in_position: vec3f) -> vec4f {
dr_grass_vert_global = dr_grass_vert_DrInputs(arg_uTime, arg_uWindAttention, arg_uHemiSky, arg_uHemiGround, arg_uHemiI, arg_uKeyColor, arg_uKeyI, arg_uKeyDir, arg_uAmbient, arg_uLush, arg_uDry, arg_uRoot, arg_uSheen, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_grass_vertResult = dr_grass_vert_main(in_aBlade, in_aRoot, in_aShape, in_aTint, in_aWarm, in_position);
return dr_grass_vertResult.dr_grass_vert_gl_Position;
}
var<private> dr_grass_vertResult: dr_grass_vert_VertexOutput;
struct dr_grass_vert_DrInputs {
    uTime: f32,
    uWindAttention: vec3<f32>,
    uHemiSky: vec3<f32>,
    uHemiGround: vec3<f32>,
    uHemiI: f32,
    uKeyColor: vec3<f32>,
    uKeyI: f32,
    uKeyDir: vec3<f32>,
    uAmbient: f32,
    uLush: vec3<f32>,
    uDry: vec3<f32>,
    uRoot: vec3<f32>,
    uSheen: vec3<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_grass_vert_VertexOutput {
    dr_grass_vert_vFogDepth: f32,
    dr_grass_vert_vFogWorld: vec3<f32>,
    dr_grass_vert_vCol: vec3<f32>,
    dr_grass_vert_vWorld: vec3<f32>,
    dr_grass_vert_vRootY: f32,
    dr_grass_vert_vFlat: f32,
    dr_grass_vert_gl_Position: vec4<f32>,
}

const dr_grass_vert_WIND: vec2<f32> = vec2<f32>(0.83f, 0.55f);

var<private> dr_grass_vert_aBlade_1: vec4<f32>;
var<private> dr_grass_vert_aRoot_1: vec3<f32>;
var<private> dr_grass_vert_aShape_1: vec4<f32>;
var<private> dr_grass_vert_aTint_1: vec4<f32>;
var<private> dr_grass_vert_aWarm_1: vec3<f32>;
var<private> dr_grass_vert_position_1: vec3<f32>;
var<private> dr_grass_vert_vFogDepth: f32;
var<private> dr_grass_vert_vFogWorld: vec3<f32>;
var<private> dr_grass_vert_vCol: vec3<f32>;
var<private> dr_grass_vert_vWorld: vec3<f32>;
var<private> dr_grass_vert_vRootY: f32;
var<private> dr_grass_vert_vFlat: f32;
var<private> dr_grass_vert_global: dr_grass_vert_DrInputs;
var<private> dr_grass_vert_gl_Position: vec4<f32>;

fn dr_grass_vert_vegGust(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var a: f32;
    var b: f32;
    var g: f32;

    p_1 = p;
    let _e47 = p_1;
    a = dot(_e47, dr_grass_vert_WIND);
    let _e50 = p_1;
    b = dot(_e50, vec2<f32>(-0.55f, 0.83f));
    let _e61 = a;
    let _e64 = dr_grass_vert_global.uTime;
    let _e68 = b;
    let _e78 = a;
    let _e81 = dr_grass_vert_global.uTime;
    let _e85 = b;
    g = ((sin((((_e61 * 0.12f) - (_e64 * 1.35f)) + (sin((_e68 * 0.05f)) * 1.5f))) * 0.62f) + (sin((((_e78 * 0.31f) - (_e81 * 2.3f)) + (_e85 * 0.09f))) * 0.38f));
    let _e94 = g;
    return ((_e94 * 0.5f) + 0.5f);
}

fn dr_grass_vert_vegLight(albedo: vec3<f32>, N: vec3<f32>, lit: f32, warm: vec3<f32>, wrapK: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var N_1: vec3<f32>;
    var lit_1: f32;
    var warm_1: vec3<f32>;
    var wrapK_1: f32;
    var ndl: f32;
    var w: f32;
    var hemi: vec3<f32>;

    albedo_1 = albedo;
    N_1 = N;
    lit_1 = lit;
    warm_1 = warm;
    wrapK_1 = wrapK;
    let _e55 = N_1;
    let _e56 = dr_grass_vert_global.uKeyDir;
    ndl = dot(_e55, _e56);
    let _e59 = ndl;
    let _e60 = wrapK_1;
    let _e63 = wrapK_1;
    w = clamp(((_e59 + _e60) / (1f + _e63)), 0f, 1f);
    let _e70 = dr_grass_vert_global.uHemiGround;
    let _e71 = dr_grass_vert_global.uHemiSky;
    let _e72 = N_1;
    let _e80 = dr_grass_vert_global.uHemiI;
    let _e82 = dr_grass_vert_global.uAmbient;
    hemi = ((mix(_e70, _e71, vec3(((_e72.y * 0.5f) + 0.5f))) * _e80) * _e82);
    let _e85 = albedo_1;
    let _e86 = hemi;
    let _e87 = dr_grass_vert_global.uKeyColor;
    let _e88 = dr_grass_vert_global.uKeyI;
    let _e90 = w;
    let _e92 = lit_1;
    let _e97 = warm_1;
    return (_e85 * (((_e86 + (((_e87 * _e88) * _e90) * _e92)) * 0.31830987f) + _e97));
}

fn dr_grass_vert_main_1() {
    var t: f32;
    var side: f32;
    var dist: f32;
    var keep: f32;
    var vis: f32;
    var h: f32;
    var w_1: f32;
    var ang: f32;
    var dir: vec2<f32>;
    var perp: vec2<f32>;
    var seed: f32;
    var root: vec3<f32>;
    var g_1: f32;
    var flutter: f32;
    var bend: vec2<f32>;
    var b2_: f32;
    var p_2: vec3<f32>;
    var N_2: vec3<f32>;
    var tone: vec3<f32>;
    var albedo_2: vec3<f32>;
    var lit_2: f32;
    var c: vec3<f32>;
    var V: vec3<f32>;
    var back: f32;
    var local: f32;
    var mvPosition: vec4<f32>;

    let _e45 = dr_grass_vert_position_1;
    t = _e45.y;
    let _e48 = dr_grass_vert_position_1;
    side = _e48.x;
    let _e51 = dr_grass_vert_global.cameraPosition;
    let _e52 = dr_grass_vert_aRoot_1;
    dist = distance(_e51, _e52);
    let _e56 = dist;
    keep = clamp((1f - ((_e56 - 25f) / 50f)), 0.2f, 1f);
    let _e67 = keep;
    let _e70 = keep;
    let _e71 = dr_grass_vert_aTint_1;
    vis = (1f - smoothstep((_e67 - 0.06f), _e70, _e71.w));
    let _e76 = dr_grass_vert_aShape_1;
    let _e78 = dr_grass_vert_aBlade_1;
    let _e81 = vis;
    h = ((_e76.x * _e78.y) * _e81);
    let _e84 = dr_grass_vert_aShape_1;
    let _e86 = vis;
    let _e89 = keep;
    let _e94 = dist;
    w_1 = (((_e84.y * _e86) * (1f / sqrt(_e89))) * (1f + (_e94 * 0.012f)));
    let _e100 = dr_grass_vert_aShape_1;
    let _e102 = dr_grass_vert_aBlade_1;
    ang = (_e100.z + _e102.x);
    let _e106 = ang;
    let _e108 = ang;
    dir = vec2<f32>(cos(_e106), sin(_e108));
    let _e112 = dir;
    let _e115 = dir;
    perp = vec2<f32>(-(_e112.y), _e115.x);
    let _e119 = dr_grass_vert_aTint_1;
    let _e121 = dr_grass_vert_aBlade_1;
    seed = fract((_e119.z + (_e121.x * 0.37f)));
    let _e128 = dr_grass_vert_aRoot_1;
    let _e129 = dir;
    let _e132 = dir;
    let _e135 = dr_grass_vert_aBlade_1;
    root = (_e128 + (vec3<f32>(_e129.x, 0f, _e132.y) * _e135.z));
    let _e140 = dr_grass_vert_aRoot_1;
    let _e142 = dr_grass_vert_vegGust(_e140.xz);
    g_1 = _e142;
    let _e144 = dr_grass_vert_global.uTime;
    let _e146 = seed;
    let _e151 = seed;
    let _e155 = dr_grass_vert_aRoot_1;
    let _e163 = g_1;
    flutter = (sin((((_e144 * (6f + (_e146 * 4f))) + (_e151 * 40f)) + (_e155.x * 1.7f))) * (0.05f + (0.1f * _e163)));
    let _e168 = dir;
    let _e169 = dr_grass_vert_aShape_1;
    let _e172 = dr_grass_vert_aBlade_1;
    let _e177 = g_1;
    let _e178 = g_1;
    let _e186 = perp;
    let _e187 = flutter;
    bend = (((((_e168 * _e169.w) * _e172.w) * 0.55f) + (dr_grass_vert_WIND * (((_e177 * _e178) * 0.65f) + 0.1f))) + (_e186 * _e187));
    let _e191 = bend;
    let _e193 = dr_grass_vert_global.uWindAttention;
    let _e199 = dr_grass_vert_aRoot_1;
    let _e201 = dr_grass_vert_global.uWindAttention;
    bend = (_e191 * mix(max(0.4f, _e193.z), 1f, smoothstep(11f, 12f, length((_e199.xz - _e201.xy)))));
    let _e208 = bend;
    let _e209 = bend;
    b2_ = min(dot(_e208, _e209), 1.6f);
    let _e214 = root;
    p_2 = _e214;
    let _e216 = p_2;
    let _e218 = p_2;
    let _e220 = bend;
    let _e221 = h;
    let _e223 = t;
    let _e225 = t;
    let _e227 = perp;
    let _e228 = side;
    let _e230 = w_1;
    let _e234 = t;
    let _e239 = (_e218.xz + ((((_e220 * _e221) * _e223) * _e225) + (((_e227 * _e228) * _e230) * (1f - (0.85f * _e234)))));
    p_2.x = _e239.x;
    p_2.z = _e239.y;
    let _e245 = p_2;
    let _e247 = h;
    let _e248 = t;
    let _e252 = b2_;
    let _e254 = t;
    p_2.y = (_e245.y + ((_e247 * _e248) * (1f - ((0.3f * _e252) * _e254))));
    let _e259 = bend;
    let _e264 = perp;
    let _e266 = side;
    let _e272 = bend;
    let _e277 = perp;
    let _e279 = side;
    N_2 = normalize(vec3<f32>(((-(_e259.x) * 0.6f) + ((_e264.x * _e266) * 1.2f)), 1f, ((-(_e272.y) * 0.6f) + ((_e277.y * _e279) * 1.2f))));
    let _e287 = dr_grass_vert_global.uLush;
    let _e288 = dr_grass_vert_global.uDry;
    let _e289 = dr_grass_vert_aTint_1;
    let _e294 = seed;
    tone = (mix(_e287, _e288, vec3(_e289.x)) * (0.86f + (_e294 * 0.28f)));
    let _e300 = dr_grass_vert_global.uRoot;
    let _e301 = tone;
    let _e304 = t;
    let _e310 = t;
    albedo_2 = (mix(_e300, _e301, vec3(smoothstep(0f, 0.65f, _e304))) * (0.95f + (0.12f * _e310)));
    let _e315 = dr_grass_vert_aTint_1;
    lit_2 = _e315.y;
    let _e318 = albedo_2;
    let _e319 = N_2;
    let _e320 = lit_2;
    let _e321 = dr_grass_vert_aWarm_1;
    let _e323 = dr_grass_vert_vegLight(_e318, _e319, _e320, _e321, 0.7f);
    c = _e323;
    let _e325 = dr_grass_vert_global.cameraPosition;
    let _e326 = p_2;
    V = normalize((_e325 - _e326));
    let _e330 = V;
    let _e332 = dr_grass_vert_global.uKeyDir;
    back = pow(clamp(((dot(-(_e330), _e332) * 0.5f) + 0.5f), 0f, 1f), 6f);
    let _e344 = c;
    let _e345 = dr_grass_vert_global.uSheen;
    let _e346 = dr_grass_vert_global.uKeyColor;
    let _e348 = dr_grass_vert_global.uKeyI;
    let _e350 = back;
    let _e356 = t;
    let _e358 = t;
    let _e360 = lit_2;
    c = (_e344 + ((((((_e345 * _e346) * _e348) * ((_e350 * 0.05f) + 0.006f)) * _e356) * _e358) * _e360));
    let _e363 = c;
    dr_grass_vert_vCol = _e363;
    let _e364 = p_2;
    dr_grass_vert_vWorld = _e364;
    let _e365 = dr_grass_vert_aRoot_1;
    dr_grass_vert_vRootY = _e365.y;
    let _e367 = dr_grass_vert_aShape_1;
    if (_e367.x < 0.26f) {
        local = 1f;
    } else {
        local = 0f;
    }
    let _e374 = local;
    dr_grass_vert_vFlat = _e374;
    let _e375 = dr_grass_vert_global.viewMatrix;
    let _e376 = p_2;
    mvPosition = (_e375 * vec4<f32>(_e376.x, _e376.y, _e376.z, 1f));
    let _e385 = dr_grass_vert_global.projectionMatrix;
    let _e386 = mvPosition;
    dr_grass_vert_gl_Position = (_e385 * _e386);
    let _e388 = mvPosition;
    dr_grass_vert_vFogDepth = -(_e388.z);
    let _e391 = dr_grass_vert_global.cameraPosition;
    let _e392 = mvPosition;
    let _e394 = dr_grass_vert_global.viewMatrix;
    dr_grass_vert_vFogWorld = (_e391 + (_e392.xyz * mat3x3<f32>(_e394[0].xyz, _e394[1].xyz, _e394[2].xyz)));
    return;
}

fn dr_grass_vert_main(aBlade: vec4<f32>, aRoot: vec3<f32>, aShape: vec4<f32>, aTint: vec4<f32>, aWarm: vec3<f32>, position: vec3<f32>) -> dr_grass_vert_VertexOutput {
    dr_grass_vert_aBlade_1 = aBlade;
    dr_grass_vert_aRoot_1 = aRoot;
    dr_grass_vert_aShape_1 = aShape;
    dr_grass_vert_aTint_1 = aTint;
    dr_grass_vert_aWarm_1 = aWarm;
    dr_grass_vert_position_1 = position;
    dr_grass_vert_main_1();
    let _e71 = dr_grass_vert_vFogDepth;
    let _e73 = dr_grass_vert_vFogWorld;
    let _e75 = dr_grass_vert_vCol;
    let _e77 = dr_grass_vert_vWorld;
    let _e79 = dr_grass_vert_vRootY;
    let _e81 = dr_grass_vert_vFlat;
    let _e83 = dr_grass_vert_gl_Position;
    return dr_grass_vert_VertexOutput(_e71, _e73, _e75, _e77, _e79, _e81, _e83);
}
`},groundDepth:!0,fragment:{uniforms:[{name:"fogColor",type:"vec3"},{name:"fogDensity",type:"float"},{name:"uAtmoHeight",type:"vec4"},{name:"uAtmoDroveAir",type:"vec2"},{name:"uAtmoGlow",type:"vec4"},{name:"uAtmoDir",type:"vec4"},{name:"uAtmoFar",type:"vec4"},{name:"uAtmoMist",type:"vec4"},{name:"uAtmoNoise",type:"vec4"},{name:"uAtmoTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vFogDepth",type:"float"},{name:"vFogWorld",type:"vec3"},{name:"vWorld",type:"vec3"},{name:"vRootY",type:"float"},{name:"vFlat",type:"float"},{name:"vCol",type:"vec3"}],outputs:[],wgsl:`fn dr_grass_frag(arg_fogColor: vec3f, arg_fogDensity: f32, arg_uAtmoHeight: vec4f, arg_uAtmoDroveAir: vec2f, arg_uAtmoGlow: vec4f, arg_uAtmoDir: vec4f, arg_uAtmoFar: vec4f, arg_uAtmoMist: vec4f, arg_uAtmoNoise: vec4f, arg_uAtmoTime: f32, arg_cameraPosition: vec3f, in_vFogDepth: f32, in_vFogWorld: vec3f, in_vWorld: vec3f, in_vRootY: f32, in_vFlat: f32, in_vCol: vec3f) -> vec4f {
dr_grass_frag_global = dr_grass_frag_DrInputs(arg_fogColor, arg_fogDensity, arg_uAtmoHeight, arg_uAtmoDroveAir, arg_uAtmoGlow, arg_uAtmoDir, arg_uAtmoFar, arg_uAtmoMist, arg_uAtmoNoise, arg_uAtmoTime, arg_cameraPosition);
let drResult = dr_grass_frag_main(in_vFogDepth, in_vFogWorld, in_vWorld, in_vRootY, in_vFlat, in_vCol);
return drResult.dr_grass_frag_drColor;
}
struct dr_grass_frag_DrInputs {
    fogColor: vec3<f32>,
    fogDensity: f32,
    uAtmoHeight: vec4<f32>,
    uAtmoDroveAir: vec2<f32>,
    uAtmoGlow: vec4<f32>,
    uAtmoDir: vec4<f32>,
    uAtmoFar: vec4<f32>,
    uAtmoMist: vec4<f32>,
    uAtmoNoise: vec4<f32>,
    uAtmoTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_grass_frag_FragmentOutput {
    dr_grass_frag_drColor: vec4<f32>,
}

var<private> dr_grass_frag_vFogDepth_1: f32;
var<private> dr_grass_frag_vFogWorld_1: vec3<f32>;
var<private> dr_grass_frag_vWorld_1: vec3<f32>;
var<private> dr_grass_frag_vRootY_1: f32;
var<private> dr_grass_frag_vFlat_1: f32;
var<private> dr_grass_frag_vCol_1: vec3<f32>;
var<private> dr_grass_frag_drColor: vec4<f32>;
var<private> dr_grass_frag_global: dr_grass_frag_DrInputs;

fn dr_grass_frag_atmoHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e31 = p_1;
    p_1 = fract((_e31 * vec2<f32>(233.34f, 851.73f)));
    let _e37 = p_1;
    let _e38 = p_1;
    let _e39 = p_1;
    p_1 = (_e37 + vec2(dot(_e38, (_e39 + vec2(23.45f)))));
    let _e46 = p_1;
    let _e48 = p_1;
    return fract((_e46.x * _e48.y));
}

fn dr_grass_frag_atmoNoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e31 = p_3;
    i = floor(_e31);
    let _e34 = p_3;
    f = fract(_e34);
    let _e37 = f;
    let _e38 = f;
    let _e42 = f;
    f = ((_e37 * _e38) * (vec2(3f) - (2f * _e42)));
    let _e47 = i;
    let _e48 = dr_grass_frag_atmoHash(_e47);
    let _e49 = i;
    let _e54 = dr_grass_frag_atmoHash((_e49 + vec2<f32>(1f, 0f)));
    let _e55 = f;
    let _e58 = i;
    let _e63 = dr_grass_frag_atmoHash((_e58 + vec2<f32>(0f, 1f)));
    let _e64 = i;
    let _e69 = dr_grass_frag_atmoHash((_e64 + vec2<f32>(1f, 1f)));
    let _e70 = f;
    let _e73 = f;
    return mix(mix(_e48, _e54, _e55.x), mix(_e63, _e69, _e70.x), _e73.y);
}

fn dr_grass_frag_main_1() {
    var atmoRay: vec3<f32>;
    var atmoLen: f32;
    var atmoView: vec3<f32>;
    var atmoDepth: f32;
    var atmoMistDepth: f32 = 0f;
    var k: f32;
    var lo: f32;
    var y0_: f32;
    var y1_: f32;
    var dy: f32;
    var e0_: f32;
    var local: f32;
    var mean: f32;
    var q: vec2<f32>;
    var n: f32;
    var atmoTotal: f32;
    var local_1: f32;
    var fogFactor: f32;
    var atmoColor: vec3<f32>;
    var layered: vec3<f32>;
    var dist: f32;
    var h: f32;
    var local_2: f32;
    var integral: f32;
    var valley: f32;
    var depth: f32;
    var trans: vec3<f32>;
    var toward: f32;
    var mu: f32;
    var away: vec3<f32>;
    var sun: vec3<f32>;
    var glow: vec3<f32>;
    var haze: vec3<f32>;

    let _e29 = dr_grass_frag_vCol_1;
    dr_grass_frag_drColor = vec4<f32>(_e29.x, _e29.y, _e29.z, 1f);
    let _e35 = dr_grass_frag_vFogWorld_1;
    let _e36 = dr_grass_frag_global.cameraPosition;
    atmoRay = (_e35 - _e36);
    let _e39 = atmoRay;
    atmoLen = max(length(_e39), 0.0001f);
    let _e44 = atmoRay;
    let _e45 = atmoLen;
    atmoView = (_e44 / vec3(_e45));
    let _e49 = dr_grass_frag_global.fogDensity;
    let _e50 = dr_grass_frag_global.fogDensity;
    let _e52 = dr_grass_frag_vFogDepth_1;
    let _e54 = dr_grass_frag_vFogDepth_1;
    atmoDepth = (((_e49 * _e50) * _e52) * _e54);
    let _e59 = dr_grass_frag_global.uAtmoHeight;
    let _e63 = dr_grass_frag_global.uAtmoHeight;
    if ((_e59.x > 0f) && (_e63.z > 0f)) {
        {
            let _e68 = dr_grass_frag_global.uAtmoHeight;
            k = _e68.z;
            let _e73 = k;
            lo = (-1f / _e73);
            let _e76 = dr_grass_frag_global.cameraPosition;
            let _e78 = dr_grass_frag_global.uAtmoHeight;
            let _e81 = lo;
            y0_ = max((_e76.y - _e78.y), _e81);
            let _e84 = dr_grass_frag_vFogWorld_1;
            let _e86 = dr_grass_frag_global.uAtmoHeight;
            let _e89 = lo;
            y1_ = max((_e84.y - _e86.y), _e89);
            let _e92 = y1_;
            let _e93 = y0_;
            dy = (_e92 - _e93);
            let _e96 = k;
            let _e98 = y0_;
            e0_ = exp((-(_e96) * _e98));
            let _e102 = dy;
            if (abs(_e102) > 0.001f) {
                let _e106 = e0_;
                let _e107 = k;
                let _e109 = y1_;
                let _e113 = k;
                let _e114 = dy;
                local = ((_e106 - exp((-(_e107) * _e109))) / (_e113 * _e114));
            } else {
                let _e117 = e0_;
                local = _e117;
            }
            let _e119 = local;
            mean = _e119;
            let _e121 = dr_grass_frag_global.uAtmoHeight;
            let _e123 = mean;
            let _e125 = atmoLen;
            atmoMistDepth = ((_e121.x * _e123) * _e125);
            let _e127 = dr_grass_frag_global.uAtmoNoise;
            if (_e127.x > 0f) {
                {
                    let _e131 = dr_grass_frag_vFogWorld_1;
                    let _e133 = dr_grass_frag_global.uAtmoNoise;
                    let _e142 = dr_grass_frag_global.uAtmoTime;
                    q = ((_e131.xz / vec2(max(_e133.y, 1f))) + (vec2<f32>(0.031f, 0.017f) * _e142));
                    let _e146 = q;
                    let _e147 = dr_grass_frag_atmoNoise(_e146);
                    let _e150 = q;
                    let _e156 = dr_grass_frag_atmoNoise(((_e150 * 2.7f) + vec2(5.3f)));
                    n = ((_e147 * 0.65f) + (_e156 * 0.35f));
                    let _e161 = atmoMistDepth;
                    let _e164 = dr_grass_frag_global.uAtmoNoise;
                    let _e166 = n;
                    atmoMistDepth = (_e161 * max(0f, (1f + (_e164.x * ((_e166 * 2f) - 1f)))));
                }
            }
            let _e175 = dr_grass_frag_global.uAtmoNoise;
            let _e177 = dr_grass_frag_global.uAtmoNoise;
            if (_e175.w > _e177.z) {
                let _e180 = atmoMistDepth;
                let _e181 = dr_grass_frag_global.uAtmoNoise;
                let _e183 = dr_grass_frag_global.uAtmoNoise;
                let _e185 = atmoLen;
                atmoMistDepth = (_e180 * smoothstep(_e181.z, _e183.w, _e185));
            }
        }
    }
    let _e188 = atmoDepth;
    let _e189 = atmoMistDepth;
    atmoTotal = (_e188 + _e189);
    let _e193 = atmoTotal;
    let _e197 = dr_grass_frag_global.uAtmoHeight;
    if (_e197.w > 0f) {
        let _e201 = dr_grass_frag_global.uAtmoHeight;
        local_1 = _e201.w;
    } else {
        local_1 = 1f;
    }
    let _e205 = local_1;
    fogFactor = ((1f - exp(-(_e193))) * _e205);
    let _e208 = dr_grass_frag_global.fogColor;
    atmoColor = _e208;
    let _e210 = dr_grass_frag_global.uAtmoMist;
    let _e214 = atmoTotal;
    if ((_e210.w > 0f) && (_e214 > 0.00001f)) {
        let _e218 = dr_grass_frag_global.fogColor;
        let _e219 = dr_grass_frag_global.uAtmoMist;
        let _e221 = atmoMistDepth;
        let _e222 = atmoTotal;
        atmoColor = mix(_e218, _e219.xyz, vec3((_e221 / _e222)));
    }
    let _e226 = dr_grass_frag_global.uAtmoFar;
    if (_e226.w > 0f) {
        let _e230 = atmoColor;
        let _e231 = dr_grass_frag_global.uAtmoFar;
        let _e233 = atmoLen;
        let _e234 = dr_grass_frag_global.uAtmoFar;
        atmoColor = mix(_e230, _e231.xyz, vec3(clamp((_e233 / _e234.w), 0f, 1f)));
    }
    let _e242 = dr_grass_frag_global.uAtmoGlow;
    if (_e242.w > 0f) {
        let _e246 = atmoColor;
        let _e247 = dr_grass_frag_global.uAtmoGlow;
        let _e249 = dr_grass_frag_global.uAtmoGlow;
        let _e251 = atmoView;
        let _e252 = dr_grass_frag_global.uAtmoDir;
        let _e257 = dr_grass_frag_global.uAtmoDir;
        atmoColor = (_e246 + (_e247.xyz * (_e249.w * pow(max(dot(_e251, _e252.xyz), 0f), max(_e257.w, 1f)))));
    }
    let _e265 = dr_grass_frag_drColor;
    let _e267 = atmoColor;
    let _e268 = fogFactor;
    layered = mix(_e265.xyz, _e267, vec3(_e268));
    let _e272 = dr_grass_frag_global.uAtmoDroveAir;
    if (_e272.x > 0f) {
        {
            let _e276 = atmoLen;
            dist = (_e276 * 2.2f);
            let _e280 = dr_grass_frag_vFogWorld_1;
            let _e282 = dr_grass_frag_global.cameraPosition;
            h = max((((_e280.y - _e282.y) * 2.2f) / 19f), -40f);
            let _e293 = h;
            if (abs(_e293) < 0.001f) {
                let _e298 = h;
                local_2 = (1f - (_e298 * 0.5f));
            } else {
                let _e303 = h;
                let _e307 = h;
                local_2 = ((1f - exp(-(_e303))) / _e307);
            }
            let _e310 = local_2;
            integral = _e310;
            let _e313 = dr_grass_frag_global.cameraPosition;
            let _e326 = dist;
            let _e328 = integral;
            valley = (((0.0021f * exp(min((-(((_e313.y * 2.2f) + 33f)) / 19f), 2.2f))) * _e326) * _e328);
            let _e332 = dist;
            let _e338 = valley;
            let _e341 = dist;
            depth = ((0.00021f * max((_e332 - 35f), 0f)) + (_e338 * smoothstep(20f, 220f, _e341)));
            let _e354 = depth;
            trans = exp((vec3<f32>(-0.9f, -1f, -1.16f) * _e354));
            let _e358 = atmoView;
            let _e365 = dr_grass_frag_global.uAtmoDir;
            toward = max(dot(normalize((_e358.xz + vec2<f32>(0.00001f, 0f))), normalize(_e365.xz)), 0f);
            let _e372 = atmoView;
            let _e373 = dr_grass_frag_global.uAtmoDir;
            mu = max(dot(_e372, _e373.xyz), 0f);
            let _e387 = dr_grass_frag_global.uAtmoDroveAir;
            away = mix(vec3<f32>(0.3564f, 0.3372f, 0.4125f), vec3<f32>(0.6314f, 0.6157f, 0.6745f), vec3(_e387.y));
            let _e400 = dr_grass_frag_global.uAtmoDroveAir;
            sun = mix(vec3<f32>(0.8228f, 0.3467f, 0.1384f), vec3<f32>(0.9176f, 0.6235f, 0.4078f), vec3(_e400.y));
            let _e413 = dr_grass_frag_global.uAtmoDroveAir;
            glow = mix(vec3<f32>(1f, 0.3813f, 0.0865f), vec3<f32>(1f, 0.651f, 0.3255f), vec3(_e413.y));
            let _e418 = away;
            let _e419 = sun;
            let _e420 = toward;
            let _e425 = glow;
            let _e429 = mu;
            let _e434 = mu;
            haze = (mix(_e418, _e419, vec3(pow(_e420, 3f))) + ((_e425 * 1.15f) * ((0.2f * pow(_e429, 7f)) + (0.45f * pow(_e434, 48f)))));
            let _e442 = layered;
            let _e443 = dr_grass_frag_drColor;
            let _e445 = trans;
            let _e447 = haze;
            let _e449 = trans;
            let _e454 = dr_grass_frag_global.uAtmoDroveAir;
            layered = mix(_e442, ((_e443.xyz * _e445) + (_e447 * (vec3(1f) - _e449))), vec3(_e454.x));
        }
    }
    let _e458 = dr_grass_frag_drColor;
    let _e460 = layered;
    dr_grass_frag_drColor.x = _e460.x;
    dr_grass_frag_drColor.y = _e460.y;
    dr_grass_frag_drColor.z = _e460.z;
    return;
}

fn dr_grass_frag_main(vFogDepth: f32, vFogWorld: vec3<f32>, vWorld: vec3<f32>, vRootY: f32, vFlat: f32, vCol: vec3<f32>) -> dr_grass_frag_FragmentOutput {
    dr_grass_frag_vFogDepth_1 = vFogDepth;
    dr_grass_frag_vFogWorld_1 = vFogWorld;
    dr_grass_frag_vWorld_1 = vWorld;
    dr_grass_frag_vRootY_1 = vRootY;
    dr_grass_frag_vFlat_1 = vFlat;
    dr_grass_frag_vCol_1 = vCol;
    dr_grass_frag_main_1();
    let _e49 = dr_grass_frag_drColor;
    return dr_grass_frag_FragmentOutput(_e49);
}
`}},"3u7ye9.1efl4qp":{name:"fern",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWindAttention",type:"vec3"},{name:"uHemiSky",type:"vec3"},{name:"uHemiGround",type:"vec3"},{name:"uHemiI",type:"float"},{name:"uKeyColor",type:"vec3"},{name:"uKeyI",type:"float"},{name:"uKeyDir",type:"vec3"},{name:"uAmbient",type:"float"},{name:"uStem",type:"vec3"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"aBend",type:"float"},{name:"aPart",type:"float"},{name:"aRoot",type:"vec3"},{name:"aXf",type:"vec4"},{name:"aCol",type:"vec4"},{name:"aEnv",type:"vec4"},{name:"aTilt",type:"float"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vFogDepth",type:"float",read:"dr_fern_vertResult.dr_fern_vert_vFogDepth"},{name:"vFogWorld",type:"vec3",read:"dr_fern_vertResult.dr_fern_vert_vFogWorld"},{name:"vCol",type:"vec3",read:"dr_fern_vertResult.dr_fern_vert_vCol"},{name:"vGlow",type:"vec3",read:"dr_fern_vertResult.dr_fern_vert_vGlow"},{name:"vUv",type:"vec2",read:"dr_fern_vertResult.dr_fern_vert_vUv"},{name:"vPart",type:"float",read:"dr_fern_vertResult.dr_fern_vert_vPart"},{name:"vWorld",type:"vec3",read:"dr_fern_vertResult.dr_fern_vert_vWorld"},{name:"vRootY",type:"float",read:"dr_fern_vertResult.dr_fern_vert_vRootY"},{name:"vFlat",type:"float",read:"dr_fern_vertResult.dr_fern_vert_vFlat"}],wgsl:`fn dr_fern_vert(arg_uTime: f32, arg_uWindAttention: vec3f, arg_uHemiSky: vec3f, arg_uHemiGround: vec3f, arg_uHemiI: f32, arg_uKeyColor: vec3f, arg_uKeyI: f32, arg_uKeyDir: vec3f, arg_uAmbient: f32, arg_uStem: vec3f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_aBend: f32, in_aPart: f32, in_aRoot: vec3f, in_aXf: vec4f, in_aCol: vec4f, in_aEnv: vec4f, in_aTilt: f32, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_fern_vert_global = dr_fern_vert_DrInputs(arg_uTime, arg_uWindAttention, arg_uHemiSky, arg_uHemiGround, arg_uHemiI, arg_uKeyColor, arg_uKeyI, arg_uKeyDir, arg_uAmbient, arg_uStem, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_fern_vertResult = dr_fern_vert_main(in_aBend, in_aPart, in_aRoot, in_aXf, in_aCol, in_aEnv, in_aTilt, in_position, in_normal, in_uv);
return dr_fern_vertResult.dr_fern_vert_gl_Position;
}
var<private> dr_fern_vertResult: dr_fern_vert_VertexOutput;
struct dr_fern_vert_DrInputs {
    uTime: f32,
    uWindAttention: vec3<f32>,
    uHemiSky: vec3<f32>,
    uHemiGround: vec3<f32>,
    uHemiI: f32,
    uKeyColor: vec3<f32>,
    uKeyI: f32,
    uKeyDir: vec3<f32>,
    uAmbient: f32,
    uStem: vec3<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_fern_vert_VertexOutput {
    dr_fern_vert_vFogDepth: f32,
    dr_fern_vert_vFogWorld: vec3<f32>,
    dr_fern_vert_vCol: vec3<f32>,
    dr_fern_vert_vGlow: vec3<f32>,
    dr_fern_vert_vUv: vec2<f32>,
    dr_fern_vert_vPart: f32,
    dr_fern_vert_vWorld: vec3<f32>,
    dr_fern_vert_vRootY: f32,
    dr_fern_vert_vFlat: f32,
    dr_fern_vert_gl_Position: vec4<f32>,
}

const dr_fern_vert_WIND: vec2<f32> = vec2<f32>(0.83f, 0.55f);

var<private> dr_fern_vert_aBend_1: f32;
var<private> dr_fern_vert_aPart_1: f32;
var<private> dr_fern_vert_aRoot_1: vec3<f32>;
var<private> dr_fern_vert_aXf_1: vec4<f32>;
var<private> dr_fern_vert_aCol_1: vec4<f32>;
var<private> dr_fern_vert_aEnv_1: vec4<f32>;
var<private> dr_fern_vert_aTilt_1: f32;
var<private> dr_fern_vert_position_1: vec3<f32>;
var<private> dr_fern_vert_normal_1: vec3<f32>;
var<private> dr_fern_vert_uv_1: vec2<f32>;
var<private> dr_fern_vert_vFogDepth: f32;
var<private> dr_fern_vert_vFogWorld: vec3<f32>;
var<private> dr_fern_vert_vCol: vec3<f32>;
var<private> dr_fern_vert_vGlow: vec3<f32>;
var<private> dr_fern_vert_vUv: vec2<f32>;
var<private> dr_fern_vert_vPart: f32;
var<private> dr_fern_vert_vWorld: vec3<f32>;
var<private> dr_fern_vert_vRootY: f32;
var<private> dr_fern_vert_vFlat: f32;
var<private> dr_fern_vert_global: dr_fern_vert_DrInputs;
var<private> dr_fern_vert_gl_Position: vec4<f32>;

fn dr_fern_vert_vegGust(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var a: f32;
    var b: f32;
    var g: f32;

    p_1 = p;
    let _e48 = p_1;
    a = dot(_e48, dr_fern_vert_WIND);
    let _e51 = p_1;
    b = dot(_e51, vec2<f32>(-0.55f, 0.83f));
    let _e62 = a;
    let _e65 = dr_fern_vert_global.uTime;
    let _e69 = b;
    let _e79 = a;
    let _e82 = dr_fern_vert_global.uTime;
    let _e86 = b;
    g = ((sin((((_e62 * 0.12f) - (_e65 * 1.35f)) + (sin((_e69 * 0.05f)) * 1.5f))) * 0.62f) + (sin((((_e79 * 0.31f) - (_e82 * 2.3f)) + (_e86 * 0.09f))) * 0.38f));
    let _e95 = g;
    return ((_e95 * 0.5f) + 0.5f);
}

fn dr_fern_vert_vegLight(albedo: vec3<f32>, N: vec3<f32>, lit: f32, warm: vec3<f32>, wrapK: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var N_1: vec3<f32>;
    var lit_1: f32;
    var warm_1: vec3<f32>;
    var wrapK_1: f32;
    var ndl: f32;
    var w: f32;
    var hemi: vec3<f32>;

    albedo_1 = albedo;
    N_1 = N;
    lit_1 = lit;
    warm_1 = warm;
    wrapK_1 = wrapK;
    let _e56 = N_1;
    let _e57 = dr_fern_vert_global.uKeyDir;
    ndl = dot(_e56, _e57);
    let _e60 = ndl;
    let _e61 = wrapK_1;
    let _e64 = wrapK_1;
    w = clamp(((_e60 + _e61) / (1f + _e64)), 0f, 1f);
    let _e71 = dr_fern_vert_global.uHemiGround;
    let _e72 = dr_fern_vert_global.uHemiSky;
    let _e73 = N_1;
    let _e81 = dr_fern_vert_global.uHemiI;
    let _e83 = dr_fern_vert_global.uAmbient;
    hemi = ((mix(_e71, _e72, vec3(((_e73.y * 0.5f) + 0.5f))) * _e81) * _e83);
    let _e86 = albedo_1;
    let _e87 = hemi;
    let _e88 = dr_fern_vert_global.uKeyColor;
    let _e89 = dr_fern_vert_global.uKeyI;
    let _e91 = w;
    let _e93 = lit_1;
    let _e98 = warm_1;
    return (_e86 * (((_e87 + (((_e88 * _e89) * _e91) * _e93)) * 0.31830987f) + _e98));
}

fn dr_fern_vert_main_1() {
    var size: f32;
    var height: f32;
    var yaw: f32;
    var seed: f32;
    var cy: f32;
    var sy: f32;
    var lp: vec3<f32>;
    var ln: vec3<f32>;
    var p_2: vec3<f32>;
    var N_2: vec3<f32>;
    var g_1: f32;
    var flutter: f32;
    var sway: vec2<f32>;
    var albedo_2: vec3<f32>;
    var wrapK_2: f32 = 0.8f;
    var c: vec3<f32>;
    var local: vec3<f32>;
    var local_1: f32;
    var mvPosition: vec4<f32>;

    let _e46 = dr_fern_vert_aXf_1;
    size = _e46.x;
    let _e49 = dr_fern_vert_aXf_1;
    height = _e49.y;
    let _e52 = dr_fern_vert_aXf_1;
    yaw = _e52.z;
    let _e55 = dr_fern_vert_aXf_1;
    seed = _e55.w;
    let _e58 = yaw;
    cy = cos(_e58);
    let _e61 = yaw;
    sy = sin(_e61);
    let _e64 = dr_fern_vert_position_1;
    lp = _e64;
    let _e66 = dr_fern_vert_normal_1;
    ln = _e66;
    let _e68 = lp;
    let _e69 = size;
    let _e70 = height;
    let _e71 = size;
    lp = (_e68 * vec3<f32>(_e69, _e70, _e71));
    let _e74 = cy;
    let _e75 = lp;
    let _e78 = sy;
    let _e79 = lp;
    let _e83 = lp;
    let _e85 = sy;
    let _e87 = lp;
    let _e90 = cy;
    let _e91 = lp;
    p_2 = vec3<f32>(((_e74 * _e75.x) + (_e78 * _e79.z)), _e83.y, ((-(_e85) * _e87.x) + (_e90 * _e91.z)));
    let _e97 = cy;
    let _e98 = ln;
    let _e101 = sy;
    let _e102 = ln;
    let _e106 = ln;
    let _e108 = sy;
    let _e110 = ln;
    let _e113 = cy;
    let _e114 = ln;
    N_2 = normalize(vec3<f32>(((_e97 * _e98.x) + (_e101 * _e102.z)), _e106.y, ((-(_e108) * _e110.x) + (_e113 * _e114.z))));
    let _e121 = dr_fern_vert_aRoot_1;
    let _e123 = dr_fern_vert_vegGust(_e121.xz);
    g_1 = _e123;
    let _e125 = dr_fern_vert_global.uTime;
    let _e127 = seed;
    let _e132 = seed;
    let _e139 = g_1;
    flutter = (sin(((_e125 * (4.5f + (_e127 * 3f))) + (_e132 * 31f))) * (0.04f + (0.08f * _e139)));
    let _e144 = g_1;
    let _e145 = g_1;
    let _e152 = flutter;
    let _e153 = flutter;
    sway = ((dr_fern_vert_WIND * (((_e144 * _e145) * 0.22f) + 0.03f)) + vec2<f32>(_e152, (-(_e153) * 0.6f)));
    let _e160 = p_2;
    let _e162 = p_2;
    let _e164 = sway;
    let _e165 = dr_fern_vert_aBend_1;
    let _e167 = dr_fern_vert_aBend_1;
    let _e169 = height;
    let _e170 = size;
    let _e175 = (_e162.xz + (((_e164 * _e165) * _e167) * max(_e169, (_e170 * 0.5f))));
    p_2.x = _e175.x;
    p_2.z = _e175.y;
    let _e180 = p_2;
    let _e181 = dr_fern_vert_aRoot_1;
    p_2 = (_e180 + _e181);
    let _e183 = dr_fern_vert_aCol_1;
    albedo_2 = _e183.xyz;
    let _e186 = albedo_2;
    let _e191 = dr_fern_vert_aBend_1;
    albedo_2 = (_e186 * mix(0.45f, 1.05f, smoothstep(0f, 0.8f, _e191)));
    let _e197 = N_2;
    N_2 = normalize((_e197 + vec3<f32>(0f, 0.6f, 0f)));
    let _e204 = albedo_2;
    let _e206 = seed;
    let _e211 = N_2;
    let _e212 = dr_fern_vert_aEnv_1;
    let _e214 = dr_fern_vert_aEnv_1;
    let _e216 = wrapK_2;
    let _e217 = dr_fern_vert_vegLight((_e204 * (0.85f + (_e206 * 0.3f))), _e211, _e212.w, _e214.xyz, _e216);
    c = _e217;
    let _e219 = c;
    dr_fern_vert_vCol = _e219;
    let _e220 = dr_fern_vert_aPart_1;
    if (_e220 > 0.5f) {
        let _e223 = dr_fern_vert_aCol_1;
        let _e225 = dr_fern_vert_aCol_1;
        local = ((_e223.xyz * _e225.w) * 0.35f);
    } else {
        local = vec3(0f);
    }
    let _e233 = local;
    dr_fern_vert_vGlow = _e233;
    let _e234 = dr_fern_vert_uv_1;
    dr_fern_vert_vUv = _e234;
    let _e235 = dr_fern_vert_aPart_1;
    dr_fern_vert_vPart = _e235;
    let _e236 = p_2;
    dr_fern_vert_vWorld = _e236;
    let _e237 = dr_fern_vert_aRoot_1;
    dr_fern_vert_vRootY = _e237.y;
    let _e239 = height;
    let _e242 = size;
    if ((_e239 < 0.26f) && (_e242 < 0.8f)) {
        local_1 = 1f;
    } else {
        local_1 = 0f;
    }
    let _e249 = local_1;
    dr_fern_vert_vFlat = _e249;
    let _e250 = dr_fern_vert_global.viewMatrix;
    let _e251 = p_2;
    mvPosition = (_e250 * vec4<f32>(_e251.x, _e251.y, _e251.z, 1f));
    let _e260 = dr_fern_vert_global.projectionMatrix;
    let _e261 = mvPosition;
    dr_fern_vert_gl_Position = (_e260 * _e261);
    let _e263 = mvPosition;
    dr_fern_vert_vFogDepth = -(_e263.z);
    let _e266 = dr_fern_vert_global.cameraPosition;
    let _e267 = mvPosition;
    let _e269 = dr_fern_vert_global.viewMatrix;
    dr_fern_vert_vFogWorld = (_e266 + (_e267.xyz * mat3x3<f32>(_e269[0].xyz, _e269[1].xyz, _e269[2].xyz)));
    return;
}

fn dr_fern_vert_main(aBend: f32, aPart: f32, aRoot: vec3<f32>, aXf: vec4<f32>, aCol: vec4<f32>, aEnv: vec4<f32>, aTilt: f32, position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_fern_vert_VertexOutput {
    dr_fern_vert_aBend_1 = aBend;
    dr_fern_vert_aPart_1 = aPart;
    dr_fern_vert_aRoot_1 = aRoot;
    dr_fern_vert_aXf_1 = aXf;
    dr_fern_vert_aCol_1 = aCol;
    dr_fern_vert_aEnv_1 = aEnv;
    dr_fern_vert_aTilt_1 = aTilt;
    dr_fern_vert_position_1 = position;
    dr_fern_vert_normal_1 = normal;
    dr_fern_vert_uv_1 = uv;
    dr_fern_vert_main_1();
    let _e87 = dr_fern_vert_vFogDepth;
    let _e89 = dr_fern_vert_vFogWorld;
    let _e91 = dr_fern_vert_vCol;
    let _e93 = dr_fern_vert_vGlow;
    let _e95 = dr_fern_vert_vUv;
    let _e97 = dr_fern_vert_vPart;
    let _e99 = dr_fern_vert_vWorld;
    let _e101 = dr_fern_vert_vRootY;
    let _e103 = dr_fern_vert_vFlat;
    let _e105 = dr_fern_vert_gl_Position;
    return dr_fern_vert_VertexOutput(_e87, _e89, _e91, _e93, _e95, _e97, _e99, _e101, _e103, _e105);
}
`},groundDepth:!0,fragment:{uniforms:[{name:"fogColor",type:"vec3"},{name:"fogDensity",type:"float"},{name:"uAtmoHeight",type:"vec4"},{name:"uAtmoDroveAir",type:"vec2"},{name:"uAtmoGlow",type:"vec4"},{name:"uAtmoDir",type:"vec4"},{name:"uAtmoFar",type:"vec4"},{name:"uAtmoMist",type:"vec4"},{name:"uAtmoNoise",type:"vec4"},{name:"uAtmoTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vFogDepth",type:"float"},{name:"vFogWorld",type:"vec3"},{name:"vWorld",type:"vec3"},{name:"vRootY",type:"float"},{name:"vFlat",type:"float"},{name:"vCol",type:"vec3"},{name:"vGlow",type:"vec3"},{name:"vUv",type:"vec2"},{name:"vPart",type:"float"}],outputs:[],wgsl:`fn dr_fern_frag(arg_fogColor: vec3f, arg_fogDensity: f32, arg_uAtmoHeight: vec4f, arg_uAtmoDroveAir: vec2f, arg_uAtmoGlow: vec4f, arg_uAtmoDir: vec4f, arg_uAtmoFar: vec4f, arg_uAtmoMist: vec4f, arg_uAtmoNoise: vec4f, arg_uAtmoTime: f32, arg_cameraPosition: vec3f, in_vFogDepth: f32, in_vFogWorld: vec3f, in_vWorld: vec3f, in_vRootY: f32, in_vFlat: f32, in_vCol: vec3f, in_vGlow: vec3f, in_vUv: vec2f, in_vPart: f32) -> vec4f {
dr_fern_frag_global = dr_fern_frag_DrInputs(arg_fogColor, arg_fogDensity, arg_uAtmoHeight, arg_uAtmoDroveAir, arg_uAtmoGlow, arg_uAtmoDir, arg_uAtmoFar, arg_uAtmoMist, arg_uAtmoNoise, arg_uAtmoTime, arg_cameraPosition);
let drResult = dr_fern_frag_main(in_vFogDepth, in_vFogWorld, in_vWorld, in_vRootY, in_vFlat, in_vCol, in_vGlow, in_vUv, in_vPart);
return drResult.dr_fern_frag_drColor;
}
struct dr_fern_frag_DrInputs {
    fogColor: vec3<f32>,
    fogDensity: f32,
    uAtmoHeight: vec4<f32>,
    uAtmoDroveAir: vec2<f32>,
    uAtmoGlow: vec4<f32>,
    uAtmoDir: vec4<f32>,
    uAtmoFar: vec4<f32>,
    uAtmoMist: vec4<f32>,
    uAtmoNoise: vec4<f32>,
    uAtmoTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_fern_frag_FragmentOutput {
    dr_fern_frag_drColor: vec4<f32>,
}

var<private> dr_fern_frag_vFogDepth_1: f32;
var<private> dr_fern_frag_vFogWorld_1: vec3<f32>;
var<private> dr_fern_frag_vWorld_1: vec3<f32>;
var<private> dr_fern_frag_vRootY_1: f32;
var<private> dr_fern_frag_vFlat_1: f32;
var<private> dr_fern_frag_vCol_1: vec3<f32>;
var<private> dr_fern_frag_vGlow_1: vec3<f32>;
var<private> dr_fern_frag_vUv_1: vec2<f32>;
var<private> dr_fern_frag_vPart_1: f32;
var<private> dr_fern_frag_drColor: vec4<f32>;
var<private> dr_fern_frag_global: dr_fern_frag_DrInputs;

fn dr_fern_frag_atmoHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e34 = p_1;
    p_1 = fract((_e34 * vec2<f32>(233.34f, 851.73f)));
    let _e40 = p_1;
    let _e41 = p_1;
    let _e42 = p_1;
    p_1 = (_e40 + vec2(dot(_e41, (_e42 + vec2(23.45f)))));
    let _e49 = p_1;
    let _e51 = p_1;
    return fract((_e49.x * _e51.y));
}

fn dr_fern_frag_atmoNoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e34 = p_3;
    i = floor(_e34);
    let _e37 = p_3;
    f = fract(_e37);
    let _e40 = f;
    let _e41 = f;
    let _e45 = f;
    f = ((_e40 * _e41) * (vec2(3f) - (2f * _e45)));
    let _e50 = i;
    let _e51 = dr_fern_frag_atmoHash(_e50);
    let _e52 = i;
    let _e57 = dr_fern_frag_atmoHash((_e52 + vec2<f32>(1f, 0f)));
    let _e58 = f;
    let _e61 = i;
    let _e66 = dr_fern_frag_atmoHash((_e61 + vec2<f32>(0f, 1f)));
    let _e67 = i;
    let _e72 = dr_fern_frag_atmoHash((_e67 + vec2<f32>(1f, 1f)));
    let _e73 = f;
    let _e76 = f;
    return mix(mix(_e51, _e57, _e58.x), mix(_e66, _e72, _e73.x), _e76.y);
}

fn dr_fern_frag_main_1() {
    var c: vec3<f32>;
    var u: f32;
    var v: f32;
    var seg: f32;
    var leaflet: f32;
    var atmoRay: vec3<f32>;
    var atmoLen: f32;
    var atmoView: vec3<f32>;
    var atmoDepth: f32;
    var atmoMistDepth: f32 = 0f;
    var k: f32;
    var lo: f32;
    var y0_: f32;
    var y1_: f32;
    var dy: f32;
    var e0_: f32;
    var local: f32;
    var mean: f32;
    var q: vec2<f32>;
    var n: f32;
    var atmoTotal: f32;
    var local_1: f32;
    var fogFactor: f32;
    var atmoColor: vec3<f32>;
    var layered: vec3<f32>;
    var dist: f32;
    var h: f32;
    var local_2: f32;
    var integral: f32;
    var valley: f32;
    var depth: f32;
    var trans: vec3<f32>;
    var toward: f32;
    var mu: f32;
    var away: vec3<f32>;
    var sun: vec3<f32>;
    var glow: vec3<f32>;
    var haze: vec3<f32>;

    let _e32 = dr_fern_frag_vCol_1;
    c = _e32;
    let _e34 = dr_fern_frag_vUv_1;
    u = _e34.x;
    let _e37 = dr_fern_frag_vUv_1;
    v = abs(((_e37.y * 2f) - 1f));
    let _e45 = u;
    let _e48 = v;
    seg = fract(((_e45 * 13f) + (_e48 * 0.9f)));
    let _e55 = u;
    let _e63 = seg;
    let _e68 = seg;
    leaflet = ((1f - (_e55 * 0.75f)) * (0.35f + ((0.65f * smoothstep(0f, 0.35f, _e63)) * smoothstep(1f, 0.55f, _e68))));
    let _e74 = v;
    let _e75 = leaflet;
    let _e77 = v;
    if ((_e74 > _e75) && (_e77 > 0.08f)) {
        discard;
    }
    let _e81 = c;
    let _e84 = seg;
    c = (_e81 * (0.8f + (0.4f * _e84)));
    let _e88 = c;
    dr_fern_frag_drColor = vec4<f32>(_e88.x, _e88.y, _e88.z, 1f);
    let _e94 = dr_fern_frag_vFogWorld_1;
    let _e95 = dr_fern_frag_global.cameraPosition;
    atmoRay = (_e94 - _e95);
    let _e98 = atmoRay;
    atmoLen = max(length(_e98), 0.0001f);
    let _e103 = atmoRay;
    let _e104 = atmoLen;
    atmoView = (_e103 / vec3(_e104));
    let _e108 = dr_fern_frag_global.fogDensity;
    let _e109 = dr_fern_frag_global.fogDensity;
    let _e111 = dr_fern_frag_vFogDepth_1;
    let _e113 = dr_fern_frag_vFogDepth_1;
    atmoDepth = (((_e108 * _e109) * _e111) * _e113);
    let _e118 = dr_fern_frag_global.uAtmoHeight;
    let _e122 = dr_fern_frag_global.uAtmoHeight;
    if ((_e118.x > 0f) && (_e122.z > 0f)) {
        {
            let _e127 = dr_fern_frag_global.uAtmoHeight;
            k = _e127.z;
            let _e132 = k;
            lo = (-1f / _e132);
            let _e135 = dr_fern_frag_global.cameraPosition;
            let _e137 = dr_fern_frag_global.uAtmoHeight;
            let _e140 = lo;
            y0_ = max((_e135.y - _e137.y), _e140);
            let _e143 = dr_fern_frag_vFogWorld_1;
            let _e145 = dr_fern_frag_global.uAtmoHeight;
            let _e148 = lo;
            y1_ = max((_e143.y - _e145.y), _e148);
            let _e151 = y1_;
            let _e152 = y0_;
            dy = (_e151 - _e152);
            let _e155 = k;
            let _e157 = y0_;
            e0_ = exp((-(_e155) * _e157));
            let _e161 = dy;
            if (abs(_e161) > 0.001f) {
                let _e165 = e0_;
                let _e166 = k;
                let _e168 = y1_;
                let _e172 = k;
                let _e173 = dy;
                local = ((_e165 - exp((-(_e166) * _e168))) / (_e172 * _e173));
            } else {
                let _e176 = e0_;
                local = _e176;
            }
            let _e178 = local;
            mean = _e178;
            let _e180 = dr_fern_frag_global.uAtmoHeight;
            let _e182 = mean;
            let _e184 = atmoLen;
            atmoMistDepth = ((_e180.x * _e182) * _e184);
            let _e186 = dr_fern_frag_global.uAtmoNoise;
            if (_e186.x > 0f) {
                {
                    let _e190 = dr_fern_frag_vFogWorld_1;
                    let _e192 = dr_fern_frag_global.uAtmoNoise;
                    let _e201 = dr_fern_frag_global.uAtmoTime;
                    q = ((_e190.xz / vec2(max(_e192.y, 1f))) + (vec2<f32>(0.031f, 0.017f) * _e201));
                    let _e205 = q;
                    let _e206 = dr_fern_frag_atmoNoise(_e205);
                    let _e209 = q;
                    let _e215 = dr_fern_frag_atmoNoise(((_e209 * 2.7f) + vec2(5.3f)));
                    n = ((_e206 * 0.65f) + (_e215 * 0.35f));
                    let _e220 = atmoMistDepth;
                    let _e223 = dr_fern_frag_global.uAtmoNoise;
                    let _e225 = n;
                    atmoMistDepth = (_e220 * max(0f, (1f + (_e223.x * ((_e225 * 2f) - 1f)))));
                }
            }
            let _e234 = dr_fern_frag_global.uAtmoNoise;
            let _e236 = dr_fern_frag_global.uAtmoNoise;
            if (_e234.w > _e236.z) {
                let _e239 = atmoMistDepth;
                let _e240 = dr_fern_frag_global.uAtmoNoise;
                let _e242 = dr_fern_frag_global.uAtmoNoise;
                let _e244 = atmoLen;
                atmoMistDepth = (_e239 * smoothstep(_e240.z, _e242.w, _e244));
            }
        }
    }
    let _e247 = atmoDepth;
    let _e248 = atmoMistDepth;
    atmoTotal = (_e247 + _e248);
    let _e252 = atmoTotal;
    let _e256 = dr_fern_frag_global.uAtmoHeight;
    if (_e256.w > 0f) {
        let _e260 = dr_fern_frag_global.uAtmoHeight;
        local_1 = _e260.w;
    } else {
        local_1 = 1f;
    }
    let _e264 = local_1;
    fogFactor = ((1f - exp(-(_e252))) * _e264);
    let _e267 = dr_fern_frag_global.fogColor;
    atmoColor = _e267;
    let _e269 = dr_fern_frag_global.uAtmoMist;
    let _e273 = atmoTotal;
    if ((_e269.w > 0f) && (_e273 > 0.00001f)) {
        let _e277 = dr_fern_frag_global.fogColor;
        let _e278 = dr_fern_frag_global.uAtmoMist;
        let _e280 = atmoMistDepth;
        let _e281 = atmoTotal;
        atmoColor = mix(_e277, _e278.xyz, vec3((_e280 / _e281)));
    }
    let _e285 = dr_fern_frag_global.uAtmoFar;
    if (_e285.w > 0f) {
        let _e289 = atmoColor;
        let _e290 = dr_fern_frag_global.uAtmoFar;
        let _e292 = atmoLen;
        let _e293 = dr_fern_frag_global.uAtmoFar;
        atmoColor = mix(_e289, _e290.xyz, vec3(clamp((_e292 / _e293.w), 0f, 1f)));
    }
    let _e301 = dr_fern_frag_global.uAtmoGlow;
    if (_e301.w > 0f) {
        let _e305 = atmoColor;
        let _e306 = dr_fern_frag_global.uAtmoGlow;
        let _e308 = dr_fern_frag_global.uAtmoGlow;
        let _e310 = atmoView;
        let _e311 = dr_fern_frag_global.uAtmoDir;
        let _e316 = dr_fern_frag_global.uAtmoDir;
        atmoColor = (_e305 + (_e306.xyz * (_e308.w * pow(max(dot(_e310, _e311.xyz), 0f), max(_e316.w, 1f)))));
    }
    let _e324 = dr_fern_frag_drColor;
    let _e326 = atmoColor;
    let _e327 = fogFactor;
    layered = mix(_e324.xyz, _e326, vec3(_e327));
    let _e331 = dr_fern_frag_global.uAtmoDroveAir;
    if (_e331.x > 0f) {
        {
            let _e335 = atmoLen;
            dist = (_e335 * 2.2f);
            let _e339 = dr_fern_frag_vFogWorld_1;
            let _e341 = dr_fern_frag_global.cameraPosition;
            h = max((((_e339.y - _e341.y) * 2.2f) / 19f), -40f);
            let _e352 = h;
            if (abs(_e352) < 0.001f) {
                let _e357 = h;
                local_2 = (1f - (_e357 * 0.5f));
            } else {
                let _e362 = h;
                let _e366 = h;
                local_2 = ((1f - exp(-(_e362))) / _e366);
            }
            let _e369 = local_2;
            integral = _e369;
            let _e372 = dr_fern_frag_global.cameraPosition;
            let _e385 = dist;
            let _e387 = integral;
            valley = (((0.0021f * exp(min((-(((_e372.y * 2.2f) + 33f)) / 19f), 2.2f))) * _e385) * _e387);
            let _e391 = dist;
            let _e397 = valley;
            let _e400 = dist;
            depth = ((0.00021f * max((_e391 - 35f), 0f)) + (_e397 * smoothstep(20f, 220f, _e400)));
            let _e413 = depth;
            trans = exp((vec3<f32>(-0.9f, -1f, -1.16f) * _e413));
            let _e417 = atmoView;
            let _e424 = dr_fern_frag_global.uAtmoDir;
            toward = max(dot(normalize((_e417.xz + vec2<f32>(0.00001f, 0f))), normalize(_e424.xz)), 0f);
            let _e431 = atmoView;
            let _e432 = dr_fern_frag_global.uAtmoDir;
            mu = max(dot(_e431, _e432.xyz), 0f);
            let _e446 = dr_fern_frag_global.uAtmoDroveAir;
            away = mix(vec3<f32>(0.3564f, 0.3372f, 0.4125f), vec3<f32>(0.6314f, 0.6157f, 0.6745f), vec3(_e446.y));
            let _e459 = dr_fern_frag_global.uAtmoDroveAir;
            sun = mix(vec3<f32>(0.8228f, 0.3467f, 0.1384f), vec3<f32>(0.9176f, 0.6235f, 0.4078f), vec3(_e459.y));
            let _e472 = dr_fern_frag_global.uAtmoDroveAir;
            glow = mix(vec3<f32>(1f, 0.3813f, 0.0865f), vec3<f32>(1f, 0.651f, 0.3255f), vec3(_e472.y));
            let _e477 = away;
            let _e478 = sun;
            let _e479 = toward;
            let _e484 = glow;
            let _e488 = mu;
            let _e493 = mu;
            haze = (mix(_e477, _e478, vec3(pow(_e479, 3f))) + ((_e484 * 1.15f) * ((0.2f * pow(_e488, 7f)) + (0.45f * pow(_e493, 48f)))));
            let _e501 = layered;
            let _e502 = dr_fern_frag_drColor;
            let _e504 = trans;
            let _e506 = haze;
            let _e508 = trans;
            let _e513 = dr_fern_frag_global.uAtmoDroveAir;
            layered = mix(_e501, ((_e502.xyz * _e504) + (_e506 * (vec3(1f) - _e508))), vec3(_e513.x));
        }
    }
    let _e517 = dr_fern_frag_drColor;
    let _e519 = layered;
    dr_fern_frag_drColor.x = _e519.x;
    dr_fern_frag_drColor.y = _e519.y;
    dr_fern_frag_drColor.z = _e519.z;
    return;
}

fn dr_fern_frag_main(vFogDepth: f32, vFogWorld: vec3<f32>, vWorld: vec3<f32>, vRootY: f32, vFlat: f32, vCol: vec3<f32>, vGlow: vec3<f32>, vUv: vec2<f32>, vPart: f32) -> dr_fern_frag_FragmentOutput {
    dr_fern_frag_vFogDepth_1 = vFogDepth;
    dr_fern_frag_vFogWorld_1 = vFogWorld;
    dr_fern_frag_vWorld_1 = vWorld;
    dr_fern_frag_vRootY_1 = vRootY;
    dr_fern_frag_vFlat_1 = vFlat;
    dr_fern_frag_vCol_1 = vCol;
    dr_fern_frag_vGlow_1 = vGlow;
    dr_fern_frag_vUv_1 = vUv;
    dr_fern_frag_vPart_1 = vPart;
    dr_fern_frag_main_1();
    let _e61 = dr_fern_frag_drColor;
    return dr_fern_frag_FragmentOutput(_e61);
}
`}},"3u7ye9.1efl4qp.FLOWER.":{name:"flower",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWindAttention",type:"vec3"},{name:"uHemiSky",type:"vec3"},{name:"uHemiGround",type:"vec3"},{name:"uHemiI",type:"float"},{name:"uKeyColor",type:"vec3"},{name:"uKeyI",type:"float"},{name:"uKeyDir",type:"vec3"},{name:"uAmbient",type:"float"},{name:"uStem",type:"vec3"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"aBend",type:"float"},{name:"aPart",type:"float"},{name:"aRoot",type:"vec3"},{name:"aXf",type:"vec4"},{name:"aCol",type:"vec4"},{name:"aEnv",type:"vec4"},{name:"aTilt",type:"float"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vFogDepth",type:"float",read:"dr_flower_vertResult.dr_flower_vert_vFogDepth"},{name:"vFogWorld",type:"vec3",read:"dr_flower_vertResult.dr_flower_vert_vFogWorld"},{name:"vCol",type:"vec3",read:"dr_flower_vertResult.dr_flower_vert_vCol"},{name:"vGlow",type:"vec3",read:"dr_flower_vertResult.dr_flower_vert_vGlow"},{name:"vUv",type:"vec2",read:"dr_flower_vertResult.dr_flower_vert_vUv"},{name:"vPart",type:"float",read:"dr_flower_vertResult.dr_flower_vert_vPart"},{name:"vWorld",type:"vec3",read:"dr_flower_vertResult.dr_flower_vert_vWorld"},{name:"vRootY",type:"float",read:"dr_flower_vertResult.dr_flower_vert_vRootY"},{name:"vFlat",type:"float",read:"dr_flower_vertResult.dr_flower_vert_vFlat"}],wgsl:`fn dr_flower_vert(arg_uTime: f32, arg_uWindAttention: vec3f, arg_uHemiSky: vec3f, arg_uHemiGround: vec3f, arg_uHemiI: f32, arg_uKeyColor: vec3f, arg_uKeyI: f32, arg_uKeyDir: vec3f, arg_uAmbient: f32, arg_uStem: vec3f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_aBend: f32, in_aPart: f32, in_aRoot: vec3f, in_aXf: vec4f, in_aCol: vec4f, in_aEnv: vec4f, in_aTilt: f32, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_flower_vert_global = dr_flower_vert_DrInputs(arg_uTime, arg_uWindAttention, arg_uHemiSky, arg_uHemiGround, arg_uHemiI, arg_uKeyColor, arg_uKeyI, arg_uKeyDir, arg_uAmbient, arg_uStem, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_flower_vertResult = dr_flower_vert_main(in_aBend, in_aPart, in_aRoot, in_aXf, in_aCol, in_aEnv, in_aTilt, in_position, in_normal, in_uv);
return dr_flower_vertResult.dr_flower_vert_gl_Position;
}
var<private> dr_flower_vertResult: dr_flower_vert_VertexOutput;
struct dr_flower_vert_DrInputs {
    uTime: f32,
    uWindAttention: vec3<f32>,
    uHemiSky: vec3<f32>,
    uHemiGround: vec3<f32>,
    uHemiI: f32,
    uKeyColor: vec3<f32>,
    uKeyI: f32,
    uKeyDir: vec3<f32>,
    uAmbient: f32,
    uStem: vec3<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_flower_vert_VertexOutput {
    dr_flower_vert_vFogDepth: f32,
    dr_flower_vert_vFogWorld: vec3<f32>,
    dr_flower_vert_vCol: vec3<f32>,
    dr_flower_vert_vGlow: vec3<f32>,
    dr_flower_vert_vUv: vec2<f32>,
    dr_flower_vert_vPart: f32,
    dr_flower_vert_vWorld: vec3<f32>,
    dr_flower_vert_vRootY: f32,
    dr_flower_vert_vFlat: f32,
    dr_flower_vert_gl_Position: vec4<f32>,
}

const dr_flower_vert_WIND: vec2<f32> = vec2<f32>(0.83f, 0.55f);

var<private> dr_flower_vert_aBend_1: f32;
var<private> dr_flower_vert_aPart_1: f32;
var<private> dr_flower_vert_aRoot_1: vec3<f32>;
var<private> dr_flower_vert_aXf_1: vec4<f32>;
var<private> dr_flower_vert_aCol_1: vec4<f32>;
var<private> dr_flower_vert_aEnv_1: vec4<f32>;
var<private> dr_flower_vert_aTilt_1: f32;
var<private> dr_flower_vert_position_1: vec3<f32>;
var<private> dr_flower_vert_normal_1: vec3<f32>;
var<private> dr_flower_vert_uv_1: vec2<f32>;
var<private> dr_flower_vert_vFogDepth: f32;
var<private> dr_flower_vert_vFogWorld: vec3<f32>;
var<private> dr_flower_vert_vCol: vec3<f32>;
var<private> dr_flower_vert_vGlow: vec3<f32>;
var<private> dr_flower_vert_vUv: vec2<f32>;
var<private> dr_flower_vert_vPart: f32;
var<private> dr_flower_vert_vWorld: vec3<f32>;
var<private> dr_flower_vert_vRootY: f32;
var<private> dr_flower_vert_vFlat: f32;
var<private> dr_flower_vert_global: dr_flower_vert_DrInputs;
var<private> dr_flower_vert_gl_Position: vec4<f32>;

fn dr_flower_vert_vegGust(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var a: f32;
    var b: f32;
    var g: f32;

    p_1 = p;
    let _e48 = p_1;
    a = dot(_e48, dr_flower_vert_WIND);
    let _e51 = p_1;
    b = dot(_e51, vec2<f32>(-0.55f, 0.83f));
    let _e62 = a;
    let _e65 = dr_flower_vert_global.uTime;
    let _e69 = b;
    let _e79 = a;
    let _e82 = dr_flower_vert_global.uTime;
    let _e86 = b;
    g = ((sin((((_e62 * 0.12f) - (_e65 * 1.35f)) + (sin((_e69 * 0.05f)) * 1.5f))) * 0.62f) + (sin((((_e79 * 0.31f) - (_e82 * 2.3f)) + (_e86 * 0.09f))) * 0.38f));
    let _e95 = g;
    return ((_e95 * 0.5f) + 0.5f);
}

fn dr_flower_vert_vegLight(albedo: vec3<f32>, N: vec3<f32>, lit: f32, warm: vec3<f32>, wrapK: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var N_1: vec3<f32>;
    var lit_1: f32;
    var warm_1: vec3<f32>;
    var wrapK_1: f32;
    var ndl: f32;
    var w: f32;
    var hemi: vec3<f32>;

    albedo_1 = albedo;
    N_1 = N;
    lit_1 = lit;
    warm_1 = warm;
    wrapK_1 = wrapK;
    let _e56 = N_1;
    let _e57 = dr_flower_vert_global.uKeyDir;
    ndl = dot(_e56, _e57);
    let _e60 = ndl;
    let _e61 = wrapK_1;
    let _e64 = wrapK_1;
    w = clamp(((_e60 + _e61) / (1f + _e64)), 0f, 1f);
    let _e71 = dr_flower_vert_global.uHemiGround;
    let _e72 = dr_flower_vert_global.uHemiSky;
    let _e73 = N_1;
    let _e81 = dr_flower_vert_global.uHemiI;
    let _e83 = dr_flower_vert_global.uAmbient;
    hemi = ((mix(_e71, _e72, vec3(((_e73.y * 0.5f) + 0.5f))) * _e81) * _e83);
    let _e86 = albedo_1;
    let _e87 = hemi;
    let _e88 = dr_flower_vert_global.uKeyColor;
    let _e89 = dr_flower_vert_global.uKeyI;
    let _e91 = w;
    let _e93 = lit_1;
    let _e98 = warm_1;
    return (_e86 * (((_e87 + (((_e88 * _e89) * _e91) * _e93)) * 0.31830987f) + _e98));
}

fn dr_flower_vert_main_1() {
    var size: f32;
    var height: f32;
    var yaw: f32;
    var seed: f32;
    var cy: f32;
    var sy: f32;
    var lp: vec3<f32>;
    var ln: vec3<f32>;
    var local: f32;
    var p_2: vec3<f32>;
    var N_2: vec3<f32>;
    var g_1: f32;
    var flutter: f32;
    var sway: vec2<f32>;
    var albedo_2: vec3<f32>;
    var local_1: vec3<f32>;
    var wrapK_2: f32 = 0.8f;
    var c: vec3<f32>;
    var local_2: vec3<f32>;
    var local_3: f32;
    var mvPosition: vec4<f32>;

    let _e46 = dr_flower_vert_aXf_1;
    size = _e46.x;
    let _e49 = dr_flower_vert_aXf_1;
    height = _e49.y;
    let _e52 = dr_flower_vert_aXf_1;
    yaw = _e52.z;
    let _e55 = dr_flower_vert_aXf_1;
    seed = _e55.w;
    let _e58 = yaw;
    cy = cos(_e58);
    let _e61 = yaw;
    sy = sin(_e61);
    let _e64 = dr_flower_vert_position_1;
    lp = _e64;
    let _e66 = dr_flower_vert_normal_1;
    ln = _e66;
    let _e69 = lp;
    let _e71 = height;
    lp.y = (_e69.y * _e71);
    let _e73 = lp;
    let _e75 = lp;
    let _e77 = dr_flower_vert_aPart_1;
    if (_e77 > 0.2f) {
        let _e80 = size;
        local = _e80;
    } else {
        local = 1f;
    }
    let _e83 = local;
    let _e84 = (_e75.xz * _e83);
    lp.x = _e84.x;
    lp.z = _e84.y;
    let _e90 = lp;
    let _e92 = dr_flower_vert_aTilt_1;
    let _e93 = lp;
    let _e96 = lp;
    let _e99 = height;
    lp.x = (_e90.x + (((_e92 * _e93.y) * _e96.y) / max(_e99, 0.05f)));
    let _e104 = cy;
    let _e105 = lp;
    let _e108 = sy;
    let _e109 = lp;
    let _e113 = lp;
    let _e115 = sy;
    let _e117 = lp;
    let _e120 = cy;
    let _e121 = lp;
    p_2 = vec3<f32>(((_e104 * _e105.x) + (_e108 * _e109.z)), _e113.y, ((-(_e115) * _e117.x) + (_e120 * _e121.z)));
    let _e127 = cy;
    let _e128 = ln;
    let _e131 = sy;
    let _e132 = ln;
    let _e136 = ln;
    let _e138 = sy;
    let _e140 = ln;
    let _e143 = cy;
    let _e144 = ln;
    N_2 = normalize(vec3<f32>(((_e127 * _e128.x) + (_e131 * _e132.z)), _e136.y, ((-(_e138) * _e140.x) + (_e143 * _e144.z))));
    let _e151 = dr_flower_vert_aRoot_1;
    let _e153 = dr_flower_vert_vegGust(_e151.xz);
    g_1 = _e153;
    let _e155 = dr_flower_vert_global.uTime;
    let _e157 = seed;
    let _e162 = seed;
    let _e169 = g_1;
    flutter = (sin(((_e155 * (4.5f + (_e157 * 3f))) + (_e162 * 31f))) * (0.04f + (0.08f * _e169)));
    let _e174 = g_1;
    let _e175 = g_1;
    let _e182 = flutter;
    let _e183 = flutter;
    sway = ((dr_flower_vert_WIND * (((_e174 * _e175) * 0.22f) + 0.03f)) + vec2<f32>(_e182, (-(_e183) * 0.6f)));
    let _e190 = p_2;
    let _e192 = p_2;
    let _e194 = sway;
    let _e195 = dr_flower_vert_aBend_1;
    let _e197 = dr_flower_vert_aBend_1;
    let _e199 = height;
    let _e200 = size;
    let _e205 = (_e192.xz + (((_e194 * _e195) * _e197) * max(_e199, (_e200 * 0.5f))));
    p_2.x = _e205.x;
    p_2.z = _e205.y;
    let _e210 = p_2;
    let _e211 = dr_flower_vert_aRoot_1;
    p_2 = (_e210 + _e211);
    let _e213 = dr_flower_vert_aCol_1;
    albedo_2 = _e213.xyz;
    let _e216 = dr_flower_vert_aPart_1;
    if (_e216 > 0.5f) {
        let _e219 = dr_flower_vert_aCol_1;
        local_1 = _e219.xyz;
    } else {
        let _e221 = dr_flower_vert_global.uStem;
        local_1 = _e221;
    }
    let _e223 = local_1;
    albedo_2 = _e223;
    let _e224 = albedo_2;
    let _e229 = dr_flower_vert_aBend_1;
    albedo_2 = (_e224 * mix(0.45f, 1.05f, smoothstep(0f, 0.8f, _e229)));
    let _e235 = N_2;
    N_2 = normalize((_e235 + vec3<f32>(0f, 0.6f, 0f)));
    let _e242 = albedo_2;
    let _e244 = seed;
    let _e249 = N_2;
    let _e250 = dr_flower_vert_aEnv_1;
    let _e252 = dr_flower_vert_aEnv_1;
    let _e254 = wrapK_2;
    let _e255 = dr_flower_vert_vegLight((_e242 * (0.85f + (_e244 * 0.3f))), _e249, _e250.w, _e252.xyz, _e254);
    c = _e255;
    let _e257 = c;
    dr_flower_vert_vCol = _e257;
    let _e258 = dr_flower_vert_aPart_1;
    if (_e258 > 0.5f) {
        let _e261 = dr_flower_vert_aCol_1;
        let _e263 = dr_flower_vert_aCol_1;
        local_2 = ((_e261.xyz * _e263.w) * 0.35f);
    } else {
        local_2 = vec3(0f);
    }
    let _e271 = local_2;
    dr_flower_vert_vGlow = _e271;
    let _e272 = dr_flower_vert_uv_1;
    dr_flower_vert_vUv = _e272;
    let _e273 = dr_flower_vert_aPart_1;
    dr_flower_vert_vPart = _e273;
    let _e274 = p_2;
    dr_flower_vert_vWorld = _e274;
    let _e275 = dr_flower_vert_aRoot_1;
    dr_flower_vert_vRootY = _e275.y;
    let _e277 = height;
    if (_e277 < 0.26f) {
        local_3 = 1f;
    } else {
        local_3 = 0f;
    }
    let _e283 = local_3;
    dr_flower_vert_vFlat = _e283;
    let _e284 = dr_flower_vert_global.viewMatrix;
    let _e285 = p_2;
    mvPosition = (_e284 * vec4<f32>(_e285.x, _e285.y, _e285.z, 1f));
    let _e294 = dr_flower_vert_global.projectionMatrix;
    let _e295 = mvPosition;
    dr_flower_vert_gl_Position = (_e294 * _e295);
    let _e297 = mvPosition;
    dr_flower_vert_vFogDepth = -(_e297.z);
    let _e300 = dr_flower_vert_global.cameraPosition;
    let _e301 = mvPosition;
    let _e303 = dr_flower_vert_global.viewMatrix;
    dr_flower_vert_vFogWorld = (_e300 + (_e301.xyz * mat3x3<f32>(_e303[0].xyz, _e303[1].xyz, _e303[2].xyz)));
    return;
}

fn dr_flower_vert_main(aBend: f32, aPart: f32, aRoot: vec3<f32>, aXf: vec4<f32>, aCol: vec4<f32>, aEnv: vec4<f32>, aTilt: f32, position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_flower_vert_VertexOutput {
    dr_flower_vert_aBend_1 = aBend;
    dr_flower_vert_aPart_1 = aPart;
    dr_flower_vert_aRoot_1 = aRoot;
    dr_flower_vert_aXf_1 = aXf;
    dr_flower_vert_aCol_1 = aCol;
    dr_flower_vert_aEnv_1 = aEnv;
    dr_flower_vert_aTilt_1 = aTilt;
    dr_flower_vert_position_1 = position;
    dr_flower_vert_normal_1 = normal;
    dr_flower_vert_uv_1 = uv;
    dr_flower_vert_main_1();
    let _e87 = dr_flower_vert_vFogDepth;
    let _e89 = dr_flower_vert_vFogWorld;
    let _e91 = dr_flower_vert_vCol;
    let _e93 = dr_flower_vert_vGlow;
    let _e95 = dr_flower_vert_vUv;
    let _e97 = dr_flower_vert_vPart;
    let _e99 = dr_flower_vert_vWorld;
    let _e101 = dr_flower_vert_vRootY;
    let _e103 = dr_flower_vert_vFlat;
    let _e105 = dr_flower_vert_gl_Position;
    return dr_flower_vert_VertexOutput(_e87, _e89, _e91, _e93, _e95, _e97, _e99, _e101, _e103, _e105);
}
`},groundDepth:!0,fragment:{uniforms:[{name:"fogColor",type:"vec3"},{name:"fogDensity",type:"float"},{name:"uAtmoHeight",type:"vec4"},{name:"uAtmoDroveAir",type:"vec2"},{name:"uAtmoGlow",type:"vec4"},{name:"uAtmoDir",type:"vec4"},{name:"uAtmoFar",type:"vec4"},{name:"uAtmoMist",type:"vec4"},{name:"uAtmoNoise",type:"vec4"},{name:"uAtmoTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vFogDepth",type:"float"},{name:"vFogWorld",type:"vec3"},{name:"vWorld",type:"vec3"},{name:"vRootY",type:"float"},{name:"vFlat",type:"float"},{name:"vCol",type:"vec3"},{name:"vGlow",type:"vec3"},{name:"vUv",type:"vec2"},{name:"vPart",type:"float"}],outputs:[],wgsl:`fn dr_flower_frag(arg_fogColor: vec3f, arg_fogDensity: f32, arg_uAtmoHeight: vec4f, arg_uAtmoDroveAir: vec2f, arg_uAtmoGlow: vec4f, arg_uAtmoDir: vec4f, arg_uAtmoFar: vec4f, arg_uAtmoMist: vec4f, arg_uAtmoNoise: vec4f, arg_uAtmoTime: f32, arg_cameraPosition: vec3f, in_vFogDepth: f32, in_vFogWorld: vec3f, in_vWorld: vec3f, in_vRootY: f32, in_vFlat: f32, in_vCol: vec3f, in_vGlow: vec3f, in_vUv: vec2f, in_vPart: f32) -> vec4f {
dr_flower_frag_global = dr_flower_frag_DrInputs(arg_fogColor, arg_fogDensity, arg_uAtmoHeight, arg_uAtmoDroveAir, arg_uAtmoGlow, arg_uAtmoDir, arg_uAtmoFar, arg_uAtmoMist, arg_uAtmoNoise, arg_uAtmoTime, arg_cameraPosition);
let drResult = dr_flower_frag_main(in_vFogDepth, in_vFogWorld, in_vWorld, in_vRootY, in_vFlat, in_vCol, in_vGlow, in_vUv, in_vPart);
return drResult.dr_flower_frag_drColor;
}
struct dr_flower_frag_DrInputs {
    fogColor: vec3<f32>,
    fogDensity: f32,
    uAtmoHeight: vec4<f32>,
    uAtmoDroveAir: vec2<f32>,
    uAtmoGlow: vec4<f32>,
    uAtmoDir: vec4<f32>,
    uAtmoFar: vec4<f32>,
    uAtmoMist: vec4<f32>,
    uAtmoNoise: vec4<f32>,
    uAtmoTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_flower_frag_FragmentOutput {
    dr_flower_frag_drColor: vec4<f32>,
}

var<private> dr_flower_frag_vFogDepth_1: f32;
var<private> dr_flower_frag_vFogWorld_1: vec3<f32>;
var<private> dr_flower_frag_vWorld_1: vec3<f32>;
var<private> dr_flower_frag_vRootY_1: f32;
var<private> dr_flower_frag_vFlat_1: f32;
var<private> dr_flower_frag_vCol_1: vec3<f32>;
var<private> dr_flower_frag_vGlow_1: vec3<f32>;
var<private> dr_flower_frag_vUv_1: vec2<f32>;
var<private> dr_flower_frag_vPart_1: f32;
var<private> dr_flower_frag_drColor: vec4<f32>;
var<private> dr_flower_frag_global: dr_flower_frag_DrInputs;

fn dr_flower_frag_atmoHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e34 = p_1;
    p_1 = fract((_e34 * vec2<f32>(233.34f, 851.73f)));
    let _e40 = p_1;
    let _e41 = p_1;
    let _e42 = p_1;
    p_1 = (_e40 + vec2(dot(_e41, (_e42 + vec2(23.45f)))));
    let _e49 = p_1;
    let _e51 = p_1;
    return fract((_e49.x * _e51.y));
}

fn dr_flower_frag_atmoNoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e34 = p_3;
    i = floor(_e34);
    let _e37 = p_3;
    f = fract(_e37);
    let _e40 = f;
    let _e41 = f;
    let _e45 = f;
    f = ((_e40 * _e41) * (vec2(3f) - (2f * _e45)));
    let _e50 = i;
    let _e51 = dr_flower_frag_atmoHash(_e50);
    let _e52 = i;
    let _e57 = dr_flower_frag_atmoHash((_e52 + vec2<f32>(1f, 0f)));
    let _e58 = f;
    let _e61 = i;
    let _e66 = dr_flower_frag_atmoHash((_e61 + vec2<f32>(0f, 1f)));
    let _e67 = i;
    let _e72 = dr_flower_frag_atmoHash((_e67 + vec2<f32>(1f, 1f)));
    let _e73 = f;
    let _e76 = f;
    return mix(mix(_e51, _e57, _e58.x), mix(_e66, _e72, _e73.x), _e76.y);
}

fn dr_flower_frag_main_1() {
    var c: vec3<f32>;
    var q: vec2<f32>;
    var r: f32;
    var a: f32;
    var atmoRay: vec3<f32>;
    var atmoLen: f32;
    var atmoView: vec3<f32>;
    var atmoDepth: f32;
    var atmoMistDepth: f32 = 0f;
    var k: f32;
    var lo: f32;
    var y0_: f32;
    var y1_: f32;
    var dy: f32;
    var e0_: f32;
    var local: f32;
    var mean: f32;
    var q_1: vec2<f32>;
    var n: f32;
    var atmoTotal: f32;
    var local_1: f32;
    var fogFactor: f32;
    var atmoColor: vec3<f32>;
    var layered: vec3<f32>;
    var dist: f32;
    var h: f32;
    var local_2: f32;
    var integral: f32;
    var valley: f32;
    var depth: f32;
    var trans: vec3<f32>;
    var toward: f32;
    var mu: f32;
    var away: vec3<f32>;
    var sun: vec3<f32>;
    var glow: vec3<f32>;
    var haze: vec3<f32>;

    let _e32 = dr_flower_frag_vCol_1;
    c = _e32;
    let _e34 = dr_flower_frag_vPart_1;
    if (_e34 > 0.5f) {
        {
            let _e37 = dr_flower_frag_vUv_1;
            q = ((_e37 * 2f) - vec2(1f));
            let _e44 = q;
            r = length(_e44);
            let _e47 = q;
            let _e49 = q;
            a = atan2(_e47.y, _e49.x);
            let _e53 = r;
            let _e56 = a;
            if (_e53 > (0.55f + (0.45f * abs(cos((_e56 * 2.5f)))))) {
                discard;
            }
            let _e64 = c;
            let _e67 = r;
            let _e70 = dr_flower_frag_vGlow_1;
            let _e72 = r;
            c = ((_e64 * mix(0.75f, 1.15f, _e67)) + (_e70 * (1.2f - _e72)));
        }
    }
    let _e76 = c;
    dr_flower_frag_drColor = vec4<f32>(_e76.x, _e76.y, _e76.z, 1f);
    let _e82 = dr_flower_frag_vFogWorld_1;
    let _e83 = dr_flower_frag_global.cameraPosition;
    atmoRay = (_e82 - _e83);
    let _e86 = atmoRay;
    atmoLen = max(length(_e86), 0.0001f);
    let _e91 = atmoRay;
    let _e92 = atmoLen;
    atmoView = (_e91 / vec3(_e92));
    let _e96 = dr_flower_frag_global.fogDensity;
    let _e97 = dr_flower_frag_global.fogDensity;
    let _e99 = dr_flower_frag_vFogDepth_1;
    let _e101 = dr_flower_frag_vFogDepth_1;
    atmoDepth = (((_e96 * _e97) * _e99) * _e101);
    let _e106 = dr_flower_frag_global.uAtmoHeight;
    let _e110 = dr_flower_frag_global.uAtmoHeight;
    if ((_e106.x > 0f) && (_e110.z > 0f)) {
        {
            let _e115 = dr_flower_frag_global.uAtmoHeight;
            k = _e115.z;
            let _e120 = k;
            lo = (-1f / _e120);
            let _e123 = dr_flower_frag_global.cameraPosition;
            let _e125 = dr_flower_frag_global.uAtmoHeight;
            let _e128 = lo;
            y0_ = max((_e123.y - _e125.y), _e128);
            let _e131 = dr_flower_frag_vFogWorld_1;
            let _e133 = dr_flower_frag_global.uAtmoHeight;
            let _e136 = lo;
            y1_ = max((_e131.y - _e133.y), _e136);
            let _e139 = y1_;
            let _e140 = y0_;
            dy = (_e139 - _e140);
            let _e143 = k;
            let _e145 = y0_;
            e0_ = exp((-(_e143) * _e145));
            let _e149 = dy;
            if (abs(_e149) > 0.001f) {
                let _e153 = e0_;
                let _e154 = k;
                let _e156 = y1_;
                let _e160 = k;
                let _e161 = dy;
                local = ((_e153 - exp((-(_e154) * _e156))) / (_e160 * _e161));
            } else {
                let _e164 = e0_;
                local = _e164;
            }
            let _e166 = local;
            mean = _e166;
            let _e168 = dr_flower_frag_global.uAtmoHeight;
            let _e170 = mean;
            let _e172 = atmoLen;
            atmoMistDepth = ((_e168.x * _e170) * _e172);
            let _e174 = dr_flower_frag_global.uAtmoNoise;
            if (_e174.x > 0f) {
                {
                    let _e178 = dr_flower_frag_vFogWorld_1;
                    let _e180 = dr_flower_frag_global.uAtmoNoise;
                    let _e189 = dr_flower_frag_global.uAtmoTime;
                    q_1 = ((_e178.xz / vec2(max(_e180.y, 1f))) + (vec2<f32>(0.031f, 0.017f) * _e189));
                    let _e193 = q_1;
                    let _e194 = dr_flower_frag_atmoNoise(_e193);
                    let _e197 = q_1;
                    let _e203 = dr_flower_frag_atmoNoise(((_e197 * 2.7f) + vec2(5.3f)));
                    n = ((_e194 * 0.65f) + (_e203 * 0.35f));
                    let _e208 = atmoMistDepth;
                    let _e211 = dr_flower_frag_global.uAtmoNoise;
                    let _e213 = n;
                    atmoMistDepth = (_e208 * max(0f, (1f + (_e211.x * ((_e213 * 2f) - 1f)))));
                }
            }
            let _e222 = dr_flower_frag_global.uAtmoNoise;
            let _e224 = dr_flower_frag_global.uAtmoNoise;
            if (_e222.w > _e224.z) {
                let _e227 = atmoMistDepth;
                let _e228 = dr_flower_frag_global.uAtmoNoise;
                let _e230 = dr_flower_frag_global.uAtmoNoise;
                let _e232 = atmoLen;
                atmoMistDepth = (_e227 * smoothstep(_e228.z, _e230.w, _e232));
            }
        }
    }
    let _e235 = atmoDepth;
    let _e236 = atmoMistDepth;
    atmoTotal = (_e235 + _e236);
    let _e240 = atmoTotal;
    let _e244 = dr_flower_frag_global.uAtmoHeight;
    if (_e244.w > 0f) {
        let _e248 = dr_flower_frag_global.uAtmoHeight;
        local_1 = _e248.w;
    } else {
        local_1 = 1f;
    }
    let _e252 = local_1;
    fogFactor = ((1f - exp(-(_e240))) * _e252);
    let _e255 = dr_flower_frag_global.fogColor;
    atmoColor = _e255;
    let _e257 = dr_flower_frag_global.uAtmoMist;
    let _e261 = atmoTotal;
    if ((_e257.w > 0f) && (_e261 > 0.00001f)) {
        let _e265 = dr_flower_frag_global.fogColor;
        let _e266 = dr_flower_frag_global.uAtmoMist;
        let _e268 = atmoMistDepth;
        let _e269 = atmoTotal;
        atmoColor = mix(_e265, _e266.xyz, vec3((_e268 / _e269)));
    }
    let _e273 = dr_flower_frag_global.uAtmoFar;
    if (_e273.w > 0f) {
        let _e277 = atmoColor;
        let _e278 = dr_flower_frag_global.uAtmoFar;
        let _e280 = atmoLen;
        let _e281 = dr_flower_frag_global.uAtmoFar;
        atmoColor = mix(_e277, _e278.xyz, vec3(clamp((_e280 / _e281.w), 0f, 1f)));
    }
    let _e289 = dr_flower_frag_global.uAtmoGlow;
    if (_e289.w > 0f) {
        let _e293 = atmoColor;
        let _e294 = dr_flower_frag_global.uAtmoGlow;
        let _e296 = dr_flower_frag_global.uAtmoGlow;
        let _e298 = atmoView;
        let _e299 = dr_flower_frag_global.uAtmoDir;
        let _e304 = dr_flower_frag_global.uAtmoDir;
        atmoColor = (_e293 + (_e294.xyz * (_e296.w * pow(max(dot(_e298, _e299.xyz), 0f), max(_e304.w, 1f)))));
    }
    let _e312 = dr_flower_frag_drColor;
    let _e314 = atmoColor;
    let _e315 = fogFactor;
    layered = mix(_e312.xyz, _e314, vec3(_e315));
    let _e319 = dr_flower_frag_global.uAtmoDroveAir;
    if (_e319.x > 0f) {
        {
            let _e323 = atmoLen;
            dist = (_e323 * 2.2f);
            let _e327 = dr_flower_frag_vFogWorld_1;
            let _e329 = dr_flower_frag_global.cameraPosition;
            h = max((((_e327.y - _e329.y) * 2.2f) / 19f), -40f);
            let _e340 = h;
            if (abs(_e340) < 0.001f) {
                let _e345 = h;
                local_2 = (1f - (_e345 * 0.5f));
            } else {
                let _e350 = h;
                let _e354 = h;
                local_2 = ((1f - exp(-(_e350))) / _e354);
            }
            let _e357 = local_2;
            integral = _e357;
            let _e360 = dr_flower_frag_global.cameraPosition;
            let _e373 = dist;
            let _e375 = integral;
            valley = (((0.0021f * exp(min((-(((_e360.y * 2.2f) + 33f)) / 19f), 2.2f))) * _e373) * _e375);
            let _e379 = dist;
            let _e385 = valley;
            let _e388 = dist;
            depth = ((0.00021f * max((_e379 - 35f), 0f)) + (_e385 * smoothstep(20f, 220f, _e388)));
            let _e401 = depth;
            trans = exp((vec3<f32>(-0.9f, -1f, -1.16f) * _e401));
            let _e405 = atmoView;
            let _e412 = dr_flower_frag_global.uAtmoDir;
            toward = max(dot(normalize((_e405.xz + vec2<f32>(0.00001f, 0f))), normalize(_e412.xz)), 0f);
            let _e419 = atmoView;
            let _e420 = dr_flower_frag_global.uAtmoDir;
            mu = max(dot(_e419, _e420.xyz), 0f);
            let _e434 = dr_flower_frag_global.uAtmoDroveAir;
            away = mix(vec3<f32>(0.3564f, 0.3372f, 0.4125f), vec3<f32>(0.6314f, 0.6157f, 0.6745f), vec3(_e434.y));
            let _e447 = dr_flower_frag_global.uAtmoDroveAir;
            sun = mix(vec3<f32>(0.8228f, 0.3467f, 0.1384f), vec3<f32>(0.9176f, 0.6235f, 0.4078f), vec3(_e447.y));
            let _e460 = dr_flower_frag_global.uAtmoDroveAir;
            glow = mix(vec3<f32>(1f, 0.3813f, 0.0865f), vec3<f32>(1f, 0.651f, 0.3255f), vec3(_e460.y));
            let _e465 = away;
            let _e466 = sun;
            let _e467 = toward;
            let _e472 = glow;
            let _e476 = mu;
            let _e481 = mu;
            haze = (mix(_e465, _e466, vec3(pow(_e467, 3f))) + ((_e472 * 1.15f) * ((0.2f * pow(_e476, 7f)) + (0.45f * pow(_e481, 48f)))));
            let _e489 = layered;
            let _e490 = dr_flower_frag_drColor;
            let _e492 = trans;
            let _e494 = haze;
            let _e496 = trans;
            let _e501 = dr_flower_frag_global.uAtmoDroveAir;
            layered = mix(_e489, ((_e490.xyz * _e492) + (_e494 * (vec3(1f) - _e496))), vec3(_e501.x));
        }
    }
    let _e505 = dr_flower_frag_drColor;
    let _e507 = layered;
    dr_flower_frag_drColor.x = _e507.x;
    dr_flower_frag_drColor.y = _e507.y;
    dr_flower_frag_drColor.z = _e507.z;
    return;
}

fn dr_flower_frag_main(vFogDepth: f32, vFogWorld: vec3<f32>, vWorld: vec3<f32>, vRootY: f32, vFlat: f32, vCol: vec3<f32>, vGlow: vec3<f32>, vUv: vec2<f32>, vPart: f32) -> dr_flower_frag_FragmentOutput {
    dr_flower_frag_vFogDepth_1 = vFogDepth;
    dr_flower_frag_vFogWorld_1 = vFogWorld;
    dr_flower_frag_vWorld_1 = vWorld;
    dr_flower_frag_vRootY_1 = vRootY;
    dr_flower_frag_vFlat_1 = vFlat;
    dr_flower_frag_vCol_1 = vCol;
    dr_flower_frag_vGlow_1 = vGlow;
    dr_flower_frag_vUv_1 = vUv;
    dr_flower_frag_vPart_1 = vPart;
    dr_flower_frag_main_1();
    let _e61 = dr_flower_frag_drColor;
    return dr_flower_frag_FragmentOutput(_e61);
}
`}},"3u7ye9.1efl4qp.IVY.":{name:"ivy",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWindAttention",type:"vec3"},{name:"uHemiSky",type:"vec3"},{name:"uHemiGround",type:"vec3"},{name:"uHemiI",type:"float"},{name:"uKeyColor",type:"vec3"},{name:"uKeyI",type:"float"},{name:"uKeyDir",type:"vec3"},{name:"uAmbient",type:"float"},{name:"uStem",type:"vec3"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"aBend",type:"float"},{name:"aPart",type:"float"},{name:"aRoot",type:"vec3"},{name:"aXf",type:"vec4"},{name:"aCol",type:"vec4"},{name:"aEnv",type:"vec4"},{name:"aTilt",type:"float"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vFogDepth",type:"float",read:"dr_ivy_vertResult.dr_ivy_vert_vFogDepth"},{name:"vFogWorld",type:"vec3",read:"dr_ivy_vertResult.dr_ivy_vert_vFogWorld"},{name:"vCol",type:"vec3",read:"dr_ivy_vertResult.dr_ivy_vert_vCol"},{name:"vGlow",type:"vec3",read:"dr_ivy_vertResult.dr_ivy_vert_vGlow"},{name:"vUv",type:"vec2",read:"dr_ivy_vertResult.dr_ivy_vert_vUv"},{name:"vPart",type:"float",read:"dr_ivy_vertResult.dr_ivy_vert_vPart"},{name:"vWorld",type:"vec3",read:"dr_ivy_vertResult.dr_ivy_vert_vWorld"},{name:"vRootY",type:"float",read:"dr_ivy_vertResult.dr_ivy_vert_vRootY"},{name:"vFlat",type:"float",read:"dr_ivy_vertResult.dr_ivy_vert_vFlat"}],wgsl:`fn dr_ivy_vert(arg_uTime: f32, arg_uWindAttention: vec3f, arg_uHemiSky: vec3f, arg_uHemiGround: vec3f, arg_uHemiI: f32, arg_uKeyColor: vec3f, arg_uKeyI: f32, arg_uKeyDir: vec3f, arg_uAmbient: f32, arg_uStem: vec3f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_aBend: f32, in_aPart: f32, in_aRoot: vec3f, in_aXf: vec4f, in_aCol: vec4f, in_aEnv: vec4f, in_aTilt: f32, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_ivy_vert_global = dr_ivy_vert_DrInputs(arg_uTime, arg_uWindAttention, arg_uHemiSky, arg_uHemiGround, arg_uHemiI, arg_uKeyColor, arg_uKeyI, arg_uKeyDir, arg_uAmbient, arg_uStem, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_ivy_vertResult = dr_ivy_vert_main(in_aBend, in_aPart, in_aRoot, in_aXf, in_aCol, in_aEnv, in_aTilt, in_position, in_normal, in_uv);
return dr_ivy_vertResult.dr_ivy_vert_gl_Position;
}
var<private> dr_ivy_vertResult: dr_ivy_vert_VertexOutput;
struct dr_ivy_vert_DrInputs {
    uTime: f32,
    uWindAttention: vec3<f32>,
    uHemiSky: vec3<f32>,
    uHemiGround: vec3<f32>,
    uHemiI: f32,
    uKeyColor: vec3<f32>,
    uKeyI: f32,
    uKeyDir: vec3<f32>,
    uAmbient: f32,
    uStem: vec3<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_ivy_vert_VertexOutput {
    dr_ivy_vert_vFogDepth: f32,
    dr_ivy_vert_vFogWorld: vec3<f32>,
    dr_ivy_vert_vCol: vec3<f32>,
    dr_ivy_vert_vGlow: vec3<f32>,
    dr_ivy_vert_vUv: vec2<f32>,
    dr_ivy_vert_vPart: f32,
    dr_ivy_vert_vWorld: vec3<f32>,
    dr_ivy_vert_vRootY: f32,
    dr_ivy_vert_vFlat: f32,
    dr_ivy_vert_gl_Position: vec4<f32>,
}

const dr_ivy_vert_WIND: vec2<f32> = vec2<f32>(0.83f, 0.55f);

var<private> dr_ivy_vert_aBend_1: f32;
var<private> dr_ivy_vert_aPart_1: f32;
var<private> dr_ivy_vert_aRoot_1: vec3<f32>;
var<private> dr_ivy_vert_aXf_1: vec4<f32>;
var<private> dr_ivy_vert_aCol_1: vec4<f32>;
var<private> dr_ivy_vert_aEnv_1: vec4<f32>;
var<private> dr_ivy_vert_aTilt_1: f32;
var<private> dr_ivy_vert_position_1: vec3<f32>;
var<private> dr_ivy_vert_normal_1: vec3<f32>;
var<private> dr_ivy_vert_uv_1: vec2<f32>;
var<private> dr_ivy_vert_vFogDepth: f32;
var<private> dr_ivy_vert_vFogWorld: vec3<f32>;
var<private> dr_ivy_vert_vCol: vec3<f32>;
var<private> dr_ivy_vert_vGlow: vec3<f32>;
var<private> dr_ivy_vert_vUv: vec2<f32>;
var<private> dr_ivy_vert_vPart: f32;
var<private> dr_ivy_vert_vWorld: vec3<f32>;
var<private> dr_ivy_vert_vRootY: f32;
var<private> dr_ivy_vert_vFlat: f32;
var<private> dr_ivy_vert_global: dr_ivy_vert_DrInputs;
var<private> dr_ivy_vert_gl_Position: vec4<f32>;

fn dr_ivy_vert_vegGust(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var a: f32;
    var b: f32;
    var g: f32;

    p_1 = p;
    let _e48 = p_1;
    a = dot(_e48, dr_ivy_vert_WIND);
    let _e51 = p_1;
    b = dot(_e51, vec2<f32>(-0.55f, 0.83f));
    let _e62 = a;
    let _e65 = dr_ivy_vert_global.uTime;
    let _e69 = b;
    let _e79 = a;
    let _e82 = dr_ivy_vert_global.uTime;
    let _e86 = b;
    g = ((sin((((_e62 * 0.12f) - (_e65 * 1.35f)) + (sin((_e69 * 0.05f)) * 1.5f))) * 0.62f) + (sin((((_e79 * 0.31f) - (_e82 * 2.3f)) + (_e86 * 0.09f))) * 0.38f));
    let _e95 = g;
    return ((_e95 * 0.5f) + 0.5f);
}

fn dr_ivy_vert_vegLight(albedo: vec3<f32>, N: vec3<f32>, lit: f32, warm: vec3<f32>, wrapK: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var N_1: vec3<f32>;
    var lit_1: f32;
    var warm_1: vec3<f32>;
    var wrapK_1: f32;
    var ndl: f32;
    var w: f32;
    var hemi: vec3<f32>;

    albedo_1 = albedo;
    N_1 = N;
    lit_1 = lit;
    warm_1 = warm;
    wrapK_1 = wrapK;
    let _e56 = N_1;
    let _e57 = dr_ivy_vert_global.uKeyDir;
    ndl = dot(_e56, _e57);
    let _e60 = ndl;
    let _e61 = wrapK_1;
    let _e64 = wrapK_1;
    w = clamp(((_e60 + _e61) / (1f + _e64)), 0f, 1f);
    let _e71 = dr_ivy_vert_global.uHemiGround;
    let _e72 = dr_ivy_vert_global.uHemiSky;
    let _e73 = N_1;
    let _e81 = dr_ivy_vert_global.uHemiI;
    let _e83 = dr_ivy_vert_global.uAmbient;
    hemi = ((mix(_e71, _e72, vec3(((_e73.y * 0.5f) + 0.5f))) * _e81) * _e83);
    let _e86 = albedo_1;
    let _e87 = hemi;
    let _e88 = dr_ivy_vert_global.uKeyColor;
    let _e89 = dr_ivy_vert_global.uKeyI;
    let _e91 = w;
    let _e93 = lit_1;
    let _e98 = warm_1;
    return (_e86 * (((_e87 + (((_e88 * _e89) * _e91) * _e93)) * 0.31830987f) + _e98));
}

fn dr_ivy_vert_main_1() {
    var size: f32;
    var height: f32;
    var yaw: f32;
    var seed: f32;
    var cy: f32;
    var sy: f32;
    var lp: vec3<f32>;
    var ln: vec3<f32>;
    var r: f32;
    var p_2: vec3<f32>;
    var N_2: vec3<f32>;
    var g_1: f32;
    var flutter: f32;
    var albedo_2: vec3<f32>;
    var wrapK_2: f32 = 0.35f;
    var c: vec3<f32>;
    var local: vec3<f32>;
    var mvPosition: vec4<f32>;

    let _e46 = dr_ivy_vert_aXf_1;
    size = _e46.x;
    let _e49 = dr_ivy_vert_aXf_1;
    height = _e49.y;
    let _e52 = dr_ivy_vert_aXf_1;
    yaw = _e52.z;
    let _e55 = dr_ivy_vert_aXf_1;
    seed = _e55.w;
    let _e58 = yaw;
    cy = cos(_e58);
    let _e61 = yaw;
    sy = sin(_e61);
    let _e64 = dr_ivy_vert_position_1;
    lp = _e64;
    let _e66 = dr_ivy_vert_normal_1;
    ln = _e66;
    let _e68 = dr_ivy_vert_aTilt_1;
    let _e69 = seed;
    r = (_e68 + ((_e69 - 0.5f) * 2.4f));
    let _e76 = lp;
    let _e78 = r;
    let _e80 = r;
    let _e82 = r;
    let _e85 = r;
    let _e90 = lp;
    let _e92 = (mat2x2<f32>(vec2<f32>(cos(_e78), sin(_e80)), vec2<f32>(-(sin(_e82)), cos(_e85))) * _e90.xy);
    lp.x = _e92.x;
    lp.y = _e92.y;
    let _e97 = lp;
    let _e98 = size;
    lp = (_e97 * _e98);
    let _e101 = lp;
    let _e104 = lp;
    let _e106 = size;
    lp.z = (_e101.z + (0.04f + ((_e104.y + (_e106 * 0.5f)) * 0.25f)));
    let _e114 = cy;
    let _e115 = lp;
    let _e118 = sy;
    let _e119 = lp;
    let _e123 = lp;
    let _e125 = sy;
    let _e127 = lp;
    let _e130 = cy;
    let _e131 = lp;
    p_2 = vec3<f32>(((_e114 * _e115.x) + (_e118 * _e119.z)), _e123.y, ((-(_e125) * _e127.x) + (_e130 * _e131.z)));
    let _e137 = cy;
    let _e138 = ln;
    let _e141 = sy;
    let _e142 = ln;
    let _e146 = ln;
    let _e148 = sy;
    let _e150 = ln;
    let _e153 = cy;
    let _e154 = ln;
    N_2 = normalize(vec3<f32>(((_e137 * _e138.x) + (_e141 * _e142.z)), _e146.y, ((-(_e148) * _e150.x) + (_e153 * _e154.z))));
    let _e161 = dr_ivy_vert_aRoot_1;
    let _e163 = dr_ivy_vert_vegGust(_e161.xz);
    g_1 = _e163;
    let _e165 = dr_ivy_vert_global.uTime;
    let _e167 = seed;
    let _e172 = seed;
    let _e179 = g_1;
    flutter = (sin(((_e165 * (4.5f + (_e167 * 3f))) + (_e172 * 31f))) * (0.04f + (0.08f * _e179)));
    let _e184 = p_2;
    let _e185 = yaw;
    let _e188 = yaw;
    let _e191 = g_1;
    let _e194 = flutter;
    let _e199 = size;
    p_2 = (_e184 + ((vec3<f32>(sin(_e185), 0f, cos(_e188)) * ((_e191 * 0.05f) + (_e194 * 0.4f))) * _e199));
    let _e203 = p_2;
    let _e205 = flutter;
    p_2.y = (_e203.y + (_e205 * 0.03f));
    let _e209 = p_2;
    let _e210 = dr_ivy_vert_aRoot_1;
    p_2 = (_e209 + _e210);
    let _e212 = dr_ivy_vert_aCol_1;
    albedo_2 = _e212.xyz;
    let _e215 = albedo_2;
    let _e220 = dr_ivy_vert_aBend_1;
    albedo_2 = (_e215 * mix(0.45f, 1.05f, smoothstep(0f, 0.8f, _e220)));
    let _e226 = albedo_2;
    let _e228 = seed;
    let _e233 = N_2;
    let _e234 = dr_ivy_vert_aEnv_1;
    let _e236 = dr_ivy_vert_aEnv_1;
    let _e238 = wrapK_2;
    let _e239 = dr_ivy_vert_vegLight((_e226 * (0.85f + (_e228 * 0.3f))), _e233, _e234.w, _e236.xyz, _e238);
    c = _e239;
    let _e241 = c;
    dr_ivy_vert_vCol = _e241;
    let _e242 = dr_ivy_vert_aPart_1;
    if (_e242 > 0.5f) {
        let _e245 = dr_ivy_vert_aCol_1;
        let _e247 = dr_ivy_vert_aCol_1;
        local = ((_e245.xyz * _e247.w) * 0.35f);
    } else {
        local = vec3(0f);
    }
    let _e255 = local;
    dr_ivy_vert_vGlow = _e255;
    let _e256 = dr_ivy_vert_uv_1;
    dr_ivy_vert_vUv = _e256;
    let _e257 = dr_ivy_vert_aPart_1;
    dr_ivy_vert_vPart = _e257;
    let _e258 = p_2;
    dr_ivy_vert_vWorld = _e258;
    let _e259 = dr_ivy_vert_aRoot_1;
    dr_ivy_vert_vRootY = _e259.y;
    dr_ivy_vert_vFlat = 0f;
    let _e262 = dr_ivy_vert_global.viewMatrix;
    let _e263 = p_2;
    mvPosition = (_e262 * vec4<f32>(_e263.x, _e263.y, _e263.z, 1f));
    let _e272 = dr_ivy_vert_global.projectionMatrix;
    let _e273 = mvPosition;
    dr_ivy_vert_gl_Position = (_e272 * _e273);
    let _e275 = mvPosition;
    dr_ivy_vert_vFogDepth = -(_e275.z);
    let _e278 = dr_ivy_vert_global.cameraPosition;
    let _e279 = mvPosition;
    let _e281 = dr_ivy_vert_global.viewMatrix;
    dr_ivy_vert_vFogWorld = (_e278 + (_e279.xyz * mat3x3<f32>(_e281[0].xyz, _e281[1].xyz, _e281[2].xyz)));
    return;
}

fn dr_ivy_vert_main(aBend: f32, aPart: f32, aRoot: vec3<f32>, aXf: vec4<f32>, aCol: vec4<f32>, aEnv: vec4<f32>, aTilt: f32, position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_ivy_vert_VertexOutput {
    dr_ivy_vert_aBend_1 = aBend;
    dr_ivy_vert_aPart_1 = aPart;
    dr_ivy_vert_aRoot_1 = aRoot;
    dr_ivy_vert_aXf_1 = aXf;
    dr_ivy_vert_aCol_1 = aCol;
    dr_ivy_vert_aEnv_1 = aEnv;
    dr_ivy_vert_aTilt_1 = aTilt;
    dr_ivy_vert_position_1 = position;
    dr_ivy_vert_normal_1 = normal;
    dr_ivy_vert_uv_1 = uv;
    dr_ivy_vert_main_1();
    let _e87 = dr_ivy_vert_vFogDepth;
    let _e89 = dr_ivy_vert_vFogWorld;
    let _e91 = dr_ivy_vert_vCol;
    let _e93 = dr_ivy_vert_vGlow;
    let _e95 = dr_ivy_vert_vUv;
    let _e97 = dr_ivy_vert_vPart;
    let _e99 = dr_ivy_vert_vWorld;
    let _e101 = dr_ivy_vert_vRootY;
    let _e103 = dr_ivy_vert_vFlat;
    let _e105 = dr_ivy_vert_gl_Position;
    return dr_ivy_vert_VertexOutput(_e87, _e89, _e91, _e93, _e95, _e97, _e99, _e101, _e103, _e105);
}
`},groundDepth:!0,fragment:{uniforms:[{name:"fogColor",type:"vec3"},{name:"fogDensity",type:"float"},{name:"uAtmoHeight",type:"vec4"},{name:"uAtmoDroveAir",type:"vec2"},{name:"uAtmoGlow",type:"vec4"},{name:"uAtmoDir",type:"vec4"},{name:"uAtmoFar",type:"vec4"},{name:"uAtmoMist",type:"vec4"},{name:"uAtmoNoise",type:"vec4"},{name:"uAtmoTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uLeaf",type:"sampler2D"}],inputs:[{name:"vFogDepth",type:"float"},{name:"vFogWorld",type:"vec3"},{name:"vWorld",type:"vec3"},{name:"vRootY",type:"float"},{name:"vFlat",type:"float"},{name:"vCol",type:"vec3"},{name:"vGlow",type:"vec3"},{name:"vUv",type:"vec2"},{name:"vPart",type:"float"}],outputs:[],wgsl:`fn dr_ivy_frag(arg_fogColor: vec3f, arg_fogDensity: f32, arg_uAtmoHeight: vec4f, arg_uAtmoDroveAir: vec2f, arg_uAtmoGlow: vec4f, arg_uAtmoDir: vec4f, arg_uAtmoFar: vec4f, arg_uAtmoMist: vec4f, arg_uAtmoNoise: vec4f, arg_uAtmoTime: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, in_vFogDepth: f32, in_vFogWorld: vec3f, in_vWorld: vec3f, in_vRootY: f32, in_vFlat: f32, in_vCol: vec3f, in_vGlow: vec3f, in_vUv: vec2f, in_vPart: f32) -> vec4f {
dr_ivy_frag_global = dr_ivy_frag_DrInputs(arg_fogColor, arg_fogDensity, arg_uAtmoHeight, arg_uAtmoDroveAir, arg_uAtmoGlow, arg_uAtmoDir, arg_uAtmoFar, arg_uAtmoMist, arg_uAtmoNoise, arg_uAtmoTime, arg_cameraPosition);
let drResult = dr_ivy_frag_main(drTex0, drSampler0, in_vFogDepth, in_vFogWorld, in_vWorld, in_vRootY, in_vFlat, in_vCol, in_vGlow, in_vUv, in_vPart);
return drResult.dr_ivy_frag_drColor;
}
struct dr_ivy_frag_DrInputs {
    fogColor: vec3<f32>,
    fogDensity: f32,
    uAtmoHeight: vec4<f32>,
    uAtmoDroveAir: vec2<f32>,
    uAtmoGlow: vec4<f32>,
    uAtmoDir: vec4<f32>,
    uAtmoFar: vec4<f32>,
    uAtmoMist: vec4<f32>,
    uAtmoNoise: vec4<f32>,
    uAtmoTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_ivy_frag_FragmentOutput {
    dr_ivy_frag_drColor: vec4<f32>,
}

var<private> dr_ivy_frag_vFogDepth_1: f32;
var<private> dr_ivy_frag_vFogWorld_1: vec3<f32>;
var<private> dr_ivy_frag_vWorld_1: vec3<f32>;
var<private> dr_ivy_frag_vRootY_1: f32;
var<private> dr_ivy_frag_vFlat_1: f32;
var<private> dr_ivy_frag_vCol_1: vec3<f32>;
var<private> dr_ivy_frag_vGlow_1: vec3<f32>;
var<private> dr_ivy_frag_vUv_1: vec2<f32>;
var<private> dr_ivy_frag_vPart_1: f32;
var<private> dr_ivy_frag_drColor: vec4<f32>;
var<private> dr_ivy_frag_global: dr_ivy_frag_DrInputs;



fn dr_ivy_frag_atmoHash(drTex0: texture_2d<f32>, drSampler0: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e36 = p_1;
    p_1 = fract((_e36 * vec2<f32>(233.34f, 851.73f)));
    let _e42 = p_1;
    let _e43 = p_1;
    let _e44 = p_1;
    p_1 = (_e42 + vec2(dot(_e43, (_e44 + vec2(23.45f)))));
    let _e51 = p_1;
    let _e53 = p_1;
    return fract((_e51.x * _e53.y));
}

fn dr_ivy_frag_atmoNoise(drTex0: texture_2d<f32>, drSampler0: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e36 = p_3;
    i = floor(_e36);
    let _e39 = p_3;
    f = fract(_e39);
    let _e42 = f;
    let _e43 = f;
    let _e47 = f;
    f = ((_e42 * _e43) * (vec2(3f) - (2f * _e47)));
    let _e52 = i;
    let _e53 = dr_ivy_frag_atmoHash(drTex0, drSampler0, _e52);
    let _e54 = i;
    let _e59 = dr_ivy_frag_atmoHash(drTex0, drSampler0, (_e54 + vec2<f32>(1f, 0f)));
    let _e60 = f;
    let _e63 = i;
    let _e68 = dr_ivy_frag_atmoHash(drTex0, drSampler0, (_e63 + vec2<f32>(0f, 1f)));
    let _e69 = i;
    let _e74 = dr_ivy_frag_atmoHash(drTex0, drSampler0, (_e69 + vec2<f32>(1f, 1f)));
    let _e75 = f;
    let _e78 = f;
    return mix(mix(_e53, _e59, _e60.x), mix(_e68, _e74, _e75.x), _e78.y);
}

fn dr_ivy_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var c: vec3<f32>;
    var tx: vec4<f32>;
    var atmoRay: vec3<f32>;
    var atmoLen: f32;
    var atmoView: vec3<f32>;
    var atmoDepth: f32;
    var atmoMistDepth: f32 = 0f;
    var k: f32;
    var lo: f32;
    var y0_: f32;
    var y1_: f32;
    var dy: f32;
    var e0_: f32;
    var local: f32;
    var mean: f32;
    var q: vec2<f32>;
    var n: f32;
    var atmoTotal: f32;
    var local_1: f32;
    var fogFactor: f32;
    var atmoColor: vec3<f32>;
    var layered: vec3<f32>;
    var dist: f32;
    var h: f32;
    var local_2: f32;
    var integral: f32;
    var valley: f32;
    var depth: f32;
    var trans: vec3<f32>;
    var toward: f32;
    var mu: f32;
    var away: vec3<f32>;
    var sun: vec3<f32>;
    var glow: vec3<f32>;
    var haze: vec3<f32>;

    let _e34 = dr_ivy_frag_vCol_1;
    c = _e34;
    let _e37 = dr_ivy_frag_vUv_1;
    let _e42 = dr_ivy_frag_vUv_1;
    let _e45 = textureSample(drTex0, drSampler0, vec2<f32>((0.5f + (_e37.x * 0.5f)), _e42.y));
    tx = _e45;
    let _e47 = tx;
    if (_e47.w < 0.5f) {
        discard;
    }
    let _e51 = c;
    let _e52 = tx;
    c = (_e51 * (_e52.xyz * 1.5f));
    let _e57 = c;
    dr_ivy_frag_drColor = vec4<f32>(_e57.x, _e57.y, _e57.z, 1f);
    let _e63 = dr_ivy_frag_vFogWorld_1;
    let _e64 = dr_ivy_frag_global.cameraPosition;
    atmoRay = (_e63 - _e64);
    let _e67 = atmoRay;
    atmoLen = max(length(_e67), 0.0001f);
    let _e72 = atmoRay;
    let _e73 = atmoLen;
    atmoView = (_e72 / vec3(_e73));
    let _e77 = dr_ivy_frag_global.fogDensity;
    let _e78 = dr_ivy_frag_global.fogDensity;
    let _e80 = dr_ivy_frag_vFogDepth_1;
    let _e82 = dr_ivy_frag_vFogDepth_1;
    atmoDepth = (((_e77 * _e78) * _e80) * _e82);
    let _e87 = dr_ivy_frag_global.uAtmoHeight;
    let _e91 = dr_ivy_frag_global.uAtmoHeight;
    if ((_e87.x > 0f) && (_e91.z > 0f)) {
        {
            let _e96 = dr_ivy_frag_global.uAtmoHeight;
            k = _e96.z;
            let _e101 = k;
            lo = (-1f / _e101);
            let _e104 = dr_ivy_frag_global.cameraPosition;
            let _e106 = dr_ivy_frag_global.uAtmoHeight;
            let _e109 = lo;
            y0_ = max((_e104.y - _e106.y), _e109);
            let _e112 = dr_ivy_frag_vFogWorld_1;
            let _e114 = dr_ivy_frag_global.uAtmoHeight;
            let _e117 = lo;
            y1_ = max((_e112.y - _e114.y), _e117);
            let _e120 = y1_;
            let _e121 = y0_;
            dy = (_e120 - _e121);
            let _e124 = k;
            let _e126 = y0_;
            e0_ = exp((-(_e124) * _e126));
            let _e130 = dy;
            if (abs(_e130) > 0.001f) {
                let _e134 = e0_;
                let _e135 = k;
                let _e137 = y1_;
                let _e141 = k;
                let _e142 = dy;
                local = ((_e134 - exp((-(_e135) * _e137))) / (_e141 * _e142));
            } else {
                let _e145 = e0_;
                local = _e145;
            }
            let _e147 = local;
            mean = _e147;
            let _e149 = dr_ivy_frag_global.uAtmoHeight;
            let _e151 = mean;
            let _e153 = atmoLen;
            atmoMistDepth = ((_e149.x * _e151) * _e153);
            let _e155 = dr_ivy_frag_global.uAtmoNoise;
            if (_e155.x > 0f) {
                {
                    let _e159 = dr_ivy_frag_vFogWorld_1;
                    let _e161 = dr_ivy_frag_global.uAtmoNoise;
                    let _e170 = dr_ivy_frag_global.uAtmoTime;
                    q = ((_e159.xz / vec2(max(_e161.y, 1f))) + (vec2<f32>(0.031f, 0.017f) * _e170));
                    let _e174 = q;
                    let _e175 = dr_ivy_frag_atmoNoise(drTex0, drSampler0, _e174);
                    let _e178 = q;
                    let _e184 = dr_ivy_frag_atmoNoise(drTex0, drSampler0, ((_e178 * 2.7f) + vec2(5.3f)));
                    n = ((_e175 * 0.65f) + (_e184 * 0.35f));
                    let _e189 = atmoMistDepth;
                    let _e192 = dr_ivy_frag_global.uAtmoNoise;
                    let _e194 = n;
                    atmoMistDepth = (_e189 * max(0f, (1f + (_e192.x * ((_e194 * 2f) - 1f)))));
                }
            }
            let _e203 = dr_ivy_frag_global.uAtmoNoise;
            let _e205 = dr_ivy_frag_global.uAtmoNoise;
            if (_e203.w > _e205.z) {
                let _e208 = atmoMistDepth;
                let _e209 = dr_ivy_frag_global.uAtmoNoise;
                let _e211 = dr_ivy_frag_global.uAtmoNoise;
                let _e213 = atmoLen;
                atmoMistDepth = (_e208 * smoothstep(_e209.z, _e211.w, _e213));
            }
        }
    }
    let _e216 = atmoDepth;
    let _e217 = atmoMistDepth;
    atmoTotal = (_e216 + _e217);
    let _e221 = atmoTotal;
    let _e225 = dr_ivy_frag_global.uAtmoHeight;
    if (_e225.w > 0f) {
        let _e229 = dr_ivy_frag_global.uAtmoHeight;
        local_1 = _e229.w;
    } else {
        local_1 = 1f;
    }
    let _e233 = local_1;
    fogFactor = ((1f - exp(-(_e221))) * _e233);
    let _e236 = dr_ivy_frag_global.fogColor;
    atmoColor = _e236;
    let _e238 = dr_ivy_frag_global.uAtmoMist;
    let _e242 = atmoTotal;
    if ((_e238.w > 0f) && (_e242 > 0.00001f)) {
        let _e246 = dr_ivy_frag_global.fogColor;
        let _e247 = dr_ivy_frag_global.uAtmoMist;
        let _e249 = atmoMistDepth;
        let _e250 = atmoTotal;
        atmoColor = mix(_e246, _e247.xyz, vec3((_e249 / _e250)));
    }
    let _e254 = dr_ivy_frag_global.uAtmoFar;
    if (_e254.w > 0f) {
        let _e258 = atmoColor;
        let _e259 = dr_ivy_frag_global.uAtmoFar;
        let _e261 = atmoLen;
        let _e262 = dr_ivy_frag_global.uAtmoFar;
        atmoColor = mix(_e258, _e259.xyz, vec3(clamp((_e261 / _e262.w), 0f, 1f)));
    }
    let _e270 = dr_ivy_frag_global.uAtmoGlow;
    if (_e270.w > 0f) {
        let _e274 = atmoColor;
        let _e275 = dr_ivy_frag_global.uAtmoGlow;
        let _e277 = dr_ivy_frag_global.uAtmoGlow;
        let _e279 = atmoView;
        let _e280 = dr_ivy_frag_global.uAtmoDir;
        let _e285 = dr_ivy_frag_global.uAtmoDir;
        atmoColor = (_e274 + (_e275.xyz * (_e277.w * pow(max(dot(_e279, _e280.xyz), 0f), max(_e285.w, 1f)))));
    }
    let _e293 = dr_ivy_frag_drColor;
    let _e295 = atmoColor;
    let _e296 = fogFactor;
    layered = mix(_e293.xyz, _e295, vec3(_e296));
    let _e300 = dr_ivy_frag_global.uAtmoDroveAir;
    if (_e300.x > 0f) {
        {
            let _e304 = atmoLen;
            dist = (_e304 * 2.2f);
            let _e308 = dr_ivy_frag_vFogWorld_1;
            let _e310 = dr_ivy_frag_global.cameraPosition;
            h = max((((_e308.y - _e310.y) * 2.2f) / 19f), -40f);
            let _e321 = h;
            if (abs(_e321) < 0.001f) {
                let _e326 = h;
                local_2 = (1f - (_e326 * 0.5f));
            } else {
                let _e331 = h;
                let _e335 = h;
                local_2 = ((1f - exp(-(_e331))) / _e335);
            }
            let _e338 = local_2;
            integral = _e338;
            let _e341 = dr_ivy_frag_global.cameraPosition;
            let _e354 = dist;
            let _e356 = integral;
            valley = (((0.0021f * exp(min((-(((_e341.y * 2.2f) + 33f)) / 19f), 2.2f))) * _e354) * _e356);
            let _e360 = dist;
            let _e366 = valley;
            let _e369 = dist;
            depth = ((0.00021f * max((_e360 - 35f), 0f)) + (_e366 * smoothstep(20f, 220f, _e369)));
            let _e382 = depth;
            trans = exp((vec3<f32>(-0.9f, -1f, -1.16f) * _e382));
            let _e386 = atmoView;
            let _e393 = dr_ivy_frag_global.uAtmoDir;
            toward = max(dot(normalize((_e386.xz + vec2<f32>(0.00001f, 0f))), normalize(_e393.xz)), 0f);
            let _e400 = atmoView;
            let _e401 = dr_ivy_frag_global.uAtmoDir;
            mu = max(dot(_e400, _e401.xyz), 0f);
            let _e415 = dr_ivy_frag_global.uAtmoDroveAir;
            away = mix(vec3<f32>(0.3564f, 0.3372f, 0.4125f), vec3<f32>(0.6314f, 0.6157f, 0.6745f), vec3(_e415.y));
            let _e428 = dr_ivy_frag_global.uAtmoDroveAir;
            sun = mix(vec3<f32>(0.8228f, 0.3467f, 0.1384f), vec3<f32>(0.9176f, 0.6235f, 0.4078f), vec3(_e428.y));
            let _e441 = dr_ivy_frag_global.uAtmoDroveAir;
            glow = mix(vec3<f32>(1f, 0.3813f, 0.0865f), vec3<f32>(1f, 0.651f, 0.3255f), vec3(_e441.y));
            let _e446 = away;
            let _e447 = sun;
            let _e448 = toward;
            let _e453 = glow;
            let _e457 = mu;
            let _e462 = mu;
            haze = (mix(_e446, _e447, vec3(pow(_e448, 3f))) + ((_e453 * 1.15f) * ((0.2f * pow(_e457, 7f)) + (0.45f * pow(_e462, 48f)))));
            let _e470 = layered;
            let _e471 = dr_ivy_frag_drColor;
            let _e473 = trans;
            let _e475 = haze;
            let _e477 = trans;
            let _e482 = dr_ivy_frag_global.uAtmoDroveAir;
            layered = mix(_e470, ((_e471.xyz * _e473) + (_e475 * (vec3(1f) - _e477))), vec3(_e482.x));
        }
    }
    let _e486 = dr_ivy_frag_drColor;
    let _e488 = layered;
    dr_ivy_frag_drColor.x = _e488.x;
    dr_ivy_frag_drColor.y = _e488.y;
    dr_ivy_frag_drColor.z = _e488.z;
    return;
}

fn dr_ivy_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vFogDepth: f32, vFogWorld: vec3<f32>, vWorld: vec3<f32>, vRootY: f32, vFlat: f32, vCol: vec3<f32>, vGlow: vec3<f32>, vUv: vec2<f32>, vPart: f32) -> dr_ivy_frag_FragmentOutput {
    dr_ivy_frag_vFogDepth_1 = vFogDepth;
    dr_ivy_frag_vFogWorld_1 = vFogWorld;
    dr_ivy_frag_vWorld_1 = vWorld;
    dr_ivy_frag_vRootY_1 = vRootY;
    dr_ivy_frag_vFlat_1 = vFlat;
    dr_ivy_frag_vCol_1 = vCol;
    dr_ivy_frag_vGlow_1 = vGlow;
    dr_ivy_frag_vUv_1 = vUv;
    dr_ivy_frag_vPart_1 = vPart;
    dr_ivy_frag_main_1(drTex0, drSampler0);
    let _e65 = dr_ivy_frag_drColor;
    return dr_ivy_frag_FragmentOutput(_e65);
}
`}},"hii7xx.1cu5zt4":{name:"crown",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWindAttention",type:"vec3"},{name:"uHemiSky",type:"vec3"},{name:"uHemiGround",type:"vec3"},{name:"uHemiI",type:"float"},{name:"uKeyColor",type:"vec3"},{name:"uKeyI",type:"float"},{name:"uKeyDir",type:"vec3"},{name:"uAmbient",type:"float"},{name:"uLeafA",type:"vec3"},{name:"uLeafB",type:"vec3"},{name:"uBloom",type:"vec3"},{name:"uTrans",type:"vec3"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"aRoot",type:"vec3"},{name:"aCard",type:"vec4"},{name:"aNrm",type:"vec4"},{name:"aWarm",type:"vec4"},{name:"aDepth",type:"float"},{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vFogDepth",type:"float",read:"dr_crown_vertResult.dr_crown_vert_vFogDepth"},{name:"vFogWorld",type:"vec3",read:"dr_crown_vertResult.dr_crown_vert_vFogWorld"},{name:"vCol",type:"vec3",read:"dr_crown_vertResult.dr_crown_vert_vCol"},{name:"vUv",type:"vec2",read:"dr_crown_vertResult.dr_crown_vert_vUv"},{name:"vBloom",type:"float",read:"dr_crown_vertResult.dr_crown_vert_vBloom"}],wgsl:`fn dr_crown_vert(arg_uTime: f32, arg_uWindAttention: vec3f, arg_uHemiSky: vec3f, arg_uHemiGround: vec3f, arg_uHemiI: f32, arg_uKeyColor: vec3f, arg_uKeyI: f32, arg_uKeyDir: vec3f, arg_uAmbient: f32, arg_uLeafA: vec3f, arg_uLeafB: vec3f, arg_uBloom: vec3f, arg_uTrans: vec3f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_aRoot: vec3f, in_aCard: vec4f, in_aNrm: vec4f, in_aWarm: vec4f, in_aDepth: f32, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_crown_vert_global = dr_crown_vert_DrInputs(arg_uTime, arg_uWindAttention, arg_uHemiSky, arg_uHemiGround, arg_uHemiI, arg_uKeyColor, arg_uKeyI, arg_uKeyDir, arg_uAmbient, arg_uLeafA, arg_uLeafB, arg_uBloom, arg_uTrans, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_crown_vertResult = dr_crown_vert_main(in_aRoot, in_aCard, in_aNrm, in_aWarm, in_aDepth, in_position, in_uv);
return dr_crown_vertResult.dr_crown_vert_gl_Position;
}
var<private> dr_crown_vertResult: dr_crown_vert_VertexOutput;
struct dr_crown_vert_DrInputs {
    uTime: f32,
    uWindAttention: vec3<f32>,
    uHemiSky: vec3<f32>,
    uHemiGround: vec3<f32>,
    uHemiI: f32,
    uKeyColor: vec3<f32>,
    uKeyI: f32,
    uKeyDir: vec3<f32>,
    uAmbient: f32,
    uLeafA: vec3<f32>,
    uLeafB: vec3<f32>,
    uBloom: vec3<f32>,
    uTrans: vec3<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_crown_vert_VertexOutput {
    dr_crown_vert_vFogDepth: f32,
    dr_crown_vert_vFogWorld: vec3<f32>,
    dr_crown_vert_vCol: vec3<f32>,
    dr_crown_vert_vUv: vec2<f32>,
    dr_crown_vert_vBloom: f32,
    dr_crown_vert_gl_Position: vec4<f32>,
}

const dr_crown_vert_WIND: vec2<f32> = vec2<f32>(0.83f, 0.55f);

var<private> dr_crown_vert_aRoot_1: vec3<f32>;
var<private> dr_crown_vert_aCard_1: vec4<f32>;
var<private> dr_crown_vert_aNrm_1: vec4<f32>;
var<private> dr_crown_vert_aWarm_1: vec4<f32>;
var<private> dr_crown_vert_aDepth_1: f32;
var<private> dr_crown_vert_position_1: vec3<f32>;
var<private> dr_crown_vert_uv_1: vec2<f32>;
var<private> dr_crown_vert_vFogDepth: f32;
var<private> dr_crown_vert_vFogWorld: vec3<f32>;
var<private> dr_crown_vert_vCol: vec3<f32>;
var<private> dr_crown_vert_vUv: vec2<f32>;
var<private> dr_crown_vert_vBloom: f32;
var<private> dr_crown_vert_global: dr_crown_vert_DrInputs;
var<private> dr_crown_vert_gl_Position: vec4<f32>;

fn dr_crown_vert_vegGust(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var a: f32;
    var b: f32;
    var g: f32;

    p_1 = p;
    let _e47 = p_1;
    a = dot(_e47, dr_crown_vert_WIND);
    let _e50 = p_1;
    b = dot(_e50, vec2<f32>(-0.55f, 0.83f));
    let _e61 = a;
    let _e64 = dr_crown_vert_global.uTime;
    let _e68 = b;
    let _e78 = a;
    let _e81 = dr_crown_vert_global.uTime;
    let _e85 = b;
    g = ((sin((((_e61 * 0.12f) - (_e64 * 1.35f)) + (sin((_e68 * 0.05f)) * 1.5f))) * 0.62f) + (sin((((_e78 * 0.31f) - (_e81 * 2.3f)) + (_e85 * 0.09f))) * 0.38f));
    let _e94 = g;
    return ((_e94 * 0.5f) + 0.5f);
}

fn dr_crown_vert_vegLight(albedo: vec3<f32>, N: vec3<f32>, lit: f32, warm: vec3<f32>, wrapK: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var N_1: vec3<f32>;
    var lit_1: f32;
    var warm_1: vec3<f32>;
    var wrapK_1: f32;
    var ndl: f32;
    var w: f32;
    var hemi: vec3<f32>;

    albedo_1 = albedo;
    N_1 = N;
    lit_1 = lit;
    warm_1 = warm;
    wrapK_1 = wrapK;
    let _e55 = N_1;
    let _e56 = dr_crown_vert_global.uKeyDir;
    ndl = dot(_e55, _e56);
    let _e59 = ndl;
    let _e60 = wrapK_1;
    let _e63 = wrapK_1;
    w = clamp(((_e59 + _e60) / (1f + _e63)), 0f, 1f);
    let _e70 = dr_crown_vert_global.uHemiGround;
    let _e71 = dr_crown_vert_global.uHemiSky;
    let _e72 = N_1;
    let _e80 = dr_crown_vert_global.uHemiI;
    let _e82 = dr_crown_vert_global.uAmbient;
    hemi = ((mix(_e70, _e71, vec3(((_e72.y * 0.5f) + 0.5f))) * _e80) * _e82);
    let _e85 = albedo_1;
    let _e86 = hemi;
    let _e87 = dr_crown_vert_global.uKeyColor;
    let _e88 = dr_crown_vert_global.uKeyI;
    let _e90 = w;
    let _e92 = lit_1;
    let _e97 = warm_1;
    return (_e85 * (((_e86 + (((_e87 * _e88) * _e90) * _e92)) * 0.31830987f) + _e97));
}

fn dr_crown_vert_main_1() {
    var seed: f32;
    var g_1: f32;
    var hgt: f32;
    var center: vec3<f32>;
    var mvPosition: vec4<f32>;
    var r: f32;
    var corner: vec2<f32>;
    var N_2: vec3<f32>;
    var lit_2: f32;
    var albedo_2: vec3<f32>;
    var c: vec3<f32>;
    var V: vec3<f32>;
    var back: f32;
    var rim: f32;

    let _e45 = dr_crown_vert_aCard_1;
    seed = _e45.z;
    let _e48 = dr_crown_vert_aRoot_1;
    let _e52 = dr_crown_vert_vegGust((_e48.xz * 0.5f));
    g_1 = _e52;
    let _e54 = dr_crown_vert_aWarm_1;
    hgt = _e54.w;
    let _e57 = dr_crown_vert_aRoot_1;
    center = _e57;
    let _e59 = center;
    let _e61 = center;
    let _e63 = g_1;
    let _e69 = hgt;
    let _e71 = hgt;
    let _e76 = (_e61.xz + ((((dr_crown_vert_WIND * ((_e63 * 0.12f) + 0.02f)) * _e69) * _e71) / vec2(36f)));
    center.x = _e76.x;
    center.z = _e76.y;
    let _e81 = center;
    let _e82 = dr_crown_vert_global.uTime;
    let _e85 = seed;
    let _e90 = dr_crown_vert_global.uTime;
    let _e93 = seed;
    let _e100 = dr_crown_vert_global.uTime;
    let _e103 = seed;
    let _e111 = g_1;
    center = (_e81 + (vec3<f32>(sin(((_e82 * 2.7f) + (_e85 * 50f))), (sin(((_e90 * 3.1f) + (_e93 * 23f))) * 0.6f), cos(((_e100 * 2.3f) + (_e103 * 37f)))) * (0.025f + (0.04f * _e111))));
    let _e116 = dr_crown_vert_global.viewMatrix;
    let _e117 = center;
    mvPosition = (_e116 * vec4<f32>(_e117.x, _e117.y, _e117.z, 1f));
    let _e125 = dr_crown_vert_aCard_1;
    let _e127 = dr_crown_vert_global.uTime;
    let _e130 = seed;
    r = (_e125.y + (sin(((_e127 * 1.7f) + (_e130 * 12f))) * 0.08f));
    let _e139 = dr_crown_vert_position_1;
    let _e141 = dr_crown_vert_aCard_1;
    corner = (_e139.xy * _e141.x);
    let _e145 = mvPosition;
    let _e147 = mvPosition;
    let _e149 = r;
    let _e151 = r;
    let _e153 = r;
    let _e156 = r;
    let _e161 = corner;
    let _e163 = (_e147.xy + (mat2x2<f32>(vec2<f32>(cos(_e149), sin(_e151)), vec2<f32>(-(sin(_e153)), cos(_e156))) * _e161));
    mvPosition.x = _e163.x;
    mvPosition.y = _e163.y;
    let _e169 = dr_crown_vert_global.projectionMatrix;
    let _e170 = mvPosition;
    dr_crown_vert_gl_Position = (_e169 * _e170);
    let _e172 = dr_crown_vert_aNrm_1;
    N_2 = normalize(_e172.xyz);
    let _e176 = dr_crown_vert_aNrm_1;
    lit_2 = _e176.w;
    let _e179 = dr_crown_vert_global.uLeafA;
    let _e180 = dr_crown_vert_global.uLeafB;
    let _e181 = seed;
    let _e185 = dr_crown_vert_aDepth_1;
    albedo_2 = (mix(_e179, _e180, vec3(_e181)) * (1f - (_e185 * 0.45f)));
    let _e191 = albedo_2;
    let _e192 = N_2;
    let _e193 = lit_2;
    let _e194 = dr_crown_vert_aWarm_1;
    let _e197 = dr_crown_vert_vegLight(_e191, _e192, _e193, _e194.xyz, 0.45f);
    c = _e197;
    let _e199 = dr_crown_vert_global.cameraPosition;
    let _e200 = center;
    V = normalize((_e199 - _e200));
    let _e204 = V;
    let _e206 = dr_crown_vert_global.uKeyDir;
    back = pow(clamp(dot(-(_e204), _e206), 0f, 1f), 3f);
    let _e215 = N_2;
    let _e216 = V;
    rim = pow((1f - abs(dot(_e215, _e216))), 2f);
    let _e223 = c;
    let _e224 = dr_crown_vert_global.uTrans;
    let _e225 = dr_crown_vert_global.uKeyColor;
    let _e227 = dr_crown_vert_global.uKeyI;
    let _e229 = back;
    let _e232 = rim;
    let _e238 = dr_crown_vert_aDepth_1;
    let _e241 = lit_2;
    c = (_e223 + ((((((_e224 * _e225) * _e227) * ((_e229 * 0.5f) + (_e232 * 0.08f))) * (1f - _e238)) * max(_e241, 0.35f)) * 0.31830987f));
    let _e248 = dr_crown_vert_aCard_1;
    if (_e248.w > 0.5f) {
        let _e252 = dr_crown_vert_global.uBloom;
        let _e253 = N_2;
        let _e254 = lit_2;
        let _e257 = dr_crown_vert_aWarm_1;
        let _e260 = dr_crown_vert_vegLight(_e252, _e253, max(_e254, 0.6f), _e257.xyz, 0.8f);
        let _e261 = dr_crown_vert_global.uBloom;
        c = (_e260 + (_e261 * 0.18f));
    }
    let _e265 = c;
    dr_crown_vert_vCol = _e265;
    let _e266 = dr_crown_vert_uv_1;
    dr_crown_vert_vUv = _e266;
    let _e267 = dr_crown_vert_aCard_1;
    dr_crown_vert_vBloom = _e267.w;
    let _e269 = mvPosition;
    dr_crown_vert_vFogDepth = -(_e269.z);
    let _e272 = dr_crown_vert_global.cameraPosition;
    let _e273 = mvPosition;
    let _e275 = dr_crown_vert_global.viewMatrix;
    dr_crown_vert_vFogWorld = (_e272 + (_e273.xyz * mat3x3<f32>(_e275[0].xyz, _e275[1].xyz, _e275[2].xyz)));
    return;
}

fn dr_crown_vert_main(aRoot: vec3<f32>, aCard: vec4<f32>, aNrm: vec4<f32>, aWarm: vec4<f32>, aDepth: f32, position: vec3<f32>, uv: vec2<f32>) -> dr_crown_vert_VertexOutput {
    dr_crown_vert_aRoot_1 = aRoot;
    dr_crown_vert_aCard_1 = aCard;
    dr_crown_vert_aNrm_1 = aNrm;
    dr_crown_vert_aWarm_1 = aWarm;
    dr_crown_vert_aDepth_1 = aDepth;
    dr_crown_vert_position_1 = position;
    dr_crown_vert_uv_1 = uv;
    dr_crown_vert_main_1();
    let _e73 = dr_crown_vert_vFogDepth;
    let _e75 = dr_crown_vert_vFogWorld;
    let _e77 = dr_crown_vert_vCol;
    let _e79 = dr_crown_vert_vUv;
    let _e81 = dr_crown_vert_vBloom;
    let _e83 = dr_crown_vert_gl_Position;
    return dr_crown_vert_VertexOutput(_e73, _e75, _e77, _e79, _e81, _e83);
}
`},fragment:{uniforms:[{name:"fogColor",type:"vec3"},{name:"fogDensity",type:"float"},{name:"uAtmoHeight",type:"vec4"},{name:"uAtmoDroveAir",type:"vec2"},{name:"uAtmoGlow",type:"vec4"},{name:"uAtmoDir",type:"vec4"},{name:"uAtmoFar",type:"vec4"},{name:"uAtmoMist",type:"vec4"},{name:"uAtmoNoise",type:"vec4"},{name:"uAtmoTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uLeaf",type:"sampler2D"}],inputs:[{name:"vFogDepth",type:"float"},{name:"vFogWorld",type:"vec3"},{name:"vCol",type:"vec3"},{name:"vUv",type:"vec2"},{name:"vBloom",type:"float"}],outputs:[],wgsl:`fn dr_crown_frag(arg_fogColor: vec3f, arg_fogDensity: f32, arg_uAtmoHeight: vec4f, arg_uAtmoDroveAir: vec2f, arg_uAtmoGlow: vec4f, arg_uAtmoDir: vec4f, arg_uAtmoFar: vec4f, arg_uAtmoMist: vec4f, arg_uAtmoNoise: vec4f, arg_uAtmoTime: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, in_vFogDepth: f32, in_vFogWorld: vec3f, in_vCol: vec3f, in_vUv: vec2f, in_vBloom: f32) -> vec4f {
dr_crown_frag_global = dr_crown_frag_DrInputs(arg_fogColor, arg_fogDensity, arg_uAtmoHeight, arg_uAtmoDroveAir, arg_uAtmoGlow, arg_uAtmoDir, arg_uAtmoFar, arg_uAtmoMist, arg_uAtmoNoise, arg_uAtmoTime, arg_cameraPosition);
let drResult = dr_crown_frag_main(drTex0, drSampler0, in_vFogDepth, in_vFogWorld, in_vCol, in_vUv, in_vBloom);
return drResult.dr_crown_frag_drColor;
}
struct dr_crown_frag_DrInputs {
    fogColor: vec3<f32>,
    fogDensity: f32,
    uAtmoHeight: vec4<f32>,
    uAtmoDroveAir: vec2<f32>,
    uAtmoGlow: vec4<f32>,
    uAtmoDir: vec4<f32>,
    uAtmoFar: vec4<f32>,
    uAtmoMist: vec4<f32>,
    uAtmoNoise: vec4<f32>,
    uAtmoTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_crown_frag_FragmentOutput {
    dr_crown_frag_drColor: vec4<f32>,
}

var<private> dr_crown_frag_vFogDepth_1: f32;
var<private> dr_crown_frag_vFogWorld_1: vec3<f32>;
var<private> dr_crown_frag_vCol_1: vec3<f32>;
var<private> dr_crown_frag_vUv_1: vec2<f32>;
var<private> dr_crown_frag_vBloom_1: f32;
var<private> dr_crown_frag_drColor: vec4<f32>;
var<private> dr_crown_frag_global: dr_crown_frag_DrInputs;



fn dr_crown_frag_atmoHash(drTex0: texture_2d<f32>, drSampler0: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e32 = p_1;
    p_1 = fract((_e32 * vec2<f32>(233.34f, 851.73f)));
    let _e38 = p_1;
    let _e39 = p_1;
    let _e40 = p_1;
    p_1 = (_e38 + vec2(dot(_e39, (_e40 + vec2(23.45f)))));
    let _e47 = p_1;
    let _e49 = p_1;
    return fract((_e47.x * _e49.y));
}

fn dr_crown_frag_atmoNoise(drTex0: texture_2d<f32>, drSampler0: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e32 = p_3;
    i = floor(_e32);
    let _e35 = p_3;
    f = fract(_e35);
    let _e38 = f;
    let _e39 = f;
    let _e43 = f;
    f = ((_e38 * _e39) * (vec2(3f) - (2f * _e43)));
    let _e48 = i;
    let _e49 = dr_crown_frag_atmoHash(drTex0, drSampler0, _e48);
    let _e50 = i;
    let _e55 = dr_crown_frag_atmoHash(drTex0, drSampler0, (_e50 + vec2<f32>(1f, 0f)));
    let _e56 = f;
    let _e59 = i;
    let _e64 = dr_crown_frag_atmoHash(drTex0, drSampler0, (_e59 + vec2<f32>(0f, 1f)));
    let _e65 = i;
    let _e70 = dr_crown_frag_atmoHash(drTex0, drSampler0, (_e65 + vec2<f32>(1f, 1f)));
    let _e71 = f;
    let _e74 = f;
    return mix(mix(_e49, _e55, _e56.x), mix(_e64, _e70, _e71.x), _e74.y);
}

fn dr_crown_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var tx: vec4<f32>;
    var local: vec3<f32>;
    var c: vec3<f32>;
    var atmoRay: vec3<f32>;
    var atmoLen: f32;
    var atmoView: vec3<f32>;
    var atmoDepth: f32;
    var atmoMistDepth: f32 = 0f;
    var k: f32;
    var lo: f32;
    var y0_: f32;
    var y1_: f32;
    var dy: f32;
    var e0_: f32;
    var local_1: f32;
    var mean: f32;
    var q: vec2<f32>;
    var n: f32;
    var atmoTotal: f32;
    var local_2: f32;
    var fogFactor: f32;
    var atmoColor: vec3<f32>;
    var layered: vec3<f32>;
    var dist: f32;
    var h: f32;
    var local_3: f32;
    var integral: f32;
    var valley: f32;
    var depth: f32;
    var trans: vec3<f32>;
    var toward: f32;
    var mu: f32;
    var away: vec3<f32>;
    var sun: vec3<f32>;
    var glow: vec3<f32>;
    var haze: vec3<f32>;

    let _e30 = dr_crown_frag_vUv_1;
    let _e34 = dr_crown_frag_vUv_1;
    let _e37 = textureSample(drTex0, drSampler0, vec2<f32>((_e30.x * 0.5f), _e34.y));
    tx = _e37;
    let _e39 = tx;
    if (_e39.w < 0.5f) {
        discard;
    }
    let _e43 = dr_crown_frag_vCol_1;
    let _e44 = dr_crown_frag_vBloom_1;
    if (_e44 > 0.5f) {
        local = vec3(1f);
    } else {
        let _e49 = tx;
        local = (_e49.xyz * 1.45f);
    }
    let _e54 = local;
    c = (_e43 * _e54);
    let _e57 = c;
    dr_crown_frag_drColor = vec4<f32>(_e57.x, _e57.y, _e57.z, 1f);
    let _e63 = dr_crown_frag_vFogWorld_1;
    let _e64 = dr_crown_frag_global.cameraPosition;
    atmoRay = (_e63 - _e64);
    let _e67 = atmoRay;
    atmoLen = max(length(_e67), 0.0001f);
    let _e72 = atmoRay;
    let _e73 = atmoLen;
    atmoView = (_e72 / vec3(_e73));
    let _e77 = dr_crown_frag_global.fogDensity;
    let _e78 = dr_crown_frag_global.fogDensity;
    let _e80 = dr_crown_frag_vFogDepth_1;
    let _e82 = dr_crown_frag_vFogDepth_1;
    atmoDepth = (((_e77 * _e78) * _e80) * _e82);
    let _e87 = dr_crown_frag_global.uAtmoHeight;
    let _e91 = dr_crown_frag_global.uAtmoHeight;
    if ((_e87.x > 0f) && (_e91.z > 0f)) {
        {
            let _e96 = dr_crown_frag_global.uAtmoHeight;
            k = _e96.z;
            let _e101 = k;
            lo = (-1f / _e101);
            let _e104 = dr_crown_frag_global.cameraPosition;
            let _e106 = dr_crown_frag_global.uAtmoHeight;
            let _e109 = lo;
            y0_ = max((_e104.y - _e106.y), _e109);
            let _e112 = dr_crown_frag_vFogWorld_1;
            let _e114 = dr_crown_frag_global.uAtmoHeight;
            let _e117 = lo;
            y1_ = max((_e112.y - _e114.y), _e117);
            let _e120 = y1_;
            let _e121 = y0_;
            dy = (_e120 - _e121);
            let _e124 = k;
            let _e126 = y0_;
            e0_ = exp((-(_e124) * _e126));
            let _e130 = dy;
            if (abs(_e130) > 0.001f) {
                let _e134 = e0_;
                let _e135 = k;
                let _e137 = y1_;
                let _e141 = k;
                let _e142 = dy;
                local_1 = ((_e134 - exp((-(_e135) * _e137))) / (_e141 * _e142));
            } else {
                let _e145 = e0_;
                local_1 = _e145;
            }
            let _e147 = local_1;
            mean = _e147;
            let _e149 = dr_crown_frag_global.uAtmoHeight;
            let _e151 = mean;
            let _e153 = atmoLen;
            atmoMistDepth = ((_e149.x * _e151) * _e153);
            let _e155 = dr_crown_frag_global.uAtmoNoise;
            if (_e155.x > 0f) {
                {
                    let _e159 = dr_crown_frag_vFogWorld_1;
                    let _e161 = dr_crown_frag_global.uAtmoNoise;
                    let _e170 = dr_crown_frag_global.uAtmoTime;
                    q = ((_e159.xz / vec2(max(_e161.y, 1f))) + (vec2<f32>(0.031f, 0.017f) * _e170));
                    let _e174 = q;
                    let _e175 = dr_crown_frag_atmoNoise(drTex0, drSampler0, _e174);
                    let _e178 = q;
                    let _e184 = dr_crown_frag_atmoNoise(drTex0, drSampler0, ((_e178 * 2.7f) + vec2(5.3f)));
                    n = ((_e175 * 0.65f) + (_e184 * 0.35f));
                    let _e189 = atmoMistDepth;
                    let _e192 = dr_crown_frag_global.uAtmoNoise;
                    let _e194 = n;
                    atmoMistDepth = (_e189 * max(0f, (1f + (_e192.x * ((_e194 * 2f) - 1f)))));
                }
            }
            let _e203 = dr_crown_frag_global.uAtmoNoise;
            let _e205 = dr_crown_frag_global.uAtmoNoise;
            if (_e203.w > _e205.z) {
                let _e208 = atmoMistDepth;
                let _e209 = dr_crown_frag_global.uAtmoNoise;
                let _e211 = dr_crown_frag_global.uAtmoNoise;
                let _e213 = atmoLen;
                atmoMistDepth = (_e208 * smoothstep(_e209.z, _e211.w, _e213));
            }
        }
    }
    let _e216 = atmoDepth;
    let _e217 = atmoMistDepth;
    atmoTotal = (_e216 + _e217);
    let _e221 = atmoTotal;
    let _e225 = dr_crown_frag_global.uAtmoHeight;
    if (_e225.w > 0f) {
        let _e229 = dr_crown_frag_global.uAtmoHeight;
        local_2 = _e229.w;
    } else {
        local_2 = 1f;
    }
    let _e233 = local_2;
    fogFactor = ((1f - exp(-(_e221))) * _e233);
    let _e236 = dr_crown_frag_global.fogColor;
    atmoColor = _e236;
    let _e238 = dr_crown_frag_global.uAtmoMist;
    let _e242 = atmoTotal;
    if ((_e238.w > 0f) && (_e242 > 0.00001f)) {
        let _e246 = dr_crown_frag_global.fogColor;
        let _e247 = dr_crown_frag_global.uAtmoMist;
        let _e249 = atmoMistDepth;
        let _e250 = atmoTotal;
        atmoColor = mix(_e246, _e247.xyz, vec3((_e249 / _e250)));
    }
    let _e254 = dr_crown_frag_global.uAtmoFar;
    if (_e254.w > 0f) {
        let _e258 = atmoColor;
        let _e259 = dr_crown_frag_global.uAtmoFar;
        let _e261 = atmoLen;
        let _e262 = dr_crown_frag_global.uAtmoFar;
        atmoColor = mix(_e258, _e259.xyz, vec3(clamp((_e261 / _e262.w), 0f, 1f)));
    }
    let _e270 = dr_crown_frag_global.uAtmoGlow;
    if (_e270.w > 0f) {
        let _e274 = atmoColor;
        let _e275 = dr_crown_frag_global.uAtmoGlow;
        let _e277 = dr_crown_frag_global.uAtmoGlow;
        let _e279 = atmoView;
        let _e280 = dr_crown_frag_global.uAtmoDir;
        let _e285 = dr_crown_frag_global.uAtmoDir;
        atmoColor = (_e274 + (_e275.xyz * (_e277.w * pow(max(dot(_e279, _e280.xyz), 0f), max(_e285.w, 1f)))));
    }
    let _e293 = dr_crown_frag_drColor;
    let _e295 = atmoColor;
    let _e296 = fogFactor;
    layered = mix(_e293.xyz, _e295, vec3(_e296));
    let _e300 = dr_crown_frag_global.uAtmoDroveAir;
    if (_e300.x > 0f) {
        {
            let _e304 = atmoLen;
            dist = (_e304 * 2.2f);
            let _e308 = dr_crown_frag_vFogWorld_1;
            let _e310 = dr_crown_frag_global.cameraPosition;
            h = max((((_e308.y - _e310.y) * 2.2f) / 19f), -40f);
            let _e321 = h;
            if (abs(_e321) < 0.001f) {
                let _e326 = h;
                local_3 = (1f - (_e326 * 0.5f));
            } else {
                let _e331 = h;
                let _e335 = h;
                local_3 = ((1f - exp(-(_e331))) / _e335);
            }
            let _e338 = local_3;
            integral = _e338;
            let _e341 = dr_crown_frag_global.cameraPosition;
            let _e354 = dist;
            let _e356 = integral;
            valley = (((0.0021f * exp(min((-(((_e341.y * 2.2f) + 33f)) / 19f), 2.2f))) * _e354) * _e356);
            let _e360 = dist;
            let _e366 = valley;
            let _e369 = dist;
            depth = ((0.00021f * max((_e360 - 35f), 0f)) + (_e366 * smoothstep(20f, 220f, _e369)));
            let _e382 = depth;
            trans = exp((vec3<f32>(-0.9f, -1f, -1.16f) * _e382));
            let _e386 = atmoView;
            let _e393 = dr_crown_frag_global.uAtmoDir;
            toward = max(dot(normalize((_e386.xz + vec2<f32>(0.00001f, 0f))), normalize(_e393.xz)), 0f);
            let _e400 = atmoView;
            let _e401 = dr_crown_frag_global.uAtmoDir;
            mu = max(dot(_e400, _e401.xyz), 0f);
            let _e415 = dr_crown_frag_global.uAtmoDroveAir;
            away = mix(vec3<f32>(0.3564f, 0.3372f, 0.4125f), vec3<f32>(0.6314f, 0.6157f, 0.6745f), vec3(_e415.y));
            let _e428 = dr_crown_frag_global.uAtmoDroveAir;
            sun = mix(vec3<f32>(0.8228f, 0.3467f, 0.1384f), vec3<f32>(0.9176f, 0.6235f, 0.4078f), vec3(_e428.y));
            let _e441 = dr_crown_frag_global.uAtmoDroveAir;
            glow = mix(vec3<f32>(1f, 0.3813f, 0.0865f), vec3<f32>(1f, 0.651f, 0.3255f), vec3(_e441.y));
            let _e446 = away;
            let _e447 = sun;
            let _e448 = toward;
            let _e453 = glow;
            let _e457 = mu;
            let _e462 = mu;
            haze = (mix(_e446, _e447, vec3(pow(_e448, 3f))) + ((_e453 * 1.15f) * ((0.2f * pow(_e457, 7f)) + (0.45f * pow(_e462, 48f)))));
            let _e470 = layered;
            let _e471 = dr_crown_frag_drColor;
            let _e473 = trans;
            let _e475 = haze;
            let _e477 = trans;
            let _e482 = dr_crown_frag_global.uAtmoDroveAir;
            layered = mix(_e470, ((_e471.xyz * _e473) + (_e475 * (vec3(1f) - _e477))), vec3(_e482.x));
        }
    }
    let _e486 = dr_crown_frag_drColor;
    let _e488 = layered;
    dr_crown_frag_drColor.x = _e488.x;
    dr_crown_frag_drColor.y = _e488.y;
    dr_crown_frag_drColor.z = _e488.z;
    return;
}

fn dr_crown_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vFogDepth: f32, vFogWorld: vec3<f32>, vCol: vec3<f32>, vUv: vec2<f32>, vBloom: f32) -> dr_crown_frag_FragmentOutput {
    dr_crown_frag_vFogDepth_1 = vFogDepth;
    dr_crown_frag_vFogWorld_1 = vFogWorld;
    dr_crown_frag_vCol_1 = vCol;
    dr_crown_frag_vUv_1 = vUv;
    dr_crown_frag_vBloom_1 = vBloom;
    dr_crown_frag_main_1(drTex0, drSampler0);
    let _e49 = dr_crown_frag_drColor;
    return dr_crown_frag_FragmentOutput(_e49);
}
`}},"1leqhzw.1k8ieky":{name:"conifer",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWindAttention",type:"vec3"},{name:"uHemiSky",type:"vec3"},{name:"uHemiGround",type:"vec3"},{name:"uHemiI",type:"float"},{name:"uKeyColor",type:"vec3"},{name:"uKeyI",type:"float"},{name:"uKeyDir",type:"vec3"},{name:"uAmbient",type:"float"},{name:"uBody",type:"vec3"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"},{name:"instanceMatrix",type:"mat4"}],textures:[],inputs:[{name:"instanceColor",type:"vec3"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"}],outputs:[{name:"vFogDepth",type:"float",read:"dr_conifer_vertResult.dr_conifer_vert_vFogDepth"},{name:"vFogWorld",type:"vec3",read:"dr_conifer_vertResult.dr_conifer_vert_vFogWorld"},{name:"vCol",type:"vec3",read:"dr_conifer_vertResult.dr_conifer_vert_vCol"}],wgsl:`fn dr_conifer_vert(arg_uTime: f32, arg_uWindAttention: vec3f, arg_uHemiSky: vec3f, arg_uHemiGround: vec3f, arg_uHemiI: f32, arg_uKeyColor: vec3f, arg_uKeyI: f32, arg_uKeyDir: vec3f, arg_uAmbient: f32, arg_uBody: vec3f, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, arg_instanceMatrix: mat4x4f, in_instanceColor: vec3f, in_position: vec3f, in_normal: vec3f) -> vec4f {
dr_conifer_vert_global = dr_conifer_vert_DrInputs(arg_uTime, arg_uWindAttention, arg_uHemiSky, arg_uHemiGround, arg_uHemiI, arg_uKeyColor, arg_uKeyI, arg_uKeyDir, arg_uAmbient, arg_uBody, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition, arg_instanceMatrix);
dr_conifer_vertResult = dr_conifer_vert_main(in_instanceColor, in_position, in_normal);
return dr_conifer_vertResult.dr_conifer_vert_gl_Position;
}
var<private> dr_conifer_vertResult: dr_conifer_vert_VertexOutput;
struct dr_conifer_vert_DrInputs {
    uTime: f32,
    uWindAttention: vec3<f32>,
    uHemiSky: vec3<f32>,
    uHemiGround: vec3<f32>,
    uHemiI: f32,
    uKeyColor: vec3<f32>,
    uKeyI: f32,
    uKeyDir: vec3<f32>,
    uAmbient: f32,
    uBody: vec3<f32>,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
    instanceMatrix: mat4x4<f32>,
}

struct dr_conifer_vert_VertexOutput {
    dr_conifer_vert_vFogDepth: f32,
    dr_conifer_vert_vFogWorld: vec3<f32>,
    dr_conifer_vert_vCol: vec3<f32>,
    dr_conifer_vert_gl_Position: vec4<f32>,
}

const dr_conifer_vert_WIND: vec2<f32> = vec2<f32>(0.83f, 0.55f);

var<private> dr_conifer_vert_instanceColor_1: vec3<f32>;
var<private> dr_conifer_vert_position_1: vec3<f32>;
var<private> dr_conifer_vert_normal_1: vec3<f32>;
var<private> dr_conifer_vert_vFogDepth: f32;
var<private> dr_conifer_vert_vFogWorld: vec3<f32>;
var<private> dr_conifer_vert_vCol: vec3<f32>;
var<private> dr_conifer_vert_global: dr_conifer_vert_DrInputs;
var<private> dr_conifer_vert_gl_Position: vec4<f32>;

fn dr_conifer_vert_vegGust(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var a: f32;
    var b: f32;
    var g: f32;

    p_1 = p;
    let _e39 = p_1;
    a = dot(_e39, dr_conifer_vert_WIND);
    let _e42 = p_1;
    b = dot(_e42, vec2<f32>(-0.55f, 0.83f));
    let _e53 = a;
    let _e56 = dr_conifer_vert_global.uTime;
    let _e60 = b;
    let _e70 = a;
    let _e73 = dr_conifer_vert_global.uTime;
    let _e77 = b;
    g = ((sin((((_e53 * 0.12f) - (_e56 * 1.35f)) + (sin((_e60 * 0.05f)) * 1.5f))) * 0.62f) + (sin((((_e70 * 0.31f) - (_e73 * 2.3f)) + (_e77 * 0.09f))) * 0.38f));
    let _e86 = g;
    return ((_e86 * 0.5f) + 0.5f);
}

fn dr_conifer_vert_vegLight(albedo: vec3<f32>, N: vec3<f32>, lit: f32, warm: vec3<f32>, wrapK: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var N_1: vec3<f32>;
    var lit_1: f32;
    var warm_1: vec3<f32>;
    var wrapK_1: f32;
    var ndl: f32;
    var w: f32;
    var hemi: vec3<f32>;

    albedo_1 = albedo;
    N_1 = N;
    lit_1 = lit;
    warm_1 = warm;
    wrapK_1 = wrapK;
    let _e47 = N_1;
    let _e48 = dr_conifer_vert_global.uKeyDir;
    ndl = dot(_e47, _e48);
    let _e51 = ndl;
    let _e52 = wrapK_1;
    let _e55 = wrapK_1;
    w = clamp(((_e51 + _e52) / (1f + _e55)), 0f, 1f);
    let _e62 = dr_conifer_vert_global.uHemiGround;
    let _e63 = dr_conifer_vert_global.uHemiSky;
    let _e64 = N_1;
    let _e72 = dr_conifer_vert_global.uHemiI;
    let _e74 = dr_conifer_vert_global.uAmbient;
    hemi = ((mix(_e62, _e63, vec3(((_e64.y * 0.5f) + 0.5f))) * _e72) * _e74);
    let _e77 = albedo_1;
    let _e78 = hemi;
    let _e79 = dr_conifer_vert_global.uKeyColor;
    let _e80 = dr_conifer_vert_global.uKeyI;
    let _e82 = w;
    let _e84 = lit_1;
    let _e89 = warm_1;
    return (_e77 * (((_e78 + (((_e79 * _e80) * _e82) * _e84)) * 0.31830987f) + _e89));
}

fn dr_conifer_vert_main_1() {
    var wp: vec4<f32>;
    var sway: f32;
    var g_1: f32;
    var N_2: vec3<f32>;
    var tone: vec3<f32> = vec3(1f);
    var albedo_2: vec3<f32>;
    var c: vec3<f32>;
    var V: vec3<f32>;
    var rim: f32;
    var mvPosition: vec4<f32>;

    let _e37 = dr_conifer_vert_global.modelMatrix;
    let _e38 = dr_conifer_vert_global.instanceMatrix;
    let _e40 = dr_conifer_vert_position_1;
    wp = ((_e37 * _e38) * vec4<f32>(_e40.x, _e40.y, _e40.z, 1f));
    let _e48 = dr_conifer_vert_position_1;
    sway = max(_e48.y, 0f);
    let _e53 = wp;
    let _e57 = dr_conifer_vert_vegGust((_e53.xz * 0.3f));
    g_1 = _e57;
    let _e59 = wp;
    let _e61 = wp;
    let _e63 = g_1;
    let _e69 = sway;
    let _e71 = sway;
    let _e73 = (_e61.xz + (((dr_conifer_vert_WIND * ((_e63 * 0.35f) + 0.05f)) * _e69) * _e71));
    wp.x = _e73.x;
    wp.z = _e73.y;
    let _e78 = dr_conifer_vert_global.modelMatrix;
    let _e88 = dr_conifer_vert_global.instanceMatrix;
    let _e99 = dr_conifer_vert_normal_1;
    N_2 = normalize(((mat3x3<f32>(_e78[0].xyz, _e78[1].xyz, _e78[2].xyz) * mat3x3<f32>(_e88[0].xyz, _e88[1].xyz, _e88[2].xyz)) * _e99));
    let _e106 = dr_conifer_vert_instanceColor_1;
    tone = _e106;
    let _e107 = dr_conifer_vert_global.uBody;
    let _e108 = tone;
    let _e115 = dr_conifer_vert_position_1;
    albedo_2 = ((_e107 * _e108) * mix(0.5f, 1f, smoothstep(-0.2f, 0.6f, _e115.y)));
    let _e121 = albedo_2;
    let _e122 = N_2;
    let _e127 = dr_conifer_vert_vegLight(_e121, _e122, 1f, vec3(0f), 0.2f);
    c = _e127;
    let _e129 = dr_conifer_vert_global.cameraPosition;
    let _e130 = wp;
    V = normalize((_e129 - _e130.xyz));
    let _e136 = N_2;
    let _e137 = V;
    let _e143 = N_2;
    let _e144 = dr_conifer_vert_global.uKeyDir;
    rim = (pow((1f - abs(dot(_e136, _e137))), 3f) * max((dot(_e143, _e144) + 0.3f), 0f));
    let _e152 = c;
    let _e153 = dr_conifer_vert_global.uKeyColor;
    let _e154 = dr_conifer_vert_global.uKeyI;
    let _e156 = rim;
    c = (_e152 + (((_e153 * _e154) * _e156) * 0.03f));
    let _e161 = c;
    dr_conifer_vert_vCol = _e161;
    let _e162 = dr_conifer_vert_global.viewMatrix;
    let _e163 = wp;
    mvPosition = (_e162 * _e163);
    let _e167 = dr_conifer_vert_global.projectionMatrix;
    let _e168 = mvPosition;
    dr_conifer_vert_gl_Position = (_e167 * _e168);
    let _e170 = mvPosition;
    dr_conifer_vert_vFogDepth = -(_e170.z);
    let _e173 = dr_conifer_vert_global.cameraPosition;
    let _e174 = mvPosition;
    let _e176 = dr_conifer_vert_global.viewMatrix;
    dr_conifer_vert_vFogWorld = (_e173 + (_e174.xyz * mat3x3<f32>(_e176[0].xyz, _e176[1].xyz, _e176[2].xyz)));
    return;
}

fn dr_conifer_vert_main(instanceColor: vec3<f32>, position: vec3<f32>, normal: vec3<f32>) -> dr_conifer_vert_VertexOutput {
    dr_conifer_vert_instanceColor_1 = instanceColor;
    dr_conifer_vert_position_1 = position;
    dr_conifer_vert_normal_1 = normal;
    dr_conifer_vert_main_1();
    let _e51 = dr_conifer_vert_vFogDepth;
    let _e53 = dr_conifer_vert_vFogWorld;
    let _e55 = dr_conifer_vert_vCol;
    let _e57 = dr_conifer_vert_gl_Position;
    return dr_conifer_vert_VertexOutput(_e51, _e53, _e55, _e57);
}
`},fragment:{uniforms:[{name:"fogColor",type:"vec3"},{name:"fogDensity",type:"float"},{name:"uAtmoHeight",type:"vec4"},{name:"uAtmoDroveAir",type:"vec2"},{name:"uAtmoGlow",type:"vec4"},{name:"uAtmoDir",type:"vec4"},{name:"uAtmoFar",type:"vec4"},{name:"uAtmoMist",type:"vec4"},{name:"uAtmoNoise",type:"vec4"},{name:"uAtmoTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vFogDepth",type:"float"},{name:"vFogWorld",type:"vec3"},{name:"vCol",type:"vec3"}],outputs:[],wgsl:`fn dr_conifer_frag(arg_fogColor: vec3f, arg_fogDensity: f32, arg_uAtmoHeight: vec4f, arg_uAtmoDroveAir: vec2f, arg_uAtmoGlow: vec4f, arg_uAtmoDir: vec4f, arg_uAtmoFar: vec4f, arg_uAtmoMist: vec4f, arg_uAtmoNoise: vec4f, arg_uAtmoTime: f32, arg_cameraPosition: vec3f, in_vFogDepth: f32, in_vFogWorld: vec3f, in_vCol: vec3f) -> vec4f {
dr_conifer_frag_global = dr_conifer_frag_DrInputs(arg_fogColor, arg_fogDensity, arg_uAtmoHeight, arg_uAtmoDroveAir, arg_uAtmoGlow, arg_uAtmoDir, arg_uAtmoFar, arg_uAtmoMist, arg_uAtmoNoise, arg_uAtmoTime, arg_cameraPosition);
let drResult = dr_conifer_frag_main(in_vFogDepth, in_vFogWorld, in_vCol);
return drResult.dr_conifer_frag_drColor;
}
struct dr_conifer_frag_DrInputs {
    fogColor: vec3<f32>,
    fogDensity: f32,
    uAtmoHeight: vec4<f32>,
    uAtmoDroveAir: vec2<f32>,
    uAtmoGlow: vec4<f32>,
    uAtmoDir: vec4<f32>,
    uAtmoFar: vec4<f32>,
    uAtmoMist: vec4<f32>,
    uAtmoNoise: vec4<f32>,
    uAtmoTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_conifer_frag_FragmentOutput {
    dr_conifer_frag_drColor: vec4<f32>,
}

var<private> dr_conifer_frag_vFogDepth_1: f32;
var<private> dr_conifer_frag_vFogWorld_1: vec3<f32>;
var<private> dr_conifer_frag_vCol_1: vec3<f32>;
var<private> dr_conifer_frag_drColor: vec4<f32>;
var<private> dr_conifer_frag_global: dr_conifer_frag_DrInputs;

fn dr_conifer_frag_atmoHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e28 = p_1;
    p_1 = fract((_e28 * vec2<f32>(233.34f, 851.73f)));
    let _e34 = p_1;
    let _e35 = p_1;
    let _e36 = p_1;
    p_1 = (_e34 + vec2(dot(_e35, (_e36 + vec2(23.45f)))));
    let _e43 = p_1;
    let _e45 = p_1;
    return fract((_e43.x * _e45.y));
}

fn dr_conifer_frag_atmoNoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e28 = p_3;
    i = floor(_e28);
    let _e31 = p_3;
    f = fract(_e31);
    let _e34 = f;
    let _e35 = f;
    let _e39 = f;
    f = ((_e34 * _e35) * (vec2(3f) - (2f * _e39)));
    let _e44 = i;
    let _e45 = dr_conifer_frag_atmoHash(_e44);
    let _e46 = i;
    let _e51 = dr_conifer_frag_atmoHash((_e46 + vec2<f32>(1f, 0f)));
    let _e52 = f;
    let _e55 = i;
    let _e60 = dr_conifer_frag_atmoHash((_e55 + vec2<f32>(0f, 1f)));
    let _e61 = i;
    let _e66 = dr_conifer_frag_atmoHash((_e61 + vec2<f32>(1f, 1f)));
    let _e67 = f;
    let _e70 = f;
    return mix(mix(_e45, _e51, _e52.x), mix(_e60, _e66, _e67.x), _e70.y);
}

fn dr_conifer_frag_main_1() {
    var atmoRay: vec3<f32>;
    var atmoLen: f32;
    var atmoView: vec3<f32>;
    var atmoDepth: f32;
    var atmoMistDepth: f32 = 0f;
    var k: f32;
    var lo: f32;
    var y0_: f32;
    var y1_: f32;
    var dy: f32;
    var e0_: f32;
    var local: f32;
    var mean: f32;
    var q: vec2<f32>;
    var n: f32;
    var atmoTotal: f32;
    var local_1: f32;
    var fogFactor: f32;
    var atmoColor: vec3<f32>;
    var layered: vec3<f32>;
    var dist: f32;
    var h: f32;
    var local_2: f32;
    var integral: f32;
    var valley: f32;
    var depth: f32;
    var trans: vec3<f32>;
    var toward: f32;
    var mu: f32;
    var away: vec3<f32>;
    var sun: vec3<f32>;
    var glow: vec3<f32>;
    var haze: vec3<f32>;

    let _e26 = dr_conifer_frag_vCol_1;
    dr_conifer_frag_drColor = vec4<f32>(_e26.x, _e26.y, _e26.z, 1f);
    let _e32 = dr_conifer_frag_vFogWorld_1;
    let _e33 = dr_conifer_frag_global.cameraPosition;
    atmoRay = (_e32 - _e33);
    let _e36 = atmoRay;
    atmoLen = max(length(_e36), 0.0001f);
    let _e41 = atmoRay;
    let _e42 = atmoLen;
    atmoView = (_e41 / vec3(_e42));
    let _e46 = dr_conifer_frag_global.fogDensity;
    let _e47 = dr_conifer_frag_global.fogDensity;
    let _e49 = dr_conifer_frag_vFogDepth_1;
    let _e51 = dr_conifer_frag_vFogDepth_1;
    atmoDepth = (((_e46 * _e47) * _e49) * _e51);
    let _e56 = dr_conifer_frag_global.uAtmoHeight;
    let _e60 = dr_conifer_frag_global.uAtmoHeight;
    if ((_e56.x > 0f) && (_e60.z > 0f)) {
        {
            let _e65 = dr_conifer_frag_global.uAtmoHeight;
            k = _e65.z;
            let _e70 = k;
            lo = (-1f / _e70);
            let _e73 = dr_conifer_frag_global.cameraPosition;
            let _e75 = dr_conifer_frag_global.uAtmoHeight;
            let _e78 = lo;
            y0_ = max((_e73.y - _e75.y), _e78);
            let _e81 = dr_conifer_frag_vFogWorld_1;
            let _e83 = dr_conifer_frag_global.uAtmoHeight;
            let _e86 = lo;
            y1_ = max((_e81.y - _e83.y), _e86);
            let _e89 = y1_;
            let _e90 = y0_;
            dy = (_e89 - _e90);
            let _e93 = k;
            let _e95 = y0_;
            e0_ = exp((-(_e93) * _e95));
            let _e99 = dy;
            if (abs(_e99) > 0.001f) {
                let _e103 = e0_;
                let _e104 = k;
                let _e106 = y1_;
                let _e110 = k;
                let _e111 = dy;
                local = ((_e103 - exp((-(_e104) * _e106))) / (_e110 * _e111));
            } else {
                let _e114 = e0_;
                local = _e114;
            }
            let _e116 = local;
            mean = _e116;
            let _e118 = dr_conifer_frag_global.uAtmoHeight;
            let _e120 = mean;
            let _e122 = atmoLen;
            atmoMistDepth = ((_e118.x * _e120) * _e122);
            let _e124 = dr_conifer_frag_global.uAtmoNoise;
            if (_e124.x > 0f) {
                {
                    let _e128 = dr_conifer_frag_vFogWorld_1;
                    let _e130 = dr_conifer_frag_global.uAtmoNoise;
                    let _e139 = dr_conifer_frag_global.uAtmoTime;
                    q = ((_e128.xz / vec2(max(_e130.y, 1f))) + (vec2<f32>(0.031f, 0.017f) * _e139));
                    let _e143 = q;
                    let _e144 = dr_conifer_frag_atmoNoise(_e143);
                    let _e147 = q;
                    let _e153 = dr_conifer_frag_atmoNoise(((_e147 * 2.7f) + vec2(5.3f)));
                    n = ((_e144 * 0.65f) + (_e153 * 0.35f));
                    let _e158 = atmoMistDepth;
                    let _e161 = dr_conifer_frag_global.uAtmoNoise;
                    let _e163 = n;
                    atmoMistDepth = (_e158 * max(0f, (1f + (_e161.x * ((_e163 * 2f) - 1f)))));
                }
            }
            let _e172 = dr_conifer_frag_global.uAtmoNoise;
            let _e174 = dr_conifer_frag_global.uAtmoNoise;
            if (_e172.w > _e174.z) {
                let _e177 = atmoMistDepth;
                let _e178 = dr_conifer_frag_global.uAtmoNoise;
                let _e180 = dr_conifer_frag_global.uAtmoNoise;
                let _e182 = atmoLen;
                atmoMistDepth = (_e177 * smoothstep(_e178.z, _e180.w, _e182));
            }
        }
    }
    let _e185 = atmoDepth;
    let _e186 = atmoMistDepth;
    atmoTotal = (_e185 + _e186);
    let _e190 = atmoTotal;
    let _e194 = dr_conifer_frag_global.uAtmoHeight;
    if (_e194.w > 0f) {
        let _e198 = dr_conifer_frag_global.uAtmoHeight;
        local_1 = _e198.w;
    } else {
        local_1 = 1f;
    }
    let _e202 = local_1;
    fogFactor = ((1f - exp(-(_e190))) * _e202);
    let _e205 = dr_conifer_frag_global.fogColor;
    atmoColor = _e205;
    let _e207 = dr_conifer_frag_global.uAtmoMist;
    let _e211 = atmoTotal;
    if ((_e207.w > 0f) && (_e211 > 0.00001f)) {
        let _e215 = dr_conifer_frag_global.fogColor;
        let _e216 = dr_conifer_frag_global.uAtmoMist;
        let _e218 = atmoMistDepth;
        let _e219 = atmoTotal;
        atmoColor = mix(_e215, _e216.xyz, vec3((_e218 / _e219)));
    }
    let _e223 = dr_conifer_frag_global.uAtmoFar;
    if (_e223.w > 0f) {
        let _e227 = atmoColor;
        let _e228 = dr_conifer_frag_global.uAtmoFar;
        let _e230 = atmoLen;
        let _e231 = dr_conifer_frag_global.uAtmoFar;
        atmoColor = mix(_e227, _e228.xyz, vec3(clamp((_e230 / _e231.w), 0f, 1f)));
    }
    let _e239 = dr_conifer_frag_global.uAtmoGlow;
    if (_e239.w > 0f) {
        let _e243 = atmoColor;
        let _e244 = dr_conifer_frag_global.uAtmoGlow;
        let _e246 = dr_conifer_frag_global.uAtmoGlow;
        let _e248 = atmoView;
        let _e249 = dr_conifer_frag_global.uAtmoDir;
        let _e254 = dr_conifer_frag_global.uAtmoDir;
        atmoColor = (_e243 + (_e244.xyz * (_e246.w * pow(max(dot(_e248, _e249.xyz), 0f), max(_e254.w, 1f)))));
    }
    let _e262 = dr_conifer_frag_drColor;
    let _e264 = atmoColor;
    let _e265 = fogFactor;
    layered = mix(_e262.xyz, _e264, vec3(_e265));
    let _e269 = dr_conifer_frag_global.uAtmoDroveAir;
    if (_e269.x > 0f) {
        {
            let _e273 = atmoLen;
            dist = (_e273 * 2.2f);
            let _e277 = dr_conifer_frag_vFogWorld_1;
            let _e279 = dr_conifer_frag_global.cameraPosition;
            h = max((((_e277.y - _e279.y) * 2.2f) / 19f), -40f);
            let _e290 = h;
            if (abs(_e290) < 0.001f) {
                let _e295 = h;
                local_2 = (1f - (_e295 * 0.5f));
            } else {
                let _e300 = h;
                let _e304 = h;
                local_2 = ((1f - exp(-(_e300))) / _e304);
            }
            let _e307 = local_2;
            integral = _e307;
            let _e310 = dr_conifer_frag_global.cameraPosition;
            let _e323 = dist;
            let _e325 = integral;
            valley = (((0.0021f * exp(min((-(((_e310.y * 2.2f) + 33f)) / 19f), 2.2f))) * _e323) * _e325);
            let _e329 = dist;
            let _e335 = valley;
            let _e338 = dist;
            depth = ((0.00021f * max((_e329 - 35f), 0f)) + (_e335 * smoothstep(20f, 220f, _e338)));
            let _e351 = depth;
            trans = exp((vec3<f32>(-0.9f, -1f, -1.16f) * _e351));
            let _e355 = atmoView;
            let _e362 = dr_conifer_frag_global.uAtmoDir;
            toward = max(dot(normalize((_e355.xz + vec2<f32>(0.00001f, 0f))), normalize(_e362.xz)), 0f);
            let _e369 = atmoView;
            let _e370 = dr_conifer_frag_global.uAtmoDir;
            mu = max(dot(_e369, _e370.xyz), 0f);
            let _e384 = dr_conifer_frag_global.uAtmoDroveAir;
            away = mix(vec3<f32>(0.3564f, 0.3372f, 0.4125f), vec3<f32>(0.6314f, 0.6157f, 0.6745f), vec3(_e384.y));
            let _e397 = dr_conifer_frag_global.uAtmoDroveAir;
            sun = mix(vec3<f32>(0.8228f, 0.3467f, 0.1384f), vec3<f32>(0.9176f, 0.6235f, 0.4078f), vec3(_e397.y));
            let _e410 = dr_conifer_frag_global.uAtmoDroveAir;
            glow = mix(vec3<f32>(1f, 0.3813f, 0.0865f), vec3<f32>(1f, 0.651f, 0.3255f), vec3(_e410.y));
            let _e415 = away;
            let _e416 = sun;
            let _e417 = toward;
            let _e422 = glow;
            let _e426 = mu;
            let _e431 = mu;
            haze = (mix(_e415, _e416, vec3(pow(_e417, 3f))) + ((_e422 * 1.15f) * ((0.2f * pow(_e426, 7f)) + (0.45f * pow(_e431, 48f)))));
            let _e439 = layered;
            let _e440 = dr_conifer_frag_drColor;
            let _e442 = trans;
            let _e444 = haze;
            let _e446 = trans;
            let _e451 = dr_conifer_frag_global.uAtmoDroveAir;
            layered = mix(_e439, ((_e440.xyz * _e442) + (_e444 * (vec3(1f) - _e446))), vec3(_e451.x));
        }
    }
    let _e455 = dr_conifer_frag_drColor;
    let _e457 = layered;
    dr_conifer_frag_drColor.x = _e457.x;
    dr_conifer_frag_drColor.y = _e457.y;
    dr_conifer_frag_drColor.z = _e457.z;
    return;
}

fn dr_conifer_frag_main(vFogDepth: f32, vFogWorld: vec3<f32>, vCol: vec3<f32>) -> dr_conifer_frag_FragmentOutput {
    dr_conifer_frag_vFogDepth_1 = vFogDepth;
    dr_conifer_frag_vFogWorld_1 = vFogWorld;
    dr_conifer_frag_vCol_1 = vCol;
    dr_conifer_frag_main_1();
    let _e37 = dr_conifer_frag_drColor;
    return dr_conifer_frag_FragmentOutput(_e37);
}
`}},"1leqhzw.1k8ieky.instanced":{name:"conifer",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWindAttention",type:"vec3"},{name:"uHemiSky",type:"vec3"},{name:"uHemiGround",type:"vec3"},{name:"uHemiI",type:"float"},{name:"uKeyColor",type:"vec3"},{name:"uKeyI",type:"float"},{name:"uKeyDir",type:"vec3"},{name:"uAmbient",type:"float"},{name:"uBody",type:"vec3"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"},{name:"instanceMatrix",type:"mat4"}],textures:[],inputs:[{name:"instanceColor",type:"vec3"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"}],outputs:[{name:"vFogDepth",type:"float",read:"dr_conifer_vertResult.dr_conifer_vert_vFogDepth"},{name:"vFogWorld",type:"vec3",read:"dr_conifer_vertResult.dr_conifer_vert_vFogWorld"},{name:"vCol",type:"vec3",read:"dr_conifer_vertResult.dr_conifer_vert_vCol"}],wgsl:`fn dr_conifer_vert(arg_uTime: f32, arg_uWindAttention: vec3f, arg_uHemiSky: vec3f, arg_uHemiGround: vec3f, arg_uHemiI: f32, arg_uKeyColor: vec3f, arg_uKeyI: f32, arg_uKeyDir: vec3f, arg_uAmbient: f32, arg_uBody: vec3f, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, arg_instanceMatrix: mat4x4f, in_instanceColor: vec3f, in_position: vec3f, in_normal: vec3f) -> vec4f {
dr_conifer_vert_global = dr_conifer_vert_DrInputs(arg_uTime, arg_uWindAttention, arg_uHemiSky, arg_uHemiGround, arg_uHemiI, arg_uKeyColor, arg_uKeyI, arg_uKeyDir, arg_uAmbient, arg_uBody, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition, arg_instanceMatrix);
dr_conifer_vertResult = dr_conifer_vert_main(in_instanceColor, in_position, in_normal);
return dr_conifer_vertResult.dr_conifer_vert_gl_Position;
}
var<private> dr_conifer_vertResult: dr_conifer_vert_VertexOutput;
struct dr_conifer_vert_DrInputs {
    uTime: f32,
    uWindAttention: vec3<f32>,
    uHemiSky: vec3<f32>,
    uHemiGround: vec3<f32>,
    uHemiI: f32,
    uKeyColor: vec3<f32>,
    uKeyI: f32,
    uKeyDir: vec3<f32>,
    uAmbient: f32,
    uBody: vec3<f32>,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
    instanceMatrix: mat4x4<f32>,
}

struct dr_conifer_vert_VertexOutput {
    dr_conifer_vert_vFogDepth: f32,
    dr_conifer_vert_vFogWorld: vec3<f32>,
    dr_conifer_vert_vCol: vec3<f32>,
    dr_conifer_vert_gl_Position: vec4<f32>,
}

const dr_conifer_vert_WIND: vec2<f32> = vec2<f32>(0.83f, 0.55f);

var<private> dr_conifer_vert_instanceColor_1: vec3<f32>;
var<private> dr_conifer_vert_position_1: vec3<f32>;
var<private> dr_conifer_vert_normal_1: vec3<f32>;
var<private> dr_conifer_vert_vFogDepth: f32;
var<private> dr_conifer_vert_vFogWorld: vec3<f32>;
var<private> dr_conifer_vert_vCol: vec3<f32>;
var<private> dr_conifer_vert_global: dr_conifer_vert_DrInputs;
var<private> dr_conifer_vert_gl_Position: vec4<f32>;

fn dr_conifer_vert_vegGust(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var a: f32;
    var b: f32;
    var g: f32;

    p_1 = p;
    let _e39 = p_1;
    a = dot(_e39, dr_conifer_vert_WIND);
    let _e42 = p_1;
    b = dot(_e42, vec2<f32>(-0.55f, 0.83f));
    let _e53 = a;
    let _e56 = dr_conifer_vert_global.uTime;
    let _e60 = b;
    let _e70 = a;
    let _e73 = dr_conifer_vert_global.uTime;
    let _e77 = b;
    g = ((sin((((_e53 * 0.12f) - (_e56 * 1.35f)) + (sin((_e60 * 0.05f)) * 1.5f))) * 0.62f) + (sin((((_e70 * 0.31f) - (_e73 * 2.3f)) + (_e77 * 0.09f))) * 0.38f));
    let _e86 = g;
    return ((_e86 * 0.5f) + 0.5f);
}

fn dr_conifer_vert_vegLight(albedo: vec3<f32>, N: vec3<f32>, lit: f32, warm: vec3<f32>, wrapK: f32) -> vec3<f32> {
    var albedo_1: vec3<f32>;
    var N_1: vec3<f32>;
    var lit_1: f32;
    var warm_1: vec3<f32>;
    var wrapK_1: f32;
    var ndl: f32;
    var w: f32;
    var hemi: vec3<f32>;

    albedo_1 = albedo;
    N_1 = N;
    lit_1 = lit;
    warm_1 = warm;
    wrapK_1 = wrapK;
    let _e47 = N_1;
    let _e48 = dr_conifer_vert_global.uKeyDir;
    ndl = dot(_e47, _e48);
    let _e51 = ndl;
    let _e52 = wrapK_1;
    let _e55 = wrapK_1;
    w = clamp(((_e51 + _e52) / (1f + _e55)), 0f, 1f);
    let _e62 = dr_conifer_vert_global.uHemiGround;
    let _e63 = dr_conifer_vert_global.uHemiSky;
    let _e64 = N_1;
    let _e72 = dr_conifer_vert_global.uHemiI;
    let _e74 = dr_conifer_vert_global.uAmbient;
    hemi = ((mix(_e62, _e63, vec3(((_e64.y * 0.5f) + 0.5f))) * _e72) * _e74);
    let _e77 = albedo_1;
    let _e78 = hemi;
    let _e79 = dr_conifer_vert_global.uKeyColor;
    let _e80 = dr_conifer_vert_global.uKeyI;
    let _e82 = w;
    let _e84 = lit_1;
    let _e89 = warm_1;
    return (_e77 * (((_e78 + (((_e79 * _e80) * _e82) * _e84)) * 0.31830987f) + _e89));
}

fn dr_conifer_vert_main_1() {
    var wp: vec4<f32>;
    var sway: f32;
    var g_1: f32;
    var N_2: vec3<f32>;
    var tone: vec3<f32> = vec3(1f);
    var albedo_2: vec3<f32>;
    var c: vec3<f32>;
    var V: vec3<f32>;
    var rim: f32;
    var mvPosition: vec4<f32>;

    let _e37 = dr_conifer_vert_global.modelMatrix;
    let _e38 = dr_conifer_vert_global.instanceMatrix;
    let _e40 = dr_conifer_vert_position_1;
    wp = ((_e37 * _e38) * vec4<f32>(_e40.x, _e40.y, _e40.z, 1f));
    let _e48 = dr_conifer_vert_position_1;
    sway = max(_e48.y, 0f);
    let _e53 = wp;
    let _e57 = dr_conifer_vert_vegGust((_e53.xz * 0.3f));
    g_1 = _e57;
    let _e59 = wp;
    let _e61 = wp;
    let _e63 = g_1;
    let _e69 = sway;
    let _e71 = sway;
    let _e73 = (_e61.xz + (((dr_conifer_vert_WIND * ((_e63 * 0.35f) + 0.05f)) * _e69) * _e71));
    wp.x = _e73.x;
    wp.z = _e73.y;
    let _e78 = dr_conifer_vert_global.modelMatrix;
    let _e88 = dr_conifer_vert_global.instanceMatrix;
    let _e99 = dr_conifer_vert_normal_1;
    N_2 = normalize(((mat3x3<f32>(_e78[0].xyz, _e78[1].xyz, _e78[2].xyz) * mat3x3<f32>(_e88[0].xyz, _e88[1].xyz, _e88[2].xyz)) * _e99));
    let _e106 = dr_conifer_vert_instanceColor_1;
    tone = _e106;
    let _e107 = dr_conifer_vert_global.uBody;
    let _e108 = tone;
    let _e115 = dr_conifer_vert_position_1;
    albedo_2 = ((_e107 * _e108) * mix(0.5f, 1f, smoothstep(-0.2f, 0.6f, _e115.y)));
    let _e121 = albedo_2;
    let _e122 = N_2;
    let _e127 = dr_conifer_vert_vegLight(_e121, _e122, 1f, vec3(0f), 0.2f);
    c = _e127;
    let _e129 = dr_conifer_vert_global.cameraPosition;
    let _e130 = wp;
    V = normalize((_e129 - _e130.xyz));
    let _e136 = N_2;
    let _e137 = V;
    let _e143 = N_2;
    let _e144 = dr_conifer_vert_global.uKeyDir;
    rim = (pow((1f - abs(dot(_e136, _e137))), 3f) * max((dot(_e143, _e144) + 0.3f), 0f));
    let _e152 = c;
    let _e153 = dr_conifer_vert_global.uKeyColor;
    let _e154 = dr_conifer_vert_global.uKeyI;
    let _e156 = rim;
    c = (_e152 + (((_e153 * _e154) * _e156) * 0.03f));
    let _e161 = c;
    dr_conifer_vert_vCol = _e161;
    let _e162 = dr_conifer_vert_global.viewMatrix;
    let _e163 = wp;
    mvPosition = (_e162 * _e163);
    let _e167 = dr_conifer_vert_global.projectionMatrix;
    let _e168 = mvPosition;
    dr_conifer_vert_gl_Position = (_e167 * _e168);
    let _e170 = mvPosition;
    dr_conifer_vert_vFogDepth = -(_e170.z);
    let _e173 = dr_conifer_vert_global.cameraPosition;
    let _e174 = mvPosition;
    let _e176 = dr_conifer_vert_global.viewMatrix;
    dr_conifer_vert_vFogWorld = (_e173 + (_e174.xyz * mat3x3<f32>(_e176[0].xyz, _e176[1].xyz, _e176[2].xyz)));
    return;
}

fn dr_conifer_vert_main(instanceColor: vec3<f32>, position: vec3<f32>, normal: vec3<f32>) -> dr_conifer_vert_VertexOutput {
    dr_conifer_vert_instanceColor_1 = instanceColor;
    dr_conifer_vert_position_1 = position;
    dr_conifer_vert_normal_1 = normal;
    dr_conifer_vert_main_1();
    let _e51 = dr_conifer_vert_vFogDepth;
    let _e53 = dr_conifer_vert_vFogWorld;
    let _e55 = dr_conifer_vert_vCol;
    let _e57 = dr_conifer_vert_gl_Position;
    return dr_conifer_vert_VertexOutput(_e51, _e53, _e55, _e57);
}
`},fragment:{uniforms:[{name:"fogColor",type:"vec3"},{name:"fogDensity",type:"float"},{name:"uAtmoHeight",type:"vec4"},{name:"uAtmoDroveAir",type:"vec2"},{name:"uAtmoGlow",type:"vec4"},{name:"uAtmoDir",type:"vec4"},{name:"uAtmoFar",type:"vec4"},{name:"uAtmoMist",type:"vec4"},{name:"uAtmoNoise",type:"vec4"},{name:"uAtmoTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vFogDepth",type:"float"},{name:"vFogWorld",type:"vec3"},{name:"vCol",type:"vec3"}],outputs:[],wgsl:`fn dr_conifer_frag(arg_fogColor: vec3f, arg_fogDensity: f32, arg_uAtmoHeight: vec4f, arg_uAtmoDroveAir: vec2f, arg_uAtmoGlow: vec4f, arg_uAtmoDir: vec4f, arg_uAtmoFar: vec4f, arg_uAtmoMist: vec4f, arg_uAtmoNoise: vec4f, arg_uAtmoTime: f32, arg_cameraPosition: vec3f, in_vFogDepth: f32, in_vFogWorld: vec3f, in_vCol: vec3f) -> vec4f {
dr_conifer_frag_global = dr_conifer_frag_DrInputs(arg_fogColor, arg_fogDensity, arg_uAtmoHeight, arg_uAtmoDroveAir, arg_uAtmoGlow, arg_uAtmoDir, arg_uAtmoFar, arg_uAtmoMist, arg_uAtmoNoise, arg_uAtmoTime, arg_cameraPosition);
let drResult = dr_conifer_frag_main(in_vFogDepth, in_vFogWorld, in_vCol);
return drResult.dr_conifer_frag_drColor;
}
struct dr_conifer_frag_DrInputs {
    fogColor: vec3<f32>,
    fogDensity: f32,
    uAtmoHeight: vec4<f32>,
    uAtmoDroveAir: vec2<f32>,
    uAtmoGlow: vec4<f32>,
    uAtmoDir: vec4<f32>,
    uAtmoFar: vec4<f32>,
    uAtmoMist: vec4<f32>,
    uAtmoNoise: vec4<f32>,
    uAtmoTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_conifer_frag_FragmentOutput {
    dr_conifer_frag_drColor: vec4<f32>,
}

var<private> dr_conifer_frag_vFogDepth_1: f32;
var<private> dr_conifer_frag_vFogWorld_1: vec3<f32>;
var<private> dr_conifer_frag_vCol_1: vec3<f32>;
var<private> dr_conifer_frag_drColor: vec4<f32>;
var<private> dr_conifer_frag_global: dr_conifer_frag_DrInputs;

fn dr_conifer_frag_atmoHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e28 = p_1;
    p_1 = fract((_e28 * vec2<f32>(233.34f, 851.73f)));
    let _e34 = p_1;
    let _e35 = p_1;
    let _e36 = p_1;
    p_1 = (_e34 + vec2(dot(_e35, (_e36 + vec2(23.45f)))));
    let _e43 = p_1;
    let _e45 = p_1;
    return fract((_e43.x * _e45.y));
}

fn dr_conifer_frag_atmoNoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e28 = p_3;
    i = floor(_e28);
    let _e31 = p_3;
    f = fract(_e31);
    let _e34 = f;
    let _e35 = f;
    let _e39 = f;
    f = ((_e34 * _e35) * (vec2(3f) - (2f * _e39)));
    let _e44 = i;
    let _e45 = dr_conifer_frag_atmoHash(_e44);
    let _e46 = i;
    let _e51 = dr_conifer_frag_atmoHash((_e46 + vec2<f32>(1f, 0f)));
    let _e52 = f;
    let _e55 = i;
    let _e60 = dr_conifer_frag_atmoHash((_e55 + vec2<f32>(0f, 1f)));
    let _e61 = i;
    let _e66 = dr_conifer_frag_atmoHash((_e61 + vec2<f32>(1f, 1f)));
    let _e67 = f;
    let _e70 = f;
    return mix(mix(_e45, _e51, _e52.x), mix(_e60, _e66, _e67.x), _e70.y);
}

fn dr_conifer_frag_main_1() {
    var atmoRay: vec3<f32>;
    var atmoLen: f32;
    var atmoView: vec3<f32>;
    var atmoDepth: f32;
    var atmoMistDepth: f32 = 0f;
    var k: f32;
    var lo: f32;
    var y0_: f32;
    var y1_: f32;
    var dy: f32;
    var e0_: f32;
    var local: f32;
    var mean: f32;
    var q: vec2<f32>;
    var n: f32;
    var atmoTotal: f32;
    var local_1: f32;
    var fogFactor: f32;
    var atmoColor: vec3<f32>;
    var layered: vec3<f32>;
    var dist: f32;
    var h: f32;
    var local_2: f32;
    var integral: f32;
    var valley: f32;
    var depth: f32;
    var trans: vec3<f32>;
    var toward: f32;
    var mu: f32;
    var away: vec3<f32>;
    var sun: vec3<f32>;
    var glow: vec3<f32>;
    var haze: vec3<f32>;

    let _e26 = dr_conifer_frag_vCol_1;
    dr_conifer_frag_drColor = vec4<f32>(_e26.x, _e26.y, _e26.z, 1f);
    let _e32 = dr_conifer_frag_vFogWorld_1;
    let _e33 = dr_conifer_frag_global.cameraPosition;
    atmoRay = (_e32 - _e33);
    let _e36 = atmoRay;
    atmoLen = max(length(_e36), 0.0001f);
    let _e41 = atmoRay;
    let _e42 = atmoLen;
    atmoView = (_e41 / vec3(_e42));
    let _e46 = dr_conifer_frag_global.fogDensity;
    let _e47 = dr_conifer_frag_global.fogDensity;
    let _e49 = dr_conifer_frag_vFogDepth_1;
    let _e51 = dr_conifer_frag_vFogDepth_1;
    atmoDepth = (((_e46 * _e47) * _e49) * _e51);
    let _e56 = dr_conifer_frag_global.uAtmoHeight;
    let _e60 = dr_conifer_frag_global.uAtmoHeight;
    if ((_e56.x > 0f) && (_e60.z > 0f)) {
        {
            let _e65 = dr_conifer_frag_global.uAtmoHeight;
            k = _e65.z;
            let _e70 = k;
            lo = (-1f / _e70);
            let _e73 = dr_conifer_frag_global.cameraPosition;
            let _e75 = dr_conifer_frag_global.uAtmoHeight;
            let _e78 = lo;
            y0_ = max((_e73.y - _e75.y), _e78);
            let _e81 = dr_conifer_frag_vFogWorld_1;
            let _e83 = dr_conifer_frag_global.uAtmoHeight;
            let _e86 = lo;
            y1_ = max((_e81.y - _e83.y), _e86);
            let _e89 = y1_;
            let _e90 = y0_;
            dy = (_e89 - _e90);
            let _e93 = k;
            let _e95 = y0_;
            e0_ = exp((-(_e93) * _e95));
            let _e99 = dy;
            if (abs(_e99) > 0.001f) {
                let _e103 = e0_;
                let _e104 = k;
                let _e106 = y1_;
                let _e110 = k;
                let _e111 = dy;
                local = ((_e103 - exp((-(_e104) * _e106))) / (_e110 * _e111));
            } else {
                let _e114 = e0_;
                local = _e114;
            }
            let _e116 = local;
            mean = _e116;
            let _e118 = dr_conifer_frag_global.uAtmoHeight;
            let _e120 = mean;
            let _e122 = atmoLen;
            atmoMistDepth = ((_e118.x * _e120) * _e122);
            let _e124 = dr_conifer_frag_global.uAtmoNoise;
            if (_e124.x > 0f) {
                {
                    let _e128 = dr_conifer_frag_vFogWorld_1;
                    let _e130 = dr_conifer_frag_global.uAtmoNoise;
                    let _e139 = dr_conifer_frag_global.uAtmoTime;
                    q = ((_e128.xz / vec2(max(_e130.y, 1f))) + (vec2<f32>(0.031f, 0.017f) * _e139));
                    let _e143 = q;
                    let _e144 = dr_conifer_frag_atmoNoise(_e143);
                    let _e147 = q;
                    let _e153 = dr_conifer_frag_atmoNoise(((_e147 * 2.7f) + vec2(5.3f)));
                    n = ((_e144 * 0.65f) + (_e153 * 0.35f));
                    let _e158 = atmoMistDepth;
                    let _e161 = dr_conifer_frag_global.uAtmoNoise;
                    let _e163 = n;
                    atmoMistDepth = (_e158 * max(0f, (1f + (_e161.x * ((_e163 * 2f) - 1f)))));
                }
            }
            let _e172 = dr_conifer_frag_global.uAtmoNoise;
            let _e174 = dr_conifer_frag_global.uAtmoNoise;
            if (_e172.w > _e174.z) {
                let _e177 = atmoMistDepth;
                let _e178 = dr_conifer_frag_global.uAtmoNoise;
                let _e180 = dr_conifer_frag_global.uAtmoNoise;
                let _e182 = atmoLen;
                atmoMistDepth = (_e177 * smoothstep(_e178.z, _e180.w, _e182));
            }
        }
    }
    let _e185 = atmoDepth;
    let _e186 = atmoMistDepth;
    atmoTotal = (_e185 + _e186);
    let _e190 = atmoTotal;
    let _e194 = dr_conifer_frag_global.uAtmoHeight;
    if (_e194.w > 0f) {
        let _e198 = dr_conifer_frag_global.uAtmoHeight;
        local_1 = _e198.w;
    } else {
        local_1 = 1f;
    }
    let _e202 = local_1;
    fogFactor = ((1f - exp(-(_e190))) * _e202);
    let _e205 = dr_conifer_frag_global.fogColor;
    atmoColor = _e205;
    let _e207 = dr_conifer_frag_global.uAtmoMist;
    let _e211 = atmoTotal;
    if ((_e207.w > 0f) && (_e211 > 0.00001f)) {
        let _e215 = dr_conifer_frag_global.fogColor;
        let _e216 = dr_conifer_frag_global.uAtmoMist;
        let _e218 = atmoMistDepth;
        let _e219 = atmoTotal;
        atmoColor = mix(_e215, _e216.xyz, vec3((_e218 / _e219)));
    }
    let _e223 = dr_conifer_frag_global.uAtmoFar;
    if (_e223.w > 0f) {
        let _e227 = atmoColor;
        let _e228 = dr_conifer_frag_global.uAtmoFar;
        let _e230 = atmoLen;
        let _e231 = dr_conifer_frag_global.uAtmoFar;
        atmoColor = mix(_e227, _e228.xyz, vec3(clamp((_e230 / _e231.w), 0f, 1f)));
    }
    let _e239 = dr_conifer_frag_global.uAtmoGlow;
    if (_e239.w > 0f) {
        let _e243 = atmoColor;
        let _e244 = dr_conifer_frag_global.uAtmoGlow;
        let _e246 = dr_conifer_frag_global.uAtmoGlow;
        let _e248 = atmoView;
        let _e249 = dr_conifer_frag_global.uAtmoDir;
        let _e254 = dr_conifer_frag_global.uAtmoDir;
        atmoColor = (_e243 + (_e244.xyz * (_e246.w * pow(max(dot(_e248, _e249.xyz), 0f), max(_e254.w, 1f)))));
    }
    let _e262 = dr_conifer_frag_drColor;
    let _e264 = atmoColor;
    let _e265 = fogFactor;
    layered = mix(_e262.xyz, _e264, vec3(_e265));
    let _e269 = dr_conifer_frag_global.uAtmoDroveAir;
    if (_e269.x > 0f) {
        {
            let _e273 = atmoLen;
            dist = (_e273 * 2.2f);
            let _e277 = dr_conifer_frag_vFogWorld_1;
            let _e279 = dr_conifer_frag_global.cameraPosition;
            h = max((((_e277.y - _e279.y) * 2.2f) / 19f), -40f);
            let _e290 = h;
            if (abs(_e290) < 0.001f) {
                let _e295 = h;
                local_2 = (1f - (_e295 * 0.5f));
            } else {
                let _e300 = h;
                let _e304 = h;
                local_2 = ((1f - exp(-(_e300))) / _e304);
            }
            let _e307 = local_2;
            integral = _e307;
            let _e310 = dr_conifer_frag_global.cameraPosition;
            let _e323 = dist;
            let _e325 = integral;
            valley = (((0.0021f * exp(min((-(((_e310.y * 2.2f) + 33f)) / 19f), 2.2f))) * _e323) * _e325);
            let _e329 = dist;
            let _e335 = valley;
            let _e338 = dist;
            depth = ((0.00021f * max((_e329 - 35f), 0f)) + (_e335 * smoothstep(20f, 220f, _e338)));
            let _e351 = depth;
            trans = exp((vec3<f32>(-0.9f, -1f, -1.16f) * _e351));
            let _e355 = atmoView;
            let _e362 = dr_conifer_frag_global.uAtmoDir;
            toward = max(dot(normalize((_e355.xz + vec2<f32>(0.00001f, 0f))), normalize(_e362.xz)), 0f);
            let _e369 = atmoView;
            let _e370 = dr_conifer_frag_global.uAtmoDir;
            mu = max(dot(_e369, _e370.xyz), 0f);
            let _e384 = dr_conifer_frag_global.uAtmoDroveAir;
            away = mix(vec3<f32>(0.3564f, 0.3372f, 0.4125f), vec3<f32>(0.6314f, 0.6157f, 0.6745f), vec3(_e384.y));
            let _e397 = dr_conifer_frag_global.uAtmoDroveAir;
            sun = mix(vec3<f32>(0.8228f, 0.3467f, 0.1384f), vec3<f32>(0.9176f, 0.6235f, 0.4078f), vec3(_e397.y));
            let _e410 = dr_conifer_frag_global.uAtmoDroveAir;
            glow = mix(vec3<f32>(1f, 0.3813f, 0.0865f), vec3<f32>(1f, 0.651f, 0.3255f), vec3(_e410.y));
            let _e415 = away;
            let _e416 = sun;
            let _e417 = toward;
            let _e422 = glow;
            let _e426 = mu;
            let _e431 = mu;
            haze = (mix(_e415, _e416, vec3(pow(_e417, 3f))) + ((_e422 * 1.15f) * ((0.2f * pow(_e426, 7f)) + (0.45f * pow(_e431, 48f)))));
            let _e439 = layered;
            let _e440 = dr_conifer_frag_drColor;
            let _e442 = trans;
            let _e444 = haze;
            let _e446 = trans;
            let _e451 = dr_conifer_frag_global.uAtmoDroveAir;
            layered = mix(_e439, ((_e440.xyz * _e442) + (_e444 * (vec3(1f) - _e446))), vec3(_e451.x));
        }
    }
    let _e455 = dr_conifer_frag_drColor;
    let _e457 = layered;
    dr_conifer_frag_drColor.x = _e457.x;
    dr_conifer_frag_drColor.y = _e457.y;
    dr_conifer_frag_drColor.z = _e457.z;
    return;
}

fn dr_conifer_frag_main(vFogDepth: f32, vFogWorld: vec3<f32>, vCol: vec3<f32>) -> dr_conifer_frag_FragmentOutput {
    dr_conifer_frag_vFogDepth_1 = vFogDepth;
    dr_conifer_frag_vFogWorld_1 = vFogWorld;
    dr_conifer_frag_vCol_1 = vCol;
    dr_conifer_frag_main_1();
    let _e37 = dr_conifer_frag_drColor;
    return dr_conifer_frag_FragmentOutput(_e37);
}
`}},"8lg36u.1wivoad":{name:"cloudSky0",vertex:{uniforms:[{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vDir",type:"vec3",read:"dr_cloudSky0_vertResult.dr_cloudSky0_vert_vDir"}],wgsl:`fn dr_cloudSky0_vert(arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f) -> vec4f {
dr_cloudSky0_vert_global = dr_cloudSky0_vert_DrInputs(arg_modelViewMatrix, arg_projectionMatrix);
dr_cloudSky0_vertResult = dr_cloudSky0_vert_main(in_position);
return dr_cloudSky0_vertResult.dr_cloudSky0_vert_gl_Position;
}
var<private> dr_cloudSky0_vertResult: dr_cloudSky0_vert_VertexOutput;
struct dr_cloudSky0_vert_DrInputs {
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_cloudSky0_vert_VertexOutput {
    dr_cloudSky0_vert_vDir: vec3<f32>,
    dr_cloudSky0_vert_gl_Position: vec4<f32>,
}

var<private> dr_cloudSky0_vert_position_1: vec3<f32>;
var<private> dr_cloudSky0_vert_vDir: vec3<f32>;
var<private> dr_cloudSky0_vert_global: dr_cloudSky0_vert_DrInputs;
var<private> dr_cloudSky0_vert_gl_Position: vec4<f32>;

fn dr_cloudSky0_vert_main_1() {
    var p: vec4<f32>;

    let _e6 = dr_cloudSky0_vert_position_1;
    dr_cloudSky0_vert_vDir = normalize(_e6);
    let _e8 = dr_cloudSky0_vert_global.projectionMatrix;
    let _e9 = dr_cloudSky0_vert_global.modelViewMatrix;
    let _e11 = dr_cloudSky0_vert_position_1;
    p = ((_e8 * _e9) * vec4<f32>(_e11.x, _e11.y, _e11.z, 1f));
    let _e20 = p;
    dr_cloudSky0_vert_gl_Position = _e20.xyww;
    return;
}

fn dr_cloudSky0_vert_main(position: vec3<f32>) -> dr_cloudSky0_vert_VertexOutput {
    dr_cloudSky0_vert_position_1 = position;
    dr_cloudSky0_vert_main_1();
    let _e11 = dr_cloudSky0_vert_vDir;
    let _e13 = dr_cloudSky0_vert_gl_Position;
    return dr_cloudSky0_vert_VertexOutput(_e11, _e13);
}
`},fragment:{uniforms:[{name:"uZen",type:"vec3"},{name:"uHor",type:"vec3"},{name:"uLow",type:"vec3"},{name:"uMoonDir",type:"vec3"},{name:"uMoon",type:"vec3"},{name:"uRose",type:"vec3"},{name:"uCloudLit",type:"vec3"},{name:"uCloudDark",type:"vec3"},{name:"uHasMoon",type:"float"},{name:"uStars",type:"float"},{name:"uTime",type:"float"},{name:"uClouds",type:"float"}],textures:[],inputs:[{name:"vDir",type:"vec3"}],outputs:[],wgsl:`fn dr_cloudSky0_frag(arg_uZen: vec3f, arg_uHor: vec3f, arg_uLow: vec3f, arg_uMoonDir: vec3f, arg_uMoon: vec3f, arg_uRose: vec3f, arg_uCloudLit: vec3f, arg_uCloudDark: vec3f, arg_uHasMoon: f32, arg_uStars: f32, arg_uTime: f32, arg_uClouds: f32, in_vDir: vec3f) -> vec4f {
dr_cloudSky0_frag_global = dr_cloudSky0_frag_DrInputs(arg_uZen, arg_uHor, arg_uLow, arg_uMoonDir, arg_uMoon, arg_uRose, arg_uCloudLit, arg_uCloudDark, arg_uHasMoon, arg_uStars, arg_uTime, arg_uClouds);
let drResult = dr_cloudSky0_frag_main(in_vDir);
return drResult.dr_cloudSky0_frag_drColor;
}
struct dr_cloudSky0_frag_DrInputs {
    uZen: vec3<f32>,
    uHor: vec3<f32>,
    uLow: vec3<f32>,
    uMoonDir: vec3<f32>,
    uMoon: vec3<f32>,
    uRose: vec3<f32>,
    uCloudLit: vec3<f32>,
    uCloudDark: vec3<f32>,
    uHasMoon: f32,
    uStars: f32,
    uTime: f32,
    uClouds: f32,
}

struct dr_cloudSky0_frag_FragmentOutput {
    dr_cloudSky0_frag_drColor: vec4<f32>,
}

var<private> dr_cloudSky0_frag_vDir_1: vec3<f32>;
var<private> dr_cloudSky0_frag_drColor: vec4<f32>;
var<private> dr_cloudSky0_frag_global: dr_cloudSky0_frag_DrInputs;

fn dr_cloudSky0_frag_h3_(p: vec3<f32>) -> f32 {
    var p_1: vec3<f32>;

    p_1 = p;
    let _e28 = p_1;
    p_1 = fract(((_e28 * 0.3183099f) + vec3(0.1f)));
    let _e35 = p_1;
    p_1 = (_e35 * 17f);
    let _e38 = p_1;
    let _e40 = p_1;
    let _e43 = p_1;
    let _e46 = p_1;
    let _e48 = p_1;
    let _e51 = p_1;
    return fract((((_e38.x * _e40.y) * _e43.z) * ((_e46.x + _e48.y) + _e51.z)));
}

fn dr_cloudSky0_frag_skyHash(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;

    p_3 = p_2;
    let _e28 = p_3;
    p_3 = fract((_e28 * vec2<f32>(233.34f, 851.73f)));
    let _e34 = p_3;
    let _e35 = p_3;
    let _e36 = p_3;
    p_3 = (_e34 + vec2(dot(_e35, (_e36 + vec2(23.45f)))));
    let _e43 = p_3;
    let _e45 = p_3;
    return fract((_e43.x * _e45.y));
}

fn dr_cloudSky0_frag_skyNoise(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_5 = p_4;
    let _e28 = p_5;
    i = floor(_e28);
    let _e31 = p_5;
    f = fract(_e31);
    let _e34 = f;
    let _e35 = f;
    let _e39 = f;
    f = ((_e34 * _e35) * (vec2(3f) - (2f * _e39)));
    let _e44 = i;
    let _e45 = dr_cloudSky0_frag_skyHash(_e44);
    let _e46 = i;
    let _e51 = dr_cloudSky0_frag_skyHash((_e46 + vec2<f32>(1f, 0f)));
    let _e52 = f;
    let _e55 = i;
    let _e60 = dr_cloudSky0_frag_skyHash((_e55 + vec2<f32>(0f, 1f)));
    let _e61 = i;
    let _e66 = dr_cloudSky0_frag_skyHash((_e61 + vec2<f32>(1f, 1f)));
    let _e67 = f;
    let _e70 = f;
    return mix(mix(_e45, _e51, _e52.x), mix(_e60, _e66, _e67.x), _e70.y);
}

fn dr_cloudSky0_frag_skyHorizon(d: vec3<f32>, hor: vec3<f32>, rose: vec3<f32>, moon: vec3<f32>, md: vec3<f32>) -> vec3<f32> {
    var d_1: vec3<f32>;
    var hor_1: vec3<f32>;
    var rose_1: vec3<f32>;
    var moon_1: vec3<f32>;
    var md_1: vec3<f32>;
    var hz: vec2<f32>;
    var mz: vec2<f32>;
    var side: f32;

    d_1 = d;
    hor_1 = hor;
    rose_1 = rose;
    moon_1 = moon;
    md_1 = md;
    let _e36 = d_1;
    hz = normalize((_e36.xz + vec2(0.00001f)));
    let _e43 = md_1;
    mz = normalize((_e43.xz + vec2(0.00001f)));
    let _e50 = hz;
    let _e51 = mz;
    side = ((dot(_e50, _e51) * 0.5f) + 0.5f);
    let _e58 = hor_1;
    let _e61 = rose_1;
    let _e64 = moon_1;
    let _e67 = side;
    let _e68 = side;
    let _e70 = side;
    return ((_e58 * 1.3f) + mix((_e61 * 0.08f), (_e64 * 0.12f), vec3(((_e67 * _e68) * _e70))));
}

fn dr_cloudSky0_frag_main_1() {
    var d_2: vec3<f32>;
    var up: f32;
    var md_2: vec3<f32>;
    var c: f32;
    var cp: f32;
    var hz_1: vec3<f32>;
    var col: vec3<f32>;
    var g: vec3<f32>;
    var s: f32;
    var star: f32;
    var tw: f32;
    var f_1: vec3<f32>;
    var pt: f32;
    var R: f32 = 0.026f;
    var ang: f32;
    var r: f32;
    var t: vec3<f32>;
    var b: vec3<f32>;
    var mp: vec2<f32>;
    var disc: f32;
    var limb: f32;
    var mar: f32;
    var p_6: vec2<f32>;
    var w: vec2<f32>;
    var q: vec2<f32>;
    var n: f32;
    var cum: f32;
    var dens: f32;
    var sp: vec2<f32>;
    var cir: f32;
    var edge: f32;
    var near: f32;
    var cc: vec3<f32>;
    var hzd: vec2<f32>;
    var away: f32;
    var low: f32;
    var ci: vec3<f32>;
    var fade: f32;
    var sink: vec3<f32>;

    let _e26 = dr_cloudSky0_frag_vDir_1;
    d_2 = normalize(_e26);
    let _e29 = d_2;
    up = _e29.y;
    let _e32 = dr_cloudSky0_frag_global.uMoonDir;
    md_2 = normalize(_e32);
    let _e35 = d_2;
    let _e36 = md_2;
    c = dot(_e35, _e36);
    let _e39 = c;
    cp = max(_e39, 0f);
    let _e43 = d_2;
    let _e44 = dr_cloudSky0_frag_global.uHor;
    let _e45 = dr_cloudSky0_frag_global.uRose;
    let _e46 = dr_cloudSky0_frag_global.uMoon;
    let _e47 = md_2;
    let _e48 = dr_cloudSky0_frag_skyHorizon(_e43, _e44, _e45, _e46, _e47);
    hz_1 = _e48;
    let _e50 = dr_cloudSky0_frag_global.uHor;
    let _e51 = dr_cloudSky0_frag_global.uZen;
    let _e52 = up;
    col = mix(_e50, _e51, vec3(pow(clamp(_e52, 0f, 1f), 0.5f)));
    let _e61 = col;
    let _e62 = hz_1;
    let _e63 = dr_cloudSky0_frag_global.uHor;
    let _e65 = up;
    col = (_e61 + ((_e62 - _e63) * exp((-(max(_e65, 0f)) * 12f))));
    let _e74 = up;
    if (_e74 < 0f) {
        let _e77 = hz_1;
        let _e78 = dr_cloudSky0_frag_global.uLow;
        let _e82 = up;
        col = mix(_e77, _e78, vec3(smoothstep(0f, -0.45f, _e82)));
    }
    let _e86 = dr_cloudSky0_frag_global.uHasMoon;
    if (_e86 > 0.5f) {
        {
            let _e89 = col;
            let _e90 = dr_cloudSky0_frag_global.uMoon;
            let _e91 = cp;
            let _e96 = cp;
            col = (_e89 + (_e90 * ((pow(_e91, 6f) * 0.03f) + (pow(_e96, 60f) * 0.06f))));
        }
    }
    let _e104 = dr_cloudSky0_frag_global.uStars;
    let _e107 = up;
    if ((_e104 > 0.5f) && (_e107 > 0.02f)) {
        {
            let _e111 = d_2;
            g = floor((_e111 * 260f));
            let _e116 = g;
            let _e117 = dr_cloudSky0_frag_h3_(_e116);
            s = _e117;
            let _e120 = s;
            let _e124 = up;
            star = (step(0.9965f, _e120) * smoothstep(0.02f, 0.3f, _e124));
            let _e130 = dr_cloudSky0_frag_global.uTime;
            let _e133 = s;
            let _e140 = s;
            tw = (0.65f + (0.35f * sin(((_e130 * (1.5f + (3f * fract((_e133 * 91f))))) + (_e140 * 40f)))));
            let _e148 = d_2;
            f_1 = (fract((_e148 * 260f)) - vec3(0.5f));
            let _e158 = f_1;
            pt = smoothstep(0.38f, 0f, length(_e158));
            let _e162 = col;
            let _e167 = star;
            let _e169 = pt;
            let _e171 = tw;
            let _e175 = s;
            let _e183 = cp;
            col = (_e162 + (((((vec3<f32>(0.85f, 0.9f, 1f) * _e167) * _e169) * _e171) * (0.6f + (1.4f * fract((_e175 * 13f))))) * (1f - pow(_e183, 30f))));
        }
    }
    let _e189 = dr_cloudSky0_frag_global.uHasMoon;
    if (_e189 > 0.5f) {
        {
            let _e194 = c;
            ang = acos(clamp(_e194, -1f, 1f));
            let _e201 = ang;
            let _e202 = R;
            r = (_e201 / _e202);
            let _e205 = r;
            if (_e205 < 1.6f) {
                {
                    let _e208 = md_2;
                    t = normalize(cross(_e208, vec3<f32>(0f, 1f, 0f)));
                    let _e216 = t;
                    let _e217 = md_2;
                    b = cross(_e216, _e217);
                    let _e220 = d_2;
                    let _e221 = t;
                    let _e223 = d_2;
                    let _e224 = b;
                    let _e227 = R;
                    mp = (vec2<f32>(dot(_e220, _e221), dot(_e223, _e224)) / vec2(_e227));
                    let _e234 = r;
                    disc = (1f - smoothstep(0.9f, 1.02f, _e234));
                    let _e242 = r;
                    let _e243 = r;
                    limb = (0.62f + (0.38f * sqrt(max(0f, (1f - (_e242 * _e243))))));
                    let _e253 = mp;
                    let _e259 = dr_cloudSky0_frag_skyNoise(((_e253 * 2.4f) + vec2(3.7f)));
                    mar = (0.78f + (0.22f * _e259));
                    let _e263 = col;
                    let _e264 = dr_cloudSky0_frag_global.uMoon;
                    let _e265 = disc;
                    let _e267 = limb;
                    let _e269 = mar;
                    col = (_e263 + ((((_e264 * _e265) * _e267) * _e269) * 3.4f));
                }
            }
            let _e274 = col;
            let _e275 = dr_cloudSky0_frag_global.uMoon;
            let _e276 = ang;
            let _e277 = R;
            let _e282 = R;
            let _e289 = ang;
            col = (_e274 + (_e275 * ((exp((-(max((_e276 - _e277), 0f)) / (_e282 * 0.55f))) * 0.45f) + (exp((-(_e289) * 7f)) * 0.07f))));
        }
    }
    let _e299 = dr_cloudSky0_frag_global.uClouds;
    let _e302 = up;
    if ((_e299 > 0f) && (_e302 > -0.03f)) {
        {
            let _e307 = d_2;
            let _e309 = up;
            p_6 = ((_e307.xz / vec2((_e309 + 0.16f))) * 0.85f);
            let _e317 = dr_cloudSky0_frag_global.uTime;
            let _e320 = dr_cloudSky0_frag_global.uTime;
            w = vec2<f32>((_e317 * 0.006f), (_e320 * 0.0022f));
            let _e325 = p_6;
            let _e326 = w;
            q = (_e325 + _e326);
            let _e329 = q;
            let _e330 = dr_cloudSky0_frag_skyNoise(_e329);
            n = (_e330 * 0.5f);
            let _e342 = q;
            q = (((mat2x2<f32>(vec2<f32>(0.8f, 0.6f), vec2<f32>(-0.6f, 0.8f)) * _e342) * 2.03f) + vec2(1.7f));
            let _e349 = n;
            let _e350 = q;
            let _e351 = dr_cloudSky0_frag_skyNoise(_e350);
            n = (_e349 + (_e351 * 0.25f));
            let _e363 = q;
            q = (((mat2x2<f32>(vec2<f32>(0.8f, 0.6f), vec2<f32>(-0.6f, 0.8f)) * _e363) * 2.01f) + vec2(3.1f));
            let _e370 = n;
            let _e371 = q;
            let _e372 = dr_cloudSky0_frag_skyNoise(_e371);
            n = (_e370 + (_e372 * 0.125f));
            let _e384 = q;
            q = (((mat2x2<f32>(vec2<f32>(0.8f, 0.6f), vec2<f32>(-0.6f, 0.8f)) * _e384) * 2.02f) + vec2(5.3f));
            let _e391 = n;
            let _e392 = q;
            let _e393 = dr_cloudSky0_frag_skyNoise(_e392);
            n = (_e391 + (_e393 * 0.0625f));
            let _e397 = n;
            n = (_e397 / 0.9375f);
            let _e402 = n;
            cum = smoothstep(0.43f, 0.74f, _e402);
            let _e407 = n;
            dens = smoothstep(0.58f, 0.9f, _e407);
            let _e410 = p_6;
            let _e417 = p_6;
            let _e426 = w;
            sp = (vec2<f32>((dot(_e410, vec2<f32>(0.94f, 0.34f)) * 0.2f), (dot(_e417, vec2<f32>(-0.34f, 0.94f)) * 2.4f)) + (_e426 * 1.7f));
            let _e433 = sp;
            let _e434 = dr_cloudSky0_frag_skyNoise(_e433);
            let _e437 = cum;
            cir = (smoothstep(0.52f, 0.92f, _e434) * (1f - _e437));
            let _e441 = cum;
            let _e443 = dens;
            edge = clamp(((_e441 * (1f - _e443)) * 2.2f), 0f, 1f);
            let _e452 = cp;
            let _e457 = cp;
            near = ((pow(_e452, 70f) * 0.7f) + (pow(_e457, 10f) * 0.1f));
            let _e464 = dr_cloudSky0_frag_global.uCloudLit;
            let _e465 = dr_cloudSky0_frag_global.uCloudDark;
            let _e466 = dens;
            cc = mix(_e464, _e465, vec3(_e466));
            let _e470 = cc;
            let _e471 = dr_cloudSky0_frag_global.uMoon;
            let _e472 = edge;
            let _e475 = near;
            cc = (_e470 + ((_e471 * _e472) * (0.025f + (_e475 * 0.4f))));
            let _e481 = cc;
            let _e482 = dr_cloudSky0_frag_global.uMoon;
            let _e483 = near;
            let _e488 = dens;
            cc = (_e481 + (((_e482 * _e483) * 0.1f) * (1f - _e488)));
            let _e492 = d_2;
            hzd = normalize((_e492.xz + vec2(0.00001f)));
            let _e500 = hzd;
            let _e501 = md_2;
            away = (1f - ((dot(_e500, normalize((_e501.xz + vec2(0.00001f)))) * 0.5f) + 0.5f));
            let _e517 = up;
            low = (1f - smoothstep(0.02f, 0.34f, _e517));
            let _e521 = cc;
            let _e522 = dr_cloudSky0_frag_global.uRose;
            let _e525 = edge;
            let _e529 = low;
            let _e532 = away;
            cc = mix(_e521, (_e522 * (0.4f + (0.5f * _e525))), vec3((_e529 * (0.1f + (0.32f * _e532)))));
            let _e538 = dr_cloudSky0_frag_global.uCloudLit;
            let _e541 = dr_cloudSky0_frag_global.uRose;
            let _e544 = low;
            let _e549 = dr_cloudSky0_frag_global.uMoon;
            let _e550 = near;
            ci = (mix((_e538 * 1.1f), (_e541 * 0.8f), vec3((_e544 * 0.5f))) + ((_e549 * _e550) * 0.25f));
            let _e559 = up;
            let _e561 = dr_cloudSky0_frag_global.uClouds;
            fade = (smoothstep(-0.02f, 0.09f, _e559) * _e561);
            let _e564 = hz_1;
            let _e565 = col;
            let _e568 = up;
            sink = mix(_e564, _e565, vec3(smoothstep(0f, 0.12f, _e568)));
            let _e573 = sink;
            let _e574 = cc;
            let _e577 = up;
            cc = mix(_e573, _e574, vec3(smoothstep(0f, 0.1f, _e577)));
            let _e581 = col;
            let _e582 = ci;
            let _e583 = cir;
            let _e586 = fade;
            col = mix(_e581, _e582, vec3(((_e583 * 0.5f) * _e586)));
            let _e590 = col;
            let _e591 = cc;
            let _e592 = cum;
            let _e595 = fade;
            col = mix(_e590, _e591, vec3(((_e592 * 0.94f) * _e595)));
        }
    }
    let _e599 = col;
    dr_cloudSky0_frag_drColor = vec4<f32>(_e599.x, _e599.y, _e599.z, 1f);
    return;
}

fn dr_cloudSky0_frag_main(vDir: vec3<f32>) -> dr_cloudSky0_frag_FragmentOutput {
    dr_cloudSky0_frag_vDir_1 = vDir;
    dr_cloudSky0_frag_main_1();
    let _e31 = dr_cloudSky0_frag_drColor;
    return dr_cloudSky0_frag_FragmentOutput(_e31);
}
`}},"1ygcpyp.6m9wif":{name:"cloudSky1",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uSeaY",type:"float"},{name:"uAmp",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vW",type:"vec3",read:"dr_cloudSky1_vertResult.dr_cloudSky1_vert_vW"},{name:"vN",type:"vec3",read:"dr_cloudSky1_vertResult.dr_cloudSky1_vert_vN"},{name:"vH",type:"float",read:"dr_cloudSky1_vertResult.dr_cloudSky1_vert_vH"}],wgsl:`fn dr_cloudSky1_vert(arg_uTime: f32, arg_uSeaY: f32, arg_uAmp: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f) -> vec4f {
dr_cloudSky1_vert_global = dr_cloudSky1_vert_DrInputs(arg_uTime, arg_uSeaY, arg_uAmp, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_cloudSky1_vertResult = dr_cloudSky1_vert_main(in_position);
return dr_cloudSky1_vertResult.dr_cloudSky1_vert_gl_Position;
}
var<private> dr_cloudSky1_vertResult: dr_cloudSky1_vert_VertexOutput;
struct dr_cloudSky1_vert_DrInputs {
    uTime: f32,
    uSeaY: f32,
    uAmp: f32,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_cloudSky1_vert_VertexOutput {
    dr_cloudSky1_vert_vW: vec3<f32>,
    dr_cloudSky1_vert_vN: vec3<f32>,
    dr_cloudSky1_vert_vH: f32,
    dr_cloudSky1_vert_gl_Position: vec4<f32>,
}

var<private> dr_cloudSky1_vert_position_1: vec3<f32>;
var<private> dr_cloudSky1_vert_vW: vec3<f32>;
var<private> dr_cloudSky1_vert_vN: vec3<f32>;
var<private> dr_cloudSky1_vert_vH: f32;
var<private> dr_cloudSky1_vert_global: dr_cloudSky1_vert_DrInputs;
var<private> dr_cloudSky1_vert_gl_Position: vec4<f32>;

fn dr_cloudSky1_vert_skyHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e20 = p_1;
    p_1 = fract((_e20 * vec2<f32>(233.34f, 851.73f)));
    let _e26 = p_1;
    let _e27 = p_1;
    let _e28 = p_1;
    p_1 = (_e26 + vec2(dot(_e27, (_e28 + vec2(23.45f)))));
    let _e35 = p_1;
    let _e37 = p_1;
    return fract((_e35.x * _e37.y));
}

fn dr_cloudSky1_vert_skyNoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e20 = p_3;
    i = floor(_e20);
    let _e23 = p_3;
    f = fract(_e23);
    let _e26 = f;
    let _e27 = f;
    let _e31 = f;
    f = ((_e26 * _e27) * (vec2(3f) - (2f * _e31)));
    let _e36 = i;
    let _e37 = dr_cloudSky1_vert_skyHash(_e36);
    let _e38 = i;
    let _e43 = dr_cloudSky1_vert_skyHash((_e38 + vec2<f32>(1f, 0f)));
    let _e44 = f;
    let _e47 = i;
    let _e52 = dr_cloudSky1_vert_skyHash((_e47 + vec2<f32>(0f, 1f)));
    let _e53 = i;
    let _e58 = dr_cloudSky1_vert_skyHash((_e53 + vec2<f32>(1f, 1f)));
    let _e59 = f;
    let _e62 = f;
    return mix(mix(_e37, _e43, _e44.x), mix(_e52, _e58, _e59.x), _e62.y);
}

fn dr_cloudSky1_vert_field(p_4: vec2<f32>, far: f32) -> f32 {
    var p_5: vec2<f32>;
    var far_1: f32;
    var q: vec2<f32>;
    var n: f32;

    p_5 = p_4;
    far_1 = far;
    let _e22 = p_5;
    let _e25 = dr_cloudSky1_vert_global.uTime;
    let _e28 = dr_cloudSky1_vert_global.uTime;
    q = ((_e22 * 0.016f) + vec2<f32>((_e25 * 0.0032f), (_e28 * 0.0011f)));
    let _e34 = q;
    let _e35 = dr_cloudSky1_vert_skyNoise(_e34);
    let _e38 = q;
    let _e44 = dr_cloudSky1_vert_skyNoise(((_e38 * 2.13f) + vec2(7.1f)));
    n = ((_e35 * 0.6f) + (_e44 * 0.28f));
    let _e49 = n;
    let _e50 = q;
    let _e56 = dr_cloudSky1_vert_skyNoise(((_e50 * 3.1f) + vec2(13.7f)));
    let _e61 = far_1;
    n = (_e49 + (((_e56 - 0.5f) * 0.26f) * _e61));
    let _e64 = n;
    n = clamp(_e64, 0f, 1f);
    let _e70 = n;
    let _e73 = n;
    return (1f - ((1f - _e70) * (1f - _e73)));
}

fn dr_cloudSky1_vert_main_1() {
    var w: vec3<f32>;
    var far_2: f32;
    var h: f32;
    var e: f32 = 3f;
    var hx: f32;
    var hz: f32;

    let _e18 = dr_cloudSky1_vert_global.modelMatrix;
    let _e19 = dr_cloudSky1_vert_position_1;
    w = (_e18 * vec4<f32>(_e19.x, _e19.y, _e19.z, 1f)).xyz;
    let _e31 = w;
    let _e33 = dr_cloudSky1_vert_global.cameraPosition;
    far_2 = (1f - smoothstep(150f, 400f, length((_e31.xz - _e33.xz))));
    let _e40 = w;
    let _e42 = far_2;
    let _e43 = dr_cloudSky1_vert_field(_e40.xz, _e42);
    h = _e43;
    let _e47 = w;
    let _e49 = e;
    let _e53 = far_2;
    let _e54 = dr_cloudSky1_vert_field((_e47.xz + vec2<f32>(_e49, 0f)), _e53);
    hx = _e54;
    let _e56 = w;
    let _e59 = e;
    let _e62 = far_2;
    let _e63 = dr_cloudSky1_vert_field((_e56.xz + vec2<f32>(0f, _e59)), _e62);
    hz = _e63;
    let _e66 = dr_cloudSky1_vert_global.uSeaY;
    let _e67 = dr_cloudSky1_vert_global.uAmp;
    let _e68 = h;
    w.y = (_e66 + (_e67 * _e68));
    let _e71 = hx;
    let _e72 = h;
    let _e75 = dr_cloudSky1_vert_global.uAmp;
    let _e77 = e;
    let _e80 = hz;
    let _e81 = h;
    let _e84 = dr_cloudSky1_vert_global.uAmp;
    let _e86 = e;
    dr_cloudSky1_vert_vN = normalize(vec3<f32>(((-((_e71 - _e72)) * _e75) / _e77), 1f, ((-((_e80 - _e81)) * _e84) / _e86)));
    let _e90 = h;
    dr_cloudSky1_vert_vH = _e90;
    let _e91 = w;
    dr_cloudSky1_vert_vW = _e91;
    let _e93 = dr_cloudSky1_vert_global.projectionMatrix;
    let _e94 = dr_cloudSky1_vert_global.viewMatrix;
    let _e96 = w;
    dr_cloudSky1_vert_gl_Position = ((_e93 * _e94) * vec4<f32>(_e96.x, _e96.y, _e96.z, 1f));
    return;
}

fn dr_cloudSky1_vert_main(position: vec3<f32>) -> dr_cloudSky1_vert_VertexOutput {
    dr_cloudSky1_vert_position_1 = position;
    dr_cloudSky1_vert_main_1();
    let _e25 = dr_cloudSky1_vert_vW;
    let _e27 = dr_cloudSky1_vert_vN;
    let _e29 = dr_cloudSky1_vert_vH;
    let _e31 = dr_cloudSky1_vert_gl_Position;
    return dr_cloudSky1_vert_VertexOutput(_e25, _e27, _e29, _e31);
}
`},fragment:{uniforms:[{name:"uHor",type:"vec3"},{name:"uRose",type:"vec3"},{name:"uMoon",type:"vec3"},{name:"uMoonDir",type:"vec3"},{name:"uTop",type:"vec3"},{name:"uTrough",type:"vec3"},{name:"uTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vW",type:"vec3"},{name:"vN",type:"vec3"},{name:"vH",type:"float"}],outputs:[],wgsl:`fn dr_cloudSky1_frag(arg_uHor: vec3f, arg_uRose: vec3f, arg_uMoon: vec3f, arg_uMoonDir: vec3f, arg_uTop: vec3f, arg_uTrough: vec3f, arg_uTime: f32, arg_cameraPosition: vec3f, in_vW: vec3f, in_vN: vec3f, in_vH: f32) -> vec4f {
dr_cloudSky1_frag_global = dr_cloudSky1_frag_DrInputs(arg_uHor, arg_uRose, arg_uMoon, arg_uMoonDir, arg_uTop, arg_uTrough, arg_uTime, arg_cameraPosition);
let drResult = dr_cloudSky1_frag_main(in_vW, in_vN, in_vH);
return drResult.dr_cloudSky1_frag_drColor;
}
struct dr_cloudSky1_frag_DrInputs {
    uHor: vec3<f32>,
    uRose: vec3<f32>,
    uMoon: vec3<f32>,
    uMoonDir: vec3<f32>,
    uTop: vec3<f32>,
    uTrough: vec3<f32>,
    uTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_cloudSky1_frag_FragmentOutput {
    dr_cloudSky1_frag_drColor: vec4<f32>,
}

var<private> dr_cloudSky1_frag_vW_1: vec3<f32>;
var<private> dr_cloudSky1_frag_vN_1: vec3<f32>;
var<private> dr_cloudSky1_frag_vH_1: f32;
var<private> dr_cloudSky1_frag_drColor: vec4<f32>;
var<private> dr_cloudSky1_frag_global: dr_cloudSky1_frag_DrInputs;

fn dr_cloudSky1_frag_skyHash(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e22 = p_1;
    p_1 = fract((_e22 * vec2<f32>(233.34f, 851.73f)));
    let _e28 = p_1;
    let _e29 = p_1;
    let _e30 = p_1;
    p_1 = (_e28 + vec2(dot(_e29, (_e30 + vec2(23.45f)))));
    let _e37 = p_1;
    let _e39 = p_1;
    return fract((_e37.x * _e39.y));
}

fn dr_cloudSky1_frag_skyNoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_3 = p_2;
    let _e22 = p_3;
    i = floor(_e22);
    let _e25 = p_3;
    f = fract(_e25);
    let _e28 = f;
    let _e29 = f;
    let _e33 = f;
    f = ((_e28 * _e29) * (vec2(3f) - (2f * _e33)));
    let _e38 = i;
    let _e39 = dr_cloudSky1_frag_skyHash(_e38);
    let _e40 = i;
    let _e45 = dr_cloudSky1_frag_skyHash((_e40 + vec2<f32>(1f, 0f)));
    let _e46 = f;
    let _e49 = i;
    let _e54 = dr_cloudSky1_frag_skyHash((_e49 + vec2<f32>(0f, 1f)));
    let _e55 = i;
    let _e60 = dr_cloudSky1_frag_skyHash((_e55 + vec2<f32>(1f, 1f)));
    let _e61 = f;
    let _e64 = f;
    return mix(mix(_e39, _e45, _e46.x), mix(_e54, _e60, _e61.x), _e64.y);
}

fn dr_cloudSky1_frag_skyHorizon(d: vec3<f32>, hor: vec3<f32>, rose: vec3<f32>, moon: vec3<f32>, md: vec3<f32>) -> vec3<f32> {
    var d_1: vec3<f32>;
    var hor_1: vec3<f32>;
    var rose_1: vec3<f32>;
    var moon_1: vec3<f32>;
    var md_1: vec3<f32>;
    var hz: vec2<f32>;
    var mz: vec2<f32>;
    var side: f32;

    d_1 = d;
    hor_1 = hor;
    rose_1 = rose;
    moon_1 = moon;
    md_1 = md;
    let _e30 = d_1;
    hz = normalize((_e30.xz + vec2(0.00001f)));
    let _e37 = md_1;
    mz = normalize((_e37.xz + vec2(0.00001f)));
    let _e44 = hz;
    let _e45 = mz;
    side = ((dot(_e44, _e45) * 0.5f) + 0.5f);
    let _e52 = hor_1;
    let _e55 = rose_1;
    let _e58 = moon_1;
    let _e61 = side;
    let _e62 = side;
    let _e64 = side;
    return ((_e52 * 1.3f) + mix((_e55 * 0.08f), (_e58 * 0.12f), vec3(((_e61 * _e62) * _e64))));
}

fn dr_cloudSky1_frag_main_1() {
    var md_2: vec3<f32>;
    var nrm: vec3<f32>;
    var ray: vec3<f32>;
    var dist: f32;
    var v: vec3<f32>;
    var q: vec2<f32>;
    var dn: f32;
    var dl: f32;
    var shade: f32;
    var detail: f32;
    var sn: vec3<f32>;
    var lam: f32;
    var lit: f32;
    var height: f32;
    var col: vec3<f32>;
    var vz: vec2<f32>;
    var fwd: f32;
    var hz_1: vec3<f32>;
    var fade: f32;

    let _e20 = dr_cloudSky1_frag_global.uMoonDir;
    md_2 = normalize(_e20);
    let _e23 = dr_cloudSky1_frag_vN_1;
    nrm = normalize(_e23);
    let _e26 = dr_cloudSky1_frag_vW_1;
    let _e27 = dr_cloudSky1_frag_global.cameraPosition;
    ray = (_e26 - _e27);
    let _e30 = ray;
    dist = length(_e30);
    let _e33 = ray;
    let _e34 = dist;
    v = (_e33 / vec3(max(_e34, 0.001f)));
    let _e40 = dr_cloudSky1_frag_vW_1;
    let _e44 = dr_cloudSky1_frag_global.uTime;
    let _e47 = dr_cloudSky1_frag_global.uTime;
    q = ((_e40.xz * 0.06f) + vec2<f32>((_e44 * 0.012f), (_e47 * 0.005f)));
    let _e53 = q;
    let _e54 = dr_cloudSky1_frag_skyNoise(_e53);
    dn = abs(((_e54 * 2f) - 1f));
    let _e61 = dn;
    dn = sqrt(_e61);
    let _e63 = dn;
    let _e66 = q;
    let _e72 = dr_cloudSky1_frag_skyNoise(((_e66 * 2.3f) + vec2(3.1f)));
    dn = ((_e63 * 0.65f) + (_e72 * 0.35f));
    let _e76 = q;
    let _e77 = md_2;
    let _e86 = dr_cloudSky1_frag_skyNoise((_e76 + (normalize((_e77.xz + vec2(0.00001f))) * 0.45f)));
    dl = _e86;
    let _e88 = dl;
    let _e89 = dn;
    shade = clamp(((_e88 - _e89) * 2.2f), 0f, 1f);
    let _e100 = dist;
    detail = (1f - smoothstep(120f, 380f, _e100));
    let _e104 = nrm;
    let _e108 = nrm;
    let _e110 = nrm;
    sn = normalize(vec3<f32>((_e104.x * 2f), _e108.y, (_e110.z * 2f)));
    let _e117 = sn;
    let _e118 = md_2;
    lam = clamp(((dot(_e117, _e118) * 0.8f) + 0.3f), 0f, 1f);
    let _e128 = lam;
    let _e131 = shade;
    let _e133 = detail;
    let _e140 = dn;
    let _e143 = detail;
    lit = ((_e128 * (1f - ((0.55f * _e131) * _e133))) * mix(1f, (0.72f + (0.4f * _e140)), _e143));
    let _e147 = dr_cloudSky1_frag_vH_1;
    let _e150 = dn;
    let _e155 = detail;
    height = clamp(((_e147 * 0.9f) + (((_e150 - 0.5f) * 0.35f) * _e155)), 0f, 1f);
    let _e162 = dr_cloudSky1_frag_global.uTrough;
    let _e163 = dr_cloudSky1_frag_global.uTop;
    let _e166 = height;
    let _e169 = lit;
    col = mix(_e162, _e163, vec3(smoothstep(0.1f, 1f, ((_e166 * 0.5f) + (_e169 * 0.65f)))));
    let _e177 = col;
    let _e180 = lit;
    col = (_e177 * (0.5f + (0.75f * _e180)));
    let _e184 = col;
    let _e185 = dr_cloudSky1_frag_global.uRose;
    let _e189 = lit;
    let _e192 = height;
    col = mix(_e184, (_e185 * 0.5f), vec3((((1f - _e189) * (1f - _e192)) * 0.18f)));
    let _e199 = v;
    vz = normalize((_e199.xz + vec2(0.00001f)));
    let _e206 = vz;
    let _e207 = md_2;
    fwd = pow(max(dot(_e206, normalize((_e207.xz + vec2(0.00001f)))), 0f), 5f);
    let _e219 = col;
    let _e220 = dr_cloudSky1_frag_global.uMoon;
    let _e221 = fwd;
    let _e223 = lit;
    let _e225 = height;
    let _e231 = dist;
    col = (_e219 + (((((_e220 * _e221) * _e223) * _e225) * 0.12f) * smoothstep(40f, 260f, _e231)));
    let _e235 = v;
    let _e236 = dr_cloudSky1_frag_global.uHor;
    let _e237 = dr_cloudSky1_frag_global.uRose;
    let _e238 = dr_cloudSky1_frag_global.uMoon;
    let _e239 = md_2;
    let _e240 = dr_cloudSky1_frag_skyHorizon(_e235, _e236, _e237, _e238, _e239);
    hz_1 = _e240;
    let _e243 = dist;
    fade = (1f - exp((-(max((_e243 - 60f), 0f)) / 420f)));
    let _e254 = fade;
    let _e257 = dist;
    fade = max(_e254, smoothstep(520f, 820f, _e257));
    let _e260 = col;
    let _e261 = hz_1;
    let _e262 = fade;
    col = mix(_e260, _e261, vec3(_e262));
    let _e265 = col;
    dr_cloudSky1_frag_drColor = vec4<f32>(_e265.x, _e265.y, _e265.z, 1f);
    return;
}

fn dr_cloudSky1_frag_main(vW: vec3<f32>, vN: vec3<f32>, vH: f32) -> dr_cloudSky1_frag_FragmentOutput {
    dr_cloudSky1_frag_vW_1 = vW;
    dr_cloudSky1_frag_vN_1 = vN;
    dr_cloudSky1_frag_vH_1 = vH;
    dr_cloudSky1_frag_main_1();
    let _e31 = dr_cloudSky1_frag_drColor;
    return dr_cloudSky1_frag_FragmentOutput(_e31);
}
`}},"1q3b5xa.xgt6bm":{name:"cloudSky2",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"color",type:"vec3"},{name:"aHaze",type:"float"},{name:"aMist",type:"float"},{name:"position",type:"vec3"}],outputs:[{name:"vCol",type:"vec3",read:"dr_cloudSky2_vertResult.dr_cloudSky2_vert_vCol"},{name:"vW",type:"vec3",read:"dr_cloudSky2_vertResult.dr_cloudSky2_vert_vW"},{name:"vHaze",type:"float",read:"dr_cloudSky2_vertResult.dr_cloudSky2_vert_vHaze"},{name:"vMist",type:"float",read:"dr_cloudSky2_vertResult.dr_cloudSky2_vert_vMist"}],wgsl:`fn dr_cloudSky2_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_color: vec3f, in_aHaze: f32, in_aMist: f32, in_position: vec3f) -> vec4f {
dr_cloudSky2_vert_global = dr_cloudSky2_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_cloudSky2_vertResult = dr_cloudSky2_vert_main(in_color, in_aHaze, in_aMist, in_position);
return dr_cloudSky2_vertResult.dr_cloudSky2_vert_gl_Position;
}
var<private> dr_cloudSky2_vertResult: dr_cloudSky2_vert_VertexOutput;
struct dr_cloudSky2_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_cloudSky2_vert_VertexOutput {
    dr_cloudSky2_vert_vCol: vec3<f32>,
    dr_cloudSky2_vert_vW: vec3<f32>,
    dr_cloudSky2_vert_vHaze: f32,
    dr_cloudSky2_vert_vMist: f32,
    dr_cloudSky2_vert_gl_Position: vec4<f32>,
}

var<private> dr_cloudSky2_vert_color_1: vec3<f32>;
var<private> dr_cloudSky2_vert_aHaze_1: f32;
var<private> dr_cloudSky2_vert_aMist_1: f32;
var<private> dr_cloudSky2_vert_position_1: vec3<f32>;
var<private> dr_cloudSky2_vert_vCol: vec3<f32>;
var<private> dr_cloudSky2_vert_vW: vec3<f32>;
var<private> dr_cloudSky2_vert_vHaze: f32;
var<private> dr_cloudSky2_vert_vMist: f32;
var<private> dr_cloudSky2_vert_global: dr_cloudSky2_vert_DrInputs;
var<private> dr_cloudSky2_vert_gl_Position: vec4<f32>;

fn dr_cloudSky2_vert_main_1() {
    var w: vec4<f32>;

    let _e14 = dr_cloudSky2_vert_color_1;
    dr_cloudSky2_vert_vCol = _e14;
    let _e15 = dr_cloudSky2_vert_aHaze_1;
    dr_cloudSky2_vert_vHaze = _e15;
    let _e16 = dr_cloudSky2_vert_aMist_1;
    dr_cloudSky2_vert_vMist = _e16;
    let _e17 = dr_cloudSky2_vert_global.modelMatrix;
    let _e18 = dr_cloudSky2_vert_position_1;
    w = (_e17 * vec4<f32>(_e18.x, _e18.y, _e18.z, 1f));
    let _e26 = w;
    dr_cloudSky2_vert_vW = _e26.xyz;
    let _e29 = dr_cloudSky2_vert_global.projectionMatrix;
    let _e30 = dr_cloudSky2_vert_global.viewMatrix;
    let _e32 = w;
    dr_cloudSky2_vert_gl_Position = ((_e29 * _e30) * _e32);
    return;
}

fn dr_cloudSky2_vert_main(color: vec3<f32>, aHaze: f32, aMist: f32, position: vec3<f32>) -> dr_cloudSky2_vert_VertexOutput {
    dr_cloudSky2_vert_color_1 = color;
    dr_cloudSky2_vert_aHaze_1 = aHaze;
    dr_cloudSky2_vert_aMist_1 = aMist;
    dr_cloudSky2_vert_position_1 = position;
    dr_cloudSky2_vert_main_1();
    let _e31 = dr_cloudSky2_vert_vCol;
    let _e33 = dr_cloudSky2_vert_vW;
    let _e35 = dr_cloudSky2_vert_vHaze;
    let _e37 = dr_cloudSky2_vert_vMist;
    let _e39 = dr_cloudSky2_vert_gl_Position;
    return dr_cloudSky2_vert_VertexOutput(_e31, _e33, _e35, _e37, _e39);
}
`},fragment:{uniforms:[{name:"uHor",type:"vec3"},{name:"uRose",type:"vec3"},{name:"uMoon",type:"vec3"},{name:"uMoonDir",type:"vec3"},{name:"uMistLit",type:"vec3"},{name:"uSeaTop",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vCol",type:"vec3"},{name:"vW",type:"vec3"},{name:"vHaze",type:"float"},{name:"vMist",type:"float"}],outputs:[],wgsl:`fn dr_cloudSky2_frag(arg_uHor: vec3f, arg_uRose: vec3f, arg_uMoon: vec3f, arg_uMoonDir: vec3f, arg_uMistLit: vec3f, arg_uSeaTop: f32, arg_cameraPosition: vec3f, in_vCol: vec3f, in_vW: vec3f, in_vHaze: f32, in_vMist: f32) -> vec4f {
dr_cloudSky2_frag_global = dr_cloudSky2_frag_DrInputs(arg_uHor, arg_uRose, arg_uMoon, arg_uMoonDir, arg_uMistLit, arg_uSeaTop, arg_cameraPosition);
let drResult = dr_cloudSky2_frag_main(in_vCol, in_vW, in_vHaze, in_vMist);
return drResult.dr_cloudSky2_frag_drColor;
}
struct dr_cloudSky2_frag_DrInputs {
    uHor: vec3<f32>,
    uRose: vec3<f32>,
    uMoon: vec3<f32>,
    uMoonDir: vec3<f32>,
    uMistLit: vec3<f32>,
    uSeaTop: f32,
    cameraPosition: vec3<f32>,
}

struct dr_cloudSky2_frag_FragmentOutput {
    dr_cloudSky2_frag_drColor: vec4<f32>,
}

var<private> dr_cloudSky2_frag_vCol_1: vec3<f32>;
var<private> dr_cloudSky2_frag_vW_1: vec3<f32>;
var<private> dr_cloudSky2_frag_vHaze_1: f32;
var<private> dr_cloudSky2_frag_vMist_1: f32;
var<private> dr_cloudSky2_frag_drColor: vec4<f32>;
var<private> dr_cloudSky2_frag_global: dr_cloudSky2_frag_DrInputs;

fn dr_cloudSky2_frag_skyHorizon(d: vec3<f32>, hor: vec3<f32>, rose: vec3<f32>, moon: vec3<f32>, md: vec3<f32>) -> vec3<f32> {
    var d_1: vec3<f32>;
    var hor_1: vec3<f32>;
    var rose_1: vec3<f32>;
    var moon_1: vec3<f32>;
    var md_1: vec3<f32>;
    var hz: vec2<f32>;
    var mz: vec2<f32>;
    var side: f32;

    d_1 = d;
    hor_1 = hor;
    rose_1 = rose;
    moon_1 = moon;
    md_1 = md;
    let _e29 = d_1;
    hz = normalize((_e29.xz + vec2(0.00001f)));
    let _e36 = md_1;
    mz = normalize((_e36.xz + vec2(0.00001f)));
    let _e43 = hz;
    let _e44 = mz;
    side = ((dot(_e43, _e44) * 0.5f) + 0.5f);
    let _e51 = hor_1;
    let _e54 = rose_1;
    let _e57 = moon_1;
    let _e60 = side;
    let _e61 = side;
    let _e63 = side;
    return ((_e51 * 1.3f) + mix((_e54 * 0.08f), (_e57 * 0.12f), vec3(((_e60 * _e61) * _e63))));
}

fn dr_cloudSky2_frag_main_1() {
    var v: vec3<f32>;
    var hz_1: vec3<f32>;
    var col: vec3<f32>;
    var m: f32;

    let _e19 = dr_cloudSky2_frag_vW_1;
    let _e20 = dr_cloudSky2_frag_global.cameraPosition;
    v = normalize((_e19 - _e20));
    let _e24 = v;
    let _e25 = dr_cloudSky2_frag_global.uHor;
    let _e26 = dr_cloudSky2_frag_global.uRose;
    let _e27 = dr_cloudSky2_frag_global.uMoon;
    let _e28 = dr_cloudSky2_frag_global.uMoonDir;
    let _e30 = dr_cloudSky2_frag_skyHorizon(_e24, _e25, _e26, _e27, normalize(_e28));
    hz_1 = _e30;
    let _e32 = dr_cloudSky2_frag_vCol_1;
    let _e33 = hz_1;
    let _e34 = dr_cloudSky2_frag_vHaze_1;
    col = mix(_e32, _e33, vec3(_e34));
    let _e38 = dr_cloudSky2_frag_global.uSeaTop;
    let _e41 = dr_cloudSky2_frag_global.uSeaTop;
    let _e44 = dr_cloudSky2_frag_vW_1;
    let _e47 = dr_cloudSky2_frag_vMist_1;
    m = (smoothstep((_e38 + 26f), (_e41 - 2f), _e44.y) * _e47);
    let _e50 = col;
    let _e51 = hz_1;
    let _e52 = dr_cloudSky2_frag_global.uMistLit;
    let _e56 = m;
    col = mix(_e50, mix(_e51, _e52, vec3(0.55f)), vec3((_e56 * 0.92f)));
    let _e61 = col;
    dr_cloudSky2_frag_drColor = vec4<f32>(_e61.x, _e61.y, _e61.z, 1f);
    return;
}

fn dr_cloudSky2_frag_main(vCol: vec3<f32>, vW: vec3<f32>, vHaze: f32, vMist: f32) -> dr_cloudSky2_frag_FragmentOutput {
    dr_cloudSky2_frag_vCol_1 = vCol;
    dr_cloudSky2_frag_vW_1 = vW;
    dr_cloudSky2_frag_vHaze_1 = vHaze;
    dr_cloudSky2_frag_vMist_1 = vMist;
    dr_cloudSky2_frag_main_1();
    let _e33 = dr_cloudSky2_frag_drColor;
    return dr_cloudSky2_frag_FragmentOutput(_e33);
}
`}},"z4ctxl.wzqyki.USE_COLOR_ALPHA..USE_UV.":{name:"quarks",vertex:{uniforms:[{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"color",type:"vec4"},{name:"offset",type:"vec3"},{name:"rotation",type:"float"},{name:"size",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"vColor",type:"vec4",read:"dr_quarks_vertResult.dr_quarks_vert_vColor"}],wgsl:`fn dr_quarks_vert(arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_color: vec4f, in_offset: vec3f, in_rotation: f32, in_size: vec3f, in_position: vec3f) -> vec4f {
dr_quarks_vert_global = dr_quarks_vert_DrInputs(arg_modelViewMatrix, arg_projectionMatrix);
dr_quarks_vertResult = dr_quarks_vert_main(in_color, in_offset, in_rotation, in_size, in_position);
return dr_quarks_vertResult.dr_quarks_vert_gl_Position;
}
var<private> dr_quarks_vertResult: dr_quarks_vert_VertexOutput;
struct dr_quarks_vert_DrInputs {
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_quarks_vert_VertexOutput {
    dr_quarks_vert_vColor: vec4<f32>,
    dr_quarks_vert_gl_Position: vec4<f32>,
}

var<private> dr_quarks_vert_color_1: vec4<f32>;
var<private> dr_quarks_vert_offset_1: vec3<f32>;
var<private> dr_quarks_vert_rotation_1: f32;
var<private> dr_quarks_vert_size_1: vec3<f32>;
var<private> dr_quarks_vert_position_1: vec3<f32>;
var<private> dr_quarks_vert_vColor: vec4<f32>;
var<private> dr_quarks_vert_global: dr_quarks_vert_DrInputs;
var<private> dr_quarks_vert_gl_Position: vec4<f32>;

fn dr_quarks_vert_main_1() {
    var alignedPosition: vec2<f32>;
    var rotatedPosition: vec2<f32>;
    var mvPosition: vec4<f32>;

    let _e10 = dr_quarks_vert_position_1;
    let _e12 = dr_quarks_vert_size_1;
    alignedPosition = (_e10.xy * _e12.xy);
    let _e18 = dr_quarks_vert_rotation_1;
    let _e20 = alignedPosition;
    let _e23 = dr_quarks_vert_rotation_1;
    let _e25 = alignedPosition;
    rotatedPosition.x = ((cos(_e18) * _e20.x) - (sin(_e23) * _e25.y));
    let _e30 = dr_quarks_vert_rotation_1;
    let _e32 = alignedPosition;
    let _e35 = dr_quarks_vert_rotation_1;
    let _e37 = alignedPosition;
    rotatedPosition.y = ((sin(_e30) * _e32.x) + (cos(_e35) * _e37.y));
    let _e41 = dr_quarks_vert_global.modelViewMatrix;
    let _e42 = dr_quarks_vert_offset_1;
    mvPosition = (_e41 * vec4<f32>(_e42.x, _e42.y, _e42.z, 1f));
    let _e50 = mvPosition;
    let _e52 = mvPosition;
    let _e54 = rotatedPosition;
    let _e55 = (_e52.xy + _e54);
    mvPosition.x = _e55.x;
    mvPosition.y = _e55.y;
    let _e60 = dr_quarks_vert_color_1;
    dr_quarks_vert_vColor = _e60;
    let _e62 = dr_quarks_vert_global.projectionMatrix;
    let _e63 = mvPosition;
    dr_quarks_vert_gl_Position = (_e62 * _e63);
    return;
}

fn dr_quarks_vert_main(color: vec4<f32>, offset: vec3<f32>, rotation: f32, size: vec3<f32>, position: vec3<f32>) -> dr_quarks_vert_VertexOutput {
    dr_quarks_vert_color_1 = color;
    dr_quarks_vert_offset_1 = offset;
    dr_quarks_vert_rotation_1 = rotation;
    dr_quarks_vert_size_1 = size;
    dr_quarks_vert_position_1 = position;
    dr_quarks_vert_main_1();
    let _e27 = dr_quarks_vert_vColor;
    let _e29 = dr_quarks_vert_gl_Position;
    return dr_quarks_vert_VertexOutput(_e27, _e29);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"vColor",type:"vec4"}],outputs:[],wgsl:`fn dr_quarks_frag(in_vColor: vec4f) -> vec4f {
let drResult = dr_quarks_frag_main(in_vColor);
return drResult.dr_quarks_frag_drColor;
}
struct dr_quarks_frag_FragmentOutput {
    dr_quarks_frag_drColor: vec4<f32>,
}

var<private> dr_quarks_frag_vColor_1: vec4<f32>;
var<private> dr_quarks_frag_drColor: vec4<f32>;

fn dr_quarks_frag_main_1() {
    var outgoingLight: vec3<f32> = vec3(0f);
    var diffuseColor: vec4<f32>;

    let _e5 = dr_quarks_frag_vColor_1;
    diffuseColor = _e5;
    let _e7 = diffuseColor;
    outgoingLight = _e7.xyz;
    let _e9 = outgoingLight;
    let _e10 = diffuseColor;
    dr_quarks_frag_drColor = vec4<f32>(_e9.x, _e9.y, _e9.z, _e10.w);
    return;
}

fn dr_quarks_frag_main(vColor: vec4<f32>) -> dr_quarks_frag_FragmentOutput {
    dr_quarks_frag_vColor_1 = vColor;
    dr_quarks_frag_main_1();
    let _e7 = dr_quarks_frag_drColor;
    return dr_quarks_frag_FragmentOutput(_e7);
}
`}},"12ke429.3xxx6j":{name:"station",vertex:{uniforms:[{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vP",type:"vec2",read:"dr_station_vertResult.dr_station_vert_vP"}],wgsl:`fn dr_station_vert(arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f) -> vec4f {
dr_station_vert_global = dr_station_vert_DrInputs(arg_modelViewMatrix, arg_projectionMatrix);
dr_station_vertResult = dr_station_vert_main(in_position);
return dr_station_vertResult.dr_station_vert_gl_Position;
}
var<private> dr_station_vertResult: dr_station_vert_VertexOutput;
struct dr_station_vert_DrInputs {
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_station_vert_VertexOutput {
    dr_station_vert_vP: vec2<f32>,
    dr_station_vert_gl_Position: vec4<f32>,
}

var<private> dr_station_vert_position_1: vec3<f32>;
var<private> dr_station_vert_vP: vec2<f32>;
var<private> dr_station_vert_global: dr_station_vert_DrInputs;
var<private> dr_station_vert_gl_Position: vec4<f32>;

fn dr_station_vert_main_1() {
    let _e6 = dr_station_vert_position_1;
    dr_station_vert_vP = _e6.xy;
    let _e9 = dr_station_vert_global.projectionMatrix;
    let _e10 = dr_station_vert_global.modelViewMatrix;
    let _e12 = dr_station_vert_position_1;
    dr_station_vert_gl_Position = ((_e9 * _e10) * vec4<f32>(_e12.x, _e12.y, _e12.z, 1f));
    return;
}

fn dr_station_vert_main(position: vec3<f32>) -> dr_station_vert_VertexOutput {
    dr_station_vert_position_1 = position;
    dr_station_vert_main_1();
    let _e11 = dr_station_vert_vP;
    let _e13 = dr_station_vert_gl_Position;
    return dr_station_vert_VertexOutput(_e11, _e13);
}
`},fragment:{uniforms:[{name:"uGold",type:"vec3"},{name:"uAlpha",type:"float"},{name:"uFill",type:"float"},{name:"uProgress",type:"float"},{name:"uLit",type:"float"},{name:"uArea",type:"float"}],textures:[],inputs:[{name:"vP",type:"vec2"}],outputs:[],wgsl:`fn dr_station_frag(arg_uGold: vec3f, arg_uAlpha: f32, arg_uFill: f32, arg_uProgress: f32, arg_uLit: f32, arg_uArea: f32, in_vP: vec2f) -> vec4f {
dr_station_frag_global = dr_station_frag_DrInputs(arg_uGold, arg_uAlpha, arg_uFill, arg_uProgress, arg_uLit, arg_uArea);
let drResult = dr_station_frag_main(in_vP);
return drResult.dr_station_frag_drColor;
}
struct dr_station_frag_DrInputs {
    uGold: vec3<f32>,
    uAlpha: f32,
    uFill: f32,
    uProgress: f32,
    uLit: f32,
    uArea: f32,
}

struct dr_station_frag_FragmentOutput {
    dr_station_frag_drColor: vec4<f32>,
}

var<private> dr_station_frag_vP_1: vec2<f32>;
var<private> dr_station_frag_drColor: vec4<f32>;
var<private> dr_station_frag_global: dr_station_frag_DrInputs;

fn dr_station_frag_h21_(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e16 = p_1;
    p_1 = fract((_e16 * vec2<f32>(123.34f, 456.21f)));
    let _e22 = p_1;
    let _e23 = p_1;
    let _e24 = p_1;
    p_1 = (_e22 + vec2(dot(_e23, (_e24 + vec2(45.32f)))));
    let _e31 = p_1;
    let _e33 = p_1;
    return fract((_e31.x * _e33.y));
}

fn dr_station_frag_vnoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e16 = p_3;
    i = floor(_e16);
    let _e19 = p_3;
    f = fract(_e19);
    let _e22 = f;
    let _e23 = f;
    let _e27 = f;
    u = ((_e22 * _e23) * (vec2(3f) - (2f * _e27)));
    let _e33 = i;
    let _e34 = dr_station_frag_h21_(_e33);
    let _e35 = i;
    let _e40 = dr_station_frag_h21_((_e35 + vec2<f32>(1f, 0f)));
    let _e41 = u;
    let _e44 = i;
    let _e49 = dr_station_frag_h21_((_e44 + vec2<f32>(0f, 1f)));
    let _e50 = i;
    let _e55 = dr_station_frag_h21_((_e50 + vec2<f32>(1f, 1f)));
    let _e56 = u;
    let _e59 = u;
    return mix(mix(_e34, _e40, _e41.x), mix(_e49, _e55, _e56.x), _e59.y);
}

fn dr_station_frag_fbm(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e22 = i_1;
        if !((_e22 < 4i)) {
            break;
        }
        {
            let _e29 = s;
            let _e30 = a;
            let _e31 = p_5;
            let _e32 = dr_station_frag_vnoise(_e31);
            s = (_e29 + (_e30 * _e32));
            let _e35 = p_5;
            p_5 = ((_e35 * 2.03f) + vec2(17.1f));
            let _e41 = a;
            a = (_e41 * 0.5f);
        }
        continuing {
            let _e26 = i_1;
            i_1 = (_e26 + 1i);
        }
    }
    let _e44 = s;
    return _e44;
}

fn dr_station_frag_ridged(p_6: vec2<f32>) -> f32 {
    var p_7: vec2<f32>;

    p_7 = p_6;
    let _e17 = p_7;
    let _e18 = dr_station_frag_vnoise(_e17);
    return (1f - abs(((_e18 * 2f) - 1f)));
}

fn dr_station_frag_ribbonProfile(t: f32, side: f32, seed: f32, clock: f32) -> vec3<f32> {
    var t_1: f32;
    var side_1: f32;
    var seed_1: f32;
    var clock_1: f32;
    var v: f32;
    var field: f32;
    var wisp: f32;
    var fill: f32;
    var edge: f32;
    var ends: f32;

    t_1 = t;
    side_1 = side;
    seed_1 = seed;
    clock_1 = clock;
    let _e22 = side_1;
    v = abs(_e22);
    let _e25 = t_1;
    let _e28 = clock_1;
    let _e32 = side_1;
    let _e35 = seed_1;
    let _e40 = dr_station_frag_vnoise(vec2<f32>(((_e25 * 5.4f) - (_e28 * 0.64f)), ((_e32 * 1.8f) + (_e35 * 9.1f))));
    field = _e40;
    let _e46 = field;
    wisp = mix(0.43f, 1f, smoothstep(0.15f, 0.78f, _e46));
    let _e52 = v;
    fill = pow(max(0f, (1f - _e52)), 0.72f);
    let _e60 = v;
    let _e65 = v;
    edge = (smoothstep(0.5f, 0.83f, _e60) * (1f - smoothstep(0.83f, 1f, _e65)));
    let _e72 = t_1;
    let _e77 = t_1;
    ends = (smoothstep(0f, 0.075f, _e72) * smoothstep(0f, 0.095f, (1f - _e77)));
    let _e82 = fill;
    let _e83 = edge;
    let _e86 = fill;
    let _e90 = edge;
    let _e93 = wisp;
    let _e95 = ends;
    return vec3<f32>(_e82, _e83, ((((0.21f + (0.61f * _e86)) + (0.37f * _e90)) * _e93) * _e95));
}

fn dr_station_frag_petalVeins(u_1: f32, v_1: f32) -> f32 {
    var u_2: f32;
    var v_2: f32;
    var rib: f32;
    var lat: f32;

    u_2 = u_1;
    v_2 = v_1;
    let _e21 = v_2;
    rib = (1f - smoothstep(0f, 0.1f, abs(_e21)));
    let _e26 = u_2;
    let _e29 = v_2;
    lat = (abs((fract(((_e26 * 6f) + (abs(_e29) * 1.4f))) - 0.5f)) * 2f);
    let _e44 = lat;
    let _e49 = u_2;
    let _e55 = u_2;
    lat = (((1f - smoothstep(0.015f, 0.19f, _e44)) * smoothstep(0f, 0.14f, _e49)) * (1f - smoothstep(0.76f, 1f, _e55)));
    let _e59 = rib;
    let _e62 = lat;
    let _e68 = v_2;
    return ((_e59 * 0.8f) + ((_e62 * 0.62f) * (1f - smoothstep(0.5f, 0.95f, abs(_e68)))));
}

fn dr_station_frag_main_1() {
    var r: f32;
    var a_1: f32;
    var sector: f32;
    var grain: f32;
    var arc: f32;
    var facet: vec2<f32>;
    var diamond: f32;
    var face: f32;
    var light: f32;
    var local: f32;
    var progress: f32;
    var c: vec3<f32>;
    var alpha: f32;

    let _e14 = dr_station_frag_vP_1;
    r = length(_e14);
    let _e17 = dr_station_frag_vP_1;
    let _e19 = dr_station_frag_vP_1;
    a_1 = atan2(_e17.y, _e19.x);
    let _e23 = a_1;
    sector = fract((((_e23 / 6.283185f) * 4f) + 0.5f));
    let _e32 = dr_station_frag_vP_1;
    let _e35 = dr_station_frag_vnoise((_e32 * 6f));
    grain = _e35;
    let _e37 = sector;
    let _e38 = r;
    let _e45 = dr_station_frag_ribbonProfile(_e37, ((_e38 - 0.85f) / 0.15f), 0.27f, 0f);
    arc = _e45.z;
    let _e48 = arc;
    let _e51 = r;
    let _e56 = r;
    arc = (_e48 * (smoothstep(0.68f, 0.86f, _e51) * (1f - smoothstep(0.93f, 1f, _e56))));
    let _e61 = sector;
    let _e66 = r;
    facet = vec2<f32>(((_e61 - 0.5f) * 5.2f), ((_e66 - 0.82f) * 3.6f));
    let _e76 = facet;
    let _e79 = facet;
    diamond = (1f - smoothstep(0.48f, 0.54f, (abs(_e76.x) + abs(_e79.y))));
    let _e86 = facet;
    let _e91 = facet;
    face = step((abs(_e86.x) * 0.42f), _e91.y);
    let _e97 = grain;
    let _e101 = r;
    let _e107 = r;
    light = ((smoothstep(0.28f, 0.78f, _e97) * smoothstep(0.13f, 0.72f, _e101)) * (1f - smoothstep(0.7f, 0.98f, _e107)));
    let _e112 = dr_station_frag_global.uProgress;
    if (_e112 > 0f) {
        let _e116 = dr_station_frag_global.uProgress;
        let _e119 = dr_station_frag_global.uProgress;
        let _e120 = r;
        local = (1f - smoothstep((_e116 - 0.07f), _e119, _e120));
    } else {
        local = 0f;
    }
    let _e125 = local;
    progress = _e125;
    let _e127 = dr_station_frag_global.uGold;
    let _e130 = dr_station_frag_global.uGold;
    let _e132 = arc;
    let _e136 = face;
    let _e137 = diamond;
    c = mix((_e127 * 0.2f), _e130, vec3(((0.27f + (_e132 * 0.44f)) + ((_e136 * _e137) * 0.39f))));
    let _e145 = c;
    let _e150 = diamond;
    let _e151 = face;
    c = mix(_e145, vec3<f32>(0.92f, 0.77f, 0.39f), vec3(((_e150 * _e151) * 0.4f)));
    let _e158 = arc;
    let _e160 = diamond;
    let _e163 = face;
    let _e168 = dr_station_frag_global.uFill;
    let _e169 = light;
    let _e172 = dr_station_frag_global.uLit;
    let _e176 = progress;
    let _e180 = dr_station_frag_global.uArea;
    let _e186 = r;
    alpha = (((0.76f * _e158) + (_e160 * (0.52f + (0.34f * _e163)))) + (_e168 * (((_e169 * (0.24f + (0.11f * _e172))) + (_e176 * 0.31f)) + ((_e180 * 0.19f) * (1f - smoothstep(0.62f, 0.96f, _e186))))));
    let _e194 = c;
    let _e195 = alpha;
    let _e199 = dr_station_frag_global.uAlpha;
    dr_station_frag_drColor = vec4<f32>(_e194.x, _e194.y, _e194.z, (clamp(_e195, 0f, 1f) * _e199));
    return;
}

fn dr_station_frag_main(vP: vec2<f32>) -> dr_station_frag_FragmentOutput {
    dr_station_frag_vP_1 = vP;
    dr_station_frag_main_1();
    let _e19 = dr_station_frag_drColor;
    return dr_station_frag_FragmentOutput(_e19);
}
`}},"1tbfz1z.1j4ckm0":{name:"signature",vertex:{uniforms:[{name:"uWidth",type:"vec3"},{name:"uViewport",type:"vec4"},{name:"uSilhouette",type:"float"},{name:"uClock",type:"float"},{name:"uMotes",type:"float"},{name:"uPhase",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"normalMatrix",type:"mat3"}],textures:[],inputs:[{name:"strokeCenter",type:"vec3"},{name:"fxSkin",type:"vec4"},{name:"ink",type:"float"},{name:"position",type:"vec3"}],outputs:[{name:"vSkin",type:"vec4",read:"dr_signature_vertResult.dr_signature_vert_vSkin"},{name:"vLocal",type:"vec3",read:"dr_signature_vertResult.dr_signature_vert_vLocal"},{name:"vWorld",type:"vec3",read:"dr_signature_vertResult.dr_signature_vert_vWorld"},{name:"vInk",type:"float",read:"dr_signature_vertResult.dr_signature_vert_vInk"},{name:"vFacing",type:"float",read:"dr_signature_vertResult.dr_signature_vert_vFacing"}],wgsl:`fn dr_signature_vert(arg_uWidth: vec3f, arg_uViewport: vec4f, arg_uSilhouette: f32, arg_uClock: f32, arg_uMotes: f32, arg_uPhase: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_normalMatrix: mat3x3f, in_strokeCenter: vec3f, in_fxSkin: vec4f, in_ink: f32, in_position: vec3f) -> vec4f {
dr_signature_vert_global = dr_signature_vert_DrInputs(arg_uWidth, arg_uViewport, arg_uSilhouette, arg_uClock, arg_uMotes, arg_uPhase, arg_modelMatrix, arg_viewMatrix, arg_modelViewMatrix, arg_projectionMatrix, arg_normalMatrix);
dr_signature_vertResult = dr_signature_vert_main(in_strokeCenter, in_fxSkin, in_ink, in_position);
return dr_signature_vertResult.dr_signature_vert_gl_Position;
}
var<private> dr_signature_vertResult: dr_signature_vert_VertexOutput;
struct dr_signature_vert_DrInputs {
    uWidth: vec3<f32>,
    uViewport: vec4<f32>,
    uSilhouette: f32,
    uClock: f32,
    uMotes: f32,
    uPhase: f32,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    normalMatrix: mat3x3<f32>,
}

struct dr_signature_vert_VertexOutput {
    dr_signature_vert_vSkin: vec4<f32>,
    dr_signature_vert_vLocal: vec3<f32>,
    dr_signature_vert_vWorld: vec3<f32>,
    dr_signature_vert_vInk: f32,
    dr_signature_vert_vFacing: f32,
    dr_signature_vert_gl_Position: vec4<f32>,
}

var<private> dr_signature_vert_strokeCenter_1: vec3<f32>;
var<private> dr_signature_vert_fxSkin_1: vec4<f32>;
var<private> dr_signature_vert_ink_1: f32;
var<private> dr_signature_vert_position_1: vec3<f32>;
var<private> dr_signature_vert_vSkin: vec4<f32>;
var<private> dr_signature_vert_vLocal: vec3<f32>;
var<private> dr_signature_vert_vWorld: vec3<f32>;
var<private> dr_signature_vert_vInk: f32;
var<private> dr_signature_vert_vFacing: f32;
var<private> dr_signature_vert_global: dr_signature_vert_DrInputs;
var<private> dr_signature_vert_gl_Position: vec4<f32>;

fn dr_signature_vert_main_1() {
    var local: vec3<f32>;
    var world: vec4<f32>;
    var life: f32;
    var mv: vec4<f32>;
    var size: f32;
    var pos: vec4<f32>;
    var center: vec4<f32>;
    var offset: vec2<f32>;
    var px: f32;

    let _e31 = dr_signature_vert_fxSkin_1;
    dr_signature_vert_vSkin = _e31;
    let _e32 = dr_signature_vert_ink_1;
    dr_signature_vert_vInk = _e32;
    dr_signature_vert_vFacing = 1f;
    let _e34 = dr_signature_vert_position_1;
    dr_signature_vert_vLocal = _e34;
    let _e35 = dr_signature_vert_position_1;
    local = _e35;
    let _e37 = dr_signature_vert_fxSkin_1;
    let _e41 = dr_signature_vert_fxSkin_1;
    if ((_e37.z > 1.5f) && (_e41.z < 2.5f)) {
        let _e47 = local;
        let _e50 = dr_signature_vert_fxSkin_1;
        let _e54 = dr_signature_vert_global.uPhase;
        let _e60 = dr_signature_vert_fxSkin_1;
        local.y = (_e47.y + ((0.13f * sin(((_e50.x * 4f) - (_e54 * 3.14f)))) * sin((_e60.x * 3.14159f))));
    }
    let _e67 = dr_signature_vert_fxSkin_1;
    if (_e67.z > 5.5f) {
        let _e72 = local;
        let _e75 = dr_signature_vert_global.uClock;
        let _e78 = dr_signature_vert_fxSkin_1;
        let _e83 = dr_signature_vert_fxSkin_1;
        let _e90 = dr_signature_vert_fxSkin_1;
        local.y = (_e72.y + ((0.07f * sin((((_e75 * 2.2f) + (_e78.w * 19f)) + (_e83.x * 4f)))) * _e90.x));
    }
    let _e94 = dr_signature_vert_fxSkin_1;
    if (_e94.z < 0.5f) {
        let _e98 = dr_signature_vert_strokeCenter_1;
        let _e99 = dr_signature_vert_position_1;
        let _e100 = dr_signature_vert_strokeCenter_1;
        let _e102 = dr_signature_vert_global.uWidth;
        local = (_e98 + (((_e99 - _e100) * _e102) * 0.62f));
    }
    let _e107 = dr_signature_vert_global.modelMatrix;
    let _e108 = local;
    world = (_e107 * vec4<f32>(_e108.x, _e108.y, _e108.z, 1f));
    let _e116 = dr_signature_vert_fxSkin_1;
    let _e120 = dr_signature_vert_fxSkin_1;
    if ((_e116.z > 4.5f) && (_e120.z < 5.5f)) {
        {
            let _e125 = dr_signature_vert_global.uClock;
            let _e128 = dr_signature_vert_fxSkin_1;
            life = fract(((_e125 * 0.54f) + _e128.w));
            let _e134 = world;
            let _e137 = life;
            world.y = (_e134.y + (0.57f * _e137));
            let _e140 = world;
            let _e142 = world;
            let _e146 = life;
            let _e148 = dr_signature_vert_fxSkin_1;
            let _e153 = life;
            let _e155 = dr_signature_vert_fxSkin_1;
            let _e161 = (_e142.xz + (0.07f * vec2<f32>(sin(((6.283f * _e146) + _e148.w)), cos(((6.283f * _e153) + _e155.w)))));
            world.x = _e161.x;
            world.z = _e161.y;
        }
    }
    let _e166 = world;
    dr_signature_vert_vWorld = _e166.xyz;
    let _e168 = dr_signature_vert_global.viewMatrix;
    let _e169 = world;
    mv = (_e168 * _e169);
    let _e172 = dr_signature_vert_fxSkin_1;
    let _e176 = dr_signature_vert_fxSkin_1;
    if ((_e172.z > 4.5f) && (_e176.z < 5.5f)) {
        {
            let _e183 = dr_signature_vert_fxSkin_1;
            let _e187 = dr_signature_vert_fxSkin_1;
            let _e189 = dr_signature_vert_global.uMotes;
            size = ((0.082f + (0.071f * _e183.w)) * step(_e187.w, _e189));
            let _e193 = mv;
            let _e195 = mv;
            let _e197 = dr_signature_vert_fxSkin_1;
            let _e203 = dr_signature_vert_fxSkin_1;
            let _e206 = size;
            let _e212 = (_e195.xy + ((vec2<f32>(((_e197.x * 2f) - 1f), _e203.y) * _e206) * vec2<f32>(1f, 1.45f)));
            mv.x = _e212.x;
            mv.y = _e212.y;
        }
    }
    let _e217 = dr_signature_vert_global.projectionMatrix;
    let _e218 = mv;
    pos = (_e217 * _e218);
    let _e221 = dr_signature_vert_fxSkin_1;
    if (_e221.z < 0.5f) {
        {
            let _e225 = dr_signature_vert_global.projectionMatrix;
            let _e226 = dr_signature_vert_global.modelViewMatrix;
            let _e228 = dr_signature_vert_strokeCenter_1;
            center = ((_e225 * _e226) * vec4<f32>(_e228.x, _e228.y, _e228.z, 1f));
            let _e236 = pos;
            let _e239 = pos;
            let _e244 = center;
            let _e247 = center;
            let _e253 = dr_signature_vert_global.uViewport;
            offset = ((((_e236.xy / vec2(max(0.001f, _e239.w))) - (_e244.xy / vec2(max(0.001f, _e247.w)))) * _e253.zw) * 0.5f);
            let _e259 = offset;
            px = length(_e259);
            let _e262 = dr_signature_vert_global.uSilhouette;
            let _e265 = px;
            let _e269 = px;
            if (((_e262 > 0.5f) && (_e265 > 0.01f)) && (_e269 < 1f)) {
                let _e273 = pos;
                let _e275 = pos;
                let _e278 = px;
                let _e280 = offset;
                let _e285 = pos;
                let _e288 = dr_signature_vert_global.uViewport;
                let _e291 = (_e275.xy + (((((1f - _e278) * normalize(_e280)) * 2f) * _e285.w) / _e288.zw));
                pos.x = _e291.x;
                pos.y = _e291.y;
            }
            let _e296 = dr_signature_vert_global.normalMatrix;
            let _e297 = dr_signature_vert_position_1;
            let _e298 = dr_signature_vert_strokeCenter_1;
            let _e303 = mv;
            dr_signature_vert_vFacing = abs(dot(normalize((_e296 * normalize((_e297 - _e298)))), normalize(-(_e303.xyz))));
        }
    }
    let _e310 = pos;
    dr_signature_vert_gl_Position = _e310;
    return;
}

fn dr_signature_vert_main(strokeCenter: vec3<f32>, fxSkin: vec4<f32>, ink: f32, position: vec3<f32>) -> dr_signature_vert_VertexOutput {
    dr_signature_vert_strokeCenter_1 = strokeCenter;
    dr_signature_vert_fxSkin_1 = fxSkin;
    dr_signature_vert_ink_1 = ink;
    dr_signature_vert_position_1 = position;
    dr_signature_vert_main_1();
    let _e49 = dr_signature_vert_vSkin;
    let _e51 = dr_signature_vert_vLocal;
    let _e53 = dr_signature_vert_vWorld;
    let _e55 = dr_signature_vert_vInk;
    let _e57 = dr_signature_vert_vFacing;
    let _e59 = dr_signature_vert_gl_Position;
    return dr_signature_vert_VertexOutput(_e49, _e51, _e53, _e55, _e57, _e59);
}
`},fragment:{uniforms:[{name:"uBody",type:"vec3"},{name:"uTint",type:"vec3"},{name:"uTrim",type:"vec3"},{name:"uAlpha",type:"float"},{name:"uFire",type:"float"},{name:"uEdge",type:"float"},{name:"uSilhouette",type:"float"},{name:"uClock",type:"float"},{name:"uGroundMask",type:"float"},{name:"uMaskCount",type:"int"},{name:"uExtraRisk",type:"float"},{name:"uMasks",type:"vec4",count:12},{name:"uSizes",type:"vec4",count:12}],textures:[],inputs:[{name:"vSkin",type:"vec4"},{name:"vLocal",type:"vec3"},{name:"vWorld",type:"vec3"},{name:"vInk",type:"float"},{name:"vFacing",type:"float"}],outputs:[],wgsl:`fn dr_signature_frag(arg_uBody: vec3f, arg_uTint: vec3f, arg_uTrim: vec3f, arg_uAlpha: f32, arg_uFire: f32, arg_uEdge: f32, arg_uSilhouette: f32, arg_uClock: f32, arg_uGroundMask: f32, arg_uMaskCount: i32, arg_uExtraRisk: f32, arg_uMasks_0: vec4f, arg_uMasks_1: vec4f, arg_uMasks_2: vec4f, arg_uMasks_3: vec4f, arg_uMasks_4: vec4f, arg_uMasks_5: vec4f, arg_uMasks_6: vec4f, arg_uMasks_7: vec4f, arg_uMasks_8: vec4f, arg_uMasks_9: vec4f, arg_uMasks_10: vec4f, arg_uMasks_11: vec4f, arg_uSizes_0: vec4f, arg_uSizes_1: vec4f, arg_uSizes_2: vec4f, arg_uSizes_3: vec4f, arg_uSizes_4: vec4f, arg_uSizes_5: vec4f, arg_uSizes_6: vec4f, arg_uSizes_7: vec4f, arg_uSizes_8: vec4f, arg_uSizes_9: vec4f, arg_uSizes_10: vec4f, arg_uSizes_11: vec4f, in_vSkin: vec4f, in_vLocal: vec3f, in_vWorld: vec3f, in_vInk: f32, in_vFacing: f32) -> vec4f {
dr_signature_frag_global = dr_signature_frag_DrInputs(arg_uBody, arg_uTint, arg_uTrim, arg_uAlpha, arg_uFire, arg_uEdge, arg_uSilhouette, arg_uClock, arg_uGroundMask, arg_uMaskCount, arg_uExtraRisk, array<vec4f,12>(arg_uMasks_0, arg_uMasks_1, arg_uMasks_2, arg_uMasks_3, arg_uMasks_4, arg_uMasks_5, arg_uMasks_6, arg_uMasks_7, arg_uMasks_8, arg_uMasks_9, arg_uMasks_10, arg_uMasks_11), array<vec4f,12>(arg_uSizes_0, arg_uSizes_1, arg_uSizes_2, arg_uSizes_3, arg_uSizes_4, arg_uSizes_5, arg_uSizes_6, arg_uSizes_7, arg_uSizes_8, arg_uSizes_9, arg_uSizes_10, arg_uSizes_11));
let drResult = dr_signature_frag_main(in_vSkin, in_vLocal, in_vWorld, in_vInk, in_vFacing);
return drResult.dr_signature_frag_drColor;
}
struct dr_signature_frag_DrInputs {
    uBody: vec3<f32>,
    uTint: vec3<f32>,
    uTrim: vec3<f32>,
    uAlpha: f32,
    uFire: f32,
    uEdge: f32,
    uSilhouette: f32,
    uClock: f32,
    uGroundMask: f32,
    uMaskCount: i32,
    uExtraRisk: f32,
    uMasks: array<vec4<f32>, 12>,
    uSizes: array<vec4<f32>, 12>,
}

struct dr_signature_frag_FragmentOutput {
    dr_signature_frag_drColor: vec4<f32>,
}

var<private> dr_signature_frag_vSkin_1: vec4<f32>;
var<private> dr_signature_frag_vLocal_1: vec3<f32>;
var<private> dr_signature_frag_vWorld_1: vec3<f32>;
var<private> dr_signature_frag_vInk_1: f32;
var<private> dr_signature_frag_vFacing_1: f32;
var<private> dr_signature_frag_drColor: vec4<f32>;
var<private> dr_signature_frag_global: dr_signature_frag_DrInputs;

fn dr_signature_frag_h21_(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e34 = p_1;
    p_1 = fract((_e34 * vec2<f32>(123.34f, 456.21f)));
    let _e40 = p_1;
    let _e41 = p_1;
    let _e42 = p_1;
    p_1 = (_e40 + vec2(dot(_e41, (_e42 + vec2(45.32f)))));
    let _e49 = p_1;
    let _e51 = p_1;
    return fract((_e49.x * _e51.y));
}

fn dr_signature_frag_vnoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e34 = p_3;
    i = floor(_e34);
    let _e37 = p_3;
    f = fract(_e37);
    let _e40 = f;
    let _e41 = f;
    let _e45 = f;
    u = ((_e40 * _e41) * (vec2(3f) - (2f * _e45)));
    let _e51 = i;
    let _e52 = dr_signature_frag_h21_(_e51);
    let _e53 = i;
    let _e58 = dr_signature_frag_h21_((_e53 + vec2<f32>(1f, 0f)));
    let _e59 = u;
    let _e62 = i;
    let _e67 = dr_signature_frag_h21_((_e62 + vec2<f32>(0f, 1f)));
    let _e68 = i;
    let _e73 = dr_signature_frag_h21_((_e68 + vec2<f32>(1f, 1f)));
    let _e74 = u;
    let _e77 = u;
    return mix(mix(_e52, _e58, _e59.x), mix(_e67, _e73, _e74.x), _e77.y);
}

fn dr_signature_frag_fbm(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e40 = i_1;
        if !((_e40 < 4i)) {
            break;
        }
        {
            let _e47 = s;
            let _e48 = a;
            let _e49 = p_5;
            let _e50 = dr_signature_frag_vnoise(_e49);
            s = (_e47 + (_e48 * _e50));
            let _e53 = p_5;
            p_5 = ((_e53 * 2.03f) + vec2(17.1f));
            let _e59 = a;
            a = (_e59 * 0.5f);
        }
        continuing {
            let _e44 = i_1;
            i_1 = (_e44 + 1i);
        }
    }
    let _e62 = s;
    return _e62;
}

fn dr_signature_frag_ridged(p_6: vec2<f32>) -> f32 {
    var p_7: vec2<f32>;

    p_7 = p_6;
    let _e35 = p_7;
    let _e36 = dr_signature_frag_vnoise(_e35);
    return (1f - abs(((_e36 * 2f) - 1f)));
}

fn dr_signature_frag_ribbonProfile(t: f32, side: f32, seed: f32, clock: f32) -> vec3<f32> {
    var t_1: f32;
    var side_1: f32;
    var seed_1: f32;
    var clock_1: f32;
    var v: f32;
    var field: f32;
    var wisp: f32;
    var fill: f32;
    var edge: f32;
    var ends: f32;

    t_1 = t;
    side_1 = side;
    seed_1 = seed;
    clock_1 = clock;
    let _e40 = side_1;
    v = abs(_e40);
    let _e43 = t_1;
    let _e46 = clock_1;
    let _e50 = side_1;
    let _e53 = seed_1;
    let _e58 = dr_signature_frag_vnoise(vec2<f32>(((_e43 * 5.4f) - (_e46 * 0.64f)), ((_e50 * 1.8f) + (_e53 * 9.1f))));
    field = _e58;
    let _e64 = field;
    wisp = mix(0.43f, 1f, smoothstep(0.15f, 0.78f, _e64));
    let _e70 = v;
    fill = pow(max(0f, (1f - _e70)), 0.72f);
    let _e78 = v;
    let _e83 = v;
    edge = (smoothstep(0.5f, 0.83f, _e78) * (1f - smoothstep(0.83f, 1f, _e83)));
    let _e90 = t_1;
    let _e95 = t_1;
    ends = (smoothstep(0f, 0.075f, _e90) * smoothstep(0f, 0.095f, (1f - _e95)));
    let _e100 = fill;
    let _e101 = edge;
    let _e104 = fill;
    let _e108 = edge;
    let _e111 = wisp;
    let _e113 = ends;
    return vec3<f32>(_e100, _e101, ((((0.21f + (0.61f * _e104)) + (0.37f * _e108)) * _e111) * _e113));
}

fn dr_signature_frag_petalVeins(u_1: f32, v_1: f32) -> f32 {
    var u_2: f32;
    var v_2: f32;
    var rib: f32;
    var lat: f32;

    u_2 = u_1;
    v_2 = v_1;
    let _e39 = v_2;
    rib = (1f - smoothstep(0f, 0.1f, abs(_e39)));
    let _e44 = u_2;
    let _e47 = v_2;
    lat = (abs((fract(((_e44 * 6f) + (abs(_e47) * 1.4f))) - 0.5f)) * 2f);
    let _e62 = lat;
    let _e67 = u_2;
    let _e73 = u_2;
    lat = (((1f - smoothstep(0.015f, 0.19f, _e62)) * smoothstep(0f, 0.14f, _e67)) * (1f - smoothstep(0.76f, 1f, _e73)));
    let _e77 = rib;
    let _e80 = lat;
    let _e86 = v_2;
    return ((_e77 * 0.8f) + ((_e80 * 0.62f) * (1f - smoothstep(0.5f, 0.95f, abs(_e86)))));
}

fn dr_signature_frag_shapeRisk(world: vec2<f32>, pad: f32, m: vec4<f32>, s_1: vec4<f32>) -> f32 {
    var world_1: vec2<f32>;
    var pad_1: f32;
    var m_1: vec4<f32>;
    var s_2: vec4<f32>;
    var v_3: vec2<f32>;
    var q: vec2<f32>;
    var dist: f32;
    var hit: bool;
    var local: f32;

    world_1 = world;
    pad_1 = pad;
    m_1 = m;
    s_2 = s_1;
    let _e40 = world_1;
    let _e41 = m_1;
    v_3 = (_e40 - _e41.xy);
    let _e45 = v_3;
    let _e46 = m_1;
    let _e48 = m_1;
    let _e53 = v_3;
    let _e54 = m_1;
    q = vec2<f32>(dot(_e45, vec2<f32>(_e46.w, -(_e48.z))), dot(_e53, _e54.zw));
    let _e59 = q;
    dist = length(_e59);
    let _e63 = s_2;
    if (_e63.x < 0.5f) {
        let _e67 = dist;
        let _e68 = s_2;
        let _e70 = pad_1;
        hit = (_e67 <= (_e68.y + _e70));
    } else {
        let _e73 = s_2;
        if (_e73.x < 1.5f) {
            let _e77 = dist;
            let _e78 = s_2;
            let _e80 = pad_1;
            let _e83 = dist;
            let _e84 = s_2;
            let _e86 = pad_1;
            hit = ((_e77 <= (_e78.z + _e80)) && (_e83 >= (_e84.y - _e86)));
        } else {
            let _e90 = s_2;
            if (_e90.x < 2.5f) {
                let _e94 = dist;
                let _e95 = s_2;
                let _e97 = pad_1;
                let _e100 = dist;
                let _e101 = pad_1;
                let _e103 = q;
                let _e105 = q;
                let _e109 = s_2;
                let _e112 = pad_1;
                let _e114 = dist;
                hit = ((_e94 <= (_e95.y + _e97)) && ((_e100 <= _e101) || (abs(atan2(_e103.x, _e105.y)) <= (_e109.z + asin(min(1f, (_e112 / max(0.001f, _e114))))))));
            } else {
                let _e123 = q;
                let _e125 = pad_1;
                let _e128 = q;
                let _e130 = s_2;
                let _e132 = pad_1;
                let _e136 = q;
                let _e139 = s_2;
                let _e143 = pad_1;
                hit = (((_e123.y >= -(_e125)) && (_e128.y <= (_e130.y + _e132))) && (abs(_e136.x) <= ((_e139.z * 0.5f) + _e143)));
            }
        }
    }
    let _e147 = hit;
    if _e147 {
        let _e148 = s_2;
        local = _e148.w;
    } else {
        local = 2f;
    }
    let _e152 = local;
    return _e152;
}

fn dr_signature_frag_riskAt(world_2: vec2<f32>, pad_2: f32) -> f32 {
    var world_3: vec2<f32>;
    var pad_3: f32;
    var risk: f32;

    world_3 = world_2;
    pad_3 = pad_2;
    let _e36 = dr_signature_frag_global.uExtraRisk;
    risk = _e36;
    let _e38 = dr_signature_frag_global.uMaskCount;
    let _e41 = risk;
    if ((_e38 <= 0i) || (_e41 <= 0f)) {
        let _e45 = risk;
        return _e45;
    }
    let _e46 = risk;
    let _e47 = world_3;
    let _e48 = pad_3;
    let _e51 = dr_signature_frag_global.uMasks[0];
    let _e54 = dr_signature_frag_global.uSizes[0];
    let _e55 = dr_signature_frag_shapeRisk(_e47, _e48, _e51, _e54);
    risk = min(_e46, _e55);
    let _e57 = dr_signature_frag_global.uMaskCount;
    let _e60 = risk;
    if ((_e57 <= 1i) || (_e60 <= 0f)) {
        let _e64 = risk;
        return _e64;
    }
    let _e65 = risk;
    let _e66 = world_3;
    let _e67 = pad_3;
    let _e70 = dr_signature_frag_global.uMasks[1];
    let _e73 = dr_signature_frag_global.uSizes[1];
    let _e74 = dr_signature_frag_shapeRisk(_e66, _e67, _e70, _e73);
    risk = min(_e65, _e74);
    let _e76 = dr_signature_frag_global.uMaskCount;
    let _e79 = risk;
    if ((_e76 <= 2i) || (_e79 <= 0f)) {
        let _e83 = risk;
        return _e83;
    }
    let _e84 = risk;
    let _e85 = world_3;
    let _e86 = pad_3;
    let _e89 = dr_signature_frag_global.uMasks[2];
    let _e92 = dr_signature_frag_global.uSizes[2];
    let _e93 = dr_signature_frag_shapeRisk(_e85, _e86, _e89, _e92);
    risk = min(_e84, _e93);
    let _e95 = dr_signature_frag_global.uMaskCount;
    let _e98 = risk;
    if ((_e95 <= 3i) || (_e98 <= 0f)) {
        let _e102 = risk;
        return _e102;
    }
    let _e103 = risk;
    let _e104 = world_3;
    let _e105 = pad_3;
    let _e108 = dr_signature_frag_global.uMasks[3];
    let _e111 = dr_signature_frag_global.uSizes[3];
    let _e112 = dr_signature_frag_shapeRisk(_e104, _e105, _e108, _e111);
    risk = min(_e103, _e112);
    let _e114 = dr_signature_frag_global.uMaskCount;
    let _e117 = risk;
    if ((_e114 <= 4i) || (_e117 <= 0f)) {
        let _e121 = risk;
        return _e121;
    }
    let _e122 = risk;
    let _e123 = world_3;
    let _e124 = pad_3;
    let _e127 = dr_signature_frag_global.uMasks[4];
    let _e130 = dr_signature_frag_global.uSizes[4];
    let _e131 = dr_signature_frag_shapeRisk(_e123, _e124, _e127, _e130);
    risk = min(_e122, _e131);
    let _e133 = dr_signature_frag_global.uMaskCount;
    let _e136 = risk;
    if ((_e133 <= 5i) || (_e136 <= 0f)) {
        let _e140 = risk;
        return _e140;
    }
    let _e141 = risk;
    let _e142 = world_3;
    let _e143 = pad_3;
    let _e146 = dr_signature_frag_global.uMasks[5];
    let _e149 = dr_signature_frag_global.uSizes[5];
    let _e150 = dr_signature_frag_shapeRisk(_e142, _e143, _e146, _e149);
    risk = min(_e141, _e150);
    let _e152 = dr_signature_frag_global.uMaskCount;
    let _e155 = risk;
    if ((_e152 <= 6i) || (_e155 <= 0f)) {
        let _e159 = risk;
        return _e159;
    }
    let _e160 = risk;
    let _e161 = world_3;
    let _e162 = pad_3;
    let _e165 = dr_signature_frag_global.uMasks[6];
    let _e168 = dr_signature_frag_global.uSizes[6];
    let _e169 = dr_signature_frag_shapeRisk(_e161, _e162, _e165, _e168);
    risk = min(_e160, _e169);
    let _e171 = dr_signature_frag_global.uMaskCount;
    let _e174 = risk;
    if ((_e171 <= 7i) || (_e174 <= 0f)) {
        let _e178 = risk;
        return _e178;
    }
    let _e179 = risk;
    let _e180 = world_3;
    let _e181 = pad_3;
    let _e184 = dr_signature_frag_global.uMasks[7];
    let _e187 = dr_signature_frag_global.uSizes[7];
    let _e188 = dr_signature_frag_shapeRisk(_e180, _e181, _e184, _e187);
    risk = min(_e179, _e188);
    let _e190 = dr_signature_frag_global.uMaskCount;
    let _e193 = risk;
    if ((_e190 <= 8i) || (_e193 <= 0f)) {
        let _e197 = risk;
        return _e197;
    }
    let _e198 = risk;
    let _e199 = world_3;
    let _e200 = pad_3;
    let _e203 = dr_signature_frag_global.uMasks[8];
    let _e206 = dr_signature_frag_global.uSizes[8];
    let _e207 = dr_signature_frag_shapeRisk(_e199, _e200, _e203, _e206);
    risk = min(_e198, _e207);
    let _e209 = dr_signature_frag_global.uMaskCount;
    let _e212 = risk;
    if ((_e209 <= 9i) || (_e212 <= 0f)) {
        let _e216 = risk;
        return _e216;
    }
    let _e217 = risk;
    let _e218 = world_3;
    let _e219 = pad_3;
    let _e222 = dr_signature_frag_global.uMasks[9];
    let _e225 = dr_signature_frag_global.uSizes[9];
    let _e226 = dr_signature_frag_shapeRisk(_e218, _e219, _e222, _e225);
    risk = min(_e217, _e226);
    let _e228 = dr_signature_frag_global.uMaskCount;
    let _e231 = risk;
    if ((_e228 <= 10i) || (_e231 <= 0f)) {
        let _e235 = risk;
        return _e235;
    }
    let _e236 = risk;
    let _e237 = world_3;
    let _e238 = pad_3;
    let _e241 = dr_signature_frag_global.uMasks[10];
    let _e244 = dr_signature_frag_global.uSizes[10];
    let _e245 = dr_signature_frag_shapeRisk(_e237, _e238, _e241, _e244);
    risk = min(_e236, _e245);
    let _e247 = dr_signature_frag_global.uMaskCount;
    let _e250 = risk;
    if ((_e247 <= 11i) || (_e250 <= 0f)) {
        let _e254 = risk;
        return _e254;
    }
    let _e255 = risk;
    let _e256 = world_3;
    let _e257 = pad_3;
    let _e260 = dr_signature_frag_global.uMasks[11];
    let _e263 = dr_signature_frag_global.uSizes[11];
    let _e264 = dr_signature_frag_shapeRisk(_e256, _e257, _e260, _e263);
    risk = min(_e255, _e264);
    let _e266 = risk;
    return _e266;
}

fn dr_signature_frag_main_1() {
    var u_3: f32;
    var v_4: f32;
    var kind: f32;
    var seed_2: f32;
    var c: vec3<f32>;
    var a_1: f32 = 1f;
    var light: f32 = 0.5f;
    var n: vec3<f32>;
    var ribbon: vec3<f32>;
    var thread: f32;
    var head: f32;
    var silk: f32;
    var warp: f32;
    var vein: f32;
    var edge_1: f32;
    var deep: f32;
    var glint: f32;
    var pearl: vec3<f32>;
    var face: f32;
    var rim: f32;
    var q_1: vec2<f32>;
    var r: f32;
    var pearl_1: vec3<f32>;
    var plume: f32;
    var ember: f32;
    var flame: f32;
    var ray: f32;
    var pearl_2: vec3<f32>;
    var heat: f32;
    var l: f32;
    var rib_1: f32;
    var warm: f32;
    var risk_1: f32;
    var border: f32;
    var local_1: f32;
    var local_2: f32;

    let _e32 = dr_signature_frag_vSkin_1;
    u_3 = _e32.x;
    let _e35 = dr_signature_frag_vSkin_1;
    v_4 = _e35.y;
    let _e38 = dr_signature_frag_vSkin_1;
    kind = _e38.z;
    let _e41 = dr_signature_frag_vSkin_1;
    seed_2 = _e41.w;
    let _e44 = dr_signature_frag_global.uTint;
    c = _e44;
    let _e50 = kind;
    let _e53 = kind;
    if ((_e50 > 0.5f) && (_e53 < 4.5f)) {
        {
            let _e57 = dr_signature_frag_vWorld_1;
            let _e58 = dpdx(_e57);
            let _e59 = dr_signature_frag_vWorld_1;
            let _e60 = dpdy(_e59);
            n = cross(_e58, _e60);
            let _e63 = n;
            let _e64 = n;
            let _e65 = n;
            light = abs(dot((_e63 * inverseSqrt(max(dot(_e64, _e65), 0.000000000001f))), vec3<f32>(0.37f, 0.84f, 0.39f)));
        }
    }
    let _e77 = kind;
    if (_e77 < 0.5f) {
        {
            let _e80 = dr_signature_frag_global.uBody;
            let _e81 = dr_signature_frag_global.uTint;
            let _e85 = dr_signature_frag_global.uTrim;
            let _e86 = dr_signature_frag_vInk_1;
            c = mix(mix(_e80, _e81, vec3(0.5f)), _e85, vec3(_e86));
            let _e91 = dr_signature_frag_vInk_1;
            a_1 = mix(0.3f, 0.79f, _e91);
            let _e93 = c;
            let _e96 = dr_signature_frag_global.uEdge;
            let _e100 = dr_signature_frag_vFacing_1;
            c = (_e93 * mix(1f, 0.56f, (_e96 * (1f - smoothstep(0.1f, 0.35f, _e100)))));
        }
    } else {
        let _e106 = kind;
        let _e109 = kind;
        let _e112 = kind;
        if ((_e106 < 1.5f) || ((_e109 > 2.5f) && (_e112 < 3.5f))) {
            {
                let _e117 = u_3;
                let _e118 = v_4;
                let _e119 = seed_2;
                let _e120 = dr_signature_frag_global.uClock;
                let _e121 = dr_signature_frag_ribbonProfile(_e117, _e118, _e119, _e120);
                ribbon = _e121;
                let _e125 = u_3;
                let _e128 = dr_signature_frag_global.uClock;
                let _e132 = v_4;
                let _e135 = seed_2;
                let _e140 = dr_signature_frag_vnoise(vec2<f32>(((_e125 * 11f) - (_e128 * 0.7f)), ((_e132 * 4f) + (_e135 * 8f))));
                thread = smoothstep(0.44f, 0.75f, _e140);
                let _e145 = u_3;
                let _e148 = v_4;
                head = (smoothstep(0.21f, 0.8f, _e145) * (1f - abs(_e148)));
                let _e153 = dr_signature_frag_global.uBody;
                let _e156 = dr_signature_frag_global.uTint;
                let _e159 = ribbon;
                let _e164 = thread;
                c = mix((_e153 * 0.32f), _e156, vec3(((0.32f + (0.53f * _e159.x)) + (0.15f * _e164))));
                let _e169 = c;
                let _e170 = dr_signature_frag_global.uTrim;
                let _e172 = ribbon;
                let _e176 = head;
                c = mix(_e169, _e170, vec3(((0.54f * _e172.y) + (0.18f * _e176))));
                let _e181 = ribbon;
                let _e185 = thread;
                let _e189 = light;
                a_1 = (_e181.z * ((0.64f + (0.26f * _e185)) + (0.1f * _e189)));
                let _e193 = kind;
                if (_e193 > 2.5f) {
                    {
                        let _e196 = dr_signature_frag_global.uBody;
                        let _e199 = dr_signature_frag_global.uTint;
                        let _e203 = v_4;
                        c = mix((_e196 * 0.25f), _e199, vec3(smoothstep(-0.65f, 0.77f, _e203)));
                        let _e207 = a_1;
                        let _e210 = thread;
                        a_1 = (_e207 * (0.67f + (0.33f * _e210)));
                    }
                }
            }
        } else {
            let _e214 = kind;
            if (_e214 < 2.5f) {
                {
                    let _e217 = u_3;
                    let _e220 = dr_signature_frag_global.uClock;
                    let _e224 = v_4;
                    let _e227 = seed_2;
                    let _e232 = dr_signature_frag_vnoise(vec2<f32>(((_e217 * 5.8f) - (_e220 * 0.33f)), ((_e224 * 2.7f) + (_e227 * 6f))));
                    silk = _e232;
                    let _e234 = u_3;
                    let _e237 = v_4;
                    let _e240 = seed_2;
                    let _e243 = dr_signature_frag_vnoise(vec2<f32>((_e234 * 2.7f), ((_e237 * 2.4f) + _e240)));
                    warp = ((_e243 - 0.5f) * 0.22f);
                    let _e249 = u_3;
                    let _e250 = v_4;
                    let _e251 = warp;
                    let _e253 = dr_signature_frag_petalVeins(_e249, (_e250 + _e251));
                    vein = _e253;
                    let _e255 = v_4;
                    edge_1 = pow(abs(_e255), 2.5f);
                    let _e262 = silk;
                    let _e266 = light;
                    deep = (smoothstep(0.18f, 0.76f, _e262) * (0.35f + (0.65f * _e266)));
                    let _e273 = v_4;
                    let _e275 = u_3;
                    let _e278 = seed_2;
                    glint = pow(max(0f, (1f - abs((_e273 + (0.28f * sin(((_e275 * 4f) + _e278))))))), 4f);
                    let _e289 = dr_signature_frag_global.uTint;
                    let _e295 = dr_signature_frag_global.uTint;
                    let _e296 = deep;
                    let _e299 = vein;
                    let _e303 = glint;
                    c = mix((_e289 * vec3<f32>(0.12f, 0.31f, 0.28f)), _e295, vec3(clamp((((_e296 * 0.65f) + (_e299 * 0.37f)) + (_e303 * 0.29f)), 0f, 1f)));
                    let _e312 = dr_signature_frag_global.uTint;
                    pearl = vec3(dot(_e312, vec3<f32>(0.2126f, 0.7152f, 0.0722f)));
                    let _e320 = c;
                    let _e321 = pearl;
                    let _e323 = vein;
                    let _e326 = glint;
                    c = mix(_e320, _e321, vec3(clamp(((0.53f * _e323) + (0.22f * _e326)), 0f, 0.72f)));
                    let _e336 = deep;
                    let _e340 = glint;
                    let _e344 = vein;
                    let _e349 = edge_1;
                    a_1 = ((((0.2f + (0.39f * _e336)) + (0.18f * _e340)) + (0.29f * _e344)) * (1f - (0.59f * _e349)));
                }
            } else {
                let _e353 = kind;
                if (_e353 < 4.5f) {
                    {
                        let _e358 = light;
                        face = (0.16f + (0.76f * _e358));
                        let _e362 = v_4;
                        rim = pow(abs(_e362), 3f);
                        let _e367 = dr_signature_frag_global.uBody;
                        let _e370 = dr_signature_frag_global.uTint;
                        let _e371 = face;
                        c = mix((_e367 * 0.22f), _e370, vec3(_e371));
                        let _e374 = c;
                        let _e375 = dr_signature_frag_global.uTrim;
                        let _e377 = rim;
                        c = mix(_e374, _e375, vec3((0.46f * _e377)));
                        let _e383 = face;
                        let _e387 = rim;
                        a_1 = ((0.23f + (0.45f * _e383)) + (0.2f * _e387));
                    }
                } else {
                    let _e390 = kind;
                    if (_e390 < 5.5f) {
                        {
                            let _e394 = u_3;
                            let _e398 = v_4;
                            q_1 = vec2<f32>(((2f * _e394) - 1f), _e398);
                            let _e401 = q_1;
                            let _e402 = q_1;
                            r = dot(_e401, _e402);
                            let _e408 = r;
                            let _e412 = dr_signature_frag_global.uClock;
                            let _e415 = seed_2;
                            a_1 = ((1f - smoothstep(0.03f, 1f, _e408)) * sin((3.14159f * fract(((_e412 * 0.54f) + _e415)))));
                            let _e421 = dr_signature_frag_global.uTint;
                            pearl_1 = vec3(dot(_e421, vec3<f32>(0.2126f, 0.7152f, 0.0722f)));
                            let _e429 = dr_signature_frag_global.uTint;
                            let _e430 = pearl_1;
                            let _e432 = r;
                            c = mix(_e429, _e430, vec3((0.77f * exp((-(_e432) * 9f)))));
                        }
                    } else {
                        {
                            let _e440 = u_3;
                            let _e443 = dr_signature_frag_global.uClock;
                            let _e447 = v_4;
                            let _e450 = seed_2;
                            let _e455 = dr_signature_frag_vnoise(vec2<f32>(((_e440 * 4.2f) - (_e443 * 0.78f)), ((_e447 * 2.8f) + (_e450 * 11f))));
                            plume = _e455;
                            let _e459 = plume;
                            let _e462 = v_4;
                            ember = smoothstep(0.25f, 0.85f, (_e459 + (0.22f * (1f - abs(_e462)))));
                            let _e472 = v_4;
                            let _e474 = u_3;
                            let _e477 = dr_signature_frag_global.uClock;
                            let _e487 = ember;
                            flame = ((1f - smoothstep(0.02f, 0.92f, abs((_e472 + (0.17f * sin(((_e474 * 9f) - (_e477 * 1.7f)))))))) * _e487);
                            let _e492 = flame;
                            let _e496 = u_3;
                            ray = (smoothstep(0.42f, 0.91f, _e492) * (1f - (0.54f * _e496)));
                            let _e501 = dr_signature_frag_global.uTint;
                            pearl_2 = vec3(dot(_e501, vec3<f32>(0.2126f, 0.7152f, 0.0722f)));
                            let _e509 = dr_signature_frag_global.uTint;
                            let _e512 = dr_signature_frag_global.uTint;
                            let _e513 = flame;
                            c = mix((_e509 * 0.16f), _e512, vec3(_e513));
                            let _e516 = c;
                            let _e517 = pearl_2;
                            let _e518 = ray;
                            c = mix(_e516, _e517, vec3((_e518 * 0.7f)));
                            let _e525 = u_3;
                            let _e530 = u_3;
                            let _e536 = flame;
                            a_1 = ((smoothstep(0f, 0.09f, _e525) * (1f - smoothstep(0.6f, 1f, _e530))) * (0.18f + (0.78f * _e536)));
                        }
                    }
                }
            }
        }
    }
    let _e540 = dr_signature_frag_global.uFire;
    let _e543 = kind;
    let _e547 = kind;
    let _e551 = dr_signature_frag_global.uSilhouette;
    if ((((_e540 > 0.5f) && (_e543 > 0.5f)) && (_e547 < 4.5f)) && (_e551 < 0.5f)) {
        {
            let _e557 = light;
            let _e561 = v_4;
            heat = smoothstep(0.46f, 0.95f, max((_e557 * 0.78f), (1f - abs(_e561))));
            let _e567 = dr_signature_frag_global.uTint;
            l = dot(_e567, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
            let _e574 = dr_signature_frag_global.uTint;
            let _e577 = dr_signature_frag_global.uTint;
            let _e578 = l;
            let _e580 = heat;
            let _e587 = heat;
            c = mix((_e574 * 0.14f), mix(_e577, vec3(_e578), vec3((_e580 * 0.7f))), vec3((0.36f + (0.64f * _e587))));
        }
    }
    let _e592 = dr_signature_frag_global.uSilhouette;
    let _e595 = kind;
    if ((_e592 > 0.5f) && (_e595 > 0.5f)) {
        {
            let _e599 = dr_signature_frag_global.uTint;
            let _e602 = light;
            c = (_e599 * (0.49f + (0.51f * _e602)));
            let _e606 = kind;
            let _e609 = kind;
            if ((_e606 > 1.5f) && (_e609 < 2.5f)) {
                {
                    let _e613 = u_3;
                    let _e614 = v_4;
                    let _e615 = dr_signature_frag_petalVeins(_e613, _e614);
                    rib_1 = _e615;
                    let _e617 = dr_signature_frag_global.uTint;
                    let _e620 = light;
                    let _e624 = rib_1;
                    c = (_e617 * ((0.42f + (0.33f * _e620)) + (0.25f * clamp(_e624, 0f, 1f))));
                    let _e631 = a_1;
                    let _e634 = rib_1;
                    let _e641 = v_4;
                    a_1 = max(_e631, ((0.71f + (0.23f * clamp(_e634, 0f, 1f))) - (0.22f * pow(abs(_e641), 3f))));
                }
            } else {
                let _e648 = kind;
                if (_e648 > 5.5f) {
                    {
                        let _e653 = v_4;
                        warm = pow(max(0f, (1f - abs(_e653))), 0.65f);
                        let _e660 = dr_signature_frag_global.uTint;
                        let _e663 = warm;
                        c = (_e660 * (0.2f + (0.8f * _e663)));
                        let _e667 = a_1;
                        let _e670 = warm;
                        let _e675 = u_3;
                        let _e681 = u_3;
                        a_1 = max(_e667, (((0.41f + (0.46f * _e670)) * smoothstep(0f, 0.08f, _e675)) * (1f - smoothstep(0.7f, 1f, _e681))));
                    }
                } else {
                    let _e686 = kind;
                    if (_e686 < 4.5f) {
                        {
                            let _e689 = a_1;
                            let _e692 = light;
                            let _e697 = v_4;
                            a_1 = max(_e689, ((0.45f + (0.3f * _e692)) * (1f - (0.32f * pow(abs(_e697), 3f)))));
                        }
                    }
                }
            }
        }
    }
    let _e705 = dr_signature_frag_global.uGroundMask;
    if (_e705 > 0.5f) {
        {
            let _e708 = dr_signature_frag_vWorld_1;
            let _e711 = dr_signature_frag_riskAt(_e708.xz, 1f);
            risk_1 = _e711;
            let _e715 = dr_signature_frag_vLocal_1;
            border = smoothstep(0.84f, 0.95f, length(_e715.xz));
            let _e720 = a_1;
            let _e721 = risk_1;
            if (_e721 < 0.5f) {
                let _e724 = border;
                local_2 = (_e724 * 0.6f);
            } else {
                let _e727 = risk_1;
                if (_e727 < 1.5f) {
                    let _e732 = border;
                    local_1 = mix(0.5f, 1f, _e732);
                } else {
                    local_1 = 1f;
                }
                let _e736 = local_1;
                local_2 = _e736;
            }
            let _e738 = local_2;
            a_1 = (_e720 * _e738);
        }
    }
    let _e740 = c;
    let _e741 = a_1;
    let _e745 = dr_signature_frag_global.uAlpha;
    dr_signature_frag_drColor = vec4<f32>(_e740.x, _e740.y, _e740.z, (clamp(_e741, 0f, 1f) * _e745));
    return;
}

fn dr_signature_frag_main(vSkin: vec4<f32>, vLocal: vec3<f32>, vWorld: vec3<f32>, vInk: f32, vFacing: f32) -> dr_signature_frag_FragmentOutput {
    dr_signature_frag_vSkin_1 = vSkin;
    dr_signature_frag_vLocal_1 = vLocal;
    dr_signature_frag_vWorld_1 = vWorld;
    dr_signature_frag_vInk_1 = vInk;
    dr_signature_frag_vFacing_1 = vFacing;
    dr_signature_frag_main_1();
    let _e49 = dr_signature_frag_drColor;
    return dr_signature_frag_FragmentOutput(_e49);
}
`}},"dnjexl.474f35":{name:"glow",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uMotion",type:"float"},{name:"uGain",type:"float"},{name:"uFocus",type:"vec2"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"color",type:"vec3"},{name:"aFlick",type:"float"},{name:"position",type:"vec3"}],outputs:[{name:"vCol",type:"vec3",read:"dr_glow_vertResult.dr_glow_vert_vCol"}],wgsl:`fn dr_glow_vert(arg_uTime: f32, arg_uMotion: f32, arg_uGain: f32, arg_uFocus: vec2f, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_color: vec3f, in_aFlick: f32, in_position: vec3f) -> vec4f {
dr_glow_vert_global = dr_glow_vert_DrInputs(arg_uTime, arg_uMotion, arg_uGain, arg_uFocus, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_glow_vertResult = dr_glow_vert_main(in_color, in_aFlick, in_position);
return dr_glow_vertResult.dr_glow_vert_gl_Position;
}
var<private> dr_glow_vertResult: dr_glow_vert_VertexOutput;
struct dr_glow_vert_DrInputs {
    uTime: f32,
    uMotion: f32,
    uGain: f32,
    uFocus: vec2<f32>,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_glow_vert_VertexOutput {
    dr_glow_vert_vCol: vec3<f32>,
    dr_glow_vert_gl_Position: vec4<f32>,
}

var<private> dr_glow_vert_color_1: vec3<f32>;
var<private> dr_glow_vert_aFlick_1: f32;
var<private> dr_glow_vert_position_1: vec3<f32>;
var<private> dr_glow_vert_vCol: vec3<f32>;
var<private> dr_glow_vert_global: dr_glow_vert_DrInputs;
var<private> dr_glow_vert_gl_Position: vec4<f32>;

fn dr_glow_vert_main_1() {
    var p: vec3<f32>;
    var seed: f32 = 0f;
    var f: f32;
    var h: f32;
    var wp: vec4<f32>;
    var dist: f32;

    let _e18 = dr_glow_vert_position_1;
    p = _e18;
    let _e22 = dr_glow_vert_aFlick_1;
    let _e23 = dr_glow_vert_global.uMotion;
    f = (_e22 * _e23);
    let _e26 = p;
    h = max((_e26.y - 0.8f), 0f);
    let _e34 = p;
    let _e36 = f;
    let _e37 = dr_glow_vert_global.uTime;
    let _e40 = seed;
    let _e42 = p;
    let _e51 = h;
    p.x = (_e34.x + (((_e36 * sin((((_e37 * 9f) + _e40) + (_e42.y * 6f)))) * 0.08f) * _e51));
    let _e55 = p;
    let _e57 = f;
    let _e58 = dr_glow_vert_global.uTime;
    let _e61 = seed;
    let _e63 = p;
    let _e72 = h;
    p.z = (_e55.z + (((_e57 * cos((((_e58 * 7.3f) + _e61) + (_e63.y * 5f)))) * 0.08f) * _e72));
    let _e76 = p;
    let _e78 = f;
    let _e81 = dr_glow_vert_global.uTime;
    let _e84 = seed;
    let _e88 = h;
    p.y = (_e76.y + (((_e78 * 0.06f) * sin(((_e81 * 13f) + _e84))) * _e88));
    let _e91 = dr_glow_vert_color_1;
    let _e93 = f;
    let _e96 = dr_glow_vert_global.uTime;
    let _e99 = seed;
    dr_glow_vert_vCol = (_e91 * (1f + ((_e93 * 0.3f) * sin(((_e96 * 11f) + (_e99 * 2f))))));
    let _e107 = p;
    wp = vec4<f32>(_e107.x, _e107.y, _e107.z, 1f);
    let _e114 = dr_glow_vert_global.modelMatrix;
    let _e115 = wp;
    let _e118 = dr_glow_vert_global.uFocus;
    dist = length(((_e114 * _e115).xz - _e118));
    let _e122 = dr_glow_vert_vCol;
    let _e126 = dr_glow_vert_global.uGain;
    let _e130 = dist;
    dr_glow_vert_vCol = (min(_e122, vec3(2f)) * mix(_e126, 1f, smoothstep(19f, 21f, _e130)));
    let _e135 = dr_glow_vert_global.projectionMatrix;
    let _e136 = dr_glow_vert_global.viewMatrix;
    let _e138 = dr_glow_vert_global.modelMatrix;
    let _e140 = wp;
    dr_glow_vert_gl_Position = (((_e135 * _e136) * _e138) * _e140);
    return;
}

fn dr_glow_vert_main(color: vec3<f32>, aFlick: f32, position: vec3<f32>) -> dr_glow_vert_VertexOutput {
    dr_glow_vert_color_1 = color;
    dr_glow_vert_aFlick_1 = aFlick;
    dr_glow_vert_position_1 = position;
    dr_glow_vert_main_1();
    let _e29 = dr_glow_vert_vCol;
    let _e31 = dr_glow_vert_gl_Position;
    return dr_glow_vert_VertexOutput(_e29, _e31);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"vCol",type:"vec3"}],outputs:[],wgsl:`fn dr_glow_frag(in_vCol: vec3f) -> vec4f {
let drResult = dr_glow_frag_main(in_vCol);
return drResult.dr_glow_frag_drColor;
}
struct dr_glow_frag_FragmentOutput {
    dr_glow_frag_drColor: vec4<f32>,
}

var<private> dr_glow_frag_vCol_1: vec3<f32>;
var<private> dr_glow_frag_drColor: vec4<f32>;

fn dr_glow_frag_main_1() {
    let _e2 = dr_glow_frag_vCol_1;
    dr_glow_frag_drColor = vec4<f32>(_e2.x, _e2.y, _e2.z, 1f);
    return;
}

fn dr_glow_frag_main(vCol: vec3<f32>) -> dr_glow_frag_FragmentOutput {
    dr_glow_frag_vCol_1 = vCol;
    dr_glow_frag_main_1();
    let _e7 = dr_glow_frag_drColor;
    return dr_glow_frag_FragmentOutput(_e7);
}
`}},"dnjexl.474f35.instanced":{name:"glow",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uMotion",type:"float"},{name:"uGain",type:"float"},{name:"uFocus",type:"vec2"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"instanceMatrix",type:"mat4"}],textures:[],inputs:[{name:"color",type:"vec3"},{name:"aFlick",type:"float"},{name:"position",type:"vec3"}],outputs:[{name:"vCol",type:"vec3",read:"dr_glow_vertResult.dr_glow_vert_vCol"}],wgsl:`fn dr_glow_vert(arg_uTime: f32, arg_uMotion: f32, arg_uGain: f32, arg_uFocus: vec2f, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_instanceMatrix: mat4x4f, in_color: vec3f, in_aFlick: f32, in_position: vec3f) -> vec4f {
dr_glow_vert_global = dr_glow_vert_DrInputs(arg_uTime, arg_uMotion, arg_uGain, arg_uFocus, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_instanceMatrix);
dr_glow_vertResult = dr_glow_vert_main(in_color, in_aFlick, in_position);
return dr_glow_vertResult.dr_glow_vert_gl_Position;
}
var<private> dr_glow_vertResult: dr_glow_vert_VertexOutput;
struct dr_glow_vert_DrInputs {
    uTime: f32,
    uMotion: f32,
    uGain: f32,
    uFocus: vec2<f32>,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    instanceMatrix: mat4x4<f32>,
}

struct dr_glow_vert_VertexOutput {
    dr_glow_vert_vCol: vec3<f32>,
    dr_glow_vert_gl_Position: vec4<f32>,
}

var<private> dr_glow_vert_color_1: vec3<f32>;
var<private> dr_glow_vert_aFlick_1: f32;
var<private> dr_glow_vert_position_1: vec3<f32>;
var<private> dr_glow_vert_vCol: vec3<f32>;
var<private> dr_glow_vert_global: dr_glow_vert_DrInputs;
var<private> dr_glow_vert_gl_Position: vec4<f32>;

fn dr_glow_vert_main_1() {
    var p: vec3<f32>;
    var seed: f32 = 0f;
    var ip: vec4<f32>;
    var f: f32;
    var h: f32;
    var wp: vec4<f32>;
    var dist: f32;

    let _e20 = dr_glow_vert_position_1;
    p = _e20;
    let _e24 = dr_glow_vert_global.instanceMatrix;
    ip = (_e24 * vec4<f32>(0f, 0f, 0f, 1f));
    let _e32 = ip;
    let _e36 = ip;
    seed = ((_e32.x * 1.7f) + (_e36.z * 3.1f));
    let _e41 = dr_glow_vert_aFlick_1;
    let _e42 = dr_glow_vert_global.uMotion;
    f = (_e41 * _e42);
    let _e45 = p;
    h = max((_e45.y - 0.8f), 0f);
    let _e53 = p;
    let _e55 = f;
    let _e56 = dr_glow_vert_global.uTime;
    let _e59 = seed;
    let _e61 = p;
    let _e70 = h;
    p.x = (_e53.x + (((_e55 * sin((((_e56 * 9f) + _e59) + (_e61.y * 6f)))) * 0.08f) * _e70));
    let _e74 = p;
    let _e76 = f;
    let _e77 = dr_glow_vert_global.uTime;
    let _e80 = seed;
    let _e82 = p;
    let _e91 = h;
    p.z = (_e74.z + (((_e76 * cos((((_e77 * 7.3f) + _e80) + (_e82.y * 5f)))) * 0.08f) * _e91));
    let _e95 = p;
    let _e97 = f;
    let _e100 = dr_glow_vert_global.uTime;
    let _e103 = seed;
    let _e107 = h;
    p.y = (_e95.y + (((_e97 * 0.06f) * sin(((_e100 * 13f) + _e103))) * _e107));
    let _e110 = dr_glow_vert_color_1;
    let _e112 = f;
    let _e115 = dr_glow_vert_global.uTime;
    let _e118 = seed;
    dr_glow_vert_vCol = (_e110 * (1f + ((_e112 * 0.3f) * sin(((_e115 * 11f) + (_e118 * 2f))))));
    let _e126 = p;
    wp = vec4<f32>(_e126.x, _e126.y, _e126.z, 1f);
    let _e133 = dr_glow_vert_global.instanceMatrix;
    let _e134 = wp;
    wp = (_e133 * _e134);
    let _e136 = dr_glow_vert_global.modelMatrix;
    let _e137 = wp;
    let _e140 = dr_glow_vert_global.uFocus;
    dist = length(((_e136 * _e137).xz - _e140));
    let _e144 = dr_glow_vert_vCol;
    let _e148 = dr_glow_vert_global.uGain;
    let _e152 = dist;
    dr_glow_vert_vCol = (min(_e144, vec3(2f)) * mix(_e148, 1f, smoothstep(19f, 21f, _e152)));
    let _e157 = dr_glow_vert_global.projectionMatrix;
    let _e158 = dr_glow_vert_global.viewMatrix;
    let _e160 = dr_glow_vert_global.modelMatrix;
    let _e162 = wp;
    dr_glow_vert_gl_Position = (((_e157 * _e158) * _e160) * _e162);
    return;
}

fn dr_glow_vert_main(color: vec3<f32>, aFlick: f32, position: vec3<f32>) -> dr_glow_vert_VertexOutput {
    dr_glow_vert_color_1 = color;
    dr_glow_vert_aFlick_1 = aFlick;
    dr_glow_vert_position_1 = position;
    dr_glow_vert_main_1();
    let _e31 = dr_glow_vert_vCol;
    let _e33 = dr_glow_vert_gl_Position;
    return dr_glow_vert_VertexOutput(_e31, _e33);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"vCol",type:"vec3"}],outputs:[],wgsl:`fn dr_glow_frag(in_vCol: vec3f) -> vec4f {
let drResult = dr_glow_frag_main(in_vCol);
return drResult.dr_glow_frag_drColor;
}
struct dr_glow_frag_FragmentOutput {
    dr_glow_frag_drColor: vec4<f32>,
}

var<private> dr_glow_frag_vCol_1: vec3<f32>;
var<private> dr_glow_frag_drColor: vec4<f32>;

fn dr_glow_frag_main_1() {
    let _e2 = dr_glow_frag_vCol_1;
    dr_glow_frag_drColor = vec4<f32>(_e2.x, _e2.y, _e2.z, 1f);
    return;
}

fn dr_glow_frag_main(vCol: vec3<f32>) -> dr_glow_frag_FragmentOutput {
    dr_glow_frag_vCol_1 = vCol;
    dr_glow_frag_main_1();
    let _e7 = dr_glow_frag_drColor;
    return dr_glow_frag_FragmentOutput(_e7);
}
`}},"sb68eo.1rpmh8n":{name:"glare",vertex:{uniforms:[{name:"uMotion",type:"float"},{name:"uTime",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"iPos",type:"vec4"},{name:"iSize",type:"vec2"},{name:"iCol",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"vBudgetCenter",type:"vec2",read:"dr_glare_vertResult.dr_glare_vert_vBudgetCenter"},{name:"vUv",type:"vec2",read:"dr_glare_vertResult.dr_glare_vert_vUv"},{name:"vCol",type:"vec3",read:"dr_glare_vertResult.dr_glare_vert_vCol"}],wgsl:`fn dr_glare_vert(arg_uMotion: f32, arg_uTime: f32, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_iPos: vec4f, in_iSize: vec2f, in_iCol: vec3f, in_position: vec3f) -> vec4f {
dr_glare_vert_global = dr_glare_vert_DrInputs(arg_uMotion, arg_uTime, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_glare_vertResult = dr_glare_vert_main(in_iPos, in_iSize, in_iCol, in_position);
return dr_glare_vertResult.dr_glare_vert_gl_Position;
}
var<private> dr_glare_vertResult: dr_glare_vert_VertexOutput;
struct dr_glare_vert_DrInputs {
    uMotion: f32,
    uTime: f32,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_glare_vert_VertexOutput {
    dr_glare_vert_vBudgetCenter: vec2<f32>,
    dr_glare_vert_vUv: vec2<f32>,
    dr_glare_vert_vCol: vec3<f32>,
    dr_glare_vert_gl_Position: vec4<f32>,
}

var<private> dr_glare_vert_iPos_1: vec4<f32>;
var<private> dr_glare_vert_iSize_1: vec2<f32>;
var<private> dr_glare_vert_iCol_1: vec3<f32>;
var<private> dr_glare_vert_position_1: vec3<f32>;
var<private> dr_glare_vert_vBudgetCenter: vec2<f32>;
var<private> dr_glare_vert_vUv: vec2<f32>;
var<private> dr_glare_vert_vCol: vec3<f32>;
var<private> dr_glare_vert_global: dr_glare_vert_DrInputs;
var<private> dr_glare_vert_gl_Position: vec4<f32>;

fn dr_glare_vert_main_1() {
    var local: f32;
    var fl: f32;
    var toCam: vec3<f32>;
    var dist: f32;
    var c: vec3<f32>;
    var r: vec3<f32>;
    var u: vec3<f32>;
    var p: vec3<f32>;
    var clipCenter: vec4<f32>;

    let _e17 = dr_glare_vert_iPos_1;
    if (_e17.w > 0.5f) {
        let _e23 = dr_glare_vert_global.uMotion;
        let _e25 = dr_glare_vert_global.uTime;
        let _e28 = dr_glare_vert_iSize_1;
        let _e35 = dr_glare_vert_global.uTime;
        let _e38 = dr_glare_vert_iSize_1;
        local = (0.9f + (((0.1f * _e23) * sin(((_e25 * 8.3f) + (_e28.y * 5f)))) * sin(((_e35 * 3.1f) + _e38.y))));
    } else {
        local = 1f;
    }
    let _e46 = local;
    fl = _e46;
    let _e48 = dr_glare_vert_global.cameraPosition;
    let _e49 = dr_glare_vert_iPos_1;
    toCam = (_e48 - _e49.xyz);
    let _e53 = toCam;
    dist = length(_e53);
    let _e56 = dr_glare_vert_iPos_1;
    let _e58 = toCam;
    let _e59 = dist;
    let _e65 = dist;
    c = (_e56.xyz + ((_e58 / vec3(max(_e59, 0.001f))) * min(0.45f, (_e65 * 0.3f))));
    let _e76 = dr_glare_vert_global.viewMatrix[0][0];
    let _e81 = dr_glare_vert_global.viewMatrix[1][0];
    let _e86 = dr_glare_vert_global.viewMatrix[2][0];
    r = vec3<f32>(_e76, _e81, _e86);
    let _e93 = dr_glare_vert_global.viewMatrix[0][1];
    let _e98 = dr_glare_vert_global.viewMatrix[1][1];
    let _e103 = dr_glare_vert_global.viewMatrix[2][1];
    u = vec3<f32>(_e93, _e98, _e103);
    let _e106 = c;
    let _e107 = r;
    let _e108 = dr_glare_vert_position_1;
    let _e111 = u;
    let _e112 = dr_glare_vert_position_1;
    let _e116 = dr_glare_vert_iSize_1;
    p = (_e106 + (((_e107 * _e108.x) + (_e111 * _e112.y)) * _e116.x));
    let _e121 = dr_glare_vert_position_1;
    dr_glare_vert_vUv = (_e121.xy * 2f);
    let _e125 = dr_glare_vert_iCol_1;
    let _e126 = fl;
    let _e130 = dist;
    dr_glare_vert_vCol = ((_e125 * _e126) * smoothstep(1.2f, 4f, _e130));
    let _e133 = dr_glare_vert_global.projectionMatrix;
    let _e134 = dr_glare_vert_global.viewMatrix;
    let _e136 = c;
    clipCenter = ((_e133 * _e134) * vec4<f32>(_e136.x, _e136.y, _e136.z, 1f));
    let _e144 = clipCenter;
    let _e147 = clipCenter;
    dr_glare_vert_vBudgetCenter = (((_e144.xy / vec2(max(0.001f, _e147.w))) * 0.5f) + vec2(0.5f));
    let _e158 = dr_glare_vert_global.projectionMatrix;
    let _e159 = dr_glare_vert_global.viewMatrix;
    let _e161 = p;
    dr_glare_vert_gl_Position = ((_e158 * _e159) * vec4<f32>(_e161.x, _e161.y, _e161.z, 1f));
    return;
}

fn dr_glare_vert_main(iPos: vec4<f32>, iSize: vec2<f32>, iCol: vec3<f32>, position: vec3<f32>) -> dr_glare_vert_VertexOutput {
    dr_glare_vert_iPos_1 = iPos;
    dr_glare_vert_iSize_1 = iSize;
    dr_glare_vert_iCol_1 = iCol;
    dr_glare_vert_position_1 = position;
    dr_glare_vert_main_1();
    let _e33 = dr_glare_vert_vBudgetCenter;
    let _e35 = dr_glare_vert_vUv;
    let _e37 = dr_glare_vert_vCol;
    let _e39 = dr_glare_vert_gl_Position;
    return dr_glare_vert_VertexOutput(_e33, _e35, _e37, _e39);
}
`},fragment:{uniforms:[{name:"uViewport",type:"vec4"},{name:"uCardShare",type:"float"},{name:"uAttention",type:"float"}],textures:[],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vBudgetCenter",type:"vec2"},{name:"vUv",type:"vec2"},{name:"vCol",type:"vec3"}],outputs:[],wgsl:`fn dr_glare_frag(arg_uViewport: vec4f, arg_uCardShare: f32, arg_uAttention: f32, in_drWindowXY: vec2f, in_vBudgetCenter: vec2f, in_vUv: vec2f, in_vCol: vec3f) -> vec4f {
dr_glare_frag_global = dr_glare_frag_DrInputs(arg_uViewport, arg_uCardShare, arg_uAttention);
let drResult = dr_glare_frag_main(in_drWindowXY, in_vBudgetCenter, in_vUv, in_vCol);
return drResult.dr_glare_frag_drColor;
}
struct dr_glare_frag_DrInputs {
    uViewport: vec4<f32>,
    uCardShare: f32,
    uAttention: f32,
}

struct dr_glare_frag_FragmentOutput {
    dr_glare_frag_drColor: vec4<f32>,
}

var<private> dr_glare_frag_drWindowXY_1: vec2<f32>;
var<private> dr_glare_frag_vBudgetCenter_1: vec2<f32>;
var<private> dr_glare_frag_vUv_1: vec2<f32>;
var<private> dr_glare_frag_vCol_1: vec3<f32>;
var<private> dr_glare_frag_drColor: vec4<f32>;
var<private> dr_glare_frag_global: dr_glare_frag_DrInputs;

fn dr_glare_frag_main_1() {
    var uv: vec2<f32>;
    var delta: vec2<f32>;
    var radius: f32;
    var local: f32;
    var falloff: f32;
    var r2_: f32;
    var core: f32;
    var halo: f32;
    var streak: f32;
    var a: f32;

    let _e11 = dr_glare_frag_drWindowXY_1;
    let _e12 = dr_glare_frag_global.uViewport;
    let _e15 = dr_glare_frag_global.uViewport;
    uv = ((_e11 - _e12.xy) / _e15.zw);
    let _e19 = uv;
    let _e20 = dr_glare_frag_vBudgetCenter_1;
    let _e22 = dr_glare_frag_global.uViewport;
    let _e24 = dr_glare_frag_global.uViewport;
    delta = ((_e19 - _e20) * vec2<f32>((_e22.z / _e24.w), 1f));
    let _e31 = uv;
    let _e35 = dr_glare_frag_global.uCardShare;
    if ((_e31.y <= 0.6f) && (_e35 <= 0f)) {
        discard;
    }
    let _e40 = dr_glare_frag_global.uCardShare;
    let _e42 = dr_glare_frag_global.uViewport;
    let _e46 = dr_glare_frag_global.uViewport;
    radius = sqrt((((0.6f * _e40) * _e42.z) / (3.14159f * _e46.w)));
    let _e52 = uv;
    if (_e52.y > 0.6f) {
        local = 1f;
    } else {
        let _e59 = radius;
        let _e61 = radius;
        let _e63 = delta;
        local = (1f - smoothstep((0.65f * _e59), _e61, max(0.00001f, length(_e63))));
    }
    let _e69 = local;
    falloff = _e69;
    let _e71 = falloff;
    if (_e71 <= 0f) {
        discard;
    }
    let _e74 = dr_glare_frag_vUv_1;
    let _e75 = dr_glare_frag_vUv_1;
    r2_ = dot(_e74, _e75);
    let _e78 = r2_;
    core = (exp((-(_e78) * 70f)) * 2.4f);
    let _e86 = r2_;
    let _e95 = r2_;
    let _e103 = r2_;
    halo = ((exp((-(_e86) * 7f)) * 0.32f) + ((0.1f / (1f + (_e95 * 30f))) * (1f - smoothstep(0.5f, 1f, _e103))));
    let _e109 = dr_glare_frag_vUv_1;
    let _e112 = dr_glare_frag_vUv_1;
    let _e118 = dr_glare_frag_vUv_1;
    let _e121 = dr_glare_frag_vUv_1;
    streak = ((exp(((-(_e109.y) * _e112.y) * 600f)) * exp(((-(_e118.x) * _e121.x) * 1.4f))) * 0.22f);
    let _e131 = core;
    let _e132 = halo;
    let _e134 = streak;
    a = ((_e131 + _e132) + _e134);
    let _e137 = dr_glare_frag_vCol_1;
    let _e138 = falloff;
    let _e140 = dr_glare_frag_global.uAttention;
    let _e142 = a;
    let _e143 = (((_e137 * _e138) * _e140) * _e142);
    dr_glare_frag_drColor = vec4<f32>(_e143.x, _e143.y, _e143.z, 1f);
    return;
}

fn dr_glare_frag_main(drWindowXY: vec2<f32>, vBudgetCenter: vec2<f32>, vUv: vec2<f32>, vCol: vec3<f32>) -> dr_glare_frag_FragmentOutput {
    dr_glare_frag_drWindowXY_1 = drWindowXY;
    dr_glare_frag_vBudgetCenter_1 = vBudgetCenter;
    dr_glare_frag_vUv_1 = vUv;
    dr_glare_frag_vCol_1 = vCol;
    dr_glare_frag_main_1();
    let _e25 = dr_glare_frag_drColor;
    return dr_glare_frag_FragmentOutput(_e25);
}
`}},"sb68eo.2spmzk":{name:"lanternGlare",vertex:{uniforms:[{name:"uMotion",type:"float"},{name:"uTime",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"iPos",type:"vec4"},{name:"iSize",type:"vec2"},{name:"iCol",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"vBudgetCenter",type:"vec2",read:"dr_lanternGlare_vertResult.dr_lanternGlare_vert_vBudgetCenter"},{name:"vUv",type:"vec2",read:"dr_lanternGlare_vertResult.dr_lanternGlare_vert_vUv"},{name:"vCol",type:"vec3",read:"dr_lanternGlare_vertResult.dr_lanternGlare_vert_vCol"}],wgsl:`fn dr_lanternGlare_vert(arg_uMotion: f32, arg_uTime: f32, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_iPos: vec4f, in_iSize: vec2f, in_iCol: vec3f, in_position: vec3f) -> vec4f {
dr_lanternGlare_vert_global = dr_lanternGlare_vert_DrInputs(arg_uMotion, arg_uTime, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_lanternGlare_vertResult = dr_lanternGlare_vert_main(in_iPos, in_iSize, in_iCol, in_position);
return dr_lanternGlare_vertResult.dr_lanternGlare_vert_gl_Position;
}
var<private> dr_lanternGlare_vertResult: dr_lanternGlare_vert_VertexOutput;
struct dr_lanternGlare_vert_DrInputs {
    uMotion: f32,
    uTime: f32,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_lanternGlare_vert_VertexOutput {
    dr_lanternGlare_vert_vBudgetCenter: vec2<f32>,
    dr_lanternGlare_vert_vUv: vec2<f32>,
    dr_lanternGlare_vert_vCol: vec3<f32>,
    dr_lanternGlare_vert_gl_Position: vec4<f32>,
}

var<private> dr_lanternGlare_vert_iPos_1: vec4<f32>;
var<private> dr_lanternGlare_vert_iSize_1: vec2<f32>;
var<private> dr_lanternGlare_vert_iCol_1: vec3<f32>;
var<private> dr_lanternGlare_vert_position_1: vec3<f32>;
var<private> dr_lanternGlare_vert_vBudgetCenter: vec2<f32>;
var<private> dr_lanternGlare_vert_vUv: vec2<f32>;
var<private> dr_lanternGlare_vert_vCol: vec3<f32>;
var<private> dr_lanternGlare_vert_global: dr_lanternGlare_vert_DrInputs;
var<private> dr_lanternGlare_vert_gl_Position: vec4<f32>;

fn dr_lanternGlare_vert_main_1() {
    var local: f32;
    var fl: f32;
    var toCam: vec3<f32>;
    var dist: f32;
    var c: vec3<f32>;
    var r: vec3<f32>;
    var u: vec3<f32>;
    var p: vec3<f32>;
    var clipCenter: vec4<f32>;

    let _e17 = dr_lanternGlare_vert_iPos_1;
    if (_e17.w > 0.5f) {
        let _e23 = dr_lanternGlare_vert_global.uMotion;
        let _e25 = dr_lanternGlare_vert_global.uTime;
        let _e28 = dr_lanternGlare_vert_iSize_1;
        let _e35 = dr_lanternGlare_vert_global.uTime;
        let _e38 = dr_lanternGlare_vert_iSize_1;
        local = (0.9f + (((0.1f * _e23) * sin(((_e25 * 8.3f) + (_e28.y * 5f)))) * sin(((_e35 * 3.1f) + _e38.y))));
    } else {
        local = 1f;
    }
    let _e46 = local;
    fl = _e46;
    let _e48 = dr_lanternGlare_vert_global.cameraPosition;
    let _e49 = dr_lanternGlare_vert_iPos_1;
    toCam = (_e48 - _e49.xyz);
    let _e53 = toCam;
    dist = length(_e53);
    let _e56 = dr_lanternGlare_vert_iPos_1;
    let _e58 = toCam;
    let _e59 = dist;
    let _e65 = dist;
    c = (_e56.xyz + ((_e58 / vec3(max(_e59, 0.001f))) * min(0.45f, (_e65 * 0.3f))));
    let _e76 = dr_lanternGlare_vert_global.viewMatrix[0][0];
    let _e81 = dr_lanternGlare_vert_global.viewMatrix[1][0];
    let _e86 = dr_lanternGlare_vert_global.viewMatrix[2][0];
    r = vec3<f32>(_e76, _e81, _e86);
    let _e93 = dr_lanternGlare_vert_global.viewMatrix[0][1];
    let _e98 = dr_lanternGlare_vert_global.viewMatrix[1][1];
    let _e103 = dr_lanternGlare_vert_global.viewMatrix[2][1];
    u = vec3<f32>(_e93, _e98, _e103);
    let _e106 = c;
    let _e107 = r;
    let _e108 = dr_lanternGlare_vert_position_1;
    let _e111 = u;
    let _e112 = dr_lanternGlare_vert_position_1;
    let _e116 = dr_lanternGlare_vert_iSize_1;
    p = (_e106 + (((_e107 * _e108.x) + (_e111 * _e112.y)) * _e116.x));
    let _e121 = dr_lanternGlare_vert_position_1;
    dr_lanternGlare_vert_vUv = (_e121.xy * 2f);
    let _e125 = dr_lanternGlare_vert_iCol_1;
    let _e126 = fl;
    let _e130 = dist;
    dr_lanternGlare_vert_vCol = ((_e125 * _e126) * smoothstep(1.2f, 4f, _e130));
    let _e133 = dr_lanternGlare_vert_global.projectionMatrix;
    let _e134 = dr_lanternGlare_vert_global.viewMatrix;
    let _e136 = c;
    clipCenter = ((_e133 * _e134) * vec4<f32>(_e136.x, _e136.y, _e136.z, 1f));
    let _e144 = clipCenter;
    let _e147 = clipCenter;
    dr_lanternGlare_vert_vBudgetCenter = (((_e144.xy / vec2(max(0.001f, _e147.w))) * 0.5f) + vec2(0.5f));
    let _e158 = dr_lanternGlare_vert_global.projectionMatrix;
    let _e159 = dr_lanternGlare_vert_global.viewMatrix;
    let _e161 = p;
    dr_lanternGlare_vert_gl_Position = ((_e158 * _e159) * vec4<f32>(_e161.x, _e161.y, _e161.z, 1f));
    return;
}

fn dr_lanternGlare_vert_main(iPos: vec4<f32>, iSize: vec2<f32>, iCol: vec3<f32>, position: vec3<f32>) -> dr_lanternGlare_vert_VertexOutput {
    dr_lanternGlare_vert_iPos_1 = iPos;
    dr_lanternGlare_vert_iSize_1 = iSize;
    dr_lanternGlare_vert_iCol_1 = iCol;
    dr_lanternGlare_vert_position_1 = position;
    dr_lanternGlare_vert_main_1();
    let _e33 = dr_lanternGlare_vert_vBudgetCenter;
    let _e35 = dr_lanternGlare_vert_vUv;
    let _e37 = dr_lanternGlare_vert_vCol;
    let _e39 = dr_lanternGlare_vert_gl_Position;
    return dr_lanternGlare_vert_VertexOutput(_e33, _e35, _e37, _e39);
}
`},fragment:{uniforms:[{name:"uViewport",type:"vec4"},{name:"uCardShare",type:"float"},{name:"uAttention",type:"float"}],textures:[],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vBudgetCenter",type:"vec2"},{name:"vUv",type:"vec2"},{name:"vCol",type:"vec3"}],outputs:[],wgsl:`fn dr_lanternGlare_frag(arg_uViewport: vec4f, arg_uCardShare: f32, arg_uAttention: f32, in_drWindowXY: vec2f, in_vBudgetCenter: vec2f, in_vUv: vec2f, in_vCol: vec3f) -> vec4f {
dr_lanternGlare_frag_global = dr_lanternGlare_frag_DrInputs(arg_uViewport, arg_uCardShare, arg_uAttention);
let drResult = dr_lanternGlare_frag_main(in_drWindowXY, in_vBudgetCenter, in_vUv, in_vCol);
return drResult.dr_lanternGlare_frag_drColor;
}
struct dr_lanternGlare_frag_DrInputs {
    uViewport: vec4<f32>,
    uCardShare: f32,
    uAttention: f32,
}

struct dr_lanternGlare_frag_FragmentOutput {
    dr_lanternGlare_frag_drColor: vec4<f32>,
}

var<private> dr_lanternGlare_frag_drWindowXY_1: vec2<f32>;
var<private> dr_lanternGlare_frag_vBudgetCenter_1: vec2<f32>;
var<private> dr_lanternGlare_frag_vUv_1: vec2<f32>;
var<private> dr_lanternGlare_frag_vCol_1: vec3<f32>;
var<private> dr_lanternGlare_frag_drColor: vec4<f32>;
var<private> dr_lanternGlare_frag_global: dr_lanternGlare_frag_DrInputs;

fn dr_lanternGlare_frag_main_1() {
    var uv: vec2<f32>;
    var delta: vec2<f32>;
    var radius: f32;
    var local: f32;
    var falloff: f32;
    var r2_: f32;
    var core: f32;
    var halo: f32;
    var streak: f32;
    var a: f32;

    let _e11 = dr_lanternGlare_frag_drWindowXY_1;
    let _e12 = dr_lanternGlare_frag_global.uViewport;
    let _e15 = dr_lanternGlare_frag_global.uViewport;
    uv = ((_e11 - _e12.xy) / _e15.zw);
    let _e19 = uv;
    let _e20 = dr_lanternGlare_frag_vBudgetCenter_1;
    let _e22 = dr_lanternGlare_frag_global.uViewport;
    let _e24 = dr_lanternGlare_frag_global.uViewport;
    delta = ((_e19 - _e20) * vec2<f32>((_e22.z / _e24.w), 1f));
    let _e31 = uv;
    let _e35 = dr_lanternGlare_frag_global.uCardShare;
    if ((_e31.y <= 0.6f) && (_e35 <= 0f)) {
        discard;
    }
    let _e40 = dr_lanternGlare_frag_global.uCardShare;
    let _e42 = dr_lanternGlare_frag_global.uViewport;
    let _e46 = dr_lanternGlare_frag_global.uViewport;
    radius = sqrt((((0.6f * _e40) * _e42.z) / (3.14159f * _e46.w)));
    let _e52 = uv;
    if (_e52.y > 0.6f) {
        local = 1f;
    } else {
        let _e59 = radius;
        let _e61 = radius;
        let _e63 = delta;
        local = (1f - smoothstep((0.65f * _e59), _e61, max(0.00001f, length(_e63))));
    }
    let _e69 = local;
    falloff = _e69;
    let _e71 = falloff;
    if (_e71 <= 0f) {
        discard;
    }
    let _e74 = dr_lanternGlare_frag_vUv_1;
    let _e75 = dr_lanternGlare_frag_vUv_1;
    r2_ = dot(_e74, _e75);
    let _e78 = r2_;
    core = (exp((-(_e78) * 70f)) * 2.4f);
    let _e86 = r2_;
    let _e95 = r2_;
    let _e103 = r2_;
    halo = ((exp((-(_e86) * 7f)) * 0.32f) + ((0.1f / (1f + (_e95 * 30f))) * (1f - smoothstep(0.5f, 1f, _e103))));
    let _e109 = dr_lanternGlare_frag_vUv_1;
    let _e112 = dr_lanternGlare_frag_vUv_1;
    let _e118 = dr_lanternGlare_frag_vUv_1;
    let _e121 = dr_lanternGlare_frag_vUv_1;
    streak = ((exp(((-(_e109.y) * _e112.y) * 600f)) * exp(((-(_e118.x) * _e121.x) * 1.4f))) * 0.22f);
    let _e132 = r2_;
    let _e142 = r2_;
    a = ((max(0f, (exp((-(_e132) * 5f)) - 0.0067f)) * 0.18f) + (exp((-(_e142) * 98f)) * 3.2f));
    let _e151 = dr_lanternGlare_frag_vCol_1;
    let _e152 = falloff;
    let _e154 = dr_lanternGlare_frag_global.uAttention;
    let _e156 = a;
    let _e157 = (((_e151 * _e152) * _e154) * _e156);
    dr_lanternGlare_frag_drColor = vec4<f32>(_e157.x, _e157.y, _e157.z, 1f);
    return;
}

fn dr_lanternGlare_frag_main(drWindowXY: vec2<f32>, vBudgetCenter: vec2<f32>, vUv: vec2<f32>, vCol: vec3<f32>) -> dr_lanternGlare_frag_FragmentOutput {
    dr_lanternGlare_frag_drWindowXY_1 = drWindowXY;
    dr_lanternGlare_frag_vBudgetCenter_1 = vBudgetCenter;
    dr_lanternGlare_frag_vUv_1 = vUv;
    dr_lanternGlare_frag_vCol_1 = vCol;
    dr_lanternGlare_frag_main_1();
    let _e25 = dr_lanternGlare_frag_drColor;
    return dr_lanternGlare_frag_FragmentOutput(_e25);
}
`}},"1kzcmfp.13e4n4w":{name:"coneLight",vertex:{uniforms:[{name:"uMotion",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"iPos",type:"vec4"},{name:"iH",type:"float"},{name:"iCol",type:"vec3"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"}],outputs:[{name:"vBudgetCenter",type:"vec2",read:"dr_coneLight_vertResult.dr_coneLight_vert_vBudgetCenter"},{name:"vCol",type:"vec3",read:"dr_coneLight_vertResult.dr_coneLight_vert_vCol"},{name:"vT",type:"float",read:"dr_coneLight_vertResult.dr_coneLight_vert_vT"},{name:"vN",type:"vec3",read:"dr_coneLight_vertResult.dr_coneLight_vert_vN"},{name:"vV",type:"vec3",read:"dr_coneLight_vertResult.dr_coneLight_vert_vV"}],wgsl:`fn dr_coneLight_vert(arg_uMotion: f32, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_iPos: vec4f, in_iH: f32, in_iCol: vec3f, in_position: vec3f, in_normal: vec3f) -> vec4f {
dr_coneLight_vert_global = dr_coneLight_vert_DrInputs(arg_uMotion, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_coneLight_vertResult = dr_coneLight_vert_main(in_iPos, in_iH, in_iCol, in_position, in_normal);
return dr_coneLight_vertResult.dr_coneLight_vert_gl_Position;
}
var<private> dr_coneLight_vertResult: dr_coneLight_vert_VertexOutput;
struct dr_coneLight_vert_DrInputs {
    uMotion: f32,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_coneLight_vert_VertexOutput {
    dr_coneLight_vert_vBudgetCenter: vec2<f32>,
    dr_coneLight_vert_vCol: vec3<f32>,
    dr_coneLight_vert_vT: f32,
    dr_coneLight_vert_vN: vec3<f32>,
    dr_coneLight_vert_vV: vec3<f32>,
    dr_coneLight_vert_gl_Position: vec4<f32>,
}

var<private> dr_coneLight_vert_iPos_1: vec4<f32>;
var<private> dr_coneLight_vert_iH_1: f32;
var<private> dr_coneLight_vert_iCol_1: vec3<f32>;
var<private> dr_coneLight_vert_position_1: vec3<f32>;
var<private> dr_coneLight_vert_normal_1: vec3<f32>;
var<private> dr_coneLight_vert_vBudgetCenter: vec2<f32>;
var<private> dr_coneLight_vert_vCol: vec3<f32>;
var<private> dr_coneLight_vert_vT: f32;
var<private> dr_coneLight_vert_vN: vec3<f32>;
var<private> dr_coneLight_vert_vV: vec3<f32>;
var<private> dr_coneLight_vert_global: dr_coneLight_vert_DrInputs;
var<private> dr_coneLight_vert_gl_Position: vec4<f32>;

fn dr_coneLight_vert_main_1() {
    var p: vec3<f32>;
    var toCam: vec3<f32>;
    var dist: f32;
    var axisV: vec3<f32>;
    var above: f32;
    var clipCenter: vec4<f32>;

    let _e18 = dr_coneLight_vert_iPos_1;
    let _e20 = dr_coneLight_vert_position_1;
    let _e22 = dr_coneLight_vert_iPos_1;
    let _e25 = dr_coneLight_vert_position_1;
    let _e27 = dr_coneLight_vert_iH_1;
    let _e29 = dr_coneLight_vert_position_1;
    let _e31 = dr_coneLight_vert_iPos_1;
    p = (_e18.xyz + vec3<f32>((_e20.x * _e22.w), (_e25.y * _e27), (_e29.z * _e31.w)));
    let _e37 = dr_coneLight_vert_position_1;
    dr_coneLight_vert_vT = -(_e37.y);
    let _e40 = dr_coneLight_vert_normal_1;
    let _e42 = dr_coneLight_vert_normal_1;
    let _e44 = dr_coneLight_vert_iPos_1;
    let _e47 = dr_coneLight_vert_iH_1;
    let _e51 = dr_coneLight_vert_normal_1;
    dr_coneLight_vert_vN = normalize(vec3<f32>(_e40.x, ((_e42.y * _e44.w) / max(_e47, 0.1f)), _e51.z));
    let _e55 = dr_coneLight_vert_global.cameraPosition;
    let _e56 = p;
    toCam = (_e55 - _e56);
    let _e59 = toCam;
    dist = length(_e59);
    let _e62 = toCam;
    let _e63 = dist;
    dr_coneLight_vert_vV = (_e62 / vec3(max(_e63, 0.001f)));
    let _e68 = dr_coneLight_vert_global.cameraPosition;
    let _e69 = dr_coneLight_vert_iPos_1;
    axisV = normalize((_e68 - _e69.xyz));
    let _e77 = axisV;
    above = (1f - smoothstep(0.55f, 0.92f, _e77.y));
    let _e82 = dr_coneLight_vert_iCol_1;
    let _e85 = dist;
    let _e91 = dist;
    let _e95 = above;
    dr_coneLight_vert_vCol = (((_e82 * smoothstep(2f, 6f, _e85)) * (1f - smoothstep(45f, 80f, _e91))) * _e95);
    let _e97 = dr_coneLight_vert_global.projectionMatrix;
    let _e98 = dr_coneLight_vert_global.viewMatrix;
    let _e100 = dr_coneLight_vert_iPos_1;
    let _e103 = dr_coneLight_vert_iH_1;
    let _e108 = (_e100.xyz - vec3<f32>(0f, (_e103 * 0.22f), 0f));
    clipCenter = ((_e97 * _e98) * vec4<f32>(_e108.x, _e108.y, _e108.z, 1f));
    let _e116 = clipCenter;
    let _e119 = clipCenter;
    dr_coneLight_vert_vBudgetCenter = (((_e116.xy / vec2(max(0.001f, _e119.w))) * 0.5f) + vec2(0.5f));
    let _e130 = dr_coneLight_vert_global.projectionMatrix;
    let _e131 = dr_coneLight_vert_global.viewMatrix;
    let _e133 = p;
    dr_coneLight_vert_gl_Position = ((_e130 * _e131) * vec4<f32>(_e133.x, _e133.y, _e133.z, 1f));
    return;
}

fn dr_coneLight_vert_main(iPos: vec4<f32>, iH: f32, iCol: vec3<f32>, position: vec3<f32>, normal: vec3<f32>) -> dr_coneLight_vert_VertexOutput {
    dr_coneLight_vert_iPos_1 = iPos;
    dr_coneLight_vert_iH_1 = iH;
    dr_coneLight_vert_iCol_1 = iCol;
    dr_coneLight_vert_position_1 = position;
    dr_coneLight_vert_normal_1 = normal;
    dr_coneLight_vert_main_1();
    let _e39 = dr_coneLight_vert_vBudgetCenter;
    let _e41 = dr_coneLight_vert_vCol;
    let _e43 = dr_coneLight_vert_vT;
    let _e45 = dr_coneLight_vert_vN;
    let _e47 = dr_coneLight_vert_vV;
    let _e49 = dr_coneLight_vert_gl_Position;
    return dr_coneLight_vert_VertexOutput(_e39, _e41, _e43, _e45, _e47, _e49);
}
`},fragment:{uniforms:[{name:"uViewport",type:"vec4"},{name:"uCardShare",type:"float"},{name:"uAttention",type:"float"}],textures:[],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vBudgetCenter",type:"vec2"},{name:"vCol",type:"vec3"},{name:"vT",type:"float"},{name:"vN",type:"vec3"},{name:"vV",type:"vec3"}],outputs:[],wgsl:`fn dr_coneLight_frag(arg_uViewport: vec4f, arg_uCardShare: f32, arg_uAttention: f32, in_drWindowXY: vec2f, in_vBudgetCenter: vec2f, in_vCol: vec3f, in_vT: f32, in_vN: vec3f, in_vV: vec3f) -> vec4f {
dr_coneLight_frag_global = dr_coneLight_frag_DrInputs(arg_uViewport, arg_uCardShare, arg_uAttention);
let drResult = dr_coneLight_frag_main(in_drWindowXY, in_vBudgetCenter, in_vCol, in_vT, in_vN, in_vV);
return drResult.dr_coneLight_frag_drColor;
}
struct dr_coneLight_frag_DrInputs {
    uViewport: vec4<f32>,
    uCardShare: f32,
    uAttention: f32,
}

struct dr_coneLight_frag_FragmentOutput {
    dr_coneLight_frag_drColor: vec4<f32>,
}

var<private> dr_coneLight_frag_drWindowXY_1: vec2<f32>;
var<private> dr_coneLight_frag_vBudgetCenter_1: vec2<f32>;
var<private> dr_coneLight_frag_vCol_1: vec3<f32>;
var<private> dr_coneLight_frag_vT_1: f32;
var<private> dr_coneLight_frag_vN_1: vec3<f32>;
var<private> dr_coneLight_frag_vV_1: vec3<f32>;
var<private> dr_coneLight_frag_drColor: vec4<f32>;
var<private> dr_coneLight_frag_global: dr_coneLight_frag_DrInputs;

fn dr_coneLight_frag_main_1() {
    var uv: vec2<f32>;
    var delta: vec2<f32>;
    var radius: f32;
    var local: f32;
    var falloff: f32;
    var facing: f32;
    var a: f32;

    let _e13 = dr_coneLight_frag_drWindowXY_1;
    let _e14 = dr_coneLight_frag_global.uViewport;
    let _e17 = dr_coneLight_frag_global.uViewport;
    uv = ((_e13 - _e14.xy) / _e17.zw);
    let _e21 = uv;
    let _e22 = dr_coneLight_frag_vBudgetCenter_1;
    let _e24 = dr_coneLight_frag_global.uViewport;
    let _e26 = dr_coneLight_frag_global.uViewport;
    delta = ((_e21 - _e22) * vec2<f32>((_e24.z / _e26.w), 1f));
    let _e33 = uv;
    let _e37 = dr_coneLight_frag_global.uCardShare;
    if ((_e33.y <= 0.6f) && (_e37 <= 0f)) {
        discard;
    }
    let _e42 = dr_coneLight_frag_global.uCardShare;
    let _e44 = dr_coneLight_frag_global.uViewport;
    let _e48 = dr_coneLight_frag_global.uViewport;
    radius = sqrt((((0.6f * _e42) * _e44.z) / (3.14159f * _e48.w)));
    let _e54 = uv;
    if (_e54.y > 0.6f) {
        local = 1f;
    } else {
        let _e61 = radius;
        let _e63 = radius;
        let _e65 = delta;
        local = (1f - smoothstep((0.65f * _e61), _e63, max(0.00001f, length(_e65))));
    }
    let _e71 = local;
    falloff = _e71;
    let _e73 = falloff;
    if (_e73 <= 0f) {
        discard;
    }
    let _e76 = dr_coneLight_frag_vN_1;
    let _e78 = dr_coneLight_frag_vV_1;
    facing = abs(dot(normalize(_e76), normalize(_e78)));
    let _e83 = facing;
    let _e90 = dr_coneLight_frag_vT_1;
    let _e100 = dr_coneLight_frag_vT_1;
    let _e106 = dr_coneLight_frag_vT_1;
    a = (((pow(clamp(_e83, 0f, 1f), 1.6f) * pow(clamp((1f - _e90), 0f, 1f), 1.2f)) * smoothstep(0f, 0.12f, _e100)) * (1f - smoothstep(0.7f, 0.98f, _e106)));
    let _e111 = dr_coneLight_frag_vCol_1;
    let _e112 = falloff;
    let _e114 = dr_coneLight_frag_global.uAttention;
    let _e116 = a;
    let _e117 = (((_e111 * _e112) * _e114) * _e116);
    dr_coneLight_frag_drColor = vec4<f32>(_e117.x, _e117.y, _e117.z, 1f);
    return;
}

fn dr_coneLight_frag_main(drWindowXY: vec2<f32>, vBudgetCenter: vec2<f32>, vCol: vec3<f32>, vT: f32, vN: vec3<f32>, vV: vec3<f32>) -> dr_coneLight_frag_FragmentOutput {
    dr_coneLight_frag_drWindowXY_1 = drWindowXY;
    dr_coneLight_frag_vBudgetCenter_1 = vBudgetCenter;
    dr_coneLight_frag_vCol_1 = vCol;
    dr_coneLight_frag_vT_1 = vT;
    dr_coneLight_frag_vN_1 = vN;
    dr_coneLight_frag_vV_1 = vV;
    dr_coneLight_frag_main_1();
    let _e33 = dr_coneLight_frag_drColor;
    return dr_coneLight_frag_FragmentOutput(_e33);
}
`}},"r5057r.2vcb2f":{name:"shaftLight",vertex:{uniforms:[{name:"uMotion",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"iO",type:"vec4"},{name:"iA",type:"vec4"},{name:"iCol",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"vBudgetCenter",type:"vec2",read:"dr_shaftLight_vertResult.dr_shaftLight_vert_vBudgetCenter"},{name:"vUv",type:"vec2",read:"dr_shaftLight_vertResult.dr_shaftLight_vert_vUv"},{name:"vCol",type:"vec3",read:"dr_shaftLight_vertResult.dr_shaftLight_vert_vCol"},{name:"vSeed",type:"float",read:"dr_shaftLight_vertResult.dr_shaftLight_vert_vSeed"}],wgsl:`fn dr_shaftLight_vert(arg_uMotion: f32, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_iO: vec4f, in_iA: vec4f, in_iCol: vec3f, in_position: vec3f) -> vec4f {
dr_shaftLight_vert_global = dr_shaftLight_vert_DrInputs(arg_uMotion, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_shaftLight_vertResult = dr_shaftLight_vert_main(in_iO, in_iA, in_iCol, in_position);
return dr_shaftLight_vertResult.dr_shaftLight_vert_gl_Position;
}
var<private> dr_shaftLight_vertResult: dr_shaftLight_vert_VertexOutput;
struct dr_shaftLight_vert_DrInputs {
    uMotion: f32,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_shaftLight_vert_VertexOutput {
    dr_shaftLight_vert_vBudgetCenter: vec2<f32>,
    dr_shaftLight_vert_vUv: vec2<f32>,
    dr_shaftLight_vert_vCol: vec3<f32>,
    dr_shaftLight_vert_vSeed: f32,
    dr_shaftLight_vert_gl_Position: vec4<f32>,
}

var<private> dr_shaftLight_vert_iO_1: vec4<f32>;
var<private> dr_shaftLight_vert_iA_1: vec4<f32>;
var<private> dr_shaftLight_vert_iCol_1: vec3<f32>;
var<private> dr_shaftLight_vert_position_1: vec3<f32>;
var<private> dr_shaftLight_vert_vBudgetCenter: vec2<f32>;
var<private> dr_shaftLight_vert_vUv: vec2<f32>;
var<private> dr_shaftLight_vert_vCol: vec3<f32>;
var<private> dr_shaftLight_vert_vSeed: f32;
var<private> dr_shaftLight_vert_global: dr_shaftLight_vert_DrInputs;
var<private> dr_shaftLight_vert_gl_Position: vec4<f32>;

fn dr_shaftLight_vert_main_1() {
    var axis: vec3<f32>;
    var mid: vec3<f32>;
    var toCam: vec3<f32>;
    var side: vec3<f32>;
    var sl: f32;
    var local: vec3<f32>;
    var w: f32;
    var p: vec3<f32>;
    var dist: f32;
    var edge: f32;
    var clipCenter: vec4<f32>;

    let _e16 = dr_shaftLight_vert_iA_1;
    axis = normalize(_e16.xyz);
    let _e20 = dr_shaftLight_vert_iO_1;
    let _e22 = axis;
    let _e23 = dr_shaftLight_vert_iA_1;
    mid = (_e20.xyz + ((_e22 * _e23.w) * 0.5f));
    let _e30 = dr_shaftLight_vert_global.cameraPosition;
    let _e31 = mid;
    toCam = normalize((_e30 - _e31));
    let _e35 = axis;
    let _e36 = toCam;
    side = cross(_e35, _e36);
    let _e39 = side;
    sl = length(_e39);
    let _e42 = sl;
    if (_e42 > 0.0001f) {
        let _e45 = side;
        let _e46 = sl;
        local = (_e45 / vec3(_e46));
    } else {
        local = vec3<f32>(1f, 0f, 0f);
    }
    let _e54 = local;
    side = _e54;
    let _e55 = dr_shaftLight_vert_iO_1;
    let _e59 = dr_shaftLight_vert_position_1;
    w = (_e55.w * (1f + (0.35f * _e59.y)));
    let _e65 = dr_shaftLight_vert_iO_1;
    let _e67 = axis;
    let _e68 = dr_shaftLight_vert_iA_1;
    let _e71 = dr_shaftLight_vert_position_1;
    let _e75 = side;
    let _e76 = w;
    let _e78 = dr_shaftLight_vert_position_1;
    p = ((_e65.xyz + ((_e67 * _e68.w) * _e71.y)) + ((_e75 * _e76) * _e78.x));
    let _e83 = dr_shaftLight_vert_position_1;
    let _e87 = dr_shaftLight_vert_position_1;
    dr_shaftLight_vert_vUv = vec2<f32>((_e83.x * 2f), _e87.y);
    let _e90 = dr_shaftLight_vert_global.cameraPosition;
    let _e91 = p;
    dist = length((_e90 - _e91));
    let _e97 = sl;
    edge = smoothstep(0.15f, 0.55f, _e97);
    let _e100 = dr_shaftLight_vert_iCol_1;
    let _e101 = edge;
    let _e105 = dist;
    let _e111 = dist;
    dr_shaftLight_vert_vCol = (((_e100 * _e101) * smoothstep(6f, 20f, _e105)) * (1f - smoothstep(90f, 160f, _e111)));
    let _e115 = dr_shaftLight_vert_iO_1;
    let _e119 = dr_shaftLight_vert_iO_1;
    dr_shaftLight_vert_vSeed = ((_e115.x * 0.37f) + (_e119.z * 0.71f));
    let _e124 = dr_shaftLight_vert_global.projectionMatrix;
    let _e125 = dr_shaftLight_vert_global.viewMatrix;
    let _e127 = mid;
    clipCenter = ((_e124 * _e125) * vec4<f32>(_e127.x, _e127.y, _e127.z, 1f));
    let _e135 = clipCenter;
    let _e138 = clipCenter;
    dr_shaftLight_vert_vBudgetCenter = (((_e135.xy / vec2(max(0.001f, _e138.w))) * 0.5f) + vec2(0.5f));
    let _e149 = dr_shaftLight_vert_global.projectionMatrix;
    let _e150 = dr_shaftLight_vert_global.viewMatrix;
    let _e152 = p;
    dr_shaftLight_vert_gl_Position = ((_e149 * _e150) * vec4<f32>(_e152.x, _e152.y, _e152.z, 1f));
    return;
}

fn dr_shaftLight_vert_main(iO: vec4<f32>, iA: vec4<f32>, iCol: vec3<f32>, position: vec3<f32>) -> dr_shaftLight_vert_VertexOutput {
    dr_shaftLight_vert_iO_1 = iO;
    dr_shaftLight_vert_iA_1 = iA;
    dr_shaftLight_vert_iCol_1 = iCol;
    dr_shaftLight_vert_position_1 = position;
    dr_shaftLight_vert_main_1();
    let _e33 = dr_shaftLight_vert_vBudgetCenter;
    let _e35 = dr_shaftLight_vert_vUv;
    let _e37 = dr_shaftLight_vert_vCol;
    let _e39 = dr_shaftLight_vert_vSeed;
    let _e41 = dr_shaftLight_vert_gl_Position;
    return dr_shaftLight_vert_VertexOutput(_e33, _e35, _e37, _e39, _e41);
}
`},fragment:{uniforms:[{name:"uViewport",type:"vec4"},{name:"uCardShare",type:"float"},{name:"uAttention",type:"float"},{name:"uTime",type:"float"}],textures:[],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vBudgetCenter",type:"vec2"},{name:"vUv",type:"vec2"},{name:"vCol",type:"vec3"},{name:"vSeed",type:"float"}],outputs:[],wgsl:`fn dr_shaftLight_frag(arg_uViewport: vec4f, arg_uCardShare: f32, arg_uAttention: f32, arg_uTime: f32, in_drWindowXY: vec2f, in_vBudgetCenter: vec2f, in_vUv: vec2f, in_vCol: vec3f, in_vSeed: f32) -> vec4f {
dr_shaftLight_frag_global = dr_shaftLight_frag_DrInputs(arg_uViewport, arg_uCardShare, arg_uAttention, arg_uTime);
let drResult = dr_shaftLight_frag_main(in_drWindowXY, in_vBudgetCenter, in_vUv, in_vCol, in_vSeed);
return drResult.dr_shaftLight_frag_drColor;
}
struct dr_shaftLight_frag_DrInputs {
    uViewport: vec4<f32>,
    uCardShare: f32,
    uAttention: f32,
    uTime: f32,
}

struct dr_shaftLight_frag_FragmentOutput {
    dr_shaftLight_frag_drColor: vec4<f32>,
}

var<private> dr_shaftLight_frag_drWindowXY_1: vec2<f32>;
var<private> dr_shaftLight_frag_vBudgetCenter_1: vec2<f32>;
var<private> dr_shaftLight_frag_vUv_1: vec2<f32>;
var<private> dr_shaftLight_frag_vCol_1: vec3<f32>;
var<private> dr_shaftLight_frag_vSeed_1: f32;
var<private> dr_shaftLight_frag_drColor: vec4<f32>;
var<private> dr_shaftLight_frag_global: dr_shaftLight_frag_DrInputs;

fn dr_shaftLight_frag_main_1() {
    var uv: vec2<f32>;
    var delta: vec2<f32>;
    var radius: f32;
    var local: f32;
    var falloff: f32;
    var across: f32;
    var st: f32;
    var along: f32;

    let _e14 = dr_shaftLight_frag_drWindowXY_1;
    let _e15 = dr_shaftLight_frag_global.uViewport;
    let _e18 = dr_shaftLight_frag_global.uViewport;
    uv = ((_e14 - _e15.xy) / _e18.zw);
    let _e22 = uv;
    let _e23 = dr_shaftLight_frag_vBudgetCenter_1;
    let _e25 = dr_shaftLight_frag_global.uViewport;
    let _e27 = dr_shaftLight_frag_global.uViewport;
    delta = ((_e22 - _e23) * vec2<f32>((_e25.z / _e27.w), 1f));
    let _e34 = uv;
    let _e38 = dr_shaftLight_frag_global.uCardShare;
    if ((_e34.y <= 0.6f) && (_e38 <= 0f)) {
        discard;
    }
    let _e43 = dr_shaftLight_frag_global.uCardShare;
    let _e45 = dr_shaftLight_frag_global.uViewport;
    let _e49 = dr_shaftLight_frag_global.uViewport;
    radius = sqrt((((0.6f * _e43) * _e45.z) / (3.14159f * _e49.w)));
    let _e55 = uv;
    if (_e55.y > 0.6f) {
        local = 1f;
    } else {
        let _e62 = radius;
        let _e64 = radius;
        let _e66 = delta;
        local = (1f - smoothstep((0.65f * _e62), _e64, max(0.00001f, length(_e66))));
    }
    let _e72 = local;
    falloff = _e72;
    let _e74 = falloff;
    if (_e74 <= 0f) {
        discard;
    }
    let _e80 = dr_shaftLight_frag_vUv_1;
    across = (1f - smoothstep(0.25f, 1f, abs(_e80.x)));
    let _e88 = dr_shaftLight_frag_vUv_1;
    let _e92 = dr_shaftLight_frag_vSeed_1;
    let _e94 = dr_shaftLight_frag_global.uTime;
    let _e102 = dr_shaftLight_frag_vUv_1;
    let _e106 = dr_shaftLight_frag_vSeed_1;
    let _e110 = dr_shaftLight_frag_global.uTime;
    st = ((0.7f + (0.18f * sin((((_e88.x * 7f) + _e92) + (_e94 * 0.13f))))) + (0.12f * sin((((_e102.x * 17f) - (_e106 * 2f)) - (_e110 * 0.21f)))));
    let _e120 = dr_shaftLight_frag_vUv_1;
    let _e126 = dr_shaftLight_frag_vUv_1;
    let _e133 = dr_shaftLight_frag_vUv_1;
    along = ((smoothstep(0f, 0.14f, _e120.y) * (1f - smoothstep(0.72f, 1f, _e126.y))) * (1f - (0.45f * _e133.y)));
    let _e139 = dr_shaftLight_frag_vCol_1;
    let _e140 = falloff;
    let _e142 = dr_shaftLight_frag_global.uAttention;
    let _e144 = across;
    let _e146 = along;
    let _e148 = st;
    let _e149 = (((((_e139 * _e140) * _e142) * _e144) * _e146) * _e148);
    dr_shaftLight_frag_drColor = vec4<f32>(_e149.x, _e149.y, _e149.z, 1f);
    return;
}

fn dr_shaftLight_frag_main(drWindowXY: vec2<f32>, vBudgetCenter: vec2<f32>, vUv: vec2<f32>, vCol: vec3<f32>, vSeed: f32) -> dr_shaftLight_frag_FragmentOutput {
    dr_shaftLight_frag_drWindowXY_1 = drWindowXY;
    dr_shaftLight_frag_vBudgetCenter_1 = vBudgetCenter;
    dr_shaftLight_frag_vUv_1 = vUv;
    dr_shaftLight_frag_vCol_1 = vCol;
    dr_shaftLight_frag_vSeed_1 = vSeed;
    dr_shaftLight_frag_main_1();
    let _e31 = dr_shaftLight_frag_drColor;
    return dr_shaftLight_frag_FragmentOutput(_e31);
}
`}},"q3jmuj.sqw8ed":{name:"spill",vertex:{uniforms:[{name:"uMotion",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"iC",type:"vec3"},{name:"iU",type:"vec3"},{name:"iV",type:"vec3"},{name:"iCol",type:"vec3"},{name:"iF",type:"vec2"},{name:"position",type:"vec3"}],outputs:[{name:"vUv",type:"vec2",read:"dr_spill_vertResult.dr_spill_vert_vUv"},{name:"vCol",type:"vec3",read:"dr_spill_vertResult.dr_spill_vert_vCol"},{name:"vF",type:"vec2",read:"dr_spill_vertResult.dr_spill_vert_vF"}],wgsl:`fn dr_spill_vert(arg_uMotion: f32, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_iC: vec3f, in_iU: vec3f, in_iV: vec3f, in_iCol: vec3f, in_iF: vec2f, in_position: vec3f) -> vec4f {
dr_spill_vert_global = dr_spill_vert_DrInputs(arg_uMotion, arg_viewMatrix, arg_projectionMatrix);
dr_spill_vertResult = dr_spill_vert_main(in_iC, in_iU, in_iV, in_iCol, in_iF, in_position);
return dr_spill_vertResult.dr_spill_vert_gl_Position;
}
var<private> dr_spill_vertResult: dr_spill_vert_VertexOutput;
struct dr_spill_vert_DrInputs {
    uMotion: f32,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_spill_vert_VertexOutput {
    dr_spill_vert_vUv: vec2<f32>,
    dr_spill_vert_vCol: vec3<f32>,
    dr_spill_vert_vF: vec2<f32>,
    dr_spill_vert_gl_Position: vec4<f32>,
}

var<private> dr_spill_vert_iC_1: vec3<f32>;
var<private> dr_spill_vert_iU_1: vec3<f32>;
var<private> dr_spill_vert_iV_1: vec3<f32>;
var<private> dr_spill_vert_iCol_1: vec3<f32>;
var<private> dr_spill_vert_iF_1: vec2<f32>;
var<private> dr_spill_vert_position_1: vec3<f32>;
var<private> dr_spill_vert_vUv: vec2<f32>;
var<private> dr_spill_vert_vCol: vec3<f32>;
var<private> dr_spill_vert_vF: vec2<f32>;
var<private> dr_spill_vert_global: dr_spill_vert_DrInputs;
var<private> dr_spill_vert_gl_Position: vec4<f32>;

fn dr_spill_vert_main_1() {
    var p: vec3<f32>;

    let _e15 = dr_spill_vert_iC_1;
    let _e16 = dr_spill_vert_iU_1;
    let _e17 = dr_spill_vert_position_1;
    let _e23 = dr_spill_vert_iV_1;
    let _e24 = dr_spill_vert_position_1;
    p = ((_e15 + ((_e16 * _e17.x) * 0.5f)) + ((_e23 * _e24.y) * 0.5f));
    let _e31 = dr_spill_vert_position_1;
    dr_spill_vert_vUv = _e31.xy;
    let _e33 = dr_spill_vert_iCol_1;
    dr_spill_vert_vCol = _e33;
    let _e34 = dr_spill_vert_iF_1;
    dr_spill_vert_vF = _e34;
    let _e36 = dr_spill_vert_global.projectionMatrix;
    let _e37 = dr_spill_vert_global.viewMatrix;
    let _e39 = p;
    dr_spill_vert_gl_Position = ((_e36 * _e37) * vec4<f32>(_e39.x, _e39.y, _e39.z, 1f));
    return;
}

fn dr_spill_vert_main(iC: vec3<f32>, iU: vec3<f32>, iV: vec3<f32>, iCol: vec3<f32>, iF: vec2<f32>, position: vec3<f32>) -> dr_spill_vert_VertexOutput {
    dr_spill_vert_iC_1 = iC;
    dr_spill_vert_iU_1 = iU;
    dr_spill_vert_iV_1 = iV;
    dr_spill_vert_iCol_1 = iCol;
    dr_spill_vert_iF_1 = iF;
    dr_spill_vert_position_1 = position;
    dr_spill_vert_main_1();
    let _e37 = dr_spill_vert_vUv;
    let _e39 = dr_spill_vert_vCol;
    let _e41 = dr_spill_vert_vF;
    let _e43 = dr_spill_vert_gl_Position;
    return dr_spill_vert_VertexOutput(_e37, _e39, _e41, _e43);
}
`},fragment:{uniforms:[{name:"uAttention",type:"float"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vCol",type:"vec3"},{name:"vF",type:"vec2"}],outputs:[],wgsl:`fn dr_spill_frag(arg_uAttention: f32, in_vUv: vec2f, in_vCol: vec3f, in_vF: vec2f) -> vec4f {
dr_spill_frag_global = dr_spill_frag_DrInputs(arg_uAttention);
let drResult = dr_spill_frag_main(in_vUv, in_vCol, in_vF);
return drResult.dr_spill_frag_drColor;
}
struct dr_spill_frag_DrInputs {
    uAttention: f32,
}

struct dr_spill_frag_FragmentOutput {
    dr_spill_frag_drColor: vec4<f32>,
}

var<private> dr_spill_frag_vUv_1: vec2<f32>;
var<private> dr_spill_frag_vCol_1: vec3<f32>;
var<private> dr_spill_frag_vF_1: vec2<f32>;
var<private> dr_spill_frag_drColor: vec4<f32>;
var<private> dr_spill_frag_global: dr_spill_frag_DrInputs;

fn dr_spill_frag_main_1() {
    var u: f32;
    var v: f32;
    var a: f32;

    let _e6 = dr_spill_frag_vUv_1;
    u = abs(_e6.x);
    let _e10 = dr_spill_frag_vUv_1;
    v = ((_e10.y * 0.5f) + 0.5f);
    let _e20 = u;
    let _e23 = dr_spill_frag_vF_1;
    let _e25 = dr_spill_frag_vF_1;
    let _e27 = v;
    a = ((1f - smoothstep(0.3f, 1f, _e20)) * mix(_e23.x, _e25.y, clamp(_e27, 0f, 1f)));
    let _e34 = dr_spill_frag_vCol_1;
    let _e35 = dr_spill_frag_global.uAttention;
    let _e37 = a;
    let _e38 = ((_e34 * _e35) * _e37);
    dr_spill_frag_drColor = vec4<f32>(_e38.x, _e38.y, _e38.z, 1f);
    return;
}

fn dr_spill_frag_main(vUv: vec2<f32>, vCol: vec3<f32>, vF: vec2<f32>) -> dr_spill_frag_FragmentOutput {
    dr_spill_frag_vUv_1 = vUv;
    dr_spill_frag_vCol_1 = vCol;
    dr_spill_frag_vF_1 = vF;
    dr_spill_frag_main_1();
    let _e17 = dr_spill_frag_drColor;
    return dr_spill_frag_FragmentOutput(_e17);
}
`}},"4i0sxa.77ufle":{name:"emitter",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"drViewportSize",type:"vec2"}],textures:[],inputs:[{name:"drPointPosition",type:"vec3"},{name:"drPointCorner",type:"vec2"},{name:"shade",type:"vec4"},{name:"diameter",type:"float"}],outputs:[{name:"drSpriteUV",type:"vec2",read:"dr_emitter_vertResult.dr_emitter_vert_drSpriteUV"},{name:"v",type:"vec4",read:"dr_emitter_vertResult.dr_emitter_vert_v"}],wgsl:`fn dr_emitter_vert(arg_modelMatrix: mat4x4f, arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_drViewportSize: vec2f, in_drPointPosition: vec3f, in_drPointCorner: vec2f, in_shade: vec4f, in_diameter: f32) -> vec4f {
dr_emitter_vert_global = dr_emitter_vert_DrInputs(arg_modelMatrix, arg_modelViewMatrix, arg_projectionMatrix, arg_drViewportSize);
dr_emitter_vertResult = dr_emitter_vert_main(in_drPointPosition, in_drPointCorner, in_shade, in_diameter);
return dr_emitter_vertResult.dr_emitter_vert_gl_Position;
}
var<private> dr_emitter_vertResult: dr_emitter_vert_VertexOutput;
struct dr_emitter_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    drViewportSize: vec2<f32>,
}

struct dr_emitter_vert_VertexOutput {
    dr_emitter_vert_drSpriteUV: vec2<f32>,
    dr_emitter_vert_v: vec4<f32>,
    dr_emitter_vert_gl_Position: vec4<f32>,
}

var<private> dr_emitter_vert_drPointPosition_1: vec3<f32>;
var<private> dr_emitter_vert_drPointCorner_1: vec2<f32>;
var<private> dr_emitter_vert_shade_1: vec4<f32>;
var<private> dr_emitter_vert_diameter_1: f32;
var<private> dr_emitter_vert_drSpriteUV: vec2<f32>;
var<private> dr_emitter_vert_v: vec4<f32>;
var<private> dr_emitter_vert_global: dr_emitter_vert_DrInputs;
var<private> dr_emitter_vert_drDiameter: f32;
var<private> dr_emitter_vert_gl_Position: vec4<f32>;

fn dr_emitter_vert_drPointCenter() {
    var p: vec4<f32>;

    let _e15 = dr_emitter_vert_shade_1;
    dr_emitter_vert_v = _e15;
    let _e16 = dr_emitter_vert_global.modelViewMatrix;
    let _e17 = dr_emitter_vert_drPointPosition_1;
    p = (_e16 * vec4<f32>(_e17.x, _e17.y, _e17.z, 1f));
    let _e26 = dr_emitter_vert_global.projectionMatrix;
    let _e27 = p;
    dr_emitter_vert_gl_Position = (_e26 * _e27);
    let _e29 = dr_emitter_vert_diameter_1;
    let _e32 = dr_emitter_vert_global.modelMatrix[0];
    let _e39 = p;
    dr_emitter_vert_drDiameter = clamp((((_e29 * length(_e32.xyz)) * 420f) / max(0.1f, -(_e39.z))), 1f, 160f);
    return;
}

fn dr_emitter_vert_main_1() {
    dr_emitter_vert_drPointCenter();
    let _e17 = dr_emitter_vert_drPointCorner_1;
    let _e21 = dr_emitter_vert_drPointCorner_1;
    dr_emitter_vert_drSpriteUV = vec2<f32>((0.5f + _e17.x), (0.5f - _e21.y));
    let _e25 = dr_emitter_vert_gl_Position;
    let _e28 = dr_emitter_vert_gl_Position;
    let _e31 = dr_emitter_vert_gl_Position;
    let _e34 = dr_emitter_vert_gl_Position;
    if ((abs(_e25.x) <= _e28.w) && (abs(_e31.y) <= _e34.w)) {
        let _e38 = dr_emitter_vert_gl_Position;
        let _e40 = dr_emitter_vert_gl_Position;
        let _e43 = dr_emitter_vert_drPointCorner_1;
        let _e46 = dr_emitter_vert_drDiameter;
        let _e49 = dr_emitter_vert_global.drViewportSize;
        let _e51 = dr_emitter_vert_gl_Position;
        let _e54 = (_e40.xy + ((((2f * _e43) * max(1f, _e46)) / _e49) * _e51.w));
        dr_emitter_vert_gl_Position.x = _e54.x;
        dr_emitter_vert_gl_Position.y = _e54.y;
        return;
    } else {
        dr_emitter_vert_gl_Position = vec4<f32>(2f, 2f, 2f, 1f);
        return;
    }
}

fn dr_emitter_vert_main(drPointPosition: vec3<f32>, drPointCorner: vec2<f32>, shade: vec4<f32>, diameter: f32) -> dr_emitter_vert_VertexOutput {
    dr_emitter_vert_drPointPosition_1 = drPointPosition;
    dr_emitter_vert_drPointCorner_1 = drPointCorner;
    dr_emitter_vert_shade_1 = shade;
    dr_emitter_vert_diameter_1 = diameter;
    dr_emitter_vert_main_1();
    let _e31 = dr_emitter_vert_drSpriteUV;
    let _e33 = dr_emitter_vert_v;
    let _e35 = dr_emitter_vert_gl_Position;
    return dr_emitter_vert_VertexOutput(_e31, _e33, _e35);
}
`},fragment:{uniforms:[{name:"textured",type:"float"}],textures:[{name:"map",type:"sampler2D"}],inputs:[{name:"drSpriteUV",type:"vec2"},{name:"v",type:"vec4"}],outputs:[],wgsl:`fn dr_emitter_frag(arg_textured: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_drSpriteUV: vec2f, in_v: vec4f) -> vec4f {
dr_emitter_frag_global = dr_emitter_frag_DrInputs(arg_textured);
let drResult = dr_emitter_frag_main(drTex0, drSampler0, in_drSpriteUV, in_v);
return drResult.dr_emitter_frag_drColor;
}
struct dr_emitter_frag_DrInputs {
    textured: f32,
}

struct dr_emitter_frag_FragmentOutput {
    dr_emitter_frag_drColor: vec4<f32>,
}

var<private> dr_emitter_frag_drSpriteUV_1: vec2<f32>;
var<private> dr_emitter_frag_v_1: vec4<f32>;
var<private> dr_emitter_frag_drColor: vec4<f32>;
var<private> dr_emitter_frag_global: dr_emitter_frag_DrInputs;



fn dr_emitter_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var a: f32;
    var local: vec4<f32>;

    let _e10 = dr_emitter_frag_drSpriteUV_1;
    a = (1f - smoothstep(0.1f, 0.5f, length((_e10 - vec2(0.5f)))));
    let _e18 = dr_emitter_frag_v_1;
    let _e19 = dr_emitter_frag_global.textured;
    if (_e19 > 0.5f) {
        let _e22 = dr_emitter_frag_drSpriteUV_1;
        let _e23 = textureSample(drTex0, drSampler0, _e22);
        local = _e23;
    } else {
        let _e27 = a;
        local = vec4<f32>(1f, 1f, 1f, _e27);
    }
    let _e30 = local;
    dr_emitter_frag_drColor = (_e18 * _e30);
    return;
}

fn dr_emitter_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drSpriteUV: vec2<f32>, v: vec4<f32>) -> dr_emitter_frag_FragmentOutput {
    dr_emitter_frag_drSpriteUV_1 = drSpriteUV;
    dr_emitter_frag_v_1 = v;
    dr_emitter_frag_main_1(drTex0, drSampler0);
    let _e17 = dr_emitter_frag_drColor;
    return dr_emitter_frag_FragmentOutput(_e17);
}
`}},"1ohzk0v.mfnkk2":{name:"decal",vertex:{uniforms:[{name:"uMin",type:"vec2"},{name:"uMax",type:"vec2"},{name:"uConform",type:"float"},{name:"uCenter",type:"vec2"},{name:"uYaw",type:"float"},{name:"uLift",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vLocal",type:"vec2",read:"dr_decal_vertResult.dr_decal_vert_vLocal"},{name:"vGroundXZ",type:"vec2",read:"dr_decal_vertResult.dr_decal_vert_vGroundXZ"}],wgsl:`fn dr_decal_vert(arg_uMin: vec2f, arg_uMax: vec2f, arg_uConform: f32, arg_uCenter: vec2f, arg_uYaw: f32, arg_uLift: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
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

fn dr_decal_frag_shapeRisk(world: vec2<f32>, pad: f32, m: vec4<f32>, s: vec4<f32>) -> f32 {
    var world_1: vec2<f32>;
    var pad_1: f32;
    var m_1: vec4<f32>;
    var s_1: vec4<f32>;
    var v: vec2<f32>;
    var q: vec2<f32>;
    var dist: f32;
    var hit: bool;
    var local: f32;

    world_1 = world;
    pad_1 = pad;
    m_1 = m;
    s_1 = s;
    let _e71 = world_1;
    let _e72 = m_1;
    v = (_e71 - _e72.xy);
    let _e76 = v;
    let _e77 = m_1;
    let _e79 = m_1;
    let _e84 = v;
    let _e85 = m_1;
    q = vec2<f32>(dot(_e76, vec2<f32>(_e77.w, -(_e79.z))), dot(_e84, _e85.zw));
    let _e90 = q;
    dist = length(_e90);
    let _e94 = s_1;
    if (_e94.x < 0.5f) {
        let _e98 = dist;
        let _e99 = s_1;
        let _e101 = pad_1;
        hit = (_e98 <= (_e99.y + _e101));
    } else {
        let _e104 = s_1;
        if (_e104.x < 1.5f) {
            let _e108 = dist;
            let _e109 = s_1;
            let _e111 = pad_1;
            let _e114 = dist;
            let _e115 = s_1;
            let _e117 = pad_1;
            hit = ((_e108 <= (_e109.z + _e111)) && (_e114 >= (_e115.y - _e117)));
        } else {
            let _e121 = s_1;
            if (_e121.x < 2.5f) {
                let _e125 = dist;
                let _e126 = s_1;
                let _e128 = pad_1;
                let _e131 = dist;
                let _e132 = pad_1;
                let _e134 = q;
                let _e136 = q;
                let _e140 = s_1;
                let _e143 = pad_1;
                let _e145 = dist;
                hit = ((_e125 <= (_e126.y + _e128)) && ((_e131 <= _e132) || (abs(atan2(_e134.x, _e136.y)) <= (_e140.z + asin(min(1f, (_e143 / max(0.001f, _e145))))))));
            } else {
                let _e154 = q;
                let _e156 = pad_1;
                let _e159 = q;
                let _e161 = s_1;
                let _e163 = pad_1;
                let _e167 = q;
                let _e170 = s_1;
                let _e174 = pad_1;
                hit = (((_e154.y >= -(_e156)) && (_e159.y <= (_e161.y + _e163))) && (abs(_e167.x) <= ((_e170.z * 0.5f) + _e174)));
            }
        }
    }
    let _e178 = hit;
    if _e178 {
        let _e179 = s_1;
        local = _e179.w;
    } else {
        local = 2f;
    }
    let _e183 = local;
    return _e183;
}

fn dr_decal_frag_riskAt(world_2: vec2<f32>, pad_2: f32) -> f32 {
    var world_3: vec2<f32>;
    var pad_3: f32;
    var risk: f32;

    world_3 = world_2;
    pad_3 = pad_2;
    let _e67 = dr_decal_frag_global.uExtraRisk;
    risk = _e67;
    let _e69 = dr_decal_frag_global.uMaskCount;
    let _e72 = risk;
    if ((_e69 <= 0i) || (_e72 <= 0f)) {
        let _e76 = risk;
        return _e76;
    }
    let _e77 = risk;
    let _e78 = world_3;
    let _e79 = pad_3;
    let _e82 = dr_decal_frag_global.uMasks[0];
    let _e85 = dr_decal_frag_global.uSizes[0];
    let _e86 = dr_decal_frag_shapeRisk(_e78, _e79, _e82, _e85);
    risk = min(_e77, _e86);
    let _e88 = dr_decal_frag_global.uMaskCount;
    let _e91 = risk;
    if ((_e88 <= 1i) || (_e91 <= 0f)) {
        let _e95 = risk;
        return _e95;
    }
    let _e96 = risk;
    let _e97 = world_3;
    let _e98 = pad_3;
    let _e101 = dr_decal_frag_global.uMasks[1];
    let _e104 = dr_decal_frag_global.uSizes[1];
    let _e105 = dr_decal_frag_shapeRisk(_e97, _e98, _e101, _e104);
    risk = min(_e96, _e105);
    let _e107 = dr_decal_frag_global.uMaskCount;
    let _e110 = risk;
    if ((_e107 <= 2i) || (_e110 <= 0f)) {
        let _e114 = risk;
        return _e114;
    }
    let _e115 = risk;
    let _e116 = world_3;
    let _e117 = pad_3;
    let _e120 = dr_decal_frag_global.uMasks[2];
    let _e123 = dr_decal_frag_global.uSizes[2];
    let _e124 = dr_decal_frag_shapeRisk(_e116, _e117, _e120, _e123);
    risk = min(_e115, _e124);
    let _e126 = dr_decal_frag_global.uMaskCount;
    let _e129 = risk;
    if ((_e126 <= 3i) || (_e129 <= 0f)) {
        let _e133 = risk;
        return _e133;
    }
    let _e134 = risk;
    let _e135 = world_3;
    let _e136 = pad_3;
    let _e139 = dr_decal_frag_global.uMasks[3];
    let _e142 = dr_decal_frag_global.uSizes[3];
    let _e143 = dr_decal_frag_shapeRisk(_e135, _e136, _e139, _e142);
    risk = min(_e134, _e143);
    let _e145 = dr_decal_frag_global.uMaskCount;
    let _e148 = risk;
    if ((_e145 <= 4i) || (_e148 <= 0f)) {
        let _e152 = risk;
        return _e152;
    }
    let _e153 = risk;
    let _e154 = world_3;
    let _e155 = pad_3;
    let _e158 = dr_decal_frag_global.uMasks[4];
    let _e161 = dr_decal_frag_global.uSizes[4];
    let _e162 = dr_decal_frag_shapeRisk(_e154, _e155, _e158, _e161);
    risk = min(_e153, _e162);
    let _e164 = dr_decal_frag_global.uMaskCount;
    let _e167 = risk;
    if ((_e164 <= 5i) || (_e167 <= 0f)) {
        let _e171 = risk;
        return _e171;
    }
    let _e172 = risk;
    let _e173 = world_3;
    let _e174 = pad_3;
    let _e177 = dr_decal_frag_global.uMasks[5];
    let _e180 = dr_decal_frag_global.uSizes[5];
    let _e181 = dr_decal_frag_shapeRisk(_e173, _e174, _e177, _e180);
    risk = min(_e172, _e181);
    let _e183 = dr_decal_frag_global.uMaskCount;
    let _e186 = risk;
    if ((_e183 <= 6i) || (_e186 <= 0f)) {
        let _e190 = risk;
        return _e190;
    }
    let _e191 = risk;
    let _e192 = world_3;
    let _e193 = pad_3;
    let _e196 = dr_decal_frag_global.uMasks[6];
    let _e199 = dr_decal_frag_global.uSizes[6];
    let _e200 = dr_decal_frag_shapeRisk(_e192, _e193, _e196, _e199);
    risk = min(_e191, _e200);
    let _e202 = dr_decal_frag_global.uMaskCount;
    let _e205 = risk;
    if ((_e202 <= 7i) || (_e205 <= 0f)) {
        let _e209 = risk;
        return _e209;
    }
    let _e210 = risk;
    let _e211 = world_3;
    let _e212 = pad_3;
    let _e215 = dr_decal_frag_global.uMasks[7];
    let _e218 = dr_decal_frag_global.uSizes[7];
    let _e219 = dr_decal_frag_shapeRisk(_e211, _e212, _e215, _e218);
    risk = min(_e210, _e219);
    let _e221 = dr_decal_frag_global.uMaskCount;
    let _e224 = risk;
    if ((_e221 <= 8i) || (_e224 <= 0f)) {
        let _e228 = risk;
        return _e228;
    }
    let _e229 = risk;
    let _e230 = world_3;
    let _e231 = pad_3;
    let _e234 = dr_decal_frag_global.uMasks[8];
    let _e237 = dr_decal_frag_global.uSizes[8];
    let _e238 = dr_decal_frag_shapeRisk(_e230, _e231, _e234, _e237);
    risk = min(_e229, _e238);
    let _e240 = dr_decal_frag_global.uMaskCount;
    let _e243 = risk;
    if ((_e240 <= 9i) || (_e243 <= 0f)) {
        let _e247 = risk;
        return _e247;
    }
    let _e248 = risk;
    let _e249 = world_3;
    let _e250 = pad_3;
    let _e253 = dr_decal_frag_global.uMasks[9];
    let _e256 = dr_decal_frag_global.uSizes[9];
    let _e257 = dr_decal_frag_shapeRisk(_e249, _e250, _e253, _e256);
    risk = min(_e248, _e257);
    let _e259 = dr_decal_frag_global.uMaskCount;
    let _e262 = risk;
    if ((_e259 <= 10i) || (_e262 <= 0f)) {
        let _e266 = risk;
        return _e266;
    }
    let _e267 = risk;
    let _e268 = world_3;
    let _e269 = pad_3;
    let _e272 = dr_decal_frag_global.uMasks[10];
    let _e275 = dr_decal_frag_global.uSizes[10];
    let _e276 = dr_decal_frag_shapeRisk(_e268, _e269, _e272, _e275);
    risk = min(_e267, _e276);
    let _e278 = dr_decal_frag_global.uMaskCount;
    let _e281 = risk;
    if ((_e278 <= 11i) || (_e281 <= 0f)) {
        let _e285 = risk;
        return _e285;
    }
    let _e286 = risk;
    let _e287 = world_3;
    let _e288 = pad_3;
    let _e291 = dr_decal_frag_global.uMasks[11];
    let _e294 = dr_decal_frag_global.uSizes[11];
    let _e295 = dr_decal_frag_shapeRisk(_e287, _e288, _e291, _e294);
    risk = min(_e286, _e295);
    let _e297 = risk;
    return _e297;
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
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e65 = p_3;
    i = floor(_e65);
    let _e68 = p_3;
    f = fract(_e68);
    let _e71 = f;
    let _e72 = f;
    let _e76 = f;
    u = ((_e71 * _e72) * (vec2(3f) - (2f * _e76)));
    let _e82 = i;
    let _e83 = dr_decal_frag_h21_(_e82);
    let _e84 = i;
    let _e89 = dr_decal_frag_h21_((_e84 + vec2<f32>(1f, 0f)));
    let _e90 = u;
    let _e93 = i;
    let _e98 = dr_decal_frag_h21_((_e93 + vec2<f32>(0f, 1f)));
    let _e99 = i;
    let _e104 = dr_decal_frag_h21_((_e99 + vec2<f32>(1f, 1f)));
    let _e105 = u;
    let _e108 = u;
    return mix(mix(_e83, _e89, _e90.x), mix(_e98, _e104, _e105.x), _e108.y);
}

fn dr_decal_frag_fbm(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a: f32 = 0.5f;
    var s_2: f32 = 0f;
    var i_1: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e71 = i_1;
        if !((_e71 < 4i)) {
            break;
        }
        {
            let _e78 = s_2;
            let _e79 = a;
            let _e80 = p_5;
            let _e81 = dr_decal_frag_vnoise(_e80);
            s_2 = (_e78 + (_e79 * _e81));
            let _e84 = p_5;
            p_5 = ((_e84 * 2.03f) + vec2(17.1f));
            let _e90 = a;
            a = (_e90 * 0.5f);
        }
        continuing {
            let _e75 = i_1;
            i_1 = (_e75 + 1i);
        }
    }
    let _e93 = s_2;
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
    var s_3: f32;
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
    s_3 = sign(((_e140.x * _e142.y) - (_e145.y * _e147.x)));
    let _e153 = pq0_;
    let _e154 = pq0_;
    let _e156 = s_3;
    let _e157 = v0_;
    let _e159 = e0_;
    let _e162 = v0_;
    let _e164 = e0_;
    let _e170 = pq1_;
    let _e171 = pq1_;
    let _e173 = s_3;
    let _e174 = v1_;
    let _e176 = e1_;
    let _e179 = v1_;
    let _e181 = e1_;
    let _e188 = pq2_;
    let _e189 = pq2_;
    let _e191 = s_3;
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
    var local_1: f32;
    var local_2: f32;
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
                        local_2 = 1000f;
                    } else {
                        let _e126 = delta;
                        if (_e126 >= 0f) {
                            let _e129 = (*d_7);
                            let _e130 = delta;
                            local_1 = (_e129 * sin(min(_e130, 1.5708f)));
                        } else {
                            let _e135 = (*d_7);
                            let _e137 = delta;
                            local_1 = (-(_e135) * sin(min(-(_e137), 1.5708f)));
                        }
                        let _e144 = local_1;
                        local_2 = _e144;
                    }
                    let _e146 = local_2;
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
    var local_3: f32;
    var local_4: f32;
    var width: f32;
    var local_5: f32;
    var reach: f32;
    var zone: vec3<f32>;
    var outline_1: f32;
    var sweep_1: vec2<f32>;
    var filled: f32;
    var front_3: f32;
    var local_6: f32;
    var risk_1: f32;
    var local_7: f32;
    var local_8: f32;
    var fillGain: f32;
    var local_9: f32;
    var local_10: f32;
    var local_11: f32;
    var inkGain: f32;
    var local_12: f32;
    var local_13: f32;
    var paint: f32;
    var local_14: f32;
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
    var local_15: f32;
    var local_16: f32;
    var local_17: f32;
    var local_18: f32;
    var count: f32;
    var local_19: f32;
    var phase: f32;
    var bed: vec2<f32>;
    var lobe: f32;
    var crest: f32;
    var grain: f32;
    var local_20: f32;
    var body_1: f32;
    var r_2: f32;
    var rot: mat2x2<f32>;
    var n_3: f32;
    var flick: f32;
    var rr: f32;
    var bolt: f32;
    var n_4: f32;
    var n2_1: f32;
    var s_4: f32;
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
    var local_21: f32;
    var dir_1: f32;
    var phase_1: f32;
    var at: f32;
    var side_3: f32;
    var ribbon: vec3<f32>;
    var body_2: f32;
    var local_22: f32;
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
    var local_23: f32;
    var local_24: f32;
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
    var local_25: f32;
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
    var local_26: f32;
    var q_5: vec2<f32>;
    var local_27: f32;
    var at_1: f32;
    var local_28: f32;
    var tip_1: f32;
    var local_29: f32;
    var n_6: f32;
    var id: f32;
    var phase_3: f32;
    var pd: f32;
    var local_30: f32;
    var local_31: f32;
    var endY: f32;
    var cap: f32;
    var hook: f32;
    var local_32: f32;
    var order: f32;
    var local_33: vec2<f32>;
    var q_6: vec2<f32>;
    var dots: f32;
    var local_34: f32;
    var q_7: vec2<f32>;
    var keyline: f32;
    var ink: f32;
    var local_35: vec3<f32>;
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
                local_3 = 0.14f;
            } else {
                local_3 = 0.065f;
            }
            let _e118 = local_3;
            let _e119 = personal;
            if _e119 {
                local_4 = 3f;
            } else {
                local_4 = 1.8f;
            }
            let _e123 = local_4;
            let _e124 = aa_4;
            width = max(_e118, (_e123 * _e124));
            let _e129 = dr_decal_frag_global.uKind;
            if (_e129 == 1i) {
                let _e132 = dr_decal_frag_global.uShape;
                let _e134 = dr_decal_frag_global.uShape;
                local_5 = (_e132.y - _e134.x);
            } else {
                let _e137 = dr_decal_frag_global.uShape;
                local_5 = _e137.x;
            }
            let _e140 = local_5;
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
                local_6 = 2f;
            } else {
                let _e185 = dr_decal_frag_vGroundXZ_1;
                let _e187 = dr_decal_frag_riskAt(_e185, 1f);
                local_6 = _e187;
            }
            let _e189 = local_6;
            risk_1 = _e189;
            let _e191 = risk_1;
            if (_e191 < 0.5f) {
                local_8 = 0f;
            } else {
                let _e195 = risk_1;
                if (_e195 < 1.5f) {
                    local_7 = 0.48f;
                } else {
                    local_7 = 1f;
                }
                let _e201 = local_7;
                local_8 = _e201;
            }
            let _e203 = local_8;
            fillGain = _e203;
            let _e205 = enemy;
            if _e205 {
                local_11 = 1f;
            } else {
                let _e207 = risk_1;
                if (_e207 < 0.5f) {
                    local_10 = 0.27f;
                } else {
                    let _e211 = risk_1;
                    if (_e211 < 1.5f) {
                        local_9 = 0.55f;
                    } else {
                        local_9 = 1f;
                    }
                    let _e217 = local_9;
                    local_10 = _e217;
                }
                let _e219 = local_10;
                local_11 = _e219;
            }
            let _e221 = local_11;
            inkGain = _e221;
            let _e223 = inside;
            let _e224 = zone;
            let _e226 = filled;
            let _e228 = enemy;
            if _e228 {
                local_13 = 0.36f;
            } else {
                let _e230 = personal;
                if _e230 {
                    local_12 = 0.24f;
                } else {
                    local_12 = 0.14f;
                }
                let _e234 = local_12;
                local_13 = _e234;
            }
            let _e236 = local_13;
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
                local_14 = 0.95f;
            } else {
                local_14 = 0.6f;
            }
            let _e274 = local_14;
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
                                    local_18 = 5f;
                                } else {
                                    let _e495 = pt;
                                    if (_e495 == 11i) {
                                        local_17 = 8f;
                                    } else {
                                        let _e499 = pt;
                                        if (_e499 == 13i) {
                                            local_16 = 3f;
                                        } else {
                                            let _e503 = pt;
                                            if (_e503 == 2i) {
                                                local_15 = 6f;
                                            } else {
                                                local_15 = 4f;
                                            }
                                            let _e509 = local_15;
                                            local_16 = _e509;
                                        }
                                        let _e511 = local_16;
                                        local_17 = _e511;
                                    }
                                    let _e513 = local_17;
                                    local_18 = _e513;
                                }
                                let _e515 = local_18;
                                count = _e515;
                                let _e517 = turn;
                                let _e518 = count;
                                let _e520 = clock_4;
                                let _e521 = pt;
                                if (_e521 == 11i) {
                                    local_19 = 0.025f;
                                } else {
                                    local_19 = 0.065f;
                                }
                                let _e527 = local_19;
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
                                    local_20 = 0.43f;
                                } else {
                                    local_20 = 0.15f;
                                }
                                let _e584 = local_20;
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
                                            s_4 = clamp(((_e765 * 0.7f) + (_e768 * 0.4f)), 0f, 1f);
                                            let _e776 = dr_decal_frag_global.uColor;
                                            let _e779 = dr_decal_frag_global.uRim;
                                            let _e780 = s_4;
                                            col = mix((_e776 * 0.55f), _e779, vec3(_e780));
                                            let _e785 = s_4;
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
                                    local_21 = 1f;
                                } else {
                                    local_21 = -1f;
                                }
                                let _e1515 = local_21;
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
                                    local_22 = 1f;
                                } else {
                                    let _e1573 = pr_1;
                                    let _e1576 = pr_1;
                                    let _e1579 = turn_1;
                                    local_22 = (1f - smoothstep((_e1573 - 0.01f), (_e1576 + 0.01f), _e1579));
                                }
                                let _e1583 = local_22;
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
                                            local_24 = 0f;
                                        } else {
                                            let _e1907 = risk_2;
                                            if (_e1907 < 1.5f) {
                                                local_23 = 0.4f;
                                            } else {
                                                local_23 = 1f;
                                            }
                                            let _e1913 = local_23;
                                            local_24 = _e1913;
                                        }
                                        let _e1915 = local_24;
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
                local_25 = _e2156.y;
            } else {
                let _e2158 = dr_decal_frag_global.uShape;
                local_25 = _e2158.x;
            }
            let _e2161 = local_25;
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
                        local_26 = (1f - step(0.8f, _e2319));
                    } else {
                        local_26 = 1f;
                    }
                    let _e2324 = local_26;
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
                        local_27 = (_e2340 + 0.49f);
                    } else {
                        let _e2343 = radius_1;
                        local_27 = (_e2343 * 0.75f);
                    }
                    let _e2347 = local_27;
                    at_1 = _e2347;
                    let _e2349 = at_1;
                    let _e2350 = outwards;
                    if _e2350 {
                        local_28 = -1f;
                    } else {
                        local_28 = 1f;
                    }
                    let _e2355 = local_28;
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
                                local_29 = 1f;
                            } else {
                                local_29 = 5f;
                            }
                            let _e2384 = local_29;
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
                                local_30 = (1f - smoothstep(0.1f, 0.15f, _e2428));
                            } else {
                                let _e2431 = pd;
                                let _e2434 = aa_4;
                                let _e2435 = dr_decal_frag_bandAt(_e2431, 0.12f, 0.035f, _e2434);
                                local_30 = _e2435;
                            }
                            let _e2437 = local_30;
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
                        local_31 = (_e2480.x + 0.18f);
                    } else {
                        local_31 = -0.18f;
                    }
                    let _e2487 = local_31;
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
                            local_32 = (_e2546 * step(0.3f, fract((_e2548 * 1.27f))));
                        } else {
                            let _e2554 = p_20;
                            let _e2557 = dr_decal_frag_global.uShape;
                            let _e2564 = aa_4;
                            let _e2565 = dr_decal_frag_bandAt(abs(_e2554.x), ((_e2557.y * 0.5f) + 0.18f), 0.065f, _e2564);
                            let _e2567 = p_20;
                            local_32 = (_e2565 * step(0.6f, fract((_e2567.y * 0.22f))));
                        }
                        let _e2575 = local_32;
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
                        local_33 = vec2<f32>((_e2608.y - (_e2610.x * 0.52f)), ((_e2615.x - (_e2617.y * 0.5f)) + 0.26f));
                    } else {
                        let _e2625 = p_20;
                        let _e2627 = p_20;
                        let _e2629 = radius_1;
                        local_33 = vec2<f32>(_e2625.x, ((_e2627.y - _e2629) + 0.28f));
                    }
                    let _e2635 = local_33;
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
                        local_34 = (0.5f * _e2731.x);
                    } else {
                        local_34 = 0f;
                    }
                    let _e2736 = local_34;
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
                local_35 = vec3<f32>(0.35f, 0.92f, 1f);
            } else {
                let _e2815 = dr_decal_frag_global.uRim;
                local_35 = _e2815;
            }
            let _e2817 = local_35;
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
`}},"1ohzk0v.1d2xnuv":{name:"decalUnmasked",vertex:{uniforms:[{name:"uMin",type:"vec2"},{name:"uMax",type:"vec2"},{name:"uConform",type:"float"},{name:"uCenter",type:"vec2"},{name:"uYaw",type:"float"},{name:"uLift",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vLocal",type:"vec2",read:"dr_decalUnmasked_vertResult.dr_decalUnmasked_vert_vLocal"},{name:"vGroundXZ",type:"vec2",read:"dr_decalUnmasked_vertResult.dr_decalUnmasked_vert_vGroundXZ"}],wgsl:`fn dr_decalUnmasked_vert(arg_uMin: vec2f, arg_uMax: vec2f, arg_uConform: f32, arg_uCenter: vec2f, arg_uYaw: f32, arg_uLift: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_decalUnmasked_vert_global = dr_decalUnmasked_vert_DrInputs(arg_uMin, arg_uMax, arg_uConform, arg_uCenter, arg_uYaw, arg_uLift, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_decalUnmasked_vertResult = dr_decalUnmasked_vert_main(in_position, in_uv);
return dr_decalUnmasked_vertResult.dr_decalUnmasked_vert_gl_Position;
}
var<private> dr_decalUnmasked_vertResult: dr_decalUnmasked_vert_VertexOutput;
struct dr_decalUnmasked_vert_DrInputs {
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

struct dr_decalUnmasked_vert_VertexOutput {
    dr_decalUnmasked_vert_vLocal: vec2<f32>,
    dr_decalUnmasked_vert_vGroundXZ: vec2<f32>,
    dr_decalUnmasked_vert_gl_Position: vec4<f32>,
}

var<private> dr_decalUnmasked_vert_position_1: vec3<f32>;
var<private> dr_decalUnmasked_vert_uv_1: vec2<f32>;
var<private> dr_decalUnmasked_vert_vLocal: vec2<f32>;
var<private> dr_decalUnmasked_vert_vGroundXZ: vec2<f32>;
var<private> dr_decalUnmasked_vert_global: dr_decalUnmasked_vert_DrInputs;
var<private> dr_decalUnmasked_vert_gl_Position: vec4<f32>;

fn dr_decalUnmasked_vert_main_1() {
    var l: vec2<f32>;
    var wp: vec4<f32>;
    var d: vec2<f32>;
    var c: f32;
    var s: f32;

    let _e24 = dr_decalUnmasked_vert_global.uConform;
    if (_e24 > 0.5f) {
        {
            let _e27 = dr_decalUnmasked_vert_position_1;
            let _e29 = dr_decalUnmasked_vert_global.uCenter;
            d = (_e27.xz - _e29);
            let _e32 = dr_decalUnmasked_vert_global.uYaw;
            c = cos(_e32);
            let _e35 = dr_decalUnmasked_vert_global.uYaw;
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
            let _e57 = dr_decalUnmasked_vert_position_1;
            let _e59 = dr_decalUnmasked_vert_position_1;
            let _e61 = dr_decalUnmasked_vert_global.uLift;
            let _e63 = dr_decalUnmasked_vert_position_1;
            wp = vec4<f32>(_e57.x, (_e59.y + _e61), _e63.z, 1f);
        }
    } else {
        {
            let _e67 = dr_decalUnmasked_vert_global.uMin;
            let _e68 = dr_decalUnmasked_vert_global.uMax;
            let _e69 = dr_decalUnmasked_vert_uv_1;
            l = mix(_e67, _e68, _e69);
            let _e71 = dr_decalUnmasked_vert_global.modelMatrix;
            let _e72 = l;
            let _e75 = l;
            wp = (_e71 * vec4<f32>(_e72.x, 0f, _e75.y, 1f));
        }
    }
    let _e80 = wp;
    dr_decalUnmasked_vert_vGroundXZ = _e80.xz;
    let _e82 = l;
    dr_decalUnmasked_vert_vLocal = _e82;
    let _e84 = dr_decalUnmasked_vert_global.projectionMatrix;
    let _e85 = dr_decalUnmasked_vert_global.viewMatrix;
    let _e87 = wp;
    dr_decalUnmasked_vert_gl_Position = ((_e84 * _e85) * _e87);
    return;
}

fn dr_decalUnmasked_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_decalUnmasked_vert_VertexOutput {
    dr_decalUnmasked_vert_position_1 = position;
    dr_decalUnmasked_vert_uv_1 = uv;
    dr_decalUnmasked_vert_main_1();
    let _e31 = dr_decalUnmasked_vert_vLocal;
    let _e33 = dr_decalUnmasked_vert_vGroundXZ;
    let _e35 = dr_decalUnmasked_vert_gl_Position;
    return dr_decalUnmasked_vert_VertexOutput(_e31, _e33, _e35);
}
`},fragment:{uniforms:[{name:"uMin",type:"vec2"},{name:"uMax",type:"vec2"},{name:"uKind",type:"int"},{name:"uShape",type:"vec4"},{name:"uStyle",type:"int"},{name:"uColor",type:"vec3"},{name:"uRim",type:"vec3"},{name:"uProgress",type:"float"},{name:"uAlpha",type:"float"},{name:"uTime",type:"float"},{name:"uPattern",type:"float"},{name:"uSeed",type:"float"},{name:"uHostile",type:"float"},{name:"uSeverity",type:"float"},{name:"uPips",type:"float"},{name:"uFlash",type:"float"},{name:"uFill",type:"float"},{name:"uMotion",type:"float"},{name:"uRankRims",type:"float"},{name:"uProfile",type:"vec3"},{name:"uInkGain",type:"float"},{name:"uVerb",type:"int"},{name:"uSecondary",type:"int"},{name:"uUrgent",type:"float"},{name:"uGapEnd",type:"float"},{name:"uLow",type:"float"}],textures:[],inputs:[{name:"vLocal",type:"vec2"},{name:"vGroundXZ",type:"vec2"}],outputs:[],wgsl:`fn dr_decalUnmasked_frag(arg_uMin: vec2f, arg_uMax: vec2f, arg_uKind: i32, arg_uShape: vec4f, arg_uStyle: i32, arg_uColor: vec3f, arg_uRim: vec3f, arg_uProgress: f32, arg_uAlpha: f32, arg_uTime: f32, arg_uPattern: f32, arg_uSeed: f32, arg_uHostile: f32, arg_uSeverity: f32, arg_uPips: f32, arg_uFlash: f32, arg_uFill: f32, arg_uMotion: f32, arg_uRankRims: f32, arg_uProfile: vec3f, arg_uInkGain: f32, arg_uVerb: i32, arg_uSecondary: i32, arg_uUrgent: f32, arg_uGapEnd: f32, arg_uLow: f32, in_vLocal: vec2f, in_vGroundXZ: vec2f) -> vec4f {
dr_decalUnmasked_frag_global = dr_decalUnmasked_frag_DrInputs(arg_uMin, arg_uMax, arg_uKind, arg_uShape, arg_uStyle, arg_uColor, arg_uRim, arg_uProgress, arg_uAlpha, arg_uTime, arg_uPattern, arg_uSeed, arg_uHostile, arg_uSeverity, arg_uPips, arg_uFlash, arg_uFill, arg_uMotion, arg_uRankRims, arg_uProfile, arg_uInkGain, arg_uVerb, arg_uSecondary, arg_uUrgent, arg_uGapEnd, arg_uLow);
let drResult = dr_decalUnmasked_frag_main(in_vLocal, in_vGroundXZ);
return drResult.dr_decalUnmasked_frag_drColor;
}
struct dr_decalUnmasked_frag_DrInputs {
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
    uLow: f32,
}

struct dr_decalUnmasked_frag_FragmentOutput {
    dr_decalUnmasked_frag_drColor: vec4<f32>,
}

var<private> dr_decalUnmasked_frag_vLocal_1: vec2<f32>;
var<private> dr_decalUnmasked_frag_vGroundXZ_1: vec2<f32>;
var<private> dr_decalUnmasked_frag_drColor: vec4<f32>;
var<private> dr_decalUnmasked_frag_global: dr_decalUnmasked_frag_DrInputs;

fn dr_decalUnmasked_frag_riskAt(world: vec2<f32>, pad: f32) -> f32 {
    var world_1: vec2<f32>;
    var pad_1: f32;

    world_1 = world;
    pad_1 = pad;
    return 2f;
}

fn dr_decalUnmasked_frag_h21_(p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;

    p_1 = p;
    let _e57 = p_1;
    p_1 = fract((_e57 * vec2<f32>(123.34f, 456.21f)));
    let _e63 = p_1;
    let _e64 = p_1;
    let _e65 = p_1;
    p_1 = (_e63 + vec2(dot(_e64, (_e65 + vec2(45.32f)))));
    let _e72 = p_1;
    let _e74 = p_1;
    return fract((_e72.x * _e74.y));
}

fn dr_decalUnmasked_frag_vnoise(p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;
    var u: vec2<f32>;

    p_3 = p_2;
    let _e57 = p_3;
    i = floor(_e57);
    let _e60 = p_3;
    f = fract(_e60);
    let _e63 = f;
    let _e64 = f;
    let _e68 = f;
    u = ((_e63 * _e64) * (vec2(3f) - (2f * _e68)));
    let _e74 = i;
    let _e75 = dr_decalUnmasked_frag_h21_(_e74);
    let _e76 = i;
    let _e81 = dr_decalUnmasked_frag_h21_((_e76 + vec2<f32>(1f, 0f)));
    let _e82 = u;
    let _e85 = i;
    let _e90 = dr_decalUnmasked_frag_h21_((_e85 + vec2<f32>(0f, 1f)));
    let _e91 = i;
    let _e96 = dr_decalUnmasked_frag_h21_((_e91 + vec2<f32>(1f, 1f)));
    let _e97 = u;
    let _e100 = u;
    return mix(mix(_e75, _e81, _e82.x), mix(_e90, _e96, _e97.x), _e100.y);
}

fn dr_decalUnmasked_frag_fbm(p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e63 = i_1;
        if !((_e63 < 4i)) {
            break;
        }
        {
            let _e70 = s;
            let _e71 = a;
            let _e72 = p_5;
            let _e73 = dr_decalUnmasked_frag_vnoise(_e72);
            s = (_e70 + (_e71 * _e73));
            let _e76 = p_5;
            p_5 = ((_e76 * 2.03f) + vec2(17.1f));
            let _e82 = a;
            a = (_e82 * 0.5f);
        }
        continuing {
            let _e67 = i_1;
            i_1 = (_e67 + 1i);
        }
    }
    let _e85 = s;
    return _e85;
}

fn dr_decalUnmasked_frag_ridged(p_6: vec2<f32>) -> f32 {
    var p_7: vec2<f32>;

    p_7 = p_6;
    let _e58 = p_7;
    let _e59 = dr_decalUnmasked_frag_vnoise(_e58);
    return (1f - abs(((_e59 * 2f) - 1f)));
}

fn dr_decalUnmasked_frag_cinderBed(p_8: vec2<f32>, clock: f32) -> vec2<f32> {
    var p_9: vec2<f32>;
    var clock_1: f32;
    var wp: vec2<f32>;
    var warp: vec2<f32>;
    var q: vec2<f32>;
    var field: f32;
    var crack: f32;
    var speck: f32;

    p_9 = p_8;
    clock_1 = clock;
    let _e59 = p_9;
    wp = (_e59 * 0.93f);
    let _e63 = wp;
    let _e66 = dr_decalUnmasked_frag_vnoise((_e63 * 0.5f));
    let _e67 = wp;
    let _e74 = dr_decalUnmasked_frag_vnoise(((_e67.yx * 0.5f) + vec2(11.3f)));
    warp = (vec2<f32>(_e66, _e74) * 1.65f);
    let _e79 = wp;
    let _e80 = warp;
    q = (_e79 + _e80);
    let _e83 = q;
    let _e84 = dr_decalUnmasked_frag_vnoise(_e83);
    let _e87 = q;
    let _e93 = dr_decalUnmasked_frag_vnoise(((_e87 * 2.13f) + vec2(7.1f)));
    field = ((((_e84 * 0.73f) + (_e93 * 0.27f)) * 2f) - 1f);
    let _e105 = field;
    let _e106 = fwidth(_e105);
    let _e108 = field;
    crack = (1f - smoothstep(0.018f, (0.12f + _e106), abs(_e108)));
    let _e113 = p_9;
    let _e116 = clock_1;
    let _e122 = dr_decalUnmasked_frag_vnoise(((_e113 * 6.2f) + vec2<f32>((_e116 * 0.18f), 31.7f)));
    speck = _e122;
    let _e124 = crack;
    let _e125 = speck;
    return vec2<f32>(_e124, pow(_e125, 9f));
}

fn dr_decalUnmasked_frag_pressureWake(d: f32, front: f32) -> f32 {
    var d_1: f32;
    var front_1: f32;
    var w: f32;
    var wave: f32;
    var wake: f32;

    d_1 = d;
    front_1 = front;
    let _e61 = front_1;
    w = mix(0.08f, 0.028f, _e61);
    let _e65 = w;
    let _e66 = w;
    let _e69 = d_1;
    let _e70 = front_1;
    wave = (1f - smoothstep(_e65, (_e66 + 0.07f), abs((_e69 - _e70))));
    let _e76 = front_1;
    let _e79 = front_1;
    let _e80 = d_1;
    let _e82 = d_1;
    let _e83 = front_1;
    wake = ((smoothstep((_e76 - 0.35f), _e79, _e80) * step(_e82, _e83)) * 0.22f);
    let _e89 = wave;
    let _e90 = wake;
    let _e93 = front_1;
    return ((_e89 + _e90) / (0.55f + _e93));
}

fn dr_decalUnmasked_frag_ribbonProfile(t: f32, side: f32, seed: f32, clock_2: f32) -> vec3<f32> {
    var t_1: f32;
    var side_1: f32;
    var seed_1: f32;
    var clock_3: f32;
    var v: f32;
    var field_1: f32;
    var wisp: f32;
    var fill: f32;
    var edge: f32;
    var ends: f32;

    t_1 = t;
    side_1 = side;
    seed_1 = seed;
    clock_3 = clock_2;
    let _e63 = side_1;
    v = abs(_e63);
    let _e66 = t_1;
    let _e69 = clock_3;
    let _e73 = side_1;
    let _e76 = seed_1;
    let _e81 = dr_decalUnmasked_frag_vnoise(vec2<f32>(((_e66 * 5.4f) - (_e69 * 0.64f)), ((_e73 * 1.8f) + (_e76 * 9.1f))));
    field_1 = _e81;
    let _e87 = field_1;
    wisp = mix(0.43f, 1f, smoothstep(0.15f, 0.78f, _e87));
    let _e93 = v;
    fill = pow(max(0f, (1f - _e93)), 0.72f);
    let _e101 = v;
    let _e106 = v;
    edge = (smoothstep(0.5f, 0.83f, _e101) * (1f - smoothstep(0.83f, 1f, _e106)));
    let _e113 = t_1;
    let _e118 = t_1;
    ends = (smoothstep(0f, 0.075f, _e113) * smoothstep(0f, 0.095f, (1f - _e118)));
    let _e123 = fill;
    let _e124 = edge;
    let _e127 = fill;
    let _e131 = edge;
    let _e134 = wisp;
    let _e136 = ends;
    return vec3<f32>(_e123, _e124, ((((0.21f + (0.61f * _e127)) + (0.37f * _e131)) * _e134) * _e136));
}

fn dr_decalUnmasked_frag_petalVeins(u_1: f32, v_1: f32) -> f32 {
    var u_2: f32;
    var v_2: f32;
    var rib: f32;
    var lat: f32;

    u_2 = u_1;
    v_2 = v_1;
    let _e62 = v_2;
    rib = (1f - smoothstep(0f, 0.1f, abs(_e62)));
    let _e67 = u_2;
    let _e70 = v_2;
    lat = (abs((fract(((_e67 * 6f) + (abs(_e70) * 1.4f))) - 0.5f)) * 2f);
    let _e85 = lat;
    let _e90 = u_2;
    let _e96 = u_2;
    lat = (((1f - smoothstep(0.015f, 0.19f, _e85)) * smoothstep(0f, 0.14f, _e90)) * (1f - smoothstep(0.76f, 1f, _e96)));
    let _e100 = rib;
    let _e103 = lat;
    let _e109 = v_2;
    return ((_e100 * 0.8f) + ((_e103 * 0.62f) * (1f - smoothstep(0.5f, 0.95f, abs(_e109)))));
}

fn dr_decalUnmasked_frag_linearZoneBand(d_2: f32, uRadius: f32, uBoundary: f32) -> vec3<f32> {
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
    let _e67 = uRadius_1;
    let _e68 = uBoundary_1;
    let _e69 = uBias;
    outer = (_e67 + (_e68 * _e69));
    let _e74 = uRadius_1;
    let _e75 = uBoundary_1;
    let _e77 = uBias;
    inner = max(0.01f, (_e74 - (_e75 * (1f - _e77))));
    let _e83 = d_3;
    let _e84 = fwidth(_e83);
    let _e85 = uSoftness;
    aa = (_e84 + _e85);
    let _e88 = outer;
    let _e89 = aa;
    let _e91 = outer;
    let _e92 = aa;
    let _e94 = d_3;
    let _e96 = inner;
    let _e97 = aa;
    let _e99 = inner;
    let _e100 = aa;
    let _e102 = d_3;
    band = (smoothstep((_e88 + _e89), (_e91 - _e92), _e94) * smoothstep((_e96 - _e97), (_e99 + _e100), _e102));
    let _e107 = uLiner;
    let _e108 = uLiner;
    let _e109 = aa;
    let _e111 = d_3;
    let _e112 = inner;
    liner = (1f - smoothstep(_e107, (_e108 + _e109), abs((_e111 - _e112))));
    let _e118 = inner;
    let _e119 = aa;
    let _e121 = inner;
    let _e122 = aa;
    let _e124 = d_3;
    interior = smoothstep((_e118 + _e119), (_e121 - _e122), _e124);
    let _e127 = band;
    let _e128 = liner;
    let _e129 = interior;
    return vec3<f32>(_e127, _e128, _e129);
}

fn dr_decalUnmasked_frag_sdBox(p_10: vec2<f32>, b: vec2<f32>) -> f32 {
    var p_11: vec2<f32>;
    var b_1: vec2<f32>;
    var d_4: vec2<f32>;

    p_11 = p_10;
    b_1 = b;
    let _e59 = p_11;
    let _e61 = b_1;
    d_4 = (abs(_e59) - _e61);
    let _e64 = d_4;
    let _e69 = d_4;
    let _e71 = d_4;
    return (length(max(_e64, vec2(0f))) + min(max(_e69.x, _e71.y), 0f));
}

fn dr_decalUnmasked_frag_sdTriangle(p_12: vec2<f32>, p0_: vec2<f32>, p1_: vec2<f32>, p2_: vec2<f32>) -> f32 {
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
    var s_1: f32;
    var d_5: vec2<f32>;

    p_13 = p_12;
    p0_1 = p0_;
    p1_1 = p1_;
    p2_1 = p2_;
    let _e63 = p1_1;
    let _e64 = p0_1;
    e0_ = (_e63 - _e64);
    let _e67 = p2_1;
    let _e68 = p1_1;
    e1_ = (_e67 - _e68);
    let _e71 = p0_1;
    let _e72 = p2_1;
    e2_ = (_e71 - _e72);
    let _e75 = p_13;
    let _e76 = p0_1;
    v0_ = (_e75 - _e76);
    let _e79 = p_13;
    let _e80 = p1_1;
    v1_ = (_e79 - _e80);
    let _e83 = p_13;
    let _e84 = p2_1;
    v2_ = (_e83 - _e84);
    let _e87 = v0_;
    let _e88 = e0_;
    let _e89 = v0_;
    let _e90 = e0_;
    let _e92 = e0_;
    let _e93 = e0_;
    pq0_ = (_e87 - (_e88 * clamp((dot(_e89, _e90) / dot(_e92, _e93)), 0f, 1f)));
    let _e102 = v1_;
    let _e103 = e1_;
    let _e104 = v1_;
    let _e105 = e1_;
    let _e107 = e1_;
    let _e108 = e1_;
    pq1_ = (_e102 - (_e103 * clamp((dot(_e104, _e105) / dot(_e107, _e108)), 0f, 1f)));
    let _e117 = v2_;
    let _e118 = e2_;
    let _e119 = v2_;
    let _e120 = e2_;
    let _e122 = e2_;
    let _e123 = e2_;
    pq2_ = (_e117 - (_e118 * clamp((dot(_e119, _e120) / dot(_e122, _e123)), 0f, 1f)));
    let _e132 = e0_;
    let _e134 = e2_;
    let _e137 = e0_;
    let _e139 = e2_;
    s_1 = sign(((_e132.x * _e134.y) - (_e137.y * _e139.x)));
    let _e145 = pq0_;
    let _e146 = pq0_;
    let _e148 = s_1;
    let _e149 = v0_;
    let _e151 = e0_;
    let _e154 = v0_;
    let _e156 = e0_;
    let _e162 = pq1_;
    let _e163 = pq1_;
    let _e165 = s_1;
    let _e166 = v1_;
    let _e168 = e1_;
    let _e171 = v1_;
    let _e173 = e1_;
    let _e180 = pq2_;
    let _e181 = pq2_;
    let _e183 = s_1;
    let _e184 = v2_;
    let _e186 = e2_;
    let _e189 = v2_;
    let _e191 = e2_;
    d_5 = min(min(vec2<f32>(dot(_e145, _e146), (_e148 * ((_e149.x * _e151.y) - (_e154.y * _e156.x)))), vec2<f32>(dot(_e162, _e163), (_e165 * ((_e166.x * _e168.y) - (_e171.y * _e173.x))))), vec2<f32>(dot(_e180, _e181), (_e183 * ((_e184.x * _e186.y) - (_e189.y * _e191.x)))));
    let _e199 = d_5;
    let _e203 = d_5;
    return (-(sqrt(_e199.x)) * sign(_e203.y));
}

fn dr_decalUnmasked_frag_linearAimArrow(p_14: vec2<f32>, uLength: f32, uShaftWidth: f32, uHeadLength: f32, uHeadWidth: f32, uEdge: f32) -> vec2<f32> {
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
    let _e73 = uLength_1;
    let _e74 = uStart;
    length = max(_e73, (_e74 + 0.05f));
    let _e79 = uHeadLength_1;
    let _e80 = length;
    let _e81 = uStart;
    headLen = min(_e79, (_e80 - _e81));
    let _e85 = length;
    let _e86 = headLen;
    headBase = (_e85 - _e86);
    let _e89 = p_15;
    let _e91 = uStart;
    let _e92 = headBase;
    let _e98 = uShaftWidth_1;
    let _e100 = headBase;
    let _e101 = uStart;
    let _e107 = dr_decalUnmasked_frag_sdBox((_e89 - vec2<f32>(0f, ((_e91 + _e92) * 0.5f))), vec2<f32>(_e98, max(0.001f, ((_e100 - _e101) * 0.5f))));
    shaft = _e107;
    let _e109 = p_15;
    let _e110 = uHeadWidth_1;
    let _e112 = headBase;
    let _e114 = uHeadWidth_1;
    let _e115 = headBase;
    let _e118 = length;
    let _e120 = dr_decalUnmasked_frag_sdTriangle(_e109, vec2<f32>(-(_e110), _e112), vec2<f32>(_e114, _e115), vec2<f32>(0f, _e118));
    head = _e120;
    let _e122 = shaft;
    let _e123 = head;
    let _e125 = uRound;
    d_6 = (min(_e122, _e123) - _e125);
    let _e128 = d_6;
    let _e129 = fwidth(_e128);
    let _e130 = uSoftness_1;
    aa_1 = (_e129 + _e130);
    let _e134 = aa_1;
    let _e136 = aa_1;
    let _e137 = d_6;
    body = (1f - smoothstep(-(_e134), _e136, _e137));
    let _e142 = uEdge_1;
    let _e143 = uEdge_1;
    let _e144 = aa_1;
    let _e146 = d_6;
    outline = (1f - smoothstep(_e142, (_e143 + _e144), abs(_e146)));
    let _e151 = body;
    let _e152 = outline;
    return vec2<f32>(_e151, _e152);
}

fn dr_decalUnmasked_frag_linearCastProgress(p_16: vec2<f32>, length_1: f32, uReveal: f32) -> vec2<f32> {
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
    let _e63 = uReveal_1;
    let _e64 = length_2;
    let _e65 = uTipGlyphSize;
    front_2 = (_e63 * (_e64 + _e65));
    let _e69 = front_2;
    let _e72 = front_2;
    let _e75 = p_17;
    sweep = smoothstep((_e69 + 0.25f), (_e72 - 0.15f), _e75.y);
    let _e81 = p_17;
    let _e83 = front_2;
    let _e87 = uReveal_1;
    sweepEdge = (smoothstep(0.35f, 0f, abs((_e81.y - _e83))) * step(_e87, 0.999f));
    let _e92 = sweep;
    let _e93 = sweepEdge;
    return vec2<f32>(_e92, _e93);
}

fn dr_decalUnmasked_frag_sq(x: f32) -> f32 {
    var x_1: f32;

    x_1 = x;
    let _e57 = x_1;
    let _e58 = x_1;
    return (_e57 * _e58);
}

fn dr_decalUnmasked_frag_bandAt(x_2: f32, c: f32, w_1: f32, aa_2: f32) -> f32 {
    var x_3: f32;
    var c_1: f32;
    var w_2: f32;
    var aa_3: f32;

    x_3 = x_2;
    c_1 = c;
    w_2 = w_1;
    aa_3 = aa_2;
    let _e64 = w_2;
    let _e65 = aa_3;
    let _e67 = w_2;
    let _e68 = aa_3;
    let _e70 = x_3;
    let _e71 = c_1;
    return (1f - smoothstep((_e64 - _e65), (_e67 + _e68), abs((_e70 - _e71))));
}

fn dr_decalUnmasked_frag_polyEdge(fc: f32, ang: f32, n: f32, r: f32) -> f32 {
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
    let _e64 = n_1;
    k = (6.2831855f / _e64);
    let _e67 = ang_1;
    let _e68 = k;
    let _e73 = k;
    sa = ((_e67 - (floor((_e67 / _e68)) * _e68)) - (_e73 * 0.5f));
    let _e78 = fc_1;
    let _e79 = sa;
    let _e82 = r_1;
    let _e83 = k;
    return ((_e78 * cos(_e79)) - (_e82 * cos((_e83 * 0.5f))));
}

fn dr_decalUnmasked_frag_shapeSd(p_18: vec2<f32>, sd: ptr<function, f32>, fc_2: ptr<function, f32>, d_7: ptr<function, f32>) {
    var p_19: vec2<f32>;
    var halfArc: f32;
    var delta: f32;
    var local: f32;
    var local_1: f32;
    var side_2: f32;

    p_19 = p_18;
    let _e60 = p_19;
    (*d_7) = length(_e60);
    let _e62 = dr_decalUnmasked_frag_global.uKind;
    if (_e62 == 0i) {
        {
            let _e65 = dr_decalUnmasked_frag_global.uShape;
            let _e67 = (*d_7);
            (*sd) = (_e65.x - _e67);
            let _e69 = (*d_7);
            let _e70 = dr_decalUnmasked_frag_global.uShape;
            (*fc_2) = (_e69 / max(_e70.x, 0.001f));
            return;
        }
    } else {
        let _e75 = dr_decalUnmasked_frag_global.uKind;
        if (_e75 == 1i) {
            {
                let _e78 = (*d_7);
                let _e79 = dr_decalUnmasked_frag_global.uShape;
                let _e82 = dr_decalUnmasked_frag_global.uShape;
                let _e84 = (*d_7);
                (*sd) = min((_e78 - _e79.x), (_e82.y - _e84));
                let _e87 = (*d_7);
                let _e88 = dr_decalUnmasked_frag_global.uShape;
                let _e91 = dr_decalUnmasked_frag_global.uShape;
                let _e93 = dr_decalUnmasked_frag_global.uShape;
                (*fc_2) = ((_e87 - _e88.x) / max((_e91.y - _e93.x), 0.001f));
                return;
            }
        } else {
            let _e99 = dr_decalUnmasked_frag_global.uKind;
            if (_e99 == 2i) {
                {
                    let _e102 = dr_decalUnmasked_frag_global.uShape;
                    halfArc = _e102.y;
                    let _e105 = halfArc;
                    let _e106 = p_19;
                    let _e108 = p_19;
                    delta = (_e105 - abs(atan2(_e106.x, _e108.y)));
                    let _e114 = halfArc;
                    if (_e114 >= 3.1415f) {
                        local_1 = 1000f;
                    } else {
                        let _e118 = delta;
                        if (_e118 >= 0f) {
                            let _e121 = (*d_7);
                            let _e122 = delta;
                            local = (_e121 * sin(min(_e122, 1.5708f)));
                        } else {
                            let _e127 = (*d_7);
                            let _e129 = delta;
                            local = (-(_e127) * sin(min(-(_e129), 1.5708f)));
                        }
                        let _e136 = local;
                        local_1 = _e136;
                    }
                    let _e138 = local_1;
                    side_2 = _e138;
                    let _e140 = dr_decalUnmasked_frag_global.uShape;
                    let _e142 = (*d_7);
                    let _e144 = side_2;
                    (*sd) = min((_e140.x - _e142), _e144);
                    let _e146 = (*d_7);
                    let _e147 = dr_decalUnmasked_frag_global.uShape;
                    (*fc_2) = (_e146 / max(_e147.x, 0.001f));
                    return;
                }
            } else {
                {
                    let _e152 = p_19;
                    let _e154 = dr_decalUnmasked_frag_global.uShape;
                    let _e156 = p_19;
                    let _e160 = dr_decalUnmasked_frag_global.uShape;
                    let _e164 = p_19;
                    (*sd) = min(min(_e152.y, (_e154.x - _e156.y)), ((_e160.y * 0.5f) - abs(_e164.x)));
                    let _e169 = p_19;
                    let _e171 = dr_decalUnmasked_frag_global.uShape;
                    (*fc_2) = (_e169.y / max(_e171.x, 0.001f));
                    return;
                }
            }
        }
    }
}

fn dr_decalUnmasked_frag_main_1() {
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
    var risk: f32;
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
    var q_1: vec2<f32>;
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
    var s_2: f32;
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
    var q_2: vec2<f32>;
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
    var risk_1: f32;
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
    var q_3: vec2<f32>;
    var sh: f32;
    var outwards: bool;
    var local_25: f32;
    var q_4: vec2<f32>;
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
    var q_5: vec2<f32>;
    var dots: f32;
    var local_33: f32;
    var q_6: vec2<f32>;
    var keyline: f32;
    var ink: f32;
    var local_34: vec3<f32>;
    var lip: f32;
    var shade: f32;
    var outA: f32;
    var e: vec2<f32> = vec2(0.001f);
    var inR: vec2<f32>;

    let _e55 = dr_decalUnmasked_frag_vLocal_1;
    p_20 = _e55;
    let _e60 = p_20;
    dr_decalUnmasked_frag_shapeSd(_e60, (&sd_1), (&fc_3), (&d_8));
    let _e67 = sd_1;
    let _e68 = fwidth(_e67);
    aa_4 = max((_e68 * 0.7f), 0.0001f);
    let _e74 = aa_4;
    let _e76 = aa_4;
    let _e77 = sd_1;
    inside = smoothstep(-(_e74), _e76, _e77);
    let _e80 = dr_decalUnmasked_frag_global.uColor;
    col = _e80;
    let _e84 = dr_decalUnmasked_frag_global.uStyle;
    let _e87 = dr_decalUnmasked_frag_global.uStyle;
    if ((_e84 <= 1i) || (_e87 == 14i)) {
        {
            let _e91 = dr_decalUnmasked_frag_global.uStyle;
            enemy = (_e91 == 0i);
            let _e95 = dr_decalUnmasked_frag_global.uStyle;
            personal = (_e95 == 14i);
            let _e99 = dr_decalUnmasked_frag_global.uProgress;
            progress = clamp(_e99, 0f, 1f);
            let _e104 = enemy;
            let _e105 = personal;
            if (_e104 || _e105) {
                local_2 = 0.14f;
            } else {
                local_2 = 0.065f;
            }
            let _e110 = local_2;
            let _e111 = personal;
            if _e111 {
                local_3 = 3f;
            } else {
                local_3 = 1.8f;
            }
            let _e115 = local_3;
            let _e116 = aa_4;
            width = max(_e110, (_e115 * _e116));
            let _e121 = dr_decalUnmasked_frag_global.uKind;
            if (_e121 == 1i) {
                let _e124 = dr_decalUnmasked_frag_global.uShape;
                let _e126 = dr_decalUnmasked_frag_global.uShape;
                local_4 = (_e124.y - _e126.x);
            } else {
                let _e129 = dr_decalUnmasked_frag_global.uShape;
                local_4 = _e129.x;
            }
            let _e132 = local_4;
            reach = max(0.05f, _e132);
            let _e135 = reach;
            let _e136 = sd_1;
            let _e138 = reach;
            let _e139 = width;
            let _e140 = dr_decalUnmasked_frag_linearZoneBand((_e135 - _e136), _e138, _e139);
            zone = _e140;
            let _e142 = inside;
            let _e143 = zone;
            let _e145 = zone;
            outline_1 = (_e142 * max(_e143.x, (_e145.y * 0.38f)));
            let _e153 = fc_3;
            let _e154 = reach;
            let _e157 = reach;
            let _e158 = progress;
            let _e159 = dr_decalUnmasked_frag_linearCastProgress(vec2<f32>(0f, (_e153 * _e154)), _e157, _e158);
            sweep_1 = _e159;
            let _e161 = sweep_1;
            let _e164 = progress;
            filled = (_e161.x * step(0.0001f, _e164));
            let _e168 = sweep_1;
            let _e171 = progress;
            front_3 = (_e168.y * step(0.005f, _e171));
            let _e175 = enemy;
            if _e175 {
                local_5 = 2f;
            } else {
                let _e177 = dr_decalUnmasked_frag_vGroundXZ_1;
                let _e179 = dr_decalUnmasked_frag_riskAt(_e177, 1f);
                local_5 = _e179;
            }
            let _e181 = local_5;
            risk = _e181;
            let _e183 = risk;
            if (_e183 < 0.5f) {
                local_7 = 0f;
            } else {
                let _e187 = risk;
                if (_e187 < 1.5f) {
                    local_6 = 0.48f;
                } else {
                    local_6 = 1f;
                }
                let _e193 = local_6;
                local_7 = _e193;
            }
            let _e195 = local_7;
            fillGain = _e195;
            let _e197 = enemy;
            if _e197 {
                local_10 = 1f;
            } else {
                let _e199 = risk;
                if (_e199 < 0.5f) {
                    local_9 = 0.27f;
                } else {
                    let _e203 = risk;
                    if (_e203 < 1.5f) {
                        local_8 = 0.55f;
                    } else {
                        local_8 = 1f;
                    }
                    let _e209 = local_8;
                    local_9 = _e209;
                }
                let _e211 = local_9;
                local_10 = _e211;
            }
            let _e213 = local_10;
            inkGain = _e213;
            let _e215 = inside;
            let _e216 = zone;
            let _e218 = filled;
            let _e220 = enemy;
            if _e220 {
                local_12 = 0.36f;
            } else {
                let _e222 = personal;
                if _e222 {
                    local_11 = 0.24f;
                } else {
                    local_11 = 0.14f;
                }
                let _e226 = local_11;
                local_12 = _e226;
            }
            let _e228 = local_12;
            let _e230 = front_3;
            let _e235 = fillGain;
            paint = ((_e215 * (((_e216.z * _e218) * _e228) + (_e230 * 0.3f))) * _e235);
            let _e238 = enemy;
            if !(_e238) {
                let _e240 = paint;
                let _e241 = dr_decalUnmasked_frag_global.uFill;
                paint = (_e240 * _e241);
            }
            let _e243 = dr_decalUnmasked_frag_global.uColor;
            let _e244 = dr_decalUnmasked_frag_global.uRim;
            let _e245 = outline_1;
            let _e248 = front_3;
            let _e249 = dr_decalUnmasked_frag_global.uFill;
            col = mix(_e243, _e244, vec3(max((_e245 * 0.78f), ((_e248 * _e249) * 0.45f))));
            let _e256 = paint;
            let _e257 = outline_1;
            let _e258 = inkGain;
            let _e260 = personal;
            let _e261 = enemy;
            if (_e260 || _e261) {
                local_13 = 0.95f;
            } else {
                local_13 = 0.6f;
            }
            let _e266 = local_13;
            a_1 = max(_e256, ((_e257 * _e258) * _e266));
            let _e269 = personal;
            if _e269 {
                {
                    let _e270 = inside;
                    let _e271 = sd_1;
                    let _e272 = width;
                    let _e276 = aa_4;
                    let _e280 = aa_4;
                    let _e281 = dr_decalUnmasked_frag_bandAt(_e271, (_e272 * 1.55f), max(0.045f, (_e276 * 1.2f)), _e280);
                    backing = (_e270 * _e281);
                    let _e284 = col;
                    let _e289 = backing;
                    let _e291 = outline_1;
                    col = mix(_e284, vec3<f32>(0.008f, 0.028f, 0.03f), vec3((_e289 * (1f - _e291))));
                    let _e296 = a_1;
                    let _e297 = backing;
                    let _e300 = inkGain;
                    a_1 = max(_e296, ((_e297 * 0.85f) * _e300));
                }
            }
        }
    } else {
        let _e303 = dr_decalUnmasked_frag_global.uStyle;
        let _e306 = dr_decalUnmasked_frag_global.uHostile;
        if ((_e303 == 2i) && (_e306 < 0.5f)) {
            {
                let _e310 = inside;
                let _e313 = aa_4;
                let _e316 = aa_4;
                let _e318 = sd_1;
                rim = (_e310 * (1f - smoothstep((0.12f - _e313), (0.12f + _e316), _e318)));
                let _e323 = p_20;
                let _e324 = dr_decalUnmasked_frag_global.uSeed;
                q_1 = (_e323 + vec2((_e324 * 17f)));
                let _e330 = dr_decalUnmasked_frag_global.uPattern;
                pt = i32((_e330 + 0.5f));
                let _e337 = pt;
                if (_e337 == 0i) {
                    {
                        let _e340 = q_1;
                        let _e344 = dr_decalUnmasked_frag_global.uTime;
                        let _e350 = dr_decalUnmasked_frag_fbm(((_e340 * 0.8f) + vec2<f32>(0f, (-(_e344) * 0.7f))));
                        n_2 = _e350;
                        let _e352 = q_1;
                        let _e355 = dr_decalUnmasked_frag_global.uTime;
                        let _e358 = dr_decalUnmasked_frag_global.uTime;
                        let _e363 = dr_decalUnmasked_frag_fbm(((_e352 * 2.1f) - vec2<f32>((_e355 * 0.45f), (_e358 * 0.2f))));
                        n2_ = _e363;
                        let _e365 = n_2;
                        let _e368 = n2_;
                        pat = clamp((pow(max(((_e365 * 0.75f) + (_e368 * 0.45f)), 0f), 2.4f) * 1.7f), 0f, 1.5f);
                        let _e381 = dr_decalUnmasked_frag_global.uColor;
                        let _e384 = dr_decalUnmasked_frag_global.uRim;
                        let _e387 = pat;
                        col = mix((_e381 * 0.55f), (_e384 * 1.5f), vec3(clamp(_e387, 0f, 1f)));
                        let _e395 = pat;
                        a_1 = (0.26f + (0.32f * clamp(_e395, 0f, 1f)));
                    }
                } else {
                    let _e401 = pt;
                    if (_e401 == 1i) {
                        {
                            let _e404 = q_1;
                            let _e407 = dr_decalUnmasked_frag_vnoise((_e404 * 1.5f));
                            facet = (floor((_e407 * 5f)) / 5f);
                            let _e414 = q_1;
                            let _e417 = dr_decalUnmasked_frag_global.uTime;
                            let _e422 = dr_decalUnmasked_frag_vnoise(((_e414 * 7f) + vec2((_e417 * 0.6f))));
                            glint = (pow(max(_e422, 0f), 10f) * 4f);
                            let _e430 = dr_decalUnmasked_frag_global.uColor;
                            let _e433 = dr_decalUnmasked_frag_global.uRim;
                            let _e436 = facet;
                            let _e439 = dr_decalUnmasked_frag_global.uRim;
                            let _e440 = glint;
                            col = (mix((_e430 * 0.6f), (_e433 * 1.4f), vec3(_e436)) + (_e439 * _e440));
                            let _e445 = facet;
                            let _e448 = glint;
                            a_1 = ((0.26f + (0.16f * _e445)) + (_e448 * 0.3f));
                        }
                    } else {
                        let _e452 = pt;
                        let _e455 = pt;
                        let _e459 = pt;
                        let _e463 = pt;
                        let _e467 = pt;
                        if (((((_e452 == 2i) || (_e455 == 5i)) || (_e459 == 7i)) || (_e463 == 11i)) || (_e467 == 13i)) {
                            {
                                let _e471 = p_20;
                                let _e473 = p_20;
                                turn = (atan2(_e471.x, _e473.y) / 6.283185f);
                                let _e479 = dr_decalUnmasked_frag_global.uTime;
                                let _e480 = dr_decalUnmasked_frag_global.uMotion;
                                clock_4 = (_e479 * _e480);
                                let _e483 = pt;
                                if (_e483 == 7i) {
                                    local_17 = 5f;
                                } else {
                                    let _e487 = pt;
                                    if (_e487 == 11i) {
                                        local_16 = 8f;
                                    } else {
                                        let _e491 = pt;
                                        if (_e491 == 13i) {
                                            local_15 = 3f;
                                        } else {
                                            let _e495 = pt;
                                            if (_e495 == 2i) {
                                                local_14 = 6f;
                                            } else {
                                                local_14 = 4f;
                                            }
                                            let _e501 = local_14;
                                            local_15 = _e501;
                                        }
                                        let _e503 = local_15;
                                        local_16 = _e503;
                                    }
                                    let _e505 = local_16;
                                    local_17 = _e505;
                                }
                                let _e507 = local_17;
                                count = _e507;
                                let _e509 = turn;
                                let _e510 = count;
                                let _e512 = clock_4;
                                let _e513 = pt;
                                if (_e513 == 11i) {
                                    local_18 = 0.025f;
                                } else {
                                    local_18 = 0.065f;
                                }
                                let _e519 = local_18;
                                phase = fract(((_e509 * _e510) + (_e512 * _e519)));
                                let _e524 = q_1;
                                let _e525 = clock_4;
                                let _e526 = dr_decalUnmasked_frag_cinderBed(_e524, _e525);
                                bed = _e526;
                                let _e529 = phase;
                                lobe = pow(max(0f, sin((_e529 * 3.14159f))), 2f);
                                let _e537 = fc_3;
                                let _e540 = lobe;
                                let _e546 = dr_decalUnmasked_frag_sq(((_e537 - (0.51f + (0.26f * _e540))) / 0.16f));
                                crest = exp(-(_e546));
                                let _e550 = q_1;
                                let _e553 = clock_4;
                                let _e559 = dr_decalUnmasked_frag_vnoise(((_e550 * 2f) + vec2<f32>((_e553 * 0.16f), 0f)));
                                grain = _e559;
                                let _e561 = crest;
                                let _e564 = grain;
                                let _e568 = bed;
                                let _e570 = pt;
                                if (_e570 == 11i) {
                                    local_19 = 0.43f;
                                } else {
                                    local_19 = 0.15f;
                                }
                                let _e576 = local_19;
                                body_1 = ((_e561 * (0.24f + (0.61f * _e564))) + (_e568.x * _e576));
                                let _e580 = pt;
                                if (_e580 == 13i) {
                                    let _e583 = body_1;
                                    let _e584 = bed;
                                    body_1 = (_e583 + (_e584.y * 0.8f));
                                }
                                let _e589 = pt;
                                if (_e589 == 7i) {
                                    let _e592 = body_1;
                                    let _e595 = fc_3;
                                    let _e603 = lobe;
                                    body_1 = (_e592 + ((0.36f * pow((1f - clamp(_e595, 0f, 1f)), 2f)) * _e603));
                                }
                                let _e606 = dr_decalUnmasked_frag_global.uColor;
                                let _e609 = dr_decalUnmasked_frag_global.uRim;
                                let _e610 = body_1;
                                col = mix((_e606 * 0.51f), _e609, vec3(clamp(_e610, 0f, 1f)));
                                let _e618 = body_1;
                                a_1 = (0.05f + (0.52f * _e618));
                            }
                        } else {
                            let _e621 = pt;
                            if (_e621 == 3i) {
                                {
                                    let _e624 = dr_decalUnmasked_frag_global.uTime;
                                    let _e627 = d_8;
                                    r_2 = ((_e624 * 0.55f) + (_e627 * 0.45f));
                                    let _e632 = r_2;
                                    let _e634 = r_2;
                                    let _e637 = r_2;
                                    let _e639 = r_2;
                                    rot = mat2x2<f32>(vec2<f32>(cos(_e632), -(sin(_e634))), vec2<f32>(sin(_e637), cos(_e639)));
                                    let _e645 = rot;
                                    let _e646 = q_1;
                                    let _e650 = dr_decalUnmasked_frag_fbm(((_e645 * _e646) * 0.75f));
                                    n_3 = _e650;
                                    let _e654 = n_3;
                                    pat = smoothstep(0.38f, 0.72f, _e654);
                                    let _e656 = dr_decalUnmasked_frag_global.uColor;
                                    let _e659 = dr_decalUnmasked_frag_global.uRim;
                                    let _e662 = pat;
                                    col = mix((_e656 * 0.4f), (_e659 * 1.6f), vec3(_e662));
                                    let _e667 = pat;
                                    a_1 = (0.34f + (0.36f * _e667));
                                }
                            } else {
                                let _e670 = pt;
                                if (_e670 == 4i) {
                                    {
                                        let _e674 = dr_decalUnmasked_frag_global.uTime;
                                        let _e678 = dr_decalUnmasked_frag_global.uSeed;
                                        let _e680 = dr_decalUnmasked_frag_h21_(vec2<f32>(floor((_e674 * 15f)), _e678));
                                        flick = step(0.35f, _e680);
                                        let _e683 = q_1;
                                        let _e686 = dr_decalUnmasked_frag_global.uTime;
                                        let _e694 = dr_decalUnmasked_frag_ridged(((_e683 * 1.1f) + vec2((floor((_e686 * 9f)) * 3.7f))));
                                        rr = _e694;
                                        let _e698 = rr;
                                        let _e700 = flick;
                                        bolt = (smoothstep(0.92f, 0.985f, _e698) * _e700);
                                        let _e703 = dr_decalUnmasked_frag_global.uColor;
                                        let _e706 = dr_decalUnmasked_frag_global.uRim;
                                        let _e709 = bolt;
                                        col = mix((_e703 * 0.55f), (_e706 * 3f), vec3(_e709));
                                        let _e714 = q_1;
                                        let _e717 = dr_decalUnmasked_frag_global.uTime;
                                        let _e720 = dr_decalUnmasked_frag_vnoise(((_e714 * 3f) + vec2(_e717)));
                                        let _e723 = bolt;
                                        a_1 = ((0.2f + (0.1f * _e720)) + (_e723 * 0.75f));
                                    }
                                } else {
                                    let _e727 = pt;
                                    if (_e727 == 8i) {
                                        {
                                            let _e730 = q_1;
                                            let _e733 = dr_decalUnmasked_frag_global.uTime;
                                            let _e736 = dr_decalUnmasked_frag_global.uTime;
                                            let _e742 = dr_decalUnmasked_frag_fbm(((_e730 * 0.45f) + vec2<f32>((_e733 * 0.12f), (-(_e736) * 0.08f))));
                                            n_4 = _e742;
                                            let _e744 = q_1;
                                            let _e747 = dr_decalUnmasked_frag_global.uTime;
                                            let _e750 = dr_decalUnmasked_frag_global.uTime;
                                            let _e755 = dr_decalUnmasked_frag_fbm(((_e744 * 1.3f) - vec2<f32>((_e747 * 0.2f), (_e750 * 0.05f))));
                                            n2_1 = _e755;
                                            let _e757 = n_4;
                                            let _e760 = n2_1;
                                            s_2 = clamp(((_e757 * 0.7f) + (_e760 * 0.4f)), 0f, 1f);
                                            let _e768 = dr_decalUnmasked_frag_global.uColor;
                                            let _e771 = dr_decalUnmasked_frag_global.uRim;
                                            let _e772 = s_2;
                                            col = mix((_e768 * 0.55f), _e771, vec3(_e772));
                                            let _e777 = s_2;
                                            a_1 = (0.08f + (0.16f * _e777));
                                        }
                                    } else {
                                        let _e780 = pt;
                                        if (_e780 == 9i) {
                                            {
                                                let _e783 = p_20;
                                                let _e785 = p_20;
                                                ang_2 = atan2(_e783.x, _e785.y);
                                                let _e789 = ang_2;
                                                let _e792 = dr_decalUnmasked_frag_global.uTime;
                                                let _e802 = fc_3;
                                                rays = (pow(abs(cos(((_e789 * 8f) + (_e792 * 0.25f)))), 18f) * smoothstep(0.12f, 0.9f, _e802));
                                                let _e806 = fc_3;
                                                let _e811 = dr_decalUnmasked_frag_sq(((_e806 - 0.72f) * 38f));
                                                ringIn = exp(-(_e811));
                                                let _e817 = dr_decalUnmasked_frag_global.uTime;
                                                let _e820 = fc_3;
                                                breath = (0.5f + (0.5f * sin(((_e817 * 2f) - (_e820 * 6f)))));
                                                let _e828 = dr_decalUnmasked_frag_global.uColor;
                                                let _e831 = dr_decalUnmasked_frag_global.uRim;
                                                let _e834 = rays;
                                                let _e837 = ringIn;
                                                col = mix((_e828 * 0.8f), (_e831 * 1.7f), vec3(clamp(((_e834 * 0.6f) + _e837), 0f, 1f)));
                                                let _e846 = rays;
                                                let _e850 = ringIn;
                                                let _e854 = breath;
                                                a_1 = (((0.1f + (0.2f * _e846)) + (0.38f * _e850)) + (0.06f * _e854));
                                            }
                                        } else {
                                            let _e857 = pt;
                                            if (_e857 == 10i) {
                                                {
                                                    let _e860 = q_1;
                                                    let _e864 = dr_decalUnmasked_frag_global.uTime;
                                                    let _e870 = dr_decalUnmasked_frag_ridged(((_e860 * 0.85f) + vec2<f32>(0f, (-(_e864) * 0.25f))));
                                                    rr_1 = _e870;
                                                    let _e874 = rr_1;
                                                    let _e879 = fc_3;
                                                    crack_1 = (smoothstep(0.86f, 0.96f, _e874) * (1f - smoothstep(0.6f, 0.98f, _e879)));
                                                    let _e884 = fc_3;
                                                    let _e889 = dr_decalUnmasked_frag_sq(((_e884 - 0.32f) * 12f));
                                                    seam = exp(-(_e889));
                                                    let _e895 = dr_decalUnmasked_frag_global.uTime;
                                                    let _e898 = fc_3;
                                                    beat = (0.7f + (0.3f * sin(((_e895 * 5f) - (_e898 * 8f)))));
                                                    let _e906 = dr_decalUnmasked_frag_global.uColor;
                                                    let _e909 = dr_decalUnmasked_frag_global.uRim;
                                                    let _e912 = beat;
                                                    let _e914 = crack_1;
                                                    let _e915 = seam;
                                                    col = mix((_e906 * 0.45f), ((_e909 * 2f) * _e912), vec3(clamp((_e914 + (_e915 * 0.7f)), 0f, 1f)));
                                                    let _e927 = fc_3;
                                                    let _e931 = crack_1;
                                                    let _e934 = seam;
                                                    let _e938 = beat;
                                                    a_1 = ((0.16f + (0.12f * (1f - _e927))) + (((_e931 * 0.6f) + (_e934 * 0.4f)) * _e938));
                                                }
                                            } else {
                                                let _e941 = pt;
                                                if (_e941 == 12i) {
                                                    {
                                                        let _e944 = q_1;
                                                        cell = floor((_e944 * 1.6f));
                                                        let _e949 = q_1;
                                                        f_1 = (fract((_e949 * 1.6f)) - vec2(0.5f));
                                                        let _e957 = cell;
                                                        let _e958 = dr_decalUnmasked_frag_global.uTime;
                                                        let _e966 = dr_decalUnmasked_frag_h21_((_e957 + vec2((floor((_e958 * 4f)) * 0.37f))));
                                                        h = _e966;
                                                        let _e968 = h;
                                                        ang2_ = (_e968 * 6.2831855f);
                                                        let _e972 = ang2_;
                                                        let _e974 = ang2_;
                                                        dir = vec2<f32>(cos(_e972), sin(_e974));
                                                        let _e978 = f_1;
                                                        let _e979 = dir;
                                                        along = dot(_e978, _e979);
                                                        let _e982 = f_1;
                                                        let _e983 = dir;
                                                        let _e986 = dir;
                                                        across = dot(_e982, vec2<f32>(-(_e983.y), _e986.x));
                                                        let _e991 = along;
                                                        let _e998 = across;
                                                        let _e1004 = h;
                                                        mark = ((step(abs(_e991), 0.22f) * (1f - smoothstep(0.015f, 0.04f, abs(_e998)))) * step(0.45f, _e1004));
                                                        let _e1010 = fc_3;
                                                        let _e1013 = dr_decalUnmasked_frag_global.uTime;
                                                        rings = pow(max((0.5f + (0.5f * cos(((_e1010 * 18f) + (_e1013 * 6f))))), 0f), 14f);
                                                        let _e1025 = dr_decalUnmasked_frag_global.uColor;
                                                        let _e1028 = dr_decalUnmasked_frag_global.uRim;
                                                        let _e1031 = mark;
                                                        let _e1032 = rings;
                                                        col = mix((_e1025 * 0.6f), (_e1028 * 1.6f), vec3(clamp((_e1031 + (_e1032 * 0.5f)), 0f, 1f)));
                                                        let _e1042 = mark;
                                                        let _e1046 = rings;
                                                        a_1 = ((0.1f + (_e1042 * 0.5f)) + (_e1046 * 0.18f));
                                                    }
                                                } else {
                                                    {
                                                        let _e1050 = q_1;
                                                        let _e1053 = dr_decalUnmasked_frag_ridged((_e1050 * 0.65f));
                                                        rr_2 = _e1053;
                                                        let _e1057 = rr_2;
                                                        crack_2 = smoothstep(0.88f, 0.97f, _e1057);
                                                        let _e1062 = dr_decalUnmasked_frag_global.uTime;
                                                        beat_1 = (0.75f + (0.25f * sin((_e1062 * 6f))));
                                                        let _e1069 = dr_decalUnmasked_frag_global.uColor;
                                                        let _e1072 = dr_decalUnmasked_frag_global.uRim;
                                                        let _e1075 = beat_1;
                                                        let _e1077 = crack_2;
                                                        col = mix((_e1069 * 0.35f), ((_e1072 * 2.2f) * _e1075), vec3(_e1077));
                                                        let _e1081 = crack_2;
                                                        a_1 = (0.24f + (_e1081 * 0.7f));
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
                let _e1085 = inside;
                let _e1086 = a_1;
                let _e1090 = rim;
                a_1 = (((_e1085 * _e1086) * 0.85f) + (_e1090 * 0.9f));
                let _e1094 = col;
                let _e1097 = dr_decalUnmasked_frag_global.uRim;
                let _e1100 = dr_decalUnmasked_frag_global.uHostile;
                let _e1103 = rim;
                col = mix((_e1094 * 0.8f), (_e1097 * mix(1.1f, 1.6f, _e1100)), vec3(_e1103));
            }
        } else {
            let _e1106 = dr_decalUnmasked_frag_global.uStyle;
            if (_e1106 == 3i) {
                {
                    let _e1109 = dr_decalUnmasked_frag_global.uShape;
                    w_3 = max(_e1109.y, 0.001f);
                    let _e1114 = d_8;
                    let _e1115 = dr_decalUnmasked_frag_global.uShape;
                    let _e1118 = w_3;
                    let _e1120 = dr_decalUnmasked_frag_sq(((_e1114 - _e1115.x) / _e1118));
                    band_1 = exp(-(_e1120));
                    let _e1125 = dr_decalUnmasked_frag_global.uProgress;
                    let _e1134 = dr_decalUnmasked_frag_global.uShape;
                    let _e1140 = d_8;
                    flash = (pow((1f - clamp(_e1125, 0f, 1f)), 5f) * (1f - smoothstep(0f, max((_e1134.x * 0.7f), 0.2f), _e1140)));
                    let _e1147 = dr_decalUnmasked_frag_global.uProgress;
                    if (_e1147 < 0.999f) {
                        {
                            let _e1150 = dr_decalUnmasked_frag_global.uShape;
                            let _e1152 = d_8;
                            let _e1154 = w_3;
                            wakeDist = ((_e1150.x - _e1152) / max((_e1154 * 4f), 0.22f));
                            let _e1164 = wakeDist;
                            let _e1169 = wakeDist;
                            let _e1175 = p_20;
                            let _e1178 = dr_decalUnmasked_frag_vnoise((_e1175 * 2f));
                            wake_1 = ((smoothstep(-0.1f, 0.25f, _e1164) * (1f - smoothstep(0.25f, 1f, _e1169))) * (0.17f + (0.34f * _e1178)));
                        }
                    }
                    let _e1182 = band_1;
                    let _e1185 = flash;
                    let _e1189 = wake_1;
                    a_1 = (((_e1182 * 0.85f) + (_e1185 * 0.3f)) + _e1189);
                    let _e1191 = dr_decalUnmasked_frag_global.uColor;
                    let _e1194 = band_1;
                    let _e1198 = dr_decalUnmasked_frag_global.uRim;
                    let _e1199 = flash;
                    col = ((_e1191 * (1f + (0.8f * _e1194))) + ((_e1198 * _e1199) * 0.4f));
                }
            } else {
                let _e1204 = dr_decalUnmasked_frag_global.uStyle;
                if (_e1204 == 4i) {
                    {
                        let _e1207 = p_20;
                        let _e1209 = p_20;
                        ang_3 = atan2(_e1207.x, _e1209.y);
                        let _e1213 = dr_decalUnmasked_frag_global.uProgress;
                        pr = clamp(_e1213, 0f, 1f);
                        let _e1219 = pr;
                        let _e1222 = pr;
                        let _e1225 = fc_3;
                        reveal = (1f - smoothstep((_e1219 - 0.03f), (_e1222 + 0.02f), _e1225));
                        let _e1229 = fc_3;
                        let _e1230 = pr;
                        let _e1231 = dr_decalUnmasked_frag_pressureWake(_e1229, _e1230);
                        wave_1 = _e1231;
                        let _e1233 = p_20;
                        let _e1234 = dr_decalUnmasked_frag_global.uSeed;
                        let _e1237 = dr_decalUnmasked_frag_global.uTime;
                        let _e1238 = dr_decalUnmasked_frag_global.uMotion;
                        let _e1240 = dr_decalUnmasked_frag_cinderBed((_e1233 + vec2(_e1234)), (_e1237 * _e1238));
                        bed_1 = _e1240;
                        let _e1244 = ang_3;
                        let _e1247 = fc_3;
                        let _e1251 = dr_decalUnmasked_frag_global.uTime;
                        let _e1252 = dr_decalUnmasked_frag_global.uMotion;
                        whorl = (0.5f + (0.5f * cos((((_e1244 * 5f) + (_e1247 * 9f)) - ((_e1251 * _e1252) * 0.65f)))));
                        let _e1263 = whorl;
                        let _e1266 = bed_1;
                        cut = smoothstep(0.38f, 0.86f, ((_e1263 * 0.5f) + (_e1266.x * 0.5f)));
                        let _e1273 = dr_decalUnmasked_frag_global.uColor;
                        let _e1276 = dr_decalUnmasked_frag_global.uRim;
                        let _e1277 = cut;
                        let _e1280 = wave_1;
                        col = mix((_e1273 * 0.45f), _e1276, vec3(clamp(((_e1277 * 0.69f) + (_e1280 * 0.52f)), 0f, 1f)));
                        let _e1289 = inside;
                        let _e1290 = reveal;
                        let _e1292 = cut;
                        let _e1295 = wave_1;
                        a_1 = ((_e1289 * _e1290) * ((_e1292 * 0.43f) + (min(_e1295, 1f) * 0.57f)));
                    }
                } else {
                    let _e1302 = dr_decalUnmasked_frag_global.uStyle;
                    if (_e1302 == 5i) {
                        {
                            let _e1305 = dr_decalUnmasked_frag_global.uShape;
                            r0_ = _e1305.x;
                            let _e1308 = p_20;
                            let _e1310 = p_20;
                            angle = atan2(_e1308.x, _e1310.y);
                            let _e1314 = angle;
                            let _e1315 = dr_decalUnmasked_frag_global.uTime;
                            let _e1316 = dr_decalUnmasked_frag_global.uMotion;
                            tail = fract((((_e1314 + ((_e1315 * _e1316) * 1.2f)) - 0.7854f) / 1.570796f));
                            let _e1327 = r0_;
                            w_4 = clamp((_e1327 * 0.25f), 0.17f, 0.43f);
                            let _e1334 = d_8;
                            let _e1335 = r0_;
                            let _e1338 = w_4;
                            let _e1340 = tail;
                            let _e1346 = w_4;
                            across_1 = (((_e1334 - _e1335) + ((0.2f * _e1338) * sin((_e1340 * 3.14159f)))) / _e1346);
                            let _e1349 = across_1;
                            let _e1351 = across_1;
                            let _e1354 = tail;
                            let _e1363 = tail;
                            sheath = (exp(((-(_e1349) * _e1351) * (2.1f + (_e1354 * 3f)))) * (1f - smoothstep(0.12f, 0.92f, _e1363)));
                            let _e1368 = tail;
                            nose = ((fract((_e1368 + 0.5f)) - 0.5f) / 0.095f);
                            let _e1380 = nose;
                            let _e1382 = across_1;
                            gem = (1f - smoothstep(0.8f, 1f, (abs(_e1380) + abs(_e1382))));
                            let _e1391 = across_1;
                            let _e1392 = nose;
                            bevel = smoothstep(-0.08f, 0.08f, (_e1391 - (_e1392 * 0.36f)));
                            let _e1400 = nose;
                            let _e1402 = nose;
                            let _e1405 = across_1;
                            let _e1407 = across_1;
                            halo = exp((((-2f * _e1400) * _e1402) - ((2.5f * _e1405) * _e1407)));
                            let _e1412 = tail;
                            let _e1415 = across_1;
                            let _e1419 = dr_decalUnmasked_frag_vnoise(vec2<f32>((_e1412 * 5f), (_e1415 * 1.7f)));
                            light = _e1419;
                            let _e1421 = d_8;
                            let _e1422 = r0_;
                            let _e1426 = dr_decalUnmasked_frag_sq(((_e1421 - _e1422) / 0.035f));
                            pin = exp(-(_e1426));
                            let _e1430 = sheath;
                            let _e1433 = light;
                            let _e1437 = halo;
                            let _e1441 = gem;
                            let _e1445 = pin;
                            a_1 = ((((_e1430 * (0.43f + (0.27f * _e1433))) + (_e1437 * 0.26f)) + (_e1441 * 0.76f)) + (_e1445 * 0.13f));
                            let _e1449 = dr_decalUnmasked_frag_global.uColor;
                            let _e1452 = dr_decalUnmasked_frag_global.uRim;
                            let _e1453 = sheath;
                            let _e1456 = gem;
                            col = mix((_e1449 * 0.29f), _e1452, vec3(((_e1453 * 0.5f) + (_e1456 * 0.46f))));
                            let _e1462 = col;
                            let _e1463 = dr_decalUnmasked_frag_global.uRim;
                            let _e1471 = gem;
                            let _e1472 = bevel;
                            col = mix(_e1462, mix(_e1463, vec3<f32>(0.91f, 0.85f, 0.64f), vec3(0.51f)), vec3((_e1471 * _e1472)));
                        }
                    } else {
                        let _e1476 = dr_decalUnmasked_frag_global.uStyle;
                        if (_e1476 == 7i) {
                            {
                                let _e1479 = p_20;
                                let _e1481 = p_20;
                                ang_4 = atan2(_e1479.x, _e1481.y);
                                let _e1485 = ang_4;
                                turn_1 = fract(((_e1485 / 6.283185f) + 0.5f));
                                let _e1492 = dr_decalUnmasked_frag_global.uProgress;
                                pr_1 = clamp(_e1492, 0f, 1f);
                                let _e1497 = dr_decalUnmasked_frag_global.uSeed;
                                if (fract((_e1497 * 0.37f)) > 0.5f) {
                                    local_20 = 1f;
                                } else {
                                    local_20 = -1f;
                                }
                                let _e1507 = local_20;
                                dir_1 = _e1507;
                                let _e1509 = turn_1;
                                let _e1512 = dr_decalUnmasked_frag_global.uTime;
                                let _e1513 = dr_decalUnmasked_frag_global.uMotion;
                                let _e1517 = dir_1;
                                phase_1 = fract(((_e1509 * 3f) + (((_e1512 * _e1513) * 0.11f) * _e1517)));
                                let _e1524 = phase_1;
                                at = (0.66f + (0.15f * sin((_e1524 * 6.283185f))));
                                let _e1531 = fc_3;
                                let _e1532 = at;
                                side_3 = ((_e1531 - _e1532) / 0.2f);
                                let _e1537 = phase_1;
                                let _e1538 = side_3;
                                let _e1543 = dr_decalUnmasked_frag_global.uSeed;
                                let _e1544 = dr_decalUnmasked_frag_global.uTime;
                                let _e1545 = dr_decalUnmasked_frag_global.uMotion;
                                let _e1547 = dr_decalUnmasked_frag_ribbonProfile(_e1537, clamp(_e1538, -1f, 1f), _e1543, (_e1544 * _e1545));
                                ribbon = _e1547;
                                let _e1549 = ribbon;
                                let _e1554 = side_3;
                                body_2 = (_e1549.z * (1f - smoothstep(0.7f, 1f, abs(_e1554))));
                                let _e1560 = pr_1;
                                if (_e1560 >= 0.999f) {
                                    local_21 = 1f;
                                } else {
                                    let _e1565 = pr_1;
                                    let _e1568 = pr_1;
                                    let _e1571 = turn_1;
                                    local_21 = (1f - smoothstep((_e1565 - 0.01f), (_e1568 + 0.01f), _e1571));
                                }
                                let _e1575 = local_21;
                                reveal_1 = _e1575;
                                let _e1580 = turn_1;
                                let _e1581 = pr_1;
                                let _e1586 = pr_1;
                                let _e1592 = fc_3;
                                front_4 = (((1f - smoothstep(0f, 0.04f, abs((_e1580 - _e1581)))) * step(_e1586, 0.995f)) * smoothstep(0.56f, 0.83f, _e1592));
                                let _e1596 = fc_3;
                                let _e1601 = dr_decalUnmasked_frag_sq(((_e1596 - 0.95f) * 36f));
                                rim_1 = exp(-(_e1601));
                                let _e1605 = dr_decalUnmasked_frag_global.uColor;
                                let _e1608 = dr_decalUnmasked_frag_global.uRim;
                                let _e1611 = body_2;
                                let _e1614 = front_4;
                                let _e1616 = rim_1;
                                col = mix((_e1605 * 0.55f), (_e1608 * 1.25f), vec3(clamp((((_e1611 * 0.7f) + _e1614) + (_e1616 * 0.3f)), 0f, 1f)));
                                let _e1625 = inside;
                                let _e1626 = reveal_1;
                                let _e1627 = body_2;
                                let _e1630 = rim_1;
                                let _e1635 = front_4;
                                a_1 = (_e1625 * ((_e1626 * ((_e1627 * 0.9f) + (_e1630 * 0.36f))) + (_e1635 * 0.7f)));
                            }
                        } else {
                            let _e1640 = dr_decalUnmasked_frag_global.uStyle;
                            if (_e1640 == 8i) {
                                {
                                    let _e1643 = dr_decalUnmasked_frag_global.uPattern;
                                    pt_1 = i32((_e1643 + 0.5f));
                                    let _e1648 = dr_decalUnmasked_frag_global.uProgress;
                                    age = clamp(_e1648, 0f, 1f);
                                    let _e1653 = p_20;
                                    let _e1654 = dr_decalUnmasked_frag_global.uSeed;
                                    q_2 = (_e1653 + vec2((_e1654 * 11f)));
                                    let _e1663 = fc_3;
                                    edge_1 = (1f - smoothstep(0.55f, 1f, _e1663));
                                    let _e1667 = pt_1;
                                    if (_e1667 == 0i) {
                                        {
                                            let _e1670 = q_2;
                                            let _e1673 = dr_decalUnmasked_frag_fbm((_e1670 * 1.1f));
                                            n_5 = _e1673;
                                            let _e1677 = q_2;
                                            let _e1680 = dr_decalUnmasked_frag_ridged((_e1677 * 0.9f));
                                            let _e1683 = age;
                                            crack_3 = (smoothstep(0.86f, 0.97f, _e1680) * pow((1f - _e1683), 2f));
                                            let _e1693 = dr_decalUnmasked_frag_global.uRim;
                                            let _e1696 = crack_3;
                                            col = mix(vec3<f32>(0.03f, 0.025f, 0.02f), (_e1693 * 2.2f), vec3(_e1696));
                                            let _e1699 = edge_1;
                                            let _e1702 = n_5;
                                            let _e1706 = crack_3;
                                            let _e1709 = edge_1;
                                            a_1 = ((_e1699 * (0.5f + (0.25f * _e1702))) + ((_e1706 * 0.8f) * _e1709));
                                        }
                                    } else {
                                        let _e1712 = pt_1;
                                        if (_e1712 == 1i) {
                                            {
                                                let _e1715 = p_20;
                                                let _e1717 = p_20;
                                                ang_5 = atan2(_e1715.x, _e1717.y);
                                                let _e1721 = ang_5;
                                                let _e1724 = dr_decalUnmasked_frag_global.uSeed;
                                                let _e1732 = fc_3;
                                                spokes = (pow(abs(cos(((_e1721 * 7f) + _e1724))), 30f) * smoothstep(0.1f, 0.8f, _e1732));
                                                let _e1738 = q_2;
                                                let _e1741 = dr_decalUnmasked_frag_fbm((_e1738 * 2.2f));
                                                frost = smoothstep(0.35f, 0.8f, _e1741);
                                                let _e1744 = dr_decalUnmasked_frag_global.uColor;
                                                let _e1745 = dr_decalUnmasked_frag_global.uRim;
                                                let _e1748 = frost;
                                                let _e1751 = spokes;
                                                col = mix(_e1744, (_e1745 * 1.4f), vec3(clamp(((_e1748 * 0.6f) + _e1751), 0f, 1f)));
                                                let _e1758 = edge_1;
                                                let _e1761 = frost;
                                                let _e1765 = spokes;
                                                let _e1768 = edge_1;
                                                a_1 = ((_e1758 * (0.18f + (0.3f * _e1761))) + ((_e1765 * 0.55f) * _e1768));
                                            }
                                        } else {
                                            {
                                                let _e1771 = p_20;
                                                let _e1773 = p_20;
                                                ang_6 = atan2(_e1771.x, _e1773.y);
                                                let _e1777 = fc_3;
                                                let _e1778 = fwidth(_e1777);
                                                afc = max(_e1778, 0.0001f);
                                                let _e1783 = dr_decalUnmasked_frag_global.uShape;
                                                w_5 = max((0.04f / max(_e1783.x, 1f)), 0.01f);
                                                let _e1791 = fc_3;
                                                let _e1793 = w_5;
                                                let _e1794 = afc;
                                                let _e1795 = dr_decalUnmasked_frag_bandAt(_e1791, 0.9f, _e1793, _e1794);
                                                let _e1796 = fc_3;
                                                let _e1797 = ang_6;
                                                let _e1800 = dr_decalUnmasked_frag_polyEdge(_e1796, _e1797, 4f, 0.88f);
                                                let _e1802 = w_5;
                                                let _e1803 = afc;
                                                let _e1804 = dr_decalUnmasked_frag_bandAt(_e1800, 0f, _e1802, _e1803);
                                                let _e1805 = fc_3;
                                                let _e1810 = fc_3;
                                                let _e1811 = ang_6;
                                                let _e1816 = dr_decalUnmasked_frag_polyEdge(_e1810, (_e1811 + 0.7854f), 4f, 0.88f);
                                                let _e1818 = w_5;
                                                let _e1819 = afc;
                                                let _e1820 = dr_decalUnmasked_frag_bandAt(_e1816, 0f, _e1818, _e1819);
                                                let _e1821 = fc_3;
                                                lines = ((_e1795 + (_e1804 * step(_e1805, 0.88f))) + (_e1820 * step(_e1821, 0.88f)));
                                                let _e1827 = dr_decalUnmasked_frag_global.uRim;
                                                col = (_e1827 * 1.6f);
                                                let _e1830 = lines;
                                                let _e1834 = age;
                                                let _e1837 = age;
                                                let _e1843 = fc_3;
                                                a_1 = (clamp(_e1830, 0f, 1f) * smoothstep((_e1834 * 1.1f), ((_e1837 * 1.1f) + 0.1f), ((1f - _e1843) + 0.05f)));
                                            }
                                        }
                                    }
                                    let _e1849 = a_1;
                                    let _e1850 = inside;
                                    a_1 = (_e1849 * _e1850);
                                }
                            } else {
                                let _e1852 = dr_decalUnmasked_frag_global.uStyle;
                                if (_e1852 == 13i) {
                                    {
                                        let _e1855 = p_20;
                                        let _e1857 = dr_decalUnmasked_frag_cinderBed(_e1855, 0f);
                                        bed_2 = _e1857;
                                        let _e1861 = fc_3;
                                        let _e1866 = fc_3;
                                        worn = (smoothstep(0.15f, 0.62f, _e1861) * (1f - smoothstep(0.65f, 0.99f, _e1866)));
                                        let _e1871 = dr_decalUnmasked_frag_vGroundXZ_1;
                                        let _e1873 = dr_decalUnmasked_frag_riskAt(_e1871, 1f);
                                        risk_1 = _e1873;
                                        let _e1875 = dr_decalUnmasked_frag_global.uColor;
                                        let _e1878 = dr_decalUnmasked_frag_global.uRim;
                                        let _e1880 = bed_2;
                                        col = mix((_e1875 * 0.42f), _e1878, vec3((0.3f * _e1880.x)));
                                        let _e1885 = inside;
                                        let _e1886 = worn;
                                        let _e1890 = bed_2;
                                        let _e1895 = risk_1;
                                        if (_e1895 < 0.5f) {
                                            local_23 = 0f;
                                        } else {
                                            let _e1899 = risk_1;
                                            if (_e1899 < 1.5f) {
                                                local_22 = 0.4f;
                                            } else {
                                                local_22 = 1f;
                                            }
                                            let _e1905 = local_22;
                                            local_23 = _e1905;
                                        }
                                        let _e1907 = local_23;
                                        a_1 = (((_e1885 * _e1886) * (0.12f + (0.42f * _e1890.x))) * _e1907);
                                    }
                                } else {
                                    let _e1909 = dr_decalUnmasked_frag_global.uStyle;
                                    if (_e1909 == 12i) {
                                        {
                                            let _e1912 = sd_1;
                                            let _e1915 = aa_4;
                                            let _e1916 = dr_decalUnmasked_frag_bandAt(_e1912, 0.075f, 0.05f, _e1915);
                                            let _e1917 = p_20;
                                            let _e1921 = aa_4;
                                            let _e1922 = dr_decalUnmasked_frag_bandAt(_e1917.y, 0f, 0.05f, _e1921);
                                            let _e1923 = inside;
                                            a_1 = max(_e1916, (_e1922 * _e1923));
                                            let _e1926 = dr_decalUnmasked_frag_global.uRim;
                                            col = _e1926;
                                        }
                                    } else {
                                        let _e1927 = dr_decalUnmasked_frag_global.uStyle;
                                        if (_e1927 == 11i) {
                                            {
                                                let _e1930 = inside;
                                                let _e1932 = p_20;
                                                let _e1934 = p_20;
                                                a_1 = ((_e1930 * step(0.7f, fract(((_e1932.x + _e1934.y) * 1.5f)))) * 0.55f);
                                                let _e1944 = dr_decalUnmasked_frag_global.uColor;
                                                col = _e1944;
                                            }
                                        } else {
                                            let _e1945 = dr_decalUnmasked_frag_global.uStyle;
                                            if (_e1945 == 10i) {
                                                {
                                                    let _e1948 = p_20;
                                                    let _e1950 = p_20;
                                                    angle_1 = abs(atan2(_e1948.x, (_e1950.y + 0.000001f)));
                                                    let _e1958 = aa_4;
                                                    width_1 = max(0.045f, (_e1958 * 1.6f));
                                                    let _e1964 = dr_decalUnmasked_frag_global.uShape;
                                                    radius = max(0.15f, _e1964.x);
                                                    let _e1968 = d_8;
                                                    let _e1969 = radius;
                                                    let _e1970 = width_1;
                                                    let _e1973 = dr_decalUnmasked_frag_linearZoneBand(_e1968, _e1969, (_e1970 * 2f));
                                                    zone_1 = _e1973;
                                                    let _e1975 = zone_1;
                                                    let _e1980 = angle_1;
                                                    arc = (_e1975.x * (1f - smoothstep(1.02f, 1.13f, _e1980)));
                                                    let _e1985 = p_20;
                                                    let _e1987 = radius;
                                                    let _e1992 = radius;
                                                    let _e1995 = radius;
                                                    let _e1998 = radius;
                                                    let _e2001 = radius;
                                                    let _e2004 = width_1;
                                                    let _e2007 = dr_decalUnmasked_frag_linearAimArrow((_e1985 - vec2<f32>(0f, (_e1987 * 0.46f))), (_e1992 * 0.5f), (_e1995 * 0.055f), (_e1998 * 0.24f), (_e2001 * 0.18f), (_e2004 * 0.45f));
                                                    arrow = _e2007;
                                                    let _e2009 = arrow;
                                                    let _e2013 = arrow;
                                                    tip = max((_e2009.x * 0.85f), _e2013.y);
                                                    let _e2017 = inside;
                                                    let _e2018 = arc;
                                                    let _e2021 = tip;
                                                    let _e2022 = dr_decalUnmasked_frag_global.uPattern;
                                                    a_1 = (_e2017 * max((_e2018 * 0.83f), (_e2021 * _e2022)));
                                                    let _e2026 = dr_decalUnmasked_frag_global.uRim;
                                                    col = _e2026;
                                                }
                                            } else {
                                                let _e2027 = dr_decalUnmasked_frag_global.uStyle;
                                                if (_e2027 == 9i) {
                                                    {
                                                        let _e2030 = p_20;
                                                        let _e2032 = p_20;
                                                        ang_7 = atan2(_e2030.x, _e2032.y);
                                                        let _e2036 = ang_7;
                                                        let _e2042 = dr_decalUnmasked_frag_global.uSeed;
                                                        phase_2 = fract((((_e2036 / 6.283185f) + 0.5f) * max(2f, _e2042)));
                                                        let _e2049 = phase_2;
                                                        let _e2054 = phase_2;
                                                        on = (smoothstep(0.18f, 0.29f, _e2049) * (1f - smoothstep(0.91f, 1f, _e2054)));
                                                        let _e2059 = dr_decalUnmasked_frag_global.uShape;
                                                        width_2 = clamp((_e2059.x * 0.2f), 0.025f, 0.2f);
                                                        let _e2069 = width_2;
                                                        let _e2070 = sd_1;
                                                        let _e2071 = width_2;
                                                        relief = (1f - smoothstep(0.01f, _e2069, abs((_e2070 - _e2071))));
                                                        let _e2077 = dr_decalUnmasked_frag_global.uPattern;
                                                        let _e2081 = p_20;
                                                        let _e2083 = dr_decalUnmasked_frag_global.uShape;
                                                        pip = (_e2077 * (1f - smoothstep(0.045f, 0.085f, length((_e2081 - vec2<f32>(0f, (_e2083.x - 0.21f)))))));
                                                        let _e2094 = dr_decalUnmasked_frag_global.uColor;
                                                        let _e2097 = dr_decalUnmasked_frag_global.uRim;
                                                        let _e2100 = relief;
                                                        col = mix((_e2094 * 0.39f), _e2097, vec3((0.32f + (0.68f * _e2100))));
                                                        let _e2105 = on;
                                                        let _e2106 = inside;
                                                        let _e2108 = relief;
                                                        let _e2112 = phase_2;
                                                        let _e2116 = pip;
                                                        a_1 = max((((_e2105 * _e2106) * _e2108) * (0.51f + (0.36f * _e2112))), _e2116);
                                                    }
                                                } else {
                                                    {
                                                        let _e2119 = fc_3;
                                                        f_2 = (1f - clamp(_e2119, 0f, 1f));
                                                        let _e2125 = f_2;
                                                        let _e2126 = f_2;
                                                        a_1 = (_e2125 * _e2126);
                                                        let _e2128 = dr_decalUnmasked_frag_global.uColor;
                                                        col = (_e2128 * 1.4f);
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
    let _e2131 = a_1;
    a_1 = clamp(_e2131, 0f, 1f);
    let _e2135 = dr_decalUnmasked_frag_global.uHostile;
    if (_e2135 > 0.5f) {
        {
            let _e2138 = p_20;
            let _e2140 = p_20;
            ang_8 = atan2(_e2138.x, _e2140.y);
            let _e2145 = dr_decalUnmasked_frag_global.uKind;
            if (_e2145 == 1i) {
                let _e2148 = dr_decalUnmasked_frag_global.uShape;
                local_24 = _e2148.y;
            } else {
                let _e2150 = dr_decalUnmasked_frag_global.uShape;
                local_24 = _e2150.x;
            }
            let _e2153 = local_24;
            radius_1 = max(0.2f, _e2153);
            let _e2158 = dr_decalUnmasked_frag_global.uUrgent;
            let _e2162 = dr_decalUnmasked_frag_global.uRankRims;
            let _e2165 = aa_4;
            strokeW = max(((0.22f + (0.06f * _e2158)) + (0.018f * _e2162)), (_e2165 * 3.6f));
            let _e2170 = radius_1;
            let _e2171 = sd_1;
            let _e2173 = radius_1;
            let _e2174 = strokeW;
            let _e2175 = dr_decalUnmasked_frag_linearZoneBand((_e2170 - _e2171), _e2173, _e2174);
            zone_2 = _e2175;
            let _e2177 = inside;
            let _e2178 = zone_2;
            let _e2181 = zone_2;
            rim_2 = (_e2177 * max(_e2178.x, (0.38f * _e2181.y)));
            let _e2191 = dr_decalUnmasked_frag_global.uStyle;
            if (_e2191 == 2i) {
                {
                    let _e2194 = inside;
                    a_1 = (_e2194 * 0.24f);
                    let _e2197 = dr_decalUnmasked_frag_global.uColor;
                    col = _e2197;
                }
            }
            let _e2198 = dr_decalUnmasked_frag_global.uVerb;
            if (_e2198 == 1i) {
                {
                    let _e2201 = ang_8;
                    let _e2203 = dr_decalUnmasked_frag_global.uShape;
                    side_4 = abs((abs(_e2201) - _e2203.y));
                    let _e2208 = side_4;
                    let _e2211 = d_8;
                    let _e2212 = radius_1;
                    let _e2216 = aa_4;
                    let _e2217 = dr_decalUnmasked_frag_bandAt(_e2211, (_e2212 * 0.6f), 0.15f, _e2216);
                    mark_1 = (step(_e2208, 0.06f) * _e2217);
                }
            }
            let _e2219 = dr_decalUnmasked_frag_global.uVerb;
            if (_e2219 == 2i) {
                {
                    rimOnly = 1f;
                    let _e2223 = d_8;
                    let _e2224 = radius_1;
                    let _e2227 = dr_decalUnmasked_frag_global.uProgress;
                    let _e2232 = aa_4;
                    let _e2233 = dr_decalUnmasked_frag_bandAt(_e2223, (_e2224 * (1.6f - (0.6f * _e2227))), 0.05f, _e2232);
                    mark_1 = _e2233;
                    let _e2234 = p_20;
                    let _e2236 = radius_1;
                    q_3 = (_e2234 / vec2(max(0.3f, (_e2236 * 0.27f))));
                    let _e2243 = q_3;
                    let _e2248 = q_3;
                    let _e2252 = q_3;
                    let _e2255 = q_3;
                    sh = max((abs(_e2243.x) - 0.68f), max((_e2248.y - 0.8f), ((-(_e2252.y) + (abs(_e2255.x) * 0.7f)) - 0.75f)));
                    let _e2266 = mark_1;
                    let _e2267 = sh;
                    let _e2270 = aa_4;
                    let _e2271 = dr_decalUnmasked_frag_bandAt(_e2267, 0f, 0.1f, _e2270);
                    mark_1 = max(_e2266, _e2271);
                    let _e2273 = mark_1;
                    let _e2274 = q_3;
                    let _e2277 = q_3;
                    let _e2284 = aa_4;
                    let _e2285 = dr_decalUnmasked_frag_bandAt(_e2274.x, (0.13f * sin((_e2277.y * 6f))), 0.07f, _e2284);
                    let _e2286 = q_3;
                    mark_1 = max(_e2273, (_e2285 * step(abs(_e2286.y), 0.63f)));
                }
            }
            let _e2293 = dr_decalUnmasked_frag_global.uVerb;
            let _e2296 = dr_decalUnmasked_frag_global.uVerb;
            let _e2300 = dr_decalUnmasked_frag_global.uVerb;
            if (((_e2293 == 3i) || (_e2296 == 4i)) || (_e2300 == 5i)) {
                {
                    let _e2304 = dr_decalUnmasked_frag_global.uVerb;
                    outwards = (_e2304 == 3i);
                    let _e2308 = outwards;
                    if _e2308 {
                        let _e2311 = dr_decalUnmasked_frag_global.uProgress;
                        local_25 = (1f - step(0.8f, _e2311));
                    } else {
                        local_25 = 1f;
                    }
                    let _e2316 = local_25;
                    rimOnly = _e2316;
                    let _e2317 = p_20;
                    q_4 = abs(_e2317);
                    let _e2320 = q_4;
                    let _e2322 = q_4;
                    let _e2325 = q_4;
                    let _e2327 = q_4;
                    q_4 = vec2<f32>(min(_e2320.x, _e2322.y), max(_e2325.x, _e2327.y));
                    let _e2331 = outwards;
                    if _e2331 {
                        let _e2332 = radius_1;
                        local_26 = (_e2332 + 0.49f);
                    } else {
                        let _e2335 = radius_1;
                        local_26 = (_e2335 * 0.75f);
                    }
                    let _e2339 = local_26;
                    at_1 = _e2339;
                    let _e2341 = at_1;
                    let _e2342 = outwards;
                    if _e2342 {
                        local_27 = -1f;
                    } else {
                        local_27 = 1f;
                    }
                    let _e2347 = local_27;
                    let _e2348 = q_4;
                    tip_1 = (_e2341 + (_e2347 * _e2348.x));
                    let _e2353 = q_4;
                    let _e2355 = tip_1;
                    let _e2357 = aa_4;
                    let _e2358 = dr_decalUnmasked_frag_bandAt(_e2353.y, _e2355, 0.065f, _e2357);
                    let _e2359 = q_4;
                    let _e2362 = radius_1;
                    mark_1 = (_e2358 * step(_e2359.x, min(0.38f, (_e2362 * 0.22f))));
                    let _e2368 = outwards;
                    if !(_e2368) {
                        {
                            let _e2370 = dr_decalUnmasked_frag_global.uVerb;
                            if (_e2370 == 5i) {
                                local_28 = 1f;
                            } else {
                                local_28 = 5f;
                            }
                            let _e2376 = local_28;
                            n_6 = _e2376;
                            let _e2378 = ang_8;
                            let _e2383 = n_6;
                            id = floor((((_e2378 + 3.14159f) / 6.28318f) * _e2383));
                            let _e2387 = ang_8;
                            let _e2392 = n_6;
                            phase_3 = (fract((((_e2387 + 3.14159f) / 6.28318f) * _e2392)) - 0.5f);
                            let _e2398 = phase_3;
                            let _e2401 = radius_1;
                            let _e2403 = n_6;
                            let _e2405 = d_8;
                            let _e2406 = radius_1;
                            pd = length(vec2<f32>((((_e2398 * 6.28318f) * _e2401) / _e2403), ((_e2405 - _e2406) + 0.27f)));
                            let _e2413 = mark_1;
                            let _e2414 = id;
                            let _e2415 = dr_decalUnmasked_frag_global.uPips;
                            if (_e2414 < _e2415) {
                                let _e2420 = pd;
                                local_29 = (1f - smoothstep(0.1f, 0.15f, _e2420));
                            } else {
                                let _e2423 = pd;
                                let _e2426 = aa_4;
                                let _e2427 = dr_decalUnmasked_frag_bandAt(_e2423, 0.12f, 0.035f, _e2426);
                                local_29 = _e2427;
                            }
                            let _e2429 = local_29;
                            mark_1 = max(_e2413, _e2429);
                        }
                    }
                }
            }
            let _e2431 = dr_decalUnmasked_frag_global.uVerb;
            if (_e2431 == 6i) {
                {
                    rimOnly = 1f;
                    rim_2 = 0f;
                    let _e2436 = sd_1;
                    let _e2439 = aa_4;
                    let _e2440 = dr_decalUnmasked_frag_bandAt(_e2436, 0.09f, 0.07f, _e2439);
                    let _e2442 = ang_8;
                    let _e2446 = ang_8;
                    let _e2453 = dr_decalUnmasked_frag_global.uProgress;
                    mark_1 = ((_e2440 * step(0.524f, abs(_e2442))) * step(((_e2446 + 3.14159f) / 6.28318f), (1f - (0.82f * _e2453))));
                }
            }
            let _e2458 = dr_decalUnmasked_frag_global.uVerb;
            let _e2461 = dr_decalUnmasked_frag_global.uKind;
            let _e2465 = dr_decalUnmasked_frag_global.uGapEnd;
            if (((_e2458 == 8i) && (_e2461 == 3i)) && (_e2465 != 0f)) {
                {
                    let _e2469 = dr_decalUnmasked_frag_global.uGapEnd;
                    if (_e2469 > 0f) {
                        let _e2472 = dr_decalUnmasked_frag_global.uShape;
                        local_30 = (_e2472.x + 0.18f);
                    } else {
                        local_30 = -0.18f;
                    }
                    let _e2479 = local_30;
                    endY = _e2479;
                    let _e2481 = p_20;
                    let _e2483 = endY;
                    let _e2485 = aa_4;
                    let _e2486 = dr_decalUnmasked_frag_bandAt(_e2481.y, _e2483, 0.065f, _e2485);
                    let _e2487 = p_20;
                    let _e2490 = dr_decalUnmasked_frag_global.uShape;
                    cap = (_e2486 * step(abs(_e2487.x), (_e2490.y * 0.43f)));
                    let _e2497 = p_20;
                    let _e2500 = dr_decalUnmasked_frag_global.uShape;
                    let _e2505 = aa_4;
                    let _e2506 = dr_decalUnmasked_frag_bandAt(abs(_e2497.x), (_e2500.y * 0.43f), 0.065f, _e2505);
                    let _e2507 = p_20;
                    let _e2509 = endY;
                    let _e2511 = dr_decalUnmasked_frag_global.uGapEnd;
                    hook = (_e2506 * step(abs(((_e2507.y - _e2509) - (_e2511 * 0.13f))), 0.13f));
                    let _e2520 = cap;
                    let _e2521 = hook;
                    mark_1 = max(_e2520, _e2521);
                }
            } else {
                let _e2523 = dr_decalUnmasked_frag_global.uVerb;
                if (_e2523 == 8i) {
                    {
                        let _e2526 = dr_decalUnmasked_frag_global.uKind;
                        if (_e2526 == 1i) {
                            let _e2529 = d_8;
                            let _e2531 = dr_decalUnmasked_frag_global.uShape;
                            let _e2537 = aa_4;
                            let _e2538 = dr_decalUnmasked_frag_bandAt(_e2529, max(0.1f, (_e2531.x - 0.19f)), 0.065f, _e2537);
                            let _e2540 = ang_8;
                            local_31 = (_e2538 * step(0.3f, fract((_e2540 * 1.27f))));
                        } else {
                            let _e2546 = p_20;
                            let _e2549 = dr_decalUnmasked_frag_global.uShape;
                            let _e2556 = aa_4;
                            let _e2557 = dr_decalUnmasked_frag_bandAt(abs(_e2546.x), ((_e2549.y * 0.5f) + 0.18f), 0.065f, _e2556);
                            let _e2559 = p_20;
                            local_31 = (_e2557 * step(0.6f, fract((_e2559.y * 0.22f))));
                        }
                        let _e2567 = local_31;
                        mark_1 = _e2567;
                    }
                }
            }
            let _e2568 = dr_decalUnmasked_frag_global.uVerb;
            if (_e2568 == 9i) {
                {
                    rimOnly = 1f;
                    rim_2 = 0f;
                    let _e2573 = sd_1;
                    let _e2576 = aa_4;
                    let _e2577 = dr_decalUnmasked_frag_bandAt(_e2573, 0.12f, 0.06f, _e2576);
                    let _e2579 = fc_3;
                    mark_1 = (_e2577 * step(0.45f, _e2579));
                }
            }
            let _e2582 = dr_decalUnmasked_frag_global.uVerb;
            let _e2585 = dr_decalUnmasked_frag_global.uSecondary;
            if ((_e2582 == 10i) || (_e2585 == 10i)) {
                {
                    let _e2591 = dr_decalUnmasked_frag_global.uSeed;
                    rimOnly = (1f - step(0f, _e2591));
                    let _e2594 = dr_decalUnmasked_frag_global.uSeed;
                    order = abs(_e2594);
                    let _e2597 = dr_decalUnmasked_frag_global.uKind;
                    if (_e2597 == 3i) {
                        let _e2600 = p_20;
                        let _e2602 = dr_decalUnmasked_frag_global.uShape;
                        let _e2607 = p_20;
                        let _e2609 = dr_decalUnmasked_frag_global.uShape;
                        local_32 = vec2<f32>((_e2600.y - (_e2602.x * 0.52f)), ((_e2607.x - (_e2609.y * 0.5f)) + 0.26f));
                    } else {
                        let _e2617 = p_20;
                        let _e2619 = p_20;
                        let _e2621 = radius_1;
                        local_32 = vec2<f32>(_e2617.x, ((_e2619.y - _e2621) + 0.28f));
                    }
                    let _e2627 = local_32;
                    q_5 = _e2627;
                    let _e2632 = q_5;
                    dots = (1f - smoothstep(0.1f, 0.16f, length(_e2632)));
                    let _e2637 = order;
                    if (_e2637 > 1f) {
                        let _e2640 = dots;
                        let _e2644 = q_5;
                        dots = max(_e2640, (1f - smoothstep(0.1f, 0.16f, length((_e2644 - vec2<f32>(0.38f, 0f))))));
                    }
                    let _e2653 = order;
                    if (_e2653 > 2f) {
                        let _e2656 = dots;
                        let _e2660 = q_5;
                        dots = max(_e2656, (1f - smoothstep(0.1f, 0.16f, length((_e2660 - vec2<f32>(-0.38f, 0f))))));
                    }
                    let _e2670 = mark_1;
                    let _e2671 = dots;
                    mark_1 = max(_e2670, _e2671);
                }
            }
            let _e2673 = dr_decalUnmasked_frag_global.uVerb;
            if (_e2673 == 11i) {
                {
                    rimOnly = 1f;
                    rim_2 = 0f;
                    let _e2678 = d_8;
                    let _e2679 = radius_1;
                    let _e2680 = dr_decalUnmasked_frag_global.uProgress;
                    let _e2683 = aa_4;
                    let _e2684 = dr_decalUnmasked_frag_bandAt(_e2678, (_e2679 * _e2680), 0.08f, _e2683);
                    mark_1 = (_e2684 * 0.5f);
                }
            }
            let _e2687 = a_1;
            let _e2688 = dr_decalUnmasked_frag_global.uFill;
            a_1 = (_e2687 * _e2688);
            let _e2690 = dr_decalUnmasked_frag_global.uUrgent;
            let _e2693 = dr_decalUnmasked_frag_vGroundXZ_1;
            let _e2695 = dr_decalUnmasked_frag_riskAt(_e2693, 0f);
            if ((_e2690 < 0.5f) && (_e2695 < 0.5f)) {
                let _e2699 = a_1;
                a_1 = (_e2699 * 0.7f);
            }
            let _e2702 = rimOnly;
            if (_e2702 > 0.5f) {
                {
                    a_1 = 0f;
                }
            }
            let _e2706 = dr_decalUnmasked_frag_global.uLow;
            let _e2709 = dr_decalUnmasked_frag_global.uVerb;
            let _e2713 = dr_decalUnmasked_frag_global.uSecondary;
            if (((_e2706 > 0.5f) || (_e2709 == 7i)) || (_e2713 == 7i)) {
                {
                    let _e2717 = p_20;
                    let _e2719 = dr_decalUnmasked_frag_global.uKind;
                    if (_e2719 == 3i) {
                        let _e2723 = dr_decalUnmasked_frag_global.uShape;
                        local_33 = (0.5f * _e2723.x);
                    } else {
                        local_33 = 0f;
                    }
                    let _e2728 = local_33;
                    q_6 = (_e2717 - vec2<f32>(0f, _e2728));
                    let _e2732 = mark_1;
                    let _e2733 = inside;
                    let _e2734 = q_6;
                    let _e2737 = q_6;
                    let _e2742 = aa_4;
                    let _e2743 = dr_decalUnmasked_frag_bandAt(_e2734.y, (0.18f - abs(_e2737.x)), 0.06f, _e2742);
                    let _e2748 = q_6;
                    mark_1 = max(_e2732, ((_e2733 * _e2743) * (1f - smoothstep(0.27f, 0.37f, abs(_e2748.x)))));
                }
            }
            let _e2755 = dr_decalUnmasked_frag_global.uVerb;
            let _e2758 = dr_decalUnmasked_frag_global.uVerb;
            let _e2762 = dr_decalUnmasked_frag_global.uVerb;
            if (((_e2755 != 6i) && (_e2758 != 9i)) && (_e2762 != 11i)) {
                {
                    let _e2766 = inside;
                    let _e2767 = sd_1;
                    let _e2768 = strokeW;
                    let _e2770 = aa_4;
                    let _e2774 = aa_4;
                    let _e2778 = aa_4;
                    let _e2779 = dr_decalUnmasked_frag_bandAt(_e2767, (_e2768 + max(0.065f, _e2770)), max(0.075f, (_e2774 * 1.35f)), _e2778);
                    keyline = (_e2766 * _e2779);
                    let _e2782 = col;
                    let _e2787 = keyline;
                    col = mix(_e2782, vec3<f32>(0.018f, 0.006f, 0.008f), vec3(_e2787));
                    let _e2790 = a_1;
                    let _e2791 = keyline;
                    a_1 = max(_e2790, (_e2791 * 0.97f));
                }
            }
            let _e2795 = rim_2;
            let _e2796 = mark_1;
            ink = max(_e2795, _e2796);
            let _e2799 = col;
            let _e2800 = dr_decalUnmasked_frag_global.uVerb;
            if (_e2800 == 6i) {
                local_34 = vec3<f32>(0.35f, 0.92f, 1f);
            } else {
                let _e2807 = dr_decalUnmasked_frag_global.uRim;
                local_34 = _e2807;
            }
            let _e2809 = local_34;
            let _e2810 = ink;
            col = mix(_e2799, _e2809, vec3(_e2810));
            let _e2813 = col;
            let _e2818 = rim_2;
            let _e2819 = dr_decalUnmasked_frag_global.uUrgent;
            col = mix(_e2813, vec3<f32>(1f, 0.68f, 0.36f), vec3(((_e2818 * _e2819) * 0.36f)));
            let _e2825 = col;
            let _e2827 = dr_decalUnmasked_frag_global.uInkGain;
            let _e2828 = ink;
            col = (_e2825 * mix(1f, _e2827, _e2828));
            let _e2831 = a_1;
            let _e2832 = ink;
            a_1 = max(_e2831, (_e2832 * 0.96f));
            let _e2837 = inside;
            let _e2840 = aa_4;
            let _e2841 = aa_4;
            let _e2846 = sd_1;
            lip = ((1f - _e2837) * (1f - smoothstep(_e2840, ((_e2841 * 2.5f) + 0.035f), -(_e2846))));
            let _e2852 = dr_decalUnmasked_frag_global.uVerb;
            if (_e2852 == 6i) {
                let _e2855 = lip;
                let _e2857 = ang_8;
                let _e2860 = ang_8;
                let _e2867 = dr_decalUnmasked_frag_global.uProgress;
                lip = (_e2855 * (step(0.524f, abs(_e2857)) * step(((_e2860 + 3.14159f) / 6.28318f), (1f - (0.82f * _e2867)))));
            }
            let _e2873 = dr_decalUnmasked_frag_global.uVerb;
            if (_e2873 == 11i) {
                lip = 0f;
            }
            let _e2877 = lip;
            let _e2878 = dr_decalUnmasked_frag_global.uProfile;
            shade = (_e2877 * _e2878.y);
            let _e2882 = a_1;
            let _e2883 = shade;
            let _e2885 = a_1;
            outA = (_e2882 + (_e2883 * (1f - _e2885)));
            let _e2890 = col;
            let _e2891 = a_1;
            let _e2897 = shade;
            let _e2900 = a_1;
            let _e2904 = outA;
            col = (((_e2890 * _e2891) + ((vec3<f32>(0.012f, 0.008f, 0.008f) * _e2897) * (1f - _e2900))) / vec3(max(_e2904, 0.0001f)));
            let _e2909 = outA;
            a_1 = _e2909;
        }
    }
    let _e2913 = dr_decalUnmasked_frag_global.uMin;
    let _e2914 = e;
    let _e2916 = dr_decalUnmasked_frag_vLocal_1;
    let _e2918 = dr_decalUnmasked_frag_vLocal_1;
    let _e2919 = dr_decalUnmasked_frag_global.uMax;
    let _e2920 = e;
    inR = (step((_e2913 - _e2914), _e2916) * step(_e2918, (_e2919 + _e2920)));
    let _e2925 = a_1;
    let _e2926 = inR;
    let _e2928 = inR;
    a_1 = (_e2925 * (_e2926.x * _e2928.y));
    let _e2932 = col;
    let _e2933 = a_1;
    let _e2934 = dr_decalUnmasked_frag_global.uAlpha;
    dr_decalUnmasked_frag_drColor = vec4<f32>(_e2932.x, _e2932.y, _e2932.z, (_e2933 * _e2934));
    return;
}

fn dr_decalUnmasked_frag_main(vLocal: vec2<f32>, vGroundXZ: vec2<f32>) -> dr_decalUnmasked_frag_FragmentOutput {
    dr_decalUnmasked_frag_vLocal_1 = vLocal;
    dr_decalUnmasked_frag_vGroundXZ_1 = vGroundXZ;
    dr_decalUnmasked_frag_main_1();
    let _e63 = dr_decalUnmasked_frag_drColor;
    return dr_decalUnmasked_frag_FragmentOutput(_e63);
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
`}},"1toj6xs.1cncz5p":{name:"glyph",vertex:{uniforms:[{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"iPos",type:"vec3"},{name:"iCol",type:"vec4"},{name:"iMisc",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vUv",type:"vec2",read:"dr_glyph_vertResult.dr_glyph_vert_vUv"},{name:"vCol",type:"vec4",read:"dr_glyph_vertResult.dr_glyph_vert_vCol"}],wgsl:`fn dr_glyph_vert(arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_iPos: vec3f, in_iCol: vec4f, in_iMisc: vec4f, in_position: vec3f) -> vec4f {
dr_glyph_vert_global = dr_glyph_vert_DrInputs(arg_viewMatrix, arg_projectionMatrix);
dr_glyph_vertResult = dr_glyph_vert_main(in_iPos, in_iCol, in_iMisc, in_position);
return dr_glyph_vertResult.dr_glyph_vert_gl_Position;
}
var<private> dr_glyph_vertResult: dr_glyph_vert_VertexOutput;
struct dr_glyph_vert_DrInputs {
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_glyph_vert_VertexOutput {
    dr_glyph_vert_vUv: vec2<f32>,
    dr_glyph_vert_vCol: vec4<f32>,
    dr_glyph_vert_gl_Position: vec4<f32>,
}

var<private> dr_glyph_vert_iPos_1: vec3<f32>;
var<private> dr_glyph_vert_iCol_1: vec4<f32>;
var<private> dr_glyph_vert_iMisc_1: vec4<f32>;
var<private> dr_glyph_vert_position_1: vec3<f32>;
var<private> dr_glyph_vert_vUv: vec2<f32>;
var<private> dr_glyph_vert_vCol: vec4<f32>;
var<private> dr_glyph_vert_global: dr_glyph_vert_DrInputs;
var<private> dr_glyph_vert_gl_Position: vec4<f32>;

fn dr_glyph_vert_camRight() -> vec3<f32> {
    let _e14 = dr_glyph_vert_global.viewMatrix[0][0];
    let _e19 = dr_glyph_vert_global.viewMatrix[1][0];
    let _e24 = dr_glyph_vert_global.viewMatrix[2][0];
    return vec3<f32>(_e14, _e19, _e24);
}

fn dr_glyph_vert_camUp() -> vec3<f32> {
    let _e14 = dr_glyph_vert_global.viewMatrix[0][1];
    let _e19 = dr_glyph_vert_global.viewMatrix[1][1];
    let _e24 = dr_glyph_vert_global.viewMatrix[2][1];
    return vec3<f32>(_e14, _e19, _e24);
}

fn dr_glyph_vert_main_1() {
    var c: f32;
    var s: f32;
    var q: vec2<f32>;
    var p: vec3<f32>;
    var cell: vec2<f32>;

    let _e10 = dr_glyph_vert_iMisc_1;
    c = cos(_e10.z);
    let _e14 = dr_glyph_vert_iMisc_1;
    s = sin(_e14.z);
    let _e18 = dr_glyph_vert_position_1;
    let _e20 = c;
    let _e22 = dr_glyph_vert_position_1;
    let _e24 = s;
    let _e27 = dr_glyph_vert_position_1;
    let _e29 = s;
    let _e31 = dr_glyph_vert_position_1;
    let _e33 = c;
    let _e37 = dr_glyph_vert_iMisc_1;
    q = (vec2<f32>(((_e18.x * _e20) - (_e22.y * _e24)), ((_e27.x * _e29) + (_e31.y * _e33))) * _e37.x);
    let _e41 = dr_glyph_vert_iPos_1;
    let _e42 = dr_glyph_vert_camRight();
    let _e43 = q;
    let _e47 = dr_glyph_vert_camUp();
    let _e48 = q;
    p = ((_e41 + (_e42 * _e43.x)) + (_e47 * _e48.y));
    let _e53 = dr_glyph_vert_iMisc_1;
    let _e60 = dr_glyph_vert_iMisc_1;
    cell = vec2<f32>((_e53.y - (floor((_e53.y / 9f)) * 9f)), floor((_e60.y / 9f)));
    let _e67 = cell;
    let _e68 = dr_glyph_vert_position_1;
    let _e73 = dr_glyph_vert_position_1;
    dr_glyph_vert_vUv = ((_e67 + vec2<f32>((_e68.x + 0.5f), (0.5f - _e73.y))) / vec2(9f));
    let _e83 = dr_glyph_vert_vUv;
    dr_glyph_vert_vUv.y = (1f - _e83.y);
    let _e86 = dr_glyph_vert_iCol_1;
    dr_glyph_vert_vCol = _e86;
    let _e88 = dr_glyph_vert_global.projectionMatrix;
    let _e89 = dr_glyph_vert_global.viewMatrix;
    let _e91 = p;
    dr_glyph_vert_gl_Position = ((_e88 * _e89) * vec4<f32>(_e91.x, _e91.y, _e91.z, 1f));
    return;
}

fn dr_glyph_vert_main(iPos: vec3<f32>, iCol: vec4<f32>, iMisc: vec4<f32>, position: vec3<f32>) -> dr_glyph_vert_VertexOutput {
    dr_glyph_vert_iPos_1 = iPos;
    dr_glyph_vert_iCol_1 = iCol;
    dr_glyph_vert_iMisc_1 = iMisc;
    dr_glyph_vert_position_1 = position;
    dr_glyph_vert_main_1();
    let _e25 = dr_glyph_vert_vUv;
    let _e27 = dr_glyph_vert_vCol;
    let _e29 = dr_glyph_vert_gl_Position;
    return dr_glyph_vert_VertexOutput(_e25, _e27, _e29);
}
`},fragment:{uniforms:[],textures:[{name:"uAtlas",type:"sampler2D"}],inputs:[{name:"vUv",type:"vec2"},{name:"vCol",type:"vec4"}],outputs:[],wgsl:`fn dr_glyph_frag(drTex0: texture_2d<f32>, drSampler0: sampler, in_vUv: vec2f, in_vCol: vec4f) -> vec4f {
let drResult = dr_glyph_frag_main(drTex0, drSampler0, in_vUv, in_vCol);
return drResult.dr_glyph_frag_drColor;
}
struct dr_glyph_frag_FragmentOutput {
    dr_glyph_frag_drColor: vec4<f32>,
}

var<private> dr_glyph_frag_vUv_1: vec2<f32>;
var<private> dr_glyph_frag_vCol_1: vec4<f32>;
var<private> dr_glyph_frag_drColor: vec4<f32>;



fn dr_glyph_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var a: f32;

    let _e5 = dr_glyph_frag_vUv_1;
    let _e6 = textureSample(drTex0, drSampler0, _e5);
    let _e8 = dr_glyph_frag_vCol_1;
    a = (_e6.w * _e8.w);
    let _e12 = a;
    if (_e12 < 0.01f) {
        discard;
    }
    let _e15 = dr_glyph_frag_vCol_1;
    let _e16 = _e15.xyz;
    let _e17 = a;
    dr_glyph_frag_drColor = vec4<f32>(_e16.x, _e16.y, _e16.z, _e17);
    return;
}

fn dr_glyph_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vUv: vec2<f32>, vCol: vec4<f32>) -> dr_glyph_frag_FragmentOutput {
    dr_glyph_frag_vUv_1 = vUv;
    dr_glyph_frag_vCol_1 = vCol;
    dr_glyph_frag_main_1(drTex0, drSampler0);
    let _e15 = dr_glyph_frag_drColor;
    return dr_glyph_frag_FragmentOutput(_e15);
}
`}},"hkcfqi.7rw9bd":{name:"contact",vertex:{uniforms:[{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"atSize",type:"vec4"},{name:"frameRowGain",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"cellUV",type:"vec2",read:"dr_contact_vertResult.dr_contact_vert_cellUV"},{name:"gain",type:"float",read:"dr_contact_vertResult.dr_contact_vert_gain"}],wgsl:`fn dr_contact_vert(arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_atSize: vec4f, in_frameRowGain: vec3f, in_position: vec3f) -> vec4f {
dr_contact_vert_global = dr_contact_vert_DrInputs(arg_viewMatrix, arg_projectionMatrix);
dr_contact_vertResult = dr_contact_vert_main(in_atSize, in_frameRowGain, in_position);
return dr_contact_vertResult.dr_contact_vert_gl_Position;
}
var<private> dr_contact_vertResult: dr_contact_vert_VertexOutput;
struct dr_contact_vert_DrInputs {
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_contact_vert_VertexOutput {
    dr_contact_vert_cellUV: vec2<f32>,
    dr_contact_vert_gain: f32,
    dr_contact_vert_gl_Position: vec4<f32>,
}

var<private> dr_contact_vert_atSize_1: vec4<f32>;
var<private> dr_contact_vert_frameRowGain_1: vec3<f32>;
var<private> dr_contact_vert_position_1: vec3<f32>;
var<private> dr_contact_vert_cellUV: vec2<f32>;
var<private> dr_contact_vert_gain: f32;
var<private> dr_contact_vert_global: dr_contact_vert_DrInputs;
var<private> dr_contact_vert_gl_Position: vec4<f32>;

fn dr_contact_vert_main_1() {
    var eye: vec4<f32>;

    let _e9 = dr_contact_vert_global.viewMatrix;
    let _e10 = dr_contact_vert_atSize_1;
    let _e11 = _e10.xyz;
    eye = (_e9 * vec4<f32>(_e11.x, _e11.y, _e11.z, 1f));
    let _e19 = eye;
    let _e21 = eye;
    let _e23 = dr_contact_vert_position_1;
    let _e25 = dr_contact_vert_atSize_1;
    let _e28 = (_e21.xy + (_e23.xy * _e25.w));
    eye.x = _e28.x;
    eye.y = _e28.y;
    let _e34 = dr_contact_vert_global.projectionMatrix;
    let _e35 = eye;
    dr_contact_vert_gl_Position = (_e34 * _e35);
    let _e37 = dr_contact_vert_position_1;
    let _e42 = dr_contact_vert_frameRowGain_1;
    let _e45 = dr_contact_vert_frameRowGain_1;
    dr_contact_vert_cellUV = (((_e37.xy + vec2(0.5f)) + vec2<f32>(_e42.x, (15f - _e45.y))) / vec2<f32>(8f, 16f));
    let _e54 = dr_contact_vert_frameRowGain_1;
    dr_contact_vert_gain = _e54.z;
    return;
}

fn dr_contact_vert_main(atSize: vec4<f32>, frameRowGain: vec3<f32>, position: vec3<f32>) -> dr_contact_vert_VertexOutput {
    dr_contact_vert_atSize_1 = atSize;
    dr_contact_vert_frameRowGain_1 = frameRowGain;
    dr_contact_vert_position_1 = position;
    dr_contact_vert_main_1();
    let _e21 = dr_contact_vert_cellUV;
    let _e23 = dr_contact_vert_gain;
    let _e25 = dr_contact_vert_gl_Position;
    return dr_contact_vert_VertexOutput(_e21, _e23, _e25);
}
`},fragment:{uniforms:[],textures:[{name:"atlas",type:"sampler2D"}],inputs:[{name:"cellUV",type:"vec2"},{name:"gain",type:"float"}],outputs:[],wgsl:`fn dr_contact_frag(drTex0: texture_2d<f32>, drSampler0: sampler, in_cellUV: vec2f, in_gain: f32) -> vec4f {
let drResult = dr_contact_frag_main(drTex0, drSampler0, in_cellUV, in_gain);
return drResult.dr_contact_frag_drColor;
}
struct dr_contact_frag_FragmentOutput {
    dr_contact_frag_drColor: vec4<f32>,
}

var<private> dr_contact_frag_cellUV_1: vec2<f32>;
var<private> dr_contact_frag_gain_1: f32;
var<private> dr_contact_frag_drColor: vec4<f32>;



fn dr_contact_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var c: vec3<f32>;
    var peak: f32;

    let _e5 = dr_contact_frag_cellUV_1;
    let _e6 = textureSample(drTex0, drSampler0, _e5);
    c = _e6.xyz;
    let _e9 = c;
    let _e11 = c;
    let _e13 = c;
    peak = max(_e9.x, max(_e11.y, _e13.z));
    let _e18 = c;
    let _e22 = peak;
    c = (_e18 * (1.35f + (0.48f / (0.18f + sqrt(_e22)))));
    let _e28 = c;
    let _e29 = dr_contact_frag_gain_1;
    dr_contact_frag_drColor = vec4<f32>(_e28.x, _e28.y, _e28.z, _e29);
    return;
}

fn dr_contact_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, cellUV: vec2<f32>, gain: f32) -> dr_contact_frag_FragmentOutput {
    dr_contact_frag_cellUV_1 = cellUV;
    dr_contact_frag_gain_1 = gain;
    dr_contact_frag_main_1(drTex0, drSampler0);
    let _e15 = dr_contact_frag_drColor;
    return dr_contact_frag_FragmentOutput(_e15);
}
`}},"10c06kq.xdyrvq.WARD_PASS.1":{name:"ward",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uBulge",type:"float"},{name:"uFlare",type:"float"},{name:"uThrob",type:"float"},{name:"uWobble",type:"float"},{name:"uSwirl",type:"float"},{name:"uSpin",type:"float"},{name:"uSeed",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_ward_vertResult.dr_ward_vert_vUv"},{name:"vWorld",type:"vec3",read:"dr_ward_vertResult.dr_ward_vert_vWorld"},{name:"vNormalW",type:"vec3",read:"dr_ward_vertResult.dr_ward_vert_vNormalW"},{name:"vViewDir",type:"vec3",read:"dr_ward_vertResult.dr_ward_vert_vViewDir"},{name:"vViewZ",type:"float",read:"dr_ward_vertResult.dr_ward_vert_vViewZ"}],wgsl:`fn dr_ward_vert(arg_uTime: f32, arg_uBulge: f32, arg_uFlare: f32, arg_uThrob: f32, arg_uWobble: f32, arg_uSwirl: f32, arg_uSpin: f32, arg_uSeed: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_ward_vert_global = dr_ward_vert_DrInputs(arg_uTime, arg_uBulge, arg_uFlare, arg_uThrob, arg_uWobble, arg_uSwirl, arg_uSpin, arg_uSeed, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_ward_vertResult = dr_ward_vert_main(in_position, in_uv);
return dr_ward_vertResult.dr_ward_vert_gl_Position;
}
var<private> dr_ward_vertResult: dr_ward_vert_VertexOutput;
struct dr_ward_vert_DrInputs {
    uTime: f32,
    uBulge: f32,
    uFlare: f32,
    uThrob: f32,
    uWobble: f32,
    uSwirl: f32,
    uSpin: f32,
    uSeed: f32,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_ward_vert_VertexOutput {
    dr_ward_vert_vUv: vec2<f32>,
    dr_ward_vert_vWorld: vec3<f32>,
    dr_ward_vert_vNormalW: vec3<f32>,
    dr_ward_vert_vViewDir: vec3<f32>,
    dr_ward_vert_vViewZ: f32,
    dr_ward_vert_gl_Position: vec4<f32>,
}

var<private> dr_ward_vert_position_1: vec3<f32>;
var<private> dr_ward_vert_uv_1: vec2<f32>;
var<private> dr_ward_vert_vUv: vec2<f32>;
var<private> dr_ward_vert_vWorld: vec3<f32>;
var<private> dr_ward_vert_vNormalW: vec3<f32>;
var<private> dr_ward_vert_vViewDir: vec3<f32>;
var<private> dr_ward_vert_vViewZ: f32;
var<private> dr_ward_vert_global: dr_ward_vert_DrInputs;
var<private> dr_ward_vert_gl_Position: vec4<f32>;

fn dr_ward_vert_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e33 = x_1;
    let _e34 = x_1;
    return (_e33 - (floor((_e34 * 0.0034602077f)) * 289f));
}

fn dr_ward_vert_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e33 = x_3;
    let _e34 = x_3;
    return (_e33 - (floor((_e34 * 0.0034602077f)) * 289f));
}

fn dr_ward_vert_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e33 = x_5;
    let _e39 = x_5;
    let _e41 = dr_ward_vert_mod289v4_((((_e33 * 34f) + vec4(1f)) * _e39));
    return _e41;
}

fn dr_ward_vert_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e35 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e35));
}

fn dr_ward_vert_hash11_(p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e33 = p_1;
    p_1 = fract((_e33 * 0.1031f));
    let _e37 = p_1;
    let _e38 = p_1;
    p_1 = (_e37 * (_e38 + 33.33f));
    let _e42 = p_1;
    let _e43 = p_1;
    let _e44 = p_1;
    p_1 = (_e42 * (_e43 + _e44));
    let _e47 = p_1;
    return fract(_e47);
}

fn dr_ward_vert_hash21_(p_2: f32) -> vec2<f32> {
    var p_3: f32;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e33 = p_3;
    p3_ = fract((vec3(_e33) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e42 = p3_;
    let _e43 = p3_;
    let _e44 = p3_;
    p3_ = (_e42 + vec3(dot(_e43, (_e44.yzx + vec3(33.33f)))));
    let _e52 = p3_;
    let _e54 = p3_;
    let _e57 = p3_;
    return fract(((_e52.xx + _e54.yz) * _e57.zy));
}

fn dr_ward_vert_hash31_(p_4: f32) -> vec3<f32> {
    var p_5: f32;
    var p3_1: vec3<f32>;

    p_5 = p_4;
    let _e33 = p_5;
    p3_1 = fract((vec3(_e33) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e42 = p3_1;
    let _e43 = p3_1;
    let _e44 = p3_1;
    p3_1 = (_e42 + vec3(dot(_e43, (_e44.yxz + vec3(33.33f)))));
    let _e52 = p3_1;
    let _e54 = p3_1;
    let _e57 = p3_1;
    return fract(((_e52.xxy + _e54.yzz) * _e57.zyx));
}

fn dr_ward_vert_hash13_(p3_2: vec3<f32>) -> f32 {
    var p3_3: vec3<f32>;

    p3_3 = p3_2;
    let _e33 = p3_3;
    p3_3 = fract((_e33 * 0.1031f));
    let _e37 = p3_3;
    let _e38 = p3_3;
    let _e39 = p3_3;
    p3_3 = (_e37 + vec3(dot(_e38, (_e39.zyx + vec3(31.32f)))));
    let _e47 = p3_3;
    let _e49 = p3_3;
    let _e52 = p3_3;
    return fract(((_e47.x + _e49.y) * _e52.z));
}

fn dr_ward_vert_snoise(v: vec3<f32>) -> f32 {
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
    var p_6: vec4<f32>;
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
    var p3_4: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e47 = v_1;
    let _e48 = v_1;
    let _e49 = C;
    i = floor((_e47 + vec3(dot(_e48, _e49.yyy))));
    let _e56 = v_1;
    let _e57 = i;
    let _e59 = i;
    let _e60 = C;
    x0_ = ((_e56 - _e57) + vec3(dot(_e59, _e60.xxx)));
    let _e66 = x0_;
    let _e68 = x0_;
    g = step(_e66.yzx, _e68.xyz);
    let _e73 = g;
    l = (vec3(1f) - _e73);
    let _e77 = g;
    let _e79 = l;
    i1_ = min(_e77.xyz, _e79.zxy);
    let _e83 = g;
    let _e85 = l;
    i2_ = max(_e83.xyz, _e85.zxy);
    let _e89 = x0_;
    let _e90 = i1_;
    let _e92 = C;
    x1_ = ((_e89 - _e90) + _e92.xxx);
    let _e96 = x0_;
    let _e97 = i2_;
    let _e99 = C;
    x2_ = ((_e96 - _e97) + _e99.yyy);
    let _e103 = x0_;
    let _e104 = D;
    x3_ = (_e103 - _e104.yyy);
    let _e108 = i;
    let _e109 = dr_ward_vert_mod289v3_(_e108);
    i = _e109;
    let _e110 = i;
    let _e113 = i1_;
    let _e115 = i2_;
    let _e121 = dr_ward_vert_permute289_((vec4(_e110.z) + vec4<f32>(0f, _e113.z, _e115.z, 1f)));
    let _e122 = i;
    let _e127 = i1_;
    let _e129 = i2_;
    let _e134 = dr_ward_vert_permute289_(((_e121 + vec4(_e122.y)) + vec4<f32>(0f, _e127.y, _e129.y, 1f)));
    let _e135 = i;
    let _e140 = i1_;
    let _e142 = i2_;
    let _e147 = dr_ward_vert_permute289_(((_e134 + vec4(_e135.x)) + vec4<f32>(0f, _e140.x, _e142.x, 1f)));
    p_6 = _e147;
    let _e151 = n;
    let _e152 = D;
    let _e155 = D;
    ns = ((_e151 * _e152.wyz) - _e155.xzx);
    let _e159 = p_6;
    let _e161 = p_6;
    let _e162 = ns;
    let _e165 = ns;
    j = (_e159 - (49f * floor(((_e161 * _e162.z) * _e165.z))));
    let _e172 = j;
    let _e173 = ns;
    x_6 = floor((_e172 * _e173.z));
    let _e178 = j;
    let _e180 = x_6;
    y = floor((_e178 - (7f * _e180)));
    let _e185 = x_6;
    let _e186 = ns;
    let _e189 = ns;
    x_7 = ((_e185 * _e186.x) + _e189.yyyy);
    let _e193 = y;
    let _e194 = ns;
    let _e197 = ns;
    y_1 = ((_e193 * _e194.x) + _e197.yyyy);
    let _e202 = x_7;
    let _e206 = y_1;
    h = ((vec4(1f) - abs(_e202)) - abs(_e206));
    let _e210 = x_7;
    let _e211 = _e210.xy;
    let _e212 = y_1;
    let _e213 = _e212.xy;
    b0_ = vec4<f32>(_e211.x, _e211.y, _e213.x, _e213.y);
    let _e220 = x_7;
    let _e221 = _e220.zw;
    let _e222 = y_1;
    let _e223 = _e222.zw;
    b1_ = vec4<f32>(_e221.x, _e221.y, _e223.x, _e223.y);
    let _e230 = b0_;
    s0_ = ((floor(_e230) * 2f) + vec4(1f));
    let _e238 = b1_;
    s1_ = ((floor(_e238) * 2f) + vec4(1f));
    let _e246 = h;
    sh = -(step(_e246, vec4(0f)));
    let _e252 = b0_;
    let _e254 = s0_;
    let _e256 = sh;
    a0_ = (_e252.xzyw + (_e254.xzyw * _e256.xxyy));
    let _e261 = b1_;
    let _e263 = s1_;
    let _e265 = sh;
    a1_ = (_e261.xzyw + (_e263.xzyw * _e265.zzww));
    let _e270 = a0_;
    let _e271 = _e270.xy;
    let _e272 = h;
    p0_ = vec3<f32>(_e271.x, _e271.y, _e272.x);
    let _e278 = a0_;
    let _e279 = _e278.zw;
    let _e280 = h;
    p1_ = vec3<f32>(_e279.x, _e279.y, _e280.y);
    let _e286 = a1_;
    let _e287 = _e286.xy;
    let _e288 = h;
    p2_ = vec3<f32>(_e287.x, _e287.y, _e288.z);
    let _e294 = a1_;
    let _e295 = _e294.zw;
    let _e296 = h;
    p3_4 = vec3<f32>(_e295.x, _e295.y, _e296.w);
    let _e302 = p0_;
    let _e303 = p0_;
    let _e305 = p1_;
    let _e306 = p1_;
    let _e308 = p2_;
    let _e309 = p2_;
    let _e311 = p3_4;
    let _e312 = p3_4;
    let _e315 = dr_ward_vert_taylorInvSqrt4_(vec4<f32>(dot(_e302, _e303), dot(_e305, _e306), dot(_e308, _e309), dot(_e311, _e312)));
    norm = _e315;
    let _e317 = p0_;
    let _e318 = norm;
    p0_ = (_e317 * _e318.x);
    let _e321 = p1_;
    let _e322 = norm;
    p1_ = (_e321 * _e322.y);
    let _e325 = p2_;
    let _e326 = norm;
    p2_ = (_e325 * _e326.z);
    let _e329 = p3_4;
    let _e330 = norm;
    p3_4 = (_e329 * _e330.w);
    let _e334 = x0_;
    let _e335 = x0_;
    let _e337 = x1_;
    let _e338 = x1_;
    let _e340 = x2_;
    let _e341 = x2_;
    let _e343 = x3_;
    let _e344 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e334, _e335), dot(_e337, _e338), dot(_e340, _e341), dot(_e343, _e344))), vec4(0f));
    let _e353 = m;
    let _e354 = m;
    m = (_e353 * _e354);
    let _e357 = m;
    let _e358 = m;
    let _e360 = p0_;
    let _e361 = x0_;
    let _e363 = p1_;
    let _e364 = x1_;
    let _e366 = p2_;
    let _e367 = x2_;
    let _e369 = p3_4;
    let _e370 = x3_;
    return (42f * dot((_e357 * _e358), vec4<f32>(dot(_e360, _e361), dot(_e363, _e364), dot(_e366, _e367), dot(_e369, _e370))));
}

fn dr_ward_vert_snoise01_(p_7: vec3<f32>) -> f32 {
    var p_8: vec3<f32>;

    p_8 = p_7;
    let _e33 = p_8;
    let _e34 = dr_ward_vert_snoise(_e33);
    return ((_e34 * 0.5f) + 0.5f);
}

fn dr_ward_vert_fbm3_(p_9: vec3<f32>) -> f32 {
    var p_10: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_10 = p_9;
    loop {
        let _e39 = i_1;
        if !((_e39 < 3i)) {
            break;
        }
        {
            let _e46 = v_2;
            let _e47 = a;
            let _e48 = p_10;
            let _e49 = dr_ward_vert_snoise(_e48);
            v_2 = (_e46 + (_e47 * _e49));
            let _e52 = p_10;
            p_10 = (_e52 * 2.02f);
            let _e55 = a;
            a = (_e55 * 0.5f);
        }
        continuing {
            let _e43 = i_1;
            i_1 = (_e43 + 1i);
        }
    }
    let _e58 = v_2;
    return _e58;
}

fn dr_ward_vert_fbm4_(p_11: vec3<f32>) -> f32 {
    var p_12: vec3<f32>;
    var v_3: f32 = 0f;
    var a_1: f32 = 0.5f;
    var i_2: i32 = 0i;

    p_12 = p_11;
    loop {
        let _e39 = i_2;
        if !((_e39 < 4i)) {
            break;
        }
        {
            let _e46 = v_3;
            let _e47 = a_1;
            let _e48 = p_12;
            let _e49 = dr_ward_vert_snoise(_e48);
            v_3 = (_e46 + (_e47 * _e49));
            let _e52 = p_12;
            p_12 = ((_e52 * 2.03f) + vec3<f32>(17.3f, 5.1f, 9.7f));
            let _e60 = a_1;
            a_1 = (_e60 * 0.5f);
        }
        continuing {
            let _e43 = i_2;
            i_2 = (_e43 + 1i);
        }
    }
    let _e63 = v_3;
    return _e63;
}

fn dr_ward_vert_ridged(p_13: vec3<f32>, unusedOctaves: i32) -> f32 {
    var p_14: vec3<f32>;
    var unusedOctaves_1: i32;
    var v_4: f32 = 0f;
    var a_2: f32 = 0.5f;
    var i_3: i32 = 0i;

    p_14 = p_13;
    unusedOctaves_1 = unusedOctaves;
    loop {
        let _e41 = i_3;
        if !((_e41 < 4i)) {
            break;
        }
        {
            let _e48 = v_4;
            let _e49 = a_2;
            let _e51 = p_14;
            let _e52 = dr_ward_vert_snoise(_e51);
            v_4 = (_e48 + (_e49 * (1f - abs(_e52))));
            let _e57 = p_14;
            p_14 = (_e57 * 2.06f);
            let _e60 = a_2;
            a_2 = (_e60 * 0.5f);
        }
        continuing {
            let _e45 = i_3;
            i_3 = (_e45 + 1i);
        }
    }
    let _e63 = v_4;
    return _e63;
}

fn dr_ward_vert_curlNoise(p_15: vec3<f32>) -> vec3<f32> {
    var p_16: vec3<f32>;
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

    p_16 = p_15;
    let _e35 = e;
    dx = vec3<f32>(_e35, 0f, 0f);
    let _e41 = e;
    dy = vec3<f32>(0f, _e41, 0f);
    let _e47 = e;
    dz = vec3<f32>(0f, 0f, _e47);
    let _e50 = p_16;
    let _e51 = dx;
    let _e53 = dr_ward_vert_snoise((_e50 - _e51));
    x0_1 = _e53;
    let _e55 = p_16;
    let _e56 = dx;
    let _e58 = dr_ward_vert_snoise((_e55 + _e56));
    x1_1 = _e58;
    let _e60 = p_16;
    let _e61 = dy;
    let _e63 = dr_ward_vert_snoise((_e60 - _e61));
    y0_ = _e63;
    let _e65 = p_16;
    let _e66 = dy;
    let _e68 = dr_ward_vert_snoise((_e65 + _e66));
    y1_ = _e68;
    let _e70 = p_16;
    let _e71 = dz;
    let _e73 = dr_ward_vert_snoise((_e70 - _e71));
    z0_ = _e73;
    let _e75 = p_16;
    let _e76 = dz;
    let _e78 = dr_ward_vert_snoise((_e75 + _e76));
    z1_ = _e78;
    let _e80 = p_16;
    pb = (_e80 + vec3<f32>(31.416f, 47.853f, 12.793f));
    let _e87 = pb;
    let _e88 = dx;
    let _e90 = dr_ward_vert_snoise((_e87 - _e88));
    bx0_ = _e90;
    let _e92 = pb;
    let _e93 = dx;
    let _e95 = dr_ward_vert_snoise((_e92 + _e93));
    bx1_ = _e95;
    let _e97 = pb;
    let _e98 = dy;
    let _e100 = dr_ward_vert_snoise((_e97 - _e98));
    by0_ = _e100;
    let _e102 = pb;
    let _e103 = dy;
    let _e105 = dr_ward_vert_snoise((_e102 + _e103));
    by1_ = _e105;
    let _e107 = pb;
    let _e108 = dz;
    let _e110 = dr_ward_vert_snoise((_e107 - _e108));
    bz0_ = _e110;
    let _e112 = pb;
    let _e113 = dz;
    let _e115 = dr_ward_vert_snoise((_e112 + _e113));
    bz1_ = _e115;
    let _e119 = e;
    inv = (1f / (2f * _e119));
    let _e123 = x1_1;
    let _e124 = x0_1;
    let _e126 = y1_;
    let _e127 = y0_;
    let _e129 = z1_;
    let _e130 = z0_;
    let _e133 = inv;
    grad1_ = (vec3<f32>((_e123 - _e124), (_e126 - _e127), (_e129 - _e130)) * _e133);
    let _e136 = bx1_;
    let _e137 = bx0_;
    let _e139 = by1_;
    let _e140 = by0_;
    let _e142 = bz1_;
    let _e143 = bz0_;
    let _e146 = inv;
    grad2_ = (vec3<f32>((_e136 - _e137), (_e139 - _e140), (_e142 - _e143)) * _e146);
    let _e149 = grad1_;
    let _e150 = grad2_;
    return normalize((cross(_e149, _e150) + vec3(0.00001f)));
}

fn dr_ward_vert_voronoi2_(p_17: vec2<f32>) -> vec2<f32> {
    var p_18: vec2<f32>;
    var n_1: vec2<f32>;
    var f: vec2<f32>;
    var minDist: f32 = 8f;
    var id: f32 = 0f;
    var j_1: i32 = -1i;
    var i_4: i32;
    var g_1: vec2<f32>;
    var o: vec2<f32>;
    var r_2: vec2<f32>;
    var d: f32;

    p_18 = p_17;
    let _e33 = p_18;
    n_1 = floor(_e33);
    let _e36 = p_18;
    f = fract(_e36);
    loop {
        let _e46 = j_1;
        if !((_e46 <= 1i)) {
            break;
        }
        {
            i_4 = -1i;
            loop {
                let _e56 = i_4;
                if !((_e56 <= 1i)) {
                    break;
                }
                {
                    let _e63 = i_4;
                    let _e65 = j_1;
                    g_1 = vec2<f32>(f32(_e63), f32(_e65));
                    let _e69 = n_1;
                    let _e70 = g_1;
                    let _e76 = dr_ward_vert_hash21_(dot((_e69 + _e70), vec2<f32>(7.13f, 113.17f)));
                    o = _e76;
                    let _e78 = g_1;
                    let _e79 = o;
                    let _e81 = f;
                    r_2 = ((_e78 + _e79) - _e81);
                    let _e84 = r_2;
                    let _e85 = r_2;
                    d = dot(_e84, _e85);
                    let _e88 = d;
                    let _e89 = minDist;
                    if (_e88 < _e89) {
                        {
                            let _e91 = d;
                            minDist = _e91;
                            let _e92 = n_1;
                            let _e93 = g_1;
                            let _e99 = dr_ward_vert_hash11_(dot((_e92 + _e93), vec2<f32>(31.7f, 57.1f)));
                            id = _e99;
                        }
                    }
                }
                continuing {
                    let _e60 = i_4;
                    i_4 = (_e60 + 1i);
                }
            }
        }
        continuing {
            let _e50 = j_1;
            j_1 = (_e50 + 1i);
        }
    }
    let _e100 = minDist;
    let _e102 = id;
    return vec2<f32>(sqrt(_e100), _e102);
}

fn dr_ward_vert_rot2_(a_3: f32) -> mat2x2<f32> {
    var a_4: f32;
    var s: f32;
    var c: f32;

    a_4 = a_3;
    let _e33 = a_4;
    s = sin(_e33);
    let _e36 = a_4;
    c = cos(_e36);
    let _e39 = c;
    let _e40 = s;
    let _e42 = s;
    let _e43 = c;
    return mat2x2<f32>(vec2<f32>(_e39, -(_e40)), vec2<f32>(_e42, _e43));
}

fn dr_ward_vert_main_1() {
    var up: f32;
    var dir: vec2<f32>;
    var profile: f32;
    var lobe: f32;
    var turn: f32;
    var turned: vec2<f32>;
    var pos: vec3<f32>;
    var world: vec4<f32>;
    var mv: vec4<f32>;

    let _e31 = dr_ward_vert_uv_1;
    dr_ward_vert_vUv = _e31;
    let _e32 = dr_ward_vert_uv_1;
    up = clamp(_e32.y, 0f, 1f);
    let _e38 = dr_ward_vert_position_1;
    dir = normalize((_e38.xz + vec2(0.00001f)));
    let _e46 = dr_ward_vert_global.uBulge;
    let _e47 = up;
    let _e53 = dr_ward_vert_global.uFlare;
    let _e54 = up;
    let _e56 = up;
    let _e59 = dr_ward_vert_global.uThrob;
    profile = (((1f + (_e46 * sin((_e47 * 3.1415927f)))) + ((_e53 * _e54) * _e56)) + _e59);
    let _e62 = dir;
    let _e64 = (_e62 * 1.7f);
    let _e65 = dr_ward_vert_global.uTime;
    let _e68 = dr_ward_vert_global.uSeed;
    let _e73 = dr_ward_vert_snoise(vec3<f32>(_e64.x, _e64.y, ((_e65 * 0.25f) + _e68)));
    lobe = _e73;
    let _e75 = profile;
    let _e76 = lobe;
    let _e77 = dr_ward_vert_global.uWobble;
    let _e81 = up;
    profile = (_e75 + ((_e76 * _e77) * (0.3f + (0.7f * _e81))));
    let _e86 = dr_ward_vert_global.uSwirl;
    let _e87 = up;
    let _e89 = dr_ward_vert_global.uTime;
    let _e90 = dr_ward_vert_global.uSpin;
    turn = ((_e86 * _e87) + ((_e89 * _e90) * 6.283185f));
    let _e96 = turn;
    let _e97 = dr_ward_vert_rot2_(_e96);
    let _e98 = dir;
    turned = (_e97 * _e98);
    let _e101 = turned;
    let _e103 = profile;
    let _e105 = dr_ward_vert_position_1;
    let _e107 = turned;
    let _e109 = profile;
    pos = vec3<f32>((_e101.x * _e103), _e105.y, (_e107.y * _e109));
    let _e113 = dr_ward_vert_global.modelMatrix;
    let _e114 = pos;
    world = (_e113 * vec4<f32>(_e114.x, _e114.y, _e114.z, 1f));
    let _e122 = world;
    dr_ward_vert_vWorld = _e122.xyz;
    let _e124 = dr_ward_vert_global.modelMatrix;
    let _e134 = turned;
    let _e137 = turned;
    dr_ward_vert_vNormalW = normalize((mat3x3<f32>(_e124[0].xyz, _e124[1].xyz, _e124[2].xyz) * vec3<f32>(_e134.x, 0f, _e137.y)));
    let _e142 = dr_ward_vert_global.cameraPosition;
    let _e143 = world;
    dr_ward_vert_vViewDir = (_e142 - _e143.xyz);
    let _e146 = dr_ward_vert_global.viewMatrix;
    let _e147 = world;
    mv = (_e146 * _e147);
    let _e150 = mv;
    dr_ward_vert_vViewZ = _e150.z;
    let _e153 = dr_ward_vert_global.projectionMatrix;
    let _e154 = mv;
    dr_ward_vert_gl_Position = (_e153 * _e154);
    return;
}

fn dr_ward_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_ward_vert_VertexOutput {
    dr_ward_vert_position_1 = position;
    dr_ward_vert_uv_1 = uv;
    dr_ward_vert_main_1();
    let _e43 = dr_ward_vert_vUv;
    let _e45 = dr_ward_vert_vWorld;
    let _e47 = dr_ward_vert_vNormalW;
    let _e49 = dr_ward_vert_vViewDir;
    let _e51 = dr_ward_vert_vViewZ;
    let _e53 = dr_ward_vert_gl_Position;
    return dr_ward_vert_VertexOutput(_e43, _e45, _e47, _e49, _e51, _e53);
}
`},fragment:{uniforms:[{name:"uTime",type:"float"},{name:"uDensity",type:"float"},{name:"uFresnel",type:"float"},{name:"uFresnelGain",type:"float"},{name:"uRimTop",type:"float"},{name:"uRimBase",type:"float"},{name:"uRimGlow",type:"float"},{name:"uFlowScale",type:"float"},{name:"uFlowStretch",type:"float"},{name:"uFlowSpeed",type:"float"},{name:"uFlowSharp",type:"float"},{name:"uFlowGain",type:"float"},{name:"uWarp",type:"float"},{name:"uCells",type:"float"},{name:"uCellScale",type:"float"},{name:"uBands",type:"float"},{name:"uBandSpeed",type:"float"},{name:"uBandWidth",type:"float"},{name:"uCrest",type:"float"},{name:"uRise",type:"float"},{name:"uDissolve",type:"float"},{name:"uDissolveEdge",type:"float"},{name:"uBeat",type:"float"},{name:"uSoftFade",type:"float"},{name:"uSeed",type:"float"},{name:"uFade",type:"float"},{name:"uOpacity",type:"float"},{name:"uGlow",type:"float"},{name:"uColorMembrane",type:"vec3"},{name:"uColorFlow",type:"vec3"},{name:"uColorRim",type:"vec3"},{name:"uColorDeep",type:"vec3"},{name:"uGlobalGlow",type:"float"},{name:"uResolution",type:"vec2"},{name:"uCameraNear",type:"float"},{name:"uCameraFar",type:"float"}],textures:[{name:"uSceneDepth",type:"sampler2D"}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vUv",type:"vec2"},{name:"vWorld",type:"vec3"},{name:"vNormalW",type:"vec3"},{name:"vViewDir",type:"vec3"},{name:"vViewZ",type:"float"}],outputs:[],wgsl:`fn dr_ward_frag(arg_uTime: f32, arg_uDensity: f32, arg_uFresnel: f32, arg_uFresnelGain: f32, arg_uRimTop: f32, arg_uRimBase: f32, arg_uRimGlow: f32, arg_uFlowScale: f32, arg_uFlowStretch: f32, arg_uFlowSpeed: f32, arg_uFlowSharp: f32, arg_uFlowGain: f32, arg_uWarp: f32, arg_uCells: f32, arg_uCellScale: f32, arg_uBands: f32, arg_uBandSpeed: f32, arg_uBandWidth: f32, arg_uCrest: f32, arg_uRise: f32, arg_uDissolve: f32, arg_uDissolveEdge: f32, arg_uBeat: f32, arg_uSoftFade: f32, arg_uSeed: f32, arg_uFade: f32, arg_uOpacity: f32, arg_uGlow: f32, arg_uColorMembrane: vec3f, arg_uColorFlow: vec3f, arg_uColorRim: vec3f, arg_uColorDeep: vec3f, arg_uGlobalGlow: f32, arg_uResolution: vec2f, arg_uCameraNear: f32, arg_uCameraFar: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_drWindowXY: vec2f, in_vUv: vec2f, in_vWorld: vec3f, in_vNormalW: vec3f, in_vViewDir: vec3f, in_vViewZ: f32) -> vec4f {
dr_ward_frag_global = dr_ward_frag_DrInputs(arg_uTime, arg_uDensity, arg_uFresnel, arg_uFresnelGain, arg_uRimTop, arg_uRimBase, arg_uRimGlow, arg_uFlowScale, arg_uFlowStretch, arg_uFlowSpeed, arg_uFlowSharp, arg_uFlowGain, arg_uWarp, arg_uCells, arg_uCellScale, arg_uBands, arg_uBandSpeed, arg_uBandWidth, arg_uCrest, arg_uRise, arg_uDissolve, arg_uDissolveEdge, arg_uBeat, arg_uSoftFade, arg_uSeed, arg_uFade, arg_uOpacity, arg_uGlow, arg_uColorMembrane, arg_uColorFlow, arg_uColorRim, arg_uColorDeep, arg_uGlobalGlow, arg_uResolution, arg_uCameraNear, arg_uCameraFar);
let drResult = dr_ward_frag_main(drTex0, drSampler0, in_drWindowXY, in_vUv, in_vWorld, in_vNormalW, in_vViewDir, in_vViewZ);
return drResult.dr_ward_frag_drColor;
}
struct dr_ward_frag_DrInputs {
    uTime: f32,
    uDensity: f32,
    uFresnel: f32,
    uFresnelGain: f32,
    uRimTop: f32,
    uRimBase: f32,
    uRimGlow: f32,
    uFlowScale: f32,
    uFlowStretch: f32,
    uFlowSpeed: f32,
    uFlowSharp: f32,
    uFlowGain: f32,
    uWarp: f32,
    uCells: f32,
    uCellScale: f32,
    uBands: f32,
    uBandSpeed: f32,
    uBandWidth: f32,
    uCrest: f32,
    uRise: f32,
    uDissolve: f32,
    uDissolveEdge: f32,
    uBeat: f32,
    uSoftFade: f32,
    uSeed: f32,
    uFade: f32,
    uOpacity: f32,
    uGlow: f32,
    uColorMembrane: vec3<f32>,
    uColorFlow: vec3<f32>,
    uColorRim: vec3<f32>,
    uColorDeep: vec3<f32>,
    uGlobalGlow: f32,
    uResolution: vec2<f32>,
    uCameraNear: f32,
    uCameraFar: f32,
}

struct dr_ward_frag_FragmentOutput {
    dr_ward_frag_drColor: vec4<f32>,
}

const dr_ward_frag_PackUpscale: f32 = 1.0039216f;
const dr_ward_frag_UnpackDownscale: f32 = 0.99609375f;
const dr_ward_frag_ShiftRight8_: f32 = 0.00390625f;
const dr_ward_frag_Inv255_: f32 = 0.003921569f;
const dr_ward_frag_PackFactors: vec4<f32> = vec4<f32>(1f, 256f, 65536f, 16777216f);
const dr_ward_frag_UnpackFactors2_: vec2<f32> = vec2<f32>(0.99609375f, 0.00390625f);
const dr_ward_frag_UnpackFactors3_: vec3<f32> = vec3<f32>(0.99609375f, 0.0038909912f, 0.000015258789f);
const dr_ward_frag_UnpackFactors4_: vec4<f32> = vec4<f32>(0.99609375f, 0.0038909912f, 0.000015199184f, 0.000000059604645f);

var<private> dr_ward_frag_drWindowXY_1: vec2<f32>;
var<private> dr_ward_frag_vUv_1: vec2<f32>;
var<private> dr_ward_frag_vWorld_1: vec3<f32>;
var<private> dr_ward_frag_vNormalW_1: vec3<f32>;
var<private> dr_ward_frag_vViewDir_1: vec3<f32>;
var<private> dr_ward_frag_vViewZ_1: f32;
var<private> dr_ward_frag_drColor: vec4<f32>;
var<private> dr_ward_frag_global: dr_ward_frag_DrInputs;



fn dr_ward_frag_drSplitFraction(drTex0: texture_2d<f32>, drSampler0: sampler, value: f32, whole: ptr<function, f32>) -> f32 {
    var value_1: f32;

    value_1 = value;
    let _e84 = value_1;
    (*whole) = trunc(_e84);
    let _e86 = value_1;
    let _e87 = (*whole);
    return (_e86 - _e87);
}

fn dr_ward_frag_mod289v3_(drTex0: texture_2d<f32>, drSampler0: sampler, x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e83 = x_1;
    let _e84 = x_1;
    return (_e83 - (floor((_e84 * 0.0034602077f)) * 289f));
}

fn dr_ward_frag_mod289v4_(drTex0: texture_2d<f32>, drSampler0: sampler, x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e83 = x_3;
    let _e84 = x_3;
    return (_e83 - (floor((_e84 * 0.0034602077f)) * 289f));
}

fn dr_ward_frag_permute289_(drTex0: texture_2d<f32>, drSampler0: sampler, x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e83 = x_5;
    let _e89 = x_5;
    let _e91 = dr_ward_frag_mod289v4_(drTex0, drSampler0, (((_e83 * 34f) + vec4(1f)) * _e89));
    return _e91;
}

fn dr_ward_frag_taylorInvSqrt4_(drTex0: texture_2d<f32>, drSampler0: sampler, r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e85 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e85));
}

fn dr_ward_frag_hash11_(drTex0: texture_2d<f32>, drSampler0: sampler, p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e83 = p_1;
    p_1 = fract((_e83 * 0.1031f));
    let _e87 = p_1;
    let _e88 = p_1;
    p_1 = (_e87 * (_e88 + 33.33f));
    let _e92 = p_1;
    let _e93 = p_1;
    let _e94 = p_1;
    p_1 = (_e92 * (_e93 + _e94));
    let _e97 = p_1;
    return fract(_e97);
}

fn dr_ward_frag_hash21_(drTex0: texture_2d<f32>, drSampler0: sampler, p_2: f32) -> vec2<f32> {
    var p_3: f32;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e83 = p_3;
    p3_ = fract((vec3(_e83) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e92 = p3_;
    let _e93 = p3_;
    let _e94 = p3_;
    p3_ = (_e92 + vec3(dot(_e93, (_e94.yzx + vec3(33.33f)))));
    let _e102 = p3_;
    let _e104 = p3_;
    let _e107 = p3_;
    return fract(((_e102.xx + _e104.yz) * _e107.zy));
}

fn dr_ward_frag_hash31_(drTex0: texture_2d<f32>, drSampler0: sampler, p_4: f32) -> vec3<f32> {
    var p_5: f32;
    var p3_1: vec3<f32>;

    p_5 = p_4;
    let _e83 = p_5;
    p3_1 = fract((vec3(_e83) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e92 = p3_1;
    let _e93 = p3_1;
    let _e94 = p3_1;
    p3_1 = (_e92 + vec3(dot(_e93, (_e94.yxz + vec3(33.33f)))));
    let _e102 = p3_1;
    let _e104 = p3_1;
    let _e107 = p3_1;
    return fract(((_e102.xxy + _e104.yzz) * _e107.zyx));
}

fn dr_ward_frag_hash13_(drTex0: texture_2d<f32>, drSampler0: sampler, p3_2: vec3<f32>) -> f32 {
    var p3_3: vec3<f32>;

    p3_3 = p3_2;
    let _e83 = p3_3;
    p3_3 = fract((_e83 * 0.1031f));
    let _e87 = p3_3;
    let _e88 = p3_3;
    let _e89 = p3_3;
    p3_3 = (_e87 + vec3(dot(_e88, (_e89.zyx + vec3(31.32f)))));
    let _e97 = p3_3;
    let _e99 = p3_3;
    let _e102 = p3_3;
    return fract(((_e97.x + _e99.y) * _e102.z));
}

fn dr_ward_frag_snoise(drTex0: texture_2d<f32>, drSampler0: sampler, v: vec3<f32>) -> f32 {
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
    var p_6: vec4<f32>;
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
    var p3_4: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e97 = v_1;
    let _e98 = v_1;
    let _e99 = C;
    i = floor((_e97 + vec3(dot(_e98, _e99.yyy))));
    let _e106 = v_1;
    let _e107 = i;
    let _e109 = i;
    let _e110 = C;
    x0_ = ((_e106 - _e107) + vec3(dot(_e109, _e110.xxx)));
    let _e116 = x0_;
    let _e118 = x0_;
    g = step(_e116.yzx, _e118.xyz);
    let _e123 = g;
    l = (vec3(1f) - _e123);
    let _e127 = g;
    let _e129 = l;
    i1_ = min(_e127.xyz, _e129.zxy);
    let _e133 = g;
    let _e135 = l;
    i2_ = max(_e133.xyz, _e135.zxy);
    let _e139 = x0_;
    let _e140 = i1_;
    let _e142 = C;
    x1_ = ((_e139 - _e140) + _e142.xxx);
    let _e146 = x0_;
    let _e147 = i2_;
    let _e149 = C;
    x2_ = ((_e146 - _e147) + _e149.yyy);
    let _e153 = x0_;
    let _e154 = D;
    x3_ = (_e153 - _e154.yyy);
    let _e158 = i;
    let _e159 = dr_ward_frag_mod289v3_(drTex0, drSampler0, _e158);
    i = _e159;
    let _e160 = i;
    let _e163 = i1_;
    let _e165 = i2_;
    let _e171 = dr_ward_frag_permute289_(drTex0, drSampler0, (vec4(_e160.z) + vec4<f32>(0f, _e163.z, _e165.z, 1f)));
    let _e172 = i;
    let _e177 = i1_;
    let _e179 = i2_;
    let _e184 = dr_ward_frag_permute289_(drTex0, drSampler0, ((_e171 + vec4(_e172.y)) + vec4<f32>(0f, _e177.y, _e179.y, 1f)));
    let _e185 = i;
    let _e190 = i1_;
    let _e192 = i2_;
    let _e197 = dr_ward_frag_permute289_(drTex0, drSampler0, ((_e184 + vec4(_e185.x)) + vec4<f32>(0f, _e190.x, _e192.x, 1f)));
    p_6 = _e197;
    let _e201 = n;
    let _e202 = D;
    let _e205 = D;
    ns = ((_e201 * _e202.wyz) - _e205.xzx);
    let _e209 = p_6;
    let _e211 = p_6;
    let _e212 = ns;
    let _e215 = ns;
    j = (_e209 - (49f * floor(((_e211 * _e212.z) * _e215.z))));
    let _e222 = j;
    let _e223 = ns;
    x_6 = floor((_e222 * _e223.z));
    let _e228 = j;
    let _e230 = x_6;
    y = floor((_e228 - (7f * _e230)));
    let _e235 = x_6;
    let _e236 = ns;
    let _e239 = ns;
    x_7 = ((_e235 * _e236.x) + _e239.yyyy);
    let _e243 = y;
    let _e244 = ns;
    let _e247 = ns;
    y_1 = ((_e243 * _e244.x) + _e247.yyyy);
    let _e252 = x_7;
    let _e256 = y_1;
    h = ((vec4(1f) - abs(_e252)) - abs(_e256));
    let _e260 = x_7;
    let _e261 = _e260.xy;
    let _e262 = y_1;
    let _e263 = _e262.xy;
    b0_ = vec4<f32>(_e261.x, _e261.y, _e263.x, _e263.y);
    let _e270 = x_7;
    let _e271 = _e270.zw;
    let _e272 = y_1;
    let _e273 = _e272.zw;
    b1_ = vec4<f32>(_e271.x, _e271.y, _e273.x, _e273.y);
    let _e280 = b0_;
    s0_ = ((floor(_e280) * 2f) + vec4(1f));
    let _e288 = b1_;
    s1_ = ((floor(_e288) * 2f) + vec4(1f));
    let _e296 = h;
    sh = -(step(_e296, vec4(0f)));
    let _e302 = b0_;
    let _e304 = s0_;
    let _e306 = sh;
    a0_ = (_e302.xzyw + (_e304.xzyw * _e306.xxyy));
    let _e311 = b1_;
    let _e313 = s1_;
    let _e315 = sh;
    a1_ = (_e311.xzyw + (_e313.xzyw * _e315.zzww));
    let _e320 = a0_;
    let _e321 = _e320.xy;
    let _e322 = h;
    p0_ = vec3<f32>(_e321.x, _e321.y, _e322.x);
    let _e328 = a0_;
    let _e329 = _e328.zw;
    let _e330 = h;
    p1_ = vec3<f32>(_e329.x, _e329.y, _e330.y);
    let _e336 = a1_;
    let _e337 = _e336.xy;
    let _e338 = h;
    p2_ = vec3<f32>(_e337.x, _e337.y, _e338.z);
    let _e344 = a1_;
    let _e345 = _e344.zw;
    let _e346 = h;
    p3_4 = vec3<f32>(_e345.x, _e345.y, _e346.w);
    let _e352 = p0_;
    let _e353 = p0_;
    let _e355 = p1_;
    let _e356 = p1_;
    let _e358 = p2_;
    let _e359 = p2_;
    let _e361 = p3_4;
    let _e362 = p3_4;
    let _e365 = dr_ward_frag_taylorInvSqrt4_(drTex0, drSampler0, vec4<f32>(dot(_e352, _e353), dot(_e355, _e356), dot(_e358, _e359), dot(_e361, _e362)));
    norm = _e365;
    let _e367 = p0_;
    let _e368 = norm;
    p0_ = (_e367 * _e368.x);
    let _e371 = p1_;
    let _e372 = norm;
    p1_ = (_e371 * _e372.y);
    let _e375 = p2_;
    let _e376 = norm;
    p2_ = (_e375 * _e376.z);
    let _e379 = p3_4;
    let _e380 = norm;
    p3_4 = (_e379 * _e380.w);
    let _e384 = x0_;
    let _e385 = x0_;
    let _e387 = x1_;
    let _e388 = x1_;
    let _e390 = x2_;
    let _e391 = x2_;
    let _e393 = x3_;
    let _e394 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e384, _e385), dot(_e387, _e388), dot(_e390, _e391), dot(_e393, _e394))), vec4(0f));
    let _e403 = m;
    let _e404 = m;
    m = (_e403 * _e404);
    let _e407 = m;
    let _e408 = m;
    let _e410 = p0_;
    let _e411 = x0_;
    let _e413 = p1_;
    let _e414 = x1_;
    let _e416 = p2_;
    let _e417 = x2_;
    let _e419 = p3_4;
    let _e420 = x3_;
    return (42f * dot((_e407 * _e408), vec4<f32>(dot(_e410, _e411), dot(_e413, _e414), dot(_e416, _e417), dot(_e419, _e420))));
}

fn dr_ward_frag_snoise01_(drTex0: texture_2d<f32>, drSampler0: sampler, p_7: vec3<f32>) -> f32 {
    var p_8: vec3<f32>;

    p_8 = p_7;
    let _e83 = p_8;
    let _e84 = dr_ward_frag_snoise(drTex0, drSampler0, _e83);
    return ((_e84 * 0.5f) + 0.5f);
}

fn dr_ward_frag_fbm3_(drTex0: texture_2d<f32>, drSampler0: sampler, p_9: vec3<f32>) -> f32 {
    var p_10: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_10 = p_9;
    loop {
        let _e89 = i_1;
        if !((_e89 < 3i)) {
            break;
        }
        {
            let _e96 = v_2;
            let _e97 = a;
            let _e98 = p_10;
            let _e99 = dr_ward_frag_snoise(drTex0, drSampler0, _e98);
            v_2 = (_e96 + (_e97 * _e99));
            let _e102 = p_10;
            p_10 = (_e102 * 2.02f);
            let _e105 = a;
            a = (_e105 * 0.5f);
        }
        continuing {
            let _e93 = i_1;
            i_1 = (_e93 + 1i);
        }
    }
    let _e108 = v_2;
    return _e108;
}

fn dr_ward_frag_fbm4_(drTex0: texture_2d<f32>, drSampler0: sampler, p_11: vec3<f32>) -> f32 {
    var p_12: vec3<f32>;
    var v_3: f32 = 0f;
    var a_1: f32 = 0.5f;
    var i_2: i32 = 0i;

    p_12 = p_11;
    loop {
        let _e89 = i_2;
        if !((_e89 < 4i)) {
            break;
        }
        {
            let _e96 = v_3;
            let _e97 = a_1;
            let _e98 = p_12;
            let _e99 = dr_ward_frag_snoise(drTex0, drSampler0, _e98);
            v_3 = (_e96 + (_e97 * _e99));
            let _e102 = p_12;
            p_12 = ((_e102 * 2.03f) + vec3<f32>(17.3f, 5.1f, 9.7f));
            let _e110 = a_1;
            a_1 = (_e110 * 0.5f);
        }
        continuing {
            let _e93 = i_2;
            i_2 = (_e93 + 1i);
        }
    }
    let _e113 = v_3;
    return _e113;
}

fn dr_ward_frag_ridged(drTex0: texture_2d<f32>, drSampler0: sampler, p_13: vec3<f32>, unusedOctaves: i32) -> f32 {
    var p_14: vec3<f32>;
    var unusedOctaves_1: i32;
    var v_4: f32 = 0f;
    var a_2: f32 = 0.5f;
    var i_3: i32 = 0i;

    p_14 = p_13;
    unusedOctaves_1 = unusedOctaves;
    loop {
        let _e91 = i_3;
        if !((_e91 < 4i)) {
            break;
        }
        {
            let _e98 = v_4;
            let _e99 = a_2;
            let _e101 = p_14;
            let _e102 = dr_ward_frag_snoise(drTex0, drSampler0, _e101);
            v_4 = (_e98 + (_e99 * (1f - abs(_e102))));
            let _e107 = p_14;
            p_14 = (_e107 * 2.06f);
            let _e110 = a_2;
            a_2 = (_e110 * 0.5f);
        }
        continuing {
            let _e95 = i_3;
            i_3 = (_e95 + 1i);
        }
    }
    let _e113 = v_4;
    return _e113;
}

fn dr_ward_frag_curlNoise(drTex0: texture_2d<f32>, drSampler0: sampler, p_15: vec3<f32>) -> vec3<f32> {
    var p_16: vec3<f32>;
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

    p_16 = p_15;
    let _e85 = e;
    dx = vec3<f32>(_e85, 0f, 0f);
    let _e91 = e;
    dy = vec3<f32>(0f, _e91, 0f);
    let _e97 = e;
    dz = vec3<f32>(0f, 0f, _e97);
    let _e100 = p_16;
    let _e101 = dx;
    let _e103 = dr_ward_frag_snoise(drTex0, drSampler0, (_e100 - _e101));
    x0_1 = _e103;
    let _e105 = p_16;
    let _e106 = dx;
    let _e108 = dr_ward_frag_snoise(drTex0, drSampler0, (_e105 + _e106));
    x1_1 = _e108;
    let _e110 = p_16;
    let _e111 = dy;
    let _e113 = dr_ward_frag_snoise(drTex0, drSampler0, (_e110 - _e111));
    y0_ = _e113;
    let _e115 = p_16;
    let _e116 = dy;
    let _e118 = dr_ward_frag_snoise(drTex0, drSampler0, (_e115 + _e116));
    y1_ = _e118;
    let _e120 = p_16;
    let _e121 = dz;
    let _e123 = dr_ward_frag_snoise(drTex0, drSampler0, (_e120 - _e121));
    z0_ = _e123;
    let _e125 = p_16;
    let _e126 = dz;
    let _e128 = dr_ward_frag_snoise(drTex0, drSampler0, (_e125 + _e126));
    z1_ = _e128;
    let _e130 = p_16;
    pb = (_e130 + vec3<f32>(31.416f, 47.853f, 12.793f));
    let _e137 = pb;
    let _e138 = dx;
    let _e140 = dr_ward_frag_snoise(drTex0, drSampler0, (_e137 - _e138));
    bx0_ = _e140;
    let _e142 = pb;
    let _e143 = dx;
    let _e145 = dr_ward_frag_snoise(drTex0, drSampler0, (_e142 + _e143));
    bx1_ = _e145;
    let _e147 = pb;
    let _e148 = dy;
    let _e150 = dr_ward_frag_snoise(drTex0, drSampler0, (_e147 - _e148));
    by0_ = _e150;
    let _e152 = pb;
    let _e153 = dy;
    let _e155 = dr_ward_frag_snoise(drTex0, drSampler0, (_e152 + _e153));
    by1_ = _e155;
    let _e157 = pb;
    let _e158 = dz;
    let _e160 = dr_ward_frag_snoise(drTex0, drSampler0, (_e157 - _e158));
    bz0_ = _e160;
    let _e162 = pb;
    let _e163 = dz;
    let _e165 = dr_ward_frag_snoise(drTex0, drSampler0, (_e162 + _e163));
    bz1_ = _e165;
    let _e169 = e;
    inv = (1f / (2f * _e169));
    let _e173 = x1_1;
    let _e174 = x0_1;
    let _e176 = y1_;
    let _e177 = y0_;
    let _e179 = z1_;
    let _e180 = z0_;
    let _e183 = inv;
    grad1_ = (vec3<f32>((_e173 - _e174), (_e176 - _e177), (_e179 - _e180)) * _e183);
    let _e186 = bx1_;
    let _e187 = bx0_;
    let _e189 = by1_;
    let _e190 = by0_;
    let _e192 = bz1_;
    let _e193 = bz0_;
    let _e196 = inv;
    grad2_ = (vec3<f32>((_e186 - _e187), (_e189 - _e190), (_e192 - _e193)) * _e196);
    let _e199 = grad1_;
    let _e200 = grad2_;
    return normalize((cross(_e199, _e200) + vec3(0.00001f)));
}

fn dr_ward_frag_voronoi2_(drTex0: texture_2d<f32>, drSampler0: sampler, p_17: vec2<f32>) -> vec2<f32> {
    var p_18: vec2<f32>;
    var n_1: vec2<f32>;
    var f: vec2<f32>;
    var minDist: f32 = 8f;
    var id: f32 = 0f;
    var j_1: i32 = -1i;
    var i_4: i32;
    var g_1: vec2<f32>;
    var o: vec2<f32>;
    var r_2: vec2<f32>;
    var d: f32;

    p_18 = p_17;
    let _e83 = p_18;
    n_1 = floor(_e83);
    let _e86 = p_18;
    f = fract(_e86);
    loop {
        let _e96 = j_1;
        if !((_e96 <= 1i)) {
            break;
        }
        {
            i_4 = -1i;
            loop {
                let _e106 = i_4;
                if !((_e106 <= 1i)) {
                    break;
                }
                {
                    let _e113 = i_4;
                    let _e115 = j_1;
                    g_1 = vec2<f32>(f32(_e113), f32(_e115));
                    let _e119 = n_1;
                    let _e120 = g_1;
                    let _e126 = dr_ward_frag_hash21_(drTex0, drSampler0, dot((_e119 + _e120), vec2<f32>(7.13f, 113.17f)));
                    o = _e126;
                    let _e128 = g_1;
                    let _e129 = o;
                    let _e131 = f;
                    r_2 = ((_e128 + _e129) - _e131);
                    let _e134 = r_2;
                    let _e135 = r_2;
                    d = dot(_e134, _e135);
                    let _e138 = d;
                    let _e139 = minDist;
                    if (_e138 < _e139) {
                        {
                            let _e141 = d;
                            minDist = _e141;
                            let _e142 = n_1;
                            let _e143 = g_1;
                            let _e149 = dr_ward_frag_hash11_(drTex0, drSampler0, dot((_e142 + _e143), vec2<f32>(31.7f, 57.1f)));
                            id = _e149;
                        }
                    }
                }
                continuing {
                    let _e110 = i_4;
                    i_4 = (_e110 + 1i);
                }
            }
        }
        continuing {
            let _e100 = j_1;
            j_1 = (_e100 + 1i);
        }
    }
    let _e150 = minDist;
    let _e152 = id;
    return vec2<f32>(sqrt(_e150), _e152);
}

fn dr_ward_frag_rot2_(drTex0: texture_2d<f32>, drSampler0: sampler, a_3: f32) -> mat2x2<f32> {
    var a_4: f32;
    var s: f32;
    var c: f32;

    a_4 = a_3;
    let _e83 = a_4;
    s = sin(_e83);
    let _e86 = a_4;
    c = cos(_e86);
    let _e89 = c;
    let _e90 = s;
    let _e92 = s;
    let _e93 = c;
    return mat2x2<f32>(vec2<f32>(_e89, -(_e90)), vec2<f32>(_e92, _e93));
}

fn dr_ward_frag_packNormalToRGB(drTex0: texture_2d<f32>, drSampler0: sampler, normal: vec3<f32>) -> vec3<f32> {
    var normal_1: vec3<f32>;

    normal_1 = normal;
    let _e83 = normal_1;
    return ((normalize(_e83) * 0.5f) + vec3(0.5f));
}

fn dr_ward_frag_unpackRGBToNormal(drTex0: texture_2d<f32>, drSampler0: sampler, rgb: vec3<f32>) -> vec3<f32> {
    var rgb_1: vec3<f32>;

    rgb_1 = rgb;
    let _e84 = rgb_1;
    return ((2f * _e84.xyz) - vec3(1f));
}

fn dr_ward_frag_packDepthToRGBA(drTex0: texture_2d<f32>, drSampler0: sampler, v_5: f32) -> vec4<f32> {
    var v_6: f32;
    var vuf: f32;
    var af: f32;
    var bf: f32;
    var gf: f32;

    v_6 = v_5;
    let _e91 = v_6;
    if (_e91 <= 0f) {
        return vec4<f32>(0f, 0f, 0f, 0f);
    }
    let _e99 = v_6;
    if (_e99 >= 1f) {
        return vec4<f32>(1f, 1f, 1f, 1f);
    }
    let _e108 = v_6;
    let _e117 = dr_ward_frag_drSplitFraction(drTex0, drSampler0, (_e108 * 16777216f), (&vuf));
    af = _e117;
    let _e119 = vuf;
    let _e123 = dr_ward_frag_drSplitFraction(drTex0, drSampler0, (_e119 * dr_ward_frag_ShiftRight8_), (&vuf));
    bf = _e123;
    let _e125 = vuf;
    let _e129 = dr_ward_frag_drSplitFraction(drTex0, drSampler0, (_e125 * dr_ward_frag_ShiftRight8_), (&vuf));
    gf = _e129;
    let _e131 = vuf;
    let _e133 = gf;
    let _e135 = bf;
    let _e137 = af;
    return vec4<f32>((_e131 * dr_ward_frag_Inv255_), (_e133 * dr_ward_frag_PackUpscale), (_e135 * dr_ward_frag_PackUpscale), _e137);
}

fn dr_ward_frag_packDepthToRGB(drTex0: texture_2d<f32>, drSampler0: sampler, v_7: f32) -> vec3<f32> {
    var v_8: f32;
    var vuf_1: f32;
    var bf_1: f32;
    var gf_1: f32;

    v_8 = v_7;
    let _e91 = v_8;
    if (_e91 <= 0f) {
        return vec3<f32>(0f, 0f, 0f);
    }
    let _e98 = v_8;
    if (_e98 >= 1f) {
        return vec3<f32>(1f, 1f, 1f);
    }
    let _e106 = v_8;
    let _e115 = dr_ward_frag_drSplitFraction(drTex0, drSampler0, (_e106 * 65536f), (&vuf_1));
    bf_1 = _e115;
    let _e117 = vuf_1;
    let _e121 = dr_ward_frag_drSplitFraction(drTex0, drSampler0, (_e117 * dr_ward_frag_ShiftRight8_), (&vuf_1));
    gf_1 = _e121;
    let _e123 = vuf_1;
    let _e125 = gf_1;
    let _e127 = bf_1;
    return vec3<f32>((_e123 * dr_ward_frag_Inv255_), (_e125 * dr_ward_frag_PackUpscale), _e127);
}

fn dr_ward_frag_packDepthToRG(drTex0: texture_2d<f32>, drSampler0: sampler, v_9: f32) -> vec2<f32> {
    var v_10: f32;
    var vuf_2: f32;
    var gf_2: f32;

    v_10 = v_9;
    let _e91 = v_10;
    if (_e91 <= 0f) {
        return vec2<f32>(0f, 0f);
    }
    let _e97 = v_10;
    if (_e97 >= 1f) {
        return vec2<f32>(1f, 1f);
    }
    let _e104 = v_10;
    let _e109 = dr_ward_frag_drSplitFraction(drTex0, drSampler0, (_e104 * 256f), (&vuf_2));
    gf_2 = _e109;
    let _e111 = vuf_2;
    let _e113 = gf_2;
    return vec2<f32>((_e111 * dr_ward_frag_Inv255_), _e113);
}

fn dr_ward_frag_unpackRGBAToDepth(drTex0: texture_2d<f32>, drSampler0: sampler, v_11: vec4<f32>) -> f32 {
    var v_12: vec4<f32>;

    v_12 = v_11;
    let _e91 = v_12;
    return dot(_e91, dr_ward_frag_UnpackFactors4_);
}

fn dr_ward_frag_unpackRGBToDepth(drTex0: texture_2d<f32>, drSampler0: sampler, v_13: vec3<f32>) -> f32 {
    var v_14: vec3<f32>;

    v_14 = v_13;
    let _e91 = v_14;
    return dot(_e91, dr_ward_frag_UnpackFactors3_);
}

fn dr_ward_frag_unpackRGToDepth(drTex0: texture_2d<f32>, drSampler0: sampler, v_15: vec2<f32>) -> f32 {
    var v_16: vec2<f32>;

    v_16 = v_15;
    let _e91 = v_16;
    let _e97 = v_16;
    return ((_e91.x * 0.99609375f) + (_e97.y * 0.00390625f));
}

fn dr_ward_frag_pack2HalfToRGBA(drTex0: texture_2d<f32>, drSampler0: sampler, v_17: vec2<f32>) -> vec4<f32> {
    var v_18: vec2<f32>;
    var r_3: vec4<f32>;

    v_18 = v_17;
    let _e91 = v_18;
    let _e93 = v_18;
    let _e98 = v_18;
    let _e100 = v_18;
    r_3 = vec4<f32>(_e91.x, fract((_e93.x * 255f)), _e98.y, fract((_e100.y * 255f)));
    let _e107 = r_3;
    let _e109 = r_3;
    let _e114 = r_3;
    let _e116 = r_3;
    let _e118 = r_3;
    let _e123 = r_3;
    return vec4<f32>((_e107.x - (_e109.y / 255f)), _e114.y, (_e116.z - (_e118.w / 255f)), _e123.w);
}

fn dr_ward_frag_unpackRGBATo2Half(drTex0: texture_2d<f32>, drSampler0: sampler, v_19: vec4<f32>) -> vec2<f32> {
    var v_20: vec4<f32>;

    v_20 = v_19;
    let _e91 = v_20;
    let _e93 = v_20;
    let _e98 = v_20;
    let _e100 = v_20;
    return vec2<f32>((_e91.x + (_e93.y / 255f)), (_e98.z + (_e100.w / 255f)));
}

fn dr_ward_frag_viewZToOrthographicDepth(drTex0: texture_2d<f32>, drSampler0: sampler, viewZ: f32, near: f32, far: f32) -> f32 {
    var viewZ_1: f32;
    var near_1: f32;
    var far_1: f32;

    viewZ_1 = viewZ;
    near_1 = near;
    far_1 = far;
    let _e95 = viewZ_1;
    let _e96 = near_1;
    let _e98 = near_1;
    let _e99 = far_1;
    return ((_e95 + _e96) / (_e98 - _e99));
}

fn dr_ward_frag_orthographicDepthToViewZ(drTex0: texture_2d<f32>, drSampler0: sampler, depth: f32, near_2: f32, far_2: f32) -> f32 {
    var depth_1: f32;
    var near_3: f32;
    var far_3: f32;

    depth_1 = depth;
    near_3 = near_2;
    far_3 = far_2;
    let _e95 = depth_1;
    let _e96 = near_3;
    let _e97 = far_3;
    let _e100 = near_3;
    return ((_e95 * (_e96 - _e97)) - _e100);
}

fn dr_ward_frag_viewZToPerspectiveDepth(drTex0: texture_2d<f32>, drSampler0: sampler, viewZ_2: f32, near_4: f32, far_4: f32) -> f32 {
    var viewZ_3: f32;
    var near_5: f32;
    var far_5: f32;

    viewZ_3 = viewZ_2;
    near_5 = near_4;
    far_5 = far_4;
    let _e95 = near_5;
    let _e96 = viewZ_3;
    let _e98 = far_5;
    let _e100 = far_5;
    let _e101 = near_5;
    let _e103 = viewZ_3;
    return (((_e95 + _e96) * _e98) / ((_e100 - _e101) * _e103));
}

fn dr_ward_frag_perspectiveDepthToViewZ(drTex0: texture_2d<f32>, drSampler0: sampler, depth_2: f32, near_6: f32, far_6: f32) -> f32 {
    var depth_3: f32;
    var near_7: f32;
    var far_7: f32;

    depth_3 = depth_2;
    near_7 = near_6;
    far_7 = far_6;
    let _e95 = near_7;
    let _e96 = far_7;
    let _e98 = far_7;
    let _e99 = near_7;
    let _e101 = depth_3;
    let _e103 = far_7;
    return ((_e95 * _e96) / (((_e98 - _e99) * _e101) - _e103));
}

fn dr_ward_frag_softFade(drTex0: texture_2d<f32>, drSampler0: sampler, sceneDepthTexture: texture_2d<f32>, sceneDepthSampler: sampler, screenUV: vec2<f32>, fragViewZ: f32, near_8: f32, far_8: f32, fadeDist: f32) -> f32 {
    var screenUV_1: vec2<f32>;
    var fragViewZ_1: f32;
    var near_9: f32;
    var far_9: f32;
    var fadeDist_1: f32;
    var packed: f32;
    var sceneViewZ: f32;

    screenUV_1 = screenUV;
    fragViewZ_1 = fragViewZ;
    near_9 = near_8;
    far_9 = far_8;
    fadeDist_1 = fadeDist;
    let _e101 = screenUV_1;
    let _e102 = textureSample(sceneDepthTexture, sceneDepthSampler, _e101);
    let _e103 = dr_ward_frag_unpackRGBAToDepth(drTex0, drSampler0, _e102);
    packed = _e103;
    let _e105 = packed;
    let _e106 = near_9;
    let _e107 = far_9;
    let _e108 = dr_ward_frag_perspectiveDepthToViewZ(drTex0, drSampler0, _e105, _e106, _e107);
    sceneViewZ = _e108;
    let _e110 = fragViewZ_1;
    let _e111 = sceneViewZ;
    let _e113 = fadeDist_1;
    return clamp(((_e110 - _e111) / max(_e113, 0.0001f)), 0f, 1f);
}

fn dr_ward_frag_fresnelTerm(drTex0: texture_2d<f32>, drSampler0: sampler, viewDir: vec3<f32>, normal_2: vec3<f32>, power: f32, scale: f32) -> f32 {
    var viewDir_1: vec3<f32>;
    var normal_3: vec3<f32>;
    var power_1: f32;
    var scale_1: f32;

    viewDir_1 = viewDir;
    normal_3 = normal_2;
    power_1 = power;
    scale_1 = scale;
    let _e97 = scale_1;
    let _e99 = viewDir_1;
    let _e101 = normal_3;
    let _e106 = power_1;
    return clamp((_e97 * pow((1f - abs(dot(normalize(_e99), normalize(_e101)))), _e106)), 0f, 4f);
}

fn dr_ward_frag_dissolveMask(drTex0: texture_2d<f32>, drSampler0: sampler, noiseValue: f32, threshold: f32, edgeWidth: f32) -> vec2<f32> {
    var noiseValue_1: f32;
    var threshold_1: f32;
    var edgeWidth_1: f32;
    var mask: f32;
    var edge: f32;

    noiseValue_1 = noiseValue;
    threshold_1 = threshold;
    edgeWidth_1 = edgeWidth;
    let _e95 = threshold_1;
    let _e96 = noiseValue_1;
    mask = step(_e95, _e96);
    let _e99 = threshold_1;
    let _e100 = threshold_1;
    let _e101 = edgeWidth_1;
    let _e103 = noiseValue_1;
    let _e105 = mask;
    edge = (smoothstep(_e99, (_e100 + _e101), _e103) - _e105);
    let _e108 = mask;
    let _e109 = edge;
    return vec2<f32>(_e108, clamp(_e109, 0f, 1f));
}

fn dr_ward_frag_gradient4_(drTex0: texture_2d<f32>, drSampler0: sampler, c0_: vec3<f32>, c1_: vec3<f32>, c2_: vec3<f32>, c3_: vec3<f32>, t: f32) -> vec3<f32> {
    var c0_1: vec3<f32>;
    var c1_1: vec3<f32>;
    var c2_1: vec3<f32>;
    var c3_1: vec3<f32>;
    var t_1: f32;
    var a_5: vec3<f32>;
    var b: vec3<f32>;

    c0_1 = c0_;
    c1_1 = c1_;
    c2_1 = c2_;
    c3_1 = c3_;
    t_1 = t;
    let _e99 = t_1;
    t_1 = clamp(_e99, 0f, 1f);
    let _e103 = c0_1;
    let _e104 = c1_1;
    let _e107 = t_1;
    a_5 = mix(_e103, _e104, vec3(smoothstep(0f, 0.34f, _e107)));
    let _e112 = a_5;
    let _e113 = c2_1;
    let _e116 = t_1;
    b = mix(_e112, _e113, vec3(smoothstep(0.3f, 0.68f, _e116)));
    let _e121 = b;
    let _e122 = c3_1;
    let _e125 = t_1;
    return mix(_e121, _e122, vec3(smoothstep(0.64f, 1f, _e125)));
}

fn dr_ward_frag_screenUVFromClip(drTex0: texture_2d<f32>, drSampler0: sampler, clipPos: vec4<f32>) -> vec2<f32> {
    var clipPos_1: vec4<f32>;

    clipPos_1 = clipPos;
    let _e91 = clipPos_1;
    let _e93 = clipPos_1;
    return (((_e91.xy / vec2(_e93.w)) * 0.5f) + vec2(0.5f));
}

fn dr_ward_frag_aastep(drTex0: texture_2d<f32>, drSampler0: sampler, threshold_2: f32, value_2: f32) -> f32 {
    var threshold_3: f32;
    var value_3: f32;
    var afwidth: f32;

    threshold_3 = threshold_2;
    value_3 = value_2;
    let _e93 = value_3;
    let _e94 = fwidth(_e93);
    afwidth = (_e94 * 0.7f);
    let _e98 = threshold_3;
    let _e99 = afwidth;
    let _e101 = threshold_3;
    let _e102 = afwidth;
    let _e104 = value_3;
    return smoothstep((_e98 - _e99), (_e101 + _e102), _e104);
}

fn dr_ward_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var up: f32;
    var N: vec3<f32>;
    var ndv: f32;
    var fres: f32;
    var sp: vec3<f32>;
    var warp: f32;
    var fil: f32;
    var flow: f32;
    var cx: f32;
    var cz: f32;
    var nAbs: vec3<f32>;
    var blend: f32;
    var cellDist: f32;
    var cells: f32;
    var band: f32;
    var rimTop: f32;
    var rimBase: f32;
    var edge_1: f32;
    var rims: f32;
    var beat: f32;
    var grain: f32;
    var keep: f32;
    var dis: vec2<f32>;
    var membrane: f32;
    var light: f32;
    var alpha: f32;
    var screenUV_2: vec2<f32>;
    var color: vec3<f32>;

    let _e89 = dr_ward_frag_vUv_1;
    up = clamp(_e89.y, 0f, 1f);
    let _e95 = dr_ward_frag_vNormalW_1;
    N = normalize(_e95);
    let _e98 = N;
    let _e99 = dr_ward_frag_vViewDir_1;
    ndv = clamp(abs(dot(_e98, normalize(_e99))), 0f, 1f);
    let _e108 = ndv;
    let _e110 = dr_ward_frag_global.uFresnel;
    let _e112 = dr_ward_frag_global.uFresnelGain;
    fres = (pow((1f - _e108), _e110) * _e112);
    let _e115 = dr_ward_frag_vWorld_1;
    let _e117 = dr_ward_frag_global.uFlowScale;
    let _e118 = (_e115.xz * _e117);
    let _e119 = dr_ward_frag_vWorld_1;
    let _e121 = dr_ward_frag_global.uFlowScale;
    let _e123 = dr_ward_frag_global.uFlowStretch;
    let _e125 = dr_ward_frag_global.uTime;
    let _e126 = dr_ward_frag_global.uFlowSpeed;
    let _e129 = dr_ward_frag_global.uSeed;
    sp = vec3<f32>(_e118.x, _e118.y, ((((_e119.y * _e121) * _e123) + (_e125 * _e126)) + (_e129 * 5f)));
    let _e137 = sp;
    let _e140 = dr_ward_frag_fbm3_(drTex0, drSampler0, (_e137 * 0.55f));
    let _e141 = dr_ward_frag_global.uWarp;
    warp = (_e140 * _e141);
    let _e144 = sp;
    let _e145 = warp;
    let _e149 = dr_ward_frag_ridged(drTex0, drSampler0, (_e144 + vec3(_e145)), 4i);
    fil = _e149;
    let _e153 = dr_ward_frag_global.uFlowSharp;
    let _e156 = fil;
    let _e158 = dr_ward_frag_global.uFlowGain;
    flow = (smoothstep(mix(0.48f, 0.86f, _e153), 1f, _e156) * _e158);
    let _e161 = dr_ward_frag_vWorld_1;
    let _e163 = dr_ward_frag_vWorld_1;
    let _e166 = dr_ward_frag_global.uCellScale;
    let _e168 = dr_ward_frag_global.uSeed;
    let _e171 = dr_ward_frag_voronoi2_(drTex0, drSampler0, ((vec2<f32>(_e161.z, _e163.y) * _e166) + vec2(_e168)));
    cx = _e171.x;
    let _e174 = dr_ward_frag_vWorld_1;
    let _e176 = dr_ward_frag_vWorld_1;
    let _e179 = dr_ward_frag_global.uCellScale;
    let _e181 = dr_ward_frag_global.uSeed;
    let _e186 = dr_ward_frag_voronoi2_(drTex0, drSampler0, ((vec2<f32>(_e174.x, _e176.y) * _e179) + vec2((_e181 * 3.1f))));
    cz = _e186.x;
    let _e189 = N;
    nAbs = abs(_e189);
    let _e192 = nAbs;
    let _e194 = nAbs;
    let _e196 = nAbs;
    blend = (_e192.x / ((_e194.x + _e196.z) + 0.0001f));
    let _e203 = cz;
    let _e204 = cx;
    let _e205 = blend;
    cellDist = mix(_e203, _e204, _e205);
    let _e211 = cellDist;
    let _e214 = dr_ward_frag_global.uCells;
    cells = ((1f - smoothstep(0f, 0.16f, _e211)) * _e214);
    let _e219 = up;
    let _e220 = dr_ward_frag_global.uBands;
    let _e222 = dr_ward_frag_global.uTime;
    let _e223 = dr_ward_frag_global.uBandSpeed;
    band = (0.5f + (0.5f * cos((((_e219 * _e220) - (_e222 * _e223)) * 6.2831855f))));
    let _e232 = band;
    let _e235 = dr_ward_frag_global.uBandWidth;
    band = pow(_e232, mix(16f, 2f, clamp(_e235, 0f, 1f)));
    let _e242 = dr_ward_frag_global.uRimTop;
    let _e245 = up;
    rimTop = smoothstep((1f - _e242), 1f, _e245);
    let _e248 = dr_ward_frag_global.uRimBase;
    let _e250 = up;
    rimBase = smoothstep(_e248, 0f, _e250);
    let _e254 = dr_ward_frag_global.uRimTop;
    let _e259 = up;
    edge_1 = smoothstep((1f - (_e254 * 0.22f)), 1f, _e259);
    let _e262 = rimTop;
    let _e263 = rimTop;
    let _e265 = rimBase;
    let _e266 = rimBase;
    let _e269 = edge_1;
    let _e273 = dr_ward_frag_global.uRimGlow;
    rims = ((((_e262 * _e263) + (_e265 * _e266)) + (_e269 * 1.4f)) * _e273);
    let _e276 = rims;
    let _e277 = rimTop;
    let _e278 = dr_ward_frag_global.uCrest;
    let _e281 = dr_ward_frag_global.uRise;
    rims = (_e276 + ((_e277 * _e278) * (1f - _e281)));
    let _e286 = dr_ward_frag_global.uBeat;
    beat = (1f + _e286);
    let _e289 = dr_ward_frag_vWorld_1;
    let _e292 = (_e289.xz * 1.1f);
    let _e293 = dr_ward_frag_vWorld_1;
    let _e297 = dr_ward_frag_global.uSeed;
    let _e304 = dr_ward_frag_fbm3_(drTex0, drSampler0, vec3<f32>(_e292.x, _e292.y, ((_e293.y * 0.7f) + (_e297 * 3f))));
    grain = ((_e304 * 0.5f) + 0.5f);
    let _e311 = up;
    let _e314 = grain;
    keep = clamp((1f - (((_e311 * 0.72f) + (_e314 * 0.42f)) / 1.14f)), 0f, 1f);
    let _e325 = keep;
    let _e326 = dr_ward_frag_global.uDissolve;
    let _e327 = dr_ward_frag_global.uDissolveEdge;
    let _e328 = dr_ward_frag_dissolveMask(drTex0, drSampler0, _e325, _e326, _e327);
    dis = _e328;
    let _e330 = dr_ward_frag_global.uDensity;
    let _e332 = flow;
    let _e336 = cells;
    let _e340 = band;
    let _e345 = beat;
    membrane = ((_e330 * (((0.42f + (_e332 * 0.85f)) + (_e336 * 0.7f)) + (_e340 * 0.35f))) * _e345);
    let _e348 = fres;
    let _e349 = rims;
    let _e353 = beat;
    light = ((_e348 + (_e349 * 0.55f)) * _e353);
    let _e356 = membrane;
    let _e357 = light;
    let _e361 = dr_ward_frag_global.uFade;
    let _e363 = dr_ward_frag_global.uOpacity;
    let _e365 = dis;
    alpha = ((((_e356 + (_e357 * 0.55f)) * _e361) * _e363) * _e365.x);
    let _e369 = alpha;
    let _e372 = up;
    alpha = (_e369 * smoothstep(0f, 0.035f, _e372));
    let _e375 = alpha;
    if (_e375 < 0.004f) {
        discard;
    }
    let _e378 = dr_ward_frag_drWindowXY_1;
    let _e379 = dr_ward_frag_global.uResolution;
    screenUV_2 = (_e378 / _e379);
    let _e382 = alpha;
    let _e383 = screenUV_2;
    let _e384 = dr_ward_frag_vViewZ_1;
    let _e385 = dr_ward_frag_global.uCameraNear;
    let _e386 = dr_ward_frag_global.uCameraFar;
    let _e387 = dr_ward_frag_global.uSoftFade;
    let _e388 = dr_ward_frag_softFade(drTex0, drSampler0, drTex0, drSampler0, _e383, _e384, _e385, _e386, _e387);
    alpha = (_e382 * _e388);
    let _e390 = alpha;
    if (_e390 < 0.004f) {
        discard;
    }
    let _e393 = dr_ward_frag_global.uColorMembrane;
    let _e394 = dr_ward_frag_global.uColorFlow;
    let _e395 = flow;
    let _e398 = cells;
    color = mix(_e393, _e394, vec3(clamp(((_e395 * 1.3f) + (_e398 * 0.5f)), 0f, 1f)));
    let _e408 = color;
    let _e409 = dr_ward_frag_global.uColorRim;
    let _e410 = rims;
    let _e413 = fres;
    color = mix(_e408, _e409, vec3(clamp(((_e410 * 0.5f) + (_e413 * 0.45f)), 0f, 1f)));
    let _e422 = color;
    let _e423 = dr_ward_frag_global.uColorRim;
    let _e424 = dis;
    color = (_e422 + ((_e423 * _e424.y) * 3f));
    let _e430 = color;
    let _e431 = dr_ward_frag_global.uGlow;
    let _e432 = dr_ward_frag_global.uGlobalGlow;
    let _e434 = beat;
    color = (_e430 * ((_e431 * _e432) * _e434));
    let _e437 = color;
    let _e438 = alpha;
    dr_ward_frag_drColor = vec4<f32>(_e437.x, _e437.y, _e437.z, clamp(_e438, 0f, 1f));
    return;
}

fn dr_ward_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drWindowXY: vec2<f32>, vUv: vec2<f32>, vWorld: vec3<f32>, vNormalW: vec3<f32>, vViewDir: vec3<f32>, vViewZ: f32) -> dr_ward_frag_FragmentOutput {
    dr_ward_frag_drWindowXY_1 = drWindowXY;
    dr_ward_frag_vUv_1 = vUv;
    dr_ward_frag_vWorld_1 = vWorld;
    dr_ward_frag_vNormalW_1 = vNormalW;
    dr_ward_frag_vViewDir_1 = vViewDir;
    dr_ward_frag_vViewZ_1 = vViewZ;
    dr_ward_frag_main_1(drTex0, drSampler0);
    let _e119 = dr_ward_frag_drColor;
    return dr_ward_frag_FragmentOutput(_e119);
}
`}},"1mke4c1.1ady1ds":{name:"burst",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uAge",type:"float"},{name:"uDisplace",type:"float"},{name:"uSeed",type:"float"},{name:"uTurbulence",type:"float"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vNormalW",type:"vec3",read:"dr_burst_vertResult.dr_burst_vert_vNormalW"},{name:"vViewDir",type:"vec3",read:"dr_burst_vertResult.dr_burst_vert_vViewDir"},{name:"vDisp",type:"float",read:"dr_burst_vertResult.dr_burst_vert_vDisp"},{name:"vUv",type:"vec2",read:"dr_burst_vertResult.dr_burst_vert_vUv"},{name:"vViewZ",type:"float",read:"dr_burst_vertResult.dr_burst_vert_vViewZ"}],wgsl:`fn dr_burst_vert(arg_uTime: f32, arg_uAge: f32, arg_uDisplace: f32, arg_uSeed: f32, arg_uTurbulence: f32, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_burst_vert_global = dr_burst_vert_DrInputs(arg_uTime, arg_uAge, arg_uDisplace, arg_uSeed, arg_uTurbulence, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_burst_vertResult = dr_burst_vert_main(in_position, in_normal, in_uv);
return dr_burst_vertResult.dr_burst_vert_gl_Position;
}
var<private> dr_burst_vertResult: dr_burst_vert_VertexOutput;
struct dr_burst_vert_DrInputs {
    uTime: f32,
    uAge: f32,
    uDisplace: f32,
    uSeed: f32,
    uTurbulence: f32,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_burst_vert_VertexOutput {
    dr_burst_vert_vNormalW: vec3<f32>,
    dr_burst_vert_vViewDir: vec3<f32>,
    dr_burst_vert_vDisp: f32,
    dr_burst_vert_vUv: vec2<f32>,
    dr_burst_vert_vViewZ: f32,
    dr_burst_vert_gl_Position: vec4<f32>,
}

var<private> dr_burst_vert_position_1: vec3<f32>;
var<private> dr_burst_vert_normal_1: vec3<f32>;
var<private> dr_burst_vert_uv_1: vec2<f32>;
var<private> dr_burst_vert_vNormalW: vec3<f32>;
var<private> dr_burst_vert_vViewDir: vec3<f32>;
var<private> dr_burst_vert_vDisp: f32;
var<private> dr_burst_vert_vUv: vec2<f32>;
var<private> dr_burst_vert_vViewZ: f32;
var<private> dr_burst_vert_global: dr_burst_vert_DrInputs;
var<private> dr_burst_vert_gl_Position: vec4<f32>;

fn dr_burst_vert_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e28 = x_1;
    let _e29 = x_1;
    return (_e28 - (floor((_e29 * 0.0034602077f)) * 289f));
}

fn dr_burst_vert_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e28 = x_3;
    let _e29 = x_3;
    return (_e28 - (floor((_e29 * 0.0034602077f)) * 289f));
}

fn dr_burst_vert_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e28 = x_5;
    let _e34 = x_5;
    let _e36 = dr_burst_vert_mod289v4_((((_e28 * 34f) + vec4(1f)) * _e34));
    return _e36;
}

fn dr_burst_vert_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e30 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e30));
}

fn dr_burst_vert_hash11_(p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e28 = p_1;
    p_1 = fract((_e28 * 0.1031f));
    let _e32 = p_1;
    let _e33 = p_1;
    p_1 = (_e32 * (_e33 + 33.33f));
    let _e37 = p_1;
    let _e38 = p_1;
    let _e39 = p_1;
    p_1 = (_e37 * (_e38 + _e39));
    let _e42 = p_1;
    return fract(_e42);
}

fn dr_burst_vert_hash21_(p_2: f32) -> vec2<f32> {
    var p_3: f32;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e28 = p_3;
    p3_ = fract((vec3(_e28) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e37 = p3_;
    let _e38 = p3_;
    let _e39 = p3_;
    p3_ = (_e37 + vec3(dot(_e38, (_e39.yzx + vec3(33.33f)))));
    let _e47 = p3_;
    let _e49 = p3_;
    let _e52 = p3_;
    return fract(((_e47.xx + _e49.yz) * _e52.zy));
}

fn dr_burst_vert_hash31_(p_4: f32) -> vec3<f32> {
    var p_5: f32;
    var p3_1: vec3<f32>;

    p_5 = p_4;
    let _e28 = p_5;
    p3_1 = fract((vec3(_e28) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e37 = p3_1;
    let _e38 = p3_1;
    let _e39 = p3_1;
    p3_1 = (_e37 + vec3(dot(_e38, (_e39.yxz + vec3(33.33f)))));
    let _e47 = p3_1;
    let _e49 = p3_1;
    let _e52 = p3_1;
    return fract(((_e47.xxy + _e49.yzz) * _e52.zyx));
}

fn dr_burst_vert_hash13_(p3_2: vec3<f32>) -> f32 {
    var p3_3: vec3<f32>;

    p3_3 = p3_2;
    let _e28 = p3_3;
    p3_3 = fract((_e28 * 0.1031f));
    let _e32 = p3_3;
    let _e33 = p3_3;
    let _e34 = p3_3;
    p3_3 = (_e32 + vec3(dot(_e33, (_e34.zyx + vec3(31.32f)))));
    let _e42 = p3_3;
    let _e44 = p3_3;
    let _e47 = p3_3;
    return fract(((_e42.x + _e44.y) * _e47.z));
}

fn dr_burst_vert_snoise(v: vec3<f32>) -> f32 {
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
    var p_6: vec4<f32>;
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
    var p3_4: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e42 = v_1;
    let _e43 = v_1;
    let _e44 = C;
    i = floor((_e42 + vec3(dot(_e43, _e44.yyy))));
    let _e51 = v_1;
    let _e52 = i;
    let _e54 = i;
    let _e55 = C;
    x0_ = ((_e51 - _e52) + vec3(dot(_e54, _e55.xxx)));
    let _e61 = x0_;
    let _e63 = x0_;
    g = step(_e61.yzx, _e63.xyz);
    let _e68 = g;
    l = (vec3(1f) - _e68);
    let _e72 = g;
    let _e74 = l;
    i1_ = min(_e72.xyz, _e74.zxy);
    let _e78 = g;
    let _e80 = l;
    i2_ = max(_e78.xyz, _e80.zxy);
    let _e84 = x0_;
    let _e85 = i1_;
    let _e87 = C;
    x1_ = ((_e84 - _e85) + _e87.xxx);
    let _e91 = x0_;
    let _e92 = i2_;
    let _e94 = C;
    x2_ = ((_e91 - _e92) + _e94.yyy);
    let _e98 = x0_;
    let _e99 = D;
    x3_ = (_e98 - _e99.yyy);
    let _e103 = i;
    let _e104 = dr_burst_vert_mod289v3_(_e103);
    i = _e104;
    let _e105 = i;
    let _e108 = i1_;
    let _e110 = i2_;
    let _e116 = dr_burst_vert_permute289_((vec4(_e105.z) + vec4<f32>(0f, _e108.z, _e110.z, 1f)));
    let _e117 = i;
    let _e122 = i1_;
    let _e124 = i2_;
    let _e129 = dr_burst_vert_permute289_(((_e116 + vec4(_e117.y)) + vec4<f32>(0f, _e122.y, _e124.y, 1f)));
    let _e130 = i;
    let _e135 = i1_;
    let _e137 = i2_;
    let _e142 = dr_burst_vert_permute289_(((_e129 + vec4(_e130.x)) + vec4<f32>(0f, _e135.x, _e137.x, 1f)));
    p_6 = _e142;
    let _e146 = n;
    let _e147 = D;
    let _e150 = D;
    ns = ((_e146 * _e147.wyz) - _e150.xzx);
    let _e154 = p_6;
    let _e156 = p_6;
    let _e157 = ns;
    let _e160 = ns;
    j = (_e154 - (49f * floor(((_e156 * _e157.z) * _e160.z))));
    let _e167 = j;
    let _e168 = ns;
    x_6 = floor((_e167 * _e168.z));
    let _e173 = j;
    let _e175 = x_6;
    y = floor((_e173 - (7f * _e175)));
    let _e180 = x_6;
    let _e181 = ns;
    let _e184 = ns;
    x_7 = ((_e180 * _e181.x) + _e184.yyyy);
    let _e188 = y;
    let _e189 = ns;
    let _e192 = ns;
    y_1 = ((_e188 * _e189.x) + _e192.yyyy);
    let _e197 = x_7;
    let _e201 = y_1;
    h = ((vec4(1f) - abs(_e197)) - abs(_e201));
    let _e205 = x_7;
    let _e206 = _e205.xy;
    let _e207 = y_1;
    let _e208 = _e207.xy;
    b0_ = vec4<f32>(_e206.x, _e206.y, _e208.x, _e208.y);
    let _e215 = x_7;
    let _e216 = _e215.zw;
    let _e217 = y_1;
    let _e218 = _e217.zw;
    b1_ = vec4<f32>(_e216.x, _e216.y, _e218.x, _e218.y);
    let _e225 = b0_;
    s0_ = ((floor(_e225) * 2f) + vec4(1f));
    let _e233 = b1_;
    s1_ = ((floor(_e233) * 2f) + vec4(1f));
    let _e241 = h;
    sh = -(step(_e241, vec4(0f)));
    let _e247 = b0_;
    let _e249 = s0_;
    let _e251 = sh;
    a0_ = (_e247.xzyw + (_e249.xzyw * _e251.xxyy));
    let _e256 = b1_;
    let _e258 = s1_;
    let _e260 = sh;
    a1_ = (_e256.xzyw + (_e258.xzyw * _e260.zzww));
    let _e265 = a0_;
    let _e266 = _e265.xy;
    let _e267 = h;
    p0_ = vec3<f32>(_e266.x, _e266.y, _e267.x);
    let _e273 = a0_;
    let _e274 = _e273.zw;
    let _e275 = h;
    p1_ = vec3<f32>(_e274.x, _e274.y, _e275.y);
    let _e281 = a1_;
    let _e282 = _e281.xy;
    let _e283 = h;
    p2_ = vec3<f32>(_e282.x, _e282.y, _e283.z);
    let _e289 = a1_;
    let _e290 = _e289.zw;
    let _e291 = h;
    p3_4 = vec3<f32>(_e290.x, _e290.y, _e291.w);
    let _e297 = p0_;
    let _e298 = p0_;
    let _e300 = p1_;
    let _e301 = p1_;
    let _e303 = p2_;
    let _e304 = p2_;
    let _e306 = p3_4;
    let _e307 = p3_4;
    let _e310 = dr_burst_vert_taylorInvSqrt4_(vec4<f32>(dot(_e297, _e298), dot(_e300, _e301), dot(_e303, _e304), dot(_e306, _e307)));
    norm = _e310;
    let _e312 = p0_;
    let _e313 = norm;
    p0_ = (_e312 * _e313.x);
    let _e316 = p1_;
    let _e317 = norm;
    p1_ = (_e316 * _e317.y);
    let _e320 = p2_;
    let _e321 = norm;
    p2_ = (_e320 * _e321.z);
    let _e324 = p3_4;
    let _e325 = norm;
    p3_4 = (_e324 * _e325.w);
    let _e329 = x0_;
    let _e330 = x0_;
    let _e332 = x1_;
    let _e333 = x1_;
    let _e335 = x2_;
    let _e336 = x2_;
    let _e338 = x3_;
    let _e339 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e329, _e330), dot(_e332, _e333), dot(_e335, _e336), dot(_e338, _e339))), vec4(0f));
    let _e348 = m;
    let _e349 = m;
    m = (_e348 * _e349);
    let _e352 = m;
    let _e353 = m;
    let _e355 = p0_;
    let _e356 = x0_;
    let _e358 = p1_;
    let _e359 = x1_;
    let _e361 = p2_;
    let _e362 = x2_;
    let _e364 = p3_4;
    let _e365 = x3_;
    return (42f * dot((_e352 * _e353), vec4<f32>(dot(_e355, _e356), dot(_e358, _e359), dot(_e361, _e362), dot(_e364, _e365))));
}

fn dr_burst_vert_snoise01_(p_7: vec3<f32>) -> f32 {
    var p_8: vec3<f32>;

    p_8 = p_7;
    let _e28 = p_8;
    let _e29 = dr_burst_vert_snoise(_e28);
    return ((_e29 * 0.5f) + 0.5f);
}

fn dr_burst_vert_fbm3_(p_9: vec3<f32>) -> f32 {
    var p_10: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_10 = p_9;
    loop {
        let _e34 = i_1;
        if !((_e34 < 3i)) {
            break;
        }
        {
            let _e41 = v_2;
            let _e42 = a;
            let _e43 = p_10;
            let _e44 = dr_burst_vert_snoise(_e43);
            v_2 = (_e41 + (_e42 * _e44));
            let _e47 = p_10;
            p_10 = (_e47 * 2.02f);
            let _e50 = a;
            a = (_e50 * 0.5f);
        }
        continuing {
            let _e38 = i_1;
            i_1 = (_e38 + 1i);
        }
    }
    let _e53 = v_2;
    return _e53;
}

fn dr_burst_vert_fbm4_(p_11: vec3<f32>) -> f32 {
    var p_12: vec3<f32>;
    var v_3: f32 = 0f;
    var a_1: f32 = 0.5f;
    var i_2: i32 = 0i;

    p_12 = p_11;
    loop {
        let _e34 = i_2;
        if !((_e34 < 4i)) {
            break;
        }
        {
            let _e41 = v_3;
            let _e42 = a_1;
            let _e43 = p_12;
            let _e44 = dr_burst_vert_snoise(_e43);
            v_3 = (_e41 + (_e42 * _e44));
            let _e47 = p_12;
            p_12 = ((_e47 * 2.03f) + vec3<f32>(17.3f, 5.1f, 9.7f));
            let _e55 = a_1;
            a_1 = (_e55 * 0.5f);
        }
        continuing {
            let _e38 = i_2;
            i_2 = (_e38 + 1i);
        }
    }
    let _e58 = v_3;
    return _e58;
}

fn dr_burst_vert_ridged(p_13: vec3<f32>, unusedOctaves: i32) -> f32 {
    var p_14: vec3<f32>;
    var unusedOctaves_1: i32;
    var v_4: f32 = 0f;
    var a_2: f32 = 0.5f;
    var i_3: i32 = 0i;

    p_14 = p_13;
    unusedOctaves_1 = unusedOctaves;
    loop {
        let _e36 = i_3;
        if !((_e36 < 4i)) {
            break;
        }
        {
            let _e43 = v_4;
            let _e44 = a_2;
            let _e46 = p_14;
            let _e47 = dr_burst_vert_snoise(_e46);
            v_4 = (_e43 + (_e44 * (1f - abs(_e47))));
            let _e52 = p_14;
            p_14 = (_e52 * 2.06f);
            let _e55 = a_2;
            a_2 = (_e55 * 0.5f);
        }
        continuing {
            let _e40 = i_3;
            i_3 = (_e40 + 1i);
        }
    }
    let _e58 = v_4;
    return _e58;
}

fn dr_burst_vert_curlNoise(p_15: vec3<f32>) -> vec3<f32> {
    var p_16: vec3<f32>;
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

    p_16 = p_15;
    let _e30 = e;
    dx = vec3<f32>(_e30, 0f, 0f);
    let _e36 = e;
    dy = vec3<f32>(0f, _e36, 0f);
    let _e42 = e;
    dz = vec3<f32>(0f, 0f, _e42);
    let _e45 = p_16;
    let _e46 = dx;
    let _e48 = dr_burst_vert_snoise((_e45 - _e46));
    x0_1 = _e48;
    let _e50 = p_16;
    let _e51 = dx;
    let _e53 = dr_burst_vert_snoise((_e50 + _e51));
    x1_1 = _e53;
    let _e55 = p_16;
    let _e56 = dy;
    let _e58 = dr_burst_vert_snoise((_e55 - _e56));
    y0_ = _e58;
    let _e60 = p_16;
    let _e61 = dy;
    let _e63 = dr_burst_vert_snoise((_e60 + _e61));
    y1_ = _e63;
    let _e65 = p_16;
    let _e66 = dz;
    let _e68 = dr_burst_vert_snoise((_e65 - _e66));
    z0_ = _e68;
    let _e70 = p_16;
    let _e71 = dz;
    let _e73 = dr_burst_vert_snoise((_e70 + _e71));
    z1_ = _e73;
    let _e75 = p_16;
    pb = (_e75 + vec3<f32>(31.416f, 47.853f, 12.793f));
    let _e82 = pb;
    let _e83 = dx;
    let _e85 = dr_burst_vert_snoise((_e82 - _e83));
    bx0_ = _e85;
    let _e87 = pb;
    let _e88 = dx;
    let _e90 = dr_burst_vert_snoise((_e87 + _e88));
    bx1_ = _e90;
    let _e92 = pb;
    let _e93 = dy;
    let _e95 = dr_burst_vert_snoise((_e92 - _e93));
    by0_ = _e95;
    let _e97 = pb;
    let _e98 = dy;
    let _e100 = dr_burst_vert_snoise((_e97 + _e98));
    by1_ = _e100;
    let _e102 = pb;
    let _e103 = dz;
    let _e105 = dr_burst_vert_snoise((_e102 - _e103));
    bz0_ = _e105;
    let _e107 = pb;
    let _e108 = dz;
    let _e110 = dr_burst_vert_snoise((_e107 + _e108));
    bz1_ = _e110;
    let _e114 = e;
    inv = (1f / (2f * _e114));
    let _e118 = x1_1;
    let _e119 = x0_1;
    let _e121 = y1_;
    let _e122 = y0_;
    let _e124 = z1_;
    let _e125 = z0_;
    let _e128 = inv;
    grad1_ = (vec3<f32>((_e118 - _e119), (_e121 - _e122), (_e124 - _e125)) * _e128);
    let _e131 = bx1_;
    let _e132 = bx0_;
    let _e134 = by1_;
    let _e135 = by0_;
    let _e137 = bz1_;
    let _e138 = bz0_;
    let _e141 = inv;
    grad2_ = (vec3<f32>((_e131 - _e132), (_e134 - _e135), (_e137 - _e138)) * _e141);
    let _e144 = grad1_;
    let _e145 = grad2_;
    return normalize((cross(_e144, _e145) + vec3(0.00001f)));
}

fn dr_burst_vert_voronoi2_(p_17: vec2<f32>) -> vec2<f32> {
    var p_18: vec2<f32>;
    var n_1: vec2<f32>;
    var f: vec2<f32>;
    var minDist: f32 = 8f;
    var id: f32 = 0f;
    var j_1: i32 = -1i;
    var i_4: i32;
    var g_1: vec2<f32>;
    var o: vec2<f32>;
    var r_2: vec2<f32>;
    var d: f32;

    p_18 = p_17;
    let _e28 = p_18;
    n_1 = floor(_e28);
    let _e31 = p_18;
    f = fract(_e31);
    loop {
        let _e41 = j_1;
        if !((_e41 <= 1i)) {
            break;
        }
        {
            i_4 = -1i;
            loop {
                let _e51 = i_4;
                if !((_e51 <= 1i)) {
                    break;
                }
                {
                    let _e58 = i_4;
                    let _e60 = j_1;
                    g_1 = vec2<f32>(f32(_e58), f32(_e60));
                    let _e64 = n_1;
                    let _e65 = g_1;
                    let _e71 = dr_burst_vert_hash21_(dot((_e64 + _e65), vec2<f32>(7.13f, 113.17f)));
                    o = _e71;
                    let _e73 = g_1;
                    let _e74 = o;
                    let _e76 = f;
                    r_2 = ((_e73 + _e74) - _e76);
                    let _e79 = r_2;
                    let _e80 = r_2;
                    d = dot(_e79, _e80);
                    let _e83 = d;
                    let _e84 = minDist;
                    if (_e83 < _e84) {
                        {
                            let _e86 = d;
                            minDist = _e86;
                            let _e87 = n_1;
                            let _e88 = g_1;
                            let _e94 = dr_burst_vert_hash11_(dot((_e87 + _e88), vec2<f32>(31.7f, 57.1f)));
                            id = _e94;
                        }
                    }
                }
                continuing {
                    let _e55 = i_4;
                    i_4 = (_e55 + 1i);
                }
            }
        }
        continuing {
            let _e45 = j_1;
            j_1 = (_e45 + 1i);
        }
    }
    let _e95 = minDist;
    let _e97 = id;
    return vec2<f32>(sqrt(_e95), _e97);
}

fn dr_burst_vert_rot2_(a_3: f32) -> mat2x2<f32> {
    var a_4: f32;
    var s: f32;
    var c: f32;

    a_4 = a_3;
    let _e28 = a_4;
    s = sin(_e28);
    let _e31 = a_4;
    c = cos(_e31);
    let _e34 = c;
    let _e35 = s;
    let _e37 = s;
    let _e38 = c;
    return mat2x2<f32>(vec2<f32>(_e34, -(_e35)), vec2<f32>(_e37, _e38));
}

fn dr_burst_vert_main_1() {
    var np: vec3<f32>;
    var n_2: f32;
    var amount: f32;
    var pos: vec3<f32>;
    var world: vec4<f32>;
    var mv: vec4<f32>;

    let _e26 = dr_burst_vert_uv_1;
    dr_burst_vert_vUv = _e26;
    let _e27 = dr_burst_vert_normal_1;
    let _e29 = dr_burst_vert_global.uAge;
    let _e34 = dr_burst_vert_global.uSeed;
    let _e40 = dr_burst_vert_global.uTime;
    np = (((_e27 * (1.6f + (_e29 * 1.4f))) + vec3((_e34 * 13f))) - vec3<f32>(0f, (_e40 * 0.6f), 0f));
    let _e47 = np;
    let _e48 = dr_burst_vert_fbm4_(_e47);
    let _e51 = np;
    let _e55 = dr_burst_vert_ridged((_e51 * 1.3f), 4i);
    n_2 = ((_e48 * 0.6f) + (_e55 * 0.4f));
    let _e60 = n_2;
    dr_burst_vert_vDisp = _e60;
    let _e61 = dr_burst_vert_global.uDisplace;
    let _e63 = dr_burst_vert_global.uAge;
    let _e68 = dr_burst_vert_global.uTurbulence;
    amount = ((_e61 * (0.35f + (_e63 * 0.9f))) * _e68);
    let _e71 = dr_burst_vert_position_1;
    let _e72 = dr_burst_vert_normal_1;
    let _e73 = n_2;
    let _e75 = amount;
    pos = (_e71 + ((_e72 * _e73) * _e75));
    let _e79 = dr_burst_vert_global.modelMatrix;
    let _e80 = pos;
    world = (_e79 * vec4<f32>(_e80.x, _e80.y, _e80.z, 1f));
    let _e88 = dr_burst_vert_global.modelMatrix;
    let _e98 = dr_burst_vert_normal_1;
    dr_burst_vert_vNormalW = normalize((mat3x3<f32>(_e88[0].xyz, _e88[1].xyz, _e88[2].xyz) * _e98));
    let _e101 = dr_burst_vert_global.cameraPosition;
    let _e102 = world;
    dr_burst_vert_vViewDir = (_e101 - _e102.xyz);
    let _e105 = dr_burst_vert_global.viewMatrix;
    let _e106 = world;
    mv = (_e105 * _e106);
    let _e109 = mv;
    dr_burst_vert_vViewZ = _e109.z;
    let _e112 = dr_burst_vert_global.projectionMatrix;
    let _e113 = mv;
    dr_burst_vert_gl_Position = (_e112 * _e113);
    return;
}

fn dr_burst_vert_main(position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_burst_vert_VertexOutput {
    dr_burst_vert_position_1 = position;
    dr_burst_vert_normal_1 = normal;
    dr_burst_vert_uv_1 = uv;
    dr_burst_vert_main_1();
    let _e41 = dr_burst_vert_vNormalW;
    let _e43 = dr_burst_vert_vViewDir;
    let _e45 = dr_burst_vert_vDisp;
    let _e47 = dr_burst_vert_vUv;
    let _e49 = dr_burst_vert_vViewZ;
    let _e51 = dr_burst_vert_gl_Position;
    return dr_burst_vert_VertexOutput(_e41, _e43, _e45, _e47, _e49, _e51);
}
`},fragment:{uniforms:[{name:"uBurstMode",type:"int"},{name:"uTime",type:"float"},{name:"uAge",type:"float"},{name:"uSeed",type:"float"},{name:"uIntensity",type:"float"},{name:"uFresnel",type:"float"},{name:"uOpacity",type:"float"},{name:"uColorA",type:"vec3"},{name:"uColorB",type:"vec3"},{name:"uColorC",type:"vec3"},{name:"uGlobalGlow",type:"float"},{name:"uShaderIntensity",type:"float"},{name:"uResolution",type:"vec2"},{name:"uCameraNear",type:"float"},{name:"uCameraFar",type:"float"}],textures:[{name:"uSceneDepth",type:"sampler2D"}],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vNormalW",type:"vec3"},{name:"vViewDir",type:"vec3"},{name:"vDisp",type:"float"},{name:"vUv",type:"vec2"},{name:"vViewZ",type:"float"}],outputs:[],wgsl:`fn dr_burst_frag(arg_uBurstMode: i32, arg_uTime: f32, arg_uAge: f32, arg_uSeed: f32, arg_uIntensity: f32, arg_uFresnel: f32, arg_uOpacity: f32, arg_uColorA: vec3f, arg_uColorB: vec3f, arg_uColorC: vec3f, arg_uGlobalGlow: f32, arg_uShaderIntensity: f32, arg_uResolution: vec2f, arg_uCameraNear: f32, arg_uCameraFar: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_drWindowXY: vec2f, in_vNormalW: vec3f, in_vViewDir: vec3f, in_vDisp: f32, in_vUv: vec2f, in_vViewZ: f32) -> vec4f {
dr_burst_frag_global = dr_burst_frag_DrInputs(arg_uBurstMode, arg_uTime, arg_uAge, arg_uSeed, arg_uIntensity, arg_uFresnel, arg_uOpacity, arg_uColorA, arg_uColorB, arg_uColorC, arg_uGlobalGlow, arg_uShaderIntensity, arg_uResolution, arg_uCameraNear, arg_uCameraFar);
let drResult = dr_burst_frag_main(drTex0, drSampler0, in_drWindowXY, in_vNormalW, in_vViewDir, in_vDisp, in_vUv, in_vViewZ);
return drResult.dr_burst_frag_drColor;
}
struct dr_burst_frag_DrInputs {
    uBurstMode: i32,
    uTime: f32,
    uAge: f32,
    uSeed: f32,
    uIntensity: f32,
    uFresnel: f32,
    uOpacity: f32,
    uColorA: vec3<f32>,
    uColorB: vec3<f32>,
    uColorC: vec3<f32>,
    uGlobalGlow: f32,
    uShaderIntensity: f32,
    uResolution: vec2<f32>,
    uCameraNear: f32,
    uCameraFar: f32,
}

struct dr_burst_frag_FragmentOutput {
    dr_burst_frag_drColor: vec4<f32>,
}

const dr_burst_frag_PackUpscale: f32 = 1.0039216f;
const dr_burst_frag_UnpackDownscale: f32 = 0.99609375f;
const dr_burst_frag_ShiftRight8_: f32 = 0.00390625f;
const dr_burst_frag_Inv255_: f32 = 0.003921569f;
const dr_burst_frag_PackFactors: vec4<f32> = vec4<f32>(1f, 256f, 65536f, 16777216f);
const dr_burst_frag_UnpackFactors2_: vec2<f32> = vec2<f32>(0.99609375f, 0.00390625f);
const dr_burst_frag_UnpackFactors3_: vec3<f32> = vec3<f32>(0.99609375f, 0.0038909912f, 0.000015258789f);
const dr_burst_frag_UnpackFactors4_: vec4<f32> = vec4<f32>(0.99609375f, 0.0038909912f, 0.000015199184f, 0.000000059604645f);

var<private> dr_burst_frag_drWindowXY_1: vec2<f32>;
var<private> dr_burst_frag_vNormalW_1: vec3<f32>;
var<private> dr_burst_frag_vViewDir_1: vec3<f32>;
var<private> dr_burst_frag_vDisp_1: f32;
var<private> dr_burst_frag_vUv_1: vec2<f32>;
var<private> dr_burst_frag_vViewZ_1: f32;
var<private> dr_burst_frag_drColor: vec4<f32>;
var<private> dr_burst_frag_global: dr_burst_frag_DrInputs;



fn dr_burst_frag_drSplitFraction(drTex0: texture_2d<f32>, drSampler0: sampler, value: f32, whole: ptr<function, f32>) -> f32 {
    var value_1: f32;

    value_1 = value;
    let _e42 = value_1;
    (*whole) = trunc(_e42);
    let _e44 = value_1;
    let _e45 = (*whole);
    return (_e44 - _e45);
}

fn dr_burst_frag_mod289v3_(drTex0: texture_2d<f32>, drSampler0: sampler, x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e41 = x_1;
    let _e42 = x_1;
    return (_e41 - (floor((_e42 * 0.0034602077f)) * 289f));
}

fn dr_burst_frag_mod289v4_(drTex0: texture_2d<f32>, drSampler0: sampler, x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e41 = x_3;
    let _e42 = x_3;
    return (_e41 - (floor((_e42 * 0.0034602077f)) * 289f));
}

fn dr_burst_frag_permute289_(drTex0: texture_2d<f32>, drSampler0: sampler, x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e41 = x_5;
    let _e47 = x_5;
    let _e49 = dr_burst_frag_mod289v4_(drTex0, drSampler0, (((_e41 * 34f) + vec4(1f)) * _e47));
    return _e49;
}

fn dr_burst_frag_taylorInvSqrt4_(drTex0: texture_2d<f32>, drSampler0: sampler, r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e43 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e43));
}

fn dr_burst_frag_hash11_(drTex0: texture_2d<f32>, drSampler0: sampler, p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e41 = p_1;
    p_1 = fract((_e41 * 0.1031f));
    let _e45 = p_1;
    let _e46 = p_1;
    p_1 = (_e45 * (_e46 + 33.33f));
    let _e50 = p_1;
    let _e51 = p_1;
    let _e52 = p_1;
    p_1 = (_e50 * (_e51 + _e52));
    let _e55 = p_1;
    return fract(_e55);
}

fn dr_burst_frag_hash21_(drTex0: texture_2d<f32>, drSampler0: sampler, p_2: f32) -> vec2<f32> {
    var p_3: f32;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e41 = p_3;
    p3_ = fract((vec3(_e41) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e50 = p3_;
    let _e51 = p3_;
    let _e52 = p3_;
    p3_ = (_e50 + vec3(dot(_e51, (_e52.yzx + vec3(33.33f)))));
    let _e60 = p3_;
    let _e62 = p3_;
    let _e65 = p3_;
    return fract(((_e60.xx + _e62.yz) * _e65.zy));
}

fn dr_burst_frag_hash31_(drTex0: texture_2d<f32>, drSampler0: sampler, p_4: f32) -> vec3<f32> {
    var p_5: f32;
    var p3_1: vec3<f32>;

    p_5 = p_4;
    let _e41 = p_5;
    p3_1 = fract((vec3(_e41) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e50 = p3_1;
    let _e51 = p3_1;
    let _e52 = p3_1;
    p3_1 = (_e50 + vec3(dot(_e51, (_e52.yxz + vec3(33.33f)))));
    let _e60 = p3_1;
    let _e62 = p3_1;
    let _e65 = p3_1;
    return fract(((_e60.xxy + _e62.yzz) * _e65.zyx));
}

fn dr_burst_frag_hash13_(drTex0: texture_2d<f32>, drSampler0: sampler, p3_2: vec3<f32>) -> f32 {
    var p3_3: vec3<f32>;

    p3_3 = p3_2;
    let _e41 = p3_3;
    p3_3 = fract((_e41 * 0.1031f));
    let _e45 = p3_3;
    let _e46 = p3_3;
    let _e47 = p3_3;
    p3_3 = (_e45 + vec3(dot(_e46, (_e47.zyx + vec3(31.32f)))));
    let _e55 = p3_3;
    let _e57 = p3_3;
    let _e60 = p3_3;
    return fract(((_e55.x + _e57.y) * _e60.z));
}

fn dr_burst_frag_snoise(drTex0: texture_2d<f32>, drSampler0: sampler, v: vec3<f32>) -> f32 {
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
    var p_6: vec4<f32>;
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
    var p3_4: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e55 = v_1;
    let _e56 = v_1;
    let _e57 = C;
    i = floor((_e55 + vec3(dot(_e56, _e57.yyy))));
    let _e64 = v_1;
    let _e65 = i;
    let _e67 = i;
    let _e68 = C;
    x0_ = ((_e64 - _e65) + vec3(dot(_e67, _e68.xxx)));
    let _e74 = x0_;
    let _e76 = x0_;
    g = step(_e74.yzx, _e76.xyz);
    let _e81 = g;
    l = (vec3(1f) - _e81);
    let _e85 = g;
    let _e87 = l;
    i1_ = min(_e85.xyz, _e87.zxy);
    let _e91 = g;
    let _e93 = l;
    i2_ = max(_e91.xyz, _e93.zxy);
    let _e97 = x0_;
    let _e98 = i1_;
    let _e100 = C;
    x1_ = ((_e97 - _e98) + _e100.xxx);
    let _e104 = x0_;
    let _e105 = i2_;
    let _e107 = C;
    x2_ = ((_e104 - _e105) + _e107.yyy);
    let _e111 = x0_;
    let _e112 = D;
    x3_ = (_e111 - _e112.yyy);
    let _e116 = i;
    let _e117 = dr_burst_frag_mod289v3_(drTex0, drSampler0, _e116);
    i = _e117;
    let _e118 = i;
    let _e121 = i1_;
    let _e123 = i2_;
    let _e129 = dr_burst_frag_permute289_(drTex0, drSampler0, (vec4(_e118.z) + vec4<f32>(0f, _e121.z, _e123.z, 1f)));
    let _e130 = i;
    let _e135 = i1_;
    let _e137 = i2_;
    let _e142 = dr_burst_frag_permute289_(drTex0, drSampler0, ((_e129 + vec4(_e130.y)) + vec4<f32>(0f, _e135.y, _e137.y, 1f)));
    let _e143 = i;
    let _e148 = i1_;
    let _e150 = i2_;
    let _e155 = dr_burst_frag_permute289_(drTex0, drSampler0, ((_e142 + vec4(_e143.x)) + vec4<f32>(0f, _e148.x, _e150.x, 1f)));
    p_6 = _e155;
    let _e159 = n;
    let _e160 = D;
    let _e163 = D;
    ns = ((_e159 * _e160.wyz) - _e163.xzx);
    let _e167 = p_6;
    let _e169 = p_6;
    let _e170 = ns;
    let _e173 = ns;
    j = (_e167 - (49f * floor(((_e169 * _e170.z) * _e173.z))));
    let _e180 = j;
    let _e181 = ns;
    x_6 = floor((_e180 * _e181.z));
    let _e186 = j;
    let _e188 = x_6;
    y = floor((_e186 - (7f * _e188)));
    let _e193 = x_6;
    let _e194 = ns;
    let _e197 = ns;
    x_7 = ((_e193 * _e194.x) + _e197.yyyy);
    let _e201 = y;
    let _e202 = ns;
    let _e205 = ns;
    y_1 = ((_e201 * _e202.x) + _e205.yyyy);
    let _e210 = x_7;
    let _e214 = y_1;
    h = ((vec4(1f) - abs(_e210)) - abs(_e214));
    let _e218 = x_7;
    let _e219 = _e218.xy;
    let _e220 = y_1;
    let _e221 = _e220.xy;
    b0_ = vec4<f32>(_e219.x, _e219.y, _e221.x, _e221.y);
    let _e228 = x_7;
    let _e229 = _e228.zw;
    let _e230 = y_1;
    let _e231 = _e230.zw;
    b1_ = vec4<f32>(_e229.x, _e229.y, _e231.x, _e231.y);
    let _e238 = b0_;
    s0_ = ((floor(_e238) * 2f) + vec4(1f));
    let _e246 = b1_;
    s1_ = ((floor(_e246) * 2f) + vec4(1f));
    let _e254 = h;
    sh = -(step(_e254, vec4(0f)));
    let _e260 = b0_;
    let _e262 = s0_;
    let _e264 = sh;
    a0_ = (_e260.xzyw + (_e262.xzyw * _e264.xxyy));
    let _e269 = b1_;
    let _e271 = s1_;
    let _e273 = sh;
    a1_ = (_e269.xzyw + (_e271.xzyw * _e273.zzww));
    let _e278 = a0_;
    let _e279 = _e278.xy;
    let _e280 = h;
    p0_ = vec3<f32>(_e279.x, _e279.y, _e280.x);
    let _e286 = a0_;
    let _e287 = _e286.zw;
    let _e288 = h;
    p1_ = vec3<f32>(_e287.x, _e287.y, _e288.y);
    let _e294 = a1_;
    let _e295 = _e294.xy;
    let _e296 = h;
    p2_ = vec3<f32>(_e295.x, _e295.y, _e296.z);
    let _e302 = a1_;
    let _e303 = _e302.zw;
    let _e304 = h;
    p3_4 = vec3<f32>(_e303.x, _e303.y, _e304.w);
    let _e310 = p0_;
    let _e311 = p0_;
    let _e313 = p1_;
    let _e314 = p1_;
    let _e316 = p2_;
    let _e317 = p2_;
    let _e319 = p3_4;
    let _e320 = p3_4;
    let _e323 = dr_burst_frag_taylorInvSqrt4_(drTex0, drSampler0, vec4<f32>(dot(_e310, _e311), dot(_e313, _e314), dot(_e316, _e317), dot(_e319, _e320)));
    norm = _e323;
    let _e325 = p0_;
    let _e326 = norm;
    p0_ = (_e325 * _e326.x);
    let _e329 = p1_;
    let _e330 = norm;
    p1_ = (_e329 * _e330.y);
    let _e333 = p2_;
    let _e334 = norm;
    p2_ = (_e333 * _e334.z);
    let _e337 = p3_4;
    let _e338 = norm;
    p3_4 = (_e337 * _e338.w);
    let _e342 = x0_;
    let _e343 = x0_;
    let _e345 = x1_;
    let _e346 = x1_;
    let _e348 = x2_;
    let _e349 = x2_;
    let _e351 = x3_;
    let _e352 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e342, _e343), dot(_e345, _e346), dot(_e348, _e349), dot(_e351, _e352))), vec4(0f));
    let _e361 = m;
    let _e362 = m;
    m = (_e361 * _e362);
    let _e365 = m;
    let _e366 = m;
    let _e368 = p0_;
    let _e369 = x0_;
    let _e371 = p1_;
    let _e372 = x1_;
    let _e374 = p2_;
    let _e375 = x2_;
    let _e377 = p3_4;
    let _e378 = x3_;
    return (42f * dot((_e365 * _e366), vec4<f32>(dot(_e368, _e369), dot(_e371, _e372), dot(_e374, _e375), dot(_e377, _e378))));
}

fn dr_burst_frag_snoise01_(drTex0: texture_2d<f32>, drSampler0: sampler, p_7: vec3<f32>) -> f32 {
    var p_8: vec3<f32>;

    p_8 = p_7;
    let _e41 = p_8;
    let _e42 = dr_burst_frag_snoise(drTex0, drSampler0, _e41);
    return ((_e42 * 0.5f) + 0.5f);
}

fn dr_burst_frag_fbm3_(drTex0: texture_2d<f32>, drSampler0: sampler, p_9: vec3<f32>) -> f32 {
    var p_10: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_10 = p_9;
    loop {
        let _e47 = i_1;
        if !((_e47 < 3i)) {
            break;
        }
        {
            let _e54 = v_2;
            let _e55 = a;
            let _e56 = p_10;
            let _e57 = dr_burst_frag_snoise(drTex0, drSampler0, _e56);
            v_2 = (_e54 + (_e55 * _e57));
            let _e60 = p_10;
            p_10 = (_e60 * 2.02f);
            let _e63 = a;
            a = (_e63 * 0.5f);
        }
        continuing {
            let _e51 = i_1;
            i_1 = (_e51 + 1i);
        }
    }
    let _e66 = v_2;
    return _e66;
}

fn dr_burst_frag_fbm4_(drTex0: texture_2d<f32>, drSampler0: sampler, p_11: vec3<f32>) -> f32 {
    var p_12: vec3<f32>;
    var v_3: f32 = 0f;
    var a_1: f32 = 0.5f;
    var i_2: i32 = 0i;

    p_12 = p_11;
    loop {
        let _e47 = i_2;
        if !((_e47 < 4i)) {
            break;
        }
        {
            let _e54 = v_3;
            let _e55 = a_1;
            let _e56 = p_12;
            let _e57 = dr_burst_frag_snoise(drTex0, drSampler0, _e56);
            v_3 = (_e54 + (_e55 * _e57));
            let _e60 = p_12;
            p_12 = ((_e60 * 2.03f) + vec3<f32>(17.3f, 5.1f, 9.7f));
            let _e68 = a_1;
            a_1 = (_e68 * 0.5f);
        }
        continuing {
            let _e51 = i_2;
            i_2 = (_e51 + 1i);
        }
    }
    let _e71 = v_3;
    return _e71;
}

fn dr_burst_frag_ridged(drTex0: texture_2d<f32>, drSampler0: sampler, p_13: vec3<f32>, unusedOctaves: i32) -> f32 {
    var p_14: vec3<f32>;
    var unusedOctaves_1: i32;
    var v_4: f32 = 0f;
    var a_2: f32 = 0.5f;
    var i_3: i32 = 0i;

    p_14 = p_13;
    unusedOctaves_1 = unusedOctaves;
    loop {
        let _e49 = i_3;
        if !((_e49 < 4i)) {
            break;
        }
        {
            let _e56 = v_4;
            let _e57 = a_2;
            let _e59 = p_14;
            let _e60 = dr_burst_frag_snoise(drTex0, drSampler0, _e59);
            v_4 = (_e56 + (_e57 * (1f - abs(_e60))));
            let _e65 = p_14;
            p_14 = (_e65 * 2.06f);
            let _e68 = a_2;
            a_2 = (_e68 * 0.5f);
        }
        continuing {
            let _e53 = i_3;
            i_3 = (_e53 + 1i);
        }
    }
    let _e71 = v_4;
    return _e71;
}

fn dr_burst_frag_curlNoise(drTex0: texture_2d<f32>, drSampler0: sampler, p_15: vec3<f32>) -> vec3<f32> {
    var p_16: vec3<f32>;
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

    p_16 = p_15;
    let _e43 = e;
    dx = vec3<f32>(_e43, 0f, 0f);
    let _e49 = e;
    dy = vec3<f32>(0f, _e49, 0f);
    let _e55 = e;
    dz = vec3<f32>(0f, 0f, _e55);
    let _e58 = p_16;
    let _e59 = dx;
    let _e61 = dr_burst_frag_snoise(drTex0, drSampler0, (_e58 - _e59));
    x0_1 = _e61;
    let _e63 = p_16;
    let _e64 = dx;
    let _e66 = dr_burst_frag_snoise(drTex0, drSampler0, (_e63 + _e64));
    x1_1 = _e66;
    let _e68 = p_16;
    let _e69 = dy;
    let _e71 = dr_burst_frag_snoise(drTex0, drSampler0, (_e68 - _e69));
    y0_ = _e71;
    let _e73 = p_16;
    let _e74 = dy;
    let _e76 = dr_burst_frag_snoise(drTex0, drSampler0, (_e73 + _e74));
    y1_ = _e76;
    let _e78 = p_16;
    let _e79 = dz;
    let _e81 = dr_burst_frag_snoise(drTex0, drSampler0, (_e78 - _e79));
    z0_ = _e81;
    let _e83 = p_16;
    let _e84 = dz;
    let _e86 = dr_burst_frag_snoise(drTex0, drSampler0, (_e83 + _e84));
    z1_ = _e86;
    let _e88 = p_16;
    pb = (_e88 + vec3<f32>(31.416f, 47.853f, 12.793f));
    let _e95 = pb;
    let _e96 = dx;
    let _e98 = dr_burst_frag_snoise(drTex0, drSampler0, (_e95 - _e96));
    bx0_ = _e98;
    let _e100 = pb;
    let _e101 = dx;
    let _e103 = dr_burst_frag_snoise(drTex0, drSampler0, (_e100 + _e101));
    bx1_ = _e103;
    let _e105 = pb;
    let _e106 = dy;
    let _e108 = dr_burst_frag_snoise(drTex0, drSampler0, (_e105 - _e106));
    by0_ = _e108;
    let _e110 = pb;
    let _e111 = dy;
    let _e113 = dr_burst_frag_snoise(drTex0, drSampler0, (_e110 + _e111));
    by1_ = _e113;
    let _e115 = pb;
    let _e116 = dz;
    let _e118 = dr_burst_frag_snoise(drTex0, drSampler0, (_e115 - _e116));
    bz0_ = _e118;
    let _e120 = pb;
    let _e121 = dz;
    let _e123 = dr_burst_frag_snoise(drTex0, drSampler0, (_e120 + _e121));
    bz1_ = _e123;
    let _e127 = e;
    inv = (1f / (2f * _e127));
    let _e131 = x1_1;
    let _e132 = x0_1;
    let _e134 = y1_;
    let _e135 = y0_;
    let _e137 = z1_;
    let _e138 = z0_;
    let _e141 = inv;
    grad1_ = (vec3<f32>((_e131 - _e132), (_e134 - _e135), (_e137 - _e138)) * _e141);
    let _e144 = bx1_;
    let _e145 = bx0_;
    let _e147 = by1_;
    let _e148 = by0_;
    let _e150 = bz1_;
    let _e151 = bz0_;
    let _e154 = inv;
    grad2_ = (vec3<f32>((_e144 - _e145), (_e147 - _e148), (_e150 - _e151)) * _e154);
    let _e157 = grad1_;
    let _e158 = grad2_;
    return normalize((cross(_e157, _e158) + vec3(0.00001f)));
}

fn dr_burst_frag_voronoi2_(drTex0: texture_2d<f32>, drSampler0: sampler, p_17: vec2<f32>) -> vec2<f32> {
    var p_18: vec2<f32>;
    var n_1: vec2<f32>;
    var f: vec2<f32>;
    var minDist: f32 = 8f;
    var id: f32 = 0f;
    var j_1: i32 = -1i;
    var i_4: i32;
    var g_1: vec2<f32>;
    var o: vec2<f32>;
    var r_2: vec2<f32>;
    var d: f32;

    p_18 = p_17;
    let _e41 = p_18;
    n_1 = floor(_e41);
    let _e44 = p_18;
    f = fract(_e44);
    loop {
        let _e54 = j_1;
        if !((_e54 <= 1i)) {
            break;
        }
        {
            i_4 = -1i;
            loop {
                let _e64 = i_4;
                if !((_e64 <= 1i)) {
                    break;
                }
                {
                    let _e71 = i_4;
                    let _e73 = j_1;
                    g_1 = vec2<f32>(f32(_e71), f32(_e73));
                    let _e77 = n_1;
                    let _e78 = g_1;
                    let _e84 = dr_burst_frag_hash21_(drTex0, drSampler0, dot((_e77 + _e78), vec2<f32>(7.13f, 113.17f)));
                    o = _e84;
                    let _e86 = g_1;
                    let _e87 = o;
                    let _e89 = f;
                    r_2 = ((_e86 + _e87) - _e89);
                    let _e92 = r_2;
                    let _e93 = r_2;
                    d = dot(_e92, _e93);
                    let _e96 = d;
                    let _e97 = minDist;
                    if (_e96 < _e97) {
                        {
                            let _e99 = d;
                            minDist = _e99;
                            let _e100 = n_1;
                            let _e101 = g_1;
                            let _e107 = dr_burst_frag_hash11_(drTex0, drSampler0, dot((_e100 + _e101), vec2<f32>(31.7f, 57.1f)));
                            id = _e107;
                        }
                    }
                }
                continuing {
                    let _e68 = i_4;
                    i_4 = (_e68 + 1i);
                }
            }
        }
        continuing {
            let _e58 = j_1;
            j_1 = (_e58 + 1i);
        }
    }
    let _e108 = minDist;
    let _e110 = id;
    return vec2<f32>(sqrt(_e108), _e110);
}

fn dr_burst_frag_rot2_(drTex0: texture_2d<f32>, drSampler0: sampler, a_3: f32) -> mat2x2<f32> {
    var a_4: f32;
    var s: f32;
    var c: f32;

    a_4 = a_3;
    let _e41 = a_4;
    s = sin(_e41);
    let _e44 = a_4;
    c = cos(_e44);
    let _e47 = c;
    let _e48 = s;
    let _e50 = s;
    let _e51 = c;
    return mat2x2<f32>(vec2<f32>(_e47, -(_e48)), vec2<f32>(_e50, _e51));
}

fn dr_burst_frag_packNormalToRGB(drTex0: texture_2d<f32>, drSampler0: sampler, normal: vec3<f32>) -> vec3<f32> {
    var normal_1: vec3<f32>;

    normal_1 = normal;
    let _e41 = normal_1;
    return ((normalize(_e41) * 0.5f) + vec3(0.5f));
}

fn dr_burst_frag_unpackRGBToNormal(drTex0: texture_2d<f32>, drSampler0: sampler, rgb: vec3<f32>) -> vec3<f32> {
    var rgb_1: vec3<f32>;

    rgb_1 = rgb;
    let _e42 = rgb_1;
    return ((2f * _e42.xyz) - vec3(1f));
}

fn dr_burst_frag_packDepthToRGBA(drTex0: texture_2d<f32>, drSampler0: sampler, v_5: f32) -> vec4<f32> {
    var v_6: f32;
    var vuf: f32;
    var af: f32;
    var bf: f32;
    var gf: f32;

    v_6 = v_5;
    let _e49 = v_6;
    if (_e49 <= 0f) {
        return vec4<f32>(0f, 0f, 0f, 0f);
    }
    let _e57 = v_6;
    if (_e57 >= 1f) {
        return vec4<f32>(1f, 1f, 1f, 1f);
    }
    let _e66 = v_6;
    let _e75 = dr_burst_frag_drSplitFraction(drTex0, drSampler0, (_e66 * 16777216f), (&vuf));
    af = _e75;
    let _e77 = vuf;
    let _e81 = dr_burst_frag_drSplitFraction(drTex0, drSampler0, (_e77 * dr_burst_frag_ShiftRight8_), (&vuf));
    bf = _e81;
    let _e83 = vuf;
    let _e87 = dr_burst_frag_drSplitFraction(drTex0, drSampler0, (_e83 * dr_burst_frag_ShiftRight8_), (&vuf));
    gf = _e87;
    let _e89 = vuf;
    let _e91 = gf;
    let _e93 = bf;
    let _e95 = af;
    return vec4<f32>((_e89 * dr_burst_frag_Inv255_), (_e91 * dr_burst_frag_PackUpscale), (_e93 * dr_burst_frag_PackUpscale), _e95);
}

fn dr_burst_frag_packDepthToRGB(drTex0: texture_2d<f32>, drSampler0: sampler, v_7: f32) -> vec3<f32> {
    var v_8: f32;
    var vuf_1: f32;
    var bf_1: f32;
    var gf_1: f32;

    v_8 = v_7;
    let _e49 = v_8;
    if (_e49 <= 0f) {
        return vec3<f32>(0f, 0f, 0f);
    }
    let _e56 = v_8;
    if (_e56 >= 1f) {
        return vec3<f32>(1f, 1f, 1f);
    }
    let _e64 = v_8;
    let _e73 = dr_burst_frag_drSplitFraction(drTex0, drSampler0, (_e64 * 65536f), (&vuf_1));
    bf_1 = _e73;
    let _e75 = vuf_1;
    let _e79 = dr_burst_frag_drSplitFraction(drTex0, drSampler0, (_e75 * dr_burst_frag_ShiftRight8_), (&vuf_1));
    gf_1 = _e79;
    let _e81 = vuf_1;
    let _e83 = gf_1;
    let _e85 = bf_1;
    return vec3<f32>((_e81 * dr_burst_frag_Inv255_), (_e83 * dr_burst_frag_PackUpscale), _e85);
}

fn dr_burst_frag_packDepthToRG(drTex0: texture_2d<f32>, drSampler0: sampler, v_9: f32) -> vec2<f32> {
    var v_10: f32;
    var vuf_2: f32;
    var gf_2: f32;

    v_10 = v_9;
    let _e49 = v_10;
    if (_e49 <= 0f) {
        return vec2<f32>(0f, 0f);
    }
    let _e55 = v_10;
    if (_e55 >= 1f) {
        return vec2<f32>(1f, 1f);
    }
    let _e62 = v_10;
    let _e67 = dr_burst_frag_drSplitFraction(drTex0, drSampler0, (_e62 * 256f), (&vuf_2));
    gf_2 = _e67;
    let _e69 = vuf_2;
    let _e71 = gf_2;
    return vec2<f32>((_e69 * dr_burst_frag_Inv255_), _e71);
}

fn dr_burst_frag_unpackRGBAToDepth(drTex0: texture_2d<f32>, drSampler0: sampler, v_11: vec4<f32>) -> f32 {
    var v_12: vec4<f32>;

    v_12 = v_11;
    let _e49 = v_12;
    return dot(_e49, dr_burst_frag_UnpackFactors4_);
}

fn dr_burst_frag_unpackRGBToDepth(drTex0: texture_2d<f32>, drSampler0: sampler, v_13: vec3<f32>) -> f32 {
    var v_14: vec3<f32>;

    v_14 = v_13;
    let _e49 = v_14;
    return dot(_e49, dr_burst_frag_UnpackFactors3_);
}

fn dr_burst_frag_unpackRGToDepth(drTex0: texture_2d<f32>, drSampler0: sampler, v_15: vec2<f32>) -> f32 {
    var v_16: vec2<f32>;

    v_16 = v_15;
    let _e49 = v_16;
    let _e55 = v_16;
    return ((_e49.x * 0.99609375f) + (_e55.y * 0.00390625f));
}

fn dr_burst_frag_pack2HalfToRGBA(drTex0: texture_2d<f32>, drSampler0: sampler, v_17: vec2<f32>) -> vec4<f32> {
    var v_18: vec2<f32>;
    var r_3: vec4<f32>;

    v_18 = v_17;
    let _e49 = v_18;
    let _e51 = v_18;
    let _e56 = v_18;
    let _e58 = v_18;
    r_3 = vec4<f32>(_e49.x, fract((_e51.x * 255f)), _e56.y, fract((_e58.y * 255f)));
    let _e65 = r_3;
    let _e67 = r_3;
    let _e72 = r_3;
    let _e74 = r_3;
    let _e76 = r_3;
    let _e81 = r_3;
    return vec4<f32>((_e65.x - (_e67.y / 255f)), _e72.y, (_e74.z - (_e76.w / 255f)), _e81.w);
}

fn dr_burst_frag_unpackRGBATo2Half(drTex0: texture_2d<f32>, drSampler0: sampler, v_19: vec4<f32>) -> vec2<f32> {
    var v_20: vec4<f32>;

    v_20 = v_19;
    let _e49 = v_20;
    let _e51 = v_20;
    let _e56 = v_20;
    let _e58 = v_20;
    return vec2<f32>((_e49.x + (_e51.y / 255f)), (_e56.z + (_e58.w / 255f)));
}

fn dr_burst_frag_viewZToOrthographicDepth(drTex0: texture_2d<f32>, drSampler0: sampler, viewZ: f32, near: f32, far: f32) -> f32 {
    var viewZ_1: f32;
    var near_1: f32;
    var far_1: f32;

    viewZ_1 = viewZ;
    near_1 = near;
    far_1 = far;
    let _e53 = viewZ_1;
    let _e54 = near_1;
    let _e56 = near_1;
    let _e57 = far_1;
    return ((_e53 + _e54) / (_e56 - _e57));
}

fn dr_burst_frag_orthographicDepthToViewZ(drTex0: texture_2d<f32>, drSampler0: sampler, depth: f32, near_2: f32, far_2: f32) -> f32 {
    var depth_1: f32;
    var near_3: f32;
    var far_3: f32;

    depth_1 = depth;
    near_3 = near_2;
    far_3 = far_2;
    let _e53 = depth_1;
    let _e54 = near_3;
    let _e55 = far_3;
    let _e58 = near_3;
    return ((_e53 * (_e54 - _e55)) - _e58);
}

fn dr_burst_frag_viewZToPerspectiveDepth(drTex0: texture_2d<f32>, drSampler0: sampler, viewZ_2: f32, near_4: f32, far_4: f32) -> f32 {
    var viewZ_3: f32;
    var near_5: f32;
    var far_5: f32;

    viewZ_3 = viewZ_2;
    near_5 = near_4;
    far_5 = far_4;
    let _e53 = near_5;
    let _e54 = viewZ_3;
    let _e56 = far_5;
    let _e58 = far_5;
    let _e59 = near_5;
    let _e61 = viewZ_3;
    return (((_e53 + _e54) * _e56) / ((_e58 - _e59) * _e61));
}

fn dr_burst_frag_perspectiveDepthToViewZ(drTex0: texture_2d<f32>, drSampler0: sampler, depth_2: f32, near_6: f32, far_6: f32) -> f32 {
    var depth_3: f32;
    var near_7: f32;
    var far_7: f32;

    depth_3 = depth_2;
    near_7 = near_6;
    far_7 = far_6;
    let _e53 = near_7;
    let _e54 = far_7;
    let _e56 = far_7;
    let _e57 = near_7;
    let _e59 = depth_3;
    let _e61 = far_7;
    return ((_e53 * _e54) / (((_e56 - _e57) * _e59) - _e61));
}

fn dr_burst_frag_softFade(drTex0: texture_2d<f32>, drSampler0: sampler, sceneDepthTexture: texture_2d<f32>, sceneDepthSampler: sampler, screenUV: vec2<f32>, fragViewZ: f32, near_8: f32, far_8: f32, fadeDist: f32) -> f32 {
    var screenUV_1: vec2<f32>;
    var fragViewZ_1: f32;
    var near_9: f32;
    var far_9: f32;
    var fadeDist_1: f32;
    var packed: f32;
    var sceneViewZ: f32;

    screenUV_1 = screenUV;
    fragViewZ_1 = fragViewZ;
    near_9 = near_8;
    far_9 = far_8;
    fadeDist_1 = fadeDist;
    let _e59 = screenUV_1;
    let _e60 = textureSample(sceneDepthTexture, sceneDepthSampler, _e59);
    let _e61 = dr_burst_frag_unpackRGBAToDepth(drTex0, drSampler0, _e60);
    packed = _e61;
    let _e63 = packed;
    let _e64 = near_9;
    let _e65 = far_9;
    let _e66 = dr_burst_frag_perspectiveDepthToViewZ(drTex0, drSampler0, _e63, _e64, _e65);
    sceneViewZ = _e66;
    let _e68 = fragViewZ_1;
    let _e69 = sceneViewZ;
    let _e71 = fadeDist_1;
    return clamp(((_e68 - _e69) / max(_e71, 0.0001f)), 0f, 1f);
}

fn dr_burst_frag_fresnelTerm(drTex0: texture_2d<f32>, drSampler0: sampler, viewDir: vec3<f32>, normal_2: vec3<f32>, power: f32, scale: f32) -> f32 {
    var viewDir_1: vec3<f32>;
    var normal_3: vec3<f32>;
    var power_1: f32;
    var scale_1: f32;

    viewDir_1 = viewDir;
    normal_3 = normal_2;
    power_1 = power;
    scale_1 = scale;
    let _e55 = scale_1;
    let _e57 = viewDir_1;
    let _e59 = normal_3;
    let _e64 = power_1;
    return clamp((_e55 * pow((1f - abs(dot(normalize(_e57), normalize(_e59)))), _e64)), 0f, 4f);
}

fn dr_burst_frag_dissolveMask(drTex0: texture_2d<f32>, drSampler0: sampler, noiseValue: f32, threshold: f32, edgeWidth: f32) -> vec2<f32> {
    var noiseValue_1: f32;
    var threshold_1: f32;
    var edgeWidth_1: f32;
    var mask: f32;
    var edge: f32;

    noiseValue_1 = noiseValue;
    threshold_1 = threshold;
    edgeWidth_1 = edgeWidth;
    let _e53 = threshold_1;
    let _e54 = noiseValue_1;
    mask = step(_e53, _e54);
    let _e57 = threshold_1;
    let _e58 = threshold_1;
    let _e59 = edgeWidth_1;
    let _e61 = noiseValue_1;
    let _e63 = mask;
    edge = (smoothstep(_e57, (_e58 + _e59), _e61) - _e63);
    let _e66 = mask;
    let _e67 = edge;
    return vec2<f32>(_e66, clamp(_e67, 0f, 1f));
}

fn dr_burst_frag_gradient4_(drTex0: texture_2d<f32>, drSampler0: sampler, c0_: vec3<f32>, c1_: vec3<f32>, c2_: vec3<f32>, c3_: vec3<f32>, t: f32) -> vec3<f32> {
    var c0_1: vec3<f32>;
    var c1_1: vec3<f32>;
    var c2_1: vec3<f32>;
    var c3_1: vec3<f32>;
    var t_1: f32;
    var a_5: vec3<f32>;
    var b: vec3<f32>;

    c0_1 = c0_;
    c1_1 = c1_;
    c2_1 = c2_;
    c3_1 = c3_;
    t_1 = t;
    let _e57 = t_1;
    t_1 = clamp(_e57, 0f, 1f);
    let _e61 = c0_1;
    let _e62 = c1_1;
    let _e65 = t_1;
    a_5 = mix(_e61, _e62, vec3(smoothstep(0f, 0.34f, _e65)));
    let _e70 = a_5;
    let _e71 = c2_1;
    let _e74 = t_1;
    b = mix(_e70, _e71, vec3(smoothstep(0.3f, 0.68f, _e74)));
    let _e79 = b;
    let _e80 = c3_1;
    let _e83 = t_1;
    return mix(_e79, _e80, vec3(smoothstep(0.64f, 1f, _e83)));
}

fn dr_burst_frag_screenUVFromClip(drTex0: texture_2d<f32>, drSampler0: sampler, clipPos: vec4<f32>) -> vec2<f32> {
    var clipPos_1: vec4<f32>;

    clipPos_1 = clipPos;
    let _e49 = clipPos_1;
    let _e51 = clipPos_1;
    return (((_e49.xy / vec2(_e51.w)) * 0.5f) + vec2(0.5f));
}

fn dr_burst_frag_aastep(drTex0: texture_2d<f32>, drSampler0: sampler, threshold_2: f32, value_2: f32) -> f32 {
    var threshold_3: f32;
    var value_3: f32;
    var afwidth: f32;

    threshold_3 = threshold_2;
    value_3 = value_2;
    let _e51 = value_3;
    let _e52 = fwidth(_e51);
    afwidth = (_e52 * 0.7f);
    let _e56 = threshold_3;
    let _e57 = afwidth;
    let _e59 = threshold_3;
    let _e60 = afwidth;
    let _e62 = value_3;
    return smoothstep((_e56 - _e57), (_e59 + _e60), _e62);
}

fn dr_burst_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var fres: f32;
    var heat: f32;
    var dis: vec2<f32>;
    var alpha: f32;
    var color: vec3<f32>;
    var crestFoam: f32;
    var bubbles: f32;
    var plates: f32;
    var rime: f32;
    var fil: f32;
    var arcs: f32;
    var rim: f32;
    var screenUV_2: vec2<f32>;

    let _e47 = dr_burst_frag_vViewDir_1;
    let _e48 = dr_burst_frag_vNormalW_1;
    let _e51 = dr_burst_frag_fresnelTerm(drTex0, drSampler0, _e47, _e48, 2.2f, 1f);
    let _e52 = dr_burst_frag_global.uFresnel;
    fres = (_e51 * _e52);
    let _e55 = dr_burst_frag_vDisp_1;
    heat = clamp(((_e55 * 0.5f) + 0.5f), 0f, 1f);
    let _e64 = heat;
    let _e65 = dr_burst_frag_global.uAge;
    let _e71 = dr_burst_frag_dissolveMask(drTex0, drSampler0, _e64, ((_e65 * 1.15f) - 0.15f), 0.3f);
    dis = _e71;
    let _e73 = dr_burst_frag_global.uOpacity;
    alpha = _e73;
    let _e76 = dr_burst_frag_global.uBurstMode;
    if (_e76 == 0i) {
        {
            let _e79 = dr_burst_frag_global.uColorA;
            let _e80 = dr_burst_frag_global.uColorB;
            let _e81 = dr_burst_frag_global.uColorC;
            let _e82 = dr_burst_frag_global.uColorC;
            let _e86 = heat;
            let _e88 = dr_burst_frag_gradient4_(drTex0, drSampler0, _e79, _e80, _e81, (_e82 * 0.15f), (1f - _e86));
            color = _e88;
            let _e89 = color;
            let _e90 = dis;
            let _e92 = dr_burst_frag_global.uColorA;
            color = (_e89 + ((_e90.y * _e92) * 3f));
            let _e97 = alpha;
            let _e99 = dr_burst_frag_global.uAge;
            let _e102 = fres;
            let _e107 = dis;
            alpha = (_e97 * (((1f - _e99) * (0.55f + (_e102 * 0.8f))) * _e107.x));
        }
    } else {
        let _e111 = dr_burst_frag_global.uBurstMode;
        if (_e111 == 1i) {
            {
                let _e116 = heat;
                crestFoam = smoothstep(0.5f, 0.95f, _e116);
                let _e121 = dr_burst_frag_vNormalW_1;
                let _e125 = dr_burst_frag_vNormalW_1;
                let _e131 = dr_burst_frag_global.uSeed;
                let _e134 = dr_burst_frag_voronoi2_(drTex0, drSampler0, (((_e121.xy * 11f) + vec2((_e125.z * 4f))) + vec2(_e131)));
                bubbles = smoothstep(0.55f, 0.05f, _e134.x);
                let _e138 = dr_burst_frag_global.uColorA;
                let _e139 = dr_burst_frag_global.uColorB;
                let _e140 = heat;
                color = mix(_e138, _e139, vec3((_e140 * 0.85f)));
                let _e145 = color;
                let _e146 = dr_burst_frag_global.uColorC;
                let _e149 = bubbles;
                let _e153 = crestFoam;
                color = mix(_e145, (_e146 * (0.75f + (0.5f * _e149))), vec3(_e153));
                let _e156 = color;
                let _e157 = dr_burst_frag_global.uColorC;
                let _e158 = fres;
                color = (_e156 + ((_e157 * _e158) * 0.9f));
                let _e163 = alpha;
                let _e165 = dr_burst_frag_global.uAge;
                let _e168 = fres;
                let _e172 = crestFoam;
                let _e177 = dis;
                alpha = (_e163 * (((1f - _e165) * ((0.2f + (_e168 * 0.85f)) + (_e172 * 0.8f))) * _e177.x));
            }
        } else {
            let _e181 = dr_burst_frag_global.uBurstMode;
            if (_e181 == 2i) {
                {
                    let _e184 = dr_burst_frag_global.uColorA;
                    let _e185 = dr_burst_frag_global.uColorB;
                    let _e186 = fres;
                    color = mix(_e184, _e185, vec3(_e186));
                    let _e189 = alpha;
                    let _e191 = dr_burst_frag_global.uAge;
                    let _e193 = fres;
                    let _e197 = dis;
                    alpha = (_e189 * ((((1f - _e191) * _e193) * 0.85f) * _e197.x));
                }
            } else {
                let _e201 = dr_burst_frag_global.uBurstMode;
                if (_e201 == 3i) {
                    {
                        let _e204 = dr_burst_frag_global.uColorA;
                        let _e205 = dr_burst_frag_global.uColorB;
                        let _e206 = heat;
                        color = mix(_e204, _e205, vec3((_e206 * 0.8f)));
                        let _e211 = alpha;
                        let _e213 = dr_burst_frag_global.uAge;
                        let _e216 = heat;
                        let _e221 = dis;
                        alpha = (_e211 * (((1f - _e213) * (0.5f + (_e216 * 0.4f))) * _e221.x));
                    }
                } else {
                    let _e225 = dr_burst_frag_global.uBurstMode;
                    if (_e225 == 4i) {
                        {
                            let _e230 = heat;
                            plates = smoothstep(0.42f, 0.95f, _e230);
                            let _e235 = dr_burst_frag_vNormalW_1;
                            let _e239 = dr_burst_frag_vNormalW_1;
                            let _e245 = dr_burst_frag_global.uSeed;
                            let _e248 = dr_burst_frag_voronoi2_(drTex0, drSampler0, (((_e235.xy * 9f) + vec2((_e239.z * 3f))) + vec2(_e245)));
                            rime = smoothstep(0.55f, 0.05f, _e248.x);
                            let _e252 = dr_burst_frag_global.uColorA;
                            let _e253 = dr_burst_frag_global.uColorB;
                            let _e254 = heat;
                            color = mix(_e252, _e253, vec3((_e254 * 0.9f)));
                            let _e259 = color;
                            let _e260 = dr_burst_frag_global.uColorC;
                            let _e263 = rime;
                            let _e267 = plates;
                            color = mix(_e259, (_e260 * (0.7f + (0.6f * _e263))), vec3(_e267));
                            let _e270 = color;
                            let _e271 = dr_burst_frag_global.uColorC;
                            let _e272 = fres;
                            color = (_e270 + ((_e271 * _e272) * 1.3f));
                            let _e277 = alpha;
                            let _e279 = dr_burst_frag_global.uAge;
                            let _e282 = fres;
                            let _e286 = plates;
                            let _e291 = dis;
                            alpha = (_e277 * (((1f - _e279) * ((0.16f + (_e282 * 0.95f)) + (_e286 * 0.7f))) * _e291.x));
                        }
                    } else {
                        {
                            let _e295 = dr_burst_frag_vNormalW_1;
                            let _e297 = dr_burst_frag_global.uAge;
                            let _e302 = dr_burst_frag_global.uSeed;
                            let _e308 = dr_burst_frag_global.uTime;
                            let _e315 = dr_burst_frag_ridged(drTex0, drSampler0, (((_e295 * (5f + (_e297 * 7f))) + vec3((_e302 * 9f))) + vec3<f32>(0f, (_e308 * 3.4f), 0f)), 4i);
                            fil = _e315;
                            let _e319 = fil;
                            let _e322 = dr_burst_frag_global.uAge;
                            arcs = (smoothstep(0.8f, 0.97f, _e319) * (1f - (_e322 * 0.6f)));
                            let _e328 = fres;
                            rim = pow(_e328, 1.6f);
                            let _e332 = dr_burst_frag_global.uColorA;
                            let _e333 = dr_burst_frag_global.uColorB;
                            let _e334 = heat;
                            color = mix(_e332, _e333, vec3((_e334 * 0.5f)));
                            let _e339 = color;
                            let _e340 = dr_burst_frag_global.uColorC;
                            let _e341 = arcs;
                            color = mix(_e339, _e340, vec3(_e341));
                            let _e344 = color;
                            let _e345 = dr_burst_frag_global.uColorC;
                            let _e346 = rim;
                            let _e350 = dr_burst_frag_global.uColorC;
                            let _e351 = arcs;
                            color = (_e344 + (((_e345 * _e346) * 1.2f) + ((_e350 * _e351) * 2.4f)));
                            let _e357 = alpha;
                            let _e359 = dr_burst_frag_global.uAge;
                            let _e361 = rim;
                            let _e364 = arcs;
                            let _e369 = dis;
                            alpha = (_e357 * (((1f - _e359) * ((_e361 * 0.55f) + (_e364 * 0.9f))) * _e369.x));
                        }
                    }
                }
            }
        }
    }
    let _e373 = alpha;
    alpha = clamp(_e373, 0f, 1f);
    let _e377 = dr_burst_frag_drWindowXY_1;
    let _e378 = dr_burst_frag_global.uResolution;
    screenUV_2 = (_e377 / _e378);
    let _e381 = alpha;
    let _e382 = screenUV_2;
    let _e383 = dr_burst_frag_vViewZ_1;
    let _e384 = dr_burst_frag_global.uCameraNear;
    let _e385 = dr_burst_frag_global.uCameraFar;
    let _e387 = dr_burst_frag_softFade(drTex0, drSampler0, drTex0, drSampler0, _e382, _e383, _e384, _e385, 0.6f);
    alpha = (_e381 * _e387);
    let _e389 = alpha;
    if (_e389 < 0.004f) {
        discard;
    }
    let _e392 = color;
    let _e393 = dr_burst_frag_global.uIntensity;
    let _e394 = dr_burst_frag_global.uGlobalGlow;
    let _e398 = dr_burst_frag_global.uShaderIntensity;
    color = (_e392 * ((_e393 * _e394) * mix(0.7f, 1f, _e398)));
    let _e402 = color;
    let _e403 = alpha;
    dr_burst_frag_drColor = vec4<f32>(_e402.x, _e402.y, _e402.z, _e403);
    return;
}

fn dr_burst_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drWindowXY: vec2<f32>, vNormalW: vec3<f32>, vViewDir: vec3<f32>, vDisp: f32, vUv: vec2<f32>, vViewZ: f32) -> dr_burst_frag_FragmentOutput {
    dr_burst_frag_drWindowXY_1 = drWindowXY;
    dr_burst_frag_vNormalW_1 = vNormalW;
    dr_burst_frag_vViewDir_1 = vViewDir;
    dr_burst_frag_vDisp_1 = vDisp;
    dr_burst_frag_vUv_1 = vUv;
    dr_burst_frag_vViewZ_1 = vViewZ;
    dr_burst_frag_main_1(drTex0, drSampler0);
    let _e77 = dr_burst_frag_drColor;
    return dr_burst_frag_FragmentOutput(_e77);
}
`}},"agiu85.19bvmmb":{name:"residue",vertex:{uniforms:[{name:"uLightDir",type:"vec3"},{name:"modelMatrix",type:"mat4"},{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_residue_vertResult.dr_residue_vert_vUv"},{name:"vLight",type:"vec3",read:"dr_residue_vertResult.dr_residue_vert_vLight"}],wgsl:`fn dr_residue_vert(arg_uLightDir: vec3f, arg_modelMatrix: mat4x4f, arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_residue_vert_global = dr_residue_vert_DrInputs(arg_uLightDir, arg_modelMatrix, arg_modelViewMatrix, arg_projectionMatrix);
dr_residue_vertResult = dr_residue_vert_main(in_position, in_uv);
return dr_residue_vertResult.dr_residue_vert_gl_Position;
}
var<private> dr_residue_vertResult: dr_residue_vert_VertexOutput;
struct dr_residue_vert_DrInputs {
    uLightDir: vec3<f32>,
    modelMatrix: mat4x4<f32>,
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_residue_vert_VertexOutput {
    dr_residue_vert_vUv: vec2<f32>,
    dr_residue_vert_vLight: vec3<f32>,
    dr_residue_vert_gl_Position: vec4<f32>,
}

var<private> dr_residue_vert_position_1: vec3<f32>;
var<private> dr_residue_vert_uv_1: vec2<f32>;
var<private> dr_residue_vert_vUv: vec2<f32>;
var<private> dr_residue_vert_vLight: vec3<f32>;
var<private> dr_residue_vert_global: dr_residue_vert_DrInputs;
var<private> dr_residue_vert_gl_Position: vec4<f32>;

fn dr_residue_vert_main_1() {
    var ax: vec3<f32>;
    var ay: vec3<f32>;
    var az: vec3<f32>;

    let _e12 = dr_residue_vert_uv_1;
    dr_residue_vert_vUv = _e12;
    let _e15 = dr_residue_vert_global.modelMatrix[0];
    ax = normalize(_e15.xyz);
    let _e21 = dr_residue_vert_global.modelMatrix[1];
    ay = normalize(_e21.xyz);
    let _e27 = dr_residue_vert_global.modelMatrix[2];
    az = normalize(_e27.xyz);
    let _e31 = dr_residue_vert_global.uLightDir;
    let _e32 = ax;
    let _e34 = dr_residue_vert_global.uLightDir;
    let _e35 = ay;
    let _e37 = dr_residue_vert_global.uLightDir;
    let _e38 = az;
    dr_residue_vert_vLight = normalize(vec3<f32>(dot(_e31, _e32), dot(_e34, _e35), -(dot(_e37, _e38))));
    let _e44 = dr_residue_vert_global.projectionMatrix;
    let _e45 = dr_residue_vert_global.modelViewMatrix;
    let _e47 = dr_residue_vert_position_1;
    dr_residue_vert_gl_Position = ((_e44 * _e45) * vec4<f32>(_e47.x, _e47.y, _e47.z, 1f));
    return;
}

fn dr_residue_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_residue_vert_VertexOutput {
    dr_residue_vert_position_1 = position;
    dr_residue_vert_uv_1 = uv;
    dr_residue_vert_main_1();
    let _e21 = dr_residue_vert_vUv;
    let _e23 = dr_residue_vert_vLight;
    let _e25 = dr_residue_vert_gl_Position;
    return dr_residue_vert_VertexOutput(_e21, _e23, _e25);
}
`},fragment:{uniforms:[{name:"uDecalType",type:"int"},{name:"uTime",type:"float"},{name:"uAge",type:"float"},{name:"uSeed",type:"float"},{name:"uIntensity",type:"float"},{name:"uWidth",type:"float"},{name:"uRadius",type:"float"},{name:"uColorA",type:"vec3"},{name:"uColorB",type:"vec3"},{name:"uGlobalGlow",type:"float"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vLight",type:"vec3"}],outputs:[],wgsl:`fn dr_residue_frag(arg_uDecalType: i32, arg_uTime: f32, arg_uAge: f32, arg_uSeed: f32, arg_uIntensity: f32, arg_uWidth: f32, arg_uRadius: f32, arg_uColorA: vec3f, arg_uColorB: vec3f, arg_uGlobalGlow: f32, in_vUv: vec2f, in_vLight: vec3f) -> vec4f {
dr_residue_frag_global = dr_residue_frag_DrInputs(arg_uDecalType, arg_uTime, arg_uAge, arg_uSeed, arg_uIntensity, arg_uWidth, arg_uRadius, arg_uColorA, arg_uColorB, arg_uGlobalGlow);
let drResult = dr_residue_frag_main(in_vUv, in_vLight);
return drResult.dr_residue_frag_drColor;
}
struct dr_residue_frag_DrInputs {
    uDecalType: i32,
    uTime: f32,
    uAge: f32,
    uSeed: f32,
    uIntensity: f32,
    uWidth: f32,
    uRadius: f32,
    uColorA: vec3<f32>,
    uColorB: vec3<f32>,
    uGlobalGlow: f32,
}

struct dr_residue_frag_FragmentOutput {
    dr_residue_frag_drColor: vec4<f32>,
}

const dr_residue_frag_PackUpscale: f32 = 1.0039216f;
const dr_residue_frag_UnpackDownscale: f32 = 0.99609375f;
const dr_residue_frag_ShiftRight8_: f32 = 0.00390625f;
const dr_residue_frag_Inv255_: f32 = 0.003921569f;
const dr_residue_frag_PackFactors: vec4<f32> = vec4<f32>(1f, 256f, 65536f, 16777216f);
const dr_residue_frag_UnpackFactors2_: vec2<f32> = vec2<f32>(0.99609375f, 0.00390625f);
const dr_residue_frag_UnpackFactors3_: vec3<f32> = vec3<f32>(0.99609375f, 0.0038909912f, 0.000015258789f);
const dr_residue_frag_UnpackFactors4_: vec4<f32> = vec4<f32>(0.99609375f, 0.0038909912f, 0.000015199184f, 0.000000059604645f);

var<private> dr_residue_frag_vUv_1: vec2<f32>;
var<private> dr_residue_frag_vLight_1: vec3<f32>;
var<private> dr_residue_frag_drColor: vec4<f32>;
var<private> dr_residue_frag_global: dr_residue_frag_DrInputs;

fn dr_residue_frag_drSplitFraction(value: f32, whole: ptr<function, f32>) -> f32 {
    var value_1: f32;

    value_1 = value;
    let _e26 = value_1;
    (*whole) = trunc(_e26);
    let _e28 = value_1;
    let _e29 = (*whole);
    return (_e28 - _e29);
}

fn dr_residue_frag_mod289v3_(x: vec3<f32>) -> vec3<f32> {
    var x_1: vec3<f32>;

    x_1 = x;
    let _e25 = x_1;
    let _e26 = x_1;
    return (_e25 - (floor((_e26 * 0.0034602077f)) * 289f));
}

fn dr_residue_frag_mod289v4_(x_2: vec4<f32>) -> vec4<f32> {
    var x_3: vec4<f32>;

    x_3 = x_2;
    let _e25 = x_3;
    let _e26 = x_3;
    return (_e25 - (floor((_e26 * 0.0034602077f)) * 289f));
}

fn dr_residue_frag_permute289_(x_4: vec4<f32>) -> vec4<f32> {
    var x_5: vec4<f32>;

    x_5 = x_4;
    let _e25 = x_5;
    let _e31 = x_5;
    let _e33 = dr_residue_frag_mod289v4_((((_e25 * 34f) + vec4(1f)) * _e31));
    return _e33;
}

fn dr_residue_frag_taylorInvSqrt4_(r: vec4<f32>) -> vec4<f32> {
    var r_1: vec4<f32>;

    r_1 = r;
    let _e27 = r_1;
    return (vec4(1.7928429f) - (0.85373473f * _e27));
}

fn dr_residue_frag_hash11_(p: f32) -> f32 {
    var p_1: f32;

    p_1 = p;
    let _e25 = p_1;
    p_1 = fract((_e25 * 0.1031f));
    let _e29 = p_1;
    let _e30 = p_1;
    p_1 = (_e29 * (_e30 + 33.33f));
    let _e34 = p_1;
    let _e35 = p_1;
    let _e36 = p_1;
    p_1 = (_e34 * (_e35 + _e36));
    let _e39 = p_1;
    return fract(_e39);
}

fn dr_residue_frag_hash21_(p_2: f32) -> vec2<f32> {
    var p_3: f32;
    var p3_: vec3<f32>;

    p_3 = p_2;
    let _e25 = p_3;
    p3_ = fract((vec3(_e25) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e34 = p3_;
    let _e35 = p3_;
    let _e36 = p3_;
    p3_ = (_e34 + vec3(dot(_e35, (_e36.yzx + vec3(33.33f)))));
    let _e44 = p3_;
    let _e46 = p3_;
    let _e49 = p3_;
    return fract(((_e44.xx + _e46.yz) * _e49.zy));
}

fn dr_residue_frag_hash31_(p_4: f32) -> vec3<f32> {
    var p_5: f32;
    var p3_1: vec3<f32>;

    p_5 = p_4;
    let _e25 = p_5;
    p3_1 = fract((vec3(_e25) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e34 = p3_1;
    let _e35 = p3_1;
    let _e36 = p3_1;
    p3_1 = (_e34 + vec3(dot(_e35, (_e36.yxz + vec3(33.33f)))));
    let _e44 = p3_1;
    let _e46 = p3_1;
    let _e49 = p3_1;
    return fract(((_e44.xxy + _e46.yzz) * _e49.zyx));
}

fn dr_residue_frag_hash13_(p3_2: vec3<f32>) -> f32 {
    var p3_3: vec3<f32>;

    p3_3 = p3_2;
    let _e25 = p3_3;
    p3_3 = fract((_e25 * 0.1031f));
    let _e29 = p3_3;
    let _e30 = p3_3;
    let _e31 = p3_3;
    p3_3 = (_e29 + vec3(dot(_e30, (_e31.zyx + vec3(31.32f)))));
    let _e39 = p3_3;
    let _e41 = p3_3;
    let _e44 = p3_3;
    return fract(((_e39.x + _e41.y) * _e44.z));
}

fn dr_residue_frag_snoise(v: vec3<f32>) -> f32 {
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
    var p_6: vec4<f32>;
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
    var p3_4: vec3<f32>;
    var norm: vec4<f32>;
    var m: vec4<f32>;

    v_1 = v;
    let _e39 = v_1;
    let _e40 = v_1;
    let _e41 = C;
    i = floor((_e39 + vec3(dot(_e40, _e41.yyy))));
    let _e48 = v_1;
    let _e49 = i;
    let _e51 = i;
    let _e52 = C;
    x0_ = ((_e48 - _e49) + vec3(dot(_e51, _e52.xxx)));
    let _e58 = x0_;
    let _e60 = x0_;
    g = step(_e58.yzx, _e60.xyz);
    let _e65 = g;
    l = (vec3(1f) - _e65);
    let _e69 = g;
    let _e71 = l;
    i1_ = min(_e69.xyz, _e71.zxy);
    let _e75 = g;
    let _e77 = l;
    i2_ = max(_e75.xyz, _e77.zxy);
    let _e81 = x0_;
    let _e82 = i1_;
    let _e84 = C;
    x1_ = ((_e81 - _e82) + _e84.xxx);
    let _e88 = x0_;
    let _e89 = i2_;
    let _e91 = C;
    x2_ = ((_e88 - _e89) + _e91.yyy);
    let _e95 = x0_;
    let _e96 = D;
    x3_ = (_e95 - _e96.yyy);
    let _e100 = i;
    let _e101 = dr_residue_frag_mod289v3_(_e100);
    i = _e101;
    let _e102 = i;
    let _e105 = i1_;
    let _e107 = i2_;
    let _e113 = dr_residue_frag_permute289_((vec4(_e102.z) + vec4<f32>(0f, _e105.z, _e107.z, 1f)));
    let _e114 = i;
    let _e119 = i1_;
    let _e121 = i2_;
    let _e126 = dr_residue_frag_permute289_(((_e113 + vec4(_e114.y)) + vec4<f32>(0f, _e119.y, _e121.y, 1f)));
    let _e127 = i;
    let _e132 = i1_;
    let _e134 = i2_;
    let _e139 = dr_residue_frag_permute289_(((_e126 + vec4(_e127.x)) + vec4<f32>(0f, _e132.x, _e134.x, 1f)));
    p_6 = _e139;
    let _e143 = n;
    let _e144 = D;
    let _e147 = D;
    ns = ((_e143 * _e144.wyz) - _e147.xzx);
    let _e151 = p_6;
    let _e153 = p_6;
    let _e154 = ns;
    let _e157 = ns;
    j = (_e151 - (49f * floor(((_e153 * _e154.z) * _e157.z))));
    let _e164 = j;
    let _e165 = ns;
    x_6 = floor((_e164 * _e165.z));
    let _e170 = j;
    let _e172 = x_6;
    y = floor((_e170 - (7f * _e172)));
    let _e177 = x_6;
    let _e178 = ns;
    let _e181 = ns;
    x_7 = ((_e177 * _e178.x) + _e181.yyyy);
    let _e185 = y;
    let _e186 = ns;
    let _e189 = ns;
    y_1 = ((_e185 * _e186.x) + _e189.yyyy);
    let _e194 = x_7;
    let _e198 = y_1;
    h = ((vec4(1f) - abs(_e194)) - abs(_e198));
    let _e202 = x_7;
    let _e203 = _e202.xy;
    let _e204 = y_1;
    let _e205 = _e204.xy;
    b0_ = vec4<f32>(_e203.x, _e203.y, _e205.x, _e205.y);
    let _e212 = x_7;
    let _e213 = _e212.zw;
    let _e214 = y_1;
    let _e215 = _e214.zw;
    b1_ = vec4<f32>(_e213.x, _e213.y, _e215.x, _e215.y);
    let _e222 = b0_;
    s0_ = ((floor(_e222) * 2f) + vec4(1f));
    let _e230 = b1_;
    s1_ = ((floor(_e230) * 2f) + vec4(1f));
    let _e238 = h;
    sh = -(step(_e238, vec4(0f)));
    let _e244 = b0_;
    let _e246 = s0_;
    let _e248 = sh;
    a0_ = (_e244.xzyw + (_e246.xzyw * _e248.xxyy));
    let _e253 = b1_;
    let _e255 = s1_;
    let _e257 = sh;
    a1_ = (_e253.xzyw + (_e255.xzyw * _e257.zzww));
    let _e262 = a0_;
    let _e263 = _e262.xy;
    let _e264 = h;
    p0_ = vec3<f32>(_e263.x, _e263.y, _e264.x);
    let _e270 = a0_;
    let _e271 = _e270.zw;
    let _e272 = h;
    p1_ = vec3<f32>(_e271.x, _e271.y, _e272.y);
    let _e278 = a1_;
    let _e279 = _e278.xy;
    let _e280 = h;
    p2_ = vec3<f32>(_e279.x, _e279.y, _e280.z);
    let _e286 = a1_;
    let _e287 = _e286.zw;
    let _e288 = h;
    p3_4 = vec3<f32>(_e287.x, _e287.y, _e288.w);
    let _e294 = p0_;
    let _e295 = p0_;
    let _e297 = p1_;
    let _e298 = p1_;
    let _e300 = p2_;
    let _e301 = p2_;
    let _e303 = p3_4;
    let _e304 = p3_4;
    let _e307 = dr_residue_frag_taylorInvSqrt4_(vec4<f32>(dot(_e294, _e295), dot(_e297, _e298), dot(_e300, _e301), dot(_e303, _e304)));
    norm = _e307;
    let _e309 = p0_;
    let _e310 = norm;
    p0_ = (_e309 * _e310.x);
    let _e313 = p1_;
    let _e314 = norm;
    p1_ = (_e313 * _e314.y);
    let _e317 = p2_;
    let _e318 = norm;
    p2_ = (_e317 * _e318.z);
    let _e321 = p3_4;
    let _e322 = norm;
    p3_4 = (_e321 * _e322.w);
    let _e326 = x0_;
    let _e327 = x0_;
    let _e329 = x1_;
    let _e330 = x1_;
    let _e332 = x2_;
    let _e333 = x2_;
    let _e335 = x3_;
    let _e336 = x3_;
    m = max((vec4(0.6f) - vec4<f32>(dot(_e326, _e327), dot(_e329, _e330), dot(_e332, _e333), dot(_e335, _e336))), vec4(0f));
    let _e345 = m;
    let _e346 = m;
    m = (_e345 * _e346);
    let _e349 = m;
    let _e350 = m;
    let _e352 = p0_;
    let _e353 = x0_;
    let _e355 = p1_;
    let _e356 = x1_;
    let _e358 = p2_;
    let _e359 = x2_;
    let _e361 = p3_4;
    let _e362 = x3_;
    return (42f * dot((_e349 * _e350), vec4<f32>(dot(_e352, _e353), dot(_e355, _e356), dot(_e358, _e359), dot(_e361, _e362))));
}

fn dr_residue_frag_snoise01_(p_7: vec3<f32>) -> f32 {
    var p_8: vec3<f32>;

    p_8 = p_7;
    let _e25 = p_8;
    let _e26 = dr_residue_frag_snoise(_e25);
    return ((_e26 * 0.5f) + 0.5f);
}

fn dr_residue_frag_fbm3_(p_9: vec3<f32>) -> f32 {
    var p_10: vec3<f32>;
    var v_2: f32 = 0f;
    var a: f32 = 0.5f;
    var i_1: i32 = 0i;

    p_10 = p_9;
    loop {
        let _e31 = i_1;
        if !((_e31 < 3i)) {
            break;
        }
        {
            let _e38 = v_2;
            let _e39 = a;
            let _e40 = p_10;
            let _e41 = dr_residue_frag_snoise(_e40);
            v_2 = (_e38 + (_e39 * _e41));
            let _e44 = p_10;
            p_10 = (_e44 * 2.02f);
            let _e47 = a;
            a = (_e47 * 0.5f);
        }
        continuing {
            let _e35 = i_1;
            i_1 = (_e35 + 1i);
        }
    }
    let _e50 = v_2;
    return _e50;
}

fn dr_residue_frag_fbm4_(p_11: vec3<f32>) -> f32 {
    var p_12: vec3<f32>;
    var v_3: f32 = 0f;
    var a_1: f32 = 0.5f;
    var i_2: i32 = 0i;

    p_12 = p_11;
    loop {
        let _e31 = i_2;
        if !((_e31 < 4i)) {
            break;
        }
        {
            let _e38 = v_3;
            let _e39 = a_1;
            let _e40 = p_12;
            let _e41 = dr_residue_frag_snoise(_e40);
            v_3 = (_e38 + (_e39 * _e41));
            let _e44 = p_12;
            p_12 = ((_e44 * 2.03f) + vec3<f32>(17.3f, 5.1f, 9.7f));
            let _e52 = a_1;
            a_1 = (_e52 * 0.5f);
        }
        continuing {
            let _e35 = i_2;
            i_2 = (_e35 + 1i);
        }
    }
    let _e55 = v_3;
    return _e55;
}

fn dr_residue_frag_ridged(p_13: vec3<f32>, unusedOctaves: i32) -> f32 {
    var p_14: vec3<f32>;
    var unusedOctaves_1: i32;
    var v_4: f32 = 0f;
    var a_2: f32 = 0.5f;
    var i_3: i32 = 0i;

    p_14 = p_13;
    unusedOctaves_1 = unusedOctaves;
    loop {
        let _e33 = i_3;
        if !((_e33 < 4i)) {
            break;
        }
        {
            let _e40 = v_4;
            let _e41 = a_2;
            let _e43 = p_14;
            let _e44 = dr_residue_frag_snoise(_e43);
            v_4 = (_e40 + (_e41 * (1f - abs(_e44))));
            let _e49 = p_14;
            p_14 = (_e49 * 2.06f);
            let _e52 = a_2;
            a_2 = (_e52 * 0.5f);
        }
        continuing {
            let _e37 = i_3;
            i_3 = (_e37 + 1i);
        }
    }
    let _e55 = v_4;
    return _e55;
}

fn dr_residue_frag_curlNoise(p_15: vec3<f32>) -> vec3<f32> {
    var p_16: vec3<f32>;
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

    p_16 = p_15;
    let _e27 = e;
    dx = vec3<f32>(_e27, 0f, 0f);
    let _e33 = e;
    dy = vec3<f32>(0f, _e33, 0f);
    let _e39 = e;
    dz = vec3<f32>(0f, 0f, _e39);
    let _e42 = p_16;
    let _e43 = dx;
    let _e45 = dr_residue_frag_snoise((_e42 - _e43));
    x0_1 = _e45;
    let _e47 = p_16;
    let _e48 = dx;
    let _e50 = dr_residue_frag_snoise((_e47 + _e48));
    x1_1 = _e50;
    let _e52 = p_16;
    let _e53 = dy;
    let _e55 = dr_residue_frag_snoise((_e52 - _e53));
    y0_ = _e55;
    let _e57 = p_16;
    let _e58 = dy;
    let _e60 = dr_residue_frag_snoise((_e57 + _e58));
    y1_ = _e60;
    let _e62 = p_16;
    let _e63 = dz;
    let _e65 = dr_residue_frag_snoise((_e62 - _e63));
    z0_ = _e65;
    let _e67 = p_16;
    let _e68 = dz;
    let _e70 = dr_residue_frag_snoise((_e67 + _e68));
    z1_ = _e70;
    let _e72 = p_16;
    pb = (_e72 + vec3<f32>(31.416f, 47.853f, 12.793f));
    let _e79 = pb;
    let _e80 = dx;
    let _e82 = dr_residue_frag_snoise((_e79 - _e80));
    bx0_ = _e82;
    let _e84 = pb;
    let _e85 = dx;
    let _e87 = dr_residue_frag_snoise((_e84 + _e85));
    bx1_ = _e87;
    let _e89 = pb;
    let _e90 = dy;
    let _e92 = dr_residue_frag_snoise((_e89 - _e90));
    by0_ = _e92;
    let _e94 = pb;
    let _e95 = dy;
    let _e97 = dr_residue_frag_snoise((_e94 + _e95));
    by1_ = _e97;
    let _e99 = pb;
    let _e100 = dz;
    let _e102 = dr_residue_frag_snoise((_e99 - _e100));
    bz0_ = _e102;
    let _e104 = pb;
    let _e105 = dz;
    let _e107 = dr_residue_frag_snoise((_e104 + _e105));
    bz1_ = _e107;
    let _e111 = e;
    inv = (1f / (2f * _e111));
    let _e115 = x1_1;
    let _e116 = x0_1;
    let _e118 = y1_;
    let _e119 = y0_;
    let _e121 = z1_;
    let _e122 = z0_;
    let _e125 = inv;
    grad1_ = (vec3<f32>((_e115 - _e116), (_e118 - _e119), (_e121 - _e122)) * _e125);
    let _e128 = bx1_;
    let _e129 = bx0_;
    let _e131 = by1_;
    let _e132 = by0_;
    let _e134 = bz1_;
    let _e135 = bz0_;
    let _e138 = inv;
    grad2_ = (vec3<f32>((_e128 - _e129), (_e131 - _e132), (_e134 - _e135)) * _e138);
    let _e141 = grad1_;
    let _e142 = grad2_;
    return normalize((cross(_e141, _e142) + vec3(0.00001f)));
}

fn dr_residue_frag_voronoi2_(p_17: vec2<f32>) -> vec2<f32> {
    var p_18: vec2<f32>;
    var n_1: vec2<f32>;
    var f: vec2<f32>;
    var minDist: f32 = 8f;
    var id: f32 = 0f;
    var j_1: i32 = -1i;
    var i_4: i32;
    var g_1: vec2<f32>;
    var o: vec2<f32>;
    var r_2: vec2<f32>;
    var d: f32;

    p_18 = p_17;
    let _e25 = p_18;
    n_1 = floor(_e25);
    let _e28 = p_18;
    f = fract(_e28);
    loop {
        let _e38 = j_1;
        if !((_e38 <= 1i)) {
            break;
        }
        {
            i_4 = -1i;
            loop {
                let _e48 = i_4;
                if !((_e48 <= 1i)) {
                    break;
                }
                {
                    let _e55 = i_4;
                    let _e57 = j_1;
                    g_1 = vec2<f32>(f32(_e55), f32(_e57));
                    let _e61 = n_1;
                    let _e62 = g_1;
                    let _e68 = dr_residue_frag_hash21_(dot((_e61 + _e62), vec2<f32>(7.13f, 113.17f)));
                    o = _e68;
                    let _e70 = g_1;
                    let _e71 = o;
                    let _e73 = f;
                    r_2 = ((_e70 + _e71) - _e73);
                    let _e76 = r_2;
                    let _e77 = r_2;
                    d = dot(_e76, _e77);
                    let _e80 = d;
                    let _e81 = minDist;
                    if (_e80 < _e81) {
                        {
                            let _e83 = d;
                            minDist = _e83;
                            let _e84 = n_1;
                            let _e85 = g_1;
                            let _e91 = dr_residue_frag_hash11_(dot((_e84 + _e85), vec2<f32>(31.7f, 57.1f)));
                            id = _e91;
                        }
                    }
                }
                continuing {
                    let _e52 = i_4;
                    i_4 = (_e52 + 1i);
                }
            }
        }
        continuing {
            let _e42 = j_1;
            j_1 = (_e42 + 1i);
        }
    }
    let _e92 = minDist;
    let _e94 = id;
    return vec2<f32>(sqrt(_e92), _e94);
}

fn dr_residue_frag_rot2_(a_3: f32) -> mat2x2<f32> {
    var a_4: f32;
    var s: f32;
    var c: f32;

    a_4 = a_3;
    let _e25 = a_4;
    s = sin(_e25);
    let _e28 = a_4;
    c = cos(_e28);
    let _e31 = c;
    let _e32 = s;
    let _e34 = s;
    let _e35 = c;
    return mat2x2<f32>(vec2<f32>(_e31, -(_e32)), vec2<f32>(_e34, _e35));
}

fn dr_residue_frag_packNormalToRGB(normal: vec3<f32>) -> vec3<f32> {
    var normal_1: vec3<f32>;

    normal_1 = normal;
    let _e25 = normal_1;
    return ((normalize(_e25) * 0.5f) + vec3(0.5f));
}

fn dr_residue_frag_unpackRGBToNormal(rgb: vec3<f32>) -> vec3<f32> {
    var rgb_1: vec3<f32>;

    rgb_1 = rgb;
    let _e26 = rgb_1;
    return ((2f * _e26.xyz) - vec3(1f));
}

fn dr_residue_frag_packDepthToRGBA(v_5: f32) -> vec4<f32> {
    var v_6: f32;
    var vuf: f32;
    var af: f32;
    var bf: f32;
    var gf: f32;

    v_6 = v_5;
    let _e33 = v_6;
    if (_e33 <= 0f) {
        return vec4<f32>(0f, 0f, 0f, 0f);
    }
    let _e41 = v_6;
    if (_e41 >= 1f) {
        return vec4<f32>(1f, 1f, 1f, 1f);
    }
    let _e50 = v_6;
    let _e59 = dr_residue_frag_drSplitFraction((_e50 * 16777216f), (&vuf));
    af = _e59;
    let _e61 = vuf;
    let _e65 = dr_residue_frag_drSplitFraction((_e61 * dr_residue_frag_ShiftRight8_), (&vuf));
    bf = _e65;
    let _e67 = vuf;
    let _e71 = dr_residue_frag_drSplitFraction((_e67 * dr_residue_frag_ShiftRight8_), (&vuf));
    gf = _e71;
    let _e73 = vuf;
    let _e75 = gf;
    let _e77 = bf;
    let _e79 = af;
    return vec4<f32>((_e73 * dr_residue_frag_Inv255_), (_e75 * dr_residue_frag_PackUpscale), (_e77 * dr_residue_frag_PackUpscale), _e79);
}

fn dr_residue_frag_packDepthToRGB(v_7: f32) -> vec3<f32> {
    var v_8: f32;
    var vuf_1: f32;
    var bf_1: f32;
    var gf_1: f32;

    v_8 = v_7;
    let _e33 = v_8;
    if (_e33 <= 0f) {
        return vec3<f32>(0f, 0f, 0f);
    }
    let _e40 = v_8;
    if (_e40 >= 1f) {
        return vec3<f32>(1f, 1f, 1f);
    }
    let _e48 = v_8;
    let _e57 = dr_residue_frag_drSplitFraction((_e48 * 65536f), (&vuf_1));
    bf_1 = _e57;
    let _e59 = vuf_1;
    let _e63 = dr_residue_frag_drSplitFraction((_e59 * dr_residue_frag_ShiftRight8_), (&vuf_1));
    gf_1 = _e63;
    let _e65 = vuf_1;
    let _e67 = gf_1;
    let _e69 = bf_1;
    return vec3<f32>((_e65 * dr_residue_frag_Inv255_), (_e67 * dr_residue_frag_PackUpscale), _e69);
}

fn dr_residue_frag_packDepthToRG(v_9: f32) -> vec2<f32> {
    var v_10: f32;
    var vuf_2: f32;
    var gf_2: f32;

    v_10 = v_9;
    let _e33 = v_10;
    if (_e33 <= 0f) {
        return vec2<f32>(0f, 0f);
    }
    let _e39 = v_10;
    if (_e39 >= 1f) {
        return vec2<f32>(1f, 1f);
    }
    let _e46 = v_10;
    let _e51 = dr_residue_frag_drSplitFraction((_e46 * 256f), (&vuf_2));
    gf_2 = _e51;
    let _e53 = vuf_2;
    let _e55 = gf_2;
    return vec2<f32>((_e53 * dr_residue_frag_Inv255_), _e55);
}

fn dr_residue_frag_unpackRGBAToDepth(v_11: vec4<f32>) -> f32 {
    var v_12: vec4<f32>;

    v_12 = v_11;
    let _e33 = v_12;
    return dot(_e33, dr_residue_frag_UnpackFactors4_);
}

fn dr_residue_frag_unpackRGBToDepth(v_13: vec3<f32>) -> f32 {
    var v_14: vec3<f32>;

    v_14 = v_13;
    let _e33 = v_14;
    return dot(_e33, dr_residue_frag_UnpackFactors3_);
}

fn dr_residue_frag_unpackRGToDepth(v_15: vec2<f32>) -> f32 {
    var v_16: vec2<f32>;

    v_16 = v_15;
    let _e33 = v_16;
    let _e39 = v_16;
    return ((_e33.x * 0.99609375f) + (_e39.y * 0.00390625f));
}

fn dr_residue_frag_pack2HalfToRGBA(v_17: vec2<f32>) -> vec4<f32> {
    var v_18: vec2<f32>;
    var r_3: vec4<f32>;

    v_18 = v_17;
    let _e33 = v_18;
    let _e35 = v_18;
    let _e40 = v_18;
    let _e42 = v_18;
    r_3 = vec4<f32>(_e33.x, fract((_e35.x * 255f)), _e40.y, fract((_e42.y * 255f)));
    let _e49 = r_3;
    let _e51 = r_3;
    let _e56 = r_3;
    let _e58 = r_3;
    let _e60 = r_3;
    let _e65 = r_3;
    return vec4<f32>((_e49.x - (_e51.y / 255f)), _e56.y, (_e58.z - (_e60.w / 255f)), _e65.w);
}

fn dr_residue_frag_unpackRGBATo2Half(v_19: vec4<f32>) -> vec2<f32> {
    var v_20: vec4<f32>;

    v_20 = v_19;
    let _e33 = v_20;
    let _e35 = v_20;
    let _e40 = v_20;
    let _e42 = v_20;
    return vec2<f32>((_e33.x + (_e35.y / 255f)), (_e40.z + (_e42.w / 255f)));
}

fn dr_residue_frag_viewZToOrthographicDepth(viewZ: f32, near: f32, far: f32) -> f32 {
    var viewZ_1: f32;
    var near_1: f32;
    var far_1: f32;

    viewZ_1 = viewZ;
    near_1 = near;
    far_1 = far;
    let _e37 = viewZ_1;
    let _e38 = near_1;
    let _e40 = near_1;
    let _e41 = far_1;
    return ((_e37 + _e38) / (_e40 - _e41));
}

fn dr_residue_frag_orthographicDepthToViewZ(depth: f32, near_2: f32, far_2: f32) -> f32 {
    var depth_1: f32;
    var near_3: f32;
    var far_3: f32;

    depth_1 = depth;
    near_3 = near_2;
    far_3 = far_2;
    let _e37 = depth_1;
    let _e38 = near_3;
    let _e39 = far_3;
    let _e42 = near_3;
    return ((_e37 * (_e38 - _e39)) - _e42);
}

fn dr_residue_frag_viewZToPerspectiveDepth(viewZ_2: f32, near_4: f32, far_4: f32) -> f32 {
    var viewZ_3: f32;
    var near_5: f32;
    var far_5: f32;

    viewZ_3 = viewZ_2;
    near_5 = near_4;
    far_5 = far_4;
    let _e37 = near_5;
    let _e38 = viewZ_3;
    let _e40 = far_5;
    let _e42 = far_5;
    let _e43 = near_5;
    let _e45 = viewZ_3;
    return (((_e37 + _e38) * _e40) / ((_e42 - _e43) * _e45));
}

fn dr_residue_frag_perspectiveDepthToViewZ(depth_2: f32, near_6: f32, far_6: f32) -> f32 {
    var depth_3: f32;
    var near_7: f32;
    var far_7: f32;

    depth_3 = depth_2;
    near_7 = near_6;
    far_7 = far_6;
    let _e37 = near_7;
    let _e38 = far_7;
    let _e40 = far_7;
    let _e41 = near_7;
    let _e43 = depth_3;
    let _e45 = far_7;
    return ((_e37 * _e38) / (((_e40 - _e41) * _e43) - _e45));
}

fn dr_residue_frag_softFade(sceneDepthTexture: texture_2d<f32>, sceneDepthSampler: sampler, screenUV: vec2<f32>, fragViewZ: f32, near_8: f32, far_8: f32, fadeDist: f32) -> f32 {
    var screenUV_1: vec2<f32>;
    var fragViewZ_1: f32;
    var near_9: f32;
    var far_9: f32;
    var fadeDist_1: f32;
    var packed: f32;
    var sceneViewZ: f32;

    screenUV_1 = screenUV;
    fragViewZ_1 = fragViewZ;
    near_9 = near_8;
    far_9 = far_8;
    fadeDist_1 = fadeDist;
    let _e43 = screenUV_1;
    let _e44 = textureSample(sceneDepthTexture, sceneDepthSampler, _e43);
    let _e45 = dr_residue_frag_unpackRGBAToDepth(_e44);
    packed = _e45;
    let _e47 = packed;
    let _e48 = near_9;
    let _e49 = far_9;
    let _e50 = dr_residue_frag_perspectiveDepthToViewZ(_e47, _e48, _e49);
    sceneViewZ = _e50;
    let _e52 = fragViewZ_1;
    let _e53 = sceneViewZ;
    let _e55 = fadeDist_1;
    return clamp(((_e52 - _e53) / max(_e55, 0.0001f)), 0f, 1f);
}

fn dr_residue_frag_fresnelTerm(viewDir: vec3<f32>, normal_2: vec3<f32>, power: f32, scale: f32) -> f32 {
    var viewDir_1: vec3<f32>;
    var normal_3: vec3<f32>;
    var power_1: f32;
    var scale_1: f32;

    viewDir_1 = viewDir;
    normal_3 = normal_2;
    power_1 = power;
    scale_1 = scale;
    let _e39 = scale_1;
    let _e41 = viewDir_1;
    let _e43 = normal_3;
    let _e48 = power_1;
    return clamp((_e39 * pow((1f - abs(dot(normalize(_e41), normalize(_e43)))), _e48)), 0f, 4f);
}

fn dr_residue_frag_dissolveMask(noiseValue: f32, threshold: f32, edgeWidth: f32) -> vec2<f32> {
    var noiseValue_1: f32;
    var threshold_1: f32;
    var edgeWidth_1: f32;
    var mask: f32;
    var edge: f32;

    noiseValue_1 = noiseValue;
    threshold_1 = threshold;
    edgeWidth_1 = edgeWidth;
    let _e37 = threshold_1;
    let _e38 = noiseValue_1;
    mask = step(_e37, _e38);
    let _e41 = threshold_1;
    let _e42 = threshold_1;
    let _e43 = edgeWidth_1;
    let _e45 = noiseValue_1;
    let _e47 = mask;
    edge = (smoothstep(_e41, (_e42 + _e43), _e45) - _e47);
    let _e50 = mask;
    let _e51 = edge;
    return vec2<f32>(_e50, clamp(_e51, 0f, 1f));
}

fn dr_residue_frag_gradient4_(c0_: vec3<f32>, c1_: vec3<f32>, c2_: vec3<f32>, c3_: vec3<f32>, t: f32) -> vec3<f32> {
    var c0_1: vec3<f32>;
    var c1_1: vec3<f32>;
    var c2_1: vec3<f32>;
    var c3_1: vec3<f32>;
    var t_1: f32;
    var a_5: vec3<f32>;
    var b: vec3<f32>;

    c0_1 = c0_;
    c1_1 = c1_;
    c2_1 = c2_;
    c3_1 = c3_;
    t_1 = t;
    let _e41 = t_1;
    t_1 = clamp(_e41, 0f, 1f);
    let _e45 = c0_1;
    let _e46 = c1_1;
    let _e49 = t_1;
    a_5 = mix(_e45, _e46, vec3(smoothstep(0f, 0.34f, _e49)));
    let _e54 = a_5;
    let _e55 = c2_1;
    let _e58 = t_1;
    b = mix(_e54, _e55, vec3(smoothstep(0.3f, 0.68f, _e58)));
    let _e63 = b;
    let _e64 = c3_1;
    let _e67 = t_1;
    return mix(_e63, _e64, vec3(smoothstep(0.64f, 1f, _e67)));
}

fn dr_residue_frag_screenUVFromClip(clipPos: vec4<f32>) -> vec2<f32> {
    var clipPos_1: vec4<f32>;

    clipPos_1 = clipPos;
    let _e33 = clipPos_1;
    let _e35 = clipPos_1;
    return (((_e33.xy / vec2(_e35.w)) * 0.5f) + vec2(0.5f));
}

fn dr_residue_frag_aastep(threshold_2: f32, value_2: f32) -> f32 {
    var threshold_3: f32;
    var value_3: f32;
    var afwidth: f32;

    threshold_3 = threshold_2;
    value_3 = value_2;
    let _e35 = value_3;
    let _e36 = fwidth(_e35);
    afwidth = (_e36 * 0.7f);
    let _e40 = threshold_3;
    let _e41 = afwidth;
    let _e43 = threshold_3;
    let _e44 = afwidth;
    let _e46 = value_3;
    return smoothstep((_e40 - _e41), (_e43 + _e44), _e46);
}

fn dr_residue_frag_snowDepth(q: vec2<f32>, seed: f32, sharpness: f32) -> f32 {
    var q_1: vec2<f32>;
    var seed_1: f32;
    var sharpness_1: f32;
    var drift: f32;
    var cell: vec2<f32>;
    var slabs: f32;
    var grain: f32;

    q_1 = q;
    seed_1 = seed;
    sharpness_1 = sharpness;
    let _e37 = q_1;
    let _e39 = (_e37 * 0.85f);
    let _e40 = seed_1;
    let _e44 = dr_residue_frag_fbm3_(vec3<f32>(_e39.x, _e39.y, _e40));
    drift = ((_e44 * 0.5f) + 0.5f);
    let _e50 = q_1;
    let _e52 = sharpness_1;
    let _e57 = seed_1;
    let _e62 = dr_residue_frag_voronoi2_(((_e50 * (1.4f + (_e52 * 0.9f))) + vec2((_e57 * 7f))));
    cell = _e62;
    let _e66 = cell;
    let _e71 = cell;
    slabs = ((smoothstep(0f, 0.55f, _e66.x) * 0.3f) + (_e71.y * 0.12f));
    let _e77 = q_1;
    let _e79 = sharpness_1;
    let _e83 = (_e77 * (7f + (_e79 * 5f)));
    let _e84 = seed_1;
    let _e90 = dr_residue_frag_snoise01_(vec3<f32>(_e83.x, _e83.y, (_e84 * 3f)));
    grain = (_e90 * 0.15f);
    let _e94 = drift;
    let _e97 = slabs;
    let _e99 = grain;
    return (((_e94 * 0.6f) + _e97) + _e99);
}

fn dr_residue_frag_main_1() {
    var c_1: vec2<f32>;
    var d_1: f32;
    var alpha: f32 = 0f;
    var color: vec3<f32>;
    var fadeOut: f32;
    var n_2: f32;
    var burn: f32;
    var embers: f32;
    var radius: f32;
    var ring: f32;
    var inner: f32;
    var wobble: f32;
    var ang: f32;
    var branch: f32;
    var spread: f32;
    var radial: f32;
    var crack: f32;
    var glow: f32;
    var radius_1: f32;
    var ring_1: f32;
    var radius_2: f32;
    var n_3: f32;
    var puff: f32;
    var seed_2: f32;
    var sharp: f32;
    var q_2: vec2<f32>;
    var warp: vec2<f32>;
    var lobes: f32;
    var grow: f32;
    var reach: f32;
    var cover: f32;
    var e_1: f32 = 0.16f;
    var h_1: f32;
    var hx: f32;
    var hy: f32;
    var nrm: vec3<f32>;
    var lambert: f32;
    var shade: f32;
    var lie: f32;
    var glint: f32;
    var lip: f32;
    var front: f32;
    var n_4: f32;
    var ang_1: f32;
    var fingers: f32;
    var edge_1: f32;
    var reach_1: f32;
    var sheet: f32;
    var drain: f32;
    var foam: f32;
    var cell_1: vec2<f32>;
    var bubbles: f32;
    var rim: f32;
    var wet: f32;
    var mask_1: f32;
    var warp_1: f32;
    var fil: f32;
    var veins: f32;
    var grow_1: f32;
    var edge_2: f32;
    var front_1: f32;
    var hot: f32;

    let _e31 = dr_residue_frag_vUv_1;
    c_1 = ((_e31 - vec2(0.5f)) * 2f);
    let _e38 = c_1;
    d_1 = length(_e38);
    let _e41 = d_1;
    if (_e41 > 1f) {
        discard;
    }
    let _e46 = dr_residue_frag_global.uColorA;
    color = _e46;
    let _e51 = dr_residue_frag_global.uAge;
    fadeOut = (1f - smoothstep(0.55f, 1f, _e51));
    let _e55 = dr_residue_frag_global.uDecalType;
    if (_e55 == 0i) {
        {
            let _e58 = c_1;
            let _e60 = (_e58 * 2.4f);
            let _e61 = dr_residue_frag_global.uSeed;
            let _e67 = dr_residue_frag_fbm3_(vec3<f32>(_e60.x, _e60.y, (_e61 * 13f)));
            n_2 = _e67;
            let _e71 = d_1;
            let _e72 = n_2;
            burn = smoothstep(1f, 0.15f, (_e71 + (_e72 * 0.45f)));
            let _e79 = c_1;
            let _e81 = (_e79 * 6f);
            let _e82 = dr_residue_frag_global.uSeed;
            let _e85 = dr_residue_frag_global.uTime;
            let _e92 = dr_residue_frag_snoise(vec3<f32>(_e81.x, _e81.y, ((_e82 * 9f) + (_e85 * 0.35f))));
            embers = pow(max(0f, _e92), 4f);
            let _e97 = burn;
            let _e99 = fadeOut;
            alpha = (_e97 * (0.85f * _e99));
            let _e102 = dr_residue_frag_global.uColorA;
            let _e103 = dr_residue_frag_global.uColorB;
            let _e104 = embers;
            let _e106 = dr_residue_frag_global.uAge;
            color = mix(_e102, _e103, vec3((_e104 * (1f - _e106))));
            let _e111 = color;
            let _e112 = embers;
            let _e113 = dr_residue_frag_global.uColorB;
            let _e120 = dr_residue_frag_global.uAge;
            color = (_e111 + (((_e112 * _e113) * 2.5f) * (1f - smoothstep(0f, 0.6f, _e120))));
        }
    } else {
        let _e125 = dr_residue_frag_global.uDecalType;
        if (_e125 == 1i) {
            {
                let _e130 = dr_residue_frag_global.uAge;
                radius = mix(0.05f, 1f, sqrt(_e130));
                let _e134 = dr_residue_frag_global.uWidth;
                let _e136 = d_1;
                let _e137 = radius;
                ring = smoothstep(_e134, 0f, abs((_e136 - _e137)));
                let _e142 = radius;
                let _e143 = radius;
                let _e146 = d_1;
                inner = (smoothstep(_e142, (_e143 - 0.35f), _e146) * 0.22f);
                let _e153 = c_1;
                let _e155 = (_e153 * 5f);
                let _e156 = dr_residue_frag_global.uSeed;
                let _e159 = dr_residue_frag_global.uTime;
                let _e164 = dr_residue_frag_snoise(vec3<f32>(_e155.x, _e155.y, ((_e156 * 4f) + _e159)));
                wobble = (0.75f + (0.25f * _e164));
                let _e168 = ring;
                let _e169 = wobble;
                let _e171 = inner;
                let _e173 = fadeOut;
                alpha = (((_e168 * _e169) + _e171) * _e173);
                let _e175 = dr_residue_frag_global.uColorA;
                let _e176 = dr_residue_frag_global.uColorB;
                let _e177 = ring;
                color = mix(_e175, _e176, vec3(_e177));
            }
        } else {
            let _e180 = dr_residue_frag_global.uDecalType;
            if (_e180 == 2i) {
                {
                    let _e183 = c_1;
                    let _e185 = c_1;
                    ang = atan2(_e183.y, _e185.x);
                    let _e189 = ang;
                    let _e191 = ang;
                    let _e193 = dr_residue_frag_global.uSeed;
                    let _e200 = dr_residue_frag_ridged((vec3<f32>(cos(_e189), sin(_e191), (_e193 * 5f)) * 2.6f), 4i);
                    branch = _e200;
                    let _e204 = dr_residue_frag_global.uAge;
                    spread = smoothstep(0f, 0.45f, _e204);
                    let _e207 = spread;
                    let _e208 = spread;
                    let _e211 = d_1;
                    radial = smoothstep(_e207, (_e208 * 0.35f), _e211);
                    let _e215 = dr_residue_frag_global.uWidth;
                    let _e220 = branch;
                    let _e222 = radial;
                    crack = (smoothstep((0.55f - (_e215 * 0.35f)), 0.85f, _e220) * _e222);
                    let _e225 = crack;
                    let _e229 = dr_residue_frag_global.uAge;
                    glow = (_e225 * (1f - smoothstep(0.1f, 0.8f, _e229)));
                    let _e234 = crack;
                    let _e237 = fadeOut;
                    alpha = clamp(((_e234 * 0.95f) * _e237), 0f, 1f);
                    let _e242 = dr_residue_frag_global.uColorA;
                    let _e243 = dr_residue_frag_global.uColorB;
                    let _e244 = glow;
                    color = mix(_e242, _e243, vec3(_e244));
                    let _e247 = color;
                    let _e248 = dr_residue_frag_global.uColorB;
                    let _e249 = glow;
                    color = (_e247 + ((_e248 * _e249) * 1.8f));
                }
            } else {
                let _e254 = dr_residue_frag_global.uDecalType;
                if (_e254 == 3i) {
                    {
                        let _e259 = dr_residue_frag_global.uAge;
                        radius_1 = mix(0f, 1f, pow(_e259, 0.55f));
                        let _e264 = dr_residue_frag_global.uWidth;
                        let _e266 = d_1;
                        let _e267 = radius_1;
                        ring_1 = smoothstep(_e264, 0f, abs((_e266 - _e267)));
                        let _e272 = ring_1;
                        let _e274 = dr_residue_frag_global.uAge;
                        alpha = ((_e272 * (1f - _e274)) * 0.9f);
                        let _e279 = dr_residue_frag_global.uColorA;
                        let _e280 = dr_residue_frag_global.uColorB;
                        let _e281 = ring_1;
                        color = mix(_e279, _e280, vec3(_e281));
                    }
                } else {
                    let _e284 = dr_residue_frag_global.uDecalType;
                    if (_e284 == 4i) {
                        {
                            let _e289 = dr_residue_frag_global.uAge;
                            radius_2 = mix(0.1f, 1f, pow(_e289, 0.4f));
                            let _e294 = c_1;
                            let _e296 = (_e294 * 3.1f);
                            let _e297 = dr_residue_frag_global.uSeed;
                            let _e300 = dr_residue_frag_global.uTime;
                            let _e307 = dr_residue_frag_fbm3_(vec3<f32>(_e296.x, _e296.y, ((_e297 * 7f) + (_e300 * 0.2f))));
                            n_3 = _e307;
                            let _e309 = radius_2;
                            let _e310 = radius_2;
                            let _e313 = d_1;
                            let _e316 = n_3;
                            puff = (smoothstep(_e309, (_e310 * 0.35f), _e313) * (0.6f + (_e316 * 0.5f)));
                            let _e322 = puff;
                            let _e324 = dr_residue_frag_global.uAge;
                            alpha = ((_e322 * (1f - _e324)) * 0.7f);
                            let _e329 = dr_residue_frag_global.uColorA;
                            let _e330 = dr_residue_frag_global.uColorB;
                            let _e331 = n_3;
                            color = mix(_e329, _e330, vec3(((_e331 * 0.5f) + 0.5f)));
                        }
                    } else {
                        let _e338 = dr_residue_frag_global.uDecalType;
                        if (_e338 == 6i) {
                            {
                                let _e341 = dr_residue_frag_global.uSeed;
                                seed_2 = (_e341 * 37f);
                                let _e345 = dr_residue_frag_global.uWidth;
                                sharp = clamp(_e345, 0.05f, 4f);
                                let _e350 = c_1;
                                let _e352 = dr_residue_frag_global.uRadius;
                                q_2 = (_e350 * max(0.35f, _e352));
                                let _e356 = q_2;
                                let _e358 = (_e356 * 0.55f);
                                let _e359 = seed_2;
                                let _e363 = dr_residue_frag_fbm3_(vec3<f32>(_e358.x, _e358.y, _e359));
                                let _e364 = q_2;
                                let _e366 = (_e364 * 0.55f);
                                let _e367 = seed_2;
                                let _e373 = dr_residue_frag_fbm3_(vec3<f32>(_e366.x, _e366.y, (_e367 + 5.7f)));
                                warp = (vec2<f32>(_e363, _e373) * 0.45f);
                                let _e378 = q_2;
                                let _e381 = warp;
                                let _e382 = ((_e378 * 0.8f) + _e381);
                                let _e383 = seed_2;
                                let _e389 = dr_residue_frag_fbm3_(vec3<f32>(_e382.x, _e382.y, (_e383 + 13f)));
                                lobes = _e389;
                                let _e391 = dr_residue_frag_global.uAge;
                                grow = pow(_e391, 0.3f);
                                let _e395 = d_1;
                                let _e397 = lobes;
                                reach = (_e395 * (1f - (_e397 * 0.4f)));
                                let _e403 = grow;
                                let _e404 = grow;
                                let _e407 = reach;
                                cover = smoothstep(_e403, (_e404 - 0.38f), _e407);
                                let _e410 = cover;
                                if (_e410 < 0.004f) {
                                    discard;
                                }
                                let _e415 = q_2;
                                let _e416 = seed_2;
                                let _e417 = sharp;
                                let _e418 = dr_residue_frag_snowDepth(_e415, _e416, _e417);
                                h_1 = _e418;
                                let _e420 = q_2;
                                let _e421 = e_1;
                                let _e425 = seed_2;
                                let _e426 = sharp;
                                let _e427 = dr_residue_frag_snowDepth((_e420 + vec2<f32>(_e421, 0f)), _e425, _e426);
                                hx = _e427;
                                let _e429 = q_2;
                                let _e431 = e_1;
                                let _e434 = seed_2;
                                let _e435 = sharp;
                                let _e436 = dr_residue_frag_snowDepth((_e429 + vec2<f32>(0f, _e431)), _e434, _e435);
                                hy = _e436;
                                let _e438 = h_1;
                                let _e439 = hx;
                                let _e441 = e_1;
                                let _e446 = h_1;
                                let _e447 = hy;
                                let _e449 = e_1;
                                nrm = normalize(vec3<f32>((((_e438 - _e439) / _e441) * 0.3f), 1f, (((_e446 - _e447) / _e449) * 0.3f)));
                                let _e456 = nrm;
                                let _e457 = dr_residue_frag_vLight_1;
                                lambert = clamp(dot(_e456, normalize(_e457)), 0f, 1f);
                                let _e466 = lambert;
                                shade = (0.36f + (0.64f * pow(_e466, 0.8f)));
                                let _e474 = cover;
                                let _e477 = h_1;
                                lie = smoothstep(0.1f, 0.52f, (_e474 * (0.34f + (0.78f * _e477))));
                                let _e483 = lie;
                                let _e484 = fadeOut;
                                alpha = ((_e483 * _e484) * 0.95f);
                                let _e488 = dr_residue_frag_global.uColorB;
                                let _e491 = dr_residue_frag_global.uColorA;
                                let _e497 = shade;
                                color = mix((_e488 * 0.55f), mix(_e491, vec3(1f), vec3(0.45f)), vec3(_e497));
                                let _e502 = q_2;
                                let _e504 = (_e502 * 9f);
                                let _e505 = dr_residue_frag_global.uTime;
                                let _e511 = seed_2;
                                let _e516 = dr_residue_frag_snoise01_(vec3<f32>(_e504.x, _e504.y, ((floor((_e505 * 7f)) * 0.37f) + _e511)));
                                glint = smoothstep(0.9f, 1f, _e516);
                                let _e519 = color;
                                let _e520 = glint;
                                let _e521 = lambert;
                                let _e530 = dr_residue_frag_global.uAge;
                                color = (_e519 + vec3((((_e520 * pow(_e521, 2f)) * 1.5f) * (1f - smoothstep(0f, 0.7f, _e530)))));
                                let _e538 = reach;
                                let _e539 = grow;
                                let _e546 = dr_residue_frag_global.uAge;
                                lip = (smoothstep(0.1f, 0f, abs((_e538 - _e539))) * (1f - smoothstep(0f, 0.5f, _e546)));
                                let _e551 = color;
                                let _e552 = dr_residue_frag_global.uColorB;
                                let _e558 = lip;
                                color = mix(_e551, mix(_e552, vec3(1f), vec3(0.6f)), vec3((_e558 * 0.55f)));
                                let _e563 = alpha;
                                let _e564 = lip;
                                let _e565 = cover;
                                let _e569 = fadeOut;
                                alpha = clamp((_e563 + (((_e564 * _e565) * 0.25f) * _e569)), 0f, 1f);
                            }
                        } else {
                            let _e575 = dr_residue_frag_global.uDecalType;
                            if (_e575 == 5i) {
                                {
                                    let _e580 = dr_residue_frag_global.uAge;
                                    front = mix(0.12f, 1f, pow(_e580, 0.42f));
                                    let _e585 = c_1;
                                    let _e587 = (_e585 * 2.6f);
                                    let _e588 = dr_residue_frag_global.uSeed;
                                    let _e591 = dr_residue_frag_global.uTime;
                                    let _e598 = dr_residue_frag_fbm3_(vec3<f32>(_e587.x, _e587.y, ((_e588 * 17f) + (_e591 * 0.12f))));
                                    n_4 = _e598;
                                    let _e600 = c_1;
                                    let _e602 = c_1;
                                    ang_1 = atan2(_e600.y, _e602.x);
                                    let _e608 = ang_1;
                                    let _e610 = ang_1;
                                    let _e612 = dr_residue_frag_global.uSeed;
                                    let _e618 = dr_residue_frag_snoise((vec3<f32>(cos(_e608), sin(_e610), (_e612 * 3f)) * 3.5f));
                                    fingers = (0.68f + (0.32f * _e618));
                                    let _e622 = d_1;
                                    let _e623 = n_4;
                                    edge_1 = (_e622 + (_e623 * 0.26f));
                                    let _e628 = front;
                                    let _e629 = fingers;
                                    reach_1 = (_e628 * _e629);
                                    let _e632 = reach_1;
                                    let _e633 = reach_1;
                                    let _e636 = edge_1;
                                    sheet = smoothstep(_e632, (_e633 - 0.3f), _e636);
                                    let _e639 = reach_1;
                                    let _e640 = dr_residue_frag_global.uAge;
                                    let _e646 = reach_1;
                                    let _e647 = dr_residue_frag_global.uAge;
                                    let _e651 = edge_1;
                                    let _e652 = n_4;
                                    drain = smoothstep((((_e639 * _e640) * 0.9f) - 0.05f), ((_e646 * _e647) + 0.3f), (_e651 + (_e652 * 0.12f)));
                                    let _e658 = sheet;
                                    let _e660 = drain;
                                    let _e663 = dr_residue_frag_global.uAge;
                                    foam = (_e658 * mix(1f, _e660, smoothstep(0.12f, 0.85f, _e663)));
                                    let _e668 = c_1;
                                    let _e671 = dr_residue_frag_global.uSeed;
                                    let _e676 = dr_residue_frag_voronoi2_(((_e668 * 9f) + vec2((_e671 * 30f))));
                                    cell_1 = _e676;
                                    let _e680 = cell_1;
                                    bubbles = smoothstep(0.55f, 0.04f, _e680.x);
                                    let _e686 = edge_1;
                                    let _e687 = reach_1;
                                    let _e692 = dr_residue_frag_global.uAge;
                                    rim = (smoothstep(0.09f, 0f, abs((_e686 - _e687))) * (1f - _e692));
                                    let _e696 = sheet;
                                    let _e700 = dr_residue_frag_global.uAge;
                                    wet = (_e696 * (1f - smoothstep(0.3f, 1f, _e700)));
                                    let _e705 = foam;
                                    let _e708 = bubbles;
                                    let _e712 = rim;
                                    mask_1 = clamp(((_e705 * (0.5f + (0.65f * _e708))) + (_e712 * 0.9f)), 0f, 1f);
                                    let _e720 = wet;
                                    let _e723 = mask_1;
                                    let _e728 = fadeOut;
                                    alpha = (clamp(((_e720 * 0.5f) + _e723), 0f, 1f) * _e728);
                                    let _e730 = dr_residue_frag_global.uColorA;
                                    let _e731 = dr_residue_frag_global.uColorB;
                                    let _e732 = mask_1;
                                    color = mix(_e730, _e731, vec3(clamp((_e732 * 1.3f), 0f, 1f)));
                                }
                            } else {
                                {
                                    let _e740 = c_1;
                                    let _e742 = (_e740 * 1.7f);
                                    let _e743 = dr_residue_frag_global.uSeed;
                                    let _e749 = dr_residue_frag_fbm3_(vec3<f32>(_e742.x, _e742.y, (_e743 * 3f)));
                                    warp_1 = (_e749 * 0.5f);
                                    let _e753 = c_1;
                                    let _e755 = dr_residue_frag_global.uWidth;
                                    let _e760 = warp_1;
                                    let _e762 = ((_e753 * (2.4f + (_e755 * 4f))) + vec2(_e760));
                                    let _e763 = dr_residue_frag_global.uSeed;
                                    let _e770 = dr_residue_frag_ridged(vec3<f32>(_e762.x, _e762.y, (_e763 * 11f)), 4i);
                                    fil = _e770;
                                    let _e774 = fil;
                                    veins = smoothstep(0.7f, 0.96f, _e774);
                                    let _e777 = dr_residue_frag_global.uAge;
                                    grow_1 = pow(_e777, 0.35f);
                                    let _e781 = d_1;
                                    let _e782 = c_1;
                                    let _e784 = (_e782 * 2.2f);
                                    let _e785 = dr_residue_frag_global.uSeed;
                                    let _e791 = dr_residue_frag_fbm3_(vec3<f32>(_e784.x, _e784.y, (_e785 * 5f)));
                                    edge_2 = (_e781 + (_e791 * 0.25f));
                                    let _e796 = grow_1;
                                    let _e797 = grow_1;
                                    let _e800 = edge_2;
                                    front_1 = smoothstep(_e796, (_e797 * 0.15f), _e800);
                                    let _e803 = veins;
                                    let _e804 = front_1;
                                    let _e809 = dr_residue_frag_global.uAge;
                                    hot = ((_e803 * _e804) * (1f - smoothstep(0f, 0.45f, _e809)));
                                    let _e814 = veins;
                                    let _e815 = front_1;
                                    let _e822 = fadeOut;
                                    alpha = (clamp(((_e814 * _e815) * 1.1f), 0f, 1f) * _e822);
                                    let _e824 = dr_residue_frag_global.uColorA;
                                    let _e825 = dr_residue_frag_global.uColorB;
                                    let _e826 = veins;
                                    color = mix(_e824, _e825, vec3(clamp((_e826 * 1.4f), 0f, 1f)));
                                    let _e834 = color;
                                    let _e835 = dr_residue_frag_global.uColorB;
                                    let _e836 = hot;
                                    color = (_e834 + ((_e835 * _e836) * 1.8f));
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    let _e841 = alpha;
    let _e842 = dr_residue_frag_global.uIntensity;
    alpha = (_e841 * _e842);
    let _e844 = alpha;
    if (_e844 < 0.004f) {
        discard;
    }
    let _e847 = color;
    let _e848 = dr_residue_frag_global.uGlobalGlow;
    color = (_e847 * _e848);
    let _e850 = color;
    let _e851 = alpha;
    dr_residue_frag_drColor = vec4<f32>(_e850.x, _e850.y, _e850.z, _e851);
    return;
}

fn dr_residue_frag_main(vUv: vec2<f32>, vLight: vec3<f32>) -> dr_residue_frag_FragmentOutput {
    dr_residue_frag_vUv_1 = vUv;
    dr_residue_frag_vLight_1 = vLight;
    dr_residue_frag_main_1();
    let _e47 = dr_residue_frag_drColor;
    return dr_residue_frag_FragmentOutput(_e47);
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
`}},"19atif3.1qsk3fp":{name:"dungeon0",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_dungeon0_vertResult.dr_dungeon0_vert_vUv"},{name:"vN",type:"vec3",read:"dr_dungeon0_vertResult.dr_dungeon0_vert_vN"},{name:"vV",type:"vec3",read:"dr_dungeon0_vertResult.dr_dungeon0_vert_vV"}],wgsl:`fn dr_dungeon0_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_dungeon0_vert_global = dr_dungeon0_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_dungeon0_vertResult = dr_dungeon0_vert_main(in_position, in_normal, in_uv);
return dr_dungeon0_vertResult.dr_dungeon0_vert_gl_Position;
}
var<private> dr_dungeon0_vertResult: dr_dungeon0_vert_VertexOutput;
struct dr_dungeon0_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_dungeon0_vert_VertexOutput {
    dr_dungeon0_vert_vUv: vec2<f32>,
    dr_dungeon0_vert_vN: vec3<f32>,
    dr_dungeon0_vert_vV: vec3<f32>,
    dr_dungeon0_vert_gl_Position: vec4<f32>,
}

var<private> dr_dungeon0_vert_position_1: vec3<f32>;
var<private> dr_dungeon0_vert_normal_1: vec3<f32>;
var<private> dr_dungeon0_vert_uv_1: vec2<f32>;
var<private> dr_dungeon0_vert_vUv: vec2<f32>;
var<private> dr_dungeon0_vert_vN: vec3<f32>;
var<private> dr_dungeon0_vert_vV: vec3<f32>;
var<private> dr_dungeon0_vert_global: dr_dungeon0_vert_DrInputs;
var<private> dr_dungeon0_vert_gl_Position: vec4<f32>;

fn dr_dungeon0_vert_main_1() {
    var wp: vec4<f32>;

    let _e14 = dr_dungeon0_vert_uv_1;
    dr_dungeon0_vert_vUv = _e14;
    let _e15 = dr_dungeon0_vert_global.modelMatrix;
    let _e16 = dr_dungeon0_vert_position_1;
    wp = (_e15 * vec4<f32>(_e16.x, _e16.y, _e16.z, 1f));
    let _e24 = dr_dungeon0_vert_global.modelMatrix;
    let _e34 = dr_dungeon0_vert_normal_1;
    dr_dungeon0_vert_vN = normalize((mat3x3<f32>(_e24[0].xyz, _e24[1].xyz, _e24[2].xyz) * _e34));
    let _e37 = dr_dungeon0_vert_global.cameraPosition;
    let _e38 = wp;
    dr_dungeon0_vert_vV = normalize((_e37 - _e38.xyz));
    let _e43 = dr_dungeon0_vert_global.projectionMatrix;
    let _e44 = dr_dungeon0_vert_global.viewMatrix;
    let _e46 = wp;
    dr_dungeon0_vert_gl_Position = ((_e43 * _e44) * _e46);
    return;
}

fn dr_dungeon0_vert_main(position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_dungeon0_vert_VertexOutput {
    dr_dungeon0_vert_position_1 = position;
    dr_dungeon0_vert_normal_1 = normal;
    dr_dungeon0_vert_uv_1 = uv;
    dr_dungeon0_vert_main_1();
    let _e27 = dr_dungeon0_vert_vUv;
    let _e29 = dr_dungeon0_vert_vN;
    let _e31 = dr_dungeon0_vert_vV;
    let _e33 = dr_dungeon0_vert_gl_Position;
    return dr_dungeon0_vert_VertexOutput(_e27, _e29, _e31, _e33);
}
`},fragment:{uniforms:[{name:"uTime",type:"float"},{name:"uAlpha",type:"float"},{name:"uColor",type:"vec3"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vN",type:"vec3"},{name:"vV",type:"vec3"}],outputs:[],wgsl:`fn dr_dungeon0_frag(arg_uTime: f32, arg_uAlpha: f32, arg_uColor: vec3f, in_vUv: vec2f, in_vN: vec3f, in_vV: vec3f) -> vec4f {
dr_dungeon0_frag_global = dr_dungeon0_frag_DrInputs(arg_uTime, arg_uAlpha, arg_uColor);
let drResult = dr_dungeon0_frag_main(in_vUv, in_vN, in_vV);
return drResult.dr_dungeon0_frag_drColor;
}
struct dr_dungeon0_frag_DrInputs {
    uTime: f32,
    uAlpha: f32,
    uColor: vec3<f32>,
}

struct dr_dungeon0_frag_FragmentOutput {
    dr_dungeon0_frag_drColor: vec4<f32>,
}

var<private> dr_dungeon0_frag_vUv_1: vec2<f32>;
var<private> dr_dungeon0_frag_vN_1: vec3<f32>;
var<private> dr_dungeon0_frag_vV_1: vec3<f32>;
var<private> dr_dungeon0_frag_drColor: vec4<f32>;
var<private> dr_dungeon0_frag_global: dr_dungeon0_frag_DrInputs;

fn dr_dungeon0_frag_main_1() {
    var facing: f32;
    var core: f32;
    var h: f32;
    var fade: f32;
    var bands: f32;
    var a: f32;

    let _e10 = dr_dungeon0_frag_vN_1;
    let _e12 = dr_dungeon0_frag_vV_1;
    facing = abs(dot(normalize(_e10), normalize(_e12)));
    let _e17 = facing;
    let _e18 = facing;
    core = (_e17 * _e18);
    let _e21 = dr_dungeon0_frag_vUv_1;
    h = _e21.y;
    let _e25 = h;
    let _e34 = h;
    fade = (pow(clamp((1f - _e25), 0f, 1f), 1.6f) * smoothstep(0f, 0.04f, _e34));
    let _e40 = h;
    let _e43 = dr_dungeon0_frag_global.uTime;
    bands = (0.75f + (0.25f * sin(((_e40 * 40f) - (_e43 * 3f)))));
    let _e51 = core;
    let _e52 = fade;
    let _e54 = bands;
    let _e56 = dr_dungeon0_frag_global.uAlpha;
    a = ((((_e51 * _e52) * _e54) * _e56) * 0.3f);
    let _e61 = dr_dungeon0_frag_global.uColor;
    let _e62 = a;
    dr_dungeon0_frag_drColor = vec4<f32>(_e61.x, _e61.y, _e61.z, _e62);
    return;
}

fn dr_dungeon0_frag_main(vUv: vec2<f32>, vN: vec3<f32>, vV: vec3<f32>) -> dr_dungeon0_frag_FragmentOutput {
    dr_dungeon0_frag_vUv_1 = vUv;
    dr_dungeon0_frag_vN_1 = vN;
    dr_dungeon0_frag_vV_1 = vV;
    dr_dungeon0_frag_main_1();
    let _e21 = dr_dungeon0_frag_drColor;
    return dr_dungeon0_frag_FragmentOutput(_e21);
}
`}},"1jhssmt.c9bvup":{name:"dungeon1",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_dungeon1_vertResult.dr_dungeon1_vert_vUv"},{name:"vW",type:"vec3",read:"dr_dungeon1_vertResult.dr_dungeon1_vert_vW"}],wgsl:`fn dr_dungeon1_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_dungeon1_vert_global = dr_dungeon1_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_dungeon1_vertResult = dr_dungeon1_vert_main(in_position, in_uv);
return dr_dungeon1_vertResult.dr_dungeon1_vert_gl_Position;
}
var<private> dr_dungeon1_vertResult: dr_dungeon1_vert_VertexOutput;
struct dr_dungeon1_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_dungeon1_vert_VertexOutput {
    dr_dungeon1_vert_vUv: vec2<f32>,
    dr_dungeon1_vert_vW: vec3<f32>,
    dr_dungeon1_vert_gl_Position: vec4<f32>,
}

var<private> dr_dungeon1_vert_position_1: vec3<f32>;
var<private> dr_dungeon1_vert_uv_1: vec2<f32>;
var<private> dr_dungeon1_vert_vUv: vec2<f32>;
var<private> dr_dungeon1_vert_vW: vec3<f32>;
var<private> dr_dungeon1_vert_global: dr_dungeon1_vert_DrInputs;
var<private> dr_dungeon1_vert_gl_Position: vec4<f32>;

fn dr_dungeon1_vert_main_1() {
    var wp: vec4<f32>;

    let _e10 = dr_dungeon1_vert_uv_1;
    dr_dungeon1_vert_vUv = _e10;
    let _e11 = dr_dungeon1_vert_global.modelMatrix;
    let _e12 = dr_dungeon1_vert_position_1;
    wp = (_e11 * vec4<f32>(_e12.x, _e12.y, _e12.z, 1f));
    let _e20 = wp;
    dr_dungeon1_vert_vW = _e20.xyz;
    let _e23 = dr_dungeon1_vert_global.projectionMatrix;
    let _e24 = dr_dungeon1_vert_global.viewMatrix;
    let _e26 = wp;
    dr_dungeon1_vert_gl_Position = ((_e23 * _e24) * _e26);
    return;
}

fn dr_dungeon1_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_dungeon1_vert_VertexOutput {
    dr_dungeon1_vert_position_1 = position;
    dr_dungeon1_vert_uv_1 = uv;
    dr_dungeon1_vert_main_1();
    let _e19 = dr_dungeon1_vert_vUv;
    let _e21 = dr_dungeon1_vert_vW;
    let _e23 = dr_dungeon1_vert_gl_Position;
    return dr_dungeon1_vert_VertexOutput(_e19, _e21, _e23);
}
`},fragment:{uniforms:[{name:"uTime",type:"float"},{name:"uAlpha",type:"float"},{name:"uColor",type:"vec3"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vW",type:"vec3"}],outputs:[],wgsl:`fn dr_dungeon1_frag(arg_uTime: f32, arg_uAlpha: f32, arg_uColor: vec3f, arg_cameraPosition: vec3f, in_vUv: vec2f, in_vW: vec3f) -> vec4f {
dr_dungeon1_frag_global = dr_dungeon1_frag_DrInputs(arg_uTime, arg_uAlpha, arg_uColor, arg_cameraPosition);
let drResult = dr_dungeon1_frag_main(in_vUv, in_vW);
return drResult.dr_dungeon1_frag_drColor;
}
struct dr_dungeon1_frag_DrInputs {
    uTime: f32,
    uAlpha: f32,
    uColor: vec3<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_dungeon1_frag_FragmentOutput {
    dr_dungeon1_frag_drColor: vec4<f32>,
}

var<private> dr_dungeon1_frag_vUv_1: vec2<f32>;
var<private> dr_dungeon1_frag_vW_1: vec3<f32>;
var<private> dr_dungeon1_frag_drColor: vec4<f32>;
var<private> dr_dungeon1_frag_global: dr_dungeon1_frag_DrInputs;

fn dr_dungeon1_frag_main_1() {
    var runs: f32;
    var climb: f32;
    var edge: f32;
    var a: f32;

    let _e13 = dr_dungeon1_frag_vUv_1;
    let _e17 = dr_dungeon1_frag_vUv_1;
    let _e21 = dr_dungeon1_frag_global.uTime;
    runs = pow(max((0.5f + (0.5f * sin(((_e13.x * 60f) + (sin(((_e17.y * 8f) + _e21)) * 2f))))), 0f), 6f);
    let _e37 = dr_dungeon1_frag_vUv_1;
    let _e41 = dr_dungeon1_frag_global.uTime;
    climb = pow(max((0.5f + (0.5f * cos(((_e37.y * 18f) - (_e41 * 3f))))), 0f), 8f);
    let _e55 = dr_dungeon1_frag_vUv_1;
    let _e61 = dr_dungeon1_frag_vUv_1;
    edge = (smoothstep(0f, 0.035f, _e55.y) * (1f - smoothstep(0.85f, 1f, _e61.y)));
    let _e68 = runs;
    let _e72 = climb;
    let _e76 = edge;
    let _e78 = dr_dungeon1_frag_global.uAlpha;
    let _e82 = dr_dungeon1_frag_global.cameraPosition;
    let _e83 = dr_dungeon1_frag_vW_1;
    a = (((((0.12f + (_e68 * 0.2f)) + (_e72 * 0.22f)) * _e76) * _e78) * smoothstep(1.5f, 5f, distance(_e82, _e83)));
    let _e88 = dr_dungeon1_frag_global.uColor;
    let _e90 = climb;
    let _e92 = (_e88 * (1f + _e90));
    let _e93 = a;
    dr_dungeon1_frag_drColor = vec4<f32>(_e92.x, _e92.y, _e92.z, _e93);
    return;
}

fn dr_dungeon1_frag_main(vUv: vec2<f32>, vW: vec3<f32>) -> dr_dungeon1_frag_FragmentOutput {
    dr_dungeon1_frag_vUv_1 = vUv;
    dr_dungeon1_frag_vW_1 = vW;
    dr_dungeon1_frag_main_1();
    let _e19 = dr_dungeon1_frag_drColor;
    return dr_dungeon1_frag_FragmentOutput(_e19);
}
`}},"1jhssmt.qdkxr5":{name:"dungeon2",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vUv",type:"vec2",read:"dr_dungeon2_vertResult.dr_dungeon2_vert_vUv"},{name:"vW",type:"vec3",read:"dr_dungeon2_vertResult.dr_dungeon2_vert_vW"}],wgsl:`fn dr_dungeon2_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_dungeon2_vert_global = dr_dungeon2_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_dungeon2_vertResult = dr_dungeon2_vert_main(in_position, in_uv);
return dr_dungeon2_vertResult.dr_dungeon2_vert_gl_Position;
}
var<private> dr_dungeon2_vertResult: dr_dungeon2_vert_VertexOutput;
struct dr_dungeon2_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_dungeon2_vert_VertexOutput {
    dr_dungeon2_vert_vUv: vec2<f32>,
    dr_dungeon2_vert_vW: vec3<f32>,
    dr_dungeon2_vert_gl_Position: vec4<f32>,
}

var<private> dr_dungeon2_vert_position_1: vec3<f32>;
var<private> dr_dungeon2_vert_uv_1: vec2<f32>;
var<private> dr_dungeon2_vert_vUv: vec2<f32>;
var<private> dr_dungeon2_vert_vW: vec3<f32>;
var<private> dr_dungeon2_vert_global: dr_dungeon2_vert_DrInputs;
var<private> dr_dungeon2_vert_gl_Position: vec4<f32>;

fn dr_dungeon2_vert_main_1() {
    var wp: vec4<f32>;

    let _e10 = dr_dungeon2_vert_uv_1;
    dr_dungeon2_vert_vUv = _e10;
    let _e11 = dr_dungeon2_vert_global.modelMatrix;
    let _e12 = dr_dungeon2_vert_position_1;
    wp = (_e11 * vec4<f32>(_e12.x, _e12.y, _e12.z, 1f));
    let _e20 = wp;
    dr_dungeon2_vert_vW = _e20.xyz;
    let _e23 = dr_dungeon2_vert_global.projectionMatrix;
    let _e24 = dr_dungeon2_vert_global.viewMatrix;
    let _e26 = wp;
    dr_dungeon2_vert_gl_Position = ((_e23 * _e24) * _e26);
    return;
}

fn dr_dungeon2_vert_main(position: vec3<f32>, uv: vec2<f32>) -> dr_dungeon2_vert_VertexOutput {
    dr_dungeon2_vert_position_1 = position;
    dr_dungeon2_vert_uv_1 = uv;
    dr_dungeon2_vert_main_1();
    let _e19 = dr_dungeon2_vert_vUv;
    let _e21 = dr_dungeon2_vert_vW;
    let _e23 = dr_dungeon2_vert_gl_Position;
    return dr_dungeon2_vert_VertexOutput(_e19, _e21, _e23);
}
`},fragment:{uniforms:[{name:"uTime",type:"float"},{name:"uAlpha",type:"float"},{name:"uColor",type:"vec3"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vW",type:"vec3"}],outputs:[],wgsl:`fn dr_dungeon2_frag(arg_uTime: f32, arg_uAlpha: f32, arg_uColor: vec3f, arg_cameraPosition: vec3f, in_vUv: vec2f, in_vW: vec3f) -> vec4f {
dr_dungeon2_frag_global = dr_dungeon2_frag_DrInputs(arg_uTime, arg_uAlpha, arg_uColor, arg_cameraPosition);
let drResult = dr_dungeon2_frag_main(in_vUv, in_vW);
return drResult.dr_dungeon2_frag_drColor;
}
struct dr_dungeon2_frag_DrInputs {
    uTime: f32,
    uAlpha: f32,
    uColor: vec3<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_dungeon2_frag_FragmentOutput {
    dr_dungeon2_frag_drColor: vec4<f32>,
}

var<private> dr_dungeon2_frag_vUv_1: vec2<f32>;
var<private> dr_dungeon2_frag_vW_1: vec3<f32>;
var<private> dr_dungeon2_frag_drColor: vec4<f32>;
var<private> dr_dungeon2_frag_global: dr_dungeon2_frag_DrInputs;

fn dr_dungeon2_frag_main_1() {
    var runs: f32;
    var climb: f32;
    var edge: f32;
    var a: f32;

    let _e13 = dr_dungeon2_frag_vUv_1;
    let _e17 = dr_dungeon2_frag_vUv_1;
    let _e21 = dr_dungeon2_frag_global.uTime;
    runs = pow(max((0.5f + (0.5f * sin(((_e13.x * 60f) + (sin(((_e17.y * 8f) + _e21)) * 2f))))), 0f), 6f);
    let _e37 = dr_dungeon2_frag_vUv_1;
    let _e41 = dr_dungeon2_frag_global.uTime;
    climb = pow(max((0.5f + (0.5f * cos(((_e37.y * 18f) - (_e41 * 3f))))), 0f), 8f);
    let _e55 = dr_dungeon2_frag_vUv_1;
    let _e61 = dr_dungeon2_frag_vUv_1;
    edge = (smoothstep(0f, 0.035f, _e55.y) * (1f - smoothstep(0.85f, 1f, _e61.y)));
    let _e68 = runs;
    let _e72 = climb;
    let _e76 = edge;
    let _e78 = dr_dungeon2_frag_global.uAlpha;
    let _e82 = dr_dungeon2_frag_global.cameraPosition;
    let _e83 = dr_dungeon2_frag_vW_1;
    a = (((((0.12f + (_e68 * 0.2f)) + (_e72 * 0.22f)) * _e76) * _e78) * smoothstep(1.5f, 5f, distance(_e82, _e83)));
    let _e88 = dr_dungeon2_frag_global.uColor;
    let _e90 = climb;
    let _e92 = (_e88 * (1f + _e90));
    let _e93 = a;
    dr_dungeon2_frag_drColor = vec4<f32>(_e92.x, _e92.y, _e92.z, _e93);
    return;
}

fn dr_dungeon2_frag_main(vUv: vec2<f32>, vW: vec3<f32>) -> dr_dungeon2_frag_FragmentOutput {
    dr_dungeon2_frag_vUv_1 = vUv;
    dr_dungeon2_frag_vW_1 = vW;
    dr_dungeon2_frag_main_1();
    let _e19 = dr_dungeon2_frag_drColor;
    return dr_dungeon2_frag_FragmentOutput(_e19);
}
`}},"fqygr.1wr9pgs":{name:"dungeon3",vertex:{uniforms:[{name:"uAttn",type:"vec4"},{name:"uShare",type:"float"},{name:"uTime",type:"float"},{name:"uFocus",type:"vec3"},{name:"uBox",type:"vec3"},{name:"uVel",type:"vec3"},{name:"uSway",type:"float"},{name:"uSize",type:"float"},{name:"uStretch",type:"float"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"aSeed",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vUv",type:"vec2",read:"dr_dungeon3_vertResult.dr_dungeon3_vert_vUv"},{name:"vA",type:"float",read:"dr_dungeon3_vertResult.dr_dungeon3_vert_vA"}],wgsl:`fn dr_dungeon3_vert(arg_uAttn: vec4f, arg_uShare: f32, arg_uTime: f32, arg_uFocus: vec3f, arg_uBox: vec3f, arg_uVel: vec3f, arg_uSway: f32, arg_uSize: f32, arg_uStretch: f32, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_aSeed: vec4f, in_position: vec3f) -> vec4f {
dr_dungeon3_vert_global = dr_dungeon3_vert_DrInputs(arg_uAttn, arg_uShare, arg_uTime, arg_uFocus, arg_uBox, arg_uVel, arg_uSway, arg_uSize, arg_uStretch, arg_viewMatrix, arg_projectionMatrix);
dr_dungeon3_vertResult = dr_dungeon3_vert_main(in_aSeed, in_position);
return dr_dungeon3_vertResult.dr_dungeon3_vert_gl_Position;
}
var<private> dr_dungeon3_vertResult: dr_dungeon3_vert_VertexOutput;
struct dr_dungeon3_vert_DrInputs {
    uAttn: vec4<f32>,
    uShare: f32,
    uTime: f32,
    uFocus: vec3<f32>,
    uBox: vec3<f32>,
    uVel: vec3<f32>,
    uSway: f32,
    uSize: f32,
    uStretch: f32,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_dungeon3_vert_VertexOutput {
    dr_dungeon3_vert_vUv: vec2<f32>,
    dr_dungeon3_vert_vA: f32,
    dr_dungeon3_vert_gl_Position: vec4<f32>,
}

var<private> dr_dungeon3_vert_aSeed_1: vec4<f32>;
var<private> dr_dungeon3_vert_position_1: vec3<f32>;
var<private> dr_dungeon3_vert_vUv: vec2<f32>;
var<private> dr_dungeon3_vert_vA: f32;
var<private> dr_dungeon3_vert_global: dr_dungeon3_vert_DrInputs;
var<private> dr_dungeon3_vert_gl_Position: vec4<f32>;

fn dr_dungeon3_vert_main_1() {
    var p: vec3<f32>;
    var rel: vec3<f32>;
    var wp: vec3<f32>;
    var edge: f32;
    var r: vec3<f32>;
    var u: vec3<f32>;
    var nearFloor: f32;
    var sy: f32;
    var size: f32;
    var depth: f32;
    var pos: vec3<f32>;

    let _e26 = dr_dungeon3_vert_aSeed_1;
    let _e28 = dr_dungeon3_vert_global.uBox;
    let _e30 = dr_dungeon3_vert_global.uVel;
    let _e31 = dr_dungeon3_vert_global.uTime;
    let _e35 = dr_dungeon3_vert_aSeed_1;
    p = ((_e26.xyz * _e28) + ((_e30 * _e31) * (0.6f + (0.8f * _e35.w))));
    let _e43 = p;
    let _e45 = dr_dungeon3_vert_global.uTime;
    let _e48 = dr_dungeon3_vert_aSeed_1;
    let _e54 = dr_dungeon3_vert_global.uSway;
    p.x = (_e43.x + (sin(((_e45 * 0.7f) + (_e48.w * 40f))) * _e54));
    let _e58 = p;
    let _e60 = dr_dungeon3_vert_global.uTime;
    let _e63 = dr_dungeon3_vert_aSeed_1;
    let _e69 = dr_dungeon3_vert_global.uSway;
    p.z = (_e58.z + (cos(((_e60 * 0.6f) + (_e63.w * 30f))) * _e69));
    let _e72 = p;
    let _e73 = dr_dungeon3_vert_global.uFocus;
    let _e75 = dr_dungeon3_vert_global.uBox;
    let _e78 = ((_e72 - _e73) + (_e75 * 0.5f));
    let _e79 = dr_dungeon3_vert_global.uBox;
    let _e84 = dr_dungeon3_vert_global.uBox;
    rel = ((_e78 - (floor((_e78 / _e79)) * _e79)) - (_e84 * 0.5f));
    let _e89 = dr_dungeon3_vert_global.uFocus;
    let _e91 = rel;
    let _e94 = dr_dungeon3_vert_global.uFocus;
    let _e96 = p;
    let _e98 = dr_dungeon3_vert_global.uBox;
    let _e105 = dr_dungeon3_vert_global.uFocus;
    let _e107 = rel;
    wp = vec3<f32>((_e89.x + _e91.x), (_e94.y + (_e96.y - (floor((_e96.y / _e98.y)) * _e98.y))), (_e105.z + _e107.z));
    let _e115 = rel;
    let _e118 = dr_dungeon3_vert_global.uBox;
    let _e121 = rel;
    let _e124 = dr_dungeon3_vert_global.uBox;
    edge = (1f - smoothstep(0.32f, 0.5f, max((abs(_e115.x) / _e118.x), (abs(_e121.z) / _e124.z))));
    let _e135 = dr_dungeon3_vert_global.viewMatrix[0][0];
    let _e140 = dr_dungeon3_vert_global.viewMatrix[1][0];
    let _e145 = dr_dungeon3_vert_global.viewMatrix[2][0];
    r = vec3<f32>(_e135, _e140, _e145);
    let _e152 = dr_dungeon3_vert_global.viewMatrix[0][1];
    let _e157 = dr_dungeon3_vert_global.viewMatrix[1][1];
    let _e162 = dr_dungeon3_vert_global.viewMatrix[2][1];
    u = vec3<f32>(_e152, _e157, _e162);
    let _e165 = dr_dungeon3_vert_global.uAttn;
    let _e169 = rel;
    nearFloor = (_e165.w * (1f - step(14f, length(_e169.xz))));
    let _e177 = dr_dungeon3_vert_global.uStretch;
    let _e183 = dr_dungeon3_vert_global.uStretch;
    let _e188 = nearFloor;
    sy = mix((1f + (_e177 * 6f)), min(3f, (1f + (_e183 * 6f))), _e188);
    let _e191 = dr_dungeon3_vert_global.uSize;
    let _e193 = dr_dungeon3_vert_global.uSize;
    let _e195 = nearFloor;
    let _e198 = dr_dungeon3_vert_aSeed_1;
    size = (mix(_e191, min(0.055f, _e193), _e195) * (0.6f + (_e198.w * 0.8f)));
    let _e206 = dr_dungeon3_vert_global.viewMatrix;
    let _e207 = wp;
    depth = max(0f, -((_e206 * vec4<f32>(_e207.x, _e207.y, _e207.z, 1f)).z));
    let _e218 = size;
    let _e219 = depth;
    let _e222 = dr_dungeon3_vert_global.uShare;
    let _e224 = sy;
    let _e229 = dr_dungeon3_vert_global.projectionMatrix[0][0];
    let _e235 = dr_dungeon3_vert_global.projectionMatrix[1][1];
    size = min(_e218, (_e219 * sqrt(max(0f, ((2.4f * _e222) / ((_e224 * _e229) * _e235))))));
    let _e242 = wp;
    let _e243 = r;
    let _e244 = dr_dungeon3_vert_position_1;
    let _e247 = u;
    let _e248 = dr_dungeon3_vert_position_1;
    let _e251 = sy;
    let _e254 = size;
    pos = (_e242 + (((_e243 * _e244.x) + ((_e247 * _e248.y) * _e251)) * _e254));
    let _e258 = dr_dungeon3_vert_position_1;
    dr_dungeon3_vert_vUv = (_e258.xy * 2f);
    let _e262 = edge;
    let _e265 = dr_dungeon3_vert_global.uTime;
    let _e268 = dr_dungeon3_vert_aSeed_1;
    let _e279 = wp;
    let _e281 = dr_dungeon3_vert_global.uFocus;
    dr_dungeon3_vert_vA = ((_e262 * (0.55f + (0.45f * sin(((_e265 * 2.7f) + (_e268.w * 20f)))))) * smoothstep(0f, 0.6f, (_e279.y - _e281.y)));
    let _e286 = nearFloor;
    if (_e286 > 0.5f) {
        let _e289 = dr_dungeon3_vert_vA;
        let _e291 = wp;
        let _e293 = dr_dungeon3_vert_global.uFocus;
        let _e299 = wp;
        let _e301 = dr_dungeon3_vert_global.uFocus;
        dr_dungeon3_vert_vA = (_e289 * (step(1.2f, (_e291.y - _e293.y)) * smoothstep(0.6f, 1.8f, (_e299.y - _e301.y))));
    }
    let _e307 = dr_dungeon3_vert_vA;
    let _e309 = dr_dungeon3_vert_vA;
    let _e311 = nearFloor;
    let _e313 = dr_dungeon3_vert_global.uAttn;
    dr_dungeon3_vert_vA = (mix(_e307, min(0.35f, _e309), _e311) * _e313.x);
    let _e317 = dr_dungeon3_vert_global.projectionMatrix;
    let _e318 = dr_dungeon3_vert_global.viewMatrix;
    let _e320 = pos;
    dr_dungeon3_vert_gl_Position = ((_e317 * _e318) * vec4<f32>(_e320.x, _e320.y, _e320.z, 1f));
    return;
}

fn dr_dungeon3_vert_main(aSeed: vec4<f32>, position: vec3<f32>) -> dr_dungeon3_vert_VertexOutput {
    dr_dungeon3_vert_aSeed_1 = aSeed;
    dr_dungeon3_vert_position_1 = position;
    dr_dungeon3_vert_main_1();
    let _e35 = dr_dungeon3_vert_vUv;
    let _e37 = dr_dungeon3_vert_vA;
    let _e39 = dr_dungeon3_vert_gl_Position;
    return dr_dungeon3_vert_VertexOutput(_e35, _e37, _e39);
}
`},fragment:{uniforms:[{name:"uColor",type:"vec3"},{name:"uAttn",type:"vec4"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vA",type:"float"}],outputs:[],wgsl:`fn dr_dungeon3_frag(arg_uColor: vec3f, arg_uAttn: vec4f, in_vUv: vec2f, in_vA: f32) -> vec4f {
dr_dungeon3_frag_global = dr_dungeon3_frag_DrInputs(arg_uColor, arg_uAttn);
let drResult = dr_dungeon3_frag_main(in_vUv, in_vA);
return drResult.dr_dungeon3_frag_drColor;
}
struct dr_dungeon3_frag_DrInputs {
    uColor: vec3<f32>,
    uAttn: vec4<f32>,
}

struct dr_dungeon3_frag_FragmentOutput {
    dr_dungeon3_frag_drColor: vec4<f32>,
}

var<private> dr_dungeon3_frag_vUv_1: vec2<f32>;
var<private> dr_dungeon3_frag_vA_1: f32;
var<private> dr_dungeon3_frag_drColor: vec4<f32>;
var<private> dr_dungeon3_frag_global: dr_dungeon3_frag_DrInputs;

fn dr_dungeon3_frag_main_1() {
    var a: f32;
    var L: f32;

    let _e9 = dr_dungeon3_frag_vUv_1;
    let _e10 = dr_dungeon3_frag_vUv_1;
    let _e14 = dr_dungeon3_frag_vA_1;
    a = (max(0f, (1f - dot(_e9, _e10))) * _e14);
    let _e17 = dr_dungeon3_frag_global.uColor;
    L = dot(_e17, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
    let _e24 = L;
    let _e26 = dr_dungeon3_frag_global.uColor;
    let _e27 = dr_dungeon3_frag_global.uAttn;
    let _e34 = L;
    let _e38 = (mix(vec3(_e24), _e26, vec3(_e27.z)) * min(1f, (0.6f / max(0.001f, _e34))));
    let _e39 = a;
    dr_dungeon3_frag_drColor = vec4<f32>(_e38.x, _e38.y, _e38.z, _e39);
    return;
}

fn dr_dungeon3_frag_main(vUv: vec2<f32>, vA: f32) -> dr_dungeon3_frag_FragmentOutput {
    dr_dungeon3_frag_vUv_1 = vUv;
    dr_dungeon3_frag_vA_1 = vA;
    dr_dungeon3_frag_main_1();
    let _e15 = dr_dungeon3_frag_drColor;
    return dr_dungeon3_frag_FragmentOutput(_e15);
}
`}},"1mc8hzo.1hx4o73":{name:"valewater0",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vWorld",type:"vec3",read:"dr_valewater0_vertResult.dr_valewater0_vert_vWorld"}],wgsl:`fn dr_valewater0_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_position: vec3f) -> vec4f {
dr_valewater0_vert_global = dr_valewater0_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_valewater0_vertResult = dr_valewater0_vert_main(in_position);
return dr_valewater0_vertResult.dr_valewater0_vert_gl_Position;
}
var<private> dr_valewater0_vertResult: dr_valewater0_vert_VertexOutput;
struct dr_valewater0_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_valewater0_vert_VertexOutput {
    dr_valewater0_vert_vWorld: vec3<f32>,
    dr_valewater0_vert_gl_Position: vec4<f32>,
}

var<private> dr_valewater0_vert_position_1: vec3<f32>;
var<private> dr_valewater0_vert_vWorld: vec3<f32>;
var<private> dr_valewater0_vert_global: dr_valewater0_vert_DrInputs;
var<private> dr_valewater0_vert_gl_Position: vec4<f32>;

fn dr_valewater0_vert_main_1() {
    var p: vec4<f32>;

    let _e8 = dr_valewater0_vert_global.modelMatrix;
    let _e9 = dr_valewater0_vert_position_1;
    p = (_e8 * vec4<f32>(_e9.x, _e9.y, _e9.z, 1f));
    let _e17 = p;
    dr_valewater0_vert_vWorld = _e17.xyz;
    let _e20 = dr_valewater0_vert_global.projectionMatrix;
    let _e21 = dr_valewater0_vert_global.viewMatrix;
    let _e23 = p;
    dr_valewater0_vert_gl_Position = ((_e20 * _e21) * _e23);
    return;
}

fn dr_valewater0_vert_main(position: vec3<f32>) -> dr_valewater0_vert_VertexOutput {
    dr_valewater0_vert_position_1 = position;
    dr_valewater0_vert_main_1();
    let _e13 = dr_valewater0_vert_vWorld;
    let _e15 = dr_valewater0_vert_gl_Position;
    return dr_valewater0_vert_VertexOutput(_e13, _e15);
}
`},fragment:{uniforms:[{name:"uTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"sky",type:"sampler2D"},{name:"uWaves",type:"sampler2D"}],inputs:[{name:"vWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_valewater0_frag(arg_uTime: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, in_vWorld: vec3f) -> vec4f {
dr_valewater0_frag_global = dr_valewater0_frag_DrInputs(arg_uTime, arg_cameraPosition);
let drResult = dr_valewater0_frag_main(drTex0, drSampler0, drTex1, drSampler1, in_vWorld);
return drResult.dr_valewater0_frag_drColor;
}
struct dr_valewater0_frag_DrInputs {
    uTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_valewater0_frag_FragmentOutput {
    dr_valewater0_frag_drColor: vec4<f32>,
}

var<private> dr_valewater0_frag_vWorld_1: vec3<f32>;
var<private> dr_valewater0_frag_drColor: vec4<f32>;
var<private> dr_valewater0_frag_global: dr_valewater0_frag_DrInputs;





fn dr_valewater0_frag_waveNormal(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, xz: vec2<f32>, dist: f32) -> vec3<f32> {
    var xz_1: vec2<f32>;
    var dist_1: f32;
    var w1_: vec2<f32>;
    var a: vec3<f32>;
    var b: vec3<f32>;
    var c: vec3<f32>;
    var fine: f32;
    var mid: f32;
    var n: vec2<f32>;

    xz_1 = xz;
    dist_1 = dist;
    let _e17 = dr_valewater0_frag_global.uTime;
    w1_ = (vec2<f32>(0.9f, 0.35f) * _e17);
    let _e20 = xz_1;
    let _e24 = w1_;
    let _e28 = textureSample(drTex1, drSampler1, ((_e20 / vec2(23f)) + (_e24 * 0.021f)));
    a = ((_e28.xyz * 2f) - vec3(1f));
    let _e36 = xz_1;
    let _e40 = w1_;
    let _e48 = textureSample(drTex1, drSampler1, (((_e36 / vec2(7.3f)) - (_e40.yx * 0.047f)) + vec2(0.37f)));
    b = ((_e48.xyz * 2f) - vec3(1f));
    let _e56 = xz_1;
    let _e60 = w1_;
    let _e67 = textureSample(drTex1, drSampler1, (((_e56 / vec2(97f)) + (_e60 * 0.006f)) + vec2(0.11f)));
    c = ((_e67.xyz * 2f) - vec3(1f));
    let _e77 = dist_1;
    fine = (1f / (1f + (_e77 * 0.012f)));
    let _e85 = dist_1;
    mid = (1f / (1f + (_e85 * 0.0022f)));
    let _e91 = a;
    let _e95 = mid;
    let _e97 = b;
    let _e101 = fine;
    let _e104 = c;
    n = ((((_e91.xy * 0.34f) * _e95) + ((_e97.xy * 0.22f) * _e101)) + (_e104.xy * 0.3f));
    let _e110 = n;
    let _e113 = n;
    return normalize(vec3<f32>(_e110.x, 1f, _e113.y));
}

fn dr_valewater0_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler) {
    var V: vec3<f32>;
    var N: vec3<f32>;
    var R: vec3<f32>;
    var uv: vec2<f32>;
    var refl: vec3<f32>;
    var fres: f32;
    var L: vec3<f32> = vec3<f32>(0.53274f, 0.20791f, -0.82034f);
    var H: vec3<f32>;
    var a2_: f32 = 0.002025f;
    var nh: f32;
    var denom: f32;
    var spec: vec3<f32>;

    let _e10 = dr_valewater0_frag_global.cameraPosition;
    let _e11 = dr_valewater0_frag_vWorld_1;
    V = normalize((_e10 - _e11));
    let _e15 = dr_valewater0_frag_vWorld_1;
    let _e17 = dr_valewater0_frag_global.cameraPosition;
    let _e18 = dr_valewater0_frag_vWorld_1;
    let _e20 = dr_valewater0_frag_waveNormal(drTex0, drSampler0, drTex1, drSampler1, _e15.xz, distance(_e17, _e18));
    N = _e20;
    let _e22 = V;
    let _e24 = N;
    R = reflect(-(_e22), _e24);
    let _e28 = R;
    R.y = abs(_e28.y);
    let _e31 = R;
    let _e33 = R;
    let _e41 = R;
    uv = vec2<f32>(((atan2(_e31.x, -(_e33.z)) * 0.15915494f) + 0.5f), ((asin(_e41.y) * 0.3183099f) + 0.5f));
    let _e50 = uv;
    let _e51 = textureSample(drTex0, drSampler0, _e50);
    refl = (_e51.xyz * 8f);
    let _e60 = N;
    let _e61 = V;
    fres = (0.035f + (0.965f * pow((1f - max(0f, dot(_e60, _e61))), 5f)));
    let _e76 = V;
    let _e77 = L;
    H = normalize((_e76 + _e77));
    let _e86 = N;
    let _e87 = H;
    nh = max(0f, dot(_e86, _e87));
    let _e91 = nh;
    let _e92 = nh;
    let _e94 = a2_;
    denom = (((_e91 * _e92) * (_e94 - 1f)) + 1f);
    let _e105 = a2_;
    let _e107 = denom;
    let _e109 = denom;
    let _e119 = V;
    let _e120 = H;
    let _e130 = N;
    let _e131 = L;
    spec = ((((vec3<f32>(18.103f, 14.155f, 10.32f) * min((_e105 / ((3.14159f * _e107) * _e109)), 900f)) * (0.02f + (0.98f * pow((1f - max(0f, dot(_e119, _e120))), 5f)))) * max(0f, dot(_e130, _e131))) * 0.25f);
    let _e142 = refl;
    let _e143 = fres;
    let _e146 = spec;
    let _e147 = (mix(vec3<f32>(0.014f, 0.1f, 0.105f), _e142, vec3(_e143)) + _e146);
    dr_valewater0_frag_drColor = vec4<f32>(_e147.x, _e147.y, _e147.z, 1f);
    return;
}

fn dr_valewater0_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, vWorld: vec3<f32>) -> dr_valewater0_frag_FragmentOutput {
    dr_valewater0_frag_vWorld_1 = vWorld;
    dr_valewater0_frag_main_1(drTex0, drSampler0, drTex1, drSampler1);
    let _e19 = dr_valewater0_frag_drColor;
    return dr_valewater0_frag_FragmentOutput(_e19);
}
`}},"5s3uz.1x25okc":{name:"bore0",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"aLine",type:"vec4"},{name:"position",type:"vec3"},{name:"normal",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"v",type:"vec2",read:"dr_bore0_vertResult.dr_bore0_vert_v"},{name:"nw",type:"vec3",read:"dr_bore0_vertResult.dr_bore0_vert_nw"},{name:"wp",type:"vec3",read:"dr_bore0_vertResult.dr_bore0_vert_wp"},{name:"line",type:"vec4",read:"dr_bore0_vertResult.dr_bore0_vert_line"}],wgsl:`fn dr_bore0_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_aLine: vec4f, in_position: vec3f, in_normal: vec3f, in_uv: vec2f) -> vec4f {
dr_bore0_vert_global = dr_bore0_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_bore0_vertResult = dr_bore0_vert_main(in_aLine, in_position, in_normal, in_uv);
return dr_bore0_vertResult.dr_bore0_vert_gl_Position;
}
var<private> dr_bore0_vertResult: dr_bore0_vert_VertexOutput;
struct dr_bore0_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_bore0_vert_VertexOutput {
    dr_bore0_vert_v: vec2<f32>,
    dr_bore0_vert_nw: vec3<f32>,
    dr_bore0_vert_wp: vec3<f32>,
    dr_bore0_vert_line: vec4<f32>,
    dr_bore0_vert_gl_Position: vec4<f32>,
}

var<private> dr_bore0_vert_aLine_1: vec4<f32>;
var<private> dr_bore0_vert_position_1: vec3<f32>;
var<private> dr_bore0_vert_normal_1: vec3<f32>;
var<private> dr_bore0_vert_uv_1: vec2<f32>;
var<private> dr_bore0_vert_v: vec2<f32>;
var<private> dr_bore0_vert_nw: vec3<f32>;
var<private> dr_bore0_vert_wp: vec3<f32>;
var<private> dr_bore0_vert_line: vec4<f32>;
var<private> dr_bore0_vert_global: dr_bore0_vert_DrInputs;
var<private> dr_bore0_vert_gl_Position: vec4<f32>;

fn dr_bore0_vert_main_1() {
    let _e14 = dr_bore0_vert_uv_1;
    dr_bore0_vert_v = _e14;
    let _e15 = dr_bore0_vert_aLine_1;
    dr_bore0_vert_line = _e15;
    let _e16 = dr_bore0_vert_global.modelMatrix;
    let _e26 = dr_bore0_vert_normal_1;
    dr_bore0_vert_nw = normalize((mat3x3<f32>(_e16[0].xyz, _e16[1].xyz, _e16[2].xyz) * _e26));
    let _e29 = dr_bore0_vert_global.modelMatrix;
    let _e30 = dr_bore0_vert_position_1;
    dr_bore0_vert_wp = (_e29 * vec4<f32>(_e30.x, _e30.y, _e30.z, 1f)).xyz;
    let _e39 = dr_bore0_vert_global.projectionMatrix;
    let _e40 = dr_bore0_vert_global.viewMatrix;
    let _e42 = dr_bore0_vert_wp;
    dr_bore0_vert_gl_Position = ((_e39 * _e40) * vec4<f32>(_e42.x, _e42.y, _e42.z, 1f));
    return;
}

fn dr_bore0_vert_main(aLine: vec4<f32>, position: vec3<f32>, normal: vec3<f32>, uv: vec2<f32>) -> dr_bore0_vert_VertexOutput {
    dr_bore0_vert_aLine_1 = aLine;
    dr_bore0_vert_position_1 = position;
    dr_bore0_vert_normal_1 = normal;
    dr_bore0_vert_uv_1 = uv;
    dr_bore0_vert_main_1();
    let _e31 = dr_bore0_vert_v;
    let _e33 = dr_bore0_vert_nw;
    let _e35 = dr_bore0_vert_wp;
    let _e37 = dr_bore0_vert_line;
    let _e39 = dr_bore0_vert_gl_Position;
    return dr_bore0_vert_VertexOutput(_e31, _e33, _e35, _e37, _e39);
}
`},fragment:{uniforms:[{name:"cameraPosition",type:"vec3"}],textures:[{name:"brick",type:"sampler2D"},{name:"relief",type:"sampler2D"}],inputs:[{name:"v",type:"vec2"},{name:"nw",type:"vec3"},{name:"wp",type:"vec3"},{name:"line",type:"vec4"}],outputs:[],wgsl:`fn dr_bore0_frag(arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, in_v: vec2f, in_nw: vec3f, in_wp: vec3f, in_line: vec4f) -> vec4f {
dr_bore0_frag_global = dr_bore0_frag_DrInputs(arg_cameraPosition);
let drResult = dr_bore0_frag_main(drTex0, drSampler0, drTex1, drSampler1, in_v, in_nw, in_wp, in_line);
return drResult.dr_bore0_frag_drColor;
}
struct dr_bore0_frag_DrInputs {
    cameraPosition: vec3<f32>,
}

struct dr_bore0_frag_FragmentOutput {
    dr_bore0_frag_drColor: vec4<f32>,
}

var<private> dr_bore0_frag_v_1: vec2<f32>;
var<private> dr_bore0_frag_nw_1: vec3<f32>;
var<private> dr_bore0_frag_wp_1: vec3<f32>;
var<private> dr_bore0_frag_line_1: vec4<f32>;
var<private> dr_bore0_frag_drColor: vec4<f32>;
var<private> dr_bore0_frag_global: dr_bore0_frag_DrInputs;





fn dr_bore0_frag_mouth(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, dz: f32, face: f32, strength: f32, N: vec3<f32>, R: vec3<f32>, wet: f32) -> vec2<f32> {
    var dz_1: f32;
    var face_1: f32;
    var strength_1: f32;
    var N_1: vec3<f32>;
    var R_1: vec3<f32>;
    var wet_1: f32;
    var dd: f32;
    var aim: vec3<f32>;
    var near: f32;
    var bounce: f32;

    dz_1 = dz;
    face_1 = face;
    strength_1 = strength;
    N_1 = N;
    R_1 = R;
    wet_1 = wet;
    let _e24 = dz_1;
    dd = max(0f, _e24);
    let _e27 = dr_bore0_frag_line_1;
    let _e33 = dr_bore0_frag_line_1;
    let _e38 = face_1;
    let _e39 = dd;
    aim = normalize(vec3<f32>((-(_e27.z) * 0.8f), ((3.6f - _e33.w) * 0.8f), (_e38 * (_e39 + 2.5f))));
    let _e47 = dd;
    let _e48 = dd;
    near = (40f / (((_e47 * _e48) * 1.6f) + 40f));
    let _e56 = dd;
    bounce = (exp((-(_e56) * 0.03f)) * 0.036f);
    let _e64 = strength_1;
    let _e65 = near;
    let _e69 = bounce;
    let _e72 = N_1;
    let _e73 = aim;
    let _e83 = dd;
    let _e91 = R_1;
    let _e92 = aim;
    let _e98 = wet_1;
    let _e104 = near;
    let _e107 = dd;
    return (_e64 * vec2<f32>(((((_e65 * 0.5f) + (2.2f * _e69)) * clamp(((dot(_e72, _e73) * 0.85f) + 0.22f), 0f, 1f)) + (exp((-(_e83) * 0.14f)) * 0.04f)), ((pow(max(dot(_e91, _e92), 0f), 18f) * ((_e98 * 0.9f) + 0.1f)) * ((_e104 * 0.17f) + (exp((-(_e107) * 0.022f)) * 0.1f)))));
}

fn dr_bore0_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler) {
    var a: vec3<f32>;
    var slope: vec2<f32>;
    var big: f32;
    var seep: f32;
    var rill: f32;
    var soot: f32;
    var wet_2: f32;
    var c: vec3<f32>;
    var N_2: vec3<f32>;
    var local: vec3<f32>;
    var t: vec3<f32>;
    var lean: vec3<f32>;
    var R_2: vec3<f32>;
    var light: vec2<f32>;
    var sky: vec3<f32> = vec3<f32>(2.6f, 2.25f, 1.8f);
    var lit: vec3<f32>;
    var dz_2: f32;
    var side: f32;
    var dl: vec3<f32>;
    var r2_: f32;

    let _e11 = dr_bore0_frag_v_1;
    let _e14 = textureSample(drTex0, drSampler0, (_e11 * 0.5f));
    a = _e14.xyz;
    let _e17 = dr_bore0_frag_v_1;
    let _e20 = textureSample(drTex1, drSampler1, (_e17 * 0.5f));
    slope = ((_e20.xy - vec2(0.5f)) * 2.6f);
    let _e28 = dr_bore0_frag_v_1;
    let _e33 = textureSample(drTex1, drSampler1, (_e28 / vec2<f32>(16f, 8f)));
    big = _e33.y;
    let _e36 = dr_bore0_frag_v_1;
    let _e45 = textureSample(drTex1, drSampler1, ((_e36 / vec2<f32>(6.2f, 46f)) + vec2<f32>(0.21f, 0.4f)));
    seep = _e45.y;
    let _e48 = dr_bore0_frag_v_1;
    let _e57 = textureSample(drTex1, drSampler1, ((_e48 / vec2<f32>(2.6f, 34f)) + vec2<f32>(0.62f, 0.11f)));
    rill = _e57.y;
    let _e62 = dr_bore0_frag_line_1;
    let _e69 = big;
    soot = clamp(((smoothstep(2.6f, 7.4f, _e62.w) * 0.58f) + (smoothstep(0.42f, 0.72f, _e69) * 0.5f)), 0f, 0.9f);
    let _e80 = seep;
    let _e83 = rill;
    wet_2 = smoothstep(0.54f, 0.72f, ((_e80 * 0.72f) + (_e83 * 0.28f)));
    let _e89 = a;
    let _e94 = soot;
    let _e98 = wet_2;
    c = (mix(_e89, vec3<f32>(0.019f, 0.017f, 0.015f), vec3(_e94)) * (1f - (_e98 * 0.55f)));
    let _e104 = dr_bore0_frag_nw_1;
    N_2 = normalize(_e104);
    let _e107 = N_2;
    if (abs(_e107.y) > 0.93f) {
        local = vec3<f32>(1f, 0f, 0f);
    } else {
        let _e116 = N_2;
        let _e121 = N_2;
        local = vec3<f32>((_e116.z + 0.00001f), 0f, -(_e121.x));
    }
    let _e126 = local;
    t = normalize(_e126);
    let _e129 = t;
    let _e130 = slope;
    let _e133 = N_2;
    let _e134 = t;
    let _e136 = slope;
    lean = ((_e129 * _e130.x) + (cross(_e133, _e134) * _e136.y));
    let _e141 = dr_bore0_frag_wp_1;
    let _e142 = dr_bore0_frag_global.cameraPosition;
    let _e145 = N_2;
    let _e147 = lean;
    R_2 = reflect(normalize((_e141 - _e142)), normalize((_e145 + (0.35f * _e147))));
    let _e153 = N_2;
    let _e154 = lean;
    N_2 = normalize((_e153 + _e154));
    let _e157 = dr_bore0_frag_line_1;
    let _e161 = N_2;
    let _e162 = R_2;
    let _e163 = wet_2;
    let _e164 = dr_bore0_frag_mouth(drTex0, drSampler0, drTex1, drSampler1, _e157.y, 1f, 1f, _e161, _e162, _e163);
    let _e165 = dr_bore0_frag_line_1;
    let _e170 = N_2;
    let _e171 = R_2;
    let _e172 = wet_2;
    let _e173 = dr_bore0_frag_mouth(drTex0, drSampler0, drTex1, drSampler1, _e165.x, -1f, 0.45f, _e170, _e171, _e172);
    light = (_e164 + _e173);
    let _e181 = c;
    let _e182 = sky;
    let _e183 = light;
    let _e192 = sky;
    let _e193 = light;
    lit = ((_e181 * ((_e182 * _e183.x) + vec3<f32>(0.0088f, 0.0092f, 0.011f))) + ((_e192 * _e193.y) * 0.16f));
    let _e200 = dr_bore0_frag_line_1;
    dz_2 = ((fract((_e200.x / 36f)) - 0.5f) * 36f);
    let _e210 = dr_bore0_frag_line_1;
    side = ((fract((floor((_e210.x / 36f)) * 0.5f)) * 4f) - 1f);
    let _e223 = dr_bore0_frag_line_1;
    let _e225 = side;
    let _e229 = dr_bore0_frag_line_1;
    let _e233 = dz_2;
    dl = vec3<f32>((_e223.z - (_e225 * 4.72f)), (_e229.w - 2.55f), _e233);
    let _e236 = dl;
    let _e237 = dl;
    r2_ = dot(_e236, _e237);
    let _e240 = lit;
    let _e241 = c;
    let _e251 = r2_;
    let _e252 = r2_;
    let _e256 = r2_;
    lit = (_e240 + (((_e241 + vec3(0.012f)) * vec3<f32>(1f, 0.5f, 0.17f)) * (0.3f / ((((_e251 * _e252) * 0.35f) + (_e256 * 0.5f)) + 0.32f))));
    let _e265 = lit;
    dr_bore0_frag_drColor = vec4<f32>(_e265.x, _e265.y, _e265.z, 1f);
    return;
}

fn dr_bore0_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, v: vec2<f32>, nw: vec3<f32>, wp: vec3<f32>, line: vec4<f32>) -> dr_bore0_frag_FragmentOutput {
    dr_bore0_frag_v_1 = v;
    dr_bore0_frag_nw_1 = nw;
    dr_bore0_frag_wp_1 = wp;
    dr_bore0_frag_line_1 = line;
    dr_bore0_frag_main_1(drTex0, drSampler0, drTex1, drSampler1);
    let _e29 = dr_bore0_frag_drColor;
    return dr_bore0_frag_FragmentOutput(_e29);
}
`}},"rvhrjx.1tpqkec":{name:"vale0",vertex:{uniforms:[{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"fallInfo",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"vFall",type:"vec3",read:"dr_vale0_vertResult.dr_vale0_vert_vFall"},{name:"vWorld",type:"vec3",read:"dr_vale0_vertResult.dr_vale0_vert_vWorld"}],wgsl:`fn dr_vale0_vert(arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_fallInfo: vec3f, in_position: vec3f) -> vec4f {
dr_vale0_vert_global = dr_vale0_vert_DrInputs(arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix);
dr_vale0_vertResult = dr_vale0_vert_main(in_fallInfo, in_position);
return dr_vale0_vertResult.dr_vale0_vert_gl_Position;
}
var<private> dr_vale0_vertResult: dr_vale0_vert_VertexOutput;
struct dr_vale0_vert_DrInputs {
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_vale0_vert_VertexOutput {
    dr_vale0_vert_vFall: vec3<f32>,
    dr_vale0_vert_vWorld: vec3<f32>,
    dr_vale0_vert_gl_Position: vec4<f32>,
}

var<private> dr_vale0_vert_fallInfo_1: vec3<f32>;
var<private> dr_vale0_vert_position_1: vec3<f32>;
var<private> dr_vale0_vert_vFall: vec3<f32>;
var<private> dr_vale0_vert_vWorld: vec3<f32>;
var<private> dr_vale0_vert_global: dr_vale0_vert_DrInputs;
var<private> dr_vale0_vert_gl_Position: vec4<f32>;

fn dr_vale0_vert_main_1() {
    let _e10 = dr_vale0_vert_fallInfo_1;
    dr_vale0_vert_vFall = _e10;
    let _e11 = dr_vale0_vert_global.modelMatrix;
    let _e12 = dr_vale0_vert_position_1;
    dr_vale0_vert_vWorld = (_e11 * vec4<f32>(_e12.x, _e12.y, _e12.z, 1f)).xyz;
    let _e21 = dr_vale0_vert_global.projectionMatrix;
    let _e22 = dr_vale0_vert_global.viewMatrix;
    let _e24 = dr_vale0_vert_vWorld;
    dr_vale0_vert_gl_Position = ((_e21 * _e22) * vec4<f32>(_e24.x, _e24.y, _e24.z, 1f));
    return;
}

fn dr_vale0_vert_main(fallInfo: vec3<f32>, position: vec3<f32>) -> dr_vale0_vert_VertexOutput {
    dr_vale0_vert_fallInfo_1 = fallInfo;
    dr_vale0_vert_position_1 = position;
    dr_vale0_vert_main_1();
    let _e19 = dr_vale0_vert_vFall;
    let _e21 = dr_vale0_vert_vWorld;
    let _e23 = dr_vale0_vert_gl_Position;
    return dr_vale0_vert_VertexOutput(_e19, _e21, _e23);
}
`},fragment:{uniforms:[{name:"uTime",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"uNoise",type:"sampler2D"}],inputs:[{name:"vFall",type:"vec3"},{name:"vWorld",type:"vec3"}],outputs:[],wgsl:`fn dr_vale0_frag(arg_uTime: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, in_vFall: vec3f, in_vWorld: vec3f) -> vec4f {
dr_vale0_frag_global = dr_vale0_frag_DrInputs(arg_uTime, arg_cameraPosition);
let drResult = dr_vale0_frag_main(drTex0, drSampler0, in_vFall, in_vWorld);
return drResult.dr_vale0_frag_drColor;
}
struct dr_vale0_frag_DrInputs {
    uTime: f32,
    cameraPosition: vec3<f32>,
}

struct dr_vale0_frag_FragmentOutput {
    dr_vale0_frag_drColor: vec4<f32>,
}

var<private> dr_vale0_frag_vFall_1: vec3<f32>;
var<private> dr_vale0_frag_vWorld_1: vec3<f32>;
var<private> dr_vale0_frag_drColor: vec4<f32>;
var<private> dr_vale0_frag_global: dr_vale0_frag_DrInputs;



fn dr_vale0_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var across: f32;
    var along: f32;
    var breakup: f32;
    var fall: f32;
    var tt: f32;
    var n: f32;
    var strands: f32;
    var fine: f32;
    var edge: f32;
    var body: f32;
    var alpha: f32;
    var sight: vec3<f32>;
    var back: f32;
    var light: vec3<f32>;
    var water: vec3<f32>;

    let _e9 = dr_vale0_frag_vFall_1;
    across = _e9.x;
    let _e12 = dr_vale0_frag_vFall_1;
    along = _e12.y;
    let _e15 = along;
    let _e16 = dr_vale0_frag_vFall_1;
    breakup = clamp((_e15 / max(_e16.z, 1f)), 0f, 1f);
    let _e25 = along;
    fall = sqrt(((_e25 * 19.6f) + 9f));
    let _e32 = dr_vale0_frag_global.uTime;
    tt = (_e32 * 0.62f);
    let _e37 = across;
    let _e42 = along;
    let _e45 = tt;
    let _e49 = fall;
    let _e54 = textureSample(drTex0, drSampler0, vec2<f32>(((_e37 * 0.7f) + 3.1f), (((_e42 * 0.013f) - (_e45 * 0.9f)) - (_e49 * 0.012f))));
    let _e58 = across;
    let _e63 = along;
    let _e66 = tt;
    let _e71 = textureSample(drTex0, drSampler0, vec2<f32>(((_e58 * 1.9f) - 1.3f), ((_e63 * 0.031f) - (_e66 * 1.5f))));
    let _e76 = across;
    let _e79 = along;
    let _e82 = tt;
    let _e87 = textureSample(drTex0, drSampler0, vec2<f32>((_e76 * 4.7f), ((_e79 * 0.075f) - (_e82 * 2.4f))));
    n = (((0.5f * _e54.x) + (0.32f * _e71.y)) + (0.28f * _e87.z));
    let _e92 = across;
    let _e97 = along;
    let _e100 = tt;
    let _e104 = fall;
    let _e109 = textureSample(drTex0, drSampler0, vec2<f32>(((_e92 * 9f) + 0.7f), (((_e97 * 0.02f) - (_e100 * 1.9f)) - (_e104 * 0.02f))));
    strands = _e109.w;
    let _e112 = across;
    let _e115 = along;
    let _e118 = tt;
    let _e123 = textureSample(drTex0, drSampler0, vec2<f32>((_e112 * 23f), ((_e115 * 0.055f) - (_e118 * 3.2f))));
    fine = _e123.x;
    let _e129 = across;
    let _e131 = n;
    edge = (1f - smoothstep(0.55f, 1f, (abs(_e129) + ((_e131 - 0.5f) * 0.5f))));
    let _e142 = breakup;
    let _e147 = breakup;
    let _e150 = n;
    let _e153 = strands;
    let _e158 = edge;
    body = (smoothstep((0.3f + (0.22f * _e142)), (0.56f + (0.16f * _e147)), ((_e150 * 0.72f) + (_e153 * 0.4f))) * _e158);
    let _e161 = body;
    let _e164 = breakup;
    let _e171 = along;
    let _e174 = edge;
    alpha = clamp(((_e161 * (0.97f - (0.28f * _e164))) + (((1f - smoothstep(0f, 5f, _e171)) * _e174) * 0.8f)), 0f, 1f);
    let _e183 = alpha;
    if (_e183 < 0.01f) {
        discard;
    }
    let _e186 = dr_vale0_frag_global.cameraPosition;
    let _e187 = dr_vale0_frag_vWorld_1;
    sight = normalize((_e186 - _e187));
    let _e191 = sight;
    back = pow(max(dot(-(_e191), vec3<f32>(0.53274f, 0.20791f, -0.82034f)), 0f), 3f);
    let _e214 = back;
    light = (vec3<f32>(0.32f, 0.39f, 0.45f) + ((vec3<f32>(0.83f, 0.69f, 0.56f) * (0.55f + (1.6f * _e214))) * 0.3183f));
    let _e230 = n;
    let _e233 = strands;
    let _e237 = fine;
    water = mix(vec3<f32>(0.5f, 0.64f, 0.7f), vec3(1f), vec3(smoothstep(0.42f, 0.8f, (((_e230 * 0.55f) + (_e233 * 0.35f)) + (_e237 * 0.3f)))));
    let _e245 = water;
    let _e246 = light;
    let _e247 = (_e245 * _e246);
    let _e248 = alpha;
    dr_vale0_frag_drColor = vec4<f32>(_e247.x, _e247.y, _e247.z, _e248);
    return;
}

fn dr_vale0_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vFall: vec3<f32>, vWorld: vec3<f32>) -> dr_vale0_frag_FragmentOutput {
    dr_vale0_frag_vFall_1 = vFall;
    dr_vale0_frag_vWorld_1 = vWorld;
    dr_vale0_frag_main_1(drTex0, drSampler0);
    let _e19 = dr_vale0_frag_drColor;
    return dr_vale0_frag_FragmentOutput(_e19);
}
`}},"ajda5t.ve5hu9":{name:"vale1",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"modelViewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"drViewportSize",type:"vec2"}],textures:[],inputs:[{name:"drPointPosition",type:"vec3"},{name:"drPointCorner",type:"vec2"},{name:"motion",type:"vec4"}],outputs:[{name:"drSpriteUV",type:"vec2",read:"dr_vale1_vertResult.dr_vale1_vert_drSpriteUV"},{name:"opacity",type:"float",read:"dr_vale1_vertResult.dr_vale1_vert_opacity"}],wgsl:`fn dr_vale1_vert(arg_uTime: f32, arg_modelViewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_drViewportSize: vec2f, in_drPointPosition: vec3f, in_drPointCorner: vec2f, in_motion: vec4f) -> vec4f {
dr_vale1_vert_global = dr_vale1_vert_DrInputs(arg_uTime, arg_modelViewMatrix, arg_projectionMatrix, arg_drViewportSize);
dr_vale1_vertResult = dr_vale1_vert_main(in_drPointPosition, in_drPointCorner, in_motion);
return dr_vale1_vertResult.dr_vale1_vert_gl_Position;
}
var<private> dr_vale1_vertResult: dr_vale1_vert_VertexOutput;
struct dr_vale1_vert_DrInputs {
    uTime: f32,
    modelViewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    drViewportSize: vec2<f32>,
}

struct dr_vale1_vert_VertexOutput {
    dr_vale1_vert_drSpriteUV: vec2<f32>,
    dr_vale1_vert_opacity: f32,
    dr_vale1_vert_gl_Position: vec4<f32>,
}

var<private> dr_vale1_vert_drPointPosition_1: vec3<f32>;
var<private> dr_vale1_vert_drPointCorner_1: vec2<f32>;
var<private> dr_vale1_vert_motion_1: vec4<f32>;
var<private> dr_vale1_vert_drSpriteUV: vec2<f32>;
var<private> dr_vale1_vert_opacity: f32;
var<private> dr_vale1_vert_global: dr_vale1_vert_DrInputs;
var<private> dr_vale1_vert_drDiameter: f32;
var<private> dr_vale1_vert_gl_Position: vec4<f32>;

fn dr_vale1_vert_drPointCenter() {
    var life: f32;
    var p: vec3<f32>;
    var eye: vec4<f32>;

    let _e14 = dr_vale1_vert_motion_1;
    let _e16 = dr_vale1_vert_global.uTime;
    let _e17 = dr_vale1_vert_motion_1;
    life = fract((_e14.y + (_e16 / _e17.w)));
    let _e23 = dr_vale1_vert_drPointPosition_1;
    let _e25 = life;
    let _e27 = life;
    let _e28 = dr_vale1_vert_motion_1;
    let _e31 = dr_vale1_vert_motion_1;
    let _e35 = life;
    p = (_e23 + vec3<f32>((1.2f * _e25), ((_e27 * _e28.z) * _e31.w), (0.4f * _e35)));
    let _e40 = dr_vale1_vert_global.modelViewMatrix;
    let _e41 = p;
    eye = (_e40 * vec4<f32>(_e41.x, _e41.y, _e41.z, 1f));
    let _e50 = dr_vale1_vert_global.projectionMatrix;
    let _e51 = eye;
    dr_vale1_vert_gl_Position = (_e50 * _e51);
    let _e53 = dr_vale1_vert_motion_1;
    let _e57 = life;
    let _e64 = eye;
    dr_vale1_vert_drDiameter = clamp((((_e53.x * (0.45f + (1.5f * _e57))) * 230f) / max(1f, -(_e64.z))), 1f, 82f);
    let _e72 = life;
    dr_vale1_vert_opacity = (sin((_e72 * 3.14159f)) * 0.2f);
    return;
}

fn dr_vale1_vert_main_1() {
    dr_vale1_vert_drPointCenter();
    let _e16 = dr_vale1_vert_drPointCorner_1;
    let _e20 = dr_vale1_vert_drPointCorner_1;
    dr_vale1_vert_drSpriteUV = vec2<f32>((0.5f + _e16.x), (0.5f - _e20.y));
    let _e24 = dr_vale1_vert_gl_Position;
    let _e27 = dr_vale1_vert_gl_Position;
    let _e30 = dr_vale1_vert_gl_Position;
    let _e33 = dr_vale1_vert_gl_Position;
    if ((abs(_e24.x) <= _e27.w) && (abs(_e30.y) <= _e33.w)) {
        let _e37 = dr_vale1_vert_gl_Position;
        let _e39 = dr_vale1_vert_gl_Position;
        let _e42 = dr_vale1_vert_drPointCorner_1;
        let _e45 = dr_vale1_vert_drDiameter;
        let _e48 = dr_vale1_vert_global.drViewportSize;
        let _e50 = dr_vale1_vert_gl_Position;
        let _e53 = (_e39.xy + ((((2f * _e42) * max(1f, _e45)) / _e48) * _e50.w));
        dr_vale1_vert_gl_Position.x = _e53.x;
        dr_vale1_vert_gl_Position.y = _e53.y;
        return;
    } else {
        dr_vale1_vert_gl_Position = vec4<f32>(2f, 2f, 2f, 1f);
        return;
    }
}

fn dr_vale1_vert_main(drPointPosition: vec3<f32>, drPointCorner: vec2<f32>, motion: vec4<f32>) -> dr_vale1_vert_VertexOutput {
    dr_vale1_vert_drPointPosition_1 = drPointPosition;
    dr_vale1_vert_drPointCorner_1 = drPointCorner;
    dr_vale1_vert_motion_1 = motion;
    dr_vale1_vert_main_1();
    let _e27 = dr_vale1_vert_drSpriteUV;
    let _e29 = dr_vale1_vert_opacity;
    let _e31 = dr_vale1_vert_gl_Position;
    return dr_vale1_vert_VertexOutput(_e27, _e29, _e31);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"drSpriteUV",type:"vec2"},{name:"opacity",type:"float"}],outputs:[],wgsl:`fn dr_vale1_frag(in_drSpriteUV: vec2f, in_opacity: f32) -> vec4f {
let drResult = dr_vale1_frag_main(in_drSpriteUV, in_opacity);
return drResult.dr_vale1_frag_drColor;
}
struct dr_vale1_frag_FragmentOutput {
    dr_vale1_frag_drColor: vec4<f32>,
}

var<private> dr_vale1_frag_drSpriteUV_1: vec2<f32>;
var<private> dr_vale1_frag_opacity_1: f32;
var<private> dr_vale1_frag_drColor: vec4<f32>;

fn dr_vale1_frag_main_1() {
    var r: f32;

    let _e3 = dr_vale1_frag_drSpriteUV_1;
    r = (length((_e3 - vec2(0.5f))) * 2f);
    let _e14 = dr_vale1_frag_opacity_1;
    let _e18 = r;
    dr_vale1_frag_drColor = vec4<f32>(0.74f, 0.82f, 0.83f, (_e14 * (1f - smoothstep(0f, 1f, _e18))));
    return;
}

fn dr_vale1_frag_main(drSpriteUV: vec2<f32>, opacity: f32) -> dr_vale1_frag_FragmentOutput {
    dr_vale1_frag_drSpriteUV_1 = drSpriteUV;
    dr_vale1_frag_opacity_1 = opacity;
    dr_vale1_frag_main_1();
    let _e11 = dr_vale1_frag_drColor;
    return dr_vale1_frag_FragmentOutput(_e11);
}
`}},"1imcszb.w7roh8":{name:"gwFLAME",vertex:{uniforms:[{name:"uParams",type:"vec4"},{name:"uWind",type:"vec4"},{name:"uFog",type:"vec4"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"position",type:"vec3"}],outputs:[{name:"vQ",type:"vec2",read:"dr_gwFLAME_vertResult.dr_gwFLAME_vert_vQ"},{name:"vFog",type:"float",read:"dr_gwFLAME_vertResult.dr_gwFLAME_vert_vFog"}],wgsl:`fn dr_gwFLAME_vert(arg_uParams: vec4f, arg_uWind: vec4f, arg_uFog: vec4f, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_position: vec3f) -> vec4f {
dr_gwFLAME_vert_global = dr_gwFLAME_vert_DrInputs(arg_uParams, arg_uWind, arg_uFog, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_gwFLAME_vertResult = dr_gwFLAME_vert_main(in_position);
return dr_gwFLAME_vertResult.dr_gwFLAME_vert_gl_Position;
}
var<private> dr_gwFLAME_vertResult: dr_gwFLAME_vert_VertexOutput;
struct dr_gwFLAME_vert_DrInputs {
    uParams: vec4<f32>,
    uWind: vec4<f32>,
    uFog: vec4<f32>,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_gwFLAME_vert_VertexOutput {
    dr_gwFLAME_vert_vQ: vec2<f32>,
    dr_gwFLAME_vert_vFog: f32,
    dr_gwFLAME_vert_gl_Position: vec4<f32>,
}

var<private> dr_gwFLAME_vert_position_1: vec3<f32>;
var<private> dr_gwFLAME_vert_vQ: vec2<f32>;
var<private> dr_gwFLAME_vert_vFog: f32;
var<private> dr_gwFLAME_vert_global: dr_gwFLAME_vert_DrInputs;
var<private> dr_gwFLAME_vert_gl_Position: vec4<f32>;

fn dr_gwFLAME_vert_main_1() {
    var base: vec3<f32>;
    var sc: f32;
    var toC: vec3<f32>;
    var dist: f32;
    var vdir: vec3<f32>;
    var camUp: vec3<f32>;
    var upV: vec3<f32>;
    var right: vec3<f32>;
    var gustK: f32;
    var lean: vec3<f32>;
    var wp: vec3<f32>;

    let _e17 = dr_gwFLAME_vert_position_1;
    let _e21 = dr_gwFLAME_vert_position_1;
    dr_gwFLAME_vert_vQ = vec2<f32>((_e17.x * 2f), _e21.y);
    let _e24 = dr_gwFLAME_vert_global.modelMatrix;
    base = (_e24 * vec4<f32>(0f, 0f, 0f, 1f)).xyz;
    let _e35 = dr_gwFLAME_vert_global.modelMatrix[1];
    let _e38 = dr_gwFLAME_vert_global.uParams;
    sc = (length(_e35.xyz) * _e38.y);
    let _e42 = dr_gwFLAME_vert_global.cameraPosition;
    let _e43 = base;
    toC = (_e42 - _e43);
    let _e46 = toC;
    dist = length(_e46);
    let _e49 = toC;
    let _e50 = dist;
    vdir = (_e49 / vec3(max(_e50, 0.001f)));
    let _e60 = dr_gwFLAME_vert_global.viewMatrix[0][1];
    let _e65 = dr_gwFLAME_vert_global.viewMatrix[1][1];
    let _e70 = dr_gwFLAME_vert_global.viewMatrix[2][1];
    camUp = vec3<f32>(_e60, _e65, _e70);
    let _e77 = camUp;
    let _e80 = vdir;
    upV = normalize(mix(vec3<f32>(0f, 1f, 0f), _e77, vec3(smoothstep(0.5f, 0.92f, abs(_e80.y)))));
    let _e88 = upV;
    let _e89 = vdir;
    right = normalize(cross(_e88, _e89));
    let _e95 = dr_gwFLAME_vert_global.uWind;
    gustK = (0.55f + (0.9f * _e95.w));
    let _e100 = dr_gwFLAME_vert_global.uWind;
    let _e103 = dr_gwFLAME_vert_global.uWind;
    let _e106 = dr_gwFLAME_vert_global.uWind;
    let _e110 = gustK;
    let _e112 = sc;
    let _e115 = dr_gwFLAME_vert_position_1;
    let _e118 = dr_gwFLAME_vert_position_1;
    lean = (((vec3<f32>(_e100.x, 0f, _e103.y) * (((_e106.z * 0.34f) * _e110) * _e112)) * _e115.y) * _e118.y);
    let _e122 = base;
    let _e123 = right;
    let _e124 = dr_gwFLAME_vert_position_1;
    let _e128 = sc;
    let _e132 = upV;
    let _e133 = dr_gwFLAME_vert_position_1;
    let _e139 = sc;
    let _e143 = lean;
    wp = (((_e122 + (_e123 * ((_e124.x * 0.74f) * _e128))) + (_e132 * (((_e133.y * 1.32f) - 0.05f) * _e139))) + _e143);
    let _e146 = dr_gwFLAME_vert_global.uFog;
    let _e149 = dist;
    let _e151 = dr_gwFLAME_vert_global.uFog;
    let _e154 = dr_gwFLAME_vert_global.uFog;
    let _e157 = base;
    let _e159 = dr_gwFLAME_vert_global.uFog;
    let _e165 = dr_gwFLAME_vert_global.uFog;
    dr_gwFLAME_vert_vFog = exp(((-(_e146.x) * _e149) * (_e151.z + ((1f - _e154.z) * exp((-(max((_e157.y - _e159.w), 0f)) / _e165.y))))));
    let _e174 = dr_gwFLAME_vert_global.projectionMatrix;
    let _e175 = dr_gwFLAME_vert_global.viewMatrix;
    let _e177 = wp;
    dr_gwFLAME_vert_gl_Position = ((_e174 * _e175) * vec4<f32>(_e177.x, _e177.y, _e177.z, 1f));
    return;
}

fn dr_gwFLAME_vert_main(position: vec3<f32>) -> dr_gwFLAME_vert_VertexOutput {
    dr_gwFLAME_vert_position_1 = position;
    dr_gwFLAME_vert_main_1();
    let _e23 = dr_gwFLAME_vert_vQ;
    let _e25 = dr_gwFLAME_vert_vFog;
    let _e27 = dr_gwFLAME_vert_gl_Position;
    return dr_gwFLAME_vert_VertexOutput(_e23, _e25, _e27);
}
`},fragment:{uniforms:[{name:"uParams",type:"vec4"},{name:"uAmberBody",type:"float"},{name:"uTime",type:"float"},{name:"uWind",type:"vec4"}],textures:[{name:"tNoise",type:"sampler2D"}],inputs:[{name:"vQ",type:"vec2"},{name:"vFog",type:"float"}],outputs:[],wgsl:`fn dr_gwFLAME_frag(arg_uParams: vec4f, arg_uAmberBody: f32, arg_uTime: f32, arg_uWind: vec4f, drTex0: texture_2d<f32>, drSampler0: sampler, in_vQ: vec2f, in_vFog: f32) -> vec4f {
dr_gwFLAME_frag_global = dr_gwFLAME_frag_DrInputs(arg_uParams, arg_uAmberBody, arg_uTime, arg_uWind);
let drResult = dr_gwFLAME_frag_main(drTex0, drSampler0, in_vQ, in_vFog);
return drResult.dr_gwFLAME_frag_drColor;
}
struct dr_gwFLAME_frag_DrInputs {
    uParams: vec4<f32>,
    uAmberBody: f32,
    uTime: f32,
    uWind: vec4<f32>,
}

struct dr_gwFLAME_frag_FragmentOutput {
    dr_gwFLAME_frag_drColor: vec4<f32>,
}

var<private> dr_gwFLAME_frag_vQ_1: vec2<f32>;
var<private> dr_gwFLAME_frag_vFog_1: f32;
var<private> dr_gwFLAME_frag_drColor: vec4<f32>;
var<private> dr_gwFLAME_frag_global: dr_gwFLAME_frag_DrInputs;



fn dr_gwFLAME_frag_n2_(drTex0: texture_2d<f32>, drSampler0: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_1 = p;
    let _e15 = p_1;
    i = floor(_e15);
    let _e18 = p_1;
    f = fract(_e18);
    let _e21 = f;
    let _e22 = f;
    let _e26 = f;
    f = ((_e21 * _e22) * (vec2(3f) - (2f * _e26)));
    let _e31 = i;
    let _e32 = f;
    let _e41 = textureSampleLevel(drTex0, drSampler0, (((_e31 + _e32) + vec2(0.5f)) / vec2(256f)), 0f);
    return _e41.x;
}

fn dr_gwFLAME_frag_fbm5_(drTex0: texture_2d<f32>, drSampler0: sampler, p_2: vec2<f32>) -> f32 {
    var p_3: vec2<f32>;
    var a: f32 = 0.5f;
    var s: f32 = 0f;
    var i_1: i32 = 0i;

    p_3 = p_2;
    loop {
        let _e21 = i_1;
        if !((_e21 < 5i)) {
            break;
        }
        {
            let _e28 = s;
            let _e29 = a;
            let _e30 = p_3;
            let _e31 = dr_gwFLAME_frag_n2_(drTex0, drSampler0, _e30);
            s = (_e28 + (_e29 * _e31));
            let _e42 = p_3;
            p_3 = ((mat2x2<f32>(vec2<f32>(1.6f, 1.2f), vec2<f32>(-1.2f, 1.6f)) * _e42) + vec2(17.3f));
            let _e47 = a;
            a = (_e47 * 0.5f);
        }
        continuing {
            let _e25 = i_1;
            i_1 = (_e25 + 1i);
        }
    }
    let _e50 = s;
    return (_e50 / 0.96875f);
}

fn dr_gwFLAME_frag_fbm3_(drTex0: texture_2d<f32>, drSampler0: sampler, p_4: vec2<f32>) -> f32 {
    var p_5: vec2<f32>;
    var a_1: f32 = 0.5f;
    var s_1: f32 = 0f;
    var i_2: i32 = 0i;

    p_5 = p_4;
    loop {
        let _e21 = i_2;
        if !((_e21 < 3i)) {
            break;
        }
        {
            let _e28 = s_1;
            let _e29 = a_1;
            let _e30 = p_5;
            let _e31 = dr_gwFLAME_frag_n2_(drTex0, drSampler0, _e30);
            s_1 = (_e28 + (_e29 * _e31));
            let _e42 = p_5;
            p_5 = ((mat2x2<f32>(vec2<f32>(1.6f, 1.2f), vec2<f32>(-1.2f, 1.6f)) * _e42) + vec2(17.3f));
            let _e47 = a_1;
            a_1 = (_e47 * 0.5f);
        }
        continuing {
            let _e25 = i_2;
            i_2 = (_e25 + 1i);
        }
    }
    let _e50 = s_1;
    return (_e50 / 0.875f);
}

fn dr_gwFLAME_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var seed: f32;
    var t: f32;
    var q: vec2<f32>;
    var nq: vec2<f32>;
    var nA: f32;
    var nB: f32;
    var bend: f32;
    var x: f32;
    var prof: f32;
    var d: f32;
    var erode: f32;
    var f_1: f32;
    var a_2: f32;
    var heat: f32;
    var col: vec3<f32>;
    var I: f32;
    var emission: vec3<f32>;
    var orange: vec3<f32>;
    var core: f32;
    var rad: vec3<f32>;

    let _e13 = dr_gwFLAME_frag_global.uParams;
    seed = _e13.x;
    let _e16 = dr_gwFLAME_frag_global.uTime;
    let _e19 = dr_gwFLAME_frag_global.uWind;
    let _e24 = seed;
    t = ((_e16 * (1.25f + (0.5f * _e19.w))) + (_e24 * 17f));
    let _e29 = dr_gwFLAME_frag_vQ_1;
    q = _e29;
    let _e31 = q;
    let _e35 = seed;
    let _e39 = q;
    let _e43 = t;
    nq = vec2<f32>(((_e31.x * 1.15f) + (_e35 * 3.1f)), ((_e39.y * 1.7f) - (_e43 * 1.55f)));
    let _e49 = nq;
    let _e52 = dr_gwFLAME_frag_fbm3_(drTex0, drSampler0, (_e49 * 1.5f));
    nA = _e52;
    let _e54 = nq;
    let _e58 = t;
    let _e64 = dr_gwFLAME_frag_fbm3_(drTex0, drSampler0, ((_e54 * 3.3f) + vec2<f32>(7.3f, (-(_e58) * 0.85f))));
    nB = _e64;
    let _e66 = t;
    let _e69 = seed;
    let _e73 = q;
    let _e77 = t;
    let _e82 = dr_gwFLAME_frag_fbm3_(drTex0, drSampler0, vec2<f32>(((_e66 * 0.55f) + (_e69 * 5f)), ((_e73.y * 0.9f) - (_e77 * 0.5f))));
    bend = (_e82 - 0.5f);
    let _e86 = q;
    let _e88 = nA;
    let _e93 = q;
    let _e97 = bend;
    let _e100 = q;
    x = ((_e86.x - (((_e88 - 0.5f) * 0.75f) * _e93.y)) - ((_e97 * 0.55f) * _e100.y));
    let _e107 = q;
    let _e118 = q;
    let _e124 = nA;
    prof = (((0.6f * pow(max((1f - _e107.y), 0f), 0.62f)) * smoothstep(-0.02f, 0.1f, _e118.y)) * (0.82f + (0.36f * _e124)));
    let _e130 = x;
    let _e132 = prof;
    d = (1f - (abs(_e130) / max(_e132, 0.001f)));
    let _e138 = q;
    let _e142 = nB;
    let _e147 = nA;
    let _e151 = q;
    erode = ((_e138.y * (0.35f + (1.25f * _e142))) + (((1f - _e147) * 0.22f) * _e151.y));
    let _e156 = d;
    let _e157 = erode;
    f_1 = (_e156 - (_e157 * 0.95f));
    let _e164 = f_1;
    a_2 = smoothstep(0f, 0.2f, _e164);
    let _e167 = a_2;
    if (_e167 < 0.004f) {
        discard;
    }
    let _e170 = f_1;
    let _e173 = q;
    let _e179 = nB;
    heat = clamp(((_e170 * (1.2f - (0.7f * _e173.y))) + (0.1f * (_e179 - 0.5f))), 0f, 1f);
    let _e198 = heat;
    col = mix(vec3<f32>(0.7f, 0.065f, 0.008f), vec3<f32>(1f, 0.3f, 0.035f), vec3(smoothstep(0f, 0.22f, _e198)));
    let _e203 = col;
    let _e210 = heat;
    col = mix(_e203, vec3<f32>(1f, 0.62f, 0.16f), vec3(smoothstep(0.18f, 0.5f, _e210)));
    let _e214 = col;
    let _e221 = dr_gwFLAME_frag_global.uParams;
    let _e227 = dr_gwFLAME_frag_global.uParams;
    let _e231 = heat;
    col = mix(_e214, vec3<f32>(1f, 0.9f, 0.58f), vec3(smoothstep((0.48f + (0.37f * _e221.w)), (0.88f + (0.14f * _e227.w)), _e231)));
    let _e235 = dr_gwFLAME_frag_global.uParams;
    let _e239 = heat;
    let _e241 = heat;
    let _e245 = heat;
    I = (_e235.z * ((1.1f + ((10f * _e239) * _e241)) + (3f * _e245)));
    let _e250 = I;
    let _e252 = dr_gwFLAME_frag_global.uParams;
    let _e256 = heat;
    I = (_e250 * (1f - (_e252.w * smoothstep(0.48f, 0.94f, _e256))));
    let _e261 = col;
    let _e268 = q;
    let _e272 = a_2;
    col = (_e261 + (((vec3<f32>(0.05f, 0.12f, 0.35f) * smoothstep(0.16f, 0f, _e268.y)) * _e272) * 0.6f));
    let _e277 = col;
    let _e278 = I;
    emission = (_e277 * _e278);
    let _e281 = dr_gwFLAME_frag_global.uAmberBody;
    if (_e281 > 0.5f) {
        {
            let _e294 = heat;
            orange = mix(vec3<f32>(0.23f, 0.021f, 0.002f), vec3<f32>(1.52f, 0.33f, 0.025f), vec3(smoothstep(0.03f, 0.77f, _e294)));
            let _e301 = heat;
            let _e306 = q;
            core = (smoothstep(0.83f, 0.995f, _e301) * (1f - smoothstep(0.1f, 0.3f, _e306.y)));
            let _e312 = orange;
            let _e313 = core;
            let _e320 = dr_gwFLAME_frag_global.uParams;
            emission = ((_e312 + (_e313 * vec3<f32>(0.48f, 0.64f, 0.155f))) * _e320.z);
        }
    }
    let _e323 = emission;
    let _e324 = a_2;
    let _e326 = dr_gwFLAME_frag_vFog_1;
    rad = ((_e323 * _e324) * _e326);
    let _e329 = rad;
    let _e330 = a_2;
    let _e333 = dr_gwFLAME_frag_vFog_1;
    dr_gwFLAME_frag_drColor = vec4<f32>(_e329.x, _e329.y, _e329.z, ((_e330 * 0.55f) * _e333));
    return;
}

fn dr_gwFLAME_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vQ: vec2<f32>, vFog: f32) -> dr_gwFLAME_frag_FragmentOutput {
    dr_gwFLAME_frag_vQ_1 = vQ;
    dr_gwFLAME_frag_vFog_1 = vFog;
    dr_gwFLAME_frag_main_1(drTex0, drSampler0);
    let _e23 = dr_gwFLAME_frag_drColor;
    return dr_gwFLAME_frag_FragmentOutput(_e23);
}
`}},"108ex62.3gh576":{name:"gwEMBER",vertex:{uniforms:[{name:"uParams",type:"vec4"},{name:"uEmberIntensity",type:"float"},{name:"uTime",type:"float"},{name:"uWind",type:"vec4"},{name:"uView",type:"vec4"},{name:"uFog",type:"vec4"},{name:"modelMatrix",type:"mat4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"drViewportSize",type:"vec2"}],textures:[],inputs:[{name:"drPointPosition",type:"vec3"},{name:"drPointCorner",type:"vec2"},{name:"aSeed",type:"vec4"}],outputs:[{name:"drSpriteUV",type:"vec2",read:"dr_gwEMBER_vertResult.dr_gwEMBER_vert_drSpriteUV"},{name:"vCol",type:"vec3",read:"dr_gwEMBER_vertResult.dr_gwEMBER_vert_vCol"},{name:"vA",type:"float",read:"dr_gwEMBER_vertResult.dr_gwEMBER_vert_vA"}],wgsl:`fn dr_gwEMBER_vert(arg_uParams: vec4f, arg_uEmberIntensity: f32, arg_uTime: f32, arg_uWind: vec4f, arg_uView: vec4f, arg_uFog: vec4f, arg_modelMatrix: mat4x4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_drViewportSize: vec2f, in_drPointPosition: vec3f, in_drPointCorner: vec2f, in_aSeed: vec4f) -> vec4f {
dr_gwEMBER_vert_global = dr_gwEMBER_vert_DrInputs(arg_uParams, arg_uEmberIntensity, arg_uTime, arg_uWind, arg_uView, arg_uFog, arg_modelMatrix, arg_viewMatrix, arg_projectionMatrix, arg_drViewportSize);
dr_gwEMBER_vertResult = dr_gwEMBER_vert_main(in_drPointPosition, in_drPointCorner, in_aSeed);
return dr_gwEMBER_vertResult.dr_gwEMBER_vert_gl_Position;
}
var<private> dr_gwEMBER_vertResult: dr_gwEMBER_vert_VertexOutput;
struct dr_gwEMBER_vert_DrInputs {
    uParams: vec4<f32>,
    uEmberIntensity: f32,
    uTime: f32,
    uWind: vec4<f32>,
    uView: vec4<f32>,
    uFog: vec4<f32>,
    modelMatrix: mat4x4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    drViewportSize: vec2<f32>,
}

struct dr_gwEMBER_vert_VertexOutput {
    dr_gwEMBER_vert_drSpriteUV: vec2<f32>,
    dr_gwEMBER_vert_vCol: vec3<f32>,
    dr_gwEMBER_vert_vA: f32,
    dr_gwEMBER_vert_gl_Position: vec4<f32>,
}

var<private> dr_gwEMBER_vert_drPointPosition_1: vec3<f32>;
var<private> dr_gwEMBER_vert_drPointCorner_1: vec2<f32>;
var<private> dr_gwEMBER_vert_aSeed_1: vec4<f32>;
var<private> dr_gwEMBER_vert_drSpriteUV: vec2<f32>;
var<private> dr_gwEMBER_vert_vCol: vec3<f32>;
var<private> dr_gwEMBER_vert_vA: f32;
var<private> dr_gwEMBER_vert_global: dr_gwEMBER_vert_DrInputs;
var<private> dr_gwEMBER_vert_drDiameter: f32;
var<private> dr_gwEMBER_vert_gl_Position: vec4<f32>;

fn dr_gwEMBER_vert_eh(n: f32) -> f32 {
    var n_1: f32;

    n_1 = n;
    let _e29 = n_1;
    return fract((sin(_e29) * 43758.547f));
}

fn dr_gwEMBER_vert_drPointCenter() {
    var seed: f32;
    var rate: f32;
    var tt: f32;
    var life: f32;
    var cyc: f32;
    var r1_: f32;
    var r2_: f32;
    var base: vec3<f32>;
    var sc: f32;
    var hgt: f32;
    var p: vec3<f32>;
    var sw: f32;
    var wk: f32;
    var mv: vec4<f32>;
    var dist: f32;
    var px: f32;
    var on: f32;
    var twinkle: f32;
    var fog: f32;

    let _e27 = dr_gwEMBER_vert_global.uParams;
    seed = _e27.x;
    let _e32 = dr_gwEMBER_vert_aSeed_1;
    rate = (0.3f + (0.34f * _e32.y));
    let _e37 = dr_gwEMBER_vert_global.uTime;
    let _e38 = rate;
    let _e40 = dr_gwEMBER_vert_aSeed_1;
    let _e45 = seed;
    tt = (((_e37 * _e38) + (_e40.w * 9f)) + (_e45 * 3f));
    let _e50 = tt;
    life = fract(_e50);
    let _e53 = tt;
    cyc = floor(_e53);
    let _e56 = cyc;
    let _e59 = dr_gwEMBER_vert_aSeed_1;
    let _e64 = seed;
    let _e68 = dr_gwEMBER_vert_eh((((_e56 * 12.9898f) + (_e59.x * 311.7f)) + (_e64 * 5.1f)));
    r1_ = _e68;
    let _e70 = cyc;
    let _e73 = dr_gwEMBER_vert_aSeed_1;
    let _e78 = seed;
    let _e82 = dr_gwEMBER_vert_eh((((_e70 * 78.233f) + (_e73.z * 173.3f)) + (_e78 * 9.7f)));
    r2_ = _e82;
    let _e84 = dr_gwEMBER_vert_global.modelMatrix;
    base = (_e84 * vec4<f32>(0f, 0f, 0f, 1f)).xyz;
    let _e95 = dr_gwEMBER_vert_global.modelMatrix[1];
    let _e98 = dr_gwEMBER_vert_global.uParams;
    sc = (length(_e95.xyz) * _e98.y);
    let _e103 = life;
    let _e106 = life;
    let _e108 = life;
    let _e113 = r1_;
    let _e117 = sc;
    hgt = ((((0.35f * _e103) + ((0.65f * _e106) * _e108)) * (1.4f + (2.2f * _e113))) * _e117);
    let _e120 = base;
    let _e121 = r1_;
    let _e127 = r2_;
    let _e133 = sc;
    p = (_e120 + (vec3<f32>(((_e121 - 0.5f) * 0.34f), 0.22f, ((_e127 - 0.5f) * 0.34f)) * _e133));
    let _e138 = p;
    let _e140 = hgt;
    p.y = (_e138.y + _e140);
    let _e142 = hgt;
    let _e145 = r2_;
    sw = (_e142 * (0.08f + (0.22f * _e145)));
    let _e150 = dr_gwEMBER_vert_global.uWind;
    let _e154 = dr_gwEMBER_vert_global.uWind;
    let _e159 = hgt;
    let _e163 = hgt;
    let _e165 = sc;
    wk = (((_e150.z * (0.6f + (0.8f * _e154.w))) * _e159) * (0.35f + ((0.5f * _e163) / max(_e165, 0.3f))));
    let _e173 = p;
    let _e175 = tt;
    let _e178 = r1_;
    let _e183 = sw;
    let _e185 = dr_gwEMBER_vert_global.uWind;
    let _e187 = wk;
    p.x = (_e173.x + ((sin(((_e175 * 9f) + (_e178 * 40f))) * _e183) + (_e185.x * _e187)));
    let _e192 = p;
    let _e194 = tt;
    let _e197 = r2_;
    let _e202 = sw;
    let _e204 = dr_gwEMBER_vert_global.uWind;
    let _e206 = wk;
    p.z = (_e192.z + ((cos(((_e194 * 7f) + (_e197 * 40f))) * _e202) + (_e204.y * _e206)));
    let _e210 = dr_gwEMBER_vert_global.viewMatrix;
    let _e211 = p;
    mv = (_e210 * vec4<f32>(_e211.x, _e211.y, _e211.z, 1f));
    let _e220 = dr_gwEMBER_vert_global.projectionMatrix;
    let _e221 = mv;
    dr_gwEMBER_vert_gl_Position = (_e220 * _e221);
    let _e223 = mv;
    dist = max(-(_e223.z), 0.1f);
    let _e231 = r2_;
    let _e234 = sc;
    let _e236 = dist;
    let _e237 = dr_gwEMBER_vert_global.uView;
    px = (((0.01f + (0.014f * _e231)) * _e234) / (_e236 * _e237.x));
    let _e242 = px;
    dr_gwEMBER_vert_drDiameter = clamp(_e242, 1f, 10f);
    let _e246 = r1_;
    on = step(_e246, 0.72f);
    let _e252 = tt;
    let _e255 = r2_;
    twinkle = (0.65f + (0.35f * sin(((_e252 * 53f) + (_e255 * 20f)))));
    let _e263 = dr_gwEMBER_vert_global.uFog;
    let _e266 = dist;
    let _e268 = dr_gwEMBER_vert_global.uFog;
    let _e271 = dr_gwEMBER_vert_global.uFog;
    let _e274 = p;
    let _e276 = dr_gwEMBER_vert_global.uFog;
    let _e282 = dr_gwEMBER_vert_global.uFog;
    fog = exp(((-(_e263.x) * _e266) * (_e268.z + ((1f - _e271.z) * exp((-(max((_e274.y - _e276.w), 0f)) / _e282.y))))));
    let _e291 = on;
    let _e293 = life;
    let _e297 = life;
    let _e301 = px;
    let _e302 = px;
    let _e306 = twinkle;
    let _e308 = fog;
    let _e312 = life;
    dr_gwEMBER_vert_vA = ((((((_e291 * (1f - _e293)) * (1f - _e297)) * min(1f, (_e301 * _e302))) * _e306) * _e308) * smoothstep(0f, 0.06f, _e312));
    let _e323 = life;
    let _e326 = dr_gwEMBER_vert_global.uEmberIntensity;
    dr_gwEMBER_vert_vCol = (mix(vec3<f32>(1f, 0.6f, 0.16f), vec3<f32>(0.95f, 0.16f, 0.02f), vec3(_e323)) * (_e326 * 9f));
    return;
}

fn dr_gwEMBER_vert_main_1() {
    dr_gwEMBER_vert_drPointCenter();
    let _e29 = dr_gwEMBER_vert_drPointCorner_1;
    let _e33 = dr_gwEMBER_vert_drPointCorner_1;
    dr_gwEMBER_vert_drSpriteUV = vec2<f32>((0.5f + _e29.x), (0.5f - _e33.y));
    let _e37 = dr_gwEMBER_vert_gl_Position;
    let _e40 = dr_gwEMBER_vert_gl_Position;
    let _e43 = dr_gwEMBER_vert_gl_Position;
    let _e46 = dr_gwEMBER_vert_gl_Position;
    if ((abs(_e37.x) <= _e40.w) && (abs(_e43.y) <= _e46.w)) {
        let _e50 = dr_gwEMBER_vert_gl_Position;
        let _e52 = dr_gwEMBER_vert_gl_Position;
        let _e55 = dr_gwEMBER_vert_drPointCorner_1;
        let _e58 = dr_gwEMBER_vert_drDiameter;
        let _e61 = dr_gwEMBER_vert_global.drViewportSize;
        let _e63 = dr_gwEMBER_vert_gl_Position;
        let _e66 = (_e52.xy + ((((2f * _e55) * max(1f, _e58)) / _e61) * _e63.w));
        dr_gwEMBER_vert_gl_Position.x = _e66.x;
        dr_gwEMBER_vert_gl_Position.y = _e66.y;
        return;
    } else {
        dr_gwEMBER_vert_gl_Position = vec4<f32>(2f, 2f, 2f, 1f);
        return;
    }
}

fn dr_gwEMBER_vert_main(drPointPosition: vec3<f32>, drPointCorner: vec2<f32>, aSeed: vec4<f32>) -> dr_gwEMBER_vert_VertexOutput {
    dr_gwEMBER_vert_drPointPosition_1 = drPointPosition;
    dr_gwEMBER_vert_drPointCorner_1 = drPointCorner;
    dr_gwEMBER_vert_aSeed_1 = aSeed;
    dr_gwEMBER_vert_main_1();
    let _e41 = dr_gwEMBER_vert_drSpriteUV;
    let _e43 = dr_gwEMBER_vert_vCol;
    let _e45 = dr_gwEMBER_vert_vA;
    let _e47 = dr_gwEMBER_vert_gl_Position;
    return dr_gwEMBER_vert_VertexOutput(_e41, _e43, _e45, _e47);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"drSpriteUV",type:"vec2"},{name:"vCol",type:"vec3"},{name:"vA",type:"float"}],outputs:[],wgsl:`fn dr_gwEMBER_frag(in_drSpriteUV: vec2f, in_vCol: vec3f, in_vA: f32) -> vec4f {
let drResult = dr_gwEMBER_frag_main(in_drSpriteUV, in_vCol, in_vA);
return drResult.dr_gwEMBER_frag_drColor;
}
struct dr_gwEMBER_frag_FragmentOutput {
    dr_gwEMBER_frag_drColor: vec4<f32>,
}

var<private> dr_gwEMBER_frag_drSpriteUV_1: vec2<f32>;
var<private> dr_gwEMBER_frag_vCol_1: vec3<f32>;
var<private> dr_gwEMBER_frag_vA_1: f32;
var<private> dr_gwEMBER_frag_drColor: vec4<f32>;

fn dr_gwEMBER_frag_main_1() {
    var r: f32;
    var a: f32;

    let _e4 = dr_gwEMBER_frag_drSpriteUV_1;
    r = length((_e4 - vec2(0.5f)));
    let _e12 = r;
    let _e14 = dr_gwEMBER_frag_vA_1;
    a = (smoothstep(0.5f, 0.12f, _e12) * _e14);
    let _e17 = a;
    if (_e17 < 0.003f) {
        discard;
    }
    let _e20 = dr_gwEMBER_frag_vCol_1;
    let _e21 = a;
    let _e22 = (_e20 * _e21);
    dr_gwEMBER_frag_drColor = vec4<f32>(_e22.x, _e22.y, _e22.z, 0f);
    return;
}

fn dr_gwEMBER_frag_main(drSpriteUV: vec2<f32>, vCol: vec3<f32>, vA: f32) -> dr_gwEMBER_frag_FragmentOutput {
    dr_gwEMBER_frag_drSpriteUV_1 = drSpriteUV;
    dr_gwEMBER_frag_vCol_1 = vCol;
    dr_gwEMBER_frag_vA_1 = vA;
    dr_gwEMBER_frag_main_1();
    let _e15 = dr_gwEMBER_frag_drColor;
    return dr_gwEMBER_frag_FragmentOutput(_e15);
}
`}},"1bi3kln.14y8bj8":{name:"gwRAIN",vertex:{uniforms:[{name:"uRain",type:"float"},{name:"uFall",type:"float"},{name:"uView",type:"vec4"},{name:"uVel",type:"vec3"},{name:"uBox",type:"vec3"},{name:"uDrift",type:"vec3"},{name:"uHRect",type:"vec4"},{name:"uHInfo",type:"vec3"},{name:"uSunDir",type:"vec3"},{name:"uSunColor",type:"vec3"},{name:"uAmbient",type:"vec3"},{name:"uFlash",type:"float"},{name:"uFirePos",type:"vec4",count:8},{name:"uFireCol",type:"vec3",count:8},{name:"uFog",type:"vec4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"tHeight",type:"sampler2D",loadOnly:!0,depth:!0}],inputs:[{name:"aSeed",type:"vec4"},{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vCol",type:"vec3",read:"dr_gwRAIN_vertResult.dr_gwRAIN_vert_vCol"},{name:"vA",type:"float",read:"dr_gwRAIN_vertResult.dr_gwRAIN_vert_vA"},{name:"vQ",type:"vec2",read:"dr_gwRAIN_vertResult.dr_gwRAIN_vert_vQ"}],wgsl:`fn dr_gwRAIN_vert(arg_uRain: f32, arg_uFall: f32, arg_uView: vec4f, arg_uVel: vec3f, arg_uBox: vec3f, arg_uDrift: vec3f, arg_uHRect: vec4f, arg_uHInfo: vec3f, arg_uSunDir: vec3f, arg_uSunColor: vec3f, arg_uAmbient: vec3f, arg_uFlash: f32, arg_uFirePos_0: vec4f, arg_uFirePos_1: vec4f, arg_uFirePos_2: vec4f, arg_uFirePos_3: vec4f, arg_uFirePos_4: vec4f, arg_uFirePos_5: vec4f, arg_uFirePos_6: vec4f, arg_uFirePos_7: vec4f, arg_uFireCol_0: vec3f, arg_uFireCol_1: vec3f, arg_uFireCol_2: vec3f, arg_uFireCol_3: vec3f, arg_uFireCol_4: vec3f, arg_uFireCol_5: vec3f, arg_uFireCol_6: vec3f, arg_uFireCol_7: vec3f, arg_uFog: vec4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, drTex0: texture_depth_2d, in_aSeed: vec4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_gwRAIN_vert_global = dr_gwRAIN_vert_DrInputs(arg_uRain, arg_uFall, arg_uView, arg_uVel, arg_uBox, arg_uDrift, arg_uHRect, arg_uHInfo, arg_uSunDir, arg_uSunColor, arg_uAmbient, arg_uFlash, array<vec4f,8>(arg_uFirePos_0, arg_uFirePos_1, arg_uFirePos_2, arg_uFirePos_3, arg_uFirePos_4, arg_uFirePos_5, arg_uFirePos_6, arg_uFirePos_7), array<vec3f,8>(arg_uFireCol_0, arg_uFireCol_1, arg_uFireCol_2, arg_uFireCol_3, arg_uFireCol_4, arg_uFireCol_5, arg_uFireCol_6, arg_uFireCol_7), arg_uFog, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_gwRAIN_vertResult = dr_gwRAIN_vert_main(drTex0, in_aSeed, in_position, in_uv);
return dr_gwRAIN_vertResult.dr_gwRAIN_vert_gl_Position;
}
var<private> dr_gwRAIN_vertResult: dr_gwRAIN_vert_VertexOutput;
struct dr_gwRAIN_vert_DrInputs {
    uRain: f32,
    uFall: f32,
    uView: vec4<f32>,
    uVel: vec3<f32>,
    uBox: vec3<f32>,
    uDrift: vec3<f32>,
    uHRect: vec4<f32>,
    uHInfo: vec3<f32>,
    uSunDir: vec3<f32>,
    uSunColor: vec3<f32>,
    uAmbient: vec3<f32>,
    uFlash: f32,
    uFirePos: array<vec4<f32>, 8>,
    uFireCol: array<vec3<f32>, 8>,
    uFog: vec4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_gwRAIN_vert_VertexOutput {
    dr_gwRAIN_vert_vCol: vec3<f32>,
    dr_gwRAIN_vert_vA: f32,
    dr_gwRAIN_vert_vQ: vec2<f32>,
    dr_gwRAIN_vert_gl_Position: vec4<f32>,
}

var<private> dr_gwRAIN_vert_aSeed_1: vec4<f32>;
var<private> dr_gwRAIN_vert_position_1: vec3<f32>;
var<private> dr_gwRAIN_vert_uv_2: vec2<f32>;
var<private> dr_gwRAIN_vert_vCol: vec3<f32>;
var<private> dr_gwRAIN_vert_vA: f32;
var<private> dr_gwRAIN_vert_vQ: vec2<f32>;
var<private> dr_gwRAIN_vert_global: dr_gwRAIN_vert_DrInputs;


var<private> dr_gwRAIN_vert_gl_Position: vec4<f32>;

fn dr_gwRAIN_vert_gwSurfaceY(drTex0: texture_depth_2d, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var uv_1: vec2<f32>;

    xz_1 = xz;
    let _e46 = dr_gwRAIN_vert_global.uHInfo;
    if (_e46.z < 0.5f) {
        return -1000f;
    }
    let _e52 = xz_1;
    let _e53 = dr_gwRAIN_vert_global.uHRect;
    let _e56 = dr_gwRAIN_vert_global.uHRect;
    uv_1 = ((_e52 - _e53.xy) * _e56.zw);
    let _e60 = uv_1;
    let _e64 = uv_1;
    let _e69 = uv_1;
    let _e74 = uv_1;
    if ((((_e60.x < 0f) || (_e64.x > 1f)) || (_e69.y < 0f)) || (_e74.y > 1f)) {
        return -1000f;
    }
    let _e81 = dr_gwRAIN_vert_global.uHInfo;
    let _e83 = uv_1;
    let _e86 = uv_1;
    let _e91 = textureDimensions(drTex0, 0i);
    let _e99 = textureDimensions(drTex0, 0i);
    let _e106 = vec4f(textureLoad(drTex0, clamp(vec2<i32>((vec2<f32>(_e83.x, (1f - _e86.y)) * vec2<f32>(vec2<i32>(_e91)))), vec2(0i), (vec2<i32>(_e99) - vec2(1i))), 0i));
    let _e108 = dr_gwRAIN_vert_global.uHInfo;
    return (_e81.x - (_e106.x * _e108.y));
}

fn dr_gwRAIN_vert_wPhase(drTex0: texture_depth_2d, c: f32) -> f32 {
    var c_1: f32;
    var g: f32 = 0.72f;

    c_1 = c;
    let _e49 = g;
    let _e50 = g;
    let _e55 = g;
    let _e56 = g;
    let _e60 = g;
    let _e62 = c_1;
    return ((1f - (_e49 * _e50)) / (12.566f * pow(((1f + (_e55 * _e56)) - ((2f * _e60) * _e62)), 1.5f)));
}

fn dr_gwRAIN_vert_wFire(drTex0: texture_depth_2d, p: vec3<f32>) -> vec3<f32> {
    var p_1: vec3<f32>;
    var s: vec3<f32> = vec3(0f);
    var i: i32 = 0i;
    var d: vec3<f32>;
    var d2_: f32;
    var w: f32;

    p_1 = p;
    loop {
        let _e51 = i;
        if !((_e51 < 8i)) {
            break;
        }
        {
            let _e58 = i;
            let _e60 = dr_gwRAIN_vert_global.uFirePos[_e58];
            let _e62 = p_1;
            d = (_e60.xyz - _e62);
            let _e65 = d;
            let _e66 = d;
            d2_ = dot(_e65, _e66);
            let _e71 = d2_;
            let _e72 = i;
            let _e74 = dr_gwRAIN_vert_global.uFirePos[_e72];
            let _e76 = i;
            let _e78 = dr_gwRAIN_vert_global.uFirePos[_e76];
            w = max(0f, (1f - (_e71 / (_e74.w * _e78.w))));
            let _e85 = s;
            let _e86 = i;
            let _e88 = dr_gwRAIN_vert_global.uFireCol[_e86];
            let _e89 = w;
            let _e90 = w;
            let _e92 = d2_;
            s = (_e85 + (_e88 * ((_e89 * _e90) / (_e92 + 0.6f))));
        }
        continuing {
            let _e55 = i;
            i = (_e55 + 1i);
        }
    }
    let _e98 = s;
    return _e98;
}

fn dr_gwRAIN_vert_wFog(drTex0: texture_depth_2d, p_2: vec3<f32>, dist: f32) -> f32 {
    var p_3: vec3<f32>;
    var dist_1: f32;

    p_3 = p_2;
    dist_1 = dist;
    let _e48 = dr_gwRAIN_vert_global.uFog;
    let _e51 = dist_1;
    let _e53 = dr_gwRAIN_vert_global.uFog;
    let _e56 = dr_gwRAIN_vert_global.uFog;
    let _e59 = p_3;
    let _e61 = dr_gwRAIN_vert_global.uFog;
    let _e67 = dr_gwRAIN_vert_global.uFog;
    return exp(((-(_e48.x) * _e51) * (_e53.z + ((1f - _e56.z) * exp((-(max((_e59.y - _e61.w), 0f)) / _e67.y))))));
}

fn dr_gwRAIN_vert_main_1(drTex0: texture_depth_2d) {
    var sp: f32;
    var vel: vec3<f32>;
    var p_4: vec3<f32>;
    var len: f32;
    var kill: f32 = 0f;
    var dir: vec3<f32>;
    var toP: vec3<f32>;
    var dist_2: f32;
    var side: vec3<f32>;
    var w0_: f32;
    var w_1: f32;
    var wp: vec3<f32>;
    var a: f32;
    var c_2: f32;
    var local: vec4<f32>;

    let _e44 = dr_gwRAIN_vert_position_1;
    dr_gwRAIN_vert_vQ = _e44.xy;
    let _e47 = dr_gwRAIN_vert_aSeed_1;
    sp = ((13f + floor((_e47.w * 7f))) / 16f);
    let _e56 = dr_gwRAIN_vert_global.uVel;
    let _e58 = dr_gwRAIN_vert_global.uVel;
    let _e60 = sp;
    let _e62 = dr_gwRAIN_vert_global.uVel;
    vel = vec3<f32>(_e56.x, (_e58.y * _e60), _e62.z);
    let _e66 = dr_gwRAIN_vert_aSeed_1;
    let _e68 = dr_gwRAIN_vert_global.uBox;
    let _e70 = dr_gwRAIN_vert_global.uDrift;
    p_4 = ((_e66.xyz * _e68) + _e70);
    let _e74 = p_4;
    let _e76 = dr_gwRAIN_vert_global.uFall;
    let _e77 = sp;
    p_4.y = (_e74.y - (_e76 * _e77));
    let _e80 = p_4;
    let _e81 = dr_gwRAIN_vert_global.cameraPosition;
    let _e84 = dr_gwRAIN_vert_global.uBox;
    let _e86 = ((_e80 - _e81) + (0.5f * _e84));
    let _e87 = dr_gwRAIN_vert_global.uBox;
    let _e93 = dr_gwRAIN_vert_global.uBox;
    let _e96 = dr_gwRAIN_vert_global.cameraPosition;
    p_4 = (((_e86 - (floor((_e86 / _e87)) * _e87)) - (0.5f * _e93)) + _e96);
    let _e99 = vel;
    len = (0.028f * length(_e99));
    let _e105 = dr_gwRAIN_vert_aSeed_1;
    let _e109 = dr_gwRAIN_vert_aSeed_1;
    let _e113 = dr_gwRAIN_vert_global.uRain;
    if (fract(((_e105.w * 7.13f) + _e109.x)) > _e113) {
        kill = 1f;
    }
    let _e116 = p_4;
    let _e118 = len;
    let _e122 = p_4;
    let _e124 = dr_gwRAIN_vert_gwSurfaceY(drTex0, _e122.xz);
    if ((_e116.y - (_e118 * 0.5f)) < (_e124 + 0.02f)) {
        kill = 1f;
    }
    let _e129 = vel;
    dir = normalize(_e129);
    let _e132 = p_4;
    let _e133 = dr_gwRAIN_vert_global.cameraPosition;
    toP = (_e132 - _e133);
    let _e136 = toP;
    dist_2 = length(_e136);
    let _e139 = dir;
    let _e140 = toP;
    side = normalize(cross(_e139, _e140));
    let _e146 = dr_gwRAIN_vert_aSeed_1;
    w0_ = (0.0045f + (0.004f * fract((_e146.w * 3.7f))));
    let _e154 = w0_;
    let _e155 = dist_2;
    let _e156 = dr_gwRAIN_vert_global.uView;
    w_1 = max(_e154, ((_e155 * _e156.x) * 0.8f));
    let _e163 = p_4;
    let _e164 = dir;
    let _e165 = len;
    let _e166 = dr_gwRAIN_vert_position_1;
    let _e173 = side;
    let _e174 = w_1;
    let _e175 = dr_gwRAIN_vert_position_1;
    wp = ((_e163 + (_e164 * (_e165 * (_e166.y - 0.5f)))) + (_e173 * (_e174 * _e175.x)));
    let _e181 = w0_;
    let _e182 = w_1;
    let _e186 = dist_2;
    let _e192 = dist_2;
    let _e193 = dr_gwRAIN_vert_global.uBox;
    a = (((_e181 / _e182) * smoothstep(0.7f, 2.6f, _e186)) * (1f - smoothstep(0.38f, 0.5f, (_e192 / _e193.x))));
    let _e200 = toP;
    let _e201 = dist_2;
    let _e206 = dr_gwRAIN_vert_global.uSunDir;
    c_2 = dot((_e200 / vec3(max(_e201, 0.001f))), _e206);
    let _e209 = dr_gwRAIN_vert_global.uAmbient;
    let _e212 = dr_gwRAIN_vert_global.uSunColor;
    let _e213 = c_2;
    let _e214 = dr_gwRAIN_vert_wPhase(drTex0, _e213);
    let _e223 = dr_gwRAIN_vert_global.uFlash;
    let _e228 = p_4;
    let _e229 = dr_gwRAIN_vert_wFire(drTex0, _e228);
    dr_gwRAIN_vert_vCol = ((((_e209 * 2.6f) + (_e212 * (_e214 * 1.5f))) + ((vec3<f32>(0.55f, 0.68f, 1f) * _e223) * 1.6f)) + (_e229 * 0.55f));
    let _e233 = a;
    let _e236 = dr_gwRAIN_vert_aSeed_1;
    let _e244 = p_4;
    let _e245 = dist_2;
    let _e246 = dr_gwRAIN_vert_wFog(drTex0, _e244, _e245);
    dr_gwRAIN_vert_vA = ((_e233 * (0.32f + (0.3f * fract((_e236.w * 13.3f))))) * _e246);
    let _e249 = kill;
    if (_e249 > 0.5f) {
        local = vec4<f32>(2f, 2f, 2f, 1f);
    } else {
        let _e257 = dr_gwRAIN_vert_global.projectionMatrix;
        let _e258 = dr_gwRAIN_vert_global.viewMatrix;
        let _e260 = wp;
        local = ((_e257 * _e258) * vec4<f32>(_e260.x, _e260.y, _e260.z, 1f));
    }
    let _e268 = local;
    dr_gwRAIN_vert_gl_Position = _e268;
    return;
}

fn dr_gwRAIN_vert_main(drTex0: texture_depth_2d, aSeed: vec4<f32>, position: vec3<f32>, uv: vec2<f32>) -> dr_gwRAIN_vert_VertexOutput {
    dr_gwRAIN_vert_aSeed_1 = aSeed;
    dr_gwRAIN_vert_position_1 = position;
    dr_gwRAIN_vert_uv_2 = uv;
    dr_gwRAIN_vert_main_1(drTex0);
    let _e59 = dr_gwRAIN_vert_vCol;
    let _e61 = dr_gwRAIN_vert_vA;
    let _e63 = dr_gwRAIN_vert_vQ;
    let _e65 = dr_gwRAIN_vert_gl_Position;
    return dr_gwRAIN_vert_VertexOutput(_e59, _e61, _e63, _e65);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"vCol",type:"vec3"},{name:"vA",type:"float"},{name:"vQ",type:"vec2"}],outputs:[],wgsl:`fn dr_gwRAIN_frag(in_vCol: vec3f, in_vA: f32, in_vQ: vec2f) -> vec4f {
let drResult = dr_gwRAIN_frag_main(in_vCol, in_vA, in_vQ);
return drResult.dr_gwRAIN_frag_drColor;
}
struct dr_gwRAIN_frag_FragmentOutput {
    dr_gwRAIN_frag_drColor: vec4<f32>,
}

var<private> dr_gwRAIN_frag_vCol_1: vec3<f32>;
var<private> dr_gwRAIN_frag_vA_1: f32;
var<private> dr_gwRAIN_frag_vQ_1: vec2<f32>;
var<private> dr_gwRAIN_frag_drColor: vec4<f32>;

fn dr_gwRAIN_frag_main_1() {
    var x: f32;
    var e: f32;

    let _e5 = dr_gwRAIN_frag_vQ_1;
    x = (1f - (abs(_e5.x) * 2f));
    let _e14 = dr_gwRAIN_frag_vQ_1;
    let _e19 = dr_gwRAIN_frag_vQ_1;
    e = (smoothstep(0f, 0.12f, _e14.y) * smoothstep(1f, 0.55f, _e19.y));
    let _e24 = dr_gwRAIN_frag_vCol_1;
    let _e25 = dr_gwRAIN_frag_vA_1;
    let _e26 = x;
    let _e28 = e;
    dr_gwRAIN_frag_drColor = vec4<f32>(_e24.x, _e24.y, _e24.z, ((_e25 * _e26) * _e28));
    return;
}

fn dr_gwRAIN_frag_main(vCol: vec3<f32>, vA: f32, vQ: vec2<f32>) -> dr_gwRAIN_frag_FragmentOutput {
    dr_gwRAIN_frag_vCol_1 = vCol;
    dr_gwRAIN_frag_vA_1 = vA;
    dr_gwRAIN_frag_vQ_1 = vQ;
    dr_gwRAIN_frag_main_1();
    let _e15 = dr_gwRAIN_frag_drColor;
    return dr_gwRAIN_frag_FragmentOutput(_e15);
}
`}},"kzm3uq.1ycogv9":{name:"gwSPLASH",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uRain",type:"float"},{name:"uHRect",type:"vec4"},{name:"uHInfo",type:"vec3"},{name:"uSunDir",type:"vec3"},{name:"uSunColor",type:"vec3"},{name:"uAmbient",type:"vec3"},{name:"uFlash",type:"float"},{name:"uFirePos",type:"vec4",count:8},{name:"uFireCol",type:"vec3",count:8},{name:"uFog",type:"vec4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"tHeight",type:"sampler2D",loadOnly:!0,depth:!0}],inputs:[{name:"aSeed",type:"vec4"},{name:"position",type:"vec3"},{name:"uv",type:"vec2"}],outputs:[{name:"vCol",type:"vec3",read:"dr_gwSPLASH_vertResult.dr_gwSPLASH_vert_vCol"},{name:"vA",type:"float",read:"dr_gwSPLASH_vertResult.dr_gwSPLASH_vert_vA"},{name:"vQ",type:"vec2",read:"dr_gwSPLASH_vertResult.dr_gwSPLASH_vert_vQ"},{name:"vLife",type:"float",read:"dr_gwSPLASH_vertResult.dr_gwSPLASH_vert_vLife"}],wgsl:`fn dr_gwSPLASH_vert(arg_uTime: f32, arg_uRain: f32, arg_uHRect: vec4f, arg_uHInfo: vec3f, arg_uSunDir: vec3f, arg_uSunColor: vec3f, arg_uAmbient: vec3f, arg_uFlash: f32, arg_uFirePos_0: vec4f, arg_uFirePos_1: vec4f, arg_uFirePos_2: vec4f, arg_uFirePos_3: vec4f, arg_uFirePos_4: vec4f, arg_uFirePos_5: vec4f, arg_uFirePos_6: vec4f, arg_uFirePos_7: vec4f, arg_uFireCol_0: vec3f, arg_uFireCol_1: vec3f, arg_uFireCol_2: vec3f, arg_uFireCol_3: vec3f, arg_uFireCol_4: vec3f, arg_uFireCol_5: vec3f, arg_uFireCol_6: vec3f, arg_uFireCol_7: vec3f, arg_uFog: vec4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, drTex0: texture_depth_2d, in_aSeed: vec4f, in_position: vec3f, in_uv: vec2f) -> vec4f {
dr_gwSPLASH_vert_global = dr_gwSPLASH_vert_DrInputs(arg_uTime, arg_uRain, arg_uHRect, arg_uHInfo, arg_uSunDir, arg_uSunColor, arg_uAmbient, arg_uFlash, array<vec4f,8>(arg_uFirePos_0, arg_uFirePos_1, arg_uFirePos_2, arg_uFirePos_3, arg_uFirePos_4, arg_uFirePos_5, arg_uFirePos_6, arg_uFirePos_7), array<vec3f,8>(arg_uFireCol_0, arg_uFireCol_1, arg_uFireCol_2, arg_uFireCol_3, arg_uFireCol_4, arg_uFireCol_5, arg_uFireCol_6, arg_uFireCol_7), arg_uFog, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_gwSPLASH_vertResult = dr_gwSPLASH_vert_main(drTex0, in_aSeed, in_position, in_uv);
return dr_gwSPLASH_vertResult.dr_gwSPLASH_vert_gl_Position;
}
var<private> dr_gwSPLASH_vertResult: dr_gwSPLASH_vert_VertexOutput;
struct dr_gwSPLASH_vert_DrInputs {
    uTime: f32,
    uRain: f32,
    uHRect: vec4<f32>,
    uHInfo: vec3<f32>,
    uSunDir: vec3<f32>,
    uSunColor: vec3<f32>,
    uAmbient: vec3<f32>,
    uFlash: f32,
    uFirePos: array<vec4<f32>, 8>,
    uFireCol: array<vec3<f32>, 8>,
    uFog: vec4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_gwSPLASH_vert_VertexOutput {
    dr_gwSPLASH_vert_vCol: vec3<f32>,
    dr_gwSPLASH_vert_vA: f32,
    dr_gwSPLASH_vert_vQ: vec2<f32>,
    dr_gwSPLASH_vert_vLife: f32,
    dr_gwSPLASH_vert_gl_Position: vec4<f32>,
}

var<private> dr_gwSPLASH_vert_aSeed_1: vec4<f32>;
var<private> dr_gwSPLASH_vert_position_1: vec3<f32>;
var<private> dr_gwSPLASH_vert_uv_2: vec2<f32>;
var<private> dr_gwSPLASH_vert_vCol: vec3<f32>;
var<private> dr_gwSPLASH_vert_vA: f32;
var<private> dr_gwSPLASH_vert_vQ: vec2<f32>;
var<private> dr_gwSPLASH_vert_vLife: f32;
var<private> dr_gwSPLASH_vert_global: dr_gwSPLASH_vert_DrInputs;


var<private> dr_gwSPLASH_vert_gl_Position: vec4<f32>;

fn dr_gwSPLASH_vert_gwSurfaceY(drTex0: texture_depth_2d, xz: vec2<f32>) -> f32 {
    var xz_1: vec2<f32>;
    var uv_1: vec2<f32>;

    xz_1 = xz;
    let _e39 = dr_gwSPLASH_vert_global.uHInfo;
    if (_e39.z < 0.5f) {
        return -1000f;
    }
    let _e45 = xz_1;
    let _e46 = dr_gwSPLASH_vert_global.uHRect;
    let _e49 = dr_gwSPLASH_vert_global.uHRect;
    uv_1 = ((_e45 - _e46.xy) * _e49.zw);
    let _e53 = uv_1;
    let _e57 = uv_1;
    let _e62 = uv_1;
    let _e67 = uv_1;
    if ((((_e53.x < 0f) || (_e57.x > 1f)) || (_e62.y < 0f)) || (_e67.y > 1f)) {
        return -1000f;
    }
    let _e74 = dr_gwSPLASH_vert_global.uHInfo;
    let _e76 = uv_1;
    let _e79 = uv_1;
    let _e84 = textureDimensions(drTex0, 0i);
    let _e92 = textureDimensions(drTex0, 0i);
    let _e99 = vec4f(textureLoad(drTex0, clamp(vec2<i32>((vec2<f32>(_e76.x, (1f - _e79.y)) * vec2<f32>(vec2<i32>(_e84)))), vec2(0i), (vec2<i32>(_e92) - vec2(1i))), 0i));
    let _e101 = dr_gwSPLASH_vert_global.uHInfo;
    return (_e74.x - (_e99.x * _e101.y));
}

fn dr_gwSPLASH_vert_wPhase(drTex0: texture_depth_2d, c: f32) -> f32 {
    var c_1: f32;
    var g: f32 = 0.72f;

    c_1 = c;
    let _e42 = g;
    let _e43 = g;
    let _e48 = g;
    let _e49 = g;
    let _e53 = g;
    let _e55 = c_1;
    return ((1f - (_e42 * _e43)) / (12.566f * pow(((1f + (_e48 * _e49)) - ((2f * _e53) * _e55)), 1.5f)));
}

fn dr_gwSPLASH_vert_wFire(drTex0: texture_depth_2d, p: vec3<f32>) -> vec3<f32> {
    var p_1: vec3<f32>;
    var s: vec3<f32> = vec3(0f);
    var i: i32 = 0i;
    var d: vec3<f32>;
    var d2_: f32;
    var w: f32;

    p_1 = p;
    loop {
        let _e44 = i;
        if !((_e44 < 8i)) {
            break;
        }
        {
            let _e51 = i;
            let _e53 = dr_gwSPLASH_vert_global.uFirePos[_e51];
            let _e55 = p_1;
            d = (_e53.xyz - _e55);
            let _e58 = d;
            let _e59 = d;
            d2_ = dot(_e58, _e59);
            let _e64 = d2_;
            let _e65 = i;
            let _e67 = dr_gwSPLASH_vert_global.uFirePos[_e65];
            let _e69 = i;
            let _e71 = dr_gwSPLASH_vert_global.uFirePos[_e69];
            w = max(0f, (1f - (_e64 / (_e67.w * _e71.w))));
            let _e78 = s;
            let _e79 = i;
            let _e81 = dr_gwSPLASH_vert_global.uFireCol[_e79];
            let _e82 = w;
            let _e83 = w;
            let _e85 = d2_;
            s = (_e78 + (_e81 * ((_e82 * _e83) / (_e85 + 0.6f))));
        }
        continuing {
            let _e48 = i;
            i = (_e48 + 1i);
        }
    }
    let _e91 = s;
    return _e91;
}

fn dr_gwSPLASH_vert_wFog(drTex0: texture_depth_2d, p_2: vec3<f32>, dist: f32) -> f32 {
    var p_3: vec3<f32>;
    var dist_1: f32;

    p_3 = p_2;
    dist_1 = dist;
    let _e41 = dr_gwSPLASH_vert_global.uFog;
    let _e44 = dist_1;
    let _e46 = dr_gwSPLASH_vert_global.uFog;
    let _e49 = dr_gwSPLASH_vert_global.uFog;
    let _e52 = p_3;
    let _e54 = dr_gwSPLASH_vert_global.uFog;
    let _e60 = dr_gwSPLASH_vert_global.uFog;
    return exp(((-(_e41.x) * _e44) * (_e46.z + ((1f - _e49.z) * exp((-(max((_e52.y - _e54.w), 0f)) / _e60.y))))));
}

fn dr_gwSPLASH_vert_sHash(drTex0: texture_depth_2d, p_4: vec2<f32>) -> vec2<f32> {
    var p_5: vec2<f32>;
    var q: vec3<f32>;

    p_5 = p_4;
    let _e39 = p_5;
    q = fract((vec3<f32>(_e39.xyx) * vec3<f32>(0.1031f, 0.103f, 0.0973f)));
    let _e49 = q;
    let _e50 = q;
    let _e51 = q;
    q = (_e49 + vec3(dot(_e50, (_e51.yzx + vec3(33.33f)))));
    let _e59 = q;
    let _e61 = q;
    let _e64 = q;
    return fract(((_e59.xx + _e61.yz) * _e64.zy));
}

fn dr_gwSPLASH_vert_main_1(drTex0: texture_depth_2d) {
    var period: f32;
    var tt: f32;
    var cyc: f32;
    var life: f32;
    var r: vec2<f32>;
    var rr: vec2<f32>;
    var snap: vec2<f32>;
    var xz_2: vec2<f32>;
    var y: f32;
    var kill: f32 = 0f;
    var y2_: f32;
    var y3_: f32;
    var k: f32;
    var p_6: vec3<f32>;
    var sz: f32;
    var wd: f32;
    var ht: f32;
    var toP: vec3<f32>;
    var dist_2: f32;
    var side: vec3<f32>;
    var wp: vec3<f32>;
    var c_2: f32;
    var local: vec4<f32>;

    let _e37 = dr_gwSPLASH_vert_position_1;
    dr_gwSPLASH_vert_vQ = _e37.xy;
    let _e41 = dr_gwSPLASH_vert_aSeed_1;
    period = (0.26f + (0.14f * _e41.z));
    let _e46 = dr_gwSPLASH_vert_global.uTime;
    let _e47 = period;
    let _e49 = dr_gwSPLASH_vert_aSeed_1;
    tt = ((_e46 / _e47) + (_e49.w * 10f));
    let _e55 = tt;
    cyc = floor(_e55);
    let _e58 = tt;
    life = fract(_e58);
    let _e61 = dr_gwSPLASH_vert_aSeed_1;
    let _e65 = cyc;
    let _e70 = dr_gwSPLASH_vert_sHash(drTex0, ((_e61.xy * 91.7f) + vec2((_e65 * 0.371f))));
    r = _e70;
    let _e72 = r;
    rr = (_e72 - vec2(0.5f));
    let _e77 = rr;
    let _e80 = rr;
    rr = (_e77 * (vec2(0.35f) + (1.3f * abs(_e80))));
    let _e86 = dr_gwSPLASH_vert_global.cameraPosition;
    snap = (floor((_e86.xz / vec2(4f))) * 4f);
    let _e95 = snap;
    let _e96 = rr;
    xz_2 = (_e95 + (_e96 * 30f));
    let _e101 = xz_2;
    let _e102 = dr_gwSPLASH_vert_gwSurfaceY(drTex0, _e101);
    y = _e102;
    let _e106 = y;
    if (_e106 < -900f) {
        kill = 1f;
    }
    let _e111 = xz_2;
    let _e116 = dr_gwSPLASH_vert_gwSurfaceY(drTex0, (_e111 + vec2<f32>(0.22f, 0f)));
    y2_ = _e116;
    let _e118 = xz_2;
    let _e123 = dr_gwSPLASH_vert_gwSurfaceY(drTex0, (_e118 + vec2<f32>(0f, 0.22f)));
    y3_ = _e123;
    let _e125 = y2_;
    let _e126 = y;
    let _e131 = y3_;
    let _e132 = y;
    if ((abs((_e125 - _e126)) > 0.35f) || (abs((_e131 - _e132)) > 0.35f)) {
        kill = 1f;
    }
    let _e139 = dr_gwSPLASH_vert_aSeed_1;
    let _e143 = cyc;
    k = fract(((_e139.w * 5.3f) + (_e143 * 0.17f)));
    let _e149 = k;
    let _e152 = dr_gwSPLASH_vert_global.uRain;
    if (_e149 > (0.15f + (0.85f * _e152))) {
        kill = 1f;
    }
    let _e157 = xz_2;
    let _e159 = y;
    let _e160 = xz_2;
    p_6 = vec3<f32>(_e157.x, _e159, _e160.y);
    let _e166 = dr_gwSPLASH_vert_aSeed_1;
    sz = mix(0.04f, 0.085f, _e166.z);
    let _e170 = sz;
    let _e173 = life;
    wd = (_e170 * (0.7f + (1.5f * _e173)));
    let _e178 = sz;
    let _e181 = life;
    ht = (_e178 * (0.4f + (1.3f * sin((_e181 * 3.14159f)))));
    let _e189 = p_6;
    let _e190 = dr_gwSPLASH_vert_global.cameraPosition;
    toP = (_e189 - _e190);
    let _e193 = toP;
    dist_2 = length(_e193);
    let _e196 = toP;
    let _e199 = toP;
    side = normalize(vec3<f32>(_e196.z, 0f, -(_e199.x)));
    let _e205 = p_6;
    let _e206 = side;
    let _e207 = wd;
    let _e208 = dr_gwSPLASH_vert_position_1;
    let _e216 = ht;
    let _e217 = dr_gwSPLASH_vert_position_1;
    wp = ((_e205 + (_e206 * ((_e207 * _e208.x) * 2f))) + vec3<f32>(0f, ((_e216 * _e217.y) + 0.006f), 0f));
    let _e226 = toP;
    let _e227 = dist_2;
    let _e232 = dr_gwSPLASH_vert_global.uSunDir;
    c_2 = dot((_e226 / vec3(max(_e227, 0.001f))), _e232);
    let _e235 = dr_gwSPLASH_vert_global.uAmbient;
    let _e238 = dr_gwSPLASH_vert_global.uSunColor;
    let _e239 = c_2;
    let _e240 = dr_gwSPLASH_vert_wPhase(drTex0, _e239);
    let _e249 = dr_gwSPLASH_vert_global.uFlash;
    let _e254 = p_6;
    let _e255 = dr_gwSPLASH_vert_wFire(drTex0, _e254);
    dr_gwSPLASH_vert_vCol = ((((_e235 * 3.4f) + (_e238 * (_e240 * 0.9f))) + ((vec3<f32>(0.55f, 0.68f, 1f) * _e249) * 1.2f)) + (_e255 * 0.6f));
    let _e260 = life;
    let _e265 = dist_2;
    let _e269 = p_6;
    let _e270 = dist_2;
    let _e271 = dr_gwSPLASH_vert_wFog(drTex0, _e269, _e270);
    dr_gwSPLASH_vert_vA = (((1f - _e260) * (1f - smoothstep(11f, 15f, _e265))) * _e271);
    let _e273 = life;
    dr_gwSPLASH_vert_vLife = _e273;
    let _e275 = kill;
    if (_e275 > 0.5f) {
        local = vec4<f32>(2f, 2f, 2f, 1f);
    } else {
        let _e283 = dr_gwSPLASH_vert_global.projectionMatrix;
        let _e284 = dr_gwSPLASH_vert_global.viewMatrix;
        let _e286 = wp;
        local = ((_e283 * _e284) * vec4<f32>(_e286.x, _e286.y, _e286.z, 1f));
    }
    let _e294 = local;
    dr_gwSPLASH_vert_gl_Position = _e294;
    return;
}

fn dr_gwSPLASH_vert_main(drTex0: texture_depth_2d, aSeed: vec4<f32>, position: vec3<f32>, uv: vec2<f32>) -> dr_gwSPLASH_vert_VertexOutput {
    dr_gwSPLASH_vert_aSeed_1 = aSeed;
    dr_gwSPLASH_vert_position_1 = position;
    dr_gwSPLASH_vert_uv_2 = uv;
    dr_gwSPLASH_vert_main_1(drTex0);
    let _e53 = dr_gwSPLASH_vert_vCol;
    let _e55 = dr_gwSPLASH_vert_vA;
    let _e57 = dr_gwSPLASH_vert_vQ;
    let _e59 = dr_gwSPLASH_vert_vLife;
    let _e61 = dr_gwSPLASH_vert_gl_Position;
    return dr_gwSPLASH_vert_VertexOutput(_e53, _e55, _e57, _e59, _e61);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"vCol",type:"vec3"},{name:"vA",type:"float"},{name:"vQ",type:"vec2"},{name:"vLife",type:"float"}],outputs:[],wgsl:`fn dr_gwSPLASH_frag(in_vCol: vec3f, in_vA: f32, in_vQ: vec2f, in_vLife: f32) -> vec4f {
let drResult = dr_gwSPLASH_frag_main(in_vCol, in_vA, in_vQ, in_vLife);
return drResult.dr_gwSPLASH_frag_drColor;
}
struct dr_gwSPLASH_frag_FragmentOutput {
    dr_gwSPLASH_frag_drColor: vec4<f32>,
}

var<private> dr_gwSPLASH_frag_vCol_1: vec3<f32>;
var<private> dr_gwSPLASH_frag_vA_1: f32;
var<private> dr_gwSPLASH_frag_vQ_1: vec2<f32>;
var<private> dr_gwSPLASH_frag_vLife_1: f32;
var<private> dr_gwSPLASH_frag_drColor: vec4<f32>;

fn dr_gwSPLASH_frag_main_1() {
    var x: f32;
    var y: f32;
    var dome: f32;
    var crown: f32;
    var core: f32;
    var a: f32;

    let _e5 = dr_gwSPLASH_frag_vQ_1;
    x = (_e5.x * 2f);
    let _e10 = dr_gwSPLASH_frag_vQ_1;
    y = _e10.y;
    let _e15 = x;
    let _e18 = y;
    dome = smoothstep(1f, 0.25f, length(vec2<f32>((_e15 * 1.15f), (_e18 * 1.5f))));
    let _e25 = dome;
    let _e30 = x;
    let _e31 = y;
    crown = (_e25 * (0.35f + (0.65f * smoothstep(0.25f, 0.75f, length(vec2<f32>(_e30, (_e31 * 1.4f)))))));
    let _e43 = x;
    let _e46 = y;
    let _e55 = dr_gwSPLASH_frag_vLife_1;
    core = (smoothstep(0.5f, 0f, length(vec2<f32>((_e43 * 1.6f), ((_e46 - 0.25f) * 1.6f)))) * (1f - _e55));
    let _e59 = crown;
    let _e62 = core;
    let _e69 = dr_gwSPLASH_frag_vA_1;
    a = ((clamp(((_e59 * 0.5f) + (_e62 * 0.8f)), 0f, 1f) * _e69) * 0.6f);
    let _e74 = a;
    if (_e74 < 0.003f) {
        discard;
    }
    let _e77 = dr_gwSPLASH_frag_vCol_1;
    let _e78 = a;
    dr_gwSPLASH_frag_drColor = vec4<f32>(_e77.x, _e77.y, _e77.z, _e78);
    return;
}

fn dr_gwSPLASH_frag_main(vCol: vec3<f32>, vA: f32, vQ: vec2<f32>, vLife: f32) -> dr_gwSPLASH_frag_FragmentOutput {
    dr_gwSPLASH_frag_vCol_1 = vCol;
    dr_gwSPLASH_frag_vA_1 = vA;
    dr_gwSPLASH_frag_vQ_1 = vQ;
    dr_gwSPLASH_frag_vLife_1 = vLife;
    dr_gwSPLASH_frag_main_1();
    let _e19 = dr_gwSPLASH_frag_drColor;
    return dr_gwSPLASH_frag_FragmentOutput(_e19);
}
`}},"19ndntq.14gmn53":{name:"gwMIST",vertex:{uniforms:[{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"aMist",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vMs",type:"vec4",read:"dr_gwMIST_vertResult.dr_gwMIST_vert_vMs"},{name:"vMw",type:"vec3",read:"dr_gwMIST_vertResult.dr_gwMIST_vert_vMw"}],wgsl:`fn dr_gwMIST_vert(arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_aMist: vec4f, in_position: vec3f) -> vec4f {
dr_gwMIST_vert_global = dr_gwMIST_vert_DrInputs(arg_viewMatrix, arg_projectionMatrix);
dr_gwMIST_vertResult = dr_gwMIST_vert_main(in_aMist, in_position);
return dr_gwMIST_vertResult.dr_gwMIST_vert_gl_Position;
}
var<private> dr_gwMIST_vertResult: dr_gwMIST_vert_VertexOutput;
struct dr_gwMIST_vert_DrInputs {
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_gwMIST_vert_VertexOutput {
    dr_gwMIST_vert_vMs: vec4<f32>,
    dr_gwMIST_vert_vMw: vec3<f32>,
    dr_gwMIST_vert_gl_Position: vec4<f32>,
}

var<private> dr_gwMIST_vert_aMist_1: vec4<f32>;
var<private> dr_gwMIST_vert_position_1: vec3<f32>;
var<private> dr_gwMIST_vert_vMs: vec4<f32>;
var<private> dr_gwMIST_vert_vMw: vec3<f32>;
var<private> dr_gwMIST_vert_global: dr_gwMIST_vert_DrInputs;
var<private> dr_gwMIST_vert_gl_Position: vec4<f32>;

fn dr_gwMIST_vert_main_1() {
    let _e8 = dr_gwMIST_vert_aMist_1;
    dr_gwMIST_vert_vMs = _e8;
    let _e9 = dr_gwMIST_vert_position_1;
    dr_gwMIST_vert_vMw = _e9;
    let _e11 = dr_gwMIST_vert_global.projectionMatrix;
    let _e12 = dr_gwMIST_vert_global.viewMatrix;
    let _e14 = dr_gwMIST_vert_position_1;
    dr_gwMIST_vert_gl_Position = ((_e11 * _e12) * vec4<f32>(_e14.x, _e14.y, _e14.z, 1f));
    return;
}

fn dr_gwMIST_vert_main(aMist: vec4<f32>, position: vec3<f32>) -> dr_gwMIST_vert_VertexOutput {
    dr_gwMIST_vert_aMist_1 = aMist;
    dr_gwMIST_vert_position_1 = position;
    dr_gwMIST_vert_main_1();
    let _e17 = dr_gwMIST_vert_vMs;
    let _e19 = dr_gwMIST_vert_vMw;
    let _e21 = dr_gwMIST_vert_gl_Position;
    return dr_gwMIST_vert_VertexOutput(_e17, _e19, _e21);
}
`},fragment:{uniforms:[{name:"uTime",type:"float"},{name:"uMist",type:"vec4"},{name:"uMistCol",type:"vec3"},{name:"uSun",type:"vec3"},{name:"uAmb",type:"vec3"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"tNoise",type:"sampler2D"}],inputs:[{name:"vMs",type:"vec4"},{name:"vMw",type:"vec3"}],outputs:[],wgsl:`fn dr_gwMIST_frag(arg_uTime: f32, arg_uMist: vec4f, arg_uMistCol: vec3f, arg_uSun: vec3f, arg_uAmb: vec3f, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, in_vMs: vec4f, in_vMw: vec3f) -> vec4f {
dr_gwMIST_frag_global = dr_gwMIST_frag_DrInputs(arg_uTime, arg_uMist, arg_uMistCol, arg_uSun, arg_uAmb, arg_cameraPosition);
let drResult = dr_gwMIST_frag_main(drTex0, drSampler0, in_vMs, in_vMw);
return drResult.dr_gwMIST_frag_drColor;
}
struct dr_gwMIST_frag_DrInputs {
    uTime: f32,
    uMist: vec4<f32>,
    uMistCol: vec3<f32>,
    uSun: vec3<f32>,
    uAmb: vec3<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_gwMIST_frag_FragmentOutput {
    dr_gwMIST_frag_drColor: vec4<f32>,
}

var<private> dr_gwMIST_frag_vMs_1: vec4<f32>;
var<private> dr_gwMIST_frag_vMw_1: vec3<f32>;
var<private> dr_gwMIST_frag_drColor: vec4<f32>;
var<private> dr_gwMIST_frag_global: dr_gwMIST_frag_DrInputs;



fn dr_gwMIST_frag_mN(drTex0: texture_2d<f32>, drSampler0: sampler, p: vec2<f32>) -> f32 {
    var p_1: vec2<f32>;
    var i: vec2<f32>;
    var f: vec2<f32>;

    p_1 = p;
    let _e19 = p_1;
    i = floor(_e19);
    let _e22 = p_1;
    f = fract(_e22);
    let _e25 = f;
    let _e26 = f;
    let _e30 = f;
    f = ((_e25 * _e26) * (vec2(3f) - (2f * _e30)));
    let _e35 = i;
    let _e36 = f;
    let _e45 = textureSampleLevel(drTex0, drSampler0, (((_e35 + _e36) + vec2(0.5f)) / vec2(256f)), 0f);
    return _e45.x;
}

fn dr_gwMIST_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var lay: f32;
    var p_2: vec2<f32>;
    var n: f32;
    var edge: f32;
    var V: vec3<f32>;
    var dist: f32;
    var graze: f32;
    var a: f32;

    let _e17 = dr_gwMIST_frag_vMs_1;
    lay = _e17.z;
    let _e20 = dr_gwMIST_frag_vMs_1;
    let _e22 = dr_gwMIST_frag_global.uTime;
    let _e23 = dr_gwMIST_frag_global.uMist;
    let _e28 = lay;
    let _e35 = dr_gwMIST_frag_vMs_1;
    let _e39 = lay;
    let _e43 = lay;
    p_2 = vec2<f32>(((_e20.x - ((_e22 * _e23.x) * (0.5f + (0.3f * _e28)))) * 0.085f), ((_e35.y * (1.3f + (0.4f * _e39))) + (_e43 * 7.3f)));
    let _e49 = p_2;
    let _e50 = dr_gwMIST_frag_mN(drTex0, drSampler0, _e49);
    let _e53 = p_2;
    let _e59 = dr_gwMIST_frag_global.uTime;
    let _e64 = dr_gwMIST_frag_mN(drTex0, drSampler0, (((_e53 * 2.7f) + vec2(11f)) + vec2((_e59 * 0.012f))));
    n = ((_e50 * 0.62f) + (_e64 * 0.38f));
    let _e70 = dr_gwMIST_frag_vMs_1;
    let _e72 = dr_gwMIST_frag_vMs_1;
    edge = (1f - (_e70.y * _e72.y));
    let _e77 = edge;
    let _e78 = edge;
    edge = (_e77 * _e78);
    let _e80 = dr_gwMIST_frag_global.cameraPosition;
    let _e81 = dr_gwMIST_frag_vMw_1;
    V = (_e80 - _e81);
    let _e84 = V;
    dist = length(_e84);
    let _e90 = V;
    let _e93 = dist;
    graze = (1f - smoothstep(0.1f, 0.6f, (abs(_e90.y) / max(_e93, 0.001f))));
    let _e102 = n;
    let _e104 = edge;
    let _e106 = dr_gwMIST_frag_vMs_1;
    let _e111 = dist;
    let _e116 = graze;
    let _e119 = dr_gwMIST_frag_global.uMist;
    a = (((((smoothstep(0.36f, 0.8f, _e102) * _e104) * _e106.w) * smoothstep(0.8f, 3.5f, _e111)) * mix(0.22f, 1f, _e116)) * _e119.y);
    let _e123 = dr_gwMIST_frag_global.uMistCol;
    let _e124 = dr_gwMIST_frag_global.uAmb;
    let _e127 = dr_gwMIST_frag_global.uSun;
    let _e131 = (_e123 * ((_e124 * 2f) + (_e127 * 0.012f)));
    let _e132 = a;
    dr_gwMIST_frag_drColor = vec4<f32>(_e131.x, _e131.y, _e131.z, _e132);
    return;
}

fn dr_gwMIST_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vMs: vec4<f32>, vMw: vec3<f32>) -> dr_gwMIST_frag_FragmentOutput {
    dr_gwMIST_frag_vMs_1 = vMs;
    dr_gwMIST_frag_vMw_1 = vMw;
    dr_gwMIST_frag_main_1(drTex0, drSampler0);
    let _e27 = dr_gwMIST_frag_drColor;
    return dr_gwMIST_frag_FragmentOutput(_e27);
}
`}},"jl0fn7.t8gi0i":{name:"gwLAN",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uView",type:"vec4"},{name:"uLanP",type:"vec4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"aLan",type:"vec3"},{name:"aPose",type:"vec4"},{name:"aPose2",type:"vec2"},{name:"position",type:"vec3"}],outputs:[{name:"vL",type:"vec3",read:"dr_gwLAN_vertResult.dr_gwLAN_vert_vL"},{name:"vFl",type:"float",read:"dr_gwLAN_vertResult.dr_gwLAN_vert_vFl"}],wgsl:`fn dr_gwLAN_vert(arg_uTime: f32, arg_uView: vec4f, arg_uLanP: vec4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_aLan: vec3f, in_aPose: vec4f, in_aPose2: vec2f, in_position: vec3f) -> vec4f {
dr_gwLAN_vert_global = dr_gwLAN_vert_DrInputs(arg_uTime, arg_uView, arg_uLanP, arg_viewMatrix, arg_projectionMatrix);
dr_gwLAN_vertResult = dr_gwLAN_vert_main(in_aLan, in_aPose, in_aPose2, in_position);
return dr_gwLAN_vertResult.dr_gwLAN_vert_gl_Position;
}
var<private> dr_gwLAN_vertResult: dr_gwLAN_vert_VertexOutput;
struct dr_gwLAN_vert_DrInputs {
    uTime: f32,
    uView: vec4<f32>,
    uLanP: vec4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_gwLAN_vert_VertexOutput {
    dr_gwLAN_vert_vL: vec3<f32>,
    dr_gwLAN_vert_vFl: f32,
    dr_gwLAN_vert_gl_Position: vec4<f32>,
}

var<private> dr_gwLAN_vert_aLan_1: vec3<f32>;
var<private> dr_gwLAN_vert_aPose_1: vec4<f32>;
var<private> dr_gwLAN_vert_aPose2_1: vec2<f32>;
var<private> dr_gwLAN_vert_position_1: vec3<f32>;
var<private> dr_gwLAN_vert_vL: vec3<f32>;
var<private> dr_gwLAN_vert_vFl: f32;
var<private> dr_gwLAN_vert_global: dr_gwLAN_vert_DrInputs;
var<private> dr_gwLAN_vert_gl_Position: vec4<f32>;

fn dr_gwLAN_vert_main_1() {
    var c: f32;
    var s: f32;
    var sc: f32;
    var p: vec3<f32>;
    var mv: vec4<f32>;
    var dist: f32;
    var r: f32;

    let _e16 = dr_gwLAN_vert_aPose_1;
    c = cos(_e16.w);
    let _e20 = dr_gwLAN_vert_aPose_1;
    s = sin(_e20.w);
    let _e24 = dr_gwLAN_vert_aPose2_1;
    sc = _e24.x;
    let _e27 = dr_gwLAN_vert_position_1;
    let _e28 = sc;
    p = (_e27 * _e28);
    let _e31 = dr_gwLAN_vert_global.viewMatrix;
    let _e32 = dr_gwLAN_vert_aPose_1;
    let _e34 = p;
    let _e36 = c;
    let _e38 = p;
    let _e40 = s;
    let _e43 = p;
    let _e45 = p;
    let _e47 = s;
    let _e49 = p;
    let _e51 = c;
    let _e55 = (_e32.xyz + vec3<f32>(((_e34.x * _e36) - (_e38.z * _e40)), _e43.y, ((_e45.x * _e47) + (_e49.z * _e51))));
    mv = (_e31 * vec4<f32>(_e55.x, _e55.y, _e55.z, 1f));
    let _e63 = dr_gwLAN_vert_aLan_1;
    if (_e63.x > 1.5f) {
        {
            let _e67 = dr_gwLAN_vert_global.viewMatrix;
            let _e68 = dr_gwLAN_vert_aPose_1;
            let _e72 = sc;
            let _e76 = (_e68.xyz + vec3<f32>(0f, (0.5f * _e72), 0f));
            mv = (_e67 * vec4<f32>(_e76.x, _e76.y, _e76.z, 1f));
            let _e83 = mv;
            dist = max(-(_e83.z), 0.05f);
            let _e90 = sc;
            let _e92 = dr_gwLAN_vert_global.uLanP;
            let _e94 = dr_gwLAN_vert_global.uView;
            let _e97 = dist;
            r = max((3.4f * _e90), ((_e92.x * _e94.x) * _e97));
            let _e101 = mv;
            let _e103 = mv;
            let _e105 = dist;
            let _e110 = dist;
            let _e112 = (_e103.xyz * (max((_e105 - 0.25f), 0.05f) / _e110));
            mv.x = _e112.x;
            mv.y = _e112.y;
            mv.z = _e112.z;
            let _e119 = mv;
            let _e121 = mv;
            let _e123 = dr_gwLAN_vert_aLan_1;
            let _e125 = r;
            let _e128 = sc;
            let _e131 = (_e121.xy + ((_e123.yz * _e125) * step(0.001f, _e128)));
            mv.x = _e131.x;
            mv.y = _e131.y;
        }
    }
    let _e136 = dr_gwLAN_vert_aLan_1;
    dr_gwLAN_vert_vL = _e136;
    let _e139 = dr_gwLAN_vert_global.uTime;
    let _e142 = dr_gwLAN_vert_aPose2_1;
    let _e149 = dr_gwLAN_vert_global.uTime;
    let _e152 = dr_gwLAN_vert_aPose2_1;
    let _e162 = sc;
    dr_gwLAN_vert_vFl = ((0.86f + ((0.14f * sin(((_e139 * 6.1f) + (_e142.y * 9f)))) * sin(((_e149 * 9.7f) + (_e152.y * 3f))))) * smoothstep(0f, 0.5f, (_e162 / 0.16f)));
    let _e168 = dr_gwLAN_vert_global.projectionMatrix;
    let _e169 = mv;
    dr_gwLAN_vert_gl_Position = (_e168 * _e169);
    return;
}

fn dr_gwLAN_vert_main(aLan: vec3<f32>, aPose: vec4<f32>, aPose2_: vec2<f32>, position: vec3<f32>) -> dr_gwLAN_vert_VertexOutput {
    dr_gwLAN_vert_aLan_1 = aLan;
    dr_gwLAN_vert_aPose_1 = aPose;
    dr_gwLAN_vert_aPose2_1 = aPose2_;
    dr_gwLAN_vert_position_1 = position;
    dr_gwLAN_vert_main_1();
    let _e31 = dr_gwLAN_vert_vL;
    let _e33 = dr_gwLAN_vert_vFl;
    let _e35 = dr_gwLAN_vert_gl_Position;
    return dr_gwLAN_vert_VertexOutput(_e31, _e33, _e35);
}
`},fragment:{uniforms:[{name:"uCol",type:"vec3"},{name:"uColHot",type:"vec3"},{name:"uLanP",type:"vec4"}],textures:[],inputs:[{name:"vL",type:"vec3"},{name:"vFl",type:"float"}],outputs:[],wgsl:`fn dr_gwLAN_frag(arg_uCol: vec3f, arg_uColHot: vec3f, arg_uLanP: vec4f, in_vL: vec3f, in_vFl: f32) -> vec4f {
dr_gwLAN_frag_global = dr_gwLAN_frag_DrInputs(arg_uCol, arg_uColHot, arg_uLanP);
let drResult = dr_gwLAN_frag_main(in_vL, in_vFl);
return drResult.dr_gwLAN_frag_drColor;
}
struct dr_gwLAN_frag_DrInputs {
    uCol: vec3<f32>,
    uColHot: vec3<f32>,
    uLanP: vec4<f32>,
}

struct dr_gwLAN_frag_FragmentOutput {
    dr_gwLAN_frag_drColor: vec4<f32>,
}

var<private> dr_gwLAN_frag_vL_1: vec3<f32>;
var<private> dr_gwLAN_frag_vFl_1: f32;
var<private> dr_gwLAN_frag_drColor: vec4<f32>;
var<private> dr_gwLAN_frag_global: dr_gwLAN_frag_DrInputs;

fn dr_gwLAN_frag_main_1() {
    var d: f32;
    var k: f32;
    var local: f32;
    var g: f32;

    let _e9 = dr_gwLAN_frag_vL_1;
    if (_e9.x < 0.5f) {
        {
            let _e13 = dr_gwLAN_frag_global.uColHot;
            let _e14 = dr_gwLAN_frag_global.uCol;
            let _e17 = dr_gwLAN_frag_vL_1;
            let _e22 = dr_gwLAN_frag_global.uLanP;
            let _e24 = dr_gwLAN_frag_vFl_1;
            let _e28 = dr_gwLAN_frag_vL_1;
            let _e33 = (mix(_e13, _e14, vec3(smoothstep(0f, 0.7f, _e17.y))) * ((_e22.w * _e24) * (1.25f - (0.55f * _e28.y))));
            dr_gwLAN_frag_drColor = vec4<f32>(_e33.x, _e33.y, _e33.z, 1f);
            return;
        }
    } else {
        {
            let _e39 = dr_gwLAN_frag_vL_1;
            d = length(_e39.yz);
            let _e43 = d;
            if (_e43 > 1f) {
                discard;
            }
            let _e47 = d;
            k = (1f - _e47);
            let _e50 = dr_gwLAN_frag_vL_1;
            if (_e50.x < 1.5f) {
                let _e54 = k;
                let _e55 = k;
                let _e57 = dr_gwLAN_frag_global.uLanP;
                local = ((_e54 * _e55) * _e57.y);
            } else {
                let _e60 = d;
                let _e62 = d;
                let _e69 = k;
                let _e70 = k;
                let _e72 = k;
                let _e77 = dr_gwLAN_frag_global.uLanP;
                local = (((exp(((-(_e60) * _e62) * 9f)) * 0.75f) + (((_e69 * _e70) * _e72) * 0.25f)) * _e77.z);
            }
            let _e81 = local;
            g = _e81;
            let _e83 = dr_gwLAN_frag_global.uCol;
            let _e84 = g;
            let _e85 = dr_gwLAN_frag_vFl_1;
            let _e87 = (_e83 * (_e84 * _e85));
            dr_gwLAN_frag_drColor = vec4<f32>(_e87.x, _e87.y, _e87.z, 0f);
            return;
        }
    }
}

fn dr_gwLAN_frag_main(vL: vec3<f32>, vFl: f32) -> dr_gwLAN_frag_FragmentOutput {
    dr_gwLAN_frag_vL_1 = vL;
    dr_gwLAN_frag_vFl_1 = vFl;
    dr_gwLAN_frag_main_1();
    let _e17 = dr_gwLAN_frag_drColor;
    return dr_gwLAN_frag_FragmentOutput(_e17);
}
`}},"heb913.hhjv5x":{name:"gwGLOW",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uView",type:"vec4"},{name:"uFog",type:"vec4"},{name:"uGlowP",type:"vec4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"aGlow",type:"vec4"},{name:"aGlowCol",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vUv",type:"vec2",read:"dr_gwGLOW_vertResult.dr_gwGLOW_vert_vUv"},{name:"vCol",type:"vec3",read:"dr_gwGLOW_vertResult.dr_gwGLOW_vert_vCol"}],wgsl:`fn dr_gwGLOW_vert(arg_uTime: f32, arg_uView: vec4f, arg_uFog: vec4f, arg_uGlowP: vec4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_aGlow: vec4f, in_aGlowCol: vec4f, in_position: vec3f) -> vec4f {
dr_gwGLOW_vert_global = dr_gwGLOW_vert_DrInputs(arg_uTime, arg_uView, arg_uFog, arg_uGlowP, arg_viewMatrix, arg_projectionMatrix);
dr_gwGLOW_vertResult = dr_gwGLOW_vert_main(in_aGlow, in_aGlowCol, in_position);
return dr_gwGLOW_vertResult.dr_gwGLOW_vert_gl_Position;
}
var<private> dr_gwGLOW_vertResult: dr_gwGLOW_vert_VertexOutput;
struct dr_gwGLOW_vert_DrInputs {
    uTime: f32,
    uView: vec4<f32>,
    uFog: vec4<f32>,
    uGlowP: vec4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_gwGLOW_vert_VertexOutput {
    dr_gwGLOW_vert_vUv: vec2<f32>,
    dr_gwGLOW_vert_vCol: vec3<f32>,
    dr_gwGLOW_vert_gl_Position: vec4<f32>,
}

var<private> dr_gwGLOW_vert_aGlow_1: vec4<f32>;
var<private> dr_gwGLOW_vert_aGlowCol_1: vec4<f32>;
var<private> dr_gwGLOW_vert_position_1: vec3<f32>;
var<private> dr_gwGLOW_vert_vUv: vec2<f32>;
var<private> dr_gwGLOW_vert_vCol: vec3<f32>;
var<private> dr_gwGLOW_vert_global: dr_gwGLOW_vert_DrInputs;
var<private> dr_gwGLOW_vert_gl_Position: vec4<f32>;

fn dr_gwGLOW_vert_main_1() {
    var mv: vec4<f32>;
    var dist: f32;
    var rMin: f32;
    var r: f32;
    var fk: f32;
    var phs: f32;
    var fl: f32;
    var keep: f32;

    let _e17 = dr_gwGLOW_vert_global.viewMatrix;
    let _e18 = dr_gwGLOW_vert_aGlow_1;
    let _e19 = _e18.xyz;
    mv = (_e17 * vec4<f32>(_e19.x, _e19.y, _e19.z, 1f));
    let _e27 = mv;
    dist = max(-(_e27.z), 0.05f);
    let _e33 = dr_gwGLOW_vert_global.uGlowP;
    let _e35 = dr_gwGLOW_vert_global.uView;
    let _e38 = dist;
    rMin = ((_e33.x * _e35.x) * _e38);
    let _e41 = dr_gwGLOW_vert_aGlow_1;
    let _e43 = rMin;
    r = max(_e41.w, _e43);
    let _e46 = mv;
    let _e48 = mv;
    let _e50 = dist;
    let _e51 = dr_gwGLOW_vert_global.uGlowP;
    let _e56 = dist;
    let _e58 = (_e48.xyz * (max((_e50 - _e51.y), 0.05f) / _e56));
    mv.x = _e58.x;
    mv.y = _e58.y;
    mv.z = _e58.z;
    let _e65 = mv;
    let _e67 = mv;
    let _e69 = dr_gwGLOW_vert_position_1;
    let _e71 = r;
    let _e73 = (_e67.xy + (_e69.xy * _e71));
    mv.x = _e73.x;
    mv.y = _e73.y;
    let _e78 = dr_gwGLOW_vert_aGlowCol_1;
    fk = fract(_e78.w);
    let _e82 = dr_gwGLOW_vert_aGlowCol_1;
    phs = floor(_e82.w);
    let _e87 = fk;
    let _e92 = dr_gwGLOW_vert_global.uTime;
    let _e95 = phs;
    let _e101 = dr_gwGLOW_vert_global.uTime;
    let _e104 = phs;
    fl = (1f - ((_e87 * 0.35f) * (0.5f + ((0.5f * sin(((_e92 * 7.3f) + (_e95 * 1.9f)))) * sin(((_e101 * 11.7f) + (_e104 * 0.7f)))))));
    let _e114 = dr_gwGLOW_vert_aGlow_1;
    let _e116 = r;
    keep = (_e114.w / _e116);
    let _e120 = keep;
    let _e121 = keep;
    keep = mix(1f, (_e120 * _e121), 0.72f);
    let _e125 = dr_gwGLOW_vert_aGlowCol_1;
    let _e127 = fl;
    let _e128 = dr_gwGLOW_vert_global.uGlowP;
    let _e131 = keep;
    let _e133 = dr_gwGLOW_vert_global.uFog;
    let _e136 = dist;
    let _e138 = dr_gwGLOW_vert_global.uGlowP;
    dr_gwGLOW_vert_vCol = (_e125.xyz * (((_e127 * _e128.z) * _e131) * exp(((-(_e133.x) * _e136) * _e138.w))));
    let _e144 = dr_gwGLOW_vert_position_1;
    dr_gwGLOW_vert_vUv = _e144.xy;
    let _e147 = dr_gwGLOW_vert_global.projectionMatrix;
    let _e148 = mv;
    dr_gwGLOW_vert_gl_Position = (_e147 * _e148);
    return;
}

fn dr_gwGLOW_vert_main(aGlow: vec4<f32>, aGlowCol: vec4<f32>, position: vec3<f32>) -> dr_gwGLOW_vert_VertexOutput {
    dr_gwGLOW_vert_aGlow_1 = aGlow;
    dr_gwGLOW_vert_aGlowCol_1 = aGlowCol;
    dr_gwGLOW_vert_position_1 = position;
    dr_gwGLOW_vert_main_1();
    let _e29 = dr_gwGLOW_vert_vUv;
    let _e31 = dr_gwGLOW_vert_vCol;
    let _e33 = dr_gwGLOW_vert_gl_Position;
    return dr_gwGLOW_vert_VertexOutput(_e29, _e31, _e33);
}
`},fragment:{uniforms:[],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vCol",type:"vec3"}],outputs:[],wgsl:`fn dr_gwGLOW_frag(in_vUv: vec2f, in_vCol: vec3f) -> vec4f {
let drResult = dr_gwGLOW_frag_main(in_vUv, in_vCol);
return drResult.dr_gwGLOW_frag_drColor;
}
struct dr_gwGLOW_frag_FragmentOutput {
    dr_gwGLOW_frag_drColor: vec4<f32>,
}

var<private> dr_gwGLOW_frag_vUv_1: vec2<f32>;
var<private> dr_gwGLOW_frag_vCol_1: vec3<f32>;
var<private> dr_gwGLOW_frag_drColor: vec4<f32>;

fn dr_gwGLOW_frag_main_1() {
    var d: f32;
    var k: f32;
    var c: vec3<f32>;

    let _e3 = dr_gwGLOW_frag_vUv_1;
    d = length(_e3);
    let _e6 = d;
    if (_e6 > 1f) {
        discard;
    }
    let _e10 = d;
    k = (1f - _e10);
    let _e13 = dr_gwGLOW_frag_vCol_1;
    let _e14 = d;
    let _e16 = d;
    let _e23 = k;
    let _e24 = k;
    let _e26 = k;
    c = (_e13 * ((exp(((-(_e14) * _e16) * 9f)) * 0.75f) + (((_e23 * _e24) * _e26) * 0.25f)));
    let _e33 = c;
    let _e34 = dr_gwGLOW_frag_vCol_1;
    let _e36 = dr_gwGLOW_frag_vCol_1;
    let _e38 = dr_gwGLOW_frag_vCol_1;
    let _e47 = d;
    let _e49 = d;
    c = (_e33 + ((max(_e34.x, max(_e36.y, _e38.z)) * vec3<f32>(0.1f, 0.4f, 0.09f)) * exp(((-(_e47) * _e49) * 46f))));
    let _e56 = c;
    dr_gwGLOW_frag_drColor = vec4<f32>(_e56.x, _e56.y, _e56.z, 1f);
    return;
}

fn dr_gwGLOW_frag_main(vUv: vec2<f32>, vCol: vec3<f32>) -> dr_gwGLOW_frag_FragmentOutput {
    dr_gwGLOW_frag_vUv_1 = vUv;
    dr_gwGLOW_frag_vCol_1 = vCol;
    dr_gwGLOW_frag_main_1();
    let _e11 = dr_gwGLOW_frag_drColor;
    return dr_gwGLOW_frag_FragmentOutput(_e11);
}
`}},"ydafub.1d8crtm":{name:"airPETAL",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWind",type:"vec4"},{name:"uAir",type:"vec4"},{name:"uAir2",type:"vec4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"aSeed",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vUv",type:"vec2",read:"dr_airPETAL_vertResult.dr_airPETAL_vert_vUv"},{name:"vRnd",type:"vec4",read:"dr_airPETAL_vertResult.dr_airPETAL_vert_vRnd"},{name:"vFade",type:"float",read:"dr_airPETAL_vertResult.dr_airPETAL_vert_vFade"},{name:"vFace",type:"float",read:"dr_airPETAL_vertResult.dr_airPETAL_vert_vFace"},{name:"vUp",type:"float",read:"dr_airPETAL_vertResult.dr_airPETAL_vert_vUp"}],wgsl:`fn dr_airPETAL_vert(arg_uTime: f32, arg_uWind: vec4f, arg_uAir: vec4f, arg_uAir2: vec4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_aSeed: vec4f, in_position: vec3f) -> vec4f {
dr_airPETAL_vert_global = dr_airPETAL_vert_DrInputs(arg_uTime, arg_uWind, arg_uAir, arg_uAir2, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_airPETAL_vertResult = dr_airPETAL_vert_main(in_aSeed, in_position);
return dr_airPETAL_vertResult.dr_airPETAL_vert_gl_Position;
}
var<private> dr_airPETAL_vertResult: dr_airPETAL_vert_VertexOutput;
struct dr_airPETAL_vert_DrInputs {
    uTime: f32,
    uWind: vec4<f32>,
    uAir: vec4<f32>,
    uAir2_: vec4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_airPETAL_vert_VertexOutput {
    dr_airPETAL_vert_vUv: vec2<f32>,
    dr_airPETAL_vert_vRnd: vec4<f32>,
    dr_airPETAL_vert_vFade: f32,
    dr_airPETAL_vert_vFace: f32,
    dr_airPETAL_vert_vUp: f32,
    dr_airPETAL_vert_gl_Position: vec4<f32>,
}

var<private> dr_airPETAL_vert_aSeed_1: vec4<f32>;
var<private> dr_airPETAL_vert_position_1: vec3<f32>;
var<private> dr_airPETAL_vert_vUv: vec2<f32>;
var<private> dr_airPETAL_vert_vRnd: vec4<f32>;
var<private> dr_airPETAL_vert_vFade: f32;
var<private> dr_airPETAL_vert_vFace: f32;
var<private> dr_airPETAL_vert_vUp: f32;
var<private> dr_airPETAL_vert_global: dr_airPETAL_vert_DrInputs;
var<private> dr_airPETAL_vert_gl_Position: vec4<f32>;

fn dr_airPETAL_vert_main_1() {
    var box: vec3<f32>;
    var up: f32;
    var vel: vec3<f32>;
    var ph: f32;
    var p: vec3<f32>;
    var c: vec3<f32>;
    var e: vec3<f32>;
    var w: vec3<f32>;
    var a: f32;
    var b: f32;
    var ax: vec3<f32>;
    var ay: vec3<f32>;
    var toEye: vec3<f32>;
    var ex: vec3<f32>;
    var ey: vec3<f32>;
    var sz: f32;

    let _e21 = dr_airPETAL_vert_global.uAir;
    let _e23 = dr_airPETAL_vert_global.uAir;
    let _e25 = dr_airPETAL_vert_global.uAir;
    box = vec3<f32>(_e21.x, _e23.y, _e25.x);
    let _e29 = dr_airPETAL_vert_aSeed_1;
    let _e34 = dr_airPETAL_vert_global.uAir2_;
    up = step(fract((_e29.w * 31.7f)), _e34.w);
    let _e38 = dr_airPETAL_vert_global.uWind;
    let _e41 = dr_airPETAL_vert_global.uWind;
    let _e44 = dr_airPETAL_vert_global.uWind;
    let _e51 = dr_airPETAL_vert_global.uAir2_;
    let _e56 = dr_airPETAL_vert_aSeed_1;
    vel = (((vec3<f32>(_e38.x, 0f, _e41.y) * ((_e44.z * 3f) + 0.25f)) * _e51.x) * (0.7f + (0.6f * fract((_e56.w * 5.1f)))));
    let _e66 = dr_airPETAL_vert_global.uAir;
    let _e71 = dr_airPETAL_vert_aSeed_1;
    let _e76 = dr_airPETAL_vert_global.uAir;
    let _e80 = dr_airPETAL_vert_aSeed_1;
    let _e85 = up;
    vel.y = mix((-(_e66.z) * (0.6f + (0.8f * _e71.w))), (_e76.z * (0.5f + (0.9f * _e80.w))), _e85);
    let _e87 = dr_airPETAL_vert_aSeed_1;
    ph = (_e87.w * 6.2832f);
    let _e92 = dr_airPETAL_vert_aSeed_1;
    let _e94 = box;
    let _e96 = vel;
    let _e97 = dr_airPETAL_vert_global.uTime;
    p = ((_e92.xyz * _e94) + (_e96 * _e97));
    let _e101 = p;
    let _e103 = p;
    let _e105 = dr_airPETAL_vert_global.uTime;
    let _e108 = ph;
    let _e113 = dr_airPETAL_vert_global.uTime;
    let _e116 = ph;
    let _e122 = dr_airPETAL_vert_global.uAir2_;
    let _e125 = (_e103.xz + (vec2<f32>(sin(((_e105 * 0.7f) + (_e108 * 3f))), cos(((_e113 * 0.53f) + (_e116 * 5f)))) * _e122.z));
    p.x = _e125.x;
    p.z = _e125.y;
    let _e131 = p;
    let _e133 = dr_airPETAL_vert_global.uTime;
    let _e136 = ph;
    let _e141 = dr_airPETAL_vert_global.uAir2_;
    p.y = (_e131.y + ((sin(((_e133 * 0.9f) + (_e136 * 7f))) * _e141.z) * 0.35f));
    let _e147 = dr_airPETAL_vert_global.cameraPosition;
    let _e149 = dr_airPETAL_vert_global.uAir;
    c = (_e147 + vec3<f32>(0f, (_e149.y * 0.22f), 0f));
    let _e157 = p;
    let _e158 = c;
    let _e160 = box;
    let _e163 = ((_e157 - _e158) + (_e160 * 0.5f));
    let _e164 = box;
    let _e169 = box;
    p = ((_e163 - (floor((_e163 / _e164)) * _e164)) - (_e169 * 0.5f));
    let _e173 = p;
    let _e175 = box;
    e = (abs(_e173) / (_e175 * 0.5f));
    let _e183 = e;
    let _e185 = e;
    let _e187 = e;
    let _e195 = p;
    let _e197 = dr_airPETAL_vert_global.uAir;
    dr_airPETAL_vert_vFade = ((1f - smoothstep(0.78f, 1f, max(_e183.x, max(_e185.y, _e187.z)))) * smoothstep(1.2f, 3.2f, length((_e195 - vec3<f32>(0f, (-(_e197.y) * 0.22f), 0f)))));
    let _e208 = c;
    let _e209 = p;
    w = (_e208 + _e209);
    let _e212 = dr_airPETAL_vert_global.uTime;
    let _e213 = dr_airPETAL_vert_global.uAir2_;
    let _e217 = dr_airPETAL_vert_aSeed_1;
    let _e221 = ph;
    a = (((_e212 * _e213.y) * (0.6f + _e217.w)) + _e221);
    let _e224 = dr_airPETAL_vert_global.uTime;
    let _e225 = dr_airPETAL_vert_global.uAir2_;
    let _e231 = dr_airPETAL_vert_aSeed_1;
    let _e235 = ph;
    b = ((((_e224 * _e225.y) * 0.37f) * (1.4f - _e231.w)) + (_e235 * 2f));
    let _e240 = a;
    let _e242 = a;
    let _e244 = b;
    let _e247 = a;
    let _e249 = b;
    ax = vec3<f32>(cos(_e240), (sin(_e242) * sin(_e244)), (sin(_e247) * cos(_e249)));
    let _e254 = ax;
    let _e255 = b;
    let _e257 = b;
    ay = normalize(cross(_e254, vec3<f32>(sin(_e255), cos(_e257), 0.3f)));
    let _e264 = dr_airPETAL_vert_global.cameraPosition;
    let _e265 = w;
    toEye = normalize((_e264 - _e265));
    let _e273 = toEye;
    ex = normalize(cross(vec3<f32>(0f, 1f, 0f), _e273));
    let _e277 = toEye;
    let _e278 = ex;
    ey = cross(_e277, _e278);
    let _e281 = ax;
    let _e282 = ex;
    let _e283 = up;
    ax = mix(_e281, _e282, vec3(_e283));
    let _e286 = ay;
    let _e287 = ey;
    let _e288 = up;
    ay = mix(_e286, _e287, vec3(_e288));
    let _e291 = dr_airPETAL_vert_global.uAir;
    let _e295 = dr_airPETAL_vert_aSeed_1;
    let _e305 = up;
    sz = ((_e291.w * (0.6f + (0.8f * fract((_e295.w * 13.7f))))) * mix(1f, 0.55f, _e305));
    let _e309 = w;
    let _e310 = ax;
    let _e311 = dr_airPETAL_vert_position_1;
    let _e314 = ay;
    let _e315 = dr_airPETAL_vert_position_1;
    let _e319 = sz;
    w = (_e309 + (((_e310 * _e311.x) + (_e314 * _e315.y)) * _e319));
    let _e322 = ax;
    let _e323 = ay;
    let _e326 = toEye;
    dr_airPETAL_vert_vFace = abs(dot(normalize(cross(_e322, _e323)), _e326));
    let _e329 = dr_airPETAL_vert_position_1;
    dr_airPETAL_vert_vUv = _e329.xy;
    let _e331 = dr_airPETAL_vert_aSeed_1;
    dr_airPETAL_vert_vRnd = _e331;
    let _e332 = up;
    dr_airPETAL_vert_vUp = _e332;
    let _e334 = dr_airPETAL_vert_global.projectionMatrix;
    let _e335 = dr_airPETAL_vert_global.viewMatrix;
    let _e337 = w;
    dr_airPETAL_vert_gl_Position = ((_e334 * _e335) * vec4<f32>(_e337.x, _e337.y, _e337.z, 1f));
    return;
}

fn dr_airPETAL_vert_main(aSeed: vec4<f32>, position: vec3<f32>) -> dr_airPETAL_vert_VertexOutput {
    dr_airPETAL_vert_aSeed_1 = aSeed;
    dr_airPETAL_vert_position_1 = position;
    dr_airPETAL_vert_main_1();
    let _e33 = dr_airPETAL_vert_vUv;
    let _e35 = dr_airPETAL_vert_vRnd;
    let _e37 = dr_airPETAL_vert_vFade;
    let _e39 = dr_airPETAL_vert_vFace;
    let _e41 = dr_airPETAL_vert_vUp;
    let _e43 = dr_airPETAL_vert_gl_Position;
    return dr_airPETAL_vert_VertexOutput(_e33, _e35, _e37, _e39, _e41, _e43);
}
`},fragment:{uniforms:[{name:"uColA",type:"vec3"},{name:"uColB",type:"vec3"},{name:"uSun",type:"vec3"},{name:"uAmb",type:"vec3"},{name:"uLit",type:"vec4"}],textures:[],inputs:[{name:"drWindowXY",type:"vec2"},{name:"vUv",type:"vec2"},{name:"vRnd",type:"vec4"},{name:"vFade",type:"float"},{name:"vFace",type:"float"},{name:"vUp",type:"float"}],outputs:[],wgsl:`fn dr_airPETAL_frag(arg_uColA: vec3f, arg_uColB: vec3f, arg_uSun: vec3f, arg_uAmb: vec3f, arg_uLit: vec4f, in_drWindowXY: vec2f, in_vUv: vec2f, in_vRnd: vec4f, in_vFade: f32, in_vFace: f32, in_vUp: f32) -> vec4f {
dr_airPETAL_frag_global = dr_airPETAL_frag_DrInputs(arg_uColA, arg_uColB, arg_uSun, arg_uAmb, arg_uLit);
let drResult = dr_airPETAL_frag_main(in_drWindowXY, in_vUv, in_vRnd, in_vFade, in_vFace, in_vUp);
return drResult.dr_airPETAL_frag_drColor;
}
struct dr_airPETAL_frag_DrInputs {
    uColA: vec3<f32>,
    uColB: vec3<f32>,
    uSun: vec3<f32>,
    uAmb: vec3<f32>,
    uLit: vec4<f32>,
}

struct dr_airPETAL_frag_FragmentOutput {
    dr_airPETAL_frag_drColor: vec4<f32>,
}

var<private> dr_airPETAL_frag_drWindowXY_1: vec2<f32>;
var<private> dr_airPETAL_frag_vUv_1: vec2<f32>;
var<private> dr_airPETAL_frag_vRnd_1: vec4<f32>;
var<private> dr_airPETAL_frag_vFade_1: f32;
var<private> dr_airPETAL_frag_vFace_1: f32;
var<private> dr_airPETAL_frag_vUp_1: f32;
var<private> dr_airPETAL_frag_drColor: vec4<f32>;
var<private> dr_airPETAL_frag_global: dr_airPETAL_frag_DrInputs;

fn dr_airPETAL_frag_main_1() {
    var r: f32;
    var n: f32;
    var base: vec3<f32>;
    var col: vec3<f32>;

    let _e17 = dr_airPETAL_frag_vUv_1;
    let _e19 = dr_airPETAL_frag_vUv_1;
    let _e22 = dr_airPETAL_frag_vUv_1;
    let _e24 = dr_airPETAL_frag_vUv_1;
    let _e30 = dr_airPETAL_frag_vUv_1;
    let _e35 = dr_airPETAL_frag_vUv_1;
    let _e37 = dr_airPETAL_frag_vUv_1;
    r = (((_e17.x * _e19.x) + ((_e22.y * _e24.y) * 2.8f)) + ((_e30.x * 0.35f) * (1f - (_e35.y * _e37.y))));
    let _e44 = r;
    if (_e44 > 1f) {
        discard;
    }
    let _e47 = dr_airPETAL_frag_drWindowXY_1;
    n = fract((sin(dot(_e47, vec2<f32>(12.9898f, 78.233f))) * 43758.547f));
    let _e57 = n;
    let _e58 = dr_airPETAL_frag_vFade_1;
    if (_e57 > _e58) {
        discard;
    }
    let _e60 = dr_airPETAL_frag_global.uColA;
    let _e61 = dr_airPETAL_frag_global.uColB;
    let _e62 = dr_airPETAL_frag_vRnd_1;
    base = mix(_e60, _e61, vec3(fract((_e62.w * 9.1f))));
    let _e70 = base;
    let _e71 = dr_airPETAL_frag_global.uAmb;
    let _e72 = dr_airPETAL_frag_global.uLit;
    let _e75 = dr_airPETAL_frag_global.uSun;
    let _e76 = dr_airPETAL_frag_global.uLit;
    let _e81 = dr_airPETAL_frag_vFace_1;
    let _e86 = dr_airPETAL_frag_global.uLit;
    let _e91 = r;
    col = (_e70 * (((_e71 * _e72.x) + ((_e75 * _e76.y) * (0.3f + (0.7f * _e81)))) + vec3((_e86.z * (0.6f + (0.4f * (1f - _e91)))))));
    let _e100 = col;
    dr_airPETAL_frag_drColor = vec4<f32>(_e100.x, _e100.y, _e100.z, 1f);
    return;
}

fn dr_airPETAL_frag_main(drWindowXY: vec2<f32>, vUv: vec2<f32>, vRnd: vec4<f32>, vFade: f32, vFace: f32, vUp: f32) -> dr_airPETAL_frag_FragmentOutput {
    dr_airPETAL_frag_drWindowXY_1 = drWindowXY;
    dr_airPETAL_frag_vUv_1 = vUv;
    dr_airPETAL_frag_vRnd_1 = vRnd;
    dr_airPETAL_frag_vFade_1 = vFade;
    dr_airPETAL_frag_vFace_1 = vFace;
    dr_airPETAL_frag_vUp_1 = vUp;
    dr_airPETAL_frag_main_1();
    let _e37 = dr_airPETAL_frag_drColor;
    return dr_airPETAL_frag_FragmentOutput(_e37);
}
`}},"ydafub.wa115j":{name:"airEMBER",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uWind",type:"vec4"},{name:"uAir",type:"vec4"},{name:"uAir2",type:"vec4"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"},{name:"cameraPosition",type:"vec3"}],textures:[],inputs:[{name:"aSeed",type:"vec4"},{name:"position",type:"vec3"}],outputs:[{name:"vUv",type:"vec2",read:"dr_airEMBER_vertResult.dr_airEMBER_vert_vUv"},{name:"vRnd",type:"vec4",read:"dr_airEMBER_vertResult.dr_airEMBER_vert_vRnd"},{name:"vFade",type:"float",read:"dr_airEMBER_vertResult.dr_airEMBER_vert_vFade"},{name:"vFace",type:"float",read:"dr_airEMBER_vertResult.dr_airEMBER_vert_vFace"},{name:"vUp",type:"float",read:"dr_airEMBER_vertResult.dr_airEMBER_vert_vUp"}],wgsl:`fn dr_airEMBER_vert(arg_uTime: f32, arg_uWind: vec4f, arg_uAir: vec4f, arg_uAir2: vec4f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, arg_cameraPosition: vec3f, in_aSeed: vec4f, in_position: vec3f) -> vec4f {
dr_airEMBER_vert_global = dr_airEMBER_vert_DrInputs(arg_uTime, arg_uWind, arg_uAir, arg_uAir2, arg_viewMatrix, arg_projectionMatrix, arg_cameraPosition);
dr_airEMBER_vertResult = dr_airEMBER_vert_main(in_aSeed, in_position);
return dr_airEMBER_vertResult.dr_airEMBER_vert_gl_Position;
}
var<private> dr_airEMBER_vertResult: dr_airEMBER_vert_VertexOutput;
struct dr_airEMBER_vert_DrInputs {
    uTime: f32,
    uWind: vec4<f32>,
    uAir: vec4<f32>,
    uAir2_: vec4<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
    cameraPosition: vec3<f32>,
}

struct dr_airEMBER_vert_VertexOutput {
    dr_airEMBER_vert_vUv: vec2<f32>,
    dr_airEMBER_vert_vRnd: vec4<f32>,
    dr_airEMBER_vert_vFade: f32,
    dr_airEMBER_vert_vFace: f32,
    dr_airEMBER_vert_vUp: f32,
    dr_airEMBER_vert_gl_Position: vec4<f32>,
}

var<private> dr_airEMBER_vert_aSeed_1: vec4<f32>;
var<private> dr_airEMBER_vert_position_1: vec3<f32>;
var<private> dr_airEMBER_vert_vUv: vec2<f32>;
var<private> dr_airEMBER_vert_vRnd: vec4<f32>;
var<private> dr_airEMBER_vert_vFade: f32;
var<private> dr_airEMBER_vert_vFace: f32;
var<private> dr_airEMBER_vert_vUp: f32;
var<private> dr_airEMBER_vert_global: dr_airEMBER_vert_DrInputs;
var<private> dr_airEMBER_vert_gl_Position: vec4<f32>;

fn dr_airEMBER_vert_main_1() {
    var box: vec3<f32>;
    var up: f32;
    var vel: vec3<f32>;
    var ph: f32;
    var p: vec3<f32>;
    var c: vec3<f32>;
    var e: vec3<f32>;
    var w: vec3<f32>;
    var a: f32;
    var b: f32;
    var ax: vec3<f32>;
    var ay: vec3<f32>;
    var toEye: vec3<f32>;
    var ex: vec3<f32>;
    var ey: vec3<f32>;
    var sz: f32;

    let _e21 = dr_airEMBER_vert_global.uAir;
    let _e23 = dr_airEMBER_vert_global.uAir;
    let _e25 = dr_airEMBER_vert_global.uAir;
    box = vec3<f32>(_e21.x, _e23.y, _e25.x);
    let _e29 = dr_airEMBER_vert_aSeed_1;
    let _e34 = dr_airEMBER_vert_global.uAir2_;
    up = step(fract((_e29.w * 31.7f)), _e34.w);
    let _e38 = dr_airEMBER_vert_global.uWind;
    let _e41 = dr_airEMBER_vert_global.uWind;
    let _e44 = dr_airEMBER_vert_global.uWind;
    let _e51 = dr_airEMBER_vert_global.uAir2_;
    let _e56 = dr_airEMBER_vert_aSeed_1;
    vel = (((vec3<f32>(_e38.x, 0f, _e41.y) * ((_e44.z * 3f) + 0.25f)) * _e51.x) * (0.7f + (0.6f * fract((_e56.w * 5.1f)))));
    let _e66 = dr_airEMBER_vert_global.uAir;
    let _e71 = dr_airEMBER_vert_aSeed_1;
    let _e76 = dr_airEMBER_vert_global.uAir;
    let _e80 = dr_airEMBER_vert_aSeed_1;
    let _e85 = up;
    vel.y = mix((-(_e66.z) * (0.6f + (0.8f * _e71.w))), (_e76.z * (0.5f + (0.9f * _e80.w))), _e85);
    let _e87 = dr_airEMBER_vert_aSeed_1;
    ph = (_e87.w * 6.2832f);
    let _e92 = dr_airEMBER_vert_aSeed_1;
    let _e94 = box;
    let _e96 = vel;
    let _e97 = dr_airEMBER_vert_global.uTime;
    p = ((_e92.xyz * _e94) + (_e96 * _e97));
    let _e101 = p;
    let _e103 = p;
    let _e105 = dr_airEMBER_vert_global.uTime;
    let _e108 = ph;
    let _e113 = dr_airEMBER_vert_global.uTime;
    let _e116 = ph;
    let _e122 = dr_airEMBER_vert_global.uAir2_;
    let _e125 = (_e103.xz + (vec2<f32>(sin(((_e105 * 0.7f) + (_e108 * 3f))), cos(((_e113 * 0.53f) + (_e116 * 5f)))) * _e122.z));
    p.x = _e125.x;
    p.z = _e125.y;
    let _e131 = p;
    let _e133 = dr_airEMBER_vert_global.uTime;
    let _e136 = ph;
    let _e141 = dr_airEMBER_vert_global.uAir2_;
    p.y = (_e131.y + ((sin(((_e133 * 0.9f) + (_e136 * 7f))) * _e141.z) * 0.35f));
    let _e147 = dr_airEMBER_vert_global.cameraPosition;
    let _e149 = dr_airEMBER_vert_global.uAir;
    c = (_e147 + vec3<f32>(0f, (_e149.y * 0.22f), 0f));
    let _e157 = p;
    let _e158 = c;
    let _e160 = box;
    let _e163 = ((_e157 - _e158) + (_e160 * 0.5f));
    let _e164 = box;
    let _e169 = box;
    p = ((_e163 - (floor((_e163 / _e164)) * _e164)) - (_e169 * 0.5f));
    let _e173 = p;
    let _e175 = box;
    e = (abs(_e173) / (_e175 * 0.5f));
    let _e183 = e;
    let _e185 = e;
    let _e187 = e;
    let _e195 = p;
    let _e197 = dr_airEMBER_vert_global.uAir;
    dr_airEMBER_vert_vFade = ((1f - smoothstep(0.78f, 1f, max(_e183.x, max(_e185.y, _e187.z)))) * smoothstep(1.2f, 3.2f, length((_e195 - vec3<f32>(0f, (-(_e197.y) * 0.22f), 0f)))));
    let _e208 = c;
    let _e209 = p;
    w = (_e208 + _e209);
    let _e212 = dr_airEMBER_vert_global.uTime;
    let _e213 = dr_airEMBER_vert_global.uAir2_;
    let _e217 = dr_airEMBER_vert_aSeed_1;
    let _e221 = ph;
    a = (((_e212 * _e213.y) * (0.6f + _e217.w)) + _e221);
    let _e224 = dr_airEMBER_vert_global.uTime;
    let _e225 = dr_airEMBER_vert_global.uAir2_;
    let _e231 = dr_airEMBER_vert_aSeed_1;
    let _e235 = ph;
    b = ((((_e224 * _e225.y) * 0.37f) * (1.4f - _e231.w)) + (_e235 * 2f));
    let _e240 = a;
    let _e242 = a;
    let _e244 = b;
    let _e247 = a;
    let _e249 = b;
    ax = vec3<f32>(cos(_e240), (sin(_e242) * sin(_e244)), (sin(_e247) * cos(_e249)));
    let _e254 = ax;
    let _e255 = b;
    let _e257 = b;
    ay = normalize(cross(_e254, vec3<f32>(sin(_e255), cos(_e257), 0.3f)));
    let _e264 = dr_airEMBER_vert_global.cameraPosition;
    let _e265 = w;
    toEye = normalize((_e264 - _e265));
    let _e273 = toEye;
    ex = normalize(cross(vec3<f32>(0f, 1f, 0f), _e273));
    let _e277 = toEye;
    let _e278 = ex;
    ey = cross(_e277, _e278);
    let _e281 = ax;
    let _e282 = ex;
    let _e283 = up;
    ax = mix(_e281, _e282, vec3(_e283));
    let _e286 = ay;
    let _e287 = ey;
    let _e288 = up;
    ay = mix(_e286, _e287, vec3(_e288));
    let _e291 = dr_airEMBER_vert_global.uAir;
    let _e295 = dr_airEMBER_vert_aSeed_1;
    let _e305 = up;
    sz = ((_e291.w * (0.6f + (0.8f * fract((_e295.w * 13.7f))))) * mix(1f, 0.55f, _e305));
    let _e309 = w;
    let _e310 = ax;
    let _e311 = dr_airEMBER_vert_position_1;
    let _e314 = ay;
    let _e315 = dr_airEMBER_vert_position_1;
    let _e319 = sz;
    w = (_e309 + (((_e310 * _e311.x) + (_e314 * _e315.y)) * _e319));
    let _e322 = ax;
    let _e323 = ay;
    let _e326 = toEye;
    dr_airEMBER_vert_vFace = abs(dot(normalize(cross(_e322, _e323)), _e326));
    let _e329 = dr_airEMBER_vert_position_1;
    dr_airEMBER_vert_vUv = _e329.xy;
    let _e331 = dr_airEMBER_vert_aSeed_1;
    dr_airEMBER_vert_vRnd = _e331;
    let _e332 = up;
    dr_airEMBER_vert_vUp = _e332;
    let _e334 = dr_airEMBER_vert_global.projectionMatrix;
    let _e335 = dr_airEMBER_vert_global.viewMatrix;
    let _e337 = w;
    dr_airEMBER_vert_gl_Position = ((_e334 * _e335) * vec4<f32>(_e337.x, _e337.y, _e337.z, 1f));
    return;
}

fn dr_airEMBER_vert_main(aSeed: vec4<f32>, position: vec3<f32>) -> dr_airEMBER_vert_VertexOutput {
    dr_airEMBER_vert_aSeed_1 = aSeed;
    dr_airEMBER_vert_position_1 = position;
    dr_airEMBER_vert_main_1();
    let _e33 = dr_airEMBER_vert_vUv;
    let _e35 = dr_airEMBER_vert_vRnd;
    let _e37 = dr_airEMBER_vert_vFade;
    let _e39 = dr_airEMBER_vert_vFace;
    let _e41 = dr_airEMBER_vert_vUp;
    let _e43 = dr_airEMBER_vert_gl_Position;
    return dr_airEMBER_vert_VertexOutput(_e33, _e35, _e37, _e39, _e41, _e43);
}
`},fragment:{uniforms:[{name:"uColA",type:"vec3"},{name:"uColB",type:"vec3"},{name:"uSun",type:"vec3"},{name:"uAmb",type:"vec3"},{name:"uLit",type:"vec4"},{name:"uTime",type:"float"}],textures:[],inputs:[{name:"vUv",type:"vec2"},{name:"vRnd",type:"vec4"},{name:"vFade",type:"float"},{name:"vFace",type:"float"},{name:"vUp",type:"float"}],outputs:[],wgsl:`fn dr_airEMBER_frag(arg_uColA: vec3f, arg_uColB: vec3f, arg_uSun: vec3f, arg_uAmb: vec3f, arg_uLit: vec4f, arg_uTime: f32, in_vUv: vec2f, in_vRnd: vec4f, in_vFade: f32, in_vFace: f32, in_vUp: f32) -> vec4f {
dr_airEMBER_frag_global = dr_airEMBER_frag_DrInputs(arg_uColA, arg_uColB, arg_uSun, arg_uAmb, arg_uLit, arg_uTime);
let drResult = dr_airEMBER_frag_main(in_vUv, in_vRnd, in_vFade, in_vFace, in_vUp);
return drResult.dr_airEMBER_frag_drColor;
}
struct dr_airEMBER_frag_DrInputs {
    uColA: vec3<f32>,
    uColB: vec3<f32>,
    uSun: vec3<f32>,
    uAmb: vec3<f32>,
    uLit: vec4<f32>,
    uTime: f32,
}

struct dr_airEMBER_frag_FragmentOutput {
    dr_airEMBER_frag_drColor: vec4<f32>,
}

var<private> dr_airEMBER_frag_vUv_1: vec2<f32>;
var<private> dr_airEMBER_frag_vRnd_1: vec4<f32>;
var<private> dr_airEMBER_frag_vFade_1: f32;
var<private> dr_airEMBER_frag_vFace_1: f32;
var<private> dr_airEMBER_frag_vUp_1: f32;
var<private> dr_airEMBER_frag_drColor: vec4<f32>;
var<private> dr_airEMBER_frag_global: dr_airEMBER_frag_DrInputs;

fn dr_airEMBER_frag_main_1() {
    var d: f32;
    var soft: f32;
    var fl: f32;
    var ember: vec3<f32>;
    var aa: f32;
    var ash: vec3<f32>;

    let _e18 = dr_airEMBER_frag_vUv_1;
    d = length(_e18);
    let _e21 = d;
    if (_e21 > 1f) {
        discard;
    }
    let _e25 = d;
    soft = (1f - _e25);
    let _e28 = soft;
    let _e29 = soft;
    soft = (_e28 * _e29);
    let _e33 = dr_airEMBER_frag_global.uTime;
    let _e36 = dr_airEMBER_frag_vRnd_1;
    let _e41 = dr_airEMBER_frag_vRnd_1;
    fl = (0.55f + (0.45f * sin(((_e33 * (5f + (9f * _e36.x))) + (_e41.w * 40f)))));
    let _e50 = dr_airEMBER_frag_global.uColA;
    let _e51 = soft;
    let _e53 = fl;
    let _e55 = dr_airEMBER_frag_global.uLit;
    ember = (((_e50 * _e51) * _e53) * _e55.z);
    let _e62 = d;
    let _e69 = dr_airEMBER_frag_vFace_1;
    aa = (((1f - smoothstep(0.55f, 1f, _e62)) * 0.75f) * (0.4f + (0.6f * _e69)));
    let _e74 = dr_airEMBER_frag_global.uColB;
    let _e75 = dr_airEMBER_frag_global.uAmb;
    let _e76 = dr_airEMBER_frag_global.uLit;
    let _e79 = dr_airEMBER_frag_global.uSun;
    let _e80 = dr_airEMBER_frag_global.uLit;
    ash = (_e74 * ((_e75 * _e76.x) + (_e79 * _e80.y)));
    let _e86 = ash;
    let _e87 = aa;
    let _e89 = ember;
    let _e90 = dr_airEMBER_frag_vUp_1;
    let _e92 = mix((_e86 * _e87), _e89, vec3(_e90));
    let _e93 = aa;
    let _e95 = dr_airEMBER_frag_vUp_1;
    let _e101 = dr_airEMBER_frag_vFade_1;
    dr_airEMBER_frag_drColor = (vec4<f32>(_e92.x, _e92.y, _e92.z, mix(_e93, 0f, _e95)) * _e101);
    return;
}

fn dr_airEMBER_frag_main(vUv: vec2<f32>, vRnd: vec4<f32>, vFade: f32, vFace: f32, vUp: f32) -> dr_airEMBER_frag_FragmentOutput {
    dr_airEMBER_frag_vUv_1 = vUv;
    dr_airEMBER_frag_vRnd_1 = vRnd;
    dr_airEMBER_frag_vFade_1 = vFade;
    dr_airEMBER_frag_vFace_1 = vFace;
    dr_airEMBER_frag_vUp_1 = vUp;
    dr_airEMBER_frag_main_1();
    let _e35 = dr_airEMBER_frag_drColor;
    return dr_airEMBER_frag_FragmentOutput(_e35);
}
`}},"18tgkgs.8g666m":{name:"foeGlow",vertex:{uniforms:[{name:"uTime",type:"float"},{name:"uView",type:"vec4"},{name:"uGhostP",type:"vec4"},{name:"uGhostR",type:"vec2"},{name:"uGhostN",type:"vec3"},{name:"viewMatrix",type:"mat4"},{name:"projectionMatrix",type:"mat4"}],textures:[],inputs:[{name:"aCorner",type:"vec2"},{name:"aGhost",type:"vec4"},{name:"aGhostCol",type:"vec4"}],outputs:[{name:"vUv",type:"vec3",read:"dr_foeGlow_vertResult.dr_foeGlow_vert_vUv"},{name:"vCol",type:"vec3",read:"dr_foeGlow_vertResult.dr_foeGlow_vert_vCol"},{name:"vShape",type:"vec2",read:"dr_foeGlow_vertResult.dr_foeGlow_vert_vShape"}],wgsl:`fn dr_foeGlow_vert(arg_uTime: f32, arg_uView: vec4f, arg_uGhostP: vec4f, arg_uGhostR: vec2f, arg_uGhostN: vec3f, arg_viewMatrix: mat4x4f, arg_projectionMatrix: mat4x4f, in_aCorner: vec2f, in_aGhost: vec4f, in_aGhostCol: vec4f) -> vec4f {
dr_foeGlow_vert_global = dr_foeGlow_vert_DrInputs(arg_uTime, arg_uView, arg_uGhostP, arg_uGhostR, arg_uGhostN, arg_viewMatrix, arg_projectionMatrix);
dr_foeGlow_vertResult = dr_foeGlow_vert_main(in_aCorner, in_aGhost, in_aGhostCol);
return dr_foeGlow_vertResult.dr_foeGlow_vert_gl_Position;
}
var<private> dr_foeGlow_vertResult: dr_foeGlow_vert_VertexOutput;
struct dr_foeGlow_vert_DrInputs {
    uTime: f32,
    uView: vec4<f32>,
    uGhostP: vec4<f32>,
    uGhostR: vec2<f32>,
    uGhostN: vec3<f32>,
    viewMatrix: mat4x4<f32>,
    projectionMatrix: mat4x4<f32>,
}

struct dr_foeGlow_vert_VertexOutput {
    dr_foeGlow_vert_vUv: vec3<f32>,
    dr_foeGlow_vert_vCol: vec3<f32>,
    dr_foeGlow_vert_vShape: vec2<f32>,
    dr_foeGlow_vert_gl_Position: vec4<f32>,
}

var<private> dr_foeGlow_vert_aCorner_1: vec2<f32>;
var<private> dr_foeGlow_vert_aGhost_1: vec4<f32>;
var<private> dr_foeGlow_vert_aGhostCol_1: vec4<f32>;
var<private> dr_foeGlow_vert_vUv: vec3<f32>;
var<private> dr_foeGlow_vert_vCol: vec3<f32>;
var<private> dr_foeGlow_vert_vShape: vec2<f32>;
var<private> dr_foeGlow_vert_global: dr_foeGlow_vert_DrInputs;
var<private> dr_foeGlow_vert_gl_Position: vec4<f32>;

fn dr_foeGlow_vert_main_1() {
    var kind: f32;
    var ph: f32;
    var wp: vec3<f32>;
    var mv: vec4<f32>;
    var dist: f32;
    var px: f32;
    var r: f32;
    var small: f32;
    var slow: f32;
    var fl: f32;

    let _e20 = dr_foeGlow_vert_aGhostCol_1;
    kind = floor(_e20.w);
    let _e24 = dr_foeGlow_vert_aGhostCol_1;
    ph = (fract(_e24.w) * 6.2832f);
    let _e30 = dr_foeGlow_vert_aGhost_1;
    wp = _e30.xyz;
    let _e34 = wp;
    let _e36 = kind;
    let _e39 = dr_foeGlow_vert_global.uTime;
    let _e42 = ph;
    wp.y = (_e34.y + ((_e36 * 0.016f) * sin(((_e39 * 1.9f) + _e42))));
    let _e47 = dr_foeGlow_vert_global.viewMatrix;
    let _e48 = wp;
    mv = (_e47 * vec4<f32>(_e48.x, _e48.y, _e48.z, 1f));
    let _e56 = mv;
    dist = max(-(_e56.z), 0.05f);
    let _e62 = dr_foeGlow_vert_global.uView;
    let _e64 = dist;
    let _e66 = dr_foeGlow_vert_global.uView;
    px = (((_e62.x * _e64) * _e66.z) / 720f);
    let _e72 = dr_foeGlow_vert_aGhost_1;
    let _e74 = dr_foeGlow_vert_global.uGhostP;
    let _e76 = dr_foeGlow_vert_global.uGhostP;
    let _e78 = kind;
    let _e80 = px;
    r = max(_e72.w, (mix(_e74.x, _e76.y, _e78) * _e80));
    let _e87 = r;
    let _e88 = px;
    small = (1f - smoothstep(3f, 9f, (_e87 / _e88)));
    let _e93 = mv;
    let _e95 = mv;
    let _e97 = dist;
    let _e99 = kind;
    let _e101 = dr_foeGlow_vert_global.uGhostP;
    let _e103 = dr_foeGlow_vert_global.uGhostP;
    let _e105 = r;
    let _e106 = dr_foeGlow_vert_aGhost_1;
    let _e115 = dist;
    let _e117 = (_e95.xyz * (max((_e97 - ((1f - _e99) * (_e101.w + (_e103.z * (_e105 - _e106.w))))), 0.05f) / _e115));
    mv.x = _e117.x;
    mv.y = _e117.y;
    mv.z = _e117.z;
    let _e124 = mv;
    let _e126 = mv;
    let _e128 = dr_foeGlow_vert_aCorner_1;
    let _e129 = r;
    let _e135 = small;
    let _e137 = kind;
    let _e142 = (_e126.xy + ((_e128 * _e129) * vec2<f32>(1f, (1f + (mix(0.4f, 0.2f, _e135) * _e137)))));
    mv.x = _e142.x;
    mv.y = _e142.y;
    let _e147 = dr_foeGlow_vert_global.uTime;
    let _e150 = kind;
    let _e153 = ph;
    let _e156 = dr_foeGlow_vert_global.uTime;
    let _e159 = kind;
    let _e162 = ph;
    slow = (sin(((_e147 * mix(2.3f, 6.1f, _e150)) + _e153)) * sin(((_e156 * mix(3.7f, 9.7f, _e159)) + (_e162 * 1.7f))));
    let _e173 = small;
    let _e175 = kind;
    let _e179 = slow;
    fl = (1f - (mix(0.1f, mix(0.3f, 0.14f, _e173), _e175) * (0.5f + (0.5f * _e179))));
    let _e185 = dr_foeGlow_vert_aGhostCol_1;
    let _e187 = fl;
    let _e189 = dr_foeGlow_vert_global.uGhostR;
    let _e191 = dr_foeGlow_vert_global.uGhostR;
    let _e193 = dist;
    let _e197 = dr_foeGlow_vert_global.uGhostN;
    let _e200 = dr_foeGlow_vert_global.uGhostN;
    let _e202 = dr_foeGlow_vert_global.uGhostN;
    let _e204 = dist;
    dr_foeGlow_vert_vCol = (_e185.xyz * ((_e187 * (1f - smoothstep(_e189.x, _e191.y, _e193))) * mix(_e197.x, 1f, smoothstep(_e200.y, _e202.z, _e204))));
    let _e209 = dr_foeGlow_vert_aCorner_1;
    let _e210 = kind;
    dr_foeGlow_vert_vUv = vec3<f32>(_e209.x, _e209.y, _e210);
    let _e214 = small;
    let _e215 = dr_foeGlow_vert_global.uTime;
    let _e218 = ph;
    dr_foeGlow_vert_vShape = vec2<f32>(_e214, ((_e215 * 5.3f) + _e218));
    let _e222 = dr_foeGlow_vert_global.projectionMatrix;
    let _e223 = mv;
    dr_foeGlow_vert_gl_Position = (_e222 * _e223);
    return;
}

fn dr_foeGlow_vert_main(aCorner: vec2<f32>, aGhost: vec4<f32>, aGhostCol: vec4<f32>) -> dr_foeGlow_vert_VertexOutput {
    dr_foeGlow_vert_aCorner_1 = aCorner;
    dr_foeGlow_vert_aGhost_1 = aGhost;
    dr_foeGlow_vert_aGhostCol_1 = aGhostCol;
    dr_foeGlow_vert_main_1();
    let _e33 = dr_foeGlow_vert_vUv;
    let _e35 = dr_foeGlow_vert_vCol;
    let _e37 = dr_foeGlow_vert_vShape;
    let _e39 = dr_foeGlow_vert_gl_Position;
    return dr_foeGlow_vert_VertexOutput(_e33, _e35, _e37, _e39);
}
`},fragment:{uniforms:[{name:"uGhostCore",type:"vec2"}],textures:[],inputs:[{name:"vUv",type:"vec3"},{name:"vCol",type:"vec3"},{name:"vShape",type:"vec2"}],outputs:[],wgsl:`fn dr_foeGlow_frag(arg_uGhostCore: vec2f, in_vUv: vec3f, in_vCol: vec3f, in_vShape: vec2f) -> vec4f {
dr_foeGlow_frag_global = dr_foeGlow_frag_DrInputs(arg_uGhostCore);
let drResult = dr_foeGlow_frag_main(in_vUv, in_vCol, in_vShape);
return drResult.dr_foeGlow_frag_drColor;
}
struct dr_foeGlow_frag_DrInputs {
    uGhostCore: vec2<f32>,
}

struct dr_foeGlow_frag_FragmentOutput {
    dr_foeGlow_frag_drColor: vec4<f32>,
}

var<private> dr_foeGlow_frag_vUv_1: vec3<f32>;
var<private> dr_foeGlow_frag_vCol_1: vec3<f32>;
var<private> dr_foeGlow_frag_vShape_1: vec2<f32>;
var<private> dr_foeGlow_frag_drColor: vec4<f32>;
var<private> dr_foeGlow_frag_global: dr_foeGlow_frag_DrInputs;

fn dr_foeGlow_frag_main_1() {
    var q: vec2<f32>;
    var kind: f32;
    var up: f32;
    var e: vec2<f32>;
    var d: f32;
    var halo: f32;
    var core: f32;
    var c: vec3<f32>;

    let _e6 = dr_foeGlow_frag_vUv_1;
    q = _e6.xy;
    let _e9 = dr_foeGlow_frag_vUv_1;
    kind = _e9.z;
    let _e15 = q;
    let _e18 = kind;
    let _e22 = dr_foeGlow_frag_vShape_1;
    up = ((smoothstep(-0.35f, 1f, _e15.y) * _e18) * (1f - (0.9f * _e22.x)));
    let _e29 = q;
    let _e32 = up;
    let _e34 = dr_foeGlow_frag_vShape_1;
    let _e36 = q;
    q.x = (_e29.x + ((0.16f * _e32) * sin((_e34.y + (_e36.y * 2.6f)))));
    let _e44 = q;
    let _e46 = q;
    let _e50 = dr_foeGlow_frag_vShape_1;
    let _e55 = q;
    let _e59 = up;
    let _e63 = q;
    let _e69 = dr_foeGlow_frag_vShape_1;
    let _e75 = kind;
    e = mix(vec2<f32>(_e44.x, (_e46.y * mix(1.4f, 1.1f, _e50.x))), vec2<f32>((_e55.x * (1f + (1.9f * _e59))), ((_e63.y * 0.92f) + (0.16f * (1f - _e69.x)))), vec2(_e75));
    let _e79 = e;
    d = length(_e79);
    let _e82 = d;
    if (_e82 >= 1f) {
        discard;
    }
    let _e85 = d;
    let _e87 = d;
    let _e91 = dr_foeGlow_frag_vShape_1;
    let _e99 = dr_foeGlow_frag_vShape_1;
    let _e102 = d;
    halo = (exp(((-(_e85) * _e87) * mix(5.5f, 0.45f, _e91.x))) * smoothstep(1f, mix(0.8f, 0.6f, _e99.x), _e102));
    let _e106 = d;
    let _e108 = d;
    let _e112 = dr_foeGlow_frag_vShape_1;
    core = exp(((-(_e106) * _e108) * mix(24f, 3.5f, _e112.x)));
    let _e118 = dr_foeGlow_frag_vCol_1;
    let _e119 = halo;
    let _e121 = dr_foeGlow_frag_vCol_1;
    let _e123 = dr_foeGlow_frag_vCol_1;
    let _e125 = dr_foeGlow_frag_vCol_1;
    let _e129 = dr_foeGlow_frag_global.uGhostCore;
    let _e131 = dr_foeGlow_frag_global.uGhostCore;
    let _e133 = dr_foeGlow_frag_vShape_1;
    let _e142 = core;
    c = ((_e118 * _e119) + (((max(_e121.x, max(_e123.y, _e125.z)) * mix(_e129.x, _e131.y, _e133.x)) * vec3<f32>(0.8f, 0.96f, 0.9f)) * _e142));
    let _e146 = c;
    dr_foeGlow_frag_drColor = vec4<f32>(_e146.x, _e146.y, _e146.z, 1f);
    return;
}

fn dr_foeGlow_frag_main(vUv: vec3<f32>, vCol: vec3<f32>, vShape: vec2<f32>) -> dr_foeGlow_frag_FragmentOutput {
    dr_foeGlow_frag_vUv_1 = vUv;
    dr_foeGlow_frag_vCol_1 = vCol;
    dr_foeGlow_frag_vShape_1 = vShape;
    dr_foeGlow_frag_main_1();
    let _e17 = dr_foeGlow_frag_drColor;
    return dr_foeGlow_frag_FragmentOutput(_e17);
}
`}}};var pe={uniforms:[{name:"uTime",type:"float"}],textures:[],inputs:[{name:"rootPosition",type:"vec3"},{name:"position",type:"vec3"}],outputs:[{name:"bladePigment",type:"vec3",read:"dr_valeBlade_vertResult.dr_valeBlade_vert_bladePigment"}],wgsl:`fn dr_valeBlade_vert(arg_uTime: f32, in_rootPosition: vec3f, in_position: vec3f) -> vec4f {
dr_valeBlade_vert_global = dr_valeBlade_vert_DrInputs(arg_uTime);
dr_valeBlade_vertResult = dr_valeBlade_vert_main(in_rootPosition, in_position);
return dr_valeBlade_vertResult.dr_valeBlade_vert_gl_Position;
}
var<private> dr_valeBlade_vertResult: dr_valeBlade_vert_VertexOutput;
struct dr_valeBlade_vert_DrInputs {
    uTime: f32,
}

struct dr_valeBlade_vert_VertexOutput {
    dr_valeBlade_vert_bladePigment: vec3<f32>,
    dr_valeBlade_vert_gl_Position: vec4<f32>,
}

var<private> dr_valeBlade_vert_rootPosition_1: vec3<f32>;
var<private> dr_valeBlade_vert_position_1: vec3<f32>;
var<private> dr_valeBlade_vert_bladePigment: vec3<f32>;
var<private> dr_valeBlade_vert_global: dr_valeBlade_vert_DrInputs;
var<private> dr_valeBlade_vert_gl_Position: vec4<f32>;

fn dr_valeBlade_vert_main_1() {
    var transformed: vec3<f32>;
    var xz: vec2<f32>;
    var bi: f32;
    var t: f32;
    var rr: f32;
    var yaw: f32;
    var dir: vec2<f32>;
    var height: f32;
    var wave: f32;
    var bend: vec2<f32>;
    var tip: vec3<f32>;

    let _e5 = dr_valeBlade_vert_position_1;
    transformed = _e5;
    let _e7 = dr_valeBlade_vert_rootPosition_1;
    xz = _e7.xz;
    let _e10 = dr_valeBlade_vert_position_1;
    bi = _e10.z;
    let _e13 = dr_valeBlade_vert_position_1;
    t = _e13.y;
    let _e16 = xz;
    let _e21 = bi;
    rr = fract((sin((dot(_e16, vec2<f32>(0.31f, 0.17f)) + (_e21 * 7.1f))) * 173.3f));
    let _e30 = rr;
    yaw = (_e30 * 6.283f);
    let _e34 = yaw;
    let _e36 = yaw;
    dir = vec2<f32>(cos(_e34), sin(_e36));
    let _e42 = rr;
    let _e46 = rr;
    let _e48 = rr;
    let _e50 = rr;
    height = ((0.13f + (0.24f * _e42)) + (((0.3f * _e46) * _e48) * _e50));
    let _e54 = dr_valeBlade_vert_global.uTime;
    let _e57 = xz;
    let _e68 = dr_valeBlade_vert_global.uTime;
    let _e71 = xz;
    wave = ((sin(((_e54 * 1.1f) - (dot(_e57, vec2<f32>(0.8f, 0.6f)) * 0.22f))) * 0.5f) + (sin(((_e68 * 2.3f) + dot(_e71, vec2<f32>(0.31f, 0.17f)))) * 0.25f));
    let _e82 = dir;
    let _e85 = rr;
    let _e94 = wave;
    let _e99 = t;
    let _e101 = t;
    bend = ((((_e82 * (0.28f + (0.6f * _e85))) + (vec2<f32>(0.8f, 0.6f) * (0.22f + (0.3f * _e94)))) * _e99) * _e101);
    let _e104 = dir;
    let _e108 = bend;
    let _e110 = height;
    let _e113 = t;
    let _e114 = height;
    let _e118 = bend;
    let _e119 = bend;
    let _e126 = dir;
    let _e130 = bend;
    let _e132 = height;
    transformed = vec3<f32>(((_e104.x * 0.17f) + (_e108.x * _e110)), ((_e113 * _e114) * (1f - (0.3f * min(dot(_e118, _e119), 1.6f)))), ((_e126.y * 0.17f) + (_e130.y * _e132)));
    let _e136 = transformed;
    let _e138 = transformed;
    let _e140 = dir;
    let _e143 = dir;
    let _e146 = dr_valeBlade_vert_position_1;
    let _e152 = t;
    let _e153 = t;
    let _e159 = (_e138.xz + (((vec2<f32>(-(_e140.y), _e143.x) * _e146.x) * 0.03f) * (1f - ((_e152 * _e153) * 0.9f))));
    transformed.x = _e159.x;
    transformed.z = _e159.y;
    let _e174 = xz;
    let _e178 = xz;
    tip = mix(vec3<f32>(0.07f, 0.19f, 0.028f), vec3<f32>(0.3f, 0.26f, 0.075f), vec3((0.5f + (0.5f * sin(((_e174.x * 0.09f) + sin((_e178.y * 0.12f))))))));
    let _e190 = tip;
    let _e196 = tip;
    let _e197 = t;
    dr_valeBlade_vert_bladePigment = mix((_e190 * vec3<f32>(0.58f, 0.66f, 0.6f)), _e196, vec3(_e197));
    let _e201 = dr_valeBlade_vert_rootPosition_1;
    let _e202 = transformed;
    let _e203 = (_e201 + _e202);
    dr_valeBlade_vert_gl_Position = vec4<f32>(_e203.x, _e203.y, _e203.z, 1f);
    return;
}

fn dr_valeBlade_vert_main(rootPosition: vec3<f32>, position: vec3<f32>) -> dr_valeBlade_vert_VertexOutput {
    dr_valeBlade_vert_rootPosition_1 = rootPosition;
    dr_valeBlade_vert_position_1 = position;
    dr_valeBlade_vert_main_1();
    let _e13 = dr_valeBlade_vert_bladePigment;
    let _e15 = dr_valeBlade_vert_gl_Position;
    return dr_valeBlade_vert_VertexOutput(_e13, _e15);
}
`};var me={uniforms:[],textures:[{name:"map",type:"sampler2D"}],inputs:[{name:"vMapUv",type:"vec2"},{name:"vLayer",type:"float"}],outputs:[],wgsl:`fn dr_lanternAtlas_frag(drTex0: texture_2d<f32>, drSampler0: sampler, in_vMapUv: vec2f, in_vLayer: f32) -> vec4f {
let drResult = dr_lanternAtlas_frag_main(drTex0, drSampler0, in_vMapUv, in_vLayer);
return drResult.dr_lanternAtlas_frag_drColor;
}
struct dr_lanternAtlas_frag_FragmentOutput {
    dr_lanternAtlas_frag_drColor: vec4<f32>,
}

var<private> dr_lanternAtlas_frag_vMapUv_1: vec2<f32>;
var<private> dr_lanternAtlas_frag_vLayer_1: f32;
var<private> dr_lanternAtlas_frag_drColor: vec4<f32>;



fn dr_lanternAtlas_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    var layerCell: vec2<f32>;
    var local: vec2<f32>;
    var townTexel: vec4<f32>;

    let _e5 = dr_lanternAtlas_frag_vLayer_1;
    let _e11 = dr_lanternAtlas_frag_vLayer_1;
    layerCell = vec2<f32>((_e5 - (floor((_e5 / 8f)) * 8f)), floor((_e11 / 8f)));
    let _e17 = dr_lanternAtlas_frag_vMapUv_1;
    local = clamp(fract(_e17), vec2(0.002f), vec2(0.998f));
    let _e25 = layerCell;
    let _e26 = local;
    let _e31 = dr_lanternAtlas_frag_vMapUv_1;
    let _e32 = dpdx(_e31);
    let _e36 = dr_lanternAtlas_frag_vMapUv_1;
    let _e37 = dpdy(_e36);
    let _e41 = textureSampleGrad(drTex0, drSampler0, ((_e25 + _e26) / vec2(8f)), (_e32 / vec2(8f)), (_e37 / vec2(8f)));
    townTexel = _e41;
    let _e43 = townTexel;
    dr_lanternAtlas_frag_drColor = _e43;
    return;
}

fn dr_lanternAtlas_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vMapUv: vec2<f32>, vLayer: f32) -> dr_lanternAtlas_frag_FragmentOutput {
    dr_lanternAtlas_frag_vMapUv_1 = vMapUv;
    dr_lanternAtlas_frag_vLayer_1 = vLayer;
    dr_lanternAtlas_frag_main_1(drTex0, drSampler0);
    let _e15 = dr_lanternAtlas_frag_drColor;
    return dr_lanternAtlas_frag_FragmentOutput(_e15);
}
`};var Qe=new Map;function $e(e){let _=Qe.get(e);if(_!==void 0)return _;let n=2166136261;for(let r=0;r<e.length;r++)e.charCodeAt(r)!==13&&(n=Math.imul(n^e.charCodeAt(r),16777619));return _=(n>>>0).toString(36),Qe.set(e,_),_}function Je(e,_){return[$e(e.vertexShader),$e(e.fragmentShader),...Object.entries(e.defines??{}).sort(([n],[r])=>n.localeCompare(r)).flat(),..._?.isInstancedMesh&&e.vertexShader.includes("USE_INSTANCING")?["instanced"]:[]].join(".")}var x=Uint8Array,I=Uint16Array,b_=Int32Array,e_=new x([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),__=new x([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),S_=new x([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),n_=function(e,_){for(var n=new I(31),r=0;r<31;++r)n[r]=_+=1<<e[r-1];for(var t=new b_(n[30]),r=1;r<30;++r)for(var l=n[r];l<n[r+1];++l)t[l]=l-n[r]<<5|r;return{b:n,r:t}},r_=n_(e_,2),t_=r_.b,k_=r_.r;t_[28]=258,k_[258]=28;var a_=n_(__,0),M_=a_.b,j_=a_.r,we=new I(32768);for(i=0;i<32768;++i)A=(i&43690)>>1|(i&21845)<<1,A=(A&52428)>>2|(A&13107)<<2,A=(A&61680)>>4|(A&3855)<<4,we[i]=((A&65280)>>8|(A&255)<<8)>>1;var A,i,O=(function(e,_,n){for(var r=e.length,t=0,l=new I(_);t<r;++t)e[t]&&++l[e[t]-1];var d=new I(_);for(t=1;t<_;++t)d[t]=d[t-1]+l[t-1]<<1;var o;if(n){o=new I(1<<_);var v=15-_;for(t=0;t<r;++t)if(e[t])for(var c=t<<4|e[t],f=_-e[t],a=d[e[t]-1]++<<f,g=a|(1<<f)-1;a<=g;++a)o[we[a]>>v]=c}else for(o=new I(r),t=0;t<r;++t)e[t]&&(o[t]=we[d[e[t]-1]++]>>15-e[t]);return o}),H=new x(288);for(i=0;i<144;++i)H[i]=8;var i;for(i=144;i<256;++i)H[i]=9;var i;for(i=256;i<280;++i)H[i]=7;var i;for(i=280;i<288;++i)H[i]=8;var i,l_=new x(32);for(i=0;i<32;++i)l_[i]=5;var i;var A_=O(H,9,1);var C_=O(l_,5,1),xe=function(e){for(var _=e[0],n=1;n<e.length;++n)e[n]>_&&(_=e[n]);return _},S=function(e,_,n){var r=_/8|0;return(e[r]|e[r+1]<<8)>>(_&7)&n},ye=function(e,_){var n=_/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(_&7)},z_=function(e){return(e+7)/8|0},P_=function(e,_,n){return(_==null||_<0)&&(_=0),(n==null||n>e.length)&&(n=e.length),new x(e.subarray(_,n))};var R_=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],k=function(e,_,n){var r=new Error(_||R_[e]);if(r.code=e,Error.captureStackTrace&&Error.captureStackTrace(r,k),!n)throw r;return r},T_=function(e,_,n,r){var t=e.length,l=r?r.length:0;if(!t||_.f&&!_.l)return n||new x(0);var d=!n,o=d||_.i!=2,v=_.i;d&&(n=new x(t*3));var c=function(Te){var Le=n.length;if(Te>Le){var Fe=new x(Math.max(Le*2,Te));Fe.set(n),n=Fe}},f=_.f||0,a=_.p||0,g=_.b||0,u=_.l,M=_.d,s=_.m,w=_.n,C=t*8;do{if(!u){f=S(e,a,1);var z=S(e,a+1,3);if(a+=3,z)if(z==1)u=A_,M=C_,s=9,w=5;else if(z==2){var R=S(e,a,31)+257,T=S(e,a+10,15)+4,ke=R+S(e,a+5,31)+1;a+=14;for(var G=new x(ke),_e=new x(19),y=0;y<T;++y)_e[S_[y]]=S(e,a+y*3,7);a+=T*3;for(var Me=xe(_e),s_=(1<<Me)-1,u_=O(_e,Me,1),y=0;y<ke;){var Ae=u_[S(e,a,s_)];a+=Ae&15;var p=Ae>>4;if(p<16)G[y++]=p;else{var L=0,j=0;for(p==16?(j=3+S(e,a,3),a+=2,L=G[y-1]):p==17?(j=3+S(e,a,7),a+=3):p==18&&(j=11+S(e,a,127),a+=7);j--;)G[y++]=L}}var Ce=G.subarray(0,R),P=G.subarray(R);s=xe(Ce),w=xe(P),u=O(Ce,s,1),M=O(P,w,1)}else k(1);else{var p=z_(a)+4,h=e[p-4]|e[p-3]<<8,b=p+h;if(b>t){v&&k(0);break}o&&c(g+h),n.set(e.subarray(p,b),g),_.b=g+=h,_.p=a=b*8,_.f=f;continue}if(a>C){v&&k(0);break}}o&&c(g+131072);for(var p_=(1<<s)-1,m_=(1<<w)-1,ne=a;;ne=a){var L=u[ye(e,a)&p_],F=L>>4;if(a+=L&15,a>C){v&&k(0);break}if(L||k(2),F<256)n[g++]=F;else if(F==256){ne=a,u=null;break}else{var ze=F-254;if(F>264){var y=F-257,N=e_[y];ze=S(e,a,(1<<N)-1)+t_[y],a+=N}var re=M[ye(e,a)&m_],te=re>>4;re||k(3),a+=re&15;var P=M_[te];if(te>3){var N=__[te];P+=ye(e,a)&(1<<N)-1,a+=N}if(a>C){v&&k(0);break}o&&c(g+131072);var Pe=g+ze;if(g<P){var Re=l-P,x_=Math.min(P,Pe);for(Re+g<0&&k(3);g<x_;++g)n[g]=r[Re+g]}for(;g<Pe;++g)n[g]=n[g-P]}}_.l=u,_.p=ne,_.b=g,_.f=f,u&&(f=1,_.m=s,_.d=M,_.n=w)}while(!f);return g!=n.length&&d?P_(n,0,g):n.subarray(0,g)};var L_=new x(0);var F_=function(e){(e[0]!=31||e[1]!=139||e[2]!=8)&&k(6,"invalid gzip data");var _=e[3],n=10;_&4&&(n+=(e[10]|e[11]<<8)+2);for(var r=(_>>3&1)+(_>>4&1);r>0;r-=!e[n++]);return n+(_&2)},D_=function(e){var _=e.length;return(e[_-4]|e[_-3]<<8|e[_-2]<<16|e[_-1]<<24)>>>0};function f_(e,_){var n=F_(e);return n+8>e.length&&k(6,"invalid gzip data"),T_(e.subarray(n,-8),{i:2},_&&_.out||new x(D_(e)),_&&_.dictionary)}var U_=typeof TextDecoder<"u"&&new TextDecoder,E_=0;try{U_.decode(L_,{stream:!0}),E_=1}catch{}function q(e,_,n){let r=V(4,3),l=V(_.mod(4),E(2).sub(_.div(4).floor())).add(n.fract().clamp(.003,.997)).div(r);return X(e,l).grad(n.dFdx().div(r),n.dFdy().div(r)).rgb}function v_(e){let{pigment:_,relief:n,layer:r,wet:t,axisAligned:l}=e.userData.valeInterior,d=r==="architecture",o=d?D("aMat","float").add(.5).floor():E(r),v=o.equal(0).select(4,o),c=Y.div(d?3.8:4),f,a,g;if(l){let M=ie.abs(),s=M.y.greaterThan(.5),w=M.x.greaterThan(.5),C=s.select(c.xz,w.select(c.zy,c.xy)),z=s.select(v,o);f=q(_,z,C);let p=q(n,z,C),h=p.r.sub(.5),b=p.g.sub(.5);a=s.select(m(h,0,b),w.select(m(0,b,h),m(h,b,0))),g=p.b}else{let M=ie.abs().pow(5),s=M.div(M.dot(m(1))),w=T=>[q(T,o,c.zy),q(T,v,c.xz),q(T,o,c.xy)],[C,z,p]=w(_);f=C.mul(s.x).add(z.mul(s.y)).add(p.mul(s.z));let[h,b,R]=w(n);a=m(0,h.g.sub(.5),h.r.sub(.5)).mul(s.x).add(m(b.r.sub(.5),0,b.g.sub(.5)).mul(s.y)).add(m(R.r.sub(.5),R.g.sub(.5),0).mul(s.z)),g=h.b.mul(s.x).add(b.b.mul(s.y)).add(R.b.mul(s.z))}let u=new We({side:e.side});return u.name="Vale indoor "+r,u.color=e.color,u.colorNode=Be.mul(f),u.normalNode=je.add(U.mul(W(a,0)).xyz.mul(1.7)).normalize(),u.roughnessNode=g.mul(t?.5:1).clamp(.14,1),d&&(u.metalnessNode=o.equal(2).select(1,o.equal(7).select(.6,0)),u.emissiveNode=o.equal(6).select(f.mul(m(.7,.49,.28)),m(0))),u}var J=new Map,d_=new Map,V_=new Set(["linear","ext","avatar","extended","hand"]);function an(e,decode){if(!V_.has(e))return Promise.resolve(!1);if(!J.has(e)){let _=async()=>{let n=await fetch(new URL(`${e}-wgsl.json.gz`,import.meta.url));if(!n.ok)throw Error(`Native spell programs ${e}: HTTP ${n.status}`);let r=decode?null:new Uint8Array(await n.arrayBuffer()),{programs:t,stages:l}=decode?await decode(n):JSON.parse(new TextDecoder().decode(r[0]===31&&r[1]===139?f_(r):r));for(let[d,[o,v]]of Object.entries(t))d_.set(d,{name:"spell",vertex:l[o],fragment:l[v]});return!0};J.set(e,_().catch(n=>{throw J.delete(e),n}))}return J.get(e)}var o_=new WeakMap,W_=B((e,_)=>{let n=_.object.instanceMatrix,r=o_.get(n);r||(r=new Ee(n.array,16),o_.set(n,r));let t=[0,4,8,12].map(l=>fe(r,"vec4",16,l));return t[0].onObjectUpdate(()=>{r.version=n.version}),ve(...t)}),i_={modelMatrix:oe,viewMatrix:U,modelViewMatrix:He,normalMatrix:Oe,projectionMatrix:Z,cameraPosition:K,drViewportSize:se},he=new WeakMap,g_=new De(new Uint8Array([0,0,0,0]),1,1);g_.needsUpdate=!0;var I_=new Ue(1,1),c_=ue(`fn foliageDepth(p:vec3f,root:f32,flat:f32,eye:vec3f,view:mat4x4f,proj:mat4x4f)->f32 {
  var hit=p;
  if(flat>.5 && eye.y>p.y+.02) {
    let y=root+.004+max(p.y-root,0.)*.03;
    hit=eye+(p-eye)*((eye.y-y)/(eye.y-p.y));
  }
  let clip=proj*view*vec4f(hit,1.);
  return clamp(clip.z/clip.w,0.,1.);
}`),be=class extends ae{setupPosition(_){this.useSourceSkin&&_.object.isSkinnedMesh&&super.setupPosition(_)}};function ee(e){return he.has(e)||he.set(e,ue(e.wgsl)),he.get(e)}function Se(e,_,n){let r={};for(let t of e.uniforms){let l="arg_"+t.name;if(n?.[t.name]){r[l]=n[t.name];continue}if(t.name==="instanceMatrix"){r[l]=W_();continue}if(i_[t.name]){r[l]=i_[t.name];continue}let d=_.uniforms[t.name];if(!d){let v={float:E,int:Ge,vec2:V,vec3:m,vec4:W,mat3:Ne,mat4:ve}[t.type](0);if(!t.count)r[l]=v;else for(let c=0;c<t.count;c++)r[`${l}_${c}`]=v;continue}let o=v=>Q(v(),v()?.isColor?"color":t.type).onRenderUpdate(v);if(!t.count)r[l]=o(()=>d.value);else for(let v=0;v<t.count;v++)r[`${l}_${v}`]=o(()=>d.value[v])}for(let[t,l]of e.textures.entries()){let d=_.uniforms[l.name],o=l.depth?I_:g_,v=X(d.value??o),c=l.type==="sampler2DShadow",f=(c?v.compare(0):l.loadOnly?v:v.gather(0)).onRenderUpdate(()=>d.value??o);r[`drTex${t}`]=f,l.loadOnly||(r[`drSampler${t}`]=c?Ze(f):f)}return r}function ln(e,_){if(e.userData.lanternAtlas&&e.map){let t=new ae({side:e.side,vertexColors:e.vertexColors});t.name="LanternTown atlas";let l=Se(me,{uniforms:{map:{value:e.map}}}),d=ee(me)({...l,in_vMapUv:D("uv","vec2"),in_vLayer:D("aLayer","float")});return t.colorNode=W(Q(e.color),1).mul(d),t.opacityNode=Ke("opacity","float",e),t}if(e.userData.valeInterior)return v_(e);if(e.userData.valeBladeTime)return G_(e);if(!e.isShaderMaterial)return;let n=Je(e,_),r=Xe[n]??d_.get(n);if(r)return N_(r,e)}function G_(e){let _=new Ve({side:e.side}),n=$("vec3","valeGrassPigment"),r=$("float","valeGrassRootY"),t=e.userData.valeBladeTime,l=Q(t.value).onRenderUpdate(()=>t.value);return _.name="Vale meadow blades",_.positionNode=B(()=>{let d=ge.sub(de).toVar("valeGrassRoot");r.assign(oe.mul(W(d,1)).y);let o=ee(pe)({in_position:de,in_rootPosition:d,arg_uTime:l}).toVar("valeGrassPose");return n.assign(le(pe.outputs[0].read,"vec3")),o.xyz})(),_.colorNode=n,_.normalNode=Ye(m(.1,.98,.14).normalize()),_.depthNode=c_({p:Y,root:r,flat:E(1),eye:K,view:U,proj:Z}),_}function N_(e,_,n){let{vertex:r,fragment:t}=e,l=new be;l.useSourceSkin=r.inputs.some(f=>f.name==="drSkinnedPosition"),l.name="Dungeon "+e.name;let d=Se(r,_,n),o=Se(t,_,n);for(let f of r.inputs){let a={drSkinnedPosition:ge,drSkinnedNormal:qe}[f.name];d["in_"+f.name]=f.name==="instanceColor"?B((g,u)=>fe(u.object.instanceColor,"vec3"))():a??D(f.name,f.type)}let v=new Map(r.outputs.map(f=>[f.name,$(f.type,"drV_"+f.name)])),c=new Map(v);c.set("drWindowXY",V(ce.x,se.y.sub(ce.y))),c.set("drFront",Ie.select(1,0));for(let f of t.inputs)o["in_"+f.name]=c.get(f.name);return l.vertexNode=B(()=>{let f=ee(r)(d).toVar("drClip");for(let a of r.outputs)v.get(a.name).assign(le(a.read,a.type));return f})(),l.fragmentNode=ee(t)(o),e.groundDepth&&(l.depthNode=c_({p:v.get("vWorld"),root:v.get("vRootY"),flat:v.get("vFlat"),eye:K,view:U,proj:Z})),l}function fn(e,_){for(let n of["transparent","depthTest","depthWrite","depthFunc","colorWrite","side","forceSinglePass","blending","blendSrc","blendDst","blendEquation","blendSrcAlpha","blendDstAlpha","blendEquationAlpha","polygonOffset","polygonOffsetFactor","polygonOffsetUnits","toneMapped","fog","visible"])e[n]=_[n]}export{f_ as a,an as b,Se as c,ln as d,N_ as e,fn as f};
