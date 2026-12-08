import { floorCoverDepth } from './cover-depth';
import { treeCard } from './woods';
import { field } from './fields';
import { trees as fieldTrees } from './golden-fields.json';
// adapted from StarKnightt/golden-line/src/vegetation/grass.js and trees.js at 279ad16b35cb5518c3bb581a433df336e0761625
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import { hash2, type Disposer } from '../util';
import { groundOf } from '../ground';
import { picture, batch, pose } from './assets';
import { terrainApron } from './apron';
import { solsticeDome, wardWeight } from './solstice';
import { wheatFar, wheatMid } from './wheat.js';
import { buildPrototype, PROTOS } from './trees.js';
import { stoneMaterial, sarsen, bakeNoise, bladeGeo } from './sarsen.js';
export function grassland(l: DungeonLayout, root: T.Group, d: Disposer, time: T.IUniform, sun: T.Vector3) {
  const floor = groundOf(l),
    height = terrainApron(l, (x, z) => field(x, z, 0), 12);
  const t = picture(d, 'wheat', true);
  t.flipY = false;
  const wm = d.add(new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, roughness: 0.92, alphaTest: 0.5 }));
  wm.onBeforeCompile = (s) => {
    s.uniforms.uWindTime = time;
    s.vertexShader =
      'attribute vec4 aBlade;uniform float uWindTime;varying float vLift; varying float vField;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      vec3 ctr=instanceMatrix[3].xyz;vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float distanceFromEye=distance(ctr.xz,cameraPosition.xz);
      // The original shows individual stems near the eye. A distant crop card must never stand at full height in that ring.
      float ring=aBlade.z>2.5?smoothstep(7.,20.,distanceFromEye):1.;transformed.y=transformed.y*ring-(1.-ring)*.12;
      transformed+=right*aBlade.x;
      transformed.x+=aBlade.y*aBlade.y*(.07*sin(ctr.x*.34+ctr.z*.19+uWindTime*1.75)+.035*sin(ctr.z+uWindTime*3.));vLift=aBlade.y;vField=.5+.5*sin(ctr.x*.083+sin(ctr.z*.115)*2.)*cos(ctr.z*.056);`,
      );
    s.fragmentShader =
      'varying float vLift; varying float vField;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `vec4 tx=texture2D(map,vMapUv);diffuseColor.a*=clamp((tx.a-.4)/max(fwidth(tx.a),.03)+.5,0.,1.);
      diffuseColor.rgb=mix(mix(vec3(.016,.01,.0025),vec3(.11,.062,.012),smoothstep(.04,.46,vLift)),mix(vec3(.235,.128,.021),vec3(.43,.256,.05),smoothstep(.6,.86,vLift)),smoothstep(.46,.92,vLift))*(.55+.62*vField)*(.34+.95*tx.r)*mix(vec3(1.),vec3(.84,.76,.66),smoothstep(.86,.98,tx.g))*mix(.28,1.,smoothstep(0.,.75,vLift));`,
      );
  };
  const wg = d.add(wheatFar());
  const normals = new Float32Array(wg.getAttribute('position').count * 3);
  for (let i = 0; i < normals.length; i += 3) {
    normals[i] = 0.34;
    normals[i + 1] = 0.88;
    normals[i + 2] = 0.32;
  }
  wg.setAttribute('normal', new T.BufferAttribute(normals, 3));
  const { p, ix } = bladeGeo(true);
  const blades = d.add(new T.BufferGeometry());
  blades.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  blades.setIndex(ix);
  blades.computeVertexNormals();
  const green = d.add(new T.MeshLambertMaterial({ side: T.DoubleSide, color: 0x566a32 }));
  green.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    s.vertexShader =
      'uniform float uTime;varying float tip;\n' +
      s.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
    vec2 root=instanceMatrix[3].xz;float bt=position.y;float gust=.5+.5*sin(dot(root,vec2(.76,.65))*.045-uTime*.6+sin(dot(root,vec2(.65,.76))*.07+uTime*.13)*1.7);float rip=sin(dot(root,vec2(.76,.65))*.9-uTime*2.6);
    transformed.x=position.x*.20+bt*bt*(gust*.35+.07*rip);transformed.z=position.z*bt*bt*.24;tip=bt;`,
        )
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=vec3(.28,.93,-.22);');
    s.fragmentShader =
      'varying float tip;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=mix(.70,1.3,tip);',
      );
  };
  floorCoverDepth(wm);
  floorCoverDepth(green);
  for (let z0 = -32; z0 < l.rows + 32; z0 += 16)
    for (let x0 = -32; x0 < l.cols + 32; x0 += 16) {
      const matrices: T.Matrix4[] = [],
        verge: T.Matrix4[] = [];
      for (let k = 0; k < 128; k++) {
        const x = x0 + 16 * hash2(x0 + k * 31, z0 + 17),
          z = z0 + 16 * hash2(x0 - 77, z0 + k * 23);
        const i = Math.floor(z) * l.cols + Math.floor(x);
        const on = x >= 0 && x < l.cols && z >= 0 && z < l.rows && l.tiles[i] === 1;
        const road =
          on &&
          (Math.abs(x - 44 - 1.2 * Math.sin(z * 0.14)) < 3.1 ||
            Math.abs(z - 74) < 3 ||
            Math.abs(z - 135) < 3 ||
            Math.abs(x - 128) < 2.6);
        if (road || (on && l.solid[i])) continue;
        const ward = wardWeight(x, z);
        if (ward < 0.3 && field(x, z, 4) < 0.16) continue;
        (ward > 0.3 ? verge : matrices).push(
          pose(
            x,
            height(x, z) - 0.04,
            z,
            ward > 0.3 ? 6 * hash2(k, x0) : 0,
            (ward > 0.3 ? 0.34 : 0.9) * (0.8 + hash2(k + x0, z0) * 0.38),
          ),
        );
      }
      if (verge.length) {
        for (let k = 0; k < 740; k++) {
          const x = x0 + 16 * hash2(k + 5, z0),
            z = z0 + 16 * hash2(x0, k + 92);
          if (wardWeight(x, z) > 0.45)
            verge.push(pose(x, height(x, z) - 0.018, z, hash2(k, x0 + 5) * 6, 0.23 + hash2(k, z0 + 6) * 0.18));
        }
        const grass = batch(root, blades, green, verge, false);
        if (grass) grass.name = 'Solstice blades';
      }
      const m = batch(root, wg, wm, matrices, false);
      if (m) {
        m.name = 'Golden clumps';
        m.computeBoundingSphere();
        m.boundingSphere!.radius += 1;
      }
    }
  // The near strip uses the nine-stalk mid mesh with real ribbons, grain heads and awns instead of enlarging the far cards.
  const near = d.add(wheatMid()),
    np = near.getAttribute('position').count;
  const normal = new Float32Array(np * 3);
  for (let i = 0; i < np; i++) {
    normal[i * 3] = 0.34;
    normal[i * 3 + 1] = 0.88;
    normal[i * 3 + 2] = 0.32;
  }
  near.setAttribute('normal', new T.BufferAttribute(normal, 3));
  for (let z0 = 3; z0 < 100; z0 += 12) {
    const rows: T.Matrix4[] = [];
    for (let k = 0; k < 380; k++) {
      const z = z0 + 12 * hash2(k, z0),
        x = 44 + 1.2 * Math.sin(z * 0.14) + (k % 2 ? 1 : -1) * (2.6 + 6.5 * hash2(k + 73, z0));
      rows.push(pose(x, height(x, z), z, 0, 0.81));
    }
    batch(root, near, wm, rows, false);
  }
  const leaves = picture(d, 'foliage', true);
  leaves.flipY = false;
  const lm = d.add(new T.MeshStandardMaterial({ map: leaves, alphaTest: 0.42, side: T.DoubleSide, roughness: 0.9 }));
  lm.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec4 aData; varying float vCrown;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrown=aData.x;');
    s.fragmentShader =
      'varying float vCrown;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `vec4 tx=texture2D(map,vMapUv);diffuseColor.a*=clamp((tx.a-.4)/max(fwidth(tx.a),.03)+.5,0.,1.);diffuseColor.rgb=mix(vec3(.032,.057,.012),vec3(.14,.155,.033),tx.g)*(.45+1.35*tx.r)*mix(.32,1.,vCrown);`,
      );
  };
  for (const [type, id] of [0, 2, 4, 6].entries()) {
    const geo = d.add(buildPrototype(PROTOS[id])),
      cells = new Map<string, T.Matrix4[]>();
    for (const [kind, px, pz, sc, angle] of fieldTrees) {
      if (kind !== type) continue;
      const x = px / 10,
        z = pz / 10;
      if (x >= 0 && z >= 0 && x < l.cols && z < l.rows && l.tiles[Math.floor(z) * l.cols + Math.floor(x)] === 1)
        continue;
      const key = Math.floor(x / 64) + ':' + Math.floor(z / 64);
      const group = cells.get(key) ?? [];
      group.push(pose(x, height(x, z) - 0.11, z, angle / 100, sc / 135));
      cells.set(key, group);
    }
    const card = treeCard(type, d);
    for (const rows of cells.values()) {
      const center = new T.Vector3();
      for (const matrix of rows) center.add(new T.Vector3().setFromMatrixPosition(matrix));
      center.multiplyScalar(1 / rows.length);
      const lod = new T.LOD();
      lod.position.copy(center);
      root.add(lod);
      for (const matrix of rows) {
        matrix.elements[12] -= center.x;
        matrix.elements[13] -= center.y;
        matrix.elements[14] -= center.z;
      }
      const a = new T.Group(),
        b = new T.Group();
      const trees = batch(a, geo, lm, rows);
      if (trees) trees.name = 'Golden trees';
      batch(b, card.g, card.m, rows, false);
      lod.addLevel(a, 0);
      lod.addLevel(b, 65, 0.12);
    }
  }
  const noise = bakeNoise();
  noise.forEach((t) => d.add(t));
  const dome = solsticeDome(d, noise[0], time);
  root.add(dome);
  const stone = stoneMaterial(d, sun, noise),
    moving: { index: number; group: T.Group; angle: number }[] = [];
  l.props.forEach((p, index) => {
    if (p.kind !== 'stalagmite') return;
    const group = new T.Group();
    group.position.set(p.pos.x, floor(p.pos.x, p.pos.z), p.pos.z);
    group.rotation.y = p.yaw;
    root.add(group);
    const h = p.pos.z > 140 ? 5.3 : 4.4;
    const slab = (w: number, height: number, depth: number, x: number, y: number, seed: number, cap = false) => {
      const m = new T.Mesh(d.add(sarsen(w, height, depth, seed, cap)), stone);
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
  return (fallen: readonly number[], outward?: number) => {
    for (const p of moving) {
      const down = fallen.includes(p.index);
      p.group.visible = !(down && p.index === outward);
      p.group.rotation.z = down ? Math.PI * 0.47 : p.angle;
    }
  };
}
