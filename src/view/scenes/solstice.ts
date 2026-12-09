import { artMap } from '../astraTexture';
// adapted from MeltTheManual/stonehenge-solstice/index.html at fa8720e58d437c9aee07043b21b7658d536e669e
import * as T from 'three';
import type { Disposer } from '../util';
import { solsticeSite } from '../../run/dungeons/solstice-site';
export const wardWeight = (x: number, z: number) =>
  1 - T.MathUtils.smoothstep(Math.min(Math.hypot(x - 128, z - 74), Math.hypot(x - 44, z - 162), Math.hypot(x - 128, z - 31)), 22, 34);
// Original solar ramp at twelve degrees; the shadow direction is above the source's 9.5° minimum.
export const wardSun = new T.Vector3(0.747, 0.208, -0.63).normalize();
const surveySun = wardSun.clone().applyAxisAngle(new T.Vector3(0,1,0),solsticeSite.yaw);
export function lightAtMonument(x: number, z: number, target: T.Vector3) {
  const alongAvenue = 1 - T.MathUtils.smoothstep(Math.hypot(x-solsticeSite.x,z-solsticeSite.z),20,37);
  return target.copy(wardSun).lerp(surveySun,alongAvenue).normalize();
}
export function solsticeDome(d: Disposer, noise: T.Texture, time: T.IUniform) {
  const v = (x: number, y: number, z: number) => ({ value: new T.Vector3(x, y, z) });
  const shelf = artMap(d, 'overlay.sky');
  const mat = d.add(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.BackSide,
      uniforms: {
        uShelf: { value: shelf.texture }, uShelfReady: shelf.ready,
        wardMix: { value: 0 },
        uZen: v(0.085, 0.19, 0.47),
        uHorA: v(0.47, 0.56, 0.72),
        uHorB: v(0.86, 0.74, 0.6),
        uSunCol: v(1, 0.83, 0.64),
        uSunDir: { value: wardSun.clone() },
        uSunVis: { value: 1 },
        uCloudLit: v(1.15, 1, 0.9),
        uCloudSh: v(0.3, 0.4, 0.63),
        uNoise: { value: noise },
        uTime: time,
      },
      vertexShader:
        'varying vec3 vDir;void main(){vDir=position;vec4 c=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=c.xyww;}',
      fragmentShader: `
uniform float wardMix,uShelfReady;uniform sampler2D uNoise,uShelf; uniform vec3 uZen; uniform vec3 uSunCol; uniform float uSunVis; uniform vec3 uCloudLit; uniform vec3 uCloudSh; uniform float uTime;
varying vec3 vDir;

uniform vec3 uSunDir; uniform vec3 uHorA; uniform vec3 uHorB; uniform float uFogDensity;
vec3 horizonCol(vec3 d){
  vec2 a = normalize(d.xz + vec2(1e-5)), b = normalize(uSunDir.xz + vec2(1e-5));
  float m = max(dot(a, b), 0.0);
  return mix(uHorA, uHorB, m*m*m*(0.35 + 0.65*m));
}
void main(){
  vec3 d = normalize(vDir);
  vec3 hor = horizonCol(d);
  float y = max(d.y, 0.0);
  vec3 col = mix(hor, uZen, 1.0 - exp(-4.4*y));
  float sd = dot(d, uSunDir), mu = max(sd, 0.0);
  col += uSunCol * (0.13*pow(mu, 6.0) + 0.3*pow(mu, 48.0) + 0.9*pow(mu, 700.0)) * uSunVis;
  vec2 cuv = d.xz/(abs(d.y) + 0.1);
  float c1 = texture2D(uNoise, cuv*0.055 + uTime*vec2(0.0011,0.0004)).r;
  float c2 = texture2D(uNoise, cuv*0.19 - uTime*vec2(0.0017,-0.0006)).g;
  float c3 = texture2D(uNoise, vec2(cuv.x*0.03, cuv.y*0.2) + 0.3 + uTime*0.0006).a;
  float cov = smoothstep(0.52, 0.82, c1*0.66 + c2*0.34)*0.85 + smoothstep(0.62, 0.92, c3)*0.3;
  cov = clamp(cov, 0.0, 1.0) * smoothstep(0.0, 0.11, d.y);
  vec3 cc = mix(uCloudSh, uCloudLit, clamp(0.3 + 0.7*pow(mu, 3.0) + (c2 - 0.5)*0.8, 0.0, 1.0));
  col = mix(col, cc, cov*0.85);
  // The source dome, light and environment remain intact; only the high Wardrings cloud bank gains detail.
  vec2 shelfUv=vec2(atan(d.z,d.x)/6.2831853+.5,.5+asin(clamp(d.y,-1.,1.))/3.1415926);
  float shelfLuma=dot(texture2D(uShelf,shelfUv).rgb,vec3(.2126,.7152,.0722));
  col*=1.+(clamp(shelfLuma*2.,0.,1.)-.45)*.28*smoothstep(.04,.23,d.y)*uShelfReady;
  col += uSunCol * smoothstep(0.99993, 0.99997, sd) * 55.0 * uSunVis * (1.0 - 0.7*cov);
  col = mix(col, hor, smoothstep(0.0, -0.015, d.y));
  gl_FragColor = vec4(col,wardMix);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
    }),
  );
  const dome = new T.Mesh(d.add(new T.SphereGeometry(1, 42, 24)), mat);
  dome.frustumCulled = false;
  dome.renderOrder = -100;
  dome.name = 'Solstice sky';
  return dome;
}
