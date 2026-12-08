import type { DungeonLayout } from '../core/types';

/** A fallen pier uses the very cells occupied by its original circular footprint. */
export function changePier(layout: DungeonLayout, index: number, fallen: boolean) {
  const prop = layout.props[index];
  if (!prop || prop.kind !== 'stalagmite') return;
  const r = prop.scale + 0.25;
  for (let z = Math.floor(prop.pos.z - r); z < Math.ceil(prop.pos.z + r); z++)
    for (let x = Math.floor(prop.pos.x - r); x < Math.ceil(prop.pos.x + r); x++) {
      if (Math.hypot(x + 0.5 - prop.pos.x, z + 0.5 - prop.pos.z) < r)
        layout.solid[z * layout.cols + x] = fallen ? 0 : 1;
    }
}
