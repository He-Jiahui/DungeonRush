import * as THREE from 'three';
import type { Item, Vec2 } from '../core/types';
import { GRADE, GRADE_ORDER } from '../data/gear/budget';
/** End-of-run rewards already belong to the profile. Their beams do not create pickups or network actors. */
export class LootBeams extends THREE.Group {
  clearRewards() {
    for (const child of this.children.slice()) {
      const mesh = child as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
      mesh.geometry.dispose();
      mesh.material.dispose();
      this.remove(mesh);
    }
  }
  display(items: readonly Item[], pos: Vec2, ground: (x: number, z: number) => number) {
    this.clearRewards();
    items.forEach((it, i) => {
      const x = pos.x + (i - (items.length - 1) / 2) * 0.52,
        z = pos.z + 0.65,
        base = ground(x, z),
        height = 0.6 + 0.3 * GRADE_ORDER.indexOf(it.grade),
        color = GRADE[it.grade].hue;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.1, height, 6),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.64, depthWrite: false }),
      );
      beam.position.set(x, base + height / 2, z);
      this.add(beam);
      const head =
        it.grade === 'green'
          ? new THREE.TorusGeometry(0.12, 0.035, 4, 12)
          : it.grade === 'gold'
            ? new THREE.ConeGeometry(0.16, 0.25, 5)
            : it.grade === 'orange'
              ? new THREE.TetrahedronGeometry(0.15)
              : it.grade === 'yellow'
                ? new THREE.OctahedronGeometry(0.15)
                : new THREE.BoxGeometry(0.14, 0.14, 0.14);
      const cap = new THREE.Mesh(head, new THREE.MeshBasicMaterial({ color }));
      cap.position.set(x, base + height, z);
      this.add(cap);
    });
  }
}
