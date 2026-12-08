import { TownScatter } from './lantern-post.js';
// adapted from Leonxlnx/unsung-vale/src/engine/{pipeline,post}.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import * as THREE from 'three';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { AoPass, TAAPass, BloomPass, DEPTH_GLSL, FOG_GLSL } from './vale-post-passes.js';
import { makeTarget, FullscreenPass } from './vale-fullscreen.js';

/** RenderPass replacement for the two Vale scenes. Uses the same camera and world as the playable view. */
export class ValePost extends RenderPass {
  constructor(scene, camera) {
    super(scene, camera);
    this.enabled = false;
    this.terrainFog = true;
    this.bloomScale = 1;
    this.town = false;
    this.camUniforms = {
      uProjInv: { value: camera.projectionMatrixInverse },
      uCamWorld: { value: camera.matrixWorld },
      uCamPos: { value: camera.position },
    };
    const pipe = { camUniforms: this.camUniforms, globals: { uFrame: { value: 0 } }, depthDefines: {} };
    this.frame = pipe.globals.uFrame;
    this.ao = new AoPass(pipe);
    this.taa = new TAAPass(pipe);
    this.bloom = new BloomPass();
    this.stable = new THREE.Matrix4();
    this.fog = new FullscreenPass({
      uniforms: {
        ...this.camUniforms,
        uColor: { value: null },
        uDepth: { value: null },
        uAo: { value: null },
        sky: { value: null },
        uOpen: { value: 1 },
        uHaze: { value: new THREE.Vector4(4e-5, 900, 0.025, 0) },
        uMist: { value: new THREE.Vector4(0.0002, 60, 2, 0) },
      },
      fragment: `${DEPTH_GLSL}
      uniform sampler2D uColor,uDepth,uAo,sky;uniform float uOpen;
      vec3 sampleEnv(vec3 d,float lod){return textureLod(sky,vec2(atan(d.x,-d.z)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.3183099+.5),lod).rgb*8.;}
      vec3 shIrradiance(vec3 d){return sampleEnv(d,5.);}
      float phaseHG(float mu,float g){float g2=g*g;return .0795775*(1.-g2)/pow(max(1.+g2-2.*g*mu,1.e-4),1.5);}
      ${FOG_GLSL}
      void main(){vec3 col=texture(uColor,vUv).rgb;float depth=texture(uDepth,vUv).r;if(!isSky(depth)){vec3 vp=viewPosFromDepth(vUv,depth);vec3 rd=normalize(worldFromView(vp)-uCamPos);float ao=texture(uAo,vUv).r;col*=mix(1.,ao,.9*(1.-.45*clamp(dot(col,vec3(.2126,.7152,.0722))*.6,0.,1.)));
        if(uOpen>.5){vec3 ro=vec3(0.,210.4+uCamPos.y/.3,0.);vec4 f=fogBetween(ro,rd,length(vp)/.3,vec3(.53274,.20791,-.82034),vec3(18.103,14.155,10.320));col=col*f.a+f.rgb;}}
        outColor=vec4(col,1.);}`,
    });
    this.mix = new FullscreenPass({
      uniforms: { cur: { value: null }, bloom: { value: null }, strength: { value: 0.1 } },
      fragment:
        'uniform sampler2D cur,bloom;uniform float strength;void main(){outColor=vec4(mix(texture(cur,vUv).rgb,texture(bloom,vUv).rgb/6.,strength),1.);}',
    });
  }
  setSize(w, h) {
    this.w = Math.max(1, Math.floor(w));
    this.h = Math.max(1, Math.floor(h));
    this.taa.reset = true;
  }
  render(renderer, _write, read) {
    const { scene, camera, w, h } = this;
    if (!this.source || this.source.width !== w || this.source.height !== h) {
      this.source?.dispose();
      this.air?.dispose();
      this.source = makeTarget(w, h, { depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h) });
      this.air = makeTarget(w, h);
      if (this.town) {
        this.scatter ??= new TownScatter(this.camUniforms);
        this.scatter.setSize(w, h);
      }
      this.ao.setSize(w, h);
      this.taa.setSize(w, h);
      this.bloom.setSize(w, h);
    }
    camera.updateMatrixWorld();
    this.stable.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.taa.applyJitter(camera, w, h);
    this.frame.value++;
    const oldFog = scene.fog,
      clear = renderer.autoClear;
    const open = this.terrainFog && scene.environment?.mapping === THREE.EquirectangularReflectionMapping;
    try {
      if (open) scene.fog = null;
      renderer.autoClear = true;
      renderer.setRenderTarget(this.source);
      renderer.clear();
      renderer.render(scene, camera);
      const depth = this.source.depthTexture;
      if (this.town) {
        if (!this.scatter) {
          this.scatter = new TownScatter(this.camUniforms);
          this.scatter.setSize(w, h);
        }
        const current = this.taa.render(renderer, this.source.texture, depth, w, h);
        this.taa.prevViewProj.copy(this.stable);
        this.scatter.render(renderer, current, depth, read, this.bloomScale);
        return;
      }
      this.fog.uniforms.uAo.value = this.ao.render(renderer, depth, camera);
      this.fog.uniforms.uColor.value = this.source.texture;
      this.fog.uniforms.uDepth.value = depth;
      this.fog.uniforms.uOpen.value = open ? 1 : 0;
      this.fog.uniforms.sky.value = open ? scene.environment : null;
      this.fog.render(renderer, this.air);
      const current = this.taa.render(renderer, this.air.texture, depth, w, h);
      this.taa.prevViewProj.copy(this.stable);
      this.mix.uniforms.cur.value = current;
      this.mix.uniforms.bloom.value = this.bloom.render(renderer, current);
      this.mix.uniforms.strength.value = 0.1 * this.bloomScale;
      this.mix.render(renderer, read);
    } finally {
      scene.fog = oldFog;
      renderer.autoClear = clear;
      camera.updateProjectionMatrix();
    }
  }
  dispose() {
    this.scatter?.dispose();
    for (const obj of [
      this.source,
      this.air,
      this.fog,
      this.mix,
      this.ao.pass,
      this.ao.target,
      this.taa.pass,
      this.bloom.up,
      this.bloom.down,
      ...(this.taa.history ?? []),
      ...(this.bloom.mips ?? []),
      ...(this.bloom.ups ?? []),
    ])
      obj?.dispose();
  }
}
