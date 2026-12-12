import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import { picture } from './scenes/assets';
import { steppeGround } from './scenes/steppe-ground';
import { Disposer } from './util';
import type { QualityProfile } from './quality';

/** Batch the walkable terraces and their retaining faces. Height and boundaries come from the collision raster. */
export function roadTerrain(l: DungeonLayout, root: THREE.Group, d: Disposer, quality: QualityProfile) {
  if (l.theme.style === 'crag') return; // the valley heightfield includes the playable terraces
  if (l.theme.style === 'steppe') return steppeGround(l, root, d, quality.composer);
  const positions: number[] = [],
    indices: number[] = [];
  function quad(points: number[]) {
    const start = positions.length / 3;
    positions.push(...points);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  const t = l.theme,
    heights = l.elevation!;
  const wallH = 0.4;
  for (let z = 1; z < l.rows - 1; z++)
    for (let x = 1; x < l.cols - 1; x++) {
      const i = z * l.cols + x,
        tile = l.tiles[i];
      if (!tile) continue;
      const y = heights[i] + (tile === 2 ? wallH : tile === 3 ? (t.ledgeHeight ?? 1) : 0);
      quad([x, y, z, x, y, z + 1, x + 1, y, z + 1, x + 1, y, z]);
      for (const [dx, dz, ax, az, bx, bz] of [
        [0, -1, 1, 0, 0, 0],
        [1, 0, 1, 1, 1, 0],
        [0, 1, 0, 1, 1, 1],
        [-1, 0, 0, 0, 0, 1],
      ]) {
        const j = i + dz * l.cols + dx,
          n = l.tiles[j];
        const bottom = n ? heights[j] + (n === 2 ? wallH : n === 3 ? (t.ledgeHeight ?? 1) : 0) : y - 12;
        if (bottom < y - 0.001)
          quad([x + ax, y, z + az, x + bx, y, z + bz, x + bx, bottom, z + bz, x + ax, bottom, z + az]);
      }
    }
  const geo = d.add(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // A retained street can face another court several metres below. Project cobbles in its face plane.
  const uv: number[] = [];
  const normal = geo.getAttribute('normal');
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i],
      y = positions[i + 1],
      z = positions[i + 2],
      k = i / 3;
    if (Math.abs(normal.getY(k)) > 0.5) uv.push(x / 3, z / 3);
    else uv.push(Math.abs(normal.getX(k)) > 0.5 ? z / 3 : x / 3, y / 3);
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const mat = d.add(
    new THREE.MeshStandardMaterial({ map: picture(d, 'lantern-cobble'), roughness: 0.34, metalness: 0.24 }),
  );
  if (t.style === 'town' && mat.map) mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping;
  const terrain = new THREE.Mesh(geo, mat);
  terrain.receiveShadow = true;
  root.add(terrain);
  const apron = new THREE.Mesh(d.add(new THREE.PlaneGeometry(l.cols + 100, l.rows + 100)), mat);
  apron.geometry.rotateX(-Math.PI / 2);
  const au = apron.geometry.getAttribute('uv');
  const ap = apron.geometry.getAttribute('position');
  for (let i = 0; i < au.count; i++) au.setXY(i, (ap.getX(i) + l.cols / 2) / 3, (ap.getZ(i) + l.rows / 2) / 3);
  apron.position.set(l.cols / 2, -0.13, l.rows / 2);
  apron.receiveShadow = true;
  root.add(apron);
}
