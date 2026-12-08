/** Selected MIT shader passes by mohamedachrefelouafi. Source revisions and license in NOTICE. */
import { AdditiveBlending, Color, IcosahedronGeometry, PlaneGeometry, ShaderMaterial, type IUniform, type Object3D } from 'three';
import { MeshPool } from '../../fxpools';
import { GLSL_NOISE } from '../../util';

/** BeamMaterial's ORB pass. DR supplies its clock, palette and value noise instead of the demo depth pass. */
export function chargePool(parent: Object3D, time: IUniform): MeshPool {
  const shared = `varying vec3 vNormalW, vViewDir; varying float vDisp; uniform float uTime; ${GLSL_NOISE}`;
  const material = new ShaderMaterial({
    name: 'Beam charge orb', transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: time, uCharge: { value: 1 }, uColor: { value: new Color() } },
    vertexShader: `${shared}
      void main() {
        vec2 np = (normal.xy + normal.z * vec2(.7, .35)) * 2.2 - vec2(0., uTime * .8);
        vDisp = fbm(np) * .6 + ridged(np * 1.4) * .4;
        vec4 world = modelMatrix * vec4(position + normal * vDisp * .22, 1.);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = cameraPosition - world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `${shared}
      uniform vec3 uColor; uniform float uCharge;
      void main() {
        float facing = abs(dot(normalize(vViewDir), normalize(vNormalW)));
        float rim = pow(1. - min(facing, 1.), 1.8);
        float heat = clamp(vDisp * .5 + .5, 0., 1.);
        float fil = smoothstep(.74, .98, ridged((vNormalW.xy + vNormalW.z * .5) * 5. + vec2(0., uTime * 1.6)));
        vec3 color = mix(uColor * .35, uColor, heat);
        color = mix(color, vec3(1.), clamp(fil + rim * .35, 0., 1.));
        color += vec3(1.) * fil * 1.6;
        gl_FragColor = vec4(color, (.2 + rim * .9 + fil * .75) * uCharge);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new MeshPool(parent, 8, new IcosahedronGeometry(1, 2), material, time, 29);
}

/** Samurai BladeImpact's burst pass on a camera-facing quad. The native particle pool supplies the sparks. */
export function impactPool(parent: Object3D, time: IUniform): MeshPool {
  const material = new ShaderMaterial({
    name: 'BladeImpact burst', transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uColor: { value: new Color() }, uAge: { value: 0 }, uSize: { value: 1 }, uOpacity: { value: 1 } },
    vertexShader: `varying vec2 vShape; uniform float uSize;
      void main() {
        vShape = uv * 2. - 1.;
        vec4 center = modelViewMatrix * vec4(0., 0., 0., 1.);
        center.xy += position.xy * uSize;
        gl_Position = projectionMatrix * center;
      }`,
    fragmentShader: `varying vec2 vShape; uniform vec3 uColor; uniform float uAge, uOpacity;
      void main() {
        float d = length(vShape);
        if (d > 1.) discard;
        float t = clamp(uAge, 0., 1.);
        float front = 1. - (1. - t) * (1. - t);
        float core = exp(-d * d * 26.) * pow(1. - t, 5.) * 2.4;
        float radius = front * .72;
        float width = .1 * mix(1.5, .5, front);
        float ring = (1. - smoothstep(width, width + .11, abs(d - radius))) * (1. - t);
        float angle = atan(vShape.y, vShape.x) + .35;
        float lobe = pow(max(0., cos(angle * 5.)), 22.);
        float taper = 1. - smoothstep(0., max(front, .001), d);
        float star = lobe * taper * taper * pow(1. - t, 2.6) * 1.6;
        vec3 rgb = uColor * (core + star) + mix(uColor, vec3(1.), .3) * ring;
        gl_FragColor = vec4(rgb, min(1., core + star + ring) * uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new MeshPool(parent, 12, new PlaneGeometry(1, 1), material, time, 30);
}
