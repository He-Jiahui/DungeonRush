import { DirectionalLight, HemisphereLight, PointLight, SpotLight } from 'three';
export { RenderPipeline } from 'three/webgpu';

const classes = {DirectionalLight, HemisphereLight, PointLight, SpotLight};
const nativeSunMatrices = new DirectionalLight().shadow.updateMatrices;
const primed = new WeakSet();

// The gameplay graph is shared with the r180 renderer. The spell backend is
// pinned to r185 and keys light implementations by constructor identity.
export function prepareSceneObject(renderer, object, drawing = true) {
  if (!object.matrixWorld.determinantAffine) object.matrixWorld.determinantAffine = object.matrixWorld.determinant;
  const library=renderer.library;
  if (object.isLight && !library.getLightNodeClass(object.constructor)) {
    const known = classes[object.type];
    if (known) library.addLight(library.getLightNodeClass(known),object.constructor);
  }
  // A dormant spot can be sampled before its first shadow render. r185 then
  // replaces the sampled depth allocation mid-draw when the first cast lands.
  if (object.isSpotLight && object.castShadow && !object.shadow.autoUpdate && !primed.has(object.shadow)) {
    object.shadow.needsUpdate = true;
    // A compile can visit the light before the first render. CastLight.clear
    // cancels its refresh while idle, so only a draw may consume the prime.
    if (drawing) primed.add(object.shadow);
  }
  // r180 remaps the sun's clip-space Z from [-1,1]. The native shadow camera already
  // projects to [0,1]. Use the renderer's matrix update on the same fitted shadow camera.
  if (object.isDirectionalLight && object.castShadow && !(object instanceof DirectionalLight) &&
      !Object.hasOwn(object.shadow,'updateMatrices')) {
    object.shadow.updateMatrices = nativeSunMatrices;
  }
}
