import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import type { Disposer } from './util';
import type { QualityProfile } from './quality';
import { grassland } from './scenes/grassland';
import { lanternTown } from './scenes/lantern';
import { valeLandscape } from './scenes/vale';

interface RoadScenery {
  halos?: THREE.Mesh | null;
  animate?: (dt: number, eye: THREE.Vector3) => void;
  piers?: (fallen: readonly number[], outward?: number) => void;
}
export function dressRoad(
  l: DungeonLayout,
  root: THREE.Group,
  d: Disposer,
  time: THREE.IUniform,
  sun: THREE.Vector3,
  quality: QualityProfile,
  native = false,
): RoadScenery {
  if (l.theme.style === 'steppe') return grassland(l, root, d, time, sun, quality, native);
  if (l.theme.style === 'town') return { halos: lanternTown(l, root, d, time, quality.pixelRatioCap > 1.5) };
  if (l.theme.style === 'crag') return { animate: valeLandscape(l, root, d, time, quality.pixelRatioCap > 1.5, native, !quality.composer) };
  return {};
}
