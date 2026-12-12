import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import type { DungeonLayout } from '../../src/core/types';
import { buildLayout } from '../../src/run/layout';
import { groundOf, groundY } from '../../src/view/ground';
import { drawWithEmptyHouses, goldenLineFloor, meadowDepth } from '../../src/view/scenes/golden-line';
import { TerrainReceiver } from '../../src/view/terrainReceiver';
import {
  DK, DS, DecalPool, buildConformGrid, conformHeightAt, cullConformIndices, drawnFloorAt, floorModel, floorVariesUnder, rectBox, shapeRect,
  type Box, type ConformGrid, type ShapeRect,
} from '../../src/view/decals';
import { installTestContent } from '../run/helpers';

installTestContent();

test('Golden Line primes only empty house batches and restores culling even on draw failure',()=>{
  const scene=new THREE.Scene();
  const batch=(name:string,count:number,culled=true)=>{
    const mesh=new THREE.InstancedMesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial(),2);
    mesh.name=name;mesh.count=count;mesh.frustumCulled=culled;
    scene.add(mesh);
    return mesh;
  };
  const empty=batch('houses-0',0), live=batch('houses-1',2), always=batch('houses-2',0,false), other=batch('sleepers',0);
  const check=()=>{
    assert.equal(empty.frustumCulled,false);
    assert.equal(empty.count,0);
    assert.ok(live.frustumCulled && other.frustumCulled && !always.frustumCulled);
  };
  drawWithEmptyHouses(scene,check);
  assert.ok(empty.frustumCulled && !always.frustumCulled);
  assert.throws(()=>drawWithEmptyHouses(scene,()=>{check();throw Error('aborted');}),/aborted/);
  assert.ok(empty.frustumCulled && !always.frustumCulled);
});

test('Golden Line only lets grass and small cover leave the opaque depth intact', () => {
  const scene = new THREE.Scene(), mat = new THREE.MeshBasicMaterial();
  const mesh = (name:string) => {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    m.name = name;
    scene.add(m);
    return m;
  };
  const terrain = mesh('terrain'), wheat = mesh('veg-grass-wheat0');
  const camera = new THREE.Camera();
  const dispose = meadowDepth(scene, camera);
  const drawn = (m:typeof terrain, write:boolean, lens=camera) => {
    const params = [null!, scene, lens, m.geometry, mat, new THREE.Group()] as const;
    m.onBeforeRender(...params);
    assert.equal(mat.depthTest, true);
    assert.equal(mat.depthWrite, write, m.name);
    m.onAfterRender(...params);
    assert.equal(mat.depthWrite, true, 'restore shared material');
  };
  assert.ok(wheat.renderOrder > terrain.renderOrder);
  drawn(wheat, false);
  drawn(wheat, true, new THREE.Camera());
  for (const name of ['veg-grass-flower1','veg-reeds','portal-grass','ballast-stones']) drawn(mesh(name), false);
  for (const name of ['drystone-near','veg-near-wood-oak','portal-in','coach-body','trackway','actor','unknown']) drawn(mesh(name), true);
  drawn(terrain, true);
  dispose();
  drawn(wheat, true);
  assert.equal(wheat.renderOrder,0);
  for (const m of scene.children) (m as THREE.Mesh).geometry.dispose();
  mat.dispose();
  const layout = buildLayout('scene.golden-line', 241);
  const fallback = goldenLineFloor(layout);
  assert.equal(fallback.material.depthFunc, THREE.LessEqualDepth);
  for (const index of fallback.geometry.index!.array) assert.ok(!layout.solid[index]);
  fallback.geometry.dispose();
  fallback.material.dispose();
});

