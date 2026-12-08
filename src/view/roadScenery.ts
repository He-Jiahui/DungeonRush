import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import { Disposer } from './util';
import { makeRng } from '../core/math';
import { groundOf } from './ground';

// Meshes of the same primitive share a draw call, including distant wildlife and skyline props.
export function dressRoad(l: DungeonLayout, root: THREE.Group, d: Disposer) {
  const batches = new Map<string, { m: THREE.Matrix4; color: number }[]>();
  const rng = makeRng(707),
    obj = new THREE.Object3D(),
    floor = groundOf(l);
  function piece(
    kind: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    depth: number,
    color: number,
    roll = 0,
    yaw = 0,
  ) {
    obj.position.set(x, y, z);
    obj.rotation.set(0, yaw, roll);
    obj.scale.set(w, h, depth);
    obj.updateMatrix();
    const list = batches.get(kind) ?? [];
    list.push({ m: obj.matrix.clone(), color });
    batches.set(kind, list);
  }
  const moving: { index: number; piece: THREE.Object3D }[] = [];
  const stone = d.add(new THREE.CylinderGeometry(0.42, 0.55, 1, 6));
  const stoneMat = d.add(new THREE.MeshStandardMaterial({ color: 0x817968, roughness: 0.92 }));
  if (l.theme.style === 'steppe') {
    for (const prop of l.props.filter((p) => p.kind === 'stalagmite')) {
      const { x, z } = prop.pos,
        g = floor(x, z);
      const h = z > 140 ? 8 : 5;
      const pier = new THREE.Mesh(stone, stoneMat);
      pier.position.set(x, g + h * 0.48, z);
      pier.rotation.z = rng.range(-0.14, 0.14);
      pier.scale.set(prop.scale * 1.6, h, prop.scale * 1.4);
      root.add(pier);
      moving.push({ index: l.props.indexOf(prop), piece: pier });
    }
    for (const prop of l.props.filter((p) => p.kind === 'crate')) {
      const { x, z } = prop.pos,
        g = floor(x, z);
      piece('box', x, g + 1.6, z, 3.8, 1.3, 2.4, 0x705238);
      piece('stone', x, g + 2.6, z, 3.9, 1.6, 2.6, 0xb5a481);
      for (const dx of [-1.4, 1.4])
        for (const dz of [-1.2, 1.2]) piece('round', x + dx, g + 0.65, z + dz, 1.2, 1.2, 0.36, 0x494435);
      piece('box', x + 2.5, g + 1, z, 0.45, 1.6, 0.45, 0x765540);
      piece('round', x + 2.5, g + 1.95, z, 0.46, 0.53, 0.45, 0xb48f69);
    }
    for (let i = 0; i < 22; i++) {
      const x = 6 + rng.range(-18, 6),
        z = 78 + rng.range(-32, 40),
        g = -1;
      piece('round', x, g + 1.5, z, 3.4, 1.8, 1.7, 0x645e51);
      piece('round', x + 1.5, g + 1.2, z, 1.1, 1.35, 1.3, 0x494338);
      for (const dx of [-1, 0.95])
        for (const dz of [-0.5, 0.5]) piece('box', x + dx, g + 0.5, z + dz, 0.45, 1, 0.45, 0x50493d);
    }
    for (let i = 0; i < 35; i++) {
      const x = rng.range(65, 103),
        y = rng.range(13, 20),
        z = rng.range(114, 128);
      for (const s of [-1, 1]) piece('box', x + s * 0.47, y, z, 1.1, 0.09, 0.28, 0x363736, s * 0.23);
    }
  }
  if (l.theme.style === 'town') {
    // Street walls carry jettied upper storeys. Their roofs and windows are entirely scenery.
    for (let z = 6; z < l.rows - 6; z += 6)
      for (let x = 6; x < l.cols - 6; x += 6) {
        const i = z * l.cols + x;
        if (l.tiles[i] !== 0) continue;
        const axis = [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ].find(([dx, dz]) => l.tiles[(z + dz * 4) * l.cols + x + dx * 4] === 2);
        if (!axis) continue;
        const [dx, dz] = axis,
          y = floor(x + dx * 5, z + dz * 5),
          h = rng.range(7, 11);
        piece('box', x, y + h / 2, z, 5.6, h, 5.6, 0x88765e);
        piece('roof', x, y + h + 1.35, z, 6.1, 3.2, 6.1, 0x494848, 0, Math.PI / 4);
        for (const sy of [0.4, 0.8]) {
          piece('box', x, y + h * sy, z, 5.8, 0.22, 5.8, 0x352e27);
          piece('box', x + dx * 2.85, y + h * sy + 0.9, z + dz * 2.85, dx ? 0.14 : 1.2, 1.3, dz ? 0.14 : 1.2, 0xecc17b);
        }
      }
    // Timber and warm glass face the street side of the solid building line.
    for (let z = 2; z < l.rows - 2; z++)
      for (let x = 2; x < l.cols - 2; x++) {
        const i = z * l.cols + x;
        if (l.tiles[i] !== 2) continue;
        for (const [dx, dz] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          if (l.tiles[i + dz * l.cols + dx] !== 1) continue;
          const k = dx ? z : x,
            g = l.elevation![i],
            cx = x + 0.5 + dx * 0.53,
            cz = z + 0.5 + dz * 0.53;
          if (k % 4 === 0) piece('box', cx, g + 4, cz, 0.22, 8, 0.22, 0x42352b);
          if (k % 4 === 2) {
            piece('box', cx, g + 4.8, cz, dx ? 0.15 : 1.55, 1.9, dz ? 0.15 : 1.55, 0xd4a468);
            piece('box', cx + dx * 0.09, g + 4.8, cz + dz * 0.09, dx ? 0.18 : 1.55, 0.14, dz ? 0.18 : 1.55, 0x604e36);
            piece('box', cx + dx * 0.09, g + 4.8, cz + dz * 0.09, 0.14, 1.9, 0.14, 0x604e36);
          }
          if (k % 6 === 0)
            piece('roof', cx - dx * 1.6, g + 9.1, cz - dz * 1.6, 6.1, 2.4, 6.1, 0x665c56, 0, Math.PI / 4);
          piece('box', cx, g + 3, cz, dx ? 0.4 : 1, 0.25, dz ? 0.4 : 1, 0x49392d);
        }
      }
    piece('box', 168, 30, 228, 7, 43, 7, 0x544638);
    piece('round', 168, 52, 228, 5, 6, 5, 0xffcf7c);
    piece('box', 155, 7, 106, 1.25, 14, 1.25, 0x867758);
    piece('box', 155, 13, 106, 13, 0.55, 0.72, 0xaa9471);
    for (const x of [149, 161]) {
      piece('box', x, 10, 106, 0.13, 6, 0.13, 0xbfb18a);
      piece('stone', x, 7, 106, 3, 0.8, 3, 0x75908b);
    }
    for (let k = 0; k < 8; k++) {
      piece('box', 154 + k * 4, 11, 225, 2.1, 3.2, 0.7, 0x79624b);
      piece('round', 154 + k * 4, 12, 224.5, 0.9, 0.9, 0.25, 0xc99d54);
    }
  }
  if (l.theme.style === 'crag') {
    for (const [x, z, height] of [
      [93, 217, 18],
      [107, 217, 18],
      [38, 152, 12],
      [74, 152, 12],
    ]) {
      const g = floor(x, z);
      piece('stone', x, g + height / 2, z, 4, height, 4, 0xa7a49d);
      if (z === 152)
        for (const side of [-1, 1])
          piece('stone', x + side * 2.7, g + height * 0.74, z, 2.2, 6, 1, 0x93928d, -side * 0.62);
    }
    piece('box', 100, 44, 217, 17, 2.3, 3, 0x9d9791);
    for (let i = 0; i < 16; i++) {
      const x = 128 + i * 0.53;
      piece('box', x, 9 + rng.range(-2, 2), 134, 0.55, 40, 1.3, i % 3 ? 0x8db6bc : 0xc2d0c8, 0.02);
    }
    for (let i = 0; i < 12; i++) {
      const x = rng.range(-38, 12),
        z = rng.range(100, 230);
      piece('stone', x, -9, z, 8 + rng.range(0, 8), 27, 11, 0x788390);
    }
    for (let i = 0; i < 700; i++) {
      const x = rng.range(25, 114),
        z = rng.range(45, 119);
      if (l.tiles[Math.floor(z) * l.cols + Math.floor(x)] === 1)
        piece('round', x, floor(x, z) + 0.2, z, 0.2, 0.3, 0.2, i % 2 ? 0xa38a95 : 0xafa181);
    }
  }
  const mat = d.add(new THREE.MeshStandardMaterial({ roughness: 0.88, flatShading: true }));
  for (const [kind, batch] of batches) {
    const geometry =
      kind === 'box'
        ? new THREE.BoxGeometry()
        : kind === 'roof'
          ? new THREE.ConeGeometry(0.7, 1, 4)
          : kind === 'stone'
            ? new THREE.CylinderGeometry(0.42, 0.55, 1, 6)
            : new THREE.IcosahedronGeometry(0.55, 0);
    const mesh = d.add(new THREE.InstancedMesh(d.add(geometry), mat, batch.length));
    batch.forEach((v, i) => {
      mesh.setMatrixAt(i, v.m);
      mesh.setColorAt(i, new THREE.Color(v.color));
    });
    mesh.castShadow = true;
    root.add(mesh);
  }
  return (fallen: readonly number[],outward?:number) => {
    for (const { index, piece } of moving) {
      const down = fallen.includes(index);
      const h = down ? 0.36 : piece.position.z > 140 ? 8 : 5;
      piece.visible=!(down&&index===outward);
      piece.scale.y = h;
      piece.position.y = floor(piece.position.x, piece.position.z) + h * 0.48;
    }
  };
}
