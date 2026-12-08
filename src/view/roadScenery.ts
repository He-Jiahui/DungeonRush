import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import type { Disposer } from './util';
import { grassland } from './scenes/grassland';
import { lanternTown } from './scenes/lantern';
import { valeLandscape } from './scenes/vale';

export function dressRoad(l: DungeonLayout, root: THREE.Group, d: Disposer, time: THREE.IUniform, sun: THREE.Vector3) {
  if (l.theme.style === 'steppe') return { piers: grassland(l, root, d, time, sun) };
  if (l.theme.style === 'town') return { halos: lanternTown(l, root, d, time) };
  if (l.theme.style === 'crag') return { animate: valeLandscape(l, root, d, time) };
  return {};
}