test('projection uses actual uphill terrain triangles, respects voids and follows streamed replacements', () => {
  const layout = buildLayout('scene.golden-line', 241);
  const receiver = new TerrainReceiver(layout);
  const scene = new THREE.Scene(), terrain = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial());
  terrain.name = 'terrain';
  terrain.position.set(-72, 0, -451);
  terrain.geometry.setAttribute('position',new THREE.Float32BufferAttribute([
    30,1,30, 30,2,32, 32,3,30, 32,8,30, 32,8,32, 32,9,30,
  ],3));
  terrain.geometry.setIndex([0,1,2,3,4,5,2,1,0]);
  scene.add(terrain);
  scene.updateMatrixWorld();
  receiver.update(scene,-72,-451);
  const p = pool(layout), col = new THREE.Color();
  p.begin();
  const first = p.next()!.look(DS.teleHostile,col,col,0,1).shape(DK.circle,31,31,0,3);
  const geo = first.mesh.geometry;
  assert.equal(first.isConformed,true);
  assert.deepEqual([...geo.attributes.position.array],[30,1,30,30,2,32,32,3,30]);
  assert.equal(first.mesh.material.depthTest,true);
  const second = p.next()!.look(DS.placement,col,col,0,1).shape(DK.circle,31,31,0,4);
  assert.equal(second.mesh.geometry,geo);
  assert.equal(second.mesh.material.uniforms.uConform.value,1);
  p.end();
  let disposed=false;
  geo.addEventListener('dispose',()=>disposed=true);
  terrain.position.z-=200;
  scene.updateMatrixWorld();
  receiver.update(scene,-72,-651);
  assert.equal(disposed,false,'floating origin shifts preserve the same receiver');
  terrain.visible=false;
  receiver.update(scene,-72,-651);
  assert.equal(disposed,true);
  assert.equal(TerrainReceiver.for(layout),undefined);
  receiver.dispose();
  p.dispose();
  terrain.geometry.dispose();
  terrain.material.dispose();
});

test('entry samples cover both blend modes before a hazard changes the decal mask', () => {
  const pool = new DecalPool(new THREE.Group(), 1, {value:0});
  const samples = pool.shaderSamples();
  const active = pool.next()!;
  for (const fragment of [active.masked.fragmentShader, active.unmasked.fragmentShader]) {
    const variants = samples.filter(mesh => mesh.material.fragmentShader === fragment);
    assert.deepEqual(variants.map(({material}) => [material.blending, material.depthTest]), [
      [THREE.NormalBlending, true], [THREE.AdditiveBlending, true],
    ]);
    for (const {material} of variants) {
      assert.equal(material.uniforms.uMasks, pool.maskUniforms.uMasks);
      assert.equal(material.uniforms.uSizes, pool.maskUniforms.uSizes);
      assert.equal(material.uniforms.uMaskCount, pool.maskUniforms.uMaskCount);
    }
  }
  active.mesh.material.blending = THREE.AdditiveBlending;
  assert.equal(samples[1].material.blending, THREE.NormalBlending);
  assert.equal(pool.shaderSamples(), samples);
  const projected = pool.shaderSamples(true).slice(samples.length);
  assert.equal(projected.length, 4);
  for (const mesh of projected) {
    assert.equal(mesh.geometry.index, null);
    assert.deepEqual(Object.keys(mesh.geometry.attributes).sort(), ['position', 'uv']);
  }
  pool.dispose();
});

test('telegraphs and placement keep actor depth through mask changes and reset when reused', () => {
  const pool = new DecalPool(new THREE.Group(), 1, {value:0});
  const color = new THREE.Color();
  const hazard = {shape:{kind:'circle' as const, pos:{x:0,z:0}, yaw:0, radius:3}, priority:0};
  const draw = (style:number, opts = {}) => {
    pool.begin();
    return pool.next()!.look(style, color, color, 0, 1, opts).mesh;
  };
  const floor = draw(DS.disc).renderOrder;
  const friendly = draw(DS.teleFriendly).renderOrder;
  const preview = draw(DS.placement).renderOrder;
  const zone = draw(DS.zone, {hostile:true}).renderOrder;
  const danger = draw(DS.teleHostile).renderOrder;
  const urgent = draw(DS.teleHostile, {urgent:true}).renderOrder;
  assert.ok(floor < friendly && friendly < preview && preview < zone && zone === danger && danger < urgent);
  for (const style of [DS.teleFriendly, DS.placement, DS.zone, DS.teleHostile]) {
    const mesh = draw(style, {hostile:true});
    for (const masks of [[hazard], []]) {
      pool.setMasks(masks);
      assert.equal(mesh.material.depthTest, true);
      assert.equal(mesh.material.depthWrite, false);
      assert.equal(mesh.userData.afterSourceSpells, true);
    }
    const reused = draw(DS.mark);
    assert.equal(reused.material.depthTest, true);
    assert.equal(reused.userData.afterSourceSpells, false);
  }
  pool.dispose();
});

