import{y as B}from"./shared-xart4m67.mjs";var pt=B.ACESFilmicToneMapping;var ct=B.AlwaysDepth;var Ee=B.Color;var Ue=B.DepthTexture;var Se=B.DirectionalLight;var dt=B.Group;var ye=B.HalfFloatType,_t=B.HemisphereLight;var ft=B.LinearFilter;var xt=B.Material;var Oe=B.NearestFilter;var ut=B.PointLight;var mt=B.RedFormat;var Te=B.RenderTarget;var gt=B.Scene;var vt=B.SpotLight;var ht=B.Vector2;import{y as w}from"./shared-xart4m67.mjs";var St=w.Color;var yt=w.DirectionalLight;var Tt=w.DoubleSide;var Ve=w.Float32BufferAttribute;var wt=w.HalfFloatType;var Mt=w.InstancedBufferAttribute,we=w.InstancedBufferGeometry,Nt=w.InstancedInterleavedBuffer,bt=w.InstancedMesh;var Ct=w.InterleavedBufferAttribute;var Dt=w.LessEqualCompare;var ae=w.Matrix4;var Me=w.Mesh;var Ne=w.MeshBasicNodeMaterial;var We=w.MeshLambertNodeMaterial;var Rt=w.MeshStandardMaterial,$=w.MeshStandardNodeMaterial;var Pt=w.NearestFilter;var de=w.NodeMaterial;var Ft=w.NodeUtils;var Bt=w.PMREMGenerator;var At=w.PhysicalLightingModel;var qe=w.QuadMesh;var He=w.RGFormat;var Gt=w.RedFormat;var je=w.RenderPipeline;var Xe=w.ShadowNode;var kt=w.SpotLight;var Lt=w.StreamDrawUsage;var zt=w.UnsignedByteType;var It=w.Vector2,j=w.Vector3;var Et=w.WebGPURenderer;import{s as g}from"./shared-xart4m67.mjs";var X=g.Fn;var se=g.abs;var C=g.attribute;var Ut=g.bitangentView;var Z=g.cameraPosition,ee=g.cameraProjectionMatrix;var O=g.cameraViewMatrix;var Ot=g.clamp;var Vt=g.convert;var P=g.diffuseColor;var V=g.dot;var Wt=g.emissive;var L=g.float;var Ze=g.getViewPosition;var Ke=g.ivec2;var qt=g.materialColor;var Ht=g.materialEmissive;var K=g.max;var jt=g.metalness;var D=g.mix;var be=g.modelWorldMatrix;var Qe=g.mrt;var ie=g.normalGeometry;var Xt=g.normalMap,W=g.normalView,Zt=g.normalViewGeometry,Kt=g.normalWorld,q=g.normalWorldGeometry;var _e=g.output,Ce=g.outputStruct;var Qt=g.perspectiveDepthToViewZ;var z=g.positionGeometry,le=g.positionLocal;var De=g.positionViewDirection,F=g.positionWorld;var fe=g.reference;var Yt=g.renderOutput;var Ye=g.roughness;var Jt=g.rtt;var pe=g.screenCoordinate;var $t=g.screenSize;var R=g.smoothstep;var y=g.texture;var xe=g.textureLoad,er=g.textureSize;var Q=g.transformNormalToView;var v=g.uniform;var I=g.uv;var H=g.varying,Re=g.varyingProperty,U=g.vec2,h=g.vec3,M=g.vec4;var tr=g.velocity;var T=g.wgslFn;import{a as rr}from"./shared-edpikr7c.mjs";var Pr=T(`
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
}`),Fr=T(`
fn particleTint(a:vec4f,b:vec4f,c:vec4f,d:vec4f,clock:f32,view:mat4x4f)->vec4f {
  let age=clock-a.w;
  let travel=select(age,(1.-exp(-d.z*age))/max(d.z,0.0001),d.z>0.0001);
  let pos=a.xyz+b.xyz*travel-vec3f(0.,0.5*d.y*age*age,0.);
  let near=smoothstep(1.,4.,-(view*vec4f(pos,1.)).z);
  return vec4f(min(c.rgb,vec3f(2.5)),c.a*(1.-smoothstep(0.55,1.,age/max(b.w,0.0001)))*near);
}`),Br=T(`
fn shadeParticle(corner:vec2f, shape:f32, color:vec4f)->vec4f {
  let radius=length(corner);
  let spark=step(0.5,shape);
  let facet=mix(radius,abs(corner.x)+abs(corner.y),0.72);
  let alpha=mix(pow(max(0.,1.-radius),2.),1.-smoothstep(0.25,1.,facet),spark)*color.a;
  if(alpha<0.002){discard;}
  let core=(1.-smoothstep(0.06,0.38,facet))*spark;
  let peak=max(max(color.r,color.g),color.b);
  return vec4f(mix(color.rgb,vec3f(peak),0.18*core),alpha);
}`);function or(o){let e=new Ne({name:"Dungeon particles",transparent:!0,depthWrite:!1,blending:o.blending}),t=C("aA","vec4"),n=C("aB","vec4"),r=C("aD","vec4"),l=C("aE","vec2"),a=v(0).onRenderUpdate(()=>o.uniforms.uTime.value),s=U(z.xy);e.vertexNode=Pr({corner:s,a:t,b:n,d:r,e:l,visible:C("aVisible","float"),clock:a,view:O,projection:ee});let i=H(M(Fr({a:t,b:n,c:C("aC","vec4"),d:r,clock:a,view:O})));return e.fragmentNode=Br({corner:H(s.mul(2)),shape:H(l.y),color:i}),e}var Ar={DirectionalLight:Se,HemisphereLight:_t,PointLight:ut,SpotLight:vt},Gr=new Se().shadow.updateMatrices,nr=new WeakSet;function ar(o,e,t=!0){e.matrixWorld.determinantAffine||(e.matrixWorld.determinantAffine=e.matrixWorld.determinant);let n=o.library;if(e.isLight&&!n.getLightNodeClass(e.constructor)){let r=Ar[e.type];r&&n.addLight(n.getLightNodeClass(r),e.constructor)}e.isSpotLight&&e.castShadow&&!e.shadow.autoUpdate&&!nr.has(e.shadow)&&(e.shadow.needsUpdate=!0,t&&nr.add(e.shadow)),e.isDirectionalLight&&e.castShadow&&!(e instanceof Se)&&!Object.hasOwn(e.shadow,"updateMatrices")&&(e.shadow.updateMatrices=Gr)}var sr={default:0,stone:1,ghost:2,ghost_water:3,ghost_fire:4};var ue={veil:1,rime:2,phased:3,calcify:4,frozen:5,petrified:6};var ir=h(.2126,.7152,.0722),Pe=se(V(Zt,De)),Je=class extends At{direct(e,t){super.direct(e,t);let{skinWrap:n}=t.material;if(!n)return;let r=V(W,e.lightDirection),l=K(0,r.add(.38).div(1.38)).sub(K(0,r));e.reflectedLight.directDiffuse.addAssign(e.lightColor.mul(P.rgb).mul(h(.18,.065,.034)).mul(n).mul(l));let{strands:a,weave:s}=t.material;if(a){let i=De.add(e.lightDirection).normalize(),p=V(Ut,i).clamp(-1,1),d=p.mul(p).oneMinus().pow(16).mul(a).mul(.23),c=V(i,W).abs().oneMinus().pow(2).mul(s).mul(.12),x=r.add(.14).clamp();e.reflectedLight.directSpecular.addAssign(e.lightColor.mul(x).mul(P.rgb.mul(c).add(d)));let f=V(e.lightDirection,De).negate().clamp().pow(3);e.reflectedLight.directDiffuse.addAssign(e.lightColor.mul(h(.18,.041,.017)).mul(n).mul(f))}}indirect(e){super.indirect(e);let{directDiffuse:t,directSpecular:n,indirectDiffuse:r}=e.context.reflectedLight,l=R(-.75,.8,q.y),a=D(e.material.groundTint,h(.31,.34,.39),l);if(r.addAssign(P.rgb.mul(a)),t.mulAssign(.91),n.addAssign(t.mul(R(.04,.64,Pe).oneMinus()).mul(e.material.fuzz)),e.material.glaze){let s=Pe.clamp().oneMinus(),{glaze:i,weave:p,strands:d,skinWrap:c}=e.material,x=P.rgb.mul(p).mul(.045).add(i.mul(.31)).add(d.mul(.15)),f=D(h(.48,.25,.12),h(.59,.83,1),l),u=R(.12,.92,W.x.mul(.38).add(W.y).add(.43)).mul(.58).add(.18).mul(s.pow(1.35).add(.18));n.addAssign(f.mul(u).mul(x)),r.addAssign(P.rgb.mul(h(.33,.135,.074)).mul(c).mul(s.add(.4)))}}},$e=class extends ${isPaintedActor=!0;setupLightingModel(){return new Je}setupDiffuseColor(e){super.setupDiffuseColor(e);let n=this.surface.y.equal(ue.frozen).select(h(.54,.76,.9),h(.31,.31,.31));if(P.rgb.assign(D(P.rgb,n,this.cover)),this.weave){let r=P.rgb.clamp();P.rgb.mulAssign(D(h(1),r.pow(.16),this.weave))}}};function lr(o,e=!1){let t=new $e({vertexColors:o.vertexColors,alphaHash:o.alphaHash,map:o.map});t.color=o.color,t.emissive=o.emissive,t.opacityNode=fe("opacity","float",o);let n=o.userData.paintedActor,r=t.surface=v(n.surface);t.groundTint=v(n.ground);let l=t.cover=r.y.greaterThanEqual(ue.frozen).select(r.z,0),a=I().clamp(0,.99999).mul(U(4,8)).floor(),s=a.x.add(L(7).sub(a.y).mul(4)),i=s.equal(9),p=s.equal(12),d=s.equal(20).or(s.equal(23)),c=s.equal(11).or(s.equal(17)).or(s.equal(22)).or(s.equal(25)).or(s.equal(26)),x=s.equal(18).or(s.equal(24)).or(s.equal(0).and(P.r.greaterThan(.25)).and(P.g.lessThan(P.r.mul(.73)))),f=R(.07,.61,V(P.rgb,ir)).mul(.15),_=i.select(e?.82:.65,p.select(e?.68:.5,o.metalness));if(t.metalnessNode=r.x.equal(sr.stone).select(0,_.mul(l.oneMinus())),t.fuzz=c.select(.29,d.select(.16,0)).mul(l.oneMinus()),e){if(n.hair){let b=v(n.hair),G=R(b.w.sub(.045),b.w.add(.11),z.y).oneMinus();t.positionNode=le.add(b.xyz.mul(d.select(G,0)))}t.glaze=i.or(p).select(1,0).mul(l.oneMinus()),t.strands=d.select(1,0).mul(l.oneMinus()),t.weave=c.select(1,0).mul(l.oneMinus()),t.skinWrap=x.select(1,0).mul(l.oneMinus())}let u=i.or(p).select(p.select(.61,.49).sub(f),s.equal(10).select(.64,s.equal(14).select(.85,c.select(.86,d.select(.46,x.select(.54,.78))))));if(o.normalMap){let b=y(o.normalMap,I()),G=r.y.greaterThanEqual(ue.calcify).select(r.z.mul(.85).oneMinus(),1),k=e?b.a.mul(1.1).add(.45):b.a.mul(.6).add(.7);t.colorNode=qt.mul(M(h(k),1)),t.normalNode=Xt(h(b.rg,1),U(e?G.mul(1.5):G)),t.skinWrap=x.select(e?G.mul(1.6):G,0),u=u.add(b.b).sub(.5).clamp(.28,.98)}e&&(u=i.or(p).select(u.mul(.78).max(.22),u)),t.roughnessNode=D(u,r.y.equal(ue.frozen).select(.17,.97),l),t.emissiveNode=Ht.add(v(n.rim).mul(Pe.clamp().oneMinus().pow(3)));let m=v(.55).onRenderUpdate(()=>o.userData.contour.value),N=R(.035,.28,Pe).oneMinus().mul(m).mul(.82),S=D(_e.rgb,P.rgb.mul(.16),N),A=v(100).onRenderUpdate(()=>n.bodyCeiling.value);return t.outputNode=M(S.mul(A.div(K(.001,V(S,ir))).min(1)),_e.a),t}var me={sun:{uniforms:{uTime:"float",uEnvMode:"float",uFlash:"float",uCloudSpeed:"float",uFlashDir:"vec3",uZen:"vec3",uCloudThin:"vec3",uCloudThick:"vec3",uGround:"vec3",uDeck:"vec4",uRidge:"vec4",uSunDir:"vec3",uHor:"vec3",uHorAway:"vec3",uGlow:"vec3"},wgsl:`fn gwSkyShade(dir:vec3f, noiseTex: texture_2d<f32>, noiseSampler: sampler, uTime: f32, uEnvMode: f32, uFlash: f32, uCloudSpeed: f32, uFlashDir: vec3f, uZen: vec3f, uCloudThin: vec3f, uCloudThick: vec3f, uGround: vec3f, uDeck: vec4f, uRidge: vec4f, uSunDir: vec3f, uHor: vec3f, uHorAway: vec3f, uGlow: vec3f) -> vec4f {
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

`}};var Lr=T(me.sun.wgsl),zr=T(me.moon.wgsl);function Ir(o){let e=o.defines.GW_MOON!==void 0,t=e?me.moon:me.sun,n=e?zr:Lr,r=new Ne({side:o.side,depthWrite:!1,fog:!1,toneMapped:!1}),l=O.mul(M(z,0)),a=ee.mul(M(l.xyz,1));r.vertexNode=M(a.xy,a.w,a.w);let s=y(o.uniforms.tNoise.value),i={dir:H(z),noiseTex:s,noiseSampler:s};for(let[p,d]of Object.entries(t.uniforms)){let c=o.uniforms[p];i[p]=v(c.value,c.value?.isColor?"color":d).onRenderUpdate(()=>c.value)}return r.fragmentNode=n(i),r}function pr(o){let e=new $;for(let t of["name","side","vertexColors","transparent","alphaTest","alphaHash","opacity","blending","depthTest","depthWrite","colorWrite","fog","metalness","roughness"])e[t]=o[t];return e.color=o.color,e}function Er(o,e,t,n){let r=pr(o),l=v(e.gwBasis.value,"mat3"),a=e.gwMapP.value.y>.5?F:z,s=a.mul(l).mul(e.gwMapP.value.x),i=se(ie.mul(l)).pow(8),p=i.div(K(V(i,h(1)),1e-5)),c=(k=>y(k,s.zy).mul(p.x).add(y(k,s.xz).mul(p.y)).add(y(k,s.xy).mul(p.z)))(e.gwT0.value),x=e.gwT1.value,f=y(x,s.zy),_=y(x,s.xz),u=y(x,s.xy),m=f.mul(p.x).add(_.mul(p.y)).add(u.mul(p.z));if(t&&e.gwMapP.value.y>.5&&e.gwMapP.value.w>0){let k=(he,Ie)=>{let ce=he.rg.mul(2).sub(1);if(!n)return ce;let Rr=y(n,Ie.mul(1.45)).rg.mul(2).sub(1);return ce.add(Rr.mul(.48))},te=k(f,a.zy),re=k(_,a.xz),oe=k(u,a.xy),ze=h(0,te.y,te.x).mul(p.x).add(h(re.x,0,re.y).mul(p.y)).add(h(oe,0).mul(p.z)),ve=l.mul(ze),E=q,ne=ve.sub(E.mul(V(E,ve)));r.normalNode=Q(E.add(ne.mul(Math.min(1.6,e.gwMapP.value.w*1.25))).normalize())}let N=v(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),S=Ot(N.mul(e.gwWetB.value.x).mul(D(e.gwWetA.value.z,1,R(.1,.8,q.y))),0,1),A=v(o.color),b=o.defines?.GW_PAINT!==void 0,G=b||o.defines?.GW_EMBER!==void 0?v(0):m.a;return r.colorNode=c.rgb.mul(b?D(h(1),A,m.a):D(A,h(1),G.mul(e.gwOpt.value.x).clamp())).mul(S.mul(e.gwWetA.value.x).mul(G.oneMinus()).oneMinus()),r.roughnessNode=m.b.mul(o.roughness).mul(D(1,e.gwWetA.value.y,S)).clamp(.045,1),r.metalnessNode=G.mul(o.metalness).clamp(),r.aoNode=D(1,c.a,e.gwFx.value.z),o.defines?.GW_EMBER!==void 0&&(r.emissiveNode=h(1,.28,.04).mul(m.a).mul(e.gwFx.value.w)),r}function Ur(o,e,t){let n=pr(o),r=F.xz,l=v(e.gwMaskRect.value),a=y(e.gwMask.value,r.sub(l.xy).mul(l.zw).clamp()),s=e.gwTiles.value,i=r.mul(s.x),p=U(r.x.mul(.966).add(r.y.mul(.259)),r.y.mul(.966).sub(r.x.mul(.259))).mul(s.z),d=U(r.x.mul(.6).add(r.y.mul(.8)),r.y.mul(.6).sub(r.x.mul(.8))).mul(s.w),c=y(e.gwMud0.value,i),x=y(e.gwPav0.value,p),f=y(e.gwTurf0.value,d),_=R(.3,.44,a.r.add(x.a.sub(.5).mul(.46))).mul(R(.02,.14,a.r)),u=R(.36,.6,a.g.add(f.a.sub(.7).mul(.45))),m=D(u,x.a.oneMinus().mul(a.g).mul(.85),_),N=(te,re,oe)=>D(D(te,re,_),oe,m),S=N(y(e.gwMud1.value,i),y(e.gwPav1.value,p),y(e.gwTurf1.value,d)),A=v(e.gwWet.value).onRenderUpdate(()=>e.gwWet.value),b=R(.5,.78,a.b).mul(A);n.colorNode=N(c.rgb,x.rgb,f.rgb).mul(b.mul(.45).oneMinus()),n.roughnessNode=D(S.b,.07,b).clamp(.045,1);let G=S.rg.mul(2).sub(1),k=t?G.add(y(t,r.mul(1.45)).rg.mul(2).sub(1).mul(.48)):G;return n.normalNode=Q(Kt.add(h(k.x,0,k.y).mul(b.oneMinus())).normalize()),n.aoNode=N(c.a,x.a,f.a),n}function cr(o,e,t=!1,n){if(o.userData.paintedActor)return lr(o,t);if(o.name==="gw_sky"||o.name==="gw_sky_env")return Ir(o);if(o.name==="gw_ground"&&e.userData.gw?.uniforms)return Ur(o,e.userData.gw.uniforms,n);let r=o.userData.gw?.uniforms;if(r?.gwT0&&r.gwT1)return Er(o,r,t,n)}import{b as dr,c as Y,d as _r,f as fr}from"./shared-2ie47ag3.mjs";var J={Paint:{uniforms:[{name:"wardReady",type:"float"},{name:"roadReady",type:"float"},{name:"cameraPosition",type:"vec3"}],textures:[{name:"wardSurface",type:"sampler2D"},{name:"soilNoise",type:"sampler2D"},{name:"roadPigment",type:"sampler2D"}],inputs:[{name:"soilP",type:"vec3"},{name:"soilN",type:"vec3"},{name:"fieldTint",type:"vec3"},{name:"cover",type:"vec4"},{name:"habitat",type:"vec4"}],outputs:[],wgsl:`fn dr_steppePaint_frag(arg_wardReady: f32, arg_roadReady: f32, arg_cameraPosition: vec3f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, in_soilP: vec3f, in_soilN: vec3f, in_fieldTint: vec3f, in_cover: vec4f, in_habitat: vec4f) -> vec4f {
dr_steppePaint_frag_global = dr_steppePaint_frag_DrInputs(arg_wardReady, arg_roadReady, arg_cameraPosition);
let drResult = dr_steppePaint_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, in_soilP, in_soilN, in_fieldTint, in_cover, in_habitat);
return drResult.dr_steppePaint_frag_drColor;
}
struct dr_steppePaint_frag_DrInputs {
    wardReady: f32,
    roadReady: f32,
    cameraPosition: vec3<f32>,
}

struct dr_steppePaint_frag_FragmentOutput {
    dr_steppePaint_frag_drColor: vec4<f32>,
}

const dr_steppePaint_frag_sod: vec2<f32> = vec2<f32>(0f, 1f);
const dr_steppePaint_frag_gravel: vec2<f32> = vec2(1f);
const dr_steppePaint_frag_silt: vec2<f32> = vec2(0f);
const dr_steppePaint_frag_chalk: vec2<f32> = vec2<f32>(1f, 0f);

var<private> dr_steppePaint_frag_soilP_1: vec3<f32>;
var<private> dr_steppePaint_frag_soilN_1: vec3<f32>;
var<private> dr_steppePaint_frag_fieldTint_1: vec3<f32>;
var<private> dr_steppePaint_frag_cover_1: vec4<f32>;
var<private> dr_steppePaint_frag_habitat_1: vec4<f32>;
var<private> dr_steppePaint_frag_drColor: vec4<f32>;
var<private> dr_steppePaint_frag_global: dr_steppePaint_frag_DrInputs;







fn dr_steppePaint_frag_wardUv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, cell: vec2<f32>, p: vec2<f32>) -> vec2<f32> {
    var cell_1: vec2<f32>;
    var p_1: vec2<f32>;

    cell_1 = cell;
    p_1 = p;
    let _e22 = cell_1;
    let _e26 = p_1;
    return (((_e22 + vec2(0.03125f)) + (fract(_e26) * 0.9375f)) * 0.5f);
}

fn dr_steppePaint_frag_wardPaint(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, cell_2: vec2<f32>, p_2: vec2<f32>) -> vec4<f32> {
    var cell_3: vec2<f32>;
    var p_3: vec2<f32>;

    cell_3 = cell_2;
    p_3 = p_2;
    let _e22 = cell_3;
    let _e23 = p_3;
    let _e24 = dr_steppePaint_frag_wardUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e22, _e23);
    let _e25 = p_3;
    let _e26 = dpdx(_e25);
    let _e29 = p_3;
    let _e30 = dpdy(_e29);
    let _e33 = textureSampleGrad(drTex0, drSampler0, _e24, (_e26 * 0.46875f), (_e30 * 0.46875f));
    return _e33;
}

fn dr_steppePaint_frag_soilWeights(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, patchNoise: vec4<f32>, grains: vec4<f32>) -> vec4<f32> {
    var patchNoise_1: vec4<f32>;
    var grains_1: vec4<f32>;
    var shoulder: f32;
    var tread: f32;
    var wheel: f32;
    var wet: f32;
    var bluff: f32;

    patchNoise_1 = patchNoise;
    grains_1 = grains;
    let _e26 = dr_steppePaint_frag_cover_1;
    let _e28 = patchNoise_1;
    let _e35 = grains_1;
    shoulder = ((_e26.x + ((_e28.y - 0.5f) * 0.92f)) + ((_e35.x - 0.5f) * 0.45f));
    let _e46 = shoulder;
    tread = (1f - smoothstep(0.91f, 2.54f, _e46));
    let _e53 = dr_steppePaint_frag_cover_1;
    let _e57 = grains_1;
    wheel = (1f - smoothstep(0.075f, 0.27f, abs(((_e53.x - 0.72f) + ((_e57.y - 0.5f) * 0.12f)))));
    let _e68 = wheel;
    let _e69 = tread;
    let _e72 = patchNoise_1;
    let _e78 = dr_steppePaint_frag_habitat_1;
    wheel = (_e68 * ((_e69 * (0.51f + (0.49f * _e72.x))) * (1f - (_e78.y * 0.74f))));
    let _e87 = dr_steppePaint_frag_habitat_1;
    let _e91 = patchNoise_1;
    let _e96 = grains_1;
    let _e101 = wheel;
    wet = smoothstep(0.09f, 0.94f, (_e87.x * (((0.55f + (0.79f * _e91.x)) + (0.27f * _e96.z)) + (0.22f * _e101))));
    let _e110 = dr_steppePaint_frag_soilN_1;
    let _e113 = grains_1;
    bluff = (1f - smoothstep(0.49f, 0.88f, (normalize(_e110).y + ((_e113.y - 0.5f) * 0.08f))));
    let _e123 = tread;
    let _e124 = wheel;
    let _e125 = wet;
    let _e126 = bluff;
    return vec4<f32>(_e123, _e124, _e125, _e126);
}

fn dr_steppePaint_frag_soilUv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) -> vec2<f32> {
    let _e22 = dr_steppePaint_frag_soilP_1;
    let _e24 = dr_steppePaint_frag_habitat_1;
    return (_e22.xz + ((_e24.zw - vec2(0.5f)) * 1.15f));
}

fn dr_steppePaint_frag_faceX(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) -> f32 {
    var a: vec2<f32>;

    let _e22 = dr_steppePaint_frag_soilN_1;
    a = pow(abs(_e22.xz), vec2(4f));
    let _e29 = a;
    let _e32 = a;
    let _e34 = a;
    return (_e29.x / max(0.0001f, (_e32.x + _e34.y)));
}

fn dr_steppePaint_frag_ashwindPaint(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) -> vec4<f32> {
    var p_4: vec2<f32>;
    var at: vec2<f32>;
    var patchNoise_2: vec4<f32>;
    var grains_2: vec4<f32>;
    var broad: vec4<f32>;
    var f: vec4<f32>;
    var camp: f32;
    var upland: f32;
    var crop: f32;
    var drill: f32;
    var straw: f32;
    var field: vec3<f32>;
    var grass: vec4<f32>;
    var path: vec4<f32>;
    var mud: vec4<f32> = vec4<f32>(0.065f, 0.054f, 0.038f, 0.51f);
    var rock: vec4<f32> = vec4<f32>(0.22f, 0.203f, 0.155f, 0.82f);
    var earth: vec4<f32>;
    var root: f32;
    var lane: f32;
    var imprint: f32;
    var ash: f32;

    let _e22 = dr_steppePaint_frag_soilP_1;
    p_4 = _e22.xz;
    let _e25 = dr_steppePaint_frag_soilUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    at = _e25;
    let _e27 = p_4;
    let _e31 = textureSample(drTex1, drSampler1, (_e27 / vec2(8f)));
    patchNoise_2 = _e31;
    let _e33 = p_4;
    let _e36 = textureSample(drTex1, drSampler1, (_e33 * 0.68f));
    grains_2 = _e36;
    let _e38 = p_4;
    let _e42 = textureSample(drTex1, drSampler1, (_e38 / vec2(32f)));
    broad = _e42;
    let _e44 = patchNoise_2;
    let _e45 = grains_2;
    let _e46 = dr_steppePaint_frag_soilWeights(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e44, _e45);
    f = _e46;
    let _e52 = dr_steppePaint_frag_cover_1;
    let _e54 = patchNoise_2;
    camp = (1f - smoothstep(-1.3f, 2.6f, (_e52.y + ((_e54.x - 0.5f) * 1.2f))));
    let _e66 = dr_steppePaint_frag_soilP_1;
    upland = smoothstep(3f, 8f, _e66.y);
    let _e70 = dr_steppePaint_frag_cover_1;
    let _e73 = dr_steppePaint_frag_habitat_1;
    crop = (_e70.z * (1f - _e73.y));
    let _e78 = p_4;
    let _e81 = p_4;
    let _e86 = patchNoise_2;
    let _e93 = broad;
    drill = (((_e78.x - (0.25f * _e81.y)) + (0.22f * (_e86.y - 0.5f))) + (0.55f * (_e93.x - 0.5f)));
    let _e103 = drill;
    let _e108 = grains_2;
    let _e118 = drill;
    let _e119 = fwidth(_e118);
    straw = (smoothstep(-0.55f, 0.7f, (cos((_e103 * 6.283f)) + (1.5f * (_e108.w - 0.5f)))) * (1f - smoothstep(0.16f, 0.46f, _e119)));
    let _e124 = dr_steppePaint_frag_fieldTint_1;
    let _e127 = broad;
    let _e134 = patchNoise_2;
    let _e141 = straw;
    let _e142 = crop;
    field = (((_e124 * (0.76f + (0.44f * _e127.y))) * (0.84f + (0.29f * _e134.x))) * mix(0.84f, 1.14f, (_e141 * _e142)));
    let _e147 = field;
    let _e152 = drill;
    let _e159 = crop;
    field = (_e147 * (1f - ((0.26f * smoothstep(0.95f, 0.99f, abs(cos((_e152 * 0.19635f))))) * _e159)));
    let _e171 = broad;
    let _e174 = mix(vec3<f32>(0.045f, 0.066f, 0.019f), vec3<f32>(0.154f, 0.142f, 0.052f), vec3(_e171.y));
    grass = vec4<f32>(_e174.x, _e174.y, _e174.z, 0.91f);
    let _e189 = patchNoise_2;
    let _e192 = mix(vec3<f32>(0.096f, 0.072f, 0.046f), vec3<f32>(0.22f, 0.17f, 0.105f), vec3(_e189.y));
    path = vec4<f32>(_e192.x, _e192.y, _e192.z, 0.84f);
    let _e211 = dr_steppePaint_frag_global.wardReady;
    if (_e211 > 0.5f) {
        {
            let _e214 = at;
            let _e218 = dr_steppePaint_frag_wardPaint(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppePaint_frag_sod, (_e214 / vec2(1.55f)));
            grass = _e218;
            let _e219 = at;
            let _e223 = dr_steppePaint_frag_wardPaint(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppePaint_frag_gravel, (_e219 / vec2(2.38f)));
            path = _e223;
            let _e224 = path;
            let _e226 = path;
            let _e232 = (_e226.xyz * vec3<f32>(1.55f, 1.66f, 1.82f));
            path.x = _e232.x;
            path.y = _e232.y;
            path.z = _e232.z;
            let _e239 = at;
            let _e243 = dr_steppePaint_frag_wardPaint(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppePaint_frag_silt, (_e239 / vec2(1.72f)));
            mud = _e243;
            let _e244 = dr_steppePaint_frag_soilP_1;
            let _e249 = dr_steppePaint_frag_wardPaint(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppePaint_frag_chalk, (_e244.xy / vec2(2.74f)));
            let _e250 = dr_steppePaint_frag_soilP_1;
            let _e255 = dr_steppePaint_frag_wardPaint(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppePaint_frag_chalk, (_e250.zy / vec2(2.74f)));
            let _e256 = dr_steppePaint_frag_faceX(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
            rock = mix(_e249, _e255, vec4(_e256));
        }
    }
    let _e259 = grass;
    let _e261 = grass;
    let _e272 = broad;
    let _e276 = upland;
    let _e284 = (_e261.xyz * mix(vec3<f32>(0.69f, 0.87f, 0.54f), vec3<f32>(1.17f, 1.06f, 0.78f), vec3(clamp(((0.75f * _e272.y) + (0.27f * _e276)), 0f, 1f))));
    grass.x = _e284.x;
    grass.y = _e284.y;
    grass.z = _e284.z;
    let _e291 = grass;
    let _e292 = field;
    let _e300 = crop;
    let _e304 = dr_steppePaint_frag_habitat_1;
    let _e306 = camp;
    earth = mix(_e291, vec4<f32>(_e292.x, _e292.y, _e292.z, 0.94f), vec4(((0.22f + (0.78f * _e300)) * (1f - max(_e304.y, _e306)))));
    let _e316 = dr_steppePaint_frag_global.cameraPosition;
    let _e317 = dr_steppePaint_frag_soilP_1;
    let _e323 = crop;
    root = ((1f - smoothstep(34f, 96f, distance(_e316, _e317))) * smoothstep(0.35f, 0.87f, _e323));
    let _e327 = earth;
    let _e328 = path;
    let _e334 = (_e328.xyz * vec3<f32>(0.42f, 0.44f, 0.37f));
    let _e341 = root;
    earth = mix(_e327, vec4<f32>(_e334.x, _e334.y, _e334.z, 0.96f), vec4((0.92f * _e341)));
    let _e347 = p_4;
    let _e353 = p_4;
    let _e361 = p_4;
    lane = ((smoothstep(12f, 18f, _e347.y) * (1f - smoothstep(64f, 70f, _e353.y))) * (1f - smoothstep(2f, 5f, abs((_e361.x - 44f)))));
    let _e370 = p_4;
    let _e373 = textureSample(drTex2, drSampler2, (_e370 * 0.23f));
    imprint = dot(_e373.xyz, vec3<f32>(0.2126f, 0.7152f, 0.0722f));
    let _e381 = path;
    let _e383 = path;
    let _e386 = dr_steppePaint_frag_global.roadReady;
    let _e387 = lane;
    let _e389 = imprint;
    let _e401 = (_e383.xyz * (1f + (((_e386 * _e387) * (clamp((_e389 * 1.8f), 0f, 1f) - 0.45f)) * 0.3f)));
    path.x = _e401.x;
    path.y = _e401.y;
    path.z = _e401.z;
    let _e408 = path;
    let _e410 = path;
    let _e418 = dr_steppePaint_frag_habitat_1;
    let _e420 = upland;
    let _e424 = (_e410.xyz * mix(vec3(1f), vec3<f32>(1.23f, 1.32f, 1.45f), vec3(max(_e418.y, _e420))));
    path.x = _e424.x;
    path.y = _e424.y;
    path.z = _e424.z;
    let _e431 = path;
    let _e433 = path;
    let _e437 = f;
    let _e441 = (_e433.xyz * (1f - (0.39f * _e437.y)));
    path.x = _e441.x;
    path.y = _e441.y;
    path.z = _e441.z;
    let _e450 = path;
    let _e453 = f;
    path.w = max(0.53f, (_e450.w - (0.16f * _e453.y)));
    let _e458 = earth;
    let _e459 = path;
    let _e460 = f;
    earth = mix(_e458, _e459, vec4(_e460.x));
    let _e464 = mud;
    let _e466 = mud;
    let _e476 = f;
    let _e480 = (_e466.xyz * mix(vec3<f32>(0.88f, 0.86f, 0.8f), vec3<f32>(0.55f, 0.54f, 0.52f), vec3(_e476.z)));
    mud.x = _e480.x;
    mud.y = _e480.y;
    mud.z = _e480.z;
    let _e488 = mud;
    let _e491 = f;
    mud.w = clamp((_e488.w - (0.14f * _e491.y)), 0.31f, 0.76f);
    let _e498 = earth;
    let _e499 = mud;
    let _e500 = f;
    earth = mix(_e498, _e499, vec4(_e500.z));
    let _e504 = rock;
    let _e506 = rock;
    let _e514 = broad;
    let _e519 = (_e506.xyz * (vec3<f32>(1.29f, 1.21f, 1.05f) * (0.81f + (0.37f * _e514.x))));
    rock.x = _e519.x;
    rock.y = _e519.y;
    rock.z = _e519.z;
    let _e526 = earth;
    let _e527 = rock;
    let _e528 = f;
    earth = mix(_e526, _e527, vec4(_e528.w));
    let _e535 = p_4;
    let _e541 = grains_2;
    ash = (1f - smoothstep(0.67f, 1.65f, (length((_e535 - vec2<f32>(44f, 24f))) + ((_e541.x - 0.5f) * 0.5f))));
    let _e551 = earth;
    let _e557 = grains_2;
    let _e560 = (vec3<f32>(0.038f, 0.033f, 0.028f) * (0.6f + _e557.z));
    let _e566 = ash;
    earth = mix(_e551, vec4<f32>(_e560.x, _e560.y, _e560.z, 0.94f), vec4(_e566));
    let _e569 = earth;
    let _e571 = earth;
    let _e575 = patchNoise_2;
    let _e580 = grains_2;
    let _e590 = dr_steppePaint_frag_cover_1;
    let _e595 = (_e571.xyz * (((0.76f + (0.31f * _e575.y)) + (0.16f * _e580.z)) * mix(vec3(1f), vec3<f32>(0.54f, 0.61f, 0.69f), vec3(_e590.w))));
    earth.x = _e595.x;
    earth.y = _e595.y;
    earth.z = _e595.z;
    let _e602 = earth;
    return _e602;
}

fn dr_steppePaint_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) {
    let _e22 = dr_steppePaint_frag_ashwindPaint(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    dr_steppePaint_frag_drColor = _e22;
    return;
}

fn dr_steppePaint_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, soilP: vec3<f32>, soilN: vec3<f32>, fieldTint: vec3<f32>, cover: vec4<f32>, habitat: vec4<f32>) -> dr_steppePaint_frag_FragmentOutput {
    dr_steppePaint_frag_soilP_1 = soilP;
    dr_steppePaint_frag_soilN_1 = soilN;
    dr_steppePaint_frag_fieldTint_1 = fieldTint;
    dr_steppePaint_frag_cover_1 = cover;
    dr_steppePaint_frag_habitat_1 = habitat;
    dr_steppePaint_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    let _e49 = dr_steppePaint_frag_drColor;
    return dr_steppePaint_frag_FragmentOutput(_e49);
}
`},StonePaint:{uniforms:[{name:"wardReady",type:"float"}],textures:[{name:"wardSurface",type:"sampler2D"}],inputs:[{name:"vWPos",type:"vec3"},{name:"vWNrm",type:"vec3"}],outputs:[],wgsl:`fn dr_stonePaint_frag(arg_wardReady: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_vWPos: vec3f, in_vWNrm: vec3f) -> vec4f {
dr_stonePaint_frag_global = dr_stonePaint_frag_DrInputs(arg_wardReady);
let drResult = dr_stonePaint_frag_main(drTex0, drSampler0, in_vWPos, in_vWNrm);
return drResult.dr_stonePaint_frag_drColor;
}
struct dr_stonePaint_frag_DrInputs {
    wardReady: f32,
}

struct dr_stonePaint_frag_FragmentOutput {
    dr_stonePaint_frag_drColor: vec4<f32>,
}

var<private> dr_stonePaint_frag_vWPos_1: vec3<f32>;
var<private> dr_stonePaint_frag_vWNrm_1: vec3<f32>;
var<private> dr_stonePaint_frag_drColor: vec4<f32>;
var<private> dr_stonePaint_frag_global: dr_stonePaint_frag_DrInputs;



fn dr_stonePaint_frag_wardUv(drTex0: texture_2d<f32>, drSampler0: sampler, cell: vec2<f32>, p: vec2<f32>) -> vec2<f32> {
    var cell_1: vec2<f32>;
    var p_1: vec2<f32>;

    cell_1 = cell;
    p_1 = p;
    let _e11 = cell_1;
    let _e15 = p_1;
    return (((_e11 + vec2(0.03125f)) + (fract(_e15) * 0.9375f)) * 0.5f);
}

fn dr_stonePaint_frag_wardPaint(drTex0: texture_2d<f32>, drSampler0: sampler, cell_2: vec2<f32>, p_2: vec2<f32>) -> vec4<f32> {
    var cell_3: vec2<f32>;
    var p_3: vec2<f32>;

    cell_3 = cell_2;
    p_3 = p_2;
    let _e11 = cell_3;
    let _e12 = p_3;
    let _e13 = dr_stonePaint_frag_wardUv(drTex0, drSampler0, _e11, _e12);
    let _e14 = p_3;
    let _e15 = dpdx(_e14);
    let _e18 = p_3;
    let _e19 = dpdy(_e18);
    let _e22 = textureSampleGrad(drTex0, drSampler0, _e13, (_e15 * 0.46875f), (_e19 * 0.46875f));
    return _e22;
}

fn dr_stonePaint_frag_stoneAxes(drTex0: texture_2d<f32>, drSampler0: sampler) -> vec3<f32> {
    var a: vec3<f32>;

    let _e7 = dr_stonePaint_frag_vWNrm_1;
    a = pow(abs(_e7), vec3(4f));
    let _e13 = a;
    let _e15 = a;
    let _e17 = a;
    let _e20 = a;
    return (_e13 / vec3(max(0.0001f, ((_e15.x + _e17.y) + _e20.z))));
}

fn dr_stonePaint_frag_stonePaint(drTex0: texture_2d<f32>, drSampler0: sampler) -> vec4<f32> {
    var p_4: vec3<f32>;
    var a_1: vec3<f32>;
    var cell_4: vec2<f32> = vec2<f32>(1f, 0f);
    var t: vec4<f32>;

    let _e7 = dr_stonePaint_frag_global.wardReady;
    if (_e7 < 0.5f) {
        return vec4(1f);
    }
    let _e12 = dr_stonePaint_frag_vWPos_1;
    p_4 = (_e12 * 0.46f);
    let _e16 = dr_stonePaint_frag_stoneAxes(drTex0, drSampler0);
    a_1 = _e16;
    let _e22 = cell_4;
    let _e23 = p_4;
    let _e25 = dr_stonePaint_frag_wardPaint(drTex0, drSampler0, _e22, _e23.zy);
    let _e26 = a_1;
    let _e29 = cell_4;
    let _e30 = p_4;
    let _e32 = dr_stonePaint_frag_wardPaint(drTex0, drSampler0, _e29, _e30.xz);
    let _e33 = a_1;
    let _e37 = cell_4;
    let _e38 = p_4;
    let _e40 = dr_stonePaint_frag_wardPaint(drTex0, drSampler0, _e37, _e38.xy);
    let _e41 = a_1;
    t = (((_e25 * _e26.x) + (_e32 * _e33.y)) + (_e40 * _e41.z));
    let _e48 = t;
    let _e57 = clamp((vec3(0.46f) + (2.85f * _e48.xyz)), vec3(0.52f), vec3(1.58f));
    let _e58 = t;
    return vec4<f32>(_e57.x, _e57.y, _e57.z, _e58.w);
}

fn dr_stonePaint_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    let _e7 = dr_stonePaint_frag_stonePaint(drTex0, drSampler0);
    dr_stonePaint_frag_drColor = _e7;
    return;
}

fn dr_stonePaint_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vWPos: vec3<f32>, vWNrm: vec3<f32>) -> dr_stonePaint_frag_FragmentOutput {
    dr_stonePaint_frag_vWPos_1 = vWPos;
    dr_stonePaint_frag_vWNrm_1 = vWNrm;
    dr_stonePaint_frag_main_1(drTex0, drSampler0);
    let _e17 = dr_stonePaint_frag_drColor;
    return dr_stonePaint_frag_FragmentOutput(_e17);
}
`},Detail:{uniforms:[{name:"wardReady",type:"float"}],textures:[{name:"wardRelief",type:"sampler2D"},{name:"soilNoise",type:"sampler2D"},{name:"soilRelief",type:"sampler2D"}],inputs:[{name:"soilP",type:"vec3"},{name:"soilN",type:"vec3"},{name:"fieldTint",type:"vec3"},{name:"cover",type:"vec4"},{name:"habitat",type:"vec4"}],outputs:[],wgsl:`fn dr_steppeDetail_frag(arg_wardReady: f32, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, in_soilP: vec3f, in_soilN: vec3f, in_fieldTint: vec3f, in_cover: vec4f, in_habitat: vec4f) -> vec4f {
dr_steppeDetail_frag_global = dr_steppeDetail_frag_DrInputs(arg_wardReady);
let drResult = dr_steppeDetail_frag_main(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, in_soilP, in_soilN, in_fieldTint, in_cover, in_habitat);
return drResult.dr_steppeDetail_frag_drColor;
}
struct dr_steppeDetail_frag_DrInputs {
    wardReady: f32,
}

struct dr_steppeDetail_frag_FragmentOutput {
    dr_steppeDetail_frag_drColor: vec4<f32>,
}

const dr_steppeDetail_frag_sod: vec2<f32> = vec2<f32>(0f, 1f);
const dr_steppeDetail_frag_gravel: vec2<f32> = vec2(1f);
const dr_steppeDetail_frag_silt: vec2<f32> = vec2(0f);
const dr_steppeDetail_frag_chalk: vec2<f32> = vec2<f32>(1f, 0f);

var<private> dr_steppeDetail_frag_soilP_1: vec3<f32>;
var<private> dr_steppeDetail_frag_soilN_1: vec3<f32>;
var<private> dr_steppeDetail_frag_fieldTint_1: vec3<f32>;
var<private> dr_steppeDetail_frag_cover_1: vec4<f32>;
var<private> dr_steppeDetail_frag_habitat_1: vec4<f32>;
var<private> dr_steppeDetail_frag_drColor: vec4<f32>;
var<private> dr_steppeDetail_frag_global: dr_steppeDetail_frag_DrInputs;







fn dr_steppeDetail_frag_wardUv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, cell: vec2<f32>, p: vec2<f32>) -> vec2<f32> {
    var cell_1: vec2<f32>;
    var p_1: vec2<f32>;

    cell_1 = cell;
    p_1 = p;
    let _e18 = cell_1;
    let _e22 = p_1;
    return (((_e18 + vec2(0.03125f)) + (fract(_e22) * 0.9375f)) * 0.5f);
}

fn dr_steppeDetail_frag_wardDetail(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, cell_2: vec2<f32>, p_2: vec2<f32>) -> vec3<f32> {
    var cell_3: vec2<f32>;
    var p_3: vec2<f32>;
    var t: vec3<f32>;

    cell_3 = cell_2;
    p_3 = p_2;
    let _e18 = cell_3;
    let _e19 = p_3;
    let _e20 = dr_steppeDetail_frag_wardUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e18, _e19);
    let _e21 = p_3;
    let _e22 = dpdx(_e21);
    let _e25 = p_3;
    let _e26 = dpdy(_e25);
    let _e29 = textureSampleGrad(drTex0, drSampler0, _e20, (_e22 * 0.46875f), (_e26 * 0.46875f));
    t = _e29.xyz;
    let _e32 = t;
    let _e41 = (((_e32.xy * 255f) - vec2(128f)) / vec2(120f));
    let _e44 = t;
    return vec3<f32>(_e41.x, _e41.y, (0.4f + (0.6f * _e44.z)));
}

fn dr_steppeDetail_frag_soilWeights(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, patchNoise: vec4<f32>, grains: vec4<f32>) -> vec4<f32> {
    var patchNoise_1: vec4<f32>;
    var grains_1: vec4<f32>;
    var shoulder: f32;
    var tread: f32;
    var wheel: f32;
    var wet: f32;
    var bluff: f32;

    patchNoise_1 = patchNoise;
    grains_1 = grains;
    let _e22 = dr_steppeDetail_frag_cover_1;
    let _e24 = patchNoise_1;
    let _e31 = grains_1;
    shoulder = ((_e22.x + ((_e24.y - 0.5f) * 0.92f)) + ((_e31.x - 0.5f) * 0.45f));
    let _e42 = shoulder;
    tread = (1f - smoothstep(0.91f, 2.54f, _e42));
    let _e49 = dr_steppeDetail_frag_cover_1;
    let _e53 = grains_1;
    wheel = (1f - smoothstep(0.075f, 0.27f, abs(((_e49.x - 0.72f) + ((_e53.y - 0.5f) * 0.12f)))));
    let _e64 = wheel;
    let _e65 = tread;
    let _e68 = patchNoise_1;
    let _e74 = dr_steppeDetail_frag_habitat_1;
    wheel = (_e64 * ((_e65 * (0.51f + (0.49f * _e68.x))) * (1f - (_e74.y * 0.74f))));
    let _e83 = dr_steppeDetail_frag_habitat_1;
    let _e87 = patchNoise_1;
    let _e92 = grains_1;
    let _e97 = wheel;
    wet = smoothstep(0.09f, 0.94f, (_e83.x * (((0.55f + (0.79f * _e87.x)) + (0.27f * _e92.z)) + (0.22f * _e97))));
    let _e106 = dr_steppeDetail_frag_soilN_1;
    let _e109 = grains_1;
    bluff = (1f - smoothstep(0.49f, 0.88f, (normalize(_e106).y + ((_e109.y - 0.5f) * 0.08f))));
    let _e119 = tread;
    let _e120 = wheel;
    let _e121 = wet;
    let _e122 = bluff;
    return vec4<f32>(_e119, _e120, _e121, _e122);
}

fn dr_steppeDetail_frag_soilUv(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) -> vec2<f32> {
    let _e18 = dr_steppeDetail_frag_soilP_1;
    let _e20 = dr_steppeDetail_frag_habitat_1;
    return (_e18.xz + ((_e20.zw - vec2(0.5f)) * 1.15f));
}

fn dr_steppeDetail_frag_faceX(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) -> f32 {
    var a: vec2<f32>;

    let _e18 = dr_steppeDetail_frag_soilN_1;
    a = pow(abs(_e18.xz), vec2(4f));
    let _e25 = a;
    let _e28 = a;
    let _e30 = a;
    return (_e25.x / max(0.0001f, (_e28.x + _e30.y)));
}

fn dr_steppeDetail_frag_ashwindDetail(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) -> vec4<f32> {
    var p_4: vec2<f32>;
    var at: vec2<f32>;
    var tilt: vec2<f32>;
    var detail: vec4<f32>;
    var f: vec4<f32>;
    var t_1: vec3<f32>;
    var x: vec3<f32>;
    var z: vec3<f32>;
    var face: vec4<f32>;

    let _e18 = dr_steppeDetail_frag_soilP_1;
    p_4 = _e18.xz;
    let _e21 = dr_steppeDetail_frag_soilUv(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    at = _e21;
    let _e23 = p_4;
    let _e27 = textureSample(drTex2, drSampler2, (_e23 / vec2(6f)));
    tilt = (_e27.xy - vec2(0.5f));
    let _e33 = tilt;
    let _e38 = tilt;
    detail = vec4<f32>((_e33.x * 0.24f), 0f, (_e38.y * 0.24f), 1f);
    let _e45 = dr_steppeDetail_frag_global.wardReady;
    if (_e45 > 0.5f) {
        {
            let _e48 = p_4;
            let _e52 = textureSample(drTex1, drSampler1, (_e48 / vec2(8f)));
            let _e53 = p_4;
            let _e56 = textureSample(drTex1, drSampler1, (_e53 * 0.68f));
            let _e57 = dr_steppeDetail_frag_soilWeights(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, _e52, _e56);
            f = _e57;
            let _e59 = at;
            let _e63 = dr_steppeDetail_frag_wardDetail(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppeDetail_frag_sod, (_e59 / vec2(1.55f)));
            let _e64 = at;
            let _e68 = dr_steppeDetail_frag_wardDetail(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppeDetail_frag_gravel, (_e64 / vec2(2.38f)));
            let _e69 = f;
            t_1 = mix(_e63, _e68, vec3(_e69.x));
            let _e74 = t_1;
            let _e75 = at;
            let _e79 = dr_steppeDetail_frag_wardDetail(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppeDetail_frag_silt, (_e75 / vec2(1.72f)));
            let _e80 = f;
            t_1 = mix(_e74, _e79, vec3(_e80.z));
            let _e84 = dr_steppeDetail_frag_soilP_1;
            let _e89 = dr_steppeDetail_frag_wardDetail(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppeDetail_frag_chalk, (_e84.zy / vec2(2.74f)));
            x = _e89;
            let _e91 = dr_steppeDetail_frag_soilP_1;
            let _e96 = dr_steppeDetail_frag_wardDetail(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2, dr_steppeDetail_frag_chalk, (_e91.xy / vec2(2.74f)));
            z = _e96;
            let _e98 = z;
            let _e99 = _e98.xy;
            let _e101 = z;
            let _e107 = x;
            let _e108 = _e107.yx;
            let _e109 = x;
            let _e114 = dr_steppeDetail_frag_faceX(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
            face = mix(vec4<f32>(_e99.x, _e99.y, 0f, _e101.z), vec4<f32>(0f, _e108.x, _e108.y, _e109.z), vec4(_e114));
            let _e118 = t_1;
            let _e121 = t_1;
            let _e123 = t_1;
            let _e126 = face;
            let _e127 = f;
            detail = mix(vec4<f32>(_e118.x, 0f, _e121.y, _e123.z), _e126, vec4(_e127.w));
            let _e131 = detail;
            let _e133 = detail;
            let _e137 = f;
            let _e141 = (_e133.xyz * (0.78f - (0.23f * _e137.y)));
            detail.x = _e141.x;
            detail.y = _e141.y;
            detail.z = _e141.z;
        }
    }
    let _e149 = detail;
    let _e153 = dr_steppeDetail_frag_cover_1;
    detail.w = (_e149.w * (1f - (0.52f * _e153.w)));
    let _e158 = detail;
    return _e158;
}

fn dr_steppeDetail_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler) {
    let _e18 = dr_steppeDetail_frag_ashwindDetail(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    dr_steppeDetail_frag_drColor = _e18;
    return;
}

fn dr_steppeDetail_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, soilP: vec3<f32>, soilN: vec3<f32>, fieldTint: vec3<f32>, cover: vec4<f32>, habitat: vec4<f32>) -> dr_steppeDetail_frag_FragmentOutput {
    dr_steppeDetail_frag_soilP_1 = soilP;
    dr_steppeDetail_frag_soilN_1 = soilN;
    dr_steppeDetail_frag_fieldTint_1 = fieldTint;
    dr_steppeDetail_frag_cover_1 = cover;
    dr_steppeDetail_frag_habitat_1 = habitat;
    dr_steppeDetail_frag_main_1(drTex0, drSampler0, drTex1, drSampler1, drTex2, drSampler2);
    let _e45 = dr_steppeDetail_frag_drColor;
    return dr_steppeDetail_frag_FragmentOutput(_e45);
}
`},StoneDetail:{uniforms:[{name:"wardReady",type:"float"}],textures:[{name:"wardRelief",type:"sampler2D"}],inputs:[{name:"vWPos",type:"vec3"},{name:"vWNrm",type:"vec3"}],outputs:[],wgsl:`fn dr_stoneDetail_frag(arg_wardReady: f32, drTex0: texture_2d<f32>, drSampler0: sampler, in_vWPos: vec3f, in_vWNrm: vec3f) -> vec4f {
dr_stoneDetail_frag_global = dr_stoneDetail_frag_DrInputs(arg_wardReady);
let drResult = dr_stoneDetail_frag_main(drTex0, drSampler0, in_vWPos, in_vWNrm);
return drResult.dr_stoneDetail_frag_drColor;
}
struct dr_stoneDetail_frag_DrInputs {
    wardReady: f32,
}

struct dr_stoneDetail_frag_FragmentOutput {
    dr_stoneDetail_frag_drColor: vec4<f32>,
}

var<private> dr_stoneDetail_frag_vWPos_1: vec3<f32>;
var<private> dr_stoneDetail_frag_vWNrm_1: vec3<f32>;
var<private> dr_stoneDetail_frag_drColor: vec4<f32>;
var<private> dr_stoneDetail_frag_global: dr_stoneDetail_frag_DrInputs;



fn dr_stoneDetail_frag_wardUv(drTex0: texture_2d<f32>, drSampler0: sampler, cell: vec2<f32>, p: vec2<f32>) -> vec2<f32> {
    var cell_1: vec2<f32>;
    var p_1: vec2<f32>;

    cell_1 = cell;
    p_1 = p;
    let _e11 = cell_1;
    let _e15 = p_1;
    return (((_e11 + vec2(0.03125f)) + (fract(_e15) * 0.9375f)) * 0.5f);
}

fn dr_stoneDetail_frag_wardDetail(drTex0: texture_2d<f32>, drSampler0: sampler, cell_2: vec2<f32>, p_2: vec2<f32>) -> vec3<f32> {
    var cell_3: vec2<f32>;
    var p_3: vec2<f32>;
    var t: vec3<f32>;

    cell_3 = cell_2;
    p_3 = p_2;
    let _e11 = cell_3;
    let _e12 = p_3;
    let _e13 = dr_stoneDetail_frag_wardUv(drTex0, drSampler0, _e11, _e12);
    let _e14 = p_3;
    let _e15 = dpdx(_e14);
    let _e18 = p_3;
    let _e19 = dpdy(_e18);
    let _e22 = textureSampleGrad(drTex0, drSampler0, _e13, (_e15 * 0.46875f), (_e19 * 0.46875f));
    t = _e22.xyz;
    let _e25 = t;
    let _e34 = (((_e25.xy * 255f) - vec2(128f)) / vec2(120f));
    let _e37 = t;
    return vec3<f32>(_e34.x, _e34.y, (0.4f + (0.6f * _e37.z)));
}

fn dr_stoneDetail_frag_stoneAxes(drTex0: texture_2d<f32>, drSampler0: sampler) -> vec3<f32> {
    var a: vec3<f32>;

    let _e7 = dr_stoneDetail_frag_vWNrm_1;
    a = pow(abs(_e7), vec3(4f));
    let _e13 = a;
    let _e15 = a;
    let _e17 = a;
    let _e20 = a;
    return (_e13 / vec3(max(0.0001f, ((_e15.x + _e17.y) + _e20.z))));
}

fn dr_stoneDetail_frag_stoneDetail(drTex0: texture_2d<f32>, drSampler0: sampler) -> vec4<f32> {
    var p_4: vec3<f32>;
    var a_1: vec3<f32>;
    var cell_4: vec2<f32> = vec2<f32>(1f, 0f);
    var x: vec3<f32>;
    var y: vec3<f32>;
    var z: vec3<f32>;
    var grain: vec3<f32>;

    let _e7 = dr_stoneDetail_frag_global.wardReady;
    if (_e7 < 0.5f) {
        return vec4<f32>(0f, 0f, 0f, 1f);
    }
    let _e15 = dr_stoneDetail_frag_vWPos_1;
    p_4 = (_e15 * 0.46f);
    let _e19 = dr_stoneDetail_frag_stoneAxes(drTex0, drSampler0);
    a_1 = _e19;
    let _e25 = cell_4;
    let _e26 = p_4;
    let _e28 = dr_stoneDetail_frag_wardDetail(drTex0, drSampler0, _e25, _e26.zy);
    x = _e28;
    let _e30 = cell_4;
    let _e31 = p_4;
    let _e33 = dr_stoneDetail_frag_wardDetail(drTex0, drSampler0, _e30, _e31.xz);
    y = _e33;
    let _e35 = cell_4;
    let _e36 = p_4;
    let _e38 = dr_stoneDetail_frag_wardDetail(drTex0, drSampler0, _e35, _e36.xy);
    z = _e38;
    let _e41 = x;
    let _e42 = _e41.yx;
    let _e46 = a_1;
    let _e49 = y;
    let _e52 = y;
    let _e55 = a_1;
    let _e59 = z;
    let _e60 = _e59.xy;
    let _e65 = a_1;
    grain = (((vec3<f32>(0f, _e42.x, _e42.y) * _e46.x) + (vec3<f32>(_e49.x, 0f, _e52.y) * _e55.y)) + (vec3<f32>(_e60.x, _e60.y, 0f) * _e65.z));
    let _e70 = grain;
    let _e72 = (_e70 * 0.74f);
    let _e73 = x;
    let _e75 = y;
    let _e77 = z;
    let _e80 = a_1;
    return vec4<f32>(_e72.x, _e72.y, _e72.z, dot(vec3<f32>(_e73.z, _e75.z, _e77.z), _e80));
}

fn dr_stoneDetail_frag_main_1(drTex0: texture_2d<f32>, drSampler0: sampler) {
    let _e7 = dr_stoneDetail_frag_stoneDetail(drTex0, drSampler0);
    dr_stoneDetail_frag_drColor = _e7;
    return;
}

fn dr_stoneDetail_frag_main(drTex0: texture_2d<f32>, drSampler0: sampler, vWPos: vec3<f32>, vWNrm: vec3<f32>) -> dr_stoneDetail_frag_FragmentOutput {
    dr_stoneDetail_frag_vWPos_1 = vWPos;
    dr_stoneDetail_frag_vWNrm_1 = vWNrm;
    dr_stoneDetail_frag_main_1(drTex0, drSampler0);
    let _e17 = dr_stoneDetail_frag_drColor;
    return dr_stoneDetail_frag_FragmentOutput(_e17);
}
`}};var Vr=T(`fn clod(p:vec3f, eye:vec3f, amplitude:f32)->f32 {
  let coarse=sin(dot(p.xz,vec2f(4.2,1.8)))*sin(dot(p.xz,vec2f(-2.4,5.6)));
  return (.004+.016*coarse)*amplitude*(1.-smoothstep(9.,19.,distance(eye,p)));
}`),Wr=T(`fn sediment(p:vec3f,n:vec3f,eye:vec3f,moisture:f32,plants:f32,base:vec4f)->vec4f{
  let slope=1.-abs(n.y);let range=distance(eye,p);
  let weight=pow(abs(n),vec3f(5.));let tri=weight/max(.001,dot(weight,vec3f(1.)));
  var rock=0.;var veins=0.;
  for(var i=0;i<3;i++){
    if(tri[i]<.012){continue;}
    var q=select(p.xz,select(p.zy,p.xy,i==2),i!=1);
    q+=.095*sin(q.yx*2.31)+.27*sin(q*.73);
    let bed=sin(q.x*2.7+sin(q.y*1.9))*sin(q.y*2.05+p.y*1.7);
    let scale=4.75;let cell=floor(q*scale);let f=fract(q*scale)-.5;
    let seed=fract(sin(dot(cell,vec2f(13.517,61.127)))*1654.33);
    let dist=length(f+vec2f(seed-.5,fract(seed*19.)-.5)*.28);
    let pebble=1.-smoothstep(.19,.38,dist);
    let detail=1.-smoothstep(7.,21.,range);
    veins+=tri[i]*(bed*.55+detail*((pebble-.3)*.68+(seed-.5)*.37));
    rock+=tri[i]*(.5+.5*bed);
  }
  let stone=smoothstep(.1,.52,slope+rock*.18);
  let grass=smoothstep(.15,.93,plants+veins*.22)*(1.-stone);
  let wet=smoothstep(.12,.76,moisture+.2*veins)*(1.-stone);
  let soil=mix(vec3f(1.07,.92,.82),vec3f(.73,1.09,.76),grass);
  let dry=base.rgb*mix(soil,vec3f(.83,.91,1.04),stone);
  let tint=mix(dry,dry*vec3f(.39,.51,.62),wet);
  return vec4f(tint*clamp(1.+veins*.63,.48,1.52),mix(clamp(base.a+veins*.18,.48,1.),.16,wet));
}`);function Fe(o,e,t){let n=be.mul(M(z,1)).xyz,r=Vr({p:n,eye:Z,amplitude:C("earthRelief","float")});o.positionNode=z.add(h(0,r,0));let l=Wr({p:F,n:q,eye:Z,moisture:e,plants:t,base:M(o.colorNode,o.roughnessNode)}).toVar("earth");o.colorNode=l.rgb,o.roughnessNode=l.a}var qr=T(J.Paint.wgsl),Hr=T(J.Detail.wgsl),jr=T(J.StonePaint.wgsl),Xr=T(J.StoneDetail.wgsl),Zr=T("fn cropWind(r:vec2f,t:f32)->f32 {return sin(dot(r,vec2f(.16,.095))-t*1.42+1.5*sin(r.y*.085-t*.63));}"),Kr=T(`fn poseCrop(matrix:mat4x4f,p:vec3f,tan:vec3f,blade:vec4f,eye:vec3f,clock:f32,range:vec3f,wave:f32)->vec3f {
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
}`),Qr=T(`fn shadeCrop(b:vec4f,tex:vec4f,soil:vec3f,ctr:vec3f,eye:vec3f,wheat:f32)->vec4f {
  let h=clamp(b.y,0.,1.); let swath=.5+.5*sin(ctr.x*.27+sin(ctr.z*.18));
  let tip=mix(vec3f(.126,.205,.047),vec3f(.25,.23,.072),swath*.7+b.w*.3);
  var c=mix(vec3f(.033,.053,.018),tip,smoothstep(.02,.92,h));
  if(wheat>.5){c=mix(vec3f(.054,.041,.016),vec3f(.31,.205,.063),smoothstep(.03,.88,h));
    c=mix(c,vec3f(.49,.325,.10)*(.78+.22*swath),step(.5,b.z));}
  c*= (.73+.37*b.w)*(.55+.78*tex.r);
  let melt=smoothstep(36.,100.,length(eye-ctr))*.79;
  return vec4f(mix(c,abs(soil)*(.72+.3*h),melt),tex.a);
}`),Yr=T(`fn turfPose(m:mat4x4f,p:vec3f,t:f32)->vec3f {
  let root=m[3].xz; let g=.5+.5*sin(dot(root,vec2f(.76,.65))*.045-t*.6+sin(dot(root,vec2f(.65,.76))*.07+t*.13)*1.7);
  let ripple=sin(dot(root,vec2f(.76,.65))*.9-t*2.6); let k=p.y*p.y;
  return (m*vec4f(p,1)).xyz+vec3f(.83,-.075,.55)*length(m[1].xyz)*k*(.06+.24*g+.045*ripple);
}`),xr=T(`fn crownColor(tex:vec4f,data:vec4f,bark:vec3f,at:vec3f)->vec4f {
  let shift=.5+.5*sin(at.x*.075+at.z*.083);
  let leaf=mix(vec3f(.028,.065,.023),mix(vec3f(.135,.205,.049),vec3f(.21,.212,.064),shift),tex.g)*(.30+1.47*tex.r);
  let twigs=mix(leaf,vec3f(.077,.057,.037)*(.28+1.32*tex.r),step(.5,tex.b));
  return vec4f(mix(twigs,bark*(.43+.99*tex.r),data.w)*mix(.51,1.,data.x),tex.a);
}`),Jr=T(`fn treeView(m:mat4x4f,w:mat4x4f,eye:vec3f)->vec3f {
  let dir=normalize(eye.xz-(w*m[3]).xz+vec2f(.00001,0)); let r=normalize(m[2].zx);
  let local=vec2f(dir.x*r.x-dir.y*r.y,dir.x*r.y+dir.y*r.x);
  let frame=floor(atan2(local.x,local.y)*1.2732395+.5);
  return vec3f(local,frame-8.*floor(frame/8.));
}`),$r=T(`fn rockColor(p:vec3f,n:vec3f,a:vec4f,b:vec4f,g:vec4f)->vec3f {
  let exposed=smoothstep(.27,.77,a.r*.55+b.g*.45);
  let streak=.5+.5*sin(p.y*4.3+b.r*4.+a.b*2.);
  var rock=mix(vec3f(.15,.148,.135),vec3f(.36,.337,.292),exposed)*(.84+.24*streak)*(.77+.44*g.g);
  let foot=(1.-smoothstep(0.,1.45,p.y))*.63+max(-n.z,0.)*.21;
  let moss=smoothstep(.40,.74,foot*.75+a.g*.38+b.a*.20);
  let lichen=smoothstep(.57,.76,b.b*.48+a.r*.34+g.r*.18+max(n.y,0.)*.10);
  rock=mix(rock,vec3f(.24,.255,.16)*(.72+.52*g.r),lichen*.54);
  return mix(rock,vec3f(.062,.084,.034)*(.74+.48*g.b),moss*.72);
}`),et=o=>v(o.value).onRenderUpdate(()=>o.value),eo={uniforms:[{name:"instanceMatrix",type:"mat4"}],textures:[]},ur=()=>Y(eo,{}).arg_instanceMatrix,to=T(`fn steppeDepth(p:vec3f,root:f32,flat:f32,eye:vec3f,view:mat4x4f,proj:mat4x4f)->f32 {
  var at=p;
  if(flat>.5 && eye.y>p.y+.02){let y=root+.004+clamp(p.y-root,0.,1.)*.03;at=eye+(p-eye)*((eye.y-y)/(eye.y-p.y));}
  let clip=proj*view*vec4f(at,1);return clamp(clip.z/clip.w,0.,1.);
}`),tt=class extends We{setupDiffuseColor(){P.assign(this.colorNode),P.a.lessThan(.4).discard()}};function mr(o,e=!1){let t=o.userData.steppe,n=z,r=t.kind==="crop"?new tt:["turf","crown","treeline"].includes(t.kind)?new We:new $;r.name="Ashwind "+t.kind,r.side=o.side,r.roughness=o.roughness??1,r.alphaTest=o.alphaTest,e&&["crop","turf","crown"].includes(t.kind)&&(r.userData.windLeaf=!0);let l=(a,s)=>to({p:F,root:a,flat:s,eye:Z,view:O,proj:ee});if(t.kind==="earth"){let a={in_soilP:F,in_soilN:ie,in_fieldTint:C("color","vec3"),in_cover:C("fieldCover","vec4"),in_habitat:C("fieldHabitat","vec4")},s=qr({...Y(J.Paint,t),...a}).toVar("ashwindPaint"),i=Hr({...Y(J.Detail,t),...a}).toVar("ashwindDetail");r.colorNode=s.rgb,r.roughnessNode=s.a,r.aoNode=i.a,r.normalNode=Q(ie.add(i.xyz).normalize()),e&&Fe(r,a.in_habitat.x,a.in_cover.z)}else if(t.kind==="crop"||t.kind==="turf"){let a=ur(),s=H(a.element(3).xyz);if(t.kind==="crop"){let i=C("aBlade","vec4"),p=Re("vec3","vInstanceColor"),d=et(t.time),c=Zr({r:a.element(3).xz,t:d}).toVar("earWind");r.positionNode=Kr({matrix:a,p:n,tan:C("aTan","vec3"),blade:i,eye:Z,clock:d,range:v(t.range),wave:c}),r.colorNode=Qr({b:i,tex:y(o.map,I()),soil:p,ctr:s,eye:Z,wheat:L(+t.wheat)}),r.depthNode=l(s.y,p.r.greaterThanEqual(0).select(1,0));let x=i.y.clamp().mul(c).mul(.34).add(.23);r.normalNode=Q(H(h(x.mul(.86),.93,x.mul(.51)).normalize()))}else{if(r.positionNode=Yr({m:a,p:n,t:et(t.time)}),e){let i=a.element(3).xyz,p=R(48,72,Z.distance(i)).oneMinus();r.positionNode=i.add(r.positionNode.sub(i).mul(p))}r.colorNode=v(o.color).mul(n.y.mix(h(.47,.63,.6),h(1.35,1.22,.96))),r.normalNode=Q(h(.22,.96,.17).normalize()),r.depthNode=l(s.y,L(1))}}else if(t.kind==="crown"){let a=C("aData","vec4"),s=et(t.time);r.positionNode=X(()=>{let i=le.z.mul(.19).add(le.x.mul(.12)).sub(s.mul(1.32)).sin();return le.add(h(.078,0,.044).mul(i).mul(a.y))})(),r.colorNode=xr({tex:y(o.map,I()),data:a,bark:C("aColor","vec3"),at:F})}else if(t.kind==="treeline"){let a=ur(),s=Jr({m:a,w:be,eye:Z});r.positionNode=a.mul(M(s.y.mul(n.x),n.y,s.x.negate().mul(n.x),1)).xyz;let i=H(h(s.z.add(I().x.clamp(.006,.994)).div(8),I().y.oneMinus().clamp(.004,.996).add(t.row).div(4),0)).xy;r.colorNode=xr({tex:y(o.map,i),data:M(1,0,0,0),bark:h(.09,.07,.05),at:F});let p=y(t.normals,i).rgb.mul(2).sub(1),d=H(a.element(2).zx.normalize());r.normalNode=Q(h(p.x.mul(d.x).add(p.z.mul(d.y)),p.y,p.z.mul(d.x).sub(p.x.mul(d.y))).normalize())}else if(t.kind==="stone"){let a=ie,s=a.x.abs().greaterThan(a.z.abs()).select(n.zy,n.xy),i=a.y.abs().greaterThan(.72).select(n.xz,s),p={in_vWPos:n,in_vWNrm:a},d=jr({...Y(J.StonePaint,t),...p}).toVar("stoneSurface"),c=Xr({...Y(J.StoneDetail,t),...p}).toVar("stoneGrain");r.colorNode=$r({p:n,n:a,a:y(t.noise,i.mul(.13)),b:y(t.noise,i.mul(.61).add(.31)),g:y(t.noise,i.mul(3.2).add(.67))}).mul(d.rgb),r.roughnessNode=d.a.mul(.48).add(.52),r.aoNode=c.a,r.vertexColors=o.vertexColors;let x=y(t.relief,i.mul(1.37)).rg.sub(.5).mul(.34),f=a.y.abs().greaterThan(.72).select(h(1,0,0),h(0,1,0).cross(a)).normalize();r.normalNode=Q(a.add(f.mul(x.x)).add(a.cross(f).mul(x.y)).add(c.xyz).normalize())}else if(t.kind==="wagon"){let a=C("campSurface","vec4"),s=I(),i=a.x,p=h(i.mod(4),i.div(4).floor(),0).xy,d=y(o.map,p.add(s.fract().clamp(.003,.997)).mul(.25)).grad(s.dFdx().mul(.25),s.dFdy().mul(.25));r.colorNode=d.rgb,r.vertexColors=!0,r.roughnessNode=a.y.div(255).max(.14),r.metalnessNode=a.z.div(255),r.emissiveNode=d.rgb.mul(C("color","vec3")).mul(a.w.div(16))}return r}var ge={paint:{uniforms:[{name:"siteExtent",type:"vec2"}],textures:[{name:"siteAtlas",type:"sampler2D"},{name:"siteCliff",type:"sampler2D"},{name:"siteLight",type:"sampler2D"}],inputs:[{name:"siteP",type:"vec3"},{name:"siteN",type:"vec3"},{name:"siteMask",type:"vec4"}],outputs:[],wgsl:`fn dr_gorgepaint_frag(arg_siteExtent: vec2f, drTex0: texture_2d<f32>, drSampler0: sampler, drTex1: texture_2d<f32>, drSampler1: sampler, drTex2: texture_2d<f32>, drSampler2: sampler, in_siteP: vec3f, in_siteN: vec3f, in_siteMask: vec4f) -> vec4f {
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
`}};var oo=T(ge.paint.wgsl),no=T(ge.detail.wgsl);function gr(o,e=!1){let t=o.userData.cragsTerrain,n={in_siteP:F,in_siteN:q,in_siteMask:C("cragWear","vec4")},r=new $({side:o.side}),l=oo({...Y(ge.paint,{uniforms:t}),...n}).toVar("gorgeSurface"),a=no({...Y(ge.detail,{uniforms:t}),...n}).toVar("gorgeRelief");return r.name=o.name,r.colorNode=l.rgb,r.roughnessNode=l.a,r.normalNode=W.add(O.mul(M(a.xyz,0)).xyz).normalize(),r.aoNode=a.a.mul(C("cragShade","float").mul(.48).oneMinus()),e&&Fe(r,n.in_siteMask.w,n.in_siteMask.x.oneMinus()),r}function vr(o,e){e.aoMap=o.aoMap,e.aoMapIntensity=o.aoMapIntensity,e.lightMap=o.lightMap,e.lightMapIntensity=o.lightMapIntensity,e.vertexColors=o.vertexColors;let{wet:t,layer:n,outdoor:r}=o.userData.valeInterior,l=n==="architecture"?C("aMat","float").add(.5).floor():L(n);if(r){let u=e.roughnessNode;e.roughnessNode=l.equal(2).select(u.mul(.47).add(.34),u)}if(!t)return;let a=F,s=a.x.mul(.64).add(a.z.mul(.31)).sin().mul(.11).add(a.z.mul(1.3).sub(a.x.mul(.44)).sin().mul(.046)).add(.76),i=e.roughnessNode.mul(2).min(1),p=a.y.sub(s).sub(i.sub(.5).mul(.16)),d=p.smoothstep(-.1,.18).oneMinus().mul(i.smoothstep(.28,.76).mul(.45).add(.55)),c=l.equal(2).or(l.equal(6)).or(l.equal(7)).select(0,1),x=q.abs().pow(5),f=L(1).sub(x.y.div(x.dot(h(1)))),_=p.sub(.105).abs().smoothstep(.025,.125).oneMinus().mul(f).mul(c);e.colorNode=e.colorNode.mul(d.mul(c).mix(h(1),h(.53,.67,.68))).add(_.mul(h(.09,.095,.071))),e.roughnessNode=i.mul(d.mix(.96,.47)).clamp(.16,1)}var Be=new WeakMap;function ao(o){if(o.length<2)return;o.sort((t,n)=>t.start-n.start);let e=1;for(let t=1;t<o.length;t++){let n=o[e-1],r=o[t];r.start<=n.start+n.count?n.count=Math.max(n.count,r.start+r.count-n.start):o[e++]=r}o.length=e}function hr(o){if(!o.isInstancedBufferGeometry)return o;let e=Be.get(o);if(e===void 0){let a=Object.entries(o.attributes),s=a.filter(([,_])=>_.isInstancedBufferAttribute&&_.array instanceof Float32Array&&_.meshPerAttribute===1);if(a.length<=8||s.length<2||!s.every(([,_])=>_.count===s[0][1].count))return Be.set(o,null),o;let i=s.reduce((_,[,u])=>_+u.itemSize,0),p=new Nt(new Float32Array(s[0][1].count*i),i);p.setUsage(Lt);let d=new we;d.index=o.index,d.attributes={...o.attributes},d.groups=o.groups,d.drawRange=o.drawRange,d.morphAttributes=o.morphAttributes;let c=0;e={fields:s.map(([_,u])=>{let m={attribute:u,offset:c,version:-1};return d.setAttribute(_,new Ct(p,u.itemSize,c,u.normalized)),c+=u.itemSize,m}),geometry:d,buffer:p},Be.set(o,e);let f=()=>{Be.delete(o),d.dispose(),o.removeEventListener("dispose",f)};o.addEventListener("dispose",f)}if(!e)return o;let{buffer:t,fields:n,geometry:r}=e,l=!1;for(let a of n){let s=a.attribute;if(a.version===s.version)continue;let p=a.version<0||s.version!==a.version+1||!s.updateRanges.length?[{start:0,count:s.array.length}]:s.updateRanges;for(let d of p){let c=Math.floor(d.start/s.itemSize),x=Math.ceil((d.start+d.count)/s.itemSize);for(let f=c;f<x;f++)for(let _=0;_<s.itemSize;_++)t.array[f*t.stride+a.offset+_]=s.array[f*s.itemSize+_];t.addUpdateRange(c*t.stride,(x-c)*t.stride)}s.clearUpdateRanges(),a.version=s.version,l=!0}return l&&(ao(t.updateRanges),t.needsUpdate=!0),r.instanceCount=o.instanceCount,r.boundingSphere=o.boundingSphere,r.boundingBox=o.boundingBox,r}var rt=new WeakMap;function ot(o,e){let t=o.geometry,n=rt.get(o);if(n&&n.source!==t&&(n.release(),n=void 0),!n){let d=new we;d.setIndex([0,1,2,0,2,3]);let c=new Ve([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3);d.setAttribute("position",c),d.setAttribute("drPointCorner",new Ve([-.5,-.5,.5,-.5,.5,.5,-.5,.5],2));let x=t.index?.count??t.attributes.position.count,f=Object.entries(t.attributes).map(([m,N])=>{let S=new Mt(new N.array.constructor(x*N.itemSize),N.itemSize,N.normalized);return d.setAttribute(m==="position"?"drPointPosition":m,S),{name:m,native:S,version:-1}}),_=new Me(d,e);_.matrixAutoUpdate=!1,_.frustumCulled=!1;let u=()=>{rt.delete(o),d.dispose(),t.removeEventListener("dispose",u)};n={source:t,mesh:_,fields:f,release:u},rt.set(o,n),t.addEventListener("dispose",u)}let{mesh:r,fields:l}=n,a=t.drawRange.start,s=t.index?.count??t.attributes.position.count,i=Math.max(0,Math.min(s-a,t.drawRange.count)),p=a!==n.start||i!==n.count||t.index?.version!==n.indexVersion;for(let d of l){let c=t.attributes[d.name],x=d.native;if(!(!p&&d.version===c.version)){if(!t.index)x.array.set(c.array.subarray(a*c.itemSize,(a+i)*c.itemSize));else for(let f=0;f<i;f++){let _=t.index.getX(a+f)*c.itemSize;for(let u=0;u<c.itemSize;u++)x.array[f*c.itemSize+u]=c.array[_+u]}x.needsUpdate=!0,d.version=c.version}}return n.start=a,n.count=i,n.indexVersion=t.index?.version,r.geometry.instanceCount=i,r.material=e,r.layers.mask=o.layers.mask,r.renderOrder=o.renderOrder,r.matrixWorld.copy(o.matrixWorld),r}function Sr(o,e){return o&&e&&o.array.constructor===e.array.constructor&&o.array.length===e.array.length&&o.itemSize===e.itemSize&&o.normalized===e.normalized}function so(o,e){let t=Object.keys(e.attributes);return t.length===Object.keys(o.attributes).length&&t.every(n=>Sr(o.attributes[n],e.attributes[n]))&&(!o.index&&!e.index||Sr(o.index,e.index))}var Ae=class{slots=new Map;acquire(e){if(!e.isInstancedMesh||e.instanceColor||e.morphTexture||e.material.type!=="MeshStandardMaterial"||!e.material.visible)return;let t=e.userData.spellInstanceDraw??e.name;if(!/^(?:ShardCrystals[012]|RendShards[01]|EarthPlates|EarthBoulders|PortalStones:[01]|MeteorDebris)$/.test(t))return;let n=this.slots.get(t);if(!n){let d=new bt(e.geometry.clone(),new Rt,e.instanceMatrix.count);d.name=t,d.frustumCulled=!1,d.matrixAutoUpdate=!1,n={mesh:d,sourceGeometry:null,sourceMaterial:null,materialVersion:-1,versions:new Map},this.slots.set(t,n)}let{mesh:r,versions:l}=n;if(r.parent||e.count>r.instanceMatrix.count)return;let a=e.geometry;n.sourceGeometry!==a&&(so(r.geometry,a)||(r.geometry.dispose(),r.geometry=a.clone()),r.geometry.boundingSphere=a.boundingSphere?.clone()??null,l.clear(),n.sourceGeometry=a);let s=(d,c)=>{l.get(d)!==d.version&&(c.array.set(d.array),c.needsUpdate=!0,l.set(d,d.version))};for(let[d,c]of Object.entries(a.attributes))s(c,r.geometry.attributes[d]);a.index&&s(a.index,r.geometry.index),r.geometry.setDrawRange(a.drawRange.start,a.drawRange.count),r.instanceMatrix.array.set(e.instanceMatrix.array.subarray(0,e.count*16)),r.instanceMatrix.needsUpdate=!0,r.count=e.count,r.layers.mask=e.layers.mask,r.castShadow=e.castShadow,r.receiveShadow=e.receiveShadow,r.renderOrder=e.renderOrder,r.matrixWorld.copy(e.matrixWorld);let i=r.material,p=e.material;return(p!==n.sourceMaterial||p.version!==n.materialVersion)&&(i.copy(p),i.onBeforeCompile=p.onBeforeCompile,i.customProgramCacheKey=p.customProgramCacheKey,i.needsUpdate=!0,n.sourceMaterial=p,n.materialVersion=p.version),i.depthWrite=!1,i.opacity=p.opacity,i.color.copy(p.color),i.emissive.copy(p.emissive),i.emissiveIntensity=p.emissiveIntensity,i.metalness=p.metalness,i.roughness=p.roughness,i.envMapIntensity=p.envMapIntensity,r}dispose(){for(let{mesh:e}of this.slots.values())e.dispose(),e.geometry.dispose(),e.material.dispose();this.slots.clear()}};var io=`
@vertex fn vertexMain(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let corner=vec2f(f32(i & 1u),f32(i >> 1u));
  return vec4f(corner*4.-1.,0.,1.);
}
@group(0) @binding(0) var base:texture_2d<f32>;
@fragment fn fragmentMain(@builtin(position) p:vec4f) -> @location(0) vec4f {
  return textureLoad(base,vec2i(p.xy),0);
}`,Ge=class o{constructor(e,t){this.device=e;this.pipeline=t}device;pipeline;bindings=new WeakMap;views=new WeakMap;static async prepare(e){let t=e.createShaderModule({label:"Spell grade",code:io}),n=await e.createRenderPipelineAsync({label:"Spell grade",layout:"auto",vertex:{module:t,entryPoint:"vertexMain"},fragment:{module:t,entryPoint:"fragmentMain",targets:[{format:"rgba16float",blend:{color:{srcFactor:"one-minus-constant",dstFactor:"constant",operation:"add"},alpha:{srcFactor:"one",dstFactor:"zero",operation:"add"}}}]}});return new o(e,n)}draw(e,t,n){let r=this.bindings.get(e);r||(r=this.device.createBindGroup({layout:this.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:e.createView()}]}),this.bindings.set(e,r));let l=this.views.get(t);l||(l=t.createView(),this.views.set(t,l));let a=this.device.createCommandEncoder({label:"Spell grade"}),s=a.beginRenderPass({colorAttachments:[{view:l,loadOp:"load",storeOp:"store"}]});s.setPipeline(this.pipeline),s.setBlendConstant({r:n.r,g:n.g,b:n.b,a:1}),s.setBindGroup(0,r),s.draw(3),s.end(),this.device.queue.submit([a.finish()])}};var lo={medium:{scale:.3333333333333333,steps:32},high:{scale:.5,steps:48}};function ke(o){return o.quality==="low"||!o.postEffects||o.reduceFlash||o.warningActive||o.attention==="hush"?null:lo[o.quality]}var po=T(`fn marchSunGaps(shadow: texture_depth_2d, surface: vec3f,
    toLight: mat4x4f, uvPerMetre: vec3f, sky: vec3f, pixel: vec2f, steps: f32) -> vec4f {
  let end = min(length(surface), 32.);
  if (end <= 1.5) { return vec4f(0.); }
  let origin = toLight[3].xyz;
  let delta = (toLight * vec4f(normalize(surface), 0.)).xyz;
  let axis = delta.xy / uvPerMetre.xy;
  let across = vec2f(-axis.y, axis.x) / max(length(axis), .001) * uvPerMetre.xy;
  let dims = vec2f(textureDimensions(shadow));
  let jitter = fract(52.9829189 * fract(dot(pixel, vec2f(.06711056, .00583715))));
  let stride = (end - 1.5) / steps;
  var sum = 0.;
  var skyLight = 0.;
  for (var i = 0; i < i32(steps); i++) {
    let t = 1.5 + (f32(i) + jitter) * stride;
    let p = origin + delta * t;
    if (any(p <= vec3f(0.)) || any(p >= vec3f(1.))) { continue; }
    let at = vec2f(p.x, 1. - p.y);
    let lit = textureLoad(shadow, vec2i(at * dims), 0) >= p.z + .075 * uvPerMetre.z;
    let weight = smoothstep(1.5, 4., t) * (1. - smoothstep(14., 32., t));

    // The grazing sun also reaches open hills through breaks in high clouds.
    // Project onto the light plane, anchored to the world, not the moving atlas.
    if (lit && sky.z > 0.) {
      let q = (p.xy - sky.xy) / uvPerMetre.xy;
      let wind = q + vec2f(1.45, .86) * sin(q.yx * vec2f(.61, .47));
      let period = vec2f(11.75, 6.6);
      let cell = (fract(wind / period) - .5) * period;
      let core = 1. - smoothstep(.12, 1., length(cell * vec2f(.42, 1.25)));
      let sliver = 1. - smoothstep(.08, 1., length((cell - vec2f(-.52, -1.03)) * vec2f(.68, 2.85)));
      skyLight += (core + .58 * sliver) * weight;
    }

    // Stagger probe widths along the ray so a gap has soft shoulders. Reject
    // nearby receivers: a sloped floor isn't an overhead blocker.
    let radius = .45 + 1.85 * fract(f32(i) * .618034 + jitter);
    let wing = across * vec2f(1., -1.) * radius;
    if (any(abs(at - .5) + abs(wing) >= vec2f(.5))) { continue; }
    let left = textureLoad(shadow, vec2i((at - wing) * dims), 0);
    let right = textureLoad(shadow, vec2i((at + wing) * dims), 0);
    let blocked = smoothstep(vec2f(.45), vec2f(1.6), (p.z - vec2f(left, right)) / uvPerMetre.z);
    // A view crossing several slits can see equal light on all three paths.
    // Subtract the flanks over the entire march, not just at the lit samples.
    let side = (blocked.x + blocked.y) * .5;
    sum += select(side - 1., mix(side, blocked.x * blocked.y, .55), lit) * weight;
  }
  let air = max(sum, skyLight * sky.z) * stride;
  let beam = smoothstep(.12, 1.4, air) * (1. - exp(-.64 * air));
  return vec4f(beam, 0., 0., 1.);
}`);function co(o,e,t,n,r,l,a){let s=fe("near","float",n),i=fe("far","float",n),p=v(n.projectionMatrixInverse),d=c=>Qt(e.sample(c).r,s,i).negate();return X(()=>{let c=I(),x=o.sample(c).toConst(),f=d(c).toConst(),_=Vt(er(t),"vec2").toConst(),u=c.mul(_),m=u.floor(),N=u.fract().sub(.5),S=E=>[L(.5).sub(E).pow2().mul(.5),L(.75).sub(E.pow2()),E.add(.5).pow2().mul(.5)],A=S(N.x),b=S(N.y),G=K(.12,f.mul(.035)),k=L(0).toVar(),te=L(0).toVar();for(let E=0;E<3;E++)for(let ne=0;ne<3;ne++){let he=m.add(U(ne-.5,E-.5)).div(_).toConst(),Ie=se(d(he).sub(f)),ce=A[ne].mul(b[E]).mul(R(G,G.mul(2),Ie).oneMinus()).toConst();k.addAssign(t.sample(he).r.mul(ce)),te.addAssign(ce)}let re=Ze(c,L(.5),p).normalize(),oe=R(-.35,.94,re.dot(a)),ze=D(.1,.17,oe.mul(oe)),ve=k.div(K(te,.25)).mul(l).mul(ze).mul(R(1.5,6,f));return M(D(x.rgb,r.rgb,ve),x.a)})()}var Le=class{constructor(e,t,n,r){this.beauty=e,this.depth=t,this.camera=n,this.sun=r,this.size=new It,this.tint=v(new St),this.gain=v(1),this.sunView=v(new j),this.toLight=v(new ae),this.uvPerMetre=v(new j),this.sky=v(new j),this.steps=v(0),this.targetPosition=new j,this.graph=null}select(e,t){let n=ke(t),r=this.sun,l=r?.shadow?.map?.depthTexture,a=this.depth?.value;if(!n||!e.backend||!("isWebGPUBackend"in e.backend)||!e.backend.isWebGPUBackend||!e.shadowMap.enabled||e.logarithmicDepthBuffer||e.reversedDepthBuffer||!this.camera.isPerspectiveCamera||!a?.isDepthTexture||a.isArrayTexture||a.compareFunction!==null||(a.renderTarget?.samples??0)>1||!r?.isDirectionalLight||!r.visible||!r.castShadow||!(r.intensity>0)||!l?.isDepthTexture||l.isArrayTexture||l.compareFunction!==Dt)return this.beauty;if(e.getDrawingBufferSize(this.size),Math.min(this.size.x,this.size.y)*n.scale<1)return this.beauty;if(!this.graph||this.graph.shadowDepth!==l||this.graph.sceneDepth!==a){this.dispose();let d=Ze(I(),this.depth.sample(I()).r,v(this.camera.projectionMatrixInverse)),c=po({shadow:xe(l),surface:d,toLight:this.toLight,uvPerMetre:this.uvPerMetre,sky:this.sky,pixel:pe.xy,steps:this.steps}),x=Jt(c,null,null,{format:Gt,type:zt,depthBuffer:!1}),f=co(this.beauty,this.depth,x,this.camera,this.tint,this.gain,this.sunView);this.graph={shadowDepth:l,sceneDepth:a,march:x,output:f}}this.graph.march.setResolutionScale(n.scale),this.steps.value=n.steps,this.toLight.value.multiplyMatrices(r.shadow.matrix,this.camera.matrixWorld);let s=r.shadow.camera.projectionMatrix.elements;this.uvPerMetre.value.set(s[0]*.5,s[5]*.5,Math.abs(s[10]));let i=this.sunView.value.setFromMatrixPosition(r.matrixWorld).sub(this.targetPosition.setFromMatrixPosition(r.target.matrixWorld)).normalize(),p=r.shadow.matrix.elements;return this.sky.value.set(p[12],p[13],Math.min(1,Math.max(0,(.48-i.y)/.24))),i.transformDirection(this.camera.matrixWorldInverse),this.tint.value.copy(r.color),this.gain.value=Math.min(1,r.intensity)*(t.attention==="engaged"?.35:1),this.graph.output}dispose(){this.graph?.march.renderTarget?.dispose(),this.graph?.march.dispose(),this.graph=null}};import{a as yr}from"./shared-3xwhebul.mjs";function Tr(o,e,t){let n=o.outputNode,r=o.outputColorTransform,l,a,s;function i(){a&&(s?.renderTarget.dispose(),s?.dispose(),s=void 0,a.dispose(),a=void 0)}return{update(){let p=t.postEffects===!1,d=t.edgeAA==="fxaa",c=Number(p)+2*Number(d);if(c===l)return;l=c,i();let x=p?e:n,f=p||r;if(d){let _=o.renderer,u=f?Yt(x,_.toneMapping,_.outputColorSpace):x;a=yr(u),a.textureNode!==u&&a.textureNode.isRTTNode&&(s=a.textureNode)}o.outputNode=a??x,o.outputColorTransform=f&&!d,o.needsUpdate=!0},dispose:i}}function wr(o,e,t,n,r){let l=o.renderer,a=o.outputColorTransform;function s(f){let _={renderer:l,outputNode:f,outputColorTransform:a},u=Tr(_,e,r);return{apply(){u.update(),!(o.outputNode===_.outputNode&&o.outputColorTransform===_.outputColorTransform)&&(o.outputNode=_.outputNode,o.outputColorTransform=_.outputColorTransform,o.needsUpdate=!0)},dispose:u.dispose}}let i=s(o.outputNode),p,d,c;function x(){c?.dispose(),c=d=void 0,p?.dispose(),p=void 0}return{update(f,_,u){if(p&&(f!==p.sun||_!==p.camera)&&x(),f&&ke(u)){p??=new Le(e,t,_,f);let m=p.select(l,u);if(m!==e){m!==d&&(c?.dispose(),d=m,c=s(m.add(n))),c.apply();return}}i.apply()},dispose(){x(),i.dispose()}}}function Nr(o,e){o.isSkinnedMesh&&(Ft.getDataFromObject(o).useVelocity=e)}var Mr=new WeakSet;function nt(o){if(Mr.has(o))return;Mr.add(o);let e=o.setupOutput.bind(o);o.setupOutput=(t,n)=>{let r=e(t,n);return t.renderer.getMRT()?.has("surface")?Ce(r,M(0),M(0),U(0)):r}}function at(o,e=null){let t=(c,x=M(0))=>X(({material:f})=>f.isMeshStandardNodeMaterial||f.isMeshStandardMaterial?c:f.userData?.windLeaf?x:M(0))(),n=v(new ae),r=X(({object:c})=>{if(!c.isInstancedMesh)return tr.clamp(-2,2);let x=M(F,1),f=ee.mul(O).mul(x),_=n.mul(x);return f.xy.div(f.w.max(.01)).sub(_.xy.div(_.w.max(.01))).clamp(-2,2)})(),l=X(({material:c})=>c.isPaintedActor?Ye.negate():Ye)(),a=t(M(W,l),M(W,.89)),s=t(M(Wt,jt)),i=Qe({output:_e,surface:a,radiance:s,motion:r}),p=o.textures.find(c=>c.name==="velocity");if(e){let c=T(`fn packLight(e:vec4f)->vec2f {
      let c=round(sqrt(clamp(e.rgb/8.,vec3f(0.),vec3f(1.)))*vec3f(31.,63.,31.));
      return vec2f(c.r+32.*c.g,c.b+32.*round(clamp(e.a,0.,1.)*63.));
    }`),x=a;a=X(({material:_})=>{let u=_.mrtNode?.get("wet");return u?M(W,u.g.clamp(.07,1)):x})();let f=c({e:s});i=Qe({...e.outputNodes,surface:a,radiance:f,velocity:r}),i.setBlendMode("wet",e.getBlendMode("wet")),p.format=He}o.texture.name="output";let d=["surface","radiance","motion"].map(c=>{if(e&&c==="motion")return p;let x=o.texture.clone();return x.name=c,x.type=wt,x.minFilter=x.magFilter=Pt,(c==="motion"||e&&c==="radiance")&&(x.format=He),x});return o.textures.push(...d.filter(c=>c!==p)),{attachments:d,beauty:[o.texture],graph:i,advance(c){n.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)}}}function br(o){let e;function t(){if(!e)return;let{target:l,original:a,name:s,velocity:i,format:p}=e;l.dispose(),l.textures=a,l.texture.name=s,i&&(i.format=p),e=void 0}function n(l,a){if(e?.target===l)return e;t();let s=l.textures,i=l.texture.name,p=s.find(x=>x.name==="velocity"),d=p?.format;return l.dispose(),l.textures=s.slice(),e={...at(l,a),target:l,original:s,name:i,velocity:p,format:d},e}function r(l,a){let s=o.render;o.render=function(i,p){let d=o.getRenderTarget(),c=o.getMRT(),x=c?.has("wet")&&c.has("velocity");if(!i.isScene||!p.isPerspectiveCamera||!d||(l?d!==l:!x))return s.call(o,i,p);o.render=s;let f=n(d,x?c:null);f.scene=i,f.camera=p;let{transparent:_,opaque:u,autoClear:m}=o,N=i.background,S=d.textures;i.traverseVisible(A=>{let b=A.material;b?.fragmentNode&&!b.transparent&&nt(b)});try{o.setMRT(f.graph),o.transparent=!1,s.call(o,i,p),f.advance(p),_&&(o.setMRT(null),d.textures=f.beauty,i.background=null,o.opaque=!1,o.transparent=!0,o.autoClear=!1,s.call(o,i,p))}finally{i.background=N,d.textures=S,o.setMRT(c),o.opaque=u,o.transparent=_,o.autoClear=m}};try{a()}finally{o.render=s}}return{draw:r,release:t,get active(){return e}}}function Cr(o,e){let t=new yt,n=t.shadow,r=v(new j),l=10,a=1024,s=2*l/a;t.name="Near sunlight",t.castShadow=!0,Object.assign(n.camera,{left:-l,right:l,top:l,bottom:-l,near:.1,far:120}),n.camera.updateProjectionMatrix(),n.mapSize.set(a,a),n.autoUpdate=!1,n.radius=1.6,n.bias=-6e-5,n.normalBias=.018;let i=new Xe(e),p=new Xe(t),d=R(6.8,9.65,F.distance(r));e.shadow.shadowNode=D(p,i,d);let c=new ae,x=new j,f=new j,_=new j,u=o.getObjectByName("fire0"),m=u?.isPointLight?new kt(16777215,0,8,1.42,.22):null;m&&(m.name="Brazier pool",m.castShadow=!0,m.shadow.mapSize.set(384,384),m.shadow.autoUpdate=!1,m.shadow.camera.near=.22,m.shadow.normalBias=.025,m.shadow.bias=-3e-4,o.add(m,m.target));let N=0,S=0;return{sun:e,update(A){if(A.getWorldDirection(f).multiplyScalar(6).add(A.position),(!n.map||e.shadow.needsUpdate||f.distanceToSquared(r.value)>1)&&(x.subVectors(e.position,e.target.position).normalize(),c.lookAt(e.position,e.target.position,e.shadow.camera.up),_.copy(f).applyMatrix4(c.transpose()),_.x=Math.round(_.x/s)*s,_.y=Math.round(_.y/s)*s,r.value.copy(_).applyMatrix4(c.transpose()),t.position.copy(r.value).addScaledVector(x,60),t.target.position.copy(r.value),t.updateMatrixWorld(),t.target.updateMatrixWorld(),n.needsUpdate=!0),!m)return;S=u.intensity;let b=performance.now();(!m.shadow.map||S>0&&(b>=N||m.position.distanceToSquared(u.position)>.25))&&(m.position.copy(u.position),m.target.position.copy(u.position),m.target.position.y-=1,m.distance=Math.max(1,u.distance||8),m.shadow.needsUpdate=!0,N=b+1e3/15),m.color.copy(u.color),m.intensity=S*.28,u.intensity=S-m.intensity},restore(){m&&(u.intensity=S)},dispose(){m&&(m.removeFromParent(),m.target.removeFromParent(),m.dispose()),delete e.shadow.shadowNode,e.dispatchEvent({type:"dispose"}),p.dispose(),i.dispose(),e.shadow.map=null,e.shadow.needsUpdate=!0}}}var _o=T(`fn warningShadow(p:vec2f, shape:vec4f, kind:i32, opacity:f32)->vec4f {
  let d=length(p);
  var outside=d-shape.x;
  if(kind==1){
    outside=max(shape.x-d,d-shape.y);
  }else if(kind==2 && shape.y<3.1415){
    let turn=abs(atan2(p.x,p.y))-shape.y;
    outside=max(outside,d*sin(clamp(turn,-1.570796,1.570796)));
  }else if(kind==3){
    let corner=vec2f(abs(p.x)-shape.y*.5,max(-p.y,p.y-shape.x));
    outside=length(max(corner,vec2f(0.)))+min(max(corner.x,corner.y),0.);
  }
  let shade=smoothstep(-.08,.04,outside)*(1.-smoothstep(.32,.67,outside));
  return vec4f(.004,.003,.006,opacity*.94*shade);
}`),st=new WeakMap;function it(o,e,t,n=!1){let r=e.uniforms;if(!r?.uHostile||!r.uVerb||!t.vertexNode||!n&&(!r.uHostile.value||r.uStyle.value!==0||[6,9,11].includes(r.uVerb.value)))return;let l=st.get(t);if(!l){let a=new de;a.name="Warning backing",a.transparent=!0,a.depthWrite=!1,a.side=Tt,a.forceSinglePass=!0,a.vertexNode=t.vertexNode,a.fragmentNode=_o({p:Re("vec2","drV_vLocal"),shape:v(r.uShape.value),kind:v(0,"int").onRenderUpdate(()=>r.uKind.value),opacity:v(1).onRenderUpdate(()=>r.uAlpha.value)}),l=new Me(o.geometry,a),l.frustumCulled=!1,st.set(t,l),t.addEventListener("dispose",()=>{st.delete(t),a.dispose()})}return l.geometry=o.geometry,l.layers.mask=o.layers.mask,l.matrixWorld.copy(o.matrixWorld),l.renderOrder=o.renderOrder-3,l}function Dr(o){let e=new de,t=xe(o,Ke(pe.x,$t.y.sub(1).sub(pe.y))),n=t.r,r=T(`fn packSpellDepth(d:f32)->vec4f {
    if(d<=0.){return vec4f(0.);} if(d>=1.){return vec4f(1.);}
    let scaled=d*16777216.; let bits=floor(scaled);
    return vec4f(floor(bits/65536.)/255., fract(floor(bits/256.)/256.)*256./255.,
                 fract(bits/256.)*256./255., fract(scaled));
  }`)({d:n}),l=xe(o,Ke(pe.xy)),a=v(.1),s=v(1e3),i=a.mul(s).div(l.r.oneMinus().mul(s.sub(a)).add(a));return e.fragmentNode=Ce(r,l.r.greaterThanEqual(1).select(1e3,i.min(65504))),e.depthNode=l.r,e.depthFunc=ct,e.depthTest=e.depthWrite=!0,e.toneMapped=!1,{mesh:new qe(e),material:e,input:t,raw:l,near:a,far:s}}var lt=class{constructor(e,t){this.renderer=e;this.device=t;this.hidden.visible=!1,this.cueScene.matrixWorldAutoUpdate=!1;let n=this.packedDepth.textures[1];n.format=mt,n.type=ye,n.minFilter=n.magFilter=ft,e.toneMapping=pt,e.info.autoReset=!1;let r=y(this.before.texture),l=y(this.after.texture),a=this.composite.material;a.fragmentNode=M(r.rgb.add(l.rgb.sub(r.rgb).mul(this.tint)),r.a),a.depthWrite=a.depthTest=a.toneMapped=!1}renderer;device;particles=new WeakMap;pendingMaterials=new Set;hidden=new xt;cueScene=new gt;hasVisibleSpells;spellInstanceDraws=new Ae;pipeline;output;shaftSun;shaftFrame={quality:"low",postEffects:!1,reduceFlash:!1,attention:"calm",warningActive:!1};worldTarget=new Te(1,1,{type:ye,depthTexture:new Ue(1,1),samples:0});sceneTarget;get world(){return this.sceneTarget??this.worldTarget}internalScale=1;jitter;surfaces;grain;grainReady;setGrain(e){if(e&&this.device.features.has("texture-compression-bc")){if(this.grainReady)return;let t=e().then(n=>{if(this.grainReady!==t){n?.dispose();return}if(!n){this.grainReady=void 0;return}this.grain=n;for(let r of this.releaseMaterials)r()});this.grainReady=t}else if(this.grainReady=void 0,this.grain){for(let t of this.releaseMaterials)t();this.grain.dispose(),this.grain=void 0}}shadows;syncShadows(e){let t=this.surfaces&&this.graphics.shadows?e?.getObjectByName("sun"):void 0;this.shadows?.sun!==t&&(this.shadows?.dispose(),this.shadows=e&&t?.isDirectionalLight?Cr(e,t):void 0)}stage;get stageSource(){return this.stage?.active}get surfaceTextures(){return this.sceneTarget?this.stageSource?.attachments:this.surfaces?.attachments}drawStage(e,t){if(!this.surfaces)return t();this.stage??=br(this.renderer),this.stage.draw(e,t)}paintedFinish=!1;setSurfaces(e,t=e){if(!(e===!!this.surfaces&&t===this.paintedFinish)){this.paintedFinish=t,this.stage?.release(),this.stage=void 0;for(let n of this.releaseMaterials)n();this.worldTarget.dispose(),this.worldTarget.textures=[this.worldTarget.texture],this.surfaces=e?at(this.worldTarget):void 0}}before=new Te(1,1,{type:ye,depthBuffer:!1});after=this.before.clone();tint=v(new Ee);composite=new qe(new de);grade;packedDepth=new Te(1,1,{count:2,depthTexture:new Ue(1,1),magFilter:Oe,minFilter:Oe});softDepthTexture(e){return e==="shots2"?this.packedDepth.textures[1]:this.packedDepth.depthTexture}pack=Dr(this.worldTarget.depthTexture);multisamplePack;spellSamples=0;graphics={};depthReady=!1;size=new ht;glow;owned=new Set;sceneMaterials=new WeakMap;releaseMaterials=new Set;spellMaterials=new WeakMap;releaseSpellMaterials=new Set;pmrem;warmQueue=Promise.resolve();get maxTextureSize(){return this.device.limits.maxTextureDimension2D}loadSourcePrograms=dr;waitForSubmittedWork(){return this.device.queue.onSubmittedWorkDone()}bindParticles(e){let t=or(e);this.particles.set(e,t),this.owned.add(t)}packFor(e,t){let n=e.samples>1?this.multisamplePack??=Dr(e.depthTexture):this.pack;return n.input.value=n.raw.value=e.depthTexture,t&&(n.near.value=t.near,n.far.value=t.far),n.mesh}async prepareSpellPasses(e=this.worldTarget){let t=this.renderer,n=t.getRenderTarget();try{this.grade??=await Ge.prepare(this.device),this.initTarget(this.before),this.initTarget(this.after),t.setRenderTarget(e),await t.compileAsync(this.composite,this.composite.camera),t.setRenderTarget(this.packedDepth);let r=this.packFor(e);await t.compileAsync(r,r.camera)}finally{t.setRenderTarget(n)}}bind(e){this.unbind();let t=y(this.world.texture);this.glow=rr(t,e,.4,1),this.pipeline=new je(this.renderer,t.add(this.glow)),this.output=wr(this.pipeline,t,y(this.world.depthTexture),this.glow,this.graphics)}setBloom(e){this.glow&&(this.glow.strength.value=e)}material(e,t,n=!1){let r=this.particles.get(e);if(r)return r;let l=n?this.spellMaterials:this.sceneMaterials,a=n?this.releaseSpellMaterials:this.releaseMaterials;if(!l.has(e)){let i=e.userData.cragsTerrain?gr(e,!!this.surfaces):e.userData.steppe?mr(e,!!this.surfaces):cr(e,t,e.userData.paintedActor?this.paintedFinish:!!this.surfaces,this.grain)??_r(e,t);if(l.set(e,i),i){this.surfaces&&!n&&!e.transparent&&i.fragmentNode&&nt(i),e.userData.masonryWear&&(i.vertexColors=!0),e.userData.valeInterior&&vr(e,i);let p=()=>{i.dispose(),l.delete(e),a.delete(p),e.removeEventListener("dispose",p)};e.addEventListener("dispose",p),a.add(p)}}let s=l.get(e);return s?(fr(s,e),n&&(s.depthWrite=!1,(e.name==="RendStar"||e.name==="RendHalo")&&(s.depthTest=!0)),s):e.isShaderMaterial?(this.pendingMaterials.add(e.name||e.type),this.hidden):e}submit(e,t,n=!1,r=!1,l=!1,a){let s=[],i=[],p=[],d=()=>{for(let x of p)x.removeFromParent();for(let[x,f]of s)x.material=f;for(let[x,f]of i)x.geometry=f},c=!1;try{e.traverseVisible(f=>{ar(this.renderer,f,!!a);let _=f;r||Nr(_,!!this.surfaces);let u=_.material;if(!u)return;if(l&&_.userData.afterSourceSpells){_.geometry.instanceCount!==0&&this.cueScene.children.push(_),s.push([_,u]),_.material=this.hidden;return}let m=r&&this.spellInstanceDraws.acquire(_);if(m){f.add(m),p.push(m),s.push([_,u]),_.material=this.hidden;return}if("isPoints"in f&&!Array.isArray(u)&&u.vertexShader?.includes("gl_PointSize")){let S=this.material(u,_,r);if(S!==this.hidden){let A=ot(f,S);f.add(A),p.push(A),s.push([_,u]),_.material=this.hidden;return}}if(_.geometry?.isBufferGeometry){let S=this.surfaces&&_.userData.earthTile?_.userData.earthTile(a?.position):hr(_.geometry);S!==_.geometry&&(i.push([_,_.geometry]),_.geometry=S)}let N=Array.isArray(u)?u.map(S=>this.material(S,_,r)):this.material(u,_,r);if(this.surfaces&&!r&&_.userData.afterSourceSpells){let S=it(_,u,N);S&&(_.add(S),p.push(S))}N!==u&&(s.push([_,u]),_.material=N)});let x=t();return n&&x instanceof Promise?(c=!0,x.finally(d)):x}finally{c||d()}}async prepare(e,t,n=[],r){this.grainReady&&await this.grainReady,r||this.syncShadows(e);let l=r??this.world;r||this.resizeTarget(l),this.surfaces&&this.shaftFrame.quality==="high"&&l.width*l.height*18<=64*1024*1024&&(this.resizeTarget(this.before,l),this.packedDepth.setSize(l.width,l.height),this.initTarget(this.packedDepth));let a=this.renderer.getRenderTarget(),s=new dt,i=[];for(let c of n)c.traverse(x=>{let f=x,_="isPoints"in x&&f.material?.vertexShader?.includes("gl_PointSize");if(!f.isMesh&&!_&&!("isSprite"in x)||!f.material||Array.isArray(f.material))return;let u=this.material(f.material,f);if(u===this.hidden)return;if(f.isMesh&&!f.parent&&!f.frustumCulled&&!f.children.length&&f.layers.test(t.layers)){f.visible||(i.push(f),f.visible=!0),s.add(f);return}let m=_?ot(x,u):f.clone(!1);if(m.material=u,m.visible=!0,m.frustumCulled=!1,m.layers.mask=t.layers.mask,s.add(m),this.surfaces){let N=it(m,f.material,u,!0);N&&s.add(N)}});let p,d=[];try{e.traverseVisible(f=>{let _=f;if(!_.isMesh||!_.frustumCulled)return;let u=Array.isArray(_.material)?_.material:[_.material];(_.userData.prewarmOnEntry||u.some(m=>m.userData.gw?.uniforms?.gwT0&&m.userData.gw.uniforms.gwT1))&&(d.push(_),_.frustumCulled=!1)}),e.add(s),this.renderer.setRenderTarget(l);let c=this.renderer,x=()=>this.submit(e,()=>c.compileAsync(e,t));if(!r&&this.surfaces){let f=c.getMRT(),_=c.transparent,u=c.opaque,m=l.textures;c.setMRT(this.surfaces.graph),c.transparent=!1;try{await x(),c.setMRT(null),l.textures=this.surfaces.beauty,c.opaque=!1,c.transparent=_,await x()}finally{l.textures=m,c.setMRT(f),c.transparent=_,c.opaque=u}}else p=x()}finally{for(let c of d)c.frustumCulled=!0;s.removeFromParent();for(let c of i)c.parent===s&&(c.visible=!1);s.clear(),this.renderer.setRenderTarget(a)}await p}resizeTarget(e,t){t?this.size.set(t.width,t.height):this.renderer.getDrawingBufferSize(this.size),e===this.worldTarget&&this.surfaces&&this.size.multiplyScalar(this.internalScale).round(),this.size.set(Math.max(1,this.size.x),Math.max(1,this.size.y)),!(e.width===this.size.x&&e.height===this.size.y)&&(e.setSize(this.size.x,this.size.y),(e===this.before||e===this.after)&&this.initTarget(e))}initTarget(e){this.renderer.initRenderTarget(e)}spellDepth(e){if(!this.depthReady){let t=this.renderer,n=t.getRenderTarget();try{this.packedDepth.setSize(this.world.width,this.world.height),t.setRenderTarget(this.packedDepth),this.packFor(this.world,e).render(t),this.depthReady=!0}finally{t.setRenderTarget(n)}}return this.packedDepth.texture}spell(e,t,n=1){let r=this.renderer;this.resizeTarget(this.before,this.world),r.copyTextureToTexture(this.world.texture,this.before.texture);let l=r.autoClear;try{r.autoClear=!1,e(),r.setRenderTarget(this.world),this.tint.value.setRGB(1,1,1),t&&this.tint.value.copy(t),this.tint.value.multiplyScalar(.2*n);let a=this.tint.value,s=r.backend,i=s.get(this.world.texture).texture,p=this.world.viewport,d=p.x===0&&p.y===0&&p.z===i.width&&p.w===i.height;this.grade&&!this.world.samples&&i.format==="rgba16float"&&i.depthOrArrayLayers===1&&i.mipLevelCount===1&&d&&!this.world.scissorTest&&!r.getScissorTest()&&Math.min(a.r,a.g,a.b)>=0&&Math.max(a.r,a.g,a.b)<=1?(this.grade.draw(s.get(this.before.texture).texture,i,a),r.info.update(this.composite,3,1)):(this.resizeTarget(this.after,this.world),r.copyTextureToTexture(this.world.texture,this.after.texture),this.composite.render(r))}finally{r.autoClear=l,r.setRenderTarget(this.world)}}drawCues(e){if(!this.cueScene.children.length)return;let t=this.renderer,n=t.autoClear;try{t.autoClear=!1,this.submit(this.cueScene,()=>t.render(this.cueScene,e))}finally{t.autoClear=n}}draw(e,t,n){if(!this.pipeline)return;let r=this.renderer,l=r.getRenderTarget();this.resizeTarget(this.world);let a=this.surfaces,s=r.getMRT(),i=r.opaque,p=r.transparent,d=r.autoClear,c=e.background,x=this.world.textures,f=t.projectionMatrix.elements,_=f[8],u=f[9];try{this.jitter?.(this,t),this.syncShadows(e),this.shadows?.update(t),r.setRenderTarget(this.world),this.submit(e,()=>{a&&(r.setMRT(a.graph),r.transparent=!1,r.render(e,t),a.advance(t),r.setMRT(null),this.world.textures=a.beauty,e.background=null,r.transparent=p,r.opaque=!1,r.autoClear=!1),r.render(e,t)},!1,!1,this.hasVisibleSpells?.()!==!1,t),r.opaque=i,r.autoClear=d,this.depthReady=!1,n(),this.drawCues(t)}finally{this.jitter&&(f[8]=_,f[9]=u,t.projectionMatrixInverse.copy(t.projectionMatrix).invert()),this.shadows?.restore(),a&&(e.background=c,this.world.textures=x,r.setMRT(s),r.opaque=i,r.transparent=p,r.autoClear=d),this.cueScene.children.length=0,r.setRenderTarget(l)}this.output?.update(this.shaftSun,t,this.shaftFrame),this.pipeline.render()}drawHeight(e,t,n){let r=this.renderer.getRenderTarget();try{this.renderer.setRenderTarget(n),this.submit(e,()=>this.renderer.render(e,t))}finally{this.renderer.setRenderTarget(r)}}drawOverlay(e,t,n,r,l,a){let s=this.renderer,i=s.getRenderTarget(),p=s.getMRT(),d=s.autoClear,c=n.background,x=s.opaque,f=s.transparent,_=e.textures,u=this.stageSource,m=u?.graph??t;this.sceneTarget=e;try{s.setRenderTarget(e),s.autoClear=!1,n.background=null,this.submit(n,()=>{(m||a)&&(s.setMRT(m),s.transparent=!1,s.render(n,r),s.transparent=f),e.textures=u?.beauty??[e.texture],s.setMRT(null),a?.(),(m||a)&&(s.opaque=!1),s.render(n,r)},!1,!1,this.hasVisibleSpells?.()!==!1,r),s.opaque=x,this.depthReady=!1,l(),this.drawCues(r)}finally{this.cueScene.children.length=0,this.sceneTarget=void 0,this.depthReady=!1,e.textures=_,n.background=c,s.autoClear=d,s.opaque=x,s.transparent=f,s.setRenderTarget(i),s.setMRT(p)}}compileSource(e,t,n){return this.submit(e,()=>this.renderer.compileAsync(e,t,n),!0,!0)}enqueueWarm(e){let t=this.warmQueue.then(e);return this.warmQueue=t.catch(()=>{}),t}drawSource(e,t){this.submit(e,()=>this.renderer.render(e,t),!1,!0)}environment(e,t){let n=this.pmrem??=new Bt(this.renderer);return this.submit(e,()=>n.fromScene(e,0,.1,100,{size:t}))}unbind(){this.setGrain(),this.syncShadows(),this.setSurfaces(!1),this.multisamplePack?.material.dispose(),this.multisamplePack=void 0,this.pack.input.value=this.pack.raw.value=this.worldTarget.depthTexture;for(let e of this.releaseMaterials)e();this.sceneMaterials=new WeakMap,this.output?.dispose(),this.output=void 0,this.shaftSun=void 0,this.pipeline?.dispose(),this.glow?.dispose(),this.pipeline=this.glow=void 0,this.pendingMaterials.clear()}dispose(){this.unbind();for(let e of this.releaseSpellMaterials)e();for(let e of this.owned)e.dispose();this.owned.clear(),this.spellInstanceDraws.dispose(),this.hidden.dispose(),this.pmrem?.dispose(),this.world.dispose(),this.packedDepth.dispose(),this.pack.material.dispose(),this.before.dispose(),this.after.dispose(),this.composite.material.dispose(),this.renderer.dispose(),this.device.destroy()}};async function aa(o,e){let t=navigator.userAgent.includes("Windows")?void 0:{powerPreference:"high-performance"},n=await navigator.gpu?.requestAdapter(t);if(!n)throw new Error("No WebGPU adapter available");let r=await n.requestDevice({requiredFeatures:[...n.features]}),l,a;try{o.width||(o.width=1),o.height||(o.height=1);let s=o.getContext("webgpu");if(!s)throw new Error("WebGPU canvas unavailable");e?.();let i=new Et({canvas:o,context:s,device:r,antialias:!1,alpha:!0});if(await i.init(),l=i,!("isWebGPUBackend"in i.backend))throw new Error("Native WebGPU backend unavailable");return i.setClearColor(new Ee(328967),1),a=new lt(i,r),await a.prepareSpellPasses(),o.dataset.renderer="webgpu",a}catch(s){if(a)a.dispose();else try{l?.dispose()}finally{r.destroy()}throw s}}export{lt as NativeFrame,aa as openNativeFrame};
