// The post/rail profiles and spacing are from StarKnightt/golden-line/src/structures/lineside.js
// at 279ad16b35cb5518c3bb581a433df336e0761625 (MIT, see NOTICE §4).
import * as T from 'three';
import { Writer } from './writer.js';
import { batch, pose, prewarmOnEntry } from './assets';
import { hash2, type Disposer } from '../util';
import { buildPrototype, PROTOS } from './trees.js';
import { sarsen } from './sarsen.js';
import type { DungeonLayout } from '../../core/types';

type Height = (x: number, z: number) => number;
export function droveVerge(
  l: DungeonLayout,
  root: T.Group,
  d: Disposer,
  height: Height,
  foliage: T.Material,
  stone: T.Material,
) {
  const outside = (x: number, z: number) => l.tiles[Math.floor(z) * l.cols + Math.floor(x)] !== 1;
  const post = new Writer(),
    rail = new Writer();
  post.frustum(0, -0.45, 0, 0.14, 0.13, 0.12, 0.11, 1.56, { top: true, bottom: true });
  post.frustum(0, 1.11, 0, 0.12, 0.11, 0.045, 0.04, 0.075, {});
  rail.cube(0.07, 0, 0.5, 0.034, 0.1, 1.04);
  const wood = d.add(new T.MeshStandardMaterial({ color: 0x776a56, roughness: 0.94 }));
  const posts: T.Matrix4[] = [],
    rails: T.Matrix4[] = [],
    thorns: T.Matrix4[] = [],
    bracken: T.Matrix4[] = [];
  // Short runs on the field side, with returns into the hedge. No timber crosses the 12 m departure gap.
  for (const run of [
    [
      [29.2, 16],
      [30.1, 30],
      [31.6, 40.5],
      [24, 42],
    ],
    [
      [54, 43],
      [65, 40],
      [76, 42],
    ],
  ]) {
    let previous: T.Vector3 | undefined;
    for (let segment = 1; segment < run.length; segment++) {
      const [x0, z0] = run[segment - 1],
        [x1, z1] = run[segment];
      const bays = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.7);
      for (let i = segment === 1 ? 0 : 1; i <= bays; i++) {
        const t = i / bays,
          x = x0 + t * (x1 - x0),
          z = z0 + t * (z1 - z0);
        if (!outside(x, z)) {
          previous = undefined;
          continue;
        }
        const at = new T.Vector3(x, height(x, z), z);
        posts.push(pose(x, at.y, z, 0.11 * hash2(i, segment)));
        if (previous) {
          const dir = at.clone().sub(previous);
          const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), dir.clone().normalize());
          for (const h of [0.52, 0.94])
            rails.push(
              new T.Matrix4().compose(
                previous.clone().add(new T.Vector3(0, h, 0)),
                q,
                new T.Vector3(1, 1, dir.length()),
              ),
            );
        }
        previous = at;
        if ((i + segment) % 3 !== 0) {
          const bx = x - 1.2 - hash2(z, x),
            bz = z + 0.6;
          if (outside(bx, bz))
            (i % 3 ? bracken : thorns).push(
              pose(bx, height(bx, bz) - 0.05, bz, i * 1.8, 0.62 + hash2(i, z) * 0.38),
            );
        }
      }
    }
  }
  prewarmOnEntry(batch(root, d.add(post.geometry()), wood, posts));
  prewarmOnEntry(batch(root, d.add(rail.geometry()), wood, rails));
  // Thorn clumps break up the toe of the designed chalk ledge, leaving the sightline to the ring open.
  for (let i = 0; i < 58; i++) {
    const x = 22 + i * 1.68 + hash2(i, 35),
      z = 104.3 + hash2(i, 86) * 1.12;
    if (outside(x, z) && (Math.sin(i * 0.36) > 0.1 || i % 5 === 0))
      thorns.push(pose(x, height(x, z) - 0.14, z, hash2(i, 4) * 6, 0.68 + hash2(i, 9) * 0.65));
  }
  prewarmOnEntry(batch(root, d.add(buildPrototype(PROTOS[8])), foliage, thorns));
  prewarmOnEntry(batch(root, d.add(buildPrototype(PROTOS[9])), foliage, bracken));
  // LEVEL-ashwind-steppe §4: paired stones on the edges of the Stone Row crest, under 3.5 m high.
  // Use the same Solstice geology as the Wardrings; these are scenery, outside the floor raster.
  for (let j = 0; j < 2; j++) {
    const placements: T.Matrix4[] = [];
    for (let i = 0; i < 5; i++)
      for (const z of [105.7, 128.4]) {
        if ((i + Math.floor(z)) % 2 !== j) continue;
        const x = 33 + i * 10;
        if (outside(x, z))
          placements.push(pose(x, height(x, z) - 0.12, z, hash2(x, z) * 0.65, 0.8 + hash2(z, x) * 0.19));
      }
    // The stone material takes its grain from local coordinates; retain each stone's transform.
    const g = d.add(sarsen(1.15, 3.15, 0.95, 318 + j, false));
    for (const matrix of placements) {
      const mesh = new T.Mesh(g, stone);
      prewarmOnEntry(mesh);
      matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
      mesh.castShadow = mesh.receiveShadow = true;
      root.add(mesh);
    }
  }
}