test('pooled decals share live settings across empty, active and overflowing hazard masks', () => {
  const pool = new DecalPool(new THREE.Group(), 2, { value: 0 });
  const hazard = { shape: { kind: 'circle' as const, pos: { x: 3, z: 4 }, yaw: 0, radius: 2 }, priority: 0 };
  pool.begin();
  const first = pool.next()!;
  const empty = first.mesh.material;
  empty.blending = THREE.AdditiveBlending;
  pool.setMasks(Array(13).fill(hazard));
  assert.notEqual(first.mesh.material, empty);
  assert.equal(first.mesh.material.uniforms, empty.uniforms);
  assert.equal(first.mesh.material.uniforms.uMaskCount.value, 12);
  assert.equal(first.mesh.material.uniforms.uExtraRisk.value, 0);
  assert.equal(first.mesh.material.blending, THREE.AdditiveBlending);
  const second = pool.next()!;
  assert.equal(second.mesh.material.fragmentShader, first.mesh.material.fragmentShader);
  pool.setMasks([]);
  assert.equal(first.mesh.material, empty);
  assert.equal(second.mesh.material.fragmentShader, empty.fragmentShader);
  pool.dispose();
});

test('frustum culling follows the full rotated decal when its origin is off camera', () => {
  const camera = new THREE.OrthographicCamera(-2, 2, 2, -2, .1, 20);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const frustum = new THREE.Frustum().setFromProjectionMatrix(
    new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  const decals = new DecalPool(new THREE.Group(), 1, { value: 0 });
  const slot = decals.next()!;
  slot.shape(DK.line, -10, 0, Math.PI / 2, 12, 1);
  slot.mesh.updateMatrixWorld();
  assert.ok(slot.mesh.frustumCulled && frustum.intersectsObject(slot.mesh));
  slot.shape(DK.circle, -10, 0, 0, 1);
  slot.mesh.updateMatrixWorld();
  assert.equal(frustum.intersectsObject(slot.mesh), false);
  decals.dispose();
});

/** the lift range decals use (layer 0 .. 3) */
const LIFTS = [0.025, 0.025 + 3 * 0.006];
const MAX_ABOVE = 0.15;

interface Probe { checked: number; raised: number; worst: number; treadCells: number; overGround: number; worstOverGround: number }

/** every walkable cell centre inside the shape: the conformed surface is on the floor there, within the lift band */
function checkShape(L: DungeonLayout, kind: number, x: number, z: number, yaw: number, a: number, b: number, inside: (lx: number, lz: number) => boolean, label: string): { probe: Probe; grid: ConformGrid } {
  const rect: ShapeRect = shapeRect(kind, a, b, DS.teleHostile, { sx: 0, sy: 0, minX: 0, minY: 0, maxX: 0, maxY: 0 });
  const box: Box = rectBox(rect, x, z, yaw, { x0: 0, z0: 0, x1: 0, z1: 0 });
  assert.ok(floorVariesUnder(L, box), label + ': the floor under the shape should vary (else the flat path is right)');
  const grid = buildConformGrid(L, box, 0);
  cullConformIndices(grid, kind, x, z, yaw, rect);
  for (let i = 0; i < grid.nx * grid.nz * 3; i++) assert.ok(Number.isFinite(grid.pos[i]), label + ': vertex ' + i + ' not finite');
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const probe: Probe = { checked: 0, raised: 0, worst: 0, treadCells: 0, overGround: 0, worstOverGround: 0 };
  const model = floorModel(L);
  for (let r = 0; r < L.rows; r++) {
    for (let col = 0; col < L.cols; col++) {
      if (L.tiles[r * L.cols + col] !== 1) continue;
      const wx = L.origin.x + (col + 0.5) * L.cell;
      const wz = L.origin.z + (r + 0.5) * L.cell;
      const dx = wx - x;
      const dz = wz - z;
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      if (!inside(lx, lz)) continue;
      const ground = groundY(L, wx, wz);
      // the floor here: the ground height, or the tread top where the view cuts a stair flight above it
      const floor = Math.max(ground, drawnFloorAt(L, wx, wz));
      const h = conformHeightAt(grid, wx, wz);
      assert.ok(Number.isFinite(h), label + ': no drawn surface over walkable cell ' + col + ',' + r);
      // on a stair flight a straight surface over the treads may stand one riser above the tread under the centre
      const ci = r * L.cols + col;
      const riser = model.axis[ci] >= 0 ? (model.hi[ci] - model.lo[ci]) / model.n[ci] : 0;
      for (const lift of LIFTS) {
        const above = h + lift - floor;
        assert.ok(above >= 0 && above <= MAX_ABOVE + riser, label + ': cell ' + col + ',' + r + ' floor ' + floor.toFixed(3) + ' (ground ' + ground.toFixed(3) + ') decal ' + (h + lift).toFixed(3));
        assert.ok(h + lift >= ground, label + ': below the ground height at ' + col + ',' + r);
        if (riser === 0) probe.worst = Math.max(probe.worst, above);
        if (h + lift - ground > MAX_ABOVE) probe.overGround++;
        probe.worstOverGround = Math.max(probe.worstOverGround, h + lift - ground);
      }
      if (model.axis[r * L.cols + col] >= 0) probe.treadCells++;
      // and nowhere inside the cell does a drawn tread or terrace rise through the surface (4 x 4 samples)
      for (let sj = 0; sj < 4; sj++) for (let si = 0; si < 4; si++) {
        const px = wx + ((si + 0.5) / 4 - 0.5) * L.cell * 0.98;
        const pz = wz + ((sj + 0.5) / 4 - 0.5) * L.cell * 0.98;
        const plx = (px - x) * c - (pz - z) * s;
        const plz = (px - x) * s + (pz - z) * c;
        if (!inside(plx, plz)) continue;
        const hs = conformHeightAt(grid, px, pz);
        const fs = drawnFloorAt(L, px, pz);
        assert.ok(Number.isFinite(hs) && hs + LIFTS[0] >= fs - 1e-6, label + ': floor ' + fs.toFixed(3) + ' rises through the decal ' + (hs + LIFTS[0]).toFixed(3) + ' at ' + px.toFixed(2) + ',' + pz.toFixed(2));
      }
      probe.checked++;
      if (floor > 10.05) probe.raised++;
    }
  }
  return { probe, grid };
}

for (const seed of [1, 7, 42]) {
  test('Moonwake seed ' + seed + ': the eclipse ring and a band across the dais follow the floor at every walkable cell', () => {
    const L = buildLayout('dg.moonwake', seed);
    const nave = L.rooms.find((r) => r.id === 'nave');
    assert.ok(nave, 'nave room');
    const cx = nave.center.x;
    const cz = nave.center.z;
    // the burning ring of the last phase: inner 10, outer 64 around the nave centre
    const ring = checkShape(L, DK.ring, cx, cz, 0, 10, 64, (lx, lz) => {
      const d = Math.hypot(lx, lz);
      return d >= 10 && d <= 64;
    }, 'ring');
    assert.ok(ring.probe.checked > 1000, 'ring covered ' + ring.probe.checked + ' cells');
    assert.equal(ring.grid.stride, 1, 'a 128 m ring still uses the half-cell lattice');
    assert.ok(ring.probe.treadCells > 100, 'the ring covers stair flights too (' + ring.probe.treadCells + ' tread cells)');
    console.log('seed ' + seed + ' ring: ' + JSON.stringify(ring.probe));
    // the dais: raised cells in the nave; a 40 x 6 band runs across its middle
    let sx = 0;
    let sz = 0;
    let n = 0;
    for (let r = Math.floor(nave.minZ); r < nave.maxZ; r++) for (let c = Math.floor(nave.minX); c < nave.maxX; c++) {
      const i = r * L.cols + c;
      if (L.tiles[i] === 1 && (L.elevation as Float32Array)[i] > 10.05) { sx += c + 0.5; sz += r + 0.5; n++; }
    }
    assert.ok(n > 20, 'the nave has a raised dais (' + n + ' cells)');
    const dx = L.origin.x + (sx / n) * L.cell;
    const dz = L.origin.z + (sz / n) * L.cell;
    for (const yaw of [Math.PI / 2, 0, 0.6]) {
      const ox = dx - Math.sin(yaw) * 20;
      const oz = dz - Math.cos(yaw) * 20;
      const band = checkShape(L, DK.line, ox, oz, yaw, 40, 6, (lx, lz) => Math.abs(lx) <= 3 && lz >= 0 && lz <= 40, 'band yaw ' + yaw);
      assert.ok(band.probe.raised > 20, 'band crosses the dais (' + band.probe.raised + ' raised cells)');
    }
  });
}

function pool(L: DungeonLayout): DecalPool {
  const p = new DecalPool(new THREE.Group(), 4, { value: 0 });
  p.ground = groundOf(L);
  p.layout = L;
  return p;
}

test('projection keeps a single plane only on continuous flat floor, clipping holes even on level maps', () => {
  const col = new THREE.Color(1, 0.3, 0.1);
  const mw = buildLayout('dg.moonwake', 7);
  const nave = mw.rooms.find((r) => r.id === 'nave');
  assert.ok(nave);
  const p = pool(mw);
  p.begin();
  const ring = p.next()?.look(DS.teleHostile, col, col, 1, 1, { layer: 3 }).shape(DK.ring, nave.center.x, nave.center.z, 0, 10, 64);
  assert.ok(ring?.isConformed, 'the eclipse ring is conformed');
  assert.ok(!(ring.mesh.geometry instanceof THREE.PlaneGeometry));
  assert.equal(ring.mesh.position.y, 0, 'conformed patches carry world heights in their vertices');
  // a small circle on the flat nave floor near the entrance keeps the flat quad
  let flatAt: { x: number; z: number } | null = null;
  for (let r = Math.floor(nave.minZ) + 3; r < nave.maxZ - 3 && !flatAt; r++) for (let c = Math.floor(nave.minX) + 3; c < nave.maxX - 3; c++) {
    const box = { x0: c - 1.6, z0: r - 1.6, x1: c + 2.6, z1: r + 2.6 };
    let continuous = true;
    for (let j=r-2; j<=r+2; j++) for (let i=c-2; i<=c+2; i++) {
      if (mw.tiles[j*mw.cols+i]!==1 || mw.solid[j*mw.cols+i]) continuous=false;
    }
    if (continuous && !floorVariesUnder(mw, box)) { flatAt = { x: c + 0.5, z: r + 0.5 }; break; }
  }
  assert.ok(flatAt, 'found a flat spot');
  const small = p.next()?.look(DS.teleHostile, col, col, 1, 1).shape(DK.circle, flatAt.x, flatAt.z, 0, 1.5);
  assert.ok(small && !small.isConformed, 'flat floor keeps the single quad');
  assert.ok(small.mesh.geometry instanceof THREE.PlaneGeometry);
  p.end();
  // reuse: the same ring next frame takes the same patch (no rebuild), and moving onto flat floor drops back
  p.begin();
  const again = p.next()?.look(DS.teleHostile, col, col, 1, 1).shape(DK.ring, nave.center.x + 0.3, nave.center.z, 0, 10, 64);
  assert.equal(again?.mesh.geometry, ring.mesh.geometry, 'patch reused while the shape stays inside it');
  again?.shape(DK.circle, flatAt.x, flatAt.z, 0, 1.5);
  assert.ok(again && !again.isConformed && again.mesh.geometry instanceof THREE.PlaneGeometry);
  p.end();
  p.dispose();

  for (const id of ['dg.emberfall', 'dg.reliquary']) {
    const L = buildLayout(id, 7);
    assert.equal(L.elevation, undefined, id + ' has no elevation');
    const q = pool(L);
    q.begin();
    const s = q.next()?.look(DS.teleHostile, col, col, 1, 1).shape(DK.ring, L.cols / 2, L.rows / 2, 0, 3, 30);
    assert.ok(s?.isConformed, id + ': clipped to floor cells');
    const pos = s.mesh.geometry.getAttribute('position');
    assert.ok(pos.count > 0);
    for (let i=0; i<pos.count; i+=3) {
      const c = Math.floor((pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3);
      const r = Math.floor((pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3);
      assert.ok(L.tiles[r*L.cols+c]===1 && !L.solid[r*L.cols+c]);
      assert.equal(pos.getY(i),0);
    }
    assert.equal(s.mesh.material.uniforms.uLift.value,.05);
    q.end();
    q.dispose();
  }
});

test('a projected warning never joins adjacent stair treads or spans a missing floor cell', () => {
  const L = buildLayout('dg.moonwake', 7);
  const nave = L.rooms.find(r=>r.id==='nave')!;
  const p = pool(L), color = new THREE.Color(), model = floorModel(L);
  p.begin();
  const slot = p.next()!.look(DS.teleHostile,color,color,1,1).shape(DK.circle,nave.center.x,nave.center.z,0,40);
  const pos = slot.mesh.geometry.getAttribute('position');
  let stairFaces = 0;
  for (let i=0; i<pos.count; i+=3) {
    const x=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3;
    const z=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3;
    const index = Math.floor(z)*L.cols+Math.floor(x);
    if (model.axis[index] >= 0) stairFaces++;
    assert.ok(Math.abs(pos.getY(i)-drawnFloorAt(L,x,z))<.001);
    assert.equal(pos.getY(i),pos.getY(i+1));
    assert.equal(pos.getY(i),pos.getY(i+2));
    assert.ok(!L.solid[index]);
  }
  assert.ok(stairFaces>0);
  p.dispose();
});

test('a small decal on the dais never takes the boss ring\'s patch: each keeps a patch of its own size', () => {
  const col = new THREE.Color(1, 0.3, 0.1);
  const mw = buildLayout('dg.moonwake', 7);
  const nave = mw.rooms.find((r) => r.id === 'nave');
  assert.ok(nave);
  // a spot on the dais steps: the floor under a 1 m ring varies there
  let spot: { x: number; z: number } | null = null;
  for (let r = Math.floor(nave.minZ) + 2; r < nave.maxZ - 2 && !spot; r++) for (let c = Math.floor(nave.minX) + 2; c < nave.maxX - 2; c++) {
    const i = r * mw.cols + c;
    if (mw.tiles[i] !== 1 || (mw.elevation as Float32Array)[i] < 10.2) continue;
    if (floorVariesUnder(mw, { x0: c - 0.7, z0: r - 0.7, x1: c + 1.7, z1: r + 1.7 })) { spot = { x: c + 0.5, z: r + 0.5 }; break; }
  }
  assert.ok(spot, 'found a spot on the dais steps');
  const p = pool(mw);
  // frame 1: the ring alone builds the big patch
  p.begin();
  const ring1 = p.next()?.look(DS.teleHostile, col, col, 1, 1, { layer: 3 }).shape(DK.ring, nave.center.x, nave.center.z, 0, 10, 64);
  assert.ok(ring1?.isConformed);
  const bigGeo = ring1.mesh.geometry;
  const bigVerts = bigGeo.getAttribute('position').count;
  p.end();
  // frame 2 and 3: a party ring is drawn BEFORE the boss ring (as the effects layer does) and moves a little
  for (const dx of [0, 0.2]) {
    p.begin();
    const small = p.next()?.look(DS.disc, col, col, 1, 1).shape(DK.circle, spot.x + dx, spot.z, 0, 0.8);
    assert.ok(small?.isConformed, 'the small ring on the steps is conformed');
    assert.notEqual(small.mesh.geometry, bigGeo, 'the small ring does not take the 128 m patch');
    const n = small.mesh.geometry.getAttribute('position').count;
    assert.ok(n < 1000 && n * 20 < bigVerts, 'the small ring has a small patch (' + n + ' vertices against ' + bigVerts + ')');
    const ringGeo: THREE.BufferGeometry | undefined = p.next()?.look(DS.teleHostile, col, col, 1, 1, { layer: 3 }).shape(DK.ring, nave.center.x, nave.center.z, 0, 10, 64).mesh.geometry;
    assert.equal(ringGeo, bigGeo, 'the boss ring keeps the patch it built');
    p.end();
  }
  p.dispose();
});
