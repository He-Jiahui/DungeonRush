import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import { makeRng } from '../core/math';
import { Disposer, hash2 } from './util';
import type { QualityProfile } from './quality';

/** Batch the walkable terraces and their retaining faces. Height and boundaries come from the collision raster. */
export function roadTerrain(l: DungeonLayout, root: THREE.Group, d: Disposer, quality: QualityProfile) {
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const tint = new THREE.Color();
  function quad(points: number[], color: number, shade: number) {
    const start = positions.length / 3;
    positions.push(...points);
    tint.setHex(color).multiplyScalar(shade);
    for (let k = 0; k < 4; k++) colors.push(tint.r, tint.g, tint.b);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  const t = l.theme,
    heights = l.elevation!;
  for (let z = 1; z < l.rows - 1; z++)
    for (let x = 1; x < l.cols - 1; x++) {
      const i = z * l.cols + x,
        tile = l.tiles[i];
      if (!tile) continue;
      const y = heights[i] + (tile === 2 ? t.wallHeight : tile === 3 ? (t.ledgeHeight ?? 1) : 0);
      const tone = 0.88 + 0.08 * Math.sin(0.18 * x + 0.11 * z) + 0.09 * hash2(x, z);
      quad([x, y, z, x, y, z + 1, x + 1, y, z + 1, x + 1, y, z], tile === 1 ? t.floor : t.wall, tone);
      for (const [dx, dz, ax, az, bx, bz] of [
        [0, -1, 1, 0, 0, 0],
        [1, 0, 1, 1, 1, 0],
        [0, 1, 0, 1, 1, 1],
        [-1, 0, 0, 0, 0, 1],
      ]) {
        const j = i + dz * l.cols + dx,
          n = l.tiles[j];
        const bottom = n ? heights[j] + (n === 2 ? t.wallHeight : n === 3 ? (t.ledgeHeight ?? 1) : 0) : y - 12;
        if (bottom < y - 0.001)
          quad(
            [x + ax, y, z + az, x + bx, y, z + bz, x + bx, bottom, z + bz, x + ax, bottom, z + az],
            t.wall,
            tone * 0.83,
          );
      }
    }
  const geo = d.add(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mat = d.add(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: THREE.DoubleSide }));
  const terrain = new THREE.Mesh(geo, mat);
  terrain.receiveShadow = true;
  root.add(terrain);
  const rng = makeRng(412),
    dummy = new THREE.Object3D();
  if (t.style === 'steppe' || t.style === 'crag') {
    const count = quality.ambientCount * 12;
    const blades = new THREE.InstancedMesh(
      d.add(new THREE.ConeGeometry(0.065, 0.19, 3)),
      d.add(new THREE.MeshStandardMaterial({ depthWrite: false, color: t.style === 'steppe' ? 0x929052 : 0x769267 })),
      count,
    );
    // Use the root-plane depth for short cover. Keep real depth against actors behind the grass.
    blades.material.depthWrite = true;
    blades.material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 vGrassWorld;varying float vGrassRoot;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
        vGrassWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vGrassRoot=(modelMatrix*instanceMatrix*vec4(0.,-.096,0.,1.)).y;`,
        );
      shader.fragmentShader =
        'uniform mat4 projectionMatrix;varying vec3 vGrassWorld;varying float vGrassRoot;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `#include <opaque_fragment>
        float df=cameraPosition.y-vGrassWorld.y;if(df>.02){vec3 w=cameraPosition+(vGrassWorld-cameraPosition)*(cameraPosition.y-vGrassRoot-.004)/df;vec4 clip=projectionMatrix*viewMatrix*vec4(w,1.);gl_FragDepth=clamp(.5+.5*clip.z/clip.w,0.,1.);}else gl_FragDepth=gl_FragCoord.z;`,
        );
    };
    let used = 0;
    for (let k = 0; k < count * 3 && used < count; k++) {
      const x = rng.range(1, l.cols - 1),
        z = rng.range(1, l.rows - 1),
        i = Math.floor(z) * l.cols + Math.floor(x);
      if (l.tiles[i] !== 1 || l.solid[i]) continue;
      dummy.position.set(x, heights[i] + 0.1, z);
      dummy.rotation.set(0.15, rng.range(0, 6), 0.25);
      dummy.scale.set(1, 0.68 + rng.next() * 0.35, 1);
      dummy.updateMatrix();
      blades.setMatrixAt(used++, dummy.matrix);
    }
    blades.count = used;
    root.add(blades);
    d.add(blades);
  }
}
