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
import { addNaveRoof, dressNaveArches } from './nave-vault';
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
    normalMap = picture(d, name + '-normal', true), response=picture(d,name+'-response',true);
  for (const t of [map, normalMap,response]) t.wrapS = t.wrapT = T.RepeatWrapping;
  return d.add(new T.MeshStandardMaterial({map,normalMap,roughness:1,roughnessMap:response,aoMap:response}));
}
export function sealedScenery(l: DungeonLayout, root: T.Group, d: Disposer) {
  masonryInlays(l,root,d);
  if (l.dungeonId === 'dg.emberfall') {
    const g = d.add(portal()),
      mat = sealedSurface(l, d, false)!;
    // The portal writer supplies measured depth below ledges, cavity and soot for each
    // ashlar face. Keep their scale and distinguish a dark joint from a polished bevel.
    const stone=g.getAttribute('aStone'),wall=g.getAttribute('aWall'),uv=g.getAttribute('uv'),colors=new Float32Array(stone.count*3);
    for(let i=0;i<stone.count;i++){
      const soot=stone.getW(i),ledge=Math.max(0,1-stone.getX(i)/.24),contact=stone.getZ(i)*(1-.19*ledge);
      const trim=wall.getZ(i)>1.5?1.08:1;
      colors[i*3]=trim*contact*(.93-.47*soot);colors[i*3+1]=trim*contact*(.83-.43*soot);colors[i*3+2]=trim*contact*(.69-.35*soot);
      uv.setXY(i,uv.getX(i)*.29,uv.getY(i)*.29);
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3));mat.vertexColors=true;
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
    const updateRoof=addNaveRoof(root,d);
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
    dressNaveArches(b);
    const g = d.add(b.build());
    for (const x of [22, 33, 44, 55])
      for (const z of [12.12, 19.87]) {
        const m = new T.Mesh(g, mat);
        m.position.set(x, 0, z);
        m.castShadow = m.receiveShadow = true;
        root.add(m);
      }
    return updateRoof;
  }
}
