import type { WebGLProgramParametersWithUniforms } from 'three';

/** The paint atlas has four columns and eight rows. Tiles 9–12 carry the
 * source metal, leather, cloth and chainmail. Authored stone/ice overrides
 * are applied later by the combat surface shader. */
export function applyPaintedSurface(shader: WebGLProgramParametersWithUniforms): void {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <roughnessmap_fragment>',
    `#include <roughnessmap_fragment>
    #ifdef USE_MAP
      vec2 paintCell = floor(clamp(vMapUv, 0.0, 0.99999) * vec2(4.0, 8.0));
      float paintTile = paintCell.x + (7.0 - paintCell.y) * 4.0;
      bool plate = paintTile == 9.0, chain = paintTile == 12.0;
      float pigment = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));
      if (plate || chain) roughnessFactor = mix(chain ? .62 : .54, chain ? .48 : .40, smoothstep(.12,.7,pigment));
      else if (paintTile == 10.0) roughnessFactor = .67;
      else if (paintTile == 11.0 || paintTile == 17.0 || paintTile == 22.0) roughnessFactor = .91;
    #endif`,
  ).replace(
    '#include <metalnessmap_fragment>',
    `#include <metalnessmap_fragment>
    #ifdef USE_MAP
      if (plate || chain) metalnessFactor = plate ? .65 : .50;
    #endif`,
  ).replace(
    '#include <aomap_fragment>',
    `reflectedLight.directDiffuse *= .86;
    reflectedLight.indirectDiffuse *= 1.18;
    #if NUM_DIR_LIGHTS > 0
      // A little bounced key light keeps the painted folds readable in shadow.
      reflectedLight.indirectDiffuse += material.diffuseColor * min(vec3(.11), directionalLights[0].color * .08);
    #endif
    #include <aomap_fragment>`,
  );
}
