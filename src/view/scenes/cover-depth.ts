import type { Material } from 'three';

/** Apply the combat renderer's root-plane depth to the source plants so floor warnings remain visible. */
export function floorCoverDepth(material: Material, onFloor = 'true'): void {
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + ':floor-cover:' + onFloor;
  material.onBeforeCompile = function (s, renderer) {
    compile.call(this, s, renderer);
    const vary = 'varying vec3 coverWorld; varying float coverRoot;\n';
    s.vertexShader =
      vary +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
      coverWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      coverRoot=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y;`,
      );
    s.fragmentShader =
      vary +
      'uniform mat4 projectionMatrix;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
      float dy=cameraPosition.y-coverWorld.y;gl_FragDepth=gl_FragCoord.z;
      if(dy>.02 && (${onFloor})){float y=coverRoot+.004+clamp(coverWorld.y-coverRoot,0.,1.)*.03;
        vec3 p=cameraPosition+(coverWorld-cameraPosition)*(cameraPosition.y-y)/dy;
        vec4 clip=projectionMatrix*viewMatrix*vec4(p,1.);gl_FragDepth=clamp(.5+.5*clip.z/clip.w,0.,1.);}`,
      );
  };
}
