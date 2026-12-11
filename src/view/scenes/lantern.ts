import { baileyFronts, baileyHall, baileyStreets } from './bailey-layout';
import { wetPaving } from './wet-paving';
// adapted from zalo/LanternTown/tools/bake2glb.mjs and web/glbtown/main.js at 35caee91a7f8f2bbebe07b7da8265c80dc333ca6
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import { groundOf } from '../ground';
import type { Disposer } from '../util';
import { buildGlare, type GlareDef } from '../lampfx';
import { batch, picture, pose, track } from './assets';
import { payload, routeDetail } from './route-detail';

// Match Moonwake's authored fixture height; both gas mantles share this elevation.
const BURNER_Y = 4.205;
export const CITADEL_LAMP_Y = 3.88;

// The bake stores the LanternTown material number on each vertex. Use the same
// gradient before wrapping for both renderers to preserve the facade's mip levels.
export const lanternAtlasSample = /* glsl */ `
  vec2 layerCell = vec2(mod(vLayer, 8.), floor(vLayer / 8.));
  vec2 local = clamp(fract(vMapUv), .002, .998);
  vec4 townTexel = textureGrad(map, (layerCell + local) / 8., dFdx(vMapUv) / 8., dFdy(vMapUv) / 8.);
`;

async function readTown(signal: AbortSignal) {
  const r = await fetch('./hd/tallowgate/lantern.mesh.gz', { signal });
  if (!r.ok || !r.body) throw Error(`LanternTown bake: HTTP ${r.status}`);
  const bytes = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const b = new DataView(bytes);
  const result: T.BufferGeometry[] = [];
  let p = 0;
  while (p < b.byteLength) {
    const n = b.getUint32(p, true),
      ni = b.getUint32(p + 4, true);
    p += 8;
    const pos = new Float32Array(n * 3),
      uv = new Float32Array(n * 2),
      c = new Uint8Array(n * 4),
      layer = new Float32Array(n);
    for (let i = 0; i < n; i++, p += 15) {
      for (let k = 0; k < 3; k++) {
        pos[i * 3 + k] = b.getInt16(p + 2 * k, true) / 512;
        c[i * 4 + k] = b.getUint8(p + 10 + k);
      }
      uv[i * 2] = T.DataUtils.fromHalfFloat(b.getUint16(p + 6, true));
      uv[i * 2 + 1] = T.DataUtils.fromHalfFloat(b.getUint16(p + 8, true));
      c[i * 4 + 3] = b.getUint8(p + 13);
      layer[i] = b.getUint8(p + 14);
    }
    const ix = new Uint32Array(ni);
    for (let j = 0; j < ni; j++, p += 4) ix[j] = b.getUint32(p, true);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('color', new T.BufferAttribute(c, 4, true));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setAttribute('aLayer', new T.BufferAttribute(layer, 1));
    g.setIndex(new T.BufferAttribute(ix, 1)); // All triangles of a material are contiguous in the export. Glass and water retain their source alpha.
    let start = 0,
      blend = layer[ix[0]] >= 47 ? 1 : 0;
    for (let k = 3; k <= ni; k += 3) {
      const next = k === ni ? -1 : layer[ix[k]] >= 47 ? 1 : 0;
      if (next !== blend) {
        g.addGroup(start, k - start, blend);
        start = k;
        blend = next;
      }
    }
    result.push(g);
  }
  return result;
}
export function lanternAtlasMaterial(tile: T.Texture) {
  const mat = new T.MeshBasicMaterial({ map: tile, vertexColors: true, side: T.DoubleSide });
  mat.userData.lanternAtlas = true;
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute float aLayer;varying float vLayer;\n' +
      s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvLayer=aLayer;');
    s.fragmentShader =
      'varying float vLayer;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `${lanternAtlasSample}\ndiffuseColor *= townTexel;`,
      );
  };
  return mat;
}

