import { InstancedMesh, MeshStandardMaterial } from 'three/webgpu';

function compatibleAttribute(a, b) {
  return a && b && a.array.constructor === b.array.constructor && a.array.length === b.array.length &&
    a.itemSize === b.itemSize && a.normalized === b.normalized;
}

// A donor pool can rebuild its mesh topology when the source settings change.
// Keep our buffers across casts only while their layout still matches.
function matchesLayout(geometry, source) {
  const names = Object.keys(source.attributes);
  return names.length === Object.keys(geometry.attributes).length &&
    names.every(name => compatibleAttribute(geometry.attributes[name], source.attributes[name])) &&
    ((!geometry.index && !source.index) || compatibleAttribute(geometry.index, source.index));
}

// r185 keys instanced pipelines by mesh identity and releases them with their
// geometry or material. Own all three for each supported source variant.
export class SpellInstanceDraws {
  slots = new Map();

  acquire(source) {
    if (!source.isInstancedMesh || source.instanceColor || source.morphTexture ||
        source.material.type !== 'MeshStandardMaterial' || !source.material.visible) return;
    const variant = source.userData.spellInstanceDraw ?? source.name;
    if (!/^(?:ShardCrystals[012]|RendShards[01]|EarthPlates|EarthBoulders|PortalStones:[01]|MeteorDebris)$/.test(variant)) return;
    let slot = this.slots.get(variant);
    if (!slot) {
      const mesh = new InstancedMesh(source.geometry.clone(), new MeshStandardMaterial(), source.instanceMatrix.count);
      mesh.name = variant;
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      slot = { mesh, sourceGeometry: null, sourceMaterial: null, materialVersion: -1, versions: new Map() };
      this.slots.set(variant, slot);
    }
    const {mesh, versions} = slot;
    // A preview compile may still own this draw object. Use the donor mesh
    // directly if another pass needs the same variant concurrently.
    if (mesh.parent || source.count > mesh.instanceMatrix.count) return;

    const src = source.geometry;
    if (slot.sourceGeometry !== src) {
      if (!matchesLayout(mesh.geometry, src)) {
        mesh.geometry.dispose();
        mesh.geometry = src.clone();
      }
      mesh.geometry.boundingSphere = src.boundingSphere?.clone() ?? null;
      versions.clear();
      slot.sourceGeometry = src;
    }
    const sync = (input, output) => {
      if (versions.get(input) === input.version) return;
      output.array.set(input.array);
      output.needsUpdate = true;
      versions.set(input, input.version);
    };
    for (const [name, attribute] of Object.entries(src.attributes)) sync(attribute, mesh.geometry.attributes[name]);
    if (src.index) sync(src.index, mesh.geometry.index);
    mesh.geometry.setDrawRange(src.drawRange.start, src.drawRange.count);
    mesh.instanceMatrix.array.set(source.instanceMatrix.array.subarray(0, source.count * 16));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.count = source.count;
    mesh.layers.mask = source.layers.mask;
    mesh.castShadow = source.castShadow;
    mesh.receiveShadow = source.receiveShadow;
    mesh.renderOrder = source.renderOrder;
    mesh.matrixWorld.copy(source.matrixWorld);
    const material = mesh.material, live = source.material;
    if (live !== slot.sourceMaterial || live.version !== slot.materialVersion) {
      material.copy(live);
      material.onBeforeCompile = live.onBeforeCompile;
      material.customProgramCacheKey = live.customProgramCacheKey;
      material.needsUpdate = true;
      slot.sourceMaterial = live;
      slot.materialVersion = live.version;
    }
    // Source abilities update these material properties from their live settings.
    material.depthWrite = false;
    material.opacity = live.opacity;
    material.color.copy(live.color);
    material.emissive.copy(live.emissive);
    material.emissiveIntensity = live.emissiveIntensity;
    material.metalness = live.metalness;
    material.roughness = live.roughness;
    material.envMapIntensity = live.envMapIntensity;
    return mesh;
  }

  dispose() {
    for (const {mesh} of this.slots.values()) {
      mesh.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.slots.clear();
  }
}
