import type { WebGLProgramParametersWithUniforms } from 'three';

/** The packed detail map on combat rigs shares the diffuse atlas UVs. Editor
 * previews and Low use only the colour sheet and per-material response. */
export function applyPaintedSurface(shader: WebGLProgramParametersWithUniforms): void {
  shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
    #include <map_fragment>
    #ifdef USE_NORMALMAP_TANGENTSPACE
      vec4 grain = texture2D(normalMap, vNormalMapUv);
      diffuseColor.rgb *= .70 + .60 * grain.a;
    #endif`).replace(
    '#include <roughnessmap_fragment>',
    `#include <roughnessmap_fragment>
    #ifdef USE_MAP
      vec2 paintCell = floor(clamp(vMapUv, 0.0, 0.99999) * vec2(4.0, 8.0));
      float paintTile = paintCell.x + (7.0 - paintCell.y) * 4.0;
      bool plate = paintTile == 9.0, chain = paintTile == 12.0;
      bool skinPaint = paintTile == 18.0 || paintTile == 24.0 ||
        (paintTile == 0.0 && diffuseColor.r > .25 && diffuseColor.g < .73 * diffuseColor.r);
      bool hairPaint = paintTile == 20.0 || paintTile == 23.0;
      bool fabric = paintTile == 11.0 || paintTile == 17.0 || paintTile == 22.0 || paintTile == 25.0 || paintTile == 26.0;
      float pigment = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));
      if (plate || chain) roughnessFactor = (chain ? .61 : .49) - .15 * smoothstep(.07,.61,pigment);
      else if (paintTile == 10.0) roughnessFactor = .64;
      else if (paintTile == 14.0) roughnessFactor = .85;
      else if (fabric) roughnessFactor = .86;
      else if (hairPaint) roughnessFactor = .46;
      else if (skinPaint) roughnessFactor = .54;
      #ifdef USE_NORMALMAP_TANGENTSPACE
        roughnessFactor = clamp(roughnessFactor + grain.b - .5, .28, .98);
      #endif
    #endif`,
  ).replace(
    '#include <metalnessmap_fragment>',
    `#include <metalnessmap_fragment>
    #ifdef USE_MAP
      if (plate || chain) metalnessFactor = plate ? .65 : .50;
    #endif`,
  );
  // Use Three's attenuated, shadowed light for warm diffusion at the terminator.
  // Never add a second, unshadowed key on the far side of a wall.
  shader.fragmentShader = shader.fragmentShader.replace('#include <lights_physical_pars_fragment>', `
    #include <lights_physical_pars_fragment>
    #ifdef USE_NORMALMAP_TANGENTSPACE
      float drSkinWrap = 0.;
      void drActorLight(IncidentLight light, vec3 p, vec3 n, vec3 v, vec3 coat, PhysicalMaterial m, inout ReflectedLight acc) {
        RE_Direct_Physical(light,p,n,v,coat,m,acc);
        float nl = dot(n,light.direction);
        float wrap = max(0., (nl+.38)/1.38) - max(0.,nl);
        acc.directDiffuse += light.color * m.diffuseColor * vec3(.18,.065,.034) * drSkinWrap * wrap;
      }
      #undef RE_Direct
      #define RE_Direct drActorLight
    #endif`).replace('#include <normal_fragment_maps>', `
    #if defined(USE_NORMALMAP_TANGENTSPACE) && defined(USE_MAP)
      float relief = 1.;
      #ifdef DR_COMBAT_SURFACE
        relief -= .85 * blend * float(ov >= 4.);
      #endif
      drSkinWrap = skinPaint ? relief : 0.;
      normal = normalize(tbn * vec3((grain.rg * 2. - 1.) * relief, 1.));
    #else
      #include <normal_fragment_maps>
    #endif`);
  shader.fragmentShader = shader.fragmentShader.replace('#include <aomap_fragment>', `
    vec3 groundTint = vec3(.24,.21,.19);
    #ifdef DR_COMBAT_SURFACE
      groundTint = uGround;
    #endif
    float sky = smoothstep(-.75,.8,inverseTransformDirection(nonPerturbedNormal,viewMatrix).y);
    vec3 bounce = mix(groundTint,vec3(.31,.34,.39),sky);
    reflectedLight.directDiffuse *= .91;
    reflectedLight.indirectDiffuse += material.diffuseColor * bounce;
    #ifdef USE_MAP
      float fuzz = 1. - smoothstep(.04,.64,abs(dot(nonPerturbedNormal,normalize(vViewPosition))));
      reflectedLight.directSpecular += reflectedLight.directDiffuse * fuzz * (fabric ? .29 : hairPaint ? .16 : 0.);
    #endif
    #include <aomap_fragment>`);
}
