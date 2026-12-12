import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import type { Box } from './decals';

const surfaces = new WeakMap<DungeonLayout, TerrainReceiver>();

/** The native meadow is triangulated at a different resolution from navigation.
 * Reuse the visible terrain triangles in combat coordinates. The decal shader
 * projects world XZ into the shape's local frame, independently of the camera. */
export class TerrainReceiver {
  private signature = '';
  private triangles: number[] = [];
  readonly patches = new ProjectionPatches(box => this.collect(box));

  constructor(private layout: DungeonLayout) {}

  static for(layout: DungeonLayout) {
    return surfaces.get(layout);
  }

  update(scene: THREE.Scene, offsetX: number, offsetZ: number) {
    const { origin, cols, rows, cell } = this.layout;
    const endX = origin.x + cols * cell, endZ = origin.z + rows * cell;
    const chunks: THREE.Mesh[] = [];
    let signature = '';
    for (const child of scene.children) {
      if (!child.visible || child.name !== 'terrain') continue;
      const mesh = child as THREE.Mesh, g = mesh.geometry;
      if (!g?.index) continue;
      if (!g.boundingBox) g.computeBoundingBox();
      const z = mesh.matrixWorld.elements[14] - offsetZ;
      if (z + g.boundingBox!.max.z < origin.z || z + g.boundingBox!.min.z > endZ) continue;
      chunks.push(mesh);
      const pos = g.getAttribute('position');
      const version = 'version' in pos ? pos.version : pos.data.version;
      signature += `/${g.id}:${version}:${g.index.version}:${z}:${g.drawRange.start}:${g.drawRange.count}`;
    }
    if (signature === this.signature) return;
    this.signature = signature;
    this.triangles.length = 0;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (const mesh of chunks) {
      const g = mesh.geometry, pos = g.getAttribute('position'), index = g.index!;
      const matrix = mesh.matrixWorld.clone();
      matrix.elements[12] -= offsetX;
      matrix.elements[14] -= offsetZ;
      const end = Math.min(index.count, g.drawRange.start + g.drawRange.count);
      for (let i = g.drawRange.start; i + 2 < end; i += 3) {
        a.fromBufferAttribute(pos, index.getX(i)).applyMatrix4(matrix);
        b.fromBufferAttribute(pos, index.getX(i+1)).applyMatrix4(matrix);
        c.fromBufferAttribute(pos, index.getX(i+2)).applyMatrix4(matrix);
        if (Math.max(a.x,b.x,c.x) < origin.x || Math.min(a.x,b.x,c.x) > endX ||
            Math.max(a.z,b.z,c.z) < origin.z || Math.min(a.z,b.z,c.z) > endZ) continue;
        // No projection on skirts, undersides or walls.
        if ((b.z-a.z)*(c.x-a.x) <= (c.z-a.z)*(b.x-a.x)) continue;
        this.triangles.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
      }
    }
    this.patches.clear();
    if (this.triangles.length) surfaces.set(this.layout, this);
    else if (surfaces.get(this.layout) === this) surfaces.delete(this.layout);
  }

  private collect(box: Box) {
    const vertices: number[] = [], t = this.triangles;
    for (let i = 0; i < t.length; i += 9) {
      if (Math.max(t[i],t[i+3],t[i+6]) < box.x0 || Math.min(t[i],t[i+3],t[i+6]) > box.x1 ||
          Math.max(t[i+2],t[i+5],t[i+8]) < box.z0 || Math.min(t[i+2],t[i+5],t[i+8]) > box.z1) continue;
      for (let j = i; j < i+9; j++) vertices.push(t[j]);
    }
    return vertices;
  }

  dispose() {
    if (surfaces.get(this.layout) === this) surfaces.delete(this.layout);
    this.patches.clear();
  }
}

/** Static receivers can be shared by multiple shapes and by nearby cursor positions. */
export class ProjectionPatches {
  private patches: { box: Box; geo: THREE.BufferGeometry; used: number }[] = [];

  constructor(private collect:(box: Box) => number[]) {}

  patch(bounds: Box, frame: number) {
    const { x0, x1, z0, z1 } = bounds;
    for (const p of this.patches) {
      const b = p.box;
      if (b.x0 <= x0 && b.x1 >= x1 && b.z0 <= z0 && b.z1 >= z1 &&
          b.x1-b.x0 <= x1-x0+8 && b.z1-b.z0 <= z1-z0+8) {
        p.used = frame;
        return p;
      }
    }
    const box = { x0:x0-2, x1:x1+2, z0:z0-2, z1:z1+2 };
    const vertices = this.collect(box);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(vertices.length/3*2), 2));
    geo.computeBoundingSphere();
    const patch = { box, geo, used:frame };
    if (this.patches.length >= 16) {
      const stale = this.patches.findIndex(p => p.used < frame - 1);
      if (stale >= 0) this.patches.splice(stale, 1)[0].geo.dispose();
    }
    this.patches.push(patch);
    return patch;
  }

  clear() {
    for (const p of this.patches) p.geo.dispose();
    this.patches.length = 0;
  }
}
