// adapted from zalo/LanternTown/web/engine/lite.js at 35caee91a7f8f2bbebe07b7da8265c80dc333ca6
import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import type { DungeonLayout } from '../../core/types';
import { type Disposer } from '../util';
import { picture } from './assets';

/** One flat mirror for the low town/bailey. Mesh only level walkable cells so it never bridges a stair or a void. */
export function wetPaving(l: DungeonLayout, root: T.Group, d: Disposer, time: T.IUniform) {
  const pos: number[] = [],
    idx: number[] = [];
  for (let z = 0; z < l.rows; z++)
    for (let x = 0; x < l.cols; x++) {
      const i = x + z * l.cols;
      if (l.tiles[i] !== 1 || Math.abs(l.elevation?.[i] ?? 0) > 0.05) continue;
      if (l.theme.style === 'citadel' && (x < 88 || x > 157 || z < 60 || z > 105)) continue;
      const k = pos.length / 3;
      pos.push(x, -z, 0, x + 1, -z, 0, x + 1, -z - 1, 0, x, -z - 1, 0);
      idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
    }
  const g = d.add(new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const reflector = new Reflector(g, { textureWidth: 416, textureHeight: 260, multisample: 0, clipBias: 0.002 });
  reflector.name = 'Courtyard paving reflection';
  reflector.camera.userData.reflectionPass = true;
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = 0.11;
  const mat = reflector.material as T.ShaderMaterial;
  mat.transparent = true;
  mat.depthWrite = false;
  mat.uniforms.uTime = time;
  mat.uniforms.uStone = { value: picture(d, 'lantern-cobble') };
  mat.uniforms.uCourt = { value: l.theme.style === 'town' ? 1 : 0 };
  mat.vertexShader =
    'varying vec3 vWorld;\n' +
    mat.vertexShader.replace('vUv = textureMatrix', 'vWorld=(modelMatrix*vec4(position,1.)).xyz; vUv = textureMatrix');
  mat.fragmentShader = `uniform sampler2D tDiffuse,uStone;uniform float uTime,uCourt;varying vec4 vUv;varying vec3 vWorld;
    void main(){vec2 q=vWorld.xz;vec3 tile=texture2D(uStone,fract(q/3.)).rgb;float h=dot(tile,vec3(.3,.6,.1));
    // Sample stone colour in linear light for shading, but derive height from
    // perceptual luminance. Linear night cobbles otherwise all fall below the puddle threshold.
    float surface=sqrt(h);
    float nLo=sqrt(texture2D(uStone,fract(q*.11)).g),nHi=sqrt(texture2D(uStone,fract(q*.93+vec2(.31,.77))).b);
    float wetPatch=smoothstep(.33,.66,nLo*.72+nHi*.28);
    float joint=1.-smoothstep(.24,.53,surface);
    float puddle=wetPatch*joint;
    float tt=uTime*.03;vec2 rip=texture2D(uStone,fract(q*1.3+vec2(tt,tt*.7))).rg-.5;
    vec2 st=vUv.xy/vUv.w+mix(.009,.002,puddle)*rip+vec2(dFdx(surface),dFdy(surface))*.016;
    vec3 reflected=texture2D(tDiffuse,st).rgb*.4;
    for(int i=1;i<=3;i++){float r=float(i)*mix(.006,.0015,puddle);reflected+=(texture2D(tDiffuse,st+vec2(.45*r,r)).rgb+texture2D(tDiffuse,st-vec2(.45*r,r)).rgb)*.1;}
    float facing=abs(normalize(cameraPosition-vWorld).y);
    float fresnel=.025+.975*pow(1.-facing,5.);
    float film=mix(.045,.47,puddle)*fresnel;
    // The opaque paving underneath supplies the stone colour, lighting and shadows.
    // Keep the reflection pass additive in coverage only, without tinting the whole courtyard.
    gl_FragColor=vec4(reflected,film*mix(.92,1.,uCourt));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`;
  // A broad blurred streak needs fewer samples in time than the sharp main view.
  const render = reflector.onBeforeRender.bind(reflector);
  let last = -Infinity;
  const prev = new T.Vector3(Infinity, Infinity, Infinity),
    dir = new T.Quaternion();
  reflector.onBeforeRender = (...args) => {
    const cam = args[2],
      now = performance.now();
    const elapsed = now - last;
    const moved = prev.distanceToSquared(cam.position) > 1 || dir.angleTo(cam.quaternion) > 0.1;
    if (elapsed > (reflector.userData.refreshMs ?? 110) || (moved && elapsed >= 65)) {
      render(...args);
      prev.copy(cam.position);
      dir.copy(cam.quaternion);
      last = now;
    }
  };
  root.add(reflector);
  d.add(reflector);
}
