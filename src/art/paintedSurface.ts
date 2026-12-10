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
      bool skinPaint = paintTile == 18.0 || paintTile == 24.0;
      bool hairPaint = paintTile == 20.0 || paintTile == 23.0;
      float pigment = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));
      if (plate || chain) roughnessFactor = mix(chain ? .62 : .54, chain ? .48 : .40, smoothstep(.12,.7,pigment));
      else if (paintTile == 10.0) roughnessFactor = .67;
      else if (paintTile == 11.0 || paintTile == 17.0 || paintTile == 22.0) roughnessFactor = .91;
      else if (hairPaint) roughnessFactor = .53;
      else if (skinPaint) roughnessFactor = .79;
    #endif`,
  ).replace(
    '#include <metalnessmap_fragment>',
    `#include <metalnessmap_fragment>
    #ifdef USE_MAP
      if (plate || chain) metalnessFactor = plate ? .65 : .50;
    #endif`,
  );
  // Use the skinned view-space normal and the scene's existing key. Projected
  // shadows still modulate direct lighting. Only the painted bounce is added.
  shader.fragmentShader = shader.fragmentShader.replace('#include <aomap_fragment>', `
    reflectedLight.directDiffuse *= .86;
    reflectedLight.indirectDiffuse *= 1.18;
    #if NUM_DIR_LIGHTS > 0
      vec3 keyColor = directionalLights[0].color;
      float facingKey = dot(normal, directionalLights[0].direction);
      float softSkin = 0.0, shiny = 1.0 - roughnessFactor;
      #ifdef USE_MAP
        softSkin = skinPaint ? 1.0 : 0.0;
        shiny = plate || chain ? .90 : hairPaint ? .50 : shiny;
      #endif
      float lightBand = smoothstep(-.08 - .20 * softSkin, .35 + .12 * softSkin, facingKey);
      vec3 shadeTint = mix(vec3(.66,.72,.88), vec3(.92,.76,.72), softSkin);
      float styleWeight = 1.0;
      #ifdef DR_COMBAT_SURFACE
        styleWeight = float(skin == 0.0 && uFinish.y == 0.0) * (1.0 - blend);
      #endif
      vec3 bounce = material.diffuseColor * min(vec3(.11), keyColor * .08);
      vec3 paint = material.diffuseColor * min(vec3(.40),keyColor*.28);
      reflectedLight.indirectDiffuse += bounce + styleWeight * paint * mix(shadeTint,vec3(1.,.96,.88),lightBand);
      reflectedLight.directDiffuse *= mix(vec3(1.),mix(shadeTint,vec3(1.06),lightBand),styleWeight);
      float grazing = 1.0 - clamp(dot(normal, normalize(vViewPosition)),0.0,1.0);
      float rim = smoothstep(.56,.94,grazing) * smoothstep(-.10,.65,facingKey);
      reflectedLight.directSpecular += styleWeight * rim * (.045 + .15 * shiny)
        * mix(vec3(.42),diffuseColor.rgb,.5) * min(keyColor,vec3(2.0));
    #endif
    #include <aomap_fragment>`);
}
