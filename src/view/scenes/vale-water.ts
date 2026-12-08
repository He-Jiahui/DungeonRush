// adapted from Leonxlnx/unsung-vale/src/world/water.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import * as T from 'three';
import type { Disposer } from '../util';
import { picture } from './assets';
export function lakeMaterial(d: Disposer, time: T.IUniform) {
  const waves = picture(d, 'vale-waves', true);
  waves.wrapS = waves.wrapT = T.RepeatWrapping;
  return d.add(
    new T.ShaderMaterial({
      uniforms: { uTime: time, uWaves: { value: waves }, sky: { value: picture(d, 'vale-sky') } },
      vertexShader: `varying vec3 vWorld;void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `varying vec3 vWorld;uniform sampler2D sky,uWaves;uniform float uTime;
vec3 waveNormal(vec2 xz, float dist) {
  vec2 w1 = vec2(0.9, 0.35) * uTime;
  vec3 a = texture2D(uWaves, xz / 23.0 + w1 * 0.021).xyz * 2.0 - 1.0;
  vec3 b = texture2D(uWaves, xz / 7.3 - w1.yx * 0.047 + 0.37).xyz * 2.0 - 1.0;
  vec3 c = texture2D(uWaves, xz / 97.0 + w1 * 0.006 + 0.11).xyz * 2.0 - 1.0;
  // Fine ripples fade with distance so the far lake becomes a calm mirror instead of noise.
  float fine = 1.0 / (1.0 + dist * 0.012), mid = 1.0 / (1.0 + dist * 0.0022);
  vec2 n = a.xy * 0.34 * mid + b.xy * 0.22 * fine + c.xy * 0.3;
  return normalize(vec3(n.x, 1.0, n.y));
}


void main(){vec3 V=normalize(cameraPosition-vWorld),N=waveNormal(vWorld.xz,distance(cameraPosition,vWorld));vec3 R=reflect(-V,N);R.y=abs(R.y);
vec2 uv=vec2(atan(R.x,-R.z)*.15915494+.5,asin(R.y)*.3183099+.5);vec3 refl=texture2D(sky,uv).rgb*8.;float fres=.035+.965*pow(1.-max(0.,dot(N,V)),5.);vec3 L=vec3(.53274,.20791,-.82034);vec3 H=normalize(V+L);float a2=.045*.045,nh=max(0.,dot(N,H));float denom=nh*nh*(a2-1.)+1.;vec3 spec=vec3(18.103,14.155,10.320)*min(a2/(3.14159*denom*denom),900.)*(.02+.98*pow(1.-max(0.,dot(V,H)),5.))*max(0.,dot(N,L))*.25;
gl_FragColor=vec4(mix(vec3(.014,.1,.105),refl,fres)+spec,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    }),
  );
}
