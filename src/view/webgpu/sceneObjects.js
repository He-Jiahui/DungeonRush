import { DirectionalLight, HemisphereLight, PointLight, SpotLight } from 'three';
export { RenderPipeline } from 'three/webgpu';

const classes = {DirectionalLight, HemisphereLight, PointLight, SpotLight};

// The gameplay graph is shared with the r180 renderer. The spell backend is
// pinned to r185 and keys light implementations by constructor identity.
export function prepareSceneObject(renderer, object) {
  if (!object.matrixWorld.determinantAffine) object.matrixWorld.determinantAffine = object.matrixWorld.determinant;
  const library=renderer.library;
  if (object.isLight && !library.getLightNodeClass(object.constructor)) {
    const known = classes[object.type];
    if (known) library.addLight(library.getLightNodeClass(known),object.constructor);
  }
}
