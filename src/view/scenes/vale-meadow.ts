// adapted from Leonxlnx/unsung-vale/src/world/{flora/grass,meadow}.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import { floorCoverDepth } from './cover-depth';
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import { type Disposer, hash2 } from '../util';
import { picture, batch, pose } from './assets';
import { cropBatch } from './crops';
import { cragsWay } from './crags-way';
// Both renderers use the same Unsung Vale blade deformation and pigmentation.
export const valeBladePose = /* glsl */ `
    vec2 xz=rootPosition.xz;float bi=position.z,t=position.y,rr=fract(sin(dot(xz,vec2(.31,.17))+bi*7.1)*173.3),yaw=rr*6.283;vec2 dir=vec2(cos(yaw),sin(yaw));float height=.13+.24*rr+.3*rr*rr*rr;
    float wave=sin(uTime*1.1-dot(xz,vec2(.8,.6))*.22)*.5+sin(uTime*2.3+dot(xz,vec2(.31,.17)))*.25;
    vec2 bend=(dir*(.28+.6*rr)+vec2(.8,.6)*(.22+.3*wave))*t*t;
    transformed=vec3(dir.x*.17+bend.x*height,t*height*(1.-.3*min(dot(bend,bend),1.6)),dir.y*.17+bend.y*height);
    transformed.xz+=vec2(-dir.y,dir.x)*position.x*.03*(1.-t*t*.9);
    vec3 tip=mix(vec3(.07,.19,.028),vec3(.3,.26,.075),.5+.5*sin(xz.x*.09+sin(xz.y*.12)));
    bladePigment=mix(tip*vec3(.58,.66,.6),tip,t);`;

export function valeMeadow(
  l: DungeonLayout,
  root: T.Group,
  d: Disposer,
  h: (x: number, z: number) => number,
  time: T.IUniform,
  native = false,
) {
  const g = d.add(new T.BufferGeometry()),
    pos: number[] = [],
    ix: number[] = [];
  for (let j = 0; j < 3; j++) {
    const o = 5 * j;
    pos.push(-1, 0, j, 1, 0, j, -1, 0.58, j, 1, 0.58, j, 0, 1, j);
    ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  const mat = d.add(new T.MeshLambertMaterial({ side: T.DoubleSide }));
  mat.userData.valeBladeTime = time;
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    const decl = 'varying vec3 bladePigment;';
    s.vertexShader =
      decl +
      'uniform float uTime;\n' +
      s.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
    vec3 rootPosition=instanceMatrix[3].xyz;
    ${valeBladePose}`,
        )
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=vec3(.1,.98,.14);');
    s.fragmentShader =
      decl +
      '\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=bladePigment;',
      );
  };
  const fg = d.add(new T.PlaneGeometry(0.55, 0.82));
  fg.translate(0, 0.41, 0);
  const flowers = ['lupin', 'poppy'].map((n) =>
    d.add(new T.MeshLambertMaterial({ map: picture(d, 'vale-' + n), alphaTest: 0.42, side: T.DoubleSide })),
  );
  for (const m of [mat,...flowers]) floorCoverDepth(m);
  const species = [
    { name: 'Vale blades', geometry: g, material: mat },
    { name: 'Vale lupins', geometry: fg, material: flowers[0] },
    { name: 'Vale poppies', geometry: fg, material: flowers[1] },
  ].map(plant => ({...plant, tiles: [] as T.InstancedMesh[]}));
  const way=cragsWay(l);
  for (let z0 = 0; z0 < l.rows; z0 += 24)
    for (let x0 = 0; x0 < l.cols; x0 += 24) {
      const grass: T.Matrix4[] = [],
        fl: T.Matrix4[][] = [[], []];
      for (let k = 0; k < 310; k++) {
        // Alternate individual tufts and small clumps, within the same tile/instance budget.
        const seed=k%6<3?k-k%6:k, angle=hash2(k+19,x0+z0)*Math.PI*2, r=seed===k?0:.23+.54*hash2(k,z0);
        const x = x0 + .8 + hash2(seed+x0*13, z0+91) * 22.4 + Math.cos(angle)*r,
          z = z0 + .8 + hash2(x0+19,seed+z0*11) * 22.4 + Math.sin(angle)*r,
          y = h(x, z);
        if (
          y < -8 ||
          Math.abs(h(x + 1, z) - y) > 0.5 ||
          Math.abs(h(x, z + 1) - y) > 0.5 ||
          (z < 32 && x > 30 && x < 69)
        )
          continue;
        const wear=Math.max(way.trail(x,z),way.paving(x,z),way.moisture(x,y,z)*.89);
        if(wear>.98 || hash2(k+57,z0+x0)<wear*.95)continue;
        grass.push(pose(x, y - 0.025, z));
        if (k % 8 === 0 && Math.sin(x * 0.13 + z * 0.12) > 0.35)
          for (const angle of [0, Math.PI / 2])
            fl[(x0 + z0) % 5 === 0 ? 1 : 0].push(pose(x, y - 0.03, z, angle + k, 0.56 + 0.33 * hash2(k, 4)));
      }
      for (const [kind, instances] of [grass, ...fl].entries()) {
        const plant = species[kind];
        const tile = batch(root, plant.geometry, plant.material, instances, false);
        if (!tile) continue;
        tile.name = plant.name;
        if (native) {
          tile.removeFromParent();
          tile.computeBoundingSphere();
          plant.tiles.push(tile);
        }
      }
    }
  for (const {tiles, geometry, material, name} of species) {
    if (!tiles.length) continue;
    const capacity = tiles.reduce((sum, tile) => sum + tile.count, 0);
    cropBatch(root, d, geometry, material, name, capacity, false).tiles.push(...tiles);
  }
}
