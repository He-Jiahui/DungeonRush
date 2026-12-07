import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import type { GroundFn } from './ground';
import type { QualityProfile } from './quality';

/**
 * Living ground cover for a layout: grass, ground plants, creepers and anything else that grows. Built once per
 * session from the layout (deterministic), drawn with instancing, animated in the vertex shader.
 */
export interface VegetationStats { blades: number; plants: number; drawCalls: number; triangles: number }

export class VegetationView {
  readonly root = new THREE.Group();
  stats: VegetationStats = { blades: 0, plants: 0, drawCalls: 0, triangles: 0 };

  constructor(_layout: DungeonLayout, _q: QualityProfile, _time: THREE.IUniform, _ground: GroundFn, _keyDir: THREE.Vector3) {}

  update(_realDt: number, _focus: { x: number; z: number }, _camera: THREE.Vector3): void {}

  dispose(): void {
    this.root.removeFromParent();
  }
}
