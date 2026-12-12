import * as THREE from 'three';
import { getStatus, hasStatusDef } from '../core/registry';
import type { StatusDef, StatusInstance, SurfaceDef } from '../core/types';

export const SKIN = { default: 0, stone: 1, ghost: 2, ghost_water: 3, ghost_fire: 4 } satisfies Record<
  NonNullable<SurfaceDef['skin']>,
  number
>;
export const RIM = { none: 0, eclipse: 1, fullmoon: 2 } satisfies Record<NonNullable<SurfaceDef['rim']>, number>;
// The numeric code doubles as overlay priority.
export const OVERLAY = { veil: 1, rime: 2, phased: 3, calcify: 4, frozen: 5, petrified: 6 } satisfies Record<
  NonNullable<StatusDef['surface']>,
  number
>;
export function resolveOverlay(statuses: readonly Pick<StatusInstance, 'id' | 'stacks'>[]) {
  let best: NonNullable<StatusDef['surface']> | undefined;
  let height = 1;
  for (const status of statuses) {
    if (!hasStatusDef(status.id)) continue;
    const def = getStatus(status.id);
    if (def.surface && (!best || OVERLAY[def.surface] > OVERLAY[best])) {
      best = def.surface;
      height = def.surfaceBy === 'stacks' ? status.stacks / (def.maxStacks ?? 1) : 1;
    }
  }
  return best && { id: best, height };
}
let noise: THREE.DataTexture | undefined;
function grain() {
  if (noise) return noise;
  const data = new Uint8Array(64 * 64);
  let seed = 3741;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  noise = new THREE.DataTexture(data, 64, 64, THREE.RedFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.minFilter = noise.magFilter = THREE.LinearFilter;
  noise.needsUpdate = true;
  return noise;
}
export function surfaceUniforms() {
  return {
    uBreak:{value:0},uSurface: { value: new THREE.Vector4() },
    uFinish: { value: new THREE.Vector4() },
    uGround: { value: new THREE.Color(.24, .21, .19) },
    uMotion: { value: new THREE.Vector4() },
    uGrain: { value: grain() },
    uFrostMap: { value: null as THREE.Texture | null }, uFrostReady: { value: 0 },
  };
}
/** x/y/z/w: skin, overlay, overlay blend, calcify height. Finish: stone palette, rim, tideline, seams. */
export function patchSurface(
  shader: THREE.WebGLProgramParametersWithUniforms,
  uniforms: ReturnType<typeof surfaceUniforms>,
) {
  Object.assign(shader.uniforms, uniforms);
  const common = 'uniform float uBreak;uniform vec4 uSurface, uFinish, uMotion; varying vec3 vBody;';
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + common).replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
      vBody=position; vBody.y/=uMotion.y;
      if(uMotion.z>.5 && uSurface.x>=3. && uSurface.y<5.) {
        float h=clamp(vBody.y,0.,1.);
        transformed.x+=.036*h*sin(12.*h+uMotion.x*3.);
        if(uSurface.x==4.) transformed.y+=.035*h*sin(position.x*21.+uMotion.x*8.);
      }`,
  );
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + common + ' uniform vec3 uGround; uniform sampler2D uGrain,uFrostMap; uniform float uFrostReady;')
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      float skin=uSurface.x, ov=uSurface.y, blend=uSurface.z, h=clamp(vBody.y,0.,1.);
      float roughOverride=-1., grainValue=.5;
      vec3 stone=vec3(.16,.11,.09);
      if(skin>0. || ov>0. || uFinish.z>0. || uFinish.w>0.) {
        grainValue=texture2D(uGrain,vBody.xz*.7+vec2(h*.53,h)).r;
        if(uFinish.x==1.) stone=vec3(.57,.58,.57); else if(uFinish.x==2.) stone=vec3(.28,.32,.25);
        stone*=.64+.55*grainValue;
        if(skin==1.) { diffuseColor.rgb=stone; roughOverride=.9; }
        if(skin>=2.) {
          diffuseColor.rgb*=.42+.12*sin(h*9.+uMotion.x);
          float opacity=uMotion.z>.5?mix(.35,.50,smoothstep(0.,.35,h)):.60;
          if(skin==3.) diffuseColor.rgb+=vec3(.03,.12,.19)*pow(.5+.5*sin(27.*h+uMotion.x*2.+grainValue*2.),4.);
          if(skin==4.) diffuseColor.rgb=vec3(.042,.017,.014)*(.7+.3*grainValue);
          float cover=ov==2.?1.-smoothstep(.21,.28,h):ov==4.?1.-smoothstep(uSurface.w-.02,uSurface.w+.02,h):float(ov>=5. || ov==3.);
          diffuseColor.a*=mix(opacity,1.,cover*blend);
        }
        if(uFinish.z>0. && h*uMotion.y<uFinish.z){diffuseColor.rgb*=.55;roughOverride=.35;}
        if(uFinish.w>0.) diffuseColor.rgb+=vec3(.52,.18,.05)*uFinish.w*(1.-smoothstep(.01,.065,abs(grainValue-.4)));
        if(ov==1. || ov==3.) {diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.31,.48)*(.9+.1*sin(12.*h-uMotion.x)),blend*(ov==1.?.19:.6));}
        if(ov==2. || ov==5.) {
          float mask=ov==5.?blend:blend*(1.-smoothstep(.21,.28,h));
          vec3 ice=vec3(.54,.76,.90)+vec3(.12)*step(.9,grainValue);
          if(uFrostReady>.5){
            vec3 grain=texture2D(uFrostMap,vec2(vBody.x+vBody.z*.45,h*1.8)).rgb;
            ice*=.77+.38*clamp(dot(grain,vec3(.21,.72,.07))*1.7,0.,1.);
          }
          diffuseColor.rgb=mix(diffuseColor.rgb,ice,mask);
          roughOverride=mix(.62,.17,mask);
        }
        if(ov==4. || ov==6.) {
          float mask=ov==6.?blend:blend*(1.-smoothstep(uSurface.w-.02,uSurface.w+.02,h));
          vec3 rock=ov==6.?vec3(dot(stone,vec3(.21,.72,.07))):stone;
          diffuseColor.rgb=mix(diffuseColor.rgb,rock,mask);
          if(ov==4.)diffuseColor.rgb+=vec3(.40)*blend*(1.-smoothstep(.0,.025,abs(h-uSurface.w)));
          roughOverride=mix(.62,.97,mask);
        }
      }
      if(uFinish.y==1. && ov<5.)diffuseColor.rgb*=.22;`,
    )
    .replace(
      '#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nif(roughOverride>=0.) roughnessFactor=roughOverride;',
    )
    .replace(
      '#include <metalnessmap_fragment>',
      '#include <metalnessmap_fragment>\nif(skin==1. || ov>=5.) metalnessFactor=0.;',
    )
    .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      float edge=pow(1.-clamp(dot(nonPerturbedNormal,normalize(vViewPosition)),0.,1.),3.);
      vec3 accent=uRimColor;
      if(skin>=2.)accent+=skin==3.?vec3(.52,.68,.74):skin==4.?mix(vec3(.52,.04,.008),vec3(.99,.76,.33),h*h):vec3(.17,.14,.32);
      if(uFinish.y>0.)accent+=uFinish.y==1.?vec3(.59,.62,.70):vec3(.34,.36,.40);
      if(ov==5.)accent=mix(accent,vec3(.70,.84,.94)+uRimColor*.6,blend);
      if(ov==6.)accent=mix(accent,uRimColor*uMotion.w,blend);
      if(uBreak>0.)accent=mix(accent,vec3(1.,.8,.45),uBreak*step(.15,fract((h+vBody.x*.18)*7.)));
      totalEmissiveRadiance+=accent*edge;`,
    );
}