export function lanternTown(l: DungeonLayout, root: T.Group, d: Disposer, time: T.IUniform, high = false) {
  if (typeof window === 'undefined') return;
  wetPaving(l, root, d, time);
  const abort = new AbortController();
  d.add({ dispose: () => abort.abort() });
  const tile = picture(d, 'lantern-materials');
  tile.flipY = false;
  const mat = d.add(lanternAtlasMaterial(tile));
  const glass = d.add(mat.clone());
  glass.transparent = true;
  glass.depthWrite = false;
  glass.onBeforeCompile = mat.onBeforeCompile;
  const materials = [mat, glass];
  const placements: T.Matrix4[][] = Array.from({ length: 11 }, () => []),
    floor = groundOf(l);
  let sourceCourt: number[][] = [];
  const detail = l.theme.style === 'town' && high;
  let courtMeshes: T.BufferGeometry[] | undefined;
  const placeCourt = () => {
    if (!courtMeshes || !sourceCourt.length) return;
    for (const kind of [6, 8]) {
      const matrices = sourceCourt.filter(([i]) => i === kind).map(([,x,z,yaw]) =>
        pose(100 - x, 0, 57.2 + z, Math.PI + yaw * Math.PI / 180));
      const court = batch(root, courtMeshes[kind], materials, matrices, false);
      if (court) court.name = 'Lantern source fountain court';
    }
  };
  routeDetail('tallowgate', d, detail, async (pack, active) => {
    sourceCourt = payload<number[][]>(pack, 'court.json');
    placeCourt();
    const bytes = pack.get('cobble.webp');
    if (!bytes) return;
    const img = new Image(), url = URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'image/webp'}));
    try {
      img.src = url;
      await img.decode();
      if (!active()) return;
      const paving = picture(d, 'lantern-cobble');
      paving.userData.detailImage = true;
      paving.image = img;
      paving.needsUpdate = true;
    } finally { URL.revokeObjectURL(url); }
  });
  if (l.theme.style === 'town') {
    // The front of a baked facade is +Z. Sample continuous straight collision boundaries, facing the street.
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      for (let row = 1; row < (dx ? l.cols : l.rows) - 1; row++) {
        let run = 0;
        for (let col = 1; col < (dx ? l.rows : l.cols) - 1; col++) {
          const x = dx ? row : col,
            z = dx ? col : row,
            i = z * l.cols + x;
          if (l.tiles[i] !== 2 || l.tiles[i + dz * l.cols + dx] !== 1) {
            run = 0;
            continue;
          }
          if (++run < 7) continue;
          run = 0;
          if (x >= 181 && x <= 187 && z >= 78 && z <= 116) continue;
          const cx = x + 0.5 - (dx ? 0 : 3) - dx * 0.7,
            cz = z + 0.5 - (dx ? 3 : 0) - dz * 0.7;
          // The source hall occupies this wall behind the fountain.
          if (cx > 83 && cx < 117 && cz >= 71 && cz < 84) continue;
          placements[(row + col) % 3].push(pose(cx, floor(cx + dx * 2, cz + dz * 2), cz, Math.atan2(dx, dz), 1.04));
        }
      }
    }
    for (const [x, z, angle, scale] of [
      [100, 32, Math.PI, 1.6],
      [185, 97, -Math.PI / 2, 1.03],
      [78, 79, Math.PI, 0.85],
      [168, 232, Math.PI, 1.08],
    ])
      placements[z === 32 ? 5 : 4].push(pose(x, z === 232 ? 9 : 0, z, angle, scale));
    // The hall is 21 metres behind the bowl in LanternTown. Fit only its depth
    // into the non-walkable strip before the Snuffed Quarter.
    placements[4].push(pose(100, 0, 78.2, Math.PI).scale(new T.Vector3(1, 1, .43)));
    placements[9].push(pose(100, .055, 57.2, Math.PI));
    placements[9].push(pose(155, 0.018, 99, Math.PI, 1.35));
    placements[7].push(pose(100, 0, 57.2, Math.PI, 0.95));
    placements[7].push(pose(155, 0, 106, Math.PI, 0.85), pose(70, floor(70, 118), 118, 0, 0.56));
    for (const side of [-1, 1])
      for (const z of [99, 111]) {
        placements[6].push(pose(155 + side * 7, 0, z));
        placements[8].push(pose(155 + side * 9, 0, z, (side * Math.PI) / 2));
      }
    // The source court is bracketed by two rows of gas burners; keep the centre aisle open.
    for (const side of [-1, 1]) for (const x of [147, 160, 173]) placements[6].push(pose(x, 0.01, 103 + side * 9));
    for (const p of l.props.filter((p) => p.kind === 'pillar' || p.kind === 'column'))
      placements[6].push(pose(p.pos.x, floor(p.pos.x, p.pos.z), p.pos.z));
    for (const [x, z] of [
      [87, 24],
      [113, 24],
      [94, 37],
      [106, 37],
      [94, 53],
      [106, 53],
      [134, 83],
      [176, 83],
      [134, 112],
      [176, 112],
    ])
      placements[6].push(pose(x, floor(x, z), z));
  } else {
    // Fit the original fountain court into the Lower Bailey, keeping the raised stair and all exits clear.
    placements[7].push(pose(124, floor(124, 88), 88, Math.PI, 1.15));
    placements[9].push(pose(124, 0.075, 88, Math.PI, 1.15));
    for (const street of baileyStreets)
      for (const [chunk, offset] of baileyFronts)
        placements[chunk].push(pose(street.x, 0, street.z + offset, -Math.PI / 2, 1.32));
    placements[4].push(pose(baileyHall.x, 0, baileyHall.z, Math.PI, 1.4));
    for (const side of [-1, 1])
      for (const z of [81, 93]) placements[8].push(pose(124 + side * 8, 0, z, (side * Math.PI) / 2));
    for (const side of [-1, 1]) for (const z of [77, 88, 99]) placements[6].push(pose(124 + side * 10, 0.02, z));
    // One physical fixture per authored post. Unmounted fill lights (including
    // those at garden pack anchors) light the paving without spawning a prop.
    for (const p of l.props.filter((p) => p.kind === 'lamp'))
      placements[6].push(pose(p.pos.x, floor(p.pos.x, p.pos.z), p.pos.z, 0, p.scale * CITADEL_LAMP_Y / BURNER_Y));
  }
  const glare: GlareDef[] = [];
  // Both burners in ring_lamp, from the town bake (45 cd, 11 m reach, #ffbf6a).
  const burner = (x: number, y: number, z: number, scale: number) => {
    for (const dx of [-0.6, 0.6])
      glare.push({
        x: x + dx * scale,
        y: y + BURNER_Y * scale,
        z,
        color: 0xffbf6a,
        size: 1.8 * scale,
        strength: 4,
        flicker: true,
      });
  };
  for (const m of placements[6])
    burner(m.elements[12], m.elements[13], m.elements[14], new T.Vector3().setFromMatrixScale(m).x);
  const halos = buildGlare(glare, time, d, true);
  if (halos) root.add(halos);
  void track(
    readTown(abort.signal)
      .then((gs) => {
        if (!abort.signal.aborted) { courtMeshes = gs; placeCourt(); }
        gs.forEach((g, i) => {
          if (abort.signal.aborted) {
            g.dispose();
            return;
          }
          d.add(g);
          const cells = new Map<string, T.Matrix4[]>();
          for (const m of placements[i]) {
            const key = Math.floor(m.elements[12] / 40) + ':' + Math.floor(m.elements[14] / 40);
            const cell = cells.get(key) ?? [];
            cell.push(m);
            cells.set(key, cell);
          }
          for (const cell of cells.values()) {
            const m = batch(root, g, materials, cell, false);
            if (i === 6 && m) m.name = 'Baked gas lamps';
          }
          if (i === 10) {
            g.computeBoundingBox();
            const bounds = g.boundingBox!;
            root.traverse((o) => {
              if (o.name === 'LanternTown iron gate') {
                const gate = new T.Mesh(g, materials);
                gate.scale.x = o.userData.span / (bounds.max.x - bounds.min.x);
                o.add(gate);
              }
            });
          }
          if (i === 6)
            root.traverse((o) => {
              if (o.name === 'town-lamp-mount') {
                const shade = d.add(mat.clone());
                shade.onBeforeCompile = mat.onBeforeCompile;
                const lamp = new T.Mesh(g, [shade, glass]);
                lamp.scale.setScalar(0.87);
                o.add(lamp);
                o.userData.setLamp = (lit: boolean) => shade.color.setScalar(lit ? 1 : 0.31);
              }
            });
        });
      })
      .catch((e) => {
        if (!abort.signal.aborted) throw e;
      }),
  ).catch((e) => console.error('LanternTown', e));
  return halos;
}
