import { floorCoverDepth } from './cover-depth';
import { treeCard } from './woods';
import { steppeHeight } from './steppe-land';
import type { QualityProfile } from '../quality';
import { withAtmosphere } from '../atmosphere';
import { cropBatch, crops } from './crops';
import { droveCamp } from './drove-camp';
import { buildSurvey, payload, routeDetail } from './route-detail';
import { droveVerge } from './field-edge';
import { steppeGroves } from './steppe-groves';
// adapted from StarKnightt/golden-line/src/vegetation/grass.js and trees.js at 279ad16b35cb5518c3bb581a433df336e0761625
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import { hash2, smoothstep, valueNoise, type Disposer } from '../util';
import { groundOf } from '../ground';
import { picture, batch, pose, prewarmOnEntry } from './assets';
import { solsticeDome, wardWeight } from './solstice';
import { buildPrototype, PROTOS } from './trees.js';
import { stoneMaterial, sarsen, bakeNoise } from './sarsen.js';
import { wardTrailDistance, wardTuft } from './ward-turf';
export function grassland(
  l: DungeonLayout,
  root: T.Group,
  d: Disposer,
  time: T.IUniform,
  sun: T.Vector3,
  quality: QualityProfile,
  native = false,
) {
  const floor = groundOf(l),
    height = steppeHeight(l);
  const updateCrops = crops(l, root, d, time, sun, !quality.composer, quality.pixelRatioCap > 1.5, native);
  droveCamp(l, root, d, time);
  const blades = d.add(wardTuft());
  const green = d.add(new T.MeshLambertMaterial({ side: T.DoubleSide, color: 0x71804a }));
  green.userData.steppe = { kind:'turf', time };
  green.onBeforeCompile = (s) => {
    withAtmosphere(s);
    s.uniforms.uTime = time;
    s.vertexShader =
      'uniform float uTime;varying float tip;\n' +
      s.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
    vec2 root=instanceMatrix[3].xz;float bt=position.y;float gust=.5+.5*sin(dot(root,vec2(.76,.65))*.045-uTime*.6+sin(dot(root,vec2(.65,.76))*.07+uTime*.13)*1.7);float rip=sin(dot(root,vec2(.76,.65))*.9-uTime*2.6);
    vec3 wind=vec3(.83,-.075,.55)*bt*bt*(.06+.24*gust+.045*rip);
    transformed+=vec3(dot(wind,normalize(instanceMatrix[0].xyz)),wind.y,dot(wind,normalize(instanceMatrix[2].xyz)));tip=bt;`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\nobjectNormal=vec3(.28,.93,-.22);',
        );
    s.fragmentShader =
      'varying float tip;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(.47,.63,.60),vec3(1.35,1.22,.96),tip);',
      );
  };
  floorCoverDepth(green);
  // Short Solstice turf at the two Wardrings and their surveyed Avenue.
  const turfTiles: T.InstancedMesh[] = [];
  for (const [cx, cz] of [
    [128, 74],
    [44, 162],
    [128, 31],
  ]) {
    for (let z0 = cz - 32; z0 < cz + 32; z0 += 16)
      for (let x0 = cx - 32; x0 < cx + 32; x0 += 16) {
        const verge: T.Matrix4[] = [];
        for (let k = 0; k < 760; k++) {
          const x = x0 + 16 * hash2(k + 5, z0),
            z = z0 + 16 * hash2(x0, k + 92);
          const way=smoothstep((wardTrailDistance(x,z)-.85)/1.9), drift=valueNoise(x*.23,z*.23);
          if (wardWeight(x, z) > 0.3 && !l.solid[Math.floor(z)*l.cols+Math.floor(x)] &&
              hash2(k+817,x0-z0)<(.045+.955*way)*(.62+.46*drift))
            verge.push(
              pose(x,height(x,z)-.015,z,hash2(k,x0+5)*6.28,(.22+.21*drift+.14*hash2(k,z0+6))*(.46+.54*way)),
            );
        }
        const mesh = batch(root, blades, green, verge, false);
        if (mesh) {
          mesh.name = 'Solstice blades';
          if (native) {
            mesh.removeFromParent();
            mesh.computeBoundingSphere();
            turfTiles.push(mesh);
          }
        }
      }
  }
  if (turfTiles.length) {
    const capacity = turfTiles.reduce((sum, tile) => sum + tile.count, 0);
    cropBatch(root, d, blades, green, 'Solstice blades', capacity, false).tiles.push(...turfTiles);
  }
  const leaves = picture(d, 'foliage', true);
  leaves.flipY = false;
  const lm = d.add(
    new T.MeshStandardMaterial({ map: leaves, alphaTest: 0.42, side: T.DoubleSide, roughness: 0.9 }),
  );
  lm.userData.steppe = { kind:'crown', time };
  lm.onBeforeCompile = (s) => {
    withAtmosphere(s);
    s.vertexShader =
      'attribute vec4 aData; attribute vec3 aColor; varying vec2 vCrown; varying vec3 vBark;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvCrown=aData.xw;vBark=aColor;',
      );
    s.fragmentShader =
      'varying vec2 vCrown; varying vec3 vBark;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `vec4 tx=texture2D(map,vMapUv);diffuseColor.a*=clamp((tx.a-.4)/max(fwidth(tx.a),.03)+.5,0.,1.);vec3 leaf=mix(vec3(.028,.058,.013),vec3(.14,.177,.043),tx.g)*(.25+1.55*tx.r);
        leaf=mix(leaf,vec3(.075,.05,.03)*(.2+1.4*tx.r),step(.5,tx.b));
        diffuseColor.rgb=mix(leaf,vBark*(.45+.9*tx.r),vCrown.y)*mix(.50,1.,vCrown.x);`,
      );
  };
  const placements=steppeGroves(l);
  for (const [type, id] of [0, 2, 4, 6].entries()) {
    const geo = d.add(buildPrototype(PROTOS[id])),
      cells = new Map<string, T.Matrix4[]>();
    for (const [kind, px, pz, sc, angle] of placements) {
      if (kind !== type) continue;
      const x = px / 10,
        z = pz / 10;
      const key = Math.floor(x / 64) + ':' + Math.floor(z / 64);
      const group = cells.get(key) ?? [];
      const tree = pose(x, height(x, z) - 0.11, z, angle / 100, sc / 135);
      const spread = .85 + hash2(px, pz) * .31;
      tree.scale(new T.Vector3(spread, 1, spread));
      group.push(tree);
      cells.set(key, group);
    }
    const card = treeCard(type, d);
    const farTiles: T.InstancedMesh[] = [];
    for (const rows of cells.values()) {
      const center = new T.Vector3();
      for (const matrix of rows) center.add(new T.Vector3().setFromMatrixPosition(matrix));
      center.multiplyScalar(1 / rows.length);
      const lod = new T.LOD();
      lod.position.copy(center);
      root.add(lod);
      const farLevel = native ? new T.InstancedMesh(card.g, card.m, rows.length) : new T.Group();
      if (farLevel instanceof T.InstancedMesh) {
        // Store the far instances in field coordinates before recentering the
        // detailed trees. LOD still controls this tile's visibility and hysteresis.
        rows.forEach((matrix, i) => farLevel.setMatrixAt(i, matrix));
        farLevel.computeBoundingSphere();
        farLevel.layers.disableAll();
        farTiles.push(farLevel);
      }
      for (const matrix of rows) {
        matrix.elements[12] -= center.x;
        matrix.elements[13] -= center.y;
        matrix.elements[14] -= center.z;
      }
      const a = new T.Group();
      const trees = batch(a, geo, lm, rows);
      if (trees) trees.name = 'Golden trees';
      if (farLevel instanceof T.Group) batch(farLevel, card.g, card.m, rows, false);
      lod.addLevel(a, 0);
      lod.addLevel(farLevel, 65, 0.12);
    }
    if (farTiles.length) {
      const capacity = farTiles.reduce((sum, tile) => sum + tile.count, 0);
      cropBatch(root, d, card.g, card.m, 'Golden distant trees', capacity, false).tiles.push(...farTiles);
    }
  }
  const noise = bakeNoise();
  noise.forEach((t) => d.add(t));
  const dome = solsticeDome(d, noise[0], time);
  root.add(dome);
  const stone = stoneMaterial(d, sun, noise, quality.composer),
    moving: { index: number; group: T.Group; angle: number }[] = [];
  droveVerge(l, root, d, height, lm, stone);
  const detailSurvey = buildSurvey(root, d, stone);
  routeDetail('steppe', d, quality.pixelRatioCap > 1.5, async (pack, active) => {
    const source = payload<[number, number, string, number][]>(pack, 'opening-trees.json');
    for (const [kind, prototype] of [['poplar', 2], ['oak', 0]] as const) {
      const matrices: T.Matrix4[] = [];
      for (const [metre, offset, species, size] of source) {
        if (species !== kind) continue;
        const x = 17 + (metre - 1649) * .22, z = 40 - (offset - 15.5) * .27;
        if (l.tiles[Math.floor(z)*l.cols+Math.floor(x)] !== 1)
          matrices.push(pose(x, height(x,z)-.08, z, metre*.09, size));
      }
      const trees = batch(root, d.add(buildPrototype(PROTOS[prototype])), lm, matrices);
      prewarmOnEntry(trees);
      if (trees) trees.name = 'Golden opening treeline';
    }
    await detailSurvey(pack, active);
  });
  l.props.forEach((p, index) => {
    if (p.kind !== 'stalagmite') return;
    const group = new T.Group();
    group.position.set(p.pos.x, floor(p.pos.x, p.pos.z), p.pos.z);
    group.rotation.y = p.yaw;
    root.add(group);
    const h = p.pos.z > 140 ? 5.3 : 4.4;
    const slab = (
      w: number,
      height: number,
      depth: number,
      x: number,
      y: number,
      seed: number,
      cap = false,
    ) => {
      const m = new T.Mesh(d.add(sarsen(w, height, depth, seed, cap)), stone);
      prewarmOnEntry(m);
      m.castShadow = m.receiveShadow = true;
      m.position.set(x, y, 0);
      group.add(m);
    };
    if (index % 3 !== 0) {
      slab(1.36, h, 1.25, -1.05, -0.11, index + 13);
      slab(1.42, h, 1.18, 1.05, -0.11, index + 39);
      slab(3.8, 0.84, 1.37, 0, h - 0.18, index + 103, true);
    } else slab(2.1, h, 1.35, 0, -0.15, index + 51);
    moving.push({ index, group, angle: 0.055 * Math.sin(index) });
  });
  return {
    animate: (_dt: number, eye: T.Vector3) => updateCrops(eye),
    piers: (fallen: readonly number[], outward?: number) => {
      for (const p of moving) {
        const down = fallen.includes(p.index);
        p.group.visible = !(down && p.index === outward);
        p.group.rotation.z = down ? Math.PI * 0.47 : p.angle;
      }
    },
  };
}
