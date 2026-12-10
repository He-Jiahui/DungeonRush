// adapted from zalo/LanternTown/web/{engine/natbloom,master/post,master/look,master/stage}.js at 35caee91a7f8f2bbebe07b7da8265c80dc333ca6
// Natural Bloom: copyright Cody Darr, MIT. See LICENSES/LanternTown-third-party.txt.
import { Vector2 } from 'three';
import { FullscreenPass, makeTarget } from './vale-fullscreen.js';
import { DEPTH_GLSL } from './vale-post-passes.js';
const fogShare = `${DEPTH_GLSL}
 uniform sampler2D depth;float path(vec2 uv){float d=texture(depth,uv).r;vec3 v=viewPosFromDepth(uv,clamp(d,.000001,.99999));float t=(uCamWorld*vec4(v,0.)).y/18.;t+=t>=0.?.001:-.001;return min(400.,max(0.,length(v)*exp(-uCamPos.y/18.)*(1.-exp(-clamp(t,-7.,30.)))/t));}
 float fogShare(float p,float density){return min(.9,1.-exp(-p*p*density*density));}`;
const fogWeights = [0.1, 0.27, 0.45, 0.55, 0.45, 0.38];
export class TownScatter {
  constructor(cameraUniforms) {
    const inputs = { ...cameraUniforms, depth: { value: null }, src: { value: null } };
    this.pack = new FullscreenPass({
      uniforms: inputs,
      fragment: `${fogShare} uniform sampler2D src;void main(){vec3 c=min(max(texture(src,vUv).rgb,0.),256.);float p=path(vUv);outColor=vec4(c,fogShare(p,.04)*dot(c,vec3(1./3.)));}`,
    });
    this.blur = new FullscreenPass({
      uniforms: { src: { value: null }, stepSize: { value: new Vector2() } },
      fragment: `uniform sampler2D src;uniform vec2 stepSize;void main(){outColor=texture(src,vUv)*.22702+(texture(src,vUv+stepSize*1.38461)+texture(src,vUv-stepSize*1.38461))*.31624+(texture(src,vUv+stepSize*3.23076)+texture(src,vUv-stepSize*3.23076))*.07087;}`,
    });
    this.scatter = new FullscreenPass({
      uniforms: { ...inputs, levels: { value: [] }, amount: { value: 1 } },
      fragment: `${fogShare}uniform sampler2D levels[6];uniform float amount;void main(){float p=path(vUv);float f=fogShare(p,.04)*.7;vec3 bloom=vec3(0.),haze=vec3(0.);float total=0.,wall=0.;
 ${fogWeights.map((fw, i) => `{vec4 b=texture(levels[${i}],vUv);bloom+=b.rgb*${((i + 1) / 21).toFixed(8)};float wf=${(fw * (i + 1)).toFixed(5)},lit=b.a/max(dot(b.rgb,vec3(1./3.)),1.e-7);float w=wf*clamp(1.-max(f-lit,0.)*.99,0.,1.);haze+=b.rgb*w;total+=w;wall+=wf;}`).join('\n')}
 float fogFactor=f*total/wall*amount;
 outColor=vec4(bloom*.14*amount*(1.-fogFactor)+haze/max(total,1.e-6)*fogFactor,(1.-.14*amount)*(1.-fogFactor));}`,
    });
    // Resolve only the smooth veil at half resolution. The original colour, HUD
    // contrast and small combat silhouettes stay at the native pixel grid.
    this.join = new FullscreenPass({
      uniforms: {src:{value:null}, scatter:{value:null}, tick:{value:0}},
      fragment: `uniform sampler2D src,scatter;uniform float tick;void main(){
 vec4 fog=texture(scatter,vUv);vec3 c=texture(src,vUv).rgb*fog.a+fog.rgb;
 vec2 q=vUv-.5;c*=1.-dot(q,q)*.35*1.6;c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.03);float grain=fract(sin(dot(vUv*917.3+fract(tick),vec2(12.9898,78.233)))*43758.5453)-.5;outColor=vec4(max(c+grain*.012*(c+.02),0.),1.);}`,
    });
  }
  setSize(w, h) {
    this.release();
    this.pairs = [];
    for (let i = 0; i < 6; i++) {
      w = Math.max(1, Math.floor(w / 2));
      h = Math.max(1, Math.floor(h / 2));
      if (!i) { this.down = makeTarget(w, h); this.veil = makeTarget(w,h); }
      this.pairs.push([makeTarget(w, h), makeTarget(w, h)]);
    }
    this.scatter.uniforms.levels.value = this.pairs.map((p) => p[1].texture);
  }
  render(r, src, depth, out, amount) {
    this.pack.uniforms.src.value = src;
    this.pack.uniforms.depth.value = depth;
    this.pack.render(r, this.down);
    let prev = this.down;
    for (const [a, b] of this.pairs) {
      this.blur.uniforms.src.value = prev.texture;
      this.blur.uniforms.stepSize.value.set(1 / a.width, 0);
      this.blur.render(r, a);
      this.blur.uniforms.src.value = a.texture;
      this.blur.uniforms.stepSize.value.set(0, 1 / b.height);
      this.blur.render(r, b);
      prev = b;
    }
    this.join.uniforms.src.value = src;
    this.scatter.uniforms.depth.value = depth;
    this.scatter.uniforms.amount.value = amount;
    this.scatter.render(r,this.veil);
    this.join.uniforms.scatter.value=this.veil.texture;
    this.join.uniforms.tick.value += 0.618;
    this.join.render(r, out);
  }
  release() {
    this.down?.dispose();
    this.veil?.dispose();
    for (const p of this.pairs ?? []) for (const t of p) t.dispose();
  }
  dispose() {
    this.release();
    for (const p of [this.pack, this.blur, this.scatter, this.join]) p.dispose();
  }
}
