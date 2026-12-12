import * as T from 'three';
import { fitLivery, type Livery } from './livery';

/** The modular source guard replaces the game's skinned body. Fit the baldric to
 * its visible chest pieces in joint space, without modifying donor geometry or shaders. */
export function sourceLivery(chest: T.Object3D | undefined, material: T.Material, style: Livery, dye: number) {
  if (!chest) return null;
  const pieces: T.BufferGeometry[] = [],
    bounds = new T.Box3();
  for (const node of chest.children) {
    const mesh = node as T.Mesh;
    if (
      !mesh.isMesh ||
      'isSkinnedMesh' in mesh ||
      !mesh.geometry.getAttribute('normal') ||
      !mesh.name.startsWith('chest|') ||
      Array.isArray(mesh.material) ||
      mesh.material.transparent
    )
      continue;
    if (mesh.matrixAutoUpdate) mesh.updateMatrix();
    const g = mesh.geometry.clone().applyMatrix4(mesh.matrix);
    g.computeBoundingBox();
    bounds.union(g.boundingBox!);
    pieces.push(g);
  }
  if (!pieces.length) return null;
  const size = bounds.getSize(new T.Vector3());
  const g = fitLivery(
    pieces,
    { cx: 0, shoulder: bounds.max.y - 0.09 * size.y, halfWidth: size.x * 0.35, length: size.y * 0.88, front: -1 },
    style,
    dye,
    false,
  );
  for (const piece of pieces) piece.dispose();
  if (!g) return null;
  const mesh = new T.Mesh(g, material);
  mesh.name = 'fitted-guard-baldric';
  mesh.receiveShadow = true;
  chest.add(mesh);
  return mesh;
}
