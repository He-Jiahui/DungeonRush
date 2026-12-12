// adapted from StarKnightt/golden-line/src/structures/{tunnel,textures}.js at 279ad16b35cb5518c3bb581a433df336e0761625
// adapted from Leonxlnx/unsung-vale/src/world/arch/{kit,archMaterial}.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import type { Disposer } from '../util';
import { picture } from './assets';
import { portal, vault } from './portal.js';
import { boreLining } from './bore';
import { MeshBuilder, column } from './vale-builder.js';
import { arcade, lantern, armillary } from './vale-kit.js';
import { valeSurface } from './vale';
import { masonryInlays } from './masonry-floor';
export function sealedSurface(l: DungeonLayout, d: Disposer, wall: boolean) {
  if (l.dungeonId === 'dg.reliquary') {
    const material = valeSurface(d, wall ? 0 : 4, true);
    // The room uses flat floor quads and translated boxes with separate face normals.
    material.userData.valeInterior.axisAligned = true;
    return material;
  }
  if (l.dungeonId !== 'dg.emberfall') return null;
  const name = wall ? 'golden-brick' : 'golden-ashlar';
  const map = picture(d, name),
    normalMap = picture(d, name + '-normal', true);
  for (const t of [map, normalMap]) t.wrapS = t.wrapT = T.RepeatWrapping;
  return d.add(new T.MeshStandardMaterial({ map, normalMap, roughness: wall ? 0.85 : 0.7 }));
}
export function sealedScenery(l: DungeonLayout, root: T.Group, d: Disposer) {
  masonryInlays(l,root,d);
  if (l.dungeonId === 'dg.emberfall') {
    const g = d.add(portal()),
      mat = sealedSurface(l, d, false)!;
    const barrel = new T.Mesh(d.add(vault()), boreLining(d));
    barrel.position.set(28, 0, 16);
    barrel.scale.x = 0.88;
    barrel.castShadow = barrel.receiveShadow = true;
    root.add(barrel);
    for (const z of [16, 59]) {
      const m = new T.Mesh(g, mat);
      m.scale.setScalar(0.88);
      m.position.set(28, 0, z);
      m.rotation.y = Math.PI;
      m.castShadow = m.receiveShadow = true;
      root.add(m);
    }
  } else if (l.dungeonId === 'dg.reliquary') {
    const mat = valeSurface(d, 'architecture', true),
      b = new MeshBuilder();
    const fittings = new MeshBuilder();
    for (const light of l.lights.filter((v) => v.height === 3.4))
      fittings.at(light.pos.x, 0, light.pos.z, 0, (q: MeshBuilder) => lantern(q, 3.64));
    for (const p of l.props) {
      if (p.kind === 'pillar')
        fittings.at(p.pos.x, 0, p.pos.z, p.yaw, (q: MeshBuilder) => column(q, 0.53, 4.85, { sides: 12 }));
      if (p.kind === 'altar') fittings.at(p.pos.x, 0, p.pos.z, p.yaw, (q: MeshBuilder) => armillary(q, 1.8));
    }
    const detail = new T.Mesh(d.add(fittings.build()), mat);
    detail.castShadow = detail.receiveShadow = true;
    root.add(detail);
    arcade(b, 8, { bay: 4, colH: 2.85, detail: 1 });
    const g = d.add(b.build());
    for (const x of [22, 33, 44, 55])
      for (const z of [12.12, 19.87]) {
        const m = new T.Mesh(g, mat);
        m.position.set(x, 0, z);
        m.castShadow = m.receiveShadow = true;
        root.add(m);
      }
  }
}
